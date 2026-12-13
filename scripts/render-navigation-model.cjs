#!/usr/bin/env node
'use strict';

/**
 * Reproducible renderer for all 6 modular $VIEW PNG diagrams in
 * doc/src/ui-design/navigation-model.pu -> doc/src/img/ui-nav*.png.
 *
 * Usage:
 *   node scripts/render-navigation-model.cjs [--jar /path/to/plantuml.jar]
 *
 * Resolution order for PlantUML:
 *   1. --jar <path> CLI argument
 *   2. PLANTUML_JAR environment variable
 *   3. `plantuml` binary available on PATH
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const puSrc = path.join(root, 'doc/src/ui-design/navigation-model.pu');
const imgDir = path.join(root, 'doc/src/img');

const VIEWS = [
  ['overview', 'ui-navigation-model.png'],
  ['auth-workspace', 'ui-nav-auth-workspace.png'],
  ['customers', 'ui-nav-customers.png'],
  ['invoicing', 'ui-nav-invoicing.png'],
  ['collections-approvals', 'ui-nav-collections-approvals.png'],
  ['operations', 'ui-nav-operations.png'],
];

const args = process.argv.slice(2);
let jarPath = process.env.PLANTUML_JAR || '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--jar' && args[i + 1]) {
    jarPath = path.resolve(args[++i]);
  } else {
    console.error('Usage: node scripts/render-navigation-model.cjs [--jar /path/to/plantuml.jar]');
    process.exit(2);
  }
}

if (!fs.existsSync(puSrc)) {
  console.error(`Missing source file: ${puSrc}`);
  process.exit(1);
}

const srcLines = fs.readFileSync(puSrc, 'utf8').replace(/\r\n/g, '\n').split('\n');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'turbineh-nav-'));
const spawnEnv = { ...process.env, PLANTUML_LIMIT_SIZE: '8192' };
const useShell = !jarPath && process.platform === 'win32';
const quoteShellArg = arg => (useShell ? `"${arg.replace(/"/g, '\\"')}"` : arg);

try {
  for (const [view, pngName] of VIEWS) {
    const injected = [srcLines[0], `!$VIEW = "${view}"`, ...srcLines.slice(1)].join('\n') + '\n';
    const tmpPu = path.join(tmpDir, `nav-${view}.pu`);
    fs.writeFileSync(tmpPu, injected, 'utf8');

    const cmd = jarPath ? 'java' : 'plantuml';
    const cmdArgs = jarPath
      ? ['-Djava.awt.headless=true', '-DPLANTUML_LIMIT_SIZE=8192', '-jar', jarPath, '-tpng', '-o', tmpDir, tmpPu]
      : ['-tpng', '-o', quoteShellArg(tmpDir), quoteShellArg(tmpPu)];

    const res = spawnSync(cmd, cmdArgs, {
      stdio: 'inherit',
      env: spawnEnv,
      shell: useShell,
    });
    if (res.error || res.status !== 0) {
      console.error(`PlantUML failed for view "${view}" (status=${res.status}).`);
      if (res.error) console.error(res.error.message);
      process.exitCode = res.status || 1;
      break;
    }

    const genPng = fs.existsSync(path.join(tmpDir, 'navigation-model.png'))
      ? path.join(tmpDir, 'navigation-model.png')
      : path.join(tmpDir, `nav-${view}.png`);
    const dstPng = path.join(imgDir, pngName);
    fs.copyFileSync(genPng, dstPng);
    fs.unlinkSync(genPng);

    const kb = (fs.statSync(dstPng).size / 1024).toFixed(1);
    console.log(`Rendered ${path.relative(root, dstPng)} (${kb} KB)`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
