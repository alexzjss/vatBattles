import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, YOUNG, min, max, abs, span, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { printer } from '../kit/suit.js'; import { lay, halo, forelock } from '../kit/hair.js';
export default () => {
  const A = avatar({ ...YOUNG, jaw: [.006, .94], browS: .4, browY: -.004, browH: 2.4, slant: .12, eye: [1.24, 1.50] }), { J, body, sx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(8), green = '#20463a', wh = '#e6dfdc', skin = '#efb68e', hair = '#2f3241', tip = '#424659';
  skull(b, A, hair, skin, .084);
  // short jacket: turned collar, sleeves rolled over the scarred arms, open over a low vest
  const vee = prof([1.17, 0], [1.24, .026], [1.36, .054], [1.47, .072]);
  const coat = hunter(b, A, blacks('#dfe6ff', .08, .050), skin, { seed: 7, sleeve: 'rolled', hem: .905, vee, open: prof([.90, .112], [1.0, .092], [1.15, .078], [1.3, .076], [1.42, .072], [1.5, .070]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .062 }, buttons: 1, boot: .38, skirt: null });
  const { claw: K } = printer(b, body, J); { const sc = '#c8745a', S = (ax, s, p, q, w, bend = 0) => K(ax, s, p, q, w, sc, { off: .0022, mat: 1, ends: 1, bend }); S('trunk', 1, [1.385, -13], [1.315, 14], .0055, .006); S('trunk', 1, [1.30, -9], [1.335, 7], .0042);
    for (const [s, x, a, d, w] of [[1, .07, 60, 70, .0055], [1, .125, 95, -60, .0045], [1, .155, 40, 60, .004], [-1, .06, 100, -65, .005], [-1, .115, 50, 75, .0055], [-1, .165, 110, -50, .004]]) S('arm', s, [ex + x, a], [ex + x + .035, a + d], w); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75);
    lay(b, hair, tip, [[92, 14, 52, .036, .30, -.004], [70, 14, 56, .042, .30, .004]], { seed: 7, k: 1.12, swirl: 10, tilt: 22 }); // sides and nape, under the crown
    halo(b, hair, tip, [[-18, 116, 244, 7, .060, .036, .45, .016, -.8, .3], [2, 92, 268, 9, .078, .042, .65, .024, -.3, .3], [22, 76, 284, 10, .082, .046, .72, .022, .25, .25], [42, 56, 304, 10, .080, .048, .72, .012, .6, .2], [60, -58, 58, 6, .068, .044, .75, .0, .9, .35], [62, 84, 276, 7, .072, .048, .80, .004, .6, .25], [82, 0, 300, 5, .060, .046, .85, .0, .5, .35]], { seed: 11 });
    // one heavy sweep across the brow that forks over the nose, a gap, and a smaller wedge on the other side
    forelock(b, hair, tip, [[-14, .016, 1.586, .056, .020, -.030], [-34, -.026, 1.630, .046, .022, -.022], [-60, -.086, 1.664, .040, .02], [34, .080, 1.646, .046, .022, .014], [58, .112, 1.626, .032, .02], [-84, -.128, 1.602, .026, .01], [82, .130, 1.602, .026, .01]]);
  });
  return { id: 'mikhail', A, b, scale: 0.962, lift: .055, sho: sx + .01, inkBody: .5, legScale: 1.45, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .92, scars: 1 }, cloth: coat.cloth, folds: coat.folds };
};
