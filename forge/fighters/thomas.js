import { Builder, prof, avatar, YOUNG, skull, hairFit, cap } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { flames, drape, shell, strandlock } from '../kit/hair.js';
// Thomas: the strong one. Broad shoulders, thick neck and hands, wavy white hair in layers, a dress uniform with pale piping, a crest, a belt and a green lining.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.5, wide: .056, armL: 1.15, hand: 1.22, footK: 1.05, neckK: 1.30, headK: .98, arm: prof([0, 1.46], [.22, 1.52], [.45, 1.24], [.57, 1.40], [.72, 1.26], [.88, 1.10], [1, 1.12]), leg: prof([0, 1.26], [.3, 1.23], [.5, 1.04], [.66, 1.20], [1, 1.0]), X: prof([1.0, 1.03], [1.14, 1.10], [1.32, 1.34], [1.5, 1.18]), Z: prof([1.0, 1.06], [1.15, 1.02], [1.32, 1.20], [1.5, 1.10]), jaw: [.009, .92], browS: .32, browY: -.004, slant: .11, eye: [1.20, 1.21] }), { sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f7d5bf', hair = '#c9c5d8', tip = '#d8d5e4', deep = '#837ba8';
  skull(b, A, deep, skin, .094);
  const C = { ...blacks('#2fa860', .032), lining: '#1f6e40', trim: '#a3a9b6', belt: '#4a3428', crest: '#2a8a50' };
  const coat = hunter(b, A, C, skin, { seed: 9, sleeve: 'long', open: null, collar: 'high', gap: 26, mantle: .185, mould: { chest: 1.13, waist: 1.03, hip: 1.0, deep: 1.10 }, pad: .012, limb: 1.13, piping: 1, belt: 1.0, crest: 1, skirt: { front: 3, lap: 12, back: 178, len: .57, flare: .21, tail: () => .02, trim: '#a3a9b6' } });
  hairFit(b, A.fm.k, () => {
    cap(b, deep, 1.75); shell(b, deep, { k: 1.06 });
    const W = '#a7a0c4'; // lower layers are lilac, the upper ones catch the light
    flames(b, hair, tip, [
      { el: -30, az: [116, 244], n: 5, L: .11, w: .036, rise: .2, dir: [0, -1, -.2], curl: [0, .2, -.4], c: deep, t: W },
      { el: -6, az: [84, 276], n: 8, L: .15, w: .044, rise: .45, dir: [0, -.8, -.3], curl: [0, .7, 0], c: W, t: hair },
      { el: 16, az: [70, 290], n: 9, L: .17, w: .048, rise: .55, dir: [0, -.5, -.4], curl: [0, .8, 0] },
      { el: 38, az: [58, 302], n: 9, L: .19, w: .052, rise: .6, dir: [0, -.2, -.5], curl: [0, .7, 0], fan: .9 },
    ], { seed: 13 });
    drape(b, hair, tip, [[-86, 40, -.138, 1.584, .028, .02, 0, .010], [86, 40, .138, 1.582, .028, .02, 0, -.010], [-66, 50, -.120, 1.612, .034, .03, 0, .012], [66, 50, .120, 1.610, .034, .03, 0, -.012], [-44, 58, -.090, 1.640, .038, .04, -.01, .012], [44, 58, .092, 1.636, .038, .04, .01, -.012], [-22, 62, -.048, 1.622, .040, .045, -.02, .014], [22, 62, .054, 1.646, .040, .045, .02, .014], [0, 64, .004, 1.606, .042, .05, -.02, .016]]);
    flames(b, hair, tip, [{ el: 58, az: [-150, 150], n: 9, L: .19, w: .052, rise: .7, dir: [0, .4, -.3], curl: [0, -.2, .1], fan: 1.4 }, { el: 80, az: [-120, 120], n: 4, L: .17, w: .050, rise: .75, dir: [0, .5, -.6], curl: [0, .1, -.3], fan: 1.2 }], { seed: 6 });
    strandlock(b, hair, tip, [[.0, 1.80, .0], [-.035, 1.90, .02], [.05, 1.95, .03], [.12, 1.88, .045]], .022, { th: .4, clean: 1, st: 7 });
  });
  return { id: 'thomas', A, b, scale: 0.992, lift: .075, sho: sx + .01, legScale: 1.6, weapon: 'spear', face: { skin, blush: '#e8b09a', lash: '#3a3440', brow: '#9a94a8', eye: { col: '#b59b46', dark: '#54421e', light: '#f0e29a' }, iris: .9 }, cloth: coat.cloth, folds: coat.folds };
};
