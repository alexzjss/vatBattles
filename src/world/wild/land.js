// The lie of the open world: how high the ground is, where the roads run, what each region is called. Only numbers here, no geometry: the arena (wild.js), the map (ui/wild.js) and the task read it.
// x grows to the east, z to the south. The heroes start in the south, on a mountain that looks north over everything.
import { clamp, lerp, smooth } from '../../core/math.js';
/** the ground is a square of N cells, STEP metres each, with its middle at 0, 0 */
export const N = 280, STEP = 4, HALF = N * STEP / 2;
/** the places. r: how far the flat part goes, h: its height */
export const PLACE = {
  start: { x: 0, z: 420, r: 20, h: 78, name: 'The Overlook' },
  farm: { x: -260, z: 190, r: 84, h: 16, name: 'Snape Farm' },
  castle: { x: -330, z: -190, r: 64, h: 46, name: 'Castle Salazar' },
  snow: { x: 300, z: 110, r: 82, h: 24, name: 'The Buried Town' },
  city: { x: 250, z: -230, r: 84, h: 30, name: 'The Walled City' },
  tree: { x: 0, z: -140, r: 104, h: 14, name: 'The Golden Graveyard' },
};
/** roads: [x, z, height] and how wide */
export const ROADS = [
  { w: 3.4, p: [[0, 408, 78], [18, 388, 72], [30, 370, 65], [4, 348, 58], [-25, 328, 50], [-8, 304, 42], [20, 284, 34], [8, 260, 26], [0, 236, 20], [0, 200, 17]] },
  { w: 3.6, p: [[0, 200, 17], [-50, 206, 15], [-110, 196, 15], [-178, 190, 16], [-214, 191, 16], [-250, 194, 16]] },
  { w: 3.6, p: [[0, 200, 17], [60, 186, 17], [130, 150, 19], [220, 116, 24]] },
  { w: 3.6, p: [[0, 200, 17], [6, 130, 15], [-4, 70, 14], [0, -20, 14]] },
  { w: 3.4, p: [[-256, 150, 16], [-260, 108, 16], [-282, 40, 17], [-292, -30, 22], [-318, -76, 34], [-330, -118, 46]] },
  { w: 3.4, p: [[300, 30, 24], [286, -30, 25], [262, -90, 28], [250, -140, 30], [250, -160, 30]] },
  { w: 3.2, p: [[-292, -30, 22], [-210, -60, 17], [-140, -100, 14], [-104, -130, 14]] }, { w: 3.2, p: [[262, -90, 28], [190, -110, 20], [140, -130, 15], [104, -140, 14]] },
  { w: 3.2, p: [[-104, -130, 14], [-112, -190, 14], [-70, -252, 15], [0, -272, 16], [80, -246, 16], [114, -190, 15], [104, -140, 14], [70, -58, 14], [0, -20, 14], [-72, -58, 14], [-104, -130, 14]] },
];
// ---- noise that needs no table ----
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= .5; } return s; };
const ridge = (x, y) => { let s = 0, a = .5; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(vn(x, y) * 2 - 1)); x = x * 2.1 + 5.3; y = y * 2.1 + 3.7; a *= .5; } return s; };
/** the nearest point of the roads: how far, how high it lies there, how wide */
export function road(x, z) {
  let d = 1e9, h = 0, w = 0; for (const R of ROADS) for (let i = 1; i < R.p.length; i++) { const a = R.p[i - 1], b = R.p[i], ax = a[0], az = a[1], ah = a[2], bx = b[0], bz = b[1], bh = b[2]; if (x < Math.min(ax, bx) - d || x > Math.max(ax, bx) + d || z < Math.min(az, bz) - d || z > Math.max(az, bz) + d) continue; /* no nearer than what is already found */ const ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), q = Math.hypot(x - ax - ex * t, z - az - ez * t); if (q < d) { d = q; h = lerp(ah, bh, t); w = R.w; } } return { d, h, w };
}
/** where the southern cliffs begin at x: past it there is only mist */
export const cliff = x => 322 + 20 * Math.sin(x * .013 + 1) + 16 * (vn(x * .02, 3) - .5) * 2;
/** how cold it is, 0 to 1: the whole east, and the peaks */
export const cold = (x, z) => clamp(smooth(150, 235, x + (z - 60) * .18 + (fbm(x * .02, z * .02) - .5) * 60) * smooth(-150, -60, z + (fbm(x * .03 + 9, z * .03) - .5) * 50) * smooth(330, 250, z));
/** how thick the wood stands, 0 to 1 */
export function wood(x, z) {
  let k = smooth(.36, .56, fbm(x * .011 + 4, z * .011 + 8)) * .75; k = Math.max(k, smooth(190, 90, Math.hypot(x + 60, (z - 110) * 1.15)), smooth(110, 50, Math.hypot(x + 170, z - 40)), smooth(90, 40, Math.hypot(x - 130, z - 40)) * .8);
  for (const n in PLACE) { const P = PLACE[n], d = Math.hypot(x - P.x, z - P.z); k *= smooth(P.r + (n === 'tree' ? 34 : 2), P.r + (n === 'tree' ? 96 : 24), d); } return k * smooth(-300, -240, z + 60);
}
function raw(x, z) {
  let h = 15 + (fbm(x * .0085, z * .0085) - .5) * 26 + (fbm(x * .035 + 40, z * .035) - .5) * 5;
  // mountains shut the north, the east and the west
  const e = Math.max(smooth(395, 545, Math.abs(x) + (fbm(z * .012, 7) - .5) * 60), smooth(-345, -520, z + (fbm(x * .012, 3) - .5) * 60)), ran = ridge(x * .0085 + 3, z * .0085); h += e * (60 + 120 * ran);
  h += smooth(150, 40, Math.hypot(x + 400, z + 250)) * 40 * ran;
  // the overlook is a mountain by itself
  { const d = Math.hypot(x, (z - 418) * .82) + (fbm(x * .04, z * .04) - .5) * 34; const m = 80 * smooth(150, 14, d); h = Math.max(h, m + (ridge(x * .03, z * .03) - .5) * 14 * smooth(12, 60, d)); }
  // the south falls into the mist
  { const c = cliff(x), over = smooth(c, c + 26, z), keep = smooth(120, 70, Math.abs(x) + Math.max(0, z - 440) * 1.6); h = lerp(h, -90, over * (1 - keep)); h = lerp(h, -90, smooth(446, 478, z)); }
  for (const n in PLACE) { const P = PLACE[n], d = Math.hypot(x - P.x, z - P.z), out = n === 'start' ? 34 : P.r + (n === 'castle' ? 26 : 46); if (d < out) h = lerp(h, P.h, smooth(out, P.r, d)); }
  const R = road(x, z); if (R.d < 26) h = lerp(h, R.h, smooth(R.w + 20, R.w + 1.5, R.d)); return h;
}
let grid = null;
/** heights at the corners of every cell, made once */
export function heights() { if (grid) return grid; const n = N + 1; grid = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) grid[j * n + i] = raw(i * STEP - HALF, j * STEP - HALF); return grid; }
/** how high the ground is, exactly as it is drawn: every cell is two triangles, cut from (0, 1) to (1, 0) */
export function ground(x, z) {
  const g = heights(), n = N + 1, u = clamp((x + HALF) / STEP, 0, N - 1e-4), v = clamp((z + HALF) / STEP, 0, N - 1e-4), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * n + i, q = g[k + 1], r = g[k + n];
  return a + b <= 1 ? g[k] + (q - g[k]) * a + (r - g[k]) * b : g[k + n + 1] + (r - g[k + n + 1]) * (1 - a) + (q - g[k + n + 1]) * (1 - b);
}
export function normal(x, z, o, e = 3) { return o.set(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize(); }
/** the region a point belongs to, for the name on the screen, the light and the music */
export function region(x, z) {
  for (const n of ['start', 'farm', 'castle', 'snow', 'city']) { const P = PLACE[n]; if (Math.hypot(x - P.x, z - P.z) < P.r + 14) return n; }
  const d = Math.hypot(x, z + 140); if (d < 178) return 'ruins'; if (cold(x, z) > .5) return 'white'; if (z > 250 && Math.abs(x) < 110) return 'start'; if (wood(x, z) > .3) return 'wood'; return 'heath';
}
export const NAMES = { start: 'The Overlook', farm: 'Snape Farm', castle: 'Castle Salazar', snow: 'The Buried Town', city: 'The Walled City', ruins: 'The Broken Ring', white: 'The White Slopes', wood: 'The Thick Wood', heath: 'The Grey Heath' };
