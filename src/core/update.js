// The whole game on the player's machine, kept up to date the way an online game is. assets.json lists every file of the version on the
// server with its fingerprint ('*' holds the sizes); installed.json is that list for the version complete on this machine (sw.js serves it).
// First visit: everything comes down in the background while the player plays. Later: at start, the list is compared, only what changed
// is downloaded behind the loading page, and the game restarts on the new version. No connection: the installed version plays.
import { sleep } from './pace.js';
const STORE = 'vat-assets', LIST = 'assets.json', MINE = 'installed.json', SIZES = '*', RELOADED = 'vat-updated';
/** only in the built game: while developing, every file is wanted fresh */
const able = () => import.meta.env.PROD && !window.vatDesktop && 'serviceWorker' in navigator && 'caches' in window && !!globalThis.crypto?.subtle;
const full = p => new URL(p, location.href.split(/[?#]/)[0]).href;
const key = (path, h) => full(path) + '?h=' + h;
const files = L => Object.keys(L).filter(p => p !== SIZES && p !== '@');
const version = L => files(L).map(p => p + L[p]).join();
/** state: '' nothing known, 'down' downloading, 'done' complete, 'fail'. done/total in bytes */
export const DOWNLOAD = { state: '', done: 0, total: 0, on: null };
const tell = state => { DOWNLOAD.state = state; DOWNLOAD.on?.(DOWNLOAD); };
export const MB = n => Math.round(n / 1e6) + ' MB';

const server = () => fetch(LIST + '?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout?.(6000) }).then(r => r.ok ? r.json() : null).catch(() => null);
const installed = async store => { const r = await store.match(full(MINE)); return r ? r.json() : null; };
async function missing(store, L) {
  const have = new Set((await store.keys()).map(r => r.url));
  return files(L).filter(p => !have.has(key(p, L[p])));
}
const print = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-1', buf))].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
/** one file, kept only if it is exactly the one listed: the server's caches may still hold an older one right after a new version */
async function take(store, path, h) {
  for (const [url, cache] of [[full(path), 'force-cache'], [full(path) + '?v=' + h, 'no-store']]) { // the first: what the browser already has
    const res = await fetch(url, { cache }).catch(() => null); if (!res?.ok) continue;
    const buf = await res.arrayBuffer(); if (await print(buf) !== h) continue;
    await store.put(key(path, h), new Response(buf, { headers: { 'content-type': res.headers.get('content-type') || 'application/octet-stream' } })); return;
  }
  throw new Error('update: could not get ' + path);
}
/** every file of L that is not here yet, four at a time. wait(): holds back while the game needs the machine */
async function download(store, L, wait) {
  const todo = await missing(store, L), size = p => L[SIZES]?.[p] || 0;
  DOWNLOAD.total = files(L).reduce((s, p) => s + size(p), 0); DOWNLOAD.done = DOWNLOAD.total - todo.reduce((s, p) => s + size(p), 0); tell('down');
  let failed = null;
  const next = async () => { while (todo.length && !failed) { await wait?.(); const p = todo.shift(); if (p === undefined) return; try { await take(store, p, L[p]); DOWNLOAD.done += size(p); tell('down'); } catch (e) { failed = e; } } };
  await Promise.all([next(), next(), next(), next()]); if (failed) throw failed;
}
/** L is complete here: from now on it is the game, and what it replaced is thrown out */
async function commit(store, L) {
  await store.put(full(MINE), new Response(JSON.stringify(L), { headers: { 'content-type': 'application/json' } }));
  const keep = new Set([full(MINE), ...files(L).map(p => key(p, L[p]))]);
  for (const r of await store.keys()) if (!keep.has(r.url)) await store.delete(r);
  navigator.serviceWorker.controller?.postMessage({ reread: 1 });
}
let newest = null;
/** at start, before anything is loaded. show(k, text): the loading page. Never resolves when it restarts the page */
export async function updateGame(show) {
  const desk = window.vatDesktop; // the installed program keeps the files and fetches what changed (desktop/main.cjs)
  if (desk) { if (await desk.update((done, total) => show(total ? done / total : 0, `Atualizando o jogo · ${MB(done)} de ${MB(total)}`))) { location.reload(); await new Promise(() => { }); } return; }
  if (!able()) return;
  try {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
    const L = newest = await server(); if (!L) return; // no connection: play what is here
    const store = await caches.open(STORE), had = await installed(store); if (!had) return;
    if (version(had) === version(L) && !(await missing(store, L)).length) return tell('done');
    DOWNLOAD.on = d => show(d.total ? d.done / d.total : 0, `Atualizando o jogo · ${MB(d.done)} de ${MB(d.total)}`);
    await download(store, L); const changed = version(had) !== version(L); await commit(store, L); DOWNLOAD.on = null; tell('done');
    // once per version: a server still answering with the old list must not restart the page for ever
    if (changed && sessionStorage.getItem(RELOADED) !== version(L)) { sessionStorage.setItem(RELOADED, version(L)); location.reload(); await new Promise(() => { }); }
  } catch (e) { console.warn(e); DOWNLOAD.on = null; tell('fail'); } // the version already installed goes on; the next start tries again
}
/** the first visit's download, behind the game. busy(): true while a fight or a loading page must not be disturbed */
export async function keepGame(busy, say) {
  if (!able() || !newest || DOWNLOAD.state === 'done') return;
  try {
    const store = await caches.open(STORE), L = newest; if (await installed(store)) return;
    if (navigator.connection?.saveData) return;
    navigator.storage?.persist?.().catch(() => { }); // ask the browser not to clear it when the disk gets full
    await navigator.serviceWorker.ready;
    DOWNLOAD.total = files(L).reduce((s, p) => s + (L[SIZES]?.[p] || 0), 0); say?.(`Baixando o jogo para o aparelho (${MB(DOWNLOAD.total)}). Pode jogar enquanto isso.`);
    await download(store, L, async () => { while (busy()) await sleep(1000); });
    await commit(store, L); tell('done'); say?.('Jogo completo no aparelho. Agora ele só baixa o que mudar.');
  } catch (e) { console.warn(e); tell('fail'); }
}
/** the browser's own offer to install the game as an app, held back until the player asks for it */
let offer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
addEventListener('appinstalled', () => { offer = null; });
export const installer = () => offer && (async () => { const o = offer; offer = null; o.prompt(); await o.userChoice.catch(() => { }); });
