// Pictures of a fighter straight from his model, standing at ease (arms long), without registering him anywhere. Needs `vite` on port 5199.
// node tools/retrato.mjs sheet <out.png> <id>            front, three quarters, side and back
// node tools/retrato.mjs head <out.png> <id>             the head, front, three quarters, side and back
// node tools/retrato.mjs art <id> [...]                  writes fighters/<id>/splash.webp and face.webp, and `focus` in fighter.json
import { createRequire } from 'module'; import { readFileSync, writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'); const { createCanvas, loadImage } = await import('@napi-rs/canvas');
const [, , mode, ...rest] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function shot(query, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('console', m => ['error'].includes(m.type()) && console.log(m.text().slice(0, 600))); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
  await p.route('**/retrato.html*', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf8><body style="margin:0;background:#000"><script type=module src="/tools/retrato-page.js"></script>' }));
  await p.goto('http://localhost:5199/retrato.html?' + query); await p.waitForFunction('window.ready', null, { timeout: 90000 }); const png = await p.screenshot(); const info = await p.evaluate('window.info'); await p.close(); return { png, info };
}
if (mode === 'sheet' || mode === 'head') { const [out, id] = rest; writeFileSync(out, (await shot(`id=${id}&mode=${mode}`, mode === 'sheet' ? 1400 : 1600, mode === 'sheet' ? 760 : 520)).png); }
else for (const id of rest) {
  /** the same instant on two backgrounds: what changes between them is transparency */
  const cut = async (part, W, H, eyeR) => {
    const [a, c] = [await shot(`id=${id}&mode=${part}&bg=000000`, W, H), await shot(`id=${id}&mode=${part}&bg=404040`, W, H)];
    const read = async s => { const cv = createCanvas(W, H), g = cv.getContext('2d'); g.drawImage(await loadImage(s.png), 0, 0); return g.getImageData(0, 0, W, H).data; };
    const A = await read(a), B = await read(c), cv = createCanvas(W, H), g = cv.getContext('2d'), out = g.createImageData(W, H), O = out.data, full = [0, 1, 2].map(k => B[k] - A[k]);
    for (let i = 0; i < O.length; i += 4) { const al = Math.max(0, Math.min(1, 1 - [0, 1, 2].reduce((s, k) => s + (B[i + k] - A[i + k]) / (full[k] || 1), 0) / 3)); O[i + 3] = al * 255; for (let k = 0; k < 3; k++) O[i + k] = al > .01 ? Math.min(255, (A[i + k] - A[k] * (1 - al)) / al) : 0; }
    // the eyes let the background through in the two-shot difference: the middle of the face is solid by construction
    const ex = a.info.eye[0] * W, ey = a.info.eye[1] * H + eyeR * .15; for (let y = Math.floor(ey - eyeR); y < ey + eyeR; y++) for (let x = Math.floor(ex - eyeR * 1.2); x < ex + eyeR * 1.2; x++) if (((x - ex) / (eyeR * 1.2)) ** 2 + ((y - ey) / eyeR) ** 2 < 1) { const i = (y * W + x) * 4; O[i + 3] = 255; for (let k = 0; k < 3; k++) O[i + k] = A[i + k]; }
    g.putImageData(out, 0, 0); return { cv, out: O, info: a.info };
  };
  const W = id === 'dankiban' ? 1300 : 900, H = 1300, s = await cut('splash', W, H, 26); let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s.out[(y * W + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 13, h = y1 - y0 + 13, cv = createCanvas(w, h); cv.getContext('2d').drawImage(s.cv, x0 - 6, y0 - 6, w, h, 0, 0, w, h); writeFileSync(`fighters/${id}/splash.webp`, await cv.encode('webp', 88));
  const f = await cut('face', 384, 384, 40), fc = createCanvas(192, 192); fc.getContext('2d').drawImage(f.cv, 0, 0, 192, 192); writeFileSync(`fighters/${id}/face.webp`, await fc.encode('webp', 90));
  const sheet = `fighters/${id}/fighter.json`, J = JSON.parse(readFileSync(sheet)); J.focus = [+((s.info.eye[0] * W - x0 + 6) / w).toFixed(2), +((s.info.eye[1] * H - y0 + 6) / h).toFixed(2)];
  writeFileSync(sheet, `{ "name": ${JSON.stringify(J.name)}, "role": ${JSON.stringify(J.role)}, "focus": [${J.focus.join(', ')}] }\n`); console.log(id, w, h, J.focus);
}
await b.close();
