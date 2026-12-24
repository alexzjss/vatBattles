// The pictures of the outfits on the equipment screens: fighters/<id>/gear/<item>.webp, drawn by the game itself (lab.html).
// usage, with `npm run dev` running: node tools/outfit-art.mjs [url]
import { createRequire } from 'module'; import { writeFileSync } from 'fs';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { createCanvas, loadImage } = req('@napi-rs/canvas');
const url = process.argv[2] || 'http://localhost:5173', BARE = { shinkai: 'karate', thomas: 'brawl', mikhail: 'sambo' }, FIT = { traje: '', original: 'original', akademia: 'akademia', armadura: 'plate', corpo: 'base', natal: 'xmas', vestes: 'hunter' };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 420, height: 640 } });
for (const [id, arm] of Object.entries(BARE)) for (const [item, fit] of Object.entries(FIT)) {
  await p.goto(`${url}/lab.html?items=${id}:idle:0:16:${arm}:${fit}&bg=%23241a2b&d=4.1&y=.93&fov=26`); await p.waitForFunction('window.ready', null, { timeout: 90000 });
  const img = await loadImage(await p.screenshot()), c = createCanvas(315, 480); c.getContext('2d').drawImage(img, 0, 0, 315, 480); writeFileSync(`fighters/${id}/gear/${item}.webp`, await c.encode('webp', 86)); console.log(id, item);
}
await b.close();
