import re, sys, os, glob
# Design consistency check (#51, updated for #81): class diagram vs domain model,
# component diagram, sequence diagrams and (when present) the ER diagram.
# Usage: python3 scripts/check-design-consistency.py
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = os.path.join(root, 'doc', 'src')
cd = open(os.path.join(src, 'structure-diagrams', 'class-diagram.pu'), encoding='utf-8').read()

# --- parse class diagram types, tags and operations
types = {}   # name -> {'kind','ops':{name:[nparams...]}, 'attrs':set, 'stereo', 'tags':set, 'values':set}
cur = None
for line in cd.splitlines():
    m = re.match(r'\s*(abstract\s+)?(class|interface|enum)\s+(\w+)\s*(<<(\w+)>>)?[^{]*\{', line)
    if m:
        cur = m.group(3)
        tags = set(re.findall(r'\$[a-z]+', line))
        types[cur] = {'kind': m.group(2), 'ops': {}, 'attrs': set(), 'stereo': m.group(5), 'tags': tags, 'values': set()}
        continue
    if cur and re.match(r'\s*\}', line):
        cur = None; continue
    if cur:
        om = re.match(r'\s*[+\-#~]\s*(\{static\}\s*|\{abstract\}\s*)?(\w+)\((.*)\)', line)
        if om:
            params = om.group(3).strip()
            plist = [p for p in re.split(r',(?![^<]*>)', params) if p.strip()] if params else []
            req = len([p for p in plist if '[0..1]' not in p])
            types[cur]['ops'].setdefault(om.group(2), []).extend(range(req, len(plist) + 1))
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
    r'(?:(\w+)\s+as\s+"([^"\n]+)"|"([^"\n]+)"\s+as\s+(\w+))', re.M,
)
MESSAGE = re.compile(r'^\s*\[?(\w*)\s*-+>{1,2}\s*(\w+)\s*:\s*(.*)$')


def sequence_participants(source):
    parts, actors = {}, set()
    for kind, left_alias, right_label, left_label, right_alias in PARTICIPANT.findall(source):
        alias = left_alias or right_alias
        parts[alias] = (left_label or right_label).rsplit(':', 1)[-1].strip()
        if kind == 'actor':
            actors.add(alias)
    return parts, actors


for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    name = os.path.basename(f)
    txt = open(f, encoding='utf-8').read()
    parts, actors = sequence_participants(txt)
    for a, t in parts.items():
        if a in actors or t in comp_names: continue
        if t not in types and not t.endswith('(User)'):
            problems.append(f"[{name}] lifeline {a} : {t} is not a class/interface in the class diagram")
    for ln, line in enumerate(txt.splitlines(), 1):
        message = MESSAGE.match(line)
        if not message:
            continue
        caller, target, label = message.groups()
        target_type = parts.get(target, '')
        if target_type.endswith('Controller') and (caller in actors or parts.get(caller) == 'Web UI'):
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
class_realizations = set(re.findall(r'^(\w+)\s+\.\.\|>\s+(\w+)', cd, re.M))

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
for interface, module, operation_list in markdown_table(allocation, 'Application contracts', 3):
    if interface in contracts:
        problems.append(f'[allocation] repeated contract {interface}')
    operations = {op.strip().strip('`') for op in operation_list.split(',')}
    contracts[interface] = (module, operations)
    controller = modules.get(module)
    if controller not in types:
        problems.append(f'[allocation] unknown provider {module} for {interface}')
    else:
        for op in sorted(operations - types[controller]['ops'].keys()):
            problems.append(f'[allocation] {controller}.{op} for {interface} is not declared')
report_delta('[allocation] contract provider', set(modules), {m for m, _ in contracts.values()})
entry_interfaces = {name for name, _, _ in markdown_table(allocation, 'Entry contracts', 3)}
known_interfaces = all_ports_cd | contracts.keys() | entry_interfaces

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
report_delta('[component] diagram port consumer', allocated_ports, port_consumers)
for port in sorted(all_ports_cd):
    if not any(target == port for _, target in port_providers):
        problems.append(f'[component] class port {port} has no provider in a component view')
    if not any(target == port for _, target in port_consumers):
        problems.append(f'[component] class port {port} has no consumer in a component view')

if 'component-application' not in views:
    problems.append('[component] missing application collaboration view')
else:
    components, interfaces, provides, requires = {}, {}, set(), set()
    for name, (module_nodes, contract_nodes, providers, consumers) in views.items():
        if name == 'component-application' or name.startswith('component-application-'):
            components.update(module_nodes)
            interfaces.update(contract_nodes)
            provides.update(providers)
            requires.update(consumers)
    boundary_components = {'Staff Web Endpoint', 'REST API', 'Integration Endpoint', 'System Timer'}
    report_delta('[allocation] application module', set(components.values()) - boundary_components, set(modules))
    actual_contracts = {(components[a], interfaces[b]) for a, b in provides if a in components and b in interfaces}
    report_delta('[component] application contract', {(module, name) for name, (module, _) in contracts.items()}, actual_contracts)

    expected_calls = {(owner, op.strip()) for caller, owner, labels in REQUIRES.findall(cd) if caller == 'Scheduler' and owner in modules.values() for op in labels.split(',')}
    actual_calls = set()
    actual_collaborations = set()
    for caller, port, labels in sorted(requires):
        source_module = components.get(caller)
        interface = interfaces.get(port)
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

# --- ER diagram (if present)
for f in glob.glob(os.path.join(src, 'data-design', 'er-diagram*.pu')):
    print('ER diagram found:', os.path.basename(f), '(check tables against classes manually)')

# --- controller -> port/repository calls in sequences must be declared dependencies in the class diagram
for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    txt = open(f, encoding='utf-8').read()
    parts, _ = sequence_participants(txt)
    missing = set()
    for caller, target, _ in (match.groups() for line in txt.splitlines() if (match := MESSAGE.match(line))):
        owner, port = parts.get(caller, ''), parts.get(target, '')
        if owner.endswith('Controller') and port in all_ports_cd and (owner, port) not in class_dependencies:
            missing.add((owner, port))
    for owner, port in sorted(missing):
        problems.append(f"[{os.path.basename(f)}] {owner} calls {port} without a class dependency")

print(f"\n{len(problems)} problems")
for p in problems: print(' -', p)
sys.exit(1 if problems else 0)
