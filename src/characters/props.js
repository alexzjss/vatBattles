// Things a hero can equip, built in code in the weapon's own space: the palm is the origin, +y runs to the tip (or muzzle), +z is the edge (or the underside of a gun).
import * as THREE from 'three'; import { prep } from '../render/cel.js'; import { emblem } from './emblem.js';
export const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s));
export const cyl = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
/** faceted blade: rows of [height, edge, back, half thickness, how far this row leans to the edge]; every face is flat, like cut stone */
export function gem(rows) {
  const P = [], at = i => { const [y, e, b, h, c = 0] = rows[i], m = c + (e - b) * .22; return [[0, y, e + c], [h, y, m], [0, y, c - b], [-h, y, m]]; };
  for (let i = 0; i < rows.length - 1; i++) { const a = at(i), b = at(i + 1); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; P.push(...a[q], ...b[r], ...a[r], ...a[q], ...b[q], ...b[r]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
/** the surface of a gem() blade, to lay flat paint on both of its faces: temper lines, rust, channels, ground edges */
export function blade(rows) {
  const at = y => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], u = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), m = k => (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * u; const e = m(1), bk = m(2), c = m(4); return { e: c + e, b: c - bk, h: m(3), m: c + (e - bk) * .22 }; };
  const depth = (y, z) => { const p = at(y), u = z > p.m ? (p.e - z) / (p.e - p.m || 1) : (z - p.b) / (p.m - p.b || 1); return p.h * Math.min(1, Math.max(0, u)); };
  return { depth, edge: y => at(y).e, back: y => at(y).b, ridge: y => at(y).m, width: y => (at(y).e - at(y).b) / 2,
    /** the band between z0(y) and z1(y) over the heights ys, lifted `lift` off the steel */
    paint(ys, z0, z1, lift = .0009) {
      const P = [], v = (s, y, z) => [s * (depth(y, z) + lift), y, z];
      for (let i = 0; i < ys.length - 1; i++) { const y = ys[i], Y = ys[i + 1], A = [z0(y, i), z1(y, i)], B = [z0(Y, i + 1), z1(Y, i + 1)], n = 4; for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const q = [v(s, y, A[0] + (A[1] - A[0]) * k / n), v(s, y, A[0] + (A[1] - A[0]) * (k + 1) / n), v(s, Y, B[0] + (B[1] - B[0]) * (k + 1) / n), v(s, Y, B[0] + (B[1] - B[0]) * k / n)], t = s < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const j of t) P.push(...q[j]); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
    } };
}
/** one mesh out of [geometry, colour, material, matrix], with the attributes the cel shader and its ink hull read */
export function build(list, turn = 0) {
  const N = { position: 3, normal: 3, aColor: 3, aMat: 1 }, D = Object.fromEntries(Object.keys(N).map(k => [k, []]));
  for (const [g0, col, mat, m] of list) { let g = g0.index ? g0.toNonIndexed() : g0; if (m) g.applyMatrix4(m); if (turn) g.rotateY(turn); prep(g, col, mat); for (const k in N) D[k].push(...g.attributes[k].array); }
  const g = new THREE.BufferGeometry(); for (const k in N) g.setAttribute(k, new THREE.Float32BufferAttribute(D[k], N[k])); const n = D.aMat.length;
  // ink hull: corners that share a place move together
  const sum = {}, key = i => [0, 1, 2].map(q => Math.round(D.position[i * 3 + q] * 2e4)).join(), S = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = sum[key(i)] ||= [0, 0, 0]; for (let q = 0; q < 3; q++) s[q] += D.normal[i * 3 + q]; } for (let i = 0; i < n; i++) { const s = sum[key(i)], l = Math.hypot(...s) || 1; for (let q = 0; q < 3; q++) S[i * 3 + q] = s[q] / l; }
  g.setAttribute('aSN', new THREE.BufferAttribute(S, 3)); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aArm', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
/** flat plate cut along an outline of [z, y] points, thinner at the rim */
export const plate = (pts, h, rim = .006) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: h * 2, bevelEnabled: true, bevelThickness: h * .9, bevelSize: rim, bevelOffset: -rim, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -h); g.deleteAttribute('uv'); return g.rotateY(-Math.PI / 2); };
/** round bar through a few points */
export const bar = (pts, r, n = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 5);
export const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
/** w: glowing part for trails. hold: the solid the arms must respect (null: nothing in the hand; arm: worn on the forearm, which then points it). spin: the part that turns. bare: nothing to draw. */
import { kazerehaiProp } from './ato3/kazerehai.js'; // Ato III, I10: the Retalhadora gone black-green (its colours are changed there)
export const PROPS = {
  kazerehai: () => kazerehaiProp(),
  // riot shield of the city guards: a curved blue plate with a slit to look through. Outer face +z, up +y
  shield: () => { const R = .62, A = .92, H = .98, face = (r, h, a, y = 0) => new THREE.CylinderGeometry(r, r, h, 18, 1, true, -a / 2, a).translate(0, y, -R), Z = r => r - R; return { w: { y0: -H / 2, y1: H / 2 }, hold: { lo: 0, hi: 0, r: .02, handle: .02 }, geo: build([
    [face(R, H, A), '#2f6fe0', 5], [new THREE.CylinderGeometry(R - .014, R - .014, H, 18, 1, true, -A / 2, A).scale(-1, 1, 1).translate(0, 0, -R), '#1b2f5c', 5],
    ...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(R, .013, 5, 18, A).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 + A / 2).translate(0, s * H / 2, -R), '#152550', 4], [cyl(.013, .013, H, 6), '#152550', 4, T(s * Math.sin(A / 2) * R, 0, Math.cos(A / 2) * R - R)]]),
    [face(R + .004, .12, .60, .30), '#bfe0ff', 5], [face(R + .005, .012, .64, .365), '#152550', 5], [face(R + .005, .012, .64, .235), '#152550', 5], [face(R + .004, .05, A, -.40), '#1c4bb0', 5],
    [emblem(.150, .012), '#e0202e', 5, T(0, -.08, Z(R) - .004)], [cyl(.016, .016, .20, 6), '#15151b', 4, T(0, 0, -.06)],
  ]) }; },
  // Espada Rubra: a hand shorter than the old long knife, wide, cut from one ruby
  // ---- open world (combat/wild) ----
  // the blue lantern: six sides of blackened iron, thick blue glass, a cold flame that does not waver
  lantern: () => { const I = '#23232b', G = '#24467e', F = '#cfe8ff'; return { w: { y0: -.1, y1: .2 }, hold: { lo: -.1, hi: .2, r: .012, handle: .012 }, geo: build([
    [cyl(.085, .092, .024, 6), I, 4, T(0, -.095, 0)], [cyl(.052, .062, .016, 6), I, 4, T(0, -.114, 0)],
    ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i / 6 * Math.PI * 2; return [[cyl(.0075, .0075, .17, 5), I, 4, T(Math.sin(a) * .078, 0, Math.cos(a) * .078)], [box(.064, .15, .008), G, 4, T(Math.sin(a + Math.PI / 6) * .064, 0, Math.cos(a + Math.PI / 6) * .064, 0, a + Math.PI / 6)]]; }),
    [new THREE.OctahedronGeometry(.030), F, 7, T(0, -.02, 0, 0, 0, 0, [.8, 1.7, .8])], [cyl(.092, .085, .022, 6), I, 4, T(0, .092, 0)], [new THREE.ConeGeometry(.088, .058, 6), I, 4, T(0, .13, 0)], [new THREE.TorusGeometry(.030, .0065, 5, 12), I, 4, T(0, .182, 0)],
  ]) }; },
  // what is made at the fire: a stoppered flask of frost, a squat jar of grave oil with a rag, a bound horn
  frostflask: () => ({ w: { y0: -.07, y1: .11 }, hold: { lo: -.07, hi: .11, r: .03, handle: .03 }, geo: build([[cyl(.042, .048, .10, 8), '#7fb0cc', 4, T(0, -.01, 0)], [new THREE.OctahedronGeometry(.026), '#e4f7ff', 7, T(0, -.01, .03, 0, 0, 0, [.8, 1.4, .6])], [cyl(.020, .038, .035, 8), '#7fb0cc', 4, T(0, .057, 0)], [cyl(.018, .018, .03, 8), '#7a5a3a', 0, T(0, .09, 0)], [new THREE.TorusGeometry(.046, .006, 4, 12), '#4a4f5a', 4, T(0, -.03, 0, Math.PI / 2)]]) }),
  // the healing flask: the same glass, gold inside
  healflask: () => ({ w: { y0: -.07, y1: .11 }, hold: { lo: -.07, hi: .11, r: .03, handle: .03 }, geo: build([[cyl(.042, .048, .10, 8), '#d9a44a', 4, T(0, -.01, 0)], [new THREE.OctahedronGeometry(.026), '#fff0c4', 7, T(0, -.01, .03, 0, 0, 0, [.8, 1.4, .6])], [cyl(.020, .038, .035, 8), '#d9a44a', 4, T(0, .057, 0)], [cyl(.018, .018, .03, 8), '#7a5a3a', 0, T(0, .09, 0)], [new THREE.TorusGeometry(.046, .006, 4, 12), '#4a4f5a', 4, T(0, -.03, 0, Math.PI / 2)]]) }),
  oilflask: () => ({ w: { y0: -.07, y1: .12 }, hold: { lo: -.07, hi: .12, r: .03, handle: .03 }, geo: build([[cyl(.052, .044, .085, 9), '#3a2a24', 0, T(0, -.02, 0)], [cyl(.022, .052, .030, 9), '#3a2a24', 0, T(0, .038, 0)], [cyl(.022, .020, .026, 8), '#cdbd94', 0, T(0, .064, 0)], [new THREE.ConeGeometry(.017, .06, 5), '#9a7a58', 0, T(.006, .10, 0, 0, 0, -.35)], [new THREE.TorusGeometry(.051, .006, 4, 12), '#8a6a48', 0, T(0, -.015, 0, Math.PI / 2)]]) }),
  hornlure: () => ({ w: { y0: -.08, y1: .14 }, hold: { lo: -.08, hi: .14, r: .026, handle: .026 }, geo: build([[new THREE.ConeGeometry(.045, .12, 7), '#3b2b2c', 4, T(0, -.02, 0, Math.PI)], [new THREE.ConeGeometry(.026, .12, 6), '#e6dabb', 4, T(.028, .085, 0, 0, 0, -.55)], [cyl(.047, .047, .022, 7), '#cdbd94', 0, T(0, .038, 0)], [new THREE.TorusGeometry(.046, .006, 4, 10), '#7a3a2a', 0, T(0, .015, 0, Math.PI / 2)]]) }),
  // a spine for a blade: vertebrae that taper to a tooth, a jaw for a guard
  osso: () => ({ w: { y0: .13, y1: .96 }, hold: { lo: -.16, hi: .96, r: .018, handle: .0175 }, geo: build([
    [gem([[.09, .030, .020, .012], [.30, .036, .022, .014], [.55, .034, .018, .012, .010], [.78, .024, .012, .008, .028], [.96, .001, .001, .001, .062]]), '#e6dabb', 4],
    ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const y = .15 + i * .098, k = 1 - i * .10; return [[new THREE.IcosahedronGeometry(.026 * k, 0), '#cdbd94', 0, T(0, y, -.020 + i * i * .0006)], [new THREE.ConeGeometry(.012 * k, .062 * k, 4), '#f2e8cc', 0, T(0, y + .012, -.056 * k + i * i * .0006, -1.95)]]; }),
    [box(.040, .030, .150), '#cdbd94', 0, T(0, .066, 0)], ...[-1, 1].flatMap(s => [[new THREE.ConeGeometry(.016, .105, 5), '#efe4c6', 0, T(0, .104, s * .078, s * .35)], [new THREE.ConeGeometry(.007, .036, 4), '#fff6dc', 0, T(0, .092, s * .040)]]),
    [cyl(.0172, .0165, .19, 8), '#4a3226', 0, T(0, -.05, 0)], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0176, .0030, 5, 8), '#8a6a48', 0, T(0, -.125 + i * .036, 0, Math.PI / 2 + .3)]), [new THREE.IcosahedronGeometry(.029, 1), '#e6dabb', 0, T(0, -.168, 0)], [new THREE.OctahedronGeometry(.010), '#ff3a2a', 7, T(.022, -.166, .012)], [new THREE.OctahedronGeometry(.010), '#ff3a2a', 7, T(-.022, -.166, .012)],
  ]) }),
  // a shard of old ice, clear at the edge, on a silver hilt
  geada: () => ({ w: { y0: .14, y1: 1.12 }, hold: { lo: -.15, hi: 1.12, r: .015, handle: .015 }, geo: build([
    [gem([[.08, .022, .022, .014], [.24, .034, .030, .017], [.50, .022, .022, .013], [.62, .029, .026, .013], [1.12, .001, .001, .001]]), '#9fdcff', 4], [gem([[.10, .007, .007, .0185], [.55, .007, .007, .0170], [.95, .002, .002, .008]]), '#e8fbff', 7],
    ...[[.20, 1, .7], [.34, -1, .9], [.50, 1, .8], [.66, -1, .6]].map(([y, s, k]) => [new THREE.ConeGeometry(.012 * k, .10 * k, 4), '#c8efff', 4, T(0, y, s * .030, s * .55)]),
    [new THREE.TorusGeometry(.044, .007, 6, 14), '#b8c4d8', 4, T(0, .06, 0, Math.PI / 2)], [box(.018, .020, .17), '#b8c4d8', 4, T(0, .06, 0)], [cyl(.014, .014, .17, 8), '#1d2c4a', 0, T(0, -.045, 0)], [new THREE.OctahedronGeometry(.024), '#9fdcff', 7, T(0, -.150, 0, 0, 0, 0, [.8, 1.3, .8])],
  ]) }),
  // two horns on an iron haft, cinders still in the bone
  chifre: () => ({ w: { y0: .34, y1: .66 }, hold: { lo: -.16, hi: .66, r: .018, handle: .018 }, geo: build([
    [cyl(.017, .019, .80, 8), '#2c2730', 4, T(0, .22, 0)], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0195, .0036, 5, 8), '#6a2a1a', 0, T(0, -.12 + i * .05, 0, Math.PI / 2 + .3)]), [box(.056, .13, .066), '#3a323c', 4, T(0, .54, 0)],
    ...[0, 1, 2, 3, 4, 5].map(i => { const u = i / 6, a = -.55 + u * 1.65; return [new THREE.CylinderGeometry(.031 * (1 - u * .85), .038 * (1 - u * .72), .072, 6), i > 3 ? '#ff6a2a' : '#55302a', i > 3 ? 7 : 4, T(0, .54 + .14 * Math.sin(a) - .015, .045 + .20 * u + .012, 1.45 - a * .9)]; }),
    ...[0, 1, 2].map(i => [new THREE.CylinderGeometry(.021 * (1 - i * .3), .027 * (1 - i * .28), .056, 6), i > 1 ? '#ff6a2a' : '#55302a', i > 1 ? 7 : 4, T(0, .545 + i * .018, -.052 - i * .046, -1.35 + i * .2)]), [new THREE.ConeGeometry(.016, .10, 5), '#55302a', 4, T(0, .655, 0)], [new THREE.OctahedronGeometry(.022), '#ff8a3a', 7, T(0, .54, 0, 0, 0, 0, [1.6, 1, 1])],
  ]) }),
  // the samurai's blade: black steel with a violet edge
  noite: () => ({ w: { y0: .10, y1: .98 }, hold: { lo: -.26, hi: .98, r: .015, handle: .0155 }, geo: build([
    [gem([[.06, .017, .015, .0045], [.36, .017, .015, .0045, -.006], [.70, .016, .013, .004, -.020], [.92, .012, .010, .003, -.038], [.98, .001, .001, .001, -.050]]), '#17131f', 4], [gem([[.07, .0205, -.011, .0028], [.36, .0205, -.011, .0028, -.006], [.70, .0190, -.010, .0026, -.020], [.93, .0135, -.007, .002, -.038]]), '#b060ff', 7],
    [cyl(.045, .045, .008, 12), '#8a6a2a', 4, T(0, .050, 0)], ...[0, 1, 2, 3].map(i => [box(.010, .012, .040), '#17131f', 4, T(Math.sin(i * 1.571) * .038, .050, Math.cos(i * 1.571) * .038, 0, i * 1.571)]), [cyl(.0150, .0155, .28, 8), '#120e18', 0, T(0, -.10, 0)], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.OctahedronGeometry(.0125), '#7a3ad0', 0, T(0, .005 - i * .044, 0, 0, 0, 0, [1.35, .9, 1.35])]), [cyl(.018, .017, .018, 8), '#8a6a2a', 4, T(0, -.245, 0)],
  ]) }),
  rubra: () => ({ w: { y0: .15, y1: .87 }, hold: { lo: -.16, hi: .87, r: .016, handle: .0165 }, geo: build([
    [gem([[.075, .030, .026, .010], [.20, .041, .030, .0125], [.36, .035, .032, .012], [.52, .044, .029, .0115], [.68, .037, .026, .010], [.79, .026, .017, .007], [.87, .001, .001, .001]]), '#c4122f', 4],
    [gem([[.09, .009, .007, .0135], [.36, .010, .008, .0135], [.70, .004, .003, .0108]]), '#ff5a6a', 7], // the vein of light inside the stone
    [cyl(.0165, .0155, .185, 8), '#2a1216', 0, T(0, -.045, 0)], ...[0, 1, 2, 3].map(i => [new THREE.TorusGeometry(.0168, .0032, 5, 8), '#8d1a2a', 0, T(0, -.115 + i * .042, 0, Math.PI / 2 + .35)]),
    [box(.030, .024, .120), '#3a2f38', 4, T(0, .056, 0)], [new THREE.ConeGeometry(.017, .085, 4), '#3a2f38', 4, T(0, .078, .078, .95)], [new THREE.ConeGeometry(.017, .070, 4), '#3a2f38', 4, T(0, .040, -.074, -2.1)],
    [new THREE.OctahedronGeometry(.0165), '#ff3048', 7, T(.014, .057, 0, 0, 0, 0, [.7, 1, 1])], [new THREE.OctahedronGeometry(.0165), '#ff3048', 7, T(-.014, .057, 0, 0, 0, 0, [.7, 1, 1])], [new THREE.OctahedronGeometry(.024), '#c4122f', 4, T(0, -.158, 0, 0, 0, 0, [.8, 1.2, .8])],
  ]) }),
  // Denkirehai, of the Rehai series: a long, thin odachi of blue steel with veins of yellow lightning, a small gold guard, a long grip of yellow cord laced over blue
  denkirehai: () => { const S = '#7fa6dc', D = '#34527e', Y = '#ffd83a', H = '#fff6b0', G = '#d8ac44', C = '#e8a91e', B = '#3f78c8';
    const rows = [[.08, .017, .015, .0046, 0], [.40, .016, .015, .0042, -.010], [.75, .016, .014, .0038, -.020], [1.05, .016, .013, .0032, -.016], [1.24, .014, .011, .0026, .002], [1.36, .001, .001, .0005, .030]];
    const at = y => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], u = (y - a[0]) / (b[0] - a[0]); return [a[3] + (b[3] - a[3]) * u, a[4] + (b[4] - a[4]) * u]; };
    // the veins run over both faces of the blade, forking on the way up
    const vein = (pts, r, col) => [-1, 1].map(s => [bar(pts.map(([y, z]) => { const [h, c] = at(y); return [s * (h + .0006), y, c + z]; }), r, pts.length * 3), col, 7]);
    return { w: { y0: .16, y1: 1.36 }, hold: { lo: -.36, hi: 1.36, r: .015, handle: .0155 }, geo: build([
      [gem(rows), S, 4], [bar(rows.map(r => [0, r[0], r[4] - r[2] + .001]), .0038, 30), D, 4],
      ...vein([[.09, .000], [.16, .006], [.22, -.004], [.31, .002], [.37, -.008], [.47, -.005], [.55, -.016], [.66, -.012], [.74, -.022]], .0017, Y), ...vein([[.22, -.004], [.29, .010], [.36, .008], [.44, .012]], .0011, H), ...vein([[.47, -.005], [.56, .004], [.63, -.001], [.72, .000]], .0010, Y),
      ...vein([[.74, -.022], [.84, -.014], [.93, -.022], [1.02, -.014], [1.12, -.012]], .0010, H),
      [cyl(.013, .015, .045, 10), G, 4, T(0, .085, 0, 0, 0, 0, [.8, 1, 1.25])], [cyl(.036, .036, .009, 20), G, 4, T(0, .056, 0, 0, 0, 0, [.8, 1, 1.15])], [new THREE.TorusGeometry(.036, .0042, 6, 20), '#f0d48a', 4, T(0, .056, 0, Math.PI / 2, 0, 0, [.8, 1.15, 1])],
      [cyl(.0150, .0145, .43, 10), B, 0, T(0, -.165, 0, 0, 0, 0, [.95, 1, 1.2])], ...Array.from({ length: 11 }, (_, i) => [-1, 1].map(s => [new THREE.TorusGeometry(.0158, .0033, 5, 10), C, 0, T(0, .025 - i * .038, 0, Math.PI / 2 + s * .48, 0, 0, [1, 1.25, 1])])).flat(),
      [cyl(.019, .017, .032, 10), G, 4, T(0, -.392, 0, 0, 0, 0, [.95, 1, 1.2])],
    ]) }; },
  // Katana Caçadora: an old hunting katana. Golden steel with the curve, ridge, temper line and point of a true one, rust in its hollows; round pierced guard, diamond-wrapped grip
  cacadora: () => { const G = '#c89b38', H = '#f6e2a0', Y = '#8f6a22', R = '#94461f', K = '#54240f', D = '#2a1d18', W = '#d9cdb0', I = '#4d3a26', E = .030, B = .022;
    const sori = y => -.105 * Math.max(0, (y - .08) / 1.0) ** 1.8, rows = [.08, .22, .36, .50, .64, .78, .90, .985].map(y => [y, E - (y - .08) * .006, B - (y - .08) * .004, .0085 - (y - .08) * .003, sori(y)]);
    rows.push([1.035, .019, .013, .0050, sori(1.035)], [1.07, .006, .006, .0030, sori(1.07) - .004], [1.092, -.006, .008, .0006, sori(1.092) - .006]); // kissaki
    const on = blade(rows), z = (y, k) => on.edge(y) + (on.ridge(y) - on.edge(y)) * k, span = (y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => y0 + (y1 - y0) * i / n);
    return { w: { y0: .14, y1: 1.08 }, hold: { lo: -.29, hi: 1.08, r: .017, handle: .017 }, geo: build([
      [gem(rows), G, 4],
      [on.paint(span(.095, .985, 46), y => z(y, .02), y => z(y, .46 + .20 * Math.sin(y * 62) + .08 * Math.sin(y * 171))), H, 4], // hamon: the wavy temper line
      [on.paint(span(.10, .99, 14), y => on.ridge(y) - .0016, y => on.ridge(y) + .0016), Y, 4], [on.paint([.982, .990], y => on.edge(y), y => on.back(y)), Y, 4], // shinogi and yokote
      // rust: ragged blotches in the flat behind the ridge, a few reaching the back
      ...[[.13, .07, .5, R], [.19, .04, .8, K], [.33, .09, .35, R], [.47, .05, .7, K], [.52, .10, .3, R], [.69, .06, .65, R], [.78, .04, .9, K], [.86, .07, .4, R]].map(([y0, l, k, c]) => [on.paint(span(y0, y0 + l, 6), (y, i) => on.ridge(y) - .002 - (on.ridge(y) - on.back(y)) * k * Math.sin(Math.PI * i / 6) * (i % 2 ? .6 : 1), y => on.ridge(y) - .001, .0016), c, 0]),
      // habaki, the two washers and the pierced round guard
      [box(.020, .052, .056), '#e0b650', 4, T(0, .092, .004)], [cyl(.031, .031, .005, 14), '#b98d2e', 4, T(0, .064, 0, 0, 0, 0, [.8, 1, 1])], [cyl(.031, .031, .005, 14), '#b98d2e', 4, T(0, .040, 0, 0, 0, 0, [.8, 1, 1])],
      [new THREE.TorusGeometry(.060, .0085, 6, 24), I, 4, T(0, .052, 0, Math.PI / 2, 0, 0, [.82, 1, 1])], [cyl(.026, .026, .011, 14), I, 4, T(0, .052, 0, 0, 0, 0, [.82, 1, 1])], ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return [box(.011, .010, .044), I, 4, T(Math.sin(a) * .033, .052, Math.cos(a) * .040, 0, a)]; }),
      ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2; return [new THREE.SphereGeometry(.0085, 7, 5), R, 0, T(Math.sin(a) * .049, .052, Math.cos(a) * .060, 0, 0, 0, [1, .75, 1])]; }),
      // grip: ray skin under a braid crossed into diamonds, collar and butt cap
      [cyl(.0152, .0160, .262, 10), W, 0, T(0, -.103, 0, 0, 0, 0, [.82, 1, 1.18])],
      ...Array.from({ length: 7 }, (_, i) => [-1, 1].map(k => [new THREE.TorusGeometry(.0165, .0042, 4, 12), D, 0, T(0, -.212 + i * .036, 0, Math.PI / 2 + k * .62, 0, 0, [.84, 1.20, 1])])).flat(),
      ...[-1, 1].map(s => [new THREE.OctahedronGeometry(.009), '#d8aa3e', 4, T(s * .0150, -.085 + s * .03, 0, 0, 0, 0, [.5, 1.7, .9])]),
      [cyl(.0185, .0180, .026, 10), I, 4, T(0, .024, 0, 0, 0, 0, [.82, 1, 1.18])], [cyl(.0180, .0150, .032, 10), I, 4, T(0, -.248, 0, 0, 0, 0, [.82, 1, 1.18])],
      // the faded red cord with its tassel
      [bar([[0, -.255, .006], [.012, -.295, .026], [.006, -.335, .022]], .0042), '#96242c', 0], [new THREE.ConeGeometry(.014, .062, 7), '#96242c', 0, T(.006, -.368, .022)], [new THREE.SphereGeometry(.0085, 7, 5), '#d8aa3e', 4, T(.006, -.336, .022)],
    ]) }; },
  // Espada Saqueadora: a raider's great sword. A slab of dark steel wider than the hand is long, hooks above a bare ricasso, teeth on its back, a green channel of runes and two strands of that light coiling round it
  saqueadora: () => { const I = '#5b6762', L = '#b9c8c0', D = '#242b29', C = '#10201a', E = '#4fdc7e', Br = '#8a7440';
    // [y, edge, back, half thickness, lean]
    const rows = [[.13, .048, .048, .019], [.30, .050, .050, .019], [.36, .098, .090, .022], [.55, .092, .088, .022], [.80, .106, .096, .021], [.98, .128, .104, .020], [1.09, .112, .100, .016], [1.19, .070, .066, .011, .014], [1.30, .001, .001, .001, .034]];
    const on = blade(rows), span = (y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => y0 + (y1 - y0) * i / n), strand = turn => bar(Array.from({ length: 46 }, (_, i) => { const t = i / 45, a = t * Math.PI * 5 + turn, y = .20 + t * 1.04, w = 1 - .55 * t * t; return [Math.sin(a) * .050 * w, y, Math.cos(a) * .150 * w]; }), .0019, 120);
    return { w: { y0: .24, y1: 1.28 }, hold: { lo: -.42, hi: 1.28, r: .024, handle: .019 }, geo: build([
      [gem(rows), I, 4],
      // ground edges, bright along both sides
      [on.paint(span(.36, 1.29, 30), y => on.edge(y) - .030 * Math.min(1, (1.30 - y) * 5), y => on.edge(y) - .001, .0026), L, 4], [on.paint(span(.36, 1.29, 30), y => on.back(y) + .001, y => on.back(y) + .022 * Math.min(1, (1.30 - y) * 5), .0026), L, 4],
      // the channel and the runes burning in it
      [on.paint(span(.40, 1.08, 10), () => -.022, () => .022), C, 0],
      ...[.46, .58, .70, .82, .94].flatMap((y, i) => [-1, 1].flatMap(s => { const x = s * (on.depth(y, 0) + .0028), r = (dy, z, tilt, len) => [box(.0016, len, .0065), E, 7, T(x, y + dy, z, tilt)]; return [r(0, 0, 0, .070), r(.016, i % 2 ? .010 : -.010, i % 2 ? .9 : -.9, .030), r(-.018, i % 2 ? -.009 : .009, i % 2 ? .9 : -.9, .028)]; })),
      // notches and teeth: bites out of the edge, a saw on the back
      ...[.50, .77, .93].map((y, i) => [on.paint([y - .022, y, y + .016], (v, k) => on.edge(v) - (k === 1 ? .034 - i * .004 : .001), v => on.edge(v), .0022), D, 0]),
      ...[.44, .53, .62, .71].map(y => [new THREE.ConeGeometry(.020, .085, 4), D, 4, T(0, y + .02, -on.width(y) - .020, -1.05, 0, 0, [.45, 1, 1])]),
      // hooks over the ricasso, leather on it, the guard with its two horns and the eye
      ...[-1, 1].map(s => [plate([[s * .046, .315], [s * .150, .385], [s * .128, .300], [s * .046, .262]], .010, .004), D, 4]),
      [box(.046, .150, .104), '#3b2818', 0, T(0, .215, 0)], ...[.165, .205, .245, .280].map(y => [box(.050, .012, .110), '#20150c', 0, T(0, y, 0, .25)]),
      [box(.062, .056, .150), D, 4, T(0, .115, 0)], ...[-1, 1].flatMap(s => [[bar([[0, .115, s * .06], [0, .095, s * .14], [0, .130, s * .205], [0, .195, s * .225]], .020), D, 4], [new THREE.ConeGeometry(.020, .075, 6), L, 4, T(0, .232, s * .230, s * .12)], [new THREE.TorusGeometry(.024, .0065, 6, 14), Br, 4, T(0, .100, s * .130, 0, Math.PI / 2)]]),
      [new THREE.OctahedronGeometry(.036), E, 7, T(0, .115, 0, 0, 0, 0, [1.35, 1, 1])], [new THREE.TorusGeometry(.040, .0085, 6, 8), Br, 4, T(0, .115, 0, 0, Math.PI / 2)],
      // the long two-fisted grip and the ringed pommel
      [cyl(.0195, .0205, .44, 10), '#3a2417', 0, T(0, -.135, 0)], ...Array.from({ length: 11 }, (_, i) => [-1, 1].map(k => [new THREE.TorusGeometry(.0208, .0034, 4, 10), '#1c110a', 0, T(0, -.325 + i * .037, 0, Math.PI / 2 + k * .48)])).flat(),
      [cyl(.028, .028, .020, 10), Br, 4, T(0, .082, 0)], [cyl(.031, .024, .040, 8), D, 4, T(0, -.372, 0)], [new THREE.TorusGeometry(.040, .0095, 6, 18), D, 4, T(0, -.428, 0, 0, Math.PI / 2)], [new THREE.OctahedronGeometry(.018), E, 7, T(0, -.428, 0)],
      [strand(0), E, 7], [strand(Math.PI), E, 7],
    ], 1.25) }; }, // turned in the fist, so that the breadth of the blade is what is seen
  // Rapieira: slim blade that leans back near the point, a basket of steel ribs round the hand, an eagle under a crown
  rapier: () => { const S = '#b9c0d0', D = '#7d8496', rib = a => [[Math.sin(a) * .012, .082, Math.cos(a) * .016], [Math.sin(a) * .050, .058, .006 + Math.cos(a) * .056], [Math.sin(a) * .060, .005, .010 + Math.cos(a) * .062], [Math.sin(a) * .040, -.052, .014 + Math.cos(a) * .046], [Math.sin(a) * .010, -.088, .016 + Math.cos(a) * .012]]; return { w: { y0: .16, y1: 1.0 }, hold: { lo: -.15, hi: 1.0, r: .014, handle: .0145 }, geo: build([
    [gem([[.080, .0125, .0110, .0050, 0], [.30, .0120, .0105, .0046, .002], [.55, .0112, .0098, .0042, .002], [.76, .0106, .0092, .0038, -.004], [.90, .0104, .0088, .0032, -.016], [.965, .0080, .0060, .0022, -.027], [1.0, .001, .001, .0006, -.036]]), '#dfe5f2', 4], [gem([[.085, .0022, .0022, .0060, .001], [.42, .0018, .0018, .0054, .003], [.62, .0008, .0008, .0044, .001]]), D, 4],
    [cyl(.0145, .0135, .165, 8), '#15161d', 0, T(0, -.012, 0)], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0146, .0020, 4, 8), D, 4, T(0, -.078 + i * .030, 0, Math.PI / 2 + .45)]),
    ...[-1.75, -1.05, -.40, .40, 1.05, 1.75].map(a => [bar(rib(a), .0034), S, 4]), [new THREE.TorusGeometry(.058, .0032, 5, 16, 3.5), S, 4, T(0, .004, .010, Math.PI / 2, 0, -.18)], [new THREE.TorusGeometry(.047, .0030, 5, 16, 3.5), S, 4, T(0, -.040, .014, Math.PI / 2, 0, -.18)], [new THREE.TorusGeometry(.021, .0046, 5, 12), S, 4, T(0, .080, 0, Math.PI / 2)], [box(.012, .012, .092), S, 4, T(0, .078, -.004)], [new THREE.SphereGeometry(.008, 7, 5), S, 4, T(0, .078, -.052)],
    // the eagle: head, brow, beak, ruff, then the crown
    [cyl(.0165, .0135, .022, 8), S, 4, T(0, -.100, 0)], [new THREE.SphereGeometry(.0185, 9, 7), S, 4, T(0, -.124, 0, 0, 0, 0, [.86, 1.1, 1])], [new THREE.ConeGeometry(.0085, .026, 5), D, 4, T(0, -.127, .024, 1.85)], [box(.026, .005, .016), D, 4, T(0, -.131, .010, .3)], ...[-1, 1].map(s => [new THREE.ConeGeometry(.007, .024, 4), D, 4, T(s * .011, -.113, -.012, -2.5)]),
    [cyl(.0135, .0165, .010, 10), S, 4, T(0, -.146, 0)], [new THREE.SphereGeometry(.0165, 8, 6), D, 4, T(0, -.154, 0, 0, 0, 0, [1, .55, 1])], ...[0, 1, 2, 3, 4].map(i => [new THREE.ConeGeometry(.0045, .014, 4), S, 4, T(Math.sin(i * 1.257) * .015, -.156, Math.cos(i * 1.257) * .015, Math.PI)]), [new THREE.SphereGeometry(.0052, 6, 5), S, 4, T(0, -.168, 0)],
  ]) }; },
  // Machadinha: one dark haft, a bearded head with two horns, blood on the steel, a spike behind
  hatchet: () => ({ w: { y0: .22, y1: .47 }, hold: { lo: -.17, hi: .42, r: .017, handle: .0165 }, geo: build([
    [cyl(.0165, .0175, .25, 8), '#17141a', 0, T(0, -.040, 0, 0, 0, 0, [.82, 1, 1.12])], [cyl(.0215, .0185, .028, 8), '#0f0d11', 0, T(0, -.168, .002, 0, 0, 0, [.85, 1, 1.2])], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0176, .0028, 4, 8), '#2c2730', 0, T(0, -.120 + i * .036, 0, Math.PI / 2, 0, 0, [.84, 1.14, 1])]),
    [plate([[-.015, .07], [.018, .07], [.015, .20], [.019, .30], [.022, .40], [-.018, .40], [-.016, .30], [-.012, .20]], .0085, .003), '#2a2930', 4], ...[.115, .165, .215].map(y => [box(.0195, .016, .009), '#0d0c10', 0, T(0, y, .001)]),
    [plate([[-.020, .405], [.016, .425], [.052, .432], [.074, .478], [.108, .438], [.130, .385], [.137, .330], [.130, .275], [.110, .222], [.092, .254], [.070, .288], [.040, .303], [.018, .300], [-.018, .312]], .0072, .007), '#8e1220', 4],
    [plate([[.074, .480], [.108, .440], [.131, .385], [.139, .330], [.131, .273], [.110, .220], [.106, .252], [.116, .290], [.120, .332], [.113, .378], [.096, .420]], .0040, .0035), '#d7dbe6', 4], // the ground edge
    [new THREE.ConeGeometry(.017, .088, 4), '#5d1019', 4, T(0, .358, -.058, -Math.PI / 2 - .12, 0, 0, [.55, 1, 1.15])], [box(.020, .034, .030), '#3a343d', 4, T(0, .360, -.006)], [cyl(.0052, .0052, .024, 6), '#aab0be', 4, T(0, .330, .004, 0, 0, Math.PI / 2)], [cyl(.0052, .0052, .024, 6), '#aab0be', 4, T(0, .385, .004, 0, 0, Math.PI / 2)],
  ]) }),
  // Perfuradora de Montanhas: a bell of dark steel swallows hand and forearm, and a long cone of steps turns in front of it. y = 0 is the wrist.
  drill: () => { const B = '#4a3732', K = '#2c2224', S = '#a9b1c4', N = 12, y0 = .165, y1 = 1.16, R = .090, r = t => R * (1 - t) ** 1.06 + .0015, y = t => y0 + (y1 - y0) * t; return { w: { y0: .22, y1: 1.16 }, hold: { lo: -.20, hi: 1.12, r: .035, handle: .016, arm: 1 }, geo: build([
    [lathe([[.047, -.215], [.058, -.212], [.060, -.190], [.053, -.184], [.055, -.100], [.066, -.088], [.074, -.060], [.100, -.018], [.114, .030], [.116, .072], [.106, .100], [.122, .104], [.124, .138], [.112, .146], [.060, .148], [.001, .148]]), B, 4], [lathe([[.118, .110], [.127, .112], [.127, .130], [.118, .132]]), K, 4], [lathe([[.0545, -.150], [.0590, -.149], [.0590, -.132], [.0545, -.131]]), K, 4],
    ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + .6; return [cyl(.0075, .0075, .125, 6), K, 4, T(Math.sin(a) * .066, -.135, Math.cos(a) * .066)]; }), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return [cyl(.0085, .0085, .010, 6), '#b08a4a', 4, T(Math.sin(a) * .117, .050, Math.cos(a) * .117, Math.PI / 2, 0, -a)]; }), [new THREE.TorusGeometry(.104, .0045, 5, 24), '#7fc4ff', 7, T(0, .150, 0, Math.PI / 2)],
  ]), spin: build([
    // steps: every segment starts a little wider than the last one ended, so the turning shows
    ...Array.from({ length: N }, (_, i) => { const a = i / N, b = (i + 1) / N; return [new THREE.CylinderGeometry(r(b) * (i === N - 1 ? .1 : 1), r(a), y(b) - y(a), 14), S, 4, T(0, (y(a) + y(b)) / 2, 0, i % 2 ? .012 : -.012)]; }), ...Array.from({ length: N - 1 }, (_, i) => { const a = (i + 1) / N; return [new THREE.CylinderGeometry(r(a) + .0035, r(a) + .006, .012, 14), i % 3 ? '#8b92a6' : '#5c6275', 4, T(0, y(a), 0, .10)]; }),
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 73 }, (_, i) => { const t = i / 72 * .94, a = t * Math.PI * 10; return new THREE.Vector3(Math.sin(a) * (r(t) + .002), y(t), Math.cos(a) * (r(t) + .002)); })), 150, .0058, 4), '#6d7488', 4],
  ]) }; },
  // Akademia's possessed: a harvest scythe on a black haft, its edge stained violet
  scythe: () => ({ w: { y0: .80, y1: 1.16 }, hold: { lo: -.50, hi: 1.10, r: .018, handle: .017 }, geo: build([
    [cyl(.0165, .0185, 1.66, 8), '#2a1f24', 0, T(0, .30, 0)], [new THREE.ConeGeometry(.024, .07, 6), '#4a4a58', 4, T(0, -.565, 0, Math.PI)], ...[-.06, -.02, .02, .42, .46].map(y => [new THREE.TorusGeometry(.0185, .004, 4, 8), '#57305e', 0, T(0, y, 0, Math.PI / 2)]), [cyl(.030, .026, .11, 8), '#4a4a58', 4, T(0, 1.09, 0)],
    [plate([[-.02, 1.07], [.02, 1.16], [.14, 1.21], [.30, 1.20], [.45, 1.11], [.55, .95], [.58, .80], [.49, .93], [.37, 1.03], [.24, 1.075], [.10, 1.07]], .007, .006), '#4b4658', 4],
    [plate([[.58, .80], [.49, .93], [.37, 1.03], [.24, 1.075], [.10, 1.07], [.10, 1.045], [.245, 1.045], [.355, 1.005], [.47, .90]], .004, .003), '#c98cff', 7], [new THREE.ConeGeometry(.02, .12, 4), '#4b4658', 4, T(0, 1.14, -.085, -Math.PI / 2 - .2)],
  ]) }),
  // the lance: ash haft, a long leaf of iron and a torn violet pennant
  pike: () => ({ w: { y0: 1.02, y1: 1.50 }, hold: { lo: -.62, hi: 1.45, r: .016, handle: .0155 }, geo: build([
    [cyl(.0145, .0165, 1.80, 8), '#5a4232', 0, T(0, .28, 0)], [new THREE.ConeGeometry(.02, .09, 6), '#4a4a58', 4, T(0, -.665, 0, Math.PI)], [cyl(.022, .019, .12, 8), '#4a4a58', 4, T(0, 1.17, 0)],
    [gem([[1.21, .018, .018, .010], [1.30, .058, .058, .012], [1.44, .034, .034, .009], [1.56, .001, .001, .001]]), '#cfd2e0', 4], [gem([[1.23, .004, .004, .0128], [1.44, .007, .007, .0118], [1.52, .001, .001, .004]]), '#c98cff', 7],
    [plate([[0, 1.14], [.10, 1.11], [.19, 1.14], [.15, 1.06], [.22, .98], [.11, 1.0], [0, 1.02]], .002, .001), '#5a2470', 0],
  ]) }),
  // the hooded ones' sword: black steel, one green vein, a hilt like a snake's head
  nightblade: () => ({ w: { y0: .16, y1: .98 }, hold: { lo: -.18, hi: .98, r: .016, handle: .016 }, geo: build([
    [gem([[.075, .030, .030, .009], [.30, .026, .026, .009], [.52, .036, .034, .009], [.78, .028, .028, .008], [.90, .018, .018, .006], [1.02, .001, .001, .001]]), '#16121c', 4], [gem([[.10, .004, .004, .0102], [.50, .005, .005, .0102], [.82, .002, .002, .0086]]), '#2dff88', 7],
    [cyl(.0155, .015, .20, 8), '#0d0b12', 0, T(0, -.045, 0)], [box(.028, .022, .150), '#8f7a3a', 4, T(0, .060, 0)], [new THREE.ConeGeometry(.012, .06, 5), '#8f7a3a', 4, T(0, .085, .085, .7)], [new THREE.ConeGeometry(.012, .06, 5), '#8f7a3a', 4, T(0, .085, -.085, -.7)], [new THREE.SphereGeometry(.022, 9, 7), '#8f7a3a', 4, T(0, -.165, 0, 0, 0, 0, [.8, 1.25, 1])], [new THREE.OctahedronGeometry(.008), '#2dff88', 7, T(.016, -.162, .008)], [new THREE.OctahedronGeometry(.008), '#2dff88', 7, T(-.016, -.162, .008)],
  ]) }),
  // the dagger Azazel gave to Gadreel: short black steel with a serrated back and a seam of violet light, a guard of two horns and an amber eye at the cross
  gadreelblade: () => ({ w: { y0: .12, y1: .54 }, hold: { lo: -.14, hi: .54, r: .016, handle: .016 }, geo: build([
    [gem([[.070, .030, .028, .011], [.18, .046, .034, .012], [.27, .042, .058, .011], [.29, .044, .032, .011], [.38, .048, .040, .010], [.48, .030, .030, .007], [.56, -.006, .006, .001]]), '#19121f', 4],
    [gem([[.085, .006, .006, .0132], [.30, .006, .006, .0122], [.46, .002, .002, .0090]]), '#b050ff', 7], [cyl(.0155, .0148, .165, 8), '#1c0c10', 0, T(0, -.030, 0)], ...[0, 1, 2].map(i => [new THREE.TorusGeometry(.0160, .0030, 5, 8), '#5a1a70', 0, T(0, -.085 + i * .044, 0, Math.PI / 2 + .35)]),
    [box(.030, .028, .075), '#3a2a34', 4, T(0, .056, 0)], ...[-1, 1].map(s => [new THREE.ConeGeometry(.018, .095, 5), '#3a2a34', 4, T(0, .082, s * .068, s * .85)]),
    [new THREE.SphereGeometry(.016, 10, 8), '#ffb020', 7, T(0, .057, 0, 0, 0, 0, [1.15, 1, 1])], [new THREE.OctahedronGeometry(.020), '#3a2a34', 4, T(0, -.125, 0)],
  ]) }),
  // the short dagger Mikhail spins with: a leaf of bright steel, a straight guard, a wrapped grip
  adaga: () => ({ w: { y0: .08, y1: .42 }, hold: { lo: -.12, hi: .42, r: .015, handle: .015 }, geo: build([
    [gem([[.065, .022, .022, .008], [.16, .030, .030, .008], [.30, .024, .024, .007], [.43, .001, .001, .001]]), '#c9d2de', 4], [gem([[.08, .003, .003, .0092], [.28, .003, .003, .0082]]), '#7fe8d8', 7],
    [cyl(.0145, .014, .13, 8), '#2a1c16', 0, T(0, -.015, 0)], [box(.026, .018, .10), '#8f7a3a', 4, T(0, .056, 0)], [new THREE.SphereGeometry(.018, 8, 6), '#8f7a3a', 4, T(0, -.090, 0)],
  ]) }),
  /** empty hands */
  bare: () => ({ bare: 1, w: { y0: 0, y1: .1 }, hold: null, geo: new THREE.BufferGeometry() }),
  // Marreta: a long hickory haft, a block of forged iron banded at both faces
  maul: () => ({ w: { y0: .34, y1: .80 }, hold: { lo: -.38, hi: .74, r: .022, handle: .018 }, geo: build([
    [cyl(.0185, .021, 1.06, 8), '#6d4023', 0, T(0, .16, 0)], [cyl(.026, .023, .04, 8), '#2a2226', 0, T(0, -.385, 0)], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.TorusGeometry(.0215, .0034, 4, 8), '#2c2224', 0, T(0, -.32 + i * .034, 0, Math.PI / 2 + .3)]),
    [box(.125, .135, .25), '#3f4553', 4, T(0, .70, 0)], ...[-1, 1].flatMap(s => [[box(.140, .150, .035), '#262a34', 4, T(0, .70, s * .105)], [box(.108, .116, .030), '#8b92a6', 4, T(0, .70, s * .135)]]), [cyl(.030, .030, .09, 8), '#262a34', 4, T(0, .61, 0)], [box(.135, .022, .055), '#c9a24e', 4, T(0, .70, 0)],
  ]) }),
  // Corda com gancho: three flukes of steel on a short shank, a few turns of rope in the hand
  hook: () => { const S = '#a9b1c4', R = '#b59a6a'; return { w: { y0: .1, y1: .26 }, hold: { lo: -.05, hi: .26, r: .016, handle: .016 }, geo: build([
    [cyl(.010, .012, .20, 6), '#4a5162', 4, T(0, .12, 0)], [new THREE.TorusGeometry(.020, .005, 5, 10), '#4a5162', 4, T(0, .012, 0)], [new THREE.ConeGeometry(.016, .05, 6), S, 4, T(0, .245, 0)],
    ...[0, 1, 2].flatMap(i => { const a = i * Math.PI * 2 / 3, x = Math.sin(a), z = Math.cos(a); return [[bar([[0, .215, 0], [x * .05, .235, z * .05], [x * .095, .19, z * .095], [x * .090, .135, z * .090]], .0075), S, 4]]; }),
    ...[0, 1, 2].map(i => [new THREE.TorusGeometry(.034 + i * .004, .0055, 5, 14), R, 0, T(0, -.03 - i * .008, 0, Math.PI / 2 + i * .12, i * .1)]),
  ]) }; },
  // Picareta: short haft, a curved head with a long point ahead and an adze behind
  picareta: () => ({ w: { y0: .24, y1: .46 }, hold: { lo: -.16, hi: .46, r: .018, handle: .0165 }, geo: build([
    [cyl(.0165, .019, .58, 8), '#6d4023', 0, T(0, .12, 0)], ...[0, 1, 2, 3].map(i => [new THREE.TorusGeometry(.0188, .003, 4, 8), '#2a2226', 0, T(0, -.12 + i * .032, 0, Math.PI / 2)]),
    [box(.038, .055, .070), '#262a34', 4, T(0, .395, 0)], [bar([[0, .40, .02], [0, .408, .11], [0, .375, .19], [0, .325, .245]], .0135), '#4a5162', 4], [new THREE.ConeGeometry(.0135, .07, 5), '#d7dbe6', 4, T(0, .297, .266, 2.55)],
    [bar([[0, .40, -.02], [0, .404, -.09], [0, .378, -.145]], .0145), '#4a5162', 4], [box(.052, .016, .055), '#8b92a6', 4, T(0, .368, -.165, -.55)],
  ]) }),
  // Retalhadora de Nuvens: a curved steel back, a jade edge scalloped like clouds, a golden dragon that bites the blade, scales on the grip
  retalhadora: () => { const G = '#d8b25a', D = '#8a6a2e', J = '#7fe6da', W = '#d9fff8', P = '#6b3358', curl = (x, y, z, r, c, m = 4, a = 0) => [new THREE.TorusGeometry(r, r * .34, 5, 12, 4.6), c, m, T(x, y, z, 0, Math.PI / 2, a)], puff = (y, z, r) => [new THREE.SphereGeometry(r * 1.25, 9, 7), G, 4, T(0, y, z * 1.4, 0, 0, 0, [.8, 1, 1])]; const W1 = T(0, 0, 0, 0, 0, 0, [1, 1, 2]); return { w: { y0: .16, y1: 1.02 }, hold: { lo: -.27, hi: 1.02, r: .017, handle: .017 }, geo: build([
    [gem([[.09, .022, .020, .0058, 0], [.35, .022, .019, .0054, -.004], [.62, .022, .018, .0050, -.006], [.84, .024, .017, .0042, .002], [.95, .022, .014, .0032, .018], [1.02, .001, .001, .0006, .044]]), '#9aa3ac', 4, W1],
    [gem([[.09, .020, .006, .0070, .006], [.35, .019, .006, .0066, .004], [.62, .018, .006, .0062, .002], [.84, .020, .006, .0052, .010], [.95, .017, .006, .0040, .028]]), J, 7, W1],
    ...Array.from({ length: 11 }, (_, i) => { const y = .15 + i * .072, z = [.012, .009, .007, .007, .006, .007, .008, .011, .015, .020, .029][i]; return [new THREE.TorusGeometry(.027, .0062, 5, 14, 4.6), W, 7, T(0, y, z * 2, 0, Math.PI / 2, i % 2 ? .3 : -.2)]; }),
    [cyl(.0165, .0165, .25, 8), P, 0, T(0, -.085, 0, 0, 0, 0, [.85, 1, 1.1])], ...Array.from({ length: 9 }, (_, i) => [new THREE.TorusGeometry(.0172, .0028, 4, 8), '#a2587f', 0, T(0, -.195 + i * .026, 0, Math.PI / 2 + (i % 2 ? .4 : -.4))]), ...[-.175, -.095, -.015].flatMap((y, i) => [curl(i % 2 ? .016 : -.016, y, 0, .019, G), curl(0, y + .032, i % 2 ? -.02 : .02, .016, G, 4, 2)]),
    [new THREE.SphereGeometry(.027, 10, 8), G, 4, T(0, -.232, 0, 0, 0, 0, [.9, 1, 1])], curl(.026, -.232, 0, .014, D), curl(-.026, -.232, 0, .014, D),
    // the dragon: skull, jaws around the root of the blade, horns, eyes, the clouds it breathes
    puff(.058, 0, .034), puff(.040, -.030, .026), puff(.040, .030, .024), puff(.080, -.028, .022), [new THREE.ConeGeometry(.018, .085, 6), G, 4, T(0, .122, -.030, .12)], [new THREE.ConeGeometry(.014, .070, 6), G, 4, T(0, .105, .034, -.35)], [new THREE.ConeGeometry(.009, .052, 5), D, 4, T(0, .070, -.064, -1.1)], [new THREE.ConeGeometry(.007, .040, 5), D, 4, T(0, .120, .058, .9)],
    ...[-1, 1].flatMap(s => [[new THREE.SphereGeometry(.0075, 7, 5), J, 7, T(s * .026, .072, -.012)], curl(s * .029, .045, .012, .017, D), curl(s * .027, .060, -.034, .012, D, 4, 2)]),
  ]) }; },
  // Starcutter: black steel hilt with a ringed pommel and hanging chains, forked guard, a blade of white-blue energy torn near its root
  starcutter: () => { const K = '#1d2030', S = '#3b4054', B = '#3f9dff', W = '#eaf7ff', link = (x, y, z, i) => [new THREE.TorusGeometry(.011, .0026, 4, 8), '#8b92a6', 4, T(x, y, z, 0, i % 2 ? Math.PI / 2 : 0, .2)]; const W1 = T(0, 0, 0, 0, 0, 0, [1, 1, 1.5]); return { w: { y0: .16, y1: 1.08 }, hold: { lo: -.30, hi: 1.08, r: .018, handle: .017 }, geo: build([
    [plate([[-.022, .10], [.026, .10], [.030, .17], [.052, .20], [.030, .23], [.046, .29], [.022, .34], [.022, .92], [.014, 1.02], [-.006, 1.085], [-.022, 1.0], [-.022, .36], [-.040, .31], [-.020, .27], [-.030, .20], [-.022, .17]], .0050, .004), B, 7, W1],
    [plate([[-.011, .11], [.013, .11], [.016, .22], [.011, .40], [.010, .92], [-.002, 1.04], [-.011, .95], [-.012, .24]], .0070, .002), W, 7, W1],
    [cyl(.017, .018, .27, 8), K, 0, T(0, -.085, 0, 0, 0, 0, [.85, 1, 1.1])], ...Array.from({ length: 7 }, (_, i) => [new THREE.OctahedronGeometry(.009), S, 4, T(.0165, -.19 + i * .034, 0, 0, 0, 0, [.5, 1, 1])]), ...Array.from({ length: 7 }, (_, i) => [new THREE.OctahedronGeometry(.009), S, 4, T(-.0165, -.19 + i * .034, 0, 0, 0, 0, [.5, 1, 1])]),
    [box(.036, .045, .085), S, 4, T(0, .075, 0)], [box(.030, .022, .17), K, 4, T(0, .060, 0)], ...[-1, 1].flatMap(s => [[new THREE.ConeGeometry(.015, .085, 4), S, 4, T(0, .105, s * .070, s * .45)], [new THREE.ConeGeometry(.013, .065, 4), K, 4, T(0, .030, s * .082, Math.PI - s * .6)], [new THREE.OctahedronGeometry(.013), B, 7, T(s * .020, .075, 0, 0, 0, 0, [.6, 1.2, 1])]]),
    [cyl(.024, .020, .032, 8), S, 4, T(0, -.232, 0)], [new THREE.ConeGeometry(.023, .075, 4), K, 4, T(0, -.282, 0, Math.PI)], [new THREE.TorusGeometry(.022, .005, 5, 12), S, 4, T(0, -.258, 0, 0, Math.PI / 2)],
    ...Array.from({ length: 6 }, (_, i) => link(0, -.245 + i * .019, .030 + Math.sin(i / 5 * Math.PI) * .030, i)), ...Array.from({ length: 4 }, (_, i) => link(0, -.262 - i * .019, .004, i)),
  ]) }; },
  // the slab of the mine: the armoured creature's shield, a pit door torn off its hinges. Outer face +z, up +y; rust, bands, a wheel, and ice grown over the rim
  slab: () => { const W = .86, H = 1.34, R1 = '#8a5a42', R2 = '#5e3a2e', I = '#6a6470', D = '#3a3642', C = '#b8efff', plate = (w, h, d, x, y, z, c, m = 4, rz = 0) => [new THREE.BoxGeometry(w, h, d), c, m, T(x, y, z, 0, 0, rz)], ice = (x, y, a, l, r = .05) => [new THREE.ConeGeometry(r, l, 5), C, 7, T(x + Math.cos(a) * l * .4, y + Math.sin(a) * l * .4, .02, 0, 0, a - Math.PI / 2)]; return { w: { y0: -H / 2, y1: H / 2 }, hold: null, geo: build([
    ...[-1, 0, 1].map(i => plate(W / 3 - .012, H, .045, i * W / 3, 0, -.012 * Math.abs(i) * 3, i ? R1 : '#7a4c38', 5)), plate(W + .03, .11, .05, 0, .46, .026, I), plate(W + .03, .11, .05, 0, -.46, .026, I), plate(.07, H + .02, .06, -W / 2, 0, -.02, D), plate(.07, H + .02, .06, W / 2, 0, -.02, D), plate(W + .06, .07, .06, 0, H / 2, -.01, D), plate(W + .06, .07, .06, 0, -H / 2, -.01, D),
    plate(1.02, .075, .035, 0, 0, .020, R2, 4, .92), [new THREE.TorusGeometry(.17, .024, 6, 20), I, 4, T(0, 0, .075)], ...[0, 1, 2].map(i => plate(.32, .028, .024, 0, 0, .075, I, 4, i * Math.PI / 3)), [new THREE.SphereGeometry(.05, 10, 7), '#7feaff', 7, T(0, 0, .085)],
    ...[-1, 1].flatMap(s => [-.36, -.18, 0, .18, .36].map(x => [new THREE.SphereGeometry(.017, 6, 4), '#a8a4ae', 4, T(x, s * .46, .056)])), ...[[-.38, .66, 1.9, .30], [-.22, .68, 1.6, .20], [.30, .67, 1.2, .34, .06], [.42, .52, .5, .26], [.44, .20, .1, .16], [-.44, .30, 3.0, .20], [-.43, -.30, 3.4, .26], [.43, -.44, -.4, .30], [.16, -.68, -1.4, .22], [-.20, -.68, -1.7, .30], [-.02, -.68, -1.5, .16]].map(q => ice(...q)),
  ]) }; },
  // Escudo de Metal: an eight-sided steel plate, face +z, ringed with hooked blades that all lean the same way, a spike in the middle
  buckler: () => { const S = '#6c7488', D = '#484f61', K = '#2a2f3c', E = '#b6bfd0', R = '#9a1822';
    const flat = (pts, h, rim) => plate(pts, h, rim).rotateY(Math.PI / 2), // drawn in [x, y], facing the viewer
      at = (g, a, z = 0) => g.rotateZ(a).translate(0, 0, z), disc = (r0, r1, h, z, c) => [new THREE.CylinderGeometry(r0, r1, h, 8), c, 4, T(0, 0, z, Math.PI / 2)];
    const fang = [[-.060, .200], [-.052, .262], [-.012, .318], [.052, .356], [.128, .366], [.080, .322], [.066, .272], [.072, .200]];
    return { w: { y0: -.30, y1: .30 }, hold: null, geo: build([
      ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => { const a = i * Math.PI / 4; return [[at(flat(fang, .0055, .004), a), S, 4], [at(flat([[-.052, .262], [-.012, .318], [.052, .356], [.128, .366], [.048, .338], [-.004, .300], [-.032, .258]], .0072, .002), a), E, 4]]; }),
      disc(.205, .235, .040, .004, D), disc(.170, .190, .026, .032, K), [new THREE.TorusGeometry(.176, .0085, 4, 8), S, 4, T(0, 0, .044, 0, 0, Math.PI / 8)],
      ...[0, 1, 2, 3].map(i => [at(flat([[-.020, .062], [0, .158], [.020, .062]], .0045, .002), i * Math.PI / 2 + Math.PI / 4, .050), R, 4]),
      disc(.050, .068, .030, .058, D), [new THREE.ConeGeometry(.036, .125, 6), E, 4, T(0, 0, .132, Math.PI / 2)],
      ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 8; return [new THREE.ConeGeometry(.012, .030, 5), E, 4, T(Math.cos(a) * .140, Math.sin(a) * .140, .055, Math.PI / 2)]; }),
    ].map(([g, c, m, x]) => [x ? g.applyMatrix4(x) : g, c, m, T(0, 0, 0, 0, 0, 0, [.82, .82, .82])])) }; },
  // Carretel de Cobre: origin at its middle, +x away from the hip. Wooden cheeks, iron hoops, copper wound dark, a crank; behind it the strap with three iron pins, a copper ring on each
  spool: () => { const W = '#5a3c28', I = '#4a4f5a', C = '#9a5a30', D = '#6e3d22', L = '#3a2620', X = (x, y = 0, z = 0) => T(x, y, z, 0, 0, Math.PI / 2);
    return { w: { y0: -.1, y1: .1 }, hold: null, geo: build([
      ...[-.038, .038].flatMap(x => [...[0, 1, 2].map(k => [box(.012, .15, .018), W, 2, T(x, 0, 0, k * Math.PI / 3)]), [cyl(.022, .022, .018, 10), I, 4, X(x)], [new THREE.TorusGeometry(.074, .008, 5, 16), W, 2, T(x, 0, 0, 0, Math.PI / 2)], [new THREE.TorusGeometry(.082, .004, 4, 16), I, 4, T(x, 0, 0, 0, Math.PI / 2)]]), [cyl(.058, .058, .062, 16), C, 4, X(0)], ...[-.02, 0, .02].map(x => [new THREE.TorusGeometry(.0585, .004, 4, 16), D, 4, T(x, 0, 0, 0, Math.PI / 2)]),
      ...[.022, .034, .046].map(r => [new THREE.TorusGeometry(r, .0045, 4, 16), D, 4, T(.032, 0, 0, 0, Math.PI / 2)]), [cyl(.011, .011, .03, 8), I, 4, X(.058)], [box(.012, .052, .012), I, 4, T(.072, -.022, 0)], [cyl(.008, .008, .034, 8), W, 2, X(.09, -.046)], [box(.022, .12, .03), L, 0, T(-.02, .09, 0)],
      [box(.034, .028, .15), L, 0, T(-.006, -.096, 0)], ...[-.045, 0, .045].flatMap(z => [[cyl(.009, .002, .13, 6), I, 4, T(.006, -.135, z)], [new THREE.TorusGeometry(.016, .0045, 5, 12), C, 4, T(.006, -.056, z, 0, Math.PI / 2)]]),
    ]) }; },
  // Botas de Ferro, in two pieces. The shaft: origin at the ankle, +y to the knee, +z the shin's front. Riveted plates over leather, straps, and the latch on the outer side
  ironshaft: () => { const L = '#3a2b24', I = '#565b66', D = '#3b3f49', H = '#8a8f9a';
    return { w: { y0: 0, y1: .3 }, hold: null, geo: build([
      [cyl(.078, .068, .30, 10), L, 0, T(0, .15, 0)], [box(.092, .21, .034), I, 4, T(0, .155, .068, -.03)], [box(.062, .16, .03), D, 4, T(0, .14, -.064)], [cyl(.086, .086, .028, 10), I, 4, T(0, .292, 0)], [cyl(.080, .080, .024, 10), D, 4, T(0, .045, 0)],
      ...[.11, .215].map(y => [cyl(.0815, .0815, .026, 10), '#241a16', 0, T(0, y, 0)]), ...[-1, 1].flatMap(s => [.075, .155, .24].map(y => [new THREE.SphereGeometry(.009, 6, 4), H, 4, T(s * .035, y, .086)])),
      ...[-1, 1].flatMap(s => [[box(.016, .062, .042), D, 4, T(s * .086, .11, .006)], [box(.014, .09, .016), H, 4, T(s * .097, .135, .012, .35)]]),
    ]) }; },
  // the foot: origin at the ankle, +z to the toe
  ironfoot: () => { const L = '#3a2b24', I = '#565b66', D = '#2b2e36', H = '#8a8f9a';
    return { w: { y0: -.1, y1: .02 }, hold: null, geo: build([
      [box(.118, .085, .19), L, 0, T(0, -.035, .048)], [box(.132, .036, .262), D, 4, T(0, -.085, .062)], [box(.122, .07, .082), I, 4, T(0, -.04, .148)], [box(.128, .03, .07), I, 4, T(0, -.012, .07, .28)], [box(.126, .08, .034), I, 4, T(0, -.038, -.052)],
      ...[-1, 1].flatMap(s => [-.03, .07, .15].map(z => [new THREE.SphereGeometry(.0085, 6, 4), H, 4, T(s * .064, -.06, z)])),
    ]) }; },
  // Alkor's wand: a black twist of wood, a silver claw, a small skull that holds a light
  wand: () => ({ w: { y0: .10, y1: .50 }, hold: { lo: -.12, hi: .50, r: .014, handle: .016 }, geo: build([
    [cyl(.0165, .012, .24, 8), '#1b1720', 0, T(0, -.02, 0)], ...Array.from({ length: 7 }, (_, i) => [cyl(.0125 - i * .0006, .0135 - i * .0006, .052, 7), i % 2 ? '#3a3144' : '#241f2c', 0, T(Math.sin(i * 1.3) * .005, .125 + i * .046, Math.cos(i * 1.3) * .005, .06 * Math.cos(i), 0, .06 * Math.sin(i))]), ...[-.13, .10].map(y => [new THREE.TorusGeometry(.0175, .005, 5, 12), '#c2cadb', 4, T(0, y, 0, Math.PI / 2)]),
    [new THREE.SphereGeometry(.036, 12, 9), '#e4dccb', 2, T(0, .478, 0, 0, 0, 0, [.88, 1, 1.05])], [box(.036, .022, .034), '#cfc4b0', 2, T(0, .444, .012)], ...[-1, 1].map(s => [new THREE.SphereGeometry(.0105, 8, 6), '#c58bff', 7, T(s * .0145, .478, .031)]), ...[0, 1, 2].map(i => { const a = i * 2.094; return [new THREE.ConeGeometry(.007, .085, 5), '#c2cadb', 4, T(Math.sin(a) * .034, .435, Math.cos(a) * .034, Math.cos(a) * .35, 0, -Math.sin(a) * .35)]; }),
  ]) }),
  // Rifle de Caça: bolt action. One walnut stock from the brass butt to the fore end, blued steel, a scope on two rings
  rifle: () => { const W = '#6d4023', W2 = '#452413', I = '#4a5162', K = '#262a34', B = '#c9a24e', S = '#aab2c4', tube = (r0, r1, h, y, z, c, m = 4) => [cyl(r0, r1, h, 12), c, m, T(0, y, z)];
    return { gun: 1, w: { y0: .5, y1: .86 }, hold: { lo: -.03, hi: .84, r: .018, handle: .018 }, geo: build([
    // the stock, drawn from the side as [under, along]: comb, wrist, grip swell and fore end in a single piece
    [plate([[.014, -.335], [.118, -.345], [.112, -.305], [.066, -.190], [.040, -.105], [.028, -.058], [.046, -.022], [.030, .012], [.031, .080], [.029, .220], [.024, .420], [.016, .478], [-.008, .482], [-.012, .180], [-.010, .030], [-.016, -.055], [.000, -.115], [-.002, -.170]], .0092, .006), W, 0],
    [plate([[.012, -.358], [.122, -.368], [.118, -.343], [.013, -.333]], .0104, .004), K, 4], [plate([[.012, -.339], [.118, -.349], [.117, -.343], [.013, -.333]], .0110, .002), B, 4],
    [plate([[.004, -.300], [.052, -.285], [.042, -.190], [.006, -.180]], .0108, .003), W2, 0], // the cheek piece
    ...[.300, .318, .336].map(y => [box(.038, .006, .020), W2, 0, T(0, y, .020)]), [box(.040, .018, .040), K, 4, T(0, .474, .004)],
    // receiver, barrel with its steps, muzzle and sights
    tube(.0175, .0175, .205, .085, -.022, K), tube(.0145, .0145, .030, .200, -.020, I), tube(.0088, .0122, .640, .535, -.019, I), tube(.0128, .0128, .040, .840, -.019, K), [cyl(.0058, .0058, .004, 8), '#08080a', 0, T(0, .861, -.019)],
    [box(.006, .014, .016), K, 4, T(0, .815, -.034)], [box(.016, .022, .010), K, 4, T(0, .265, -.033)],
    // bolt and handle, trigger in its guard, magazine floor
    [cyl(.0052, .0052, .048, 8), S, 4, T(-.028, .030, -.020, 0, 0, Math.PI / 2 - .35)], [new THREE.SphereGeometry(.0105, 10, 8), S, 4, T(-.052, .030, -.011)], tube(.0095, .0095, .036, -.030, -.022, S),
    [bar([[0, .018, .030], [0, .026, .060], [0, .058, .066], [0, .090, .056], [0, .100, .030]], .0042, 18), K, 4], [bar([[0, .056, .028], [0, .048, .042], [0, .052, .055]], .0030, 8), B, 4], [box(.026, .070, .012), K, 4, T(0, .140, .034)],
    // scope: tube, both bells, the turrets and the two rings that hold it
    tube(.0128, .0128, .190, .100, -.066, K), tube(.0200, .0132, .060, .222, -.066, K), tube(.0132, .0172, .048, -.014, -.066, K), tube(.0210, .0210, .008, .252, -.066, I), tube(.0182, .0182, .008, -.040, -.066, I), [cyl(.0168, .0168, .003, 14), '#9effe6', 7, T(0, .2575, -.066)],
    [cyl(.0088, .0088, .020, 10), I, 4, T(0, .105, -.085, Math.PI / 2)], [cyl(.0078, .0078, .018, 10), I, 4, T(-.020, .105, -.066, 0, 0, Math.PI / 2)],
    ...[.040, .165].flatMap(y => [[new THREE.TorusGeometry(.0136, .0040, 6, 16), B, 4, T(0, y, -.066, Math.PI / 2)], [box(.012, .016, .022), B, 4, T(0, y, -.044)]]),
  ]) }; },
  // Escopeta: two short barrels side by side, a walnut stock cut down, brass at the breech. Thomas's
  escopeta: () => { const W = '#6d4023', W2 = '#4c2a16', I = '#4a5162', K = '#262a34', B = '#c9a24e'; return { gun: 1, w: { y0: .40, y1: .60 }, hold: { lo: -.03, hi: .60, r: .022, handle: .019 }, geo: build([
    [plate([[.014, -.325], [.112, -.340], [.104, -.296], [.056, -.170], [.032, -.090], [.046, -.030], [.026, .030], [-.010, .030], [-.018, -.045], [.000, -.110], [-.002, -.160]], .0105, .006), W, 0], [plate([[.012, -.346], [.116, -.361], [.112, -.338], [.013, -.323]], .0118, .004), K, 4], [plate([[.004, -.290], [.050, -.272], [.038, -.175], [.006, -.165]], .0122, .003), W2, 0],
    [box(.058, .135, .056), K, 4, T(0, .080, -.012)], ...[-1, 1].map(s => [box(.004, .100, .036), B, 4, T(s * .031, .080, -.012)]), ...[-1, 1].flatMap(s => [[box(.010, .030, .012), I, 4, T(s * .017, .030, -.048, -.5)], [cyl(.0165, .0172, .45, 10), I, 4, T(s * .0175, .370, -.022)], [cyl(.0198, .0198, .030, 10), K, 4, T(s * .0175, .585, -.022)], [cyl(.0105, .0105, .004, 10), '#08080a', 0, T(s * .0175, .601, -.022)]]),
    [box(.010, .44, .008), K, 4, T(0, .370, -.040)], [new THREE.SphereGeometry(.0065, 6, 5), B, 4, T(0, .578, -.046)],
    [box(.064, .155, .042), W, 0, T(0, .262, .010)], ...[.205, .240, .285, .320].map(y => [box(.067, .010, .046), W2, 0, T(0, y, .010)]), [box(.062, .022, .066), B, 4, T(0, .405, -.010)],
    [new THREE.TorusGeometry(.028, .0042, 5, 14), K, 4, T(0, .050, .042, 0, Math.PI / 2)], ...[.040, .060].map(y => [box(.006, .008, .024), B, 4, T(0, y, .036, .3)]),
  ]) }; },
  // Pistola: a long blued slide, a grip laced in Shinkai's blue and yellow. Carried at the right thigh
  pistola: () => { const S = '#3f4758', K = '#22252f', B = '#d8ac44', C = '#3f78c8', Y = '#ffd83a'; return { gun: 1, hip: 1, w: { y0: .09, y1: .235, z: -.082 }, hold: { lo: -.03, hi: .235, r: .018, handle: .016 }, geo: build([
    [box(.030, .250, .036), S, 4, T(0, .078, -.052)], [box(.022, .235, .010), K, 4, T(0, .080, -.074)], [box(.028, .175, .022), K, 4, T(0, .082, -.026)],
    ...[0, 1, 2, 3].map(i => [box(.032, .006, .030), K, 4, T(0, -.028 + i * .013, -.052)]), [cyl(.0095, .0095, .020, 10), B, 4, T(0, .212, -.052)], [cyl(.0058, .0058, .004, 8), '#08080a', 0, T(0, .223, -.052)],
    [box(.008, .012, .012), B, 4, T(0, .190, -.082)], [box(.018, .012, .012), K, 4, T(0, -.040, -.082)], [box(.032, .150, .004), B, 4, T(0, .110, -.036)],
    [box(.028, .048, .110), K, 4, T(0, -.012, .026, .28)], ...[-1, 1].map(s => [box(.004, .040, .090), C, 0, T(s * .0155, -.012, .030, .28)]), ...[0, 1, 2].map(i => [box(.036, .007, .010), Y, 0, T(0, -.004 - i * .0075, .004 + i * .026, .28)]), [box(.034, .058, .014), B, 4, T(0, -.028, .082, .28)],
    [new THREE.TorusGeometry(.026, .0040, 5, 14), K, 4, T(0, .040, .000, 0, Math.PI / 2)], [box(.006, .008, .022), B, 4, T(0, .033, .000, .35)],
  ].map(([g, c, m, x]) => [x ? g.applyMatrix4(x) : g, c, m, T(0, .016, -.030)])) }; },
  // ---- the relics of the story (not equipment: no gear.js entry) ----
  // the Key of Solomon (chapter 7.3): a grimoire of dark leather, three seals of metal and a clasp shaped as a sword. Origin at its centre, cover +z, spine -x, head +y
  salomao: () => {
    const leather = '#3a241c', leather2 = '#2a1812', page = '#e2d3ac', edge = '#b9a67e', metal = '#b99a5a', metal2 = '#8a7244', steel = '#c9ced8', W = .22, H = .30, D = .036;
    const ring = (x, y, r, t, c) => [new THREE.TorusGeometry(r, t, 6, 36), c, 4, T(x, y, D + .006)], bar_ = (x, y, l, a, w = .0028) => [box(l, w, .003), metal, 4, T(x, y, D + .0065, 0, 0, a)];
    // a seal of its own design: two rings, an inner polygon and rays between the rings
    const seal = (x, y, r, n, turn) => [[cyl(r, r, .004, 32), metal2, 4, T(x, y, D + .003, Math.PI / 2)], ring(x, y, r, .0032, metal), ring(x, y, r * .66, .0022, metal),
      ...Array.from({ length: n }, (_, i) => { const a = turn + i / n * 6.2832, b = turn + (i + 2) / n * 6.2832, P = q => [x + Math.cos(q) * r * .64, y + Math.sin(q) * r * .64], [x0, y0] = P(a), [x1, y1] = P(b); return bar_((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0), .0022); }),
      ...Array.from({ length: n * 2 }, (_, i) => { const a = turn + i / n * 3.1416 + .2; return bar_(x + Math.cos(a) * r * .83, y + Math.sin(a) * r * .83, r * (i % 2 ? .20 : .30), a); }),
      [new THREE.SphereGeometry(r * .11, 10, 8), metal, 4, T(x, y, D + .006)]];
    return { w: { y0: -H / 2, y1: H / 2 }, hold: { lo: 0, hi: 0, r: .02, handle: .02 }, geo: build([
      [box(W, H, .010), leather, 5, T(0, 0, D - .002)], [box(W, H, .010), leather, 5, T(0, 0, -D + .002)], [cyl(D + .003, D + .003, H, 16), leather2, 5, T(-W / 2 + .004, 0, 0, 0, 0, 0, [.55, 1, 1])],
      ...[-.10, -.035, .035, .10].map(y => [new THREE.TorusGeometry(D + .003, .005, 6, 20), leather, 5, T(-W / 2 + .004, y, 0, Math.PI / 2, 0, 0, [.58, 1, 1])]),
      [box(W - .016, H - .018, D * 2 - .014), page, 0, T(.002, 0, 0)], ...[-2, -1, 0, 1, 2].map(i => [box(.001, H - .02, .002), edge, 0, T(W / 2 - .005, 0, i * .010)]),
      ...[-1, 1].flatMap(sx => [-1, 1].map(sy => [plate([[0, 0], [.036, 0], [.029, .010], [.010, .029], [0, .036]].map(([a, b]) => [a, b]), .0022, .002).rotateY(Math.PI / 2), metal2, 4, T(sx * (W / 2 - .002), sy * (H / 2 - .002), D + .003, 0, 0, Math.atan2(-sy, -sx) - Math.PI / 4)])),
      ...seal(-.006, .078, .052, 7, 1.5708), ...seal(-.046, -.078, .036, 5, 1.5708), ...seal(.040, -.078, .036, 6, 0),
      // the clasp: a sword lying across the cover, its guard on the fore edge and its point held in a loop
      [gem([[0, .011, .011, .0045], [.135, .010, .010, .004], [.165, .001, .001, .001]]), steel, 4, T(.078, 0, D + .009, 0, 0, Math.PI / 2)],
      [box(.010, .070, .012), metal, 4, T(.082, 0, D + .009)], ...[-1, 1].map(q => [new THREE.SphereGeometry(.008, 8, 6), metal, 4, T(.082, q * .038, D + .009)]),
      [cyl(.0058, .0058, .036, 8), leather2, 5, T(.105, 0, D + .009, 0, 0, Math.PI / 2)], [new THREE.OctahedronGeometry(.011), metal, 4, T(.129, 0, D + .009)],
      [box(.012, .034, .008), metal2, 4, T(-.060, 0, D + .012)],
      [box(.028, .030, .006), leather2, 5, T(W / 2 + .004, 0, D + .002, 0, .6)], [box(.006, .030, D * 2 + .004), leather2, 5, T(W / 2 + .012, 0, 0)], [box(.040, .030, .006), leather2, 5, T(W / 2 - .008, 0, -D - .004)],
    ]) };
  },
  // Gadreel's fragment (chapter 9.3): a long, cracked shard of red meteor with a sign in ember on its crown. Origin at its middle, point down, about 42 cm
  fragmento: () => {
    // an uneven six-sided stone: rows of [height, radius, turn]; flat faces
    const shard = (rows, k = [1, .78, 1.12, .9, 1.05, .72]) => { const P = [], at = ([y, r, a = 0, lean = 0]) => k.map((q, i) => { const t = a + i / k.length * 6.2832; return [Math.cos(t) * r * q, y - lean * Math.sin(t), Math.sin(t) * r * q * .8]; }); for (let i = 0; i < rows.length - 1; i++) { const a = at(rows[i]), b = at(rows[i + 1]); for (let q = 0; q < 6; q++) { const n = (q + 1) % 6; P.push(...a[q], ...b[n], ...a[n], ...a[q], ...b[q], ...b[n]); } } const top = at(rows[rows.length - 1]), c = [0, rows[rows.length - 1][0], 0]; for (let q = 0; q < 6; q++) P.push(...top[q], ...c, ...top[(q + 1) % 6]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
    const red = '#8e0c18', deep = '#3a040b', hot = '#d81a10', ember = '#ff9a24', flame = (pts, r = .0045) => [bar(pts.map(([x, z]) => [x, .1925 - z * .66, z]), r, 16), ember, 7];
    return { w: { y0: -.22, y1: .22 }, hold: { lo: -.10, hi: .10, r: .05, handle: .04 }, geo: build([
      [shard([[-.215, .002], [-.150, .022, .3], [-.130, .017, .5], [-.065, .040, .2], [-.045, .034, .7], [.020, .058, .4], [.040, .050, .9], [.105, .071, .6], [.125, .062, .2], [.185, .068, .5], [.190, .058, .5, .034]]), red, 5],
      ...[[.052, -.02, .030, .5], [-.050, .045, -.024, -.6], [.028, .080, -.042, .3], [-.042, -.040, .030, -.4], [.034, -.090, .010, .25]].map(([x, y, z, tilt], i) => [shard([[-.060 - (i % 2) * .02, .001], [-.010, .018, i], [.040, .022, i + .4], [.062, .010, i, .008]]), i % 2 ? deep : red, 5, T(x, y, z, z * 4, 0, -tilt * .5)]),
      // cracks that burn
      ...[[[.010, -.170, .017], [-.012, -.090, .030], [.016, -.030, .043], [-.008, .040, .050], [.020, .100, .060], [.002, .180, .058]], [[.016, -.030, .043], [.040, .010, .030], [.046, .060, .028]], [[-.010, -.110, -.028], [.014, -.030, -.040], [-.016, .050, -.052], [.006, .150, -.056]], [[-.008, .040, .050], [-.040, .075, .032], [-.050, .140, .030]]].flatMap(p => [[bar(p, .0016, 24), hot, 7]]),
      // the sign: a flame of three tongues inside a broken ring
      flame([[-.030, .012], [-.014, .024], [.006, .020], [.018, .004], [.030, -.020]]), flame([[-.010, .020], [-.012, .000], [.000, -.014], [.004, -.032]]), flame([[.004, .006], [.016, .018], [.034, .014]], .0036),
      flame([[-.020, -.030], [-.040, -.008], [-.038, .020]], .0028), flame([[.030, .030], [.008, .040], [-.014, .036]], .0028),
    ]) };
  },
  // ---- the Lance of Creation (chapter 1.5), Thomas's: born of a phoenix, two forms. The serpent and the motes are vfx/ato1Fx.js (LanceAura). Not yet in gear.js
  // Ra: a dark red haft, a collar of feathers of gold, a long blade of gold with a burning heart, two ribbons, an amber point at the foot
  lancara: () => { const G = '#e0a838', D = '#9a5a1c', R = '#6a1612', H = '#ff5a14', Y = '#ffd870', I = '#f4ead0';
    const leaf = (y, a, len, out, col) => [plate([[0, 0], [out * .55, len * .22], [out, len * .62], [out * .86, len], [out * .62, len * .66], [out * .24, len * .42], [0, len * .30]], .0042, .003), col, 4, T(0, y, 0, 0, a)];
    const ribbon = (col, side, drop, k) => [plate([[0, 0], [.035 * k, -.10], [.085 * k, -drop * .42], [.070 * k, -drop * .72], [.120 * k, -drop], [.038 * k, -drop * .80], [.040 * k, -drop * .48], [.006 * k, -.14], [-.008 * k, -.02]], .0014, .001), col, 0, T(0, 1.02, side * .012, 0, side < 0 ? Math.PI : 0)];
    return { w: { y0: 1.10, y1: 1.82 }, hold: { lo: -.66, hi: 1.60, r: .016, handle: .0155 }, geo: build([
      [cyl(.0150, .0165, 1.66, 10), R, 0, T(0, .24, 0)], ...[-.42, -.02, .72].map(y => [new THREE.TorusGeometry(.0170, .0035, 5, 10), G, 4, T(0, y, 0, Math.PI / 2)]),
      // the foot: a spindle of amber in a setting of gold
      [gem([[-.80, .001, .001, .001], [-.70, .030, .030, .020], [-.64, .016, .016, .012], [-.60, .034, .034, .022], [-.55, .018, .018, .016]]), '#d8641a', 4], [gem([[-.77, .001, .001, .001], [-.69, .006, .006, .0215], [-.60, .007, .007, .0232], [-.57, .002, .002, .017]]), Y, 7], [cyl(.024, .019, .045, 10), G, 4, T(0, -.565, 0)],
      // the wrapping and the ribbons under the collar
      ...[0, 1, 2].map(i => [new THREE.TorusGeometry(.0185, .0050, 5, 12), Y, 0, T(0, 1.02 + i * .022, 0, Math.PI / 2 + .12)]), ribbon('#e8b04a', 1, .62, 1), ribbon(I, -1, .48, .9), ribbon('#c8881c', -1, .34, .6),
      // the collar: three crowns of feathers
      [lathe([[.020, 1.07], [.038, 1.11], [.026, 1.17], [.042, 1.24], [.022, 1.31]], 10), D, 4],
      ...[0, 1, 2, 3, 4, 5].map(i => leaf(1.11, i * Math.PI / 3, .17, .105, i % 2 ? G : I)), ...[0, 1, 2, 3, 4, 5].map(i => leaf(1.19, i * Math.PI / 3 + .52, .16, .082, i % 2 ? Y : G)), ...[0, 1, 2, 3].map(i => leaf(1.08, i * Math.PI / 2 + .79, .10, .120, D)),
      [new THREE.OctahedronGeometry(.026), H, 7, T(0, 1.20, .035, 0, 0, 0, [.8, 1.5, .7])], [new THREE.OctahedronGeometry(.026), H, 7, T(0, 1.20, -.035, 0, 0, 0, [.8, 1.5, .7])],
      // the blade: stepped, with two barbs below and a hooked shoulder, a red core
      [gem([[1.28, .026, .026, .012], [1.36, .052, .052, .012], [1.40, .034, .034, .011], [1.54, .040, .040, .010], [1.60, .056, .056, .009], [1.64, .030, .030, .008], [1.82, .001, .001, .001]]), G, 4],
      [gem([[1.30, .010, .010, .0140], [1.38, .018, .018, .0138], [1.45, .007, .007, .0130], [1.54, .015, .015, .0120], [1.64, .006, .006, .0104], [1.74, .002, .002, .0060]]), H, 7],
      ...[-1, 1].flatMap(s => [[plate([[s * .040, 1.33], [s * .092, 1.40], [s * .074, 1.47], [s * .066, 1.415], [s * .034, 1.385]], .004, .0025), D, 4], [plate([[s * .048, 1.58], [s * .082, 1.66], [s * .034, 1.645]], .003, .002), Y, 4]]),
    ]) }; },
  // Serpent: a red haft, fittings of gold, a silver blade with two crescents and a long trident of gold at the foot
  lancaserp: () => { const S = '#dfe4ee', D = '#9aa2b4', G = '#d8a83c', K = '#7a5a20', R = '#a8161e', E = '#3dff8a';
    const moon = (s, y, k, col) => [plate([[s * .022, y], [s * .075 * k, y + .012], [s * .125 * k, y + .085], [s * .118 * k, y + .20 * k], [s * .096 * k, y + .115], [s * .062 * k, y + .070], [s * .022, y + .062]], .0048, .003), col, 4];
    const scroll = (y, z, r, a, col = G) => [new THREE.TorusGeometry(r, r * .28, 5, 14, 4.7), col, 4, T(0, y, z, 0, Math.PI / 2, a)];
    return { w: { y0: 1.10, y1: 1.80 }, hold: { lo: -.66, hi: 1.60, r: .016, handle: .0155 }, geo: build([
      [cyl(.0145, .0155, 1.62, 10), R, 0, T(0, .24, 0)], ...[-.50, -.20, .38, .96].map(y => [cyl(.0185, .0185, .040, 10), G, 4, T(0, y, 0)]),
      // the foot: an openwork knot and three points downward
      [cyl(.024, .022, .07, 8), G, 4, T(0, -.60, 0)], ...[-1, 1].flatMap(s => [scroll(-.62, s * .034, .026, s > 0 ? 0 : 3.14), [plate([[s * .024, -.63], [s * .078, -.70], [s * .040, -.76], [s * .048, -.71], [s * .016, -.66]], .004, .0025), G, 4]]), [gem([[-.82, .001, .001, .001], [-.72, .022, .022, .010], [-.64, .012, .012, .008]]), S, 4], [new THREE.OctahedronGeometry(.016), E, 7, T(0, -.60, .022)], [new THREE.OctahedronGeometry(.016), E, 7, T(0, -.60, -.022)],
      // socket, guard of scrolls and the crescents
      [lathe([[.019, 1.02], [.030, 1.06], [.020, 1.10], [.026, 1.16], [.022, 1.22]], 10), G, 4], [new THREE.TorusGeometry(.028, .007, 6, 14), K, 4, T(0, 1.05, 0, Math.PI / 2)],
      [box(.026, .050, .19), K, 4, T(0, 1.22, 0)], ...[-1, 1].flatMap(s => [scroll(1.215, s * .085, .034, s > 0 ? .4 : 2.7), scroll(1.17, s * .048, .020, s > 0 ? 3.6 : 5.8), moon(s, 1.24, 1, S), moon(s, 1.20, .62, D), [plate([[s * .03, 1.20], [s * .15, 1.155], [s * .10, 1.215]], .003, .002), S, 4]]),
      [new THREE.SphereGeometry(.026, 12, 9), E, 7, T(0, 1.225, 0, 0, 0, 0, [1.15, 1, 1])],
      // the long blade
      [gem([[1.25, .020, .020, .012], [1.34, .044, .044, .011], [1.46, .028, .028, .010], [1.62, .034, .034, .009], [1.82, .001, .001, .001]]), S, 4], [gem([[1.27, .006, .006, .0134], [1.40, .007, .007, .0124], [1.70, .002, .002, .0080]]), D, 4],
      [gem([[1.30, .0022, .0022, .0142], [1.60, .0022, .0022, .0112]]), E, 7],
    ]) }; },
};
const made = {}; export const prop = id => made[id] ||= PROPS[id]();
