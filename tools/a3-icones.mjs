// The icons of the armours of Ato III (src/ui/items/armaduras.js) on their discs, large and at 32 px.
// usage: node tools/a3-icones.mjs sheet.png
import { createRequire } from 'module';
globalThis.localStorage = { getItem: () => null, setItem() { } };
const armour = (await import('../src/ui/items/armaduras.js')).default, { icon } = await import('../src/ui/icons.js');
const NAMES = { primeva: 'Pedra Primeva', umbra: 'Armadura de Umbra', aguia: 'Armadura da Águia', yeti: 'Armadura do Yeti', peixes: 'Armadura de Peixes' };
const disc = icon('sal').split('<g transform')[0], draw = body => disc + '<g transform="translate(48 48) scale(.8) translate(-48 -48)">' + body + '</g></svg>';
const html = `<style>body{margin:0;padding:22px;background:#160e18;font:600 17px 'Barlow Condensed',sans-serif;color:#f3e9da;display:flex;gap:18px}figure{margin:0;width:170px;display:flex;flex-direction:column;align-items:center;gap:10px}div{width:150px;height:150px}s{width:32px;height:32px}svg{width:100%;height:100%}</style>` + Object.entries(armour).map(([k, d]) => `<figure><div>${draw(d)}</div><s>${draw(d)}</s>${NAMES[k]}</figure>`).join('');
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 980, height: 260 }, deviceScaleFactor: 2 }); await p.setContent(html); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
