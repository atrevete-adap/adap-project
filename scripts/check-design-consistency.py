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

for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    name = os.path.basename(f)
    txt = open(f, encoding='utf-8').read()
    parts = {}
    for m in re.finditer(r'^\s*(participant|actor|boundary|control|entity|database|collections)\s+(\w+)\s+as\s+"([^"]+)"', txt, re.M):
        alias, label = m.group(2), m.group(3)
        typ = label.split(':')[-1].strip() if ':' in label else label.strip()
        parts[alias] = typ
    for m in re.finditer(r'^\s*(participant|actor)\s+"([^"]+)"\s+as\s+(\w+)', txt, re.M):
        label = m.group(2); parts[m.group(3)] = label.split(':')[-1].strip()
    actors = set(re.findall(r'^\s*actor\s+(\w+)', txt, re.M))
    for a, t in parts.items():
        if a in actors or t in comp_names: continue
        if t not in types and not t.endswith('(User)'):
            problems.append(f"[{name}] lifeline {a} : {t} is not a class/interface in the class diagram")
    for ln, line in enumerate(txt.splitlines(), 1):
        m = re.match(r'\s*\[?(\w*)\s*-+>\s*(\w+)\s*:\s*(<<create>>\s*)?(\w+)\((.*)\)\s*$', line)
        if not m: continue
        tgt, op, args = m.group(2), m.group(4), m.group(5)
        t = parts.get(tgt)
        if t is None or t not in types: continue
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

# --- named component contracts and allocation across the four views
all_ports_cd = {t for t, v in types.items() if v['kind'] == 'interface' and ('$ports' in v['tags'] or v['stereo'] == 'port')}
ports_cd = sorted(t for t in all_ports_cd if not t.endswith('Repository'))
repos_cd = sorted(t for t in all_ports_cd if t.endswith('Repository'))
comp = open(os.path.join(src, 'architectural-view', 'component-diagram.pu'), encoding='utf-8').read()
all_components = dict((a, n) for n, a in re.findall(r'^\s*component\s+"([^"]+)"\s+as\s+(\w+)', comp, re.M))
for text in re.findall(r'^\s*(?:component|interface|\w+\s+\.\.>).+$', comp, re.M):
    if re.search(r'\bUC-\d\d\b', text):
        problems.append(f"[component] use-case ID inside a diagram label: {text.strip()}")
for view in re.findall(r'@startuml[^\n]*\n([\s\S]*?)@enduml', comp):
    interfaces = dict((a, n) for n, a in re.findall(r'^\s*interface\s+"([^"]+)"\s+as\s+(\w+)', view, re.M))
    components = set(re.findall(r'^\s*component\s+"[^"]+"\s+as\s+(\w+)', view, re.M))
    providers = set(re.findall(r'^\s*(\w+)\s+-(?:up|down|left|right)?-\s+(\w+)\s*$', view, re.M))
    requires = re.findall(r'^\s*(\w+)\s+\.\.>\s+(\w+)', view, re.M)
    for a, b in providers | set(requires):
        if a not in components or b not in (interfaces.keys() | components):
            problems.append(f"[component] undeclared endpoint {a} -> {b}")
    for a, b in requires:
        if b in interfaces and not any(p == b for _, p in providers):
            problems.append(f"[component] {a} requires {b}, which has no provider in that view")
    for n in interfaces.values():
        if re.fullmatch(r'HTTPS?|JSON|SQL|HTTPS?\s*/\s*JSON', n, re.I):
            problems.append(f"[component] transport used as an interface name: {n}")

ports_comp = set(re.findall(r'^\s*interface "([^"]+)"', comp, re.M))
realizations = set(re.findall(r'^(\w+)\s+\.\.\|>\s+(\w+)', cd, re.M))
for port in sorted(all_ports_cd):
    if port not in ports_comp:
        problems.append(f"[component] class port {port} missing in diagram")
    expected = {adapter for adapter, target in realizations if target == port}
    actual = set(re.findall(r'^\s*(\w+)\s+--\s+' + re.escape(port) + r'\s*$', comp, re.M))
    if actual != expected:
        problems.append(f"[component] {port} providers are {sorted(actual)}; class providers are {sorted(expected)}")

allocation = open(os.path.join(src, 'architectural-view', 'component-allocation.md'), encoding='utf-8').read()
cdeps = set(re.findall(r'^(\w+Controller)\s+\.\.>\s+(\w+)\s*$', cd, re.M))
allocated = set()
modules = set()
for row in allocation.splitlines():
    if not re.match(r'^\| [^|]+\| \w+Controller \|', row):
        continue
    module, controller, _, port_list = (cell.strip() for cell in row.strip('|').split('|'))
    if module in modules or module not in all_components.values():
        problems.append(f"[allocation] repeated or unknown component {module}")
    modules.add(module)
    if controller not in types:
        problems.append(f"[allocation] unknown controller {controller}")
    allocated.update((controller, port.strip()) for port in port_list.split(','))
expected = {(c, p) for c, p in cdeps if p in all_ports_cd}
for controller, port in sorted(expected ^ allocated):
    where = 'allocation' if (controller, port) in expected else 'class diagram'
    problems.append(f"[component] {controller} -> {port} missing in {where}")

# External participants go through a server entry point, not directly to a controller.
for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    txt = open(f, encoding='utf-8').read()
    external = set(re.findall(r'^actor\s+(\w+)\s+as\s+"(?:External Application|Payment Provider)[^"]*"', txt, re.M))
    controllers = set(re.findall(r'^\s*participant\s+(\w+)\s+as\s+"[^"]+:\s*\w+Controller"', txt, re.M))
    for caller, target in re.findall(r'^\s*(\w+)\s+-+>\s*(\w+)\s*:', txt, re.M):
        if caller in external and target in controllers:
            problems.append(f"[{os.path.basename(f)}] external caller {caller} bypasses the endpoint")

# --- ER diagram (if present)
for f in glob.glob(os.path.join(src, 'data-design', 'er-diagram*.pu')):
    print('ER diagram found:', os.path.basename(f), '(check tables against classes manually)')

# --- controller -> port/repository calls in sequences must be declared dependencies in the class diagram
alldeps = set(re.findall(r'^(\w+)\s+\.\.>\s+(\w+)', cd, re.M))
for f in sorted(glob.glob(os.path.join(src, 'behavioral-diagrams', 'sequence-*.pu'))):
    txt = open(f, encoding='utf-8').read(); name = os.path.basename(f)
    parts = {a: l.split(':')[-1].strip() for a, l in re.findall(r'^\s*participant\s+(\w+)\s+as\s+"([^"]+)"', txt, re.M)}
    seen = set()
    for a, b in re.findall(r'^\s*(\w+)\s+-+>\s+(\w+)\s*:', txt, re.M):
        ta, tb = parts.get(a), parts.get(b)
        if ta and tb and ta.endswith('Controller') and tb in all_ports_cd and (ta, tb) not in alldeps and (ta, tb) not in seen:
            seen.add((ta, tb)); problems.append(f"[{name}] {ta} calls {tb} but the class diagram has no {ta} ..> {tb}")

# adapters per port (both service ports and repositories)
real = set(re.findall(r'^(\w+)\s+\.\.\|>\s+(\w+)', cd, re.M))
for p in ports_cd + repos_cd:
    if not any(b == p for a, b in real): problems.append(f"[class] port {p} has no adapter realising it")

print(f"\n{len(problems)} problems")
for p in problems: print(' -', p)
sys.exit(1 if problems else 0)
