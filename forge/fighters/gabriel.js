import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, boots, hairFit, trousers, near, skull } from '../kit/tailor.js';
import { sheet, hood, capelet, strips } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { reach } from '../kit/l2b.js';
import { cord } from '../kit/ato1.js';
// 332, Gabriel the assassin. He shares his picture with Jack (215), so he has his own marks: an ash-grey hood with a faded violet woven border,
// a bronze ring on the breast, a violet cord round the waist, and two long straight swords standing over the shoulders in a V (never crossed).
export default () => {
  const A = avatar({ ...ADULT, build: .92, headK: .95, slant: .10, browS: .26, eye: [1.04, .88], lid: .62, wide: .040 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#3a2e30', coat = '#34343a', coat2 = '#1b1b20', leather = '#26232a', leather2 = '#141318', cloth = '#202126', violet = '#54406e', violet2 = '#2e2240', bronze = '#8a6a40', steel = '#b8c0cc';
  skull(b, A, '#0c0a0e', skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx + .070 - abs(x))).push(() => .006), { color: cloth, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - .98, ny - .006 - y, wx - .09 - abs(x)))._relax(8).push((x, y) => .024), { color: coat, inner: coat2, th: .008, mat: 0 });
  b.mesh(trousers(A, { top: .975, bot: .32, k: prof([.32, .014], [.46, .040], [.62, .034], [.85, .022], [1.0, .010]) }), { color: cloth, th: .005, sim: { grow: (x, y) => .010 + .022 * near(y, .46, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.35, .33, y), .16), drop: .2 } });
  boots(b, A, { color: leather, sole: '#08070a', top: .36, off: .018, cuff: leather2 });
  strips(b, { color: coat, inner: coat2, n: 9, r0: .172, r1: .245, y0: .99, y1: .48, seed: 7, wide: .70, off: .5 });
  // the mask and the hood
  hairFit(b, A.fm.k, () => { b.geo(new THREE.CylinderGeometry(.134, .072, .118, 26, 3, true, -1.75, 3.5), 'head', leather2, 5, T(0, 1.555, .008, 0, 0, 0, [1, 1, 1.05])); b.geo(new THREE.BoxGeometry(.012, .10, .012), 'head', leather, 5, T(0, 1.553, .116, .42)); });
  hood(b, A, { color: coat, inner: coat2, r: .176, reach: .185 });
  capelet(b, A, { color: coat, inner: coat2, drop: .20, rag: .03, out: .085 });
  // the woven border of the hood: a violet band round its opening, with small pale stitches
  hairFit(b, A.fm.k, () => { const pts = []; for (let i = 0; i <= 24; i++) { const a = lerp(-2.45, 2.45, i / 24), top = Math.cos(a), R = .176, z = .185 * (.62 + .38 * max(0, top)); pts.push([Math.sin(a) * R * .90, 1.690 + (top > 0 ? top * 1.10 : top * 1.25) * R + .012, z + .002]); }
    cord(b, 'head', violet, pts, .0115, 0); for (let i = 1; i < 24; i += 2) b.geo(new THREE.OctahedronGeometry(.0055), 'head', '#a89ac0', 5, T(pts[i][0] * 1.015, pts[i][1] * 1.0 + .001, pts[i][2] + .010)); });
  // two straight swords on the back, hilts over the shoulders, points meeting low: a V
  for (const s of [1, -1]) {
    const lo = V(s * .045, .96, -.200), hi = V(s * .200, 1.50, -.180), d = hi.clone().sub(lo).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), at = (g, t, c, mt) => b.geo(g.applyQuaternion(Q).translate(...lo.clone().addScaledVector(d, t).toArray()), 'chest', c, mt);
    const len = hi.distanceTo(lo), sc = new THREE.CylinderGeometry(.027, .020, len, 8); sc.scale(1.1, 1, .55); at(sc, len / 2, leather2, 5);
    for (const t of [.04, len * .55, len - .02]) { const g = new THREE.CylinderGeometry(.031, .031, .03, 8); g.scale(1.1, 1, .6); at(g, t, bronze, 4); }
    at(new THREE.BoxGeometry(.11, .020, .030), len + .012, steel, 4); at(new THREE.CylinderGeometry(.0165, .0165, .20, 8), len + .12, leather, 0);
    for (let i = 0; i < 4; i++) at(new THREE.TorusGeometry(.0172, .0038, 5, 8).rotateX(Math.PI / 2), len + .055 + i * .044, violet, 0);
    at(new THREE.TorusGeometry(.022, .0065, 6, 14), len + .242, bronze, 4);
  }
  const D = dress(b, A);
  for (const d of [1, -1]) D.strap(leather, { dir: d, y: 1.17, off: .042 });
  // the ring where the straps meet, hanging in front
  { const y = 1.17, z = reach(A, 0, y) + .062; b.geo(new THREE.TorusGeometry(.040, .009, 8, 26), 'chest', bronze, 4, T(0, y, z)); b.geo(new THREE.TorusGeometry(.020, .0045, 6, 18), 'chest', bronze, 4, T(0, y, z + .004)); for (const a of [0, 1.5708, 3.1416, 4.7124]) b.geo(new THREE.BoxGeometry(.006, .020, .006), 'chest', bronze, 4, T(Math.cos(a) * .030, y + Math.sin(a) * .030, z, 0, 0, a + 1.5708)); }
  D.belt(leather2, { y: .985, h: .050, off: .050 }); D.band(violet, .975, { h: .016, off: .062 }); D.pouch(leather, leather2, { x: -.18, off: .078 });
  D.hang('cord', .085, { z: .200, len: .34, w: .040, color: violet, inner: violet2, y: .97 });
  D.pauldron(leather, bronze, { side: 'R', r: .082, plates: 2 });
  D.bracer(leather2, bronze, { from: .28, to: .97, off: .012, at: [.12, .5, .9] });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .020), wx + .056 - x * s, y - 1)).push(() => .005), { color: leather2, mat: 5 }); D.shin(null, bronze, { side: n, y0: .15, y1: .34, off: .030, at: [.2, .8] }); });
  return { id: 'gabriel', A, b, scale: 1.02, lift: .05, sho: sx + .01, weapon: null, legScale: 1.3, face: { skin, blush: '#2e2226', lash: '#08060a', brow: '#14101a', eye: { col: '#ff4a58', dark: '#8a0c18', light: '#ffd0c8' }, iris: .66, sheet: 1 }, cloth: [] };
};
