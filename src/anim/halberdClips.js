// The guards of Castle Machiavelli: a halberd in both hands. Long, straight and slow to come back; the shaft passes across the body between two blows.
import { NEUTRAL, clip } from './pose.js'; import { K, string } from './forms.js'; import { bossClips } from './bossClips.js';
const left = (z = .4, b = .74) => ({ LF: [.17, 0, z, 8, 0], RF: [-.20, 0, z - b, -40, 10] }), right = (z = .5, b = .78) => ({ RF: [-.17, 0, z, -6, 0], LF: [.20, 0, z - b, 34, 16] });
/** point forward and low, the shaft along the right hip, left hand leading */
export const HS = { ...NEUTRAL, arm: 1, two: 1, grip: .44, h: [0, .82, -.02], hr: [4, -44, 0], s: [8, -10, 0], hd: [0, 44, 0], R: [-.26, 1.02, .02], w: [.16, .22, .96], e: [0, -1, .2], Rp: [-.9, -.4, -.5], Lp: [.7, -.8, -.1], ...left(.34) };
const c = (k, o = {}) => clip(HS, k, { blend: .1, ...o });
const thrust = { thrust: 1, load: { R: [-.30, 1.08, -.26], w: [.12, .10, .99], grip: .50, hr: [6, -64, 0], s: [8, -14, 0], hd: [0, 62, 0], h: [0, .74, -.18], ...left(.24) }, hit: { R: [-.12, 1.22, .56], w: [.03, .03, 1], grip: .34, hr: [12, -8, 0], s: [14, 8, 0], hd: [-6, 4, 0], h: [0, .68, .34], ...left(.86, 1.16) }, ease: 'snap' };
const sweep = { load: { R: [-.36, 1.16, -.04], w: [-.84, .10, -.50], grip: .36, hr: [4, -62, 0], s: [8, -34, 0], hd: [0, 60, 0], h: [0, .74, -.06], ...left(.30) }, hit: { R: [-.12, 1.10, .46], w: [.10, .02, .99], grip: .34, hr: [10, 6, 0], s: [12, 10, 0], hd: [-4, 0, 0], h: [0, .68, .20], ...right(.52) }, follow: { R: [.08, 1.08, .38], w: [.95, .02, .26], hr: [8, 40, 0], s: [10, 32, 0], hd: [0, -30, 0] } };
const back = { load: { R: [.10, 1.20, .30], w: [.86, .30, -.30], grip: .34, hr: [6, 38, 0], s: [8, 28, 0], hd: [0, -36, 0], h: [0, .74, .08], ...right(.42) }, hit: { R: [-.14, 1.18, .46], w: [-.04, .04, 1], hr: [8, -8, 0], s: [10, -8, 0], h: [0, .70, .24], ...left(.62) }, follow: { R: [-.34, 1.16, .26], w: [-.90, .14, .34], hr: [4, -42, 0], s: [6, -28, 0], hd: [0, 40, 0] } };
const high = { R: [-.12, 1.52, .08], w: [-.06, .86, -.50], grip: -.40, hr: [-4, -14, 0], s: [-12, -8, 0], hd: [6, 14, 0], h: [0, .88, -.04], ...left(.26) }, floor = { R: [-.05, .92, .46], w: [0, -.42, .90], grip: -.36, hr: [24, 4, 0], s: [30, 2, 0], hd: [-18, 0, 0], h: [0, .54, .20], ...right(.56) };
const run = { R: [-.28, .98, -.06], w: [.10, .02, .99], grip: .46, hr: [18, -40, 0], s: [14, -8, 0], hd: [-14, 40, 0], h: [0, .76, .06] };
const armed = p => ({ ...p, arm: 1, two: 0, w: [-.40, .55, .72], e: [0, -1, .1] });
export const halberdClips = {
  ...Object.fromEntries(Object.entries(bossClips).map(([n, C]) => [n, { ...C, K: C.K.map((k, i, a) => ({ ...k, p: i === a.length - 1 && !C.loop ? HS : armed(k.p) })) }])),
  thrust: string(HS, [[thrust, .74, .60]], .95), sweep: string(HS, [[sweep, .78, .62], [back, 1.36, .48]], .9),
  chop: c([K(0, {}), K(.40, high), K(.86, { R: [-.10, 1.58, .02], w: [-.02, .66, -.75], h: [0, .92, -.06] }), K(1.0, floor, 'snap'), K(1.65, {}), K(2.15, HS)]),
  /** a run with the point down the middle, five steps and all his weight */
  ram: c([K(0, {}), K(.34, thrust.load), K(.62, { ...run, ...right(.40) }), K(.78, { ...run, ...left(.44) }), K(.98, thrust.hit, 'snap'), K(1.45, {}), K(1.95, HS)], { thrust: 1 }),
  lie: c([K(0, armed({ ...NEUTRAL, hr: [-74, 0, 0], s: [-6, 0, 0], hd: [-8, 12, 0], h: [0, .22, -.42], R: [-.66, .24, -.5], L: [.66, .24, -.5], RF: [-.22, .02, .42, -10, -20], LF: [.24, .1, .46, 10, -10] })), K(9, {})], { blend: .12 }),
  /** on watch, the butt on the floor; then the point comes down */
  intro: c([K(0, { h: [0, .91, 0], hr: [0, 0, 0], s: [2, 0, 0], hd: [2, 0, 0], two: 0, R: [-.32, 1.10, .20], w: [0, 1, .04], L: [.26, .92, .06], RF: [-.14, 0, 0, -12, 0], LF: [.14, 0, 0, 12, 0] }), K(1.1, { hd: [0, 14, 0] }), K(1.9, { hd: [0, -8, 0] }), K(2.5, HS)], { blend: .01 }),
  /** butt struck on the stone: two of them, and it is an alarm */
  call: c([K(0, { two: 0, R: [-.32, 1.10, .20], w: [0, 1, .04], h: [0, .90, 0], hr: [0, 0, 0], hd: [0, 0, 0] }), K(.25, { R: [-.32, 1.30, .22] }), K(.36, { R: [-.32, 1.04, .22], h: [0, .86, 0] }, 'snap'), K(.7, { R: [-.32, 1.30, .22] }), K(.81, { R: [-.32, 1.04, .22] }, 'snap'), K(1.4, HS)]),
};
