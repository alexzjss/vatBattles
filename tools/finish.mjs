// After vite: the page is index.html, the cast travels beside it.
import { renameSync, copyFileSync, cpSync, rmSync } from 'fs';
renameSync('dist/play.html', 'dist/index.html'); copyFileSync('dist/index.html', 'index.html'); for (const d of ['fighters', 'campaign']) { rmSync('dist/' + d, { recursive: true, force: true }); cpSync(d, 'dist/' + d, { recursive: true }); }
