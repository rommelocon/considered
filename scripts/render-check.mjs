#!/usr/bin/env node
// render-check.mjs — render a page at phone and desktop widths, run layout-probe.js, screenshot.
//
//   node render-check.mjs <url | file> [--widths 360,375,1280] [--out <dir>] [--height 800] [--wait <ms>]
//                         [--scheme light|dark]
//
// --scheme emulates prefers-color-scheme (default light); screenshots are named <width>-<scheme>.png.
// Screenshots go to --out, or a fresh folder under the OS temp dir (never into the project).
//
// Use it when the session has no browser tool of its own. Needs Playwright: it is resolved from
// the current project first (node_modules/playwright, playwright-core or @playwright/test), then
// from wherever Node can find it. If Playwright's own Chromium isn't installed it falls back to
// an installed Chrome, then Edge.
//
// Prints a JSON report (one entry per width, each with the probe result and screenshot path).
// Exit codes: 0 every width holds · 1 bad input or page failed to load
//             2 at least one width overflows or has offenders · 3 no browser available

import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));

function usage(code, msg) {
  if (msg) process.stderr.write(`render-check: ${msg}\n`);
  process.stderr.write('usage: render-check.mjs <url> [--widths 360,375,1280] [--out dir] [--height 800] [--wait ms] [--scheme light|dark]\n');
  process.exit(code);
}

function parseArgs(argv) {
  const opts = { widths: [360, 375, 1280], out: null, height: 800, wait: 500, scheme: 'light' };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => argv[++i] ?? usage(1, `${a} needs a value`);
    if (a === '--widths') opts.widths = val().split(',').map((w) => Number(w.trim()));
    else if (a === '--out') opts.out = val();
    else if (a === '--height') opts.height = Number(val());
    else if (a === '--wait') opts.wait = Number(val());
    else if (a === '--scheme') opts.scheme = val();
    else if (a === '-h' || a === '--help') usage(0);
    else rest.push(a);
  }
  if (rest.length !== 1) usage(1, 'give exactly one URL');
  if (!['light', 'dark'].includes(opts.scheme)) usage(1, '--scheme must be light or dark');
  if (opts.widths.some((w) => !Number.isInteger(w) || w < 200)) usage(1, '--widths must be whole numbers ≥ 200');
  let url = rest[0];
  if (!/^[a-z]+:\/\//i.test(url)) {
    // a local file path
    const p = resolve(url);
    if (!existsSync(p)) usage(1, `not a URL and no such file: ${url}`);
    url = pathToFileURL(p).href;
  }
  opts.url = url;
  return opts;
}

async function loadPlaywright() {
  const fromProject = createRequire(join(process.cwd(), 'package.json'));
  for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
    try {
      const path = fromProject.resolve(name);
      const mod = await import(pathToFileURL(path).href);
      return mod.chromium ?? mod.default?.chromium;
    } catch {}
    try {
      const mod = await import(name);
      return mod.chromium ?? mod.default?.chromium;
    } catch {}
  }
  return null;
}

async function launch(chromium) {
  const errors = [];
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try {
      return await chromium.launch(channel ? { channel } : {});
    } catch (e) {
      errors.push(`${channel ?? 'bundled chromium'}: ${String(e.message).split('\n')[0]}`);
    }
  }
  throw new Error(errors.join('; '));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const chromium = await loadPlaywright();
  if (!chromium) {
    process.stderr.write(
      'render-check: no browser available — Playwright is not installed in this project.\n' +
        'Report the rendered checks under "Not verifiable", or install it: npm i -D playwright\n',
    );
    process.exit(3);
  }
  let browser;
  try {
    browser = await launch(chromium);
  } catch (e) {
    process.stderr.write(`render-check: no browser available — ${e.message}\n`);
    process.exit(3);
  }

  const probe = await readFile(join(here, 'layout-probe.js'), 'utf8');
  const outDir = resolve(opts.out ?? join(tmpdir(), 'considered-render', String(Date.now())));
  await mkdir(outDir, { recursive: true });

  const results = [];
  let failed = false;
  try {
    for (const width of opts.widths) {
      const mobile = width < 640;
      const context = await browser.newContext({
        viewport: { width, height: opts.height },
        deviceScaleFactor: mobile ? 2 : 1,
        isMobile: mobile,
        hasTouch: mobile,
        colorScheme: opts.scheme,
      });
      const page = await context.newPage();
      try {
        await page.goto(opts.url, { waitUntil: 'networkidle', timeout: 30000 });
      } catch (e) {
        // networkidle never settles on pages with live connections; fall back to load
        try {
          await page.goto(opts.url, { waitUntil: 'load', timeout: 30000 });
        } catch (e2) {
          await browser.close();
          process.stderr.write(`render-check: could not load ${opts.url} — ${String(e2.message).split('\n')[0]}\n`);
          process.exit(1);
        }
      }
      await page.waitForTimeout(opts.wait);
      const report = await page.evaluate(probe);
      const screenshot = join(outDir, `${width}-${opts.scheme}.png`);
      await page.screenshot({ path: screenshot, fullPage: true });
      await context.close();
      const holds = !report.pageOverflow && report.offenders.length === 0;
      if (!holds) failed = true;
      results.push({ width, scheme: opts.scheme, holds, screenshot, ...report });
    }
  } finally {
    await browser.close().catch(() => {});
  }

  process.stdout.write(JSON.stringify(results, null, 2) + '\n');
  process.exit(failed ? 2 : 0);
}

main().catch((e) => {
  process.stderr.write(`render-check: ${e.stack || e.message}\n`);
  process.exit(1);
});
