// The downloaded files stay on the player's machine between visits (sw.js, at the root of the site).
/** only in the built game: while developing, every file is wanted fresh */
export async function keepFiles() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    const first = !navigator.serviceWorker.controller; await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready;
    if (first) reg.active?.postMessage({ keep: performance.getEntriesByType('resource').map(r => r.name) });
  } catch (e) { console.warn(e); } // private windows may refuse: the game just downloads as before
}
