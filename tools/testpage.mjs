// A private test page with a shortcut straight into a stage of chapter `giant`: the built game (index.html), the models it needs and a small panel on top.
// usage: npm run build && node tools/testpage.mjs <folder>   then publish the folder as it is
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'fs';
const out = process.argv[2] || 'testpage', models = ['shinkai', 'thomas', 'mikhail', 'guardian', 'redgiant', 'cronos', 'omega', 'trovao', 'dummy'], files = [];
const copy = f => { if (!existsSync(f)) return; mkdirSync(`${out}/${f.slice(0, f.lastIndexOf('/'))}`, { recursive: true }); copyFileSync(f, `${out}/${f}`); files.push(f); };
for (const id of readdirSync('fighters', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)) for (const f of ['fighter.json', 'face.webp', ...(models.includes(id) ? ['model.glb', 'folds.webp', 'splash.webp'] : [])]) copy(`fighters/${id}/${f}`);
copy('fighters/roster.json'); copy('fighters/menu.webp'); for (const f of readdirSync('campaign')) copy(`campaign/${f}`);
const heroes = ['shinkai', 'thomas', 'mikhail'], row = (n, name) => `<div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap"><span>${name}</span>${heroes.map(h => `<button data-s="${n}" data-h="${h}" style="font:inherit;padding:7px 11px;background:#7a2014;color:#fff;border:0;text-transform:capitalize;cursor:pointer">${h}</button>`).join('')}</div>`;
const panel = `<div id="t21" style="position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99;display:none;flex-direction:column;gap:6px;width:max-content;max-width:96vw;padding:8px 12px;background:#1a0808ee;border:1px solid #c8583a;font:600 14px sans-serif;color:#ffd9c8">
${row(1, 'Etapa 1 (travessia):')}${row(2, 'Etapa 2 (o gigante):')}<label style="text-align:center;font-weight:400"><input type="checkbox" id="t21team" checked> levar os três (o escolhido começa)</label></div>
<script>(() => { const d = document.getElementById('t21'), all = ${JSON.stringify(heroes)}; let busy = 0;
  setInterval(() => { const g = window.__game; d.style.display = !busy && g && !g.starting && ['title', 'select', 'end'].includes(g.state) ? 'flex' : 'none'; }, 300);
  d.addEventListener('click', async e => { const { h, s } = e.target.dataset, g = window.__game; if (!h || busy) return; busy = 1; d.style.display = 'none'; try { g.audio.start(); g.immerse(); g.toSelect('redgiant'); await g.choose(h); g.setup.team = document.getElementById('t21team').checked ? [h, ...all.filter(x => x !== h)] : [h]; if (s === '2') { g.walked.add('redgiant'); await g.begin(null, true); } else await g.begin(); } finally { busy = 0; } });
})();</script>`;
const html = readFileSync('index.html', 'utf8'), at = html.lastIndexOf('</body>'); mkdirSync(out, { recursive: true }); writeFileSync(`${out}/index.html`, html.slice(0, at) + panel + html.slice(at));
console.log(JSON.stringify(files)); console.log(files.length + 1, 'files');
