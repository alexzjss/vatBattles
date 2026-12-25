// splash.webp (cut out), face.webp (192 px) and fighter.json of the cast of trecho l3-d, rendered from their own models.
// usage: npx vite --port 5199 &  then  node tools/l3d-art.mjs [id ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; import { createCanvas, loadImage, ImageData } from '@napi-rs/canvas';
const { chromium } = createRequire(import.meta.url)('playwright');
// id: [name, role, moves, camera distance, camera height, head crop in heads of a man]
const CAST = {
  // [.., head crop in heads of a man]
  corvo_monoculo: ['Corvo do monóculo', 'ally', 'brawl', 1.25, .2, .8], corvo_sino: ['Corvo do sino', 'ally', 'brawl', 1.25, .2, .8], corvo_pena: ['Corvo da pena branca', 'ally', 'brawl', 1.25, .2, .8], corvo_bico: ['Corvo do bico lascado', 'ally', 'brawl', 1.25, .2, .8],
  fantasma: ['Fantasma da funerária', 'ally', 'brawl', 3.5, 1.15, 1.5],
  shinkaipossuido: ['Shinkai', 'boss', 'sword', 6],
  yanannin: ['Yanannin', 'ally', 'brawl', 4.3, .7], yananninb: ['Yanannin', 'ally', 'brawl', 4.1, .65],
  toba: ['Toba', 'ally', 'brawl', 6], tobab: ['Cozinheira do grupo de Toba', 'ally', 'brawl'], tobac: ['Ajudante do grupo de Toba', 'ally', 'brawl', 5.8],
  maximillian: ['D. Maximillian Snape', 'boss', 'brawl', 6.4, 1.05], zack: ['Zack de Alighieri', 'ally', 'brawl', 6], vinganca: ['Cavaleiro da Vingança', 'boss', 'brawl', 6.4, 1.05],
  michael: ['Michael Vance', 'ally', 'brawl', 6], cacadeuses: ['Velho caça-deuses', 'boss', 'brawl', 6],
  parker: ['Parker', 'ally', 'brawl', 4.2, .72],
  bibliotecario: ['Bibliotecário fantasma', 'ally', 'brawl', 6.2],
  policia: ['Policial do regime', 'boss', 'brawl', 6], policiab: ['Policial do regime', 'boss', 'brawl', 6], policiac: ['Sargento do regime', 'boss', 'brawl', 6.2],
};
const W = 900, H = 1350, ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CAST);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const shot = async (p, bg) => { await p.evaluate(c => window.paint(c), bg); const img = await loadImage(await p.screenshot()), cv = createCanvas(W, H), g = cv.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, W, H).data; };
for (const id of ids) {
  const [name, role, moves, d = 5.6, y = .98, crop = 1, who = id] = CAST[id];
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => { console.log(id, e.message); process.exit(1); });
  await p.goto(`http://localhost:5199/lab-l3d.html?items=${who}:idle:22&d=${d}&y=${y}&bg=%23000000&${id === 'shinkaipossuido' ? 'chains=0' : 'fx=0'}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const A = await shot(p, '#000000'), B = await shot(p, '#808080'), [hx, hy, hh] = await p.evaluate(() => window.where(0)); await p.close();
  // two backgrounds, one instant: what changes between them is what shows through
  const out = new Uint8ClampedArray(W * H * 4); let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) { const row = y * W * 4; for (let x = 0; x < W; x++) { const i = row + x * 4; let d = 0; for (let c = 0; c < 3; c++) d += (B[i + c] - A[i + c]) / Math.max(1, B[row + c] - A[row + c]); const a = Math.min(1, Math.max(0, 1 - d / 3)); if (a < .04) continue;
    for (let c = 0; c < 3; c++) out[i + c] = (A[i + c] - (1 - a) * A[row + c]) / a; out[i + 3] = a * 255; if (a > .5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } }
  const full = createCanvas(W, H); full.getContext('2d').putImageData(new ImageData(out, W, H), 0, 0);
  const SW = 777, SH = 1152, k = Math.min((SW - 24) / (x1 - x0), (SH - 24) / (y1 - y0)), dx = (SW - (x1 - x0) * k) / 2, dy = SH - 12 - (y1 - y0) * k;
  mkdirSync(`fighters/${id}`, { recursive: true });
  const sp = createCanvas(SW, SH); sp.getContext('2d').drawImage(full, x0, y0, x1 - x0, y1 - y0, dx, dy, (x1 - x0) * k, (y1 - y0) * k);
  writeFileSync(`fighters/${id}/splash.webp`, await sp.encode('webp', 92));
  const side = hh * 2.1 * crop, face = createCanvas(192, 192), g = face.getContext('2d'); g.fillStyle = '#241f2b'; g.fillRect(0, 0, 192, 192); g.drawImage(full, hx - side / 2, hy - side / 2, side, side, 0, 0, 192, 192);
  writeFileSync(`fighters/${id}/face.webp`, await face.encode('webp', 90));
  const focus = [(hx - x0) * k + dx, (hy - y0) * k + dy].map((v, i) => +Math.min(1, Math.max(0, v / [SW, SH][i])).toFixed(2));
  writeFileSync(`fighters/${id}/fighter.json`, JSON.stringify({ name, role, moves, focus }).replace(/([:,])(?=["\[\d])/g, '$1 ') + '\n'); console.log(id, 'focus', focus);
}
await b.close();
