import { THREE, Builder, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, hairFit, trousers, near, prof } from '../kit/tailor.js';
import { abyssHead, claws, strips } from '../kit/l1.js';
import { noFace, bolt } from '../kit/prologo.js';
import { stud } from '../kit/l2a.js';
import { fin } from '../kit/l3a.js';
// 302, the Sin of Wrath: no picture, only the voice that speaks of "my claws". A man's shape in dark red hide, enormous through the shoulders and narrow
// at the waist, long arms ending in long black claws. A heavy skull with a ridged brow, burning eyes and bared teeth; embers show in cracks of the skin.
// He wears only what is left of a black loin cloth and wraps at the wrists and shins.
export default () => {
  const A = avatar({ ...ADULT, build: 1.6, headK: .90, neckK: 1.5, wide: .080, armL: 1.32, hand: 1.55, footK: 1.18, arm: prof([0, 1.55], [.24, 1.62], [.45, 1.28], [.57, 1.52], [.72, 1.36], [.88, 1.05], [1, 1.12]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A);
  const hide = '#3f1112', deep = '#22080a', black = '#141014', horn = '#1c1214', ember = '#ff6a1a', wrap_ = '#2a2226';
  b.mesh(body.clip((x, y) => y - .02), { color: hide, mat: 1 });
  abyssHead(b, A, { skin: hide, eye: '#ff9a10', grin: 0, ridge: deep });
  // a heavy skull: a shelf of bone over the eyes, hard cheekbones, a jutting jaw with two rows of long fangs, a low crest
  hairFit(b, A.fm.k, () => {
    for (const s of [1, -1]) {
      b.lock({ path: [V(0, 1.678, .132), V(s * .040, 1.694, .134), V(s * .082, 1.716, .106), V(s * .112, 1.728, .050)], w: .030, th: .8, color: hide, tip: deep, c: [0, 1.6, 0], mat: 5, seg: 14, belly: .35, root: .9, sharp: .8, puff: 0, ridge: 0 });
      b.lock({ path: [V(s * .022, 1.624, .126), V(s * .066, 1.626, .112), V(s * .100, 1.644, .070), V(s * .116, 1.664, .020)], w: .019, th: .8, color: hide, tip: deep, c: [0, 1.6, 0], mat: 5, seg: 12, belly: .35, root: .9, sharp: .8, puff: 0, ridge: 0 });
      for (const [x, y, len, up] of [[.040, 1.560, .050, 1], [.018, 1.562, .026, 1], [.028, 1.598, .032, -1], [.008, 1.598, .022, -1]]) b.geo(new THREE.ConeGeometry(.0078, len, 5), 'head', '#c9b89a', 5, T(s * x, y + up * len * .3, .118 - x * .25, up > 0 ? .15 : Math.PI, 0, -s * .08));
    }
    b.geo(new THREE.SphereGeometry(1, 20, 12).scale(.070, .030, .056), 'head', deep, 5, T(0, 1.545, .064));
    b.geo(new THREE.BoxGeometry(.074, .026, .012), 'head', '#0c0406', 0, T(0, 1.580, .112));
    for (let i = 0; i < 6; i++) { const a = .05 + i * .40; stud(b, 'head', [0, 1.660 + Math.cos(a) * .132, .012 - Math.sin(a) * .106 + .012], [0, Math.cos(a), -Math.sin(a) - .5], horn, .017, .060 - i * .005, 5); }
  });
  // long claws: thicker and longer than any man's, and a spur along each forearm and at the elbows
  claws(b, A, horn, .21, .0165);
  both((s, n) => { const E = J['fo' + n]; for (let i = 0; i < 3; i++) { const x = s * (abs(E.x) + .02 + i * .085); fin(b, i ? 'fw' + n : 'fo' + n, [x, E.y, E.z - .040], [x + s * .03, E.y, E.z - .105], [x + s * .115, E.y, E.z - .125], .020 - i * .004, horn, '#3a2024', .7, 5); } });
  // ridges down the back and over the shoulders
  for (let i = 0; i < 7; i++) { const y = 1.43 - i * .065; let z = 0; for (let k = 0; k < body.n; k++) { const p = body.v(k); if (abs(p[0]) < .05 && abs(p[1] - y) < .03) z = min(z, p[2]); } stud(b, y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine', [0, y, z + .008], [0, .45, -1], horn, .024 - i * .0022, .11 - i * .010, 5); }
  both((s, n) => { for (let i = 0; i < 3; i++) { const x = s * (sx - .04 + i * .048); stud(b, i ? 'up' + n : 'chest', [x, J['up' + n].y + .085 - i * .022, -.012], [s * (.25 + i * .25), 1, -.35], horn, .022, .095 - i * .016, 5); } });
  // embers in the cracks of the hide
  { const surf = (x, y, back) => { let z = null; for (let k = 0; k < body.n; k++) { const p = body.v(k); if (abs(p[0] - x) < .022 && abs(p[1] - y) < .022 && (z === null || (back ? p[2] < z : p[2] > z))) z = p[2]; } return (z ?? 0) + (back ? -.004 : .004); }, at = y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine';
    for (const [pts, w, back] of [[[[.02, 1.36], [.06, 1.32], [.05, 1.27], [.10, 1.23]], .0042], [[[-.04, 1.20], [-.02, 1.15], [-.06, 1.10]], .0032], [[[-.13, 1.38], [-.09, 1.33], [-.11, 1.28]], .0034], [[[.01, 1.40], [-.03, 1.30], [.02, 1.22], [-.01, 1.12]], .0048, 1], [[[.12, 1.36], [.07, 1.29], [.10, 1.21]], .0034, 1]]) bolt(b, at(pts[1][1]), ember, pts.map(([x, y]) => [x, y, surf(x, y, back)]), w);
    both((s, n) => { const E = J['fo' + n], x0 = abs(J['up' + n].x); bolt(b, 'up' + n, ember, [[s * (x0 + .06), E.y + .02, .075], [s * (x0 + .12), E.y - .01, .074], [s * (x0 + .17), E.y + .012, .060]], .0034); }); }
  // what is left of a black cloth at the hips, torn breeches to the knee, wraps
  b.mesh(trousers(A, { top: .995, bot: .53, k: prof([.53, .014], [.75, .018], [1.0, .012]) }), { color: black, th: .006, mat: 0 });
  b.mesh(waist(A, .955, 1.035, .030), { color: wrap_, th: .012, mat: 0 });
  strips(b, { color: black, inner: '#080608', n: 9, r0: .175, r1: .235, y0: 1.0, y1: .52, seed: 7, wide: .55 });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .15), wx - .02 - x * s, y - 1)).push(() => .007), { color: wrap_, th: .006, mat: 6 }); b.mesh(body.clip((x, y) => min(x * s - .005, .3 - x * s, y - .11, .36 - y)).push(() => .008), { color: wrap_, th: .006, mat: 6 });
    for (let i = -1; i <= 1; i++) stud(b, 'to' + n, [J['to' + n].x + i * .034, .030, J['to' + n].z + .045], [i * .2, -.1, 1], horn, .012, .055, 5); });
  return { id: 'ira', A, b, scale: 1.16, lift: 0, sho: sx + .04, legScale: 1.35, weapon: null, face: { skin: hide, blush: hide, lash: deep, brow: deep, eye: { col: hide, dark: deep, light: hide } }, cloth: [] };
};
