// The cards, as data. src/combat/skills.js runs them; gear.js says who may equip which.
//   cost: energy   note: shown on the equipment screen   icon: ui/icons.js   quick: a defence, may cut a swing short like a dodge or a parry
//   form: only while that form lasts   with: heroes who must stand in the team
//   once: one use per fight   cool: seconds until it can be used again
//   sick: stages of Doença it adds to the user   time + clip, at, end: a buff   dist, gone...: a step   art: a blow, same format as arts.js
import { V, yawDir, rand, clamp, lerp } from '../core/math.js';
import { lights } from '../vfx/vfx.js';
export const SICK = { a: '#ff5a4a', b: '#7a0f38', hot: '#ffe3d2', style: 3 }, ICE = { a: '#8fe6ff', b: '#2a6cff', hot: '#f4fdff', style: 4 };
/** what an awakening turns the hero into. slots: skills that take the place of the first ones equipped while it lasts */
export const FORMS = {
  dourada: { name: 'Forma Dourada', slots: ['caca', 'azrael'], note: 'Light attacks strike twice, a current burns whoever stands close', pal: { a: '#ffd03c', b: '#ff8a10', hot: '#fff7d2', style: 0 }, twice: 1, current: { r: 3, dmg: 5, every: .5 } },
  prateada: { name: 'Forma Prateada', slots: ['alice', 'tornado'], note: 'Longer, cheaper dodges, faster steps; a foe who misses loses his turn', pal: { a: '#dfe6ff', b: '#8f7bff', hot: '#ffffff', style: 2 }, reflex: 1.6, tire: .5, run: 1.2, late: .9 },
};
export const ILL = { max: 5, drain: .18, heal: 8, floor: 5 }; // Doença: health per second and stage, seconds until a stage passes, never below this health
const hand = P => P.rig.world('haL', V()), side = d => V(d.z, 0, -d.x);
/** a point kept inside the walls */
const inside = (g, p) => { const r = Math.hypot(p.x, p.z), m = g.arenaR - .8; if (r > m) { p.x *= m / r; p.z *= m / r; } return p.setY(0); };

// Azrael: a long blade of golden light (drawn by skills.js) and six cuts as fast as he can make them
const SIX = [.40, .52, .64, .76, .88, 1.14];
const slash = i => [SIX[i] - .03, (P, g, B, f) => { const fin = i === 5, t = [.6, -.5, .15, -1.1, .9, 1.5][i], c = P.at(1.15); f.arc(P.pal, c, P.yaw, t, fin ? 4.8 : 3.8, fin ? .34 : .22, i % 2 ? -1 : 1); f.arc({ ...P.pal, a: '#ffffff' }, c.clone(), P.yaw, t, fin ? 3.4 : 2.7, .14, i % 2 ? -1 : 1); f.sparks(P.tip(), P.pal.a, fin ? 24 : 8, 10, { life: .25 }); if (B.pos.distanceTo(P.pos) < 4.4) { const q = B.hitPoint(P.pos), e = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(1.5); f.bolt(q.clone().sub(e), q.clone().add(e), '#ffffff', .07, .14, .12); }
  lights.flash(c, P.pal.a, fin ? 22 : 9, fin ? .45 : .14, 1.5); g.audio.swing(fin); g.audio.zap(1 + i * .12); g.shake(fin ? .7 : .14); P.vel.addScaledVector(yawDir(P.yaw), 3); if (fin) { f.crack(B.pos, 4.5, 6, P.pal.a); f.ring(P.pal.a, B.pos, .3, 6, .45, { w: .24 }); g.audio.thunder(1); g.impact(1, P.pal.hot); g.fov(8); } }];

/** Canhão de Aura Gélido: from the top of the leap the ray is dragged along the floor, away from him, and freezes what it crosses */
const rake = (P, k, f) => {
  const g = P.g, B = g.boss; if (k < .46 || k > .92) return P.dropProp(); const d = yawDir(P.yaw), far = lerp(2, 22, (k - .46) / .46), a = hand(P).addScaledVector(d, .2), b = inside(g, P.pos.clone().addScaledVector(d, far)).setY(.1); P.prop ||= f.ray(P.pal); P.prop.set(a, b, .5, 1);
  if (Math.random() < .6) f.glass(b.clone().setY(.4), ICE, 4, 6); if (far - P.iced > 1.6) { P.iced = far; f.crack(b.clone().setY(0), 1.6, 5, ICE.a); f.pane(ICE, b.clone().setY(.9), P.yaw + rand(-.5, .5), 1.5, .8); g.audio.glass(.5); }
  const w = B.pos.clone().sub(P.pos).setY(0), along = w.dot(d); if (!P.swept && along > 0 && along <= far && w.addScaledVector(d, -along).length() < 1.8) { P.swept = 1; if (B.hittable) { P.strike(205, 24, { heavy: 1, range: 30, hs: .14 }); B.react('blast', d); B.chill(7); f.burst(B.hitPoint(P.pos), ICE, 1.8); g.impact(.7, ICE.hot); g.duel.open(0); } }
};
const leap = (P, k, dt) => { P.lifted = 1; P.face((k < .4 ? 16 : 0) * dt); P.alt = k < .14 ? 0 : k < 1.14 ? 2.4 * Math.sin(Math.PI * clamp((k - .14) / 1)) ** .6 : 0; P.vel.copy(yawDir(P.yaw)).multiplyScalar(k > .14 && k < .6 ? -5 : 0); };

/** Wakaze: Estilo Criogênico: the sphere goes up in a high arc and bursts over him, throwing the cold all round */
const lob = (P, g, B, f) => {
  const a = hand(P).addScaledVector(yawDir(P.yaw), .4), o = f.orb(P.pal), p = V(), to = B.pos.clone(); let t = 0; const T = .62; g.audio.wave(); g.shake(.2);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; const u = Math.min(1, t / T); if (u < .7) to.copy(B.pos); p.lerpVectors(a, to.clone().setY(.9), u); p.y += Math.sin(Math.PI * u) * 4.2; o.set(p, .7 + u * .6, 1); if (Math.random() < .5) f.glass(p, ICE, 1, 2); if (u < 1) return true;
    const c = p.clone().setY(0); f.burst(p, ICE, 2.2); f.glass(p, ICE, 60, 14); for (let i = 0; i < 10; i++) { const n = i / 10 * 6.283, q = c.clone().add(V(Math.sin(n) * 2.8, .8, Math.cos(n) * 2.8)); f.pane(ICE, q, n, rand(1.4, 2.2), .9); f.bolt(c.clone().setY(.1), q.clone().setY(rand(1.2, 2.6)), ICE.a, .12, .7, .2); }
    f.ring(ICE.a, c, .3, 6, .55, { w: .24 }); f.ring('#ffffff', c, .3, 4, .4, { w: .12 }); f.crack(c, 3.8, 6, ICE.a); lights.flash(p, ICE.a, 20, .55, 2); g.audio.glass(1.4); g.audio.boom(.9); g.shake(.55); g.impact(.6, ICE.hot);
    if (B.hittable && Math.hypot(B.pos.x - c.x, B.pos.z - c.z) < 2.8) { P.strike(150, 16, { heavy: 1, range: 99, hs: .14 }); B.react('blast', to.clone().sub(a).setY(0).normalize()); B.chill(7); g.duel.open(0); } return false;
  }, end: () => o.end() });
};

/** Corrente de Vento: the spin of the blade throws a whirlwind that rolls ahead and takes him with it */
const gale = (P, g, B, f) => {
  const d = yawDir(P.yaw), p = P.pos.clone().setY(0).addScaledVector(d, 1.2); let t = 0, em = 0, hit = 0;
  for (let i = 0; i < 3; i++) { f.arc({ ...P.pal, style: 2 }, P.chest().setY(.6 + i * .45), P.yaw + i * 2.1, (i - 1) * .2, 3.4, .34); } f.ring(P.pal.a, P.pos, .4, 3.6, .35, { w: .18 }); f.dustRing(P.pos, 2.8); g.audio.noise(.9, .5, 250, 2600, { Q: 1 }); g.shake(.3);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; p.addScaledVector(d, 12 * dt); if ((em -= dt) < 0) { em = .07; f.tornado(P.pal, p.clone(), .7 + t * .9, 3.4, .22); f.puff(p.clone().setY(.2), '#d9cbbd', 2, 1, 2.2, .7); for (let i = 0; i < 3; i++) P.seed(p.clone().setY(rand(.3, 2)), 3); }
    if (!hit && B.hittable && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < 1.9) { hit = 1; P.strike(78, 10, { heavy: 1, range: 99, hs: .1 }); B.react('blast', d, { push: 6 }); f.tornado(P.pal, B.pos.clone(), 1.8, 4.6, .6); g.audio.boom(.6); g.duel.open(0); }
    return t < .8 && Math.hypot(p.x, p.z) < g.arenaR;
  } });
};

/** a straight ray from the open hand, alive from t0 to t1 */
const beam = (t0, t1, w, L, fx, pal) => (P, k, f) => { if (k < t0 || k > t1) return P.dropProp(); const d = yawDir(P.yaw), a = hand(P).addScaledVector(d, .15), b = a.clone().addScaledVector(d, L).setY(1.2); P.prop ||= f.ray(pal || P.pal); P.prop.set(a, b, w * Math.min(1, (k - t0) / .05, (t1 - k) / .1 + .1), 1); fx?.(P, f, a, b, d); };
const ticks = (t0, t1, n, dmg, end) => Array.from({ length: n }, (_, i) => ({ t: t0 + (t1 - t0) * i / n, dmg, post: 2.5, react: 'light', hs: .02 })).concat({ t: t1, heavy: 1, hs: .1, ...end });

/** Caça-Relâmpago: golden aura and lightning gathered between the two hands, the weapon out of them, then fired as one ray from one hand */
const gather = (P, k, f) => {
  if (k > .66) return; const a = hand(P), b = P.rig.world('haR', V()), m = a.clone().lerp(b, .5), u = clamp(k / .6); P.prop ||= f.orb(GOLD); P.prop.set(m, .12 + u * .42, 1); P.g.shake(.03 + u * .05);
  if (Math.random() < .55) { const q = m.clone().add(V(rand(-1.6, 1.6), rand(-.9, 1.4), rand(-1.6, 1.6))); f.bolt(q, m, Math.random() < .4 ? '#ffffff' : P.pal.a, .04, .12, .4); } if (Math.random() < .2) { f.ring(P.pal.a, P.pos, 2.4, .3, .35, { w: .12 }); f.chunks(P.pos.clone().add(V(rand(-1.4, 1.4), 0, rand(-1.4, 1.4))), 1, 3); lights.flash(m, P.pal.a, 5 + u * 8, .12, 1.2); }
};
const GOLD = { a: '#a85800', b: '#541800', hot: '#ffe27a', style: 0 };
const kame = beam(.68, 1.14, .62, 18, (P, f, a, b, d) => { if (Math.random() < .7) f.bolt(a, b, Math.random() < .25 ? '#ffffff' : P.pal.a, .07, .14, 1.3); if (Math.random() < .25) { const q = a.clone().lerp(b, rand(.05, .9)); f.ring(P.pal.a, q, .4, 2.2, .2, { up: true, face: d, w: .16 }); f.puff(q.setY(.2), '#d9cbbd', 1, 1, 2, .4); } P.vel.copy(d).multiplyScalar(-2.2); }, GOLD);

/** the silver wind: a little darker than his aura, so its bands can be told from the light */
export const GALE = { a: '#aebcff', b: '#5a4fd6', hot: '#ffffff', style: 2 };
/** Soco de Tornado: the wind winds itself round the arm, tighter and tighter */
const coil = (P, k, f) => {
  if (k > .46) return; const p = P.rig.world('haR', V()), e = P.rig.world('foR', V()), d = p.clone().sub(e).normalize(), u = clamp(k / .3), n = Math.random();
  if (n < .5) f.ring(n < .2 ? '#ffffff' : P.pal.b, e.lerp(p, rand(0, 1.5)), .5 + u * .25, .12, .16, { up: true, face: d, w: .3 }); const q = V(rand(-1, 1), rand(-.7, .9), rand(-1, 1)).normalize().multiplyScalar(rand(.9, 1.7)); f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-5), life: .2, s: .05, c: P.pal.a, pow: 1.8 });
  if (Math.random() < .2) f.puff(P.pos, '#d9cbbd', 1, 1.2, 2, .3); P.g.shake(.015 + u * .03);
};
/** the fist lands and the tornado leaves it lying on its side; it rides on with whoever it caught and bites once more against the wall */
const cyclone = (P, g, B, f) => {
  const d = yawDir(P.yaw), up = V(0, 1, 0), a = P.rig.world('haR', V()).addScaledVector(d, .2), p = a.clone(), W = SKILLS.tornado; let t = 0, em = 0, bit = 0, own = 0;
  f.burst(a, GALE, .8); f.gyre(GALE, a.clone().addScaledVector(d, -.4), d, 1.8, 9, .6); for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : P.pal.a, a.clone().addScaledVector(d, i * 1.5), .25, 1.5 + i * .55, .26 + i * .06, { up: true, face: d, w: .18 }); f.speedLines(a, d, P.pal.a, 22); f.dustRing(P.pos, 3.4); f.crack(P.pos, 2.4, 4, P.pal.b); f.chunks(P.pos, 12, 8); lights.flash(a, GALE.a, 9, .3, 1.4); g.audio.boom(1.2); g.audio.noise(.9, .5, 3600, 260, { Q: .9 }); g.shake(.65); g.impact(.8, P.pal.hot); g.fov(10);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; if (B.st === 'blown') own = 1; const ride = own && (B.st === 'blown' || B.st === 'wall'); if (ride) p.copy(B.pos).setY(1.1 + B.alt); else p.addScaledVector(d, 20 * dt);
    if ((em -= dt) < 0) { em = .1; f.gyre(GALE, p.clone().addScaledVector(d, -1.8), d, 1.2 + t * .7, 3.2, .26); f.puff(p.clone().setY(.1), '#d9cbbd', 2, 1, 2.4, .6); for (let i = 0; i < 2; i++) P.seed(p, 3); }
    if (!bit && ride && (t > .34 || B.st === 'wall')) { bit = 1; if (B.hittable) P.strike(W.wind, 4, { range: 99, hs: .04 }); f.gyre(GALE, B.pos.clone().setY(0), up, 2, 4.8, .7); for (let i = 0; i < 3; i++) f.arc(P.pal, p.clone(), rand(6.28), rand(-1.3, 1.3), 2.6, .3, i % 2 ? 1 : -1); f.ring(P.pal.a, p, .3, 3.4, .35, { up: true, face: up, w: .16 }); g.audio.noise(.5, .4, 500, 3000, { Q: 1 }); return false; }
    return t < (own ? 1.1 : .45) && Math.hypot(p.x, p.z) < g.arenaR + 1;
  } });
};

export const SKILLS = {
  // ---- Shinkai ----
  // a blade of blue lightning takes the place of his steel; without a blade it runs over drill or fists. dmg, post: multipliers; reach: extra metres
  indra: { name: 'Lâmina de Indra', icon: 'indra', cost: 40, time: 16, clip: 'conjure', at: .36, end: .62, dmg: 1.25, post: 1.2, reach: .4, note: 'Lightning blade, or lightning on drill and fists: more damage and reach' },
  // run, haste: multipliers on running and attack speed; tire: what a dodge costs; regen: stamina recovery
  manto: { name: 'Manto da Tempestade', icon: 'mantle', cost: 35, time: 14, clip: 'mantle', at: .3, end: .55, run: 1.3, haste: 1.12, tire: .6, regen: 1.4, note: 'Faster running and attacks, cheaper dodges' },
  // gone: when the body turns to lightning and back; safe: untouchable until here; next: when he may act again
  passo: { name: 'Passo Trovejante', icon: 'bolt', quick: 1, cost: 14, time: .42, dist: 5.6, gone: [.05, .25], hide: 1, safe: .33, next: .3, note: 'Vanish and reappear in any direction, untouchable' },
  // reflex: multiplies how long a dodge is untouchable and how early a slip counts
  cintila: { name: 'Cintilação', icon: 'spark', cost: 25, time: 12, clip: 'tense', at: .3, end: .5, reflex: 1.6, note: 'Reflexes: dodges stay untouchable for longer' },
  // window: how long the press absorbs; each blow taken in adds `store` to the next lightning special, up to max blows
  absorve: { name: 'Absorver Carga', icon: 'absorb', quick: 1, cost: 0, cool: 3, window: .3, store: .35, max: 3, note: 'A parry that stores the blow for the next special. Takes in even unblockable lightning' },
  dual: { name: 'Soco da Dualidade', icon: 'fists', cost: 50, with: ['shinkai', 'thomas'], note: 'Shinkai and Thomas strike together. Both must be in the team',
    art: { special: 1, clip: 'dualPunch', reach: 0, cancel: .92, inv: [.2, .56], rushIn: [.24, .5, 26, 1.7], hits: [{ t: .5, dmg: 280, post: 26, react: 'blast', heavy: 1, range: 3.6, hs: .2 }],
      ev: [[0, (P, g) => g.duel.pair(SKILLS.dual.with.find(k => k !== P.id))], [.24, (P, g, B, f) => { f.dustRing(P.pos, 3); f.speedLines(P.chest(), yawDir(P.yaw), P.pal.a, 14); g.audio.dodge(1); }],
        [.49, (P, g, B, f) => { const d = yawDir(P.yaw), s = side(d), q = P.pos.clone().setY(1.3).addScaledVector(d, 1.3), pals = [P.pal, g.duel.p?.pal || P.pal]; pals.forEach((pal, i) => { const o = q.clone().addScaledVector(s, i ? .45 : -.45), r = f.ray(pal), b = o.clone().addScaledVector(d, 9); r.life(.4, k => r.set(o, b, .5 * (1 - k * k), 1)); f.burst(o, pal, 1.8); for (let n = 0; n < 3; n++) f.ring(pal.a, o.clone().addScaledVector(d, n * 1.4), .3, 2.6 - n * .5, .35, { up: true, face: d, w: .2 }); }); f.crack(q.clone().setY(0), 5, 6, P.pal.a); f.chunks(q.clone().setY(0), 26, 12); lights.flash(q, '#ffffff', 22, .5, 2); g.audio.boom(1.4); g.shake(.8); g.impact(1, '#ffffff'); g.fov(10); }]] } },
  caca: { name: 'Caça-Relâmpago', icon: 'beam', form: 'dourada', cost: 35, note: 'Charged in both hands, fired from one: a great ray of golden lightning',
    art: { special: 1, clip: 'kame', reach: 0, cancel: 1.3, bare: 1, hits: ticks(.70, 1.08, 4, 24, { dmg: 80, post: 14, react: 'blast' }).map(h => ({ ...h, range: 18, line: 1.5 })),
      tick: (P, k, f) => { if (k < .68) gather(P, k, f); else kame(P, k, f); },
      ev: [[0, (P, g) => { P.dropProp(); g.audio.noise(.75, .35, 300, 3400, { Q: 1.2, a: .55 }); g.audio.tone(160, 900, .65, .2, 'sawtooth', { a: .4 }); }], [.68, (P, g, B, f) => { P.dropProp(); const d = yawDir(P.yaw), p = hand(P).addScaledVector(d, .3); f.burst(p, P.pal, .8); for (let i = 0; i < 3; i++) f.ring(i ? P.pal.a : '#ffffff', p, .3, 2.6 + i * 1.3, .28 + i * .07, { up: true, face: d, w: .2 }); f.dustRing(P.pos, 3.6); f.crack(P.pos, 2.6, 5, P.pal.a); g.audio.zap(1.5); g.audio.boom(1.3); g.shake(.7); g.impact(.9, P.pal.hot); g.fov(8); lights.flash(p, P.pal.a, 12, .5, 1.6); }]] } },
  azrael: { name: 'Azrael', icon: 'wing', form: 'dourada', cost: 55, note: 'A blade of golden energy: six cuts in a blur',
    art: { special: 1, clip: 'azraelCuts', reach: 0, cancel: 1.4, inv: [.3, 1.24], rushIn: [.1, .36, 28, 1.9], hits: SIX.map((t, i) => ({ t, dmg: i === 5 ? 130 : 28, post: i === 5 ? 24 : 3, react: i === 5 ? 'blast' : 'light', heavy: i === 5, range: 4.4, hs: i === 5 ? .2 : .045 })),
      ev: [[0, (P, g, B, f) => { g.audio.zap(.9); g.audio.tone(300, 1400, .3, .2, 'sawtooth'); f.ring(P.pal.a, P.chest(), 2.2, .2, .3, { up: true, face: yawDir(P.yaw), w: .16 }); }], ...SIX.map((_, i) => slash(i))] } },

  // ---- Thomas ----
  chute: { name: 'Chute Doentio', icon: 'boot', cost: 20, sick: 1, note: 'A brutal kick. Adds a stage of Doença',
    art: { special: 1, clip: 'sickKick', reach: 3.6, cancel: .8, pal: SICK, hits: [{ t: .42, dmg: 165, post: 20, react: 'blast', heavy: 1, range: 3, hs: .15 }],
      ev: [[.1, (P, g, B, f) => { f.puff(P.pos, '#8f2140', 5, .4, 2.4, .4, .5); g.audio.noise(.3, .3, 200, 1400, { Q: 1 }); }], [.38, (P, g, B, f) => { f.arc(SICK, P.at(1.25), P.yaw, .35, 2.8, .3); f.arc(SICK, P.at(1.2), P.yaw, .2, 2.3, .24); f.speedLines(P.chest(), side(yawDir(P.yaw)), SICK.a, 10); g.audio.punch(); g.shake(.35); }]] } },
  suplex: { name: 'Suplex', icon: 'throw', cost: 15, sick: 1, note: 'Seizes him and drives him into the ground. Adds a stage of Doença', art: { special: 1, clip: 'grab', hits: [], cancel: .7, reach: 3, grab: 'suplex', pal: SICK } },
  esquivaD: { name: 'Esquiva Doentia', icon: 'dash', quick: 1, cost: 6, sick: 1, time: .44, dist: 6.4, gone: [.04, .26], safe: .32, next: .32, note: 'A poisoned leap, very fast. Adds a stage of Doença' },
  // dmg: every blow. The world goes grey and only his foe's aura shows
  incons: { name: 'Inconsciência', icon: 'shut', cost: 45, time: 12, clip: 'letGo', at: .5, end: .7, dmg: 1.4, note: 'Lets go of his senses: far stronger blows, only his foe\'s aura keeps its colour' },
  // window: parry window; gap: damage while the foe is attacking; also slips the first blow that would land
  clareza: { name: 'Clareza', icon: 'eye', cost: 30, time: 12, clip: 'sense', at: .42, end: .6, window: 1.5, gap: 1.35, note: 'Reads his foe: easier parries, stronger counters, slips the first blow by itself' },

  // ---- Mikhail ----
  corrente: { name: 'Corrente de Vento', icon: 'gust', cost: 20, note: 'A spin that throws a whirlwind, carrying him away',
    art: { special: 1, clip: 'gale', reach: 0, cancel: .72, hits: [], ev: [[.34, gale]] } },
  tentaculo: { name: 'Tentáculo de Vento', icon: 'whip', cost: 25, note: 'Three lashes of wind up to 4 metres away',
    art: { special: 1, clip: 'whip', reach: 1.4, cancel: 1.04, hits: [.32, .56, .84].map((t, i) => ({ t, dmg: 38 + i * 8, post: 6, react: i < 2 ? 'light' : 'break', heavy: i > 1, range: 4.2 })),
      ev: [.3, .54, .82].map((t, i) => [t, (P, g, B, f) => { const c = P.at(1.1 + i * .15); for (let q = 0; q < 4; q++) f.arc({ ...P.pal, style: q % 2 ? 2 : 0 }, c.clone().setY(c.y - q * .1), P.yaw, [.28, -.4, 1][i] + q * .05, 4.6 - q * .45, .4 + q * .06, i % 2 ? -1 : 1); const e = P.at(1.2).addScaledVector(yawDir(P.yaw), 2.6); f.ring(P.pal.a, e, .2, 1.8, .3, { up: true, face: yawDir(P.yaw), w: .2 }); f.sparks(e, P.pal.a, 12, 9); g.audio.noise(.3, .35, 700, 3600, { Q: 2 }); g.shake(.14); }]) } },
  wakazeG: { name: 'Wakaze: Estilo Criogênico', icon: 'frost', cost: 45, note: 'A freezing sphere lobbed high: it bursts over him, shatters and slows',
    art: { special: 1, clip: 'lob', reach: 0, cancel: .8, pal: ICE, hits: [], tick: (P, k, f) => { if (k > .06 && k < .46) { P.prop ||= f.orb(P.pal); P.prop.set(hand(P), .2 + k, 1); if (Math.random() < .3) f.glass(hand(P), ICE, 1, 2); } else P.dropProp(); }, ev: [[.02, (P, g) => g.audio.noise(.6, .3, 400, 2800, { Q: 1.2, a: .3 })], [.46, lob]] } },
  canhao: { name: 'Canhão de Aura', icon: 'shotorb', cost: 35, note: 'A sphere of energy fired from afar',
    art: { special: 1, clip: 'shot', reach: 0, cancel: .74, hits: [], tick: (P, k, f) => { if (k < .4) { P.prop ||= f.orb(P.pal); P.prop.set(hand(P), .2 + k * 1.8, 1); } else P.dropProp(); },
      ev: [[.4, (P, g, B, f) => { const d = yawDir(P.yaw), p = hand(P).addScaledVector(d, .5), o = f.orb(P.pal); let t = 0; f.ring(P.pal.a, p, .2, 2.6, .3, { up: true, face: d, w: .2 }); g.audio.wave(); g.audio.boom(.5); g.shake(.25); P.vel.addScaledVector(d, -5);
        g.addHaz({ friendly: 1, step: dt => { t += dt; const w = B.pos.clone().sub(p).setY(0).normalize(); d.lerp(w, 2 * dt).normalize(); p.addScaledVector(d, 23 * dt); p.y = 1.2; o.set(p, 1.05, 1); if (Math.random() < .3) f.speedLines(p, d, P.pal.a, 1); if (B.hittable && Math.hypot(B.pos.x - p.x, B.pos.z - p.z) < 1.4) { f.burst(p, P.pal, 1.9); f.ring(P.pal.a, p, .3, 4.4, .4, { up: true, face: d, w: .2 }); f.dustRing(p.clone().setY(0), 3); g.audio.boom(1); g.impact(.4, P.pal.hot); P.strike(130, 14, { heavy: 1, range: 99, hs: .1 }); B.react('break', d); return false; } return t < 1.6 && Math.hypot(p.x, p.z) < g.arenaR; }, end: () => o.end() }); }]] } },
  canhaoG: { name: 'Canhão de Aura Gélido', icon: 'ray', cost: 60, note: 'Leaps and drags a freezing ray along the floor',
    art: { special: 1, clip: 'skyRay', reach: 0, cancel: 1.18, pal: ICE, inv: [.2, .9], lift: 1, step: leap, tick: rake, hits: [],
      ev: [[0, (P) => { P.swept = 0; P.iced = 0; }], [.14, (P, g, B, f) => { f.dustRing(P.pos, 3); g.audio.dodge(1); }], [.46, (P, g, B, f) => { f.ring(ICE.a, hand(P), .2, 3, .3, { up: true, face: yawDir(P.yaw), w: .2 }); g.audio.boom(1.1); g.audio.noise(.5, .35, 3000, 600, { Q: 2 }); g.shake(.5); lights.flash(hand(P), ICE.a, 18, .6, 2); }]] } },
  // One use per fight. miss: of the blows that would land, one in this many goes wide, the first included. late: seconds the foe waits when the wind reorders the turns
  // swap: seconds between partners while it blows, and each call trades places with him. inv: untouchable while the wind gathers
  alice: { name: 'Alice', icon: 'alice', form: 'prateada', once: 1, cost: 50, time: 12, clip: 'alice', at: .56, end: .92, inv: .95, miss: 2, late: 2, swap: 4, note: 'Once per fight. For 12 s every other blow misses him, partners return fast and trade places with him; the foe loses his turn' },
  // wind: damage of the tornado that rides along with the foe
  tornado: { name: 'Soco de Tornado', icon: 'cyclone', form: 'prateada', cost: 20, cool: 6, wind: 35, note: 'A corkscrew dash into one punch: the tornado carries him across the arena',
    art: { special: 1, clip: 'cyclone', reach: 0, cancel: .86, bare: 1, inv: [.28, .52], rushIn: [.30, .47, 40, 1.35], hits: [{ t: .48, dmg: 130, post: 18, react: 'blast', heavy: 1, range: 8, line: 1.6, hs: .17, speed: 34, force: 1 }], tick: coil,
      ev: [[0, (P, g) => { g.audio.noise(.5, .4, 260, 3200, { Q: 1.4, a: .42 }); g.audio.tone(140, 620, .45, .16, 'sawtooth', { a: .3 }); }], [.30, (P, g, B, f) => { const d = yawDir(P.yaw), c = P.chest(); f.gyre(GALE, c.clone().addScaledVector(d, -.6), d, 1.1, 3.4, .26); f.speedLines(c, d.clone().negate(), P.pal.a, 14); f.dustRing(P.pos, 2.8); f.crack(P.pos, 1.5, 3, P.pal.b); g.audio.dodge(1); g.fov(6); }], [.475, cyclone]] } },
  // r: size of the field, which stays where it was opened. ward: damage taken from a foe inside; lift: how much higher he is thrown
  dente: { name: 'Campo de Dente-de-Leão', icon: 'field', cost: 40, time: 12, clip: 'plant', at: .4, end: .66, r: 5.5, ward: .75, lift: 1.42, note: 'A field of wind: foes inside hit softer and always fly, twice as high' },
};
