// A strike is one technique in up to four drawings: load (wound up), deep (the last instant before it goes), hit (the moment it lands), follow (where it ends).
// Every style in the game lands its strikes on the same instants, so combat/tuning.js and combat/arts.js need one table of times. Speed belongs to the weapon (rate).
import { clip } from './pose.js';
export const K = (t, o, ease) => ({ t, ...o, ...(ease ? { ease } : {}) });
/** whole turns (spin and somersault) already made by a pose: the next blow of a combo starts from there instead of unwinding them */
export const turns = p => ({ sp: Math.round((p.sp || 0) / 360) * 360, flip: Math.round((p.flip || 0) / 360) * 360 });
export const turned = (p, by) => p.sp === undefined && p.flip === undefined ? p : { ...p, ...(p.sp === undefined ? {} : { sp: p.sp + by.sp }), ...(p.flip === undefined ? {} : { flip: p.flip + by.flip }) };
/** contact time of each strike, in clip seconds */
export const AT = { l1: .15, l2: .14, l3: .152, l4: .195, heavy: .4, delay: .34, riposte: .14, skill: .30, brk: .3, launch: .26, sweep: .27, blast: .42, retreat: .18 };
/** seconds from contact until he stands again */
const REST = { l1: .37, l2: .36, l3: .39, l4: .45, heavy: .46, delay: .5, skill: .6, brk: .44, launch: .5, sweep: .53, blast: .6, retreat: .42 };
/** f: { load, deep?, hit, follow?, settle?, ease?, limb? (what draws the trail when it is not the weapon), thrust? } */
export function strike(S, name, f) {
  const T = AT[name], R = REST[name], slow = T > .24, d = slow ? T - .09 : T - .065;
  return clip(S, [K(0, f.load), ...(name === 'heavy' ? [K(.24, f.load)] : []), K(d, f.deep || f.load), K(T, f.hit, f.ease || (f.thrust || f.limb ? 'out' : 'lin')), ...(f.follow ? [K(T + .05, f.follow, 'out')] : []), K(T + R * .46, f.settle || {}), K(T + R, { ...S, ...turns({ sp: f.settle?.sp ?? f.hit.sp, flip: f.settle?.flip ?? f.hit.flip }) })], { trail: [d, T + .08], limb: f.limb, thrust: f.thrust || f.limb ? 1 : 0, blend: .06 });
}
/** Several strikes in one clip, each landing exactly at its time: [technique, time, wind-up, pose laid over it] */
export function combo(S, list, rest, o) {
  const out = []; let end = -1, by = { sp: 0, flip: 0 }, last = {}; for (const [f0, T, wind = .2, over = {}] of list) { by = turns(last); const f = { ...f0, load: turned(f0.load, by), deep: f0.deep && turned(f0.deep, by), hit: turned(f0.hit, by), follow: f0.follow && turned(f0.follow, by) }; last = { sp: f.follow?.sp ?? f.hit.sp ?? f.load.sp ?? last.sp, flip: f.follow?.flip ?? f.hit.flip ?? f.load.flip ?? last.flip }; const a = Math.max(end + .02, T - wind), d = Math.max(a + .02, T - .06); out.push(K(a, { ...f.load, ...over })); if (d < T - .02) out.push(K(d, { ...(f.deep || f.load), ...over })); out.push(K(T, { ...f.hit, ...over }, 'lin')); end = T + .05; out.push(K(end, { ...(f.follow || f.hit), ...over }, 'out')); }
  const L = list[list.length - 1][1]; if (list[0][1] > .01 && out[0].t > 0) out.unshift(K(0, list[0][0].load)); out.push(K(L + rest * .5, {}), K(L + rest, { ...S, ...turns(last) }));
  return clip(S, out, { trail: [Math.max(0, list[0][1] - .07), L + .1], limb: list.map(([f, T]) => [T + .07, f.limb]), thrust: list.every(([f]) => f.thrust || f.limb) ? 1 : 0, ...o });
}
/** counter: one blow in the opening, one more on the way back.  execution: two blows, then down from the air with everything */
export const riposte = (S, a, b) => combo(S, [[a, .14, .14], [b, .44, .2]], .41);
export function execution(S, a, b, last) {
  a = { ...a }; const up = { y: .5, LF: [.14, .16, .1, 0, 30], RF: [-.14, .1, -.2, 0, 50], h: [0, .92, 0] }, k = combo(S, [[a, .185, .185], [b, .345, .1]], .2), T = .80, { K: q } = k, cut = q.filter(x => x.t < .41).map(({ t, p, f, e }) => ({ t, p, f, e }));
  const rest = clip(S, [K(.52, { ...last.load, ...up }), K(.735, { ...(last.deep || last.load), ...up, y: .62 }), K(T, { ...last.hit, ...last.follow, h: [0, .6, .2], y: 0, LF: [.18, 0, -.36, 20, 40], RF: [-.18, 0, .48, -8, 0] }, 'snap'), K(1.15, {}), K(1.4, { ...S, ...turns({ ...last.hit, ...last.follow }) })], { thrust: k.thrust });
  return { ...k, K: [...cut, ...rest.K], dur: 1.4, trail: [.1, .95], limb: [[.26, a.limb], [.42, b.limb], [9, last.limb]] };
}
/** the whole set of a style from its techniques */
export function build(S, F) {
  const o = {}; for (const n of ['l1', 'l2', 'l3', 'l4', 'heavy', 'brk', 'launch', 'sweep', 'blast', 'retreat', 'skill']) if (F[n]) o[n] = strike(S, n, F[n]);
  o.riposte = riposte(S, ...F.riposte); o.exec = execution(S, ...F.exec); Object.defineProperty(o, 'drawings', { value: F });
  o.parry = clip(S, [K(0, F.parry[0]), K(.05, F.parry[1], 'out'), K(.2, {}), K(.34, S)], { blend: .03, limb: F.parry[3] });
  o.parryHit = clip(S, [K(0, F.parry[1]), K(.06, F.parry[2], 'snap'), K(.18, {}), K(.36, S)], { blend: .02, trail: [0, .12], limb: F.parry[3] }); return o;
}
