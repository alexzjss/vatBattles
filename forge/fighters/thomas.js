import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, YOUNG, min, max, abs, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { mane, forelock, strandlock, lower } from '../kit/hair.js';
export default () => {
  const A = avatar({ ...YOUNG, headK: .98, jaw: [.009, .92], browS: .32, browY: -.004, slant: .11, eye: [1.20, 1.21] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(11), olive = '#4d5950', gold = '#cfa95c', dark = '#262129', skin = '#f7d5bf', hair = '#d9d5e4';
  skull(b, A, '#b9b4ca', skin, .084);
  // the formal cut: closed on the slant, short shoulder cape, full even skirt
  const coat = hunter(b, A, blacks('#2fa860', .040), skin, { sleeve: 'long', neck: 'high', open: null, mantle: 1.285, collar: { h: .085, out: .034, gap: 24 }, skirt: { front: 9, back: 178, len: .62, flare: .21, tail: () => .03, pleat: 3 } });
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75);
    mane(b, hair, '#efecf6', [[-20, [108, 136, 168], .05, .046, .25, -1, 0], [6, [82, 102, 126, 152, 180], .065, .047, .35, -.8, .25], [30, [64, 88, 114, 140, 168], .07, .048, .38, -.45, .3], [52, [50, 80, 112, 146, 178], .07, .048, .42, -.05, .3], [70, [18, 60, 120], .06, .046, .5, .3, .05]], { seed: 13 });
    forelock(b, hair, '#efecf6', [[-78, -.126, 1.608, .034, .02], [-52, -.102, 1.640, .042, .045], [-26, -.060, 1.646, .046, .06], [0, -.008, 1.630, .042, .07, .012], [26, .050, 1.654, .046, .06], [52, .098, 1.632, .042, .045], [78, .126, 1.602, .034, .02]]);
    lower(b, 0.8);
    strandlock(b, hair, '#f4f2fb', [[.0, 1.80, .0], [-.035, 1.90, .02], [.05, 1.95, .03], [.12, 1.88, .045]], .022, { th: .4 });
  });
  return { id: 'thomas', A, b, scale: 0.976, lift: .075, sho: sx + .01, legScale: 1.2, weapon: 'spear', face: { skin, blush: '#e8b09a', lash: '#3a3440', brow: '#9a94a8', eye: { col: '#b59b46', dark: '#54421e', light: '#f0e29a' }, iris: .9 },
    cloth: coat };
};
