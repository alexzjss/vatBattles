// After vite: the page is index.html, the cast travels beside it.
import { renameSync, copyFileSync, cpSync, rmSync, readFileSync, writeFileSync } from 'fs';
renameSync('dist/play.html', 'dist/index.html');
// the program goes to the end of the page: inside <head> it held back the loading screen until every byte of it had arrived
{ const s = readFileSync('dist/index.html', 'utf8'), a = s.indexOf('<script type="module" crossorigin>'), b = s.indexOf('</script>', a) + 9, c = s.lastIndexOf('</body>'); if (a >= 0 && c > b) writeFileSync('dist/index.html', s.slice(0, a) + s.slice(b, c) + s.slice(a, b) + '\n' + s.slice(c)); else throw new Error('finish: the program was not where it was expected'); }
copyFileSync('dist/index.html', 'index.html'); for (const d of ['fighters', 'campaign']) { rmSync('dist/' + d, { recursive: true, force: true }); cpSync(d, 'dist/' + d, { recursive: true }); }
