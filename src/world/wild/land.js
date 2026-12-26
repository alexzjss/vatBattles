// The lie of the open world: how high the ground is, where the roads run, what each region is called. Only numbers here, no geometry: the arena (wild.js), the map (ui/wild.js) and the task read it.
// x grows to the east, z to the south. The heroes start on a mountain that looks north over everything; down its other side lies the south.
import { clamp, lerp, smooth } from '../../core/math.js'; import { vn, fbm, ridge } from './noise.js'; import * as GLOBE from './globe.js';
const { outside } = GLOBE;
export { vn, fbm };
/** the ground is N cells wide (x) by NZ long (z), STEP metres each. It starts at -HALF both ways: the old land lies round 0, 0, the south goes on to ZMAX */
export const N = 280, NZ = 500, STEP = 4, HALF = N * STEP / 2, ZMAX = NZ * STEP - HALF;
/** where the land beyond the mountain begins */
export const SOUTH = 500;
/** the places. r: how far the flat part goes, h: its height */
export const PLACE = {
  start: { x: 0, z: 420, r: 20, h: 78, name: 'O Mirante' },
  farm: { x: -260, z: 190, r: 84, h: 16, name: 'Fazenda Snape' },
  castle: { x: -330, z: -190, r: 64, h: 46, name: 'Castelo Salazar' },
  snow: { x: 300, z: 110, r: 82, h: 24, name: 'A Cidade Soterrada' },
  city: { x: 250, z: -230, r: 84, h: 30, name: 'A Cidade Murada' },
  tree: { x: 0, z: -140, r: 104, h: 14, name: 'O Cemitério Dourado' },
  // ---- the south, down the other side of the mountain ----
  tower: { x: -165, z: 715, r: 34, h: 16, name: 'A Torre do Feiticeiro' },
  oak: { x: 80, z: 700, r: 46, h: 14, name: 'A Velha Árvore' },
  shrine: { x: -30, z: 985, r: 46, h: 15, name: 'A Pedra Azul' },
};
/** the torn ground of the east: [x, z, half width]. Each list is one crack */
export const RAVINES = [[[318, 540, 7], [268, 612, 13], [242, 690, 15], [202, 762, 14], [156, 828, 12], [126, 902, 6]], [[392, 582, 5], [330, 652, 9], [286, 708, 9], [238, 700, 10]]];
/** the one way of rock left across the great crack */
export const BRIDGE = [[190, 706], [252, 752]];
export const RIVER = [[126, 902, 3], [86, 948, 5], [92, 1008, 6], [142, 1078, 4], [188, 1158, 4], [172, 1246, 4], [196, 1345, 6]];
/** x, z, radius */
export const LAKES = [[76, 975, 30], [-96, 896, 20], [262, 1285, 13]];
export const WATER = 12.6;
/** the wall of violet air off the east coast of the Nation of Nature, the barrier of the story: at sea, along the whole shore */
export const BARRIER = [[2000, -3400], [2350, -2600], [3300, -2000], [4800, -1400], [5300, -1000], [4900, -200], [4550, 600], [4320, 1400], [4150, 2000], [3000, 2800], [2350, 3600], [1850, 4400], [1150, 5200], [820, 5520], [-450, 5800]];
/** where the old land ends in the south west: a range of bare rock that nobody climbs */
export const SCAR = [[-330, 880], [-318, 990], [-282, 1075], [-222, 1150], [-140, 1225], [-62, 1288], [18, 1342], [72, 1420]];
/** the passage through the mountain of the start, from its north mouth to its south one: [x, z, half width]. The widest part is the camp */
export const PASS = [[24, 368, 8], [12, 388, 8.5], [2, 404, 15], [0, 418, 17], [2, 434, 13], [-4, 452, 8.5], [-6, 468, 8]];
export const FLOOR = 60;
/** how far a point is from a line of [x, z, w?], the width there and the nearest point of the line */
export function along(P, x, z) { let d = 1e9, w = 0, px = 0, pz = 0; for (let i = 1; i < P.length; i++) { const [ax, az, aw = 0] = P[i - 1], [bx, bz, bw = 0] = P[i], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), q = Math.hypot(x - ax - ex * t, z - az - ez * t); if (q < d) { d = q; w = lerp(aw, bw, t); px = ax + ex * t; pz = az + ez * t; } } return { d, w, px, pz }; }
/** how deep into a crack a point is, 0 to 1. The bridge of rock is left whole */
export function ravine(x, z) { if (z < SOUTH || x < 80) return 0; let k = 0; const n = (vn(x * .09, z * .09) - .5) * 7; for (const P of RAVINES) { const R = along(P, x, z); k = Math.max(k, smooth(R.w + 5, R.w - 2, R.d + n)); } return k && k * smooth(5.5, 9, along(BRIDGE, x, z).d); }
/** how near the water: more than 0 is wet */
export function wet(x, z) { if (outside(x, z)) return GLOBE.height(x, z) < WATER ? 1 : 0; if (z < SOUTH + 300) return 0; let k = smooth(9, 0, along(RIVER, x, z).d - along(RIVER, x, z).w); for (const [a, b, r] of LAKES) k = Math.max(k, smooth(9, 0, Math.hypot(x - a, z - b) - r + (vn(x * .1, z * .1) - .5) * 8)); return k; }
/** how far past the barrier, seen from the land: more than 0 is the other side */
export function beyond(x, z) { if (z < 840 || x > 90) return -1e3; for (let i = 1; i < SCAR.length; i++) { const [ax, az] = SCAR[i - 1], [bx, bz] = SCAR[i]; if (z >= az && z <= bz) return lerp(ax, bx, (z - az) / (bz - az)) - x; } return z < SCAR[0][1] ? SCAR[0][0] - x - (SCAR[0][1] - z) * 1.5 : -1e3; }
/** roads: [x, z, height] and how wide */
export const ROADS = [
  { w: 3.4, p: [[24, 368, 60], [30, 357, 59], [4, 348, 56], [-25, 328, 50], [-8, 304, 42], [20, 284, 34], [8, 260, 26], [0, 236, 20], [0, 200, 17]] },
  { w: 3.6, p: [[0, 200, 17], [-50, 206, 15], [-110, 196, 15], [-178, 190, 16], [-214, 191, 16], [-250, 194, 16]] },
  { w: 3.6, p: [[0, 200, 17], [60, 186, 17], [130, 150, 19], [220, 116, 24]] },
  { w: 3.6, p: [[0, 200, 17], [6, 130, 15], [-4, 70, 14], [0, -20, 14]] },
  { w: 3.4, p: [[-256, 150, 16], [-260, 108, 16], [-282, 40, 17], [-292, -30, 22], [-318, -76, 34], [-330, -118, 46]] },
  { w: 3.4, p: [[300, 30, 24], [286, -30, 25], [262, -90, 28], [250, -140, 30], [250, -160, 30]] },
  { w: 3.2, p: [[-292, -30, 22], [-210, -60, 17], [-140, -100, 14], [-104, -130, 14]] }, { w: 3.2, p: [[262, -90, 28], [190, -110, 20], [140, -130, 15], [104, -140, 14]] },
  // the trail down the back of the mountain, and the ways of the south
  { w: 3.2, p: [[-6, 468, 60], [-22, 478, 58], [12, 490, 55], [-18, 506, 50], [10, 531, 39], [-12, 557, 28], [2, 588, 19], [0, 622, 15]] },
  { w: 3.4, p: [[0, 622, 15], [-58, 648, 15], [-108, 702, 16], [-138, 724, 16]] },
  { w: 3.0, p: [[0, 622, 15], [42, 652, 14], [60, 690, 14]] },
  { w: 3.6, p: [[0, 622, 15], [-12, 760, 14], [-44, 862, 14], [-30, 950, 15]] },
  { w: 3.2, p: [[-12, 760, 14], [72, 784, 15], [146, 700, 15], [190, 706, 15], [252, 752, 15], [330, 800, 16], [370, 900, 17]] },
  { w: 3.2, p: [[-30, 1018, 15], [-18, 1096, 14], [38, 1176, 14], [66, 1270, 14]] },
  { w: 3.0, p: [[-30, 1018, 15], [-130, 1070, 14], [-190, 1100, 14], [-240, 1104, 15]] },
  { w: 3.2, p: [[-104, -130, 14], [-112, -190, 14], [-70, -252, 15], [0, -272, 16], [80, -246, 16], [114, -190, 15], [104, -140, 14], [70, -58, 14], [0, -20, 14], [-72, -58, 14], [-104, -130, 14]] },
  // and the ways out, to the rest of the world (globe.js takes them up at the edge)
  ...GLOBE.GATES.map(g => ({ w: 3.4, p: g })),
];
/** the nearest point of the roads: how far, how high it lies there, how wide */
export function road(x, z) {
  if (outside(x, z)) return GLOBE.road(x, z);
  let d = 1e9, h = 0, w = 0; for (const R of ROADS) for (let i = 1; i < R.p.length; i++) { const a = R.p[i - 1], b = R.p[i], ax = a[0], az = a[1], ah = a[2], bx = b[0], bz = b[1], bh = b[2]; if (x < Math.min(ax, bx) - d || x > Math.max(ax, bx) + d || z < Math.min(az, bz) - d || z > Math.max(az, bz) + d) continue; /* no nearer than what is already found */ const ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), q = Math.hypot(x - ax - ex * t, z - az - ez * t); if (q < d) { d = q; h = lerp(ah, bh, t); w = R.w; } } return { d, h, w };
}
/** where the southern cliffs begin at x: past it there is only mist */
export const cliff = x => 322 + 20 * Math.sin(x * .013 + 1) + 16 * (vn(x * .02, 3) - .5) * 2;
/** how cold it is, 0 to 1: the whole east, and the peaks */
export const cold = (x, z) => outside(x, z) ? GLOBE.cold(x, z) : clamp(smooth(150, 235, x + (z - 60) * .18 + (fbm(x * .02, z * .02) - .5) * 60) * smooth(-150, -60, z + (fbm(x * .03 + 9, z * .03) - .5) * 50) * smooth(330, 250, z));
/** how thick the wood stands, 0 to 1 */
export function wood(x, z) {
  if (outside(x, z)) return GLOBE.wood(x, z);
  if (z > SOUTH) return woodSouth(x, z);
  let k = smooth(.36, .56, fbm(x * .011 + 4, z * .011 + 8)) * .75; k = Math.max(k, smooth(190, 90, Math.hypot(x + 60, (z - 110) * 1.15)), smooth(110, 50, Math.hypot(x + 170, z - 40)), smooth(90, 40, Math.hypot(x - 130, z - 40)) * .8);
  for (const n in PLACE) { const P = PLACE[n], d = Math.hypot(x - P.x, z - P.z); k *= smooth(P.r + (n === 'tree' ? 34 : 2), P.r + (n === 'tree' ? 96 : 24), d); } return k * smooth(-300, -240, z + 60);
}
function woodSouth(x, z) {
  // the hunters' wood, thick round the old tree; scattered groves everywhere else
  const n = (fbm(x * .025 + 7, z * .025) - .5) * .55; let k = smooth(1.12, .78, Math.hypot((x + 20) / 250, (z - 700) / 165) + n);
  k = Math.max(k, smooth(.56, .70, fbm(x * .017 + 31, z * .017 + 2)) * .7);
  for (const n of ['tower', 'oak', 'shrine']) { const P = PLACE[n]; k *= smooth(P.r + 4, P.r + 22, Math.hypot(x - P.x, z - P.z)); }
  for (const [a, b] of [[20, 648], [-96, 800], [130, 742]]) k *= smooth(13, 24, Math.hypot(x - a, z - b));
  return k * smooth(SOUTH + 30, SOUTH + 90, z) * (1 - wet(x, z)) * smooth(0, -25, beyond(x, z)) * (1 - ravine(x, z));
}
function south(x, z) {
  let h = 14 + (fbm(x * .011 + 9, z * .011) - .5) * 11 + (fbm(x * .04, z * .04 + 5) - .5) * 3.4;
  // the high range of the west, white at the far end of it, and hills that shut the east and the bottom
  const ran = ridge(x * .0095 + 11, z * .0095), w = smooth(-205, -345, x + (fbm(z * .014, 21) - .5) * 70 + smooth(820, 1000, z) * 110) * smooth(1120, 920, z);
  h += w * (44 + 118 * ran) * smooth(1040, 760, z) + w * 16 * ran;
  h += Math.max(smooth(405, 545, Math.abs(x) + (fbm(z * .012, 7) - .5) * 60), smooth(1345, 1435, z + (fbm(x * .012, 13) - .5) * 60)) * (40 + 80 * ran) * jag(x, z, Math.max(smooth(440, 525, Math.abs(x)), smooth(1365, 1425, z)));
  // past the scar the ground stands up in rock
  const b = beyond(x, z); if (b > -6) h += smooth(-6, 16, b) * (34 + 62 * ridge(x * .011, z * .011) + 14 * ridge(x * .035, z * .035));
  return h;
}
/** how the height of the rim goes along it, by `out` (0 inland, 1 at the rim): tall peaks and low passes, so that no straight wall shows from above */
const jag = (x, z, out) => lerp(1, .12 + 1.35 * smooth(.34, .66, fbm(x * .0065 + 17, z * .0065 + 5)), out);
/** solid: the mountain as if nobody had cut the passage through it */
function raw(x, z, solid) {
  let h = 15 + (fbm(x * .0085, z * .0085) - .5) * 26 + (fbm(x * .035 + 40, z * .035) - .5) * 5;
  // mountains shut the north, the east and the west
  const e = Math.max(smooth(395, 545, Math.abs(x) + (fbm(z * .012, 7) - .5) * 60), smooth(-345, -520, z + (fbm(x * .012, 3) - .5) * 60)), ran = ridge(x * .0085 + 3, z * .0085); h += e * (60 + 120 * ran) * jag(x, z, smooth(440, 525, Math.max(Math.abs(x), 30 - z)));
  h += smooth(150, 40, Math.hypot(x + 400, z + 250)) * 40 * ran;
  // the overlook is a mountain by itself
  { const d = Math.hypot(x, (z - 418) * .82) + (fbm(x * .04, z * .04) - .5) * 34; const m = 80 * smooth(150, 14, d); h = Math.max(h, m + (ridge(x * .03, z * .03) - .5) * 14 * smooth(12, 60, d)); }
  // between the old land and the south there is a gulf of mist; only the mountain joins them
  { const c = cliff(x), over = smooth(c, c + 26, z), keep = smooth(125, 75, Math.abs(x) + (fbm(z * .03, 5) - .5) * 30), far = smooth(SOUTH - 6, SOUTH + 30, z + (fbm(x * .02, 9) - .5) * 44); h = lerp(h, -90, over * (1 - keep) * (1 - far)); if (far > 0) h = lerp(h, south(x, z), Math.max(far * (1 - keep), smooth(SOUTH + 10, SOUTH + 90, z))); }
  for (const n in PLACE) { const P = PLACE[n], d = Math.hypot(x - P.x, z - P.z), out = n === 'start' ? 34 : P.r + (n === 'castle' ? 26 : 46); if (d < out) h = lerp(h, P.h, smooth(out, P.r, d)); }
  { const k = wet(x, z); if (k) h = lerp(h, WATER - 2.6, k); }
  const R = road(x, z); if (R.d < 26) h = lerp(h, R.h, smooth(R.w + 20, R.w + 1.5, R.d));
  { const k = ravine(x, z); if (k) h = lerp(h, -30 + 6 * vn(x * .08, z * .08), k); }
  if (!solid && inPass(x, z)) h = Math.min(h, FLOOR);
  return h;
}
/** more than 0 room to spare: inside the walls of the passage, or within `by` of them */
export function inPass(x, z, by = 0) { if (z < 350 || z > 490 || Math.abs(x) > 60) return false; const P = along(PASS, x, z); return P.d < P.w + by; }
let whole = null;
/** the corners of the cells with the mountain left whole: what the roof of the passage is made of */
export function crest() { if (whole) return whole; const n = N + 1; whole = heights().slice(); for (let j = 0; j <= NZ; j++) for (let i = 0; i < n; i++) { const x = i * STEP - HALF, z = j * STEP - HALF; if (inPass(x, z)) whole[j * n + i] = raw(x, z, true); } return whole; }
/** whether cell (i, j) keeps a roof: it was cut, and deep enough for one to walk under */
export function roofed(i, j) { let cut = false; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const x = (i + a) * STEP - HALF, z = (j + b) * STEP - HALF; if (!inPass(x, z)) continue; cut = true; if (crest()[(j + b) * (N + 1) + i + a] < FLOOR + 9.5) return false; } return cut; }
/** under the rock of the mountain */
export function covered(x, z) { return inPass(x, z, 4) && roofed(Math.floor((x + HALF) / STEP), Math.floor((z + HALF) / STEP)); }
let grid = null;
/** heights at the corners of every cell, made once */
export function heights() { if (grid) return grid; const n = N + 1; grid = new Float32Array(n * (NZ + 1)); for (let j = 0; j <= NZ; j++) for (let i = 0; i < n; i++) grid[j * n + i] = raw(i * STEP - HALF, j * STEP - HALF); return grid; }
/** past the edges: the world's own height, eased out from what stands at the edge, and its roads cut into it */
export function beyondEdge(x, z) {
  const g = heights(), n = N + 1, d = Math.hypot(x - clamp(x, -HALF, HALF), z - clamp(z, -HALF, ZMAX)); let h = GLOBE.height(x, z);
  if (d < 700) {
    // what stands at the edge runs out unevenly: bent sideways and longer here than there, so that no straight wall is left where the old land ends
    const bend = smooth(0, 90, d) * 330, u = clamp(x + (fbm(x * .009 + 5, z * .009) - .47) * bend, -HALF, HALF), v = clamp(z + (fbm(x * .009, z * .009 + 23) - .47) * bend, -HALF, ZMAX), reach = 90 + 1150 * clamp(fbm(x * .006 + 61, z * .006) - .2, 0, .5);
    let e = g[Math.round((v + HALF) / STEP) * n + Math.round((u + HALF) / STEP)]; e = lerp(e, Math.max(e, WATER + 4), smooth(0, 70, d)); h = lerp(e, h, smooth(0, reach, d));
    // spurs run out from where the rim is high, except over a place
    if (e > 32) { let k = smooth(0, 90, d) * smooth(700, 180, d) * smooth(32, 75, e) * smooth(.50, .72, fbm(x * .0055 + 3, z * .0055 + 31)); for (const p of k > 0 ? GLOBE.nearby(x, z) : []) if (!p.old) { const f = (p.story?.edge || p.sight?.flat || 90) + 50; k *= smooth(f, f + 140, Math.hypot(x - p.x, z - p.z)); } h += k * 105 * ridge(x * .009, z * .009); }
  }
  const R = GLOBE.road(x, z); if (R.d < 26 && !R.over) h = lerp(h, R.h, smooth(R.w + 20, R.w + 1.5, R.d) * smooth(0, 30, d));
  return h;
}
/** the cells of the land past the edges, in square pieces of CHUNK by CHUNK, made when first asked for and forgotten when there are too many */
export const CHUNK = 64;
const pieces = new Map();
export const KEEP = { pieces: 90 };
export function piece(a, b) {
  const k = a * 8192 + b; let H = pieces.get(k); if (H) return H; const w = CHUNK + 1; H = new Float32Array(w * w);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = (a * CHUNK + i) * STEP - HALF, z = (b * CHUNK + j) * STEP - HALF; H[j * w + i] = outside(x, z) || Math.abs(x) === HALF || z === -HALF || z === ZMAX ? beyondEdge(x, z) : heights()[Math.round((z + HALF) / STEP) * (N + 1) + Math.round((x + HALF) / STEP)]; }
  if (pieces.size > KEEP.pieces) pieces.delete(pieces.keys().next().value); pieces.set(k, H); return H;
}
/** how high the ground is, exactly as it is drawn: every cell is two triangles, cut from (0, 1) to (1, 0) */
export function ground(x, z) {
  let g, w, u, v;
  if (outside(x, z)) { const p = (x + HALF) / STEP, q = (z + HALF) / STEP, a = Math.floor(p / CHUNK), b = Math.floor(q / CHUNK); g = piece(a, b); w = CHUNK + 1; u = clamp(p - a * CHUNK, 0, CHUNK - 1e-4); v = clamp(q - b * CHUNK, 0, CHUNK - 1e-4); }
  else { g = heights(); w = N + 1; u = clamp((x + HALF) / STEP, 0, N - 1e-4); v = clamp((z + HALF) / STEP, 0, NZ - 1e-4); }
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * w + i, q = g[k + 1], r = g[k + w];
  return a + b <= 1 ? g[k] + (q - g[k]) * a + (r - g[k]) * b : g[k + w + 1] + (r - g[k + w + 1]) * (1 - a) + (q - g[k + w + 1]) * (1 - b);
}
/** what is stood on: the ground, or what was built over it (great.js) */
export function floor(x, z) { const g = ground(x, z); return outside(x, z) ? Math.max(g, GLOBE.deck(x, z)) : g; }
export function normal(x, z, o, e = 3) { return o.set(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize(); }
/** the region a point belongs to, for the name on the screen, the light and the music */
export function region(x, z) {
  if (outside(x, z)) return GLOBE.region(x, z);
  for (const n of ['start', 'farm', 'castle', 'snow', 'city', 'tower', 'oak', 'shrine']) { const P = PLACE[n]; if (Math.hypot(x - P.x, z - P.z) < P.r + 14) return n; }
  if (z > SOUTH) { if (x > 100 && z < 950 && RAVINES.some(P => along(P, x, z).d < 55)) return 'ravines'; return wood(x, z) > .3 || Math.hypot((x + 20) / 250, (z - 700) / 165) < 1 ? 'hunt' : 'meadow'; }
  const d = Math.hypot(x, z + 140); if (d < 178) return 'ruins'; if (cold(x, z) > .5) return 'white'; if (z > 250 && Math.abs(x) < 110) return 'start'; if (wood(x, z) > .3) return 'wood'; return 'heath';
}
export const NAMES = { start: 'O Mirante', farm: 'Fazenda Snape', castle: 'Castelo Salazar', snow: 'A Cidade Soterrada', city: 'A Cidade Murada', ruins: 'O Anel Partido', white: 'As Encostas Brancas', wood: 'A Mata Fechada', heath: 'A Charneca Cinzenta', tower: PLACE.tower.name, oak: PLACE.oak.name, shrine: PLACE.shrine.name, hunt: 'A Mata dos Caçadores', ravines: 'Os Desfiladeiros', rift: 'A Barreira Violeta', meadow: 'As Planícies Verdes', ...GLOBE.NAMES };
