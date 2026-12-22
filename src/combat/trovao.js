// White Thunder. Phase 1: alone, with the White Dragon dagger. Phase 2: on the back of Slash. Format as in omega.js, plus:
//   at: which part of the dragon strikes   dives: [times] Slash crosses the arena along a marked line   bolts: {t, n, gap} beams of lightning breathed at you
//   foot: he leaves the saddle for this one and Slash fights from the air. rifts here are thunderbolts that fall where you stand, see C.storm in game.js
const arc = (r = 3.1, a = 80) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.4, 95) }, d = (at, t, dmg, o = {}) => ({ t, at, kind: 'p', dmg, hand: at === 'clawL' ? 'L' : 'R', s: arc(4.3, 70), ...o });
const near = (a, stop = 1.85, v = 12) => a.map(([x, y]) => [x, y, stop, v]);
export const TROVAO_ATTACKS = {
  // phase 1: the dagger. Quick, close, always moving
  combo: { hits: [h('l2', .46, 10), h('l1', .74, 10), h('l3', 1.06, 11), h('heavy', 1.74, 20, fin)], moves: near([[.18, .46], [.53, .74], [.82, 1.06], [1.32, 1.74]]), range: [0, 6.5], w: [3, 0] },
  flurry: { hits: [h('l1', .5, 7), h('l2', .68, 7), h('l1', .86, 7), h('l2', 1.04, 7), h('l3', 1.24, 8), h('heavy', 1.96, 21, fin)], moves: near([[.2, .5], [.54, .68], [.72, .86], [.9, 1.04], [1.1, 1.24], [1.54, 1.96]]), range: [0, 6], w: [2.4, 0] },
  step: { hits: [h('l2', .82, 13), h('l4', 1.62, 20, fin)], blinks: [.34, 1.1], moves: near([[.56, .82], [1.34, 1.62]], 1.85, 16), range: [0, 30], w: [2, 0] },
  rush: { hits: [h('heavy', .8, 15, { heavy: 1, s: arc(3.4, 65) }), h('l2', 1.62, 13), h('heavy', 2.5, 21, { ...fin, s: arc(3.4, 65) })], blinks: [1.12, 1.98], moves: [[.6, .8, 1.85, 85], [1.4, 1.62, 1.85, 30], [2.3, 2.5, 1.85, 60]], range: [3.5, 30], w: [2.4, 0], dash: 1 },
  arrows: { hits: [], proj: [{ t: .6, n: 'l1' }, { t: .84, n: 'l2' }, { t: 1.08, n: 'l1' }, { t: 1.62, n: 'l4', big: 1 }], range: [4.5, 30], w: [2, 0], v: 20 },
  talon: { hits: [{ t: 1.06, kind: 'r', dmg: 20, s: { type: 'circle', r: 3.4 }, heavy: 1 }], leap: [.38, 1.06], rings: [{ t: 1.08, v: 11, max: 18 }], range: [2.5, 30], w: [2, 0], tellAt: .28 },
  // phase 2: in the saddle
  maul: { hits: [d('clawR', .62, 12), d('clawL', 1.06, 12), d('head', 1.86, 21, { fin: 1, heavy: 1, s: arc(4.6, 60) })], moves: near([[.2, .62], [.75, 1.06], [1.4, 1.86]], 2.7, 12), range: [0, 8], w: [0, 3] },
  tail: { hits: [{ t: .98, at: 'tail', kind: 'r', dmg: 20, s: { type: 'circle', r: 4.5 }, heavy: 1 }], range: [0, 6.5], w: [0, 2], tellAt: .2 },
  charge: { hits: [d('head', 1.0, 22, { fin: 1, heavy: 1, s: arc(4.7, 60) })], moves: [[.72, 1.0, 2.7, 70]], range: [6, 30], w: [0, 2.6], dash: 1 },
  breath: { hits: [], bolts: { t: .7, n: 3, gap: .5 }, range: [3, 30], w: [0, 1.8] },
  volley: { hits: [], proj: [{ t: .62 }, { t: .92 }, { t: 1.22 }], bolts: { t: 1.75, n: 1, gap: 1 }, range: [5, 30], w: [0, 1.8], v: 19 },
  // phase 2: he jumps down and both strike at once
  swoop: { hits: [], foot: 1, dives: [.5], range: [0, 30], w: [0, 1.4] },
  hunt: { hits: [h('l2', 1.5, 12), h('l1', 1.8, 12), h('heavy', 2.5, 21, fin)], foot: 1, dives: [.3], moves: near([[1.15, 1.5], [1.56, 1.8], [2.05, 2.5]], 1.85, 14), range: [0, 30], w: [0, 2.2] },
  // both
  storm: { hits: [], rifts: [.62, 1.0, 1.38], range: [0, 30], w: [1.2, 1.5] },
  judgement: { hits: [], center: 1, inv: [0, 5.5], lanes: { t: .9, n: 9, gap: .43 }, break: 5.5, range: [0, 30], w: [0, 0] },
};
