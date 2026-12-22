// After vite: the page is index.html, the cast travels beside it.
import { renameSync, copyFileSync, cpSync, rmSync } from 'fs';
renameSync('dist/play.html', 'dist/index.html'); copyFileSync('dist/index.html', 'index.html'); rmSync('dist/fighters', { recursive: true, force: true }); cpSync('fighters', 'dist/fighters', { recursive: true });
