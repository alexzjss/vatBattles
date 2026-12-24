// Castle Machiavelli, third part: the crypt. Prince Alkor, and over his head the skull that drinks whoever fights under it.
// ALKOR_ATTACKS in the format of attacks.js, ALKOR laid over Boss (which of his two tools is in the hand), Crypt the task: the skull's bar fills while the four lights burn; each light the hero strikes goes out and takes some back, all four together empty it, and a full skull goes off.
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, smooth, turnTo, wrap, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { celEnv, prep } from '../render/cel.js'; import { LAMPS, HEX, SKULL } from '../world/crypt.js';
const RED = '#ff2a3c', GOLD = '#ffd27a', PALE = '#ece6ff', VIO = '#b98aff', A_ = () => TUNE.alkor, fin = { fin: 1, heavy: 1 }, NAMES = ['azul', 'vermelha', 'branca', 'roxa'];
export const elem = i => ({ a: HEX[i], b: ['#143a8a', '#7a1408', '#6a7090', '#3a1478'][i], hot: '#ffffff', style: 3 });
const tip = (B, o = V()) => B.fig.wielding === 0 && B.st !== 'scene' ? o.set(0, B.fig.w.y1 * .95, 0).applyMatrix4(B.rig.weapon.m) : B.rig.world('haL', o);

// ---- what he throws ----
const STAR = (() => { let g; return () => g ||= (() => { const s = new THREE.Shape(), n = 4; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, r = i % 2 ? .075 : .30, x = Math.cos(a + (i % 2 ? .22 : 0)) * r, y = Math.sin(a + (i % 2 ? .22 : 0)) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } const h = new THREE.Path(); h.absarc(0, 0, .035, 0, TAU, true); s.holes.push(h); const q = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelThickness: .012, bevelSize: .018, bevelOffset: -.016, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.011).rotateX(Math.PI / 2); q.deleteAttribute('uv'); return prep(q.index ? q.toNonIndexed() : q, '#dfe4f2', 5); })(); })();
/** the look of a shuriken for Game.wave */
export function star(g, size = 1.25) { const m = new THREE.Mesh(STAR(), celEnv()), ray = g.fx.ray(PAL.alkor); m.layers.enable(1); m.frustumCulled = false; g.scene.add(m); let t = rand(6); return { set(p, yaw, k, pal) { t += .55; m.position.copy(p); m.rotation.set(.22, t, 0); m.scale.setScalar(size); m.visible = k > 0; ray.set(p.clone().addScaledVector(yawDir(yaw), -1.3 * k), p, pal ? .06 : .035, .7); }, end() { m.removeFromParent(); m.material.dispose(); ray.end(); } }; }
const wink = (B, g) => { g.fx.glint(B.rig.world('haL'), GOLD, .9); g.audio.tell(0); }, hiss = g => g.audio.noise(.12, .3, 6200, 3000, { Q: 6 });
const throwStars = n => (B, g) => { const T = A_().star, p = B.rig.world('haL').setY(1.3), m = B.phase ? n + 1 : n; for (let i = 0; i < m; i++) g.wave(p.clone(), B.toPlayer() + (i / Math.max(1, m - 1) - .5) * (m > 1 ? .55 : 0), T.v, false, { y: 1.3, turn: 0, turnFor: 0, dmg: T.dmg, pal: PAL.alkor, make: () => star(g) }); hiss(g); g.fx.glint(p, PALE, .7); };
/** two great ones, out in a wide bow on either side and home to his hands: the way back is the one that hurts, so it rings before it turns */
const moons = (B, g) => { for (const s of [-1, 1]) moon(B, g, s); g.hud.call('Eles voltam', '#ffe0a0', 1); hiss(g); g.audio.swing(1); };
function moon(B, g, s) {
  const T = A_().moon, d = yawDir(B.toPlayer()), n = V(d.z * s, 0, -d.x * s), D = clamp(B.dist() + 3, 7, 14), o = B.pos.clone(), look = star(g, 2.2), p = V(), q = V(); let hit = 0, rang = 0; const at = (u, out) => { const a = u * Math.PI * 2; return out.copy(o).addScaledVector(d, D * (1 - Math.cos(a)) / 2).addScaledVector(n, Math.sin(a) * 4.2 * (u < .5 ? 1 : .55)).setY(1.15); };
  const H = g.addHaz({ t: 0, step: dt => { H.t += dt; const u = H.t / T.time; if (u >= 1) return false; at(u, p); at(Math.min(1, u + .02), q); const l = Math.hypot(p.x, p.z); if (l > g.arenaR - .3) p.multiplyScalar(1).setX(p.x * (g.arenaR - .3) / l).setZ(p.z * (g.arenaR - .3) / l); look.set(p, Math.atan2(q.x - p.x, q.z - p.z), 1); if (u > .40 && !rang) { rang = 1; hit = 0; g.fx.glint(p, GOLD, 1.5); if (s > 0) { g.audio.tone(1980, 1960, .5, .14, 'triangle', { wet: .6 }); g.audio.tell(0); } } if (Math.random() < .5) g.fx.sparks(p, PALE, 1, 3); const P = g.player; if (!hit && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < .85) { hit = 1; if (P.receive({ kind: 'p', dmg: T.dmg, src: p.clone() }) === 'perfect') { g.fx.glass(p, PAL.alkor, 16, 8); return false; } } return true; }, end: () => look.end() }); H.moon = 1;
}
const bolt = i => (B, g) => { const T = A_().bolt, k = (B.hue = ((B.hue ?? -1) + 1) % 4), p = tip(B).clone(), pal = elem(k); g.wave(p.setY(1.3), B.toPlayer(), T.v, i === 2, { y: 1.3, turn: T.turn, turnFor: .6, dmg: T.dmg, pal }); lights.flash(p, pal.a, 8, .3, 1); g.fx.ring(pal.a, p, .1, .9, .2, { up: true, face: yawDir(B.yaw), w: .24 }); };
const glow = (B, g) => { const p = tip(B); g.fx.glint(p, VIO, 1.1); g.audio.tell(0); };
/** sigils under the hero's feet, one after another, along the way he is going */
const sigils = (B, g) => { const T = A_().sigil, P = g.player, n = B.phase ? 5 : 4; for (let i = 0; i < n; i++) g.rift(P.pos.clone().addScaledVector(P.vel, .1 + i * .22).add(V(rand(-.6, .6) * i, 0, rand(-.6, .6) * i)), T.r, T.delay + i * T.gap, T.dmg); };
const slam = (B, g) => { const p = B.pos.clone(); g.fx.ring(VIO, p, .4, 5, .4, { w: .24 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.fx.bolt(p.clone().setY(.2), p.clone().add(V(Math.sin(a) * 3.2, .15, Math.cos(a) * 3.2)), HEX[i % 4], .05, .22, .6); } };
/** the wand drops out of the hand; under the cape something else is waiting. Always the same three things: a clear note, a glint at the hip, and time to answer */
const reveal = (B, g) => { B.bare_(1); const p = B.rig.world('hips'); p.y += .1; g.fx.glint(p, '#ffffff', 2.2); g.fx.tell(p, GOLD, .5, 1.3); g.audio.tone(1568, 1560, .8, .18, 'triangle', { wet: .7 }); g.audio.noise(.30, .3, 7000, 3600, { Q: 8, a: .04, wet: .5 }); lights.flash(p, PALE, 8, .4, 1); if (!g.task?.seen) { g.hud.call('Aço por baixo da capa', '#ffe0a0', 1); if (g.task) g.task.seen = 1; } drop(B, g); };
function drop(B, g) { const m = new THREE.Mesh(B.fig.kit[0].geo, celEnv()), p = B.rig.world('haR').clone(), v = V(rand(-1, 1), 1.6, rand(-1, 1)); m.layers.enable(1); g.scene.add(m); let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; if (p.y > .05) { v.y -= 14 * dt; p.addScaledVector(v, dt); m.rotation.x += 9 * dt; } else if (m.rotation.x !== Math.PI / 2) { m.rotation.x = Math.PI / 2; g.audio.guard(); } m.position.copy(p); return t < 1.5; }, end: () => { m.removeFromParent(); m.material.dispose(); } }); }
const drinkOn = (B, g) => { g.task?.drink?.(1); g.audio.tone(98, 196, 2.8, .16, 'sawtooth', { a: .6, wet: .6 }); g.hud.hint('A caveira está bebendo. Golpeie as luzes', VIO, 1); };
const arc = (r, a) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(3.3, 78), ...o });
export const ALKOR_ATTACKS = {
  bolts: { hits: [], cues: [[.30, glow], [.62, bolt(0)], [.98, bolt(1)], [1.40, bolt(2)]], range: [3, 24], w: [3, 1.6] },
  stars: { hits: [], cues: [[.30, wink], [.56, throwStars(1)], [.92, throwStars(3)]], range: [3, 24], w: [3, 1.8] },
  moons: { hits: [], cues: [[.32, wink], [.72, moons]], range: [3, 16], w: [1.8, 1.8] },
  sigils: { hits: [], cues: [[.40, glow], [.90, sigils]], range: [0, 24], w: [1.8, 1.4] },
  burst: { hits: [{ t: .86, n: 'kiri', kind: 'r', dmg: 15, s: { type: 'circle', r: 3.4 }, heavy: 1 }], cues: [[.87, slam]], range: [0, 4.2], w: [2.8, 1.2] },
  hidden: { hits: [h('nuki', 1.30, 20, { ...fin, s: arc(3.9, 70) })], cues: [[.30, glow], [.78, reveal]], moves: [[1.02, 1.30, 1.9, 34]], range: [0, 11], w: [2.4, 0], sword: 1 },
  cuts: { hits: [h('dou', .52, 10), h('kesa', .92, 11), h('a5', 1.56, 18, { ...fin, s: arc(4.1, 32) })], moves: [[.22, .52, 1.9, 13], [.66, .92, 1.9, 10], [1.20, 1.56, 2.1, 14]], range: [0, 6.5], w: [0, 3.2], sword: 1 },
  rush: { hits: [h('nuki', .84, 14, { s: arc(3.9, 70) }), h('kesa', 1.36, 17, fin)], moves: [[.58, .84, 1.9, 38], [1.10, 1.36, 1.9, 14]], range: [3.6, 20], w: [0, 2.6], sword: 1 },
  drink: { hits: [], cues: [[.45, drinkOn], [3.4, (B, g) => g.task?.drink?.(0)]], range: [0, 40], w: [0, 0], cast: 1 },
};
const up = B => Object.getPrototypeOf(B);
export const ALKOR = {
  /** 0 the wand, 1 the sword. The other one is never shown on him: that is the point */
  bare_(on) { const f = this.fig; if (!f.wm) return; if (!f.kit) { f.arm('wand'); f.kit[1] = f.own; } f.wield(on ? 1 : 0); if (f.bm) for (const m of f.bm) m.visible = false; this.trail?.clear(); },
  reset(n) { up(this).reset.call(this, n); this.bare_(n > 0); this.hue = -1; },
  start(id) { up(this).start.call(this, id); if (this.phase > 0) this.bare_(1); },
  recover(x) { if (this.aid === 'drink') this.g.task?.drink?.(0); up(this).recover.call(this, x); if (!this.phase) this.bare_(0); },
  set(st, clip, o) { if (st !== 'attack' && this.aid === 'drink') this.g.task?.drink?.(0); up(this).set.call(this, st, clip, o); if (st === 'phase') this.bare_(1); },
  leave() { },
};
export class Crypt {
  constructor(g, leg) { this.g = g; this.leg = leg; this.st = leg ? 'in' : 'fight'; this.it = this.et = this.t = 0; this.done = {}; this.k = 0; this.label = 'Caveira'; this.on = 0; this.next_ = A_().skull.first; this.hum = 0; g.arena.resetTower(); this.light(); if (!leg) g.arena.flow = 1; }
  get entering() { return this.st === 'in'; } get hush() { return this.g.over === 'exit' || this.st === 'in'; } get staged() { return this.st === 'in' || this.g.over === 'exit' && this.et > .1; }
  get state() { return this.blast ? 'heard' : this.on ? 'chant' : this.k > .7 ? 'close' : this.lit ? 'quiet' : 'stopped'; } get text() { return this.blast ? 'Saia de perto' : !this.lit ? 'Faminta' : this.on ? 'Bebendo: golpeie as luzes' : this.lit < 4 ? `${this.lit} de 4 luzes` : 'Alimentando-se'; }
  get lit() { return this.lamps.filter(o => !o.off).length; } once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** where a hero who knows what he is doing would go now (the test robot reads it) */
  get goal() { if (this.k < .45 && !this.on || this.blast) return null; const P = this.g.player.pos, L = this.lamps.filter(o => !o.off); return L.length ? L.reduce((a, b) => a.p.distanceTo(P) < b.p.distanceTo(P) ? a : b) : null; }
  light() { const g = this.g; this.lamps = LAMPS.map((p, i) => { const o = { p: p.clone(), r: .55, y: 1.5, i, off: 0, hp: 2, hit: (P, dmg, heavy) => this.struck(o, heavy) }; g.things.add(o); return o; }); }
  struck(o, heavy) {
    const g = this.g, f = g.fx, S = A_().skull, at = o.p.clone().setY(1.6); if (o.off || this.st !== 'fight' || g.over) return; o.hp -= heavy ? 2 : 1; f.sparks(at, HEX[o.i], 16, 9); g.audio.tone(880 + o.i * 160, 860 + o.i * 160, .4, .12, 'triangle', { wet: .6 }); if (o.hp > 0) return;
    o.off = S.dark; o.hp = 2; g.arena.lamps[o.i].to = 0; this.k = Math.max(0, this.k - S.take); f.glass(at, elem(o.i), 26, 9); f.ring(HEX[o.i], o.p, .3, 3, .4, { w: .2 }); g.audio.glass(1); g.shake(.2); const n = this.lit; if (n) g.hud.call(`Luz ${NAMES[o.i]} apagada`, HEX[o.i], 1); else this.starve();
  }
  /** all four are dark: it gives everything back, and the prince feels it */
  starve() { const g = this.g, B = g.boss, S = A_().skull; this.k = 0; for (const o of this.lamps) o.off = S.starved; g.arena.jawTo = 1; g.hud.phaseCard('As quatro luzes se apagaram', 'A caveira passa fome'); g.audio.roar(); g.audio.break_(); g.shake(.6); g.impact(.6, '#ffffff', SKULL); this.motes(60, 1); g.player.energy = Math.min(100, g.player.energy + S.back); if (B.hittable) { this.on = 0; B.posture = Math.min(98, B.posture + S.posture); if (['idle', 'attack'].includes(B.st)) { B.clearHaz(); B.set('recoil', 'recoil'); } } setTimeout_(g, .9, () => { g.arena.jawTo = 0; }); }
  drink(on) { if (this.on === on) return; this.on = on; }
  /** what leaves him: four colours, straight up into the open mouth (back: down again) */
  motes(n, back) { const g = this.g, P = g.player, L = this.lamps.filter(o => !o.off || back); if (!L.length) return; for (let i = 0; i < n; i++) { const c = HEX[L[Math.floor(Math.random() * L.length)].i], a = P.chest().add(V(rand(-.3, .3), rand(-.7, .4), rand(-.3, .3))), b = V(rand(-.4, .4), SKULL.y - 1, .8 + rand(-.3, .3)), life = rand(.5, .9); if (back) g.fx.add.emit({ p: b, v: a.clone().sub(b).multiplyScalar(1 / life), life, s: .12, c, pow: 1.8 }); else g.fx.add.emit({ p: a, v: b.clone().sub(a).multiplyScalar(1 / life), life, s: rand(.07, .13), c, pow: 1.8 }); } }
  step(dt) {
    const g = this.g, A = g.arena, B = g.boss, P = g.player, S = A_().skull; A.face.copy(P.pos).setY(1.4); A.flow = damp(A.flow, this.on ? 2.2 : this.lit ? .5 : 0, 4, dt); if (this.st === 'in') return this.enter(dt); if (g.over) return; if (g.cine) { A.fillTo = this.k; return; } this.t += dt; A.jawTo = this.blast ? 1 : this.on ? .7 : A.jawTo > .9 ? A.jawTo : 0;
    this.once('tip', 2.4, () => g.hud.hint('Ela se alimenta de você enquanto as quatro luzes ardem', PALE, 1)); for (const o of this.lamps) if (o.off && (o.off -= dt) <= 0) { o.off = 0; o.hp = 2; A.lamps[o.i].to = 1; g.fx.ring(HEX[o.i], o.p, 2.2, .3, .4, { w: .16 }); g.audio.tone(440 + o.i * 80, 660 + o.i * 80, .4, .08, 'sine', { wet: .6 }); }
    if (this.blast) { A.fillTo = 1; return; } const L = this.lit; if (B.st !== 'phase' && B.st !== 'broken') this.k += dt * L / 4 * (this.on ? S.drink : S.idle); if (this.on) { P.energy = Math.max(0, P.energy - S.energy * L / 4 * dt); g.shake(dt * .5); } if (Math.random() < dt * L * (this.on ? 16 : 3)) this.motes(1); A.fillTo = Math.min(1, this.k);
    if ((this.hum -= dt) < 0) { this.hum = lerp(1.5, .42, this.k); if (this.k > .5) g.audio.heartbeat?.(); } if (this.k >= 1) return this.boom(); if (B.st === 'idle' && (this.next_ -= dt) < 0 && L) { this.next_ = rand(...S.every); B.queue.unshift('drink'); }
  }
  /** full: a circle that takes in everything but the edge of the room, long enough to run out of */
  boom() {
    const g = this.g, T = A_().blast, f = g.fx, A = g.arena; this.blast = 1; this.on = 0; this.k = 1; g.hud.phaseCard('Saia de baixo dela', 'A caveira está cheia'); g.audio.tone(110, 880, T.delay, .22, 'sawtooth', { a: .3, wet: .5 }); g.audio.tell(1); g.hud.warn(); f.ring(RED, V(), T.r, T.r, T.delay, { w: .06, pow: 1.8 }); f.ring(RED, V(), 0, T.r, T.delay, { w: .4, pow: .9 });
    const H = g.addHaz({ t: 0, delay: T.delay, inside: P => Math.hypot(P.pos.x, P.pos.z) < T.r, step: dt => { if (this.dead) return false; H.t += dt; g.shake(dt * (1 + H.t)); this.motes(1); if (H.t < T.delay) return true; const c = V(0, 1.2, 0); for (let i = 0; i < 4; i++) { f.ring(HEX[i], V(), .5, T.r + i, .4 + i * .09, { w: .22 }); f.burst(c.clone().setY(1 + i), elem(i), 2.4); } f.crack(V(), 8, 14, '#2a1840'); f.dustRing(V(), T.r); f.chunks(V(), 34, 14, '#5a5468'); lights.flash(c, '#ffffff', 30, .7, 2.4); g.audio.boom(1.8); g.audio.break_(); g.shake(1); g.impact(1, '#ffffff', SKULL); if (H.inside(g.player) && g.player.receive({ kind: 'r', heavy: 1, dmg: T.dmg, src: V() }) === 'hit') g.hud.call('A caveira explodiu', '#ff8a90', 1); return false; }, end: () => { this.blast = 0; this.k = .12; A.fillTo = .12; } });
  }
  resume(n) { this.st = 'fight'; this.g.cine = false; this.g.arena.setPhase(n); this.g.arena.flow = .5; this.k = 0; this.g.boss.bare_(n > 0); } hit() { }
  /** the four lights wake one by one, and each takes its colour out of the hero */
  enter(dt) {
    const g = this.g, P = g.player, B = g.boss, A = g.arena, t = this.it += dt, on = (k, at, fn) => this.once('i' + k, at, fn, t); g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); on('set', 0, () => { P.pos.set(0, 0, 8.2); P.yaw = g.camYaw = Math.PI; P.toMove(); B.pos.set(0, 0, -1.6); B.yaw = 0; B.seize('scene', 'intro'); g.audio.music(-1); g.camPos.set(1.6, 1.1, 10.6); g.camLook.set(0, 3.6, 0); for (const l of A.lamps) l.k = l.to = 0; A.flow = 0; }); if (t < 1.6) { P.vel.set(0, 0, -1.7); }
    on('say', .7, () => g.hud.talk('Alkor', 'Duzentos homens, e mesmo assim vocês desceram até aqui. Ótimo. Ela já estava com fome.')); for (let i = 0; i < 4; i++) on('l' + i, 2.7 + i * .34, () => { A.lamps[i].to = 1; A.fillTo = (i + 1) * .16; g.audio.bell(); g.audio.tone(330 + i * 110, 330 + i * 110, .7, .1, 'triangle', { wet: .7 }); g.fx.ring(HEX[i], LAMPS[i], .3, 3, .5, { w: .18 }); for (let q = 0; q < 14; q++) { const a = P.chest().add(V(rand(-.2, .2), rand(-.6, .3), 0)), b = LAMPS[i].clone().setY(1.6), life = rand(.4, .7); g.fx.add.emit({ p: a, v: b.sub(a).multiplyScalar(1 / life), life, s: .12, c: HEX[i], pow: 1.8 }); } }); on('hurt', 2.9, () => { P.set('hurt', 'hurt'); g.audio.hurt(); g.shake(.3); A.jawTo = .8; A.flow = 2; }); on('roar', 4.1, () => { g.hud.talk(); g.audio.roar(); g.hud.phaseCard(...B.C.phases[0]); P.toMove(); });
    on('go', 5.5, () => { this.st = 'fight'; A.jawTo = 0; g.cine = false; g.hud.cine(false); g.lock = true; g.input.flush(); B.queue = ['bolts', 'stars']; B.recover(.3); g.audio.music(1); this.k = .08; });
  }
  won() { const g = this.g; if (g.over) return; this.dead = 1; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; this.on = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.duel.shut(); }
  /** on one knee, and laughing. What is left in the skull comes down on him in black feathers */
  frame(dt) {
    const g = this.g, P = g.player, B = g.boss, A = g.arena, t = this.et += dt, on = (k, at, fn) => this.once('f' + k, at, fn, t); P.vel.multiplyScalar(Math.exp(-5 * dt)); if (P.st !== 'move' && t > .8 && !this.done.up) { this.done.up = 1; P.toMove(); P.alt = 0; } if (P.st === 'move') P.yaw = turnTo(P.yaw, Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z), 5 * dt);
    on('say', .5, () => g.hud.talk('Alkor', 'Vocês quebraram um príncipe. Meu pai construiu este lugar para guardar coisa melhor.')); on('open', 2.7, () => { A.jawTo = 1; A.fillTo = 1; g.audio.roar(); g.audio.tone(60, 140, 1.8, .24, 'sawtooth', { a: .3, wet: .5 }); }); if (t > 2.8 && t < 5) { g.shake(dt * 1.4); for (let i = 0; i < 2; i++) { const u = Math.random(), a = u * 9 + t * 6, r = lerp(1.7, .5, u); g.fx.puff(B.pos.clone().add(V(Math.sin(a) * r, .1 + u * 2.2, Math.cos(a) * r)), i ? '#0b0a12' : '#1c1b2c', 1, .4, .9, .9); } }
    on('dark', 4.4, () => { g.hud.talk(); g.hud.dark(true); g.audio.vanish(); }); return t > 5.4;
  }
  cam() { const g = this.g; if (this.st === 'in') { const u = smooth(2.2, 3.4, this.it), v = smooth(4.0, 5.3, this.it); return { pos: V(lerp(1.6, 3.4, u) - v * 1.4, lerp(1.1, 1.0, u) + v * .9, lerp(10.6, 10.2, u) + v * .6), look: V(0, lerp(lerp(3.6, 3.0, u), 2.0, v), lerp(0, 1.5, u) - v * 2), fov: lerp(60, 64, u) - v * 6, kp: 5 }; } const B = g.boss, t = this.et, d = V(g.player.pos.x - B.pos.x, 0, g.player.pos.z - B.pos.z).normalize(), s = V(d.z, 0, -d.x), u = smooth(2.4, 3.4, t); return { pos: B.pos.clone().addScaledVector(d, 2.8 + u * 1.6).addScaledVector(s, 1.4).setY(1.2 - u * .5), look: B.pos.clone().setY(1.0 + u * 1.6), fov: 46 + u * 14, kp: 5 }; }
  next() { return this.leg || this.g.setup.mode === 'castle' ? { boss: 'agouro', arena: 'crypt', retry: 'Tentar de novo a partir do Príncipe Agouro' } : null; }
  card() { return { title: 'O príncipe se cala', line: 'A caveira fechou a boca. O que ele disse por último não foi uma ameaça. Foi uma prece.', rows: [], rank: 1 }; }
  render() { } dispose() { for (const o of this.lamps) this.g.things.drop(o); for (const l of this.g.arena.lamps || []) l.to = 1; }
}
/** a small wait on the game's own clock */
export const setTimeout_ = (g, s, fn) => { let t = 0; g.addHaz({ friendly: 1, step: dt => (t += dt) < s || (fn(), false) }); };
