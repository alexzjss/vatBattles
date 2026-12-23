// Cronos's move list. Times are clip time (seconds at rate 1) and must match anim/bossClips.js.
// kind 'p' = parryable (gold tell), 'r' = red, dodge only. fin = parrying it staggers him and opens the riposte.
import { REWIND } from './hour.js';
const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a });
export const ATTACKS = {
  jab3: { hits: [{ t: .5, kind: 'p', dmg: 10, hand: 'L', s: arc() }, { t: 1.06, kind: 'p', dmg: 12, hand: 'R', s: arc() }, { t: 1.83, kind: 'p', dmg: 17, foot: 1, s: arc(3.1, 100), fin: 1, heavy: 1 }], moves: [[.18, .5, 1.75, 9], [.75, 1.06, 1.75, 9], [1.4, 1.83, 1.8, 9]], range: [0, 6], w: [3, 2, 2] },
  lunge: { hits: [{ t: .88, kind: 'p', dmg: 18, hand: 'R', s: arc(3.2, 60), fin: 1, heavy: 1 }], moves: [[.66, .88, 1.8, 60]], range: [4.5, 30], w: [3, 2, 2], dash: 1 },
  volley: { hits: [], proj: [{ t: .54, hand: 'R' }, { t: .94, hand: 'L' }, { t: 1.5, hand: 'R', big: 1 }], range: [5, 30], w: [3, 2, 1] },
  slam: { hits: [{ t: .84, kind: 'r', dmg: 20, s: { type: 'circle', r: 3.0 }, heavy: 1 }], rings: [{ t: .86, v: 10.5, max: 17 }], range: [0, 8], w: [2, 2, 1], tellAt: .25 },
  kick2: { hits: [{ t: .54, kind: 'p', dmg: 12, foot: 1, s: arc(3.3, 90) }, { t: 1.22, kind: 'p', dmg: 16, foot: 1, s: arc(3.4, 140), fin: 1, heavy: 1 }], moves: [[.2, .54, 2.0, 10], [.8, 1.22, 2.0, 10]], range: [0, 6], w: [2.4, 2, 2] },
  flurry: { hits: [{ t: .64, kind: 'p', dmg: 8, hand: 'R', s: arc() }, { t: .88, kind: 'p', dmg: 8, hand: 'L', s: arc() }, { t: 1.12, kind: 'p', dmg: 8, hand: 'R', s: arc() }, { t: 1.36, kind: 'p', dmg: 8, hand: 'L', s: arc() }, { t: 2.12, kind: 'p', dmg: 20, hand: 'R', s: arc(3.2, 90), fin: 1, heavy: 1 }], moves: [[.3, .64, 1.75, 10], [.7, .88, 1.75, 6], [.95, 1.12, 1.75, 6], [1.2, 1.36, 1.75, 6], [1.75, 2.12, 1.75, 8]], range: [0, 7], w: [0, 3, 2.5] },
  leap: { hits: [{ t: 1.12, kind: 'r', dmg: 22, s: { type: 'circle', r: 3.4 }, heavy: 1 }], leap: [.4, 1.12], rings: [{ t: 1.14, v: 10, max: 19 }, { t: 1.62, v: 10, max: 19, p3: 1 }], range: [4, 30], w: [0, 2.6, 2], tellAt: .3 },
  fan: { hits: [], fan: { t: .8, n: 5, spread: 1.15 }, range: [4, 30], w: [0, 2, 1.6] },
  vanish: { hits: [{ t: .95, kind: 'p', dmg: 18, hand: 'R', s: arc(3.2, 80), fin: 1, heavy: 1 }], blink: .4, moves: [[.72, .95, 1.75, 14]], range: [0, 30], w: [0, 1.8, 2.4] },
  rewind: REWIND,
  dial: { hits: [{ t: .62, kind: 'r', dmg: 16, s: { type: 'circle', r: 2.8 }, heavy: 1 }], center: 1, dial: [1.0, 5.5], rings: [{ t: 2.5, v: 9, max: 19 }, { t: 4.2, v: 9, max: 19 }], range: [0, 30], w: [0, 0, 1.6], tellAt: .1 },
};
