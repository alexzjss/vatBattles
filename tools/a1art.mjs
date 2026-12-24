// splash.webp and face.webp of the Act I cast, rendered from their own models; also writes `focus` (the eyes in the splash) into fighter.json.
// usage (with `npx vite --port 5199` running): node tools/a1art.mjs [id ...]
import { createRequire } from 'module'; import { readFileSync, writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('..', import.meta.url).pathname;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : 'akira kenjiro akemi kamui kei yae tsukasa ayame elisa murata john'.split(' ');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', e => { console.log('ERR', e.stack.slice(0, 600)); process.exitCode = 1; });
const open = async (w, h, q) => { await p.setViewportSize({ width: w, height: h }); await p.goto(`http://localhost:5199/lab-elenco.html?${q}`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); };
const save = (file, url) => writeFileSync(root + file, Buffer.from(url.split(',')[1], 'base64'));
for (const id of ids) {
  // the whole figure, cut out: the same instant on two backgrounds, with and without him
  const tall = id === 'john' ? 'd=5.0&y=1.05' : 'd=4.6&y=.96';
  await open(864, 1152, `items=${id}:ease:18&${tall}&fov=26&up=.22&bg=%23000000`);
  const [{ x, y }] = await p.evaluate(() => window.headAt());
  save(`fighters/${id}/splash.webp`, await p.evaluate(async () => {
    const load = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = u; }), W = innerWidth, H = innerHeight;
    const data = async u => { const c = new OffscreenCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(await load(u), 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
    const a0 = await data(window.paint('#000000')), a1 = await data(window.paint('#303030')); window.bare(true); const e0 = await data(window.paint('#000000')), e1 = await data(window.paint('#303030')); window.bare(false);
    const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d'), im = g.createImageData(W, H), o = im.data;
    for (let i = 0; i < o.length; i += 4) {
      let span = 0, diff = 0; for (let k = 0; k < 3; k++) { span += e1[i + k] - e0[i + k]; diff += a1[i + k] - a0[i + k]; }
      let al = Math.min(1, Math.max(0, 1 - diff / Math.max(1, span))); const c = [0, 1, 2].map(k => a0[i + k] - (1 - al) * e0[i + k]);
      al = Math.max(al, Math.min(1, Math.max(...c) / 255)); if (al < .03) continue;
      for (let k = 0; k < 3; k++) o[i + k] = Math.min(255, Math.max(0, (a0[i + k] - (1 - al) * e0[i + k]) / al)); o[i + 3] = Math.round(al * 255);
    }
    g.putImageData(im, 0, 0); return out.toDataURL('image/webp', .9);
  }));
  const file = `${root}fighters/${id}/fighter.json`, o = JSON.parse(readFileSync(file)); o.focus = [+(x / 864).toFixed(2), +(y / 1152).toFixed(2)]; writeFileSync(file, JSON.stringify(o) + '\n');
  // the close-up: rendered large on the dark, then brought down to 192
  await open(1152, 1152, `items=${id}:ease:14&d=2.2&y=1.55&fov=30&up=0&bg=%23141218`);
  save(`fighters/${id}/face.webp`, await p.evaluate(async big => {
    const [{ x, y, r }] = window.headAt(), side = r * (big ? 4.4 : 3.5), i = new Image(); await new Promise(ok => { i.onload = ok; i.src = window.paint('#141218'); });
    const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, x - side / 2, y - side * (big ? .50 : .34), side, side, 0, 0, 192, 192); return c.toDataURL('image/webp', .92);
  }, id === 'john'));
  console.log(id, o.focus);
}
await b.close();
