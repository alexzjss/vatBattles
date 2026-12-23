// Mamon fights with one arm, the other hanging idle: the blade cuts from the elbow, so the edge always lies along the forearm. The free hand only comes out for what he throws: a flick of two fingers, a flame.
// Every strike pose lies exactly on its hit time in combat/mamon.js.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js';
const IDLE = { L: [.255, .90, .07], Lg: [-.2, .3, .9], Lp: [-.8, .3, -.2], fL: .7 }, FREE = { Rp: [-.5, -.8, 0], Rg: [0, .2, 1] };
/** upright, chin up, blade hanging open to the side */
export const MS = { ...NEUTRAL, arm: 0, h: [0, .90, 0], hr: [-2, -16, 0], s: [-3, -4, 0], hd: [-7, 18, 5], R: [-.50, 1.02, .20], ...FREE, ...IDLE, fR: 1, RF: [-.17, 0, -.12, -26, 0], LF: [.15, 0, .13, 8, 0] };
const c = (k, o = {}) => clip(MS, k, { blend: .08, ...o }), lead = (z = .5) => ({ LF: [.17, 0, z, 6, 0], RF: [-.18, 0, z - .86, -30, 22] }), cross = (z = .5) => ({ RF: [-.15, 0, z, -6, 0], LF: [.18, 0, z - .86, 26, 26] });
/** right shoulder to left hip */
const kesa = { load: { ...IDLE, R: [-.44, 1.74, -.04], Rg: [.4, .5, -.7], hr: [-2, -40, 0], s: [-6, -22, 0], hd: [0, 30, 0], h: [0, .86, -.04], ...lead(.3) }, hit: { ...IDLE, R: [-.14, 1.30, 1.18], Rg: [.6, -.7, .2], hr: [8, 14, 0], s: [10, 12, 0], hd: [0, -10, 0], h: [0, .78, .18], ...lead(.56) }, follow: { ...IDLE, R: [.44, .74, .80], Rg: [.7, -.7, .2], hr: [12, 34, 0], s: [14, 22, 0], hd: [-4, -26, 0], h: [0, .74, .2], ...lead(.56) }, ease: 'snap' };
/** back up along the same line */
const rise = { load: { ...IDLE, R: [.42, .74, .72], Rg: [-.7, .7, 0], hr: [12, 34, 0], s: [14, 24, 0], hd: [-4, -28, 0], h: [0, .73, .08], ...cross(.36) }, hit: { ...IDLE, R: [-.12, 1.26, 1.18], Rg: [-.6, .8, 0], hr: [2, -2, 0], s: [4, 0, 0], h: [0, .80, .18], ...cross(.52) }, follow: { ...IDLE, R: [-.82, 1.86, .52], Rg: [-.5, .5, -.6], hr: [-4, -36, 0], s: [-8, -24, 0], hd: [0, 32, 0], h: [0, .88, .18], ...cross(.52) }, ease: 'snap' };
/** level, right to left: the wrist turns over and the whole trunk goes round */
const level = { load: { ...IDLE, R: [-.98, 1.36, -.20], Rg: [.2, 0, -1], hr: [2, -54, 0], s: [4, -32, 0], hd: [0, 46, 0], h: [0, .80, -.04], ...lead(.3) }, hit: { ...IDLE, R: [-.12, 1.26, 1.22], Rg: [1, 0, .1], hr: [6, 10, 0], s: [8, 12, 0], h: [0, .72, .22], ...lead(.6) }, follow: { ...IDLE, R: [.68, 1.20, .78], Rg: [.6, 0, -.8], hr: [6, 44, 0], s: [8, 30, 0], hd: [0, -38, 0], h: [0, .72, .24], ...lead(.6) }, ease: 'snap' };
/** from above, one arm, straight to the floor */
const over = { load: { ...IDLE, R: [-.20, 2.02, -.02], Rg: [0, .5, -.9], hr: [-8, -18, 0], s: [-14, -12, 0], hd: [6, 14, 0], h: [0, .92, -.04], ...lead(.24) }, hit: { ...IDLE, R: [-.08, 1.24, 1.24], Rg: [0, -.9, .4], hr: [14, 4, 0], s: [18, 6, 0], h: [0, .72, .26], ...lead(.68) }, follow: { ...IDLE, R: [-.04, .62, 1.04], Rg: [0, -.9, .1], hr: [20, 6, 0], s: [22, 8, 0], hd: [-16, 0, 0], h: [0, .64, .28], ...lead(.7) }, ease: 'snap' };
/** thrust: he leans the whole body behind the point */
const pierce = { load: { ...IDLE, R: [-.32, 1.08, .26], Rg: [0, 1, 0], hr: [6, -54, 0], s: [8, -30, 0], hd: [0, 46, 0], h: [0, .70, -.12], ...lead(.34) }, hit: { ...IDLE, R: [-.06, 1.30, 1.42], Rg: [0, 1, 0], hr: [12, 26, 0], s: [14, 26, 0], hd: [-6, -24, 0], h: [0, .68, .34], ...lead(.78) }, ease: 'snap' };
/** the hand rises: arm out, wrist loose, two fingers */
const HANG = { L: [.05, 1.44, .62], Lg: [-1, .1, .1], Lp: [0, -.9, .3], fL: .28, R: [-.48, .98, .10], hr: [-2, 26, 0], s: [-4, 16, 0], hd: [-8, -30, 6], h: [0, .89, .02], ...lead(.24) }, FLICK = s => ({ ...HANG, L: [s * .34 + .12, 1.52, .60], Lg: [-1, s * .5, .2], fL: 0, hr: [-2, 26 - s * 14, 0], s: [-3, 16 - s * 12, 0] });
/** a flame held low, then drawn like a bow: the free hand in front, the blade back along the line */
const EMBER = { L: [.42, .96, .24], Lg: [.2, .2, 1], Lp: [-.5, .6, .4], fL: .3, R: [-.46, 1.0, .06], hr: [-2, 10, 0], s: [2, 8, 0], hd: [8, -10, -6], h: [0, .88, 0] }, BOW = { L: [.10, 1.42, .74], Lg: [0, 1, .1], Lp: [-1, 0, .1], fL: .5, R: [-.34, 1.44, -.10], Rg: [0, 1, 0], hr: [0, 40, 0], s: [0, 20, 0], hd: [0, -52, 0], h: [0, .80, -.02], ...lead(.42) }, LOOSE = { ...BOW, L: [.16, 1.40, .76], fL: 0, R: [-.66, 1.36, -.30], hr: [-2, 52, 0], s: [-6, 26, 0], h: [0, .82, -.08] };
const open = { L: [.52, 1.16, .22], Lg: [.2, .6, .8], Lp: [.1, .5, .9], fL: 0, R: [-.62, 1.08, .10], hr: [-4, 0, 0], s: [-10, 0, 0], hd: [-10, 0, 8], h: [0, .92, 0], RF: [-.20, 0, -.04, -28, 0], LF: [.20, 0, .06, 22, 0] };
const CROUCH = { L: [.30, .34, .34], Lg: [-1, .1, 0], fL: 0, R: [-.60, .80, -.06], Rg: [0, .2, -1], hr: [18, 0, 0], s: [30, 10, 0], hd: [18, 0, 0], h: [0, .46, 0], RF: [-.24, 0, -.36, -14, 56], LF: [.22, 0, .22, 10, 0] };
const armed = n => ({ ...bossClips[n], K: bossClips[n].K.map(k => ({ ...k })) });
export const mamonClips = {
  hop: armed('hop'), recoil: armed('recoil'), broken: armed('broken'), execHit: armed('execHit'), die: armed('die'), phase: armed('phase'), yield: armed('broken'),
  rend: string(MS, [[kesa, .48, .40], [rise, .78, .24], [over, 1.36, .44]], .8), flurry: string(MS, [[kesa, .46, .38], [rise, .64, .16], [level, .84, .18], [rise, 1.04, .17], [kesa, 1.22, .16], [over, 1.86, .52]], .85),
  dash: string(MS, [[pierce, .78, .64]], .8), behind: string(MS, [[level, .92, .40], [over, 1.72, .44]], .85), answer: string(MS, [[level, .50, .40]], .8),
  flick: c([K(0, {}), K(.30, HANG), K(.44, HANG), K(.52, FLICK(1), 'snap'), K(.74, FLICK(1)), K(.82, FLICK(-1), 'snap'), K(1.04, FLICK(-1)), K(1.24, { ...FLICK(-1), L: [.02, 1.66, .46], fL: .3 }), K(1.34, { ...FLICK(1), L: [.30, 1.18, .62] }, 'snap'), K(1.75, {}), K(2.1, MS)]),
  net: c([K(0, {}), K(.34, { ...HANG, L: [.10, 1.66, .46] }), K(.46, FLICK(1), 'snap'), K(1.0, HANG), K(1.14, FLICK(-1), 'snap'), K(1.7, {}), K(2.05, MS)]),
  flame: c([K(0, {}), K(.30, EMBER), K(.72, { ...EMBER, L: [.36, 1.06, .34] }), K(1.05, BOW), K(1.62, { ...BOW, h: [0, .78, -.05] }), K(1.70, LOOSE, 'snap'), K(2.2, {}), K(2.6, MS)]),
  taunt: c([K(0, {}), K(.26, open, 'out'), K(1.5, { ...open, hd: [-14, 0, 12] }), K(1.9, MS)]),
  altar: c([K(0, {}), K(.35, { ...kesa.load, h: [0, .94, 0] }), K(.62, { R: [-.18, .62, .40], Rg: [0, .2, 1], L: [.12, 1.30, .46], Lg: [0, 1, .1], Lp: [-1, 0, .1], fL: .05, hr: [10, 0, 0], s: [14, 0, 0], hd: [4, 0, 0], h: [0, .74, 0], RF: [-.30, 0, .04, -20, 0], LF: [.28, 0, .10, 18, 0] }, 'snap'), K(4.6, { L: [.10, 1.34, .46] }), K(5.05, over.load), K(5.24, over.load), K(5.36, over.hit, 'snap'), K(5.42, over.follow, 'out'), K(5.9, {}), K(6.4, MS)]),
  intro: c([K(0, MS), K(1, MS)]), land: c([K(0, CROUCH), K(.75, CROUCH), K(1.7, { ...MS, hd: [6, 10, 0] }), K(2.2, MS)], { blend: .01 }),
  show: c([K(0, {}), K(.40, HANG), K(.62, HANG), K(.70, FLICK(1), 'snap'), K(1.3, {}), K(1.8, { ...IDLE, hd: [-10, 14, 10] }), K(2.6, MS)]),
  // the end: his back to the hero, looking over the shoulder, then he simply waves it off
  bored: c([K(0, { ...MS, hd: [-4, 6, 0], hr: [0, 0, 0], s: [0, 0, 0] }), K(.6, { hd: [-4, -56, 6], s: [0, -10, 0] }), K(9, {})], { blend: .01 }),
  bye: c([K(0, { ...MS, hr: [0, 0, 0], s: [0, -10, 0], hd: [-4, -56, 6] }), K(.45, { L: [.46, 1.62, .10], Lg: [-.2, .2, 1], Lp: [.2, .3, -1], fL: .1 }), K(.75, { L: [.54, 1.60, .10] }), K(1.0, { L: [.42, 1.64, .10] }), K(9, {})]),
};
