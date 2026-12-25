// The armours of Ato III seen in the game (lab.html): front, side and back of each, three to a sheet.
// usage, with `npx vite --port 5199` running: node tools/a3-trajes.mjs <outdir | art> [hero:outfit ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { createCanvas, loadImage } = req('@napi-rs/canvas');
const [out, ...only] = process.argv.slice(2), url = 'http://localhost:5199';
const ARM = { shinkai: 'katana', thomas: 'hatchet', mikhail: 'rubra', andromeda: '' };
const list = only.length ? only : ['mikhail:primeva', 'shinkai:primeva', 'thomas:primeva', 'mikhail:umbra', 'shinkai:aguia', 'thomas:yeti', 'andromeda:peixes'];
if (out !== 'art') mkdirSync(out, { recursive: true });
const art = out === 'art'; // fighters/<id>/gear/<outfit>.webp, the pictures of the equipment screen (as tools/outfit-art.mjs draws them)
const BARE = { shinkai: 'karate', thomas: 'brawl', mikhail: 'sambo' };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 520, height: 780 }, deviceScaleFactor: 1 });
p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
for (const it of list) {
  const [id, fit] = it.split(':');
  if (art && BARE[id]) { await p.setViewportSize({ width: 420, height: 640 }); await p.goto(`${url}/lab.html?items=${id}:idle:0:16:${BARE[id]}:${fit}&down=0&bg=%23241a2b&d=4.5&y=.93&fov=26`); await p.waitForFunction('window.ready', null, { timeout: 120000 }); const c = createCanvas(315, 480); c.getContext('2d').drawImage(await loadImage(await p.screenshot()), 0, 0, 315, 480); writeFileSync(`fighters/${id}/gear/${fit}.webp`, await c.encode('webp', 86)); console.log(id, fit); continue; }
  if (art) continue;
  const c = createCanvas(1560, 780), g = c.getContext('2d');
  for (const [i, yaw] of [15, 90, 180].entries()) {
    await p.goto(`${url}/lab.html?items=${id}:idle:0:${yaw}:${ARM[id]}:${fit}&bg=%236d6560&down=0&d=4.7&y=.9&fov=26`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
    g.drawImage(await loadImage(await p.screenshot()), i * 520, 0);
  }
  writeFileSync(`${out}/${id}_${fit}.jpg`, await c.encode('jpeg', 90)); console.log(id, fit);
}
await b.close();
