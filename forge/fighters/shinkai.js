import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, YOUNG, min, max, abs, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { lay, mane, forelock, strandlock, lower } from '../kit/hair.js';
export default () => {
  const A = avatar({ ...YOUNG, jaw: [.006, .93], browS: .42, browY: -.004, browH: 2.3, slant: .13, eye: [1.26, 1.39] }), { J, body, sx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(5), skin = '#f2c3a4', white = '#ece6ee', tee = '#2c2a34', navy = '#2d2e40', SH = '#383a44', SH2 = '#454854';
  skull(b, A, SH, skin, .084);
  // the long cut: tall flared collar, high-necked vest, narrow coat down to the shins with swallow tails
  const coat = hunter(b, A, blacks('#3f6fe0', .045), skin, { sleeve: 'long', neck: 'high', open: prof([.96, .080], [1.1, .066], [1.3, .070], [1.42, .066], [1.5, .064]), lapel: .046, collar: { h: .125, out: .070, gap: 38 }, skirt: { front: 24, back: 176, len: .70, flare: .19, tail: q => .16 * smooth(.35, 1, q) } });
  hairFit(b, A.fm.k, () => {
    cap(b, SH, 1.75);
    lay(b, SH, SH2, [[96, 12, 52, .041, .70, .014], [74, 12, 60, .046, .92, .026], [50, 11, 62, .048, .95, .038]], { seed: 11, k: 1.16, swirl: 22, tilt: 18 }); // sides and nape fall, only the crown stands
    mane(b, SH, SH2, [[34, [100, 132, 166], .105, .052, .6, .1, .5], [52, [80, 114, 150, 180], .10, .052, .65, .5, .4], [68, [14, 40, 80, 130], .09, .047, .8, .75, .15]], { seed: 11 });
    forelock(b, SH, SH2, [[-80, -.130, 1.600, .036, .02], [-56, -.108, 1.634, .044, .05], [-32, -.066, 1.622, .046, .065], [-8, -.020, 1.640, .048, .08], [14, .022, 1.604, .046, .08, .01], [38, .072, 1.630, .046, .065], [60, .112, 1.632, .044, .05], [80, .130, 1.596, .036, .02]]);
    lower(b, 0.72);
  });
  return { id: 'shinkai', A, b, scale: 0.978, lift: .06, sho: sx + .01, legScale: 1.2, weapon: 'katana', face: { skin, lash: '#15131b', brow: '#1c1b24', eye: { col: '#6d7690', dark: '#1f2130', light: '#b7c0dc' }, iris: .8, hatch: 1, bags: 1 },
    cloth: coat };
};
