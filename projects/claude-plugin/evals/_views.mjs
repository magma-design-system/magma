#!/usr/bin/env node
// The rendered side of the view cases, which no grader of `claude plugin eval` can reach (it has
// no grader that runs code): every page a run wrote, opened in Chromium at a wide and a narrow
// window, with the horizontal overflow of the page measured and a screenshot of each width.
//
// Usage, from the root of a worktree that has node_modules (Playwright comes from there), after
// a run with --keep-temp and --json:
//   node projects/claude-plugin/evals/_views.mjs <result.json> [<result.json>...] --out <dir>
//
// Writes <dir>/views.json (one line per run), <dir>/views.md (the table) and <dir>/index.html
// (the contact sheet: each run at both widths, beside its graders), the screenshots under
// <dir>/<arm>/<case>/.
//
// The widths: 1280 px, the frame of a page in Magma (`widths`); 320 px, the width of WCAG 2.2
// 1.4.10 Reflow (AA), which the narrow-window rule of #1624 takes. The page passes at 320 px
// when it does not scroll sideways (scrollWidth of the document within the window, 1 px of
// rounding allowed); a region that scrolls inside itself is allowed by the criterion and does
// not count.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile, readdir, chmod, cp, rm, realpath, readlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');

const WIDTHS = [
  { name: 'wide', width: 1280, height: 900 },
  { name: 'narrow', width: 320, height: 720 },
];
// The graders that judge the arrangement of the view, which a page with a broken script fails.
const ARRANGEMENT = new Set(['regions-wide', 'result-widest', 'result-in-view', 'narrow', 'list-beside', 'pairs-anchored', 'conditions', 'mode-switch']);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
if (outIndex < 0 || !args[outIndex + 1]) {
  console.error('usage: _views.mjs <result.json>... --out <dir>');
  process.exit(2);
}
const out = path.resolve(args[outIndex + 1]);
const inputs = args.filter((_, i) => i !== outIndex && i !== outIndex + 1);

// The workspace of a run, kept with --keep-temp: <sandbox>/sealed/home/cwd, where <sandbox> is
// two folders above its trace (<sandbox>/out/trace.jsonl). `claude plugin eval` seals what the
// plugin wrote (mode 000) and says to open it with chmod 700 on the sandbox and on sealed/; the
// files are then copied out, and nothing runs inside the kept folder (it warns against any tool
// that loads configuration from there).
async function keptWorkspace(tracePath) {
  const sandbox = path.dirname(path.dirname(tracePath));
  const sealed = path.join(sandbox, 'sealed');
  if (!existsSync(sandbox)) return null;
  await chmod(sandbox, 0o700).catch(() => {});
  if (existsSync(sealed)) await chmod(sealed, 0o700).catch(() => {});
  const cwd = path.join(sealed, 'home', 'cwd');
  return existsSync(path.join(cwd, 'index.html')) ? cwd : null;
}

// A copy of what the run wrote; node_modules holds only the links the scaffold made to the
// packages of the arm, copied as links.
async function copyWorkspace(cwd, dest) {
  await rm(dest, { recursive: true, force: true });
  await mkdir(dest, { recursive: true });
  for (const entry of await readdir(cwd, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    await cp(path.join(cwd, entry.name), path.join(dest, entry.name), { recursive: true, verbatimSymlinks: true });
  }
  return dest;
}

// The build of the project of the view cases (_fixture-views): src/app.css compiled into
// dist/app.css with the Tailwind 4 of the arm, on the classes of the pages the run wrote, as
// the build of a product does. The candidates are every token of the markup, as the render of
// the Magma MCP server takes them (projects/mcp/src/render.ts, tailwindOf): Tailwind keeps the
// ones that name a utility. Relative urls (the font files) are rewritten for dist/.
async function buildStyles(dir) {
  const entry = path.join(dir, 'src', 'app.css');
  if (!existsSync(entry)) return { built: false };
  const { compile } = await import(pathToFileURL(require.resolve('@tailwindcss/node')).href);
  let markup = '';
  for (const name of await readdir(dir)) {
    if (/\.(html|js|mjs)$/.test(name)) markup += await readFile(path.join(dir, name), 'utf8');
  }
  const candidates = [...new Set(markup.split(/[\s"'`<>=]+/).filter(Boolean))];
  const compiler = await compile(await readFile(entry, 'utf8'), {
    base: path.dirname(entry),
    from: entry,
    shouldRewriteUrls: true,
    onDependency: () => {},
  });
  await mkdir(path.join(dir, 'dist'), { recursive: true });
  await writeFile(path.join(dir, 'dist', 'app.css'), compiler.build(candidates));
  return { built: true };
}

// The folders the links of node_modules point to: a url that Tailwind rewrote through a link's
// real path (the font files) asks for an absolute path inside one of them.
async function linkTargets(root) {
  const targets = [];
  const walk = async (dir, depth) => {
    if (depth > 1 || !existsSync(dir)) return;
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) targets.push(await realpath(full));
      else if (entry.isDirectory()) await walk(full, depth + 1);
    }
  };
  await walk(path.join(root, 'node_modules'), 0);
  return targets;
}

async function linkMap(root) {
  const map = {};
  const walk = async (dir, depth) => {
    if (depth > 1 || !existsSync(dir)) return;
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) map[path.relative(root, full)] = await readlink(full);
      else if (entry.isDirectory()) await walk(full, depth + 1);
    }
  };
  await walk(path.join(root, 'node_modules'), 0);
  return map;
}

async function serve(root) {
  const targets = await linkTargets(root);
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const asked = decodeURIComponent(url.pathname);
      let file = path.join(root, asked);
      if (!existsSync(file) && targets.some((t) => asked.startsWith(t + path.sep))) file = asked;
      else if (!file.startsWith(root)) throw new Error('outside');
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404).end();
    }
  });
  return await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function measure(browser, base, shotBase) {
  const result = {};
  for (const size of WIDTHS) {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`${e.name ?? 'Error'}: ${e.message ?? e}`));
    page.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && errors.push(m.text()));
    page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${new URL(r.url()).pathname}`));
    await page.goto(base, { waitUntil: 'load', timeout: 30000 }).catch((e) => errors.push(String(e)));
    // Hydrated: no mds-* element left undefined, or 8 s.
    const hydrated = await page
      .waitForFunction(() => document.querySelectorAll('*').length > 0 && ![...document.querySelectorAll('*')].some((el) => el.localName.startsWith('mds-') && !customElements.get(el.localName)), null, { timeout: 8000 })
      .then(() => true)
      .catch(() => false);
    await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      // The width the view uses: from the leftmost to the rightmost visible box of the page.
      let left = Infinity;
      let right = -Infinity;
      for (const el of document.body.querySelectorAll('*')) {
        const box = el.getBoundingClientRect();
        if (box.width < 1 || box.height < 1 || getComputedStyle(el).visibility === 'hidden') continue;
        left = Math.min(left, box.left);
        right = Math.max(right, box.right);
      }
      // The result docked in view: an mds-preview whose host or a part of its shadow tree is
      // fixed to the window and shows inside it. mds-preview docks by itself under the desktop
      // breakpoint (its Description, "Docked under the desktop breakpoint"), so the markup the
      // judge reads does not show it; the render does (2026-12-02, the rounds of #1624).
      const docked = [...document.querySelectorAll('mds-preview')].some((host) =>
        [host, ...(host.shadowRoot?.querySelectorAll('*') ?? [])].some((el) => {
          if (getComputedStyle(el).position !== 'fixed') return false;
          const box = el.getBoundingClientRect();
          return box.width > 40 && box.height > 40 && box.top < window.innerHeight && box.bottom > 0;
        }),
      );
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
        usedWidth: Number.isFinite(left) ? Math.round(right - left) : 0,
        previews: document.querySelectorAll('mds-preview').length,
        docked,
      };
    });
    const shot = `${shotBase}-${size.name}.png`;
    await page.screenshot({ path: shot });
    // The narrow window as a whole page too: its form is read down the column.
    const full = size.name === 'narrow' ? `${shotBase}-${size.name}-full.png` : undefined;
    if (full) await page.screenshot({ path: full, fullPage: true });
    result[size.name] = {
      full,
      usedWidth: m.usedWidth,
      overflowX: Math.max(0, m.scrollWidth - m.innerWidth),
      previews: m.previews,
      docked: m.docked,
      scrollHeight: m.scrollHeight,
      hydrated,
      errors: errors.slice(0, 5),
      shot,
    };
    await page.close();
  }
  return result;
}

const rows = [];
const browser = await chromium.launch();
for (const input of inputs) {
  const data = JSON.parse(await readFile(input, 'utf8'));
  const model = data.suite?.modelOverride ?? '';
  const build = input;
  for (const c of data.cases) {
    if (!c.name.startsWith('view-')) continue;
    for (const [arm, runs] of Object.entries(c.arms)) {
      for (const [i, run] of runs.entries()) {
        const row = { input: path.basename(build), model, case: c.name, arm, run: i + 1, passed: run.passed, graders: Object.fromEntries((run.graders ?? []).map((g) => [g.name, g.passed])) };
        const kept = run.tracePath ? await keptWorkspace(run.tracePath) : null;
        if (!kept) {
          rows.push({ ...row, missing: true });
          continue;
        }
        const dir = path.join(out, path.basename(input, '.json'), c.name);
        const page = await copyWorkspace(kept, path.join(dir, `run-${i + 1}`));
        row.page = path.relative(out, path.join(page, 'index.html'));
        // The trace too, which /tmp does not keep for long (read by _context.mjs).
        await cp(run.tracePath, path.join(page, 'trace.jsonl')).catch(() => {});
        row.styles = await buildStyles(page).catch((e) => ({ built: false, error: String(e.message ?? e).slice(0, 300) }));
        const server = await serve(page);
        const { port } = server.address();
        row.render = await measure(browser, `http://127.0.0.1:${port}/index.html`, path.join(dir, `run-${i + 1}`));
        server.close();
        // No link stays in the copy: `claude plugin eval` refuses to run a suite with a symbolic
        // link anywhere under its eval directory, results/ included. Where each pointed is kept.
        await writeFile(path.join(page, 'node_modules.json'), JSON.stringify(await linkMap(page), null, 2) + '\n');
        await rm(path.join(page, 'node_modules'), { recursive: true, force: true });
        row.narrowOk = row.render.narrow.overflowX <= 1;
        // The veto of the render (the maintainer's review, 2026-12-02): the judge reads the
        // markup, so a page whose own script does not parse passes on what it meant to draw.
        // The page of the review held a `</script>` inside a string of its script, which closed
        // it early: the rest became markup and the view, built by the script, was never drawn.
        // A page with a SyntaxError is broken, and its graders of arrangement count as failed.
        row.broken = [...row.render.wide.errors, ...row.render.narrow.errors].some((e) => e.startsWith('SyntaxError'));
        row.counted = Object.fromEntries(
          Object.entries(row.graders).map(([g, ok]) => [g, ok && !(row.broken && ARRANGEMENT.has(g))]),
        );
        rows.push(row);
      }
    }
  }
}
await browser.close();

await mkdir(out, { recursive: true });
await writeFile(path.join(out, 'views.json'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');

const graderNames = [...new Set(rows.flatMap((r) => Object.keys(r.graders)))];
const md = [
  `| Result | Case | Run | ${graderNames.join(' | ')} | 320 px overflow | Result docked at 320 px | Script broken | Hydrated |`,
  `| --- | --- | --- | ${graderNames.map(() => '---').join(' | ')} | --- | --- | --- | --- |`,
  ...rows.map((r) =>
    r.missing
      ? `| ${r.input} | ${r.case} | ${r.run} | ${graderNames.map(() => '').join(' | ')} | no workspace | | | |`
      : `| ${r.input} | ${r.case} | ${r.run} | ${graderNames.map((g) => (g in r.counted ? (r.counted[g] ? 'pass' : r.graders[g] ? 'FAIL (render)' : 'FAIL') : '')).join(' | ')} | ${r.render.narrow.overflowX} px | ${r.render.narrow.docked ? 'yes' : r.render.narrow.previews ? 'no' : 'no mds-preview'} | ${r.broken ? 'yes' : 'no'} | ${r.render.wide.hydrated && r.render.narrow.hydrated ? 'yes' : 'no'} |`,
  ),
].join('\n');
await writeFile(path.join(out, 'views.md'), md + '\n');

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const rel = (p) => path.relative(out, p);
const sheet = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>View cases</title>
<style>body{font:14px system-ui;margin:16px;background:#fff;color:#111}section{margin-bottom:32px}
.run{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,1fr) minmax(12rem,1fr);gap:12px;align-items:start;margin:12px 0;padding-top:12px;border-top:1px solid #ddd}
img{max-width:100%;border:1px solid #ccc}.fail{color:#b00020;font-weight:600}.pass{color:#0a6b2d}ul{margin:0;padding-left:1.2em}</style></head><body>
<h1>View cases</h1>
${[...new Set(rows.map((r) => r.case))]
  .map(
    (name) => `<section><h2>${esc(name)}</h2>${rows
      .filter((r) => r.case === name)
      .map((r) =>
        r.missing
          ? `<p>${esc(r.input)} run ${r.run}: no workspace kept</p>`
          : `<div class="run"><figure><img src="${esc(rel(r.render.wide.shot))}" alt="${esc(name)} run ${r.run} at 1280 px"><figcaption>${esc(r.input)} ${esc(r.model)}, run ${r.run}, 1280 px</figcaption></figure>
<figure><img src="${esc(rel(r.render.narrow.shot))}" alt="${esc(name)} run ${r.run} at 320 px"><figcaption>320 px</figcaption></figure>
<ul>${Object.entries(r.graders)
              .map(([g, ok]) => `<li class="${ok ? 'pass' : 'fail'}">${esc(g)}: ${ok ? 'pass' : 'fail'}</li>`)
              .join('')}<li class="${r.narrowOk ? 'pass' : 'fail'}">320 px: ${r.narrowOk ? 'no sideways scroll' : `scrolls ${r.render.narrow.overflowX} px sideways`}</li>${r.render.wide.hydrated ? '' : '<li class="fail">not hydrated</li>'}</ul></div>`,
      )
      .join('')}</section>`,
  )
  .join('')}
</body></html>`;
await writeFile(path.join(out, 'index.html'), sheet);
console.log(md);
