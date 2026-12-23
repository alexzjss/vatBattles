// Omega's move list. Same format as attacks.js, plus:
//   n: the cut a hit uses (picks the slash angle)   blinks: [times] he reappears behind you   rifts: [times] delayed glass cuts under your feet
//   lanes: {t, n, gap} long cuts across the whole room   inv: [from, to] untouchable
import { mirrors } from './mirrors.js';
const arc = (r = 3.4, a = 80) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.6, 95) };
const near = (a, stop = 1.9, v = 11) => a.map(([x, y]) => [x, y, stop, v]);
export const OMEGA_ATTACKS = {
  combo: { hits: [h('nuki', .5, 11), h('kesa', .86, 11), h('gyaku', 1.2, 13), h('kiri', 1.86, 20, fin)], moves: near([[.2, .5], [.6, .86], [.95, 1.2], [1.45, 1.86]]), range: [0, 6.5], w: [3, 2, 2] },
  dash: { hits: [h('nuki', .8, 21, { ...fin, s: arc(3.6, 65) })], moves: [[.6, .8, 1.8, 85]], range: [4, 30], w: [3, 2.4, 2], dash: 1, shatter: .16 },
  waves: { hits: [], proj: [{ t: .52, n: 'nuki' }, { t: .9, n: 'gyaku' }, { t: 1.5, n: 'kiri', big: 1 }], range: [5, 30], w: [2.4, 2, 1.4], v: 19 },
  rifts: { hits: [], rifts: [.5, .82, 1.14], range: [0, 30], w: [2, 2.4, 2.4] },
  pyre: { hits: [{ t: .82, kind: 'r', dmg: 22, s: { type: 'circle', r: 3.2 }, heavy: 1 }], rings: [{ t: .84, v: 12, max: 18 }, { t: 1.2, v: 12, max: 18, p3: 1 }], range: [0, 8], w: [1.4, 2, 1.6], tellAt: .22 },
  flurry: { hits: [h('nuki', .5, 8), h('dou', .7, 8), h('nuki', .9, 8), h('kesa', 1.1, 8), h('gyaku', 1.3, 9), h('kiri', 2.02, 23, fin)], moves: near([[.2, .5], [.55, .7], [.75, .9], [.95, 1.1], [1.15, 1.3], [1.6, 2.02]]), range: [0, 7], w: [0, 3, 2.6] },
  step: { hits: [h('nuki', .86, 13), h('gyaku', 1.6, 13), h('kiri', 2.38, 21, fin)], blinks: [.36, 1.12, 1.82], moves: near([[.6, .86], [1.36, 1.6], [2.08, 2.38]], 1.9, 15), range: [0, 30], w: [0, 2, 2.6] },
  mirror: { hits: [], cues: [[.45, mirrors]], center: 1, inv: [0, 5.33], lanes: { t: .7, n: 9, gap: .43 }, break: 5.33, range: [0, 30], w: [0, 0, 0] },
};
