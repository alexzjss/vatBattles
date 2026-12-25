import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, hairFit, skull, skinPart, trousers } from '../kit/tailor.js';
import { shell, flames, strandlock } from '../kit/hair.js';
import { cord, skirt, wrapArm, wrapShin } from '../kit/ato1.js';
import { age } from '../kit/l2a.js';
// 322, old Yamaji, master of the dojo: white hair swept up and back, a heavy white moustache and brows, the body of a man who never stopped.
// A sleeveless training coat of deep indigo open over the chest, bare arms with the forearms bound, a white belt tied in front with its two ends,
// wide dark trousers bound at the shins, cloth shoes.
// Original design: the reference gives the white hair, the moustache and the strength.
export default () => {
  const A = avatar({ ...ADULT, build: 1.75, headK: .91, neckK: 1.55, wide: .080, armL: 1.14, hand: 1.28, footK: 1.10, slant: .12, browS: .34, browH: 2.8, browY: -.004, eye: [1.0, .74], lid: .55, jaw: [.014, 1.07], nose: [.009, .007], arm: prof([0, 1.68], [.24, 1.76], [.45, 1.38], [.57, 1.62], [.72, 1.46], [.88, 1.16], [1, 1.16]), X: prof([1.0, 1.08], [1.15, 1.16], [1.32, 1.50], [1.5, 1.30]), Z: prof([1.0, 1.10], [1.15, 1.10], [1.32, 1.36], [1.5, 1.20]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b98d78', hair = '#dcdade', tip = '#f4f4f6', indigo = '#222a4a', indigo2 = '#121730', white = '#d8d2c4', black = '#17151a', red = '#7a2024';
  skull(b, A, hair, skin);
  // bare chest and arms
  b.mesh(skinPart(A, (x, y) => min(y - 1.06, (abs(x) < .11 ? ny + .012 : 1.66) - y)), { color: skin, mat: 1 });
  // the training coat: no sleeves, open in a deep V
  const open = (x, y) => .012 + .105 * smooth(1.08, 1.47, y);
  b.mesh(body.clip((x, y, z) => min(y - .98, ny + .010 - y, sx - .030 - abs(x), z > 0 ? abs(x) - open(x, y) : 1))._relax(5).push(() => .018), { color: indigo, inner: indigo2, th: .009 });
  for (const s of [-1, 1]) cord(b, 'chest', white, [[s * .112, 1.500, .075], [s * .104, 1.420, .168], [s * .070, 1.300, .202], [s * .034, 1.175, .178], [s * .012, 1.085, .170]], .010);
  for (const s of [-1, 1]) b.mesh(body.clip((x, y) => min(x * s - (sx - .052), sx - .026 - x * s, y - 1.24)).push(() => .024), { color: white, th: .006 });
  // bound forearms, a red cord at each wrist
  for (const s of ['L', 'R']) { wrapArm(b, A, s, ex + .055, wx - .010, white, .009); wrapArm(b, A, s, wx - .050, wx - .028, red, .016); }
  b.mesh(skinPart(A, (x, y) => min(abs(x) - (wx - .020), y - 1.0)), { color: skin, mat: 1 });
  // wide trousers, bound shins and cloth shoes
  b.mesh(trousers(A, { top: 1.0, bot: .36, k: prof([.36, .014], [.52, .062], [.80, .052], [1.0, .016]) }), { color: black, th: .006 });
  for (const s of ['L', 'R']) { wrapShin(b, A, s, .10, .385, white, .016); wrapShin(b, A, s, .360, .385, indigo, .024); }
  b.mesh(A.shoes.clip((x, y) => y - .008).push(() => .007), { color: black, mat: 0 }); for (const s of [1, -1]) { const f = J[s > 0 ? 'ftL' : 'ftR']; b.geo(new THREE.BoxGeometry(.112, .024, .255), s > 0 ? 'ftL' : 'ftR', white, 5, T(f.x, .004, f.z + .060)); }
  // the belt, its knot and ends
  b.mesh(waist(A, .955, 1.045, .040), { color: white, th: .014 }); b.mesh(waist(A, .996, 1.004, .056), { color: indigo, th: .005 });
  b.geo(new THREE.SphereGeometry(.038, 14, 10), 'hips', white, 0, T(.012, .998, .212, 0, 0, 0, [1.2, .9, .7]));
  for (const s of [-1, 1]) b.geo(new THREE.BoxGeometry(.050, .260, .012), 'hips', white, 0, T(.012 + s * .050, .866, .232, -.06, 0, s * .26));
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.05, brow: .66, side: -.02, nape: -.60 });
    // swept up from the brow and back, in heavy points
    flames(b, hair, tip, [
      { el: 46, az: [-60, 60], n: 7, L: .15, w: .044, rise: .50, dir: [0, .7, -.9] },
      { el: 72, az: [0, 360], n: 8, L: .14, w: .046, rise: .42, dir: [0, .15, -1] },
      { el: 36, az: [64, 296], n: 11, L: .14, w: .040, rise: .45, dir: [0, -.1, -1] },
      { el: 8, az: [96, 264], n: 9, L: .11, w: .036, rise: .35, dir: [0, -.8, -.6] },
    ], { seed: 22 });
    // the brows: two heavy white wings
    for (const s of [-1, 1]) for (const [dy, w, out] of [[0, .011, 0], [.008, .008, .010]]) b.lock({ path: [V(s * .012, 1.630 + dy, .122), V(s * .042, 1.644 + dy, .124), V(s * (.072 + out), 1.652 + dy, .108), V(s * (.104 + out), 1.644 + dy * 1.6, .072)], w, color: hair, tip, c: [0, 1.66, 0], th: .6, seg: 16, belly: .4, root: .6, sharp: .9, puff: .2 });
    // the moustache, down past the chin, and a short tuft under the lip
    for (const s of [-1, 1]) { b.lock({ path: [V(s * .002, 1.566, .128), V(s * .030, 1.560, .128), V(s * .052, 1.540, .114), V(s * .064, 1.496, .096)], w: .019, color: hair, tip, c: [0, 1.56, 0], th: .65, seg: 18, belly: .35, root: .75, sharp: 1, puff: .3 }); b.lock({ path: [V(s * .006, 1.564, .126), V(s * .030, 1.548, .122), V(s * .038, 1.522, .110), V(s * .036, 1.492, .098)], w: .011, color: hair, tip, c: [0, 1.56, 0], th: .6, seg: 14, belly: .4, puff: .2 }); }
    for (const x of [-.012, .012, 0]) b.lock({ path: [V(x * .5, 1.522, .110), V(x, 1.508, .114), V(x * 1.3, 1.490, .108), V(x * 1.4, 1.472 - (x ? 0 : .010), .098)], w: .012, color: hair, tip, c: [0, 1.52, 0], th: .5, seg: 12, belly: .4, puff: .2 });
  });
  skirt(b, { y0: .99, y1: .74, r0: .200, r1: .262, color: indigo, inner: indigo2, gap: .55, trim: white, hem: .018, off: .004, rows: 10 });
  return { id: 'yamaji', A, b, scale: 1.03, lift: .05, sho: sx + .015, legScale: 1.3, weapon: null, face: { skin, blush: '#a8705a', lash: '#8a847e', brow: '#e2e0e4', eye: { col: '#8aa4b4', dark: '#2a3842', light: '#d0e0e8' }, iris: .55, bags: 1, mouth: 'flat', marks: age() }, cloth: [] };
};
