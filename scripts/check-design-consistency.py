import re, sys, os, glob
# Design consistency check (#51, updated for #81 and #84 — Submission 3):
# class diagram vs domain model, physical ER diagram, component diagram,
# component allocation, and sequence diagrams.
# Usage: python3 scripts/check-design-consistency.py
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = os.path.join(root, 'doc', 'src')
cd = open(os.path.join(src, 'structure-diagrams', 'class-diagram.pu'), encoding='utf-8').read()

# --- parse class diagram types, tags and operations
types = {}   # name -> {'kind','ops':{name:[nparams...]}, 'public_ops':set, 'attrs':set, 'stereo', 'tags':set, 'home_tag', 'values':set}
cur = None
for line in cd.splitlines():
    m = re.match(r'\s*(abstract\s+)?(class|interface|enum)\s+(\w+)\s*(<<(\w+)>>)?[^{]*\{', line)
    if m:
        cur = m.group(3)
        tag_list = re.findall(r'\$[a-z]+', line)
        types[cur] = {
            'kind': m.group(2),
            'ops': {},
            'public_ops': set(),
            'attrs': set(),
            'stereo': m.group(5),
            'tags': set(tag_list),
            'home_tag': tag_list[0] if tag_list else None,
            'values': set(),
        }
        continue
    if cur and re.match(r'\s*\}', line):
        cur = None; continue
    if cur:
        om = re.match(r'\s*([+\-#~])\s*(\{static\}\s*|\{abstract\}\s*)?(\w+)\((.*)\)', line)
        if om:
            vis = om.group(1)
            params = om.group(4).strip()
            plist = [p for p in re.split(r',(?![^<]*>)', params) if p.strip()] if params else []
            req = len([p for p in plist if '[0..1]' not in p])
            types[cur]['ops'].setdefault(om.group(3), []).extend(range(req, len(plist) + 1))
            if vis == '+':
                types[cur]['public_ops'].add(om.group(3))
            continue
        am = re.match(r'\s*[+\-#~]\s*(\w+)\s*:', line)
        if am:
            types[cur]['attrs'].add(am.group(1)); continue
        vm = re.match(r'\s*([A-Z][A-Z0-9_]+)\s*$', line)
        if vm and types[cur]['kind'] == 'enum':
            types[cur]['values'].add(vm.group(1))

print(f"class diagram: {len(types)} types, {sum(len(t['ops']) for t in types.values())} distinct operation names")
problems = []

# --- domain model concepts present
dm = open(os.path.join(src, 'structure-diagrams', 'domain-model.pu'), encoding='utf-8').read()
for c in re.findall(r'^\s*class\s+(\w+)', dm, re.M):
    if c not in types: problems.append(f"[domain] concept {c} missing in class diagram")

# --- component names (a sequence lifeline may be a component of #46)
comp_names = set(re.findall(r'^\s*component\s+"([^"]+)"', open(os.path.join(src, 'architectural-view', 'component-diagram.pu'), encoding='utf-8').read(), re.M))

# --- sequence diagrams
def split_args(s):
    s = s.strip()
    if not s: return []
    out, depth, buf = [], 0, ''
    for ch in s:
        if ch in '(<[': depth += 1
        if ch in ')>]': depth -= 1
        if ch == ',' and depth == 0: out.append(buf); buf = ''
        else: buf += ch
    out.append(buf)
    return [a for a in out if a.strip()]

PARTICIPANT = re.compile(
    r'^\s*(participant|actor|boundary|control|entity|database|collections)\s+'
    r'(?:(\w+)\s+as\s+"([^"\n]+)"|"([^"\n]+)"\s+as\s+(\w+))'
    r'(?:\s+<<(\w+)>>)?',
    re.M,
)
MESSAGE = re.compile(r'^\s*(\[)?(\w*)\s*(-+>{1,2})\s*(\w+)\s*(?::\s*(.*))?$')
CALL_MESSAGE = re.compile(r'^\s*(\w+)\s*-(?:>>|>)\s*(\w+)\s*:\s*(.*)$')


def sequence_participants(source):
    parts, actors, stereos = {}, set(), {}
    for kind, left_alias, right_label, left_label, right_alias, stereo in PARTICIPANT.findall(source):
        alias = left_alias or right_alias
        parts[alias] = (left_label or right_label).rsplit(':', 1)[-1].strip()
        stereos[alias] = stereo or None
        if kind == 'actor':
            actors.add(alias)
    return parts, actors, stereos


def check_sequence_activations(name, txt, parts):
    active = {}
    block_stack = []
    in_note = False
    for ln, raw in enumerate(txt.splitlines(), 1):
        s = raw.strip()
        if not s or s.startswith("'"):
            continue
        if in_note:
            if re.match(r'^end\s+note\b', s):
                in_note = False
            continue
        if re.match(r'^note\b', s) and ':' not in s:
            in_note = True
            continue
        if re.match(r'^end\s+box\b', s):
            continue

        bm = re.match(r'^(alt|opt|loop|group|par|break|critical)\b', s)
        if bm:
            block_stack.append({'kind': bm.group(1), 'line': ln, 'entry': dict(active), 'branches': []})
            continue
        if re.match(r'^else\b', s):
            if not block_stack or block_stack[-1]['kind'] != 'alt':
                problems.append(f"[{name}:{ln}] unexpected 'else' outside an 'alt' block")
            else:
                block_stack[-1]['branches'].append(dict(active))
                active = dict(block_stack[-1]['entry'])
            continue
        if s == 'end':
            if not block_stack:
                problems.append(f"[{name}:{ln}] unexpected 'end' without matching control block")
            else:
                blk = block_stack.pop()
                blk['branches'].append(dict(active))
                if blk['kind'] in ('opt', 'loop'):
                    if active != blk['entry']:
                        problems.append(
                            f"[{name}:{ln}] unbalanced activation in '{blk['kind']}' block opened at line {blk['line']}: "
                            f"entry={blk['entry']} exit={active}"
                        )
                    active = dict(blk['entry'])
                elif blk['kind'] == 'alt':
                    expected = blk['entry'] if len(blk['branches']) == 1 else blk['branches'][0]
                    for idx, branch_state in enumerate(blk['branches'], 1):
                        if branch_state != expected:
                            problems.append(
                                f"[{name}:{ln}] unbalanced activation across 'alt' branch {idx} opened at line {blk['line']}: "
                                f"expected={expected} got={branch_state}"
                            )
                    active = dict(expected)
            continue

        am = re.match(r'^(activate|deactivate|create|destroy)\s+(\w+)\b', s)
        if am:
            cmd, alias = am.groups()
            if alias not in parts:
                problems.append(f"[{name}:{ln}] '{cmd}' references undeclared alias {alias}")
                continue
            if cmd == 'activate':
                active[alias] = active.get(alias, 0) + 1
            elif cmd == 'deactivate':
                if active.get(alias, 0) <= 0:
                    problems.append(f"[{name}:{ln}] deactivate {alias} without matching activate")
                else:
                    active[alias] -= 1
                    if active[alias] == 0:
                        del active[alias]
            continue

    for blk in block_stack:
        problems.append(f"[{name}:{blk['line']}] unclosed '{blk['kind']}' block at EOF")
    for alias, depth in sorted(active.items()):
        problems.append(f"[{name}] unclosed activation bar for {alias} at EOF (depth={depth})")


for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    name = os.path.basename(f)
    txt = open(f, encoding='utf-8').read()
    parts, actors, stereos = sequence_participants(txt)
    for a, t in parts.items():
        if a in actors:
            continue
        seq_stereo = stereos.get(a)
        if t in types:
            expected_stereo = types[t]['stereo']
            if seq_stereo != expected_stereo:
                problems.append(
                    f"[{name}] lifeline {a} : {t} has stereotype {seq_stereo!r}, class diagram has {expected_stereo!r}"
                )
            continue
        if t in comp_names:
            if seq_stereo not in (None, 'boundary'):
                problems.append(f"[{name}] boundary lifeline {a} : {t} has unexpected stereotype <<{seq_stereo}>>")
            continue
        if not t.endswith('(User)'):
            problems.append(f"[{name}] lifeline {a} : {t} is not a class/interface in the class diagram")
    check_sequence_activations(name, txt, parts)
    in_note = False
    for ln, line in enumerate(txt.splitlines(), 1):
        stripped = line.strip()
        if in_note:
            if re.match(r'^end\s+note\b', stripped):
                in_note = False
            continue
        if re.match(r'^note\b', stripped) and ':' not in stripped:
            in_note = True
            continue
        if not stripped or stripped.startswith("'"):
            continue
        message = MESSAGE.match(line)
        if not message:
            continue
        found_left, caller, arrow, target, label = message.groups()
        label = label or ''
        if caller and caller not in parts:
            problems.append(f"[{name}:{ln}] message caller {caller} is not a declared participant")
        if target not in parts:
            problems.append(f"[{name}:{ln}] message target {target} is not a declared participant")
        if not found_left and not caller:
            continue
        target_type = parts.get(target, '')
        if not arrow.startswith('--') and target_type.endswith('Controller') and (caller in actors or parts.get(caller) == 'Web UI'):
            problems.append(f"[{name}:{ln}] external caller {caller} bypasses the endpoint")
        operation = re.fullmatch(r'(?:<<create>>\s*)?(\w+)\((.*)\)', label.strip())
        if not operation or target_type not in types:
            continue
        t = target_type
        op, args = operation.groups()
        if t == 'ExecutionContext' and op == 'authorize':
            parameters = split_args(args)
            if parameters and parameters[0].strip() not in types['Capability']['values']:
                problems.append(f"[{name}:{ln}] unknown staff capability {parameters[0].strip()}")
        ops = types[t]['ops']
        if op == t:
            continue  # constructor
        if op not in ops:
            problems.append(f"[{name}:{ln}] {t}.{op} does not exist in the class diagram")
        elif len(split_args(args)) not in ops[op]:
            problems.append(f"[{name}:{ln}] {t}.{op} called with {len(split_args(args))} args, class diagram has {ops[op]}")
        for v in re.findall(r'\b([A-Z][A-Z0-9]*_[A-Z0-9_]+|[A-Z]{4,})\b', args):
            if not any(v in tt['values'] for tt in types.values() if tt['kind']=='enum'):
                problems.append(f"[{name}:{ln}] value {v} is not an enum value in the class diagram")

# --- named component contracts, providers and consumers
COMPONENT = re.compile(r'^\s*component\s+"([^"]+)"\s+as\s+(\w+)', re.M)
INTERFACE = re.compile(r'^\s*interface\s+"([^"]+)"\s+as\s+(\w+)', re.M)
PROVIDES = re.compile(r'^\s*(\w+)[ \t]+-(?:up|down|left|right)?-[ \t]+(\w+)[ \t]*(?::[^\n]*)?$', re.M)
REQUIRES = re.compile(r'^\s*(\w+)[ \t]+\.\.[ \t]*(?:up|down|left|right)?[ \t]*>[ \t]+(\w+)[ \t]*(?::[ \t]*([^\n]*))?$', re.M)


def markdown_table(markdown, section, columns):
    heading = f'## {section}\n'
    if heading not in markdown:
        problems.append(f'[allocation] missing section {section}')
        return []
    body = markdown.split(heading, 1)[1].split('\n## ', 1)[0].strip()
    lines = body.split('\n\n', 1)[0].splitlines()
    if len(lines) < 3 or not re.fullmatch(r'\|(?:\s*:?-+:?\s*\|)+', lines[1]):
        problems.append(f'[allocation] missing table header in {section}')
        return []
    rows = []
    for line in lines[2:]:
        cells = tuple(cell.strip() for cell in line.strip('|').split('|'))
        if not (line.startswith('|') and line.endswith('|') and len(cells) == columns and all(cells)):
            problems.append(f'[allocation] invalid {section} row: {line}')
        else:
            rows.append(cells)
    return rows


def report_delta(label, expected, actual):
    for value in sorted(expected - actual):
        problems.append(f'{label} missing {value}')
    for value in sorted(actual - expected):
        problems.append(f'{label} unexpected {value}')


architecture_dir = os.path.join(src, 'architectural-view')
comp = open(os.path.join(architecture_dir, 'component-diagram.pu'), encoding='utf-8').read()
allocation = open(os.path.join(architecture_dir, 'component-allocation.md'), encoding='utf-8').read()
all_ports_cd = {name for name, info in types.items() if info['kind'] == 'interface' and '$ports' in info['tags']}
class_dependencies = {(a, b) for a, b, _ in REQUIRES.findall(cd)}
REALIZES = re.compile(r'^\s*(\w+)[ \t]+\.\.(?:up|down|left|right)?\|>[ \t]+(\w+)\b', re.M)
class_realizations = set(REALIZES.findall(cd))

modules = {}
allocated_ports = set()
for module, controller, _, ports in markdown_table(allocation, 'Module and port ownership', 4):
    if module in modules:
        problems.append(f'[allocation] repeated module {module}')
    if controller not in types or (not controller.endswith('Controller') and controller != 'Scheduler'):
        problems.append(f'[allocation] unknown application class {controller}')
    modules[module] = controller
    if ports != '—':
        allocated_ports.update((module, port.strip()) for port in ports.split(','))
expected_class_ports = {(a, b) for a, b in class_dependencies if a in set(modules.values()) and b in all_ports_cd}
report_delta('[allocation] class port', expected_class_ports, {(modules[m], p) for m, p in allocated_ports})

contracts = {}
mapped_ops_by_controller = {}
for interface, module, operation_list in markdown_table(allocation, 'Application contracts', 3):
    if interface in contracts:
        problems.append(f'[allocation] repeated contract {interface}')
    operations = {op.strip().strip('`') for op in operation_list.split(',')}
    contracts[interface] = (module, operations)
    controller = modules.get(module)
    if controller not in types:
        problems.append(f'[allocation] unknown provider {module} for {interface}')
    else:
        mapped_ops_by_controller.setdefault(controller, set()).update(operations)
        for op in sorted(operations - types[controller]['ops'].keys()):
            problems.append(f'[allocation] {controller}.{op} for {interface} is not declared')
report_delta('[allocation] contract provider', set(modules), {m for m, _ in contracts.values()})
for app_class in sorted(name for name in types if name.endswith('Controller') or name == 'Scheduler'):
    missing_ops = types[app_class]['public_ops'] - mapped_ops_by_controller.get(app_class, set())
    for op in sorted(missing_ops):
        problems.append(f'[allocation] public operation {app_class}.{op} is not mapped in Application contracts')
entry_interfaces = {name for name, _, _ in markdown_table(allocation, 'Entry contracts', 3)}
known_interfaces = all_ports_cd | contracts.keys() | entry_interfaces

# --- V8 Observer & Design Pattern allocation checks
allowed_v8_components = {
    'Workflow Services',
    'Business Model (Domain)',
    'Provider Adapters (Infrastructure)',
}
v8_allocated_ports = set()
v8_documented_classes = set()
v8_class_ports = {}
v8_section_matches = list(re.finditer(
    r'^##\s+([^\n]*(?:V8|Design Pattern|Domain Events|Workflow Services)[^\n]*)\n([\s\S]*?)(?=^##\s+|\Z)',
    allocation, re.M | re.I,
))
if not v8_section_matches:
    problems.append('[allocation] missing V8 Domain Events & Design Pattern Allocation section in component-allocation.md')
for sec_match in v8_section_matches:
    sec_title = sec_match.group(1).strip()
    sec_body = sec_match.group(2)
    for cls_ref, mem_ref in re.findall(r'`([A-Z][A-Za-z0-9]*)\.([a-z][A-Za-z0-9]*)`', sec_body):
        if cls_ref not in types:
            problems.append(f'[allocation:{sec_title}] unknown class {cls_ref}')
        elif mem_ref not in types[cls_ref]['ops'] and mem_ref not in types[cls_ref]['attrs']:
            problems.append(f'[allocation:{sec_title}] {cls_ref}.{mem_ref} is not declared in the class diagram')
    for table_block in re.findall(r'(?:^\|[^\n]+\n){3,}', sec_body, re.M):
        tlines = [tl.strip() for tl in table_block.strip().splitlines()]
        if len(tlines) < 3 or not re.fullmatch(r'\|(?:\s*:?-+:?\s*\|)+', tlines[1]):
            continue
        headers = [h.strip().lower() for h in tlines[0].strip('|').split('|')]
        for row_line in tlines[2:]:
            cells = [c.strip() for c in row_line.strip('|').split('|')]
            if len(cells) != len(headers):
                continue
            if any(k in headers[0] for k in ('component', 'module', 'layer')):
                comp_cell = cells[0].strip('` ')
                if comp_cell not in allowed_v8_components:
                    problems.append(
                        f'[allocation:{sec_title}] unknown V8 architectural component {comp_cell!r} '
                        f'(expected one of: {", ".join(sorted(allowed_v8_components))})'
                    )
            row_map = dict(zip(headers, cells))
            row_classes = []
            for h, val in row_map.items():
                if any(k in h for k in ('class', 'participant', 'listener')):
                    for tok in re.findall(r'\b([A-Z][A-Za-z0-9]*)\b', val):
                        if tok in types:
                            row_classes.append(tok)
                    for tok in re.findall(r'\b([A-Z][a-z]+[A-Z][A-Za-z0-9]*)\b', val):
                        if tok not in types and tok not in known_interfaces:
                            problems.append(f'[allocation:{sec_title}] unknown class {tok} in row {row_line}')
            row_ports = []
            for h, val in row_map.items():
                if any(k in h for k in ('port', 'dependenc', 'repositor')):
                    if val not in ('—', '-', 'none', 'None', ''):
                        for tok in re.findall(r'\b([A-Z][A-Za-z0-9]*)\b', val):
                            if tok in all_ports_cd:
                                row_ports.append(tok)
            if row_classes:
                v8_documented_classes.update(row_classes)
            if row_classes and row_ports:
                for p in row_ports:
                    if not any((c, p) in class_dependencies or (c, p) in class_realizations for c in row_classes):
                        problems.append(
                            f'[allocation:{sec_title}] port {p} listed for {", ".join(row_classes)} has no class dependency or realization'
                        )
                for c in row_classes:
                    v8_class_ports.setdefault(c, set()).update(row_ports)
                comp_cell = cells[0].strip('` ')
                for p in row_ports:
                    v8_allocated_ports.add((comp_cell, p))

required_v8_observer_classes = ('DomainEventPublisher', 'StaffNotifier', 'AlertRuleEvaluator')
v8_observer_port_deps = (
    ('StaffNotifier', 'WorkRepository'),
    ('StaffNotifier', 'UserRepository'),
    ('AlertRuleEvaluator', 'WorkRepository'),
    ('AlertRuleEvaluator', 'InvoiceRepository'),
)
for sub, sup in (
    ('StaffNotifier', 'DomainEventListener'),
    ('AlertRuleEvaluator', 'DomainEventListener'),
):
    if (sub, sup) not in class_realizations:
        problems.append(f'[v8] missing realization {sub} ..|> {sup} in class diagram')
for src_cls, dst_port in v8_observer_port_deps:
    if (src_cls, dst_port) not in class_dependencies:
        problems.append(f'[v8] missing dependency {src_cls} ..> {dst_port} in class diagram')
if v8_section_matches:
    for cls_name in required_v8_observer_classes:
        if cls_name not in v8_documented_classes:
            problems.append(f'[allocation:V8] missing required V8 Observer class {cls_name} in component-allocation.md')
    expected_v8_observer_ports = set(v8_observer_port_deps) | {
        (src_cls, dst_port)
        for src_cls, dst_port in class_dependencies
        if src_cls in required_v8_observer_classes and dst_port in all_ports_cd
    }
    for src_cls, dst_port in sorted(expected_v8_observer_ports):
        if dst_port not in v8_class_ports.get(src_cls, set()):
            problems.append(
                f'[allocation:V8] {src_cls} is missing documented port dependency {dst_port} in component-allocation.md'
            )

v8_label_sources = {'StaffNotifier', 'AlertRuleEvaluator', 'DomainEventPublisher', 'InvoiceState',
                    'Subscription', 'CommercialException', 'SystemTimer', 'Scheduler'}
for src_cls, dst_cls, dep_label in REQUIRES.findall(cd):
    dep_label = dep_label.strip()
    if not dep_label or (src_cls not in v8_label_sources and dst_cls != 'DomainEventPublisher'):
        continue
    if src_cls not in types or dst_cls not in types:
        continue
    for tok in (t.strip() for t in dep_label.split(',')):
        om = re.fullmatch(r'([a-z][A-Za-z0-9]*)(?:\(\))?', tok)
        if not om:
            continue
        op_name = om.group(1)
        if op_name not in types[dst_cls]['ops'] and op_name not in types[src_cls]['ops']:
            problems.append(f'[class-dep] {src_cls} ..> {dst_cls} cites unknown operation {op_name}')

views = {}
port_providers = set()
port_consumers = set()
for view_name, view in re.findall(r'@startuml[ \t]+(\S+)[ \t]*\n(.*?)@enduml', comp, re.S):
    components = {alias: name for name, alias in COMPONENT.findall(view)}
    interfaces = {alias: name for name, alias in INTERFACE.findall(view)}
    provides = set(PROVIDES.findall(view))
    requires = {(a, b, label.strip()) for a, b, label in REQUIRES.findall(view)}
    views[view_name] = components, interfaces, provides, requires
    for line in view.splitlines():
        if not line.lstrip().startswith("'") and re.search(r'\bUC-\d{2}\b', line):
            problems.append(f'[component:{view_name}] use-case ID inside a diagram label: {line.strip()}')
    for name in sorted(interfaces.values()):
        if name not in known_interfaces:
            problems.append(f'[component:{view_name}] unknown interface or transport label {name}')
    interface_users = {b for _, b, _ in requires}
    connected = {a for a, _, _ in requires} | {b for _, b, _ in requires} | {a for a, b in provides if b in interface_users}
    for isolated in sorted(components.keys() - connected):
        problems.append(f'[component:{view_name}] unconnected component {components[isolated]}')
    for a, b in sorted(provides):
        if a not in components or b not in interfaces:
            problems.append(f'[component:{view_name}] invalid provider {a} -> {b}')
        if interfaces.get(b) in all_ports_cd:
            port_providers.add((a, interfaces[b]))
    for a, b, _ in sorted(requires):
        if a not in components or b not in (interfaces.keys() | components.keys()):
            problems.append(f'[component:{view_name}] undeclared dependency {a} -> {b}')
        if b in interfaces and not any(port == b for _, port in provides):
            problems.append(f'[component:{view_name}] {a} requires {b} without a provider')
        if interfaces.get(b) in all_ports_cd and a in components:
            port_consumers.add((components[a], interfaces[b]))

expected_providers = {(a, p) for a, p in class_realizations if p in all_ports_cd}
report_delta('[component] class port provider', expected_providers, port_providers)
diagram_consumer_modules = {m for m, _ in port_consumers}
effective_allocated_ports = set(allocated_ports) | {
    (m, p) for m, p in v8_allocated_ports if m in diagram_consumer_modules
}
report_delta('[component] diagram port consumer', effective_allocated_ports, port_consumers)
for port in sorted(all_ports_cd):
    if not any(target == port for _, target in port_providers):
        problems.append(f'[component] class port {port} has no provider in a component view')
    if not any(target == port for _, target in port_consumers):
        problems.append(f'[component] class port {port} has no consumer in a component view')

if 'component-application' not in views:
    problems.append('[component] missing application collaboration view')
else:
    components, interfaces = {}, {}
    actual_contracts = set()
    actual_calls = set()
    actual_collaborations = set()
    for name, (module_nodes, contract_nodes, providers, consumers) in views.items():
        if name == 'component-application' or name.startswith('component-application-'):
            for alias, label in module_nodes.items():
                if alias in components and components[alias] != label:
                    problems.append(
                        f'[component:{name}] alias {alias} maps to {label!r}, conflicting with {components[alias]!r}'
                    )
            for alias, label in contract_nodes.items():
                if alias in interfaces and interfaces[alias] != label:
                    problems.append(
                        f'[component:{name}] interface alias {alias} maps to {label!r}, conflicting with {interfaces[alias]!r}'
                    )
            components.update(module_nodes)
            interfaces.update(contract_nodes)
            for a, b in providers:
                if a in module_nodes and b in contract_nodes:
                    actual_contracts.add((module_nodes[a], contract_nodes[b]))
            for caller, port, labels in sorted(consumers):
                source_module = module_nodes.get(caller)
                interface = contract_nodes.get(port)
                if source_module not in modules or interface not in contracts:
                    continue
                target_module, operations = contracts[interface]
                for op in (op.strip() for op in labels.split(',')):
                    if op not in operations:
                        problems.append(f'[component] {source_module} calls unknown operation {interface}.{op}')
                    if source_module == 'Scheduler' and target_module in modules:
                        actual_calls.add((modules[target_module], op))
                    else:
                        actual_collaborations.add((source_module, target_module, op))
    boundary_components = {'Staff Web Endpoint', 'REST API', 'Integration Endpoint', 'System Timer'}
    report_delta('[allocation] application module', set(components.values()) - boundary_components, set(modules))
    report_delta('[component] application contract', {(module, name) for name, (module, _) in contracts.items()}, actual_contracts)

    expected_calls = {(owner, op.strip()) for caller, owner, labels in REQUIRES.findall(cd) if caller == 'Scheduler' and owner in modules.values() for op in labels.split(',')}
    report_delta('[component] Scheduler call', expected_calls, actual_calls)
    required_collaborations = {
        ('Subscription Lifecycle', 'Debt Inquiry', 'queryObligations'),
        ('Debt Inquiry', 'External Access', 'authorizeExternalRequest'),
        ('Invoice Issuance', 'Financial Approval', 'requestApproval'),
        ('Invoice Issuance', 'Invoice Delivery', 'sendInvoice'),
    }
    report_delta('[component] application collaboration', required_collaborations, actual_collaborations)
    for source, target, _ in sorted(actual_collaborations):
        if source in modules and target in modules and modules[source] != modules[target] and (modules[source], modules[target]) not in class_dependencies:
            problems.append(f'[component] {source} -> {target} lacks its cross-class dependency')

# --- Physical ER diagram validation
ER_ENTITY = re.compile(r'^\s*entity\s+"([^"]+)"\s+as\s+(\w+)\s*\{')
ER_COL = re.compile(r'^\s*(\*)?(\w+)\s*:\s*([A-Z]+(?:\[[^\]]+\])?)(?:\s+\[([^\]]+)\])?')
ER_EDGE = re.compile(r'^\s*(\w+)\s+([|o}{]+)(?:--|\.\.)([|o}{]+)\s+(\w+)\s*(?::\s*(.*))?$')

# Non-persisted V1-V5 value objects/DTOs, serialized columns, and Option 2 scope-note exclusions.
# Persisted Fiscal Core + Observer tables (including issued_snapshots and notification_preferences)
# MUST NOT be in this allowlist so their presence is enforced.
ER_NON_PERSISTED_CLASSES = {
    'CustomerData',         # transient input DTO
    'SubscriptionTerms',    # transient input DTO
    'InvoiceProposal',      # transient input DTO
    'Money',                # embedded amount + currency columns
    'DownloadLink',         # stateless signed token VO
    'DebtSnapshot',         # computed on-demand VO
    'ProposalSnapshot',     # serialized in approval_requests.proposal_snapshot
    'ReportFilters',        # serialized in report_outputs.filters_json
    'SearchFilters',        # transient UI query VO
    'WorkItem',             # transient workspace queue projection DTO
    'FinancialIndicators',  # computed reporting DTO
    'HealthSummary',        # computed monitoring DTO
    'SavedView',            # Option 2 scope-note exclusion (workspace UI preference)
}
# Option 2 scope-note exclusions for secondary join/collection tables (documented in ER notes):
ER_SCOPE_NOTE_OMITTED_TABLES = {
    'saved_views',
    'user_favourite_customers',
    'user_recent_customers',
    'policy_holidays',
    'user_capabilities',
}
all_enum_values = {v for info in types.values() if info['kind'] == 'enum' for v in info['values']}


def camel_to_snake(name):
    return re.sub(r'(?<!^)(?=[A-Z])', '_', name).lower()


def pluralize_table(snake):
    if snake.endswith('y') and len(snake) > 1 and snake[-2] not in 'aeiou':
        return snake[:-1] + 'ies'
    if snake.endswith(('s', 'x')):
        return snake + 'es'
    return snake + 's'


# Minimal explicit alias map for role-named FKs whose column name does not end in parent PK:
# (child_alias, fk_column) -> parent_alias
ER_FK_PARENT_ALIASES = {}


def validate_er_diagram(path):
    er_name = os.path.basename(path)
    er_txt = open(path, encoding='utf-8').read()
    entities = {}  # alias -> {'table', 'pks': list, 'cols': dict(col->(nn, tags)), 'fks': list((col, nn, tags))}
    edges = []     # (ln, parent, child, parent_card, child_card, label)
    cur_ent = None
    in_note = False
    for ln, raw in enumerate(er_txt.splitlines(), 1):
        s = raw.strip()
        if not s or s.startswith("'"):
            continue
        if in_note:
            if re.match(r'^end\s+note\b', s):
                in_note = False
                continue
            for lit in re.findall(r"'([A-Z][A-Z0-9]*_[A-Z0-9_]+|[A-Z]{4,})'", s):
                if lit not in all_enum_values:
                    problems.append(f'[{er_name}:{ln}] quoted enum literal {lit!r} does not exist in class-diagram.pu')
            continue
        if re.match(r'^note\b', s):
            if ':' in s:
                for lit in re.findall(r"'([A-Z][A-Z0-9]*_[A-Z0-9_]+|[A-Z]{4,})'", s):
                    if lit not in all_enum_values:
                        problems.append(f'[{er_name}:{ln}] quoted enum literal {lit!r} does not exist in class-diagram.pu')
            else:
                in_note = True
            continue
        em = ER_ENTITY.match(raw)
        if em:
            table_name, alias = em.groups()
            if alias in entities:
                problems.append(f'[{er_name}:{ln}] duplicate entity alias {alias}')
            entities[alias] = {'table': table_name, 'pks': [], 'cols': {}, 'fks': []}
            cur_ent = alias
            continue
        if cur_ent:
            if re.match(r'^\s*\}', raw):
                cur_ent = None
                continue
            for lit in re.findall(r"'([A-Z][A-Z0-9]*_[A-Z0-9_]+|[A-Z]{4,})'", s):
                if lit not in all_enum_values:
                    problems.append(f'[{er_name}:{ln}] quoted enum literal {lit!r} does not exist in class-diagram.pu')
            cm = ER_COL.match(raw)
            if cm:
                not_null = bool(cm.group(1))
                col = cm.group(2)
                tags = {t.strip().upper() for t in (cm.group(4) or '').split(',') if t.strip()}
                entities[cur_ent]['cols'][col] = (not_null, tags)
                if 'PK' in tags:
                    entities[cur_ent]['pks'].append(col)
                if 'FK' in tags:
                    entities[cur_ent]['fks'].append((col, not_null, tags))
            continue
        rm = ER_EDGE.match(raw)
        if rm:
            left, lcard, rcard, right, label = rm.groups()
            # Orient edge as (parent, child, parent_card, child_card)
            left_many = '{' in lcard or '}' in lcard
            right_many = '{' in rcard or '}' in rcard
            if left_many and not right_many:
                parent, child, pcard, ccard = right, left, rcard, lcard
            elif right_many and not left_many:
                parent, child, pcard, ccard = left, right, lcard, rcard
            elif lcard in ('|o', 'o|') and rcard == '||':
                parent, child, pcard, ccard = right, left, rcard, lcard
            else:
                parent, child, pcard, ccard = left, right, lcard, rcard
            edges.append((ln, parent, child, pcard, ccard, (label or '').strip()))

    print(f'ER diagram: {er_name} ({len(entities)} entities, {len(edges)} relationships)')
    incoming = {alias: [] for alias in entities}
    for ln, parent, child, pcard, ccard, label in edges:
        if parent not in entities:
            problems.append(f'[{er_name}:{ln}] Crow\'s Foot edge references undeclared entity {parent}')
        if child not in entities:
            problems.append(f'[{er_name}:{ln}] Crow\'s Foot edge references undeclared entity {child}')
        if parent in entities and child in entities:
            incoming[child].append((ln, parent, pcard, ccard, label))

    for alias, info in sorted(entities.items()):
        fks = info['fks']
        inc = incoming[alias]
        nn_fks = sum(1 for _, nn, _ in fks if nn)
        null_fks = len(fks) - nn_fks
        mand_edges = sum(1 for _, _, pcard, _, _ in inc if pcard == '||')
        opt_edges = sum(1 for _, _, pcard, _, _ in inc if 'o' in pcard)
        if len(fks) != len(inc):
            problems.append(
                f'[{er_name}] {alias} declares {len(fks)} [FK] column(s) but has {len(inc)} incoming Crow\'s Foot edge(s)'
            )
        elif nn_fks != mand_edges or null_fks != opt_edges:
            problems.append(
                f'[{er_name}] {alias} FK nullability mismatch: {nn_fks} NOT NULL (*) / {null_fks} nullable FK(s) '
                f'vs {mand_edges} mandatory (||) / {opt_edges} optional (|o) incoming edge(s)'
            )

        # Match every [FK] column to an incoming parent PK (exact or _<pk> suffix, or explicit alias)
        # and verify per-parent nullability and child-side cardinality for single-column UNIQUE / sole-PK FKs.
        inc_parents = {p for _, p, _, _, _ in inc}
        parent_fk_counts = {}
        unique_fks_by_parent = {}
        all_matched = True
        for col, nn, tags in fks:
            alias_target = ER_FK_PARENT_ALIASES.get((alias, col))
            if alias_target is not None:
                cands = [alias_target] if alias_target in inc_parents else []
            else:
                cands = [
                    p for p in inc_parents
                    if len(entities[p]['pks']) == 1
                    and (col == entities[p]['pks'][0] or col.endswith('_' + entities[p]['pks'][0]))
                ]
            if len(cands) != 1:
                all_matched = False
                if len(cands) == 0:
                    problems.append(
                        f'[{er_name}] {alias}.{col} [FK] does not match any incoming parent PK '
                        f'(incoming parents: {", ".join(sorted(inc_parents)) or "none"})'
                    )
                else:
                    problems.append(
                        f'[{er_name}] {alias}.{col} [FK] ambiguously matches multiple incoming parents: '
                        f'{", ".join(sorted(cands))}'
                    )
                continue
            p = cands[0]
            nn_c, null_c = parent_fk_counts.get(p, (0, 0))
            parent_fk_counts[p] = (nn_c + (1 if nn else 0), null_c + (0 if nn else 1))
            if 'UNIQUE' in tags or ('PK' in tags and len(info['pks']) == 1):
                unique_fks_by_parent.setdefault(p, []).append(col)

        if all_matched and len(fks) == len(inc) and nn_fks == mand_edges and null_fks == opt_edges:
            parent_edge_counts = {}
            for _, p, pcard, _, _ in inc:
                m_c, o_c = parent_edge_counts.get(p, (0, 0))
                parent_edge_counts[p] = (m_c + (1 if pcard == '||' else 0), o_c + (1 if 'o' in pcard else 0))
            for p in sorted(inc_parents):
                fk_pair = parent_fk_counts.get(p, (0, 0))
                edge_pair = parent_edge_counts.get(p, (0, 0))
                if fk_pair != edge_pair:
                    problems.append(
                        f'[{er_name}] {p} -> {alias} FK nullability mismatch: '
                        f'FKs(NOT NULL={fk_pair[0]}, nullable={fk_pair[1]}) vs edges(||={edge_pair[0]}, |o={edge_pair[1]})'
                    )

        for p in sorted(inc_parents):
            u_cols = unique_fks_by_parent.get(p, [])
            p_edges = [(ln, ccard) for ln, ep, _, ccard, _ in inc if ep == p]
            one_to_one_edges = [e for e in p_edges if '{' not in e[1] and '}' not in e[1]]
            many_edges = [e for e in p_edges if '{' in e[1] or '}' in e[1]]
            if len(one_to_one_edges) < len(u_cols):
                bad_lines = ', '.join(f'L{ln} ({ccard})' for ln, ccard in many_edges)
                problems.append(
                    f'[{er_name}] {p} -> {alias} uses crow\'s-foot many cardinality ({bad_lines}) '
                    f'for single-column UNIQUE/sole-PK FK ({", ".join(u_cols)})'
                )
            if len(one_to_one_edges) > len(u_cols):
                bad_lines = ', '.join(f'L{ln} ({ccard})' for ln, ccard in one_to_one_edges)
                problems.append(
                    f'[{er_name}] {p} -> {alias} uses 1/0..1 child cardinality ({bad_lines}) '
                    f'without a single-column [FK, UNIQUE] or sole [PK, FK] referencing {p}'
                )

    # Core persisted class -> ER table parity (V1-V5 classes minus explicit non-persisted allowlist)
    table_names = {info['table'] for info in entities.values()}
    reported_missing_tables = set()
    v1_v5_tags = {'$customers', '$invoicing', '$collections', '$access', '$operations'}
    for cls_name, info in sorted(types.items()):
        if info['kind'] != 'class' or info['home_tag'] not in v1_v5_tags:
            continue
        if cls_name in ER_NON_PERSISTED_CLASSES:
            continue
        snake = camel_to_snake(cls_name)
        plural = pluralize_table(snake)
        if snake not in table_names and plural not in table_names:
            problems.append(
                f'[{er_name}] persisted class {cls_name} has no matching table ({plural} or {snake})'
            )
            reported_missing_tables.update((plural, snake))

    # Explicit post-PR #106 & Option 2 Fiscal Core checks
    for required_table in ('issued_snapshots', 'notification_preferences'):
        if required_table not in table_names and required_table not in reported_missing_tables:
            problems.append(f'[{er_name}] required persisted table {required_table!r} is missing')
    notif_entity = next((info for info in entities.values() if info['table'] == 'notifications'), None)
    if notif_entity is not None and 'channel' not in notif_entity['cols']:
        problems.append(f'[{er_name}] notifications table is missing required column \'channel\' (Notification.channel)')


er_files = sorted(glob.glob(os.path.join(src, 'data-design', 'er-diagram*.pu')))
if not er_files:
    problems.append('[er] no er-diagram*.pu found under doc/src/data-design/')
for f in er_files:
    validate_er_diagram(f)

# --- sequence calls between controllers, Scheduler, ports/repositories and DomainEventPublisher
for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    txt = open(f, encoding='utf-8').read()
    parts, _, _ = sequence_participants(txt)
    missing = set()
    in_note = False
    for line in txt.splitlines():
        stripped = line.strip()
        if in_note:
            if re.match(r'^end\s+note\b', stripped):
                in_note = False
            continue
        if re.match(r'^note\b', stripped) and ':' not in stripped:
            in_note = True
            continue
        match = CALL_MESSAGE.match(line)
        if not match:
            continue
        caller, target, _ = match.groups()
        owner, callee = parts.get(caller, ''), parts.get(target, '')
        if not owner or not callee or owner == callee:
            continue
        needs_dep = (
            (owner.endswith('Controller') and (callee in all_ports_cd or callee == 'DomainEventPublisher' or callee.endswith('Controller')))
            or (owner == 'Scheduler' and (callee.endswith('Controller') or callee == 'DomainEventPublisher' or callee in all_ports_cd))
        )
        if needs_dep and (owner, callee) not in class_dependencies:
            missing.add((owner, callee))
    for owner, callee in sorted(missing):
        problems.append(f"[{os.path.basename(f)}] {owner} calls {callee} without a class dependency")

print(f"\n{len(problems)} problems")
for p in problems: print(' -', p)
sys.exit(1 if problems else 0)
