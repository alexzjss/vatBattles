// Every move beyond the basic string. Times are clip seconds and must match anim/artClips.js; distances are metres.
//   hits: [{t, dmg, post, react}]  react: what it does to a boss who can be moved (combat/reactions.js)
//   cancel: when the next action may start   reach: how far the step carries   ev: [[time, (player, game, boss, fx) => ...]]
import { V, rand, yawDir } from '../core/math.js';
import { lights } from '../vfx/vfx.js';
export const RULES = {
  cost: { special: 40, cancel: 15 }, charge: { rate: 34, wind: .18, extraDamage: 1.25 },
  heavy: { levels: [.28, .7, 1.15], dmg: [1, 1.35, 1.8, 2.4], max: 1.7 },
  // stamina: what a dodge and a rush cost, how long until it starts to come back, how fast. perfect: returned by a perfect parry
  stamina: { max: 100, dodge: 32, dash: 20, delay: .75, regen: 30, idle: 1.35, perfect: 16 }, dash: { speed: 23, time: .75, stop: 2.1 },
  awake: { time: 18, low: 35, rate: 1.14, dmg: 1.2, energy: 4 }, grab: { range: 2.5, cool: 5 }, assist: { cool: 16 },
  combo: { keep: 1.7, scaleFrom: 8, scaleBy: .025, least: .5 },
  chase: { lead: .1, window: [.55, .42, .32], dmg: [34, 44, 90] },
  clash: { cool: 11, press: .062, push: .27, perPhase: .05, time: 6, win: 190, lose: 20 }, rush: { cool: 24, windows: [.95, .82, .7, .6, .52], win: 170, lose: 14 },
  ult: { cost: 100, range: 11, dmg: { katana: 560, sword: 560, spear: 560 } },
};
const D = { katana: 1, sword: 1.05, spear: 1.12 };
const shared = (k, sp) => ({
  // --- finishers: light, light, heavy and so on
  brk: { hits: [{ t: .3, dmg: 34 * k, post: 24, react: 'break', heavy: 1, thrust: 1 }], cancel: .5, reach: 2.8, name: 'Guard crush' },
  launch: { hits: [{ t: .26, dmg: 32 * k, post: 9, react: 'launch', heavy: 1, arc: { tilt: -1.35, flip: -1, life: .3 } }], cancel: .5, reach: 2.8, name: 'Rising cut' },
  sweep: { hits: [{ t: .27, dmg: 34 * k, post: 9, react: 'trip', heavy: 1, arc: { tilt: .05, y: -.75, life: .3 } }], cancel: .52, reach: 2.8, name: 'Leg sweep' },
  blast: { hits: [{ t: .42, dmg: 64 * k, post: 12, react: 'blast', heavy: 1, thrust: 2, hs: .13 }], cancel: .72, reach: 3.6, name: 'Blow away' },
  storm: { hits: [[.22, .7], [.36, -.1], [.5, -1], [.64, .3], [.78, -.6]].map(([t, tilt], i) => ({ t, dmg: 14 * k, post: 2, react: 'light', arc: { tilt, flip: i % 2 ? -1 : 1 } })).concat({ t: 1.1, dmg: 46 * k, post: 10, react: 'break', heavy: 1, arc: { tilt: 1.5, life: .32 } }), cancel: 1.32, reach: 2.8, name: 'Storm of cuts', rate: 1.12 },
  // --- basics
  run: { hits: [{ t: .2, dmg: 30 * k, post: 5, react: 'light', heavy: 1, ...(sp ? { thrust: 1.4 } : { arc: { tilt: .1, life: .28 } }) }], cancel: .34, reach: 4.6, next: 1 },
  dodgeAtk: { hits: [{ t: .13, dmg: 22 * k, post: 4, react: 'light', ...(sp ? { thrust: 1 } : { arc: { tilt: -.4, flip: -1 } }) }], cancel: .26, reach: 3.2, next: 1 },
  retreat: { hits: [{ t: .18, dmg: 24 * k, post: 4, react: 'light', ...(sp ? { thrust: 1 } : { arc: { tilt: 1.2 } }) }], cancel: .4, reach: 1.2, back: 7.5, next: 1 },
  chase: { hits: [], cancel: 9 }, airSlam: { hits: [], cancel: 9 },
});
const near = (P, B) => Math.hypot(B.pos.x - P.pos.x, B.pos.z - P.pos.z), ahead = (P, d) => P.pos.clone().addScaledVector(yawDir(P.yaw), d);
export const ARTS = {
  katana: { ...shared(1, 0),
    area: { special: 1, name: 'Raijin Circle', clip: 'area', reach: 1.5, cancel: .84, inv: [.3, .6], hits: [{ t: .36, dmg: 32, post: 5, react: 'light', range: 5.2, quietArc: 1 }, { t: .46, dmg: 32, post: 5, react: 'light', range: 5.2 }, { t: .58, dmg: 58, post: 10, react: 'trip', heavy: 1, range: 5.4 }],
      ev: [[.05, (P, g, B, f) => f.ring(P.pal.a, P.pos, 5.4, 5.2, .32, { w: .06 })], ...[.34, .45, .57].map((t, j) => [t, (P, g, B, f) => { const c = P.pos.clone(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + j * .35, q = c.clone().add(V(Math.sin(a) * (3 + j), 0, Math.cos(a) * (3 + j))); f.bolt(q.clone().setY(7), q, i % 3 ? P.pal.a : '#ffffff', .09, .24, .8); f.sparks(q.setY(.2), P.pal.a, 4, 8, { dir: V(0, 1, 0) }); } f.ring(P.pal.a, c, .5, 5.6, .32, { w: .22 }); f.arc(P.pal, c.clone().setY(1.2), P.yaw + j * 2.2, .05, 4.6, .3); lights.flash(c.setY(1.4), P.pal.a, 13, .25, 1.6); g.audio.zap(1); g.shake(.22); }])] },
    range: { special: 1, name: 'Raijin Lance', clip: 'range', reach: 0, cancel: .82, hits: [{ t: .38, dmg: 40, post: 6, react: 'light', range: 28, line: 1.2 }, { t: .5, dmg: 40, post: 6, react: 'light', range: 28, line: 1.2 }, { t: .64, dmg: 52, post: 10, react: 'break', heavy: 1, range: 28, line: 1.2 }],
      ev: [[.37, (P, g, B, f) => { const r = f.ray(P.pal), d = yawDir(P.yaw), a = P.tip(), b = a.clone().addScaledVector(d, 26).setY(1.25); r.life(.36, k => { r.set(P.tip(a), b, .42 * (1 - k * k), 1); }); for (let i = 0; i < 6; i++) f.bolt(a, b, i ? P.pal.a : '#ffffff', .07, .3 + i * .03, .7); g.audio.zap(1.3); g.audio.boom(.6); g.impact(.5, P.pal.hot); g.shake(.4); P.vel.addScaledVector(d, -5); lights.flash(a, P.pal.a, 16, .4, 1.8); }]] } },
  sword: { ...shared(1.05, 0),
    adv: { special: 1, name: 'Gale Drive', clip: 'adv', reach: 0, cancel: .92, inv: [.28, .5], rushIn: [.28, .72, 17, 1.5], hits: [[.32, 26], [.44, 26], [.56, 26]].map(([t, dmg], i) => ({ t, dmg, post: 4, react: 'light', range: 3.6, arc: { tilt: i % 2 ? .15 : -.15, flip: i % 2 ? -1 : 1 } })).concat({ t: .7, dmg: 54, post: 12, react: 'break', heavy: 1, range: 3.8, arc: { tilt: .1, life: .34 } }),
      ev: [[.28, (P, g, B, f) => { f.dustRing(P.pos, 2); g.audio.noise(.5, .4, 700, 3200, { Q: 1.4 }); }], ...[.36, .48, .6].map(t => [t, (P, g, B, f) => { f.ring(P.pal.a, P.at(1.1), .4, 2.4, .26, { up: true, face: yawDir(P.yaw), w: .16 }); P.fig.ghost(P.pal.a, .3); f.speedLines(P.chest(), yawDir(P.yaw), P.pal.a, 6); }])] },
    area: { special: 1, name: 'Rising Cyclone', clip: 'area', reach: 1.5, cancel: .84, inv: [.32, .56], hits: [{ t: .4, dmg: 24, post: 4, react: 'light', range: 5 }, { t: .52, dmg: 24, post: 4, react: 'light', range: 5 }, { t: .66, dmg: 56, post: 10, react: 'launch', heavy: 1, range: 5 }],
      ev: [[.34, (P, g, B, f) => { const c = P.pos.clone(); f.tornado(P.pal, c, 3.4, 6.5, .9); g.audio.noise(1, .45, 300, 2400, { Q: 1, a: .15 }); g.shake(.35); f.dustRing(c, 4); if (near(P, B) < 6 && B.movable) B.vel.add(P.pos.clone().sub(B.pos).multiplyScalar(4)); }], [.56, (P, g, B, f) => { for (let i = 0; i < 5; i++) f.arc(P.pal, P.pos.clone().setY(.5 + i * .55), i * 1.7, rand(-.2, .2), 2.4 + i * .3, .4); }]] } },
  spear: { ...shared(1.12, 1),
    adv: { special: 1, name: 'Ivy Charge', clip: 'adv', reach: 0, cancel: .84, inv: [.28, .44], rushIn: [.28, .5, 30, 2.1], hits: [{ t: .36, dmg: 34, post: 6, react: 'light', range: 4.6, thrust: 1.6 }, { t: .48, dmg: 34, post: 6, react: 'light', range: 4.6, thrust: 1.8 }, { t: .62, dmg: 66, post: 14, react: 'blast', heavy: 1, range: 4.8, thrust: 2.6 }],
      ev: [[.28, (P, g, B, f) => { f.dustRing(P.pos, 2); f.crack(P.pos, 1.6, 3, P.pal.a); g.audio.boom(.5); P.fig.ghost(P.pal.a, .35); }], [.4, (P, g, B, f) => { P.fig.ghost(P.pal.b, .35); g.addPool(P.pos.clone(), 1.6, 4); }]] },
    range: { special: 1, name: 'Rain of Lances', clip: 'range', reach: 0, cancel: .86, hits: [],
      ev: [[.06, (P, g, B, f) => f.ring(P.pal.a, B.pos, 3.4, 3.0, .6, { w: .08 })], [.34, (P, g, B, f) => { f.ring(P.pal.a, P.tip(), .2, 2.4, .4, { up: true, face: V(0, 1, 0), w: .2 }); lights.flash(P.tip(), P.pal.a, 12, .5, 1.6); g.audio.tone(500, 1600, .4, .2, 'triangle', { wet: .7 }); g.duel.lances(P, 11, .09); }]] } },
};
/** which special each direction gives. home: the original skill of the style, also the neutral one */
export const SLOTS = { katana: { home: 'adv' }, sword: { home: 'range' }, spear: { home: 'area' } };
export const ULTS = { katana: 'Thousandfold Thunder', sword: 'Heaven Severing Gale', spear: 'Judgement of the Verdant Sun' };
export { near, ahead };
