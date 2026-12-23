import { Builder, prof, avatar, YOUNG, skull, hairFit, cap, smooth } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { drape, shell, strandlock } from '../kit/hair.js';
import { HC, HR } from '../kit/tailor.js'; import { V, DEG } from '../../src/core/math.js';
// Shinkai: the cold one. Slim and long, a short, round crop of sharp blue-black spikes, a white shirt hanging open in a torn black coat lined with wine.
// The hair, spike by spike, measured on the drawing: a round crown of short sharp points leaning to his right, a jagged fringe that leaves the eyes clear, ears out.
const LEAN = V(.42, .88, -.22).normalize(), C = V(...HC), on = (d, r) => V(HC[0] + d.x * HR[0] * r, HC[1] + d.y * HR[1] * r, HC[2] + d.z * HR[2] * r), un = p => V((p.x - HC[0]) / HR[0], (p.y - HC[1]) / HR[1], (p.z - HC[2]) / HR[2]);
const CROWN = V(.08, .96, -.26).normalize();
/** one point of the outline: it grows from the skull on the crown side of its tip, swells over it and ends exactly at the tip */
function spike(b, color, tip, T, w, { back = .55, lift = 1.14, flick = 0, i = 0, crown = CROWN } = {}) {
  const d = un(T).normalize(), root = d.clone().lerp(crown, back).normalize(), mid = d.clone().lerp(crown, back * .3).normalize();
  strandlock(b, color, tip, [on(root, .98), on(mid, lift).add(V(0, flick, 0)), T], w, { th: .42, thTip: .5, seg: 16, belly: .3, root: .8, sharp: 1.05, puff: .7, ridge: .4, clean: 1, st: i });
}
function hair_(b, hair, tip, deep) {
  shell(b, deep, { k: 1.07, brow: .62, side: .06, nape: -.62 }); shell(b, hair, { k: 1.09, brow: .70, side: .22, nape: -.40 });
  // the outline seen from the front, from his right jaw over the top to his left ear: [x, y, z, half-width]
  [[-.150, 1.580, .020, .034], [-.176, 1.622, .010, .040], [-.200, 1.678, -.005, .045], [-.176, 1.718, .030, .044], [-.200, 1.782, -.005, .054], [-.146, 1.806, .035, .050], [-.132, 1.868, -.010, .056], [-.058, 1.858, .040, .052], [-.020, 1.878, -.030, .054], [.048, 1.870, .020, .054], [.106, 1.840, .035, .052], [.162, 1.818, -.010, .050], [.202, 1.740, .000, .052], [.176, 1.718, .030, .040]]
    .forEach(([x, y, z, w], i) => spike(b, hair, tip, V(x, y, z), w, { i, back: .6, crown: y > 1.7 ? LEAN : CROWN }));
  // the rest of the head: locks that lie the way the hair falls from the crown, only their points standing off. [elevation, azimuths, length, half-width, how far the point stands, droop]
  [[70, [30, 100, 165, -130, -55], .072, .064, .80, 0], [46, [60, 104, 140, 176, -148, -112, -68], .090, .062, .62, .006], [22, [68, 96, 128, 160, -168, -136, -104, -74], .096, .052, .52, .012],
    [0, [112, 142, 172, -158, -126], .082, .046, .45, .016], [-22, [130, 160, -170, -142], .064, .038, .40, .016]]
    .forEach(([el, azs, L, w, up, droop], row) => azs.forEach((az, i) => {
      if (el < 30 && az > 0 && az < 100) return; // round his left ear
      const e = (el + (i % 2 ? 6 : -5)) * DEG, a = az * DEG, d = V(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)), f = d.clone().sub(CROWN); f.addScaledVector(d, -f.dot(d)).add(V(-.35, el < 10 ? -.5 : 0, 0)).normalize();
      const len = L * [1.08, .9, 1, .84][i % 4], p1 = on(d, 1.14), T = p1.clone().addScaledVector(f, len * .72).addScaledVector(d, len * up).add(V(0, -droop, 0));
      strandlock(b, hair, tip, [on(d.clone().addScaledVector(f, -.75).normalize(), .97), p1, T], w, { th: .36, thTip: .5, seg: 18, belly: .36, root: .75, sharp: 1.05, puff: .75, ridge: .35, clean: 1, st: row * 5 + i });
    }));
  // short points over and behind each ear, falling
  [1, -1].forEach(s => [[.110, 1.712, .030, .126, 1.650, .026], [.112, 1.716, -.010, .140, 1.650, -.032], [.096, 1.690, -.052, .112, 1.608, -.076]].forEach(([x, y, z, tx, ty, tz], i) => strandlock(b, hair, tip, [V(s * x * .85, y + .045, z), V(s * (x + .026), y, z), V(s * tx, s > 0 && i < 2 ? ty + .026 : ty, tz)], .032, { th: .34, seg: 14, clean: 1, st: 50 + i })));
  // the fringe: parted over his left brow, most of it swept across to his right. [root azimuth, root height, tip x, tip y, half-width, arch, bend, hook]
  drape(b, hair, tip, [[-70, 46, -.128, 1.588, .028, .02, -.012], [-48, 54, -.104, 1.640, .032, .025, -.004], [-24, 62, -.066, 1.674, .032, .03, .004],
    [16, 70, -.034, 1.664, .034, .035, .016], [24, 66, -.002, 1.672, .028, .03, .012], [30, 64, .052, 1.700, .026, .02, -.006],
    [44, 56, .086, 1.660, .030, .025, .002], [60, 50, .104, 1.668, .028, .02, .002]]);
  // short locks in front of the ears, the longer one on his right
  [[-1, 1.566, .030], [1, 1.640, .022]].forEach(([s, y, w], i) => strandlock(b, hair, tip, [V(s * .096, 1.720, .064), V(s * (s > 0 ? .112 : .128), 1.672, .080), V(s * (s > 0 ? .104 : .122), y, .082)], w, { th: .34, seg: 14, clean: 1, st: 40 + i }));
}
export default () => {
  const A = avatar({ ...YOUNG, build: 1.12, wide: .034, neckK: 1.12, X: prof([1.0, .96], [1.14, 1.02], [1.32, 1.24], [1.5, 1.12]), jaw: [.006, .93], browS: .42, browY: -.004, browH: 2.3, slant: .13, eye: [1.26, 1.39] }), { sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f2c3a4', hair = '#131624', tip = '#1e2540', deep = '#0c0e18';
  skull(b, A, hair, skin, .084);
  const C = { ...blacks('#3f6fe0', .058), shirt: '#cfcad6', shirtIn: '#b9b3c4', vest: '#26242e', lining: '#4a1322', collarIn: '#3c0f1c' };
  const coat = hunter(b, A, C, skin, { seed: 3, sleeve: 'long', vee: prof([1.392, 0], [1.402, .034], [1.43, .054], [1.47, .070]), open: prof([.94, .098], [1.08, .090], [1.2, .098], [1.32, .104], [1.42, .098], [1.5, .088]), collar: 'storm', gap: 46, boot: .37, lapel: { y0: 1.10, y1: 1.360, w: .062 }, buttons: 1, mould: { chest: 1.02, waist: .94, hip: .95 }, pad: .010,
    shirt: { open: prof([.88, .050], [1.0, .034], [1.15, .032], [1.28, .042], [1.40, .062], [1.48, .072]), hem: .885 }, skirt: { front: 25, back: 183, len: .61, flare: .17, tail: q => .14 * smooth(.35, 1, q), rag: .05 } });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.75); hair_(b, hair, tip, deep); });
  return { id: 'shinkai', A, b, scale: 0.985, lift: .065, sho: sx + .01, legScale: 1.6, weapon: 'katana', face: { skin, lash: '#15131b', brow: '#1c1b24', eye: { col: '#6d7690', dark: '#1f2130', light: '#b7c0dc' }, iris: .8, hatch: 1, bags: 1 }, cloth: coat.cloth, folds: coat.folds };
};
