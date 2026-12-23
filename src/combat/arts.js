// Every move beyond the basic string. Times are clip seconds and must match anim/artClips.js; distances are metres.
//   hits: [{t, dmg, post, react}]  react: what it does to a boss who can be moved (combat/reactions.js)
//   cancel: when the next action may start   reach: how far the step carries   ev: [[time, (player, game, boss, fx) => ...]]
import { V, rand, yawDir } from '../core/math.js';
import { lights } from '../vfx/vfx.js'; import { ITEMS } from './gear.js';
export const RULES = {
  cost: { special: 40, cancel: 15 }, charge: { rate: 17, wind: .3, extraDamage: 1.35 },
  heavy: { levels: [.28, .7, 1.15], dmg: [1, 1.35, 1.8, 2.4], max: 1.7 },
  // stamina: what a dodge and a rush cost, how long until it starts to come back, how fast. perfect: returned by a perfect parry
  stamina: { max: 100, dodge: 32, dash: 20, delay: .75, regen: 30, idle: 1.35, perfect: 16 }, dash: { speed: 23, time: .75, stop: 2.1 },
  awake: { time: 18, low: 35, rate: 1.14, dmg: 1.2 }, grab: { range: 2.5, cool: 7 }, assist: { cool: 16 },
  combo: { keep: 1.7, scaleFrom: 6, scaleBy: .035, least: .4 },
  // the same heavy, finisher or special again within `for` seconds: each repeat loses `by` of its damage and posture, down to `least`
  stale: { for: 4, by: .15, least: .5 },
  chase: { lead: .1, window: [.55, .42, .32], dmg: [34, 44, 90] },
  clash: { cool: 11, press: .062, push: .27, perPhase: .05, time: 6, win: 190, lose: 20 }, rush: { cool: 24, windows: [.95, .82, .7, .6, .52], win: 170, lose: 14 },
  ult: { cost: 100, range: 11, dmg: 560 },
};
// ---- what a blow looks like: a cut paints an arc, a poke a line through the air, a fist or a boot only the place it lands ----
const cut = (tilt, flip = 1, o) => ({ arc: { tilt, flip, ...o } }), poke = (thrust = 1) => ({ thrust }), fist = (punch = 1) => ({ punch }), kick = (tilt, flip, punch, o) => ({ ...cut(tilt, flip, { r: .72, ...o }), punch });
const RISE = cut(-1.35, -1, { life: .3 }), LOW = cut(.05, 1, { y: -.75, life: .3 }), BOOT = kick(.05, 1, 1, { y: -.95, life: .26 }), DOWN = cut(1.5, 1, { pitch: -.2 });
const BLADE = { l1: cut(.75), l2: cut(-.05, -1), l3: cut(-1), l4: DOWN, heavy: cut(.08, 1, { life: .34 }), riposte: [poke(2.2), cut(-.9, 1, { life: .3 })], exec: [cut(-.1), cut(.7, -1), cut(1.5, 1, { life: .5 })], brk: poke(1), launch: RISE, sweep: LOW, blast: poke(2), run: cut(.1, 1, { life: .28 }), dodgeAtk: cut(-.4, -1), retreat: cut(1.2),
  storm: [cut(.7), cut(-.1, -1), cut(-1), cut(.3, -1), cut(-.6), cut(1.5, 1, { life: .32 })], air: [cut(.7), cut(-.2, -1), cut(.1), cut(-1, -1)], slam: cut(1.5, 1, { life: .32, pitch: -.3 }), chase: [cut(-.5, 1, { life: .3 }), cut(.4, -1, { life: .3 }), cut(1.5, 1, { life: .3 })] };
/** the moves that are made of the string look like the string */
const from = o => ({ launch: RISE, sweep: LOW, run: o.l3, dodgeAtk: o.l2, retreat: o.l1, storm: [o.l1, o.l2, o.l3, o.l2, o.l1, o.l4], air: [o.l1, o.l2, o.l3, o.l2], slam: o.l4, chase: [o.l3, o.l3, o.l3], ...o });
export const SHAPE = {
  katana: BLADE, sword: BLADE,
  rapier: from({ l1: poke(1), l2: poke(1), l3: poke(1.7), l4: cut(.95), heavy: poke(2.4), brk: fist(1.3), blast: poke(2.4), riposte: [poke(2.2), cut(.95, 1, { life: .3 })], exec: [poke(1.4), poke(1.4), cut(1, 1, { life: .5 })] }),
  drill: from({ l1: poke(1.5), l2: poke(1.5), l3: cut(.08), l4: DOWN, heavy: poke(2.8), brk: fist(1.7), blast: poke(2.8), run: poke(1.8), retreat: poke(1.3), riposte: [poke(2.4), DOWN], exec: [cut(.08), poke(1.8), cut(1.5, 1, { life: .5 })] }),
  hatchet: from({ l1: cut(.95), l2: cut(-.15, -1), l3: cut(.25), l4: DOWN, heavy: cut(.12, 1, { life: .34 }), brk: fist(1.6), blast: kick(.2, 1, 2.2), run: cut(.95), riposte: [cut(.25), cut(.95, 1, { life: .3 })], exec: [cut(.95), cut(-.15, -1), cut(1.5, 1, { life: .5 })] }),
  karate: from({ l1: fist(.8), l2: fist(1), l3: fist(1.4), l4: kick(.15, 1, 1.3), heavy: kick(.1, 1, 2, { life: .32 }), brk: fist(1.5), launch: kick(-1.45, -1, 1.4), sweep: BOOT, blast: fist(2.4), riposte: [fist(1.8), kick(.15, 1, 1.6)], exec: [fist(1.4), kick(.15, 1, 1.5), fist(2.6)] }),
  brawl: from({ l1: fist(1), l2: fist(1.2), l3: fist(1.4), l4: fist(1.8), heavy: fist(2.4), brk: fist(1.7), launch: fist(1.7), sweep: BOOT, blast: fist(2.6), riposte: [fist(1.8), fist(2)], exec: [fist(1.5), fist(1.6), fist(2.8)] }),
  sambo: from({ l1: fist(.8), l2: fist(1.1), l3: fist(1.1), l4: fist(1.7), heavy: kick(.12, 1, 2, { life: .32 }), brk: fist(1.5), launch: fist(1.6), sweep: BOOT, blast: fist(2.4), run: fist(1.3), riposte: [fist(1.8), fist(1.6)], exec: [fist(1.5), fist(1.5), fist(2.6)] }),
};
const K = { katana: 1, sword: 1.05, rapier: .95, drill: 1.15, hatchet: 1.12, karate: .92, brawl: 1.05, sambo: 1 };
/** moves everyone has, in the shape of his weapon */
const shared = (k, S) => ({
  // --- finishers: light, light, heavy and so on
  brk: { hits: [{ t: .3, dmg: 34 * k, post: 24, react: 'break', heavy: 1, ...S.brk }], cancel: .5, reach: 2.8, name: 'Guard crush' },
  launch: { hits: [{ t: .26, dmg: 32 * k, post: 9, react: 'launch', heavy: 1, ...S.launch }], cancel: .5, reach: 2.8, name: 'Rising cut' },
  sweep: { hits: [{ t: .27, dmg: 34 * k, post: 9, react: 'trip', heavy: 1, ...S.sweep }], cancel: .52, reach: 2.8, name: 'Leg sweep' },
  blast: { hits: [{ t: .42, dmg: 64 * k, post: 12, react: 'blast', heavy: 1, hs: .13, ...S.blast }], cancel: .72, reach: 3.6, name: 'Blow away' },
  storm: { hits: [.22, .36, .5, .64, .78, 1.1].map((t, i) => ({ t, ...(i < 5 ? { dmg: 14 * k, post: 2, react: 'light' } : { dmg: 46 * k, post: 10, react: 'break', heavy: 1 }), ...S.storm[i] })), cancel: 1.32, reach: 2.8, name: 'Storm of blows', rate: 1.12 },
  // --- basics
  run: { hits: [{ t: .2, dmg: 30 * k, post: 5, react: 'poke', heavy: 1, ...S.run }], cancel: .34, reach: 4.6, next: 1 },
  dodgeAtk: { hits: [{ t: .13, dmg: 22 * k, post: 4, react: 'poke', ...S.dodgeAtk }], cancel: .26, reach: 3.2, next: 1 },
  retreat: { hits: [{ t: .18, dmg: 24 * k, post: 4, react: 'poke', ...S.retreat }], cancel: .4, reach: 1.2, back: 7.5, next: 1 },
  chase: { hits: [], cancel: 9 }, airSlam: { hits: [], cancel: 9 },
});
const near = (P, B) => Math.hypot(B.pos.x - P.pos.x, B.pos.z - P.pos.z), ahead = (P, d) => P.pos.clone().addScaledVector(yawDir(P.yaw), d);
/** moves that belong to the hero, whatever he carries: names and costs in gear.js. Shinkai's Thunder Step is older than this table and lives in player.js (skillStep) */
const OWN = {
  shinkai: {
    area: { special: 1, name: 'Raijin Circle', clip: 'area', reach: 1.5, cancel: .84, inv: [.3, .6], hits: [{ t: .36, dmg: 32, post: 5, react: 'light', range: 5.2, quietArc: 1 }, { t: .46, dmg: 32, post: 5, react: 'light', range: 5.2 }, { t: .58, dmg: 58, post: 10, react: 'trip', heavy: 1, range: 5.4 }],
      ev: [[.05, (P, g, B, f) => f.ring(P.pal.a, P.pos, 5.4, 5.2, .32, { w: .06 })], ...[.34, .45, .57].map((t, j) => [t, (P, g, B, f) => { const c = P.pos.clone(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + j * .35, q = c.clone().add(V(Math.sin(a) * (3 + j), 0, Math.cos(a) * (3 + j))); f.bolt(q.clone().setY(7), q, i % 3 ? P.pal.a : '#ffffff', .09, .24, .8); f.sparks(q.setY(.2), P.pal.a, 4, 8, { dir: V(0, 1, 0) }); } f.ring(P.pal.a, c, .5, 5.6, .32, { w: .22 }); f.arc(P.pal, c.clone().setY(1.2), P.yaw + j * 2.2, .05, 4.6, .3); lights.flash(c.setY(1.4), P.pal.a, 13, .25, 1.6); g.audio.zap(1); g.shake(.22); }])] },
    range: { special: 1, name: 'Raijin Lance', clip: 'range', reach: 0, cancel: .82, hits: [{ t: .38, dmg: 40, post: 6, react: 'light', range: 28, line: 1.2 }, { t: .5, dmg: 40, post: 6, react: 'light', range: 28, line: 1.2 }, { t: .64, dmg: 52, post: 10, react: 'break', heavy: 1, range: 28, line: 1.2 }],
      ev: [[.37, (P, g, B, f) => { const r = f.ray(P.pal), d = yawDir(P.yaw), a = P.tip(), b = a.clone().addScaledVector(d, 26).setY(1.25); r.life(.36, k => { r.set(P.tip(a), b, .42 * (1 - k * k), 1); }); for (let i = 0; i < 6; i++) f.bolt(a, b, i ? P.pal.a : '#ffffff', .07, .3 + i * .03, .7); g.audio.zap(1.3); g.audio.boom(.6); g.impact(.5, P.pal.hot); g.shake(.4); P.vel.addScaledVector(d, -5); lights.flash(a, P.pal.a, 16, .4, 1.8); }]] } },
  mikhail: {
    // equipped skills: names and costs in gear.js, effects in kit.js. named: announced like a special, but never starts a clash
    hound: { clip: 'hound', hits: [], cancel: .44, inv: [0, .46], step: (P, k, dt) => P.houndStep(k, dt) },
    dandelion: { named: 1, name: ITEMS.dandelion.name, clip: 'dandelion', hits: [], cancel: .56, ev: [[.42, P => P.bloom()]] },
    windblade: { special: 1, name: ITEMS.windblade.name, clip: 'skill', hits: [], cancel: .62, ev: [[.31, P => P.windBlade()]] } },
};
/** every art of hero id with style mv */
export const artsOf = (id, mv) => ({ ...shared(K[mv], SHAPE[mv]), ...OWN[id] });
export { near, ahead };
