// White Thunder. First on the back of Slash, then on foot with the dragon above, then both at once. Format as in omega.js, plus:
//   at: which part of the dragon strikes   dives: [times] Slash crosses the arena along a marked line   bolts: {t, n, gap} beams of lightning breathed at you   mount: rides for this one
//   rifts here are thunderbolts that fall where you stand. See C.storm in game.js
const arc = (r = 3.4, a = 80) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.6, 95) }, d = (at, t, dmg, o = {}) => ({ t, at, kind: 'p', dmg, hand: at === 'clawL' ? 'L' : 'R', s: arc(4.3, 70), ...o });
const near = (a, stop = 1.9, v = 12) => a.map(([x, y]) => [x, y, stop, v]);
export const TROVAO_ATTACKS = {
  // on the dragon
  maul: { hits: [d('clawR', .62, 12), d('clawL', 1.06, 12), d('head', 1.86, 21, { fin: 1, heavy: 1, s: arc(4.6, 60) })], moves: near([[.2, .62], [.75, 1.06], [1.4, 1.86]], 2.7, 12), range: [0, 8], w: [3, 0, 0] },
  tail: { hits: [{ t: .98, at: 'tail', kind: 'r', dmg: 20, s: { type: 'circle', r: 4.5 }, heavy: 1 }], range: [0, 6.5], w: [1.8, 0, 0], tellAt: .2 },
  charge: { hits: [d('head', 1.0, 22, { fin: 1, heavy: 1, s: arc(4.7, 60) })], moves: [[.72, 1.0, 2.7, 70]], range: [6, 30], w: [2.6, 0, 0], dash: 1 },
  breath: { hits: [], bolts: { t: .7, n: 3, gap: .5 }, range: [3, 30], w: [2, 0, 0] },
  // on foot
  combo: { hits: [h('l2', .46, 11), h('l1', .78, 11), h('l3', 1.12, 12), h('heavy', 1.82, 21, fin)], moves: near([[.18, .46], [.55, .78], [.88, 1.12], [1.4, 1.82]]), range: [0, 6.5], w: [0, 3, 2.4] },
  step: { hits: [h('l2', .82, 13), h('l4', 1.62, 20, fin)], blinks: [.34, 1.1], moves: near([[.56, .82], [1.34, 1.62]], 1.9, 16), range: [0, 30], w: [0, 2.2, 2.4] },
  arrows: { hits: [], proj: [{ t: .6, n: 'l1' }, { t: .84, n: 'l2' }, { t: 1.08, n: 'l1' }, { t: 1.62, n: 'l4', big: 1 }], range: [4.5, 30], w: [0, 2.2, 1.6], v: 20 },
  swoop: { hits: [], dives: [.5], range: [0, 30], w: [0, 2.4, 1.6] },
  hunt: { hits: [h('l2', 1.5, 12), h('l1', 1.8, 12), h('heavy', 2.5, 21, fin)], dives: [.3], moves: near([[1.15, 1.5], [1.56, 1.8], [2.05, 2.5]], 1.9, 14), range: [0, 30], w: [0, 0, 2.6] },
  // both
  storm: { hits: [], rifts: [.62, 1.0, 1.38], range: [0, 30], w: [1.6, 2, 2.2] },
  judgement: { hits: [], center: 1, mount: 1, inv: [0, 5.5], lanes: { t: .9, n: 9, gap: .43 }, break: 5.5, range: [0, 30], w: [0, 0, 0] },
};
