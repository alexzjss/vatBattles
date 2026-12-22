// White Thunder: riding poses, and dagger clips cut from the shared katana set so every cut lands on the hit times in combat/trovao.js.
import { NEUTRAL, clip } from './pose.js'; import { bossClips } from './bossClips.js'; import { cuts, armedPose } from './omegaClips.js'; import { moves } from '../characters/dragon.js';
const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) });
/** low guard, dagger level behind, free hand raised like a claw */
export const TS = { ...NEUTRAL, arm: 1, two: 0, h: [0, .82, -.02], hr: [4, -34, 0], s: [8, 14, 0], hd: [2, 6, 0], R: [-.46, 1.18, -.12], w: [-.10, .35, -.93], e: [0, -1, .2], L: [.14, 1.34, .52], Lg: [-.2, .4, .9], fL: .35, RF: [-.22, 0, -.30, -44, 0], LF: [.17, 0, .30, 8, 0] };
export const RIDE = { ...NEUTRAL, arm: 1, two: 0, h: [0, .86, 0], hr: [6, 0, 0], s: [8, 0, 0], hd: [6, 0, 0], R: [-.46, 1.06, .16], w: [-.30, .55, .78], e: [0, -1, .2], L: [.10, 1.04, .42], Lg: [-1, .1, .2], LF: [.40, .40, .10, 24, 24], RF: [-.40, .40, .10, -24, 24], Lk: [.7, .2, .8], Rk: [-.7, .2, .8] };
const c = (k, o = {}) => clip(TS, k, { blend: .09, ...o }), r = (k, o = {}) => clip(RIDE, k, { blend: .12, ...o });
const up = { R: [-.24, 1.96, .10], w: [-.05, .98, .15], s: [-10, 0, 0], hd: [-8, 0, 0] }, point = { R: [-.10, 1.42, .66], w: [.02, .12, .99], s: [18, 10, 0], hr: [10, 8, 0] }, lean = { s: [30, 0, 0], hr: [16, 0, 0], R: [-.50, 1.0, -.22], w: [-.2, .3, -.93] };
const call = { ...TS, h: [0, .88, 0], hr: [0, 0, 0], s: [-8, 0, 0], hd: [-14, 0, 0], R: [-.20, 1.98, .06], w: [0, .99, .1], L: [.42, 1.16, .16] };
export const trovaoClips = {
  maul: r([K(0, {}), K(.45, lean), K(.62, { s: [14, -20, 6] }, 'snap'), K(1.06, { s: [14, 20, -6] }, 'snap'), K(1.6, { s: [-6, 0, 0], hr: [-4, 0, 0] }), K(1.86, lean, 'snap'), K(2.3, {}), K(2.75, RIDE)]),
  tail: r([K(0, {}), K(.7, { ...lean, s: [24, 24, 0] }), K(.98, { s: [18, -30, 0] }, 'snap'), K(1.4, {}), K(1.85, RIDE)]),
  charge: r([K(0, {}), K(.6, { s: [-8, 0, 0], R: [-.5, 1.1, -.3], w: [-.2, .3, -.93] }), K(1.0, lean, 'snap'), K(1.5, {}), K(1.95, RIDE)]),
  breath: r([K(0, {}), K(.5, up), K(.7, point, 'snap'), K(1.05, up), K(1.2, point, 'snap'), K(1.55, up), K(1.7, point, 'snap'), K(2.2, {}), K(2.6, RIDE)]),
  combo: cuts([['l2', .46], ['l1', .78], ['l3', 1.12], ['heavy', 1.82, .56]], .9, TS), step: cuts([['l2', .82, .42], ['l4', 1.62, .48]], .9, TS),
  flurry: cuts([['l1', .5], ['l2', .68], ['l1', .86], ['l2', 1.04], ['l3', 1.24], ['heavy', 1.96, .56]], .9, TS), rush: cuts([['heavy', .8, .74], ['l2', 1.62, .4], ['heavy', 2.5, .5]], .9, TS),
  talon: c([K(0, {}), K(.30, { h: [0, .56, -.04], hr: [12, -20, 0], s: [30, 0, 0], L: [.30, .70, .36] }), K(.62, { y: 1.7, h: [0, .92, 0], hr: [-14, 0, 0], s: [-22, 0, 0], hd: [18, 0, 0], R: [-.18, 1.94, -.08], w: [0, .55, -.83], L: [.44, 1.5, .3], RF: [-.20, .40, -.34, -20, 60], LF: [.20, .50, .16, 20, 20] }, 'out'), K(.94, { y: 1.9 }), K(1.06, { y: 0, h: [0, .54, .06], hr: [22, 0, 0], s: [38, 0, 0], hd: [-14, 0, 0], R: [-.08, .52, .58], w: [.02, -.92, .38], L: [.52, 1.0, -.2], RF: [-.22, 0, -.36, -20, 40], LF: [.20, 0, .30, 10, 0] }, 'in'), K(1.5, {}), K(1.95, TS)]),
  volley: r([K(0, {}), K(.45, up), K(.62, point, 'snap'), K(.78, up), K(.92, point, 'snap'), K(1.08, up), K(1.22, point, 'snap'), K(1.6, up), K(1.75, point, 'snap'), K(2.2, {}), K(2.6, RIDE)]),
  arrows: cuts([['l1', .6], ['l2', .84], ['l1', 1.08], ['l4', 1.62, .46]], .75, TS),
  swoop: c([K(0, {}), K(.4, call), K(.5, { ...call, R: [-.06, 1.44, .64], w: [0, .1, 1], s: [16, 14, 0], hd: [4, 0, 0] }, 'snap'), K(1.2, {}), K(1.6, TS)]),
  hunt: (() => { const q = cuts([['l2', 1.5, .4], ['l1', 1.8], ['heavy', 2.5, .56]], .9, TS), a = clip(TS, [K(0, {}), K(.25, call), K(.36, { ...call, R: [-.06, 1.44, .64], w: [0, .1, 1], s: [16, 14, 0] }, 'snap'), K(.85, {}), K(1.06, TS)]); return { ...q, K: [...a.K, ...q.K.filter(k => k.t > 1.08)] }; })(),
  storm: c([K(0, {}), K(.5, call), ...[.62, 1.0, 1.38].flatMap(t => [K(t, { R: [-.20, 1.80, .16], h: [0, .82, .02] }, 'snap'), K(t + .24, call)]), K(1.95, {}), K(2.35, TS)]),
  stormRide: r([K(0, {}), K(.5, up), ...[.62, 1.0, 1.38].flatMap(t => [K(t, { R: [-.22, 1.80, .2] }, 'snap'), K(t + .24, up)]), K(1.95, {}), K(2.35, RIDE)]),
  judgement: r([K(0, {}), K(.7, up), K(5.0, {}), K(5.3, { s: [-18, 0, 0], R: [-.26, 1.94, -.1] }), K(5.5, point, 'snap'), K(6.6, {}), K(7.1, RIDE)]),
  intro: c([K(0, { h: [0, .89, 0], hr: [0, 0, 0], s: [4, 0, 0], hd: [24, 0, 0], R: [-.36, .84, .10], w: [-.1, -.80, .6], L: [.36, .84, .10], RF: [-.13, 0, -.04, -14, 0], LF: [.13, 0, .06, 8, 0] }), K(1.0, {}), K(1.3, { hd: [0, 0, 0] }), K(1.55, { R: [-.10, 1.40, .50], w: [.93, .25, .2], s: [2, -10, 0], L: [.16, 1.30, .46] }, 'snap'), K(2.4, {}), K(2.62, { ...TS, R: [-.52, 1.1, -.1] }, 'snap'), K(3.3, TS)], { blend: .01 }),
  introRide: r([K(0, { hd: [16, 0, 0] }), K(1.1, { hd: [0, 0, 0] }), K(1.45, up, 'snap'), K(2.7, {}), K(3.3, RIDE)], { blend: .01 }),
  yield: c([K(0, { ...armedPose(bossClips.recoil.K[0].p) }), K(.4, { h: [0, .66, -.10], s: [24, 0, 0], hd: [20, 0, 0], L: [.10, 1.06, .26] }), K(1.4, { h: [0, .56, 0], RF: [-.16, 0, -.34, -10, 50], LF: [.16, 0, .22, 6, 0], R: [-.28, .84, .36], w: [.05, -.99, .1] }), K(2.2, {}), K(2.7, { ...TS, hd: [-10, 0, 0] }), K(6, {})], { blend: .06 }),
};
for (const n of ['recoil', 'broken', 'execHit', 'phase', 'die', 'hop', 'clash']) trovaoClips[n] = { ...bossClips[n], K: bossClips[n].K.map(k => ({ ...k, p: armedPose(k.p) })) };
/** what Slash does while his rider's clip runs */
export const slashMoves = {
  maul: moves([[0, {}], [.42, { pitch: -16, y: .25, legs: -.2, spin: 26 }], [.62, { pitch: -4, y: -.12, legs: 1.3, spin: -28, fwd: .5 }, 1], [.86, { legs: .2, spin: -34 }], [1.06, { legs: 1.3, spin: 26, fwd: .6 }, 1], [1.6, { reach: -.32, np: 32, hp: -12, legs: 0, spin: 0, y: .3, jaw: .8, fwd: -.2 }], [1.80, { jaw: 1.15 }], [1.86, { reach: .75, np: -34, hp: -6, y: -.15, jaw: .05, pitch: 10, fwd: .6 }, 1], [2.25, { jaw: .2 }], [2.75, { ...{ reach: 0, np: 0, hp: 0, y: 0, jaw: 0, pitch: 0, fwd: 0 } }]]),
  tail: moves([[0, {}], [.7, { spin: 62, tail: -.7, y: -.25, roll: 10 }], [.98, { spin: -200, tail: 1.2, y: -.45, roll: -14 }, 1], [1.4, { spin: -340, tail: .3, roll: 0, y: -.2 }], [1.85, { spin: -360, tail: 0, y: 0 }]]),
  volley: moves([[0, {}], [.5, { y: .5, lift: .35, reach: -.15, np: 14 }], [1.35, { np: 30, jaw: .5, reach: -.3 }], [1.75, { reach: .35, np: -14, jaw: 1.2 }, 1], [2.2, { jaw: .5 }], [2.6, { reach: 0, np: 0, jaw: 0, y: 0, lift: 0 }]]),
  charge: moves([[0, {}], [.62, { pitch: -20, y: .5, reach: -.25, np: 20, legs: -.2, lift: .5, fwd: -.4 }], [.92, { tuck: .8, pitch: 4, y: -.2, reach: .4, np: -16, lift: 0, jaw: 1 }], [1.0, { reach: .7, np: -26, jaw: .1, fwd: .5, legs: .6 }, 1], [1.45, { tuck: .2 }], [1.95, { pitch: 0, y: 0, reach: 0, np: 0, legs: 0, tuck: 0, jaw: 0, fwd: 0 }]]),
  breath: moves([[0, {}], [.55, { reach: -.3, np: 34, hp: -8, jaw: .3, y: .3, lift: .2 }], [.7, { reach: .35, np: -14, jaw: 1.2, hp: 0 }, 1], [1.0, { np: -4 }], [1.2, { np: -16 }, 1], [1.5, { np: -4 }], [1.7, { np: -16 }, 1], [2.1, { jaw: .6 }], [2.6, { reach: 0, np: 0, jaw: 0, y: 0, lift: 0 }]]),
  storm: moves([[0, {}], [.5, { np: 38, jaw: 1, y: .3, lift: .35, reach: -.1 }], [1.7, {}], [2.35, { np: 0, jaw: 0, y: 0, lift: 0, reach: 0 }]]),
  judgement: moves([[0, {}], [.8, { y: 2.6, lift: .3, np: 26, jaw: .7 }], [4.9, { y: 2.9 }], [5.3, { y: 3.4, jaw: 1.2, np: 38 }], [5.5, { y: .1, np: -14, jaw: 1, pitch: 6 }, 1], [6.4, { jaw: .2 }], [7.1, { y: 0, np: 0, jaw: 0, pitch: 0, lift: 0 }]]),
};
