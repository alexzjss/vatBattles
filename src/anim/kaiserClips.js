// Kaiser fights bare-handed: light on the feet, the lead hand low and loose, the right fist is where the fire is. Used by the Cataclysm; the later battles that bring him start from here.
import { NEUTRAL, clip } from './pose.js'; import { K } from './forms.js';
export const KS = { ...NEUTRAL, arm: 0, h: [0, .84, 0], hr: [3, -26, 0], s: [6, -8, 0], hd: [2, 28, 0], fR: 1, fL: .3, R: [-.27, 1.06, .22], Rg: [.3, 1, .1], Rp: [-.7, -.5, -.5], L: [.20, 1.16, .42], Lg: [-.3, 1, .1], Lp: [.7, -.7, -.3], RF: [-.20, 0, -.24, -30, 10], LF: [.17, 0, .28, 8, 0] };
const c = (k, o = {}) => clip(KS, k, { blend: .1, ...o }), lead = { RF: [-.16, 0, .54, -6, 0], LF: [.22, 0, -.30, 30, 16] };
/** the fist held up before the face, fire climbing it */
const show = { R: [-.10, 1.36, .40], Rg: [.9, .3, .1], Rp: [-.5, -.9, 0], L: [.30, .96, .08], fL: .2, hr: [2, -40, 0], s: [-2, -18, 0], hd: [8, 36, 0], h: [0, .88, 0] };
const tall = { h: [0, .93, 0], hr: [0, 0, 0], s: [0, 0, 0], hd: [0, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0], R: [-.24, .80, .04], L: [.24, .80, .04], Rg: [.1, .2, 1], Lg: [-.1, .2, 1], Rp: [-1, -.1, -.5], Lp: [1, -.1, -.5], fR: 1, fL: .4 };
export const kaiserClips = {
  /** Castle Machiavelli, the portal: upright, one arm straight up with the fist shut, the other hanging */
  salute: c([K(0, { ...tall }), K(.55, { R: [-.25, 2.02, .12], Rp: [-1, 0, -.2], hd: [-4, 0, 0] }, 'out'), K(1.9, { R: [-.25, 2.02, .12] }), K(2.45, { R: tall.R, Rp: tall.Rp }), K(9, {})], { blend: .3 }),
  /** Castle Machiavelli: on one knee beside her, head down, hands empty */
  vigil: c([K(0, { h: [0, .52, 0], hr: [10, 0, 0], s: [24, 0, 0], hd: [28, 0, 0], R: [-.20, .48, .34], L: [.22, .62, .30], fR: .2, fL: .2, RF: [-.14, 0, -.42, -6, 62], LF: [.16, 0, .28, 10, 0] }), K(30, {})], { blend: .5 }),
  charge: c([K(0, {}), K(.28, show, 'out'), K(1.2, { R: [-.11, 1.39, .39] }), K(2.6, { R: [-.10, 1.37, .40] })], { blend: .08 }),
  heavy: c([K(0, show), K(.2, { R: [-.40, .98, -.22], hr: [8, -56, 0], s: [14, -30, 0], h: [0, .68, -.14] }), K(.34, { R: [-.04, 1.28, .92], Rp: [-.8, -.5, -.2], L: [.34, 1.0, -.10], hr: [12, 34, 0], s: [10, 26, 0], hd: [-6, -20, 0], h: [0, .68, .30], ...lead }, 'snap'), K(1.0, {}), K(1.5, KS)]),
  /** the release: from the hip, the whole body behind it, and it stays out while the fire runs */
  awaken: c([K(0, { R: [-.40, .96, -.24], hr: [10, -58, 0], s: [16, -32, 0], h: [0, .64, -.16] }), K(.55, { R: [-.44, .94, -.28], h: [0, .62, -.18] }), K(.66, { R: [-.04, 1.30, .96], Rp: [-.8, -.5, -.2], L: [.36, .98, -.14], hr: [12, 34, 0], s: [8, 28, 0], hd: [-8, -22, 0], h: [0, .66, .32], ...lead }, 'snap'), K(2.4, { R: [-.04, 1.31, .95] }), K(3.0, KS)], { blend: .04 }),
  win: c([K(0, {}), K(.7, { h: [0, .93, 0], hr: [0, -10, 0], s: [-3, 0, 0], hd: [-6, 8, 0], R: [-.21, .92, .06], L: [.21, .92, .06], Rg: [.1, .3, 1], Lg: [-.1, .3, 1], Rp: [-1, -.1, -.5], Lp: [1, -.1, -.5], fL: .6, RF: [-.12, 0, .02, -14, 0], LF: [.14, 0, .06, 16, 0] }), K(9, {})], { blend: .2 }),
};
