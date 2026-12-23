// Omega fights with iaijutsu: the sword sleeps in the scabbard and every string is one breath. Nukitsuke, the draw that is already a cut; more cuts, most of them one-handed
// with the left hand on the scabbard; kiri-oroshi, the two-handed cut from overhead; then chiburi, the flick, and noto, the blade going home. Hit times: combat/omega.js.
import { NEUTRAL, clip, sample } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js';
/** left hand at the mouth of the scabbard, thumb on the guard */
const SAYA = { L: [.235, .97, .13], Lg: [-.5, .3, .8], Lp: [.8, -.3, -.5], sheath: 1 }, PULL = { ...SAYA, L: [.27, .97, -.04] };
/** upright, sword sheathed, right hand resting on the hilt */
export const OS = { ...NEUTRAL, arm: 1, two: 0, h: [0, .87, 0], hr: [2, 18, 0], s: [5, 14, 0], hd: [4, -14, 0], R: [.13, 1.0, .27], w: [.55, -.12, -.83], e: [0, 1, 0], ...SAYA, RF: [-.12, 0, .16, -8, 0], LF: [.12, 0, -.16, 24, 0] };
const c = (k, o = {}) => clip(OS, k, { blend: .09, ...o }), lead = (z = .56) => ({ RF: [-.12, 0, z, -4, 0], LF: [.15, 0, z - .82, 18, 36] }), hang = { Rp: NEUTRAL.Rp, Lp: NEUTRAL.Lp };
/** a bare-handed pose with the blade held low */
export const armedPose = p => ({ ...p, arm: 1, w: [-.45, -.25, .85], e: [0, -1, .1] });
const armed = n => ({ ...bossClips[n], K: bossClips[n].K.map(k => ({ ...k, p: armedPose(k.p) })) });
/** iai-goshi: hips sink, the shoulders wind over the hilt */
export const iai = { two: 0, h: [0, .68, -.1], hr: [12, 34, 0], s: [13, 22, 0], hd: [0, -30, 0], R: [.20, .82, .13], w: [.32, -.02, -.95], e: [0, 1, 0], ...SAYA, L: [.27, .8, .02], ...hang, RF: [-.12, 0, .28, -4, 0], LF: [.14, 0, -.32, 14, 34] };
const up = { two: 0, ...PULL, ...hang, hd: [0, 0, 0] };
/** nukitsuke: draw and cut are one, left to right, while the left hand tears the scabbard back (saya-biki) */
const nuki = { load: iai, hit: { ...up, R: [-.10, 1.24, .64], w: [.04, .04, 1], hr: [8, -6, 0], s: [8, -8, 0], h: [0, .72, .24], ...lead(.62) }, follow: { ...up, R: [-.50, 1.30, .34], w: [-.93, .08, .36], hr: [4, -38, 0], s: [4, -30, 0], h: [0, .73, .24], ...lead(.62) } };
/** the same cut from a blade already drawn: chambered over the left arm */
const nuki2 = { ...nuki, load: { ...iai, L: PULL.L, R: [.2, 1.2, .3], w: [.86, .2, -.46], h: [0, .72, 0] } };
/** kesa-giri, one hand: right shoulder to left hip */
const kesa = { load: { ...up, R: [-.32, 1.62, .0], w: [-.26, .66, -.70], hr: [0, -28, 0], s: [-3, -18, 0], h: [0, .84, .0], ...lead(.36) }, hit: { ...up, R: [-.08, 1.32, .66], w: [.05, .24, .97], hr: [8, 8, 0], s: [10, 8, 0], h: [0, .77, .18], ...lead(.58) }, follow: { ...up, R: [.15, 1.0, .56], w: [.50, -.42, .76], hr: [12, 26, 0], s: [14, 18, -3], h: [0, .74, .2], ...lead(.58) } };
/** gyaku-kesa: back up along the same line */
const gyaku = { load: { ...up, R: [.17, .98, .46], w: [.62, -.56, .55], hr: [12, 30, 0], s: [14, 22, 0], h: [0, .72, .1], ...lead(.42) }, hit: { ...up, R: [-.08, 1.24, .66], w: [.06, .06, 1], hr: [4, 2, 0], s: [6, 0, 0], h: [0, .8, .18], ...lead(.56) }, follow: { ...up, R: [-.42, 1.58, .30], w: [-.52, .80, .28], hr: [-2, -28, 0], s: [-4, -22, 0], h: [0, .87, .18], ...lead(.56) } };
/** do-giri: level, right to left */
const dou = { load: { ...up, R: [-.46, 1.2, -.08], w: [-.52, .2, -.83], hr: [4, -46, 0], s: [6, -28, 0], h: [0, .78, -.02], ...lead(.32) }, hit: { ...up, R: [-.10, 1.18, .68], w: [0, .03, 1], hr: [6, 6, 0], s: [8, 8, 0], h: [0, .72, .22], ...lead(.62) }, follow: { ...up, R: [.22, 1.16, .50], w: [.92, 0, .38], hr: [6, 34, 0], s: [8, 26, 0], h: [0, .72, .24], ...lead(.62) } };
/** kiri-oroshi: both hands, from behind the crown straight down, stops level */
const T = { two: 1, grip: -.16, sheath: 0, hd: [0, 0, 0] }, jodan = { ...T, R: [-.02, 1.74, .06], w: [0, .46, -.89], hr: [-4, 4, 0], s: [-9, 0, 0], h: [0, .90, 0], Rp: [-1, .1, .1], Lp: [1, .1, .1], ...lead(.3) };
const kiri = { load: jodan, hit: { ...T, ...hang, R: [-.01, 1.36, .72], w: [0, .32, .95], hr: [12, 4, 0], s: [14, 0, 0], h: [0, .74, .24], ...lead(.68) }, follow: { ...T, ...hang, R: [0, .96, .64], w: [0, -.08, 1], hr: [16, 4, 0], s: [16, 0, 0], h: [0, .68, .26], ...lead(.68) } };
/** the same, ending on one knee as in the seated form Mae */
const kneel = { ...kiri, follow: { ...kiri.follow, R: [0, .74, .66], w: [0, -.12, .99], h: [0, .49, .2], RF: [-.14, 0, .56, -4, 0], LF: [.14, 0, -.28, 8, 58] } };
/** chiburi and noto, in seconds after the last hit: flick low to the right, blade across the left arm, tip finds the mouth, blade goes home */
const noto = (k = 1) => { const S = { ...SAYA, two: 0, hd: [10, -10, 0] }; return [[.26 * k, { ...S, R: [-.50, 1.02, .36], w: [-.50, -.36, .79], hr: [6, -12, 0], s: [6, -6, 0], h: [0, .78, .12] }, 'out'], [.40 * k, {}], [.58 * k, { ...S, R: [-.02, 1.25, .54], w: [.97, .14, .1], hr: [4, 10, 0], s: [8, 8, 0], h: [0, .80, .06], RF: [-.12, 0, .36, -4, 0], LF: [.14, 0, -.28, 20, 20] }], [.72 * k, { R: [.03, 1.20, .52], w: [.30, -.32, -.90], hr: [4, 18, 0], s: [8, 16, 0] }], [.92 * k, { ...S, R: [.14, .95, .27], w: [.54, -.12, -.83], hr: [4, 20, 0], s: [8, 16, 0], h: [0, .82, .02], RF: [-.12, 0, .2, -8, 0], LF: [.12, 0, -.2, 24, 8] }]]; };
const cut = (list, o = {}) => string(OS, list, 1.08, { close: noto(), ...o });
const calm = { ...OS, h: [0, .86, 0], hd: [14, -10, 0] }, flash = [{ ...nuki.follow, h: [0, .68, .02], ...{ RF: iai.RF, LF: iai.LF } }, 'snap'];
/** back into the scabbard the way it came: round the front, never through his own back */
const home = (t, d) => [K(t + d * .36, { R: [-.16, 1.16, .52], w: [.12, .05, 1], hr: [6, 6, 0], s: [8, 4, 0] }, 'lin'), K(t + d * .66, { R: [.02, 1.06, .46], w: [.97, .06, -.1], hr: [10, 24, 0], s: [12, 16, 0] }, 'lin'), K(t + d, iai, 'lin')];
/** left hand off the scabbard, open, palm forward */
const CAST = { sheath: 0, Lg: [-.35, .9, .1], Lp: [.1, .1, 1], fL: .15 };
export const omegaClips = {
  // four directions in one breath: draw, kesa, back up the same line, and down from overhead
  combo: cut([[nuki, .5, .46], [kesa, .86], [gyaku, 1.2], [kiri, 1.86, .5]]),
  flurry: cut([[nuki, .5, .46], [dou, .7], [nuki2, .9], [kesa, 1.1], [gyaku, 1.3], [kiri, 2.02, .6]]),
  dash: cut([[nuki, .8, .76]]),
  step: cut([[nuki, .86, .5], [gyaku, 1.6, .42], [kiri, 2.38, .5]]),
  waves: cut([[nuki, .52, .48], [gyaku, .9], [kiri, 1.5, .46]]),
  // three draws; each time the blade is home again before the cut arrives
  rifts: c([K(0, {}), K(.3, iai), K(.44, { h: [0, .65, -.12] }), K(.5, ...flash), ...home(.5, .18), K(.74, {}), K(.82, ...flash), ...home(.82, .18), K(1.06, {}), K(1.14, ...flash), ...home(1.14, .5), K(1.8, {}), K(2.1, OS)]),
  pyre: cut([[kneel, .82, .8]]),
  mirror: c([K(0, {}), K(.4, iai), K(.7, calm), K(4.9, { h: [0, .84, 0] }), K(5.25, { R: [.09, 1.03, .34], hd: [20, -10, 0] }), K(5.33, { R: [.17, .99, .22], h: [0, .82, 0] }, 'snap'), K(6.6, {}), K(7.1, OS)]),
  // Ritual of Ouroboros. He never draws for these: the right hand rests on the hilt, the left one commands the book
  serpents: c([K(0, {}), K(.3, { h: [0, .84, 0], hr: [4, 26, 0], s: [4, 16, 0], hd: [2, -22, 0], ...CAST, L: [.40, 1.24, .20] }), K(.62, { ...CAST, L: [.24, 1.42, .58], hr: [4, 2, 0], s: [6, -4, 0], hd: [2, 0, 0] }, 'out'), K(.8, { L: [.32, 1.34, .46] }), K(1.02, { L: [.18, 1.44, .60] }, 'out'), K(1.2, { L: [.30, 1.36, .46] }), K(1.42, { L: [.24, 1.48, .60], h: [0, .82, .04] }, 'out'), K(1.8, {}), K(2.25, OS)]),
  chant: c([K(0, {}), K(.45, { h: [0, .84, 0], hd: [16, -10, 0], ...CAST, L: [.30, 1.18, .40] }), K(.7, { h: [0, .89, 0], s: [-3, 6, 0], hd: [-10, -4, 0], hr: [0, 8, 0], L: [.38, 1.56, .36] }, 'out'), K(2.6, { L: [.36, 1.60, .38], h: [0, .87, 0] }), K(4.6, { L: [.38, 1.56, .36], h: [0, .89, 0] }), K(5.1, OS)]),
  yield: c([K(0, { ...sample(armed('recoil'), .05) }), K(.35, { h: [0, .72, -.14], s: [20, 0, 0], hd: [18, 0, 0], L: [.12, 1.12, .24] }), K(1.15, { s: [14, 0, 0] }), ...noto().slice(2).map(([t, p, e]) => K(t + .9, p, e)), K(2.3, { ...calm, hd: [0, 0, 0] }), K(4, {})], { blend: .06 }),
  intro: c([K(0, { ...calm, hd: [24, -10, 0] }), K(1.0, { hd: [6, -14, 0] }), K(1.44, iai), K(1.64, nuki.follow, 'snap'), K(1.95, {}), ...noto().slice(2).map(([t, p, e]) => K(t + 1.6, p, e)), K(2.8, OS)], { blend: .01 }),
};
for (const n of ['recoil', 'broken', 'execHit', 'phase', 'die', 'hop', 'clash']) omegaClips[n] = armed(n);
