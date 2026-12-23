// The Shadow of Evil fights like something that has watched swordsmen for centuries: a long low guard with the point behind it, the empty hand held out, and wide cuts that never hurry back.
// shadeClips is the sabre. Battle 9 meets it without one: hide the blade (fig.steel(false)) and start from SHB, the same body with empty hands.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js';
/** the open hand, palm out, as if feeling for a face in the dark */
const PALM = { L: [.20, 1.16, .46], Lg: [-.3, .9, .2], Lp: [.5, -.6, -.2], fL: .12 }, AWAY = { L: [.42, 1.12, -.06], Lg: [-.4, .8, .2], Lp: [.6, -.4, -.6], fL: .3 };
export const SH = { ...NEUTRAL, arm: 1, two: 0, h: [0, .84, 0], hr: [3, -30, 0], s: [8, -10, 0], hd: [2, 34, 0], R: [-.42, .98, -.10], w: [-.30, -.34, -.89], e: [0, -.93, .36], ...PALM, RF: [-.20, 0, -.26, -44, 0], LF: [.13, 0, .28, 6, 0] };
/** the same guard with nothing in the hand */
export const SHB = { ...SH, arm: 0, R: [-.27, 1.06, .16], Rg: [.3, 1, .1], Rp: [-.7, -.6, -.4], fR: .8 };
const c = (k, o = {}) => clip(SH, k, { blend: .1, ...o }), lead = (z = .58) => ({ RF: [-.13, 0, z, -4, 0], LF: [.16, 0, z - .86, 24, 32] }), left = (z = .56) => ({ LF: [.13, 0, z, 6, 0], RF: [-.17, 0, z - .84, -34, 30] });
/** up from behind the leg: the blade comes out of the dark */
const rise = { load: { ...AWAY, R: [-.44, .92, -.20], w: [-.24, -.30, -.92], hr: [10, -46, 0], s: [14, -26, 0], hd: [-4, 44, 0], h: [0, .72, -.04], ...left(.40) }, hit: { ...AWAY, R: [-.08, 1.22, .72], w: [.02, .16, .99], hr: [2, 4, 0], s: [4, 2, 0], hd: [0, 0, 0], h: [0, .82, .18], ...lead(.54) }, follow: { ...AWAY, R: [.10, 1.62, .34], w: [.42, .86, -.28], hr: [-4, 30, 0], s: [-8, 22, 0], hd: [0, -26, 0], h: [0, .88, .16], ...lead(.54) } };
/** down across the body, shoulder to hip */
const fall = { load: { ...PALM, R: [-.36, 1.66, -.02], w: [-.34, .62, -.71], hr: [-2, -36, 0], s: [-6, -22, 0], hd: [4, 30, 0], h: [0, .87, -.02], ...left(.40) }, hit: { ...AWAY, R: [-.08, 1.30, .72], w: [.10, .20, .97], hr: [10, 10, 0], s: [12, 10, 0], hd: [0, -4, 0], h: [0, .74, .22], ...lead(.62) }, follow: { ...AWAY, R: [.20, .92, .54], w: [.62, -.46, .63], hr: [14, 32, 0], s: [18, 24, 0], hd: [-6, -30, 0], h: [0, .68, .22], ...lead(.62) } };
/** level, from left to right, the whole back behind it */
const reap = { load: { L: [.34, 1.0, .20], Lp: [.6, -.5, -.4], fL: .4, R: [.18, 1.24, .38], w: [.90, .10, -.42], hr: [6, 46, 0], s: [8, 32, 0], hd: [0, -42, 0], h: [0, .74, .06], ...lead(.40) }, hit: { ...AWAY, R: [-.12, 1.20, .74], w: [.02, .02, 1], hr: [6, 0, 0], s: [8, -4, 0], hd: [0, 0, 0], h: [0, .70, .24], ...left(.62) }, follow: { ...AWAY, R: [-.56, 1.24, .32], w: [-.93, .06, .36], hr: [4, -40, 0], s: [4, -32, 0], hd: [0, 34, 0], h: [0, .72, .24], ...left(.62) } };
/** one line, arm and blade */
const pierce = { load: { ...PALM, R: [-.40, 1.30, -.24], w: [.10, .02, .99], hr: [4, -54, 0], s: [6, -26, 0], hd: [0, 48, 0], h: [0, .70, -.18], ...left(.40) }, hit: { ...AWAY, R: [-.05, 1.34, 1.0], w: [.02, .02, 1], hr: [10, 30, 0], s: [12, 24, 0], hd: [-4, -24, 0], h: [0, .66, .36], ...lead(.84) }, ease: 'snap' };
/** both hands, from behind the crown to the boards */
const G2 = { two: 1, grip: -.13, hd: [0, 0, 0] }, axe = { load: { ...G2, R: [-.03, 1.78, .02], w: [0, .36, -.93], hr: [-6, 4, 0], s: [-14, 0, 0], h: [0, .92, 0], Rp: [-1, .1, .1], Lp: [1, .1, .1], ...left(.32) }, hit: { ...G2, R: [-.01, 1.06, .72], w: [0, -.06, 1], hr: [16, 4, 0], s: [22, 0, 0], h: [0, .62, .26], ...lead(.72) }, follow: { ...G2, R: [0, .80, .66], w: [0, -.20, .98], hr: [18, 4, 0], s: [26, 0, 0], h: [0, .58, .28], ...lead(.72) } };
const armed = p => ({ ...p, arm: 1, w: [-.45, -.25, .85], e: [0, -1, .1] });
const down = { h: [0, .30, 0], hr: [30, 0, 0], s: [34, 0, 0], hd: [30, 0, 0], R: [-.34, .44, .20], w: [-.4, -.2, -.89], L: [.30, .40, .34], Lg: [-.3, .2, .9], Lp: [.7, 0, -.7], fL: .1, RF: [-.18, 0, .28, -10, 0], LF: [.18, 0, -.30, 20, 40] };
export const shadeClips = {
  ...bossClips,
  combo: string(SH, [[rise, .58, .46], [fall, 1.02, .36], [reap, 1.66, .50]], .9),
  flurry: string(SH, [[fall, .50, .42], [rise, .80, .26], [reap, 1.10, .28], [fall, 1.42, .28], [axe, 2.10, .58]], 1),
  lunge: string(SH, [[pierce, .92, .80]], .9),
  cleave: string(SH, [[axe, .98, .84]], 1),
  /** cuts at the empty air: the cut itself crosses the room */
  crescents: string(SH, [[rise, .62, .5], [reap, 1.10, .42], [fall, 1.62, .46]], .9),
  /** out of the floor, blade first */
  sink: string(SH, [[rise, 1.62, .34]], .9),
  /** he kneels into his own shadow and lets it stand up without him */
  night: c([K(0, {}), K(.5, { ...G2, R: [0, 1.30, .46], w: [0, -.98, .18], e: [0, .2, 1], h: [0, .84, 0], hr: [0, 0, 0], s: [4, 0, 0] }), K(.9, { R: [0, 1.0, .42], h: [0, .62, 0], s: [18, 0, 0], hd: [18, 0, 0], ...lead(.34) }, 'in'), K(5.2, {}), K(5.7, SH)]),
  /** from a stain on the boards to his full height; then the blade lights */
  intro: c([K(0, down), K(.7, {}), K(1.7, { ...SH, h: [0, .88, 0], hr: [0, 0, 0], s: [-4, 0, 0], hd: [-6, 0, 0], R: [-.34, .94, .10], w: [-.10, -.90, .42], L: [.34, .94, .08], fL: .4, RF: [-.14, 0, 0, -14, 0], LF: [.14, 0, 0, 14, 0] }), K(2.5, { R: [-.30, 1.18, .46], w: [-.10, .30, .95] }, 'out'), K(3.2, SH)], { blend: .01 }),
  /** nothing left to hold the armour up */
  fade: c([K(0, { ...armed(SH), ...AWAY, h: [0, .78, -.06], s: [-14, 0, 0], hd: [-18, 0, 0], R: [-.46, 1.10, .10], w: [-.5, .3, .8] }), K(.6, { ...down, h: [0, .46, 0] }, 'out'), K(1.6, {}), K(2.4, { s: [10, 0, 0], hd: [-14, 0, 0], L: [.10, 1.22, .48], Lg: [-.3, .9, .2], fL: .1 }), K(9, {})], { blend: .08 }),
};
for (const n of ['recoil', 'broken', 'execHit', 'phase', 'die', 'hop', 'clash']) { const C = bossClips[n]; shadeClips[n] = { ...C, K: C.K.map((k, i) => ({ ...k, p: i === C.K.length - 1 ? SH : armed(k.p) })) }; }
shadeClips.yield = shadeClips.fade;
