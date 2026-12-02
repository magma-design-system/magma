#!/usr/bin/env node
// The review of the view cases by the maintainer: every run of a round, its screenshots at 1280
// and 320 px beside the verdicts of the judge, where the maintainer marks only the verdicts he
// disagrees with and writes why. The marks are saved as he makes them, in review.json beside
// views.json, so the agent reads them without an export.
//
// Usage: node projects/claude-plugin/evals/_review.mjs <views dir> [--port 5219] [--title "..."]
// (the views dir that _views.mjs wrote). Serves the page at http://localhost:<port>/; "Apri la
// pagina" opens the page the run wrote, live, with the packages of its arm.
//
// Why marks only on disagreement: the judge is pinned (README, "The matrix"), and the review
// checks it on a sample; a verdict left unmarked is one the maintainer accepts.
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const root = path.resolve(args[0] ?? '.');
const portIndex = args.indexOf('--port');
const port = portIndex >= 0 ? Number(args[portIndex + 1]) : 5219;
// What the round is, for the title of the page (--title), the baseline by default.
const titleIndex = args.indexOf('--title');
const title = titleIndex >= 0 ? args[titleIndex + 1] : 'base sul main di oggi';
const reviewFile = path.join(root, 'review.json');

// What each grader asks, in the words of the review (Italian, written with HTML entities so the
// file stays ASCII).
const LABELS = {
  'regions-wide': 'Regioni affiancate su finestra larga (da 1024 px)',
  'result-widest': 'Il risultato &egrave; la regione pi&ugrave; larga',
  'result-in-view': 'Il risultato resta in vista mentre i controlli scorrono',
  narrow: 'Forma su finestra stretta: ogni regione raggiungibile, il risultato visibile mentre si lavora',
  'pairs-anchored': 'Le coppie del gradino si aprono agganciate al gradino',
  'new-theme-dialog': 'Nuovo tema &egrave; un mds-modal',
  'list-entity': 'Ogni tema dell&#39;elenco &egrave; un mds-entity',
  'mode-switch': 'La modalit&agrave; si sceglie una volta, in testa',
  conditions: 'Computer / telefono in testa all&#39;anteprima',
  'list-beside': 'Lista stretta accanto al ruolo, il ruolo aperto marcato',
  'applies-at-once': 'Nessun Salva: la modifica vale subito',
};
const CASES = {
  'view-studio-colours': 'Studio, Colori (nota: decisa a mano il 30/11)',
  'view-studio-themes': 'Studio, Temi (nota: decisa a mano il 30/11)',
  'view-studio-weights': 'Studio, Pesi (tenuta da parte)',
  'view-newsletter': 'Editor della newsletter (altro prodotto, tenuto da parte)',
  'view-roles': 'Ruoli dell&#39;amministrazione (altro prodotto, tenuto da parte)',
};
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const model = (m) => (m || '').replace('claude-', '').replace(/-(\d)-(\d)$/, ' $1.$2');

async function page() {
  const rows = (await readFile(path.join(root, 'views.json'), 'utf8')).trim().split('\n').map((l) => JSON.parse(l)).filter((r) => !r.missing);
  const rel = (p) => path.relative(root, p);
  const order = Object.keys(CASES);
  const cases = [...new Set(rows.map((r) => r.case))].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  const card = (r) => {
    const id = `${r.input.replace(/\.json$/, '')}/${r.case}/${r.run}`;
    const graders = Object.entries(r.graders).filter(([g]) => g !== 'page-written');
    return `<article class="run" data-id="${esc(id)}">
  <header><span><strong>${esc(model(r.model))}</strong>${/^[a-z0-9]+-claude-/.test(r.input) ? `, braccio ${esc(r.input.split('-claude-')[0].toUpperCase())}` : ''}, esecuzione ${r.run}</span><a href="${esc(r.page)}" target="_blank" rel="noopener">Apri la pagina</a></header>
  <div class="shots">
    <a href="${esc(rel(r.render.wide.shot))}" target="_blank"><img src="${esc(rel(r.render.wide.shot))}" alt="1280 px" loading="lazy"></a>
    <a href="${esc(rel(r.render.narrow.full ?? r.render.narrow.shot))}" target="_blank"><img class="narrow" src="${esc(rel(r.render.narrow.shot))}" alt="320 px" loading="lazy"></a>
  </div>
  <p class="measure">320 px: ${r.render.narrow.overflowX <= 1 ? 'nessuno scorrimento orizzontale' : `scorre di ${r.render.narrow.overflowX} px in orizzontale`}${r.render.narrow.docked ? '; il risultato (mds-preview) resta agganciato in vista: il markup non lo mostra, il giudice non lo vede' : ''}${r.broken ? `<br><span class="fail">Lo script della pagina non si analizza (SyntaxError): la vista non &egrave; disegnata e i controlli di disposizione valgono non passa</span>` : ''}</p>
  <ul>${graders
    .map(
      ([g, ok]) => `<li><span class="${ok ? 'pass' : 'fail'}">${ok ? 'passa' : 'non passa'}</span>${ok && r.counted && !r.counted[g] ? ' <span class="fail">(per il giudice; il render lo boccia)</span>' : ''} ${LABELS[g] ?? esc(g)}
    <label><input type="checkbox" data-grader="${esc(g)}"> non sono d&#39;accordo</label></li>`,
    )
    .join('')}</ul>
  <textarea data-note placeholder="Perch&eacute; (facoltativo)"></textarea>
</article>`;
  };
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Revisione dei casi vista</title>
<style>
:root{--bg:#f6f6f4;--card:#fff;--fg:#1c1c1c;--muted:#5c5c5c;--line:#d9d9d4;--pass:#1d6b3a;--fail:#a4232f}
@media (prefers-color-scheme:dark){:root{--bg:#161616;--card:#1f1f1f;--fg:#ececec;--muted:#a8a8a8;--line:#3a3a3a;--pass:#7fd39b;--fail:#ff9aa3}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,sans-serif}
main{max-width:96rem;margin:0 auto;padding:16px}
h1{font-size:1.4rem;margin:.5rem 0}h2{font-size:1.15rem;margin:2rem 0 .5rem}
.intro{color:var(--muted);max-width:60rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,30rem),1fr));gap:16px}
.run{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px;min-width:0}
.run header{display:flex;justify-content:space-between;gap:8px;margin-bottom:8px}
.shots{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,1fr);gap:8px;align-items:start}
.shots img{width:100%;border:1px solid var(--line);border-radius:4px}
.measure{color:var(--muted);margin:.5rem 0}
ul{list-style:none;padding:0;margin:0}li{padding:6px 0;border-top:1px solid var(--line)}
li label{display:block;color:var(--muted);font-size:.9em;margin-top:2px}
.pass{color:var(--pass);font-weight:600}.fail{color:var(--fail);font-weight:600}
textarea{width:100%;box-sizing:border-box;min-height:3rem;margin-top:8px;font:inherit;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:4px;padding:6px}
#saved{position:fixed;right:16px;bottom:16px;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:6px 10px;color:var(--muted)}
</style></head><body><main>
<h1>Revisione dei casi vista, ${esc(title)}</h1>
<p class="intro">Ogni scheda &egrave; un&#39;esecuzione: a sinistra la pagina a 1280 px, a destra a 320 px (clic per la pagina intera). Sotto, il voto del giudice per ogni controllo. Segna solo dove <strong>non sei d&#39;accordo</strong> e, se vuoi, scrivi perch&eacute;: si salva da solo. Basta un campione, almeno due esecuzioni per caso.</p>
${cases.map((c) => `<section><h2>${CASES[c] ?? esc(c)}</h2><div class="grid">${rows.filter((r) => r.case === c).map(card).join('')}</div></section>`).join('')}
<p id="saved">Salvato</p>
</main>
<script>
const saved=document.getElementById('saved');
async function load(){const r=await fetch('review.json');if(!r.ok)return;const s=await r.json();for(const [id,v] of Object.entries(s)){const a=document.querySelector('[data-id="'+CSS.escape(id)+'"]');if(!a)continue;for(const g of v.disagree||[]){const c=a.querySelector('[data-grader="'+CSS.escape(g)+'"]');if(c)c.checked=true}a.querySelector('[data-note]').value=v.note||''}}
function state(){const s={};for(const a of document.querySelectorAll('.run')){const d=[...a.querySelectorAll('[data-grader]:checked')].map(c=>c.dataset.grader);const n=a.querySelector('[data-note]').value.trim();if(d.length||n)s[a.dataset.id]={disagree:d,note:n}}return s}
let t;function save(){clearTimeout(t);saved.textContent='Salvo...';t=setTimeout(async()=>{const r=await fetch('review.json',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(state())});saved.textContent=r.ok?'Salvato':'Non salvato'},400)}
document.addEventListener('change',save);document.addEventListener('input',e=>{if(e.target.matches('[data-note]'))save()});load();
</script></body></html>`;
}

// A file of the copy of a run, or a package of its arm: the copy keeps where each link of its
// node_modules pointed (node_modules.json, written by _views.mjs).
async function resolveFile(urlPath) {
  const file = path.join(root, urlPath);
  if (file.startsWith(root) && existsSync(file)) return file;
  const at = urlPath.indexOf('/node_modules/');
  if (at >= 0) {
    const runDir = path.join(root, urlPath.slice(0, at));
    const links = path.join(runDir, 'node_modules.json');
    if (existsSync(links)) {
      const map = JSON.parse(await readFile(links, 'utf8'));
      const rest = urlPath.slice(at + 1);
      const key = Object.keys(map).sort((a, b) => b.length - a.length).find((k) => rest === k || rest.startsWith(k + '/'));
      if (key) return path.join(map[key], rest.slice(key.length));
    }
  }
  // An absolute path a url of the built styles was rewritten to (the font files of the arm).
  if (urlPath.includes(`${path.sep}node_modules${path.sep}`) && existsSync(urlPath)) return urlPath;
  return null;
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const asked = decodeURIComponent(url.pathname);
    if (asked === '/' || asked === '/index.html') {
      res.writeHead(200, { 'content-type': MIME['.html'] }).end(await page());
      return;
    }
    if (asked === '/review.json') {
      if (req.method === 'POST') {
        let body = '';
        for await (const chunk of req) body += chunk;
        await writeFile(reviewFile, JSON.stringify(JSON.parse(body), null, 2) + '\n');
        res.writeHead(204).end();
      } else if (existsSync(reviewFile)) res.writeHead(200, { 'content-type': MIME['.json'] }).end(await readFile(reviewFile));
      else res.writeHead(404).end();
      return;
    }
    let file = await resolveFile(asked);
    if (file && (await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    if (!file) throw new Error('not found');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`review on http://localhost:${port}/`));
