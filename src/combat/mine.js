// Breach of the Eclipse, first part: the disused mine under the camp, and the thing in plate that sleeps in the ice at the bottom of it.
// RIME_ATTACKS: same format as attacks.js. RIME is laid over Boss (bosses.js: own): a door on his arm stops whatever comes from the front, and he turns slowly. Pit is the task (see ritual.js for the names Game calls).
// The door goes down (low > 0) when the last blow of a string is parried, when he is struck from behind, or when his run ends in the rock. Until then blows from the front hardly count.
import * as THREE from 'three'; import { V, clamp, lerp, rand, smooth, turnTo, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { REACT } from './reactions.js'; import { celEnv } from '../render/cel.js'; import { prop } from '../characters/props.js'; import { HOME, HOIST, WALL } from '../world/mine.js'; import { Actor } from './cataclysm.js'; import { CS, guardClips } from '../anim/guardClips.js'; import { playerClips, STANCES, STYLE } from '../anim/playerClips.js'; import { fightingAs } from './gear.js';
const R_ = () => TUNE.rimeguard, ICE = '#a8ecff', DUST = '#a9bdd8', WARN = { a: '#ff2a3c', b: '#7a0010', hot: '#ffd0d0', style: 3 }, FROST = { a: '#7fe0ff', b: '#1c5a9a', hot: '#f0fcff', style: 4 };
const arc = (r, a) => ({ type: 'arc', r, a }), fin = { fin: 1, heavy: 1 }, h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(4.4, 66), ...o });
/** lances of ice break out of the floor, one after another along a line */
const lances = (B, g) => { const T = R_().lance, d = yawDir(B.yaw), n = B.phase ? 5 : 3; for (let i = 0; i < n; i++) g.rift(B.pos.clone().addScaledVector(d, 4.6 + i * 1.9), T.r, T.delay + i * .13, T.dmg); };
const crown = (B, g) => { const T = R_().lance, n = B.phase ? 8 : 6, r = 6.2, a0 = B.toPlayer(); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; g.rift(B.pos.clone().add(V(Math.sin(a) * r, 0, Math.cos(a) * r)), T.r, T.delay + .35, T.dmg); } };
/** the cold in his chest, let out in one long breath. It reaches far but he cannot turn while it lasts */
const inhale = (B, g) => { const T = R_().breath, b = g.fx.beam(WARN), yaw = B.toPlayer(); B.wind = yaw; g.audio.tell(1); g.audio.noise(.6, .3, 300, 2600, { Q: 1.4, a: .5 }); g.addHaz({ t: 0, step(dt) { this.t += dt; if (B.st !== 'attack') return false; if (this.t < .36) B.wind = turnTo(B.wind, B.toPlayer(), 4 * dt); B.yaw = B.wind; b.set(B.pos, B.wind, T.len, T.w * 1.1, .26); return this.t < .52; }, end: () => b.end() }); };
const breathe = (B, g) => { const T = R_().breath, f = g.fx, d = yawDir(B.wind), n = V(d.z, 0, -d.x); let t = 0, next = 0; g.audio.noise(T.time, .5, 5200, 900, { Q: .7, a: .06 }); g.addHaz({ step(dt) { t += dt; if (B.st !== 'attack' || B.aid !== 'breath') return false; B.yaw = B.wind; const P = g.player, o = B.rig.world('chest'), q = P.pos.clone().sub(B.pos), a = q.dot(d), s = Math.abs(q.dot(n)); for (let i = 0; i < 3; i++) f.nrm.emit({ p: o.clone().addScaledVector(n, rand(-.3, .3)), v: d.clone().multiplyScalar(rand(12, 19)).addScaledVector(n, rand(-2.6, 2.6)).add(V(0, rand(-1.6, .5), 0)), life: rand(.35, .6), s: .25, s1: rand(.9, 1.6), d: 1.2, c: [ICE, '#ffffff', FROST.a][i], pow: .8, t: 1 }); next -= dt; if (next < 0 && a > 0 && a < T.len && s < T.w / 2 && P.receive({ kind: 'r', dmg: T.dmg, src: B.pos.clone() }) !== 'none') next = .34; g.shake(dt * 1.5); return t < T.time; } }); };
export const RIME_ATTACKS = {
  crush: { hits: [h(1.20, 22, { ...fin, s: arc(4.8, 34), down: 1 })], cues: [[1.24, lances]], moves: [[.50, 1.18, 3.0, 6]], range: [0, 9], w: [3, 2.4] },
  sweep: { hits: [h(1.02, 14), h(1.78, 20, { ...fin, back: 1 })], moves: [[.50, 1.00, 2.8, 6], [1.24, 1.76, 2.8, 7]], range: [0, 7], w: [2.6, 2.4] },
  bash: { hits: [h(.92, 16, { ...fin, hand: 'L', s: arc(3.4, 46) })], moves: [[.56, .92, 1.9, 16]], range: [0, 9], w: [2.2, 1.6] },
  drive: { hits: [h(.80, 10, { hand: 'L', s: arc(3.4, 46) }), h(1.36, 10, { hand: 'L', s: arc(3.4, 46) }), h(2.24, 22, { ...fin, s: arc(4.8, 34), down: 1 })], cues: [[2.28, lances]], moves: [[.46, .80, 1.9, 12], [1.06, 1.36, 1.9, 10], [1.70, 2.22, 3.0, 7]], range: [0, 8], w: [0, 2.6] },
  quake: { hits: [{ t: 1.20, kind: 'r', dmg: 18, s: { type: 'circle', r: 4.3 }, heavy: 1 }], cues: [[1.22, crown]], range: [0, 5], w: [1.8, 1.8], tellAt: .34 },
  breath: { hits: [], cues: [[.34, inhale], [.86, breathe]], range: [3, 14], w: [1.6, 2] },
  charge: { hits: [], cues: [[.04, B => B.beginRun()]], range: [5.5, 40], w: [3, 3] },
};
const up = B => Object.getPrototypeOf(B);
export const RIME = {
  reset(n) { up(this).reset.call(this, n); this.low = 0; this.dent = 0; this.shut = false; if (!this.door) { const m = this.door = new THREE.Mesh(prop('slab').geo, celEnv()); m.matrixAutoUpdate = false; m.frustumCulled = false; m.layers.enable(2); this.g.scene.add(m); } this.door.visible = false; },
  clearHaz() { up(this).clearHaz.call(this); this.lane?.end(); this.lane = null; if (this.st === 'run' || this.st === 'runAim') this.st = 'idle'; }, leave() { },
  handPos(H, o = V()) { return H.hand === 'L' ? this.rig.world('haL', o) : o.set(0, this.fig.w.y1 * .86, 0).applyMatrix4(this.rig.weapon.m); },
  covers(p) { return Math.abs(wrap(Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw)) < 1.35; },
  /** in the middle of a swing the arm with the door is out of the way only once the blow has fallen */
  get guarded() { if (this.low > 0 || this.g.task?.st === 'in') return false; const s = this.st; return s === 'idle' || s === 'run' || s === 'runAim' || s === 'attack' && !!this.atk && this.at < (this.atk.hits.at(-1)?.t ?? 9); },
  damage(d, post, o = {}) {
    if (!this.hittable || this.dead) return; const g = this.g, P = g.player; this.blocked = false; const front = this.covers(P.pos);
    if (this.guarded && !o.quiet && !this.floor) {
      if (!front) { this.open('Por trás'); d *= 1.25; }
      else { this.blocked = true; const p = this.rig.world('haL').addScaledVector(yawDir(this.yaw), .2); g.fx.sparks(p, ICE, o.heavy ? 22 : 9, 9); g.fx.ring(FROST.a, p, .1, o.heavy ? 1.8 : 1.0, .2, { up: true, face: yawDir(this.yaw), w: .3 }); g.audio.guard(); this.an.impulse(-26); d *= R_().block; post *= .2; g.task?.refused?.(); if (o.heavy && ++this.dent >= R_().dents) { this.blocked = false; this.open('A porta cede'); } }
    }
    up(this).damage.call(this, d, post, o);
  },
  react(kind, dir, o) { if (this.blocked) { this.blocked = false; return false; } if (this.low <= 0 && this.guarded) return false; return up(this).react.call(this, kind, dir, o); },
  /** the door is knocked aside for a while */
  open(why) { const g = this.g, f = g.fx, p = this.rig.world('haL'); this.low = R_().low; this.dent = 0; g.task && (g.task.opened = (g.task.opened || 0) + 1); f.star(p, ICE, 3.4, .2, 3); f.glass(p, FROST, 26, 9); f.ring(FROST.a, p, .2, 3, .3, { up: true, face: yawDir(this.yaw), w: .2 }); lights.flash(p, FROST.a, 12, .35, 1.3); g.audio.break_(); g.shake(.4); g.hud.hint(why, '#bff0ff'); if (this.st === 'idle' || this.st === 'attack' || this.st === 'run' || this.st === 'runAim') { this.clearHaz(); this.atk = null; this.airY = 0; this.set('recoil', 'recoil'); this.fig.u.uFace.value = 2; this.vel.copy(yawDir(this.yaw)).multiplyScalar(-3); } },
  parried(H) { up(this).parried.call(this, H); if (H.fin && this.st !== 'broken' && !this.dead) this.open('Guarda aberta'); },
  /** he bends behind the door and runs. Nothing in front stops him, and he cannot turn */
  beginRun() { const g = this.g; this.atk = null; this.set('runAim', 'aim'); this.vel.set(0, 0, 0); this.lane = g.fx.beam(WARN); this.runYaw = this.toPlayer(); g.audio.tell(1); g.audio.noise(1, .3, 120, 420, { Q: 2, a: .8 }); if (!g.toldRun) { g.toldRun = 1; g.hud.hint('Deixe a parede pará-lo', '#bff0ff', 1); } },
  far(yaw) { const p = this.pos, d = yawDir(yaw), l = this.g.arenaR - .9, b = p.x * d.x + p.z * d.z; return Math.max(.4, -b + Math.sqrt(Math.max(0, b * b - (p.x * p.x + p.z * p.z - l * l)))); },
  runStep(dt) {
    const g = this.g, T = R_().run, P = g.player, f = g.fx; this.t += dt; this.alive(dt); this.chillT = Math.max(0, this.chillT - dt); if (this.low > 0) this.low = Math.max(0, this.low - dt);
    if (this.st === 'runAim') { const len = T.aim[this.phase], left = len - this.t; if (left > T.lock) this.runYaw = turnTo(this.runYaw, this.toPlayer(), 3.4 * dt); else if (!this.locked) { this.locked = 1; f.glint(this.rig.world('head'), WARN.a, 1.6); g.audio.tell(1); } this.yaw = turnTo(this.yaw, this.runYaw, 9 * dt); this.lane.set(this.pos, this.runYaw, this.far(this.runYaw), T.w * 1.1, this.locked ? .30 : .2); this.vel.multiplyScalar(Math.exp(-9 * dt)); if (left <= 0) { this.locked = 0; this.st = 'run'; this.t = 0; this.ranInto = 0; this.an.play(this.C.clips.ram); this.lane?.end(); this.lane = null; g.audio.roar(); g.shake(.3); } this.pos.addScaledVector(this.vel, dt); return; }
    const d = yawDir(this.runYaw); this.yaw = this.runYaw; this.vel.copy(d).multiplyScalar(T.v * Math.min(1, .35 + this.t * 3)); this.pos.addScaledVector(this.vel, dt); if ((this.stepT = (this.stepT || 0) - dt) < 0) { this.stepT = .16; f.dustRing(this.pos, 1.8); f.puff(this.pos, DUST, 3, 1, 2, .4); g.audio.boom(.3); g.shake(.16); f.speedLines(this.rig.world('chest'), d.clone().negate(), FROST.a, 4); }
    const q = P.pos.clone().sub(this.pos), a = q.dot(d), s = Math.abs(q.x * d.z - q.z * d.x); if (!this.ranInto && a > -.4 && a < 1.9 && s < T.w / 2) { if (P.receive({ kind: 'r', dmg: T.dmg, heavy: 1, src: this.pos.clone() }) !== 'none') this.ranInto = 1; }
    const r = Math.hypot(this.pos.x, this.pos.z); if (r > g.arenaR - .9 && this.pos.x * d.x + this.pos.z * d.z > 0) { this.pos.multiplyScalar((g.arenaR - .9) / r).setY(0); const p = this.pos.clone().addScaledVector(d, 1).setY(1.4); f.chunks(p, 30, 11, '#7d8aa6'); f.glass(p, FROST, 34, 10); f.puff(p, DUST, 14, 1.7, 5, .5); f.crack(this.pos, 3, 5, FROST.a); g.audio.boom(1.4); g.audio.break_(); g.shake(.8); g.hitstop(.05); this.vel.set(0, 0, 0); this.damage(R_().crash, 14, { quiet: 1 }); if (this.st === 'run') this.open('Contra a rocha'); }
  },
  step(dt) { const y0 = this.yaw, s0 = this.st; if ((this.st === 'run' || this.st === 'runAim') && !this.g.over) return this.runStep(dt); if (this.low > 0 && !REACT.has(this.st)) this.low = Math.max(0, this.low - dt); up(this).step.call(this, dt); if ((s0 === 'idle' || s0 === 'attack') && (this.st === s0)) { const v = R_().turn[s0 === 'idle' ? 0 : 1] * (1 + .15 * this.phase) * dt; this.yaw = y0 + clamp(wrap(this.yaw - y0), -v, v); } },
  recover(x) { up(this).recover.call(this, x); this.st = 'idle'; if (this.vel.length() > 6) { this.vel.multiplyScalar(.2); this.an.stop(.2); } },
  swingFx(H) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), p = this.handPos(H).clone();
    if (H.s.type === 'circle' || H.down) { const q = this.pos.clone().addScaledVector(d, H.down ? 2.4 : .9); f.crack(q, H.down ? 3 : 5, 7, FROST.a); f.ring(FROST.a, q, .4, H.down ? 3.4 : H.s.r * 1.25, .34, { w: .24 }); f.dustRing(q, H.down ? 3 : H.s.r); f.chunks(q, 22, 10, '#8b98b4'); f.glass(q.clone().setY(.3), FROST, 26, 11); f.puff(q, DUST, 10, 1.5, 5, .5); lights.flash(q.setY(.8), FROST.a, 12, .35, 1.5); g.audio.boom(1.1); g.audio.glass(.8); g.shake(.55); return; }
    g.audio.swing(1); if (H.hand === 'L') { f.ring(FROST.a, p, .3, 2.0, .24, { up: true, face: d, w: .26 }); f.speedLines(p, d.clone().negate(), FROST.a, 14); g.audio.punch(); g.shake(.25); } else { f.arc(this.pal, this.pos.clone().setY(1.3), this.yaw, H.back ? .08 : -.08, 4.1, .30, H.back ? -1 : 1); f.arc({ ...this.pal, style: 2 }, this.pos.clone().setY(1.3), this.yaw, H.back ? .08 : -.08, 3.5, .22, H.back ? -1 : 1); f.glass(p, FROST, 8, 6); g.audio.noise(.24, .3, 500, 160, { Q: 1 }); g.shake(.18); } lights.flash(p, FROST.a, 7, .25, 1);
  },
  render(dt) { up(this).render.call(this, dt); this.carry(); },
  /** the door hangs on the forearm. Knocked aside it tips over and shows its back */
  carry() { const m = this.door; if (!m) return; m.visible = this.fig.group.visible && !this.gone; if (!m.visible) return; const k = this.rig.scale * 1.12, h_ = this.rig.world('haL'), s = this.rig.world('upL'), up_ = this.rig.world('chest').sub(this.rig.world('hips')).normalize().lerp(V(0, 1, 0), .5).normalize(), n = h_.clone().sub(s).setY(0).normalize().multiplyScalar(.5).add(yawDir(this.yaw + .06)).normalize(), x = V().crossVectors(up_, n).normalize(); up_.crossVectors(n, x); m.matrix.makeBasis(x, up_, n).scale(V(k, k, k)).setPosition(h_.addScaledVector(n, .16).addScaledVector(up_, -.10)); m.material.uniforms.uAura && m.material.uniforms.uAura.value.setRGB(0, 0, 0); },
};
/** how long the two stay with Kaiser before they go down the rails (t = 0) */
const WOKE = 3.2;
export class Pit {
  constructor(g, leg) { this.g = g; this.leg = leg; this.label = 'A porta dele'; this.st = 'in'; this.t = this.et = 0; this.done = {}; this.opened = 0; this.refusals = 0; const A = g.arena; A.resetTower(); A.mound?.(1); this.duel = g.setup.mode === 'duel'; this.t = -WOKE; }
  get entering() { return this.st === 'in'; } get hush() { return this.g.over === 'exit' || this.st === 'in'; } get staged() { return this.st === 'in' || this.g.over === 'exit' && this.et > 1.5; }
  get k() { const l = this.g.boss.low || 0; return l > 0 ? 1 - l / R_().low : 1; } get state() { return this.g.boss.low > 0 ? 'stopped' : 'held'; } get text() { return this.g.boss.low > 0 ? 'Abaixada: bata agora' : 'Erguida: apare ou dê a volta'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  hit() { } refused() { if (this.refusals > 2 || this.g.time - (this.rT || -9) < 6) return; this.rT = this.g.time; this.refusals++; this.g.hud.hint(this.refusals % 2 ? 'A porta segura' : 'Contorne-o, ou apare', '#bff0ff', 1); }
  step(dt) { this.t += dt; if (this.st === 'in') this.enter(dt); }
  /** down the rails with the lamps going out one after another, to a heap of ice that is breathing */
  enter(dt) {
    const g = this.g, B = g.boss, P = g.player, A = g.arena, f = g.fx, t = this.t; g.cine = true; if (t < 0) return this.wake(); this.once('set', 0, () => { P.pos.set(0, 0, 11.2); P.yaw = g.camYaw = Math.PI; P.toMove(); B.pos.copy(HOME); B.yaw = 0; B.set('scene', 'sleep'); g.hud.cine(true); g.hud.talk(); g.audio.music(-1); g.camPos.set(-3.2, 1.5, 8.4); g.camLook.set(0, 1.2, 0); });
    P.yaw = Math.PI; P.vel.set(0, 0, t < 2.4 ? -2.9 : 0); if (t < 3.6) { B.vel.set(0, 0, 0); B.pos.copy(HOME); } if (this.st === 'in' && B.st !== 'scene') B.set('scene', t < 3.4 ? 'sleep' : 'intro');
    this.once('wind', .7, () => { g.audio.noise(2.4, .16, 260, 700, { Q: 2, a: 1, wet: .8 }); A.gutter?.(1); }); this.once('say', 1.0, () => g.hud.talk(HEROES[P.id].name, 'Os trilhos estão congelados, e o gelo é quente no ouvido. Ele zumbe.')); for (const [i, s] of [1.9, 2.6].entries()) this.once('q' + i, s, () => { g.audio.boom(.6); g.shake(.35); f.chunks(HOME, 8, 5, '#9fb8d8'); f.puff(HOME, DUST, 5, 1.2, 2, .4); g.audio.heartbeat(); });
    this.once('burst', 3.4, () => { A.mound?.(0); A.gutter?.(0); g.hud.talk(); const c = HOME.clone().setY(1.2); f.glass(c, FROST, 70, 13); f.chunks(c, 34, 12, '#8b98b4'); f.puff(c, DUST, 20, 1.8, 6, .6); f.crack(HOME, 5, 8, FROST.a); f.ring(FROST.a, HOME, .5, 8, .5, { w: .2 }); lights.flash(c, FROST.a, 14, .7, 1.2); g.audio.glass(1.4); g.audio.boom(1.4); g.shake(.9); g.impact(.7, B.pal.hot, c); B.set('scene', 'intro'); }); this.once('cry', 4.55, () => { g.audio.roar(); g.shake(.6); f.ring(FROST.a, HOME, .5, 9, .5, { w: .2 }); g.hud.phaseCard(...B.C.phases[0]); });
    this.once('go', 6.1, () => this.begin(['crush']));
  }
  /** the vision begins: Mikhail and Thomas come to their senses with Kaiser, hurt, between them */
  wake() {
    const g = this.g, P = g.player, B = g.boss; this.once('woke', -WOKE, () => { B.pos.copy(HOME); B.yaw = 0; B.set('scene', 'sleep'); g.hud.cine(true); g.hud.talk(); g.audio.music(-1); g.audio.heartbeat?.(); this.gather(); g.camPos.set(1.9, 1.5, 8.6); g.camLook.set(.2, .5, 11.4); });
    P.pos.set(-.9, 0, 11.3); P.yaw = 1.35; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); B.pos.copy(HOME); if (B.st !== 'scene') B.set('scene', 'sleep'); this.once('k', -1.7, () => g.audio.heartbeat?.());
  }
  gather() {
    const g = this.g, other = { mikhail: 'thomas', thomas: 'mikhail' }[g.player.id]; this.people = [];
    if (g.figs.kaiser) { const k = new Actor(g, g.figs.kaiser, guardClips, CS, { freq: 1.6, stride: .36, lean: 8 }); k.pos.set(.3, 0, 11.4); k.yaw = 2.5; k.an.play(guardClips.lie); this.people.push(k); }
    if (other && g.figs[other]) { const mv = fightingAs(other).moves, a = new Actor(g, g.figs[other], playerClips(mv, other), STANCES[mv], STYLE[mv], PAL[other]); a.pos.set(1.5, 0, 11.5); a.yaw = -1.55; this.people.push(a); this.cast = { [other]: 1 }; /* not on the field as a partner meanwhile (trio.js) */ }
    for (const a of this.people) a.fig.u.uDissolve.value = 0;
  }
  leave() { for (const a of this.people || []) a.hide(); this.people = this.cast = null; }
  render(dt) { for (const a of this.people || []) a.render(dt); }
  begin(queue) { this.leave(); const g = this.g, B = g.boss; this.st = 'fight'; g.arena.mound?.(0); g.arena.gutter?.(0); g.cine = false; g.hud.cine(false); g.hud.talk(); g.lock = true; g.input.flush(); B.queue = queue; B.recover(.2); g.audio.music(1); }
  resume() { this.begin([...this.g.boss.C.opener[this.g.boss.phase]]); }
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.duel.shut(); }
  /** the cold goes out of the mine with him, the way to the hoist is open, and from above comes the sound of an alarm */
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, A = g.arena, f = g.fx, t = this.et += dt, on = (k, at, fn) => this.once(k, at, fn, t); B.vel.multiplyScalar(Math.exp(-6 * dt)); B.execReady = false; if (t < 1.5) P.vel.multiplyScalar(Math.exp(-5 * dt));
    on('set', 1.5, () => { B.pos.set(-2.6, 0, -1.2); B.yaw = .5; P.toMove(); P.alt = 0; P.pos.set(.8, 0, 3.6); P.yaw = Math.PI; }); on('fall', 2.2, () => { const p = B.pos.clone().addScaledVector(yawDir(B.yaw), 1); f.dustRing(p, 3); f.puff(p, DUST, 12, 1.5, 4, .5); f.glass(B.rig.world('chest'), FROST, 50, 9); g.audio.boom(1.2); g.shake(.5); A.setPhase(0); A.setLamps?.(1); });
    on('ice', 3.4, () => { const c = V(0, 1.6, -WALL + 1.8); A.thaw?.(); f.glass(c, FROST, 80, 12); f.puff(c, DUST, 16, 1.7, 5, .6); g.audio.glass(1.5); g.audio.break_(); g.shake(.5); lights.flash(c, FROST.a, 14, .7, 1.2); }); if (this.duel) return t > 5.0;
    on('bell', 4.5, () => { g.audio.bell(); g.shake(.2); f.puff(V(0, 8, -6), DUST, 8, 1, 1, -.4); }); on('bell2', 5.5, () => { g.audio.bell(); g.audio.boom(.7); g.shake(.35); }); on('say', 4.8, () => g.hud.talk(HEROES[P.id].name, 'É o alarme. Eles estão no acampamento.')); if (t > 5.0) { P.yaw = Math.PI; P.vel.set(0, 0, -5.4); P.passing = 1; } on('dark', 7.2, () => { g.hud.talk(); g.hud.dark(true); }); return t > 8.2;
  }
  cam() {
    const g = this.g, P = g.player; if (this.st === 'in') { const t = this.t; if (t < 0) { const u = smooth(-WOKE, 0, t); return { pos: V(lerp(1.9, 1.2, u), lerp(1.5, 1.8, u), lerp(8.6, 8.2, u)), look: V(.2, .55, 11.4), fov: 48, kp: 5 }; } if (t < 1.8) return { pos: V(lerp(-3.0, -2.2, t / 1.8), 1.5, lerp(8.6, 5.2, t / 1.8)), look: P.pos.clone().setY(1.2), fov: 50, kp: 4 }; if (t < 3.4) { const u = smooth(1.8, 3.4, t); return { pos: V(lerp(2.4, 1.6, u), .9, lerp(1.6, -.6, u)), look: HOME.clone().setY(.9), fov: 46, kp: 5 }; } const u = smooth(3.4, 6, t); return { pos: V(lerp(2.2, -2.8, u), lerp(.7, 1.0, u), lerp(.2, 1.0, u)), look: HOME.clone().setY(1.9), fov: 54, kp: 5 }; }
    const t = this.et; if (t < 3.2) return { pos: V(1.0, 1.0, 2.9), look: g.boss.pos.clone().setY(.9), fov: 50, kp: 5 }; if (t < 4.6) return { pos: V(2.4, 1.8, -5.4), look: V(0, 1.5, -WALL), fov: 50, kp: 6 }; return { pos: V(1.7, 1.6, Math.max(P.pos.z + 4.2, -8)), look: V(0, 1.4, HOIST.z - 2), fov: 52, kp: 4 };
  }
  next() { return this.duel ? null : { boss: 'camp', arena: 'warcamp', retry: 'Tentar de novo a partir do acampamento' }; }
  card() { return { title: 'A mina está em silêncio', line: 'Dentro da armadura só havia gelo, em forma de homem.', rows: [['Vezes que a guarda dele foi aberta', this.opened]], rank: 1 }; }
  dispose() { this.leave(); this.g.player.passing = 0; if (this.g.boss.door) this.g.boss.door.visible = false; }
}
