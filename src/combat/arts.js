// Every move beyond the basic string. Times are clip seconds and must match anim/artClips.js; distances are metres.
//   hits: [{t, dmg, post, react}]  react: what it does to a boss who can be moved (combat/reactions.js)
//   cancel: when the next action may start   reach: how far the step carries   ev: [[time, (player, game, boss, fx) => ...]]
import { V, rand, yawDir } from '../core/math.js';
import { lights } from '../vfx/vfx.js'; import { ITEMS } from './gear.js'; import { HERO_STYLE } from '../anim/heroStyle.js';
export const RULES = {
  cost: { special: 40, cancel: 15 }, charge: { rate: 17, wind: .3, extraDamage: 1.35 },
  heavy: { levels: [.28, .7, 1.15], dmg: [1, 1.35, 1.8, 2.4], max: 1.7 },
  // stamina: what a dodge, a leap where one only runs, and a rush cost, how long until it starts to come back, how fast. perfect: returned by a perfect parry
  stamina: { max: 100, dodge: 40, leap: 32, dash: 20, delay: .75, regen: 30, idle: 1.35, perfect: 16 }, dash: { speed: 23, time: .75, stop: 2.1 },
  awake: { time: 18, low: 35, rate: 1.14, dmg: 1.2 }, grab: { range: 2.5, cool: 7 }, assist: { cool: 16 },
  // tag: hold a partner's button this long to become him; then this long before the next change
  swap: { hold: .35, cool: 6 },
  combo: { keep: 1.7, scaleFrom: 6, scaleBy: .035, least: .4 },
  chase: { lead: .1, window: [.55, .42, .32], dmg: [34, 44, 90] },
  clash: { cool: 11, press: .062, time: 6, win: 190, lose: 20 }, rush: { cool: 24, late: .55, bonus: .12, windows: [.95, .82, .7, .6, .52], win: 170, lose: 14 },
  // zenith: the bar over a full aura that only holding charge fills. fill: seconds to fill it; drain: seconds it takes to run out
  zenith: { fill: 1.5, drain: 10 },
  ult: { cost: 100, range: 11, dmg: 560, seal: 1.25 }, // seal: the last blow, when the button is struck on the glint
};
// ---- what a blow looks like: a cut paints an arc, a poke a line through the air, a fist or a boot only the place it lands ----
const cut = (tilt, flip = 1, o) => ({ arc: { tilt, flip, ...o } }), poke = (thrust = 1) => ({ thrust }), fist = (punch = 1) => ({ punch }), kick = (tilt, flip, punch, o) => ({ ...cut(tilt, flip, { r: .72, ...o }), punch });
const RISE = cut(-1.35, -1, { life: .3 }), LOW = cut(.05, 1, { y: -.75, life: .3 }), BOOT = kick(.05, 1, 1, { y: -.95, life: .26 }), DOWN = cut(1.5, 1, { pitch: -.2 });
const BLADE = { l1: cut(.75), l2: cut(-.05, -1), l3: cut(-1), l4: DOWN, heavy: cut(.85, 1, { life: .34 }), riposte: [poke(2.2), cut(-.9, 1, { life: .3 })], exec: [cut(-.1), cut(.7, -1), cut(1.5, 1, { life: .5 })], brk: poke(1), launch: RISE, sweep: LOW, blast: poke(2), run: cut(.1, 1, { life: .28 }), dodgeAtk: cut(-.4, -1), retreat: cut(1.2),
  storm: [cut(.7), cut(-.1, -1), cut(-1), cut(.3, -1), cut(-.6), cut(1.5, 1, { life: .32 })], air: [cut(.7), cut(-.2, -1), cut(.1), cut(-1, -1)], slam: cut(1.5, 1, { life: .32, pitch: -.3 }), chase: [cut(-.5, 1, { life: .3 }), cut(.4, -1, { life: .3 }), cut(1.5, 1, { life: .3 })] };
/** the moves that are made of the string look like the string */
const from = o => ({ launch: RISE, sweep: LOW, run: o.l3, dodgeAtk: o.l2, retreat: o.l1, storm: [o.l1, o.l2, o.l3, o.l2, o.l1, o.l4], air: [o.l1, o.l2, o.l3, o.l2], slam: o.l4, chase: [o.l3, o.l3, o.l3], ...o });
export const SHAPE = {
  katana: BLADE, sword: BLADE,
  rapier: from({ l1: poke(1), l2: poke(1), l3: poke(1.7), l4: cut(.95), heavy: poke(2.4), brk: fist(1.3), blast: poke(2.4), riposte: [poke(2.2), cut(.95, 1, { life: .3 })], exec: [poke(1.4), poke(1.4), cut(1, 1, { life: .5 })] }),
  lance: from({ l1: poke(1.6), l2: cut(-.05, -1), l3: cut(-.9), l4: DOWN, heavy: poke(2.6), brk: fist(1.5), blast: cut(.08, 1, { life: .34 }), run: poke(1.8), retreat: poke(1.3), riposte: [poke(2.4), DOWN], exec: [cut(-.05, -1), cut(-.9), cut(1.5, 1, { life: .5 })] }),
  drill: from({ l1: poke(1.5), l2: poke(1.5), l3: cut(.08), l4: DOWN, heavy: poke(2.8), brk: fist(1.7), blast: poke(2.8), run: poke(1.8), retreat: poke(1.3), riposte: [poke(2.4), DOWN], exec: [cut(.08), poke(1.8), cut(1.5, 1, { life: .5 })] }),
  hatchet: from({ l1: cut(.95), l2: cut(-.15, -1), l3: cut(.25), l4: DOWN, heavy: cut(1.45, 1, { life: .34 }), brk: fist(1.6), blast: kick(.2, 1, 2.2), run: cut(.95), riposte: [cut(.25), cut(.95, 1, { life: .3 })], exec: [cut(.95), cut(-.15, -1), cut(1.5, 1, { life: .5 })] }),
  maul: from({ l1: cut(.95), l2: cut(-.15, -1), l3: cut(.08), l4: DOWN, heavy: cut(1.5, 1, { life: .38, pitch: -.3 }), brk: fist(1.8), blast: cut(.08, 1, { life: .34 }), riposte: [cut(.08), DOWN], exec: [cut(.95), cut(-.15, -1), cut(1.5, 1, { life: .55 })] }),
  karate: from({ l1: fist(.8), l2: fist(1), l3: fist(1.4), l4: kick(.15, 1, 1.3), heavy: kick(.1, 1, 2, { life: .32 }), brk: fist(1.5), launch: kick(-1.45, -1, 1.4), sweep: BOOT, blast: fist(2.4), riposte: [fist(1.8), kick(.15, 1, 1.6)], exec: [fist(1.4), kick(.15, 1, 1.5), fist(2.6)] }),
  brawl: from({ l1: fist(1), l2: fist(1.2), l3: fist(1.4), l4: fist(1.8), heavy: fist(2.4), brk: fist(1.7), launch: fist(1.7), sweep: BOOT, blast: fist(2.6), riposte: [fist(1.8), fist(2)], exec: [fist(1.5), fist(1.6), fist(2.8)] }),
  sambo: from({ l1: fist(.8), l2: fist(1.1), l3: fist(1.1), l4: fist(1.7), heavy: kick(.12, 1, 2, { life: .32 }), brk: fist(1.5), launch: fist(1.6), sweep: BOOT, blast: fist(2.4), run: fist(1.3), riposte: [fist(1.8), fist(1.6)], exec: [fist(1.5), fist(1.5), fist(2.6)] }),
};
/** what each mark of heroStyle.js paints */
const MARK = { round: kick(.1, 1, 1.5), rise: kick(-1.45, -1, 1.4), sweep: BOOT, flying: fist(2.4), axe: kick(1.5, 1, 1.6, { pitch: -.2 }), blunt: fist(1.5), jab: fist(1), palm: fist(2.2), draw: cut(-.05, 1), turn: cut(.05, -1, { life: .32 }), point: poke(1.7), drop: DOWN, leap: cut(-.2, 1, { life: .34 }), climb: cut(-1, -1) };
/** the shapes of his weapon, with what he does his own way painted as what it is */
export function shapeOf(id, mv) {
  const S = SHAPE[mv], own = HERO_STYLE[id]?.vfx(mv); if (!own) return S; const o = { ...S }; for (const k in own) o[k] = MARK[own[k]];
  if (own.l1) o.retreat = own.retreat ? o.retreat : o.l1; if (own.l2) o.dodgeAtk = o.l2; if (own.l3) { o.run = o.l3; o.chase = [o.l3, o.l3, o.l3]; } o.storm = [o.l1, o.l2, o.l3, o.l2, o.l1, o.l4]; return o;
}
const K = { lance: 1.1, katana: 1, sword: 1.05, rapier: .95, drill: 1.15, hatchet: 1.12, maul: 1.25, karate: .92, brawl: 1.05, sambo: 1 };
/** moves everyone has, in the shape of his weapon */
const shared = (k, S) => ({
  // --- finishers: light, light, heavy and so on
  brk: { hits: [{ t: .3, dmg: 34 * k, post: 24, react: 'break', heavy: 1, ...S.brk }], cancel: .5, reach: 2.8, name: 'Esmaga guarda' },
  launch: { hits: [{ t: .26, dmg: 32 * k, post: 9, react: 'launch', heavy: 1, ...S.launch }], cancel: .5, reach: 2.8, name: 'Corte ascendente' },
  sweep: { hits: [{ t: .27, dmg: 34 * k, post: 9, react: 'trip', heavy: 1, ...S.sweep }], cancel: .52, reach: 2.8, name: 'Rasteira' },
  blast: { hits: [{ t: .42, dmg: 64 * k, post: 12, react: 'blast', heavy: 1, hs: .13, ...S.blast }], cancel: .72, reach: 3.6, name: 'Arremesso' },
  storm: { hits: [.22, .36, .5, .64, .78, 1.1].map((t, i) => ({ t, ...(i < 5 ? { dmg: 14 * k, post: 2, react: 'light' } : { dmg: 46 * k, post: 10, react: 'break', heavy: 1 }), ...S.storm[i] })), cancel: 1.32, reach: 2.8, name: 'Tempestade de golpes', rate: 1.12 },
  // --- basics
  run: { hits: [{ t: .2, dmg: 30 * k, post: 5, react: 'poke', heavy: 1, ...S.run }], cancel: .34, reach: 4.6, next: 1 },
  dodgeAtk: { hits: [{ t: .13, dmg: 22 * k, post: 4, react: 'poke', ...S.dodgeAtk }], cancel: .26, reach: 3.2, next: 1 },
  retreat: { hits: [{ t: .18, dmg: 24 * k, post: 4, react: 'poke', ...S.retreat }], cancel: .4, reach: 1.2, back: 7.5, next: 1 },
  chase: { hits: [], cancel: 9 }, airSlam: { hits: [], cancel: 9 },
});
/** four light blows and a heavy one: each hero ends his string his own way, whatever he carries */
const FINALE = {
  shinkai: (k, S) => ({ ki: 1, clip: 'finale', name: 'Pós-imagem', reach: 3.2, cancel: 1.22, inv: [.40, .62], hits: [{ t: .46, dmg: 34 * k, post: 6, react: 'break', heavy: 1, hs: .10, ...S.l3 }, { t: 1.02, dmg: 54 * k, post: 8, react: 'blast', heavy: 1, hs: .15, range: 9 }], ev: [
    [.10, (P, g, B, f) => { f.glint(P.tip(), P.pal.hot, 1.3); g.audio.tone(1800, 2300, .3, .10, 'sine', { wet: .8 }); }],
    [.455, (P, g, B, f) => { const d = P.toBoss(), a = P.chest(); for (let i = 0; i < 4; i++) P.fig.ghost(i % 2 ? P.pal.b : P.pal.a, .3 + i * .08); P.far = near(P, B) > 5; }],
    [.48, (P, g, B, f) => { if (P.far) return; const d = P.toBoss(), a = P.chest(), L = near(P, B); P.pos.addScaledVector(d, L + 2.3); const r = Math.hypot(P.pos.x, P.pos.z), lim = g.arenaR - .7; if (r > lim) { P.pos.x *= lim / r; P.pos.z *= lim / r; } const b = P.pos.clone().setY(1.2); f.bolt(a, b, '#ffffff', .13, .28, .5); f.bolt(a, b, P.pal.a, .05, .34, .5); f.scar('cut', B.pos, 2.6, P.pal, P.yaw); g.audio.zap(1); P.trail.clear(); }],
    [1.0, (P, g, B, f) => { const c = B.pos.clone(); for (let i = 0; i < 2; i++) f.bolt(c.clone().setY(12).add(V(rand(-2, 2), 0, rand(-2, 2))), c.clone().add(V(rand(-.6, .6), .05, rand(-.6, .6))), i % 2 ? P.pal.a : '#ffffff', .13, .32, 1.1); f.burst(B.rig.world('chest'), P.pal, 1.7); f.crack(c, 2.6, 4, P.pal.a); g.audio.thunder?.(.7); g.shake(.4); }]] }),
  mikhail: (k, S) => ({ ki: 1, clip: 'finale', name: 'Vendaval ascendente', reach: 3, cancel: 1.12, hits: [{ t: .32, dmg: 18 * k, post: 3, react: 'light', ...S.l1 }, { t: .50, dmg: 18 * k, post: 3, react: 'light', ...S.l2 }, { t: .82, dmg: 52 * k, post: 9, react: 'blast', heavy: 1, hs: .14, ...S.l4 }], ev: [
    [.30, (P, g, B, f) => f.arc(P.pal, P.at(.7), P.yaw, .3, 2.6, .34)], [.48, (P, g, B, f) => f.arc(P.pal, P.at(1.2), P.yaw, -.3, 3.0, .34, -1)],
    [.80, (P, g, B, f) => { const c = B.pos.clone(), d = P.toBoss(); f.tornado(P.pal, c, 2.6, 6, .9); f.arc(P.pal, c.clone().setY(1.1), P.yaw, .9, 2.6, .34); f.burst(B.rig.world('chest'), P.pal, 1.6); f.dustRing(c, 3.2); f.scar('cut', c.addScaledVector(d, .6), 2.2, P.pal, P.yaw); g.audio.noise(.7, .35, 300, 2800, { Q: 1, wet: .5 }); g.shake(.35); }]] }),
  thomas: (k, S) => ({ ki: 1, clip: 'finale', name: 'Chão podre', reach: 3, cancel: 1.10, hits: [{ t: .60, dmg: 50 * k, post: 11, react: 'break', heavy: 1, hs: .15, ...S.l4 }, { t: .82, dmg: 40 * k, post: 6, react: 'blast', heavy: 1, hs: .08, range: 5 }], ev: [
    [.20, (P, g, B, f) => { f.ring(P.pal.a, P.pos, 3, .3, .34, { w: .12 }); f.puff(P.pos, P.pal.b, 4, .9, 1.2, 1.6); }],
    [.59, (P, g, B, f) => { const c = B.pos.clone(); f.crack(c, 4, 6, P.pal.a); f.dustRing(c, 3.6); f.chunks(c, 18, 9); g.audio.boom(1); g.shake(.5); }],
    [.80, (P, g, B, f) => { const c = B.pos.clone(); f.burst(c.clone().setY(1), P.pal, 1.8); f.pillar(c, P.pal, 1.1, 8, .6); for (let i = 0; i < 26; i++) f.nrm.emit({ p: c.clone().setY(.1), v: V(rand(-3.4, 3.4), rand(6, 14), rand(-3.4, 3.4)), life: rand(.6, 1.1), s: rand(.10, .26), s1: .04, g: 19, d: .4, c: i % 3 ? P.pal.a : P.pal.b, t: 1, floor: true }); g.addPool(c, 2.2, 4.5 * P.H.attr.hold); g.audio.noise(.7, .35, 1800, 300, { Q: 1 }); }]] }),
};
const near = (P, B) => Math.hypot(B.pos.x - P.pos.x, B.pos.z - P.pos.z), ahead = (P, d) => P.pos.clone().addScaledVector(yawDir(P.yaw), d);
/** moves that belong to the hero, whatever he carries: names and costs in gear.js */
const OWN = {
  shinkai: {},
  mikhail: {
    // equipped skills: names and costs in gear.js, effects in kit.js. named: announced like a special, but never starts a clash
    hound: { clip: 'hound', hits: [], cancel: .44, inv: [0, .46], step: (P, k, dt) => P.houndStep(k, dt) },
    dandelion: { named: 1, name: ITEMS.dandelion.name, clip: 'dandelion', hits: [], cancel: .56, ev: [[.42, P => P.bloom()]] },
    windblade: { special: 1, name: ITEMS.windblade.name, clip: 'skill', ink: 1, cena: { vai: .25, bate: .305, fim: .56, mundo: 'vento', far: 16, solta: 1 }, hits: [], cancel: .62, ev: [[.31, P => P.windBlade()]] } },
};
/** the third blow held back a beat: light, light, wait, light. The string goes on from there (next: the fourth) */
const DELAY = {
  thomas: (k, S) => ({ name: 'Calcanhar em redemoinho', clip: 'delay', reach: 3, cancel: .56, next: 3, hits: [{ t: .34, dmg: 44 * k, post: 16, react: 'break', heavy: 1, hs: .11, ...S.heavy }], ev: [[.33, (P, g, B, f) => f.ring(P.pal.a, P.chest(), .3, 2.2, .24, { up: true, face: P.toBoss(), w: .14 })]] }),
  mikhail: (k, S, bare) => ({ name: 'Passo longo', clip: 'delay', reach: 5.2, cancel: .52, next: 3, hits: [{ t: .34, dmg: 40 * k, post: 9, react: 'light', heavy: 1, hs: .09, ...(bare ? S.blast : S.l1) }], ev: [[.26, (P, g, B, f) => { P.fig.ghost(P.pal.a, .35); f.speedLines(P.chest(), P.toBoss(), P.pal.a, 14); f.dustRing(P.pos, 1.4); }]] }),
  shinkai: (k, S) => ({ name: 'Finta e saque', clip: 'delay', reach: 3.2, cancel: .5, next: 3, hits: [{ t: .16, dmg: 8 * k, post: 2, react: 'poke', ...S.l3 }, { t: .34, dmg: 40 * k, post: 12, react: 'break', heavy: 1, hs: .10, ...S.l2 }], ev: [[.24, (P, g, B, f) => { P.fig.ghost(P.pal.a, .3); f.glint(P.tip(), P.pal.hot, 1); }]] }),
};
const BARE_ = { karate: 1, brawl: 1, sambo: 1 };
/** every art of hero id with style mv */
export const artsOf = (id, mv) => ({ ...shared(K[mv], shapeOf(id, mv)), ...(FINALE[id] ? { finale: FINALE[id](K[mv], shapeOf(id, mv)) } : {}), ...(DELAY[id] ? { delay: DELAY[id](K[mv], shapeOf(id, mv), BARE_[mv]) } : {}), ...OWN[id] });
export { near, ahead };
