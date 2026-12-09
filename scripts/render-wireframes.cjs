#!/usr/bin/env node
'use strict';

/**
 * Zero-dependency HTML wireframe → PNG renderer using local headless Chrome/Edge via CDP.
 * Renders every doc/src/ui-design/wireframes/ui-*.html to doc/src/img/<name>.png at 2x DPI,
 * tightly fitted to the .artboard bounding box, and verifies zero horizontal overflow
 * on mobile 360x800 screens (WCAG 1.4.10 design-time check).
 */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const WIREFRAME_DIR = path.join(ROOT, 'doc', 'src', 'ui-design', 'wireframes');
const IMG_DIR = path.join(ROOT, 'doc', 'src', 'img');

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

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', err => reject(err));
      this.ws.addEventListener('message', ev => {
        const msg = JSON.parse(ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message));
          else res(msg.result);
        } else if (msg.method && this.listeners.has(msg.method)) {
          for (const fn of this.listeners.get(msg.method)) fn(msg.params);
        }
      });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method) {
    return new Promise(resolve => {
      const list = this.listeners.get(method) || [];
      const wrapper = params => {
        this.listeners.set(method, (this.listeners.get(method) || []).filter(f => f !== wrapper));
        resolve(params);
      };
      list.push(wrapper);
      this.listeners.set(method, list);
    });
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch (_) { /* retry */ }
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for headless browser DevTools endpoint.');
}

async function main() {
  const browserPath = findBrowser();
  const files = fs.readdirSync(WIREFRAME_DIR)
    .filter(f => /^ui-.*\.html$/i.test(f))
    .sort();
  if (!files.length) throw new Error(`No ui-*.html files found in ${WIREFRAME_DIR}`);
  fs.mkdirSync(IMG_DIR, { recursive: true });

  const port = 9322 + Math.floor(Math.random() * 500);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'turbineh-wf-'));

  const child = spawn(browserPath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { stdio: 'ignore' });

  let cdp;
  try {
    const wsUrl = await waitForDevTools(port);
    cdp = new CDPClient(wsUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    for (const file of files) {
      const isMobileSheet = file.includes('-m-');
      const targetWidth = isMobileSheet ? 980 : 1360;
      const fileUrl = pathToFileURL(path.join(WIREFRAME_DIR, file)).href;

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: targetWidth,
        height: 1600,
        deviceScaleFactor: 2,
        mobile: false,
      });

      const loadDone = cdp.once('Page.loadEventFired');
      await cdp.send('Page.navigate', { url: fileUrl });
      await loadDone;
      await new Promise(r => setTimeout(r, 60));

      const evalRes = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const ab = document.querySelector('.artboard');
          const r = ab.getBoundingClientRect();
          const phone = document.querySelector('.phone-screen');
          const phoneOverflow = phone ? (phone.scrollWidth > phone.clientWidth) : false;
          return {
            width: Math.ceil(r.width),
            height: Math.ceil(r.height),
            docOverflow: document.documentElement.scrollWidth > window.innerWidth,
            phoneOverflow
          };
        })()`,
        returnByValue: true,
      });

      const metrics = evalRes.result.value;
      if (metrics.phoneOverflow) {
        throw new Error(`${file}: horizontal overflow detected inside .phone-screen (violates WCAG 1.4.10).`);
      }

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: metrics.width,
        height: metrics.height,
        deviceScaleFactor: 2,
        mobile: false,
      });
      await new Promise(r => setTimeout(r, 40));

      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const outName = file.replace(/\.html$/i, '.png');
      fs.writeFileSync(path.join(IMG_DIR, outName), Buffer.from(shot.data, 'base64'));
      console.log(`Rendered ${outName} (${metrics.width}x${metrics.height} @2x)`);
    }
    console.log(`OK: rendered ${files.length} wireframes to ${IMG_DIR}`);
  } finally {
    if (cdp) cdp.close();
    child.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
