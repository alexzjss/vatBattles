// Kansas at night: a forest without branches, eighteen stakes in two rows, a dead tree with a stool, and a house of three floors with its windows covered.
// The way in is a corridor along -z (Path): it keeps the hero between the trunks, round the tree and through the door. He always stays at height 0.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box } from './arena.js'; import { tongues } from './parlor.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, smooth, TAU } from '../core/math.js'; import { farm, twister } from './vista.js';
const BARK = ['#6a6874', '#5b5a68', '#777480'], WOOD = '#6b5e58', DK = '#26242e', SIDE = ['#8b8c94', '#7f808a', '#969699'], IRON = '#434956', RUST = '#5e4a44', SALT = '#eceef6', CLOTH = '#a9a394', AMBER = '#f0a848';
/** where things are. FRONT: the face of the house. TREE: the dead tree. HALL: the far wall of the entrance hall */
export const START = 33, FRONT = -26, PORCH = -21.6, HALL = -38, TREE = V(2.7, 0, -13.2), STOOL = V(1.15, 0, -11.8);
/** the eighteen stakes, nine on each side: the same count as the chairs of the long table inside */
export const STAKES = Array.from({ length: 18 }, (_, i) => V((i % 2 ? 1 : -1) * 2.75, 0, 9.4 - Math.floor(i / 2) * 2.1));
/** middle of the path and half its width at a depth z */
const mid = z => z > 11 ? 2.6 * Math.sin((z - 11) * .21) * smooth(11, 17, z) : -.9 * smooth(-8, -12, z) * (1 - smooth(-15, -21, z));
const half = z => z > 11 ? 2.1 : z > -9 ? 2.1 : z > FRONT + 4 ? 2.3 : lerp(.55, 2.3, smooth(FRONT + .4, FRONT + 4, z));
const put = (geo, c, m, ...at) => prep((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(M4(...at)), c, m);
/** a tapered branch from a to b */
function limb(a, b, r0, r1, c, m = 2, n = 6) { const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); return prep(new THREE.CylinderGeometry(r1, r0, l, n).toNonIndexed().applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, .5), q, V(1, 1, 1))), c, m); }
/** a trunk without a single branch, only the knots where they were */
function trunk(seed) {
  const R = rng(seed), g = [], H = 17, n = 7, c = BARK[seed % 3]; let p = V(0, -.2, 0), r = .30; for (let i = 0; i < n; i++) { const q = V(p.x + (R() - .5) * .36, (i + 1) / n * H, p.z + (R() - .5) * .36), r1 = r * .90; g.push(limb(p, q, r, r1, c, 2, 7)); if (R() < .7) { const a = R() * TAU, y = lerp(p.y, q.y, R()), s = V(lerp(p.x, q.x, .5), y, lerp(p.z, q.z, .5)); g.push(limb(s, s.clone().add(V(Math.sin(a) * (.38 + R() * .22), .10, Math.cos(a) * (.38 + R() * .22))), .11, .07, BARK[(seed + 1) % 3], 2, 5)); } p = q; r = r1; }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + R(); g.push(limb(V(0, .55, 0), V(Math.sin(a) * .75, -.08, Math.cos(a) * .75), .17, .05, c, 2, 5)); } return mergeGeometries(g);
}
/** the only tree that kept its branches, and it is dead */
export function deadTree() {
  const R = rng(19), g = [], grow = (a, d, l, r, k) => { const n = k > 3 ? 3 : 2; let p = a, q = d.clone(); for (let i = 0; i < n; i++) { const e = p.clone().addScaledVector(q, l / n), r1 = r * (1 - .22 / n * (i + 1)); g.push(limb(p, e, r, r1, k > 2 ? '#5a525c' : '#4c4650', 2, k > 3 ? 8 : 5)); p = e; r = r1; q.add(V((R() - .5) * .55, (R() - .3) * .25, (R() - .5) * .55)).normalize(); } if (!k) return; const m = k > 3 ? 4 : 2 + (R() < .5); for (let i = 0; i < m; i++) { const t = i / m * TAU + R() * 1.6, s = .75 + R() * .5; grow(p, V(Math.cos(t) * s, .35 + R() * .45, Math.sin(t) * s).add(q.clone().multiplyScalar(.7)).normalize(), l * (.58 + R() * .2), r * .66, k - 1); } };
  grow(V(0, -.1, 0), V(-.10, 1, .06).normalize(), 3.1, .46, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R() * .5, w = 1.2 + R() * .7; g.push(limb(V(0, .75, 0), V(Math.sin(a) * w, -.05, Math.cos(a) * w), .26, .06, '#4c4650', 2, 5)); } g.forEach(q => q.translate(TREE.x, 0, TREE.z));
  const s = [put(new THREE.CylinderGeometry(.25, .24, .07, 14), '#a08a72', 2, STOOL.x, .52, STOOL.z)]; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; s.push(limb(V(STOOL.x + Math.sin(a) * .13, .5, STOOL.z + Math.cos(a) * .13), V(STOOL.x + Math.sin(a) * .24, 0, STOOL.z + Math.cos(a) * .24), .03, .035, '#7d6a58', 2, 6)); } return [...g, ...s];
}
function stakes() {
  const g = [], R = rng(8); STAKES.forEach((p, i) => { const h = 1.9 + R() * .5, x = p.x + (R() - .5) * .1, z = p.z, l = (R() - .5) * .16, k = (R() - .5) * .16, top = V(x + l, h, z + k); g.push(limb(V(x, -.1, z), top, .115, .095, i % 3 ? WOOD : '#7a6c64', 2, 6), limb(top, top.clone().add(V(l * .2, .36, k * .2)), .095, .004, '#a8957f', 2, 6)); // freshly sharpened
    for (let j = 0; j < 5; j++) { const a = R() * TAU; g.push(put(new THREE.DodecahedronGeometry(.13 + R() * .08), '#4b4650', 2, x + Math.sin(a) * .24, .03, z + Math.cos(a) * .24)); }
    const y = h * .74; g.push(put(new THREE.TorusGeometry(.125, .028, 5, 10).rotateX(Math.PI / 2), IRON, 2, x + l * .74, y, z + k * .74)); if (i % 4 !== 2) g.push(box(.15, .55 + R() * .3, .02, x + l * .7, y - .36, z + k * .7 + .125, CLOTH, 2, 0, (R() - .5) * .2)); }); return g;
}
/** an irregular line of salt on the floor, from (x0, z0) to (x1, z1) */
export function salt(x0, z0, x1, z1, w, R, y = .055) {
  const P = [], d = V(x1 - x0, 0, z1 - z0), L = d.length(), n = Math.max(3, Math.round(L / .16)); d.normalize(); const e = []; for (let i = 0; i <= n; i++) { const t = i / n * L, end = Math.min(1, Math.min(i, n - i) / 2), a = w * (.6 + R() * .6) * end, b = w * (.6 + R() * .6) * end; e.push([[x0 + d.x * t - d.z * a, y, z0 + d.z * t + d.x * a], [x0 + d.x * t + d.z * b, y, z0 + d.z * t - d.x * b]]); } for (let i = 0; i < n; i++) { const [a, b] = e[i], [c, f] = e[i + 1]; P.push(...a, ...c, ...b, ...b, ...c, ...f); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const out = [prep(g, SALT, 5)]; for (let i = 0; i < L * 7; i++) { const t = R() * L, s = (R() - .5) * w * 4.6, k = .02 + R() * .035; out.push(box(k, .02, k, x0 + d.x * t + d.z * s, y - .01, z0 + d.z * t - d.x * s, SALT, 5, R() * 3)); } return out;
}
const W = 11.4, FH = 3.15, TOP = FH * 3, LIT = [-1.9, FH * 2 + 1.65];
export function house() {
  const g = [], R = rng(41), bx = (...a) => g.push(box(...a)), z = FRONT, D = 12.8, DW = .95, DH = 2.62, side = () => SIDE[R() * 3 | 0];
  // walls: a dark shell with boards over it. The front leaves a hole for the door
  const w0 = W / 2 - DW; for (const s of [-1, 1]) { bx(w0, TOP, .3, s * (DW + w0 / 2), TOP / 2, z - .18, DK, 2); bx(.3, TOP, D, s * (W / 2 - .15), TOP / 2, z - D / 2, DK, 2); } bx(DW * 2, TOP - DH, .3, 0, DH + (TOP - DH) / 2, z - .18, DK, 2); bx(W, TOP, .3, 0, TOP / 2, z - D, DK, 2); bx(W, .3, D, 0, TOP, z - D / 2, DK, 2);
  for (let y = .22; y < TOP - .1; y += .30) { const row = (a, b) => { while (a < b - .05) { const l = Math.min(b - a, 1.6 + R() * 3.6); if (R() > .035) bx(l - .025, .30, .07, a + l / 2, y, z + .02, side(), 2, 0, R() < .06 ? (R() - .5) * .05 : 0, .13); a += l; } }; if (y < DH + .1) { row(-W / 2, -DW - .16); row(DW + .16, W / 2); } else row(-W / 2, W / 2); for (const s of [-1, 1]) bx(.07, .28, D, s * W / 2, y, z - D / 2, side(), 2); }
  for (const s of [-1, 1]) bx(.26, TOP, .16, s * (W / 2 - .04), TOP / 2, z + .08, '#a5a4a6', 2); for (const k of [1, 2]) bx(W + .1, .16, .16, 0, FH * k + .02, z + .08, '#a5a4a6', 2);
  // gable and roof
  { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(0, 4.1); s.closePath(); g.push(prep(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }).toNonIndexed().translate(0, TOP, z - D), '#6f7079', 2)); for (let i = 0; i < 12; i++) { const y = .16 + i * .31, l = W * (1 - y / 4.1) - .2; if (l > .4) bx(l, .30, .07, 0, TOP + y, z + .02, side(), 2, 0, 0, .13); } const a = Math.atan2(4.1, W / 2), L = Math.hypot(4.1, W / 2) + .9; for (const q of [-1, 1]) { bx(L, .22, D + 1.3, q * (W / 4 + .22), TOP + 2.05 - .05, z - D / 2 + .15, '#3a3a47', 2, 0, -q * a); for (let i = 0; i < 16; i++) { const u = R(), v = R() * D; bx(.7 + R() * .8, .05, .5, q * W / 2 * u, TOP + 4.1 * (1 - u) + .22, z + .6 - v, R() < .5 ? '#474756' : '#2e2e3a', 2, 0, -q * a); } bx(L, .30, .14, q * (W / 4 + .22), TOP + 2.0, z + .72, '#a5a4a6', 2, 0, -q * a); }
    g.push(put(new THREE.CylinderGeometry(.46, .46, .14, 18).rotateX(Math.PI / 2), '#a5a4a6', 2, 0, TOP + 1.6, z + .1), put(new THREE.CylinderGeometry(.34, .34, .18, 18).rotateX(Math.PI / 2), DK, 2, 0, TOP + 1.6, z + .1)); bx(1.1, 3.6, 1.1, 3.3, TOP + 3.4, z - 5, '#7a5f5c', 0); bx(1.35, .3, 1.35, 3.3, TOP + 5.2, z - 5, '#5e4a4c', 2); }
  // windows, all of them covered: boards nailed across, or a sheet from the inside
  for (let f = 0; f < 3; f++) for (const x of [-4.3, -1.9, 1.9, 4.3]) { if (!f && Math.abs(x) < 2) continue; const y = f * FH + 1.65, lit = f === 2 && x === LIT[0], q = lit ? 0 : R(); bx(1.42, 2.0, .16, x, y, z + .07, '#a5a4a6', 2); if (!lit) bx(1.14, 1.72, .2, x, y, z + .07, q > .5 ? '#8f897c' : '#15151d', 2); bx(1.7, .12, .3, x, y - 1.03, z + .14, '#a5a4a6', 2); if (q > .5) for (let k = 0; k < 4; k++) bx(.05, 1.6 - R() * .4, .22, x - .42 + k * .28, y, z + .08, '#746f66', 2, 0, (R() - .5) * .06);
    for (const [dy, r] of lit ? [[.66, .10], [-.72, -.07]] : [[.55, .12], [.12, -.16], [-.28, .06], [-.68, -.10]]) if (lit || R() < .9) { bx(1.62 + R() * .2, .23, .06, x + (R() - .5) * .1, y + dy, z + .22, R() < .5 ? '#5e534f' : '#4e4542', 2, 0, r + (R() - .5) * .1); for (const s of [-1, 1]) bx(.05, .05, .05, x + s * .64, y + dy + s * r * .6, z + .26, '#9aa0ac', 2); } }
  // porch, flush with the ground
  const PZ = FRONT + 3.6; for (let i = 0; i < 26; i++) bx(W / 26 - .02, .05, 3.6, -W / 2 + (i + .5) * W / 26, .012, z + 1.8, i % 3 ? '#5f5a62' : '#6b666c', 2); bx(W + .7, .16, 4.1, 0, 3.02, z + 1.95, '#3a3a47', 2, 0, 0, .10); bx(W + .3, .26, .16, 0, 2.78, PZ, '#a5a4a6', 2); for (const x of [-5.4, -2.2, 2.2, 5.4]) { bx(.20, 2.8, .20, x, 1.4, PZ, '#a5a4a6', 2, 0, x === 5.4 ? .05 : 0); bx(.34, .2, .34, x, .1, PZ, '#7f808a', 2); }
  for (const s of [-1, 1]) { bx(3.1, .08, .1, s * 3.8, .95, PZ, '#a5a4a6', 2, 0, s > 0 ? -.06 : 0); for (let i = 0; i < 9; i++) if (R() < .75) bx(.06, .9, .06, s * (2.45 + i * .34), .47, PZ, '#8b8c94', 2, 0, (R() - .5) * .2); }
  // the frame of the metal door
  for (const s of [-1, 1]) bx(.22, DH + .1, .5, s * (DW + .04), DH / 2, z - .06, IRON, 2); bx(DW * 2 + .3, .22, .5, 0, DH + .06, z - .06, IRON, 2);
  g.push(...salt(-5.3, PZ - .35, 5.3, PZ - .35, .13, R, .06), ...salt(-.95, z - 1.25, .95, z - 1.25, .15, R, .06)); return g;
}
/** the entrance hall behind the door */
const HW = 2.5;
function hall() {
  const g = [], R = rng(77), bx = (...a) => g.push(box(...a)), z0 = FRONT - .34, L = z0 - HALL, zm = (z0 + HALL) / 2, H = 3.0;
  for (let i = 0; i < 13; i++) { let a = HALL; const x = -HW + (i + .5) * HW * 2 / 13; while (a < z0 - .05) { const l = Math.min(z0 - a, 1.5 + R() * 3); bx(HW * 2 / 13 - .02, .05, l - .02, x, .012, a + l / 2, ['#5c4a44', '#66534b', '#53433f'][R() * 3 | 0], 2); a += l; } } bx(HW * 2, .1, L, 0, H + .05, zm, '#3b3540', 2);
  for (const s of [-1, 1]) { bx(.1, H, L, s * (HW + .05), H / 2, zm, '#5d5a66', 2); bx(.14, .95, L, s * (HW + .02), .47, zm, '#4a3a38', 2); bx(.2, .09, L, s * HW, .98, zm, '#6b534c', 2); for (let i = 0; i < 24; i++) { const q = HALL + (i + .5) * L / 24; bx(.03, H - 1, .10, s * HW, 1 + (H - 1) / 2, q, '#6c6875', 2); } bx(w_(), H, .1, s * (HW - w_() / 2 + .04), H / 2, z0, '#5d5a66', 2); // pictures with a sheet over each
    for (let i = 0; i < 3; i++) { const q = -29.4 - i * 2.8; bx(.08, 1.05, .85, s * (HW - .03), 1.85, q, '#6b534c', 2, 0, (R() - .5) * .1); bx(.10, 1.12, .92, s * (HW - .05), 1.78 - R() * .1, q, CLOTH, 2); for (let k = 0; k < 3; k++) bx(.12, .9, .03, s * (HW - .05), 1.7, q - .26 + k * .26, '#8a8578', 2); } }
  bx(HW * 2, .5, .1, 0, H - .25, z0, '#5d5a66', 2); for (let i = 0; i < 5; i++) bx(HW * 2, .16, .16, 0, H - .06, HALL + (i + .5) * L / 5, '#4a3a38', 2);
  // the way on: a double door, with the light of the next room underneath
  bx(HW * 2, H, .1, 0, H / 2, HALL - .1, '#4f4c58', 2); bx(2.5, 2.7, .12, 0, 1.35, HALL - .02, '#3a2c2c', 2); for (const s of [-1, 1]) { bx(1.05, 2.42, .10, s * .55, 1.29, HALL + .06, '#6b4c42', 2); for (const y of [.72, 1.86]) bx(.72, .82, .06, s * .55, y, HALL + .12, '#573c36', 2); g.push(put(new THREE.SphereGeometry(.055, 10, 8), '#b08a4c', 2, s * .10, 1.22, HALL + .17)); }
  // salt along both walls, whole on one side, swept open in front of the door
  g.push(...salt(-HW + .35, z0 - .5, -HW + .35, HALL + .5, .10, R), ...salt(HW - .35, z0 - .5, HW - .35, -33, .10, R), ...salt(-HW + .4, HALL + 1.5, -.7, HALL + 1.7, .14, R)); for (let i = 0; i < 40; i++) { const k = .02 + R() * .04; bx(k, .02, k, -.5 + R() * 2.2, .045, HALL + 1.0 + R() * 1.5, SALT, 5, R() * 3); } return g;
}
const w_ = () => HW - .95;
/** the metal door, its hinge at x = 0 */
export function steel() { const g = [], w = 1.84, h = 2.54, bx = (...a) => g.push(box(...a)); bx(w, h, .10, w / 2, h / 2, 0, '#59616e', 2); for (const s of [-1, 1]) { for (const y of [.3, 1.27, 2.24]) { bx(w - .06, .17, .05, w / 2, y, s * .07, IRON, 2); for (let i = 0; i < 6; i++) g.push(put(new THREE.SphereGeometry(.034, 6, 5), '#8790a0', 2, .16 + i * .30, y, s * .10)); } for (const x of [.08, w - .08]) bx(.13, h, .04, x, h / 2, s * .07, IRON, 2); bx(.07, .34, .07, w - .26, 1.08, s * .13, '#9aa3b2', 2); } for (const [x, y, k] of [[.5, .8, .5], [1.2, 1.75, .36], [.7, 2.0, .28]]) bx(k, .12, .015, x, y, .055, RUST, 2, 0, .4); return mergeGeometries(g); }

export class Woods extends Arena {
  build(scene) {
    this.R = 60; this.bare = 1; this.far = 70; const mat = this.mat = celEnv(), R = rng(88), add = (m, sh = true) => { if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(95, 60).toNonIndexed().rotateX(-Math.PI / 2), '#5d5a5e', 9), mat));
    // trunks: thick beside the path, none in the clearing or in front of the house
    const sets = [[], [], []]; let n = 0; const clear = (x, z) => Math.hypot(x, z) < 11.6 || Math.abs(x) < 9.6 - Math.max(0, z + 4) * .1 && z < 2 && z > -41 || z > 9 && Math.abs(x - mid(z)) < half(z) + .75; const spots = []; const plant = (x, z, s) => { if (clear(x, z) || spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.15)) return; spots.push([x, z]); sets[n++ % 3].push(M4(x, 0, z, R() * TAU, (R() - .5) * .07, (R() - .5) * .07, s, .8 + R() * .35, s)); };
    for (let i = 0; i < 90; i++) { const z = 9 + R() * 29, s = R() < .5 ? -1 : 1; plant(mid(z) + s * (half(z) + .8 + R() * 3.2), z, .7 + R() * .55); } for (let i = 0; i < 560; i++) { const a = R() * TAU, d = 11 + Math.pow(R(), .8) * 45; plant(Math.sin(a) * d, Math.cos(a) * d - 4, .75 + R() * .85); }
    sets.forEach((s, i) => { const m = add(new THREE.InstancedMesh(trunk(i + 3), mat, s.length)); s.forEach((o, k) => m.setMatrixAt(k, o)); });
    { const g = []; for (let i = 0; i < 520; i++) { const a = R() * TAU, d = 2 + R() * 32, x = Math.sin(a) * d, z = Math.cos(a) * d - 2; if (z > FRONT - 13 && z < FRONT + 4 && Math.abs(x) < 6.4) continue; if (Math.abs(x - mid(z)) < half(z) * .75 && R() < .85) continue; const c = R() < .5 ? '#7c745f' : '#676154'; for (let k = 0; k < 4; k++) g.push(put(new THREE.ConeGeometry(.022, .25 + R() * .4, 3), c, 2, x + (R() - .5) * .2, .14, z + (R() - .5) * .2, R() * 6, (R() - .5) * .7, (R() - .5) * .7)); } add(new THREE.Mesh(mergeGeometries(g), mat), false); } // dry grass
    add(new THREE.Mesh(mergeGeometries([...stakes(), ...deadTree()]), mat)); add(new THREE.Mesh(mergeGeometries([...house(), ...hall()]), mat));
    this.door = add(new THREE.Mesh(steel(), mat), false); this.door.layers.enable(2); this.door.position.set(-.92, 0, FRONT - .14);
    add(new THREE.Mesh(mergeGeometries(farm()), mat), false); scene.add(twister(-34, -104));
    // the one window with a light behind it, and somebody with a wide hat
    const flat = (geo, c, m = 2) => add(new THREE.Mesh(prep((geo.index ? geo.toNonIndexed() : geo), c, m), mat), false), [lx, ly] = LIT; this.lamp = flat(new THREE.PlaneGeometry(1.14, 1.72).translate(lx, ly, FRONT + .17), '#b06a24', 7); flat(new THREE.PlaneGeometry(1.14, 1.72).translate(lx, ly, FRONT + .162), '#15151d');
    { const s = [new THREE.PlaneGeometry(.92, .075).translate(0, .30, 0), new THREE.PlaneGeometry(.40, .30).translate(0, .44, 0), new THREE.CircleGeometry(.155, 14).translate(0, .16, 0), new THREE.PlaneGeometry(.60, .95).translate(0, -.42, 0)].map(q => prep(q.toNonIndexed(), '#08070c', 2)); this.who = add(new THREE.Mesh(mergeGeometries(s), mat), false); this.who.position.set(lx, ly - .05, FRONT + .18); }
    this.under = flat(new THREE.BoxGeometry(2.1, .055, .05).translate(0, .06, HALL + .09), '#e08a30', 7);
    // what the moon throws through the open door, and the light under the inner one
    const glow = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new THREE.Color(...c) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;uniform vec3 c;void main(){float e=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x),y=1.-v.y;gl_FragColor=vec4(c*e*k*(.45+.30*step(y,.62)+.25*step(y,.3))*step(y,.985),1.);}' })); m.renderOrder = 3; scene.add(m); return m.material.uniforms.k; };
    const quad = (z0, w0, z1, w1) => { const g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < 4; i++) { const t = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * 2 * (t ? w0 : w1), .062, t ? z0 : z1); } return g; }; this.moon = glow(quad(FRONT - .5, .85, FRONT - 6.4, 1.5), [.16, .22, .36]); this.spill = glow(quad(HALL + .1, 1.0, HALL + 2.6, 1.9), [.42, .22, .07]);
    { const L = [], F = FRONT + .35; for (let f = 0; f < 3; f++) for (const x of [-4.3, -1.9, 1.9, 4.3]) { if (!f && Math.abs(x) < 2) continue; for (let i = 0; i < 3; i++) L.push([x + (i - 1) * .34, f * FH + .75, F + i * .06, 0, .42, 2.4 + R() * 1.5, .05 + R() * .3]); } for (let i = 0; i < 22; i++) { const u = (i + .5) / 22 * 2 - 1, y = TOP + 4.1 * (1 - Math.abs(u)); L.push([u * W / 2, y - .3, F - R() * 6, 0, .8, 2.4 + R() * 2.8, .15 + R() * .4]); } for (let i = 0; i < 12; i++) L.push([(i - 5.5) * .98, 2.9, FRONT + 3.4 - R() * 2, 0, .6, .9 + R() * 1.3, .3 + R() * .3]); for (let i = -1; i < 2; i++) L.push([i * .5, 0, F - .2, 0, .5, 2.6, .1]); this.flames = tongues(L); scene.add(this.flames);
      const h = new THREE.Shape(); [[-.42, -.95], [-.40, -.12], [-.30, .02], [-.10, .07], [-.135, .20], [-.13, .40], [-.20, .62], [-.10, .46], [-.075, .70], [-.03, .47], [.02, .78], [.05, .47], [.08, .56], [.11, .45], [.19, .66], [.13, .40], [.135, .20], [.10, .07], [.30, .02], [.44, .16], [.40, -.12], [.42, -.95]].forEach(([x, y], q) => h[q ? 'lineTo' : 'moveTo'](x, y)); const s = [prep(new THREE.ShapeGeometry(h).toNonIndexed(), '#000000', 7), prep(new THREE.PlaneGeometry(.030, .26).toNonIndexed().translate(0, .26, .01), '#d0101c', 7)]; this.crown = add(new THREE.Mesh(mergeGeometries(s), mat), false); this.crown.position.set(LIT[0], LIT[1] - .05, FRONT + .62); this.crown.scale.setScalar(1.25); this.crown.visible = false; }
    this.signs(scene, mat, add); this.rub = []; this.sky(); this.smoke(); this.embers(); this.em.fragmentShader = this.em.fragmentShader.replace('vC*vA', 'vec3(.30,.36,.50)*vA'); this.em.vertexShader = this.em.vertexShader.replace('(.05+.05*s.x)', '(.025+.02*s.x)').replace('(.03+s.x*.05)', '(.008+s.x*.012)'); this.t = 0; this.debris = []; this.tw = []; this.floatK = 0; this.track = new Path(); this.resetTower();
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime;${NOISE}
      void main(){ vec3 n=normalize(d); float y=n.y,b=floor((y+.06*fbm(n.xz*3.))*15.)/15.; vec3 col=mix(vec3(.155,.200,.290),vec3(.012,.020,.052),smoothstep(-.06,.52,b)); // a pale horizon, so that the trunks stand black against it
        vec2 s=vec2(atan(n.x,n.z)*24.,asin(clamp(y,-1.,1.))*24.),i=floor(s),f=fract(s)-.5; float h=h21(i); col+=smoothstep(.06,.02,length(f-(h22(i+3.)-.5)*.7))*step(.86,h)*step(.12,y)*(.6+.4*sin(uTime*(1.+h*3.)+h*40.))*vec3(1.,1.1,1.3);
        vec3 e=normalize(vec3(.40,.50,-.80)); float r=acos(clamp(dot(n,e),-1.,1.)); vec3 u=normalize(cross(vec3(0.,1.,0.),e)); col+=exp(-max(r-.10,0.)*6.)*vec3(.62,.74,.86)*.30; float mo=smoothstep(.104,.100,r); col=mix(col,vec3(1.02,1.08,1.05)*(.80+.24*step(.5,fbm(vec2(dot(n,u),y)*22.))),mo);
        vec2 q=vec2(n.x/(abs(n.z)+.35)*1.3+uTime*.006,y*7.); float c=fbm(q+fbm(q*2.)*.7),cl=smoothstep(.50,.515,c)*smoothstep(.02,.14,y); col=mix(col,mix(vec3(.105,.140,.215),vec3(.045,.062,.115),smoothstep(.57,.585,c)),cl*(.85-.25*mo)); gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** the three things on the way that can be examined (combat/kansas.js), each with a pale sign over it */
  signs(scene, mat, add) {
    const g = [], R = rng(5); { const z = 14.6, x = mid(z) - 2.6; g.push(limb(V(x, 0, z), V(x + .1, .9, z), .06, .05, WOOD), limb(V(x + 1.7, 0, z - .9), V(x + 1.7, .55, z - .9), .06, .05, WOOD), limb(V(x + .1, .5, z), V(x + 1.7, .42, z - .9), .012, .012, IRON, 2, 4)); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; g.push(put(new THREE.CylinderGeometry(.065, .065, .17, 9), i % 2 ? '#a7adba' : RUST, 2, lerp(x + .1, x + 1.7, t), .36 - Math.sin(t * 3) * .03, z - .9 * t, 0, R() - .5, R() - .5)); } }
    { const x = 1.9, z = -4.4; const c = [box(.46, .06, .46, 0, .46, 0, '#7a4a3a', 2), box(.46, .6, .05, 0, .80, -.21, '#7a4a3a', 2), ...[[-.19, -.19], [.19, -.19], [.19, .19]].map(([a, b]) => box(.05, .46, .05, a, .23, b, '#5c3830', 2)), box(.05, .3, .05, .5, .03, .6, '#5c3830', 2, 1, 1.5)], m = M4(x, .30, z, .6, 0, 1.35); c.forEach(q => g.push(q.applyMatrix4(m))); g.push(put(new THREE.CylinderGeometry(.09, .13, .26, 8), '#c79a4c', 2, x - .5, .12, z + .35, 0, 1.3)); for (let i = 0; i < 12; i++) g.push(put(new THREE.TetrahedronGeometry(.05 + R() * .05), '#cfe0f2', 2, x - .2 + (R() - .5) * 1.5, .03, z + (R() - .5) * 1.4, R() * 6)); }
    { const x = -1.9, z = -16.6; for (const [r, k] of [[.35, 8], [.62, 7], [.90, 5]]) for (let i = 0; i < k; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; g.push(...salt(x + Math.sin(a) * r, z + Math.cos(a) * r, x + Math.sin(b) * r, z + Math.cos(b) * r, .045, R, .045)); } }
    add(new THREE.Mesh(mergeGeometries(g), mat)); this.marks = [[-1.6, 14.4], [1.7, -4.3], [-1.9, -16.6]].map(([x, z]) => { const m = new THREE.Mesh(prep(new THREE.OctahedronGeometry(.11).toNonIndexed().scale(.8, 1.35, .8), '#dfe8ff', 7), mat); m.position.set(x, 1.5, z); scene.add(m); return [m]; });
  }
  wall() { return false; }
  /** how far the metal door is open, in radians: 0 is shut */
  swing(a) { this.door.rotation.y = a; this.moon.value = clamp(a / 1.1); }
  /** the light upstairs, and who stands in front of it: x from -1 to 1 across the window */
  window(on, x = 9) { this.lamp.visible = on; this.who.visible = on && Math.abs(x) < 1; this.who.position.x = LIT[0] + x * .26; }
  mark(i, on) { for (const m of this.marks[i]) m.visible = on; }
  resetTower() { this.marks?.forEach((_, i) => this.mark(i, true)); this.swing(.42); this.window(true); this.inside = 0; this.fire = 0; if (this.crown) this.crown.visible = false; this.under.visible = true; this.track.reset(); }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = 0; G.uCrack.value = 0; this.shadowDirty = true; } }
  update(dt) {
    this.t += dt; G.uPhase.value = 0; G.uCrack.value = 0; const k = this.in_ = damp(this.in_ || 0, this.inside, 5, dt), L = (u, a, b) => u.value.setRGB(...a.map((v, i) => lerp(v, b[i], k)));
    L(G.uSunCol, [.50, .62, .90], [.44, .48, .62]); L(G.uShade, [.155, .19, .325], [.25, .24, .35]); L(G.uDeep, [.075, .09, .18], [.14, .12, .20]); L(G.uRimCol, [.85, 1.05, 1.5], [1.3, .9, .6]); L(G.uFogCol, [.070, .100, .168], [.05, .045, .07]);
    const f = this.fire; if (this.flames) { this.flames.visible = f > .01; this.flames.material.uniforms.k.value = f; } if (f > .01) { const q = (u, b) => u.value.lerp(new THREE.Color(...b), f); q(G.uSunCol, [.74, .50, .46]); q(G.uShade, [.26, .16, .24]); q(G.uFogCol, [.20, .085, .075]); q(G.uRimCol, [2.0, .8, .3]); const L = lights.pool[3]; L.life = L.max = 1; L.r = 30; L.pos.set(0, 6, FRONT + 5); L.col.setRGB(1.25, .50, .16).multiplyScalar(f * (.9 + .12 * Math.sin(this.t * 13) * Math.sin(this.t * 5.1))); }
    this.marks?.forEach(([m], i) => { m.position.y = 1.5 + Math.sin(this.t * 2 + i) * .06; m.rotation.y = this.t * 1.4 + i; }); this.spill.value = this.under.visible ? .85 + .15 * Math.sin(this.t * 9) * Math.sin(this.t * 5.3) : 0;
  }
}
/** Keeps a walker on the way to the house. a: how far he has come, from 0 at the edge of the wood to 1 at the door */
export class Path {
  constructor() { this.reset(); }
  reset() { this.a = 0; this.free = false; }
  mid(z) { return mid(z); } half(z) { return half(z); }
  /** the direction of the way at a depth */
  yaw(z) { const d = 4; return Math.atan2(mid(z - d) - mid(z), -d); }
  /** free: a scene moves him through the door, nothing holds him back */
  hold(P) {
    if (this.free) return; const p = P.pos; p.z = clamp(p.z, PORCH - .4, START + .6); for (const [o, r] of [[TREE, 1.0], [STOOL, .55]]) { const x = p.x - o.x, z = p.z - o.z, d = Math.hypot(x, z) || 1e-3; if (d < r) { p.x += x / d * (r - d); p.z += z / d * (r - d); } } p.x = clamp(p.x, mid(p.z) - half(p.z), mid(p.z) + half(p.z)); this.a = clamp((START - p.z) / (START - PORCH));
  }
}
