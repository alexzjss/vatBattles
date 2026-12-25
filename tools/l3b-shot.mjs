// Captures of the big creatures of Act III from lab-l3b.html. usage: npx vite --port 5199 & then node tools/l3b-shot.mjs <out.png> "<query>" [w] [h]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [, , out, query, w = 1500, h = 800] = process.argv; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 900))); p.on('pageerror', async e => { console.log('ERR', e.stack.slice(0, 900)); await b.close(); process.exit(1); });
await p.goto('http://localhost:5199/lab-l3b.html?' + query); await p.waitForFunction('window.ready', null, { timeout: 150000 }).catch(() => console.log('timeout')); await p.screenshot({ path: out }); await b.close();
