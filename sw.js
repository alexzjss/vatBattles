// Keeps the cast, the chapter art and the sounds on the player's machine. assets.json (tools/finish.mjs) holds a fingerprint of each
// file: one is downloaded again only when its fingerprint changes, not at every new version of the game. The page itself
// and everything not listed there go to the network as always.
const STORE = 'vat-assets', LIST = 'assets.json';
const full = p => new URL(p, self.registration.scope).href;
const name = url => url.startsWith(self.registration.scope) ? decodeURIComponent(url.slice(self.registration.scope.length).split(/[?#]/)[0]) : '';
let list = null;
/** the fingerprints of the version that is on the server now; the last ones seen when it cannot be reached */
async function read() {
  const store = await caches.open(STORE), key = full(LIST);
  let res = await fetch(key, { cache: 'no-cache' }).catch(() => null);
  if (res?.ok) await store.put(key, res.clone()); else res = await store.match(key);
  const L = res ? await res.json() : {};
  // what no longer matches its file is thrown out
  for (const r of await store.keys()) if (r.url !== key && L[name(r.url)] !== new URL(r.url).searchParams.get('h')) await store.delete(r);
  return L;
}
const fingerprints = () => list ||= read().catch(() => { list = null; return {}; });
async function give(request, path, h) {
  const store = await caches.open(STORE), key = full(path) + '?h=' + h, had = await store.match(key);
  if (had) return had;
  const res = await fetch(request, { cache: 'no-cache' }); // never an older copy under a newer fingerprint
  if (res.status === 200) store.put(key, res.clone()).catch(() => { }); // no room left: the game goes on, only without keeping it
  return res;
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') { list = null; e.waitUntil(fingerprints()); return; } // a new visit: look for changes
  const path = e.request.method === 'GET' && name(e.request.url);
  if (path && /^(fighters|campaign|sounds|world)\//.test(path)) e.respondWith(fingerprints().then(L => L[path] ? give(e.request, path, L[path]) : fetch(e.request)));
});
// what the page fetched before this worker was in charge (the whole first visit): kept too, from the browser's own cache
self.addEventListener('message', e => e.waitUntil(fingerprints().then(async L => { for (const url of e.data?.keep || []) { const path = name(url); if (L[path]) await give(url, path, L[path]).catch(() => { }); } })));
