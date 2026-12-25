// I01, the Claws of Hades: two of them, taken from the chained guardian; Azrael wears one and Gadreel the other. A gauntlet of black iron with three
// hooked blades over the back of the hand, violet veins in them, a broken link of chain at the wrist. Pulled, they burn violet; raised, they throw it at the sky.
// Worn space (kit.js Vestido): wrist at the origin, +y to the fingers, +z the back of the hand.
import * as THREE from 'three'; import { build, Vestido, T, cyl, box, ball, torus, bar } from './kit.js'; import { Chamas, Jorro } from './efeitos.js'; import { V, clamp } from '../../core/math.js'; import { lights } from '../../render/cel.js';

const I = '#1b1922', I2 = '#2e2a38', E = '#57506a', R = '#4a3b2c', V1 = '#8a2cff', V2 = '#c78bff';
const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
/** a hooked blade: diamond section swept along a curve, wide side in y/z, thinning to a point */
function claw(pts, w, h, n = 18) {
  const c = curve(pts), P = [], ring = i => { const u = i / n, p = c.getPoint(u), t = c.getTangent(u).normalize(), side = V(1, 0, 0), up = V().crossVectors(t, side).normalize(), k = (1 - u ** 1.6) * (u < .12 ? .7 + u * 2.5 : 1) + .02; return [p.clone().addScaledVector(up, w * k), p.clone().addScaledVector(side, h * k), p.clone().addScaledVector(up, -w * k * .8), p.clone().addScaledVector(side, -h * k)]; };
  for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; for (const v of [a[q], a[r], b[r], a[q], b[r], b[q]]) P.push(v.x, v.y, v.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
const PATHS = [-1, 0, 1].map(s => [[s * .030, .060, .048], [s * .042, .165, .085], [s * .052, .270, .070], [s * .058, .345, .012], [s * .062, .372, -.055]]);
export function garra() {
  const list = [
    // the cuff over the forearm: a sleeve of iron, three riveted bands, a ridge of spikes
    [new THREE.CylinderGeometry(.052, .064, .170, 10, 1, true), I, 0, T(0, -.100, 0)], ...[-.182, -.108, -.022].map((y, i) => [torus([.065, .058, .054][i], .0075, 5, 20), I2, 0, T(0, y, 0, Math.PI / 2)]),
    ...[-.145, -.085, -.050].map((y, i) => [new THREE.ConeGeometry(.012, .060 - i * .008, 4), E, 4, T(0, y, .084 - i * .008, Math.PI / 2 - .5)]),
    ...[-1, 1].flatMap(s => [-.150, -.070].map(y => [new THREE.ConeGeometry(.009, .040, 4), E, 4, T(s * .074, y, 0, 0, 0, -s * Math.PI / 2 + s * .5)])),
    // the plate over the back of the hand, in two lames, and the knuckle bar the blades come out of
    [box(.082, .070, .020), I2, 0, T(0, .012, .040, -.08)], [box(.076, .040, .016), I, 0, T(0, -.030, .046, .12)], [cyl(.014, .014, .098, 8), E, 4, T(0, .056, .046, 0, 0, Math.PI / 2)],
    [new THREE.OctahedronGeometry(.017), V2, 7, T(0, .012, .052, 0, 0, 0, [.8, 1.3, .6])],
    ...PATHS.flatMap(p => [[claw(p, .024, .0085), I, 0], [claw(p.map(([x, y, z]) => [x, y, z - .016]), .0065, .0095), V1, 7], [ball(.0135, 8, 6), E, 4, T(p[0][0], p[0][1], p[0][2])]]),
    // veins of violet light in the cuff and the hand
    ...[-1, 1].flatMap(s => [[bar([[s * .022, -.175, .061], [s * .034, -.140, .052], [s * .016, -.105, .058], [s * .030, -.060, .049], [s * .012, -.030, .057]], .0024, 14, 4), V1, 7], [bar([[s * .060, -.165, .010], [s * .056, -.120, -.022], [s * .052, -.070, .006], [s * .045, -.030, -.020]], .0022, 12, 4), V1, 7]]),
    // a strap under the palm
    [torus(.047, .0065, 5, 20), R, 0, T(0, .022, 0, Math.PI / 2, 0, 0, [1, .80, 1])],
    // the broken chain: two whole links and one torn open, hanging from the wrist
    [torus(.019, .0052, 5, 12), E, 4, T(0, -.030, -.064, 0, Math.PI / 2, 0, [1, 1.35, 1])], [torus(.019, .0052, 5, 12), E, 4, T(0, -.060, -.082, Math.PI / 2 - .7, 0, 0, [1, 1.35, 1])], [torus(.019, .0052, 5, 12, 4.3), E, 4, T(0, -.090, -.100, 0, Math.PI / 2, 1.2, [1, 1.35, 1])],
  ];
  const p = new Vestido(build(list).scale(1.12, 1.05, 1.12), { k: 0, sky: 0, jorro: null });
  p.fogo = new Chamas(p.body, PATHS.flatMap(q => curve(q).getPoints(4).slice(1).map(v => [v.x, v.y, v.z])), { per: 4 });
  /** the chains are pulled: violet fire along the blades */
  p.chamas = () => { p.k = 1; return p; };
  /** thrown at the sky: the fire and a violet column from the claws. Give it the scene */
  p.jogar = scene => { p.k = 1; p.sky = 1; p.jorro ||= new Jorro(scene, { radius: .16 }); return p; };
  p.apagar = () => { p.k = p.sky = 0; return p; };
  p.tick = dt => {
    p.fogo.update(dt, p.k); p.group.updateMatrixWorld();
    if (p.jorro) p.jorro.update(dt, p.body.localToWorld(V(0, .34, .02)), p.sky);
    if (p.k && (p.glow = (p.glow || 0) - dt) < 0) { p.glow = .12; lights.flash(p.body.localToWorld(V(0, .2, .12)), '#8a30ff', 1.2, .3, 1); }
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.fogo.dispose(); p.jorro?.dispose(); end(); };
  return p;
}
