// The skeleton of the Beast of Kansas, shared by the forge (forge/beast.mjs) and the game (characters/beast.js). Metres, at rest: it faces +z, on four limbs, tails straight back.
// Plain arrays on purpose: the forge runs without a browser.
export const TAILS = 9, LINKS = 12, LINK = 3.9;
/** hands: base of each finger, its middle and its tip, from the wrist, for the left hand (x is mirrored for the right) */
export const FINGERS = [[1.25, -.95, 1.35, 2.5], [.45, -.95, 1.65, 3.0], [-.40, -.95, 1.65, 3.0], [-1.20, -.95, 1.35, 2.5]], THUMB = [-1.55, -.85, .1];
export const J = {}, PARENT = {}, NAMES = [];
const add = (n, p, x, y, z) => { NAMES.push(n); PARENT[n] = p; J[n] = [x, y, z]; };
add('hips', null, 0, 10.6, -10); add('sp1', 'hips', 0, 11.9, -6.6); add('sp2', 'sp1', 0, 13.0, -3.2); add('chest', 'sp2', 0, 13.6, .8); add('neck1', 'chest', 0, 14.0, 4.8); add('neck2', 'neck1', 0, 14.4, 7.4); add('head', 'neck2', 0, 14.8, 10); add('jaw', 'head', 0, 13.9, 11.3);
for (const [s, k] of [['L', 1], ['R', -1]]) {
  add('ear' + s, 'head', k * 1.30, 15.9, 10.8); add('tip' + s, 'ear' + s, k * 2.45, 18.9, 7.9);
  add('up' + s, 'chest', k * 3.7, 13.0, 2.2); add('fo' + s, 'up' + s, k * 5.4, 7.5, .3); add('ha' + s, 'fo' + s, k * 5.0, 1.9, 3.6);
  FINGERS.forEach(([x, y, z, l], i) => { add(`f${i}` + s, 'ha' + s, k * (5.0 + x), 1.9 + y, 3.6 + z); add(`g${i}` + s, `f${i}` + s, k * (5.0 + x * 1.18), 1.9 + y, 3.6 + z + l * .52); });
  add('f4' + s, 'ha' + s, k * (5.0 + THUMB[0]), 1.9 + THUMB[1], 3.6 + THUMB[2]); add('g4' + s, 'f4' + s, k * (5.0 + THUMB[0] - .75), 1.9 + THUMB[1], 3.6 + THUMB[2] + .85);
  add('th' + s, 'hips', k * 2.6, 10.2, -10); add('sh' + s, 'th' + s, k * 3.9, 6.3, -6.4); add('ft' + s, 'sh' + s, k * 3.7, 3.0, -11.4); add('to' + s, 'ft' + s, k * 3.7, .9, -9.0);
}
/** where each tail leaves the back: [x, y, z] from the hips; the fan they open into is in beast.js */
export const ROOTS = Array.from({ length: TAILS }, (_, i) => { const a = (i / (TAILS - 1) - .5) * 2; return [a * 1.5, .9 + (1 - a * a) * .9 - (i % 2) * .5, -1.9 - (i % 2) * .5]; });
for (let i = 0; i < TAILS; i++) for (let k = 0; k < LINKS; k++) add(`t${i}_${k}`, k ? `t${i}_${k - 1}` : 'hips', ROOTS[i][0], 10.6 + ROOTS[i][1], -10 + ROOTS[i][2] - k * LINK);
export const BI = Object.fromEntries(NAMES.map((n, i) => [n, i]));
