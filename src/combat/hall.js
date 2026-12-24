// Castle Machiavelli, second part: the hall under the dome. The army stands in the yard and only a few are sent in (Muster, a Ward with other doors); then Bruce, the prince's sword.
// Bruce: BRUCE_ATTACKS in the format of attacks.js, BRUCE laid over Boss, Duelist the task. His smoke hides him: a glint and the sound of the blade say where he comes from, always before he can hit.
import * as THREE from 'three'; import { V, clamp, lerp, rand, smooth, turnTo, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { Squad } from './squad.js'; import { Ward, armed } from './castle.js'; import { celEnv, prep } from '../render/cel.js'; import { bay, GATES, MOON } from '../world/dome.js';
const RED = '#ff2a3c', GOLD = '#ffd27a', FOG = '#7f86a6', PALE = '#dfe6ff', H_ = () => TUNE.muster, B_ = () => TUNE.bruce, fin = { fin: 1, heavy: 1 };
const horn = g => { g.audio.tone(294, 294, .8, .16, 'sawtooth', { a: .06, wet: .8 }); g.audio.tone(440, 440, 1.0, .13, 'sawtooth', { a: .06, at: .30, wet: .8 }); }, step_ = (g, v = 1) => { g.arena.stomp?.(); g.audio.boom(.45 * v); g.audio.noise(.10, .20 * v, 260, 120, { Q: 1, wet: .5 }); g.shake(.12 * v); };

/** the yard sends them in through the two arches without a rail */
export class Muster extends Ward {
  constructor(g, leg) { super(g); this.label = 'Soldados'; this.st = leg ? 'in' : 'fight'; this.it = 0; }
  get entering() { return this.st === 'in'; } get hush() { return super.hush || this.st === 'in'; } get staged() { return this.st === 'in' || super.staged; }
  /** up out of the dark: first the glass and the moon, then what stands round it */
  enter(dt) {
    const g = this.g, P = g.player, t = this.it += dt, on = (k, at, fn) => this.once(k, at, fn, t); g.cine = true; on('set', 0, () => { P.pos.set(0, 0, 9.5); P.yaw = g.camYaw = Math.PI; P.toMove(); g.audio.music(-1); g.camPos.set(1.4, 1.0, 5); g.camLook.set(-5, 9, -8); }); P.vel.set(0, 0, t < 2.6 ? -2.0 : 0); if (t < 2.6) P.pos.z = Math.max(4.5, P.pos.z); on('army', 1.9, () => { step_(g, 1.2); horn(g); g.arena.army.raiseTo = 1; }); on('card', 2.4, () => g.hud.phaseCard(...g.boss.C.phases[0])); on('st2', 2.7, () => step_(g, 1.3));
    on('go', 4.0, () => { this.st = 'fight'; g.arena.army.raiseTo = 0; g.cine = false; g.hud.cine(false); g.lock = true; g.input.flush(); g.audio.music(1); });
  }
  build() { const g = this.g, T = H_(); this.built = true; this.sq = new Squad(g, T.at + 1, { down: () => this.down(), hit: () => { } }); this.sq.all.forEach(armed); this.left = this.all = T.all; this.queue = T.all - T.first; for (let i = 0; i < T.first; i++) { const B = this.sq.all[i], x = (i - (T.first - 1) / 2) * 4.2; B.enlist(this.sq, V(x, 0, -5 - (i % 2)), 0); B.set('intro', 'intro'); B.an.t = i * .2; } this.side = 0; this.tell(); }
  tell() { super.tell(); const e = document.querySelector('#bn'); if (e) e.textContent = 'Soldado do Castelo'; }
  step(dt) {
    if (!this.built) this.build(); if (this.st === 'in') this.enter(dt); const g = this.g, S = this.sq, A = g.arena, T = H_(); for (const B of S.all) { if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } B.passing = B.st === 'enter' && Math.hypot(B.pos.x, B.pos.z) > A.R - 1; B.alt = B.passing ? clamp((16.6 - Math.hypot(B.pos.x, B.pos.z)) / 2, -1, 0) * 1.2 : B.st === 'enter' ? 0 : B.alt; } S.step(dt); for (const B of S.all) if (!B.out && B !== g.boss) A.fit(B); if (g.over || g.cine) return; this.t += dt;
    this.once('look', 1.0, () => { horn(g); A.army.raiseTo = .8; }); this.once('tip', 1.8, () => { step_(g); g.hud.call('Duzentos lá fora. Só entram poucos por vez', PALE, 1); }); this.once('rest', 4, () => { A.army.raiseTo = 0; }); S.drill(dt, this.moves);
    if (this.queue > 0 && S.live.length < T.at && (this.gap -= dt) < 0) { const i = GATES[this.side++ % 2], a = bay(i, 17.6), to = bay(i, 8.6).add(V(0, 0, rand(-1.4, 1.4))), B = S.send(a, to); if (B) { this.queue--; this.gap = T.gapIn; step_(g, .8); g.fx.dustRing(bay(i, 12), 1.6); } }
    if (this.left <= 0 && S.all.every(B => B.dead || B.out)) this.clear();
  }
  get moves() { return [{ id: 'thrust', from: 4.0, w: 3 }, { id: 'sweep', from: 3.5, w: 3 }, { id: 'chop', from: 2.9, w: 2 }, { id: 'ram', from: 6.4, w: 3 }]; }
  /** they stop, all of them at once: somebody has raised a hand */
  frame(dt) { const g = this.g, A = g.arena, P = g.player, t = this.et += dt, on = (k, at, fn) => this.once(k, at, fn, t); P.vel.multiplyScalar(Math.exp(-6 * dt)); if (P.st === 'move') P.yaw = turnTo(P.yaw, Math.PI, 3 * dt); on('a', .9, () => { step_(g, 1.4); A.army.raiseTo = 1; }); on('b', 1.5, () => { step_(g, 1.6); A.army.raiseTo = 0; g.audio.music(-1); }); on('say', 1.9, () => g.hud.talk('Bruce', 'Chega. Este é meu.')); on('dark', 3.4, () => { g.hud.talk(); g.hud.dark(true); }); return t > 4.2; }
  cam() { if (this.st === 'in') { const u = smooth(.7, 2.2, this.it), v = smooth(2.6, 4, this.it); return { pos: V(lerp(1.4, 3.2, u), lerp(1.0, 2.1, u), lerp(5, 7.6, u)), look: V(lerp(lerp(-5, -3, u), 0, v), lerp(9, 1.4, u), lerp(-8, -9, u)), fov: lerp(62, 56, u), kp: 7 }; } const u = clamp(this.et / 3.4); return { pos: V(3.4 - u * 1.2, 1.5, 7.4 - u), look: V(-1.6, 3.0 + u * .8, -10), fov: 58, kp: 5 }; }
  next() { return { boss: 'bruce', arena: 'dome', retry: 'Tentar de novo a partir de Bruce' }; }
  render(dt) { super.render(dt); }
  dispose() { if (this.g.arena.army) this.g.arena.army.raiseTo = 0; if (!this.built) return; this.sq.dispose(); this.built = false; }
}

// ---- Bruce ----
const KNIFE = (() => { let g; return () => g ||= (() => { const b = new THREE.ConeGeometry(.045, .34, 4).rotateX(Math.PI / 2).scale(1, .35, 1).translate(0, 0, .16), h = new THREE.CylinderGeometry(.016, .016, .16, 5).rotateX(Math.PI / 2).translate(0, 0, -.08), r = new THREE.TorusGeometry(.032, .009, 4, 8).rotateY(Math.PI / 2).translate(0, 0, -.19); const L = [prep(b.toNonIndexed(), '#eef2ff', 5), prep(h.toNonIndexed(), '#23253a', 2), prep(r.toNonIndexed(), '#b9c2d8', 5)], n = {}; for (const k of ['position', 'normal', 'aColor', 'aMat', 'aSN']) { const s = L[0].attributes[k].itemSize; n[k] = new THREE.Float32BufferAttribute(L.flatMap(q => [...q.attributes[k].array]), s); } const o = new THREE.BufferGeometry(); for (const k in n) o.setAttribute(k, n[k]); return o; })(); })();
/** the look of a thrown knife for Game.wave: the knife itself and a pale streak behind it, so that it can be read */
export function knife(g, size = 1.7) { const m = new THREE.Mesh(KNIFE(), celEnv()), ray = g.fx.ray(PAL.bruce); m.layers.enable(1); m.frustumCulled = false; g.scene.add(m); let t = 0; return { set(p, yaw, k, pal) { t += .3; m.position.copy(p); m.rotation.set(0, yaw, pal ? t : 0); m.scale.setScalar(size); m.visible = k > 0; ray.set(p.clone().addScaledVector(yawDir(yaw), -1.5 * k), p, pal ? .06 : .035, .7); }, end() { m.removeFromParent(); m.material.dispose(); ray.end(); } }; }
const hurl = (B, g, off = 0, v = B_().knife.v) => { const p = B.rig.world('haL'), d = B.toPlayer() + off; g.wave(p.clone().setY(1.3), d, v, false, { y: 1.3, turn: 0, turnFor: 0, dmg: B_().knife.dmg, pal: PAL.bruce, make: () => knife(g) }); g.audio.noise(.10, .3, 5200, 2600, { Q: 5 }); g.fx.glint(p, PALE, .7); };
const one = off => (B, g) => hurl(B, g, off), wink = (B, g) => { const p = B.rig.world('haL'); g.fx.glint(p, GOLD, .9); g.audio.tell(0); };
const fan = (B, g) => { const n = B.phase ? 5 : 3; for (let i = 0; i < n; i++) hurl(B, g, (i / (n - 1) - .5) * (n > 3 ? 1.1 : .62), 15); };
/** the bomb: a wall of smoke where he stood, and he is not in it */
const bomb = (B, g) => { const p = B.pos.clone().setY(.4), f = g.fx; for (let i = 0; i < 5; i++) f.puff(p.clone().add(V(rand(-.8, .8), i * .35, rand(-.8, .8))), i % 2 ? FOG : '#a9b0cc', 9, 2.2, 3.4, .5, 1.5); f.ring(PALE, B.pos, .3, 4, .4, { w: .2 }); g.audio.noise(.9, .5, 500, 140, { Q: .7, a: .02, wet: .4 }); g.audio.boom(.35); };
const veil = (B, g) => { B.veiled = B.gone = B.inv = true; B.trail?.clear(); g.duel.shut?.(); g.hud.call(g.task?.taught ? 'Ouça a lâmina' : 'Fique atento ao brilho', PALE, 1); if (g.task) g.task.taught = 1; };
/** he shows himself: first a glint and a note at the place, then the man. side: from where the hero looks */
const glint = side => (B, g) => { const P = g.player, a = g.camYaw + side + rand(-.45, .45), p = P.pos.clone().addScaledVector(yawDir(a), B_().from); if (Math.hypot(p.x, p.z) > g.arenaR - 1) { const q = P.pos.clone().setY(0).multiplyScalar(-1).normalize(), b = Math.atan2(q.x, q.z) + (Math.sign(Math.sin(side)) || 1) * .7; p.copy(P.pos).addScaledVector(yawDir(b), B_().from); } B.pos.copy(p); B.pos.y = 0; B.vel.set(0, 0, 0); B.yaw = B.toPlayer(); const at = p.clone().setY(1.15); g.fx.glint(at, '#ffffff', 2.6); g.fx.tell(at, GOLD, .55, 1.6); g.fx.ring(PALE, p, .2, 2.2, .5, { w: .12 }); lights.flash(at, PALE, 9, .5, 1.4); const s = wrap(a - g.camYaw); g.audio.tone(1760, 1740, .7, .16, 'triangle', { wet: .7 }); g.audio.noise(.35, .28, 6000, 3000, { Q: 9, a: .05, wet: .5 }); if (Math.abs(s) > 1.2) g.hud.call(Math.abs(s) > 2.3 ? 'Atrás de você' : s > 0 ? 'À sua esquerda' : 'À sua direita', '#ffe0a0', 1); };
const show = (B, g) => { B.veiled = B.gone = B.inv = false; for (const c of B.fig.cloths) c.ready = false; g.fx.puff(B.pos.clone().setY(1), FOG, 10, 1.4, 3, .6, .8); B.fig.ghost(PAL.bruce.a, .3); };
const hide = (B, g) => { bomb(B, g); veil(B, g); };
/** spears out of the yard: three lines across the floor, one after the other */
const volley = (B, g) => { const T = B_().volley, P = g.player; step_(g, 1.4); for (let i = 0; i < 3; i++) { const o = i - 1, a = Math.atan2(P.pos.x, P.pos.z) + Math.PI / 2 + o * .9, at = P.pos.clone().addScaledVector(P.vel, i * .35).add(V(o * 1.6, 0, 0)); spear(g, at, a, T.delay + i * T.gap, T); } };
function spear(g, at, yaw, delay, T) {
  const d = yawDir(yaw), p0 = at.clone().setY(0).addScaledVector(d, -17), f = g.fx, warn = f.beam({ a: RED, b: '#7a0010', hot: '#ffd0d0', style: 3 }), m = new THREE.Mesh(KNIFE(), celEnv()); warn.set(p0, yaw, 34, T.w, .2); m.visible = false; m.scale.set(3.4, 3.4, 9); m.rotation.y = yaw; g.scene.add(m); let cut = 0; g.audio.tell(1);
  const H = g.addHaz({ t: 0, delay, inside: P => Math.abs((P.pos.x - at.x) * d.z - (P.pos.z - at.z) * d.x) < T.w * .5 + .2, step: dt => { H.t += dt; const u = (H.t - delay) / .16 + .5; if (u > 0) { if (!cut) { cut = 1; warn.end(); g.audio.swing(1); g.audio.noise(.25, .3, 2200, 700, { Q: 2 }); } m.visible = u < 1.3; m.position.copy(p0).addScaledVector(d, 34 * u).setY(1.1 - u * .3); f.speedLines(m.position.clone(), d.clone().negate(), PALE, 3); } if (H.t >= delay && H.t < delay + .1 && !H.done && H.inside(g.player) && g.player.receive({ kind: 'r', dmg: T.dmg, src: p0.clone() }) !== 'none') H.done = 1; return H.t < delay + .22; }, end: () => { if (!cut) warn.end(); m.removeFromParent(); m.material.dispose(); } });
}
const arc = (r, a) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(3.2, 78), ...o });
export const BRUCE_ATTACKS = {
  three: { hits: [h('gyaku', .52, 10), h('kesa', .88, 10), h('dou', 1.46, 16, { ...fin, s: arc(3.6, 78) })], moves: [[.22, .52, 1.9, 13], [.64, .88, 1.9, 10], [1.10, 1.46, 1.9, 13]], range: [0, 6.5], w: [3, 2] },
  five: { hits: [h('dou', .48, 8), h('gyaku', .76, 8), h('kesa', 1.04, 8), h('gyaku', 1.32, 9), h('a5', 1.98, 18, { ...fin, s: arc(4, 30) })], moves: [[.2, .48, 1.9, 13], [.56, .76, 1.9, 10], [.84, 1.04, 1.9, 10], [1.12, 1.32, 1.9, 10], [1.6, 1.98, 2.1, 14]], range: [0, 6.5], w: [.7, 2.6] },
  line: { hits: [h('nuki', .94, 18, { ...fin, s: arc(3.9, 70) })], moves: [[.68, .94, 1.9, 44]], range: [4.2, 20], w: [2.4, 2.4] },
  knives: { hits: [], cues: [[.30, wink], [.60, one(0)], [.94, one(0)], [1.28, one(0)]], range: [4, 20], w: [2.6, 1.8] },
  spread: { hits: [], cues: [[.36, wink], [.72, fan]], range: [3.4, 14], w: [1.6, 2.2] },
  smoke: { hits: [h('dou', 2.10, 17, { ...fin, s: arc(3.7, 80) })], cues: [[.46, hide], [1.28, glint(.9)], [1.66, show]], moves: [[1.70, 2.10, 1.9, 17]], range: [0, 20], w: [1.8, .5] },
  twice: { hits: [h('dou', 2.10, 13, { s: arc(3.7, 80) }), h('a5', 3.60, 18, { ...fin, s: arc(4.2, 40) })], cues: [[.46, hide], [1.28, glint(-1.1)], [1.66, show], [2.42, hide], [2.78, glint(2.6)], [3.16, show]], moves: [[1.70, 2.10, 1.9, 17], [3.20, 3.60, 2.0, 17]], range: [0, 20], w: [0, 2] },
  drop: { hits: [{ t: 1.0, n: 'kiri', kind: 'r', dmg: 17, s: { type: 'circle', r: 2.8 }, heavy: 1 }], leap: [.46, 1.0], range: [3, 12], w: [1.5, 1.4] },
  signal: { hits: [], cues: [[.16, (B, g) => { horn(g); }], [1.04, volley]], range: [0, 40], w: [0, 1] },
};
const up = B => Object.getPrototypeOf(B);
export const BRUCE = {
  set(st, clip, o) { if (this.veiled && st !== 'attack') { this.veiled = this.gone = this.inv = false; } up(this).set.call(this, st, clip, o); },
  reset(n) { this.veiled = 0; up(this).reset.call(this, n); },
  /** beaten, he drops the last of his smoke and is gone. He is not killed here */
  leave() { const g = this.g; this.gone = true; this.trail?.clear(); bomb(this, g); g.audio.vanish(); },
};
export class Duelist {
  constructor(g, leg) { this.g = g; this.leg = leg; this.st = leg ? 'in' : 'fight'; this.it = 0; this.et = 0; this.done = {}; const A = g.arena; A.resetTower(); }
  get entering() { return this.st === 'in'; } get hush() { return this.g.over === 'exit' || this.st === 'in'; } get idle() { return true; } get staged() { return this.st === 'in' || this.g.over === 'exit' && this.et > .1; }
  once(k, at, fn, t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** he was looking at the moon. He does not hurry */
  enter(dt) {
    const g = this.g, P = g.player, B = g.boss, t = this.it += dt, on = (k, at, fn) => this.once(k, at, fn, t); g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); on('set', 0, () => { P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; P.toMove(); B.pos.set(0, 0, -5.5); B.yaw = 0; B.seize('scene', 'intro'); g.audio.music(-1); g.camPos.set(1.1, .55, -1.9); g.camLook.set(-1.4, 3.6, -9); }); on('say', .8, () => g.hud.talk('Bruce', 'Seis homens. Ele só mandou seis.')); on('card', 2.5, () => { g.hud.talk(); g.hud.phaseCard(...B.C.phases[0]); g.audio.noise(.3, .3, 4200, 6400, { Q: 6, wet: .6 }); g.fx.glint(B.rig.world('haR'), '#ffffff', 1.4); });
    on('go', 3.9, () => { this.st = 'fight'; g.cine = false; g.hud.cine(false); g.lock = true; g.input.flush(); B.queue = ['three', 'knives']; B.recover(.2); g.audio.music(1); });
  }
  step(dt) { if (this.st === 'in') return this.enter(dt); const g = this.g, B = g.boss; if (g.over || g.cine) return; this.beat = undefined; if (B.phase > 0 && (this.next_ = (this.next_ ?? 3) - dt) < 0) { this.next_ = rand(4, 7); step_(g, .5); } }
  resume(n) { this.st = 'fight'; this.g.cine = false; this.g.arena.setPhase(n); } hit() { }
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.duel.shut(); }
  /** the yard goes quiet and the two leaves of the door swing back */
  frame(dt) {
    const g = this.g, P = g.player, A = g.arena, t = this.et += dt, on = (k, at, fn) => this.once(k, at, fn, t); P.vel.multiplyScalar(Math.exp(-5 * dt)); if (P.st !== 'move' && t > .8 && !this.done.up) { this.done.up = 1; P.toMove(); P.alt = 0; } on('say', .3, () => g.hud.talk('Bruce', 'Você bate como quem tem gente esperando. Desça, então. Ela não é mais ela mesma.')); on('gone', 2.7, () => { if (!g.boss.gone) g.boss.leave(); }); on('quiet', 1.2, () => { A.army.raiseTo = 0; A.dimTo = .15; }); on('door', 3.4, () => { A.doorTo = 1; g.audio.noise(1.6, .45, 180, 70, { Q: 2, a: .2, wet: .6 }); g.audio.boom(.6); g.shake(.3); g.hud.talk(); g.hud.phaseCard('As portas se abrem sozinhas', 'Desça até a cripta'); }); if (t > 3.2) P.yaw = turnTo(P.yaw, Math.atan2(-P.pos.x, -14 - P.pos.z), 4 * dt); on('dark', 5.6, () => g.hud.dark(true)); return t > 6.5;
  }
  cam() { const g = this.g, P = g.player, t = this.et; if (this.st === 'in') { const u = smooth(1.3, 3, this.it); return { pos: V(lerp(1.1, 1.7, u), lerp(.55, 1.2, u), lerp(-1.9, -2.9, u)), look: V(lerp(-1.4, -.2, u), lerp(3.6, 1.35, u), lerp(-9, -5.5, u)), fov: lerp(64, 44, u), kp: 6 }; } if (t < 3.2) { const B = g.boss, d = V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x), p = B.pos.clone().addScaledVector(d, 2.6).addScaledVector(s, 1.5).setY(1.25); return { pos: p, look: B.pos.clone().setY(1.1), fov: 46, kp: 5 }; } return { pos: V(2.2, 1.5, 1.5 - (t - 3.2) * .5), look: V(0, 3.0, -14), fov: 54, kp: 4 }; }
  next() { return this.leg || this.g.setup.mode === 'castle' ? { boss: 'alkor', arena: 'crypt', retry: 'Tentar de novo a partir da cripta' } : null; }
  card() { return { title: 'O salão está em silêncio', line: 'Duzentos homens olham para o chão. Ninguém guarda as portas da cripta.', rows: [], rank: 1 }; }
  render() { } dispose() { }
}
