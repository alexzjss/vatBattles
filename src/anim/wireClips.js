// Moving on a strand: Harry's blood-fed wire throwers (one on each arm) and Thomas's Teia de Aura share these drawings.
// wireClips(base) lays them on any stance, open-handed (no weapon in the fist). `R`/`L` say which arm throws.
// The drawings only move the body about its own place: zipPos() and swingPos() say where that place goes.
import { clip, NEUTRAL } from './pose.js'; import { V, clamp } from '../core/math.js';

const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) });
/** the same drawing done with the other hand */
function flip(k) {
  const o = { ...k }, x = v => [-v[0], ...v.slice(1)], yaw = v => [v[0], -v[1], -v[2]], foot = v => [-v[0], v[1], v[2], -(v[3] || 0), v[4] || 0];
  for (const [a, b] of [['R', 'L'], ['Rp', 'Lp'], ['Rg', 'Lg'], ['fR', 'fL'], ['RF', 'LF']]) {
    const va = k[a], vb = k[b], f = a === 'RF' ? foot : a === 'fR' ? v => v : x; if (vb !== undefined) o[a] = f(vb); else delete o[a]; if (va !== undefined) o[b] = f(va); else delete o[b];
  }
  for (const n of ['h']) if (k[n]) o[n] = x(k[n]); for (const n of ['hr', 's', 'hd']) if (k[n]) o[n] = yaw(k[n]); return o;
}
const stance = { h: [0, .86, 0], hr: [2, -12, 0], s: [6, -6, 0], hd: [0, 16, 0], R: [-.28, 1.00, .20], L: [.24, 1.08, .24], Rp: [-.9, -.6, -.4], Lp: [.9, -.6, -.4], fR: .5, fL: .5, RF: [-.18, 0, -.16, -28, 0], LF: [.16, 0, .20, 8, 0] };
// palm turned up and the thumb out, the two middle fingers on the trigger in the palm
const open = { Rg: [-1, .15, .1], fR: .55 };
export function wireClips(base = NEUTRAL) {
  const S = { ...base, ...stance, two: 0, arm: 0, hang: 0, am: 0, carry: 0, sheath: 0 }, c = (k, o = {}) => clip(S, k, { thrust: 1, ...o }), pair = keys => ({ R: keys, L: keys.map(flip) });

  const shot = pair([K(0, {}),
    K(.10, { h: [-.02, .78, -.06], hr: [2, -40, 0], s: [8, -24, 0], hd: [0, 52, 0], R: [-.40, 1.30, -.16], Rp: [-1, -.1, -.6], L: [.10, 1.30, .46], fR: .2 }),
    K(.17, { h: [.02, .76, .14], hr: [10, 16, 0], s: [8, 22, 0], hd: [-4, -30, 0], R: [-.08, 1.38, .70], Rp: [-1, -.6, 0], ...open, L: [.40, 1.00, -.20], LF: [.17, 0, .40, 6, 0], RF: [-.18, 0, -.22, -40, 30] }, 'snap'),
    K(.24, { R: [-.14, 1.46, .60], s: [2, 14, 0], h: [.01, .78, .10] }, 'out'),
    K(.50, { h: [0, .80, .06], R: [-.12, 1.38, .64], s: [6, 16, 0] })]);
  // the arm stays out on the strand while he reads where it went
  const aim = pair([K(0, { h: [0, .79, .04], hr: [6, 8, 0], s: [8, 14, 0], hd: [-3, -16, 0], R: [-.10, 1.38, .66], Rp: [-1, -.6, 0], ...open, L: [.34, 1.06, -.06], LF: [.17, 0, .36, 6, 0], RF: [-.18, 0, -.22, -40, 12] }), K(.7, { h: [0, .775, .045], s: [9, 15, 0], L: [.35, 1.04, -.07] }), K(1.4, { h: [0, .79, .04], s: [8, 14, 0], L: [.34, 1.06, -.06] })]);
  const both = c([K(0, {}),
    K(.12, { h: [0, .68, -.08], hr: [14, 0, 0], s: [20, 0, 0], hd: [-10, 0, 0], R: [-.30, 1.02, -.16], L: [.30, 1.02, -.16], Rp: [-1, .1, -.8], Lp: [1, .1, -.8], RF: [-.22, 0, -.08, -18, 0], LF: [.22, 0, .08, 18, 0] }),
    K(.20, { h: [0, .80, .12], hr: [2, 0, 0], s: [-4, 0, 0], hd: [0, 0, 0], R: [-.40, 1.50, .60], L: [.40, 1.50, .60], Rg: [-1, .15, .1], Lg: [1, .15, .1], Rp: [-1, -.7, 0], Lp: [1, -.7, 0], fR: .55, fL: .55 }, 'snap'),
    K(.28, { R: [-.40, 1.56, .50], L: [.40, 1.56, .50], s: [-8, 0, 0] }, 'out'), K(.55, { R: [-.34, 1.44, .58], L: [.34, 1.44, .58], s: [-2, 0, 0] })]);
  // both hands on the strand, the weight thrown back against it
  const pull = pair([K(0, { h: [0, .80, .10], hr: [10, 14, 0], s: [10, 16, 0], R: [-.06, 1.34, .64], L: [.06, 1.28, .46], Rp: [-1, -.7, 0], Lp: [1, -.6, -.2], fR: 1, fL: 1, hd: [-4, -20, 0], LF: [.16, 0, .38, 6, 0] }),
    K(.16, { h: [0, .70, .12], hr: [18, 22, 0], s: [18, 16, 0], R: [-.02, 1.22, .66], L: [.08, 1.16, .50] }),
    K(.30, { h: [-.03, .72, -.22], hr: [-12, -38, 0], s: [-14, -24, 0], hd: [6, 46, 0], R: [-.36, 1.08, -.14], L: [-.04, 1.20, .16], Rp: [-1, -.2, -1], Lp: [.6, -1, .2], RF: [-.22, 0, -.40, -55, 0], LF: [.16, 0, .26, 0, 0] }, 'snap'),
    K(.40, { h: [-.03, .75, -.20], R: [-.38, 1.04, -.18], s: [-10, -22, 0] }, 'out'), K(.75, { h: [0, .82, -.06], hr: [0, -18, 0], s: [4, -10, 0], hd: [0, 22, 0], R: [-.30, 1.00, .12], L: [.20, 1.10, .26] })]);
  // flying along the strand: the body laid out behind the leading arm, one knee drawn up
  const fly = { h: [0, .92, 0], hr: [44, -6, 0], s: [8, -4, 0], hd: [-40, 8, 0], R: [-.14, 1.86, .40], Rp: [-1, .2, -.2], Rg: [-.3, .3, 1], fR: 1, L: [.34, .84, -.26], Lp: [1, -.2, -.6], fL: .35, RF: [-.12, .46, -.34, -6, 55], LF: [.14, .62, .02, 6, 20] };
  const zip = pair([K(0, { h: [0, .62, -.04], hr: [24, -10, 0], s: [20, -6, 0], hd: [-26, 10, 0], R: [-.10, 1.22, .62], Rg: [-.3, .5, 1], fR: 1, L: [.34, .70, -.14], RF: [-.20, 0, -.24, -24, 30], LF: [.18, 0, .18, 8, 0] }),
    K(.12, { ...fly, hr: [30, -6, 0], h: [0, 1.0, .06], RF: [-.12, .10, -.46, 0, 62], LF: [.14, .14, -.30, 6, 50] }, 'out'),
    K(.30, fly), K(.62, { ...fly, R: [-.14, 1.82, .44], L: [.36, .90, -.24], RF: [-.12, .40, -.40, -6, 58], LF: [.14, .56, .08, 6, 20] })]);
  // hanging by one arm, three moments of the arc: behind (legs trailing), under (stretched), ahead (knees up)
  const hold = { h: [0, .92, 0], R: [-.08, 1.95, .08], Rp: [-1, 0, .2], Rg: [-1, 0, .3], fR: 1, fL: .35, Lp: [1, -.4, -.3] };
  const swing = pair([
    K(0, { ...hold, hr: [22, -8, 0], s: [-8, -6, 0], hd: [-10, 10, 0], L: [.56, 1.14, -.18], RF: [-.11, .30, -.56, -4, 62], LF: [.13, .40, -.40, 4, 50] }),
    K(.5, { ...hold, hr: [0, 0, 0], s: [-4, 0, 0], hd: [0, 0, 0], L: [.62, 1.30, .06], RF: [-.11, .14, -.06, -4, 40], LF: [.13, .26, .16, 4, 20] }),
    K(1, { ...hold, hr: [-26, 8, 0], s: [20, 6, 0], hd: [12, -10, 0], L: [.46, 1.20, .34], RF: [-.11, .52, .34, -4, 10], LF: [.13, .66, .46, 4, -10] })]);
  // down on three points, the free arm thrown out behind
  const land = pair([K(0, { h: [0, .84, 0], hr: [6, 0, 0], s: [4, 0, 0], hd: [6, 0, 0], R: [-.44, 1.30, .14], L: [.44, 1.30, .14], fR: .2, fL: .2, RF: [-.20, .16, -.10, -20, 25], LF: [.20, .22, .16, 14, 10] }),
    K(.10, { h: [0, .46, -.02], hr: [24, 14, 0], s: [26, 10, 0], hd: [-34, -20, 0], R: [-.20, .34, .42], Rp: [-1, -.2, -.3], L: [.56, 1.02, -.34], Lp: [.8, .2, -1], RF: [-.34, 0, -.30, -50, 30], LF: [.24, 0, .30, 20, 0] }, 'snap'),
    K(.34, { h: [0, .50, -.02] }, 'out'), K(.75, { h: [0, .82, 0], hr: [2, -10, 0], s: [6, -4, 0], hd: [0, 12, 0], R: [-.28, 1.00, .20], L: [.28, 1.04, .14], RF: [-.18, 0, -.16, -28, 0], LF: [.16, 0, .20, 8, 0] })]);
  // the wide web: hands crossed at the chest, then flung open and forward
  const web = c([K(0, {}),
    K(.16, { h: [0, .76, -.08], hr: [4, 0, 0], s: [16, 0, 0], hd: [-10, 0, 0], R: [.18, 1.26, .30], L: [-.18, 1.18, .32], Rp: [-1, -.8, .2], Lp: [1, -.8, .2], fR: 1, fL: 1, RF: [-.22, 0, -.12, -22, 0], LF: [.22, 0, .12, 22, 0] }),
    K(.26, { h: [0, .78, .14], s: [-8, 0, 0], hd: [2, 0, 0], R: [-.62, 1.46, .42], L: [.62, 1.46, .42], Rg: [-.4, .9, .3], Lg: [.4, .9, .3], Rp: [-1, -.6, -.3], Lp: [1, -.6, -.3], fR: 0, fL: 0 }, 'snap'),
    K(.36, { R: [-.68, 1.40, .30], L: [.68, 1.40, .30] }, 'out'), K(.62, { h: [0, .80, .08], s: [0, 0, 0], R: [-.54, 1.30, .34], L: [.54, 1.30, .34], fR: .3, fL: .3 })]);
  const two = o => ({ R: c(o.R), L: c(o.L) });
  return { wait: c([K(0, {})]), shot: two(shot), aim: { R: c(aim.R, { loop: true }), L: c(aim.L, { loop: true }) }, both, web, pull: two(pull), zip: two(zip), swing: two(swing), land: two(land) };
}

const soft = u => u * u * (3 - 2 * u);
/** where he is at u (0..1) of a flight from `from` to `to`: leaves hard, arrives soft, a little above the straight line */
export function zipPos(from, to, u, out = V()) { const k = soft(clamp(u) ** 1.25); out.lerpVectors(from, to, k); out.y += Math.sin(clamp(u) * Math.PI) * Math.min(.9, from.distanceTo(to) * .08); return out; }
/** where he is hanging `len` below `anchor`, `angle` out of the vertical along `dir` (flat unit vector); `reach` is how high above his feet the hand is */
export function swingPos(anchor, dir, len, angle, out = V(), reach = 1.95) { return out.copy(anchor).addScaledVector(dir, Math.sin(angle) * len).add(V(0, -Math.cos(angle) * len - reach, 0)); }
