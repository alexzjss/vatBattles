// Captures from lab-l3a.html. usage: npx vite --port 5199 &  then  node tools/l3a-shot.mjs <out.webp> "<query>" [width height]
import { createRequire } from 'module'; import { writeFileSync } from 'fs'; import { createCanvas, loadImage } from '@napi-rs/canvas';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , out, q, w = 1500, h = 900] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => console.log(e.stack.slice(0, 900))); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
await p.goto(`http://localhost:5199/lab-l3a.html?${q}`); await p.waitForFunction('window.ready', null, { timeout: 180000 });
const img = await loadImage(await p.screenshot()), cv = createCanvas(+w, +h); cv.getContext('2d').drawImage(img, 0, 0); writeFileSync(out, await cv.encode(out.endsWith('.png') ? 'png' : 'webp', 90)); await b.close();
