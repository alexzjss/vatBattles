// splash.webp (cut out), face.webp (192 px) and fighter.json of the Act III cast of l3-e, rendered from their own models.
// usage: npx vite --port 5199 &  then  node tools/l3e-art.mjs [id ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; import { createCanvas, loadImage, ImageData } from '@napi-rs/canvas';
const { chromium } = createRequire(import.meta.url)('playwright');
const CAST = { joseph: ['Joseph Michael', 'ally', 'brawl'], miguel: ['Templário Miguel', 'ally', 'katana'], gabriel: ['Gabriel, o Assassino', 'ally', 'katana'], cacador: ['Caçador de Armadura', 'ally', 'brawl'], kenjiropb: ['Kenjiro', 'boss', 'katana'], marik: ['Marik', 'ally', 'brawl'], assassino: ['Assassino da Ordem', 'ally', 'brawl'], espadachim: ['Espadachim da Espada Vermelha', 'ally', 'katana'] };
const W = 900, H = 1350, ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CAST);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const shot = async (p, bg) => { await p.evaluate(c => window.paint(c), bg); const img = await loadImage(await p.screenshot()), cv = createCanvas(W, H), g = cv.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, W, H).data; };
for (const id of ids) {
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => { console.log(id, e.message); process.exit(1); });
  await p.goto(`http://localhost:5199/lab-l3e.html?items=${id}:22&bg=%23000000&d=${id === 'miguel' ? 6.4 : 6}&y=1.04`); await p.waitForFunction('window.ready', null, { timeout: 90000 });
  const A = await shot(p, '#000000'), B = await shot(p, '#808080'), [hx, hy, hh] = await p.evaluate(() => window.where(0)); await p.close();
  const out = new Uint8ClampedArray(W * H * 4); let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) { const row = y * W * 4; for (let x = 0; x < W; x++) { const i = row + x * 4; let d = 0; for (let c = 0; c < 3; c++) d += (B[i + c] - A[i + c]) / Math.max(1, B[row + c] - A[row + c]); let a = Math.min(1, Math.max(0, 1 - d / 3));
    // a man of light adds to what is behind him: on black, how bright he is is how much of him there is
    if (id === 'espadachim') { const lit = Math.max(A[i] - A[row], A[i + 1] - A[row + 1], A[i + 2] - A[row + 2]) / 255; a = Math.min(1, lit * 2.4); }
    if (a < .04) continue; for (let c = 0; c < 3; c++) out[i + c] = id === 'espadachim' ? (A[i + c] - A[row + c]) / Math.max(A[i] - A[row], A[i + 1] - A[row + 1], A[i + 2] - A[row + 2], 1) * 245 : (A[i + c] - (1 - a) * A[row + c]) / a; out[i + 3] = a * 255; if (a > .3) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } }
  const full = createCanvas(W, H); full.getContext('2d').putImageData(new ImageData(out, W, H), 0, 0);
  const SW = 777, SH = 1152, k = Math.min((SW - 24) / (x1 - x0), (SH - 24) / (y1 - y0)), dx = (SW - (x1 - x0) * k) / 2, dy = SH - 12 - (y1 - y0) * k;
  const sp = createCanvas(SW, SH); sp.getContext('2d').drawImage(full, x0, y0, x1 - x0, y1 - y0, dx, dy, (x1 - x0) * k, (y1 - y0) * k);
  mkdirSync(`fighters/${id}`, { recursive: true }); writeFileSync(`fighters/${id}/splash.webp`, await sp.encode('webp', 92));
  const side = hh * 2.3, face = createCanvas(192, 192), g = face.getContext('2d'); g.fillStyle = '#241f2b'; g.fillRect(0, 0, 192, 192); g.drawImage(full, hx - side / 2, hy - side / 2, side, side, 0, 0, 192, 192);
  writeFileSync(`fighters/${id}/face.webp`, await face.encode('webp', 90));
  const [name, role, moves] = CAST[id], focus = [(hx - x0) * k + dx, (hy - y0) * k + dy].map((v, i) => +(v / [SW, SH][i]).toFixed(2));
  writeFileSync(`fighters/${id}/fighter.json`, JSON.stringify({ name, role, moves, focus }).replace(/([:,])(?=["\[\d])/g, '$1 ') + '\n'); console.log(id, 'focus', focus);
}
await b.close();
