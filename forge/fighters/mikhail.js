import { Builder, prof, avatar, YOUNG, skull, hairFit, cap, DEG } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { printer } from '../kit/suit.js'; import { drape, shell, strandlock } from '../kit/hair.js';
import { HC, HR } from '../kit/tailor.js'; import { V } from '../../src/core/math.js';
// Mikhail: the wild one. Lean fighter's body, half a smile, a short, round crop of sharp blue-black spikes, short jacket with a pale lining over a green sash.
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
  const A = avatar({ ...YOUNG, build: 1.3, wide: .038, neckK: 1.18, X: prof([1.0, .97], [1.14, 1.04], [1.32, 1.28], [1.5, 1.14]), jaw: [.009, .97], browS: .44, browY: .000, browH: 3.3, slant: .13, eye: [1.27, 1.60], nose: [.0045, .004] }), { J, body, sx, ex } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#efb68e', hair = '#131624', tip = '#1e2540', deep = '#0c0e18';
  skull(b, A, hair, skin, .084);
  // short jacket, sleeves rolled over the scarred arms, open over a low vest; collar, cuffs and lining are pale
  const vee = prof([1.15, 0], [1.24, .030], [1.36, .060], [1.47, .076]), C = { ...blacks('#dfe6ff', .08, .050), lining: '#aaa294', collar: '#b5ad9e', cuff: '#b5ad9e', cuff2: '#a39b8d', sash: '#1f7a55', sash2: '#17593f', legs: '#34343c' };
  const coat = hunter(b, A, C, skin, { seed: 7, sleeve: 'rolled', hem: .985, vee, open: prof([.90, .118], [1.0, .100], [1.15, .086], [1.3, .084], [1.42, .078], [1.5, .072]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .058 }, buttons: 1, boot: .38, skirt: null, mould: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 }, pad: .012, limb: 1.04, loose: .024, sash: { y0: .925, y1: .995 } });
  const { claw: K } = printer(b, body, J); { const sc = '#c8745a', S = (ax, s, p, q, w, bend = 0) => K(ax, s, p, q, w, sc, { off: .0022, mat: 1, ends: 1, bend }); S('trunk', 1, [1.385, -13], [1.315, 14], .0055, .006); S('trunk', 1, [1.30, -9], [1.335, 7], .0042);
    for (const [s, x, a, d, w] of [[1, .07, 60, 70, .0055], [1, .125, 95, -60, .0045], [1, .155, 40, 60, .004], [-1, .06, 100, -65, .005], [-1, .115, 50, 75, .0055], [-1, .165, 110, -50, .004]]) S('arm', s, [ex + x, a], [ex + x + .035, a + d], w); }
  hairFit(b, A.fm.k, () => hair_(b, hair, tip, deep));
  return { id: 'mikhail', A, b, scale: 0.968, lift: .055, sho: sx + .01, inkBody: .75, legScale: 1.5, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .70, scars: 1, nose: 1, mouth: 'smirk' }, cloth: coat.cloth, folds: coat.folds };
};
