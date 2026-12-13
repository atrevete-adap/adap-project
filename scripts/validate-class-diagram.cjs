#!/usr/bin/env node
'use strict';

// Read-only consistency check of the class diagram source. It complements, and does
// not replace, rendering with PlantUML: it does not prove the file parses.
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--root')) {
  console.error('Usage: node scripts/validate-class-diagram.cjs [--root repository]');
  process.exit(2);
}
const root = args.length ? path.resolve(args[1]) : path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const src = 'doc/src';
const structural = `${src}/structure-diagrams`;
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };

const source = read(`${structural}/class-diagram.pu`);
const domainSource = read(`${structural}/domain-model.pu`);
const trace = read(`${structural}/class-diagram-traceability.md`);
const patternsDocPath = `${structural}/design-patterns.md`;
const patternsDoc = fs.existsSync(path.join(root, patternsDocPath)) ? read(patternsDocPath) : '';

// Keep identifiers as declared; drop annotations that are not part of the type.
const cleanType = text => text.replace(/\{readOnly\}/g, '').replace(/\[[^\]]*\]/g, '').trim();
const typeNames = text => text.match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];

function parseClasses(text) {
  const classes = new Map();
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const head = lines[i].match(/^\s*(abstract\s+)?(class|interface|enum)\s+([A-Za-z_][A-Za-z0-9_]*)\b(.*)$/);
    if (!head) continue;
    const [, abstractKw, kind, name, rest] = head;
    const stereotypes = [...rest.matchAll(/<<([^>]+)>>/g)].map(m => m[1].trim());
    check(stereotypes.length <= 1, `class-diagram.pu: ${name} declares multiple stereotypes (${stereotypes.join(', ')}).`);
    const entry = {
      kind,
      name,
      abstract: !!abstractKw,
      stereotype: stereotypes[0] || null,
      attributes: new Map(),
      operations: new Map(),
      literals: [],
      tags: rest.match(/\$[a-z]+/g) || [],
    };
    check(!classes.has(name), `class-diagram.pu: ${name} is defined more than once.`);
    if (rest.trim().endsWith('{')) {
      for (i += 1; i < lines.length && !/^\s*\}\s*$/.test(lines[i]); i++) {
        const member = lines[i].trim();
        if (!member || member.startsWith("'")) continue;
        if (kind === 'enum') {
          check(/^[A-Z][A-Z0-9_]+$/.test(member), `${name}: invalid enumeration literal "${member}" (expected UPPER_SNAKE_CASE; enums must not declare attributes or operations).`);
          entry.literals.push(member);
          continue;
        }
        const parsed = member.match(/^([-+#~])\s*(\{(?:static|abstract)\}\s*)?([A-Za-z_][A-Za-z0-9_]*)(\(.*\))?\s*(?::\s*(.+))?$/);
        if (!parsed) {
          check(false, `${name}: malformed member "${member}".`);
          continue;
        }
        const [, visibility, , memberName, params, type] = parsed;
        if (params !== undefined) {
          check(type !== undefined, `${name}.${memberName}: operation without a return type.`);
          check(!entry.operations.has(memberName), `${name}.${memberName}: duplicate operation name.`);
          entry.operations.set(memberName, { visibility, params: params.slice(1, -1), type: type || '' });
        } else {
          check(type !== undefined, `${name}.${memberName}: attribute without a type.`);
          check(!entry.attributes.has(memberName), `${name}.${memberName}: duplicate attribute name.`);
          entry.attributes.set(memberName, { visibility, type: type || '' });
        }
      }
    }
    classes.set(name, entry);
  }
  return classes;
}

const classes = parseClasses(source);
const builtin = new Set(['String', 'Integer', 'Boolean', 'Decimal', 'Binary', 'Date', 'DateTime', 'YearMonth',
  'CurrencyCode', 'CountryCode', 'LanguageCode', 'List', 'Set', 'Map', 'void']);
const known = name => builtin.has(name) || classes.has(name);

// No blank/hidden classes anywhere in the source.
check(!/^\s*hide\s+members\b/m.test(source), 'class-diagram.pu: "hide members" is forbidden (all classes must show members in their home view).');
check(!/^\s*show\s+\w+\s+fields\b/m.test(source), 'class-diagram.pu: selective "show ... fields" workarounds are forbidden.');

// Every attribute, parameter and return type must be declared; no empty classes/interfaces/enums.
// Enforce #80 UML stereotype allowlist: interface => <<interface>>, enum => <<enumeration>>,
// controllers/Scheduler => <<control>>, all other classes => none.
for (const entry of classes.values()) {
  if (entry.kind === 'interface') {
    check(entry.stereotype === 'interface', `${entry.name}: interface must carry <<interface>> stereotype.`);
    check(entry.operations.size > 0, `${entry.name}: interface has no operations.`);
  } else if (entry.kind === 'enum') {
    check(entry.stereotype === 'enumeration', `${entry.name}: enumeration must carry <<enumeration>> stereotype.`);
    check(entry.literals.length > 0, `${entry.name}: enumeration without literals.`);
    check(entry.attributes.size === 0 && entry.operations.size === 0, `${entry.name}: enumeration must not declare attributes or operations.`);
  } else if (entry.kind === 'class') {
    const isControl = entry.name.endsWith('Controller') || entry.name === 'Scheduler';
    if (isControl) {
      check(entry.stereotype === 'control', `${entry.name}: controller/Scheduler must carry <<control>> stereotype.`);
    } else {
      check(entry.stereotype === null, `${entry.name}: unexpected stereotype <<${entry.stereotype}>> (forbidden legacy stereotype; only <<control>>, <<interface>>, <<enumeration>> are allowed per #80).`);
    }
    check(entry.attributes.size > 0 || entry.operations.size > 0, `${entry.name}: class has neither attributes nor operations.`);
  }
  for (const [name, attribute] of entry.attributes) {
    for (const ref of typeNames(cleanType(attribute.type))) check(known(ref), `${entry.name}.${name}: unknown type ${ref}.`);
  }
  for (const [name, operation] of entry.operations) {
    for (const ref of typeNames(cleanType(operation.type))) check(known(ref), `${entry.name}.${name}: unknown return type ${ref}.`);
    const params = operation.params.replace(/<[^>]*>/g, m => m.replace(/,/g, ';'));
    for (const param of params.split(',').map(p => p.trim()).filter(Boolean)) {
      const match = param.match(/^[A-Za-z_][A-Za-z0-9_]*:\s*(.+)$/);
      check(!!match, `${entry.name}.${name}: parameter "${param}" has no name and type.`);
      if (match) for (const ref of typeNames(cleanType(match[1]))) check(known(ref), `${entry.name}.${name}: unknown parameter type ${ref}.`);
    }
  }
}

// Amounts use decimals: binary floating point types are never valid here.
check(!/:\s*(Float|Double|Real)\b/i.test(source), 'class-diagram.pu: amounts must use Decimal, not floating point.');

// Layering: only the application layer knows controllers, Scheduler and ExecutionContext.
// Determined by class name so removing <<control>> in #80 cannot silently disable this check.
const applicationNames = new Set([...classes.keys()].filter(name =>
  name.endsWith('Controller') || name === 'Scheduler' || name === 'ExecutionContext'));
check(applicationNames.size > 0, 'class-diagram.pu: no application layer classes found.');
for (const entry of classes.values()) {
  if (applicationNames.has(entry.name)) continue;
  for (const [name, attribute] of entry.attributes) {
    for (const ref of typeNames(cleanType(attribute.type))) {
      check(!applicationNames.has(ref), `${entry.name}.${name}: domain or port attribute depends on application class ${ref}.`);
    }
  }
  for (const [name, operation] of entry.operations) {
    for (const ref of typeNames(operation.params + ' ' + operation.type)) {
      check(!applicationNames.has(ref), `${entry.name}.${name}: domain or port depends on application class ${ref}.`);
    }
  }
}

// The approved domain model: same concepts, attribute names and multiplicities.
const domain = new Map();
for (const match of domainSource.matchAll(/^class\s+(\w+)\s*\{\n([\s\S]*?)^\}/gm)) {
  domain.set(match[1], match[2].split('\n').map(line => line.trim()).filter(Boolean));
}
check(domain.size > 0, 'domain-model.pu: no concepts found.');
for (const [concept, attributes] of domain) {
  const entry = classes.get(concept);
  check(!!entry, `Domain concept ${concept} is missing from the class diagram.`);
  if (entry) for (const attribute of attributes) check(entry.attributes.has(attribute), `${concept}: domain attribute ${attribute} is missing.`);
}

// Association parser supporting unidirectional (--> / *--> / o-->) and bidirectional (-- / *--).
// Convention: tail is always on the left; reverse arrows (<-- / <.. / <|-- / <|.. / --* / --o)
// and unquoted associations (-- / -->) are rejected.
const assocPattern = /^(\w+)\s+"([^"]+)"\s+([*o]?)--(>?)\s+"([^"]+)"\s+(\w+)(?:\s*:\s*(.+))?$/;
const sourceLines = source.split('\n');
let inBlockNoteOrLegend = false;
for (let i = 0; i < sourceLines.length; i++) {
  const line = sourceLines[i].trim();
  if (/^(?:note\b(?!.*:)|legend\b)/.test(line)) { inBlockNoteOrLegend = true; continue; }
  if (/^(?:end\s+note|endlegend)\b/.test(line)) { inBlockNoteOrLegend = false; continue; }
  if (inBlockNoteOrLegend || !line || line.startsWith("'")) continue;
  const hasReverseArrow = /^\w+\s+(?:"[^"]*"\s+)?<--/.test(line)
    || /^\w+\s+<\.\./.test(line)
    || /^\w+\s+<\|--/.test(line)
    || /^\w+\s+<\|\.\./.test(line)
    || /^\w+\s+(?:"[^"]*"\s+)?--[*o](?:\s|$)/.test(line);
  check(!hasReverseArrow,
    `class-diagram.pu:${i + 1}: reverse arrow (<--, <.., <|--, <|.., --*, --o) is forbidden; put the tail on the left.`);
  if (/^\w+\s+(?:"[^"]*"\s+)?[*o]?-->?\s+(?:"[^"]*"\s+)?\w+/.test(line) && !/--\|>|-\[hidden\]/.test(line)) {
    check(assocPattern.test(line),
      `class-diagram.pu:${i + 1}: unquoted association (missing multiplicity quotes): ${line}`);
  }
}
const splitEnd = end => {
  const parts = end.trim().split(/\s+/);
  return { mult: parts[0], role: parts.slice(1).join(' ') };
};
const parseAssociations = text => {
  const out = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].trim().match(assocPattern);
    if (!m) continue;
    const leftEnd = splitEnd(m[2]);
    const rightEnd = splitEnd(m[5]);
    out.push({
      lineIndex: i,
      left: m[1],
      leftMult: leftEnd.mult,
      leftRole: leftEnd.role,
      diamond: m[3],          // '' | '*' | 'o'
      directed: m[4] === '>', // true = one-way, false = bidirectional
      rightMult: rightEnd.mult,
      rightRole: rightEnd.role,
      right: m[6],
      label: m[7] || ''
    });
  }
  return out;
};

const domainAssociations = parseAssociations(domainSource);
const diagramAssociations = parseAssociations(source);
check(domainAssociations.length > 0, 'domain-model.pu: no associations found.');
check(diagramAssociations.length > 0, 'class-diagram.pu: no associations found.');

// Match every non-refined domain association regardless of direction/order, preserving
// each class's multiplicity and composition ownership.
const refined = new Set(['Invoice|Payment']);
for (const assoc of domainAssociations) {
  if (refined.has(`${assoc.left}|${assoc.right}`)) continue;
  const found = diagramAssociations.some(other => {
    const sameOrder = other.left === assoc.left && other.right === assoc.right
      && other.leftMult === assoc.leftMult && other.rightMult === assoc.rightMult
      && other.diamond === assoc.diamond;
    const swappedOrder = other.left === assoc.right && other.right === assoc.left
      && other.leftMult === assoc.rightMult && other.rightMult === assoc.leftMult
      && assoc.diamond === '' && other.diamond === '';
    return sameOrder || swappedOrder;
  });
  check(found, `Domain association differs or is missing: ${assoc.left} "${assoc.leftMult}" ${assoc.diamond}-- "${assoc.rightMult}" ${assoc.right}.`);
}
for (const assoc of diagramAssociations) {
  check(classes.has(assoc.left) && classes.has(assoc.right), `Association between undeclared classes: ${assoc.left}, ${assoc.right}.`);
  if (!applicationNames.has(assoc.left) && applicationNames.has(assoc.right)) {
    check(false, `Layering violation: association ${assoc.left} -> ${assoc.right} points into application layer.`);
  }
  if (!assoc.directed && applicationNames.has(assoc.left) && !applicationNames.has(assoc.right)) {
    check(false, `Layering violation: bidirectional association ${assoc.left} -- ${assoc.right} exposes application layer.`);
  }
}

// Bidirectional allowlist: ONLY B1-B4 may remain bidirectional, and each must carry a note on link.
const pairKey = (a, b) => [a, b].sort().join('|');
const allowedBidirectional = new Set([
  'Invoice|Invoice',          // B1: original <-> corrections
  'Invoice|Reconciliation',   // B2: invoice <-> allocations
  'Payment|Reconciliation',   // B3: payment <-> allocations
  'ApprovalRequest|Invoice'   // B4: approval request <-> invoice
]);
const bidirectionalFound = new Set();
for (const assoc of diagramAssociations) {
  if (assoc.directed) continue;
  const key = pairKey(assoc.left, assoc.right);
  check(allowedBidirectional.has(key), `Unjustified bidirectional association: ${assoc.left} -- ${assoc.right} (make unidirectional --> or justify in allowlist).`);
  const nextLine = (sourceLines[assoc.lineIndex + 1] || '').trim();
  check(nextLine === 'note on link', `Bidirectional association ${assoc.left} -- ${assoc.right} must be followed immediately by a "note on link" rationale.`);
  bidirectionalFound.add(key);
}
for (const key of allowedBidirectional) {
  check(bidirectionalFound.has(key), `Expected justified bidirectional association ${key} was not found.`);
}

check(diagramAssociations.some(a => a.left === 'Invoice' && a.right === 'Reconciliation'), 'Reconciliation is not linked to Invoice.');
check(diagramAssociations.some(a => a.left === 'Reconciliation' && a.right === 'Payment'), 'Reconciliation is not linked to Payment.');

const dependencies = [];
const realizations = [];
const generalizations = [];
for (const relation of source.matchAll(/^\s*(\w+)\s+\.\.>\s+(\w+)/gm)) {
  const [, from, to] = relation;
  check(classes.has(from) && classes.has(to), `Dependency between undeclared classes: ${from}, ${to}.`);
  if (!applicationNames.has(from) && applicationNames.has(to) && !(from === 'SystemTimer' && to === 'Scheduler')) {
    check(false, `Layering violation: ${from} ..> ${to} depends on application class ${to}.`);
  }
  dependencies.push([from, to]);
}
for (const relation of source.matchAll(/^\s*(\w+)\s+\.\.\|>\s+(\w+)/gm)) {
  const [, sub, sup] = relation;
  check(classes.has(sub) && classes.has(sup), `Realisation between undeclared classes: ${sub}, ${sup}.`);
  realizations.push([sub, sup]);
}
for (const relation of source.matchAll(/^\s*(\w+)\s+--\|>\s+(\w+)/gm)) {
  const [, sub, sup] = relation;
  check(classes.has(sub) && classes.has(sup), `Generalisation between undeclared classes: ${sub}, ${sup}.`);
  generalizations.push([sub, sup]);
}
for (const assocClass of source.matchAll(/^\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s+\.\.\s+(\w+)\b/gm)) {
  const [, a, b, cls] = assocClass;
  check(classes.has(a) && classes.has(b) && classes.has(cls),
    `Association class link references undeclared class: (${a}, ${b}) .. ${cls}.`);
}

// Rules that must stay expressible in the model.
const ops = name => classes.get(name)?.operations || new Map();
for (const port of [
  'PaymentGateway', 'CommunicationService', 'DocumentStorage', 'PdfRenderer',
  'PasswordHasher', 'AnnualRevenueProvider', 'BackupEngine',
]) {
  check(classes.get(port)?.kind === 'interface', `${port}: published service port must be an interface.`);
}
for (const subject of ['Invoice', 'CommercialException', 'AnnualReview']) {
  check(realizations.some(([sub, sup]) => sub === subject && sup === 'ApprovalSubject'),
    `${subject} must realise ApprovalSubject.`);
}

// V8 Design Pattern invariants (P1 State, P2 Observer, P3 Strategy, P4 Adapter).
const hasRealization = (sub, sup) => realizations.some(([a, b]) => a === sub && b === sup);
const hasAssoc = (from, to, diamond = null) => diagramAssociations.some(
  a => a.left === from && a.right === to && (diamond === null || a.diamond === diamond));

// P1 State: InvoiceState hierarchy covers all InvoiceStatus literals with concrete subclasses.
check(classes.get('InvoiceState')?.kind === 'interface', 'P1 State: InvoiceState must be an interface.');
check(hasAssoc('Invoice', 'InvoiceState', 'o'), 'P1 State: Invoice must aggregate InvoiceState (o-->).');
const stateReachable = new Set(['InvoiceState']);
let stateChanged = true;
while (stateChanged) {
  stateChanged = false;
  for (const [sub, sup] of [...realizations, ...generalizations]) {
    if (stateReachable.has(sup) && !stateReachable.has(sub)) {
      stateReachable.add(sub);
      stateChanged = true;
    }
  }
}
const concreteStates = new Set([...stateReachable].filter(n => n !== 'InvoiceState' && !classes.get(n)?.abstract));
const expectedStates = (classes.get('InvoiceStatus')?.literals || []).map(
  lit => lit.split('_').map(p => p[0] + p.slice(1).toLowerCase()).join('') + 'State'
);
check(expectedStates.length === 8, `P1 State: expected 8 InvoiceStatus literals, found ${expectedStates.length}.`);
for (const stateClass of expectedStates) {
  check(concreteStates.has(stateClass), `P1 State: missing concrete InvoiceState subclass ${stateClass}.`);
}

// P2 Observer: DomainEventPublisher, DomainEventListener, StaffNotifier & AlertRuleEvaluator.
check(classes.get('DomainEventListener')?.kind === 'interface', 'P2 Observer: DomainEventListener must be an interface.');
check(hasAssoc('DomainEventPublisher', 'DomainEventListener', 'o'), 'P2 Observer: DomainEventPublisher must aggregate DomainEventListener (o-->).');
for (const opName of ['subscribe', 'unsubscribe', 'publish']) {
  check(ops('DomainEventPublisher').has(opName), `P2 Observer: DomainEventPublisher.${opName} is required.`);
}
check(ops('DomainEventListener').has('update'), 'P2 Observer: DomainEventListener.update is required.');
for (const listener of ['StaffNotifier', 'AlertRuleEvaluator']) {
  check(hasRealization(listener, 'DomainEventListener'), `P2 Observer: ${listener} must realise DomainEventListener.`);
}

// P3 Strategy: PricingStrategy has 4 concrete implementations (StandardPricing + 1 per ExceptionType).
check(classes.get('PricingStrategy')?.kind === 'interface', 'P3 Strategy: PricingStrategy must be an interface.');
const strategyImpls = realizations.filter(([, sup]) => sup === 'PricingStrategy').map(([sub]) => sub);
check(strategyImpls.length === 4, `P3 Strategy: expected 4 PricingStrategy implementations, found ${strategyImpls.length} (${strategyImpls.join(', ')}).`);
for (const strat of ['StandardPricing', 'TimeLimitedDiscountPricing', 'FreePeriodPricing', 'ExtraServicePricing']) {
  check(strategyImpls.includes(strat), `P3 Strategy: missing PricingStrategy implementation ${strat}.`);
}

// P4 Adapter: Adapter -> Target realisations and Adapter -> Adaptee links.
for (const [adapter, target, adaptee] of [
  ['PaymentProviderAdapter', 'PaymentGateway', 'PaymentProviderApi'],
  ['EmailAdapter', 'CommunicationService', 'SmtpClient'],
  ['WhatsAppAdapter', 'CommunicationService', 'WhatsAppCloudApi'],
]) {
  check(hasRealization(adapter, target), `P4 Adapter: ${adapter} must realise ${target}.`);
  check(hasAssoc(adapter, adaptee), `P4 Adapter: ${adapter} must associate with adaptee ${adaptee}.`);
}
check(classes.has('Scheduler') && !/^\s*actor\s+/m.test(source), 'Scheduler must be an internal class and the diagram has no actors.');
check([...ops('AuditRepository').keys()].every(name => ['append', 'search'].includes(name)), 'AuditRepository must stay append-only.');
check(ops('Invoice').has('issue'), 'Invoice.issue is required.');
for (const name of ['prepareDraft', 'issueInvoice', 'sendInvoice']) check(ops('InvoicingController').has(name), `InvoicingController.${name} is required.`);
check(!diagramAssociations.some(a => [a.left, a.right].includes('Cancellation') && [a.left, a.right].includes('Invoice')), 'Cancellation must stay independent of Invoice.');
check(/^!\$VIEW = "all"$/m.test(source), 'class-diagram.pu must be committed with the complete view selected.');

// Comments and attachments: exactly one target, reached only through the shared contract.
const targets = ['Customer', 'Invoice', 'BillingIssue'];
for (const target of targets) {
  check(new RegExp(`^${target} \\.\\.\\|> AnnotationTarget$`, 'm').test(source), `${target} must realise AnnotationTarget.`);
}
for (const item of ['Comment', 'Attachment']) {
  check(diagramAssociations.some(a => a.left === item && a.right === 'AnnotationTarget' && a.rightMult === '1'), `${item} must have exactly one AnnotationTarget.`);
  check(!diagramAssociations.some(a => [a.left, a.right].includes(item) && targets.some(t => [a.left, a.right].includes(t))), `${item} must not link directly to a target class.`);
  for (const [name, operation] of ops('CommunicationService')) {
    check(!typeNames(operation.params).includes(item), `CommunicationService.${name} must not send a ${item}.`);
  }
}
for (const name of ['addComment', 'addAttachment']) {
  check(/target: AnnotationTarget/.test(ops('CollectionsController').get(name)?.params || ''), `CollectionsController.${name} must take an AnnotationTarget.`);
}
check(diagramAssociations.some(a => a.left === 'Comment' && a.right === 'User' && a.rightRole === 'mentioned'), 'Comment must keep its mentioned Users association.');

// Delivery results: only verified evidence can change an attempt; Invoice owns deliveries one-way.
for (const [name, operation] of ops('InvoicingController')) {
  check(!typeNames(operation.params).includes('DeliveryStatus'), `InvoicingController.${name} must not accept a delivery status.`);
}
check(diagramAssociations.some(a => a.left === 'Invoice' && a.right === 'DeliveryAttempt' && a.directed), 'Invoice --> DeliveryAttempt must be unidirectional.');
check(/Invoice\s*\[0\.\.1\]/.test(ops('InvoiceRepository').get('findByDeliveryProviderRef')?.type || ''), 'InvoiceRepository.findByDeliveryProviderRef must return Invoice [0..1].');
check(/DeliveryAttempt\s*\[0\.\.1\]/.test(ops('Invoice').get('findDeliveryAttempt')?.type || ''), 'Invoice.findDeliveryAttempt must return DeliveryAttempt [0..1].');
check(/evidence: DeliveryEvidence/.test(ops('DeliveryAttempt').get('recordObservedResult')?.params || ''), 'DeliveryAttempt.recordObservedResult must take DeliveryEvidence.');
check(/DeliveryEvidence/.test(ops('CommunicationService').get('verifyDeliveryReport')?.type || ''), 'CommunicationService.verifyDeliveryReport must return DeliveryEvidence.');
check(ops('InvoicingController').has('receiveDeliveryReport'), 'InvoicingController.receiveDeliveryReport is required.');

// Balances: the operations the design note relies on, and no invented cash movement.
for (const name of ['adjustedTotal', 'allocatedAmount', 'outstandingBalance', 'excessAmount']) {
  check(ops('Invoice').get(name)?.type === 'Money', `Invoice.${name} must return Money.`);
}
check(ops('Invoice').get('createCorrection')?.type === 'Invoice', 'Invoice.createCorrection must return a new Invoice.');
for (const field of ['outstandingByCurrency', 'overdueByCurrency']) {
  check(classes.get('DebtSnapshot')?.attributes.get(field)?.type === 'List<Money>', `DebtSnapshot.${field} must stay a list per currency.`);
}
for (const entry of classes.values()) {
  for (const name of entry.operations.keys()) check(!/refund/i.test(name), `${entry.name}.${name}: no refund operation is in scope.`);
}

// Functions that the traceability file reports as represented.
for (const [owner, name] of [['ReportingOperationsController', 'saveNamedView'], ['ReportingOperationsController', 'listQuickAccess'],
  ['ReportingOperationsController', 'setNotificationPreference'], ['ReportingOperationsController', 'saveAlertRule'], ['User', 'recordOpened'], ['User', 'channelFor']]) {
  check(ops(owner).has(name), `${owner}.${name} is required.`);
}
check(diagramAssociations.some(a => a.left === 'User' && a.right === 'Customer' && a.rightMult === '0..10' && a.rightRole === 'recent'),
  'User --> Customer (0..10 recent) association is required.');
check(diagramAssociations.some(a => a.left === 'User' && a.right === 'Customer' && a.rightRole === 'favourites'),
  'User --> Customer (favourites) association is required.');
check(classes.get('AlertCondition')?.kind === 'enum', 'AlertCondition must be a closed enumeration.');

// Views: View Map + Overview + modular views; every declared type has a valid home view tag.
const header = source.match(/set \$VIEW below to:[ \t]*(?:\n'[ \t]*)?(.+)/);
const views = header ? header[1].split('|').map(view => view.trim()).filter(Boolean) : [];
const modularViews = views.filter(v => v !== 'all');
check(views.includes('all'), 'The complete overview ("all") must be listed in the file header.');
check(modularViews.length >= 8, `Expected at least 8 modular views in header, found ${modularViews.length}: ${modularViews.join(', ')}.`);
check(fs.existsSync(path.join(root, structural, 'class-diagram-view-map.pu')), 'class-diagram-view-map.pu is missing.');
check(fs.existsSync(path.join(root, src, 'img', 'class-diagram-view-map.png')), 'View map image class-diagram-view-map.png is missing.');
check(trace.includes('../img/class-diagram-view-map.png'), 'View map image class-diagram-view-map.png is not linked from the reading guide.');

const modularTagSet = new Set(modularViews.map(v => `$${v}`));
for (const entry of classes.values()) {
  check(entry.tags.length > 0 && modularTagSet.has(entry.tags[0]), `${entry.name}: must declare a valid home view $tag as its first tag.`);
  const seenTags = new Set(entry.tags.length ? [entry.tags[0]] : []);
  for (const secondaryTag of entry.tags.slice(1)) {
    check(modularTagSet.has(secondaryTag), `${entry.name}: unknown secondary cross-view anchor tag ${secondaryTag}.`);
    check(!seenTags.has(secondaryTag), `${entry.name}: duplicate view tag ${secondaryTag}.`);
    seenTags.add(secondaryTag);
  }
}

// Validate hide <X> methods directives: target must exist, have attributes (no empty boxes),
// and be a cross-view anchor (not in its home view).
let currentHeaderView = null;
for (let i = 0; i < sourceLines.length; i++) {
  const trimmed = sourceLines[i].trim();
  const viewSwitch = trimmed.match(/^!(?:else)?if\s+\(\$VIEW\s*==\s*"(\w+)"\)/);
  if (viewSwitch) {
    currentHeaderView = viewSwitch[1];
    continue;
  }
  if (/^!endif\b/.test(trimmed)) {
    currentHeaderView = null;
    continue;
  }
  const hideMatch = trimmed.match(/^hide\s+(\w+)\s+methods$/);
  if (hideMatch) {
    const target = hideMatch[1];
    const entry = classes.get(target);
    check(!!entry, `class-diagram.pu:${i + 1}: "hide ${target} methods" targets undeclared class.`);
    if (entry) {
      check(entry.attributes.size > 0, `class-diagram.pu:${i + 1}: "hide ${target} methods" would create an empty class box (${target} has no attributes).`);
      if (currentHeaderView && currentHeaderView !== 'all') {
        const viewTag = `$${currentHeaderView}`;
        check(entry.tags[0] !== viewTag, `class-diagram.pu:${i + 1}: "hide ${target} methods" hides methods in its own home view (${currentHeaderView}).`);
        check(entry.tags.slice(1).includes(viewTag), `class-diagram.pu:${i + 1}: "hide ${target} methods" targets ${target}, which is not anchored in view ${currentHeaderView}.`);
      }
    }
  }
}

for (const view of modularViews) {
  check(new RegExp(`^\\s*remove\\s+\\$${view}\\b`, 'm').test(source), `View ${view}: missing "remove $${view}" in view filter section.`);
  check(new RegExp(`^\\s*restore\\s+\\$${view}\\b`, 'm').test(source), `View ${view}: missing "restore $${view}" in view filter section.`);
}
for (const view of views) {
  const file = view === 'all' ? 'class-diagram.png' : `class-diagram-${view}.png`;
  check(fs.existsSync(path.join(root, src, 'img', file)), `View ${view}: image ${file} is missing.`);
  check(trace.includes(`../img/${file}`), `View ${view}: image ${file} is not linked from the reading guide.`);
}

// Design patterns document: pattern-*.svg figures and Class.op citations.
check(!!patternsDoc, `${patternsDocPath} is missing.`);
if (patternsDoc) {
  for (const key of ['state', 'observer', 'strategy', 'adapter']) {
    const svgFile = `pattern-${key}.svg`;
    check(fs.existsSync(path.join(root, src, 'img', svgFile)), `Design patterns: missing figure doc/src/img/${svgFile}.`);
    check(patternsDoc.includes(`../img/${svgFile}`), `Design patterns: figure ${svgFile} is not linked from design-patterns.md.`);
  }
  const proseOnly = patternsDoc.replace(/```[\s\S]*?```/g, '');
  for (const ref of proseOnly.matchAll(/`([A-Z][A-Za-z0-9]*)\.([a-z][A-Za-z0-9]*)(\([^)]*\))?`/g)) {
    const [, cls, member, callParens] = ref;
    const existsAsOp = ops(cls).has(member);
    const existsAsAttr = !callParens && (classes.get(cls)?.attributes.has(member) || false);
    check(existsAsOp || existsAsAttr, `design-patterns.md cites ${cls}.${member}, which is not in class-diagram.pu.`);
  }
}

// Traceability: one row per contract, and every cited operation must exist.
const contracts = fs.readdirSync(path.join(root, src, 'behavioral-diagrams', 'use-cases')).filter(name => /^UC-\d{2}\.md$/.test(name)).map(name => name.slice(0, -3)).sort();
const rows = trace.split('\n').filter(line => /^\| UC-\d{2} \|/.test(line));
const rowIds = rows.map(row => row.match(/UC-\d{2}/)[0]);
check(JSON.stringify(rowIds) === JSON.stringify(contracts), `Traceability rows differ from contracts: ${rowIds.join(', ')}.`);
let cited = 0;
for (const reference of trace.matchAll(/`([A-Z][A-Za-z0-9]*)\.([a-z][A-Za-z0-9]*)`/g)) {
  cited += 1;
  check(ops(reference[1]).has(reference[2]), `Traceability cites ${reference[1]}.${reference[2]}, which is not in the diagram.`);
}
for (const row of rows) {
  check(/`\w+\.\w+`/.test(row.split('|')[2]), `${row.match(/UC-\d{2}/)[0]}: no controller operation cited.`);
}

if (errors.length) {
  console.error(errors.map(error => `ERROR: ${error}`).join('\n'));
  process.exit(1);
}
const count = kind => [...classes.values()].filter(entry => entry.kind === kind).length;
const oneWay = diagramAssociations.filter(a => a.directed).length;
console.log(`PASS: ${count('class')} classes, ${count('interface')} interfaces and ${count('enum')} enumerations; 0 empty classes; every type declared.`);
console.log(`PASS: ${domain.size} domain concepts keep their attributes; ${domainAssociations.length - 1} domain associations keep their multiplicities; Invoice-Payment is refined through Reconciliation.`);
console.log(`PASS: ${diagramAssociations.length} associations (${oneWay} unidirectional, ${bidirectionalFound.size} justified bidirectional with rationale notes).`);
console.log(`PASS: ${rows.length} contracts traced; all ${cited} cited operations exist with the same name.`);
console.log(`PASS: view map + ${views.length} views (${modularViews.length} modular + overview) verified and linked.`);
console.log('NOTE: this checks consistency only. It does not prove the design is functionally correct, and PlantUML syntax and layout need a real render.');
