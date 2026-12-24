// After vite: the page is index.html, the cast travels beside it.
import { renameSync, copyFileSync, cpSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'fs'; import { createHash } from 'crypto';
renameSync('dist/play.html', 'dist/index.html');
// the program goes to the end of the page: inside <head> it held back the loading screen until every byte of it had arrived
{ const s = readFileSync('dist/index.html', 'utf8'), a = s.indexOf('<script type="module" crossorigin>'), b = s.indexOf('</script>', a) + 9, c = s.lastIndexOf('</body>'); if (a >= 0 && c > b) writeFileSync('dist/index.html', s.slice(0, a) + s.slice(b, c) + s.slice(a, b) + '\n' + s.slice(c)); else throw new Error('finish: the program was not where it was expected'); }
copyFileSync('icon.png', 'dist/icon.png'); copyFileSync('dist/index.html', 'index.html'); for (const d of ['fighters', 'campaign']) { rmSync('dist/' + d, { recursive: true, force: true }); cpSync(d, 'dist/' + d, { recursive: true }); }
// a fingerprint of each of those files, so that the player's machine only downloads again what has changed (sw.js)
{ const list = {}; for (const d of ['fighters', 'campaign']) for (const f of readdirSync(d, { recursive: true, withFileTypes: true })) if (f.isFile()) { const p = `${f.parentPath}/${f.name}`.replaceAll('\\', '/'); list[p] = createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 12); } const json = JSON.stringify(Object.fromEntries(Object.entries(list).sort())); writeFileSync('assets.json', json); writeFileSync('dist/assets.json', json); copyFileSync('sw.js', 'dist/sw.js'); }
