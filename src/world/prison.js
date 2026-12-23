// The Buried Prison: an old temple turned into a jail. A stair winds seven turns down the wall of an open shaft, with cells all along it.
// As in descent.js the hero always stays at height 0 and the scenery slides up past him. Places are an angle that keeps growing (a) and a distance from the axis (r).
// Two floors close the shaft: the torture chamber half way down and the bottom. There he leaves the stair and walks freely (ROOMS).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, box } from './arena.js'; import { wedge } from './descent.js'; import { Chain, hung } from './chain.js'; import { Torches } from './torch.js'; import { celEnv, prep, G } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, wrap, TAU } from '../core/math.js';
const S = '#8b8174', D = '#5a5350', L = '#a99c84', DK = '#38333a', IRON = '#34323a', RUST = '#5b3a2c', WOOD = '#4a3426', GOLD = '#66522a', STRAW = '#8a7444';
/** R0: the open shaft. R1: the wall side of the stair. PITCH: metres down per turn */
export const R0 = 6.2, R1 = 10.4, MID = 8.4, WALL = 10.7, PITCH = 6.4;
/** the wall is cut in bays of 30 degrees and everything stands on that grid. bay(i): the middle of one; bay(i + .5): a pillar */
const B = TAU / 12; export const bay = i => i * B;
export const FLAT = bay(1.5), HOLD = bay(38.5), HOLD1 = bay(40.5), END = bay(87.5), END1 = bay(89.5), DARK = [bay(49.5), bay(80.5)];
/** gates: angle. Each one is a wall to the hero until it opens */
export const GATES = [bay(9.5), bay(31.5), HOLD1 + .04, bay(80.5)];
/** cells with something to read: a symbol and a tally on the back wall */
export const MARKS = [[14, 'eye'], [19, 'sun'], [26, 'moon']], ESCAPED = 46, WATCHED = 11;
const PLAIN = new Set([-1, 0, 1, 8, 9, 10, 30, 31, 32, 38, 39, 40, 41, 79, 80, 81, 87, 88, 89]), FORCED = new Set([14, 19, 26, 46, 11]), isCell = i => i > 1 && i < 87 && !PLAIN.has(i) && (FORCED.has(i) || i % 4 !== 0);
/** height of the stair, counted from the top */
export const stairY = a => -PITCH / TAU * (clamp(a, FLAT, HOLD) - FLAT + clamp(a, HOLD1, END) - HOLD1);
export const turnOf = a => clamp(Math.floor(-stairY(a) / PITCH) + 1, 1, 7);
export const ROOMS = [{ a0: HOLD, a1: HOLD1 }, { a0: END, a1: END1 }].map(q => ({ ...q, mid: (q.a0 + q.a1) / 2, half: (q.a1 - q.a0) / 2 - .09, y: stairY(q.a0), solids: [] }));
const TOP = 7, STEP = TAU / 72, P3 = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const tri = (P, c, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, m); };
/** a piece of round wall that faces the axis */
const face = (a0, a1, y0, y1, r, c, m = 0) => { const p = [P3(a0, r, y0), P3(a0, r, y1), P3(a1, r, y1), P3(a1, r, y0)]; return tri([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]], c, m); };
const cyl = (r0, r1, h, x, y, z, c, m = 0, n = 10) => prep(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
/** things placed at an angle: x runs down the stair, y up, z towards the wall */
const placer = (g, a, y0) => (r, x, y, z, w, h, d, c, m = 0, rz = 0, rx = 0) => g.push(prep(new THREE.BoxGeometry(w, h, d).toNonIndexed().applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz))).applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z + r)).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(0, y0, 0), c, m));

// ---- symbols ----
const flat = s => new THREE.ShapeGeometry(s, 14).toNonIndexed(), disc = (r, x = 0, y = 0) => new THREE.CircleGeometry(r, 22).toNonIndexed().translate(x, y, 0), bar = (w, h, x, y, rz = 0) => new THREE.PlaneGeometry(w, h).toNonIndexed().rotateZ(rz).translate(x, y, 0);
/** half a metre across, drawn on the plane z = 0 */
export const SYMBOL = {
  sun: () => mergeGeometries([disc(.115), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return bar(.034, i % 2 ? .08 : .12, Math.sin(a) * .20, Math.cos(a) * .20, -a); })]),
  moon: () => { const s = new THREE.Shape(); s.absarc(0, 0, .23, .85, TAU - .85, false); s.absarc(.15, 0, .175, -1.72, 1.72, true); return flat(s); },
  eye: () => { const s = new THREE.Shape(); s.moveTo(-.27, 0); s.quadraticCurveTo(0, .27, .27, 0); s.quadraticCurveTo(0, -.27, -.27, 0); const h = new THREE.Path(); h.moveTo(-.20, 0); h.quadraticCurveTo(0, -.19, .20, 0); h.quadraticCurveTo(0, .19, -.20, 0); s.holes.push(h); return mergeGeometries([flat(s), disc(.075)]); },
};
const chalk = (k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(.62, .74, .95).multiplyScalar(k), side: THREE.DoubleSide, transparent: true, depthWrite: false });
/** strokes for the numbers over the cells, on a grid of 2 by 4 */
const GLYPH = { X: [[0, 0, 2, 4], [2, 0, 0, 4]], 0: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 0, 2, 0], [0, 4, 2, 4]], 1: [[1, 0, 1, 4]], 2: [[0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 0, 2], [0, 2, 0, 0], [0, 0, 2, 0]], 3: [[0, 4, 2, 4], [2, 4, 2, 0], [0, 2, 2, 2], [0, 0, 2, 0]], 4: [[0, 4, 0, 2], [0, 2, 2, 2], [2, 4, 2, 0]], 5: [[2, 4, 0, 4], [0, 4, 0, 2], [0, 2, 2, 2], [2, 2, 2, 0], [2, 0, 0, 0]], 6: [[2, 4, 0, 4], [0, 4, 0, 0], [0, 0, 2, 0], [2, 0, 2, 2], [2, 2, 0, 2]], 7: [[0, 4, 2, 4], [2, 4, 2, 0]], 8: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 0, 2, 0], [0, 4, 2, 4], [0, 2, 2, 2]], 9: [[0, 0, 2, 0], [2, 0, 2, 4], [2, 4, 0, 4], [0, 4, 0, 2], [0, 2, 2, 2]] };

/** one bay of the wall, from the stair up to the turn above */
function wallBay(i, R) {
  const g = [], a = bay(i), y = stairY(a), cell = isCell(i), at = placer(g, a, y), c0 = a - B / 2, w = B / 6;
  for (let k = 0; k < 6; k++) { const u = c0 + k * w, v = u + w * 1.002, m = u + w / 2, lo = stairY(Math.min(m, END1)) - .1, hi = m - TAU < bay(-1.5) ? TOP : stairY(m - TAU) + .05; if (cell && k > 0 && k < 5) { g.push(face(u, v, lo, y + .3, WALL, D), face(u, v, y + 2.85, hi, WALL, S)); } else g.push(face(u, v, lo, hi, WALL, S)); }
  { // pillar of the temple, on the seam with the next bay
    const q = a + B / 2, p = placer(g, q, stairY(Math.min(q, END1))); p(WALL - .18, 0, 2.4, 0, .74, 5.0, .5, D); p(WALL - .26, 0, .1, 0, 1.0, .5, .7, L); p(WALL - .24, 0, 4.4, 0, .95, .28, .66, L); if (i % 2) p(WALL - .45, 0, 3.55, 0, .34, .9, .08, GOLD, 2);
  }
  // a band of old gold high on the wall: what is left of the temple
  for (let k = 0; k < 7; k++) if (R() > .28) at(WALL - .07, (k - 3) * .62, 4.05 + (R() - .5) * .04, 0, .36, .16 + (k % 2) * .16, .08, k % 3 ? GOLD : L, 2); at(WALL - .05, 0, 3.72, 0, 4.4, .07, .14, L); at(WALL - .05, 0, 4.42, 0, 4.4, .07, .14, L);
  if (cell) {
    const W = 3.76, H = 2.55, z = 2.9, bent = i === ESCAPED; at(WALL, 0, .28 - .1, z / 2, W + .4, .2, z + .3, D); at(WALL, 0, .3 + H + .1, z / 2, W + .4, .2, z, DK); at(WALL, 0, .3 + H / 2, z + .1, W + .4, H, .2, S); for (const s of [-1, 1]) at(WALL, s * (W / 2 + .1), .3 + H / 2, z / 2, .2, H, z, D);
    at(WALL - .1, 0, 2.95, 0, W + .5, .34, .42, L); for (const s of [-1, 1]) at(WALL - .08, s * (W / 2 + .06), 1.55, 0, .3, 2.7, .36, L); at(WALL - .1, 0, .27, 0, W + .3, .16, .40, L);
    for (let k = 0; k < 9; k++) { const x = (k - 4) * .41, o = bent && k > 2 && k < 7; if (o) { const s = k < 4.5 ? -1 : 1; at(WALL, x + s * .16, .95, -.12, .055, 1.4, .055, IRON, 2, -s * .28, .2); at(WALL, x + s * .24, 2.25, -.14, .055, 1.4, .055, IRON, 2, s * .30, -.2); } else at(WALL, x, .3 + H / 2, 0, .055, H, .055, IRON, 2); } for (const h of [1.0, 2.2]) if (bent) for (const s of [-1, 1]) at(WALL, s * 1.35, h, 0, 1.1, .06, .08, IRON, 2, 0, 0); else at(WALL, 0, h, 0, W, .06, .08, IRON, 2);
    // inside: a slab to sleep on, a bucket, straw, shackles on the wall
    const s = R() < .5 ? -1 : 1; at(WALL, s * 1.3, .62, 1.9, 1.0, .12, 1.8, WOOD, 2); at(WALL, s * 1.3, .45, 1.2, .9, .3, .12, WOOD, 2); at(WALL, s * 1.3, .45, 2.6, .9, .3, .12, WOOD, 2); for (let k = 0; k < 8; k++) at(WALL, -s * (.2 + R() * 1.3), .32, .5 + R() * 2, .5, .03, .05, STRAW, 2, 0, R() * .2); at(WALL, -s * 1.45, .47, .5, .32, .36, .32, IRON, 2);
    for (const h of [-1, 1]) { at(WALL, -s * .7 + h * .35, 1.95, z - .06, .12, .12, .12, IRON, 2); for (let k = 0; k < 4 + (R() * 4 | 0); k++) at(WALL, -s * .7 + h * .35 + (R() - .5) * .03, 1.82 - k * .13, z - .09, k % 2 ? .03 : .07, .12, k % 2 ? .07 : .03, IRON, 2); }
    if (i > 40 && i < 51) { const t = 'X' + String(i - 37).padStart(2, '0'); at(WALL - .34, 0, 3.0, 0, .78, .36, .05, RUST, 2); [...t].forEach((c, n) => { for (const [x0, y0, x1, y1] of GLYPH[c]) { const dx = (x1 - x0) * .058, dy = (y1 - y0) * .058, l = Math.hypot(dx, dy) + .02; at(WALL - .37, -((n - 1) * .22 + ((x0 + x1) / 2 - 1) * .058), 3.0 + ((y0 + y1) / 2 - 2) * .058, 0, .024, l, .03, L, 2, Math.atan2(dx, dy)); } }); }
  } else if (i % 4 === 0 && i > 1 && i < 86) { // a niche with a figure whose face was broken off
    at(WALL - .1, 0, .6, 0, 1.5, .9, .5, D); at(WALL - .14, 0, 1.9, 0, .72, 1.7, .4, L); at(WALL - .14, 0, 2.9, 0, .4, .3, .34, D, 0, .3); at(WALL - .3, 0, 2.0, 0, .9, .2, .3, L); at(WALL - .05, 0, 3.35, 0, 1.7, .22, .3, L);
  }
  return g;
}
export class Prison extends Arena {
  build(scene) {
    this.R = 60; this.open = false; this.bare = true; const mat = this.mat = celEnv(), R = rng(909), add = g => { const m = new THREE.Mesh(Array.isArray(g) ? mergeGeometries(g) : g, mat); scene.add(m); return m; }, [HALL, LAIR] = ROOMS; this.live = [];
    // the stair, a third of a turn at a time, so what is far above and below is not drawn
    for (let i = -1; i < 88; i += 4) { const g = []; for (let a = bay(i - .5); a < bay(i + 3.5) - .001 && a < END - .001; a += STEP) { if (a > HOLD - .001 && a < HOLD1 - .001) continue; const y = stairY(a + STEP / 2); g.push(wedge(a, a + STEP * 1.01, R0, WALL + .05, y, .62, R() < .25 ? L : S, 8)); if (Math.round(a / STEP) % 3 === 0) { const s = Math.sin(a), c = Math.cos(a), r = R0 + .1; g.push(box(.07, 1.0, .07, s * r, y + .45, c * r, IRON, 2, a)); for (const h of [.9, .5]) g.push(box(1.68, .045, .05, Math.sin(a + STEP * 1.5) * r, y + h - .13, Math.cos(a + STEP * 1.5) * r, IRON, 2, a + STEP * 1.5, -.16)); } } if (g.length) add(g); }
    for (let i = -1; i < 100; i += 3) { const g = []; for (let k = i; k < i + 3 && k < 100; k++) g.push(...wallBay(k, R)); add(g); }
    add([prep(new THREE.CircleGeometry(WALL + .1, 48).toNonIndexed().rotateX(Math.PI / 2).translate(0, TOP - .2, 0), DK, 0), ...[0, 1, 2].map(k => box(WALL * 2, .7, .8, 0, TOP - .5, 0, D, 0, k * TAU / 6 + .3))]);
    { // the door he came through
      const a = bay(-1.42), y = 0, g = [wedge(a - .06, a + .02, R0 - .2, WALL + .1, TOP, TOP + 1, D, 0)], at = placer(g, a + .025, y); at(MID, .02, 1.6, 0, .16, 3.2, 2.5, WOOD, 2); for (const h of [.5, 1.6, 2.7]) at(MID, .10, h, 0, .08, .16, 2.5, IRON, 2); at(MID, .02, 1.7, 1.4, .3, 3.6, .3, L); at(MID, .02, 1.7, -1.4, .3, 3.6, .3, L); at(MID, .02, 3.45, 0, .32, .35, 3.1, L); add(g); }
    this.gates = GATES.map((a, i) => { const y = stairY(a), g = [wedge(a - .035, a + .035, R0 - .25, WALL + .1, y + 5.1, 2.25, D, 0)], bars = [], f = placer(g, a, y), b = placer(bars, a, y); f(R0 + .05, 0, 1.45, 0, .62, 3.1, .55, L); f(WALL - .2, 0, 1.45, 0, .62, 3.1, .55, L); f(MID, 0, 2.95, 0, .66, .3, 4.3, L); for (let k = 0; k < 9; k++) b(MID, 0, 1.42, (k - 4) * .43, .07, 2.9, .07, IRON, 2); for (const h of [.35, 1.2, 2.05, 2.75]) b(MID, 0, h, 0, .10, .10, 3.9, IRON, 2); add(g); const m = add(bars); return { a, m, k: 0, want: 0, i }; });
    this.hall(add, HALL, R); this.lair(add, LAIR, R);
    // chains and empty cages hanging down the shaft
    { const T = [], g = []; for (let i = 0; i < 8; i++) { const a = R() * TAU, r = 1.4 + R() * 3.4, x = Math.sin(a) * r, z = Math.cos(a) * r, y1 = i < 5 ? HALL.y + 4 + R() * 9 : LAIR.y + 7 + R() * 9, y0 = i < 5 ? TOP - .5 : HALL.y - .4; T.push([V(x, y1, z), V(x, y0, z), 0]); if (i % 2) { g.push(cyl(.55, .55, .08, x, y1 - 1.9, z, IRON, 2, 8), cyl(.55, .1, .4, x, y1 - .4, z, IRON, 2, 8)); for (let k = 0; k < 8; k++) { const b = k / 8 * TAU; g.push(box(.045, 1.5, .045, x + Math.sin(b) * .52, y1 - 1.15, z + Math.cos(b) * .52, IRON, 2, b)); } } else g.push(box(.10, .3, .10, x, y1 - .1, z, IRON, 2)); } scene.add(hung(T, .8, mat)); add(g); }
    this.torches(scene, R); this.marks(scene); this.embers(); this.phase = 0; this.t = 0; this.debris = []; this.tw = []; this.rub = []; this.floatK = 0; this.track = new Track(this);
  }
  /** the torture chamber: a round floor in the middle of the shaft, caged in. Iron, wood and rust; nothing is happening here any more */
  hall(add, Q, R) {
    const g = [], y = Q.y, spot = (o, r) => V(Math.sin(Q.mid + o) * r, y, Math.cos(Q.mid + o) * r); g.push(prep(new THREE.CircleGeometry(R0 + .06, 60).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0), S, 8), prep(new THREE.CylinderGeometry(R0 + .06, R0 - .4, .6, 48, 1, true).toNonIndexed().translate(0, y - .31, 0), D, 0), prep(new THREE.CircleGeometry(R0 + .02, 40).toNonIndexed().rotateX(Math.PI / 2).translate(0, y - .6, 0), DK, 0));
    this.landing(g, Q); for (let a = Q.a1 + .04; a < Q.a0 + TAU; a += .078) { const s = Math.sin(a), c = Math.cos(a), r = R0 - .08; g.push(box(.05, 2.9, .05, s * r, y + 1.45, c * r, IRON, 2, a)); if (Math.round((a - Q.a1) / .078) % 2) for (const h of [.12, 1.5, 2.85]) g.push(box(1.0, .07, .08, s * r, y + h, c * r, IRON, 2, a)); }
    { // the iron maiden: closed at first
      const p = spot(Math.PI - .1, 4.75), yaw = Q.mid + Math.PI - .1 + Math.PI, o = this.maiden = new THREE.Group(); o.position.copy(p); o.rotation.y = yaw; const shell = (from, to) => { const P = []; const prof = [[.42, .1], [.58, .5], [.62, 1.1], [.55, 1.55], [.60, 1.75], [.34, 1.98], [.30, 2.15], [.33, 2.35], [.20, 2.58], [.02, 2.68]]; for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < 7; k++) { const a = lerp(from, to, k / 7), b = lerp(from, to, (k + 1) / 7), [r, h] = prof[i], [r2, h2] = prof[i + 1], q = (a, r, h) => [Math.sin(a) * r, h, Math.cos(a) * r]; P.push(...q(a, r, h), ...q(b, r, h), ...q(b, r2, h2), ...q(a, r, h), ...q(b, r2, h2), ...q(a, r2, h2)); P.push(...q(a, r * .9, h), ...q(b, r2 * .9, h2), ...q(b, r * .9, h), ...q(a, r * .9, h), ...q(a, r2 * .9, h2), ...q(b, r2 * .9, h2)); } return tri(P, RUST, 2); };
      const back = [shell(Math.PI / 2, Math.PI * 1.5), prep(new THREE.CylinderGeometry(.7, .78, .14, 12).toNonIndexed().translate(0, .05, 0), IRON, 2)]; for (const h of [.6, 1.3]) back.push(box(1.22, .07, .1, 0, h, -.02, IRON, 2)); o.add(new THREE.Mesh(mergeGeometries(back), this.mat));
      this.leaves = [-1, 1].map(s => { const d = new THREE.Group(), q = [s > 0 ? shell(0, Math.PI / 2) : shell(-Math.PI / 2, 0)]; for (const h of [.6, 1.3]) q.push(box(.12, .1, .1, s * .57, h, .1, IRON, 2)); for (let k = 0; k < 8; k++) q.push(prep(new THREE.ConeGeometry(.022, .16, 5).toNonIndexed().rotateX(-Math.PI / 2).translate(s * (.16 + (k % 2) * .18), .55 + (k >> 1) * .32, .42 - (k % 2) * .07), IRON, 2)); if (s > 0) q.push(box(.07, .05, .04, .11, 2.18, .315, '#141014', 2)); else q.push(box(.07, .05, .04, -.11, 2.18, .315, '#141014', 2)); const m = new THREE.Mesh(mergeGeometries(q).translate(-s * .57, 0, 0), this.mat); d.add(m); d.position.x = s * .57; o.add(d); return { d, s }; });
      this.handle = new THREE.Mesh(mergeGeometries([cyl(.028, .028, .62, 0, 0, 0, IRON, 2, 8), prep(new THREE.SphereGeometry(.07, 10, 8).toNonIndexed().translate(0, .66, 0), GOLD, 2)]), this.mat); this.handle.position.set(0, .95, -.05); this.handle.rotation.z = .5; o.add(this.handle); this.scene.add(o); Q.solids.push([p.x, p.z, .95]); this.maidenAt = p; }
    { const p = spot(2.15, 4.4), a = Q.mid + 2.15 + .5, m = new THREE.Matrix4().makeRotationY(a).setPosition(p), b = (w, h, d, x, y, z, c = WOOD, mt = 2) => g.push(prep(new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z).applyMatrix4(m), c, mt)); b(2.5, .14, .95, 0, .85, 0); for (const x of [-1.1, 1.1]) for (const z of [-.38, .38]) b(.14, .85, .14, x, .42, z); for (const x of [-1.38, 1.38]) { g.push(prep(new THREE.CylinderGeometry(.13, .13, 1.2, 10).toNonIndexed().rotateX(Math.PI / 2).translate(x, .9, 0).applyMatrix4(m), WOOD, 2)); b(.05, .6, .05, x, .9, .66, IRON); b(.6, .05, .05, x, .9, .66, IRON); } for (const x of [-.7, .1, .7]) b(.05, .1, 1.0, x, .9, 0, IRON); Q.solids.push([p.x, p.z, 1.35]); }
    { const p = spot(-2.2, 4.3); g.push(cyl(.5, .3, .1, p.x, y, p.z, IRON, 2), cyl(.08, .08, .8, p.x, y, p.z, IRON, 2), cyl(.32, .58, .34, p.x, y + .8, p.z, IRON, 2, 12), cyl(.5, .46, .06, p.x, y + 1.1, p.z, '#ff5a1c', 7, 12)); for (let k = 0; k < 3; k++) g.push(box(.035, 1.1, .035, p.x + (k - 1) * .2, y + 1.35, p.z + .1, IRON, 2, 0, (k - 1) * .4)); this.brazier = V(p.x, y + 1.15, p.z); Q.solids.push([p.x, p.z, .8]); }
    // stocks by the way in
    { const p = spot(-1.05, 4.9), m = new THREE.Matrix4().makeRotationY(Q.mid - 1.05).setPosition(p), b = (w, h, d, x, y, z, c = WOOD) => g.push(prep(new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z).applyMatrix4(m), c, 2)); for (const x of [-.7, .7]) b(.14, 1.6, .16, x, .8, 0); b(1.4, .3, .12, 0, 1.18, 0); b(1.4, .28, .12, 0, 1.49, 0); for (const [x, r] of [[0, .16], [-.42, .08], [.42, .08]]) g.push(prep(new THREE.CylinderGeometry(r, r, .13, 12).toNonIndexed().rotateX(Math.PI / 2).translate(x, 1.33, 0).applyMatrix4(m), '#151015', 2)); Q.solids.push([p.x, p.z, .85]); }
    add(g); this.loose = []; for (const [o, r, h, len] of [[1.0, 4.7, 4.8, 2.2], [2.6, 4.4, 5.0, 1.9], [-1.7, 4.8, 4.7, 2.3], [3.6, 5.0, 4.8, 2.0], [-2.8, 4.2, 5.2, 2.2]]) { const p = spot(o, r); p.y = y + h; const c = new Chain(this.scene, Math.round(len / .27), '#ffffff', .75); this.loose.push({ c, p, w: Math.random() * 9 }); }
    this.lamps = [-1, 0, 1].map(k => { const a = GATES[2] - .10, r = MID + k * .75, m = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), new THREE.MeshBasicMaterial({ color: '#241014' })); m.position.set(Math.sin(a) * r, y + 3.25, Math.cos(a) * r); const h = new THREE.Mesh(mergeGeometries([cyl(.17, .06, .16, 0, .10, 0, IRON, 2, 8), box(.05, .3, .05, 0, .35, 0, IRON, 2)]), this.mat); h.position.copy(m.position); this.scene.add(m, h); return { m, on: 0, k: 0 }; });
    this.levers = [...[[GATES[0] - .22, WALL - .3, null]], ...['sun', 'moon', 'eye'].map((s, i) => [GATES[1] - .66 + i * .2, WALL - .3, s])].map(([a, r, s]) => this.lever(a, r, a, stairY(a), s)); for (const o of [1.55, 3.95, -1.62]) { const q = Q.mid + o; this.levers.push(this.lever(q, R0 - .55, q, y)); } this.levers[6].arm.visible = false; this.levers.push(this.winch(GATES[3] - .3));
  }
  /** the ground where stair and floor meet, and the stone that fills the space under the last steps */
  landing(g, Q) { for (let a = Q.a0; a < Q.a1 - .001; a += STEP) g.push(wedge(a, a + STEP * 1.01, R0 - .02, WALL + .05, Q.y, .6, S, 8)); for (let a = Q.a0 - 2.0; a < Q.a0 - .06; a += STEP) { const t = stairY(a) - .3; g.push(wedge(a, a + STEP * 1.01, R0 - .02, WALL + .05, t, Math.max(.1, t - Q.y + .15), D, 0)); } }
  /** the bottom. Something is chained under the last steps, behind a white stone */
  lair(add, Q, R) {
    const g = [prep(new THREE.CircleGeometry(WALL + .1, 60).toNonIndexed().rotateX(-Math.PI / 2).translate(0, Q.y, 0), S, 8)]; this.landing(g, Q); const o = Q.mid + 2.6, p = V(Math.sin(o) * 2.7, Q.y, Math.cos(o) * 2.7), w = this.den = V(Math.sin(o) * 7.9, Q.y, Math.cos(o) * 7.9);
    g.push(cyl(.95, .85, .3, p.x, Q.y, p.z, D, 0, 8), cyl(.62, .55, .4, p.x, Q.y + .3, p.z, L, 0, 8)); for (let i = 0; i < 7; i++) { const a = o + 1.1 + i * .62, r = R0 - .1; g.push(cyl(.42, .36, 4.2, Math.sin(a) * r, Q.y, Math.cos(a) * r, D, 0, 9), cyl(.6, .6, .35, Math.sin(a) * r, Q.y, Math.cos(a) * r, L, 0, 9)); } add(g);
    this.stone = new THREE.Mesh((() => { const q = new THREE.OctahedronGeometry(.36, 0).toNonIndexed().scale(.8, 1.35, .8); q.deleteAttribute('uv'); return prep(q, '#dfe8ff', 7); })(), this.mat); this.stone.position.copy(p).setY(Q.y + 1.35); this.scene.add(this.stone); this.stoneAt = p; Q.solids.push([p.x, p.z, 1.3]);
    this.bonds = [-1, 1].map(s => { const c = new Chain(this.scene, 16, '#e8f0ff', .9), a = o + s * .24, r = WALL - .1; return { c, wall: V(Math.sin(a) * r, Q.y + 1.9, Math.cos(a) * r), rest: V(w.x, Q.y + .2, w.z).add(V(Math.cos(o) * s * .5, 0, -Math.sin(o) * s * .5)) }; });
  }
  lever(a, r, yaw, y, sym) {
    const o = new THREE.Group(), arm = new THREE.Group(), base = [box(.5, .9, .3, 0, 1.05, -.06, IRON, 2), box(.1, .7, .12, 0, 1.1, .1, '#17151b', 2), box(.62, .12, .4, 0, .58, -.02, RUST, 2), box(.62, .12, .4, 0, 1.54, -.02, RUST, 2)]; o.add(new THREE.Mesh(mergeGeometries(base), this.mat)); arm.add(new THREE.Mesh(mergeGeometries([prep(new THREE.CylinderGeometry(.032, .038, .66, 8).toNonIndexed().rotateX(Math.PI / 2).translate(0, 0, .33), IRON, 2), prep(new THREE.SphereGeometry(.085, 12, 9).toNonIndexed().translate(0, 0, .68), GOLD, 2)]), this.mat)); arm.position.set(0, 1.1, .06); o.add(arm); let sm = null; if (sym) { sm = new THREE.Mesh(SYMBOL[sym](), chalk(1.1)); sm.position.set(0, 2.02, .1); sm.scale.setScalar(1.05); o.add(sm); }
    o.position.set(Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.y = yaw + Math.PI; this.scene.add(o); return { a, r, o, arm, sym, sm, k: 0, want: 0, pos: V(Math.sin(a) * r, 0, Math.cos(a) * r) };
  }
  /** the last gate has no lever, only a wheel that slips back */
  winch(a) { const r = WALL - .35, o = new THREE.Group(), arm = new THREE.Group(), g = [prep(new THREE.TorusGeometry(.5, .045, 6, 22).toNonIndexed(), RUST, 2), prep(new THREE.CylinderGeometry(.12, .12, .3, 10).toNonIndexed().rotateX(Math.PI / 2), IRON, 2)]; for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; g.push(box(.05, .62, .05, Math.sin(b) * .33, Math.cos(b) * .33, 0, i ? IRON : GOLD, 2, 0, -b)); } arm.add(new THREE.Mesh(mergeGeometries(g.map(q => { q.deleteAttribute('uv'); return q; })), this.mat)); arm.position.set(0, 1.35, .28); o.add(arm, new THREE.Mesh(mergeGeometries([box(.4, 1.9, .3, 0, .95, 0, IRON, 2), box(.8, .2, .5, 0, .1, 0, RUST, 2)]), this.mat)); o.position.set(Math.sin(a) * r, stairY(a), Math.cos(a) * r); o.rotation.y = a + Math.PI; this.scene.add(o); return { a, r, o, arm, wheel: 1, k: 0, want: 0, pos: V(Math.sin(a) * r, 0, Math.cos(a) * r) }; }
  /** a torch on every second pillar, and the brazier of the chamber */
  torches(scene, R) {
    this.fire = []; const g = [], Y = a => stairY(clamp(a, -1, END1)), put = a => { const r = WALL - .72, y = stairY(Math.min(a, END1)), at = placer(g, a, y); at(WALL - .5, 0, 2.0, 0, .08, .08, .5, IRON, 2); at(r, 0, 2.12, 0, .1, .5, .1, WOOD, 2); at(r, 0, 2.34, 0, .24, .14, .24, IRON, 2); this.fire.push({ a, p: V(Math.sin(a) * r, y + 2.42, Math.cos(a) * r), s: 1, on: 1, lit: 1, on_: [[(u, w) => P3(a + u * .46, WALL - .53, Y(a + u * .46) + 2.25 + w * 3.3), 8, 2], [(u, w) => P3(a + u * .52, lerp(WALL, R0 - .1, (w + 1) / 2), Y(a + u * .52) + .065), 14, 1]] }); }; for (let i = 0; i <= 86; i += 2) put(bay(i === 80 ? 79.45 : i + .5)); this.fire.push({ a: 99, p: this.brazier.clone(), s: 1.5, on: 1, lit: 1, room: 1, on_: [[(u, w) => [this.brazier.x * .62 + u * 5.4, ROOMS[0].y + .05, this.brazier.z * .62 + w * 5.4], 1, 1]] }); const st = new THREE.Mesh(mergeGeometries(g), this.mat); scene.add(st); this.torch = new Torches(scene, this.fire);
  }
  /** what somebody scratched on the back walls: a symbol, and strokes that say when it comes */
  marks(scene) { this.notes = MARKS.map(([i, s]) => { const a = bay(i), y = stairY(a), r = WALL + 2.84, o = new THREE.Group(), mat = chalk(.25), m = new THREE.Mesh(SYMBOL[s](), mat); m.scale.setScalar(1.7); m.position.y = .22; const tally = [0, 1, 2].map(() => { const t = new THREE.Mesh(bar(.05, .34, 0, 0, .1), mat); o.add(t); return t; }); o.add(m); o.position.set(Math.sin(a) * r, y + 1.75, Math.cos(a) * r); o.rotation.y = a + Math.PI; scene.add(o); return { a, sym: s, o, mat, tally, glow: 0, seen: 0, n: 1 }; }); }
  /** order: how many strokes stand under each symbol */
  tally(order) { for (const n of this.notes) { n.n = order[n.sym]; n.tally.forEach((t, i) => { t.visible = i < n.n; t.position.set((i - (n.n - 1) / 2) * .16, -.52, 0); }); } }
  embers() { super.embers(); this.em.fragmentShader = this.em.fragmentShader.replace('vC*vA', 'vec3(.55,.42,.26)*vA*.5'); }
  wall() { return false; } collapse() { } setPhase(n) { this.phase = this.target = n; G.uPhase.value = 0; G.uCrack.value = 0; }
  resetTower() { this.track.reset(); for (const q of this.gates) { q.k = q.want = 0; } for (const l of this.levers) { l.k = l.want = 0; } this.levers[6].arm.visible = false; this.handle.visible = true; this.open_ = this.openTo = 0; for (const l of this.lamps) l.on = 0; for (const f of this.fire) { f.lit = f.on = f.a > DARK[0] && f.a < DARK[1] ? 0 : 1; } for (const n of this.notes) { n.seen = 0; n.glow = 0; } this.lift(); }
  yAt(a) { return stairY(a) - this.track.y; }
  lift() { this.scene.position.y = -this.track.y; G.uShift.value = -this.track.y - .001; }
  light(f, on = 1) { f.on = on; }
  update(dt) {
    this.t += dt; const set = (u, c) => u.value.setRGB(...c); G.uPhase.value = 0; G.uCrack.value = 0; { const a = this.tr_ = damp(this.tr_ ?? 1, this.track.a > DARK[0] - .2 && this.track.a < DARK[1] ? .42 : 1, 1.5, dt), k = c => c.map(x => x * a); set(G.uSunCol, k([.20, .215, .30])); set(G.uShade, k([.105, .10, .155])); set(G.uDeep, k([.05, .047, .08])); } set(G.uRimCol, [1.35, .80, .45]); set(G.uFogCol, [.010, .009, .016]); G.uFog.value.set(11, 40, .97); this.lift();
    this.torch.update(dt, this.t);
    for (const q of this.gates) { q.k = q.want > q.k ? Math.min(q.want, q.k + dt * .55) : Math.max(q.want, q.k - dt * 2.4); q.m.position.y = q.k * 2.35; }
    for (const l of this.levers) { l.k = damp(l.k, l.want, 9, dt); if (l.wheel) l.arm.rotation.z = -l.k * TAU * .75; else l.arm.rotation.x = lerp(-.75, .75, l.k); }
    this.open_ = damp(this.open_ || 0, this.openTo || 0, 6, dt); for (const { d, s } of this.leaves) d.rotation.y = s * this.open_ * 1.9; for (const l of this.lamps) { l.k = damp(l.k, l.on, 8, dt); l.m.material.color.setRGB(lerp(.10, 1.6, l.k), lerp(.03, 1.9, l.k), lerp(.04, 2.6, l.k)); }
    for (const n of this.notes) { n.mat.color.setRGB(.62, .74, .95).multiplyScalar(.16 + n.glow * 1.5); } this.stone.rotation.y += dt * .5; this.stone.position.y = ROOMS[1].y + 1.42 + Math.sin(this.t * 1.3) * .05;
    const y = this.track.y; if (Math.abs(y - ROOMS[0].y) < 9) for (const q of this.loose) q.c.step(dt, q.p.clone().add(V(Math.sin(this.t * .8 + q.w) * .05, 0, Math.cos(this.t * .7 + q.w) * .05)), null, { length: undefined, floor: ROOMS[0].y + .06 });
    if (Math.abs(y - ROOMS[1].y) < 14) for (const q of this.bonds) q.c.step(dt, q.wall, q.at || q.rest, { length: 5.0, floor: ROOMS[1].y + .06 });
  }
}
/** Keeps him on the stair, or inside the floor he walked onto. max: the gate that is shut below him */
export class Track {
  constructor(arena) { this.arena = arena; this.reset(); }
  reset(a = 0) { this.a = a; this.r = MID; this.y = stairY(a); this.room = null; }
  at(a, r = MID, o = V()) { return o.set(Math.sin(a) * r, 0, Math.cos(a) * r); }
  /** which way is down the stair */
  dir(a = this.a) { return V(Math.cos(a), 0, -Math.sin(a)); }
  get max() { const g = this.arena.gates.find(q => q.k < .8 && q.a > this.a - .02); return g ? g.a - .085 : END1 - .1; }
  get min() { const g = this.arena.gates.filter(q => q.k < .8 && q.a <= this.a - .02).pop(); return g ? g.a + .085 : bay(-1.2); }
  hold(P) {
    let r = Math.hypot(P.pos.x, P.pos.z) || .001; const ang = Math.atan2(P.pos.x, P.pos.z);
    if (this.room) { const q = this.room, d = wrap(ang - q.mid), door = Math.abs(d) < q.half; if (!(door && r > R0 + .2)) { if (r > R0 - .5 && !door) { const k = (R0 - .5) / r; P.pos.x *= k; P.pos.z *= k; r = R0 - .5; } for (const [x, z, s] of q.solids) { const dx = P.pos.x - x, dz = P.pos.z - z, l = Math.hypot(dx, dz) || .01; if (l < s) { P.pos.x += dx / l * (s - l); P.pos.z += dz / l * (s - l); } } this.a = q.mid + clamp(d, -q.half, q.half); this.r = r; this.y = q.y; return; } this.a = q.mid + d; this.room = null; }
    this.a = clamp(this.a + clamp(wrap(ang - this.a), -.2, .2), this.min, this.max); const q = ROOMS.find(q => Math.abs(this.a - q.mid) < q.half); r = clamp(r, q ? R0 - .6 : R0 + .5, R1 - .35); if (q && r < R0 + .1) this.room = q; this.at(this.a, r, P.pos); this.r = r; this.y = stairY(this.a);
  }
}
