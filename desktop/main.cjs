// The installed game. Every file comes from this computer: from the copy that came with the installer or, for what changed since,
// from the folder the updates are kept in. At each start the list on the site (assets.json, tools/finish.mjs) is compared with the
// local one; only what changed is downloaded, checked against its fingerprint, and the new list takes over when all of it is here.
const { app, BrowserWindow, Menu, protocol, net, ipcMain } = require('electron');
const fs = require('fs'), fsp = fs.promises, path = require('path'), { createHash } = require('crypto');
const SITE = process.env.VAT_SITE || 'https://alexzjss.github.io/vatBattles/', LIST = 'assets.json';
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' };
protocol.registerSchemesAsPrivileged([{ scheme: 'vat', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu'); // laptops with two video chips: the fast one
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let shipped, data, current, win;
const files = L => Object.keys(L).filter(p => p !== '*' && p !== '@');
const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const stored = h => path.join(data, 'store', h);
/** where the file of that name and fingerprint is on this computer, or nothing */
function find(p, h) {
  if (fs.existsSync(stored(h))) return stored(h);
  return shipped.list[p] === h ? path.join(shipped.dir, p) : null;
}
function local() {
  const dir = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.join(__dirname, '..', 'dist');
  shipped = { dir, list: read(path.join(dir, LIST)) }; if (!shipped.list) throw new Error('game files are missing: ' + dir);
  data = path.join(app.getPath('userData'), 'game'); fs.mkdirSync(path.join(data, 'store'), { recursive: true });
  const mine = read(path.join(data, 'installed.json'));
  // a newer installer brings a newer game than what was downloaded before it
  current = mine && mine['@'] > shipped.list['@'] && files(mine).every(p => find(p, mine[p])) ? mine : shipped.list;
}
async function serve(request) {
  const p = decodeURIComponent(new URL(request.url).pathname).slice(1) || 'index.html';
  const f = current[p] && find(p, current[p]); if (!f) return new Response('not found', { status: 404 });
  return new Response(await fsp.readFile(f), { headers: { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' } });
}
const ask = (url, ms) => net.fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(ms) }).then(r => { if (!r.ok) throw new Error(r.status + ' ' + url); return r; });
async function write(file, what) { await fsp.writeFile(file + '.tmp', what); await fsp.rename(file + '.tmp', file); }
/** true when a newer version is now the current one */
async function update() {
  if (!net.isOnline()) return false;
  const L = await (await ask(SITE + LIST + '?t=' + Date.now(), 4000)).json();
  if (!L['index.html'] || !(L['@'] > current['@']) || files(L).every(p => current[p] === L[p]) && files(L).length === files(current).length) return false;
  const todo = files(L).filter(p => !find(p, L[p])), total = todo.reduce((s, p) => s + (L['*'][p] || 0), 0); let done = 0, failed = null;
  const next = async () => {
    while (todo.length && !failed) {
      const p = todo.shift(), h = L[p];
      try {
        const b = Buffer.from(await (await ask(SITE + p.split('/').map(encodeURIComponent).join('/') + '?v=' + h, 120000)).arrayBuffer());
        if (createHash('sha1').update(b).digest('hex').slice(0, 12) !== h) throw new Error('wrong contents: ' + p);
        await write(stored(h), b); done += L['*'][p] || 0; win?.webContents.send('progress', done, total);
      } catch (e) { failed = e; }
    }
  };
  await Promise.all([next(), next(), next(), next(), next(), next()]); if (failed) throw failed;
  await write(path.join(data, 'installed.json'), JSON.stringify(L)); current = L;
  const keep = new Set(files(L).map(p => L[p]));
  for (const f of await fsp.readdir(path.join(data, 'store'))) if (!keep.has(f)) await fsp.rm(stored(f), { force: true });
  return true;
}

if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  local(); protocol.handle('vat', serve);
  // asked at once; whatever goes wrong (no connection, site down), the version on the computer plays
  const updating = update().catch(e => { console.error('update:', e.message); return false; }); let told = false;
  ipcMain.handle('update', async () => { const changed = await updating; if (told) return false; told = true; return changed; });
  ipcMain.on('quit', () => app.quit());
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 720, fullscreen: true, backgroundColor: '#000000', title: 'Vínculos Além do Tempo', show: false, webPreferences: { preload: path.join(__dirname, 'preload.cjs') } });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || i.key === 'Enter' && i.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL('vat://game/');
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
