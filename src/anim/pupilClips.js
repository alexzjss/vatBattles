// The possessed of Akademia. Three weapons, three ways of standing: the scythe across the body, the lance couched and aimed, the black sword hanging low.
// Hit times are those of combat/pupils.js. intro: how each of them stands up to you.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js'; import { guardClips } from './guardClips.js';
const left = (z = .4) => ({ LF: [.17, 0, z, 8, 0], RF: [-.20, 0, z - .74, -34, 12] }), right = (z = .5) => ({ RF: [-.17, 0, z, -6, 0], LF: [.20, 0, z - .78, 30, 18] });
/** hands on the haft, the second one up towards the blade; bent, head low */
export const SS = { ...NEUTRAL, arm: 1, two: 1, grip: .40, h: [0, .85, 0], hr: [6, -20, 0], s: [14, -8, 0], hd: [-6, 20, 0], R: [-.24, .90, .12], w: [.40, .84, .36], ...left(.30) };
/** the lance couched at the hip, side on */
export const LS = { ...NEUTRAL, arm: 1, two: 1, grip: .46, h: [0, .84, 0], hr: [0, -40, 0], s: [6, -16, 0], hd: [0, 38, 0], R: [-.27, .96, -.08], w: [.16, .05, 1], RF: [-.18, 0, -.34, -62, 0], LF: [.14, 0, .34, -4, 0] };
/** upright and still, the point near the floor */
export const NS = { ...NEUTRAL, arm: 1, two: 0, h: [0, .91, 0], hr: [0, -12, 0], s: [4, -6, 0], hd: [8, 10, 0], R: [-.34, .92, .14], w: [-.20, -.62, .76], L: [.30, .96, .10], Lg: [-.3, .2, 1], fL: .4, ...left(.22) };
/** what every clip of the bosses becomes with this weapon in hand */
const hold = (S, W) => ({ ...Object.fromEntries(Object.entries(bossClips).map(([n, C]) => [n, { ...C, K: C.K.map((k, i, a) => ({ ...k, p: i === a.length - 1 && !C.loop ? S : { ...k.p, arm: 1, two: 0, w: W, e: [0, -1, .1] } })) }])), lie: guardClips.lie });
const c = (S, k, o = {}) => clip(S, k, { blend: .1, ...o });

// ---- scythe: everything comes round in a wide circle ----
const reap = { load: { R: [-.52, 1.18, -.16], w: [-.82, .30, -.48], hr: [0, -46, 0], s: [4, -30, 0], h: [0, .84, -.06], ...left(.34) }, hit: { R: [-.12, 1.06, .50], w: [.14, .02, 1], hr: [10, 6, 0], s: [14, 10, 0], h: [0, .74, .20], ...right(.56) }, follow: { R: [.20, 1.02, .34], w: [.96, -.10, .22], hr: [12, 36, 0], s: [16, 28, 0], h: [0, .72, .22], ...right(.56) } };
const back = { load: { R: [.20, 1.16, .30], w: [.94, .20, -.26], hr: [8, 36, 0], s: [10, 26, 0], h: [0, .78, .08], ...right(.40) }, hit: { R: [-.12, 1.14, .54], w: [-.08, .04, 1], hr: [4, 0, 0], s: [8, -4, 0], h: [0, .76, .20], ...right(.58) }, follow: { R: [-.50, 1.22, .20], w: [-.92, .24, .30], hr: [2, -32, 0], s: [2, -24, 0], h: [0, .80, .20], ...right(.58) } };
const chop = { load: { R: [-.08, 1.70, .04], w: [.02, .52, -.85], grip: .30, hr: [-8, -6, 0], s: [-14, -4, 0], hd: [6, 6, 0], h: [0, .90, -.04], ...left(.30) }, hit: { R: [-.06, 1.14, .56], w: [.02, -.16, 1], grip: .34, hr: [18, 4, 0], s: [26, 4, 0], h: [0, .68, .20], ...right(.58) }, follow: { R: [-.05, .88, .54], w: [.02, -.48, .88], grip: .34, hr: [24, 4, 0], s: [32, 4, 0], h: [0, .62, .22], ...right(.58) } };
export const scytheClips = { ...hold(SS, [-.45, .35, .80]), reap: string(SS, [[reap, .80, .58]], .9), twice: string(SS, [[reap, .66, .50], [back, 1.22, .42]], .95), harvest: string(SS, [[chop, 1.02, .80]], 1.05), ram: string(SS, [[reap, .96, .66]], .9),
  intro: c(SS, [K(0, { h: [0, .80, 0], s: [30, 0, 0], hd: [34, 0, 0], R: [-.34, .78, .10], w: [.10, -.55, .80], two: 0, L: [.30, .84, .06] }), K(1.2, { hd: [30, -10, 0] }), K(1.9, { hd: [-10, 24, 0], s: [8, -6, 0] }, 'snap'), K(3.0, SS)], { blend: .01 }) };

// ---- lance: long straight lines ----
const poke = { load: { R: [-.34, 1.04, -.42], w: [.12, .04, 1], hr: [0, -52, 0], s: [4, -26, 0], h: [0, .84, -.16], ...left(.30) }, hit: { R: [-.12, 1.10, .42], w: [.02, .01, 1], hr: [8, -6, 0], s: [14, 2, 0], h: [0, .72, .32], ...left(.66) } };
const low = { load: { ...poke.load, R: [-.34, .92, -.38], w: [.08, .10, 1] }, hit: { ...poke.hit, R: [-.10, .96, .40], w: [-.02, -.22, 1], h: [0, .66, .30], s: [24, 4, 0] } };
const fan = { load: { R: [-.46, 1.12, -.14], w: [-.92, .16, -.36], grip: .40, hr: [0, -52, 0], s: [4, -30, 0], h: [0, .84, -.04], ...left(.32) }, hit: { R: [-.12, 1.06, .46], w: [.10, -.02, 1], grip: .40, hr: [8, 4, 0], s: [12, 8, 0], h: [0, .74, .20], ...right(.54) }, follow: { R: [.20, 1.02, .32], w: [.96, -.12, .18], grip: .40, hr: [10, 34, 0], s: [14, 26, 0], h: [0, .72, .22], ...right(.54) } };
export const lanceClips = { ...hold(LS, [-.45, .45, .77]), thrust: string(LS, [[poke, .72, .52]], .85), triple: string(LS, [[poke, .60, .46], [low, .98, .30], [poke, 1.42, .34]], .9), fan: string(LS, [[fan, .88, .62]], .9), ram: string(LS, [[poke, 1.04, .80]], .95),
  intro: c(LS, [K(0, { two: 0, R: [-.30, 1.05, .22], w: [0, 1, .02], hr: [0, 0, 0], s: [0, 0, 0], hd: [28, 0, 0], L: [.27, .9, .08], h: [0, .90, 0], RF: [-.14, 0, 0, -12, 0], LF: [.14, 0, 0, 12, 0] }), K(1.4, {}), K(1.8, { hd: [-8, 0, 0] }, 'snap'), K(2.3, { R: [-.28, 1.12, .24] }), K(3.0, LS)], { blend: .01 }) };

// ---- black sword ----
const kesa = { load: { R: [-.34, 1.64, -.02], w: [-.26, .66, -.70], hr: [0, -30, 0], s: [-4, -20, 0], h: [0, .86, 0], ...left(.34) }, hit: { R: [-.08, 1.30, .66], w: [.05, .22, .97], hr: [8, 8, 0], s: [10, 8, 0], h: [0, .77, .18], ...right(.56) }, follow: { R: [.16, .98, .54], w: [.52, -.44, .74], hr: [12, 28, 0], s: [14, 20, -3], h: [0, .73, .20], ...right(.56) } };
const rise = { load: { R: [.18, .96, .44], w: [.62, -.56, .55], hr: [12, 30, 0], s: [14, 22, 0], h: [0, .72, .10], ...right(.42) }, hit: { R: [-.10, 1.24, .66], w: [.06, .08, 1], hr: [4, 0, 0], s: [6, -2, 0], h: [0, .80, .18], ...right(.56) }, follow: { R: [-.44, 1.58, .28], w: [-.54, .80, .26], hr: [-2, -28, 0], s: [-4, -22, 0], h: [0, .87, .18], ...right(.56) } };
const kiri = { load: { two: 1, grip: -.14, R: [-.02, 1.74, .06], w: [0, .46, -.89], hr: [-4, 4, 0], s: [-9, 0, 0], h: [0, .90, 0], Rp: [-1, .1, .1], Lp: [1, .1, .1], ...left(.30) }, hit: { two: 1, grip: -.14, R: [-.01, 1.36, .72], w: [0, .30, .95], hr: [12, 4, 0], s: [14, 0, 0], h: [0, .72, .24], ...right(.66) }, follow: { two: 1, grip: -.14, R: [0, .96, .64], w: [0, -.12, 1], hr: [16, 4, 0], s: [16, 0, 0], h: [0, .66, .26], ...right(.66) } };
const spike = { load: { R: [-.20, 1.30, .10], w: [0, -1, .05], two: 1, grip: .10, h: [0, .92, 0], s: [-8, 0, 0], ...left(.2) }, hit: { R: [-.05, .70, .50], w: [0, -.98, .2], two: 1, grip: .10, h: [0, .52, .10], s: [30, 0, 0], hd: [-10, 0, 0], RF: [-.18, 0, -.30, -14, 54], LF: [.20, 0, .40, 8, 0] } };
export const nightClips = { ...hold(NS, [-.45, -.25, .85]), strings: string(NS, [[kesa, .58, .44], [rise, .98, .32], [kiri, 1.54, .46]], .95), lunge: string(NS, [[kesa, .94, .62]], .9), fang: string(NS, [[spike, 1.06, .82]], 1.1), ram: string(NS, [[rise, .94, .66]], .85),
  intro: c(NS, [K(0, { h: [0, .93, 0], s: [0, 0, 0], hd: [26, 0, 0], R: [-.04, 1.22, .34], w: [0, -1, .02], two: 1, grip: .08, Rp: [-1, -.4, 0], Lp: [1, -.4, 0] }), K(1.6, {}), K(2.1, { hd: [-4, 0, 0] }, 'snap'), K(3.0, NS)], { blend: .01 }) };
