// Akademia, the end: three dangers at once in the stadium.
//   Cronos     the machine he has half become (ENGINE_ATTACKS: the format of attacks.js). His own right fist still folds space
//   the gate   the Hands of the Last Judgement charge all the time. Strike a lightning rod to bleed it; left to fill, it judges the whole field and he drinks from the caged
//   the towers a chain holds each cage. Break its lock and the pupils are free, and from up there they strike back
// At the end of his bar the three heroes fire the aura cannon: three rings, two of them have to be good. Then the school blows up, and in what is left of it lies the Key of Solomon.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, damp, lerp, rand, smooth, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { ATTACKS as A0 } from './attacks.js'; import { CRONO_ATTACKS as C0 } from './crono.js';
import { Scene, Actor, Beat, WIND, BOLT, ACID, FIRE } from './cataclysm.js'; import { playerClips, stanceOf, styleOf } from '../anim/playerClips.js'; import { fightingAs } from './gear.js'; import { bit } from '../world/kit.js'; import { celEnv } from '../render/cel.js'; import { LOCKS, RODS, R0 } from '../world/stadium.js';
const T = () => TUNE.engine, RED = '#ff2a3c', VIOLET = '#c9a2ff', GOLD = '#ffd890', BRASS = '#b08a4a', UP = V(0, 1, 0);
const inField = (p, m = .8) => { const r = Math.hypot(p.x, p.z), l = R0 - m; if (r > l) p.multiplyScalar(l / r); return p; };
const lead = (g, t, near = 0) => { const P = g.player; return inField(P.pos.clone().addScaledVector(P.vel, t).add(V(rand(-near, near), 0, rand(-near, near))).setY(0)); };

// ---- gears ----
const GEO = {}; let MAT;
/** a cog facing +z, one metre across the teeth times r */
function cog(r) {
  const k = r.toFixed(2); if (!GEO[k]) { const n = 12, g = [bit(new THREE.TorusGeometry(r * .7, r * .17, 6, 24), BRASS, 4), bit(new THREE.CylinderGeometry(r * .22, r * .22, r * .34, 10).rotateX(Math.PI / 2), '#6a3c9c', 4)]; for (let i = 0; i < 4; i++) g.push(bit(new THREE.BoxGeometry(r * 1.36, r * .12, r * .14), BRASS, 4, 0, 0, 0, i * .7854)); for (let i = 0; i < n; i++) { const a = i / n * TAU; g.push(bit(new THREE.BoxGeometry(r * .22, r * .24, r * .24).rotateZ(a - 1.5708), BRASS, 4, Math.cos(a) * r * .92, Math.sin(a) * r * .92, 0)); } g.push(bit(new THREE.SphereGeometry(r * .12, 8, 6), '#ff4ad0', 7)); GEO[k] = mergeGeometries(g); }
  return new THREE.Mesh(GEO[k], MAT ||= celEnv());
}
/** a thrown gear, for g.wave */
const flung = (g, r) => () => { const m = cog(r); g.scene.add(m); let t = 0; return { set: (p, yaw, k, pl) => { t += .2; m.position.copy(p); m.rotation.set(0, yaw, 0); m.rotateZ(t); m.scale.setScalar(k); if (pl && Math.random() < .5) g.fx.sparks(p, pl.a, 2, 4); }, end: () => m.removeFromParent() }; };
const gear = (B, g, { hand = 'R', big = 0, yaw = 0 } = {}) => { const p = B.rig.world('ha' + hand).clone(), S = T().cog, way = Math.atan2(g.player.pos.x - p.x, g.player.pos.z - p.z) + yaw; g.audio.swing(1); g.audio.noise(.35, .25, 900, 3200, { Q: 4 }); g.wave(p, way, S.v * (big ? 1.1 : 1), !!big, { pal: B.pal, make: flung(g, big ? .95 : .55), dmg: big ? S.big : S.dmg, y: p.y, turn: .9, turnFor: .6 }); };
const glint = (hand, big) => (B, g) => { const q = V(), o = g.fx.glint(q, GOLD, big ? 1.8 : 1.3), fn = o.fn; o.fn = (...a) => { B.rig.world('ha' + hand, q); fn(...a); }; g.audio.tell(0); };
/** a circle on the grass; when it shuts, act(p) and whoever is in it is hit */
function circle(g, p, r, delay, dmg, act, col = RED) {
  g.fx.ring(col, p.clone().setY(.05), r, r, delay, { w: .12, pow: 1.6 }); g.fx.ring(col, p.clone().setY(.05), 0, r, delay, { w: .5, pow: .9 });
  const h = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < r, step: dt => { const a = h.t; h.t += dt; if (a < delay && h.t >= delay) act(p); if (h.t >= delay && !h.done && h.inside(g.player) && g.player.receive({ kind: 'r', dmg, src: p.clone() }) !== 'none') h.done = 1; return h.t < delay + .1; } });
}
/** a gear out of the sky */
function fall(g, p) {
  const S = T().rain, m = cog(S.r * .85); g.scene.add(m); let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; const u = t / S.delay; m.position.set(p.x, u < 1 ? 14 * (1 - u * u) + .5 : .5, p.z); if (u < 1) m.rotation.set(t * 5, t * 3, 0); else m.rotation.set(-1.25, 0, .4); return t < S.delay + .7; }, end: () => m.removeFromParent() });
  circle(g, p, S.r, S.delay, S.dmg, () => { g.fx.chunks(p.clone().setY(.3), 8, 7, BRASS); g.fx.sparks(p.clone().setY(.4), '#ffd890', 10, 7); g.fx.dustRing(p, 1.4); g.audio.boom(.35); g.shake(.12); });
}
/** a great wheel let loose across the field: the line shows where */
function grind(B, g, off = 0) {
  const S = T().grind, P = g.player, yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z) + off, d = yawDir(yaw), from = B.pos.clone().setY(0).addScaledVector(d, 1.6), warn = g.fx.beam({ a: RED, b: '#7a0010', hot: '#ffd0d0', style: 3 }), m = cog(1.7); warn.set(from, yaw, 34, S.w, .2); g.scene.add(m); m.visible = false; g.audio.tell(1); let t = 0, out = 0, done = 0, e = 0;
  const h = g.addHaz({ t: 0, delay: S.delay, inside: P => Math.abs((P.pos.x - from.x) * d.z - (P.pos.z - from.z) * d.x) < S.w * .5 + .2 && (P.pos.x - from.x) * d.x + (P.pos.z - from.z) * d.z > -.5, step: dt => {
    h.t += dt; if (h.t < S.delay) return true; if (!out) { out = 1; warn.end(); m.visible = true; g.audio.boom(.8); g.audio.noise(1.2, .4, 200, 700, { Q: 2 }); } t += dt; const x = t * S.v, p = from.clone().addScaledVector(d, x); m.position.copy(p).setY(1.65); m.rotation.set(0, yaw + Math.PI / 2, 0); m.rotateZ(-x / 1.7 * (d.x < 0 ? -1 : 1));
    if ((e += dt) > .04) { e = 0; g.fx.sparks(p.clone().setY(.1), '#ffd890', 5, 8, { dir: UP }); g.fx.puff(p, '#8a9a80', 1, .9, 2, .4); } const Q = g.player, al = (Q.pos.x - p.x) * d.x + (Q.pos.z - p.z) * d.z, side = Math.abs((Q.pos.x - p.x) * d.z - (Q.pos.z - p.z) * d.x); if (!done && Math.abs(al) < 1.1 && side < S.w * .5 + .2) { if (Q.receive({ kind: 'r', dmg: S.dmg, heavy: 1, src: p.clone() }) !== 'none') done = 1; } return Math.hypot(p.x, p.z) < R0 + 3; }, end: () => { warn.end(); m.removeFromParent(); } });
}
/** his blows reach as far as he is tall */
const far = (a, add = 1.1, k = 1) => ({ ...a, hits: a.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k), s: { ...h.s, r: h.s.r + add } })), moves: a.moves?.map(([p, q, stop, mx]) => [p, q, stop + .9, mx]) });
export const ENGINE_ATTACKS = {
  jab3: { ...far(A0.jab3, 1.1, .9), range: [0, 6], w: [2.6, 1.8, 1.4] }, slam: { ...far(A0.slam, 1.4), range: [0, 7], w: [1.6, 1.4, 1.2] }, lunge: { ...far(A0.lunge, 1.1), range: [5.5, 30], w: [1.6, 1.2, 1] },
  fold: C0.fold, folds: C0.folds, siege: { ...C0.siege, w: [0, 1.2, 2] },
  cogs: { hits: [], cues: [[.30, glint('R')], [.54, (B, g) => gear(B, g)], [.72, glint('L')], [.94, (B, g) => gear(B, g, { hand: 'L' })], [1.22, glint('R', 1)], [1.50, (B, g) => { gear(B, g, { big: 1 }); if (B.phase) for (const yaw of [-.4, .4]) gear(B, g, { yaw }); }]], range: [3.5, 30], w: [2.6, 2, 1.6] },
  grind: { hits: [], cues: [[.20, (B, g) => { grind(B, g); if (B.phase > 1) { grind(B, g, -.55); grind(B, g, .55); } }]], range: [3, 30], w: [1.2, 1.8, 1.8] },
  rain: { hits: [], cues: Array.from({ length: 9 }, (_, i) => [.6 + i * .26, (B, g) => { fall(g, lead(g, i % 2 ? .4 : 0, i % 3 ? 3.5 : 0)); if (B.phase > 1) fall(g, lead(g, 0, 7)); }]), range: [0, 30], w: [0, 1.5, 2] },
};

/** one bolt of the gate */
const judge = (g, p) => { const S = T().gate; circle(g, p, S.r, S.delay, S.dmg, () => { const f = g.fx; f.bolt(p.clone().add(V(rand(-2, 2), 18, rand(-2, 2))), p.clone().setY(.05), VIOLET, .2, .35, 1.4); f.ring(VIOLET, p, .3, S.r * 1.5, .3, { w: .25 }); f.crack(p, S.r, 2.5, '#b06aff'); lights.flash(p.clone().setY(1), VIOLET, 14, .3, 1.6); g.audio.zap(.8); g.shake(.2); }, '#b06aff'); };

/** the aura cannon: the three of them, one beam */
class Cannon extends Scene {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player; g.clearHazards(); g.duel.shut(); g.things.reset(); task.arena.rod(0, false); task.arena.rod(1, false); this.C = this.center(6); this.good = 0; this.phase = 'wait'; this.cast = {}; this.rays = [];
    B.dead = false; B.inv = true; B.alt = B.valt = 0; B.seize('scene', 'yield'); B.vel.set(0, 0, 0); B.fig.u.uFace.value = 2; P.pending = null; P.alt = P.valt = 0; P.toMove(); P.vel.set(0, 0, 0); P.energy = 100; g.cine = true;
    const d = V(-this.C.x, 0, -this.C.z); if (d.lengthSq() < 4) d.set(0, 0, 1); this.d = d.normalize(); this.s = V(d.z, 0, -d.x); g.slow(.25, .8); g.impact(1, '#ffffff', B.rig.world('chest')); g.shake(.6); g.audio.break_(); g.audio.music(-1); g.audio.bell();
  }
  spot(x, z = 7.5) { return inField(this.C.clone().addScaledVector(this.d, z).addScaledVector(this.s, x)); }
  facing(p) { return Math.atan2(this.C.x - p.x, this.C.z - p.z); }
  step(dt) {
    const { g, B, task } = this, P = g.player; this.t += dt; const t = this.t; g.cine = true; B.pos.lerp(this.C, 1 - Math.exp(-6 * dt)); B.yaw = Math.atan2(this.d.x, this.d.z);
    if (this.phase === 'wait') { if (t > .8) { task.prompt = 'ult|Canhão de Aura'; for (const k of ['ult', 'heavy', 'light']) if (g.input.buffered(k, .15)) { g.input.flush(); task.prompt = null; this.begin(); break; } } return; }
    this.play(dt); const F = this.focus(); for (const r of this.rays) r.ray.set(r.who.rig.world('haR'), F, .09 + .02 * Math.sin(t * 34 + r.k), .95); if (this.rays.length && Math.random() < dt * 40) g.fx.sparks(F, VIOLET, 3, 7);
    const seg = (who, at, key, name, pal) => { this.once(who, at, () => { this.show(who); this.act(who, 'charge'); g.hud.phaseCard(who[0].toUpperCase() + who.slice(1), name); g.audio.noise(1, .3, 200, 1200, { Q: 1, a: .7 }); }); this.once(who + 'b', at + .6, () => { g.input.flush(); this.now = { who, pal }; task.beat = new Beat(key, TUNE.one.beat.team, who + this.t.toFixed(2)); }); };
    seg('thomas', .3, 'heavy', 'Veneno', ACID); seg('mikhail', 2.6, 'light', 'Vento', WIND); seg('shinkai', 4.9, 'parry', 'Raio', BOLT);
    this.once('end', 7.3, () => this.good >= 2 ? task.fire() : this.fail());
  }
  begin() { const g = this.g, P = g.player; this.phase = 'show'; this.t = 0; this.did = {}; g.hud.cutin(P.id, 'Canhão de Aura'); g.audio.bell(); g.impact(.7, P.pal.hot); this.show(P.id); this.act(P.id, 'charge'); }
  focus() { return this.spot(0, 4).setY(2.1); }
  /** the player's own hero, or one that comes to stand beside them */
  show(id) {
    const g = this.g, P = g.player; if (this.cast[id]) return; const order = ['thomas', 'shinkai', 'mikhail'], x = id === P.id ? (order.includes(id) ? (order.indexOf(id) - 1) * 2.8 : -5.2) : (order.indexOf(id) - 1) * 2.8, p = this.spot(x);
    if (id === P.id) { g.fx.puff(P.pos, '#efe9df', 6, .9, 2, .6); P.pos.copy(p); P.yaw = this.facing(p); P.set('ult'); this.cast[id] = P; } else { const mv = fightingAs(id).moves, a = new Actor(g, g.figs[id], playerClips(mv, id), stanceOf(id, mv), styleOf(id, mv), PAL[id]); a.pos.copy(p); a.yaw = this.facing(p); this.cast[id] = a; }
    g.fx.ring(PAL[id].a, p, .3, 3, .4, { w: .2 }); g.fx.puff(p, '#efe9df', 6, .9, 2, .6); g.audio.vanish(); this.look = { who: id, t: this.t };
  }
  act(id, k) { const c = this.cast[id]; c.an.play(c.clips[k] || c.clips.heavy, k === 'heavy' ? { hits: [] } : {}); }
  beatDone(good) {
    const { g } = this, n = this.now, f = g.fx; this.now = null; if (good) this.good++; this.act(n.who, 'awaken'); this.cast[n.who].an.t = .62; g.hud.call(good ? 'Perfeito' : 'Fraco', good ? n.pal.a : '#9a94a4', 1); g.input.rumble(good ? 1 : .3, .6, 240); this.look = null;
    const ray = f.ray(PAL[n.who]); this.rays.push({ ray, who: this.cast[n.who], k: this.rays.length * 2 }); const F = this.focus(); f.burst(F, PAL[n.who], good ? 2 : 1); lights.flash(F, PAL[n.who].a, 20, .6, 2); g.shake(.4); g.audio.boom(.6);
  }
  fail() {
    const { g, B, task } = this, P = g.player; this.end(); B.pos.y = 0; g.fx.burst(B.rig.world('chest'), B.pal, 2.4); g.fx.ring(B.pal.a, B.pos, .5, 9, .5, { w: .25 }); g.audio.roar(); g.shake(.7); g.hud.call('O raio se desfaz. De novo!', '#ff8a90');
    B.inv = B.dead = false; B.hp = B.hpGhost = B.maxHp * T().back; B.fig.u.uFace.value = 0; B.set('idle'); if (P.st === 'ult') P.toMove(); P.inv = 1.5; g.cine = false; g.hud.cine(false); task.sc = null; task.beat = null; B.recover(.8); task.rods(); g.audio.music(3); g.input.flush();
  }
  end() { this.rays.forEach(r => r.ray.end()); this.rays = []; for (const id in this.cast) if (this.cast[id] !== this.g.player) this.cast[id].hide?.(); /* after a won fight the hero in the cast is no longer the player: a new one was made */ this.task.prompt = null; this.task.beat = null; }
  render(dt) { for (const id in this.cast) { const c = this.cast[id]; if (c !== this.g.player) c.render(dt); } }
  cam() {
    const { C, t, d, s } = this; if (this.phase === 'wait') { const u = clamp(t / 6); return { pos: C.clone().addScaledVector(d, 8.5 - u * 2).addScaledVector(s, 2.2).setY(1.5), look: C.clone().setY(2.6), fov: 52, kp: 4 }; }
    const L = this.look, c = L && this.cast[L.who]; if (c && t - L.t < 1.2) return { pos: c.pos.clone().addScaledVector(d, -2.8).addScaledVector(s, 1.3).setY(1.2), look: c.pos.clone().setY(1.25), fov: 44, kp: t - L.t < .06 ? 70 : 9 };
    return { pos: this.spot(10.5, 6).setY(3.2), look: C.clone().addScaledVector(d, 3.6).setY(2), fov: 56, kp: 5 };
  }
}

/** the bar with his name stays up in other scenes: not over the ruins */
const nameplate = on => { document.querySelector('#boss').style.visibility = on ? '' : 'hidden'; };
/** seconds after the cannon: the school starts to blow, goes, the dark, the rubble, the name of the book, the end */
const END = { first: 9.8, last: 12.2, dark: 13.4, rubble: 14.6, near: 17.4, name: 18.6, out: 22.4 }, TRIO = [[-1.5, .9], [0, 1.6], [1.5, .9]];

/** The fight itself: the entrance, the gate, the towers, and the end. */
export class Judgement {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.leg = leg || {}; this.t = this.et = 0; this.done = {}; this.staged = true; this.idle = true; this.k = 0; this.label = 'Juízo Final'; this.state = 'held'; this.text = 'o portal carrega'; this.prompt = null; this.beat = null; this.sc = null; this.locks = [0, 1].map(i => ({ i, hp: T().lock, open: 0, t: 0, obj: null })); this.rod = [0, 1].map(i => ({ i, wait: 3 + i * 2, obj: null })); this.arena = g.arena; }
  get hush() { return this.g.over === 'exit'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  get free() { return this.locks.filter(l => l.open).length; }
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, t = this.t += dt; this.once('set', 0, () => { P.pos.set(0, 0, 10); P.yaw = Math.PI; B.pos.set(0, 0, -7); B.yaw = 0; B.seize('scene', 'intro'); B.an.stop(.01); g.audio.music(-1); g.hud.dark(false); g.cine = true; g.hud.cine(true); });
    this.once('say', 1.2, () => g.hud.talk('Cronos', 'Ele me ofereceu todas as horas que restavam. Eu aceitei. Olhe o que fizeram de mim.')); this.once('gate', 4.6, () => { g.hud.talk(); g.hud.phaseCard('Três de uma vez', 'As torres, o portal, a hora'); g.audio.thunder(1); this.arena.thunder(1); g.shake(.5); });
    this.once('up', 6.4, () => { g.audio.boom(1); g.fx.dustRing(B.pos, 5); g.shake(.6); }); this.once('go', 7.6, () => { this.staged = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.3); B.wait = .9; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.hud.hint('Quebre as correntes. Golpeie as hastes para drenar o portal', VIOLET, 1); this.towers(); g.input.flush(); });
  }
  towers() { const g = this.g; for (const l of this.locks) if (!l.open && !l.obj) l.obj = g.things.add({ p: LOCKS[l.i], r: .75, y: 1.5, hit: (P, dmg) => this.strikeLock(l, dmg) }); }
  /** both rods are put back on the field (the ready ones) */
  rods() { for (const r of this.rod) { r.obj = null; r.wait = 4; this.arena.rod(r.i, false); } this.towers(); }
  strikeLock(l, dmg) {
    const g = this.g, f = g.fx, p = LOCKS[l.i].clone().setY(1.6); if (l.open) return; l.hp -= dmg; f.sparks(p, GOLD, 8, 7); g.audio.noise(.12, .25, 3200, 1400, { Q: 3 }); if (l.hp > 0) return;
    l.open = 1; l.t = 5; g.things.drop(l.obj); l.obj = null; this.arena.cage(l.i); f.burst(p, { a: GOLD, b: '#8a5a10', hot: '#ffffff', style: 3 }, 1.8); f.chunks(p, 24, 9, '#8a86a0'); f.ring(GOLD, LOCKS[l.i], .4, 6, .6, { w: .2 }); g.audio.break_(); g.audio.bell(); g.shake(.5); const P = g.player; P.hp = Math.min(TUNE.player.hp, P.hp + T().rest); P.energy = 100; g.hud.phaseCard(this.free === 2 ? 'Todos os alunos estão livres' : 'Uma torre está aberta', 'Eles lutam lá de cima');
  }
  strikeRod(r) {
    const g = this.g, f = g.fx, p = RODS[r.i].clone().setY(3.1), B = this.B; g.things.drop(r.obj); r.obj = null; r.wait = T().rod; this.arena.rod(r.i, false); this.k = Math.max(0, this.k - T().drain); f.bolt(p, V(0, 16, -40), VIOLET, .2, .5, 1.6); f.bolt(p, B.rig.world('chest'), VIOLET, .14, .4, 1.2); f.burst(p, BOLT, 1.4); g.audio.zap(1.2); g.shake(.35); lights.flash(p, VIOLET, 20, .5, 2); g.hud.call('O portal sangra', VIOLET, 1); if (B.hittable) B.damage(T().zap, 12, { quiet: 1 });
  }
  /** the gate is full */
  strike() {
    const g = this.g, B = this.B, f = g.fx; this.k = 0; this.arena.thunder(1); g.audio.thunder(1); g.hud.call('O Juízo Final', VIOLET, 1); g.impact(.7, VIOLET, B.rig.world('chest')); judge(g, lead(g, .5)); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + rand(.4), r = 4 + (i % 3) * 4; judge(g, inField(V(Math.sin(a) * r, 0, Math.cos(a) * r))); }
    const caged = 2 - this.free; if (caged && B.hittable) { const top = B.T.steps[B.phase - 1] ?? 1; B.hp = Math.min(B.maxHp * top, B.hp + B.maxHp * T().feed * caged); B.hpGhost = Math.max(B.hpGhost, B.hp); for (const l of this.locks) if (!l.open) f.bolt(LOCKS[l.i].clone().setY(11), B.rig.world('chest'), RED, .12, .6, 1); g.hud.hint('Ele bebe dos enjaulados', '#ff9a9a', 1); }
  }
  step(dt) {
    const g = this.g, B = this.B; if (g.over) return; if (this.staged) return this.enter(dt); if (this.sc) return this.sc.step(dt);
    const calm = B.st === 'phase' || B.st === 'yield' || g.cine; if (!calm) this.k = Math.min(1, this.k + dt / T().fill[B.phase]); this.arena.charge(this.k); this.state = this.k > .75 ? 'close' : 'held'; this.text = `${Math.round(this.k * 100)}%`; if (this.k >= 1) this.strike();
    for (const r of this.rod) if (!r.obj && (r.wait -= dt) <= 0) { this.arena.rod(r.i, true); r.obj = g.things.add({ p: RODS[r.i], r: .55, y: 2.2, hit: () => this.strikeRod(r) }); }
    for (const l of this.locks) if (l.open && !calm && (l.t -= dt) <= 0 && B.hittable) { l.t = T().aid.every; const from = LOCKS[l.i].clone().setX(Math.sign(LOCKS[l.i].x) * 21).setY(11), to = B.rig.world('chest'); g.fx.bolt(from, to, GOLD, .14, .5, .8); g.fx.burst(to, { a: GOLD, b: '#8a5a10', hot: '#ffffff', style: 3 }, 1.1); g.audio.bell(); g.hud.call('Os alunos o selam', GOLD, 1); B.damage(T().aid.dmg, T().aid.post, { quiet: 1 }); }
  }
  hit() { }
  resume() { }
  /** the bar is gone: not beaten yet */
  won() { if (this.sc || this.out) return; this.k = 0; this.arena.charge(0); this.sc = new Cannon(this); }
  /** two rings were good */
  fire() {
    const g = this.g, B = this.B, f = g.fx, sc = this.sc, F = sc.focus(), p = B.rig.world('chest'); this.out = true; this.et = 0; this.staged = true; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); B.hp = B.hpGhost = 0; this.core = f.ray({ a: VIOLET, b: '#4a12c0', hot: '#ffffff', style: 0 }); this.F = F;
    f.burst(F, BOLT, 3.6); for (let i = 0; i < 8; i++) f.ring([ACID, WIND, BOLT][i % 3].a, p, .5, 5 + i * 1.6, .5 + i * .08, { up: true, face: sc.d, w: .2 }); g.impact(1, '#ffffff', p); g.slow(.25, 1.6); g.shake(1); g.fov(14); g.audio.boom(1.8); g.audio.thunder(1); g.input.rumble(1, 1, 800); for (const id in sc.cast) sc.act(id, 'awaken');
  }
  frame(dt) {
    const g = this.g, B = this.B, f = g.fx, sc = this.sc, t = this.et += dt, once = (k, at, fn) => this.once('x' + k, at, fn, t); if (t < 3) B.gone = false;
    if (this.core) { const p = B.rig.world('chest'), w = 1.1 * smooth(0, .25, t) * (1 - smooth(2.2, 2.8, t)); this.core.set(this.F, p.clone().addScaledVector(sc.d, -6 * smooth(.2, .9, t)), w, 1); for (const r of sc.rays) r.ray.set(r.who.rig.world('haR'), this.F, .16 * (1 - smooth(2.2, 2.8, t)) + .01, 1); if (Math.random() < dt * 30) { f.burst(p.clone().add(V(rand(-1.5, 1.5), rand(-2, 2), rand(-1.5, 1.5))), BOLT, rand(.5, 1.4)); f.chunks(p, 5, 14, BRASS); g.audio.boom(.4); } g.shake(dt * 2.4); B.fig.u.uDissolve.value = clamp((t - 1.2) / 1.5); lights.flash(p, '#ffffff', 16, .1, 1.5); }
    once('gone', 2.8, () => { const p = B.rig.world('chest'); this.core.end(); this.core = null; sc.rays.forEach(r => r.ray.end()); sc.rays = []; B.gone = true; f.burst(p, BOLT, 4); for (let i = 0; i < 3; i++) f.chunks(p, 30, 14 + i * 4, [BRASS, '#6a3c9c', '#9a96b0'][i]); f.dustRing(B.pos, 8); f.crack(B.pos, 8, 14, '#b06aff'); g.audio.boom(1.8); g.audio.glass(1.6); g.shake(1); g.impact(1, '#ffffff', p); for (const id in sc.cast) sc.act(id, 'win'); });
    once('gate', 4.2, () => { this.arena.shut(); this.arena.thunder(1); g.audio.thunder(1); g.shake(.6); });
    once('towers', 5.6, () => { for (const l of this.locks) if (!l.open) { l.open = 1; this.arena.cage(l.i); f.burst(LOCKS[l.i].clone().setY(1.6), { a: GOLD, b: '#8a5a10', hot: '#ffffff', style: 3 }, 1.8); } g.audio.break_(); g.audio.bell(); });
    once('say', 7.0, () => g.hud.talk('Azazel', 'Fiquem com a sua escolinha. Meus filhos estão em todas as outras.')); this.blowUp(t, dt, once);
    return t > END.out;
  }
  /** the school blows up behind the stands, and the trio comes upon the book in the rubble */
  blowUp(t, dt, once) {
    const g = this.g, f = g.fx, sc = this.sc;
    once('hush', END.first - .6, () => { g.hud.talk(); nameplate(false); this.arena.near(); g.audio.music(-1); g.audio.bell(); });
    // one window after another, then all of it
    for (let i = 0; i < 9; i++) once('blast' + i, END.first + i * .24, () => { const p = V((i * 7 % 9 - 4) * 4.2, 5 + (i * 5 % 4) * 3, 45); f.burst(p, FIRE, 6 + i % 3 * 2); f.chunks(p, 14, 16, '#8a86a0'); lights.flash(p, FIRE.a, 30, .5, 3); g.audio.boom(.7); g.shake(.25); });
    once('down', END.last, () => { for (let i = -2; i <= 2; i++) { const p = V(i * 7.5, 7, 46); f.burst(p, FIRE, 16); f.chunks(p, 30, 24, i % 2 ? '#8a86a0' : '#4a3830'); f.puff(p, '#3a3040', 6, 9, 7, 2); } this.arena.ruin(V(0, 0, 2)); this.arena.thunder(1); g.impact(1, '#fff0d8', V(0, 10, 46)); g.shake(1); g.fov(10); g.audio.boom(1.8); g.audio.glass(1.8); g.audio.thunder(1); g.input.rumble(1, 1, 900); });
    once('dark', END.dark, () => g.hud.dark(true));
    once('rubble', END.rubble, () => {
      const P = g.player, c = V(0, 0, 2); f.clear(); this.book = this.arena.ruin(c); this.stand = Object.values(sc.cast).map((h, i) => ({ h, p: V(c.x + TRIO[i][0], 0, c.z + TRIO[i][1]) })); for (const { h, p } of this.stand) { h.pos.copy(p); h.yaw = Math.atan2(c.x - p.x, c.z - p.z); if (h === P) P.toMove(); h.an.stop(.01); for (const cl of h.fig.cloths) cl.ready = false; }
      g.hud.dark(false); g.hud.cine(true);
    });
    once('name', END.name, () => { g.hud.phaseCard('Nos escombros da Akademia', 'A Chave de Salomão'); g.audio.bell(); g.audio.sting('win'); g.audio.music(4); f.glint(this.book.clone().add(V(0, .05, 0)), GOLD, .5); });
    once('end', END.out - .7, () => g.hud.dark(true));
    if (this.stand) for (const { h, p } of this.stand) { h.pos.copy(p); h.vel?.set(0, 0, 0); }
    // what burns, smokes
    if (t > END.last && Math.random() < dt * 9) f.puff(this.stand ? V([-7, 6.5, -4, 9][Math.random() * 4 | 0], 1, [7, 8, 13, -1][Math.random() * 4 | 0]) : V(rand(-18, 18), rand(3, 9), 50), '#2c2634', 2, this.stand ? .9 : 6, this.stand ? 1.2 : 3, 2);
  }
  next() { return null; }
  card() { return { title: 'A última hora', line: 'O portal caiu e as jaulas se abriram, mas a Akademia explodiu. Dos escombros saiu a Chave de Salomão.', rows: [['Torres abertas à mão', `${this.locks.filter(l => l.hp <= 0).length} de 2`]], rank: 1 }; }
  cam() {
    const g = this.g, B = this.B; if (this.sc && !this.out) return this.sc.cam();
    if (!this.out) { const t = this.t; if (t < 4.6) { const k = smooth(0, 4.6, t); return { pos: V(lerp(9, 3.2, k), lerp(5, 1.4, k), lerp(8, 1.5, k)), look: V(0, lerp(2.5, 4, k), -7), fov: lerp(60, 50, k), kp: t < .1 ? 60 : 6 }; } if (t < 6.4) return { pos: V(0, 3.4, 18), look: V(0, 9, -30), fov: 62, kp: 3 }; return { pos: V(2.6, 2.4, 15), look: V(0, 2.8, -6), fov: 56, kp: 4 }; }
    const t = this.et, sc = this.sc, C = sc.C, d = sc.d, s = sc.s;
    if (this.stand) { const b = this.book; if (t < END.near) { const u = smooth(END.rubble, END.near, t); return { pos: V(lerp(-3.4, -1.4, u), lerp(3.4, 2.3, u), lerp(-6.5, -3, u)), look: V(0, lerp(1.4, .9, u), 3), fov: 54, kp: t - END.rubble < .1 ? 90 : 5 }; } const u = smooth(END.near, END.name, t); return { pos: V(b.x - .25 * u - .15, b.y + lerp(1.6, .62, u), b.z - lerp(2.2, .72, u)), look: V(b.x, b.y - .02, b.z + .02), fov: lerp(52, 40, u), kp: 8 }; }
    if (t >= END.first - .6) { const u = smooth(END.first, END.dark, t); return { pos: V(lerp(4, 7, u), lerp(2.2, 3.4, u), lerp(-2, -11, u)), look: V(0, lerp(10, 9, u), 48), fov: 58, kp: t - END.first + .6 < .1 ? 90 : 3 }; }
    if (t < 2.8) return { pos: sc.spot(11 - t, 5).setY(3.4), look: C.clone().addScaledVector(d, 2.6).setY(2.2), fov: 56, kp: 6 }; if (t < 4.2) return { pos: C.clone().addScaledVector(d, 8).addScaledVector(s, -3).setY(2.6), look: C.clone().setY(1.5), fov: 52, kp: 4 }; if (t < 5.6) return { pos: V(3, 2.4, 9), look: V(0, 12, -42), fov: 56, kp: 2.5 }; if (t < 7) return { pos: V(3, 3.5, 12), look: V(-22, 9, -7), fov: 56, kp: 2.5 }; return { pos: sc.spot(1.2 + (t - 7) * .25, 11.6).setY(1.5), look: sc.spot(0, 6).setY(1.4), fov: 52, kp: 3 };
  }
  render(dt) { this.sc?.render(dt); }
  dispose() { this.sc?.end(); this.sc = null; this.core?.end(); this.core = null; nameplate(true); this.prompt = null; this.beat = null; }
}
