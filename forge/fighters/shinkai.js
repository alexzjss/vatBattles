import { Builder, prof, avatar, YOUNG, skull, hairFit, cap, smooth } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { flames, drape, shell } from '../kit/hair.js';
// Shinkai: the cold one. Slim and long, hair swept back and to one side with a fringe over one eye, a white shirt hanging open in a torn black coat lined with wine.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.12, wide: .034, neckK: 1.12, X: prof([1.0, .96], [1.14, 1.02], [1.32, 1.24], [1.5, 1.12]), jaw: [.006, .93], browS: .42, browY: -.004, browH: 2.3, slant: .13, eye: [1.26, 1.39] }), { sx } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f2c3a4', hair = '#30323d', tip = '#4a4e60', deep = '#20222c';
  skull(b, A, hair, skin, .084);
  const C = { ...blacks('#3f6fe0', .058), shirt: '#cfcad6', shirtIn: '#b9b3c4', vest: '#26242e', lining: '#4a1322', collarIn: '#3c0f1c' };
  const coat = hunter(b, A, C, skin, { seed: 3, sleeve: 'long', vee: prof([1.392, 0], [1.402, .034], [1.43, .054], [1.47, .070]), open: prof([.94, .098], [1.08, .090], [1.2, .098], [1.32, .104], [1.42, .098], [1.5, .088]), collar: 'storm', gap: 46, boot: .37, lapel: { y0: 1.10, y1: 1.360, w: .062 }, buttons: 1, mould: { chest: 1.02, waist: .94, hip: .95 }, pad: .010,
    shirt: { open: prof([.88, .050], [1.0, .034], [1.15, .032], [1.28, .042], [1.40, .062], [1.48, .072]), hem: .885 }, skirt: { front: 25, back: 183, len: .61, flare: .17, tail: q => .14 * smooth(.35, 1, q), rag: .05 } });
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75); shell(b, deep, { k: 1.06 });
    const side = [-.75, .30, -.75]; // everything flows back and to his right
    flames(b, hair, tip, [
      { el: -30, az: [116, 244], n: 5, L: .12, w: .034, rise: .15, dir: [-.1, -.9, -.3], fan: .3 },
      { el: -8, az: [84, 276], n: 8, L: .16, w: .040, rise: .35, dir: [-.2, -.5, -.8], curl: [-.2, .1, -.1], fan: .4 },
      { el: 12, az: [72, 288], n: 8, L: .20, w: .046, rise: .5, dir: [-.45, -.05, -.9], curl: [-.3, .3, 0], fan: .4 },
      { el: 34, az: [60, 300], n: 8, L: .23, w: .050, rise: .6, dir: side, curl: [-.3, .35, 0], fan: .3 },
      { el: 52, az: [40, 320], n: 7, L: .24, w: .052, rise: .62, dir: side, curl: [-.35, .1, -.1], fan: .2 },
    ], { seed: 23 });
    // parted on his left; the fringe falls across to the right and covers most of one eye
    drape(b, hair, tip, [[86, 40, .136, 1.590, .024, .01], [68, 48, .120, 1.618, .028, .015, 0, -.006], [50, 56, .096, 1.648, .030, .02, 0, -.008], [32, 66, .060, 1.660, .030, .025, 0, -.010], [-86, 40, -.138, 1.566, .026, .015, 0, -.008], [-68, 48, -.124, 1.590, .030, .02, 0, -.008], [18, 72, .024, 1.646, .032, .03, .02, -.012], [-48, 58, -.098, 1.604, .030, .025, .01, -.010], [2, 74, -.014, 1.616, .034, .035, .025, -.014], [-22, 68, -.060, 1.584, .036, .035, .02, -.014]]);
    flames(b, hair, tip, [{ el: 48, az: [-60, 80], n: 7, L: .23, w: .042, rise: .55, dir: [-.75, .8, -.2], curl: [-.5, .1, -.3], fan: .3, out: 1.13 }, { el: 62, az: [-60, 80], n: 6, L: .25, w: .046, rise: .62, dir: [-.8, .7, -.35], curl: [-.5, .1, -.2], fan: .3, out: 1.13 }, { el: 80, az: [-120, 120], n: 4, L: .24, w: .050, rise: .65, dir: [-.7, .4, -.7], curl: [-.4, .1, -.2], fan: .2 }], { seed: 8 });
  });
  return { id: 'shinkai', A, b, scale: 0.985, lift: .065, sho: sx + .01, legScale: 1.6, weapon: 'katana', face: { skin, lash: '#15131b', brow: '#1c1b24', eye: { col: '#6d7690', dark: '#1f2130', light: '#b7c0dc' }, iris: .8, hatch: 1, bags: 1 }, cloth: coat.cloth, folds: coat.folds };
};
