// Moments that belong to both fighters: combo counter, chase window, clash of powers, fast exchange, ultimates and partner assists.
import { V, clamp, damp, lerp, rand, pick, yawDir, smooth } from '../core/math.js';
import { TUNE, HEROES } from './tuning.js';
import { RULES as R, ULTS, ARTS } from './arts.js';
import { Animator } from '../anim/pose.js';
import { playerClips, STANCES, STYLE } from '../anim/playerClips.js';
import { PAL, lights } from '../vfx/vfx.js';
import { fighter } from '../characters/roster.js';
const GRADES = [[900, 'Timeless'], [620, 'Legendary'], [400, 'Savage'], [240, 'Fierce'], [120, 'Clean']], flat = v => v.setY(0).normalize();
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
  reset() { this.window = null; this.c?.end?.(); this.c = null; this.r = null; if (this.u) { this.u.end?.(); this.g.cine = false; } this.u = null; if (this.g.boss) this.g.boss.floor = false; this.p?.end(); this.p = null; this.cool = { clash: 4, rush: 8, a0: 0, a1: 0 }; }
  get partners() { return this.g.reserve; }
  // ---- chase ----
  open(n) { if (n < 3) this.window = { n, t: 0, max: R.chase.window[n] }; } shut() { this.window = null; }

  step(dt) {
    const g = this.g, P = g.player, B = g.boss; for (const k in this.cool) this.cool[k] = Math.max(0, this.cool[k] - dt); g.combo.step(dt);
    if (this.window) { this.window.t += dt; if (this.window.t > this.window.max || B.st !== 'blown') this.shut(); }
    if (g.over) { if (this.c) this.endClash(0, 1); this.r = null; }
    if (this.c) this.clashStep(dt); if (this.r) this.rushStep(dt); if (this.u) this.ultStep(dt); if (this.p) this.p.step(dt);
    if (!this.c && !this.r && !this.u && !g.cine && !g.over && this.cool.clash <= 0) this.meet(P, B);
  }
  /** button presses while the two are locked together */
  keys(I) { if (this.c) { for (const a of ['light', 'heavy', 'skill']) if (I.buffered(a, .12)) { I.consume(a); this.c.k += R.clash.press / this.c.hard; this.c.kick = 1; } } else if (this.r) { for (const a of ['light', 'heavy', 'parry', 'dodge']) if (I.buffered(a, .12)) { I.consume(a); this.beat(a === this.r.key); break; } } return false; }

  // ---- clash of powers ----
  meet(P, B) {
    const A = P.art, sp = P.st === 'skill' ? P.t > .2 && P.t < .34 : P.st === 'art' && A?.special && P.t * P.artRate > (A.hits[0]?.t ?? .36) - .12 && P.t * P.artRate < (A.hits[0]?.t ?? .36); if (!sp || B.st !== 'attack' || !B.atk || B.inv) return;
    const next = [...B.atk.hits, ...(B.atk.proj || []), ...(B.atk.fan ? [B.atk.fan] : [])].map(h => h.t - B.at).find(t => t > -.05 && t < .5); if (next === undefined || P.pos.distanceTo(B.pos) > 11) return; this.startClash();
  }
  startClash() {
    const g = this.g, P = g.player, B = g.boss, f = g.fx, d = P.toBoss(), m = P.pos.clone().lerp(B.pos, .5), r = Math.hypot(m.x, m.z), L = g.arenaR - 5; if (r > L) m.multiplyScalar(L / r); g.clearHazards(); B.seize('clash', 'push'); P.set('clash', 'brace'); P.pending = null; P.trail.clear();
    this.c = { k: .5, t: 0, d, m, kick: 0, hard: g.diff.dmg > 1 ? 1.15 : g.diff.dmg < 1 ? .75 : 1, a: f.ray(P.pal), b: f.ray(B.pal), o: f.orb(P.pal), q: f.orb(B.pal), end() { for (const x of [this.a, this.b, this.o, this.q]) x.end(); } }; this.cool.clash = R.clash.cool; g.hud.call('Clash of powers', '#ffffff'); g.impact(.8, '#ffffff'); g.shake(.5); g.audio.boom(.9); g.audio.wave(); g.fov(8);
  }
  clashStep(dt) {
    const g = this.g, P = g.player, B = g.boss, C = this.c, f = g.fx; C.t += dt; C.k -= (R.clash.push + R.clash.perPhase * B.stage + C.t * .035) * C.hard * dt; C.kick = damp(C.kick, 0, 9, dt); const h = 3.6;
    P.pos.x = damp(P.pos.x, C.m.x - C.d.x * h, 9, dt); P.pos.z = damp(P.pos.z, C.m.z - C.d.z * h, 9, dt); B.pos.x = damp(B.pos.x, C.m.x + C.d.x * h, 9, dt); B.pos.z = damp(B.pos.z, C.m.z + C.d.z * h, 9, dt); P.yaw = Math.atan2(C.d.x, C.d.z); B.yaw = P.yaw + Math.PI; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0);
    const a = P.tip().lerp(P.chest(), .25), b = B.mounted ? B.beast.at('head') : B.C.blade ? B.handPos({ hand: 'R' }) : B.rig.world('haR').lerp(B.rig.world('haL'), .5), x = V().lerpVectors(a, b, clamp(.12 + C.k * .76)); C.a.set(a, x, .30 + C.kick * .12, 1); C.b.set(b, x, .34, 1); const s = 1.0 + Math.sin(C.t * 50) * .08 + C.kick * .25; C.o.set(x.clone().addScaledVector(C.d, -.18), s, 1); C.q.set(x.clone().addScaledVector(C.d, .18), s * .9, 1);
    if (Math.random() < .5) f.sparks(x, Math.random() < .5 ? P.pal.a : B.pal.a, 3, 11, { life: .4 }); if (Math.random() < .1) { f.ring(Math.random() < .5 ? P.pal.a : B.pal.a, x, .3, 3, .3, { up: true, face: C.d, w: .12 }); f.chunks(C.m, 2, 6); } g.shake(.045); lights.flash(x, '#ffffff', 6, .1, 1.2);
    if (C.k >= 1 || C.k <= 0 || C.t > R.clash.time) this.endClash(C.k > .5);
  }
  endClash(win, quiet) {
    const g = this.g, P = g.player, B = g.boss, C = this.c, f = g.fx; C.end(); this.c = null; const p = (win ? B : P).rig.world('chest'); if (B.st === 'clash') B.st = 'idle', B.t = 0, B.an.stop(.1), B.wait = .8; if (P.st === 'clash') P.toMove(); if (quiet) return;
    f.burst(p, win ? P.pal : B.pal, 2.4); f.crack(win ? B.pos : P.pos, 4, 5, win ? P.pal.a : B.pal.a); f.chunks(win ? B.pos : P.pos, 26, 11); f.dustRing(win ? B.pos : P.pos, 4); for (let i = 0; i < 3; i++) f.ring(win ? P.pal.a : B.pal.a, p, .4, 5 + i * 2, .4 + i * .1, { up: true, face: C.d, w: .16 }); g.audio.boom(1.3); g.shake(.8); g.hitstop(.14); g.impact(1, win ? P.pal.hot : B.pal.hot, p);
    if (win) { g.hud.call('Overpowered', P.pal.a); g.combo.hit(R.clash.win); B.damage(R.clash.win, 20, { heavy: 1 }); if (B.react('blast', C.d, { force: 1, speed: 24 })) this.open(0); } else { P.inv = 0; P.takeHit({ dmg: R.clash.lose, heavy: 1, src: B.pos.clone() }); }
  }

  // ---- fast exchange ----
  /** called when a blow of the hero lands in the same instant as one of the boss */
  trade() { const g = this.g, P = g.player, B = g.boss; if (this.cool.rush > 0 || this.u || this.c || this.r || g.cine || g.over || B.mounted || B.st !== 'attack' || !B.atk || B.inv) return false; const h = B.atk.hits.find((h, i) => h.kind === 'p' && !B.fired.has('h' + i)); if (!h || Math.abs(h.t - B.at) > .15) return false;
    g.clearHazards(); B.seize('rush', 'push'); P.set('rush', 'l1'); P.pending = null; this.cool.rush = R.rush.cool; this.r = { i: -1, t: 0, max: 1, key: null, gap: .3, m: P.pos.clone().lerp(B.pos, .5) }; g.hud.call('Exchange', '#ffffff'); g.impact(.7, '#ffffff'); g.audio.parry(1); g.fov(6); this.flash(); return true; }
  flash() { // both are somewhere else before the sound arrives
    const g = this.g, P = g.player, B = g.boss, f = g.fx, r = this.r; for (const q of [P, B]) { q.fig.ghost(q.pal.a, .35); f.speedLines(q.rig.world('chest'), V(rand(-1, 1), .2, rand(-1, 1)).normalize(), q.pal.a, 8); } const a = rand(6.28), L = g.arenaR - 6; r.m.set(Math.sin(a) * rand(1, L), 0, Math.cos(a) * rand(1, L)).lerp(P.pos, .35); const y = rand(6.28), d = yawDir(y); P.pos.copy(r.m).addScaledVector(d, -.95); B.pos.copy(r.m).addScaledVector(d, .95); P.yaw = y; B.yaw = y + Math.PI; P.alt = B.alt = r.i % 2 === 1 ? rand(.8, 2) : 0; P.valt = B.valt = 0; P.trail.clear(); B.trail?.clear();
    const l = pick(['l1', 'l2', 'l3']); P.an.play(P.clips[l], { t: .06, rate: 1, blend: .03 }); const c = B.C.clips.combo || B.C.clips.jab3, h = B.C.attacks[B.C.clips.combo ? 'combo' : 'jab3'].hits[0].t; B.an.play(c, { t: h - .1, blend: .03 }); const p = r.m.clone().setY(1.35 + P.alt); f.star(p, '#ffffff', 2.6, .16, 3); f.sparks(p, P.pal.a, 16, 12); f.sparks(p, B.pal.a, 16, 12); f.ring('#ffffff', p, .2, 3, .26, { up: true, face: d, w: .12 }); lights.flash(p, '#ffffff', 12, .25, 1.4); g.audio.guard(); g.audio.hit(1, P.mv); g.shake(.25); g.hitstop(.05);
  }
  rushStep(dt) {
    const g = this.g, P = g.player, B = g.boss, r = this.r; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); if (r.gap > 0) { r.gap -= dt; if (r.gap <= 0) { r.i++; if (r.i >= R.rush.windows.length) return this.endRush(1); r.key = pick(['light', 'heavy', 'parry', 'dodge'].filter(k => k !== r.key)); r.t = 0; r.max = R.rush.windows[r.i] * (g.diff.dmg < 1 ? 1.35 : 1); } return; } r.t += dt; if (r.t > r.max) this.endRush(0);
    P.an.rate = r.gap > 0 ? 1 : .12; B.an.rate = r.gap > 0 ? 1 : .12;
  }
  beat(ok) { const r = this.r; if (!r || r.gap > 0 || !r.key) return; if (!ok) return this.endRush(0); r.gap = .16; this.g.combo.hit(0); this.flash(); }
  endRush(win) {
    const g = this.g, P = g.player, B = g.boss, f = g.fx; this.r = null; P.alt = B.alt = 0; if (B.st === 'rush') { B.st = 'idle'; B.t = 0; B.wait = .8; B.an.stop(.1); } if (P.st === 'rush') P.toMove(); const d = P.toBoss(), p = (win ? B : P).rig.world('chest'); f.burst(p, win ? P.pal : B.pal, 1.6); g.audio.boom(.8); g.shake(.5); g.hitstop(.12); g.impact(.9, win ? P.pal.hot : B.pal.hot, p);
    if (win) { P.set('art', 'blast', { t: .4 }); P.art = ARTS[P.mv].blast; P.artRate = 1; P.fired = 1; P.evI = 0; P.cancelT = .3; g.hud.call('Too slow', P.pal.a); g.combo.hit(R.rush.win); B.damage(R.rush.win, 18, { heavy: 1 }); if (B.react('blast', d, { force: 1, speed: 24 })) this.open(0); } else { P.inv = 0; P.takeHit({ dmg: R.rush.lose, heavy: 1, src: B.pos.clone() }); }
  }

  // ---- after-blows of an awakened finisher ----
  echo(P) { const g = this.g; let t = 0, n = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; if (t > .12 + n * .11) { const B = g.boss, p = B.hitPoint(P.pos), d = P.toBoss(); n++; if (B.hittable && P.pos.distanceTo(B.pos) < 7) { P.strike(15, 2, { range: 9, hs: .03 }); P.element(p, d, 1); if (P.mv === 'sword') g.fx.arc(P.pal, B.at(1.2), rand(6), rand(-1.4, 1.4), 2.6, .25); if (P.mv === 'katana') g.fx.bolt(p.clone().setY(9), p.clone().setY(.1), P.pal.a, .08, .2, .9); if (P.mv === 'spear') g.addPool(B.pos.clone(), 1.6, 3); } } return n < 3; } }); }
  /** spears of light from above */
  lances(P, n, gap, { spread = 1.5, dmg = 15, scene } = {}) { const g = this.g; let t = 0, k = 0; const live = []; g.addHaz({ friendly: 1, step: dt => { t += dt; while (k < n && t > k * gap) { k++; const B = g.boss, a = rand(6.28), q = rand(0, spread), p = B.pos.clone().addScaledVector(B.vel, scene ? 0 : .12).add(V(Math.sin(a) * q, 0, Math.cos(a) * q)), from = p.clone().add(V(rand(-2.4, 2.4), 9, rand(-2.4, 2.4))); live.push({ p, from, t: 0, r: g.fx.ray(P.pal) }); if (k % 2) g.audio.noise(.14, .18, 3200, 900, { Q: 2 }); } for (const L of live) { if (L.dead) continue; L.t += dt; const u = clamp(L.t / .15), a = V().lerpVectors(L.from, L.p, Math.max(0, u - .22)), b = V().lerpVectors(L.from, L.p, u); if (u < 1) L.r.set(a, b, .1, 1); else { if (!L.hit) { L.hit = 1; const B = g.boss; g.fx.sparks(L.p.clone().setY(.2), P.pal.a, 7, 8, { dir: V(0, 1, 0) }); g.fx.ring(P.pal.a, L.p, .1, 1.4, .25, { w: .2 }); if (!scene && B.hittable && Math.hypot(B.pos.x - L.p.x, B.pos.z - L.p.z) < 1.35) { P.strike(dmg, 2.6, { range: 60, hs: .02 }); B.react('light', P.toBoss(), { push: .6 }); } g.shake(.07); } const v = L.t - .15; L.r.set(L.p.clone().addScaledVector(L.from.clone().sub(L.p).normalize(), 2.2), L.p, .1 * (1 - v / .5), 1); if (v > .5) { L.dead = 1; L.r.end(); } } } return k < n || live.some(L => !L.dead); }, end: () => live.forEach(L => { if (!L.dead) L.r.end(); }) }); }

  // ---- partners ----
  async assist(i) {
    const g = this.g, id = this.partners[i]; if (!id || this.p || this.loading || g.over || g.cine) return; if (this.cool['a' + i] > 0) { g.hud.call(HEROES[id].name + ' needs a moment', '#d9cfc4', 1); g.audio.ui(2); return; }
    this.loading = 1; let fig; try { fig = await fighter(id); } catch (e) { console.error(e); } this.loading = 0; if (!fig || g.state !== 'fight' || g.over || g.cine || this.p) return; this.cool['a' + i] = R.assist.cool; g.hud.cutin(id, HEROES[id].name, 1); this.p = new Partner(g, id, fig, () => { this.p = null; });
  }

  /** Soco da Dualidade: the other hero at his shoulder, step for step */
  pair(id) { const g = this.g, fig = g.figs[id]; if (fig && !this.p) { g.hud.cutin(id, HEROES[id].name, 1); this.p = new Partner(g, id, fig, () => { this.p = null; }, 1); } }

  // ---- ultimate ----
  ult() {
    const g = this.g, P = g.player, B = g.boss; if (P.energy < R.ult.cost) { g.hud.call('The bar must be full', '#d9cfc4', 1); g.audio.ui(2); return false; } if (this.u || this.c || this.r || g.cine || B.dead || B.inv || ['phase', 'kneel', 'exec', 'execDown', 'yield', 'dying', 'depart', 'burst'].includes(B.st) || P.pos.distanceTo(B.pos) > R.ult.range) { g.hud.call('Too far', '#d9cfc4', 1); return false; }
    P.energy -= R.ult.cost; g.clearHazards(); B.seize('scene', 'held'); B.floor = true; this.shut(); const r = Math.hypot(B.pos.x, B.pos.z); if (r > 8) B.pos.multiplyScalar(8 / r); const d = P.toBoss(); P.pos.copy(B.pos).addScaledVector(d, -4.2); P.alt = 0; P.vel.set(0, 0, 0); P.yaw = Math.atan2(d.x, d.z); B.yaw = P.yaw + Math.PI; P.pending = null; g.cine = true; P.set('ult'); P.riposteT = 0; g.input.flush();
    this.u = { t: 0, i: 0, d, side: V(d.z, 0, -d.x), S: SCENES[P.mv](this, g, P, B, d) }; g.hud.cutin(P.id, ULTS[P.mv]); g.audio.bell(); g.impact(.6, P.pal.hot); return true;
  }
  ultStep(dt) { const u = this.u, S = u.S, g = this.g; u.t += dt; S.tick?.(u.t, dt); while (u.i < S.ev.length && u.t >= S.ev[u.i][0]) { S.ev[u.i++][1](); if (!this.u) return; } if (u.t >= S.dur) this.ultEnd(); }
  /** share: fraction of the total damage */
  ultHit(share, hs = .03) { const g = this.g, P = g.player, B = g.boss; P.strike(R.ult.dmg[P.mv] * share, 0, { heavy: share > .1, range: 99, hs, raw: 1 }); }
  ultFinal(share) { const g = this.g, P = g.player, B = g.boss; B.floor = false; this.ultHit(share, .2); if (B.st === 'scene') { B.st = 'idle'; B.react('blast', this.u.d, { force: 1, speed: 17 }); } }
  ultEnd() { const g = this.g, P = g.player, B = g.boss; this.u = null; B.floor = false; g.cine = false; if (B.st === 'scene') { B.st = 'idle'; B.stand(.3); } if (P.st === 'ult') P.alt > .1 ? P.fall() : P.toMove(); P.inv = Math.max(P.inv, .4); g.input.flush(); }

  /** camera for the shared moments; null = the usual one */
  cam() {
    const g = this.g, P = g.player, B = g.boss; if (this.u) { const q = this.u.S.cam(this.u.t, this.u); return q; }
    if (this.c) { const C = this.c, s = V(C.d.z, 0, -C.d.x); return { pos: C.m.clone().addScaledVector(s, 7.4 - Math.min(1.4, C.t * .5)).addScaledVector(C.d, -.8).setY(1.5), look: C.m.clone().setY(1.35), fov: 52, kp: 7 }; }
    if (this.r) { const m = this.r.m, d = B.pos.clone().sub(P.pos).setY(0).normalize(), s = V(d.z, 0, -d.x); return { pos: m.clone().addScaledVector(s, 4.6).setY(1.3 + P.alt * .8), look: m.clone().setY(1.15 + P.alt), fov: 48, kp: 26 }; }
    if (P.st === 'air' || P.st === 'chase' || B.st === 'air' && P.canAir > 0) { const d = B.pos.clone().sub(P.pos).setY(0).normalize(), s = V(d.z, 0, -d.x), m = P.pos.clone().lerp(B.pos, .5); return { pos: m.clone().addScaledVector(s, 4.9).addScaledVector(d, -1.5).setY(1.0 + B.alt * .75), look: m.clone().setY(1.1 + (P.alt + B.alt) * .5), fov: 52, kp: 9 }; } return null;
  }
}
/** another hero drops in for one blow */
class Partner {
  constructor(g, id, fig, done, twin) {
    this.g = g; this.id = id; this.fig = fig; this.done = done; this.mv = HEROES[id].moves; this.pal = PAL[id]; this.clips = playerClips(this.mv); this.an = new Animator(STANCES[this.mv], STYLE[this.mv]); g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; this.t = 0; this.i = 0; this.alt = 0; this.pos = V(); this.yaw = 0; const P = g.player, B = g.boss, d = P.toBoss(), s = V(d.z, 0, -d.x).multiplyScalar(pick([-1, 1]));
    // a hero in his own right, only borrowed: same blow code, his colours, his weapon
    this.as = Object.create(P, { pal: { value: this.pal }, mv: { value: this.mv }, pos: { value: this.pos }, H: { value: HEROES[id] }, fig: { value: fig }, rig: { value: fig.rig }, yaw: { get: () => this.yaw, set: v => { this.yaw = v; } }, energy: { value: 0, writable: true }, buff: { value: {} }, surge: { value: 0 }, alt: { get: () => this.alt } });
    if (twin) { this.twin = 1; this.follow(); this.an.play(this.clips.dualPunch, { hits: [.5] }); this.puff(); g.audio.vanish(); return; }
    if (this.mv === 'katana') { this.pos.copy(B.pos).addScaledVector(s, 5); this.hit = .34; this.an.play(this.clips.skill); } else if (this.mv === 'spear') { this.pos.copy(B.pos).addScaledVector(d, -1.7); this.alt = 6; this.hit = .42; this.an.play(this.clips.airSlam, { rate: .62 }); } else { this.pos.copy(B.pos).addScaledVector(d, -1.9).addScaledVector(s, .5); this.hit = .4; this.an.play(this.clips.area); } this.face(); this.puff(); g.audio.vanish();
  }
  face() { const b = this.g.boss.pos; this.yaw = Math.atan2(b.x - this.pos.x, b.z - this.pos.z); } puff() { const f = this.g.fx; f.puff(this.pos.clone().setY(this.alt + .9), '#efe9df', 9, 1, 2, .6); f.ring(this.pal.a, this.pos.clone().setY(this.alt + 1), .3, 2, .26, { up: true, face: V(0, 0, 1), w: .2 }); }
  follow() { const P = this.g.player, d = yawDir(P.yaw); this.pos.copy(P.pos).add(V(d.z, 0, -d.x).multiplyScalar(.95)); this.yaw = P.yaw; }
  step(dt) {
    if (this.twin) { this.t += dt; if (this.t < .7) this.follow(); if (this.t > 1.15 || this.t < .45 && this.g.player.st !== 'art') this.end(); return; }
    this.t += dt; const g = this.g, B = g.boss, f = g.fx; if (this.t < this.hit) this.face(); if (this.mv === 'spear') this.alt = this.t < this.hit ? 6 * (1 - (this.t / this.hit) ** 2) : 0;
    if (!this.i && this.t >= this.hit) { this.i = 1; const d = this.as.toBoss(), q = this.as; if (this.mv === 'katana') { const a = this.pos.clone().setY(1.2); this.fig.ghost(this.pal.a, .45); this.pos.copy(B.pos).addScaledVector(d, 3.2); for (let k = 0; k < 4; k++) f.bolt(a, this.pos.clone().setY(1.2), k ? this.pal.a : '#ffffff', k ? .05 : .11, .3, .5); g.audio.zap(1); } if (this.mv === 'spear') { f.crack(this.pos, 3, 5, this.pal.a); f.chunks(this.pos, 16, 9); g.addPool(B.pos.clone(), 2.6, 5); g.audio.boom(.9); } if (this.mv === 'sword') { f.tornado(this.pal, B.pos.clone(), 2.4, 5, .8); g.audio.noise(.6, .35, 400, 2600, { Q: 1 }); }
      if (q.strike(62, 12, { heavy: 1, range: 60, hs: .1, arc: { tilt: this.mv === 'spear' ? 1.5 : .1, life: .3 } })) B.react(this.mv === 'sword' ? 'launch' : 'break', d, {}); if (B.st === 'air') g.player.canAir = .9; g.impact(.4, this.pal.hot); }
    if (this.t > 1.15) this.end();
  }
  render(dt) { const r = this.fig.rig; r.pos.copy(this.pos); r.pos.y = this.alt; r.yaw = this.yaw; r.look = null; this.fig.act = true; this.fig.still = this.g.freeze > 0; this.fig.rdt = this.g.rdt; this.fig.u.uFace.value = 1; this.fig.update(dt, this.an.update(dt, 0, 0, 5)); }
  end() { if (this.gone) return; this.gone = 1; this.puff(); this.fig.group.visible = false; if (this.fig !== this.g.player.fig) this.g.scene.remove(this.fig.group); this.done(); }
}
/** the cutscenes: t is seconds since the start. Each returns events, a camera and the length. */
const rows = (n, t0, gap, fn) => Array.from({ length: n }, (_, i) => [t0 + i * gap, () => fn(i)]);
const SCENES = {
  // one breath, one step, and a hundred cuts nobody saw
  katana(D, g, P, B, d) {
    const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(), show = v => { P.fig.group.visible = v; };
    const ev = [[0, () => P.an.play(P.clips.drawn)], [.35, () => { f.ring(P.pal.a, P.pos, 3, .3, .6, { w: .1 }); }],
      [1.05, () => { const a = P.chest(); for (let i = 0; i < 4; i++) P.fig.ghost(i % 2 ? P.pal.b : P.pal.a, .5); P.an.play(P.clips.skill, { t: .28, blend: .02 }); P.pos.copy(C).addScaledVector(d, 3); for (let i = 0; i < 5; i++) f.bolt(a, P.chest().copy(P.pos).setY(1.2), i ? P.pal.a : '#ffffff', i ? .06 : .16, .35, .5); g.audio.zap(1.3); g.impact(1, P.pal.hot); g.shake(.5); g.fov(10); D.ultHit(.05); }],
      ...rows(11, 1.32, .125, i => { const a = i * 2.4, q = yawDir(a); P.pos.copy(C).addScaledVector(q, 2.1); P.yaw = a + Math.PI; P.alt = i % 3 * .5; P.an.play(P.clips[['l1', 'l2', 'l3'][i % 3]], { t: .11, blend: .01 }); P.fig.ghost(P.pal.a, .3); f.arc(P.pal, C.clone().setY(1 + i % 3 * .35), a, rand(-1.3, 1.3), 2.8, .34, i % 2 ? 1 : -1); f.ring('#ffffff', C.clone().setY(1.2), .2, 2.6, .2, { up: true, face: q, w: .08 }); B.an.impulse(rand(-120, 120), rand(-120, 120)); D.ultHit(.028); g.shake(.16); if (i % 4 === 1) g.impact(.6, P.pal.hot); }),
      [2.8, () => { P.alt = 0; P.pos.copy(C).addScaledVector(d, 4); P.yaw = Math.atan2(d.x, d.z); P.an.play(P.clips.noto, { blend: .05 }); P.trail.clear(); g.slow(.6, .5); }], [3.7, () => { g.audio.tone(2400, 2300, .5, .22, 'sine', { wet: .9 }); f.glint(P.rig.world('haR'), '#ffffff', 1.2); }],
      [4.0, () => { for (let i = 0; i < 12; i++) f.arc(P.pal, C.clone().setY(rand(.6, 1.9)), rand(6), rand(-1.5, 1.5), 3.2, .5, pick([1, -1])); for (let i = 0; i < 9; i++) f.bolt(C.clone().setY(14).add(V(rand(-3, 3), 0, rand(-3, 3))), C.clone().add(V(rand(-1, 1), .1, rand(-1, 1))), i % 3 ? P.pal.a : '#ffffff', .16, .5, 1.2); f.crack(C, 5, 6, P.pal.a); f.burst(C.clone().setY(1.2), P.pal, 2.6); f.ring(P.pal.a, C, .5, 11, .6, { w: .2 }); f.chunks(C, 26, 12); g.audio.boom(1.4); g.audio.thunder(1); g.shake(1); g.impact(1, P.pal.hot); D.ultFinal(.64); }]];
    return { ev, dur: 5, cam: t => { const w = P.pos.clone(); if (t < 1.02) return { pos: w.addScaledVector(d, 1.5 - t * .25).addScaledVector(s, .95).setY(1.15), look: P.pos.clone().addScaledVector(s, -.05).setY(1.28), fov: 34, kp: 40 }; if (t < 2.78) { const a = 1.2 + t * 1.1; return { pos: C.clone().add(V(Math.sin(a) * 5.6, 1.5, Math.cos(a) * 5.6)), look: C.clone().setY(1.3), fov: 50, kp: 30 }; } if (t < 3.98) return { pos: P.pos.clone().addScaledVector(d, 2.5).addScaledVector(s, .9 - (t - 2.8) * .15).setY(1.2), look: P.pos.clone().setY(1.25).addScaledVector(d, -1), fov: 38, kp: 60 }; return { pos: C.clone().addScaledVector(s, 9).addScaledVector(d, 3).setY(2), look: C.clone().addScaledVector(d, 1.5).setY(1.7), fov: 54, kp: 60 }; } };
  },
  // the wind takes him up, and the blade brings the sky down
  sword(D, g, P, B, d) {
    const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(), H = 5; let lift = 0;
    const ev = [[0, () => { P.an.play(P.clips.charge); g.audio.noise(1, .3, 200, 1200, { Q: 1, a: .7 }); }], ...rows(3, .3, .22, i => { f.ring(P.pal.a, P.pos, 3.4, .4, .4, { w: .12 }); f.dustRing(P.pos, 2 + i); }),
      [.95, () => { P.an.play(P.clips.launch, { t: .1 }); }], [1.1, () => { lift = 1; P.pos.copy(C).addScaledVector(d, -1.7); B.an.play(B.C.clips.air, { blend: .1 }); f.tornado(P.pal, C, 3, 9, 2.2); f.arc(P.pal, P.at(1.1), P.yaw, -1.4, 3.6, .4, -1); f.crack(C, 3, 5, P.pal.a); f.chunks(C, 20, 11); g.audio.boom(.8); g.shake(.5); g.impact(.7, P.pal.hot); D.ultHit(.06, .08); }],
      ...rows(8, 1.6, .17, i => { const a = i * 2.2, q = yawDir(a); P.pos.copy(C).addScaledVector(q, 1.7); P.alt = B.alt + rand(-.3, .5); P.yaw = a + Math.PI; P.an.play(P.clips['air' + (i % 3 + 1)], { t: .08, blend: .02 }); P.fig.ghost(P.pal.a, .3); f.arc(P.pal, C.clone().setY(B.alt + 1.1), a, rand(-1.2, 1.2), 2.7, .32, i % 2 ? 1 : -1); f.ring(P.pal.a, C.clone().setY(B.alt + 1.1), .2, 2.6, .22, { up: true, face: q, w: .1 }); B.an.impulse(rand(-120, 120), rand(-120, 120)); D.ultHit(.035); g.shake(.15); }),
      [3.0, () => { P.pos.copy(C).addScaledVector(d, -1.2); P.alt = H + 3.4; P.yaw = Math.atan2(d.x, d.z); P.an.play(P.clips.airSlam, { t: .12, rate: .1, blend: .06 }); for (let i = 0; i < 4; i++) f.arc(P.pal, P.at(1), i * 1.6, 1.4, 2 + i * .8, .8); g.audio.noise(.8, .35, 300, 3000, { Q: 1, a: .6 }); g.slow(.55, .4); }],
      [3.62, () => { P.an.play(P.clips.airSlam, { t: .2, blend: .02 }); lift = 2; g.audio.swing(1); f.speedLines(P.chest(), V(0, 1, 0), P.pal.a, 24); }],
      [3.78, () => { B.alt = 0; P.alt = 0; for (let i = 0; i < 6; i++) f.arc(P.pal, C.clone().setY(.6 + i * .5), P.yaw, 1.5, 4 + i * .6, .6, 1, -.2); f.crack(C, 6, 7, P.pal.a); f.burst(C.clone().setY(1), P.pal, 2.8); f.ring(P.pal.a, C, .5, 13, .7, { w: .22 }); f.ring('#ffffff', C, .5, 8, .5, { w: .1 }); f.chunks(C, 34, 14); f.puff(C, '#d2c6bc', 20, 2, 8, .6, 1.2); f.tornado(P.pal, C, 4, 7, .8); g.audio.boom(1.5); g.shake(1); g.impact(1, P.pal.hot); g.fov(12); D.ultFinal(.66); }]];
    return { ev, dur: 4.7, tick: (t, dt) => { if (lift === 1) B.alt = damp(B.alt, H, 3.4, dt); if (lift === 2 && t < 3.78) { B.alt = Math.max(0, B.alt - 40 * dt); P.alt = Math.max(0, P.alt - 58 * dt); } }, cam: t => { if (t < .95) return { pos: P.pos.clone().addScaledVector(d, 2.3 - t * .5).addScaledVector(s, -1).setY(.75), look: P.pos.clone().setY(1.3), fov: 40, kp: 40 }; if (t < 3) { const a = .4 + t * .9; return { pos: C.clone().add(V(Math.sin(a) * 6.4, .8 + B.alt * .8, Math.cos(a) * 6.4)), look: C.clone().setY(B.alt + 1), fov: 54, kp: 14 }; } if (t < 3.62) return { pos: C.clone().addScaledVector(d, 2.2).addScaledVector(s, 1.4).setY(H + 1.2), look: P.at(1.2), fov: 50, kp: 60 }; return { pos: C.clone().addScaledVector(s, 9.5).addScaledVector(d, -2).setY(1.6), look: C.clone().setY(2), fov: 58, kp: 60 }; } };
  },
  // he raises the spear and the sun answers in green
  spear(D, g, P, B, d) {
    const f = g.fx, s = V(d.z, 0, -d.x), C = B.pos.clone(); let sun = null, k = 0;
    const ev = [[0, () => { P.an.play(P.clips.range, { rate: .5 }); g.audio.tone(200, 700, 1, .2, 'triangle', { wet: .7, a: .5 }); }], [.6, () => { P.an.rate = 0; P.an.t = .5; }], ...rows(4, .7, .16, i => { f.ring(P.pal.a, C.clone().setY(8), .5, 3 + i * 1.4, 2.4, { up: true, face: V(0, 1, 0), w: .06 }); lights.flash(P.tip(), P.pal.a, 10, .4, 1.6); g.audio.tone(600 + i * 200, 620 + i * 200, .5, .14, 'triangle', { wet: .8 }); }),
      [1.25, () => D.lances(P, 26, .068, { spread: 2.2, scene: 1 })], ...rows(9, 1.42, .19, i => { D.ultHit(.032); B.an.impulse(rand(-120, 120), rand(-90, 90)); f.star(B.hitPoint(P.pos), P.pal.a, 1.8, .1); if (i % 4 === 2) g.impact(.5, P.pal.hot); }),
      [3.0, () => { sun = f.orb(P.pal); g.audio.noise(.8, .4, 200, 2400, { Q: 1, a: .6 }); g.slow(.6, .4); }], [3.55, () => { P.an.play(P.clips.range, { t: .74, blend: .03 }); g.audio.swing(1); }],
      [3.72, () => { const r = f.ray(P.pal), top = C.clone().setY(13); r.life(.8, q => r.set(top, C.clone().setY(.05), 1.7 * (1 - q * q), 1)); sun?.end(); sun = null; f.crack(C, 6, 8, P.pal.a); f.burst(C.clone().setY(1), P.pal, 2.8); f.ring(P.pal.a, C, .5, 13, .8, { w: .24 }); f.ring('#ffffff', C, .4, 7, .4, { w: .1 }); f.chunks(C, 30, 13); for (let i = 0; i < 10; i++) { const a = i * .628; f.puff(C.clone().add(V(Math.sin(a) * 2.6, .2, Math.cos(a) * 2.6)), i % 2 ? '#4aa52c' : '#79d63c', 2, 1.9, 3, 2.6, 1.1); } g.addPool(C.clone(), 4.4, 6); g.audio.boom(1.5); g.shake(1); g.impact(1, P.pal.hot); g.fov(12); D.ultFinal(.66); }]];
    return { ev, dur: 4.8, end: () => sun?.end(), tick: (t, dt) => { if (sun) { k = Math.min(1, k + dt * 1.8); sun.set(C.clone().setY(8.2), 1 + k * 3.4, 1); } }, cam: t => { if (t < 1.2) return { pos: P.pos.clone().addScaledVector(d, 2.1).addScaledVector(s, -.9).setY(.7 + t * .2), look: P.pos.clone().setY(1.55 + t * .15), fov: 44, kp: 40 }; if (t < 3) { const a = -.6 + t * .5, q = d.clone().multiplyScalar(-Math.cos(a)).addScaledVector(s, Math.sin(a)); return { pos: C.clone().addScaledVector(q, 6.6).setY(1.1), look: C.clone().setY(2.1), fov: 56, kp: 20 }; } if (t < 3.6) return { pos: C.clone().addScaledVector(d, 3).addScaledVector(s, 1.4).setY(.5), look: C.clone().setY(5.2), fov: 62, kp: 60 }; return { pos: C.clone().addScaledVector(s, 9.5).addScaledVector(d, -1).setY(1.7), look: C.clone().setY(2.6), fov: 60, kp: 60 }; } };
  },
};
