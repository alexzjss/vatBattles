import { THREE, Builder, M, prof, total, V, rng, lerp, DEG, smooth, clamp, T, both, avatar, HERO, min, max, abs, waist, collar, rolled, skull, skinPart, armF, hk, buckle, loop, boots, hairFit, cap, donorHair, keepSide, trousers, near } from '../kit/tailor.js';
import { mane, curtain } from '../kit/hair.js';
// Only head, hair, face and bare arms are sculpted here; the dressed body comes from forge/gen (see forge/GEN.md).
export default (id = 'mikhail_g', ps2 = 0) => {
  const blob = [[.31, 1.43, 0, .055, .055, .065, .024], [.40, 1.385, -.03, .08, .035, .03, .010], [.40, 1.43, .035, .07, .035, .03, .012], [.56, 1.42, .02, .06, .04, .04, .010], [.105, 1.345, .13, .085, .055, .055, .020], [.18, 1.29, -.05, .06, .1, .07, .022], [.10, 1.462, -.03, .08, .04, .06, .026], [.06, 1.41, -.08, .06, .1, .05, .012]];
  const A = avatar({ ...HERO, headK: 1.0, headX: 1.03, wide: .026, neckK: 1.34, hand: 1.12, footK: 1.1, armL: 1.08, arm: prof([0, 1.4], [.28, 1.4], [.47, 1.2], [.62, 1.42], [.85, 1.14], [1, 1.1]), leg: prof([0, 1.3], [.5, 1.1], [.7, 1.25], [1, 1.05]), X: prof([1.0, 1.1], [1.15, 1.08], [1.3, 1.42], [1.42, 1.38], [1.5, 1.2]), Z: prof([1.0, 1.12], [1.15, 1.1], [1.3, 1.25], [1.45, 1.12]), jaw: [.016, .84], browS: .52, browY: -.006, browH: 2.6, slant: .17, eye: [1.36, 1.86], muscle: (x, y, z) => { let d = 0; for (const [cx, cy, cz, rx, ry, rz, a] of blob) d += a * Math.exp(-(((abs(x) - cx) / rx) ** 2) - ((y - cy) / ry) ** 2 - ((z - cz) / rz) ** 2); return d; } }), { J, body, sx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(8), green = '#2f4a40', wh = '#e6dfdc', skin = '#efb68e', hair = '#34333d', tip = '#34333d';
  skull(b, A, hair, skin, .064); b.mesh(skinPart(A, armF(ex - .12)), { color: skin, mat: 1 });
  const cg = (y0, y1, r0, c, th) => collar(b, 'neck', c, t => { const a = (180 - 168 * t) * DEG, f = abs(t) ** 3, S = Math.sin(a), C = Math.cos(a); return [[S * (.08 + r0), ny - .016 + y0, C * (.074 + r0) + .004 + f * .006], [S * (.083 + r0) + Math.sign(t) * f * .008, ny - .016 + y1 + f * .006, C * (.077 + r0) + .008 + f * .012]]; }, 30, th, 5); cg(0, .056, 0, green, .006); cg(.05, .064, .001, '#d2cdd6', .009); collar(b, 'neck', '#d2cdd6', t => [[.012, ny - .016 + (t + 1) * .029, .089 + (t + 1) * .006], [.024, ny - .016 + (t + 1) * .029, .088 + (t + 1) * .006]], 6, .005, 5);
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.745);
    if (ps2) {
      mane(b, hair, tip, [[-22, [112, 146, 180], .075, .056, .25, -1, .1], [8, [84, 118, 152, 180], .085, .064, .45, -.35, .8], [36, [66, 104, 142, 180], .10, .070, .5, .35, .8], [62, [28, 78, 130], .105, .070, .55, .8, .7]], { seed: 7 });
      curtain(b, hair, tip, [[-.09, 1.75, -.110, 1.60, .036, .02], [.09, 1.75, .114, 1.59, .038, .02], [.05, 1.79, .086, 1.665, .046, .045, .016], [-.05, 1.79, -.056, 1.65, .046, .045, -.01, .004], [.0, 1.80, .026, 1.592, .054, .062, -.004, .012]]);
    } else {
      mane(b, hair, tip, [[-26, [108, 134, 160, 180], .07, .044, .25, -1, .1], [-2, [84, 106, 130, 154, 180], .08, .050, .4, -.5, .7], [22, [72, 98, 124, 150, 180], .09, .054, .5, .05, .8], [44, [54, 84, 116, 150], .095, .056, .55, .5, .8], [66, [20, 62, 110, 160], .095, .056, .6, .85, .7]]);
      curtain(b, hair, tip, [[-.09, 1.75, -.110, 1.60, .030, .02], [.09, 1.75, .114, 1.59, .032, .02], [.055, 1.785, .094, 1.665, .038, .042, .016], [-.062, 1.785, -.080, 1.68, .036, .04, -.012], [-.03, 1.795, -.026, 1.63, .040, .055, -.012, .008], [.004, 1.80, .032, 1.588, .050, .062, -.004, .014]]);
    }
  });
  return { id, A, b, scale: .955, lift: .09, inkBody: 0, sho: sx + .01, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .74, scars: 1, bold: 1, smirk: 0 }, cloth: [] };
};
