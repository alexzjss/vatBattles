// Ritual of Ouroboros, first part: Omega on top of the tower, racing a summoning.
// RITUAL_ATTACKS: his moves here. Same format as omega.js, plus serpents: [times] the book spits one, channel: [from, to] he chants and the ritual runs.
// Ritual: the bar and the three ways out of the roof. A battle gets one through `task` in bosses.js, and Game only knows these names, so other battles can bring their own:
//   k, state, label        what the HUD shows                    step(dt)   fixed step while the fight runs
//   hit(d, heavy)          the boss lost d health                won()      the boss reached the end of his bar
//   fell()                 the hero went over an open rim        frame(dt)  every frame once over === 'exit'; returns true when it is time for the end screen
//   staged, cam()          true while the task directs the camera     next()     { boss, arena, drop, ... } where the battle goes on, or nothing: then card() gives the end screen
import { V, clamp, rand, yawDir, smooth } from '../core/math.js'; import { TUNE } from './tuning.js'; import { OMEGA_ATTACKS as O } from './omega.js'; import { JADE } from '../world/rite.js'; import { lights } from '../vfx/vfx.js';
export const RITUAL_ATTACKS = {
  combo: O.combo, dash: O.dash, flurry: O.flurry, step: O.step, pyre: { ...O.pyre, w: [1.2, 1.6, 1.4] }, rifts: { ...O.rifts, w: [1, 1.4, 1.6] },
  serpents: { hits: [], roof: 1, serpents: [.62, 1.02, 1.42], range: [4, 30], w: [3, 3, 3] },
  chant: { hits: [], roof: 1, center: 1, channel: [.7, 4.6], range: [4, 30], w: [2.4, 2.6, 2.8] },
};
const T = () => TUNE.ritual;
export class Ritual {
  constructor(g) { this.g = g; this.k = 0; this.since = 0; this.state = 'held'; this.label = 'Ritual'; this.hum = 0; this.book = 3; this.poke = 0; this.out = null; this.et = 0; this.rite = g.arena.rite; if (this.rite) this.rite.eye = g.camPos; /* no rite where the battle only passes through (a leg that brings its own task) */ }
  get staged() { return this.over_ ?? this.g.over === 'exit'; } set staged(v) { this.over_ = v || undefined; }
  get chanting() { const B = this.g.boss, c = B.st === 'attack' && B.atk?.channel; return !!c && B.at >= c[0] && B.at < c[1]; }
  /** knocked down, staggered or on his knees he cannot conjure at all */
  get helpless() { return ['broken', 'exec', 'execDown', 'stagger', 'crumple', 'air', 'blown', 'wall', 'down', 'held', 'clash', 'rush', 'recoil', 'phase', 'yield'].includes(this.g.boss.st); }
  step(dt) {
    const g = this.g, B = g.boss, R = T(); if (g.over) return; this.since += dt; const ch = this.chanting; this.state = ch ? 'chant' : this.helpless ? 'stopped' : this.since > R.calm ? 'free' : 'held';
    this.k = Math.min(1, this.k + dt * (this.state === 'stopped' || g.player.on('tsukuyomi') ? 0 : R.fill[this.state]) * (1 + (g.diff.dmg - 1) * R.diff)); this.rite.show(this.k, { chant: 1, free: .45, held: .1, stopped: 0 }[this.state], ch ? .16 : 0);
    if (ch) { if (!this.was) { this.poke = 0; g.audio.bell(); g.hud.hint('Ele está entoando. Golpeie!', JADE.a, 1); } if ((this.hum -= dt) < 0) { this.hum = .42; g.audio.tone(98, 104, .5, .12, 'sawtooth', { a: .12, wet: .6 }); g.audio.tone(147, 155, .5, .08, 'triangle', { a: .12, wet: .6 }); g.fx.ring(JADE.a, V(), .6, 4.4, .7, { w: .08, pow: 1.2 }); } if (Math.random() < dt * 40) { const a = rand(6.283), q = V(Math.sin(a) * 4, .1, Math.cos(a) * 4); g.fx.add.emit({ p: q, v: this.rite.heart.clone().sub(q).multiplyScalar(.9), life: .9, s: .11, c: JADE.a, pow: 1.8 }); } } this.was = ch;
    // from the second phase on the book also strikes by itself, but only while his sword rests
    if (B.phase > 0 && (B.st === 'idle' || ch) && !g.cine) { if ((this.book -= dt) < 0) { this.book = rand(...R.book) / (ch ? 1.6 : 1); if (B.dist() > 3) B.tome?.spit(g); } }
    if (this.k >= 1) this.leave('full');
  }
  hit(d, heavy) { const g = this.g; if (g.over) return; this.k = Math.max(0, this.k - d * T().push); this.since = 0; this.rite.jolt = 1; if (this.chanting) { this.poke += d; if (heavy || this.poke > T().poise) this.snap(); } }
  /** the chant is broken: the ritual loses ground and he reels */
  snap() { const g = this.g, B = g.boss, p = B.rig.world('chest'); this.k = Math.max(0, this.k - T().snap); B.set('recoil', 'recoil'); B.vel.copy(yawDir(B.yaw)).multiplyScalar(-5); B.posture = Math.min(99, B.posture + 14); g.hud.call('Cântico interrompido', JADE.a); g.audio.glass(1); g.fx.glass(p, JADE, 26, 9); g.fx.ring(JADE.a, p, .3, 4, .4, { up: true, face: yawDir(B.yaw), w: .14 }); g.shake(.35); lights.flash(p, JADE.a, 13, .4, 1.4); }

  // ---- the way out ----
  leave(kind) { const g = this.g; if (g.over) return; this.out = kind; this.et = 0; this.done = {}; this.mark = Math.round(this.k * 100); g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.boss.clearHaz(); g.clearHazards(); g.boss.execReady = false; g.audio.music(-1); g.hud.cine(true); }
  won() { this.leave('beaten'); this.weak = true; }
  fell() { const g = this.g, P = g.player; this.leave('fell'); this.state = 'free'; const d = P.pos.clone().setY(0).normalize(); this.dir = d; P.damage(Math.min(P.hp - 1, T().fall * g.diff.dmg), true); g.audio.hurt(); g.audio.noise(1.6, .5, 300, 1600, { Q: .8, a: .3 }); g.slow(.35, .45); g.hud.call('Pela beirada', '#f3e9da'); }
  once(k, at, fn, t = this.et) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  frame(dt) {
    this.et += dt; const g = this.g, B = g.boss, P = g.player, t = this.et; if (this.out === 'fell') { this.once('dark', 1.5, () => g.hud.dark(true)); return t > 2.4; }
    let q = t; if (this.out === 'beaten') { // wounded, he drags himself to the circle and gives it all he has left
      this.once('go', 2.2, () => { B.blink(V()); B.vel.set(0, 0, 0); B.alt = 0; B.seize('scene', 'chant'); g.hud.call('Com o que resta das forças dele', JADE.a); g.audio.bell(); }); if (t > 2.6 && !this.at) { this.k = Math.min(1, this.k + dt / 1.1); this.state = 'chant'; this.rite.show(this.k, 1, .6); } q = this.k >= 1 ? (this.at ??= t, t - this.at) : -1; if (q < 0) return false;
    }
    const heart = this.rite.heart.clone(), once = (k, at, fn) => this.once(k, at, fn, q); once('up', 0, () => { this.k = 1; this.state = 'done'; if (this.out === 'full') { B.alt = 0; B.blink(V()); B.seize('scene', 'chant'); } this.rite.show(1, 1, .6); g.audio.bell(); g.audio.roar(); g.shake(.5); g.impact(.6, JADE.hot, heart); });
    if (q < 2.9) { g.shake(dt * (1 + q * .9)); if (Math.random() < dt * 60) { const a = rand(6.283), r = rand(1, 5); g.fx.add.emit({ p: V(Math.sin(a) * r, .1, Math.cos(a) * r), v: V(0, rand(5, 13), 0), life: .8, s: .1, c: JADE.a, pow: 2 }); } }
    once('burn', .8, () => g.fx.flames(heart, .9, 30)); once('gone', 1.35, () => { this.rite.take(); g.fx.burst(heart, { a: '#e8c51a', b: '#16051c', hot: '#fff3b0', style: 1 }, 2.2); g.fx.chunks(heart, 20, 8, '#c3c6d6'); g.impact(1, '#ffffff', heart); g.audio.boom(1.4); g.shake(.8); g.hud.phaseCard('O ritual está completo', 'Azazel'); });
    // a darkness in the light, and two yellow eyes that open in it: all of him that the roof shows
    if (q > 1.4 && q < 3.1 && Math.random() < dt * 45) g.fx.puff(V(0, 3.7 + rand(-.9, .5), 0), '#120a18', 2, 1.9, .5, .5, .8);
    if (q > 1.7 && q < 3.3) for (const s of [-1, 1]) if (Math.random() < dt * 50) g.fx.star(V(0, 4.3, 0).add(V(g.cam.matrixWorld.elements[0], 0, g.cam.matrixWorld.elements[2]).multiplyScalar(s * .24)).addScaledVector(yawDir(this.side || 0), .8), '#ffd21a', .62, .1, 3.4);
    once('crack', 1.9, () => { for (let i = 0; i < 7; i++) { const a = i * .9; g.fx.crack(V(Math.sin(a) * (i % 3) * 3.4, 0, Math.cos(a) * (i % 3) * 3.4), 4.5, 1, JADE.a); } g.audio.break_(); }); once('bye', 2.3, () => { B.leave(); });
    once('fall', 2.9, () => { g.arena.collapse(); g.audio.boom(1.6); g.audio.noise(2, .6, 500, 80, { type: 'lowpass', wet: .5 }); g.shake(1); g.fx.puff(V(0, .3, 0), '#aab0c4', 26, 3, 8, .8, 1.2); g.fx.chunks(V(0, .3, 0), 30, 11, '#7c849c'); }); once('drop', 3.05 + Math.hypot(P.pos.x, P.pos.z) * .055, () => P.plunge()); once('dark', 4.4, () => g.hud.dark(true)); return q > 5.1;
  }
  cam() {
    const g = this.g, P = g.player, C = P.chest(); if (this.out === 'fell') { const d = this.dir, s = V(-d.z, 0, d.x), R = g.arenaR; return { pos: d.clone().multiplyScalar(R + 2.6).addScaledVector(s, 4.6).setY(2.6), look: C, fov: 56, kp: 7 }; }
    if (this.out === 'beaten' && !this.at) return this.et < 2.2 ? null : { pos: this.away(5.2, 1.5), look: V(0, 1.9, 0), fov: 48, kp: 4 }; const q = this.et - (this.at || 0); return q < 2.85 ? { pos: this.away(8.8 - q * .5, 1.5), look: V(0, 3.1, 0), fov: 52, kp: 3.4 } : { pos: this.away(10.6, 5.4), look: V(P.pos.x, Math.max(-7, P.alt), P.pos.z).multiplyScalar(.55), fov: 58, kp: 4 };
  }
  /** from the hero's side of the circle, a step to his right so that he does not cover it */
  away(r, y) { const P = this.g.player.pos, a = (this.side ??= Math.atan2(P.x, P.z) + .85); return V(Math.sin(a) * r, y, Math.cos(a) * r); }
  /** where the battle goes on. drop: the hero arrives falling through the hole in the ceiling */
  next() { const B = this.g.boss; return this.out === 'fell' ? { boss: 'ritual', arena: 'hall', task: Below, retry: 'Tentar de novo dentro da torre', drop: 1, hp: B.hp, phase: B.phase, k: this.k } : { boss: 'azazel', arena: 'hall', drop: 1, weak: this.weak };
  }
}
/** what the book does during a fight: a glint, then a serpent. Mixed into Tome so world/rite.js stays free of combat. */
export const spit = { spit(g, big) { this.shots.push({ t: .42, big }); this.glow = 1; g.fx.glint(this.mouth(), JADE.a, 1.1); lights.flash(this.pos, JADE.a, 6, .4, .9); g.audio.tell(0); }, step(dt, g) { this.shots = this.shots.filter(s => { if ((s.t -= dt) > 0) return true; const P = g.player.pos, m = this.mouth(); g.serpent(m, Math.atan2(P.x - m.x, P.z - m.z) + rand(-.28, .28)); this.glow = .5; return false; }); } };
/** After a fall: Omega lands behind the hero and the duel goes on, but the circle is up there and nobody holds the ritual back. */
export class Below extends Ritual {
  constructor(g, leg) { super(g); this.below = true; this.k = Math.min(.55, leg.k); this.state = 'free'; this.staged = true; this.t = 0; this.done = {}; const B = g.boss; B.phase = leg.phase; B.hp = B.hpGhost = leg.hp; g.arena.setPhase(B.stage, true); }
  step(dt) {
    const g = this.g, B = g.boss; if (g.over) return; this.rite.show(this.k, .5, .3);
    if (this.staged) { const t = this.t += dt; this.once('hide', 0, () => { B.pos.set(0, 0, -4); B.alt = 30; B.valt = -6; B.seize('scene', 'hop'); }, t); if (t > 1.0 && !this.done.land) { B.valt -= 24 * dt; B.alt = Math.min(B.alt, 13) + B.valt * dt; if (B.alt <= 0) { this.done.land = 1; B.alt = B.valt = 0; B.yaw = B.toPlayer(); B.set('scene', 'pyre'); B.an.t = .8; g.fx.crack(B.pos, 3, 4, B.pal.a); g.fx.dustRing(B.pos, 3); B.burn(B.pos, 1.6, 26); g.audio.boom(1); g.shake(.6); } }
      this.once('go', 2.6, () => { this.staged = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .6; g.audio.music(B.stage + 1); g.hud.phaseCard('Ninguém segura o ritual', 'Dentro da torre'); g.input.flush(); }, t); return; }
    this.k = Math.min(1, this.k + dt / T().below); if (this.k >= 1) this.leave('full');
  }
  hit() { }
  frame(dt) {
    const g = this.g, B = g.boss, t = this.et += dt; if (this.out === 'beaten') { this.once('last', 1.5, () => { g.hud.call('Com o que resta das forças dele', JADE.a); g.audio.bell(); }); if (t > 1.5) { this.k = Math.min(1, this.k + dt); this.rite.show(this.k, 1, this.k); } return t > 4; }
    this.once('up', 0, () => { this.k = 1; this.state = 'done'; B.alt = 0; B.vel.set(0, 0, 0); B.seize('scene', 'chant'); this.rite.show(1, 1, 1); g.audio.bell(); g.audio.roar(); g.shake(.6); g.hud.phaseCard('O ritual está completo', 'Azazel'); }); this.once('bye', 1.5, () => B.leave()); if (t < 2.4) g.shake(dt * 1.6); return t > 2.6;
  }
  next() { return { boss: 'azazel', arena: 'hall', weak: this.weak }; }
  cam() { const g = this.g, B = g.boss, P = g.player, d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(-d.z, 0, d.x); if (this.staged) return { pos: P.pos.clone().addScaledVector(d, 3.6).addScaledVector(s, 1.8).setY(1.7), look: P.pos.clone().lerp(B.pos, .45).setY(this.t < 1.5 ? 2.4 : 1.3), fov: 54, kp: 5 }; return { pos: B.pos.clone().addScaledVector(d, 4.4).addScaledVector(s, 1.4).setY(1.2), look: B.pos.clone().setY(2.2), fov: 54, kp: 3 }; }
}
