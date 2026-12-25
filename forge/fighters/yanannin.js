import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, trousers, near, skinPart, rolled } from '../kit/tailor.js';
import { hood, capelet, sheet } from '../kit/l1.js';
import { noFace } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { surf } from '../kit/l3d.js';
// P02, the Yanannin: a small, reserved people who live hidden under the city. Grey hooded capes, smooth bone masks with nothing on them
// but two pale eyes, lanterns at the belt. a: the guide (pale ash cape, lantern at the left hip); b: darker, a satchel, lantern right.
const V2 = {
  a: { id: 'yanannin', cape: '#77767c', cape2: '#46454c', tunic: '#3c3a42', lamp: 1, scale: .70 },
  b: { id: 'yananninb', cape: '#55565e', cape2: '#303138', tunic: '#4a4038', lamp: -1, scale: .66, bag: 1 },
};
export function yanannin(k) {
  const o = V2[k];
  const A = avatar({ ...YOUNG, build: .10, muscle: null, headK: 1.16, neckK: .86, armL: 1.04, hand: .92, footK: .94, wide: .006 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A); A.fm.Mo = {};
  const skin = '#9c928c', leather = '#33261e', bone = '#d8cfbc', bone2 = '#a89c88', iron = '#55525a', light = '#ffc45a';
  b.mesh(body.clip((x, y) => min(y - .93, ny + .02 - y, wx - .055 - abs(x)))._relax(8).push(() => .014), { color: o.tunic, inner: '#1c1a20', th: .006, mat: 0 });
  b.mesh(body.clip((x, y) => min(x > 0 ? x - (wx - .055) : -x - (wx - .055), y - 1)).push(() => .006), { color: '#2a2224', mat: 5 });
  b.mesh(trousers(A, { top: .975, bot: .20, k: prof([.20, .012], [.4, .030], [.7, .022], [1.0, .010]) }), { color: '#2c2a30', th: .005 });
  b.mesh(body.clip((x, y) => min(.24 - y, y - .09)).push((x, y) => .012 + .002 * abs(Math.sin(y * 110))), { color: bone2, th: .003, mat: 0 });
  boots(b, A, { color: leather, sole: '#120c08', top: .13, off: .012, low: 1 });
  b.mesh(waist(A, .945, .995, .040), { color: leather, th: .012, mat: 5 });
  // the cape: all round the back and sides to the knee, a capelet over the shoulders
  sheet(b, (u, v) => { const a = lerp(1.30, 4.98, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.09, sx + .045 + .095 * v, smooth(0, .25, v)), rz = lerp(.10, .160 + .09 * v, smooth(0, .25, v)), fold = 1 + .09 * Math.sin(u * 36) * v, end = .48 + .035 * Math.sin(u * 61); return [rx * S * fold, ny + .012 - .09 * smooth(0, .3, v) * S * S - (ny - end) * v, C * rz * fold - .030]; }, 40, 14, { color: o.cape, inner: o.cape2, th: .008, bone: (x, y) => (y < .86 ? { hips: .6, [x > 0 ? 'thL' : 'thR']: .4 } : y < 1.05 ? { spine: .5, hips: .5 } : { chest: 1 }) });
  capelet(b, A, { color: o.cape, inner: o.cape2, drop: .36, rag: .045, out: .12, y: ny + .045 });
  b.geo(new THREE.TorusGeometry(.016, .005, 6, 14), 'chest', bone, 0, T(0, ny - .055, surf(A, 0, ny - .06) + .070));
  hood(b, A, { color: o.cape, inner: '#17161c', r: .150, reach: .125, cy: 1.672 });
  // the mask: a smooth oval of bone, a ridge down the middle, two slanted pale eyes. Head space of this build
  { const s = A.fm.k / 1.13, P = (x, y, z) => [x * s, 1.461 + (y - 1.461) * s, z * s], M = (x, y, z, rx, ry, rz, sc) => T(...P(x, y, z), rx, ry, rz, sc.map(v => v * s));
    b.geo(new THREE.SphereGeometry(1, 30, 22), 'head', '#141218', 0, M(0, 1.655, -.004, 0, 0, 0, [.094, .112, .098]));
    b.geo(new THREE.SphereGeometry(1, 30, 22), 'head', bone, 0, M(0, 1.628, .062, -.04, 0, 0, [.078, .102, .050]));
    b.geo(new THREE.SphereGeometry(1, 8, 16), 'head', bone2, 0, M(0, 1.640, .108, -.05, 0, 0, [.0050, .060, .008]));
    for (const e of [1, -1]) { b.geo(new THREE.SphereGeometry(1, 14, 10), 'head', '#161218', 0, M(e * .032, 1.640, .102, 0, e * .38, e * .24, [.023, .0125, .012])); b.geo(new THREE.SphereGeometry(1, 10, 8), 'head', '#d8fbf0', 7, M(e * .030, 1.639, .112, 0, e * .38, e * .24, [.011, .0058, .004])); } }
  // the lantern on its hook at the hip
  { const x = o.lamp * .195, y = .845, z = .085;
    b.geo(new THREE.CylinderGeometry(.004, .004, .085, 6), 'hips', iron, 4, T(x * .96, .935, z)); b.geo(new THREE.TorusGeometry(.016, .0035, 5, 12), 'hips', iron, 4, T(x, y + .062, z));
    b.geo(new THREE.ConeGeometry(.040, .034, 6), 'hips', iron, 4, T(x, y + .040, z)); b.geo(new THREE.CylinderGeometry(.026, .026, .062, 6), 'hips', light, 7, T(x, y - .006, z)); b.geo(new THREE.CylinderGeometry(.034, .034, .012, 6), 'hips', iron, 4, T(x, y - .042, z));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.geo(new THREE.CylinderGeometry(.0028, .0028, .066, 5), 'hips', iron, 4, T(x + Math.sin(a) * .029, y - .006, z + Math.cos(a) * .029)); } }
  if (o.bag) { const D = dress(b, A); D.strap('#4a3626', { dir: -o.lamp, off: .040 }); D.pouch('#5a4230', '#3c2a1e', { x: .17, y: .90, w: .11, h: .11, off: .075 }); }
  return { id: o.id, A, b, scale: o.scale, lift: 0, sho: sx + .01, weapon: null, face: { skin, sheet: 1, eye: { col: '#d8fbf0', dark: '#404a48', light: '#ffffff' } }, cloth: [] };
}
export default () => yanannin('a');
