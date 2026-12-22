// Omega. Sword clips are cut from the katana set: every strike is re-timed so its cut lands exactly on the hit time in combat/omega.js.
import { NEUTRAL, clip, sample } from './pose.js'; import { playerClips } from './playerClips.js'; import { bossClips } from './bossClips.js';
/** relaxed and upright: blade low and behind, free hand resting on the sheath */
export const OS = { ...NEUTRAL, arm: 1, two: 0, h: [0, .89, 0], hr: [0, -20, 0], s: [3, 10, 0], hd: [5, 0, 0], R: [-.42, .9, .02], w: [-.42, -.42, .8], e: [0, -1, .1], L: [.3, .98, .04], Lg: [-.5, .3, .8], RF: [-.15, 0, -.14, -34, 0], LF: [.13, 0, .16, 6, 0] };
const P = playerClips('katana'), HIT = { l1: .15, l2: .14, l3: .152, l4: .195, heavy: .4, skill: .32, riposte: .13 };
const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) }), c = (k, o = {}) => clip(OS, k, { blend: .09, ...o });
/** cuts: [name, hit time, wind-up length]; rest: seconds from the last hit back to the stance */
export function cuts(list, rest = .75, base = OS) {
  const S = clip(base, [K(0, {}), K(1, {})]).K[0], out = [{ ...S, t: 0 }]; let end = 0;
  for (const [n, T, wind = .34] of list) { const h = HIT[n], src = P[n].K, a = src.filter(k => k.t < h - .035), b = src.filter(k => k.t >= h - .035 && k.t < h + .2); const s = Math.max(end + .015, T - wind); a.forEach((k, i) => out.push({ ...k, t: a.length < 2 ? s : s + (T - .075 - s) * i / (a.length - 1) })); b.forEach(k => { const t = T + k.t - h; if (t > out[out.length - 1].t) out.push({ ...k, t }); }); end = out[out.length - 1].t; }
  const T = list[list.length - 1][1]; out.push({ ...out[out.length - 1], t: Math.max(end + .02, T + rest * .5) }, { ...S, t: T + rest }); return { K: out, dur: T + rest, blend: .09, loop: false };
}
/** a bare-handed pose with the blade held low */
export const armedPose = p => ({ ...p, arm: 1, w: [-.45, -.25, .85], e: [0, -1, .1] });
const draw = sample(P.skill, .26), armed = n => ({ ...bossClips[n], K: bossClips[n].K.map(k => ({ ...k, p: armedPose(k.p) })) });
const iai = { ...draw, h: [0, .66, -.08], L: [.2, .92, .16] }, calm = { ...draw, h: [0, .86, 0], hr: [4, 20, 0], s: [6, 16, 0], hd: [12, 0, 0], R: [.12, 1.0, .26], w: [.55, -.1, -.83], L: [.24, .96, .14], LF: [.1, 0, .12, 6, 0], RF: [-.1, 0, -.1, -20, 0] };
export const omegaClips = {
  combo: cuts([['l1', .5], ['l2', .86], ['l3', 1.2], ['l4', 1.86, .5]], .85),
  flurry: cuts([['l1', .5], ['l2', .7], ['l1', .9], ['l2', 1.1], ['l3', 1.3], ['heavy', 2.02, .62]], .95),
  dash: cuts([['heavy', .8, .74]], .85),
  step: cuts([['l1', .86, .42], ['l2', 1.6, .42], ['l4', 2.38, .5]], .9),
  waves: cuts([['l1', .52], ['l2', .9], ['l4', 1.5, .46]], .75),
  rifts: c([K(0, iai), K(.42, { h: [0, .62, -.1] }), K(.5, { ...sample(P.skill, .345) }, 'snap'), K(.62, iai), K(.74, {}), K(.82, { ...sample(P.skill, .345) }, 'snap'), K(.94, iai), K(1.06, {}), K(1.14, { ...sample(P.skill, .345) }, 'snap'), K(1.6, {}), K(2.1, OS)]),
  pyre: c([K(0, { ...sample(P.l4, .1), y: 0 }), K(.7, { y: .16, s: [-20, 0, 0] }), K(.82, { ...sample(P.l4, .4), y: 0, h: [0, .58, .14] }, 'snap'), K(1.35, {}), K(1.85, OS)]),
  mirror: c([K(0, iai), K(.5, calm), K(4.9, { ...calm, h: [0, .84, 0] }), K(5.25, { R: [.16, 1.0, .2], hd: [20, 0, 0] }), K(5.33, { R: [.19, .99, .12], w: [.6, -.3, -.74], h: [0, .82, 0] }, 'snap'), K(6.6, {}), K(7.1, OS)]),
  yield: c([K(0, { ...sample(armed('recoil'), .05) }), K(.35, { h: [0, .72, -.14], s: [20, 0, 0], hd: [18, 0, 0], L: [.12, 1.12, .24] }), K(1.15, { s: [14, 0, 0] }), K(1.7, { ...calm, hd: [0, 0, 0] }), K(2.6, { R: [.18, 1.0, .14] }), K(4, {})], { blend: .06 }),
  intro: c([K(0, { ...calm, hd: [22, 0, 0] }), K(1.0, { hd: [4, 0, 0] }), K(1.5, { R: [.1, 1.02, .3] }), K(1.64, { ...sample(P.skill, .36), h: [0, .84, .06] }, 'snap'), K(2.2, {}), K(2.8, OS)], { blend: .01 }),
};
for (const n of ['recoil', 'broken', 'execHit', 'phase', 'die', 'hop', 'clash']) omegaClips[n] = armed(n);
