// After vite: the page is index.html, the cast travels beside it.
import { renameSync, copyFileSync, cpSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'fs'; import { createHash } from 'crypto';
renameSync('dist/play.html', 'dist/index.html');
// the program goes to the end of the page: inside <head> it held back the loading screen until every byte of it had arrived
{ const s = readFileSync('dist/index.html', 'utf8'), a = s.indexOf('<script type="module" crossorigin>'), b = s.indexOf('</script>', a) + 9, c = s.lastIndexOf('</body>'); if (a >= 0 && c > b) writeFileSync('dist/index.html', s.slice(0, a) + s.slice(b, c) + s.slice(a, b) + '\n' + s.slice(c)); else throw new Error('finish: the program was not where it was expected'); }
copyFileSync('dist/index.html', 'index.html'); for (const d of ['fighters', 'campaign', 'sounds', 'world']) { rmSync('dist/' + d, { recursive: true, force: true }); cpSync(d, 'dist/' + d, { recursive: true }); }
// what makes it an app that can be installed
const APP = ['icon.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest']; for (const f of APP) copyFileSync(f, 'dist/' + f);
// a fingerprint of the page and of each file beside it, so that the player's machine only downloads again what has changed (sw.js,
// src/core/update.js); '*' holds the sizes, for the progress of the download, and '@' when it was built (desktop/main.cjs)
{ const list = {}, size = {}, add = (p, at = p) => { const b = readFileSync(at); list[p] = createHash('sha1').update(b).digest('hex').slice(0, 12); size[p] = b.length; }; add('index.html', 'dist/index.html'); for (const f of APP) add(f); for (const d of ['fighters', 'campaign', 'sounds', 'world']) for (const f of readdirSync(d, { recursive: true, withFileTypes: true })) if (f.isFile()) add(`${f.parentPath}/${f.name}`.replaceAll('\\', '/')); const sorted = o => Object.fromEntries(Object.entries(o).sort()); const json = JSON.stringify({ '@': Date.now(), '*': sorted(size), ...sorted(list) }); writeFileSync('assets.json', json); writeFileSync('dist/assets.json', json); copyFileSync('sw.js', 'dist/sw.js'); }
