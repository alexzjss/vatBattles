// The Infinite Castle, behind the blue stone: rooms of straw mats and red wood that hang in a dark with no floor, and more rooms in every direction, some of them upside down. Demons from the first step.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { V, rng, lerp, clamp, TAU } from '../../core/math.js'; import { M4, box, ball } from './parts.js';
/** x, z, half width, half depth, height */
const ROOM = [[0, 72, 6, 6, 0], [0, 40, 13, 12, 0], [-34, 14, 12, 11, -3], [32, 12, 12, 11, 3], [0, -22, 17, 14, 0], [-46, -30, 8, 8, 1], [42, -30, 7, 7, 1], [0, -74, 20, 18, 5]];
const WAY = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [2, 5], [3, 6], [4, 7]], HALFW = 2.4;
export const INFINITY = { start: V(0, 0, 73), out: V(0, 0, 76), rest: V(42, 0, -30), relic: V(-49, 0, -33), note: V(-43, 0, -27), lord: V(0, 0, -78),
  groups: [[0, 37, ['w_fiend', 'w_fiend'], 1.35], [-34, 13, ['w_butcher', 'w_fiend'], 1.3], [32, 11, ['w_fiend', 'w_demon', 'w_hollow'], 1.35], [0, -23, ['w_demon', 'w_butcher', 'w_fiend', 'w_hollow'], 1.4], [-46, -30, ['w_demon', 'w_hollow'], 1.45]] };
export function infinity(mat) {
  const g = new THREE.Group(), R = rng(88), L = [], WOOD = '#6e2a22', DARK = '#3a1a16', MAT = '#a88c54', PAPER = '#e8c890';
  const ways = WAY.map(([a, b]) => { const A = ROOM[a], B = ROOM[b], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), cut = r => Math.min(r[2] / Math.max(1e-6, Math.abs(dx / l)), r[3] / Math.max(1e-6, Math.abs(dz / l))) / l; return { A, B, dx, dz, l, t0: cut(A), t1: 1 - cut(B) }; });
  const open = (x, z) => ways.some(w => { const t = clamp(((x - w.A[0]) * w.dx + (z - w.A[1]) * w.dz) / (w.l * w.l)); return Math.hypot(x - w.A[0] - w.dx * t, z - w.A[1] - w.dz * t) < HALFW + .6; });
  ROOM.forEach(([x, z, hw, hd, h], n) => {
    L.push(box(hw * 2 + .6, .8, hd * 2 + .6, x, h - .42, z, DARK, 2), box(hw * 2, .06, hd * 2, x, h, z, MAT, 9));
    for (let i = -hw + 3; i < hw; i += 3) L.push(box(.1, .02, hd * 2, x + i, h + .04, z, '#5a4628', 2)); for (let j = -hd + 4; j < hd; j += 4) L.push(box(hw * 2, .02, .1, x, h + .045, z + j, '#5a4628', 2));
    // a rail round the edge, broken where a way leaves; posts that go up and down out of sight
    for (const [ax, az, ex, ez] of [[-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, -hw, hd], [-hw, hd, -hw, -hd]]) { const l = Math.hypot(ex - ax, ez - az), k = Math.round(l / 1.6); for (let i = 0; i < k; i++) { const u = (i + .5) / k, px = x + lerp(ax, ex, u), pz = z + lerp(az, ez, u); if (open(px, pz)) continue; L.push(box(.18, 1, .18, px, h + .5, pz, WOOD, 2), box(ex === ax ? .14 : l / k + .1, .14, ex === ax ? l / k + .1 : .14, px, h + .95, pz, WOOD, 2)); } }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const px = x + sx * (hw + .5), pz = z + sz * (hd + .5); L.push(box(.7, 70, .7, px, h - 28, pz, WOOD, 2), box(1.1, .5, 1.1, px, h + 6.8, pz, DARK, 2), box(.8, 1.1, .8, px, h + 5.6, pz, '#ffb454', 7), box(1.0, .14, 1.0, px, h + 6.2, pz, DARK, 2), box(1.0, .14, 1.0, px, h + 5.0, pz, DARK, 2)); }
    // paper walls stand at the far side of the room
    if (n !== 0) for (let u = -hw + 1.3; u < hw - 1; u += 2.5) { if (open(x + u, z - hd)) continue; const pz = z - hd - .5; L.push(box(2.3, 3.6, .08, x + u, h + 2.3, pz, PAPER, 7), box(.16, 4.4, .16, x + u - 1.2, h + 2.2, pz, DARK, 2), box(2.5, .2, .18, x + u, h + 4.3, pz, DARK, 2)); for (const y of [1.3, 2.3, 3.3]) L.push(box(2.3, .07, .14, x + u, h + y, pz, DARK, 2)); L.push(box(.07, 3.6, .14, x + u, h + 2.3, pz, DARK, 2)); }
  });
  for (const w of ways) { const n = Math.ceil((w.t1 - w.t0) * w.l / 1.1), ry = Math.atan2(w.dx, w.dz); for (let i = 0; i <= n; i++) { const t = i / n, q = lerp(w.t0, w.t1, t), x = w.A[0] + w.dx * q, z = w.A[1] + w.dz * q, h = lerp(w.A[4], w.B[4], t); L.push(box(HALFW * 2, .4, 1.14, x, h - .22, z, i % 2 ? '#5e3a24' : '#6c442a', 2, ry)); if (i % 3 === 0) for (const s of [-1, 1]) L.push(box(.2, 1.1, .2, x + Math.cos(ry) * s * HALFW, h + .5, z - Math.sin(ry) * s * HALFW, WOOD, 2, ry)); } }
  // the lord's seat
  { const [x, z, , hd, h] = ROOM[7]; L.push(box(10, .5, 5, x, h + .25, z - hd + 3, DARK, 2), box(8, .5, 3.6, x, h + .7, z - hd + 2.6, '#7a1a1a', 2), box(9, 7, .3, x, h + 4, z - hd - .2, '#2a0a12', 2), ball(1.6, x, h + 5.4, z - hd, '#ff3a3a', 7, 16)); }
  const m = new THREE.Mesh(mergeGeometries(L), mat); m.layers.enable(1); g.add(m);
  // rooms without number, hung every way
  const piece = mergeGeometries([box(9, .6, 7, 0, 0, 0, DARK, 2), box(8, .1, 6, 0, .36, 0, MAT, 2), box(8.6, .5, 6.6, 0, 4.6, 0, DARK, 2), ...[-4.2, 4.2].flatMap(x => [-3.2, 3.2].map(z => box(.5, 4.6, .5, x, 2.3, z, WOOD, 2))), ...[-2.6, 0, 2.6].map(x => box(2.2, 3.6, .1, x, 2.3, -3.1, PAPER, 7)), ...[-2.6, 0, 2.6].flatMap(x => [box(2.3, .12, .2, x, 2.3, -3.1, DARK, 2), box(.12, 3.7, .2, x, 2.3, -3.1, DARK, 2)])]);
  const N = 240, far = new THREE.InstancedMesh(piece, mat, N), spot = Array.from({ length: N }, () => { let x = (R() - .5) * 320, y = -90 + R() * 170, z = -20 + (R() - .5) * 340; if (Math.abs(x) < 72 && z > -110 && z < 96 && y > -30 && y < 36) y = y > 3 ? y + 46 : y - 52; return [x, y, z, .7 + R() * R() * 1.8, (R() * 4 | 0) * Math.PI / 2, [0, 0, 0, Math.PI, Math.PI / 2, -Math.PI / 2][R() * 6 | 0], R() * TAU]; }); far.frustumCulled = false; g.add(far);
  let t = 0; const turn = dt => { t += dt; spot.forEach(([x, y, z, s, ry, rz, p], i) => far.setMatrixAt(i, M4(x, y + Math.sin(t * .25 + p) * 2.4, z, ry, 0, rz, s, s, s))); far.instanceMatrix.needsUpdate = true; }; turn(0);
  const inRoom = (x, z, e = 0) => ROOM.find(([a, b, hw, hd]) => Math.abs(x - a) <= hw - e && Math.abs(z - b) <= hd - e);
  const onWay = (x, z) => { let best = null, d = 1e9; for (const w of ways) { const q = clamp(((x - w.A[0]) * w.dx + (z - w.A[1]) * w.dz) / (w.l * w.l)), px = w.A[0] + w.dx * q, pz = w.A[1] + w.dz * q, r = Math.hypot(x - px, z - pz); if (r < d) { d = r; best = { w, q, px, pz }; } } return { ...best, d }; };
  const height = (x, z) => { const r = inRoom(x, z); if (r) return r[4]; const { w, q, d } = onWay(x, z); return lerp(w.A[4], w.B[4], clamp((q - w.t0) / (w.t1 - w.t0))) - (d > HALFW + 1 ? 0 : 0); };
  // nobody walks off an edge: he is kept on the floors and on the ways
  const hold = (p, r = .4) => { if (inRoom(p.x, p.z, r)) return; const o = onWay(p.x, p.z), w = HALFW - r; if (o.d <= w) return; let bx = o.px + (p.x - o.px) / (o.d || 1) * w, bz = o.pz + (p.z - o.pz) / (o.d || 1) * w, bd = Math.hypot(p.x - bx, p.z - bz); for (const [a, b, hw, hd] of ROOM) { const x = clamp(p.x, a - hw + r, a + hw - r), z = clamp(p.z, b - hd + r, b + hd - r), d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; bx = x; bz = z; } } p.x = bx; p.z = bz; };
  return { group: g, height, turn, hold, cam() { }, fires: [[-11, 50], [11, 50], [-15, -34], [15, -34], [-14, -88], [14, -88]].map(([x, z]) => ({ x, z, y: inRoom(x, z)[4], s: 1.1, c: z < -60 ? 'red' : 'fire' })) };
}
