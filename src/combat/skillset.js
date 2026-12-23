// The cards, as data. src/combat/skills.js runs them; fighters/<id>/fighter.json says who owns which ("skills", "form").
//   key: its usual button, pressed while Charge is held; the player may move it (loadout.js)   guard: works on the parry button, 'only' = nowhere else
//    cost: energy   note: shown on the equipment screen
//   back: its usual place is the button with the stick pulled back   form: only while that form lasts   with: heroes who must stand in the team
//   sick: stages of Doença it adds to the user   time + clip, at, end: a buff   dist, gone...: a step   art: a blow, same format as arts.js
import { V, yawDir, rand, clamp } from '../core/math.js';
import { lights } from '../vfx/vfx.js';
export const SICK = { a: '#ff5a4a', b: '#7a0f38', hot: '#ffe3d2', style: 3 }, ICE = { a: '#8fe6ff', b: '#2a6cff', hot: '#f4fdff', style: 4 };
/** what an awakening turns the hero into */
export const FORMS = {
  dourada: { name: 'Forma Dourada', note: 'Light attacks strike twice, a current burns whoever stands close', pal: { a: '#ffd03c', b: '#ff8a10', hot: '#fff7d2', style: 0 }, twice: 1, current: { r: 3, dmg: 5, every: .5 } },
  prateada: { name: 'Forma Prateada', note: 'Longer, cheaper dodges, faster steps; a foe who misses loses his turn', pal: { a: '#dfe6ff', b: '#8f7bff', hot: '#ffffff', style: 2 }, reflex: 1.6, tire: .5, run: 1.2, late: .9 },
};
export const ILL = { max: 5, drain: .18, heal: 8, floor: 5 }; // Doença: health per second and stage, seconds until a stage passes, never below this health
const hand = P => P.rig.world('haL', V()), side = d => V(d.z, 0, -d.x);
/** a sphere held in the open hand: grows until `t`, then goes off at the target */
const sphere = (o, pal, boom) => ({
  special: 1, clip: 'palm', reach: 0, cancel: .95, rushIn: [.42, .62, 20, 1.55], pal, hits: [{ t: .62, dmg: o.dmg, post: 16, react: 'blast', heavy: 1, range: 3.4, hs: .14, chill: o.chill }],
  tick: (P, k, f) => { const p = hand(P); if (k < .62) { P.prop ||= f.orb(P.pal); P.prop.set(p, .25 + .75 * clamp(k / .4), 1); if (Math.random() < .25) f.ring(P.pal.a, p, 1.1, .2, .2, { up: true, face: V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), w: .12 }); if (Math.random() < .3) boom.grain(P, f, p); } else P.dropProp(); },
  ev: [[.02, (P, g) => g.audio.noise(.6, .3, 400, 2800, { Q: 1.2, a: .3 })], [.6, (P, g, B, f) => { const p = hand(P).addScaledVector(yawDir(P.yaw), .4); f.burst(p, P.pal, 1.8); for (let i = 0; i < 3; i++) f.ring(i ? P.pal.a : '#ffffff', p, .3, 3 + i * 1.6, .3 + i * .08, { up: true, face: yawDir(P.yaw), w: .18 }); f.dustRing(P.pos, 3.4); lights.flash(p, P.pal.a, 17, .45, 1.8); g.audio.boom(1); g.shake(.45); g.impact(.6, P.pal.hot); boom.end(P, g, f, p); }]],
});
const WIND = { grain: (P, f, p) => f.speedLines(p, V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), P.pal.a, 1), end: (P, g, f, p) => { f.tornado(P.pal, p.clone().setY(0), 2.4, 4.5, .6); g.audio.noise(.6, .4, 300, 2600, { Q: 1 }); } };
const FROST = { grain: (P, f, p) => f.glass(p, ICE, 1, 2), end: (P, g, f, p) => { f.glass(p, ICE, 46, 12); f.pane(ICE, p, P.yaw, 2.4, .6); f.crack(p.clone().setY(0), 3.2, 5, ICE.a); g.audio.glass(1.2); } };
/** a straight ray from the open hand, alive from t0 to t1 */
const beam = (t0, t1, w, L, fx) => (P, k, f) => { if (k < t0 || k > t1) return P.dropProp(); const d = yawDir(P.yaw), a = hand(P).addScaledVector(d, .15), b = a.clone().addScaledVector(d, L).setY(1.2); P.prop ||= f.ray(P.pal); P.prop.set(a, b, w * Math.min(1, (k - t0) / .05, (t1 - k) / .1 + .1), 1); fx?.(P, f, a, b, d); };
const ticks = (t0, t1, n, dmg, end) => Array.from({ length: n }, (_, i) => ({ t: t0 + (t1 - t0) * i / n, dmg, post: 2.5, react: 'light', hs: .02 })).concat({ t: t1, heavy: 1, hs: .1, ...end });

export const SKILLS = {
  // ---- Shinkai ----
  // a blade of blue lightning takes the place of the katana. dmg, post: multipliers; reach: extra metres
  indra: { name: 'Lâmina de Indra', key: 'light', cost: 40, time: 16, clip: 'conjure', at: .36, end: .62, dmg: 1.25, post: 1.2, reach: .4, note: 'Lightning blade: more damage and reach' },
  // run, haste: multipliers on running and attack speed; tire: what a dodge costs; regen: stamina recovery
  manto: { name: 'Manto da Tempestade', key: 'grab', cost: 35, time: 14, clip: 'mantle', at: .3, end: .55, run: 1.3, haste: 1.12, tire: .6, regen: 1.4, note: 'Faster running and attacks, cheaper dodges' },
  // gone: when the body turns to lightning and back; safe: untouchable until here; next: when he may act again
  passo: { name: 'Passo Trovejante', key: 'dodge', cost: 14, time: .42, dist: 5.6, gone: [.05, .25], hide: 1, safe: .33, next: .3, note: 'Vanish and reappear in any direction, untouchable' },
  // reflex: multiplies how long a dodge is untouchable and how early a slip counts
  cintila: { name: 'Cintilação', key: 'heavy', cost: 25, time: 12, clip: 'focus', at: .3, end: .5, reflex: 1.6, note: 'Reflexes: dodges stay untouchable for longer' },
  // window: how long the press absorbs; each blow taken in adds `store` to the next lightning special, up to max blows
  absorve: { name: 'Absorver Carga', key: 'parry', guard: 'only', cost: 0, cool: 3, window: .3, store: .35, max: 3, note: 'A parry that stores the blow for the next special. Takes in even unblockable lightning' },
  dual: { name: 'Soco da Dualidade', key: 'skill', cost: 50, with: ['shinkai', 'thomas'], note: 'Shinkai and Thomas strike together. Both must be in the team',
    art: { special: 1, clip: 'dualPunch', reach: 0, cancel: .92, inv: [.2, .56], rushIn: [.24, .5, 26, 1.7], hits: [{ t: .5, dmg: 280, post: 26, react: 'blast', heavy: 1, range: 3.6, hs: .2 }],
      ev: [[0, (P, g) => g.duel.pair(SKILLS.dual.with.find(k => k !== P.id))], [.24, (P, g, B, f) => { f.dustRing(P.pos, 3); f.speedLines(P.chest(), yawDir(P.yaw), P.pal.a, 14); g.audio.dodge(1); }],
        [.49, (P, g, B, f) => { const d = yawDir(P.yaw), s = side(d), q = P.pos.clone().setY(1.3).addScaledVector(d, 1.3), pals = [P.pal, g.duel.p?.pal || P.pal]; pals.forEach((pal, i) => { const o = q.clone().addScaledVector(s, i ? .45 : -.45), r = f.ray(pal), b = o.clone().addScaledVector(d, 9); r.life(.4, k => r.set(o, b, .5 * (1 - k * k), 1)); f.burst(o, pal, 1.8); for (let n = 0; n < 3; n++) f.ring(pal.a, o.clone().addScaledVector(d, n * 1.4), .3, 2.6 - n * .5, .35, { up: true, face: d, w: .2 }); }); f.crack(q.clone().setY(0), 5, 6, P.pal.a); f.chunks(q.clone().setY(0), 26, 12); lights.flash(q, '#ffffff', 22, .5, 2); g.audio.boom(1.4); g.shake(.8); g.impact(1, '#ffffff'); g.fov(10); }]] } },
  caca: { name: 'Caça-Relâmpago', key: 'light', form: 'dourada', cost: 35, note: 'Golden lightning fired from one hand',
    art: { special: 1, clip: 'shot', reach: 0, cancel: .86, hits: ticks(.42, .68, 4, 24, { dmg: 80, post: 14, react: 'blast' }).map(h => ({ ...h, range: 16, line: 1.3 })),
      tick: beam(.4, .74, .5, 16, (P, f, a, b, d) => { if (Math.random() < .5) f.bolt(a, b, Math.random() < .4 ? '#ffffff' : P.pal.a, .08, .14, 1); }), ev: [[.05, (P, g, B, f) => { const p = hand(P); f.ring(P.pal.a, p, 1.6, .1, .3, { up: true, face: yawDir(P.yaw), w: .16 }); g.audio.tone(240, 1500, .35, .22, 'sawtooth'); }], [.4, (P, g, B, f) => { g.audio.zap(1.4); g.audio.boom(.9); g.shake(.5); g.impact(.7, P.pal.hot); lights.flash(hand(P), P.pal.a, 18, .5, 2); P.vel.addScaledVector(yawDir(P.yaw), -5); }]] } },
  azrael: { name: 'Azrael', key: 'heavy', form: 'dourada', cost: 55, note: 'Six blasts at point-blank range',
    art: { special: 1, clip: 'azrael', reach: 0, cancel: 1.42, inv: [.3, 1.24], rushIn: [.16, .42, 26, 1.7], hits: ticks(.44, 1.2, 5, 30, { dmg: 130, post: 24, react: 'blast', hs: .2 }).map(h => ({ ...h, range: 4.2 })),
      tick: beam(1.18, 1.42, 1.1, 14), ev: [...[0, 1, 2, 3, 4].map(i => [.44 + i * .152, (P, g, B, f) => { const p = hand(P).addScaledVector(yawDir(P.yaw), .4); f.burst(p, P.pal, .9 + i * .15); f.bolt(p, p.clone().add(V(rand(-3, 3), rand(1, 4), rand(-3, 3))), P.pal.a, .09, .22, .8); g.audio.zap(1 + i * .1); g.shake(.18 + i * .05); }]),
        [1.18, (P, g, B, f) => { const p = hand(P); for (let i = 0; i < 8; i++) f.bolt(p.clone().setY(13).add(V(rand(-3, 3), 0, rand(-3, 3))), p, i % 3 ? P.pal.a : '#ffffff', .14, .4, 1.2); f.crack(P.pos, 5, 6, P.pal.a); f.chunks(P.pos, 24, 12); lights.flash(p, P.pal.a, 26, .6, 2.2); g.audio.boom(1.5); g.audio.thunder(1); g.shake(.9); g.impact(1, P.pal.hot); g.fov(10); }]] } },

  // ---- Thomas ----
  chute: { name: 'Chute Doentio', key: 'light', cost: 20, sick: 1, note: 'A brutal kick. Adds a stage of Doença',
    art: { special: 1, clip: 'sickKick', reach: 3.6, cancel: .8, pal: SICK, hits: [{ t: .42, dmg: 165, post: 20, react: 'blast', heavy: 1, range: 3, hs: .15 }],
      ev: [[.1, (P, g, B, f) => { f.puff(P.pos, '#8f2140', 5, .4, 2.4, .4, .5); g.audio.noise(.3, .3, 200, 1400, { Q: 1 }); }], [.38, (P, g, B, f) => { f.arc(SICK, P.at(1.25), P.yaw, .35, 2.8, .3); f.arc(SICK, P.at(1.2), P.yaw, .2, 2.3, .24); f.speedLines(P.chest(), side(yawDir(P.yaw)), SICK.a, 10); g.audio.punch(); g.shake(.35); }]] } },
  suplex: { name: 'Suplex', key: 'grab', cost: 15, sick: 1, note: 'Seizes him and drives him into the ground. Adds a stage of Doença', art: { special: 1, clip: 'grab', hits: [], cancel: .7, reach: 3, grab: 'suplex', pal: SICK } },
  esquivaD: { name: 'Esquiva Doentia', key: 'dodge', cost: 6, sick: 1, time: .44, dist: 6.4, gone: [.04, .26], safe: .32, next: .32, note: 'A poisoned leap, very fast. Adds a stage of Doença' },
  // dmg: every blow. The world goes grey and only his foe's aura shows
  incons: { name: 'Inconsciência', key: 'heavy', cost: 45, time: 12, clip: 'focus', at: .3, end: .5, dmg: 1.4, note: 'Lets go of his senses: far stronger blows, only his foe\'s aura keeps its colour' },
  // window: parry window; gap: damage while the foe is attacking; also slips the first blow that would land
  clareza: { name: 'Clareza', key: 'parry', guard: 1, cost: 30, time: 12, clip: 'focus', at: .3, end: .5, window: 1.5, gap: 1.35, note: 'Reads his foe: easier parries, stronger counters, slips the first blow by itself' },

  // ---- Mikhail ----
  corrente: { name: 'Corrente de Vento', key: 'light', cost: 20, note: 'A blast of wind that shoves him away',
    art: { special: 1, clip: 'shot', reach: 0, cancel: .74, hits: [{ t: .44, dmg: 78, post: 10, react: 'blast', heavy: 1, range: 8, line: 1.9 }],
      ev: [[.4, (P, g, B, f) => { const d = yawDir(P.yaw), p = hand(P); for (let i = 0; i < 6; i++) f.ring(i % 2 ? '#ffffff' : P.pal.a, p.clone().addScaledVector(d, i * 1.25), .2, 1 + i * .3, .24 + i * .05, { up: true, face: d, w: .16 }); f.speedLines(p.clone().addScaledVector(d, 2), d.clone().negate(), P.pal.a, 26); f.dustRing(P.pos, 2.4); g.audio.noise(.5, .5, 300, 3000, { Q: 1 }); g.shake(.3); P.vel.addScaledVector(d, -4); }]] } },
  tentaculo: { name: 'Tentáculo de Vento', key: 'light', back: 1, cost: 25, note: 'Three lashes of wind up to 4 metres away',
    art: { special: 1, clip: 'whip', reach: 1.4, cancel: 1.04, hits: [.32, .56, .84].map((t, i) => ({ t, dmg: 38 + i * 8, post: 6, react: i < 2 ? 'light' : 'break', heavy: i > 1, range: 4.2 })),
      ev: [.3, .54, .82].map((t, i) => [t, (P, g, B, f) => { const c = P.at(1.1 + i * .15); for (let q = 0; q < 4; q++) f.arc({ ...P.pal, style: q % 2 ? 2 : 0 }, c.clone().setY(c.y - q * .1), P.yaw, [.28, -.4, 1][i] + q * .05, 4.6 - q * .45, .4 + q * .06, i % 2 ? -1 : 1); const e = P.at(1.2).addScaledVector(yawDir(P.yaw), 2.6); f.ring(P.pal.a, e, .2, 1.8, .3, { up: true, face: yawDir(P.yaw), w: .2 }); f.sparks(e, P.pal.a, 12, 9); g.audio.noise(.3, .35, 700, 3600, { Q: 2 }); g.shake(.14); }]) } },
  wakaze: { name: 'Wakaze', key: 'heavy', cost: 35, note: 'A sphere of pure wind that bursts on contact', art: sphere({ dmg: 165 }, null, WIND) },
  wakazeG: { name: 'Wakaze: Estilo Criogênico', key: 'heavy', back: 1, cost: 45, note: 'A freezing Wakaze that shatters and slows him', art: sphere({ dmg: 150, chill: 7 }, ICE, FROST) },
  canhao: { name: 'Canhão de Aura', key: 'skill', cost: 35, note: 'A sphere of energy fired from afar',
    art: { special: 1, clip: 'shot', reach: 0, cancel: .74, hits: [], tick: (P, k, f) => { if (k < .4) { P.prop ||= f.orb(P.pal); P.prop.set(hand(P), .2 + k * 1.8, 1); } else P.dropProp(); },
      ev: [[.4, (P, g, B, f) => { const d = yawDir(P.yaw), p = hand(P).addScaledVector(d, .5), o = f.orb(P.pal); let t = 0; f.ring(P.pal.a, p, .2, 2.6, .3, { up: true, face: d, w: .2 }); g.audio.wave(); g.audio.boom(.5); g.shake(.25); P.vel.addScaledVector(d, -5);
        g.addHaz({ friendly: 1, step: dt => { t += dt; const w = B.pos.clone().sub(p).setY(0).normalize(); d.lerp(w, 2 * dt).normalize(); p.addScaledVector(d, 23 * dt); p.y = 1.2; o.set(p, 1.05, 1); if (Math.random() < .3) f.speedLines(p, d, P.pal.a, 1); if (B.hittable && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < 1.4) { f.burst(p, P.pal, 1.9); f.ring(P.pal.a, p, .3, 4.4, .4, { up: true, face: d, w: .2 }); f.dustRing(p.clone().setY(0), 3); g.audio.boom(1); g.impact(.4, P.pal.hot); P.strike(130, 14, { heavy: 1, range: 99, hs: .1 }); B.react('break', d); return false; } return t < 1.6 && Math.hypot(p.x, p.z) < g.arenaR; }, end: () => o.end() }); }]] } },
  canhaoG: { name: 'Canhão de Aura Gélido', key: 'skill', back: 1, cost: 60, note: 'A long freezing ray with a wave of cold behind it',
    art: { special: 1, clip: 'shot', reach: 0, cancel: 1, rate: .85, pal: ICE, hits: ticks(.42, .72, 5, 22, { dmg: 95, post: 18, react: 'blast', chill: 7 }).map(h => ({ ...h, range: 26, line: 1.6 })),
      tick: beam(.4, .76, .7, 24, (P, f, a, b) => { if (Math.random() < .5) f.glass(a.clone().lerp(b, Math.random()), ICE, 2, 5); }), ev: [[.05, (P, g, B, f) => { f.ring(ICE.a, hand(P), 2, .1, .34, { up: true, face: yawDir(P.yaw), w: .16 }); g.audio.noise(.4, .3, 3000, 600, { Q: 2, a: .2 }); }], [.4, (P, g, B, f) => { const d = yawDir(P.yaw); for (let i = 1; i < 6; i++) f.crack(P.pos.clone().addScaledVector(d, i * 2.6), 1.7, 5, ICE.a); f.ring(ICE.a, P.pos, .5, 7, .6, { w: .2 }); g.audio.boom(1.1); g.audio.glass(1); g.shake(.55); g.impact(.7, ICE.hot); lights.flash(hand(P), ICE.a, 18, .6, 2); P.vel.addScaledVector(d, -6); }]] } },
  // r: size of the field, which stays where it was opened. ward: damage taken from a foe inside; lift: how much higher he is thrown
  dente: { name: 'Dente-de-leão', key: 'grab', cost: 40, time: 12, clip: 'focus', at: .3, end: .5, r: 5.5, ward: .75, lift: 1.42, note: 'A field of wind: foes inside hit softer and always fly, twice as high' },
};
