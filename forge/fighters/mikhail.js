import { Builder, prof, avatar, YOUNG, skull, hairFit, cap, DEG } from '../kit/tailor.js';
import { hunter, blacks } from '../kit/hunter.js'; import { printer } from '../kit/suit.js'; import { flames, drape, shell } from '../kit/hair.js';
// Mikhail: the wild one. Lean fighter's body, half a smile, hair like a fire blown back, short jacket with a pale lining over a green sash.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.3, wide: .038, neckK: 1.18, X: prof([1.0, .97], [1.14, 1.04], [1.32, 1.28], [1.5, 1.14]), jaw: [.009, .97], browS: .44, browY: .000, browH: 3.3, slant: .13, eye: [1.27, 1.60], nose: [.0045, .004] }), { J, body, sx, ex } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#efb68e', hair = '#2b2f42', tip = '#454b66', deep = '#1f2233';
  skull(b, A, hair, skin, .084);
  // short jacket, sleeves rolled over the scarred arms, open over a low vest; collar, cuffs and lining are pale
  const vee = prof([1.15, 0], [1.24, .030], [1.36, .060], [1.47, .076]), C = { ...blacks('#dfe6ff', .08, .050), lining: '#aaa294', collar: '#b5ad9e', cuff: '#b5ad9e', cuff2: '#a39b8d', sash: '#1f7a55', sash2: '#17593f', legs: '#34343c' };
  const coat = hunter(b, A, C, skin, { seed: 7, sleeve: 'rolled', hem: .985, vee, open: prof([.90, .118], [1.0, .100], [1.15, .086], [1.3, .084], [1.42, .078], [1.5, .072]), collar: 'turned', gap: 42, lapel: { y0: 1.12, y1: 1.365, w: .058 }, buttons: 1, boot: .38, skirt: null, mould: { chest: 1.05, waist: .95, hip: .95, deep: 1.04 }, pad: .012, limb: 1.04, loose: .024, sash: { y0: .925, y1: .995 } });
  const { claw: K } = printer(b, body, J); { const sc = '#c8745a', S = (ax, s, p, q, w, bend = 0) => K(ax, s, p, q, w, sc, { off: .0022, mat: 1, ends: 1, bend }); S('trunk', 1, [1.385, -13], [1.315, 14], .0055, .006); S('trunk', 1, [1.30, -9], [1.335, 7], .0042);
    for (const [s, x, a, d, w] of [[1, .07, 60, 70, .0055], [1, .125, 95, -60, .0045], [1, .155, 40, 60, .004], [-1, .06, 100, -65, .005], [-1, .115, 50, 75, .0055], [-1, .165, 110, -50, .004]]) S('arm', s, [ex + x, a], [ex + x + .035, a + d], w); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75); shell(b, deep, { k: 1.06 });
    const back = [0, .75, -.8], up = [0, 1, -.30];
    flames(b, hair, tip, [
      { el: -30, az: [118, 242], n: 5, L: .10, w: .034, rise: .3, dir: [0, -.9, -.3], curl: [0, .3, -.3] }, // nape
      { el: -8, az: [84, 276], n: 8, L: .14, w: .040, rise: .6, dir: [0, -.1, -.9], curl: [0, .5, -.1] },
      { el: 12, az: [72, 288], n: 9, L: .18, w: .046, rise: .8, dir: back, curl: [0, .5, 0], fan: 1.3 },
      { el: 30, az: [58, 302], n: 10, L: .20, w: .050, rise: .9, dir: back, curl: [0, .6, .1], fan: 1.5 },
      { el: 48, az: [34, 326], n: 9, L: .20, w: .050, rise: .95, dir: up, curl: [0, .4, -.1], fan: 1.6 },
    ], { seed: 11 });
    // one heavy lock down the brow that forks over the nose, a gap, smaller ones beside it
    drape(b, hair, tip, [[-86, 38, -.134, 1.598, .022, .01], [-66, 48, -.114, 1.626, .026, .015, 0, -.008], [84, 38, .134, 1.598, .022, .01], [66, 48, .114, 1.622, .026, .015, 0, .008], [46, 56, .086, 1.650, .030, .02, .01, .010], [-48, 56, -.086, 1.650, .028, .02, -.01, -.006], [-30, 66, -.050, 1.666, .030, .02, -.01, .006], [-14, 72, -.022, 1.628, .032, .03, -.012, .008], [2, 74, .006, 1.574, .036, .035, -.018, .012]]);
    flames(b, hair, tip, [{ el: 46, az: [-74, 74], n: 7, L: .17, w: .040, rise: .8, dir: [0, 1, -.35], curl: [0, .6, .1], fan: .8, out: 1.13 }, { el: 60, az: [-80, 80], n: 7, L: .21, w: .042, rise: .9, dir: [0, 1, -.25], curl: [0, .4, .1], fan: 1.1, out: 1.12 }, { el: 80, az: [-120, 120], n: 5, L: .20, w: .046, rise: 1, dir: [0, .6, -.8], curl: [0, .4, -.2] }], { seed: 4 }); // the front of the crown stands up out of the fringe
  });
  return { id: 'mikhail', A, b, scale: 0.968, lift: .055, sho: sx + .01, inkBody: .75, legScale: 1.5, weapon: 'sword', face: { skin, blush: '#d98d68', lash: '#17131b', brow: '#1f1b22', eye: { col: '#8a63d0', dark: '#39235c', light: '#cfb2ff' }, iris: .70, scars: 1, nose: 1, mouth: 'smirk' }, cloth: coat.cloth, folds: coat.folds };
};
