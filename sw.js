// Serves the game from the player's machine. assets.json (tools/finish.mjs) holds a fingerprint of the page and of every file beside it;
// installed.json, kept in the same store, is the copy of that list for the version that is complete on this machine (src/core/update.js
// writes it, only after every file has arrived). With it, the page and the files come from the machine, connection or not. Without it
// (first visit, download still going) the page comes from the network and each file is kept the first time it is asked for.
const STORE = 'vat-assets', LIST = 'assets.json', MINE = 'installed.json';
const full = p => new URL(p, self.registration.scope).href;
const name = url => url.startsWith(self.registration.scope) ? decodeURIComponent(url.slice(self.registration.scope.length).split(/[?#]/)[0]) : '';
let list = null;
async function installed() {
  const res = await (await caches.open(STORE)).match(full(MINE));
  return res ? res.json() : null;
}
/** the fingerprints to serve by: those of the installed version; before there is one, those on the server now */
async function read() {
  const mine = await installed(); if (mine) return mine;
  const store = await caches.open(STORE), key = full(LIST);
  let res = await fetch(key, { cache: 'no-cache' }).catch(() => null);
  if (res?.ok) await store.put(key, res.clone()); else res = await store.match(key);
  return res ? res.json() : {};
}
const fingerprints = () => list ||= read().catch(() => { list = null; return {}; });
async function give(request, path, h) {
  const store = await caches.open(STORE), key = full(path) + '?h=' + h, had = await store.match(key);
  if (had) return had;
  const res = await fetch(request, { cache: 'no-cache' }); // never an older copy under a newer fingerprint
  if (res.status === 200) store.put(key, res.clone()).catch(() => { }); // no room left: the game goes on, only without keeping it
  return res;
}
/** the page of the installed version, when there is one: it opens at once and works with no connection */
async function page(request) {
  const h = (await installed().catch(() => null))?.['index.html'];
  const had = h && await (await caches.open(STORE)).match(full('index.html') + '?h=' + h);
  return had || fetch(request);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.searchParams.has('v') || url.searchParams.has('t') && name(r.url) === LIST) return; // the updater asking the server itself
  const path = name(r.url);
  if (r.mode === 'navigate') { list = null; if (url.href.startsWith(self.registration.scope) && (path === '' || path === 'index.html')) e.respondWith(page(r)); return; }
  if (path && path !== LIST && /^(fighters|campaign|sounds|world)\/|^(icon[\w-]*\.png|manifest\.webmanifest)$/.test(path)) e.respondWith(fingerprints().then(L => L[path] ? give(r, path, L[path]) : fetch(r)));
});
// the updater has just written a new installed.json
self.addEventListener('message', e => { if (e.data?.reread) list = null; });
