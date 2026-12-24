// What is his and nobody else's: how each hero gathers energy, transforms and ends his string. Laid over the shared arts at the end of artClips.js.
import { clip } from './pose.js'; import { K, turns, turned } from './strikes.js';
/** transformation, seconds of the clip: eyes until `look`, the body gathers until `burst`, then he holds it until `end` */
export const FORMA = { look: .75, burst: 1.55, held: 2.15, end: 2.75 };
/** deep wind-up before a chained blow: the first pose, exaggerated */
const wind = (C, o, hold = .14) => { const a = C.K[0], p = { ...a.p, ...o }; C.K = [{ ...a, t: 0, p }, { ...a, t: hold, p }, ...C.K.filter(k => k.t > hold + .04)]; return C; };
/** what he does after the last blow, instead of just walking back to guard */
const after = (S, C, from, keys) => { const kept = C.K.filter(k => k.t <= from), was = kept[kept.length - 1].p, by = turns(was), e = clip({ ...S, ...was, sp: (was.sp || 0) - by.sp, flip: (was.flip || 0) - by.flip }, keys); C.K = [...kept.filter(k => k.t < from - .01), ...e.K.map(k => ({ ...k, p: turned(k.p, by), t: k.t + from }))]; C.dur = C.K[C.K.length - 1].t; return C; };
/** fists that shake with what they hold: the same pose, a hair to each side */
const shiver = (t0, t1, o, d = .012) => { const out = []; let i = 0; for (let t = t0; t < t1; t += .07) { const s = i++ % 2 ? 1 : -1; out.push(K(t, { ...o, h: [o.h[0] + s * d * .5, o.h[1] + s * d * .3, o.h[2]], s: [o.s[0] + s * 1.6, o.s[1] + s * 1.2, o.s[2] || 0], L: [o.L[0] + s * d, o.L[1] - s * d, o.L[2]] })); } return out; };
export const HERO = {
  shinkai(S, P, rest, mv, chain) {
    const c = (k, o) => clip(S, k, o), free = mv === 'drill' ? {} : { R: [-.44, .98, -.08] }, B = FORMA;
    const low = { ...rest, h: [0, .60, -.02], hr: [14, 0, 0], s: [24, 0, 0], hd: [6, 0, 0], L: [.30, .92, .30], fL: 1, ...(mv === 'drill' ? {} : { R: [-.36, .92, .24] }), LF: [.30, 0, .14, 24, 0], RF: [-.30, 0, -.12, -28, 0] };
    return {
      // wide and low, the fist clenched beside the ribs until the whole arm shakes
      charge: c([K(0, { ...low, h: [0, .64, 0], s: [16, 8, 0], hd: [-8, -6, 0], L: [.34, 1.02, .22] }), ...shiver(.08, .92, { h: [0, .62, 0], s: [18, 8, 0], L: [.34, 1.03, .22] }), K(1, { h: [0, .64, 0], s: [16, 8, 0], L: [.34, 1.02, .22] })], { loop: true, blend: .12 }),
      // Forma Dourada: head down, he folds over what is waking up inside, and it throws him open
      forma: c([K(0, { ...rest, ...free, h: [0, .88, 0], hr: [2, 0, 0], s: [6, 0, 0], hd: [24, 0, 0], L: [.32, .92, .06], fL: .3, LF: [.17, 0, .06, 12, 0], RF: [-.17, 0, -.06, -16, 0] }), K(.42, { hd: [20, 0, 0], fL: 1 }), K(B.look - .06, { hd: [-4, 0, 0], h: [0, .86, 0] }), K(B.look + .1, low, 'out'), ...shiver(B.look + .18, B.burst - .12, { h: [0, .57, -.02], s: [27, 0, 0], L: [.28, .92, .32] }, .02), K(B.burst - .06, { ...low, h: [0, .53, -.02], s: [32, 0, 0], hd: [22, 0, 0] }), K(B.burst + .02, { h: [0, .87, .02], y: .05, hr: [-8, 0, 0], s: [-20, 0, 0], hd: [-26, 0, 0], L: [.52, 1.02, -.12], fL: 1, ...(mv === 'drill' ? {} : { R: [-.52, 1.02, -.12] }), LF: [.27, 0, .10, 24, 0], RF: [-.27, 0, -.10, -28, 0] }, 'snap'), ...shiver(B.burst + .12, B.held - .1, { h: [0, .87, .02], s: [-20, 0, 0], L: [.52, 1.02, -.12] }, .014), K(B.held, { y: 0 }), K(B.held + .22, { h: [0, .80, .04], hr: [6, 0, 0], s: [8, 6, 0], hd: [2, -4, 0], L: [.20, 1.18, .42] }, 'out'), K(B.end, { ...S })], { blend: .1 }),
      // one step through him; the blade is already going home when the thunder comes
      finale: after(S, wind(chain(P, S, [['l3', .46, .24]], .4), { h: [0, .54, -.10], hr: [14, -34, 0], s: [22, -26, 0], hd: [-6, 30, 0] }), .54, [K(0, { h: [0, .56, .20], hr: [16, 24, 0], s: [18, 20, 0], LF: [.16, 0, .52, 4, 0], RF: [-.2, 0, -.44, -46, 34] }), K(.16, {}), K(.40, { ...rest, h: [0, .88, 0], hr: [0, 10, 0], s: [4, 8, 0], hd: [12, 0, 0], ...(mv === 'drill' ? {} : { R: [-.30, .90, .06], w: [-.2, -.75, .6] }), L: [.27, .88, .06], LF: [.12, 0, .08, 8, 0], RF: [-.12, 0, -.08, -22, 0] }, 'out'), K(.82, { hd: [18, 0, 0] }), K(1.12, { ...S })]),
    };
  },
  mikhail(S, P, rest, mv, chain) {
    const c = (k, o) => clip(S, k, o), B = FORMA, free = mv === 'drill' ? {} : { R: [-.42, 1.0, -.12] };
    return {
      // he does not strain: upright, the palm turned up, the wind comes to him and takes his heels off the floor
      charge: c([K(0, { ...rest, ...free, y: .05, h: [0, .88, 0], hr: [-2, 8, 0], s: [-4, 6, 0], hd: [4, -8, 0], L: [.26, 1.26, .34], Lg: [0, .1, 1], fL: .1, LF: [.10, .02, .08, 6, 22], RF: [-.10, .02, -.08, -14, 26] }), K(.5, { y: .09, L: [.25, 1.32, .35], s: [-6, 6, 0] }), K(1, { y: .05, L: [.26, 1.26, .34], s: [-4, 6, 0] })], { loop: true, blend: .14 }),
      // Forma Prateada: the hand passes over his face, he rises, turns once, and lands as somebody else
      forma: c([K(0, { ...rest, ...free, h: [0, .87, 0], hr: [0, 6, 0], s: [2, 4, 0], hd: [10, 0, 0], L: [.05, 1.60, .25], Lp: [1, -.4, .1], fL: .1, LF: [.11, 0, .06, 6, 0], RF: [-.11, 0, -.06, -14, 0] }), K(.30, { hd: [8, 0, 0] }), K(B.look - .05, { L: [.40, 1.40, .30], hd: [-4, -6, 0], h: [0, .88, 0] }, 'out'), K(B.look + .3, { y: .16, L: [.50, 1.16, .16], ...(mv === 'drill' ? {} : { R: [-.52, 1.10, .06] }), hr: [-6, 0, 0], s: [-8, 0, 0], hd: [-12, 0, 0], LF: [.09, .05, .04, 6, 34], RF: [-.09, .02, -.10, -10, 44] }, 'out'), K(B.burst - .16, { y: .30, s: [-12, 0, 0], hd: [-18, 0, 0] }), K(B.burst - .04, { y: .30, L: [.14, 1.20, .34], hr: [8, 0, 0], s: [12, 0, 0], hd: [8, 0, 0], sp: 0 }), K(B.burst + .10, { y: .40, L: [.62, 1.36, .04], ...(mv === 'drill' ? {} : { R: [-.62, 1.26, .0] }), hr: [-4, 0, 0], s: [-14, 0, 0], hd: [-14, 0, 0], sp: -300 }, 'snap'), K(B.burst + .34, { y: .36, sp: -360 }, 'out'), K(B.held, { y: .22 }), K(B.held + .2, { y: 0, sp: -360, h: [0, .66, 0], hr: [12, 0, 0], s: [16, 0, 0], hd: [-10, 0, 0], L: [.46, .98, .10], LF: [.16, 0, .28, 8, 0], RF: [-.18, 0, -.24, -34, 30] }, 'in'), K(B.end, { ...S, sp: -360 })], { blend: .12 }),
      // three cuts that climb, each wider than the last, and a turn on the heel while the gale is still rising
      finale: after(S, wind(chain(P, S, [['l1', .32, .14], ['l2', .50, .12], ['l4', .82, .22]], .3), { h: [0, .56, -.04], hr: [12, 30, 0], s: [18, 24, 0], hd: [-4, -22, 0] }, .1), .92, [K(0, { h: [0, .64, .10], hr: [10, -20, 0], s: [14, -12, 0] }), K(.14, {}), K(.44, { ...rest, ...free, sp: -360, h: [0, .84, 0], hr: [0, -14, 0], s: [0, -10, 0], hd: [2, 14, 0], L: [.40, 1.06, .08], LF: [.12, 0, .14, 8, 0], RF: [-.14, 0, -.14, -26, 0] }, 'out'), K(.66, {}), K(.9, { ...S, sp: -360 })]),
    };
  },
  thomas(S, P, rest, mv, chain) {
    const c = (k, o) => clip(S, k, o), wide = { h: [0, .80, 0], hr: [0, 0, 0], s: [3, 0, 0], hd: [28, 0, 0], L: [.36, 1.0, .34], R: [-.36, 1.0, .34], Lp: [-.4, -1, 0], Rp: [.4, -1, 0], Lg: [1, 0, 0], Rg: [-1, 0, 0], fL: 1, fR: 1, two: 0, w: [-.45, -.6, .65], LF: [.34, 0, .02, 28, 0], RF: [-.34, 0, .02, -28, 0] };
    return {
      // ibuki: feet wide and planted, both fists clenched low outside the hips, elbows flared, head down; the whole body shakes with it
      charge: c([K(0, { ...rest, ...wide }), ...shiver(.08, .92, { ...wide, h: [0, .79, 0], s: [5, 0, 0] }, .012).map(k => ({ ...k, R: [-k.L[0], k.L[1], k.L[2]] })), K(1, { ...wide })], { loop: true, blend: .14 }),
      // the whole back goes into it: up on his toes, then through the floor
      finale: after(S, wind(chain(P, S, [['l4', .60, .30]], .3), { h: [0, .92, -.10], hr: [-10, -16, 0], s: [-22, -14, 0], hd: [-14, 10, 0], LF: [.2, 0, .24, 10, 20], RF: [-.22, 0, -.2, -30, 30] }, .26), .70, [K(0, { h: [0, .50, .16], hr: [26, 10, 0], s: [36, 8, 0], hd: [-10, 0, 0], LF: [.22, 0, .46, 10, 0], RF: [-.22, .02, -.34, -30, 50] }), K(.30, {}), K(.52, { h: [0, .84, .04], hr: [0, 8, 0], s: [-6, 10, 0], hd: [-10, -8, 0], L: [.40, 1.0, -.06], fL: 1 }, 'out'), K(.72, {}), K(.94, { ...S })]),
    };
  },
};
