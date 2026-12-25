// Icons of equipment (ui/icons.js): every item of combat/gear.js has a drawing of its own, and a sheet to look at them.
// usage: node tools/icons.mjs [sheet.png]
import { createRequire } from 'module';
globalThis.localStorage = { getItem: () => null, setItem() { } };
const { ITEMS } = await import('../src/combat/gear.js'); const { icon } = await import('../src/ui/icons.js');
const KINDS = [['weapon', 'Armas', '#ff7a5c'], ['acc', 'Acessórios', '#6fe0a0'], ['use', 'Fabricáveis', '#d9c58a'], ['skills', 'Skills', '#62bdff'], ['ult', 'Supremos', '#ffd27a'], ['mat', 'Materiais', '#d9c58a'], ['relic', 'Relíquias', '#d9c58a'], ['tree', 'Árvore', '#c99bff']];
const { MATS, TREE } = await import('../src/combat/wild/progress.js'), { RELICS } = await import('../src/combat/wild/relics.js');
const finds = [...Object.entries(MATS).map(([k, name]) => [k, { kind: 'mat', name, icon: 'm_' + k }]), ...Object.entries(RELICS).map(([k, [name]]) => [k, { kind: 'relic', name, icon: 'r_' + k }]), ...Object.entries(TREE).map(([k, N]) => ['t_' + k, { kind: 'tree', name: N.name, icon: 't_' + k }])];
const list = [...Object.entries(ITEMS).filter(([, I]) => I.kind !== 'outfit'), ...finds], none = icon('none'), seen = new Map(), bad = [];
for (const [k, I] of list) { const d = icon(I.icon); if (d === none) bad.push(`${k}: sem desenho`); else if (seen.has(d)) bad.push(`${k}: mesmo desenho de ${seen.get(d)}`); seen.set(d, k); }
console.log(bad.length ? bad.join('\n') : `${list.length} itens, cada um com o seu desenho`);
const out = process.argv[2];
if (out) {
  const cell = ([k, I], c) => `<figure style="color:${c}"><div>${icon(I.icon)}</div><s>${icon(I.icon)}</s><figcaption>${I.name}${I.name === 'Mãos Nuas' ? ` (${k})` : ''}</figcaption></figure>`;
  const html = `<style>body{margin:0;padding:18px;background:#160e18;font:600 13px/1.15 'Barlow Condensed',sans-serif;color:#f3e9da}h2{margin:14px 0 6px;font-size:20px}section{display:grid;grid-template-columns:repeat(10,104px);gap:8px}figure{margin:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 2px;border-radius:10px;background:#221826;text-align:center}figure div{width:84px;height:84px}figure s{position:absolute;right:3px;top:3px;width:20px;height:20px}figure svg{width:100%;height:100%}figcaption{color:#f3e9da;min-height:30px}</style>`
    + KINDS.map(([k, name, c]) => `<h2>${name}</h2><section>${list.filter(([, I]) => I.kind === k).map(e => cell(e, c)).join('')}</section>`).join('');
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1150, height: 600 }, deviceScaleFactor: 2 }); await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close();
}
process.exit(bad.length ? 1 : 0);
