// Moments that belong to both fighters: combo counter, chase window, clash of powers, fast exchange, ultimates and partner assists.
import { MUNDO, mundoDe } from '../vfx/tinta.js'; import { V, clamp, damp, lerp, rand, pick, yawDir, smooth } from '../core/math.js';
import { TUNE, HEROES } from './tuning.js';
import { rate, might, struggle } from './struggle.js';
import { RULES as R } from './arts.js';
import { Animator } from '../anim/pose.js';
import { playerClips, stanceOf, styleOf } from '../anim/playerClips.js';
import { PAL, lights } from '../vfx/vfx.js';
import { fighter, dress } from '../characters/roster.js'; import { ITEMS, fightingAs } from './gear.js'; import { SKILLS } from './skillset.js';
const FINISHERS = new Set(['brk', 'launch', 'sweep', 'blast', 'storm', 'finale']);
const GRADES = [[900, 'Atemporal'], [620, 'Lendário'], [400, 'Selvagem'], [240, 'Feroz'], [120, 'Limpo']], flat = v => v.setY(0).normalize();
export class Combo {
  constructor(g) { this.g = g; this.reset(); this.best = 0; }
  reset() { this.n = 0; this.dmg = 0; this.t = 0; }
  /** long strings hit softer, so length is style and not a shortcut */
  get scale() { return Math.max(R.combo.least, 1 - Math.max(0, this.n - R.combo.scaleFrom) * R.combo.scaleBy); }
  hit(d) { this.n++; this.dmg += d; this.t = R.combo.keep; this.best = Math.max(this.best, this.n); }
  get grade() { return GRADES.find(q => this.dmg >= q[0])?.[1] || ''; }
  step(dt) { if (this.n && !this.g.cine && (this.t -= dt) <= 0) { if (this.n >= 5 && this.grade) this.g.hud.grade(this.n, Math.round(this.dmg), this.grade); this.reset(); } }
}
export class Duel {
  constructor(g) { this.g = g; this.cool = {}; this.reset(); }
  reset() { this.hold = null; this.window = null; this.c?.end?.(); this.c = null; this.r = null; this.b = null; this.up = null; this.stood = false; this.g.fx?.veil?.end(); if (this.u) { this.u.S?.end?.(); this.g.cine = false; this.g.hud.cine(false); } this.u = null; if (this.g.boss) this.g.boss.floor = false; this.p?.end(); this.p = null; this.cool = { clash: 4, rush: 8, lock: 6, a0: 0, a1: 0 }; }
  get partners() { return this.g.reserve; }
  // ---- chase ----
  open(n) { if (n < 3) this.window = { n, t: 0, max: R.chase.window[n] }; } shut() { this.window = null; }

  step(dt) {
    const g = this.g, P = g.player, B = g.boss; for (const k in this.cool) this.cool[k] = Math.max(0, this.cool[k] - dt); g.combo.step(dt); this.holding(dt);
    if (this.window) { this.window.t += dt; if (this.window.t > this.window.max || B.st !== 'blown') this.shut(); }
    if (g.over) { if (this.c) this.endClash(0, 1); this.r = null; if (this.b) this.endLock(0, 1); this.up = null; }
    if (this.up) return this.riseStep(dt); if (this.b) this.lockStep(dt);
    if (this.c) this.clashStep(dt); if (this.r) this.rushStep(dt); if (this.u) this.ultStep(dt); if (this.p) this.p.step(dt);
    if (!this.c && !this.r && !this.b && !this.u && !g.cine && !g.over && this.cool.clash <= 0) this.meet(P, B);
  }
  /** button presses while the two are locked together */
  keys(I) { if (this.c) { for (const a of ['light', 'heavy', 'skill']) if (I.buffered(a, .12)) { I.consume(a); this.c.k += R.clash.press; this.c.kick = 1; this.c.n++; this.g.player.an.impulse(-40, rand(-20, 20), 0); this.g.boss.an.impulse(30, rand(-20, 20), 0); this.g.input.rumble(.3, .4, 60); this.g.audio.tone(150 + 260 * this.c.k, 110 + 200 * this.c.k, .08, .08, 'triangle'); } } else if (this.b) { for (const a of ['light', 'heavy']) if (I.buffered(a, .12)) { I.consume(a); this.shove(); break; } } else if (this.r) { for (const a of ['light', 'heavy', 'parry', 'dodge']) if (I.buffered(a, .12)) { I.consume(a); this.beat(a === this.r.key); break; } } return false; }

  // ---- clash of powers ----
  meet(P, B) {
    const A = P.art, sp = P.st === 'beam' ? P.ray.f > 0 && P.ray.f < .15 : P.st === 'skill' ? P.t > .2 && P.t < .34 : P.st === 'art' && A?.special && P.t * P.artRate > (A.hits[0]?.t ?? .36) - .12 && P.t * P.artRate < (A.hits[0]?.t ?? .36); if (!sp || B.C.big || B.st !== 'attack' || !B.atk || B.inv) return;
    const next = [...B.atk.hits, ...(B.atk.proj || []), ...(B.atk.fan ? [B.atk.fan] : [])].map(h => h.t - B.at).find(t => t > -.05 && t < .5); if (next === undefined || P.pos.distanceTo(B.pos) > 11) return; this.startClash();
  }
  startClash() {
    const g = this.g, P = g.player, B = g.boss, f = g.fx, d = P.toBoss(), m = P.pos.clone().lerp(B.pos, .5), r = Math.hypot(m.x, m.z), L = g.arenaR - 5; if (r > L) m.multiplyScalar(L / r); g.clearHazards(); B.seize('clash', 'push'); P.set('clash', 'brace'); P.pending = null; P.trail.clear();
    this.c = { k: .5, t: 0, d, m, kick: 0, n: 0, clock: 0, surge: 0, next: rand(...TUNE.clash.surge.every), rate: rate(g, TUNE.clash.rate, TUNE.clash.top), a: f.ray(P.pal), b: f.ray(B.pal), o: f.orb(P.pal), q: f.orb(B.pal), end() { for (const x of [this.a, this.b, this.o, this.q]) x.end(); } }; this.cool.clash = R.clash.cool; g.hud.call('Choque de poderes', '#ffffff'); g.impact(.8, '#ffffff'); g.shake(.5); g.audio.boom(.9); g.audio.wave(); g.fov(8);
  }
  clashStep(dt) {
    const g = this.g, P = g.player, B = g.boss, C = this.c, f = g.fx; C.t += dt; const X = TUNE.clash, U = X.surge; if ((C.clock += dt) > C.next) { C.clock = 0; C.next = rand(...U.every); C.surge = U.for; g.shake(.3); g.audio.boom(.45); g.input.rumble(.8, .4, 200); B.an.impulse(90, rand(-30, 30), 0); P.an.impulse(-60, 0, 0); f.crack(P.pos, 1.6, 4, B.pal.a); f.ring(B.pal.a, B.pos.clone().setY(1.2 + B.alt), .4, 3.4, .3, { up: true, face: C.d, w: .14 }); }
    const duty = U.for / ((U.every[0] + U.every[1]) / 2 + U.for), lunge = C.surge > 0 ? U.push : 1; C.surge = Math.max(0, C.surge - dt); // his lunges are counted in the average, so the rate asked stays the rate
    C.k -= R.clash.press * Math.min(X.top, C.rate + X.stage * B.stage) * (lunge / (1 + (U.push - 1) * duty) + X.creep * C.t) * dt;
    for (const [at, q] of [[.68, B], [.86, B], [.32, P], [.14, P]]) if (at > .5 ? C.k >= at : C.k <= at) { const key = 'm' + at; if (!C[key]) { C[key] = 1; f.crack(q.pos, 2.6, 5, (q === B ? P : B).pal.a); f.chunks(q.pos, 14, 8); g.audio.break_(); g.shake(.35); q.an.impulse(-80, 0, 0); } } g.fov(-5 * Math.abs(C.k - .5) * 2); C.kick = damp(C.kick, 0, 9, dt); const h = 3.6;
    P.pos.x = damp(P.pos.x, C.m.x - C.d.x * h, 9, dt); P.pos.z = damp(P.pos.z, C.m.z - C.d.z * h, 9, dt); B.pos.x = damp(B.pos.x, C.m.x + C.d.x * h, 9, dt); B.pos.z = damp(B.pos.z, C.m.z + C.d.z * h, 9, dt); P.yaw = Math.atan2(C.d.x, C.d.z); B.yaw = P.yaw + Math.PI; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0);
    const a = P.tip().lerp(P.chest(), .25), b = B.mounted ? B.beast.at('head') : B.C.blade ? B.handPos({ hand: 'R' }) : B.rig.world('haR').lerp(B.rig.world('haL'), .5), x = V().lerpVectors(a, b, clamp(.12 + C.k * .76)); C.a.set(a, x, .30 + C.kick * .12, 1); C.b.set(b, x, .34, 1); const s = 1.0 + Math.sin(C.t * 50) * .08 + C.kick * .25; C.o.set(x.clone().addScaledVector(C.d, -.18), s, 1); C.q.set(x.clone().addScaledVector(C.d, .18), s * .9, 1);
    if (Math.random() < .5) f.sparks(x, Math.random() < .5 ? P.pal.a : B.pal.a, 3, 11, { life: .4 }); if (Math.random() < .1) { f.ring(Math.random() < .5 ? P.pal.a : B.pal.a, x, .3, 3, .3, { up: true, face: C.d, w: .12 }); f.chunks(C.m, 2, 6); } g.shake(.045); lights.flash(x, '#ffffff', 6, .1, 1.2);
    if (C.k >= 1 || C.k <= 0 || C.t > R.clash.time) this.endClash(C.k > .5);
  }
  endClash(win, quiet) {
    const g = this.g, P = g.player, B = g.boss, C = this.c, f = g.fx; C.end(); this.c = null; if (!quiet) g.hud.ink.verdict(win ? P.pal.a : B.pal.a); const p = (win ? B : P).rig.world('chest'); if (B.st === 'clash') B.st = 'idle', B.t = 0, B.an.stop(.1), B.wait = .8; if (P.st === 'clash') P.toMove(); if (quiet) return;
    f.burst(p, win ? P.pal : B.pal, 2.4); f.crack(win ? B.pos : P.pos, 4, 5, win ? P.pal.a : B.pal.a); f.chunks(win ? B.pos : P.pos, 26, 11); f.dustRing(win ? B.pos : P.pos, 4); for (let i = 0; i < 3; i++) f.ring(win ? P.pal.a : B.pal.a, p, .4, 5 + i * 2, .4 + i * .1, { up: true, face: C.d, w: .16 }); g.audio.boom(1.3); g.shake(.8); g.hitstop(.14); g.impact(1, win ? P.pal.hot : B.pal.hot, p);
    if (win) { g.hud.call('Sobrepujado', P.pal.a); g.combo.hit(R.clash.win); B.damage(R.clash.win, 20, { heavy: 1 }); if (B.react('blast', C.d, { force: 1, speed: 24 })) this.open(0); } else { P.inv = 0; P.takeHit({ dmg: R.clash.lose, heavy: 1, src: B.pos.clone() }); }
  }

  // ---- blade lock ----
  /** called when a heavy blow of the hero lands in the same instant as one of the boss: steel holds steel */
  lock() {
    const g = this.g, P = g.player, B = g.boss, X = TUNE.lock; if (this.cool.lock > 0 || this.u || this.c || this.r || this.b || g.cine || g.over || B.huge || B.C.big || B.C.beast || B.mounted || B.st !== 'attack' || !B.atk || B.inv || P.alt > .15) return false; const h = B.atk.hits.find((h, i) => h.kind === 'p' && !B.fired.has('h' + i)); if (!h || Math.abs(h.t - B.at) > X.meet) return false;
    const d = P.toBoss(), m = P.pos.clone().lerp(B.pos, .5), r = Math.hypot(m.x, m.z), L = g.arenaR - 3; if (r > L && !g.arena.track) m.multiplyScalar(L / r); const clip = B.C.clips[B.aid];
    g.clearHazards(); B.seize('clash', 'push'); if (clip) B.an.play(clip, { t: Math.max(0, h.t - .04), blend: .05 }); P.set('clash', 'parry', { t: .12, hits: [] }); P.pending = null; P.trail.clear(); this.cool.lock = X.cool;
    const M = might(g); this.b = { k: .5, t: 0, d, m, u: 0, used: false, n: 0, hit: 0, good: true, might: M, period: X.pulse / (1 + (M - 1) * .6) };
    const p = m.clone().setY(1.35); g.hud.call('Trava de lâminas', '#ffffff'); g.impact(.8, '#ffffff', p); g.hitstop(.14); g.audio.parry(1); g.audio.glass(.5); g.fx.star(p, '#ffffff', 2.8, .2, 3); g.fx.sparks(p, '#ffd9a0', 36, 13); g.shake(.45); g.input.flush(); return true;
  }
  shove() {
    const b = this.b, g = this.g, X = TUNE.lock; if (!b || b.t < .3) return; const ok = !b.used && b.u >= X.from && b.u <= X.to + (g.diff.dmg < 1 ? .1 : 0); b.used = true; b.n++; b.good = ok; b.k += ok ? X.push : -X.miss;
    const P = g.player, B = g.boss, p = b.m.clone().setY(1.35), f = g.fx; (ok ? B : P).an.impulse(-90, rand(-40, 40), 0);
    if (ok) { f.sparks(p, '#ffd9a0', 30, 14); f.sparks(p, P.pal.a, 14, 10); f.ring('#ffffff', p, .2, 2.2, .24, { up: true, face: b.d, w: .12 }); lights.flash(p, P.pal.a, 14, .25, 1.4); g.audio.parry(0); g.audio.tone(200 + 320 * b.k, 150 + 260 * b.k, .1, .12, 'triangle'); g.shake(.3); g.hitstop(.05); g.input.rumble(.7, .5, 110); b.m.addScaledVector(b.d, .12); }
    else { g.audio.guard(); g.audio.tone(120, 80, .14, .12, 'sawtooth'); g.shake(.12); g.input.rumble(.2, .6, 90); b.m.addScaledVector(b.d, -.08); }
    g.hud.ink.hit(ok, ok ? P.pal.a : B.pal.a, .81);
  }
  lockStep(dt) {
    const g = this.g, P = g.player, B = g.boss, b = this.b, X = TUNE.lock; if (P.st !== 'clash' || B.st !== 'clash') return this.endLock(0, 1);
    b.t += dt; b.u += dt / b.period; if (b.u > X.to) { b.u -= X.to; b.used = false; }
    b.k -= X.drift * b.might * (g.diff.dmg > 1 ? 1.3 : g.diff.dmg < 1 ? .6 : 1) * dt;
    P.pos.x = damp(P.pos.x, b.m.x - b.d.x * .9, 12, dt); P.pos.z = damp(P.pos.z, b.m.z - b.d.z * .9, 12, dt); B.pos.x = damp(B.pos.x, b.m.x + b.d.x * .9, 12, dt); B.pos.z = damp(B.pos.z, b.m.z + b.d.z * .9, 12, dt); P.yaw = Math.atan2(b.d.x, b.d.z); B.yaw = P.yaw + Math.PI; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); P.an.rate = 0; B.an.rate = 0;
    if (Math.random() < dt * 26) g.fx.sparks(P.tip().lerp(b.m.clone().setY(1.35), .6), '#ffd9a0', 2, 7, { life: .25, s: .035 }); g.shake(dt * .8); g.fov(-6);
    if (b.k >= 1 || b.k <= 0 || b.t > X.time) this.endLock(b.k > .5);
  }
  endLock(win, quiet) {
    const g = this.g, P = g.player, B = g.boss, b = this.b, X = TUNE.lock, f = g.fx; this.b = null; P.an.rate = 1; B.an.rate = 1; if (B.st === 'clash') { B.st = 'idle'; B.t = 0; B.an.stop(.1); B.wait = .9; } if (P.st === 'clash') P.toMove(); if (quiet) return;
    const p = b.m.clone().setY(1.35); g.hud.ink.verdict(win ? P.pal.a : B.pal.a); f.star(p, '#ffffff', 3.6, .25, 3); f.sparks(p, '#ffd9a0', 50, 16); f.dustRing(b.m, 3); g.audio.boom(1); g.audio.glass(.9); g.shake(.6); g.hitstop(.16); g.impact(.9, win ? P.pal.hot : B.pal.hot, p);
    if (win) { g.hud.call('Guarda aberta', P.pal.a); g.combo.hit(X.dmg); P.riposteT = TUNE.parry.riposteWindow; B.vel.copy(b.d).multiplyScalar(8); B.posture += X.posture; B.damage(X.dmg, 0, { heavy: 1 }); if (B.st !== 'idle') return; if (B.posture >= 100) B.breakGuard(); else { B.set('recoil', 'recoil'); } }
    else { P.inv = 0; P.takeHit({ dmg: X.lose, heavy: 1, src: B.pos.clone() }); }
  }

  // ---- getting up ----
  /** once a fight, where he fell of a blow and not off something */
  canRise() { const g = this.g, P = g.player; return !this.stood && !this.u && g.state === 'fight' && !g.over && !g.cine && !g.arena.track && !g.task?.noRise && P.alt < .3; }
  rise() {
    const g = this.g, P = g.player; this.stood = true; if (this.c) this.endClash(0, 1); if (this.b) this.endLock(0, 1); this.r = null; this.shut(); this.p?.end(); this.p = null; this.hold = null; this.up = { t: 0, k: 0 }; P.set('downed', 'die'); P.hp = 0; P.vel.set(0, 0, 0); P.pending = null; P.combo = 0; P.alt = P.valt = 0; P.inv = 99; g.combo.reset(); g.clearHazards(); g.input.flush();
    g.slow(.3, .8); g.shake(.5); g.audio.heartbeat(); g.hud.call('Levante-se', '#ff9a8a');
  }
  riseStep(dt) {
    const g = this.g, P = g.player, B = g.boss, U = this.up, X = TUNE.rise; if (P.st === 'dead' || P.st === 'move') P.set('downed', 'die'); P.inv = 99; P.vel.set(0, 0, 0); U.t += dt; B.wait = Math.max(B.wait, B.t + .8); if (B.st === 'attack') B.recover(.8);
    if ((U.beat = (U.beat || 0) - dt) < 0) { U.beat = .9 - .4 * U.k; g.audio.heartbeat(); }
    g.post.fx.red = Math.max(g.post.fx.red, .55 * (1 - U.k));
    if (U.t < X.wait) { g.input.flush(); return; }
    U.k = struggle(g, U.k, dt, { t: U.t - X.wait, T: X.time, slip: X.slip }); g.struggle.label = 'Levante-se'; g.struggle.down = true;
    if (U.k >= 1) { this.up = null; P.hp = P.hpGhost = Math.round(P.maxHp * X.hp); P.toMove(); P.inv = X.safe; const c = P.chest(); g.fx.sparks(c, P.pal.a, 18, 7); g.fx.ring(P.pal.a, P.pos, .4, 6, .5, { w: .2 }); g.fx.dustRing(P.pos, 2.4); g.audio.boom(.9); g.impact(.4, P.pal.hot, c); g.shake(.6); g.hud.call('De pé', P.pal.a); if (!B.huge && B.dist() < 5) B.vel.copy(P.toBoss()).multiplyScalar(9); P.fig.flash(P.pal.a, .35, 8); }
    else if (U.t - X.wait > X.time) { this.up = null; P.set('dead', 'die'); g.onDeath(); }
  }

  // ---- fast exchange ----
  /** called when a blow of the hero lands in the same instant as one of the boss */
  trade() { const g = this.g, P = g.player, B = g.boss; if (this.cool.rush > 0 || this.u || this.c || this.r || g.cine || g.over || B.huge || B.st !== 'attack' || !B.atk || B.inv) return false; const h = B.atk.hits.find((h, i) => h.kind === 'p' && !B.fired.has('h' + i)); if (!h || Math.abs(h.t - B.at) > .15) return false;
    g.clearHazards(); B.seize('rush', 'push'); P.set('rush', 'l1'); P.pending = null; this.cool.rush = R.rush.cool; this.r = { i: -1, t: 0, max: 1, key: null, gap: .3, perfect: 0, m: P.pos.clone().lerp(B.pos, .5) }; g.hud.call('Troca de golpes', '#ffffff'); g.impact(.7, '#ffffff'); g.audio.parry(1); g.fov(6); this.flash(); return true; }
  flash() { // both are somewhere else before the sound arrives
    const g = this.g, P = g.player, B = g.boss, f = g.fx, r = this.r; for (const q of [P, B]) { q.fig.ghost(q.pal.a, .35); f.speedLines(q.rig.world('chest'), V(rand(-1, 1), .2, rand(-1, 1)).normalize(), q.pal.a, 8); } const a = rand(6.28), T = g.arena.track, L = T ? 0 : g.arenaR - 6; /* open ground: they stay where they are */ if (T) r.m.copy(P.pos); else r.m.set(Math.sin(a) * rand(1, L), 0, Math.cos(a) * rand(1, L)).lerp(P.pos, .35); const y = rand(6.28), d = yawDir(y); P.pos.copy(r.m).addScaledVector(d, -.95); B.pos.copy(r.m).addScaledVector(d, .95); P.yaw = y; B.yaw = y + Math.PI; P.alt = B.alt = r.i % 2 === 1 ? rand(.8, 2) : 0; P.valt = B.valt = 0; P.trail.clear(); B.trail?.clear();
    r.n = (r.n || 0) + 1; const l = ['l1', 'l3', 'l2', 'heavy', 'l4'][(r.n - 1) % 5]; P.an.play(P.clips[l] || P.clips.l1, { t: l === 'heavy' ? Math.max(0, P.H.heavy[1] - .1) : .06, rate: 1, blend: .03 });
    const V_ = [[1, 4.6, 1.3, -.2, 48], [-1, 3.4, .55, .9, 46], [1, 5.6, 2.6, -1.1, 46], [-1, 3.0, 1.45, -1.6, 40], [1, 3.8, .4, 1.4, 52]][(r.n - 1) % 5]; r.view = { side: V_[0], far: V_[1], high: V_[2], along: V_[3], fov: V_[4] }; const A = B.C.attacks, id = ['combo', 'jab3'].find(k => A[k]) || Object.keys(A).find(k => A[k].hits.length && B.C.clips[k]), h = A[id].hits[0].t; B.an.play(B.C.clips[id], { t: h - .1, blend: .03 }); const p = r.m.clone().setY(1.35 + P.alt); f.star(p, '#ffffff', 2.6, .16, 3); f.sparks(p, P.pal.a, 16, 12); f.sparks(p, B.pal.a, 16, 12); f.ring('#ffffff', p, .2, 3, .26, { up: true, face: d, w: .12 }); lights.flash(p, '#ffffff', 12, .25, 1.4); g.audio.guard(); g.audio.hit(1, P.el); g.shake(.25); g.hitstop(.05);
  }
  rushStep(dt) {
    const g = this.g, P = g.player, B = g.boss, r = this.r; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); if (r.gap > 0) { r.gap -= dt; if (r.gap <= 0) { r.i++; if (r.i >= R.rush.windows.length) return this.endRush(1); r.key = pick(['light', 'heavy', 'parry', 'dodge'].filter(k => k !== r.key)); r.t = 0; r.max = R.rush.windows[r.i] * (g.diff.dmg < 1 ? 1.35 : 1); } return; } r.t += dt; if (r.t > r.max) { g.hud.ink.hit(false); this.endRush(0); }
    P.an.rate = r.gap > 0 ? 1 : .12; B.an.rate = r.gap > 0 ? 1 : .12;
  }
  beat(ok) { const r = this.r; if (!r || r.gap > 0 || !r.key) return; this.g.hud.ink.hit(ok); if (!ok) return this.endRush(0); if (r.t > r.max * R.rush.late) { r.perfect++; this.g.hud.call('Perfeito', this.g.player.pal.a, 1); this.g.audio.parry(1); this.g.hitstop(.08); this.g.shake(.2); } r.gap = .16; this.g.combo.hit(0); this.flash(); }
  endRush(win) {
    const g = this.g, P = g.player, B = g.boss, f = g.fx, bonus = 1 + R.rush.bonus * (this.r?.perfect || 0); this.r = null; P.alt = B.alt = 0; if (B.st === 'rush') { B.st = 'idle'; B.t = 0; B.wait = .8; B.an.stop(.1); } if (P.st === 'rush') P.toMove(); const d = P.toBoss(), p = (win ? B : P).rig.world('chest'); f.burst(p, win ? P.pal : B.pal, 1.6); g.audio.boom(.8); g.shake(.5); g.hitstop(.12); g.impact(.9, win ? P.pal.hot : B.pal.hot, p);
    if (win) { P.set('art', 'blast', { t: .4 }); P.art = P.arts.blast; P.artRate = 1; P.fired = 1; P.evI = 0; P.cancelT = .3; g.hud.call('Lento demais', P.pal.a); g.combo.hit(R.rush.win * bonus); B.damage(R.rush.win * bonus, 18, { heavy: 1 }); if (B.react('blast', d, { force: 1, speed: 24 })) this.open(0); } else { P.inv = 0; P.takeHit({ dmg: R.rush.lose, heavy: 1, src: B.pos.clone() }); }
  }

  // ---- after-blows of an awakened finisher ----
  echo(P) { const g = this.g; let t = 0, n = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; if (t > .12 + n * .11) { const B = g.boss, p = B.hitPoint(P.pos), d = P.toBoss(); n++; if (B.hittable && P.pos.distanceTo(B.pos) < 7) { P.strike(15, 2, { range: 9, hs: .03 }); P.element(p, d, 1); if (P.el === 'Wind') g.fx.arc(P.pal, B.pos.clone().setY(1.2 + B.alt), rand(6), rand(-1.4, 1.4), 2.6, .25); if (P.el === 'Lightning') g.fx.bolt(p.clone().setY(9), p.clone().setY(.1), P.pal.a, .08, .2, .9); if (P.el === 'Corrosion') g.addPool(B.pos.clone(), 1.6, 3); } } return n < 3; } }); }

  // ---- partners ----
  /** a partner's button went down: let go and he strikes and leaves, hold and the player becomes him */
  press(i) { if (this.up || this.g.task?.call?.(i)) return; if (this.relay(i)) return; this.hold = { i, t: 0 }; }
  /** a partner's button in the middle of a finisher that landed: they change places and the newcomer carries the string on.
   *  It costs what a call costs. False: nothing of the sort now, the button does what it always did */
  relay(i) {
    const g = this.g, P = g.player, B = g.boss, id = this.partners[i], task = g.task;
    if (P.st !== 'art' || !FINISHERS.has(P.artId) || !P.artHit || !id || !g.figs[id] || this.cool['a' + i] > 0 || i === 1 && task?.guest || task?.sealed || task?.sc || task?.keys || g.over || g.cine || this.u || this.c || this.r || g.last?.on || B.st === 'held' || !B.hittable || P.alt > .15) return false;
    const chase = this.window, was = P.pos.clone(); this.p?.end(); this.p = null; P.fig.ghost(P.pal.a, .45); const wait = Object.fromEntries(this.partners.map((k, j) => [k, this.cool['a' + j] || 0])); g.swapTo(id); this.partners.forEach((k, j) => { this.cool['a' + j] = wait[k] || 0; }); this.cool['a' + i] = R.assist.cool;
    const Q = g.player, d = Q.toBoss(); g.fx.speedLines(Q.chest(), d, Q.pal.a, 16); g.hud.call('Troca no combo', Q.pal.a, 1); g.impact(.5, Q.pal.hot);
    if (chase) { this.window = chase; Q.startChase(); } // sent flying: the newcomer meets him on the way
    else if (B.airborne) Q.startAir();
    else { if (!g.arena.track) { Q.pos.copy(B.pos).addScaledVector(d, -2.6).add(V(d.z, 0, -d.x).multiplyScalar(was.x * d.z - was.z * d.x > B.pos.x * d.z - B.pos.z * d.x ? -.9 : .9)); const r = Math.hypot(Q.pos.x, Q.pos.z), lim = g.arenaR - .7; if (r > lim) Q.pos.multiplyScalar(lim / r); } const to = Q.toBoss(); Q.yaw = Math.atan2(to.x, to.z); Q.startArt('relay', { ...Q.arts.run, clip: 'run', next: 2 }); }
    return true;
  }
  holding(dt) { const h = this.hold; if (!h) return; if (this.g.over || this.g.cine) this.hold = null; else if (!this.g.input.held('assist' + h.i)) { this.hold = null; this.assist(h.i); } else if ((h.t += dt) >= R.swap.hold) { this.hold = null; this.swap(h.i); } }
  /** why the two cannot change places now; empty when they can */
  stuck(i) {
    const g = this.g, P = g.player, id = this.partners[i], task = g.task; if (!id || !g.figs[id] || i === 1 && task?.guest) return 'Sem ninguém para trocar'; if (task?.sealed || task?.sc || task?.keys) return 'Aqui não'; if (this.cool.swap > 0) return 'Cedo demais para trocar';
    if (g.over || g.cine || this.u || this.c || this.r || g.last?.on || g.boss.st === 'held' || P.alt > .15 || !['move', 'attack', 'heavy', 'parry', 'dodge', 'charge', 'cdash'].includes(P.st)) return 'Agora não'; return '';
  }
  swap(i) { const g = this.g, why = this.stuck(i); if (why) { g.hud.call(why, '#d9cfc4', 1); g.audio.ui(2); return false; } this.shut(); this.p?.end(); this.p = null; const wait = Object.fromEntries(this.partners.map((id, j) => [id, this.cool['a' + j] || 0])); g.swapTo(this.partners[i]); this.partners.forEach((id, j) => { this.cool['a' + j] = wait[id] || 0; }); /* the wait is the hero's, wherever his medallion goes */ this.cool.swap = R.swap.cool; return true; }
  async assist(i) {
    if (this.g.task?.call?.(i)) return;
    const g = this.g, id = this.partners[i]; if (!id || this.p || this.loading || g.over || g.cine) return; if (this.cool['a' + i] > 0) { g.hud.call(HEROES[id].name + ' precisa de um instante', '#d9cfc4', 1); g.audio.ui(2); return; }
    this.loading = 1; let fig; try { fig = await fighter(id); } catch (e) { console.error(e); } this.loading = 0; if (!fig || g.state !== 'fight' || g.over || g.cine || this.p) return; const windy = g.player.on('alice'), was = windy && g.player.changePlaces(); this.cool['a' + i] = windy ? SKILLS.alice.swap : R.assist.cool; g.hud.cutin(id, HEROES[id].name, 1); this.p = new Partner(g, id, fig, () => { this.p = null; }, 0, was);
  }

  /** Soco da Dualidade: the other hero at his shoulder, step for step */
  pair(id, clip = 'dualPunch') { const g = this.g, fig = g.figs[id]; if (fig && !this.p) { g.hud.cutin(id, HEROES[id].name, 1); this.p = new Partner(g, id, fig, () => { this.p = null; }, clip); } }
  /** whoever stands beside the hero, drawn */
  render(dt) { this.p?.render(dt); for (const a of this.u?.S.actors || []) if (!a.gone) a.render(dt); }

  // ---- ultimate ----
  ult() {
    const g = this.g, P = g.player, B = g.boss, I = ITEMS[P.kit.ult]; if (I.with && !I.with.every(k => k === P.id || this.partners.includes(k) && g.figs[k])) { g.hud.call('Exige os três', '#d9cfc4', 1); g.audio.ui(2); return false; } if (!this.canUlt(R.ult.range)) return false; if (I.with) { this.p?.end(); this.p = null; } P.energy -= R.ult.cost; P.zen = 0; P.zenReady = false; return this.scene(B.C.ult || SCENES[P.kit.ult], ITEMS[P.kit.ult].name, 4.2); }
  /** Wakaze has connected: he is already face to face, so the scene starts where they stand */
  wakaze() { return this.scene(this.g.boss.C.ult || SCENES.wakaze, ITEMS[this.g.player.kit.ult].name, this.g.boss.mounted ? 3.3 : this.g.boss.C.big ? 2.0 : 1.28); }
  /** paid: the bar was already checked, stay silent */
  canUlt(range, paid) {
    const g = this.g, P = g.player, B = g.boss; if (!paid && P.energy < R.ult.cost) { g.hud.call('A aura precisa estar cheia', '#d9cfc4', 1); g.audio.ui(2); return false; }
    if (!paid && !P.zenReady) { g.hud.call(P.zen > 0 ? 'O Zênite ainda não encheu' : 'Segure carregar para encher o Zênite', '#d9cfc4', 1); g.audio.ui(2); return false; }
    if (this.u || this.c || this.r || g.cine || g.over || !B.hittable || ['phase', 'kneel', 'exec', 'execDown', 'yield', 'dying', 'depart', 'burst', 'roused'].includes(B.st) || P.pos.distanceTo(B.pos) > range) { if (!paid) g.hud.call('Longe demais', '#d9cfc4', 1); return false; } return true;
  }
  scene(make, name, gap) {
    const g = this.g, P = g.player, B = g.boss; g.clearHazards(); B.seize('scene', 'held'); B.floor = true; this.shut(); const r = Math.hypot(B.pos.x, B.pos.z); if (r > 8 && !g.arena.track) B.pos.multiplyScalar(8 / r); const d = P.toBoss(); P.pos.copy(B.pos).addScaledVector(d, -gap); P.alt = 0; P.vel.set(0, 0, 0); P.yaw = Math.atan2(d.x, d.z); B.yaw = P.yaw + Math.PI; P.pending = null; g.cine = true; P.set('ult'); P.riposteT = 0; g.input.flush(); g.shot = null; const pre = make === SCENES.wakaze ? .62 : .95; if (make !== SCENES.wakaze) P.an.play(P.clips.charge); g.fx.rush(P.pal);
    this.u = { t: -pre, pre, i: 0, d, side: V(d.z, 0, -d.x), S: make(this, g, P, B, d) }; this.u.last = this.u.S.big; g.hud.cine(true); g.hud.stroke(name, P.pal); g.audio.bell(); g.audio.ultimate(); g.impact(.6, P.pal.hot); return true;
  }
  ultStep(dt) { const u = this.u, S = u.S, g = this.g; u.t += dt; if (u.t < 0) { S.tick?.(0, 0); g.fx.storm(g.player.pal, .5); if (g.player.orb) return; if ((u.e = (u.e || 0) - dt) < 0) { u.e = .06; g.shake(.03); const c = g.player.chest(), q = rand(6.283); g.fx.add.emit({ p: c.clone().add(V(Math.sin(q), rand(-1, 1), Math.cos(q))), v: V(-Math.sin(q), 0, -Math.cos(q)).multiplyScalar(3), life: .3, s: .05, c: g.player.pal.a, pow: 2 }); } return; } if (g.fx.veil) { g.fx.veil.end(); g.shake(.2); } g.fx.storm(g.player.pal, .8); S.tick?.(u.t, dt); if (S.tap) this.seal(u, S.tap); while (u.i < S.ev.length && u.t >= S.ev[u.i][0]) { S.ev[u.i++][1](); if (!this.u) return; } if (u.t >= S.dur) this.ultEnd(); }
  /** share: fraction of the total damage */
  ultHit(share, hs = .03) { const g = this.g, P = g.player, B = g.boss; P.strike(R.ult.dmg * share, 0, { heavy: share > .1, range: 99, hs, raw: 1 }); }
  /** the last instant before the end: strike the button on the glint and the blow is a quarter heavier. Pressing early spoils it. from, to: seconds of the scene */
  seal(u, [from, to]) {
    if (u.sealed || u.t < from - .5) return; const g = this.g, P = g.player, I = g.input, hit = ['light', 'heavy', 'ult'].some(k => I.buffered(k, .05)); if (u.t < from) { if (hit) u.sealed = 1; return; }
    if (!u.cue) { u.cue = 1; g.hud.call('Agora', '#ffffff', 1); g.fx.glint(P.chest().setY(P.chest().y + .4), '#ffffff', 1.5); g.audio.tone(1500, 1900, .16, .16, 'triangle', { wet: .4 }); } if (u.t > to) { u.sealed = 1; return; }
    if (hit) { u.sealed = 1; u.more = R.ult.seal; const c = P.chest(); g.hud.call('Final perfeito', P.pal.a); g.fx.star(c, P.pal.a, 3, .2, 3); g.fx.ring('#ffffff', c, .3, 5, .4, { up: true, face: u.d, w: .14 }); g.audio.bell(); g.input.rumble(.8, 1, 160); }
  }
  ultFinal(share) { const g = this.g, P = g.player, B = g.boss; g.luz = 0; g.clarao(mundoDe(P.pal), .75, B.rig.world('chest')); B.floor = false; this.ultHit(share * (this.u.more || 1), .2); if (B.st === 'scene') { B.st = 'idle'; B.react('blast', this.u.d, { force: 1, speed: 17 }); } }
  ultEnd() { const g = this.g, P = g.player, B = g.boss; this.u = null; B.floor = false; g.cine = false; g.hud.cine(false); if (B.st === 'scene') { B.st = 'idle'; B.stand(.3); } if (P.st === 'ult') P.alt > .1 ? P.fall() : P.toMove(); P.inv = Math.max(P.inv, .4); g.input.flush(); }

  /** camera for the shared moments; null = the usual one */
  cam() {
    const g = this.g, P = g.player, B = g.boss; if (P.st === 'awaken') return P.awakenCam(); if (this.u) { const u = this.u; if (u.t < 0) { /* his eyes first */ const h = P.rig.world('head'), k = 1 + u.t / u.pre; return { pos: h.clone().addScaledVector(u.d, 1.05 - k * .25).addScaledVector(u.side, .5 - k * .28).add(V(0, .03, 0)), look: h.clone().add(V(0, .05, 0)), fov: 30, kp: 90 }; } const q = u.S.cam(u.t, u); if (q && u.last && u.t >= u.last) { /* the last blast is seen from afar */ const w = 1.12 + .5 * smooth(0, 1.1, u.t - u.last); q.pos.sub(q.look).multiplyScalar(w).add(q.look); q.pos.y = Math.max(.9, q.pos.y * (1 + .25 * (w - 1))); q.look.y += (w - 1) * 1.6; } if (q && B.C.big) { q.look.y += .8; q.pos.sub(q.look).multiplyScalar(1.5).add(q.look); q.pos.y = Math.max(.6, q.pos.y); } /* a giant needs more room in the frame */ return q; }
    if (this.c) { const C = this.c, s = V(C.d.z, 0, -C.d.x); return { pos: C.m.clone().addScaledVector(s, 7.4 - Math.min(1.4, C.t * .5)).addScaledVector(C.d, -.8).setY(1.5), look: C.m.clone().setY(1.35), fov: 52, kp: 7 }; }
    if (this.b) { const b = this.b, s = V(b.d.z, 0, -b.d.x); return { pos: b.m.clone().addScaledVector(s, 3.7 - Math.min(.5, b.t * .12)).addScaledVector(b.d, -.5).setY(1.25), look: b.m.clone().setY(1.25), fov: 44, kp: 14 }; }
    if (this.up) { const u = this.up, f = P.toBoss(), s = V(f.z, 0, -f.x); return { pos: P.pos.clone().addScaledVector(s, 2.6 - u.k * .5).addScaledVector(f, 1.6).setY(.55 + u.k * .5), look: P.pos.clone().setY(.45 + u.k * .65), fov: 46, kp: 8 }; }
    if (P.sighting) return P.aimCam();
    if (this.r) { const m = this.r.m, v = this.r.view || { side: 1, far: 4.6, high: 1.3, along: 0, fov: 48 }, d = B.pos.clone().sub(P.pos).setY(0).normalize(), s = V(d.z, 0, -d.x); return { pos: m.clone().addScaledVector(s, v.side * v.far).addScaledVector(d, v.along).setY(v.high + P.alt * .8), look: m.clone().setY(1.15 + P.alt), fov: v.fov, kp: 60 }; }
    if (P.st === 'air' || P.st === 'chase' || B.st === 'air' && P.canAir > 0) { const d = B.pos.clone().sub(P.pos).setY(0).normalize(), s = V(d.z, 0, -d.x), m = P.pos.clone().lerp(B.pos, .5); return { pos: m.clone().addScaledVector(s, 4.9).addScaledVector(d, -1.5).setY(1.0 + B.alt * .75), look: m.clone().setY(1.1 + (P.alt + B.alt) * .5), fov: 52, kp: 9 }; } return null;
  }
}
/** another hero drops in for one blow */
class Partner {
  constructor(g, id, fig, done, twin, from) {
    this.g = g; this.id = id; this.fig = fig; this.done = done; const H = fightingAs(id); this.mv = H.moves; this.el = H.element; this.pal = PAL[id]; this.clips = playerClips(this.mv, id); dress(fig, id); this.an = new Animator(stanceOf(id, this.mv), styleOf(id, this.mv)); this.an.weight = true; this.an.mass = TUNE.mass[this.mv] || 1; g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; this.t = 0; this.i = 0; this.alt = 0; this.pos = V(); this.yaw = 0; const P = g.player, B = g.boss, d = P.toBoss(), s = V(d.z, 0, -d.x).multiplyScalar(pick([-1, 1]));
    // a hero in his own right, only borrowed: same blow code, his colours, his weapon
    this.as = Object.create(P, { pal: { value: this.pal }, mv: { value: this.mv }, el: { value: this.el }, pos: { value: this.pos }, H: { value: H }, fig: { value: fig }, rig: { value: fig.rig }, yaw: { get: () => this.yaw, set: v => { this.yaw = v; } }, energy: { value: 0, writable: true }, buff: { value: {} }, surge: { value: 0 }, kit: { value: null }, wind: { value: 0 }, alt: { get: () => this.alt } });
    if (twin === 'act') { this.act = 1; this.puff(); return; } /* a scene moves him */
    if (twin) { this.twin = 1; this.follow(); this.an.play(this.clips[twin], { hits: [.5] }); this.puff(); g.audio.vanish(); return; }
    if (this.el === 'Lightning') { this.pos.copy(B.pos).addScaledVector(s, 5); this.hit = .34; this.an.play(this.clips.skill); } else if (this.el === 'Corrosion') { this.pos.copy(B.pos).addScaledVector(d, -1.7); this.alt = 6; this.hit = .42; this.an.play(this.clips.airSlam, { rate: .62 }); } else { this.pos.copy(B.pos).addScaledVector(d, -1.9).addScaledVector(s, .5); this.hit = .4; this.an.play(this.clips.launch, { rate: .65 }); /* the wind rises with the blow */ } if (from) { this.from = from; this.home = this.pos.clone(); this.pos.copy(from); } /* traded places: he starts where the hero stood */ this.face(); this.puff(); g.audio.vanish();
  }
  face() { const b = this.g.boss.pos; this.yaw = Math.atan2(b.x - this.pos.x, b.z - this.pos.z); } puff() { const f = this.g.fx; f.puff(this.pos.clone().setY(this.alt + .9), '#efe9df', 9, 1, 2, .6); f.ring(this.pal.a, this.pos.clone().setY(this.alt + 1), .3, 2, .26, { up: true, face: V(0, 0, 1), w: .2 }); }
  follow() { const P = this.g.player, d = yawDir(P.yaw); this.pos.copy(P.pos).add(V(d.z, 0, -d.x).multiplyScalar(.95)); this.yaw = P.yaw; }
  step(dt) {
    if (this.twin) { this.t += dt; if (this.t < .7) this.follow(); if (this.t > 1.15 || this.t < .45 && this.g.player.st !== 'art') this.end(); return; }
    this.t += dt; const g = this.g, B = g.boss, f = g.fx; if (this.from) { const u = clamp(this.t / (this.hit * .8)); this.pos.lerpVectors(this.from, this.home, u * u * (3 - 2 * u)); if (u >= 1) this.from = null; } if (this.t < this.hit) this.face(); if (this.el === 'Corrosion') this.alt = this.t < this.hit ? 6 * (1 - (this.t / this.hit) ** 2) : 0;
    if (!this.i && this.t >= this.hit) { this.i = 1; const d = this.as.toBoss(), q = this.as; if (this.el === 'Lightning') { const a = this.pos.clone().setY(1.2); this.fig.ghost(this.pal.a, .45); this.pos.copy(B.pos).addScaledVector(d, 3.2); for (let k = 0; k < 4; k++) f.bolt(a, this.pos.clone().setY(1.2), k ? this.pal.a : '#ffffff', k ? .05 : .11, .3, .5); g.audio.zap(1); } if (this.el === 'Corrosion') { f.crack(this.pos, 3, 5, this.pal.a); f.chunks(this.pos, 16, 9); g.addPool(B.pos.clone(), 2.6, 5); g.audio.boom(.9); } if (this.el === 'Wind') { f.tornado(this.pal, B.pos.clone(), 2.4, 5, .8); g.audio.noise(.6, .35, 400, 2600, { Q: 1 }); }
      if (q.strike(62, 12, { flat: 1, heavy: 1, range: 60, hs: .1, arc: { tilt: this.el === 'Corrosion' ? 1.5 : .1, life: .3 } })) B.react(this.el === 'Wind' ? 'launch' : 'break', d, {}); if (B.st === 'air') g.player.canAir = .9; g.impact(.4, this.pal.hot); }
    if (this.t > 1.15) this.end();
  }
  render(dt) { const r = this.fig.rig; r.pos.copy(this.pos); r.pos.y = this.alt; r.yaw = this.yaw; r.look = null; this.fig.act = true; this.fig.still = this.g.freeze > 0; this.fig.rdt = this.g.rdt; this.fig.u.uFace.value = 1; this.fig.update(dt, this.an.update(dt, 0, 0, 5)); }
  end() { if (this.gone) return; this.gone = 1; this.puff(); this.fig.group.visible = false; if (this.fig !== this.g.player.fig) this.g.scene.remove(this.fig.group); this.done(); }
}
/** the cutscenes: t is seconds since the start. Each returns events, a camera and the length. */
const rows = (n, t0, gap, fn) => Array.from({ length: n }, (_, i) => [t0 + i * gap, () => fn(i)]);
const SCENES = {
  // Ataque de Trio: three sides, three crossings, one flurry, one blow from all of them
  trio(D, g, P, B, d) {
    const f = g.fx, C = B.pos.clone(), s = V(d.z, 0, -d.x), mates = ITEMS.trio.with.filter(k => k !== P.id).map(id => new Partner(g, id, g.figs[id], () => { }, 'act'));
    const all = [P, ...mates], base = Math.atan2(-d.x, -d.z), pal = i => i ? mates[i - 1].pal : P.pal, yawTo = (a, p) => { a.yaw = Math.atan2(C.x - p.x, C.z - p.z); };
    const put = (i, a, r) => { const q = all[i]; q.pos.copy(C).addScaledVector(yawDir(a), r); yawTo(q, q.pos); }, play = (i, c, o) => all[i].an.play(all[i].clips[c], o);
    const circle = r => all.forEach((_, i) => put(i, base + i * 2.094, r)); circle(3.6); all.forEach((_, i) => play(i, 'charge'));
    const slash = (i, a, big) => { f.arc(pal(i), C.clone().setY(1 + i * .3), a, rand(-1.2, 1.2), big ? 4.2 : 2.8, big ? .44 : .3, i % 2 ? 1 : -1); f.sparks(C.clone().setY(1.2), pal(i).a, 14, 12); g.audio.swing(1); g.audio.hit(1); B.an.impulse(rand(-130, 130), rand(-130, 130)); };
    const ev = [[0, () => { for (let i = 0; i < 3; i++) { f.ring(pal(i).a, all[i].pos, 2.2, .3, .7, { w: .14 }); f.dustRing(all[i].pos, 1.6); } }],
      ...rows(3, .8, .4, i => { const a = base + i * 2.094, from = all[i].pos.clone().setY(1.1); play(i, ['l1', 'l2', 'l3'][i], { t: .1, blend: .02 }); put(i, a + Math.PI, 2.4); all[i].yaw += Math.PI; const to = all[i].pos.clone().setY(1.1); f.speedLines(from, to.clone().sub(from).normalize(), pal(i).a, 18); f.bolt(from, to, pal(i).a, .1, .3, .3); slash(i, a, 1); g.shake(.4); g.impact(.6, pal(i).hot); D.ultHit(.08); }),
      ...rows(8, 2.1, .12, n => { const i = n % 3, a = n * 2.4; put(i, a, 1.9); play(i, ['l1', 'l2', 'l3'][n % 3], { t: .12, blend: .01 }); slash(i, a); D.ultHit(.04); g.shake(.18); }),
      [3.15, () => { circle(3.4); all.forEach((_, i) => play(i, 'twinCut', { blend: .04 })); for (let i = 0; i < 3; i++) f.glint(all[i].pos.clone().setY(1.5), pal(i).a, 1.3); g.audio.tone(900, 2200, .5, .2, 'sine', { wet: .8 }); g.slow(.6, .4); }],
      [3.66, () => all.forEach((_, i) => put(i, base + i * 2.094, 1.5))],
      [3.72, () => { for (let i = 0; i < 3; i++) { const a = all[i].pos.clone().setY(1.3), b = C.clone().setY(1.3), r = f.ray(pal(i)); r.life(.5, k => r.set(a, b, .5 * (1 - k * k), 1)); slash(i, base + i * 2.094, 1); f.ring(pal(i).a, C, .5, 6 + i * 2.5, .55 + i * .08, { w: .2 }); f.bolt(C.clone().setY(13), C, pal(i).a, .18, .55, 1.3); } f.burst(C.clone().setY(1.3), P.pal, 2.8); f.crack(C, 6, 8, '#ffffff'); f.chunks(C, 30, 13); g.audio.boom(1.5); g.audio.thunder(1); g.shake(1); g.impact(1, '#ffffff'); g.fov(12); D.ultFinal(.44); }],
      [4.6, () => mates.forEach(a => a.end())]];
    return { ev, actors: mates, dur: 4.8, big: 3.72, tap: [3.3, 3.64], end: () => mates.forEach(a => a.end()), cam: t => { if (t < .78) return { pos: C.clone().addScaledVector(d, -7.4).addScaledVector(s, 2.2 - t).setY(2.2), look: C.clone().setY(1.1), fov: 52, kp: 40 }; if (t < 3.14) { const a = base + 1 + t * 1.2; return { pos: C.clone().add(V(Math.sin(a) * 6.4, 2, Math.cos(a) * 6.4)), look: C.clone().setY(1.2), fov: 50, kp: 26 }; } return { pos: C.clone().addScaledVector(d, -7.6).addScaledVector(s, 3.4).setY(t < 3.72 ? 1.3 : 2.6), look: C.clone().setY(1.3), fov: 52, kp: t < 3.72 ? 12 : 60 }; } };
  },
  // one breath, one step, and a hundred cuts nobody saw
  thousand(D, g, P, B, d) {
    const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(), show = v => { P.fig.group.visible = v; };
    const ev = [[0, () => P.an.play(P.clips.drawn)], [.35, () => { f.ring(P.pal.a, P.pos, 3, .3, .6, { w: .1 }); }],
      [1.05, () => { const a = P.chest(); for (let i = 0; i < 4; i++) P.fig.ghost(i % 2 ? P.pal.b : P.pal.a, .5); P.an.play(P.clips.skill, { t: .28, blend: .02 }); P.pos.copy(C).addScaledVector(d, 3); for (let i = 0; i < 5; i++) f.bolt(a, P.chest().copy(P.pos).setY(1.2), i ? P.pal.a : '#ffffff', i ? .06 : .16, .35, .5); g.audio.zap(1.3); g.clarao(MUNDO.tempestade, 1.65, null, 1); g.shake(.5); g.fov(10); D.ultHit(.05); }],
      ...rows(11, 1.32, .125, i => { const a = i * 2.4, q = yawDir(a); P.pos.copy(C).addScaledVector(q, 2.1); P.yaw = a + Math.PI; P.alt = i % 3 * .5; P.an.play(P.clips[['l1', 'l2', 'l3'][i % 3]], { t: .11, blend: .01 }); P.fig.ghost(P.pal.a, .3); f.arc(P.pal, C.clone().setY(1 + i % 3 * .35), a, rand(-1.3, 1.3), 2.8, .34, i % 2 ? 1 : -1); f.ring('#ffffff', C.clone().setY(1.2), .2, 2.6, .2, { up: true, face: q, w: .08 }); B.an.impulse(rand(-120, 120), rand(-120, 120)); D.ultHit(.028); g.shake(.16); if (i % 4 === 1) g.impact(.6, P.pal.hot); }),
      [2.8, () => { P.alt = 0; P.pos.copy(C).addScaledVector(d, 4); P.yaw = Math.atan2(d.x, d.z); P.an.play(P.clips.noto, { blend: .05 }); P.trail.clear(); g.slow(.6, .5); }], [3.7, () => { g.audio.tone(2400, 2300, .5, .22, 'sine', { wet: .9 }); f.glint(P.rig.world('haR'), '#ffffff', 1.2); }],
      [4.0, () => { for (let i = 0; i < 12; i++) f.arc(P.pal, C.clone().setY(rand(.6, 1.9)), rand(6), rand(-1.5, 1.5), 3.2, .5, pick([1, -1])); for (let i = 0; i < 9; i++) f.bolt(C.clone().setY(14).add(V(rand(-3, 3), 0, rand(-3, 3))), C.clone().add(V(rand(-1, 1), .1, rand(-1, 1))), i % 3 ? P.pal.a : '#ffffff', .16, .5, 1.2); f.crack(C, 5, 6, P.pal.a); f.burst(C.clone().setY(1.2), P.pal, 2.6); f.ring(P.pal.a, C, .5, 11, .6, { w: .2 }); f.chunks(C, 26, 12); g.audio.boom(1.4); g.audio.thunder(1); g.shake(1); g.impact(1, P.pal.hot); D.ultFinal(.64); }]];
    return { ev, dur: 5, big: 4, tap: [3.68, 3.98], cam: t => { const w = P.pos.clone(); if (t < 1.02) return { pos: w.addScaledVector(d, 1.5 - t * .25).addScaledVector(s, .95).setY(1.15), look: P.pos.clone().addScaledVector(s, -.05).setY(1.28), fov: 34, kp: 40 }; if (t < 2.78) { const a = 1.2 + t * 1.1; return { pos: C.clone().add(V(Math.sin(a) * 5.6, 1.5, Math.cos(a) * 5.6)), look: C.clone().setY(1.3), fov: 50, kp: 30 }; } if (t < 3.98) return { pos: P.pos.clone().addScaledVector(d, 2.5).addScaledVector(s, .9 - (t - 2.8) * .15).setY(1.2), look: P.pos.clone().setY(1.25).addScaledVector(d, -1), fov: 38, kp: 60 }; return { pos: C.clone().addScaledVector(s, 9).addScaledVector(d, 3).setY(2), look: C.clone().addScaledVector(d, 1.5).setY(1.7), fov: 54, kp: 60 }; } };
  },
  // Wakaze: the palm lands, the sphere grinds, and the gale carries him off. Its cold twin does the same with frost: less damage at the end, and he comes out of it frozen
  wakaze(D, g, P, B, d) {
    const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(), ride = B.huge, cold = ITEMS[P.kit.ult].cold, frost = (at, n, r) => { for (let i = 0; i < n; i++) { const q = i / n * 6.283 + rand(.3), e = at.clone().setY(0).add(V(Math.sin(q) * r, 0, Math.cos(q) * r)); f.pane(P.pal, e.clone().setY(rand(.6, 1.3)), q, rand(1.2, 2), .9); f.bolt(e, e.clone().setY(rand(1, 2.4)), P.pal.a, .1, .5, .15); } f.glass(at, P.pal, n * 4, 9); g.audio.glass(Math.min(1.4, .3 + n * .1)); }, O = P.orb || f.rasen(P.pal), home = V(); P.orb = O; let r = .3, want = .5, fly = 0, spin = 0, out = 0, hold = V();
    const heart = () => B.rig.world('chest'), ev = [
      [0, () => P.an.play(P.clips.waHit)], [.07, () => { g.clarao(mundoDe(P.pal), 1.6, P.palmL()); g.audio.boom(.6); g.audio.zap(.6); g.shake(.4); f.star(P.palmL(), P.pal.a, 2.6, .16, 3); D.ultHit(.06, .1); }],
      ...rows(13, .22, .115, i => { const p = P.palmL().addScaledVector(d, r * .6), a = i * 1.9; want = .42 + i * .022; for (let k = 0; k < 3; k++) { const q = a + k * 2.09, o = s.clone().multiplyScalar(Math.cos(q)).add(V(0, Math.sin(q), 0)); f.sparks(p.clone().addScaledVector(o, r), P.pal.a, 5, 12, { dir: o.applyAxisAngle(d, 1.4), spread: .35, life: .35 }); } f.ring(i % 2 ? '#ffffff' : P.pal.a, p, r, r + 1.5, .24, { up: true, face: d, w: .1 }); B.an.impulse(rand(-90, 90), rand(-60, 60)); if (cold && i % 3 === 0) frost(heart(), 2 + (i / 3 | 0), 1.1); if (i % 2) f.puff(P.pos, '#d9cbbd', 2, .4, 3, .3); g.audio.noise(.16, .2, 1200 + i * 160, 3000 + i * 200, { Q: 2 }); g.shake(.1); D.ultHit(.018); }),
      [1.78, () => { want = .26; g.slow(.45, .32); g.audio.noise(.6, .4, 300, 4200, { Q: 1, a: .4 }); f.speedLines(P.chest(), d, P.pal.a, 20); }],
      [2.12, () => { fly = ride ? 0 : 1; out = 1; want = 1.15; hold.copy(B.pos); P.an.play(P.clips.waHit, { t: .02 }); if (!ride) B.an.play(B.C.clips.blown || B.C.clips.air, { blend: .06 }); f.crack(P.pos, 3, 5, P.pal.a); f.dustRing(P.pos, 4); f.chunks(P.pos, 16, 9); for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : P.pal.a, P.palmL().addScaledVector(d, i * .9), .3, 2.2 + i * .5, .35 + i * .07, { up: true, face: d, w: .16 }); g.audio.boom(.9); g.audio.dodge(1); g.shake(.6); g.impact(.8, P.pal.hot); g.fov(9); D.ultHit(.1, .1); }],
      [2.92, () => { const p = heart(), q = p.clone().setY(0); fly = 0; want = 3.6; f.burst(p, P.pal, 2.8); f.crack(q, 6, 7, P.pal.a); if (cold) { frost(p, 12, 2.8); frost(p, 9, 4.6); } else f.tornado(P.pal, q, 4.4, 8, 1.1); f.ring(P.pal.a, q, .5, 13, .7, { w: .22 }); f.ring('#ffffff', q, .5, 8, .5, { w: .1 }); for (let i = 0; i < 9; i++) f.arc(P.pal, p, rand(6.28), rand(-1.5, 1.5), 3 + i * .28, .55, pick([1, -1]), rand(-.5, .5)); for (let i = 0; i < 24; i++) P.seed(p, 6); f.chunks(q, 34, 14); f.puff(q, '#d2c6bc', 18, 2, 8, .6, 1.2); lights.flash(p, P.pal.a, 24, .8, 2); g.audio.boom(1.5); g.audio.noise(1.4, .5, 300, 2600, { Q: .8, wet: .6 }); g.shake(1); g.impact(1, P.pal.hot, p); g.fov(12); B.alt = 0; B.valt = 0; D.ultFinal(cold ? .5 : .606); if (cold && !B.dead) B.chill(cold * P.H.attr.hold); }],
      [3.2, () => P.endOrb()]];
    return { ev, dur: 4.0, big: 2.92, tap: [1.82, 2.12], end: () => P.endOrb(), tick: (t, dt) => {
      r = damp(r, want, out && want > 3 ? 11 : 6, dt); if (ride && !out) P.alt = damp(P.alt, Math.max(0, heart().y - 1.35), 12, dt); if (ride && out) P.alt = Math.max(0, P.alt - 9 * dt); if (fly) { hold.addScaledVector(d, 9 * dt); const l = Math.hypot(hold.x, hold.z), m = g.arenaR - 1; if (l > m) hold.multiplyScalar(m / l); B.pos.x = hold.x; B.pos.z = hold.z; B.alt = damp(B.alt, .7, 7, dt); B.yaw += 15 * dt; if ((spin += dt) > .05) { spin = 0; f.ring(P.pal.a, heart(), .4, 2.4, .32, { up: true, face: d, w: .12 }); f.puff(B.pos, '#d9cbbd', 2, 1.1, 3, .4); f.speedLines(heart(), d, P.pal.a, 5); if (cold) f.pane(P.pal, hold.clone().setY(.7), rand(6.28), 1.3, 1); } }
      if (P.orb) { if (t < 2.92) home.copy(out ? heart() : P.palmL().addScaledVector(d, r * .75)); P.orb.set(home, r * (1 + .05 * Math.sin(t * 60)), t < 2.92 ? 1 : Math.max(0, 1 - (t - 2.92) / .28)); lights.flash(home, P.pal.a, 2.5 + r, .1, .8); }
    }, cam: t => { const m = P.pos.clone().addScaledVector(d, ride ? 1.6 : .7), up = P.alt * .8;
      if (t < 1.78) return { pos: m.clone().addScaledVector(s, t * .35 - 3.4).addScaledVector(d, -.9 + t * .3).setY(1.15 + up), look: m.clone().setY(1.25 + up), fov: 44, kp: 40 };
      if (t < 2.12) return { pos: P.pos.clone().addScaledVector(d, .9).addScaledVector(s, -2.2).setY(1.5 + up), look: P.pos.clone().addScaledVector(d, .5).setY(1.36 + up), fov: 42, kp: 60 };
      if (t < 2.92) return { pos: P.pos.clone().addScaledVector(d, -2.7).addScaledVector(s, 1.7).setY(1.55), look: heart().lerp(P.pos.clone().setY(1.2), .25), fov: 54, kp: 18 };
      const q = home.clone().setY(0); return { pos: C.clone().lerp(q, .6).addScaledVector(s, 9.2).addScaledVector(d, -3.4).setY(2.1), look: q.addScaledVector(d, -.6).setY(1.9), fov: 58, kp: 60 }; } };
  },
  // Soco Doentio: the venom is drawn out of everything into one fist, goes in with the blow, swells inside him and comes out of his back
  doentio(D, g, P, B, d) {
    const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(), start = P.pos.clone(), at = C.clone().addScaledVector(d, -(g.boss.mounted ? 3.1 : B.C.big ? 1.9 : 1.05)), heart = () => B.rig.world('chest'), green = i => i % 2 ? '#4aa52c' : '#79d63c';
    let orb = null, size = .08, want = .08, go = -1;
    const around = (r, y) => { const a = rand(6.283); return V(Math.sin(a) * r, y, Math.cos(a) * r); };
    const ev = [[0, () => { P.an.play(P.clips.sickCoil); orb = f.orb(P.pal); want = .22; g.audio.tone(90, 420, 1.6, .22, 'sawtooth', { wet: .5, a: 1 }); g.audio.noise(1.7, .34, 140, 1600, { Q: 1.2, a: 1.2 }); f.dustRing(P.pos, 2.6); }],
      // the venom rushes in: rings close on the fist, the floor splits under him
      ...rows(9, .25, .16, i => { const h = P.palmL(); for (let k = 0; k < 7; k++) { const q = around(rand(1.4, 2.4), rand(-.9, 1.1)); f.add.emit({ p: h.clone().add(q), v: q.multiplyScalar(-4.6), life: .22, s: .07, c: P.pal.a, pow: 2 }); } f.ring(i % 2 ? P.pal.hot : P.pal.a, h, 1.7 - i * .09, .12, .22, { up: true, face: d, w: .1 }); if (i % 2) f.crack(P.pos, 1.2 + i * .25, 3, P.pal.a); f.puff(P.pos.clone().add(around(.9, .1)), green(i), 2, .7, 1.4, 1.8, .7); lights.flash(h, P.pal.a, 4 + i, .2, 1.2); g.audio.noise(.12, .2, 2600, 800, { Q: 2 }); g.shake(.04 + i * .012); }),
      // all of it crushed down small
      [1.72, () => { want = .13; const h = P.palmL(); f.glint(h, P.pal.hot, 1.6); f.ring('#ffffff', h, 2.6, .1, .24, { up: true, face: d, w: .08 }); g.slow(.55, .4); g.audio.tone(900, 2200, .4, .2, 'sine', { wet: .8 }); }],
      [2.12, () => { go = 2.12; P.an.play(P.clips.sickFist); const a = P.chest(); f.speedLines(a, d, P.pal.a, 26); f.crack(P.pos, 3, 5, P.pal.a); f.dustRing(P.pos, 3.6); f.chunks(P.pos, 16, 10); g.audio.dodge(1); g.audio.swing(1); g.fov(10); }],
      [2.24, () => { const q = heart(); size = want = .32; for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : P.pal.a, q.clone().addScaledVector(d, i * .5), .2, 1.8 + i * .7, .3 + i * .07, { up: true, face: d, w: .16 }); f.star(q, P.pal.hot, 3.4, .18, 3); f.burst(q, P.pal, 1.4); g.audio.punch(); g.audio.boom(1.1); g.shake(.8); g.impact(1, P.pal.hot, q); D.ultHit(.2, .16); B.an.impulse(220, rand(-60, 60)); }],
      // it swells inside him
      ...rows(6, 2.46, .11, i => { const q = heart(), o = q.clone().add(V(rand(-.5, .5), rand(-.6, .6), rand(-.5, .5))); want = .34 + i * .04; f.bolt(q, o.clone().add(around(1.1, rand(-.8, .8))), i % 2 ? P.pal.hot : P.pal.a, .07, .2, .3); f.puff(o, green(i), 3, .8, 2.2, 1, .6); f.star(o, P.pal.a, 1.6, .12); f.ring(P.pal.a, q, 1.6, .2, .18, { up: true, face: d, w: .12 }); B.an.impulse(rand(-130, 130), rand(-110, 110)); g.audio.hit(1); g.shake(.2); D.ultHit(.034); }),
      // and finds its way out
      [3.24, () => { const q = heart(), floor = q.clone().setY(0), far = q.clone().addScaledVector(d, 11), r = f.ray(P.pal); r.life(.7, k => r.set(q, far, 1.5 * (1 - k * k), 1)); orb?.end(); orb = null; f.burst(q, P.pal, 3); for (let i = 0; i < 6; i++) f.ring(i % 2 ? '#ffffff' : P.pal.a, q.clone().addScaledVector(d, i * 1.3), .3, 2.4 + i * .75, .4 + i * .07, { up: true, face: d, w: .18 }); for (let i = 0; i < 12; i++) { const to = floor.clone().addScaledVector(d, rand(1, 6)).addScaledVector(s, rand(-2.6, 2.6)); f.puff(to.setY(.3), green(i), 2, 1.7, 3, 2.2, 1.1); } f.crack(floor, 6, 8, P.pal.a); f.ring(P.pal.a, floor, .5, 12, .7, { w: .22 }); f.chunks(floor, 30, 13); f.speedLines(q, d, P.pal.a, 30); g.addPool(floor.clone().addScaledVector(d, 1.6), 4.4, 6); lights.flash(q, P.pal.a, 26, .8, 2.2); g.audio.boom(1.6); g.audio.splash(1); g.shake(1); g.impact(1, P.pal.hot, q); g.fov(12); D.ultFinal(.544); }]];
    return { ev, dur: 4.3, big: 3.24, tap: [1.76, 2.1], end: () => orb?.end(), tick: (t, dt) => {
      if (go >= 0) P.pos.lerpVectors(start, at, clamp((t - go) / .12)); if (go >= 0 && t < go + .12 && dt) P.fig.ghost(P.pal.a, .35);
      if (orb) { size = damp(size, want, 9, dt); const p = t < 2.24 ? P.palmL() : heart(); orb.set(p, size * (1 + .08 * Math.sin(t * 55)), 1); if (t < 2.12) lights.flash(p, P.pal.a, 2 + size * 6, .1, .8); }
    }, cam: t => { const m = P.pos.clone();
      if (t < 1.1) return { pos: m.clone().addScaledVector(d, 1.9 - t * .3).addScaledVector(s, 1.3).setY(.95), look: m.clone().setY(1.1), fov: 40, kp: 40 };
      if (t < 2.12) return { pos: m.clone().addScaledVector(d, -.6 + (t - 1.1) * .2).addScaledVector(s, 2.7 - (t - 1.1) * .5).setY(.7), look: m.clone().setY(1.15), fov: 42, kp: 18 };
      if (t < 3.22) return { pos: C.clone().addScaledVector(d, -1.4).addScaledVector(s, 4.4 - (t - 2.12) * .7).setY(1.35), look: C.clone().addScaledVector(d, -.4).setY(1.25), fov: 46, kp: t < 2.3 ? 26 : 12 };
      return { pos: C.clone().addScaledVector(s, 9.6).addScaledVector(d, -1.5).setY(1.9), look: C.clone().addScaledVector(d, 2.2).setY(1.5), fov: 60, kp: 60 }; } };
  },
};
