#!/usr/bin/env node
'use strict';

/**
 * Zero-dependency Markdown -> clean print HTML -> A4 PDF exporter for doc/src/ui-design/ui-design.md.
 * Uses local Chrome/Edge headless (--no-pdf-header-footer), protects inline code spans
 * cleanly without nested-token leaks, and tunes pagination so each single-wireframe screen
 * fits cleanly on one A4 page without widow lines.
 */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const SRC_MD = path.join(ROOT, 'doc', 'src', 'ui-design', 'ui-design.md');
const OUT_PDF = path.join(ROOT, 'doc', 'ui-design', 'ui-design.pdf');

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome/Edge/Chromium binary found. Set CHROME_PATH env var.');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatInline(text, baseDir) {
  const tokens = [];
  const hold = html => {
    const idx = tokens.length;
    tokens.push(html);
    return `\u0000TOK${idx}\u0000`;
  };

  let out = text;

  // 1. Images first
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const abs = path.resolve(baseDir, src.trim());
    const url = pathToFileURL(abs).href;
    const isNav = /ui-nav(?:igation-model|-)/i.test(src);
    const figCls = isNav ? 'wf-fig nav-fig' : 'wf-fig';
    return hold(`<figure class="${figCls}"><img src="${url}" alt="${escapeHtml(alt)}" /></figure>`);
  });

  // 2. Markdown links BEFORE code spans so [`UC-01`](...) renders cleanly as a styled code label
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label) => {
    const rendered = label.replace(/`([^`]+)`/g, '__CODE_START__$1__CODE_END__');
    const escaped = escapeHtml(rendered)
      .replace(/__CODE_START__/g, '<code>')
      .replace(/__CODE_END__/g, '</code>');
    return hold(`<span class="md-link">${escaped}</span>`);
  });

  // 3. Remaining inline code spans (protected from bold/italic regexes)
  out = out.replace(/`([^`]+)`/g, (_, code) => hold(`<code>${escapeHtml(code)}</code>`));

  // 4. Escape raw text, then apply bold & italic
  out = escapeHtml(out);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 5. Restore tokens iteratively (guaranteed no leftover placeholders)
  while (/\u0000TOK\d+\u0000/.test(out)) {
    out = out.replace(/\u0000TOK(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  }
  return out;
}

function mdToHtml(md, baseDir) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let inNavSheet = false;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    // Horizontal rule
    if (/^---+\s*$/.test(line)) {
      if (inNavSheet) { out.push('</div>'); inNavSheet = false; }
      out.push('<hr />');
      i++;
      continue;
    }

    // Headings
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      if (inNavSheet && level <= 3) {
        out.push('</div>');
        inNavSheet = false;
      }
      const isNavHeading = level === 3 && /^Nav-\d/.test(h[2]);
      if (isNavHeading) {
        out.push('<div class="nav-sheet">');
        inNavSheet = true;
      }
      const cls = level === 3 && /^(?:UI-\d{2}|Nav-\d)/.test(h[2]) ? ' class="screen-heading"'
        : level === 2 ? ' class="major-section"' : '';
      out.push(`<h${level}${cls}>${formatInline(h[2].trim(), baseDir)}</h${level}>`);
      i++;
      continue;
    }

    // Blockquotes
    if (line.startsWith('>')) {
      const qLines = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        qLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${qLines.map(l => formatInline(l.replace(/\s{2}$/, ''), baseDir)).join('<br />')}</blockquote>`);
      continue;
    }

    // Markdown table
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\|\s*:?-{2,}/.test(lines[i + 1].trim())) {
      const parseRow = r =>
        r
          .trim()
          .replace(/\\\|/g, '\u0001PIPE\u0001')
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map(c => c.replace(/\u0001PIPE\u0001/g, '|').trim());
      const headers = parseRow(line);
      const aligns = parseRow(lines[i + 1]).map(c =>
        c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left'
      );
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      let html = '<table><thead><tr>';
      headers.forEach((cell, idx) => {
        html += `<th style="text-align:${aligns[idx] || 'left'}">${formatInline(cell, baseDir)}</th>`;
      });
      html += '</tr></thead><tbody>';
      for (const r of rows) {
        html += '<tr>';
        r.forEach((cell, idx) => {
          html += `<td style="text-align:${aligns[idx] || 'left'}">${formatInline(cell, baseDir)}</td>`;
        });
        html += '</tr>';
      }
      html += '</tbody></table>';
      out.push(html);
      continue;
    }

    // Unordered list (with 2-space nested sublist support)
    if (/^\s*[-*]\s+/.test(line)) {
      let html = '<ul>';
      let inSub = false;
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const isNested = /^\s{2,}[-*]\s+/.test(lines[i]);
        const content = formatInline(lines[i].replace(/^\s*[-*]\s+/, ''), baseDir);
        if (isNested && !inSub) {
          html = html.replace(/<\/li>$/, '') + '<ul>';
          inSub = true;
        } else if (!isNested && inSub) {
          html += '</ul></li>';
          inSub = false;
        }
        html += `<li>${content}</li>`;
        i++;
      }
      if (inSub) html += '</ul></li>';
      html += '</ul>';
      out.push(html);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      out.push(`<ol>${items.map(it => `<li>${formatInline(it, baseDir)}</li>`).join('')}</ol>`);
      continue;
    }

    // Standalone image line
    if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(line.trim())) {
      out.push(formatInline(line.trim(), baseDir));
      i++;
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|---+|>\s?|\||\s*[-*]\s+|\d+\.\s+|!\[)/.test(lines[i])
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${formatInline(pLines.join(' '), baseDir)}</p>`);
  }

  if (inNavSheet) out.push('</div>');
  return out.join('\n');
}

function buildHtml(bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>TurbineH — UI Design, Wireframes &amp; Navigation Model</title>
<style>
  @page {
    size: A4 portrait;
    margin: 10mm 11mm 11mm 11mm;
  }
  @page nav {
    size: A4 landscape;
    margin: 8mm 9mm 8mm 9mm;
  }
  .nav-sheet {
    page: nav;
  }
  .nav-sheet + .nav-sheet {
    page-break-before: always;
    break-before: page;
  }
  .nav-sheet h3.screen-heading {
    page-break-before: auto;
    break-before: auto;
    margin-bottom: 3pt;
  }
  .nav-sheet p {
    margin: 2pt 0 3pt;
    font-size: 8.2pt;
  }
  .nav-sheet ul {
    margin: 2pt 0 3pt;
    font-size: 8.1pt;
  }
  .nav-sheet table {
    font-size: 7.2pt;
    margin: 3pt 0 4pt;
  }
  .nav-sheet th, .nav-sheet td {
    padding: 2pt 4pt;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
    font-size: 8.7pt;
    line-height: 1.38;
    color: #171c26;
  }
  h1 {
    font-size: 16pt;
    margin: 0 0 6pt;
    padding-bottom: 4pt;
    border-bottom: 2px solid #242b38;
    color: #171c26;
  }
  h2.major-section {
    font-size: 11.8pt;
    margin: 8pt 0 4pt;
    padding-bottom: 2.5pt;
    border-bottom: 1.5px solid #b8145d;
    color: #171c26;
    page-break-after: avoid;
    break-after: avoid;
  }
  h3 {
    font-size: 10pt;
    margin: 7pt 0 3pt;
    color: #171c26;
    page-break-after: avoid;
    break-after: avoid;
  }
  h3.screen-heading {
    page-break-before: always;
    break-before: page;
    margin-top: 0;
    margin-bottom: 4pt;
    padding: 3.5pt 8pt;
    background: #fdf2f8;
    border-left: 4px solid #b8145d;
    border-radius: 3px;
    font-size: 10.5pt;
  }
  p { margin: 2.5pt 0 4.2pt; }
  ul, ol { margin: 2.5pt 0 4pt; padding-left: 15pt; }
  ul ul { margin: 1.5pt 0 1.5pt; }
  li { margin: 0.9pt 0; }
  hr { border: none; border-top: 1px solid #d0d7e2; margin: 6pt 0; }
  blockquote {
    margin: 5pt 0 6pt;
    padding: 5pt 8pt;
    background: #f5f7fa;
    border-left: 3.5px solid #242b38;
    border-radius: 3px;
    font-size: 8.2pt;
    color: #2f3847;
  }
  code {
    font-family: "Cascadia Mono", Consolas, "Courier New", monospace;
    font-size: 7.9pt;
    background: #eef1f6;
    padding: 0.4pt 2.6pt;
    border-radius: 2.5px;
    color: #1b2433;
  }
  .md-link {
    color: #1a4b8c;
    font-weight: 600;
  }
  .md-link code {
    color: #1a4b8c;
    background: #e8f1fb;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 4pt 0 5.5pt;
    font-size: 7.55pt;
    page-break-inside: auto;
  }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; break-inside: avoid; }
  th {
    background: #eceff4;
    border: 0.75pt solid #b8c2d1;
    padding: 2.5pt 4.5pt;
    font-weight: 700;
    color: #1f2735;
  }
  td {
    border: 0.75pt solid #cfd6e0;
    padding: 2.4pt 4.5pt;
    vertical-align: top;
  }
  figure.wf-fig {
    margin: 4pt 0 5.5pt;
    text-align: center;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  figure.wf-fig img {
    max-width: 100%;
    max-height: 130mm;
    width: auto;
    height: auto;
    border: 0.75pt solid #b8c2d1;
    border-radius: 3px;
  }
  figure.nav-fig {
    margin: 3pt 0 4pt;
  }
  figure.nav-fig img {
    max-width: 100%;
    max-height: 98mm;
  }
  .nav-sheet:not(:has(table)) figure.nav-fig img {
    max-height: 124mm;
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function main() {
  const browser = findBrowser();
  const md = fs.readFileSync(SRC_MD, 'utf8');
  const html = buildHtml(mdToHtml(md, path.dirname(SRC_MD)));

  fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'turbineh-pdf-'));
  const tmpHtml = path.join(tmpDir, 'ui-design.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');

  try {
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-pdf-header-footer',
      `--print-to-pdf=${OUT_PDF}`,
      pathToFileURL(tmpHtml).href,
    ], { stdio: 'pipe' });
    const kb = (fs.statSync(OUT_PDF).size / 1024).toFixed(1);
    console.log(`Exported ${OUT_PDF} (${kb} KB)`);
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main();
