// Front, side and back of the cast of trecho l3-d, from the game's own renderer (lab-l3d.html), for the author's approval.
// usage: npx vite --port 5199 &  then  node tools/l3d-galeria.mjs <out folder> [name ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; import { createCanvas, loadImage } from '@napi-rs/canvas';
const { chromium } = createRequire(import.meta.url)('playwright');
const tri = (id, o, sp = 1.25) => `items=${id}:idle:0,${id}:idle:90,${id}:idle:180&sp=${sp}${o}`;
const P = (s, w = 1200, h = 800) => ({ s, w, h });
const man = (id, sp) => P(tri(id, '&d=5.6&y=.98', sp));
export const SHOTS = {
  parker: P(tri('parker', '&d=4&y=.7', 1.05)), bibliotecario: P(tri('bibliotecario', '&d=6.2&y=1&dark=1', 1.45)),
  policia: man('policia'), policiab: man('policiab', 1.35), policiac: man('policiac', 1.3),
  policiais: P('items=policia:idle:15,policiab:idle:0,policiac:idle:-15&sp=1.2&d=5.6&y=.98'),
  maximillian: P(tri('maximillian', '&d=6.6&y=1.15', 1.55)), zack: man('zack'), vinganca: P(tri('vinganca', '&d=6.2&y=1.05&dark=1', 1.4)),
  shinkaipossuido: P(tri('shinkaipossuido', '&d=5.6&y=1&chains=0', 1.35)), 'shinkai-preso': P('items=shinkaipossuido:bound:0&d=5.4&y=1.2&dark=1', 900, 800),
  'shinkai-rosto': P('items=shinkaipossuido:idle:0&d=1.15&y=1.58&fov=24&chains=0', 800, 600),
  michael: man('michael'), yanannin: P(tri('yanannin', '&d=3.8&y=.65', .95)), yananninb: P(tri('yananninb', '&d=3.6&y=.62', .9)),
  toba: man('toba', 1.3), tobab: man('tobab'), tobac: man('tobac'), cacadeuses: man('cacadeuses'),
  corvos: P('items=corvo_monoculo:idle:35,corvo_sino:idle:25,corvo_pena:idle:-70,corvo_bico:idle:55&sp=.42&d=1.7&y=.2', 1400, 520),
  'corvos-lado': P('items=corvo_monoculo:idle:90,corvo_sino:idle:90,corvo_pena:idle:90,corvo_bico:idle:90&sp=.5&d=2&y=.2', 1400, 520),
  'corvos-costas': P('items=corvo_monoculo:idle:180,corvo_sino:idle:180,corvo_pena:idle:180,corvo_bico:idle:180&sp=.5&d=2&y=.2', 1400, 520),
  fantasma: P('items=fantasma:idle:0:0:-.75,fantasma:idle:90:0:0,fantasma:idle:180:0:.75&d=3.6&y=1.2&dark=1'),
};
const [, , out = '/tmp/l3d', ...only] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of only.length ? only : Object.keys(SHOTS)) {
  const { s, w, h } = SHOTS[name], p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log(name, e.stack.slice(0, 700)));
  await p.goto(`http://localhost:5199/lab-l3d.html?${s}`); const ok = await p.waitForFunction('window.ready', null, { timeout: 120000 }).then(() => 1, () => 0);
  if (ok) { const img = await loadImage(await p.screenshot()), cv = createCanvas(w, h); cv.getContext('2d').drawImage(img, 0, 0); writeFileSync(`${out}/${name}.webp`, await cv.encode('webp', 88)); console.log(name); } else console.log(name, 'timeout');
  await p.close();
}
await b.close();
