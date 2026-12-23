import { Builder, prof, avatar, YOUNG, skull, hairFit, cap, DEG } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { printer } from '../kit/suit.js'; import { flames, drape, shell } from '../kit/hair.js';
// Mikhail: the wild one. Lean fighter's body, half a smile, short black hair in unruly points, swept to one side, short jacket with a pale lining over a green sash.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.3, wide: .038, neckK: 1.18, X: prof([1.0, .97], [1.14, 1.04], [1.32, 1.28], [1.5, 1.14]), jaw: [.009, .97], browS: .44, browY: .000, browH: 3.3, slant: .13, eye: [1.27, 1.60], nose: [.0045, .004] }), { J, body, sx, ex } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#efb68e', hair = '#141319', tip = '#2b2a35', deep = '#0c0b10';
  skull(b, A, hair, skin, .084);
  // short jacket, sleeves rolled over the scarred arms, open over a low vest; collar, cuffs and lining are pale
  const vee = prof([1.15, 0], [1.24, .030], [1.36, .060], [1.47, .076]), C = { ...blacks('#dfe6ff', .08, .050), lining: '#aaa294', collar: '#b5ad9e', cuff: '#b5ad9e', cuff2: '#a39b8d', sash: '#1f7a55', sash2: '#17593f', legs: '#34343c' };
  const coat = hunter(b, A, C, skin, { seed: 7, sleeve: 'rolled', hem: .985, vee, open: prof([.90, .118], [1.0, .100], [1.15, .086], [1.3, .084], [1.42, .078], [1.5, .072]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .058 }, buttons: 1, boot: .38, skirt: null, mould: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 }, pad: .012, limb: 1.04, loose: .024, sash: { y0: .925, y1: .995 } });
  const { claw: K } = printer(b, body, J); { const sc = '#c8745a', S = (ax, s, p, q, w, bend = 0) => K(ax, s, p, q, w, sc, { off: .0022, mat: 1, ends: 1, bend }); S('trunk', 1, [1.385, -13], [1.315, 14], .0055, .006); S('trunk', 1, [1.30, -9], [1.335, 7], .0042);
    for (const [s, x, a, d, w] of [[1, .07, 60, 70, .0055], [1, .125, 95, -60, .0045], [1, .155, 40, 60, .004], [-1, .06, 100, -65, .005], [-1, .115, 50, 75, .0055], [-1, .165, 110, -50, .004]]) S('arm', s, [ex + x, a], [ex + x + .035, a + d], w); }
  hairFit(b, A.fm.k, () => {
    // the shell comes down low in front, so the forehead stays short under the fringe
    cap(b, hair, 1.72); shell(b, deep, { k: 1.06, brow: .46 });
    // short and unruly: the back is kept close, and the whole crown leans to one side, as if the wind came from his right
    flames(b, hair, tip, [
      { el: -30, az: [118, 242], n: 5, L: .07, w: .034, rise: .25, dir: [.2, -.8, -.4], curl: [.1, .1, -.2] }, // nape
      { el: -6, az: [96, 264], n: 7, L: .095, w: .044, rise: .4, dir: [.35, -.2, -.8], curl: [.2, .25, -.1], fan: 1.1 },
      { el: 18, az: [92, 268], n: 7, L: .115, w: .050, rise: .5, dir: [.45, .2, -.7], curl: [.2, .25, 0], fan: 1.2 },
      { el: 40, az: [70, 290], n: 8, L: .14, w: .052, rise: .65, dir: [.55, .5, -.45], curl: [.25, .15, -.1], fan: 1.4 },
      { el: 62, az: [-20, 340], n: 7, L: .15, w: .052, rise: .75, dir: [.65, .7, -.25], curl: [.3, 0, 0], fan: 1.4 },
    ], { seed: 23 });
    // fringe: a few broad locks that overlap from a high parting on his left and sweep as one piece to the right brow
    drape(b, hair, tip, [[-84, 38, -.132, 1.600, .024, .01, -.004, -.006], [-62, 50, -.108, 1.628, .034, .014, -.008, -.008], [84, 40, .132, 1.608, .024, .01, .004, .008], [64, 52, .108, 1.634, .036, .014, .004, .008], [44, 62, .070, 1.646, .044, .018, .006, .006], [34, 70, .026, 1.636, .050, .022, .008, -.006], [14, 72, -.022, 1.622, .050, .026, .006, -.010], [-14, 70, -.066, 1.632, .046, .022, 0, -.012], [-36, 62, -.094, 1.640, .040, .018, -.006, -.010]]);
    flames(b, hair, tip, [{ el: 50, az: [-66, 66], n: 6, L: .135, w: .050, rise: .6, dir: [.6, .7, -.35], curl: [.25, .05, 0], fan: .8, out: 1.12 }, { el: 76, az: [-130, 130], n: 5, L: .14, w: .052, rise: .65, dir: [.7, .55, -.55], curl: [.3, -.1, -.1], fan: 1.1, out: 1.11 }], { seed: 9 }); // tufts that break the outline above the fringe
  });
  return { id: 'mikhail', A, b, scale: 0.968, lift: .055, sho: sx + .01, inkBody: .75, legScale: 1.5, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .70, scars: 1, nose: 1, mouth: 'smirk' }, cloth: coat.cloth, folds: coat.folds };
};
