// Battle of the Dragons, first part: Trent on the bridge. He is White Thunder in a black helmet, and he breathes through it: the breath is the clock of the fight.
// TRENT_ATTACKS: format of attacks.js with cues, plus breath: [from, to] he fills his lungs for the heavy cut that follows; a heavy blow in that time chokes it.
// Crossing: the task (names in ritual.js). Its bar is his breath. When his health reaches winAt he calls the Black Dragon, and the battle goes on in the air (sky.js) and in the ruins (keep.js).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, lerp, rand, smooth, yawDir, wrap, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { celEnv, prep } from '../render/cel.js'; import { charlieOf, wyrmOf, saddle, unseat } from './mount.js';
import { trentClips, TR } from '../anim/trentClips.js';
const T = () => TUNE.trent, RED = '#ff2a3c', GOLD = '#ffd27a', arc = (r = 3.2, a = 80) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.5, 70) }, near = (a, stop = 1.95, v = 11) => a.map(([x, y, q]) => [x, y, stop, q || v]);

// ---- arrows of energy: they hang in the air for a moment, glint, and leave. Parry one and it goes back ----
const cast = {}, shape = c => cast[c] ||= mergeGeometries([[new THREE.CylinderGeometry(.020, .008, 1.2, 6), 0, 1], [new THREE.ConeGeometry(.075, .40, 4), .74, 0], [new THREE.ConeGeometry(.040, .30, 4), .76, 1], [new THREE.ConeGeometry(.075, .12, 4).rotateX(Math.PI), .48, 0], ...[0, 1, 2].map(i => [new THREE.ConeGeometry(.055, .42, 3).scale(.14, 1, 1).translate(0, 0, .035).rotateY(i * TAU / 3), -.48, 0])].map(([g, y, hot]) => prep(g.toNonIndexed().translate(0, y, 0).rotateX(Math.PI / 2), hot ? '#' + new THREE.Color(c).lerp(new THREE.Color('#ff9a80'), .45).getHexString() : c, 7)));
const deep = c => '#' + new THREE.Color(c).multiplyScalar(.42).getHexString();
/** same handle as fx.wave() */
export function dart(g) {
  const pool = g.darts_ ||= []; let m = pool.find(x => !x.visible); if (!m) { m = new THREE.Mesh(shape('#b0000e'), celEnv()); m.frustumCulled = false; m.rotation.order = 'YXZ'; g.scene.add(m); pool.push(m); } m.geometry = shape('#b0000e'); m.visible = true; const o = { p: V(), back: 0, live: 1, set: (p, yaw, k, pl) => { o.p.copy(p); m.position.copy(p); m.rotation.set(o.pitch || 0, yaw, g.time * 9); m.scale.setScalar(Math.max(.01, k)); if (pl && !o.back) { o.back = 1; m.geometry = shape(deep(pl.a)); } }, end: () => { if (!o.live) return; o.live = 0; m.visible = false; g.task?.darts?.delete(o); } }; g.task?.darts?.add(o); return o;
}
/** n arrows, each at at(i) until its turn. t0, gap: when the first leaves and how long between two of them, in seconds of the attack */
function volley(B, g, { n, at, t0, gap, v, form = .3, turn = .8, turnFor = .5 }) {
  const A = B.atk, R = B.rate, f = g.fx, L = Array.from({ length: n }, (_, i) => ({ d: dart(g), go: t0 + i * gap, told: 0, gone: 0 })); let t = 0; g.audio.noise(.5, .25, 1800, 5200, { Q: 4, a: .3, wet: .4 });
  const drop = () => L.forEach(a => { if (!a.gone) { a.gone = 1; f.sparks(a.d.p, PAL.trent.a, 6, 5); a.d.end(); } });
  g.addHaz({ step: dt => {
    t += dt * R; if (B.st !== 'attack' || B.atk !== A || g.over) return false; const P = g.player.chest(); let left = 0;
    L.forEach((a, i) => { if (a.gone) return; left = 1; const q = at(i, t), k = smooth(i * .06, i * .06 + form, t), yaw = Math.atan2(P.x - q.x, P.z - q.z); a.d.pitch = -Math.atan2(P.y - q.y, Math.hypot(P.x - q.x, P.z - q.z)) * .8; a.d.set(q.addScaledVector(yawDir(yaw), -.28 * smooth(a.go - .3, a.go, t)), yaw, k); if (Math.random() < dt * 14) f.add.emit({ p: q.clone(), v: V(rand(-.4, .4), rand(.2, .8), rand(-.4, .4)), life: .3, s: .07, c: PAL.trent.a, pow: 2 });
      if (!a.told && t >= a.go - .40 * R) { a.told = 1; f.glint(a.d.p, GOLD, .8); g.audio.tell(0); }
      if (t >= a.go) { a.gone = a.d.fly = 1; a.d.v = v; a.d.pitch = 0; const p = a.d.p.clone(); g.audio.zap(.5); f.ring(PAL.trent.a, p, .1, .9, .2, { up: true, face: yawDir(yaw), w: .24 }); lights.flash(p, PAL.trent.a, 6, .2, .9); g.wave(p, yaw, v, false, { make: () => a.d, y: p.y, dmg: T().arrow.dmg, turn, turnFor }); } });
    return !!left;
  }, end: drop });
}
/** over his shoulders, like a second pair of wings */
const fanned = (B, g) => { const n = T().arrow.n[B.phase]; volley(B, g, { n, t0: .98, gap: .36, v: T().arrow.v, at: (i, t) => { const s = i % 2 ? -1 : 1, k = Math.floor(i / 2), c = yawDir(B.yaw), r = V(-c.z, 0, c.x); return B.pos.clone().addScaledVector(r, s * (.75 + k * .55)).addScaledVector(c, -.25).setY(2.25 + (n > 3 ? .35 : .2) * (1.6 - k) + Math.sin(t * 5 + i) * .05 + B.alt); } }); };
/** a ring of them round the hero, that leave one after another from wherever they stand */
const ringed = (B, g) => { const H = T().hail, C = g.player.pos.clone(), a0 = B.toPlayer() + Math.PI, o = Array.from({ length: H.n }, (_, i) => i * (H.n > 5 ? 3 : 2) % H.n); g.hud.hint('Flechas em volta: apare uma a uma', '#ff9aa0', 1); volley(B, g, { n: H.n, t0: 1.35, gap: H.gap, v: H.v, form: .5, turn: 2.4, turnFor: .8, at: (i, t) => { C.lerp(g.player.pos, .004); const a = a0 + o[i] / H.n * TAU + .5; return V(C.x + Math.sin(a) * H.r, 1.9 + Math.sin(t * 4 + i) * .08, C.z + Math.cos(a) * H.r); } }); };
/** one that falls from the sky on a marked spot */
function bolt(B, g, p, delay) {
  const L = T().rain, f = g.fx, d = dart(g), lean = V(rand(-.25, .25), 0, rand(-.25, .25)); p.setY(0); const l = g.arenaR - .4, q = Math.hypot(p.x, p.z); if (q > l) p.multiplyScalar(l / q); f.ring(RED, p, L.r, L.r, delay, { w: .12, pow: 1.6 }); f.ring(RED, p, 0, L.r, delay, { w: .5, pow: .9 }); g.audio.tell(1); d.live = 2;
  g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < L.r, step(dt) {
    const a = this.t; this.t += dt; const k = clamp((this.t - delay + .30) / .30), y = lerp(17, .35, k); d.pitch = Math.PI / 2 - .12; d.set(p.clone().addScaledVector(lean, y).setY(y), 0, this.t > delay - .30 ? 1.35 * smooth(delay + .7, delay + .35, this.t) : .01); if (this.t < delay) return true;
    if (a < delay) { f.crack(p, 1.6, 3, B.pal.a); f.ring(B.pal.a, p, .3, L.r * 1.3, .28, { w: .25 }); f.sparks(p.clone().setY(.3), B.pal.a, 16, 9, { dir: V(0, 1, 0) }); f.puff(p, '#c9bdb4', 6, 1.1, 3, .7); lights.flash(p.clone().setY(.5), B.pal.a, 8, .25, 1.2); g.audio.boom(.4); g.shake(.14); g.arena.thunder?.(.18); }
    if (this.t < delay + .09 && !this.done && this.inside(g.player) && g.player.receive({ kind: 'r', dmg: L.dmg, src: p.clone() }) !== 'none') this.done = 1; return this.t < delay + .75;
  }, end: () => d.end() });
}
const rain = (B, g) => { const P = g.player, L = T().rain; bolt(B, g, P.pos.clone().addScaledVector(P.vel, .30), L.delay); if (B.phase > 0) { const a = rand(TAU); for (let i = 0; i < B.phase + 1; i++) { const b = a + i * TAU / (B.phase + 1); bolt(B, g, P.pos.clone().add(V(Math.sin(b) * 3.1, 0, Math.cos(b) * 3.1)), L.delay + .12 * (i + 1)); } } };
const gather = (B, g) => { for (let i = 0; i < 3; i++) g.fx.ring(B.pal.a, B.pos, 4.4 - i * .6, .3, .9 * (.6 + i * .2) / B.rate, { w: .14 }); g.audio.noise(.8, .3, 160, 1100, { Q: 1, a: .7 }); };
const burst = (B, g) => { const p = B.rig.world('chest'); g.fx.burst(p, B.pal, 2.4); g.skybolt(B.pos, 3); g.fx.chunks(B.pos, 18, 9, '#dfe7f6'); g.impact(.6, B.pal.hot, p); g.shake(.5); };
/** from the second phase on, his last cut leaves the blade as an arrow */
const fling = (B, g) => { if (B.phase < 1) return; const d = yawDir(B.yaw); g.wave(B.pos.clone().addScaledVector(d, 1.8), B.yaw, 17, false, { make: () => dart(g), y: 1.2, dmg: T().arrow.dmg, turn: .3 }); };
const thud = (B, g) => { const q = B.pos.clone().addScaledVector(yawDir(B.yaw), 1.9); g.fx.crack(q, 3, 5, B.pal.a); g.fx.puff(q, '#c9bdb4', 14, 1.6, 5, .7); g.fx.ring('#ffffff', q.clone().setY(1.1), .3, 4.4, .3, { up: true, face: yawDir(B.yaw), w: .16 }); g.audio.boom(1); g.shake(.45); };
export const TRENT_ATTACKS = {
  combo: { hits: [h('l1', .62, 11), h('l2', 1.06, 11), h('heavy', 1.78, 19, { ...fin, n: 'l4' })], moves: near([[.28, .62], [.76, 1.06], [1.40, 1.78]]), cues: [[1.79, fling]], range: [0, 6.5], w: [3, 2, 1.8] },
  held: { hits: [h('l1', .60, 11), h('l2', 1.02, 11), h('l4', 2.36, 28, { ...fin, s: arc(3.7, 65) })], breath: [1.18, 2.20], moves: near([[.26, .60], [.72, 1.02], [2.16, 2.36, 26]]), cues: [[2.36, thud]], range: [0, 6.5], w: [1.6, 2.2, 2.4] },
  exhale: { hits: [h('l4', 1.66, 28, { ...fin, s: arc(3.7, 65) })], breath: [.26, 1.50], moves: near([[1.46, 1.66, 48]]), cues: [[1.66, thud]], range: [0, 11], w: [1.6, 1.6, 1.8] },
  lunge: { hits: [h('a5', .92, 16, { heavy: 1, s: arc(3.5, 55) }), h('l2', 1.62, 17, { ...fin, s: arc(3.3, 80) })], moves: [[.70, .92, 2, 60], [1.32, 1.62, 1.95, 12]], range: [4.5, 30], w: [2.6, 2.2, 2], dash: 1 },
  arrows: { hits: [], cues: [[.30, fanned]], range: [4.5, 30], w: [2.6, 2.2, 2] },
  step: { hits: [h('l3', .90, 13, { n: 'heavy' }), h('l4', 1.66, 19, fin)], blinks: [.40], moves: near([[.62, .90], [1.34, 1.66]], 1.95, 15), cues: [[1.67, fling]], range: [0, 30], w: [0, 1.8, 2] },
  surge: { hits: [{ t: 1.12, kind: 'r', dmg: 20, s: { type: 'circle', r: 4 }, heavy: 1 }], rings: [{ t: 1.16, v: 11, max: 13, p3: 1 }], cues: [[.10, gather], [1.12, burst]], range: [0, 6], w: [1.3, 1.4, 1.4], tellAt: .30 },
  rain: { hits: [], cues: [[.74, rain], [1.18, rain]], range: [3, 30], w: [0, 2, 1.8] },
  hail: { hits: [], center: 1, cues: [[.55, ringed]], range: [0, 30], w: [0, 0, 0] },
};

/** the helmet: air pulled in through the grille, a valve, air pushed out */
export const lungs = { in: (g, len = .9, v = .16) => g.audio.noise(len, v, 620, 1500, { Q: 3.2, a: len * .55, wet: .15 }), out: (g, len = 1, v = .15) => { g.audio.noise(.03, v * .8, 2600, 1800, { Q: 2 }); g.audio.noise(len, v, 820, 300, { Q: 2.4, a: .08, wet: .2 }); g.audio.tone(74, 58, len * .7, v * .35, 'sawtooth', { a: .1 }); } };
export class Crossing {
  constructor(g) { this.g = g; this.B = g.boss; this.label = 'Respiração'; this.k = 0; this.state = 'quiet'; this.text = 'Calma'; this.darts = new Set(); this.beat = null; this.prompt = null; this.air = .6; this.puffed = 1; this.poke = 0; this.taught = 0; this.et = 0; this.done = {}; this.wy = null; g.arena.red = 0; }
  get staged() { return this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; }
  get inhaling() { const B = this.B, b = B.st === 'attack' && B.atk?.breath; return !!b && B.at >= b[0] && B.at < b[1]; }
  mouth() { const B = this.B; return B.rig.world('head').addScaledVector(yawDir(B.rig.yaw), .20 * B.rig.scale).add(V(0, .04, 0)); }
  steam(n = 5, s = .34, sp = 1.5) { const d = yawDir(this.B.rig.yaw), p = this.mouth(); for (let i = 0; i < n; i++) this.g.fx.nrm.emit({ p: p.clone(), v: d.clone().multiplyScalar(sp * rand(.5, 1.1)).add(V(rand(-.25, .25), rand(-.35, .1), rand(-.25, .25))), life: rand(.45, .8), s: .05, s1: s * rand(.6, 1.1), d: 2.6, c: '#c6d2ea', t: 1, w: rand(-2, 2) }); }
  step(dt) {
    const g = this.g, B = this.B, f = g.fx; if (g.over) return; const on = this.inhaling;
    if (on) {
      const [a, b] = B.atk.breath, u = (B.at - a) / (b - a); if (!this.was) { this.poke = 0; const len = (b - a) / B.rate; lungs.in(g, Math.min(1, len), .42); g.audio.tone(90, 210, len, .09, 'sawtooth', { a: len * .7, wet: .3 }); f.ring(B.pal.a, B.pos, 3.2, .4, len, { w: .12 }); if (this.taught++ < 2) g.hud.hint('Ele puxa o ar. Bata com força, ou apare o que vem', '#ffc0b8', 1); }
      this.k = u; this.state = 'heard'; this.text = 'Puxando o ar'; const m = this.mouth(); if (Math.random() < dt * 60) { const d = yawDir(B.yaw + rand(-.9, .9)), q = m.clone().addScaledVector(d, rand(.7, 1.3)).add(V(0, rand(-.4, .4), 0)); f.add.emit({ p: q, v: m.clone().sub(q).multiplyScalar(3.4), life: .28, s: .05, c: '#ff8a80', pow: 1.6 }); } if (Math.random() < dt * 22) f.star(m.add(V(0, .14, 0)), PAL.trent.a, .4 + u * .7, .10);
    } else if (this.was) { if (B.st === 'attack') { lungs.out(g, .8, .5); this.steam(10, .6, 3.4); } this.air = 1.4; this.puffed = 1; }
    else { // at rest the bar rises and falls with him; the pace grows with each phase
      const len = [3.3, 2.7, 2.1][B.phase], calm = ['idle', 'attack'].includes(B.st); this.air += dt; if (this.air >= len) { this.air = 0; this.puffed = 0; if (calm) lungs.in(g, .9); } if (!this.puffed && this.air > len * .42) { this.puffed = 1; if (calm) { lungs.out(g, .95); this.steam(); } } this.k = calm ? .06 + .20 * Math.max(0, Math.sin(clamp(this.air / (len * .9)) * Math.PI)) : 0; this.state = 'quiet'; this.text = B.st === 'recoil' && this.choked ? 'Engasgado' : ['Calma', 'Acelerada', 'Ofegante'][B.phase]; }
    if (B.st !== 'recoil') this.choked = 0; this.was = on;
  }
  /** a heavy blow, or enough light ones, while his lungs fill */
  hit(d, heavy) { if (this.g.over || !this.inhaling) return; this.poke += d; if (heavy || this.poke > T().poise) this.choke(); }
  choke() { const g = this.g, B = this.B, p = this.mouth(); this.was = 0; this.choked = 1; this.air = 0; this.puffed = 1; B.set('recoil', 'recoil'); B.vel.copy(yawDir(B.yaw)).multiplyScalar(-5); B.fig.u.uFace.value = 2; B.posture = Math.min(99, B.posture + T().choke); g.hud.call('Sopro interrompido', g.player.pal.a); g.audio.glass(.8); lungs.out(g, .4, .5); g.audio.noise(.3, .3, 1400, 400, { Q: 3, at: .35 }); g.fx.sparks(p, PAL.trent.a, 26, 10); this.steam(14, .5, 3); g.fx.ring(PAL.trent.a, p, .2, 3, .35, { up: true, face: yawDir(B.yaw), w: .16 }); g.shake(.35); g.hitstop(.07); }
  render(dt) { // in the last phase something black circles the mountain, and passes in front of the moon
    const g = this.g, s = g.state; if (this.staged || s !== 'fight' && s !== 'end' || !this.B.stage || this.B.stage < 2 && this.B.st !== 'phase') return; const W = this.wyrm(); this.wt = (this.wt || 0) + dt; const a = 2.2 + this.wt * .17, r = 62 + Math.sin(a * 2) * 8, y = 27 + Math.sin(this.wt * .4) * 5; W.group.visible = true; W.fly(dt, V(Math.sin(a) * r, y, Math.cos(a) * r), a + Math.PI / 2, { tuck: .9, flap: .8, roll: -18, lift: .1 }, 5, 3.2);
  }
  wyrm() { if (!this.wy) { const g = this.g; this.wy = wyrmOf(g); this.wy.snap = true; this.wy.ember = 0; } return this.wy; }

  // ---- "Henshin, Draco!" ----
  won() { const g = this.g; if (g.over) return; this.et = 0; this.done = {}; this.wt = 0; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.B.clearHaz(); g.clearHazards(); this.B.execReady = false; g.duel.shut?.(); g.audio.music(-1); g.hud.cine(true); this.side = V(this.g.player.pos.x - this.B.pos.x, 0, this.g.player.pos.z - this.B.pos.z).normalize(); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  frame(dt) {
    const g = this.g, B = this.B, P = g.player, f = g.fx, t = this.et += dt;
    this.once('kneel', .9, () => { lungs.in(g, .5, .3); }); this.once('cough', 1.4, () => { lungs.out(g, .6, .3); this.steam(8, .5, 1.6); });
    this.once('rise', 2.0, () => { B.dead = false; B.inv = true; B.seize('scene', 'summon'); B.fig.u.uFace.value = 1; if (P.st !== 'move') P.toMove(); P.vel.set(0, 0, 0); P.pos.set(-.9, 0, 2.3); P.yaw = Math.PI; if (this.wy) this.wy.group.visible = false; lungs.in(g, 1, .45); });
    if (t > 2 && t < 3.6) { B.pos.lerp(V(0, 0, -4), 1 - Math.exp(-2.2 * dt)); B.yaw += wrap(Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z) - B.yaw) * (1 - Math.exp(-4 * dt)); }
    this.once('word', 3.45, () => { g.hud.talk('Trent', 'Henshin, Draco!'); lungs.out(g, .9, .4); });
    this.once('call', 3.8, () => { g.arena.red = 1; g.arena.gust = 1; const p = B.rig.world('haR').add(V(0, .8, 0)); g.skybolt(p, 5); g.arena.thunder(1); g.impact(1, PAL.trent.hot, p); g.audio.thunder(1.4); g.audio.bell(); g.shake(.8); f.burst(p, PAL.trent, 1.6); f.ring(PAL.trent.a, B.pos, .5, 12, .8, { w: .12 }); f.dustRing(B.pos, 5); });
    this.once('shade', 4.7, () => { this.wyrm().snap = true; g.audio.noise(1, .45, 140, 60, { type: 'lowpass', a: .5, wet: .7 }); });
    if (t > 4.7) { // across the moon, down over the ruins, and up again behind his master
      const W = this.wyrm(), path = this.path ||= new THREE.CatmullRomCurve3([V(88, 34, -88), V(52, 32, -84), V(16, 34, -76), V(-20, 27, -56), V(-20, 15, -33), V(-6, 6.4, -20), V(0, 5.0, -14.5)]), u = smooth(4.7, 8.1, t) * .35 + clamp((t - 4.7) / 3.5) * .65, q = path.getPoint(clamp(u)), d = path.getTangent(clamp(u)), here = smooth(7.4, 8.1, t); W.group.visible = true; const cry = smooth(8.4, 8.7, t) * (1 - smooth(10.2, 10.7, t));
      W.fly(dt, q.add(V(0, Math.sin(t * 2.4) * .25 * here, 0)), lerp(Math.atan2(d.x, d.z), 0, here), here > .5 ? { pitch: -20 + 10 * cry, legs: .7, lift: .35, flap: 1.3, reach: .25 * cry, np: 26 * cry - 6, hp: 8 * cry, jaw: 1.15 * cry, tail: .2 } : { tuck: .85, flap: .9, roll: -14, pitch: clamp(-d.y * 60, -30, 30) }, 5, here > .5 ? 6.4 : 4); if (here > .4) { g.arena.gust = Math.max(g.arena.gust, .7); if (Math.random() < dt * 26) f.puff(V(rand(-5, 5), 0, rand(-12, -6)), '#c9bdb4', 1, 1.5, 5, .35); }
    }
    for (const [i, a] of [5.7, 6.7, 7.5].entries()) this.once('flap' + i, a, () => { g.audio.noise(.5, .35 + i * .12, 260, 70, { type: 'lowpass', a: .12, wet: .5 }); g.shake(.12 + i * .1); });
    this.once('hush', 6.0, () => g.hud.talk()); this.once('cry', 8.4, () => { this.wy.glow = 1.2; g.audio.roar(); g.audio.tone(120, 46, 1.8, .4, 'sawtooth', { a: .1, wet: .8 }); g.shake(1); g.impact(1, '#ffb0a8', this.wy.at('head')); g.arena.thunder(1); f.ring('#ffd0c8', this.wy.at('head'), .5, 16, .8, { up: true, face: V(0, 0, 1), w: .10 }); }); this.once('name', 10.3, () => g.hud.phaseCard('Henshin, Draco!', 'O Dragão Negro'));
    if (t > 8.4 && t < 10) g.shake(dt * 1.9);
    // the hero calls too: Charlie comes in low from behind, he jumps on, and they climb
    this.once('back', 11.7, () => { g.hud.talk(HEROES[P.id].name, 'Charlie!'); g.audio.noise(1, .4, 180, 900, { Q: 1, a: .6 }); this.sl = charlieOf(g); this.sl.snap = true; });
    if (this.sl) { const S = this.sl, at = P.pos, path = this.way ||= new THREE.CatmullRomCurve3([V(at.x + 9, 11, 24), V(at.x + 5, 6, 13), V(at.x + 1, 2.7, 5), V(at.x, 2.15, at.z), V(at.x - .5, 4.2, at.z - 7), V(at.x - 2, 11, at.z - 16), V(at.x - 5, 24, at.z - 26)]), u = clamp((t - 11.7) / 3.3), q = path.getPoint(u), d = path.getTangent(u); S.group.visible = true; S.fly(dt, q, Math.atan2(d.x, d.z), { tuck: .6, flap: u > .5 ? 1.5 : .5, lift: .25, pitch: clamp(-d.y * 50, -38, 30), jaw: u > .5 ? .8 : 0, legs: .1 }, 9, 7); if (u > .47) this.once('mount', 0, () => { saddle(P, S); P.fig.ghost(P.pal.a, .4); g.audio.roar(); g.audio.dodge(1); g.shake(.5); f.puff(V(q.x, 0, q.z), '#c9bdb4', 16, 1.6, 6, .5); f.ring('#ffe7ac', V(q.x, 0, q.z), .5, 8, .5, { w: .14 }); }); }
    this.once('dark', 14.7, () => g.hud.dark(true)); return t > 15.5;
  }
  cam() {
    const t = this.et, B = this.B, P = this.g.player; if (t < 2) return null; const f = yawDir(B.yaw), r = V(f.z, 0, -f.x);
    if (t < 4.75) return { pos: B.pos.clone().addScaledVector(f, 3.6 - (t - 2) * .16).addScaledVector(r, -.9).setY(.75), look: B.pos.clone().setY(1.72), fov: 44, kp: t < 2.3 ? 60 : 5 };
    if (t < 7.35) return { pos: V(1.2, 1.4, 6), look: this.wyrm().pos.clone().multiplyScalar(.9), fov: 56, kp: t < 4.9 ? 60 : 5 };
    if (t > 11.7) return { pos: V(3.6, 1.4, 7.6), look: this.sl ? this.sl.pos.clone().lerp(V(-.5, 2.2, 0), t < 12.9 ? .75 : .15) : V(0, 2, 0), fov: 60, kp: t < 11.75 ? 60 : 6 };
    return { pos: V(3.4, 1.0, 5.2).lerp(V(2.4, .9, 3.4), smooth(7.4, 11, t)), look: V(-.2, 3.6, -11), fov: 62, kp: t < 7.5 ? 60 : 4 };
  }
  next() { return { boss: 'wyrm', arena: 'heights', retry: 'Tentar de novo a partir do céu' }; }
  dispose() { this.g.hud.dark(false); if (this.wy) this.wy.group.visible = false; if (this.sl) this.sl.group.visible = false; unseat(this.g.player); for (const d of [...this.darts]) d.end(); this.g.arena.red = 0; }
}
export const TRENT = {
  battle: 1, legs: ['heights', 'keep'], then: ['wyrm', 'fallen', 'cronos', 'trentface', 'kaiser', 'shinkai', 'thomas', 'mikhail'], task: Crossing, attacks: TRENT_ATTACKS, clips: trentClips, stance: TR, style: { freq: 1.1, stride: .40, lean: 5 }, tune: TUNE.trent, opener: [[], ['step', 'held'], ['hail', 'step']], special: 'hail', fallback: 'lunge', counter: ['surge', 'step', 'exhale'], aura: [1.4, .10, .14], glow: .05, warm: '#ffb8a8', eye: 1.75, arena: 'bridge', blade: 1, storm: 1,
  title: 'Batalha dos Dragões', vs: '#4a0a14', phases: [['Na ponte, na neve', 'Trent'], ['A respiração dele acelera', 'Trovão Vermelho'], ['Algo ronda lá em cima', 'A Sombra Negra']], win: ['', ''], lose: ['A ponte é dele', ['Escute o elmo. Uma respiração longa quer dizer que o corte pesado vem a seguir: bata com força enquanto ele puxa o ar, ou apare o corte.', 'As flechas brilham dourado antes de partir. Uma aparada as devolve para ele.', 'Quando as flechas cercarem você, mantenha a calma: elas partem uma de cada vez, e cada uma pode ser aparada.']],
};
