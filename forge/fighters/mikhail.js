import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, YOUNG, min, max, abs, span, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { printer } from '../kit/suit.js'; import { lay, mane, forelock, strandlock, lower } from '../kit/hair.js';
export default () => {
  const A = avatar({ ...YOUNG, jaw: [.006, .94], browS: .4, browY: -.004, browH: 2.4, slant: .12, eye: [1.24, 1.50] }), { J, body, sx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(8), green = '#20463a', wh = '#e6dfdc', skin = '#efb68e', hair = '#36353c', tip = '#45444d';
  skull(b, A, hair, skin, .084);
  // short jacket: turned collar, sleeves rolled over the scarred arms, open over a low vest
  const vee = prof([1.17, 0], [1.24, .026], [1.36, .054], [1.47, .072]);
  const coat = hunter(b, A, blacks('#dfe6ff', .08, .050), skin, { seed: 7, sleeve: 'rolled', hem: .905, vee, open: prof([.90, .112], [1.0, .092], [1.15, .078], [1.3, .076], [1.42, .072], [1.5, .070]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .062 }, buttons: 1, boot: .38, skirt: null });
  const { claw: K } = printer(b, body, J); { const sc = '#c8745a', S = (ax, s, p, q, w, bend = 0) => K(ax, s, p, q, w, sc, { off: .0022, mat: 1, ends: 1, bend }); S('trunk', 1, [1.385, -13], [1.315, 14], .0055, .006); S('trunk', 1, [1.30, -9], [1.335, 7], .0042);
    for (const [s, x, a, d, w] of [[1, .07, 60, 70, .0055], [1, .125, 95, -60, .0045], [1, .155, 40, 60, .004], [-1, .06, 100, -65, .005], [-1, .115, 50, 75, .0055], [-1, .165, 110, -50, .004]]) S('arm', s, [ex + x, a], [ex + x + .035, a + d], w); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75);
    lay(b, hair, tip, [[96, 13, 50, .038, .60, .010], [74, 13, 58, .042, .78, .020], [50, 12, 60, .044, .80, .030]], { seed: 7, k: 1.15, swirl: 14, tilt: 18 }); // sides and nape fall, only the crown stands
    mane(b, hair, tip, [[34, [104, 134, 166], .10, .050, .5, .1, .6], [52, [84, 118, 152, 180], .10, .050, .55, .45, .5], [68, [[-16], [8], [30], 58, 104, 150], .085, .046, .65, .65, .35]], { seed: 7 });
    forelock(b, hair, tip, [[-78, -.128, 1.612, .034, .02], [-52, -.112, 1.665, .044, .05], [-24, -.052, 1.648, .050, .07, -.012], [2, .014, 1.606, .050, .085, .014], [30, .072, 1.662, .048, .07, .012], [54, .118, 1.65, .044, .05], [78, .130, 1.606, .034, .02]]);
    lower(b, 0.74);
  });
  return { id: 'mikhail', A, b, scale: 0.962, lift: .055, sho: sx + .01, inkBody: .5, legScale: 1.45, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .92, scars: 1 }, cloth: coat.cloth, folds: coat.folds };
};
