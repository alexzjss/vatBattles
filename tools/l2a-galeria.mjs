// Front, side and back of every model of Leva 2 / Act II, from the game's own renderer (lab-l2a.html), for the author's approval.
// usage: npx vite --port 5199 &  then  node tools/l2a-galeria.mjs <out folder> [name ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; import { createCanvas, loadImage } from '@napi-rs/canvas';
const { chromium } = createRequire(import.meta.url)('playwright');
const tri = (id, o = '', sp = 1.25) => `items=${id}:idle:0,${id}:idle:90,${id}:idle:180&sp=${sp}${o}`;
const P = (s, w = 1500, h = 900) => ({ s, w, h });
export const SHOTS = {
  morto: P(tri('morto', '&d=5.6&y=.9')), mortoa: P(tri('mortoa', '&d=5.6&y=.9')), mortob: P(tri('mortob', '&d=5.6&y=.9')),
  renegado: P(tri('renegado', '&d=6.2&y=1', 1.4)), carter: P(tri('carter', '&d=6&y=.95')), kennyfogo: P(tri('kennyfogo', '&d=6&y=1&dark=1', 1.35)),
  chamas: P(tri('chamas', '&d=6.2&y=1', 1.35)), salazar: P(tri('salazar', '&d=6.6&y=1.05', 1.35)), garikl: P(tri('garikl', '&d=6&y=.98')),
  'garikl-bracadeira': P('items=garikl:brace:0,garikl:brace:60,garikl:brace:-50&d=4&y=1.25&sp=1.1'),
  samael: P('items=samael:idle:0:0:-4.6,samael:idle:90:0:0,samael:idle:180:0:4.6&d=19&y=1.6&dark=1'),
  'samael-serpente': P('items=ouroboros:idle:0:0:0:-1.6,samael:idle:0:0:0:0&d=17&y=3&dark=1', 1400, 1100),
  ouroboros: P('items=ouroboros:idle:0:0:-7.4,ouroboros:idle:90:0:0,ouroboros:idle:180:0:6.8&d=33&y=3.4&dark=1', 1700, 800),
  'ouroboros-solta': P('items=ouroboros:open:0:1&d=20&y=4.2&dark=1', 1100, 1000),
  'ouroboros-chao': P('items=ouroboros:flat:25:0:0:0&d=14&y=.4&dark=1', 1200, 800),
  rio: P('items=rio:idle:0:0:-9,rio:idle:90:0:0,rio:idle:180:0:9&d=38&y=4.4&dark=1', 1800, 900),
  'rio-golpes': P('items=rio:sweepL:0:1.25:-10,rio:slam:25:1.55:1,rio:spout:-35:1.5:10&d=42&y=4&dark=1', 1800, 900),
  'rio-tamanho': P('items=rio:idle:10:0:-2,morto:idle:0:0:4.6:1.5&d=30&y=4.2&dark=1', 1200, 900),
  'pecas-pretas': P('items=peao-preta:idle:0,torre-preta:idle:0,cavalo-preta:idle:0,peao-preta:idle:90,torre-preta:idle:90,cavalo-preta:idle:90,peao-preta:idle:180,torre-preta:idle:180,cavalo-preta:idle:180&sp=1.35&d=12&y=.9&fov=34', 1800, 560),
  'pecas-brancas': P('items=peao-branca:idle:0,torre-branca:idle:0,cavalo-branca:idle:0,peao-branca:idle:90,torre-branca:idle:90,cavalo-branca:idle:90,peao-branca:idle:180,torre-branca:idle:180,cavalo-branca:idle:180&sp=1.35&d=12&y=.9&fov=34&dark=1', 1800, 560),
  'pecas-acao': P('items=peao-preta:slam:35:1.2,torre-branca:charge:35:1.1,cavalo-preta:dying:30:1.4,morto:idle:0&sp=2.4&d=12&y=1&dark=1', 1600, 700),
};
const [, , out = '/tmp/l2a', ...only] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of only.length ? only : Object.keys(SHOTS)) {
  const { s, w, h } = SHOTS[name], p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log(name, e.stack.slice(0, 700)));
  await p.goto(`http://localhost:5199/lab-l2a.html?${s}`); const ok = await p.waitForFunction('window.ready', null, { timeout: 120000 }).then(() => 1, () => 0);
  if (ok) { const img = await loadImage(await p.screenshot()), cv = createCanvas(w, h); cv.getContext('2d').drawImage(img, 0, 0); writeFileSync(`${out}/${name}.webp`, await cv.encode('webp', 90)); console.log(name); } else console.log(name, 'timeout');
  await p.close();
}
await b.close();
