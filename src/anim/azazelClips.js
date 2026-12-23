// Azazel barely moves. He stands straight in his suit, one hand behind his back, and the other does all the work: backhands, an open palm that chokes from afar, two fingers that call the blood out of the floor.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js';
/** a hand resting at the small of the back; the other loose at the thigh */
const BACK = { L: [.20, .98, -.20], Lg: [-.9, .3, 0], Lp: [-.1, .2, -1], fL: .7 }, IDLE = { R: [-.31, .92, .10], Rg: [.1, .9, .4], Rp: [.8, 0, -.3], fR: .45 };
export const AS = { ...NEUTRAL, arm: 0, h: [0, .90, 0], hr: [0, -14, 0], s: [2, 0, 0], hd: [6, 12, 0], ...IDLE, ...BACK, RF: [-.11, 0, .10, -10, 0], LF: [.12, 0, -.10, 22, 0] };
const c = (k, o = {}) => clip(AS, k, { blend: .12, ...o }), step = (z = .4) => ({ RF: [-.13, 0, z, -4, 0], LF: [.15, 0, z - .72, 22, 26] }), stepL = (z = .4) => ({ LF: [.13, 0, z, 4, 0], RF: [-.15, 0, z - .72, -22, 26] });
const open = { fR: .1 }, claw = { fR: .35 };
/** backhand, right to left behind the glove */
const backhand = { load: { ...BACK, ...open, R: [.14, 1.34, .34], Rg: [0, .2, 1], Rp: [.9, -.6, .1], hr: [2, 26, 0], s: [4, 20, 0], h: [0, .84, -.02], ...step(.2) }, hit: { ...BACK, ...open, R: [-.14, 1.36, .70], Rg: [0, .3, 1], Rp: [-.3, -.9, .3], hr: [4, -6, 0], s: [6, -8, 0], h: [0, .80, .16], ...step(.46) }, follow: { ...BACK, ...open, R: [-.58, 1.40, .28], Rp: [-.7, -.7, -.2], hr: [2, -34, 0], s: [2, -26, 0], h: [0, .82, .16], ...step(.46) } };
/** and back again, fingers hooked */
const rake = { load: { ...BACK, ...claw, R: [-.52, 1.54, .02], Rp: [-.8, -.4, -.3], hr: [0, -36, 0], s: [-2, -24, 0], h: [0, .86, .04], ...step(.3) }, hit: { ...BACK, ...claw, R: [-.06, 1.30, .72], Rp: [-.5, -.9, 0], hr: [6, 6, 0], s: [8, 8, 0], h: [0, .78, .20], ...step(.52) }, follow: { ...BACK, ...claw, R: [.20, 1.06, .50], Rp: [.3, -.9, 0], hr: [8, 32, 0], s: [10, 22, 0], h: [0, .78, .20], ...step(.52) } };
/** the straight one: gloved fingers like a blade */
const pierce = { load: { ...BACK, fR: .2, R: [-.36, 1.22, -.10], Rp: [-.5, -.5, -.8], hr: [2, -44, 0], s: [4, -22, 0], h: [0, .80, -.10], ...stepL(.32) }, hit: { ...BACK, fR: .2, R: [-.05, 1.32, .98], Rg: [.9, .2, 0], Rp: [-.8, -.6, -.2], hr: [10, 26, 0], s: [8, 22, 0], h: [0, .74, .30], ...step(.70) }, ease: 'snap' };
const palm = { fR: .15, R: [-.20, 1.32, .76], Rg: [-.2, .9, .2], Rp: [-.5, -.6, -.2], hr: [2, 10, 0], s: [0, 8, 0], hd: [0, -8, 0], h: [0, .88, .06], ...step(.26) }, grip = { ...palm, fR: .7, R: [-.24, 1.44, .70], s: [-4, 6, 0] };
/** fingers at the ear, eyes on nothing: he listens */
const ear = { L: [.24, 1.60, .12], Lg: [.2, .9, .3], Lp: [.7, -.7, -.3], fL: .35, hd: [10, -16, 8], s: [4, -6, 0], h: [0, .88, 0] }, call = { fR: .3, R: [-.30, 1.00, .46], Rg: [.5, .1, .5], Rp: [-.7, -.3, -.4] }, lift = { fR: .15, R: [-.30, 1.42, .52], Rp: [-.7, -.6, -.3] };
const wide = { fR: .1, fL: .1, R: [-.64, 1.42, .16], L: [.64, 1.42, .16], Rp: [-.6, -.7, -.3], Lp: [.6, -.7, -.3] };
export const azazelClips = {
  ...bossClips,
  claw: string(AS, [[backhand, .56, .46], [rake, 1.0, .36], [pierce, 1.82, .56]], .85),
  whip: string(AS, [[rake, .66, .56], [backhand, 1.36, .44]], .8),
  mist: string(AS, [[pierce, 1.02, .5]], .8),
  roots: c([K(0, {}), K(.40, { ...ear, ...call }), K(.62, { ...call, R: [-.30, .92, .48] }, 'in'), K(.80, lift, 'out'), K(1.15, { ...call }), K(1.35, lift, 'out'), K(1.7, call), K(1.9, lift, 'out'), K(2.25, call), K(2.45, lift, 'out'), K(3.0, { ...ear, ...lift }), K(3.5, AS)]),
  hunt: c([K(0, {}), K(.40, { ...ear, ...call, h: [0, .82, .04], ...step(.3) }), K(.70, { R: [-.52, 1.20, .40], Rp: [-.7, -.6, -.3], fR: .1 }, 'snap'), K(1.5, { ...ear }), K(2.0, {}), K(2.5, AS)]),
  choke: c([K(0, {}), K(.36, { ...BACK, R: [-.36, 1.16, .20], Rp: [-.6, -.5, -.6], hr: [0, -26, 0], s: [2, -12, 0] }), K(.62, { ...BACK, ...palm }, 'out'), K(1.05, {}), K(1.16, { ...BACK, ...grip }, 'snap'), K(5.0, { R: [-.24, 1.47, .68] }), K(5.6, AS)]),
  bloom: c([K(0, {}), K(.45, { R: [.06, 1.22, .34], L: [-.02, 1.12, .38], Rp: [.6, -.7, -.2], Lp: [-.6, -.7, -.2], h: [0, .74, 0], s: [18, 0, 0], hd: [16, 0, 0], ...step(.16) }), K(.86, { h: [0, .70, 0] }), K(.96, { ...wide, h: [0, .92, 0], s: [-14, 0, 0], hd: [-12, 0, 0] }, 'snap'), K(1.5, {}), K(2.0, AS)]),
  choir: c([K(0, {}), K(.6, { ...ear, ...call }), K(1.0, { ...wide, hd: [-10, 0, 0], s: [-8, 0, 0], h: [0, .92, 0], y: .18 }, 'out'), K(6.6, { ...wide, y: .24 }), K(7.0, { y: 0, h: [0, .82, 0], s: [12, 0, 0], hd: [12, 0, 0], ...IDLE, ...BACK }), K(8.0, {}), K(8.5, AS)]),
  // fingers to the brim, a small bow
  intro: c([K(0, { hd: [20, 0, 0] }), K(.9, { fR: .5, R: [-.17, 1.60, .27], Rp: [-.5, -.7, -.5], Rg: [.8, .4, .2], hd: [22, 0, 0], s: [10, 0, 0] }, 'out'), K(1.9, {}), K(2.5, { ...IDLE, hd: [2, 0, 0], s: [0, 0, 0] }), K(3, AS)], { blend: .1 }),
  yield: c([K(0, { ...BACK, R: [-.46, 1.2, .2], h: [0, .78, -.12], s: [-12, 0, 0], hd: [-14, 0, 0], ...step(.1) }), K(.4, { R: [-.02, 1.16, .30], Rp: [.2, -.5, -.9], fR: .4, h: [0, .74, -.06], s: [24, 0, 0], hd: [20, 0, 0] }), K(1.5, { s: [18, 0, 0], hd: [22, 0, 0] }), K(4, {})], { blend: .06 }),
  /** both arms up: the tower answers */
  ruin: c([K(0, { ...BACK, s: [16, 0, 0], hd: [18, 0, 0], h: [0, .78, 0] }), K(.8, { s: [4, 0, 0], hd: [0, 0, 0], h: [0, .88, 0], ...IDLE }), K(1.5, { R: [-.40, .96, .30], L: [.40, .96, .30], Rp: [-.7, -.4, -.4], Lp: [.7, -.4, -.4], fR: .4, fL: .4, Lg: NEUTRAL.Lg }), K(2.1, { ...wide, R: [-.52, 1.78, .16], L: [.52, 1.78, .16], s: [-14, 0, 0], hd: [-16, 0, 0], h: [0, .93, 0] }, 'out'), K(9, {})]),
};
for (const n of ['recoil', 'broken', 'phase', 'hop', 'execHit', 'clash']) { const C = bossClips[n]; azazelClips[n] = { ...C, K: [...C.K.slice(0, -1), { ...C.K[C.K.length - 1], p: AS }] }; } // the shared ones end in his own stance
