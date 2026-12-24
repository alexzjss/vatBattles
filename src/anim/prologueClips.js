// Prologue A: the clips of the two Nightslasher bodies (fighters/nightslasher, fighters/nsblade) and of Red Fury (fighters/redfury).
// Each attack clip carries `hits`, the seconds at which the blow lands, for its entry in the attack table. Hurt, broken and execution clips are those of bossClips.
import { NEUTRAL, clip } from './pose.js'; import { K } from './forms.js'; import { bossClips } from './bossClips.js';
const shared = keys => Object.fromEntries(keys.map(k => [k, bossClips[k]]));
const HURT = ['hop', 'recoil', 'clash', 'broken', 'execHit', 'phase'];

// ---------------------------------------------------------------- the first form: upright and too still, arms hanging, the head a little to one side
export const NF = { ...NEUTRAL, arm: 0, h: [0, .91, 0], hr: [0, -12, 0], s: [4, 6, 0], hd: [8, 4, 9], R: [-.31, .72, .05], L: [.31, .72, .05], Rp: [-1, -.2, -.4], Lp: [1, -.2, -.4], Rg: [0, -1, .2], Lg: [0, -1, .2], fR: .25, fL: .25, RF: [-.16, 0, -.05, -12, 0], LF: [.16, 0, .08, 6, 0] };
const curl = { h: [0, .62, 0], s: [42, 0, 0], hd: [34, 0, 0], R: [-.16, .62, .26], L: [.16, .62, .26], RF: [-.14, 0, -.02, -6, 0], LF: [.14, 0, .02, 6, 0] };
const whipBack = { R: [-.55, 1.45, -.42], Rg: [0, .3, -1], L: [.28, 1.2, .52], Lg: [0, 0, 1], hr: [-4, -48, 0], s: [-8, -28, 0], hd: [0, 30, 0], h: [0, .86, -.1] }, whip = { R: [-.02, 1.18, 1.1], Rg: [0, 0, 1], L: [.42, 1.0, -.2], hr: [10, 26, 0], s: [14, 22, 0], hd: [-4, -16, 0], h: [0, .76, .2], RF: [-.2, 0, -.3, -30, 0], LF: [.18, 0, .46, 8, 0] };
export const nightslasherClips = {
  ...shared(HURT), yield: bossClips.die,
  /** it takes shape: folded on itself, then drawn up straight */
  intro: clip(NF, [K(0, curl), K(.9, { h: [0, .66, 0] }), K(1.9, { ...NF, hd: [-18, 0, 0], s: [-8, 0, 0], h: [0, .96, 0], R: [-.55, .95, .05], L: [.55, .95, .05] }, 'out'), K(2.6, NF)], { blend: .01 }),
  /** it swells and draws its sword out of nothing; change bodies at `swap`, under the flash */
  forge: clip(NF, [K(0, {}), K(.6, { ...curl, R: [-.08, 1.05, .42], L: [.08, 1.05, .42], h: [0, .7, 0] }), K(1.25, { R: [-.34, 1.75, .3], L: [.55, 1.25, .1], s: [-22, 0, 0], hd: [-26, 0, 0], h: [0, .94, 0] }, 'snap'), K(2.0, {}), K(2.4, NF)], { blend: .08, swap: 1.25 }),
  /** chains of flame: a full arm thrown from far behind */
  chain: clip(NF, [K(0, {}), K(.55, whipBack), K(.78, { R: [-.6, 1.55, -.3] }), K(.90, whip, 'snap'), K(1.35, {}), K(1.9, NF)], { blend: .1, hits: [.9] }),
  die: clip(NF, [K(0, { hd: [-30, 0, 0], s: [-14, 0, 0], h: [0, .9, -.06], R: [-.6, 1.15, .1], L: [.6, 1.15, .1], fR: 0, fL: 0 }), K(.7, { hd: [-46, 0, 12], h: [0, .86, -.08] }), K(5, {})], { blend: .05 }),
};

// ---------------------------------------------------------------- with its sword: the blade held low in one hand, the point near the floor
export const NSB = { ...NEUTRAL, arm: 1, h: [0, .86, 0], hr: [3, -24, 0], s: [6, 8, 0], hd: [6, 10, 0], R: [-.40, .98, .22], Rp: [-1, -.4, -.4], w: [-.25, -.5, .72], e: [0, -1, -.2], L: [.34, .98, .14], Lp: [.8, -.5, -.4], Lg: [0, -.3, 1], fL: .2, RF: [-.25, 0, -.22, -30, 0], LF: [.22, 0, .26, 6, 0] };
const low = (z = .45) => ({ LF: [.22, 0, z, 6, 0], RF: [-.26, 0, z - .95, -38, 8] });
const up = { R: [-.30, 1.86, -.05], w: [-.2, .55, -.8], e: [0, 1, 0], s: [-10, -30, 0], hr: [-4, -36, 0], h: [0, .88, -.08] }, cut = { R: [.20, .88, .72], w: [.55, -.55, .62], e: [.4, -.9, 0], s: [20, 30, 0], hr: [10, 20, 0], h: [0, .7, .2], L: [.5, 1.05, -.2], ...low(.55) };
const back = { R: [.30, 1.20, .30], w: [.75, .25, -.6], e: [0, 0, -1], s: [4, 46, 0], hr: [4, 26, 0], h: [0, .74, .14] }, sweep = { R: [-.62, 1.22, .66], w: [-.9, .05, .42], e: [-.4, 0, .9], s: [8, -34, 0], hr: [8, -30, 0], h: [0, .70, .3], ...low(.6) };
const lean = { R: [-.46, .98, -.34], w: [-.3, -.1, -1], L: [.22, 1.15, .55], s: [28, -30, 0], hr: [22, -34, 0], hd: [-22, 30, 0], h: [0, .66, .1], RF: [-.24, 0, -.45, -34, 30], LF: [.2, 0, .42, 6, 0] };
export const nsbladeClips = {
  ...shared(HURT), yield: bossClips.die,
  intro: clip(NSB, [K(0, { R: [-.34, 1.75, .3], w: [0, 1, .1], h: [0, .94, 0], s: [-18, 0, 0], hd: [-20, 0, 0] }), K(.8, {}), K(1.4, { ...cut, h: [0, .72, .1] }, 'snap'), K(2.0, {}), K(2.6, NSB)], { blend: .01 }),
  taunt: clip(NSB, [K(0, {}), K(.6, { R: [-.34, 1.82, .34], w: [0, 1, .05], hd: [-14, 0, 0], s: [-12, 0, 0] }), K(1.2, {}), K(1.6, NSB)]),
  /** the chain, thrown with the free hand while the sword trails */
  chain: clip(NSB, [K(0, {}), K(.55, { L: [.55, 1.45, -.38], Lg: [0, .3, -1], fL: 1, s: [-8, 30, 0], hr: [-4, 30, 0], h: [0, .84, -.1] }), K(.80, {}), K(.92, { L: [.02, 1.18, 1.1], Lg: [0, 0, 1], R: [-.55, .9, -.25], s: [14, -26, 0], hr: [10, -30, 0], h: [0, .74, .2], ...low(.5) }, 'snap'), K(1.4, {}), K(1.95, NSB)], { blend: .1, hits: [.92] }),
  /** two cuts, one after the other: down across, then level on the way back */
  twin: clip(NSB, [K(0, {}), K(.42, up), K(.50, {}), K(.60, cut, 'lin'), K(.72, { ...cut, R: [.30, .80, .55] }, 'out'), K(.95, back), K(1.05, {}), K(1.16, sweep, 'lin'), K(1.30, { ...sweep, R: [-.68, 1.25, .35], w: [-.9, .1, -.3] }, 'out'), K(1.65, {}), K(2.1, NSB)], { blend: .09, hits: [.6, 1.16], trail: 1 }),
  /** it runs low after whoever backs away; the body is carried by the battle from .5 to `end` */
  dash: clip(NSB, [K(0, {}), K(.35, { ...lean, h: [0, .6, -.06] }), K(.50, lean, 'out'), K(.95, { h: [0, .68, .14] }), K(1.02, back), K(1.12, sweep, 'snap'), K(1.45, {}), K(1.9, NSB)], { blend: .1, hits: [1.12], run: [.5, 1.05], trail: 1 }),
  /** seizes, lifts and hurls at the wall: grip at `hits[0]`, let go at `hits[1]` */
  hurl: clip(NSB, [K(0, {}), K(.45, { L: [.50, 1.30, .02], fL: 0, s: [6, 22, 0], hr: [4, 20, 0], h: [0, .8, -.08] }), K(.62, { L: [.04, 1.28, 1.12], fL: 1, s: [20, -18, 0], hr: [12, -20, 0], h: [0, .7, .3], R: [-.5, .95, -.3], w: [-.3, -.3, -.9], ...low(.62) }, 'snap'), K(1.0, {}), K(1.3, { L: [.34, 1.92, .25], s: [-14, 16, 0], hr: [-8, 10, 0], h: [0, .9, 0] }), K(1.52, { L: [.06, .95, .95], s: [30, -30, 0], hr: [16, -30, 0], h: [0, .66, .22] }, 'in'), K(1.9, {}), K(2.4, NSB)], { blend: .1, hits: [.62, 1.45] }),
  /** standing on a wall: the whole body laid out from it, `tilt` turns it and `y` lifts it. The battle puts its back to the wall */
  wall: clip(NSB, [K(0, {}), K(.25, { h: [0, .6, 0], s: [30, 0, 0] }), K(.5, { y: 2.6, tilt: [78, 0], h: [0, .62, 0], s: [26, 0, 0], hd: [-50, 0, 0], R: [-.55, .9, .1], w: [-.4, -.2, .9], L: [.3, .55, .35], Lg: [0, -1, .2], RF: [-.28, 0, -.2, -30, 0], LF: [.28, 0, .25, 20, 0] }, 'out'), K(1.8, { s: [32, 0, 0] }), K(2.1, { y: 0, tilt: [0, 0], h: [0, .5, 0], s: [36, 0, 0] }, 'in'), K(2.6, NSB)], { blend: .1 }),
  die: clip(NSB, [K(0, { hd: [-34, 0, 0], s: [-18, 0, 0], h: [0, .9, -.08], R: [-.6, 1.2, .12], L: [.6, 1.2, .12], w: [-.3, -1, .2], fL: 0 }), K(.7, { hd: [-48, 0, 14], h: [0, .84, -.1] }), K(5, {})], { blend: .05 }),
};

// ---------------------------------------------------------------- Red Fury: crouched, claws forward, never quite upright
export const RFS = { ...NEUTRAL, arm: 0, h: [0, .66, -.04], hr: [20, -10, 0], s: [26, 4, 0], hd: [-34, 6, 0], R: [-.40, .82, .46], Rp: [-1, -.1, -.5], w: [-.1, .5, .85], e: [0, -.8, .6], L: [.36, .90, .52], Lp: [1, -.1, -.5], Lg: [0, -.4, 1], fL: .15, RF: [-.30, 0, -.20, -28, 8], LF: [.30, 0, .24, 18, 0] };
const rake0 = { L: [.62, 1.52, -.12], Lg: [0, 1, 0], fL: 0, s: [8, 34, 0], hr: [8, 24, 0], h: [0, .72, -.1] }, rake1 = { L: [-.22, .86, .80], Lg: [-.8, -.4, .4], s: [34, -34, 0], hr: [22, -26, 0], h: [0, .60, .2], LF: [.28, 0, .52, 14, 0], RF: [-.3, 0, -.34, -32, 20] };
const slash0 = { R: [-.56, 1.62, -.2], w: [-.3, .8, -.5], s: [4, -34, 0], hr: [6, -30, 0], h: [0, .72, -.06] }, slash1 = { R: [.14, .78, .74], w: [.6, -.3, .75], s: [34, 34, 0], hr: [20, 24, 0], h: [0, .58, .22], L: [.55, 1.0, -.1], LF: [.28, 0, .52, 14, 0], RF: [-.3, 0, -.36, -32, 22] };
const coil = { h: [0, .44, -.14], hr: [34, 0, 0], s: [34, 0, 0], hd: [-52, 0, 0], R: [-.46, .62, -.12], L: [.46, .62, -.12] };
const spread = { R: [-.86, 1.36, .02], L: [.86, 1.36, .02], Rp: [0, .3, -1], Lp: [0, .3, -1], Rg: [-1, 0, 0], Lg: [1, 0, 0], fL: 0, w: [-1, -.1, .1], h: [0, .86, 0], hr: [58, 0, 0], s: [14, 0, 0], hd: [-56, 0, 0], RF: [-.2, .34, -.55, -10, 50], LF: [.2, .26, -.42, 10, 50] };
export const redfuryClips = {
  ...shared(HURT), yield: bossClips.die,
  /** raises its head and grins */
  intro: clip(RFS, [K(0, coil), K(.8, {}), K(1.5, { h: [0, .9, 0], hr: [0, 0, 0], s: [-8, 0, 0], hd: [-26, 0, 0], R: [-.7, 1.1, .2], L: [.7, 1.1, .2], fL: 0 }, 'snap'), K(2.2, {}), K(2.7, RFS)], { blend: .01 }),
  taunt: clip(RFS, [K(0, {}), K(.45, { h: [0, .78, 0], s: [8, 0, 0], hd: [-16, 0, 26], L: [.1, 1.35, .42] }), K(1.2, { hd: [-18, 0, -18] }), K(1.6, RFS)]),
  claws: clip(RFS, [K(0, {}), K(.34, rake0), K(.44, {}), K(.54, rake1, 'snap'), K(.82, {}), K(1.2, RFS)], { blend: .09, hits: [.54] }),
  slash: clip(RFS, [K(0, {}), K(.40, slash0), K(.50, {}), K(.60, slash1, 'snap'), K(.90, {}), K(1.3, RFS)], { blend: .09, hits: [.6], trail: 1 }),
  /** the leap from behind: blade and claws together */
  pounce: clip(RFS, [K(0, {}), K(.36, coil), K(.50, {}), K(.70, { ...slash0, L: rake0.L, y: .85, h: [0, .8, 0], hr: [-6, 0, 0], s: [-14, 0, 0], RF: [-.24, .34, -.3, -20, 50], LF: [.24, .42, .2, 20, 30] }, 'out'), K(.90, { ...slash1, L: [-.12, .7, .72], y: 0, h: [0, .48, .2] }, 'in'), K(1.25, {}), K(1.75, RFS)], { blend: .08, hits: [.9], run: [.5, .9], trail: 1 }),
  /** glides, arms spread; the battle carries it while `run` lasts */
  glide: clip(RFS, [K(0, {}), K(.3, coil), K(.6, { ...spread, y: 1.6 }, 'out'), K(1.9, { ...spread, y: .7 }), K(2.2, { ...coil, y: 0, R: [-.5, .7, .3], L: [.5, .7, .3], RF: [-.3, 0, -.2, -28, 8], LF: [.3, 0, .24, 18, 0] }, 'in'), K(2.7, RFS)], { blend: .1, run: [.4, 2.1] }),
  die: clip(RFS, [K(0, { h: [0, .84, -.1], hr: [-18, 0, 0], s: [-20, 0, 0], hd: [-40, 0, 0], R: [-.66, 1.3, .1], L: [.66, 1.3, .1], fL: 0 }), K(.7, { h: [0, .46, .02], hr: [20, 0, 0], s: [30, 0, 0], hd: [10, 0, 0], R: [-.4, .5, .4], L: [.4, .5, .4] }), K(1.35, { h: [0, .2, .2], hr: [78, 0, 0], s: [10, 0, 0], hd: [-10, 36, 0], R: [-.55, .1, .7], L: [.55, .1, .7], RF: [-.3, 0, -.6, -20, 70], LF: [.3, 0, -.5, 20, 70] }, 'in'), K(5, {})], { blend: .06 }),
};
/** walking: stance and gait for new Animator(stance, style) */
export const STYLE = { nightslasher: { freq: .95, stride: .34, lean: 5 }, nsblade: { freq: 1.1, stride: .42, lean: 9 }, redfury: { freq: 1.7, stride: .44, lean: 14 } };
