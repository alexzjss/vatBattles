// Things a hero can equip, built in code in the weapon's own space: the palm is the origin, +y runs to the tip (or muzzle), +z is the edge (or the underside of a gun).
import * as THREE from 'three'; import { prep } from '../render/cel.js'; import { emblem } from './emblem.js';
const T = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s));
const cyl = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
/** faceted blade: rows of [height, edge, back, half thickness]; every face is flat, like cut stone */
function gem(rows) {
  const P = [], at = i => { const [y, e, b, h] = rows[i], m = (e - b) * .22; return [[0, y, e], [h, y, m], [0, y, -b], [-h, y, m]]; };
  for (let i = 0; i < rows.length - 1; i++) { const a = at(i), b = at(i + 1); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; P.push(...a[q], ...b[r], ...a[r], ...a[q], ...b[q], ...b[r]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
/** one mesh out of [geometry, colour, material, matrix], with the attributes the cel shader and its ink hull read */
function build(list) {
  const N = { position: 3, normal: 3, aColor: 3, aMat: 1 }, D = Object.fromEntries(Object.keys(N).map(k => [k, []]));
  for (const [g0, col, mat, m] of list) { let g = g0.index ? g0.toNonIndexed() : g0; if (m) g.applyMatrix4(m); prep(g, col, mat); for (const k in N) D[k].push(...g.attributes[k].array); }
  const g = new THREE.BufferGeometry(); for (const k in N) g.setAttribute(k, new THREE.Float32BufferAttribute(D[k], N[k])); const n = D.aMat.length;
  // ink hull: corners that share a place move together
  const sum = {}, key = i => [0, 1, 2].map(q => Math.round(D.position[i * 3 + q] * 2e4)).join(), S = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = sum[key(i)] ||= [0, 0, 0]; for (let q = 0; q < 3; q++) s[q] += D.normal[i * 3 + q]; } for (let i = 0; i < n; i++) { const s = sum[key(i)], l = Math.hypot(...s) || 1; for (let q = 0; q < 3; q++) S[i * 3 + q] = s[q] / l; }
  g.setAttribute('aSN', new THREE.BufferAttribute(S, 3)); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aArm', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g;
}
/** w: glowing part for trails. hold: the solid the arms must respect. */
export const PROPS = {
  // riot shield of the city guards: a curved blue plate with a slit to look through. Outer face +z, up +y
  shield: () => { const R = .62, A = .92, H = .98, face = (r, h, a, y = 0) => new THREE.CylinderGeometry(r, r, h, 18, 1, true, -a / 2, a).translate(0, y, -R), Z = r => r - R; return { w: { y0: -H / 2, y1: H / 2 }, hold: { lo: 0, hi: 0, r: .02, handle: .02 }, geo: build([
    [face(R, H, A), '#2f6fe0', 5], [new THREE.CylinderGeometry(R - .014, R - .014, H, 18, 1, true, -A / 2, A).scale(-1, 1, 1).translate(0, 0, -R), '#1b2f5c', 5],
    ...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(R, .013, 5, 18, A).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 + A / 2).translate(0, s * H / 2, -R), '#152550', 4], [cyl(.013, .013, H, 6), '#152550', 4, T(s * Math.sin(A / 2) * R, 0, Math.cos(A / 2) * R - R)]]),
    [face(R + .004, .12, .60, .30), '#bfe0ff', 5], [face(R + .005, .012, .64, .365), '#152550', 5], [face(R + .005, .012, .64, .235), '#152550', 5], [face(R + .004, .05, A, -.40), '#1c4bb0', 5],
    [emblem(.150, .012), '#e0202e', 5, T(0, -.08, Z(R) - .004)], [cyl(.016, .016, .20, 6), '#15151b', 4, T(0, 0, -.06)],
  ]) }; },
  // Espada Rubra: a hand shorter than the old long knife, wide, cut from one ruby
  rubra: () => ({ w: { y0: .15, y1: .87 }, hold: { lo: -.16, hi: .87, r: .016, handle: .0165 }, geo: build([
    [gem([[.075, .030, .026, .010], [.20, .041, .030, .0125], [.36, .035, .032, .012], [.52, .044, .029, .0115], [.68, .037, .026, .010], [.79, .026, .017, .007], [.87, .001, .001, .001]]), '#c4122f', 4],
    [gem([[.09, .009, .007, .0135], [.36, .010, .008, .0135], [.70, .004, .003, .0108]]), '#ff5a6a', 7], // the vein of light inside the stone
    [cyl(.0165, .0155, .185, 8), '#2a1216', 0, T(0, -.045, 0)], ...[0, 1, 2, 3].map(i => [new THREE.TorusGeometry(.0168, .0032, 5, 8), '#8d1a2a', 0, T(0, -.115 + i * .042, 0, Math.PI / 2 + .35)]),
    [box(.030, .024, .120), '#3a2f38', 4, T(0, .056, 0)], [new THREE.ConeGeometry(.017, .085, 4), '#3a2f38', 4, T(0, .078, .078, .95)], [new THREE.ConeGeometry(.017, .070, 4), '#3a2f38', 4, T(0, .040, -.074, -2.1)],
    [new THREE.OctahedronGeometry(.0165), '#ff3048', 7, T(.014, .057, 0, 0, 0, 0, [.7, 1, 1])], [new THREE.OctahedronGeometry(.0165), '#ff3048', 7, T(-.014, .057, 0, 0, 0, 0, [.7, 1, 1])], [new THREE.OctahedronGeometry(.024), '#c4122f', 4, T(0, -.158, 0, 0, 0, 0, [.8, 1.2, .8])],
  ]) }),
  // Rifle de Caça: bolt action, walnut stock, short scope
  rifle: () => ({ w: { y0: .5, y1: .86 }, hold: { lo: -.03, hi: .84, r: .018, handle: .018 }, geo: build([
    [box(.034, .20, .052), '#6d4023', 0, T(0, -.19, .045, .20)], [box(.036, .10, .086), '#5d351c', 0, T(0, -.285, .064, .06)], [box(.038, .014, .098), '#2a2226', 0, T(0, -.340, .066, .06)], [cyl(.0165, .020, .13, 8), '#6d4023', 0, T(0, -.045, .012, .42)],
    [box(.034, .40, .036), '#6d4023', 0, T(0, .235, .008)], [box(.026, .10, .028), '#5d351c', 0, T(0, .475, .006)], [box(.032, .17, .034), '#3f4553', 4, T(0, .095, -.020)], [cyl(.0095, .0125, .70, 10), '#4a5162', 4, T(0, .50, -.018)], [cyl(.0135, .0135, .034, 10), '#30343f', 4, T(0, .842, -.018)],
    [new THREE.TorusGeometry(.024, .0038, 5, 14), '#30343f', 4, T(0, .055, .040, 0, Math.PI / 2)], [box(.006, .008, .022), '#c9a24e', 4, T(0, .055, .036)], [cyl(.005, .005, .052, 6), '#aab2c4', 4, T(-.034, .045, -.018, 0, 0, Math.PI / 2 - .3)], [new THREE.SphereGeometry(.0095, 8, 6), '#aab2c4', 4, T(-.060, .037, -.018)],
    [cyl(.0135, .0135, .19, 12), '#262a34', 4, T(0, .115, -.066)], [cyl(.0195, .0145, .045, 12), '#262a34', 4, T(0, .225, -.066)], [cyl(.0145, .0175, .035, 12), '#262a34', 4, T(0, .010, -.066)], [cyl(.0160, .0160, .003, 12), '#9effe6', 7, T(0, .249, -.066)], ...[.07, .16].map(y => [box(.012, .014, .034), '#c9a24e', 4, T(0, y, -.044)]), [box(.040, .020, .042), '#c9a24e', 4, T(0, .42, .006)],
  ]) }),
};
const made = {}; export const prop = id => made[id] ||= PROPS[id]();
