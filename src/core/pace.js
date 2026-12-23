// Long work in slices, so the picture on screen keeps moving. Nothing here waits for a frame that will not come: a hidden tab draws none.
export const sleep = ms => new Promise(r => setTimeout(r, ms));
/** resolves once what was just changed on the page has been drawn */
export const paint = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), sleep(150)]);
/** gives the browser a turn, but only if this piece of work has run for a while: call it as often as you like */
export const slicer = (ms = 12) => { let t = performance.now(); return async () => { if (performance.now() - t > ms) { await sleep(0); t = performance.now(); } }; };
/** when nobody needs the processor, or after `max` at the latest */
export const idle = (max = 3000) => new Promise(r => window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: max }) : setTimeout(r, 400));
