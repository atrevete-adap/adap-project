#!/usr/bin/env node
'use strict';

/**
 * Read-only traceability, navigation-graph & asset validator for TurbineH UI Design (#94 & #95).
 * Checks:
 *  1. Every UC-01..UC-22 exists in the UC -> UI traceability table with a valid link.
 *  2. Every screen UI-00..UI-18 (+ UI-01-M, UI-13-M) has >= 1 associated UC and a wireframe section.
 *  3. Every referenced PNG & editable HTML source exists on disk, and no ui-*.html wireframe is orphaned.
 *  4. Every relative Markdown link in doc/src/ui-design/ui-design.md resolves cleanly.
 *  5. Mandatory navigation model doc/src/ui-design/navigation-model.pu (#95):
 *     - Strips PlantUML comments before parsing (zero comment false positives).
 *     - Parses states and non-hidden transitions per $VIEW (overview, auth-workspace, customers,
 *       invoicing, operations).
 *     - Verifies 100% reachability (BFS) and 0 dead ends (out-degree >= 1) in every view.
 *     - Verifies all UI-00..UI-18, Unauthenticated, SH-3..SH-5, UI-01-M, UI-13-M state nodes.
 *     - Verifies all 5 rendered navigation PNGs exist on disk and are embedded in ui-design.md.
 *     - Verifies exact Capability enum literals from class-diagram.pu (zero truncated aliases),
 *       no invalid UML '/' return-packing, and all mandatory contract edges.
 *  6. Final PDF doc/ui-design/ui-design.pdf exists and is non-empty.
 */

const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--root')) {
  console.error('Usage: node scripts/validate-ui-traceability.cjs [--root repository]');
  process.exit(2);
}

const root = args.length ? path.resolve(args[1]) : path.resolve(__dirname, '..');
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };

const uiDocRel = 'doc/src/ui-design/ui-design.md';
const uiDocAbs = path.join(root, uiDocRel);
check(fs.existsSync(uiDocAbs), `Missing ${uiDocRel}`);

if (fs.existsSync(uiDocAbs)) {
  const md = fs.readFileSync(uiDocAbs, 'utf8').replace(/\r\n/g, '\n');
  const uiDocDir = path.dirname(uiDocAbs);

  // 1. Traceability table: UC-01..UC-22
  const matrixMatch = md.match(/## 3\. Bidirectional Traceability Matrix[\s\S]*?(?=\n## 4\.)/);
  check(!!matrixMatch, 'Section 3 Bidirectional Traceability Matrix not found in ui-design.md.');
  const matrixText = matrixMatch ? matrixMatch[0] : '';

  for (let n = 1; n <= 22; n++) {
    const uc = `UC-${String(n).padStart(2, '0')}`;
    const rowRe = new RegExp(`^\\|\\s*\\[\`?${uc}\`?\\]\\([^)]+\\)[^\\n]*\\|$`, 'm');
    const rowMatch = matrixText.match(rowRe);
    check(!!rowMatch, `Traceability matrix is missing a row for ${uc}.`);
    if (rowMatch) {
      check(/UI-\d{2}/.test(rowMatch[0]), `${uc}: traceability row must reference at least one UI-nn screen.`);
    }
  }

  // 2. Screen inventory: UI-00..UI-18 + mobile variants, each with >= 1 UC
  const invMatch = md.match(/## 2\. Screen Inventory[\s\S]*?(?=\n## 3\.)/);
  check(!!invMatch, 'Section 2 Screen Inventory not found in ui-design.md.');
  const invText = invMatch ? invMatch[0] : '';

  const requiredScreens = [];
  for (let i = 0; i <= 18; i++) requiredScreens.push(`UI-${String(i).padStart(2, '0')}`);
  requiredScreens.push('UI-01-M', 'UI-13-M');

  for (const sid of requiredScreens) {
    const rowRe = new RegExp(`^\\|\\s*\`${sid}\`\\s*\\|[^\\n]*\\|$`, 'm');
    const rowMatch = invText.match(rowRe);
    check(!!rowMatch, `Screen inventory is missing ${sid}.`);
    if (rowMatch) {
      check(/UC-\d{2}/.test(rowMatch[0]), `Screen ${sid}: inventory row must trace to at least one UC-xx.`);
    }
    const headingRe = new RegExp(`^###\\s+[^\\n]*\\b${sid}\\b`, 'm');
    check(headingRe.test(md), `Section 5 is missing a dedicated wireframe subsection for ${sid}.`);
  }

  // 3. Relative links & images in ui-design.md
  const referencedHtml = new Set();
  const referencedPng = new Set();
  const linkRe = /(!?)\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(md)) !== null) {
    const targetRaw = m[2].trim().split('#')[0];
    if (!targetRaw || /^https?:\/\//i.test(targetRaw) || /^mailto:/i.test(targetRaw)) continue;
    const resolved = path.resolve(uiDocDir, targetRaw);
    check(fs.existsSync(resolved), `Broken relative link in ${uiDocRel}: ${targetRaw}`);
    if (/\.html$/i.test(targetRaw)) referencedHtml.add(path.basename(targetRaw));
    if (/\.png$/i.test(targetRaw)) referencedPng.add(path.basename(targetRaw));
  }

  // 4. Every ui-*.html wireframe has matching PNG and is referenced in ui-design.md
  const wfDir = path.join(root, 'doc/src/ui-design/wireframes');
  const imgDir = path.join(root, 'doc/src/img');
  check(fs.existsSync(wfDir), 'Missing doc/src/ui-design/wireframes directory.');
  if (fs.existsSync(wfDir)) {
    const htmlFiles = fs.readdirSync(wfDir).filter(f => /^ui-.*\.html$/i.test(f)).sort();
    check(htmlFiles.length >= 25, `Expected at least 25 wireframe HTML files, found ${htmlFiles.length}.`);
    for (const hf of htmlFiles) {
      const pngName = hf.replace(/\.html$/i, '.png');
      check(fs.existsSync(path.join(imgDir, pngName)), `Missing rendered PNG for ${hf}: doc/src/img/${pngName}`);
      check(referencedHtml.has(hf), `Orphan wireframe HTML not linked from ui-design.md: ${hf}`);
      check(referencedPng.has(pngName), `Rendered wireframe PNG not embedded in ui-design.md: ${pngName}`);
    }
  }

  // 5. Mandatory #95 navigation-model.pu AST, reachability, dead-end, RBAC & contract edge checks
  const navPu = path.join(root, 'doc/src/ui-design/navigation-model.pu');
  check(fs.existsSync(navPu), 'Missing mandatory doc/src/ui-design/navigation-model.pu (#95).');

  // Parse canonical Capability enum from class-diagram.pu
  const classPu = path.join(root, 'doc/src/structure-diagrams/class-diagram.pu');
  const validCapabilities = new Set();
  if (fs.existsSync(classPu)) {
    const clsSrc = fs.readFileSync(classPu, 'utf8');
    const enumMatch = clsSrc.match(/enum\s+Capability\b[^{]*\{([\s\S]*?)\}/);
    if (enumMatch) {
      for (const line of enumMatch[1].split(/\r?\n/)) {
        const tok = line.trim();
        if (/^[A-Z][A-Z0-9_]+$/.test(tok)) validCapabilities.add(tok);
      }
    }
  }
  check(validCapabilities.size >= 24, `Expected >= 24 Capability literals in class-diagram.pu, found ${validCapabilities.size}.`);

  const NON_CAP_UPPER_TOKENS = new Set([
    'OPEN', 'CLOSED', 'REOPENED', 'DRAFT', 'VALID', 'FAIL', 'PASS', 'OK',
    'AD', 'SA', 'OU', 'UC', 'FR', 'NFR', 'EUR', 'USD', 'UTF', 'CSV', 'PDF',
    'API', 'RPO', 'RTO', 'UI', 'SH', 'L1', 'L2', 'L3', 'ES', 'EN', 'ID', 'KPI', 'ARIA',
  ]);

  if (fs.existsSync(navPu)) {
    const rawLines = fs.readFileSync(navPu, 'utf8').replace(/\r\n/g, '\n').split('\n');
    // Strip single-line PlantUML comments (' ...) before any parsing
    const codeLines = rawLines.filter(l => !/^\s*'/.test(l));

    // Split into per-$VIEW blocks
    const views = new Map();
    let currentView = null;
    for (const line of codeLines) {
      const vm = line.match(/^\s*!(?:else)?if\s*\(\s*\$VIEW\s*==\s*"([^"]+)"\s*\)/);
      if (vm) {
        currentView = vm[1];
        views.set(currentView, { states: new Map(), edges: [] });
        continue;
      }
      if (/^\s*!endif\b/.test(line)) {
        currentView = null;
        continue;
      }
      if (!currentView) continue;

      const v = views.get(currentView);
      const sm = line.match(/^\s*state\s+"([^"]+)"\s+as\s+([A-Za-z0-9_]+)/);
      if (sm) {
        v.states.set(sm[2], sm[1]);
        continue;
      }

      // Parse transitions (ignoring -[hidden]...-> layout hints)
      const em = line.match(/^\s*(\[\*\]|[A-Za-z0-9_]+)\s+([^\s:]+)\s+([A-Za-z0-9_]+)(?:\s*:\s*(.*))?$/);
      if (em && /->/.test(em[2])) {
        if (/\[hidden\]/i.test(em[2])) continue;
        v.edges.push({ from: em[1], to: em[3], label: (em[4] || '').trim() });
      }
    }

    const EXPECTED_VIEWS = [
      ['overview', 'ui-navigation-model.png', '[*]'],
      ['auth-workspace', 'ui-nav-auth-workspace.png', '[*]'],
      ['customers', 'ui-nav-customers.png', 'UI_01'],
      ['invoicing', 'ui-nav-invoicing.png', 'UI_01'],
      ['operations', 'ui-nav-operations.png', 'UI_01'],
    ];

    const allDeclaredLabels = new Set();
    const allEdgesAcrossViews = new Set();

    for (const [viewName, pngName, rootNode] of EXPECTED_VIEWS) {
      check(fs.existsSync(path.join(imgDir, pngName)), `Missing rendered navigation PNG: doc/src/img/${pngName}`);
      check(referencedPng.has(pngName), `Rendered navigation PNG not embedded in ui-design.md: ${pngName}`);
      check(views.has(viewName), `navigation-model.pu is missing $VIEW == "${viewName}".`);
      if (!views.has(viewName)) continue;

      const { states, edges } = views.get(viewName);
      for (const label of states.values()) allDeclaredLabels.add(label);

      // Build adjacency maps
      const adj = new Map();
      const outNonSelf = new Map();
      for (const id of states.keys()) {
        adj.set(id, []);
        outNonSelf.set(id, 0);
      }
      adj.set('[*]', []);

      for (const e of edges) {
        if (e.from !== '[*]') {
          check(states.has(e.from), `[${viewName}] Transition source "${e.from}" is not a declared state.`);
        }
        check(states.has(e.to), `[${viewName}] Transition target "${e.to}" is not a declared state.`);
        if (!adj.has(e.from)) adj.set(e.from, []);
        adj.get(e.from).push(e.to);
        if (e.from !== e.to && outNonSelf.has(e.from)) {
          outNonSelf.set(e.from, outNonSelf.get(e.from) + 1);
        }
        allEdgesAcrossViews.add(`${e.from}->${e.to}`);

        // Check for invalid UML '/' return-packing (e.g. "Prefs / Close", "Delete / Cancel")
        const badSlash = /\/\s*(?:Close|Cancel|Confirm|Back|Done|Save|Send|Switch|Create|Submit)\b/i.test(e.label);
        check(!badSlash, `[${viewName}] Invalid UML '/' return-packing in transition ${e.from} -> ${e.to}: "${e.label}"`);

        // Validate ALL_CAPS capability tokens inside [...] guards against class-diagram.pu Capability enum
        const guards = e.label.match(/\[[^\]]+\]/g) || [];
        for (const g of guards) {
          const caps = g.match(/\b[A-Z][A-Z0-9_]{2,}\b/g) || [];
          for (const tok of caps) {
            if (NON_CAP_UPPER_TOKENS.has(tok) || /^UC_\d+$/.test(tok)) continue;
            if (tok.includes('_') || /^(?:ASSIGN|CONF|TEMPL|CORRECT|REVERSE|CONFIGURE)$/.test(tok)) {
              check(
                validCapabilities.has(tok),
                `[${viewName}] Unknown or truncated Capability "${tok}" in guard ${g} (${e.from} -> ${e.to}).`
              );
            }
          }
        }
      }

      // BFS reachability from rootNode
      const visited = new Set([rootNode]);
      const queue = [rootNode];
      while (queue.length) {
        const cur = queue.shift();
        for (const nxt of (adj.get(cur) || [])) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            queue.push(nxt);
          }
        }
      }
      for (const id of states.keys()) {
        check(visited.has(id), `[${viewName}] Unreachable state node "${id}" from ${rootNode}.`);
        check((outNonSelf.get(id) || 0) >= 1, `[${viewName}] Dead-end state node "${id}" has no outgoing exit transition.`);
      }
    }

    // Verify all UI-00..UI-18 + Unauthenticated + SH-4 + SH-5 are declared in overview
    const ov = views.get('overview');
    if (ov) {
      const ovLabels = [...ov.states.values()].join('\n');
      for (let i = 0; i <= 18; i++) {
        const sid = `UI-${String(i).padStart(2, '0')}`;
        check(new RegExp(`\\b${sid}\\b`).test(ovLabels), `overview is missing declared state node ${sid}.`);
      }
      for (const req of ['Unauthenticated', 'SH-4', 'SH-5']) {
        check(ovLabels.includes(req), `overview is missing declared state node ${req}.`);
      }
    }

    // Verify mobile reflow nodes and SH-3 are real declared state nodes
    const allLabelsJoined = [...allDeclaredLabels].join('\n');
    for (const reqNode of ['UI-01-M', 'UI-13-M', 'SH-3', 'SH-4', 'SH-5', 'Unauthenticated']) {
      check(allLabelsJoined.includes(reqNode), `navigation-model.pu is missing a declared state node for ${reqNode}.`);
    }

    // Verify mandatory contract edges across views
    const MANDATORY_EDGES = [
      ['UI_08', 'UI_09'], ['UI_09', 'UI_10'], ['UI_10', 'UI_08'], ['UI_10', 'UI_07'],
      ['UI_17_a', 'UI_18'], ['UI_18', 'UI_18_b'], ['UI_18_b', 'UI_17_c'],
      ['UI_01', 'UI_06_c'], ['UI_01', 'UI_06_d'], ['UI_01', 'UI_08'], ['UI_01', 'UI_09'],
      ['UI_01', 'UI_10'], ['UI_01', 'UI_11'], ['UI_01', 'UI_12'], ['UI_01', 'UI_13'],
      ['UI_01', 'UI_14_a'], ['UI_01', 'UI_14_d'], ['UI_01', 'UI_15_a'],
      ['UI_01', 'UI_16'], ['UI_01', 'UI_16_b'], ['UI_01', 'UI_17_a'], ['UI_01', 'UI_18'],
      ['UI_01', 'UI_01_M'], ['UI_13', 'UI_13_M'],
    ];
    for (const [a, b] of MANDATORY_EDGES) {
      check(allEdgesAcrossViews.has(`${a}->${b}`), `Missing mandatory contract edge ${a} -> ${b} in navigation-model.pu.`);
    }
  }
}

// 6. Final PDF deliverable exists and is non-empty
const pdfAbs = path.join(root, 'doc/ui-design/ui-design.pdf');
check(fs.existsSync(pdfAbs) && fs.statSync(pdfAbs).size > 10240, 'Missing or empty doc/ui-design/ui-design.pdf.');

if (errors.length) {
  console.error(`UI traceability & navigation check failed with ${errors.length} problem(s):`);
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

console.log('OK: UI wireframes, UC-01..UC-22 traceability, 5 navigation views (reachability, 0 dead ends, RBAC guards), images and PDF deliverable are consistent.');
