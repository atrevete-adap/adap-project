#!/usr/bin/env python3
"""Render the Submission 3 design sources and the staff manual."""

import argparse
import html
from pathlib import Path
import shutil
import subprocess
import tempfile
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'doc'
SRC = DOC / 'src'
SEQUENCES = (
    'sequence-monthly-generation', 'sequence-issue-invoice',
    'sequence-reconcile-payment', 'sequence-cancellation',
)
COMPONENTS = (
    'component-diagram', 'component-application', 'component-application-operations',
    'component-application-scheduler', 'component-ports',
    'component-repositories', 'component-repositories-operations',
)
CLASS_VIEWS = ('customers', 'invoicing', 'collections', 'access', 'operations', 'application', 'ports', 'patterns')

PRINT_STYLE = '''
@page { size: A4; margin: 18mm 16mm 17mm;
  @top-left { content: "TurbineH"; color: #355572; font-size: 9pt; }
  @top-right { content: var(--title); color: #355572; font-size: 9pt; }
  @bottom-right { content: counter(page) " / " counter(pages); color: #355572; font-size: 9pt; }
}
* { box-sizing: border-box; }
body { margin: 0; color: #172a3d; font: 10.5pt/1.36 "DejaVu Sans", sans-serif; }
h1, h2, h3 { color: #18395a; line-height: 1.16; break-after: avoid; }
h1 { font-size: 24pt; margin-top: 0; }
h2 { font-size: 16pt; margin: 1.05em 0 .45em; }
h3 { font-size: 12pt; }
p, ol, ul { margin: .45em 0 .75em; }
li { margin-bottom: .3em; }
a { color: #1a507f; }
code { font-size: .9em; overflow-wrap: anywhere; }
strong { color: #142638; }
table { width: 100%; border-collapse: collapse; margin: .6em 0 1em; font-size: 9.5pt; }
thead { display: table-header-group; }
th { background: #e7eff6; text-align: left; }
th, td { padding: .38em .55em; border-bottom: 1px solid #b9c9d8; vertical-align: top; }
tr, figure { break-inside: avoid; }
figure { margin: 1em 0; text-align: center; }
figure img { max-width: 100%; min-width: 0; max-height: 109mm; width: auto; height: auto; }
figcaption { font-size: 8.5pt; color: #415f7b; margin: .25em 0; }
.level1 + .level1 { break-before: page; }
.manual .level2:not(:first-of-type) { break-before: page; }
.manual .level2:has(figure + figure) figure img { max-height: 69mm; }
.diagram { break-before: page; }
.diagram:first-child { break-before: auto; }
.diagram img { display: block; margin: auto; }
.sequence-guide { margin: 17mm 2mm; }
'''


def plantuml(jar, sources, output):
    for fmt in ('png', 'svg'):
        result = subprocess.run([
            'java', '-Xmx4g', '-Djava.awt.headless=true', '-DPLANTUML_LIMIT_SIZE=16384',
            '-jar', str(jar), '-charset', 'UTF-8', '-failfast2', f'-t{fmt}',
            '-nbthread', '1', '-o', str(output), *map(str, sources),
        ], cwd=ROOT, check=True, text=True, capture_output=True)
        if 'Exception' in result.stderr or 'Error' in result.stderr:
            raise RuntimeError(result.stderr)


def class_sources(work):
    source = SRC / 'structure-diagrams' / 'class-diagram.pu'
    model = source.read_text(encoding='utf-8')
    selector = '!$VIEW = "all"'
    if selector not in model:
        raise ValueError(f'Cannot locate the view selector in {source}')
    sources = [source, source.with_name('class-diagram-view-map.pu')]
    for view in CLASS_VIEWS:
        name = f'class-diagram-{view}'
        path = work / f'{name}.pu'
        path.write_text(model.replace(selector, f'!$VIEW = "{view}"', 1)
                        .replace('@startuml class-diagram', f'@startuml {name}', 1), encoding='utf-8')
        sources.append(path)
    return sources


# V8 design-pattern figures: one vector crop per pattern, cut from the rendered V8 view.
PATTERN_FIGURES = {
    'state': (('Invoice', 'InvoiceState', 'DraftState', 'PendingApprovalState', 'IssuedInvoiceState', 'OpenInvoiceState',
               'IssuedState', 'SentState', 'OverdueState', 'PaidState', 'UncollectibleState', 'RectifiedState'),
              ('P1 State', 'Issued data is frozen', 'FR2.3.1: overdue')),
    'observer': (('DomainEventPublisher', 'DomainEventListener', 'StaffNotifier', 'AlertRuleEvaluator', 'DomainEvent',
                  'Notification', 'WorkRepository', 'AlertRule'), ('P2 Observer', 'FR7, FR7.1')),
    'strategy': (('Subscription', 'CommercialException', 'PricingStrategy', 'StandardPricing', 'TimeLimitedDiscountPricing',
                  'FreePeriodPricing', 'ExtraServicePricing'), ('P3 Strategy', 'return baseRate.multiply')),
    'adapter': (('PaymentGateway', 'CommunicationService', 'PaymentProviderAdapter', 'EmailAdapter', 'WhatsAppAdapter',
                 'PaymentProviderApi', 'SmtpClient', 'WhatsAppCloudApi'), ('P4 Adapter',)),
}


# Keeps each code block with its label, keeps short lists together and stops
# operation names in the State table from wrapping mid-word.
PATTERNS_STYLE = '''
pre { break-before: avoid; break-inside: avoid; }
h4 { color: #18395a; font-size: 10.5pt; margin: 1em 0 .35em; break-after: avoid; }
ul { break-inside: avoid; }
td:first-child code { white-space: nowrap; }
'''


def pattern_figures(svg_path, pad=16):
    import re
    svg = svg_path.read_text(encoding='utf-8')
    boxes = {}
    for name, body in re.findall(r'<g id="elem_([^"]+)">(.*?)</g>', svg, re.S):
        xs, ys = [], []
        for tag in re.finditer(r'<(rect|text)\b([^>]*)>', body):
            attr = lambda key: (re.search(r'\s' + key + r'="([\d.]+)"', tag.group(2)) or [None, None])[1]
            if attr('x') is None:
                continue
            x, y = float(attr('x')), float(attr('y'))
            xs.append(x + float(attr('width') or attr('textLength') or 0))
            xs.append(x)
            ys += [y, y + float(attr('height') or 0) if tag.group(1) == 'rect' else y - 12]
        texts = re.findall(r'>([^<]{3,})</text>', body)
        if xs:
            boxes[name] = (min(xs), min(ys), max(xs), max(ys), texts[0] if texts else '')
    for key, (classes, notes) in PATTERN_FIGURES.items():
        chosen = [boxes[c] for c in classes if c in boxes]
        chosen += [b for b in boxes.values() if any(b[4].startswith(n) for n in notes)]
        x0, y0 = min(b[0] for b in chosen) - pad, min(b[1] for b in chosen) - pad
        width, height = max(b[2] for b in chosen) + pad - x0, max(b[3] for b in chosen) + pad - y0
        header = re.search(r'<svg\b[^>]*>', svg).group(0)
        new = re.sub(r'viewBox="[^"]*"', f'viewBox="{x0:.0f} {y0:.0f} {width:.0f} {height:.0f}"', header)
        new = re.sub(r'\bwidth="[^"]*"', f'width="{width:.0f}px"', new)
        new = re.sub(r'\bheight="[^"]*"', f'height="{height:.0f}px"', new)
        new = re.sub(r'style="[^"]*"', f'style="width:{width:.0f}px;height:{height:.0f}px;background:#FFFFFF;"', new)
        (SRC / 'img' / f'pattern-{key}.svg').write_text(svg.replace(header, new, 1), encoding='utf-8')


def markdown(*paths):
    return subprocess.check_output([
        'pandoc', '--from=markdown+gfm_auto_identifiers', '--to=html5', '--section-divs',
        *map(str, paths),
    ], text=True, encoding='utf-8')


def print_pdf(destination, title, body, base=SRC, style=''):
    from weasyprint import HTML

    base_url = html.escape(base.resolve().as_uri() + '/', quote=True)
    safe_title = html.escape(title)
    document = (
        f'<!doctype html><html lang="en"><meta charset="utf-8"><base href="{base_url}">'
        f'<title>{safe_title}</title><style>:root {{ --title: "{safe_title}"; }}'
        f'{PRINT_STYLE}\n{style}</style><body>{body}</body></html>'
    )
    destination.parent.mkdir(parents=True, exist_ok=True)
    HTML(string=document, base_url=base_url).write_pdf(destination, optimize_images=True, dpi=220)
    print(destination.relative_to(ROOT), flush=True)


def diagram_pdf(destination, title, diagrams, introduction='', base=SRC, extra_style=''):
    pages = [introduction] if introduction else []
    style = []
    for index, diagram in enumerate(diagrams, 1):
        svg = ElementTree.parse(diagram).getroot()
        _, _, width, height = map(float, svg.attrib['viewBox'].split())
        # Preserve readable vector text on the large class and sequence sheets.
        scale = min(0.72, 13200 / max(width, height))
        sheet_width = max(595, width * scale + 100)
        sheet_height = max(420, height * scale + 112)
        page_name = f'sheet{index}'
        style.append(f'@page {page_name} {{ size: {sheet_width:.1f}pt {sheet_height:.1f}pt; }}')
        pages.append(f'<section class="diagram" style="page:{page_name}">'
                     f'<img src="{diagram.as_uri()}" style="width:{width * scale:.1f}pt" '
                     f'alt="{html.escape(diagram.stem)}"></section>')
    print_pdf(destination, title, '\n'.join(pages), base=base, style='\n'.join(style) + extra_style)


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog='Requires Java, Graphviz, PlantUML 1.2025.10, Pandoc and WeasyPrint 66.0.')
    parser.add_argument('--plantuml-jar', type=Path, help='PlantUML jar; required for diagram rendering')
    parser.add_argument('--manual-only', action='store_true', help='render only the user manual')
    args = parser.parse_args()
    if not args.manual_only and (args.plantuml_jar is None or not args.plantuml_jar.is_file()):
        parser.error('specify an existing --plantuml-jar or use --manual-only')
    with tempfile.TemporaryDirectory(prefix='turbineh-design-') as name:
        work = Path(name)
        manual = SRC / 'user-manual' / 'user-manual.md'
        print_pdf(DOC / 'user-manual' / 'user-manual.pdf', 'User manual',
                  f'<main class="manual">{markdown(manual)}</main>', manual.parent)
        if args.manual_only:
            return

        out = work / 'diagrams'
        out.mkdir()
        arch = SRC / 'architectural-view'
        structure = SRC / 'structure-diagrams'
        behavior = SRC / 'behavioral-diagrams'
        class_files = class_sources(work)
        class_names = ['class-diagram-view-map', *(p.stem for p in class_files if p.stem != 'class-diagram-view-map')]
        plantuml(args.plantuml_jar.resolve(), [arch / 'component-diagram.pu',
                  *(behavior / f'{n}.pu' for n in SEQUENCES), *class_files], out)

        for name in (*COMPONENTS, *SEQUENCES, *class_names):
            shutil.copyfile(out / f'{name}.png', SRC / 'img' / f'{name}.png')
        for name in SEQUENCES:
            shutil.copyfile(out / f'{name}.svg', SRC / 'img' / f'{name}.svg')

        print_pdf(DOC / 'architectural-view' / 'architecture.pdf', 'Architecture',
                  markdown(arch / 'architecture.md', arch / 'component-allocation.md'), arch)
        print_pdf(DOC / 'structure-diagrams' / 'class-diagram-traceability.pdf', 'Class model reading guide',
                  markdown(structure / 'class-diagram-traceability.md'), structure)
        pattern_figures(out / 'class-diagram-patterns.svg')
        diagram_pdf(DOC / 'structure-diagrams' / 'design-patterns.pdf', 'Design patterns',
                    [SRC / 'img' / f'pattern-{key}.svg' for key in PATTERN_FIGURES],
                    markdown(structure / 'design-patterns.md'), base=structure, extra_style=PATTERNS_STYLE)
        sequence_guide = '''<section class="sequence-guide"><h1>Behavioral sequence diagrams</h1>
        <p>Four TurbineH workflows show the messages and responsibilities across the runtime boundaries.</p>
        <ol><li>Monthly invoice generation</li><li>Draft, issue and send an invoice</li>
        <li>Reconcile a provider payment</li><li>Record a subscription cancellation</li></ol>
        <p>Solid arrows call operations. Dashed arrows show replies. Activation bars show when a participant is executing.</p></section>'''
        for destination, title, diagrams, guide in (
            (DOC / 'architectural-view' / 'component-diagram.pdf', 'Component views', COMPONENTS, ''),
            (DOC / 'behavioral-diagrams' / 'sequence-diagrams.pdf', 'Sequence diagrams', SEQUENCES, sequence_guide),
            (DOC / 'structure-diagrams' / 'class-diagram.pdf', 'Class diagram', class_names, ''),
        ):
            diagram_pdf(destination, title, [out / f'{n}.svg' for n in diagrams], guide)


if __name__ == '__main__':
    main()
