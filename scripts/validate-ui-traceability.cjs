#!/usr/bin/env node
'use strict';

/**
 * Read-only traceability & asset validator for TurbineH UI Design (Issue #94, ready for #95).
 * Checks:
 *  1. Every UC-01..UC-22 exists in the UC -> UI traceability table with a valid link.
 *  2. Every screen UI-00..UI-18 (+ UI-01-M, UI-13-M) has >= 1 associated UC and a wireframe section.
 *  3. Every referenced PNG & editable HTML source exists on disk, and no ui-*.html wireframe is orphaned.
 *  4. Every relative Markdown link in doc/src/ui-design/ui-design.md resolves cleanly.
 *  5. If doc/src/ui-design/navigation-model.pu exists (#95), every UI-00..UI-18 is declared in it.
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

  // 5. #95 navigation-model.pu completeness & rendered views check
  const navPu = path.join(root, 'doc/src/ui-design/navigation-model.pu');
  if (fs.existsSync(navPu)) {
    const navSrc = fs.readFileSync(navPu, 'utf8');
    for (let i = 0; i <= 18; i++) {
      const sid = `UI-${String(i).padStart(2, '0')}`;
      check(new RegExp(`\\b${sid}\\b`).test(navSrc), `navigation-model.pu is missing screen node ${sid}.`);
    }
    for (const reqNode of ['Unauthenticated', 'SH-4', 'SH-5', 'UI-01-M', 'UI-13-M']) {
      check(navSrc.includes(reqNode), `navigation-model.pu is missing required node/state ${reqNode}.`);
    }
    for (const navPng of ['ui-navigation-model.png', 'ui-nav-customers.png', 'ui-nav-invoicing.png', 'ui-nav-operations.png']) {
      check(fs.existsSync(path.join(imgDir, navPng)), `Missing rendered navigation diagram PNG: doc/src/img/${navPng}`);
      check(referencedPng.has(navPng), `Rendered navigation PNG not embedded in ui-design.md: ${navPng}`);
    }
  }
}

// 6. Final PDF deliverable exists and is non-empty
const pdfAbs = path.join(root, 'doc/ui-design/ui-design.pdf');
check(fs.existsSync(pdfAbs) && fs.statSync(pdfAbs).size > 10240, 'Missing or empty doc/ui-design/ui-design.pdf.');

if (errors.length) {
  console.error(`UI traceability check failed with ${errors.length} problem(s):`);
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

console.log('OK: UI wireframes, UC-01..UC-22 traceability, images and PDF deliverable are consistent.');
