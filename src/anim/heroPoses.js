// What is his and nobody else's: how each hero gathers energy, transforms and ends his string. Laid over the shared arts at the end of artClips.js.
import { clip } from './pose.js'; import { K, turns, turned } from './strikes.js';
/** transformation, seconds of the clip, one pace for each form (combat/forma.js stages it): the close on him until `look`, it builds
 *  until `burst`, he holds it until `held`, then the last close and `end` */
export const FORMA = { dourada: { look: 1.35, burst: 3.0, held: 3.85, end: 5.3 }, prateada: { look: 1.6, burst: 3.2, held: 4.0, end: 5.5 } };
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
      // Forma Dourada: rage held in until it cannot be. Head down and fists shut, he shakes harder and harder, curls over it,
      // and it tears out of him; then he stands, and only then lifts his eyes to what is in front of him
      forma: (() => {
        const G = B.dourada, sword = mv === 'drill' ? {} : { R: [-.36, .92, .06], w: [-.2, -.75, .6] }, held = (o, R) => (mv === 'drill' ? o : { ...o, R });
        const still = { ...rest, ...sword, y: 0, h: [0, .88, 0], hr: [0, 0, 0], s: [8, 0, 0], hd: [26, 0, 0], L: [.30, .92, .08], fL: 1, LF: [.18, 0, .06, 12, 0], RF: [-.18, 0, -.06, -16, 0] };
        const tense = held({ h: [0, .80, 0], s: [14, 0, 0], hd: [6, 0, 0], L: [.40, 1.02, .14], LF: [.27, 0, .09, 20, 0], RF: [-.27, 0, -.09, -24, 0] }, [-.44, 1.0, .12]);
        const curl = held({ h: [0, .66, -.02], hr: [10, 0, 0], s: [30, 0, 0], hd: [20, 0, 0], L: [.22, .98, .34] }, [-.26, .98, .32]);
        const roar = held({ h: [0, .86, .02], y: .03, hr: [-4, 0, 0], s: [-12, 0, 0], hd: [-13, 0, 0], L: [.54, 1.0, -.10] }, [-.56, 1.0, -.08]);
        return c([K(0, still), ...shiver(.45, .85, { ...still, h: [0, .87, 0], s: [10, 0, 0] }, .007), K(1.02, { ...still, h: [0, .86, 0], hd: [-6, 0, 0], s: [4, 0, 0] }, 'out'), ...shiver(1.10, G.look, { ...still, h: [0, .86, 0], hd: [-6, 0, 0], s: [4, 0, 0] }, .012),
          K(G.look + .2, tense, 'out'), ...shiver(G.look + .27, G.look + .8, { ...still, ...tense }, .016), K(G.look + 1.0, held({ h: [0, .72, 0], s: [22, 0, 0], hd: [14, 0, 0], L: [.34, 1.0, .24] }, [-.38, .98, .22])),
          ...shiver(G.look + 1.07, G.burst - .2, { ...still, ...tense, h: [0, .72, 0], s: [22, 0, 0], hd: [14, 0, 0], L: [.34, 1.0, .24] }, .024), K(G.burst - .08, curl, 'in'),
          K(G.burst + .04, roar, 'snap'), ...shiver(G.burst + .12, G.held - .1, { ...still, ...roar }, .018), K(G.held, roar),
          K(G.held + .3, { ...still, y: 0, hd: [24, 0, 0], L: [.34, .93, .06] }, 'out'), K(G.held + .55, { hd: [22, 0, 0] }), K(G.held + .95, { hd: [11, 0, 0], h: [0, .88, 0], s: [5, 0, 0] }), K(G.end - .25, {}), K(G.end, { ...S })], { blend: .14 });
      })(),
      // one step through him; the blade is already going home when the thunder comes
      finale: after(S, wind(chain(P, S, [['l3', .46, .24]], .4), { h: [0, .54, -.10], hr: [14, -34, 0], s: [22, -26, 0], hd: [-6, 30, 0] }), .54, [K(0, { h: [0, .56, .20], hr: [16, 24, 0], s: [18, 20, 0], LF: [.16, 0, .52, 4, 0], RF: [-.2, 0, -.44, -46, 34] }), K(.16, {}), K(.40, { ...rest, h: [0, .88, 0], hr: [0, 10, 0], s: [4, 8, 0], hd: [12, 0, 0], ...(mv === 'drill' ? {} : { R: [-.30, .90, .06], w: [-.2, -.75, .6] }), L: [.27, .88, .06], LF: [.12, 0, .08, 8, 0], RF: [-.12, 0, -.08, -22, 0] }, 'out'), K(.82, { hd: [18, 0, 0] }), K(1.12, { ...S })]),
    };
  },
  mikhail(S, P, rest, mv, chain) {
    const c = (k, o) => clip(S, k, o), B = FORMA, free = mv === 'drill' ? {} : { R: [-.42, 1.0, -.12] };
    return {
      // he does not strain: upright, the palm turned up, the wind comes to him and takes his heels off the floor
      charge: c([K(0, { ...rest, ...free, y: .05, h: [0, .88, 0], hr: [-2, 8, 0], s: [-4, 6, 0], hd: [4, -8, 0], L: [.26, 1.26, .34], Lg: [0, .1, 1], fL: .1, LF: [.10, .02, .08, 6, 22], RF: [-.10, .02, -.08, -14, 26] }), K(.5, { y: .09, L: [.25, 1.32, .35], s: [-6, 6, 0] }), K(1, { y: .05, L: [.26, 1.26, .34], s: [-4, 6, 0] })], { loop: true, blend: .14 }),
      // Forma Prateada: no strain at all. He lets his arms fall and shuts his eyes, breathes, the body straightens and barely leaves the floor,
      // and when he opens them he is somebody else
      forma: (() => {
        const G = B.prateada, sword = mv === 'drill' ? {} : { R: [-.32, .90, .02], w: [-.15, -.85, .45] }, held = (o, R) => (mv === 'drill' ? o : { ...o, R });
        const still = { ...rest, ...sword, y: 0, sp: 0, h: [0, .89, 0], hr: [0, 6, 0], s: [4, 4, 0], hd: [16, -4, 0], L: [.27, .90, .06], fL: .15, LF: [.11, 0, .06, 6, 0], RF: [-.11, 0, -.06, -14, 0] };
        const open = held({ h: [0, .91, 0], s: [-3, 2, 0], hd: [2, -2, 0], L: [.36, 1.02, .22] }, [-.40, .98, .12]);
        return c([K(0, still), K(.8, { s: [6, 4, 0], h: [0, .882, 0] }), K(G.look, { s: [2, 4, 0], h: [0, .895, 0] }),
          K(G.look + .9, open), K(G.burst - .1, held({ s: [-8, 0, 0], hd: [-10, 0, 0], y: .05, L: [.42, 1.08, .20], LF: [.10, .02, .05, 6, 26], RF: [-.10, .02, -.08, -12, 32] }, [-.46, 1.04, .10])),
          K(G.burst + .2, held({ y: .14, s: [-13, 0, 0], hd: [-18, 0, 0], L: [.50, 1.10, .10] }, [-.54, 1.06, .02]), 'out'), K(G.held - .25, { y: .12 }),
          K(G.held + .2, { ...still, y: 0, h: [0, .88, 0], hd: [12, -4, 0] }, 'out'), K(G.held + .55, { hd: [11, -4, 0] }), K(G.held + 1.0, { hd: [0, -2, 0], s: [2, 4, 0] }), K(G.end - .25, {}), K(G.end, { ...S })], { blend: .2 });
      })(),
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
