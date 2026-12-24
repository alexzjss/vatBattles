// Gadreel is small and very fast: low on his feet, the dagger Azazel gave him in one hand, the other throwing dark energy or calling the forest. Hit times lie exactly on those of combat/gadreel.js.
import { NEUTRAL, clip, sample } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js';
/** upright and careless: the sword hangs low to one side, the free hand open */
export const GD = { ...NEUTRAL, arm: 1, two: 0, h: [0, .80, 0], hr: [6, -24, 0], s: [14, -10, 0], hd: [-6, 22, 0], R: [-.42, .96, .20], w: [-.50, -.30, .81], e: [0, -1, .1], L: [.34, 1.02, .16], Lg: [-.3, .9, .2], fL: .25, RF: [-.18, 0, -.24, -24, 0], LF: [.18, 0, .24, 10, 0] };
const c = (k, o = {}) => clip(GD, k, { blend: .09, ...o }), lead = (z = .56) => ({ RF: [-.12, 0, z, -4, 0], LF: [.15, 0, z - .82, 18, 36] }), free = { L: [.42, 1.18, -.12], Lg: [-.4, .8, .1], fL: .2 }, hang = { Rp: NEUTRAL.Rp, Lp: NEUTRAL.Lp };
const up = { two: 0, ...free, ...hang, hd: [0, 0, 0] };
/** high on the right to low on the left */
const kesa = { load: { ...up, R: [-.34, 1.62, .0], w: [-.26, .66, -.70], hr: [0, -30, 0], s: [-3, -18, 0], h: [0, .84, .0], ...lead(.36) }, hit: { ...up, R: [-.08, 1.32, .66], w: [.05, .24, .97], hr: [8, 8, 0], s: [10, 8, 0], h: [0, .77, .18], ...lead(.58) }, follow: { ...up, R: [.17, 1.0, .54], w: [.56, -.42, .72], hr: [12, 28, 0], s: [14, 20, -3], h: [0, .74, .2], ...lead(.58) } };
/** back up along the same line */
const gyaku = { load: { ...up, R: [.19, .98, .44], w: [.66, -.54, .50], hr: [12, 32, 0], s: [14, 22, 0], h: [0, .72, .1], ...lead(.42) }, hit: { ...up, R: [-.08, 1.24, .66], w: [.06, .06, 1], hr: [4, 2, 0], s: [6, 0, 0], h: [0, .8, .18], ...lead(.56) }, follow: { ...up, R: [-.44, 1.58, .28], w: [-.52, .80, .28], hr: [-2, -30, 0], s: [-4, -22, 0], h: [0, .87, .18], ...lead(.56) } };
/** level, right to left */
const dou = { load: { ...up, R: [-.48, 1.2, -.08], w: [-.52, .2, -.83], hr: [4, -48, 0], s: [6, -28, 0], h: [0, .78, -.02], ...lead(.32) }, hit: { ...up, R: [-.10, 1.18, .68], w: [0, .03, 1], hr: [6, 6, 0], s: [8, 8, 0], h: [0, .72, .22], ...lead(.62) }, follow: { ...up, R: [.24, 1.16, .48], w: [.92, 0, .38], hr: [6, 36, 0], s: [8, 26, 0], h: [0, .72, .24], ...lead(.62) } };
/** both hands, from behind the head straight down */
const T = { two: 1, grip: -.16, hd: [0, 0, 0] }, over = { load: { ...T, R: [-.02, 1.74, .06], w: [0, .46, -.89], hr: [-4, 4, 0], s: [-9, 0, 0], h: [0, .90, 0], Rp: [-1, .1, .1], Lp: [1, .1, .1], ...lead(.3) }, hit: { ...T, ...hang, R: [-.01, 1.30, .72], w: [0, .22, .97], hr: [12, 4, 0], s: [14, 0, 0], h: [0, .73, .24], ...lead(.68) }, follow: { ...T, ...hang, R: [0, .90, .64], w: [0, -.20, .98], hr: [18, 4, 0], s: [18, 0, 0], h: [0, .62, .26], ...lead(.68) } };
/** a straight thrust with the whole body behind it */
const stab = { load: { ...up, R: [-.36, 1.2, -.14], w: [.04, .02, 1], hr: [8, -44, 0], s: [10, -20, 0], h: [0, .70, -.12], L: [.24, 1.24, .48], ...lead(.3) }, hit: { ...up, R: [-.10, 1.22, 1.04], w: [0, 0, 1], hr: [14, 22, 0], s: [14, 16, 0], h: [0, .66, .36], ...lead(.80) }, follow: { ...up, R: [-.12, 1.18, 1.0], w: [.04, -.04, 1], hr: [14, 22, 0], s: [14, 16, 0], h: [0, .66, .36], ...lead(.80) } };
const cut = (list, rest = .8) => string(GD, list, rest);
/** the free hand rises and the forest answers; the blade waits, point down */
const CALL = { L: [.30, 1.62, .34], Lg: [-.2, .9, .4], fL: .0, hd: [-6, 6, 0], h: [0, .88, 0], s: [-4, 4, 0] }, PULL = { L: [.14, 1.04, .50], Lg: [-.8, .3, .4], fL: 1, h: [0, .76, .04], s: [14, 0, 0], hd: [8, 0, 0] };
const beckon = (...at) => [K(0, {}), K(.28, CALL), ...at.flatMap((t, i) => [K(t - .08, { ...CALL, L: [i % 2 ? .46 : .20, 1.68, .30] }), K(t + .06, PULL, 'out'), K(t + .2, CALL)])];
const armed = n => ({ ...bossClips[n], K: bossClips[n].K.map(k => ({ ...k, p: { ...k.p, arm: 1, two: 0, w: [-.45, -.25, .85], e: [0, -1, .1] } })) });
/** leap: gathered in the air, both hands over the head, and the blade first into the earth */
const DIVE = { ...over.load, y: .30, h: [0, .84, -.08], s: [-22, 0, 0], RF: [-.14, .34, -.16, -8, 30], LF: [.16, .22, .22, 8, -10] }, LAND = { ...over.follow, R: [0, .62, .66], w: [0, -.62, .78], h: [0, .46, .18], hr: [26, 4, 0], s: [30, 0, 0], RF: [-.18, 0, .52, -6, 0], LF: [.20, 0, -.30, 14, 50] };
export const gadreelClips = {
  cuts: cut([[kesa, .52, .40], [gyaku, .76], [over, 1.36, .42]], .7),
  rush: cut([[stab, .70, .56]], .7),
  flurry: cut([[dou, .50, .40], [gyaku, .68], [kesa, .86], [dou, 1.04], [over, 1.62, .44]], .7),
  step: cut([[kesa, .64, .34], [stab, 1.18, .34]], .7),
  volley: cut([[kesa, .56, .46], [gyaku, .76], [dou, .96], [over, 1.34, .34]], .6),
  // dark energy: drawn in against the chest, then flung out all round; or gathered beside the hip and driven forward
  burst: c([K(0, {}), K(.34, { h: [0, .66, 0], s: [34, 0, 0], hd: [20, 0, 0], R: [-.10, 1.08, .34], L: [.10, 1.08, .34], fL: 1 }), K(.82, { h: [0, .62, 0] }), K(.96, { h: [0, .92, 0], s: [-20, 0, 0], hd: [-18, 0, 0], R: [-.74, 1.32, .06], w: [-.9, .2, .2], L: [.74, 1.32, .06], fL: 0 }, 'snap'), K(1.45, {}), K(1.9, GD)]),
  ray: c([K(0, {}), K(.30, { h: [0, .70, -.08], hr: [6, -40, 0], s: [10, -22, 0], hd: [0, 30, 0], L: [-.06, 1.02, .28], Lg: [0, .4, 1], fL: .6 }), K(.96, { h: [0, .68, -.10] }), K(1.10, { h: [0, .72, .22], hr: [6, 20, 0], s: [8, 14, 0], hd: [0, -8, 0], L: [.04, 1.26, .92], Lg: [0, 1, .2], fL: 0, ...lead(.5) }, 'snap'), K(1.6, {}), K(2.0, GD)]),
  fall: c([K(0, {}), K(.3, { ...over.load, h: [0, .66, -.1], s: [10, 0, 0] }), K(.62, DIVE), K(.96, DIVE), K(1.10, LAND, 'lin'), K(1.55, {}), K(2.1, GD)]),
  roots: c([...beckon(.66, 1.12, 1.58), K(2.3, GD)]),
  lash: c([...beckon(.60, 1.26), K(2.0, GD)]),
  snare: c([K(0, {}), K(.4, CALL), K(1.0, { ...CALL, L: [.30, 1.70, .44] }), K(1.2, PULL, 'snap'), K(2.0, PULL), K(2.5, GD)]),
  cage: c([K(0, {}), K(.5, { ...CALL, R: [-.48, 1.5, .2], w: [-.3, .9, .2] }), K(1.2, { h: [0, .90, 0] }), K(1.45, { ...PULL, R: [-.30, .76, .50], w: [0, -.96, .28] }, 'snap'), K(2.2, PULL), K(2.8, GD)]),
  yield: c([K(0, { ...sample(armed('recoil'), .05) }), K(.35, { h: [0, .72, -.14], s: [20, 0, 0], hd: [18, 0, 0], L: [.12, 1.12, .24] }), K(1.2, { h: [0, .50, .04], R: [-.3, .7, .42], w: [0, -1, .1], hd: [30, 0, 0], RF: [-.14, 0, -.30, -8, 55], LF: [.14, 0, .24, 8, 0] }), K(4, {})], { blend: .06 }),
  intro: c([K(0, { hd: [26, 0, 0], R: [-.34, .80, .28], w: [0, -1, .08] }), K(.9, { hd: [20, 10, 0] }), K(1.4, { hd: [-6, 16, 0], ...CALL }, 'out'), K(2.1, { ...CALL, L: [.40, 1.66, .28] }), K(2.8, GD)], { blend: .01 }),
};
for (const n of ['recoil', 'broken', 'execHit', 'phase', 'die', 'hop', 'clash']) gadreelClips[n] = armed(n);
