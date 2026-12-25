import { THREE, Builder, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, skull, pieceGeo, WEAPONS, hairFit } from '../kit/tailor.js';
import { skirt, wideSleeves, cord } from '../kit/ato1.js';
import { hood, capelet, strips } from '../kit/l1.js';
import { noFace } from '../kit/prologo.js';
// 303, the ferryman of the Styx: nothing of him is seen but two thin hands. A black mantle to the ground in layers, the hem rotted into strips, a deep hood
// with the dark inside it, a rope round the waist with a ring of old coins, and a long crooked staff with a cage of iron at its head where a cold light burns.
WEAPONS.bastao = () => {
  const bend = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -.83, 0], [.012, -.45, .006], [-.006, 0, 0], [.010, .42, -.008], [-.008, .78, .004], [0, 1.00, 0]].map(p => V(...p))), 40, .0185, 8);
  return { y0: .80, y1: 1.20, geo: pieceGeo([[bend, '#3a2e26', 0], [new THREE.CylinderGeometry(.024, .020, .05, 8), '#4a4650', 4, T(0, -.81, 0)], ...[-.07, .06].map(y => [new THREE.TorusGeometry(.021, .005, 5, 12), '#1c161a', 0, T(0, y, 0, Math.PI / 2)]),
    [new THREE.CylinderGeometry(.030, .022, .05, 8), '#4a4650', 4, T(0, 1.005, 0)], ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + .6, r = x => V(Math.cos(a) * x, 0, Math.sin(a) * x); return [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([r(.02).setY(1.02), r(.085).setY(1.07), r(.088).setY(1.17), r(.015).setY(1.24)]), 20, .0062, 5), '#5a5662', 4]; }),
    [new THREE.SphereGeometry(.045, 16, 12), '#c8f0ff', 7, T(0, 1.125, 0, 0, 0, 0, [1, 1.25, 1])], [new THREE.ConeGeometry(.018, .08, 6), '#5a5662', 4, T(0, 1.27, 0)]]) };
};
export default () => {
  const A = avatar({ ...ADULT, build: .15, muscle: null, headK: .92, neckK: .95, wide: .026, armL: 1.20, hand: 1.12 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#8d93a0', black = '#17161c', black2 = '#09080c', ash = '#22212a', rope = '#5a4c3c', coin = '#8a7a4a';
  noFace(A);
  skull(b, A, '#050406', '#050406'); b.mesh(body.clip((x, y) => min(y - 1.15, abs(x) - wx + .11)).push(() => .001), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .03 - y, wx - .10 - abs(x)))._relax(10).push(() => .022), { color: black, inner: black2, th: .006 });
  wideSleeves(b, A, { from: .03, to: -.055, r0: .082, r1: .125, drop: .22, color: black, inner: black2, trim: ash, band: .82 });
  skirt(b, { y0: 1.04, y1: .05, r0: .165, r1: .315, color: black, inner: black2, follow: .58, wave: .022, rows: 22 });
  strips(b, { color: ash, inner: black2, n: 15, r0: .186, r1: .345, y0: 1.02, y1: .16, seed: 31, wide: .62 });
  b.mesh(waist(A, .985, 1.015, .062), { color: rope, th: .010, mat: 0 });
  cord(b, 'hips', rope, [[.05, 1.0, .215], [.075, .86, .252], [.068, .66, .272]], .009, 0); cord(b, 'hips', rope, [[.025, 1.0, .218], [.012, .84, .256], [.028, .72, .266]], .009, 0);
  b.geo(new THREE.TorusGeometry(.044, .005, 6, 22), 'hips', '#4a4650', 4, T(-.135, .945, .205, 0, -.55));
  for (let i = 0; i < 5; i++) b.geo(new THREE.CylinderGeometry(.022, .022, .005, 14), 'hips', coin, 4, T(-.165 + i * .016, .895 - (i % 2) * .018, .205 + i * .004, Math.PI / 2, 0, .25 * (i - 2)));
  capelet(b, A, { color: black, inner: black2, drop: .34, rag: .085, out: .12 });
  hood(b, A, { color: black, inner: '#030204', r: .182, reach: .235, cy: 1.685 });
  // no face: a shape of dark in the hood, and two faint cold points where eyes would be
  hairFit(b, A.fm.k, () => { b.geo(new THREE.SphereGeometry(1, 28, 20).scale(.100, .128, .100), 'head', '#030204', 0, T(0, 1.650, .008)); for (const x of [.034, -.034]) b.geo(new THREE.SphereGeometry(.0058, 8, 6), 'head', '#6fb8d0', 7, T(x, 1.662, .106)); });
  return { id: 'barqueiro', A, b, scale: 1.075, lift: .05, sho: sx + .012, legScale: 1.2, weapon: 'bastao', face: { skin: '#07070a', blush: '#07070a', lash: '#030204', brow: '#07070a', eye: { col: '#14222a', dark: '#07070a', light: '#3c6272' }, iris: .42, sheet: 1 }, cloth: [] };
};
