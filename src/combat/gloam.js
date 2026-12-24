// The Dark Enemy, first part: Mamon, with both hands and nothing left to lose. He is fought on a summit of the Kingdom of Darkness, and when he has been hurt enough the roots take everybody down into the wood.
//   FURY_ATTACKS  his moves (format of attacks.js, with cues). Gold can be parried; red on the ground has to be dodged
//   FURY          methods laid over Boss: claws of fire, and where a phase change on the summit becomes the fall into the wood
//   Wildfire      the task of both places (names in ritual.js). In the wood: the roots that hold, the ring of fire that closes, Azrael (combat/angel.js)
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, rand, smooth, lerp, yawDir, TAU } from '../core/math.js'; import { TUNE, HEROES } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { spot } from './guardian.js'; import { LAST } from './last.js'; import { celEnv } from '../render/cel.js'; import { tube } from '../world/kit.js'; import { Angel, Farewell } from './angel.js';
const X = () => TUNE.mamonfury, RED = '#ff2a3c', FIRE = { a: '#ff7a1c', b: '#b01404', hot: '#fff2b8', style: 1 }, UP = V(0, 1, 0);
/** flames: a few tongues that rise from a point */
const burn = (g, p, r = .4, n = 4, up = 1) => { for (let i = 0; i < n; i++) { const a = rand(TAU), q = Math.sqrt(Math.random()) * r; g.fx.add.emit({ p: p.clone().add(V(Math.sin(a) * q, rand(0, .2), Math.cos(a) * q)), v: V(rand(-.4, .4), rand(1, 3.4) * up, rand(-.4, .4)), life: rand(.22, .55), s: rand(.08, .22), s1: .02, c: i % 3 ? '#ff5a14' : '#ffb03a', pow: 1.5, g: -1 }); } };

// ---- roots ----
/** a clump of five roots that claw upwards, built once and shared */
let CLUMP = null;
const clump = () => CLUMP ||= mergeGeometries(Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU + .3, s = i % 2 ? 1 : .72, at = (r, y, t) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r); return tube([at(.62, -.1, 0), at(.70, .7 * s, .3), at(.44, 1.5 * s, .8), at(.14, 1.85 * s, 1.5), at(.34, 2.15 * s, 2.0)], t => lerp(.15, .012, t), i % 2 ? '#3a2230' : '#241824', 2, 22, 6); }));
/** roots come out of the ground at p, stay hold seconds and go back */
function erupt(g, p, k = 1, hold = .5) {
  const m = new THREE.Mesh(clump(), g.rootMat ||= celEnv()); m.position.set(p.x, 0, p.z); m.rotation.y = rand(TAU); m.scale.set(k, .01, k); m.layers.enable(1); m.frustumCulled = false; g.scene.add(m); let t = 0; g.fx.chunks(p.clone().setY(.1), 7, 5, '#2a1c24'); g.fx.dustRing(p, 1.4 * k);
  g.addHaz({ friendly: 1, step: dt => { t += dt; m.scale.y = k * Math.max(.01, t < .12 ? t / .12 * 1.15 : t < hold ? 1 : 1 - (t - hold) / .35); return t < hold + .35; }, end: () => g.scene.remove(m) }); return m;
}
/** a red ring, and when it closes the roots burst: dodge out. grab: instead of hurting, they hold */
function rootAt(g, p, { r = 1.5, delay = .8, dmg = 14, shared = {}, grab } = {}) {
  const q = p.clone().setY(0); const lim = g.arenaR - .3, l = Math.hypot(q.x, q.z); if (l > lim) q.multiplyScalar(lim / l); g.fx.ring(RED, q, r, r, delay, { w: .12, pow: 1.6 }); g.fx.ring(RED, q, 0, r, delay, { w: .5, pow: .9 });
  const H = g.addHaz({ t: 0, delay, inside: P => Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < r, step: dt => { const a = H.t; H.t += dt; if (a < delay && H.t >= delay) { erupt(g, q, r / 1.4, grab ? .4 : .5); g.audio.boom(.35); g.shake(.12); } if (H.t >= delay && !shared.done && H.inside(g.player)) { if (g.player.receive({ kind: 'r', dmg, src: q.clone(), grab }) !== 'none') shared.done = 1; } return H.t < delay + .12; } }); return H;
}
/** roots that run along the floor towards the hero */
const run = (B, g, off = 0) => { const T = X().roots, a = B.toPlayer() + off, d = yawDir(a), p0 = B.pos.clone().addScaledVector(d, 1.8), shared = {}; g.audio.tell(1); for (let i = 0; i < 10; i++) { const p = p0.clone().addScaledVector(d, i * 1.6); if (Math.hypot(p.x, p.z) > g.arenaR) break; rootAt(g, p, { r: T.r, delay: T.delay + i * T.step, dmg: T.dmg, shared }); } };
const roots = (B, g) => { g.audio.boom(.6); g.shake(.2); run(B, g); if (B.phase > 0) for (const o of [-.45, .45]) run(B, g, o); };
/** the one that does not hurt much and does not let go */
const snare = (B, g) => { const T = X().snare, P = g.player; g.audio.tell(1); g.hud.call('The roots want you', '#ff8a90', 1); rootAt(g, P.pos.clone().addScaledVector(P.vel, .2), { r: T.r, delay: T.delay, dmg: 0, grab: () => g.task?.snared?.() }); };

// ---- fire ----
/** fire that falls where the hero stands */
const ember = (B, g, lead = .25) => { const T = X().pyre, P = g.player; spot(g, P.pos.clone().addScaledVector(P.vel, lead), { r: T.r, delay: T.delay, dmg: T.dmg, kind: 'fire', pal: FIRE }); };
const gather = life => (B, g) => { const p = B.pos.clone(); g.audio.noise(life, .4, 200, 1800, { Q: .8, a: life * .8 }); g.hud.call('Get away from him', '#ffb27a', 1); g.addHaz({ friendly: 1, t: 0, step(dt) { this.t += dt; if (B.st !== 'attack' && B.st !== 'scene') return false; for (let i = 0; i < 3; i++) { const a = rand(TAU), r = rand(1.5, 4), q = p.clone().add(V(Math.sin(a) * r, rand(.1, 1.6), Math.cos(a) * r)); g.fx.add.emit({ p: q, v: p.clone().setY(1.2).sub(q).multiplyScalar(2.4), life: .4, s: .09, c: i ? '#ff7a1a' : '#ffd070', pow: 2.2 }); } return this.t < life; } }); };

const arc = (r = 3.3, a = 80) => ({ type: 'arc', r, a }), h = (t, dmg, hand, o = {}) => ({ t, kind: 'p', dmg, hand, s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.6, 95) }, near = (a, stop = 1.95, v = 14) => a.map(([x, y]) => [x, y, stop, v]);
export const FURY_ATTACKS = {
  claws: { hits: [h(.50, 11, 'R'), h(.84, 11, 'L'), h(1.46, 19, 'R', fin)], moves: near([[.2, .50], [.58, .84], [1.08, 1.46]]), range: [0, 7], w: [3, 2.2, 1.8] },
  frenzy: { hits: [h(.46, 8, 'R'), h(.66, 8, 'L'), h(.86, 8, 'R'), h(1.06, 8, 'L'), h(1.62, 13, 'R'), h(2.24, 21, 'R', fin)], moves: near([[.2, .46], [.54, .66], [.74, .86], [.94, 1.06], [1.30, 1.62], [1.90, 2.24]]), range: [0, 6], w: [.8, 2.4, 2.8] },
  rush: { hits: [h(.70, 13, 'R'), h(1.22, 11, 'L'), h(1.64, 11, 'R'), h(2.20, 20, 'R', fin)], moves: [[.50, .70, 1.9, 60], [.94, 1.22, 1.9, 24], [1.40, 1.64, 1.9, 18], [1.90, 2.20, 1.95, 18]], range: [3.5, 30], w: [2, 2.2, 2.4] },
  answer: { hits: [h(.52, 15, 'R', fin)], moves: near([[.3, .52]]), range: [0, 0], w: [0, 0, 0] },
  dive: { hits: [{ t: 1.18, kind: 'r', dmg: 22, s: { type: 'circle', r: 3.3 }, heavy: 1 }], leap: [.52, 1.18], range: [3, 30], w: [2, 1.8, 2], tellAt: .2 },
  nova: { hits: [{ t: 1.50, kind: 'r', dmg: 22, s: { type: 'circle', r: 5.2 }, heavy: 1 }], cues: [[.2, gather(1.15)]], range: [0, 5], w: [1.2, 1.6, 1.8], tellAt: .26 },
  roots: { hits: [], cues: [[.52, roots]], range: [3, 30], w: [2.2, 2.4, 2] },
  snare: { hits: [], cues: [[.50, snare]], range: [2, 30], w: [.8, 1.8, 1.6] },
  hurl: { hits: [], proj: [{ t: .50, hand: 'R' }, { t: .90, hand: 'L' }, { t: 1.42, hand: 'R', big: 1 }], v: 14, range: [4.5, 30], w: [2.6, 2, 2] },
  pyre: { hits: [{ t: 3.34, kind: 'r', dmg: 26, s: { type: 'circle', r: 5.6 }, heavy: 1 }], inv: [0, 2.4], cues: [[.62, (B, g) => { g.hud.call('Everything burns', '#ff9a4a'); g.fx.crack(B.pos, 7, 6, FIRE.a); g.shake(.5); g.audio.boom(1); }], ...Array.from({ length: 9 }, (_, i) => [.7 + i * .2, ember]), [2.4, gather(.85)]], range: [0, 30], w: [0, 0, 0], tellAt: 2.5 },
};
export const FURY = {
  /** three lines of fire, as if the fingers were hot iron */
  swingFx(H) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), c = this.pos.clone(); if (H.s?.type === 'circle') { const r = H.s.r; f.crack(c, r * 1.1, 5, FIRE.a); f.ring(FIRE.a, c, .5, r, .3, { w: .3 }); f.dustRing(c, r); for (let i = 0; i < 26; i++) { const a = rand(TAU), q = Math.sqrt(Math.random()) * r; burn(g, c.clone().add(V(Math.sin(a) * q, .1, Math.cos(a) * q)), .4, 3, 1.6); } f.burst(c.clone().setY(1), FIRE, r > 4 ? 1.6 : 1); lights.flash(c.clone().setY(1.2), FIRE.a, 24, .5, 1.6); g.audio.boom(1); g.shake(.5); return; }
    const s = H.hand === 'L' ? -1 : 1, up = H.fin ? 1.45 : .5, k = H.fin ? 1.2 : 1; g.audio.swing(H.fin ? 1 : 0); for (const o of [-.22, 0, .22]) f.arc(this.pal, c.clone().setY(1.3 + o), this.yaw, s * -up, (2.7 + o) * k, .2, s); lights.flash(c.addScaledVector(d, 1.5).setY(1.3), FIRE.a, 5, .18, 1); burn(g, this.handPos(H), .3, 10); this.fig.ghost(this.pal.a, .18); if (H.fin) { g.shake(.22); f.crack(this.pos.clone().addScaledVector(d, 2), 1.8, 3, FIRE.a); f.dustRing(this.pos, 2); }
  },
  handPos(h, o = V()) { return this.rig.world(h.hand === 'L' ? 'haL' : 'haR', o); },
  /** on the summit, the first time he is hurt enough, he does not only get angrier */
  toPhase() { if (this.g.task?.summit && !this.phase) return this.g.task.drag(); Object.getPrototypeOf(this).toPhase.call(this); },
  /** he does not leave: he drops to his knees */
  yield() { this.kneel(); },
  render(dt) { Object.getPrototypeOf(this).render.call(this, dt); if (dt <= 0 || this.gone || !this.fig.group.visible || this.dead) return; for (const n of ['haL', 'haR']) if (Math.random() < dt * (14 + 16 * this.phase)) burn(this.g, this.rig.world(n), .09, 1, .5); if (this.phase > 1 && Math.random() < dt * 16) burn(this.g, this.rig.world('chest'), .35, 1, .7); },
};

/** what he does with the last of it */
const LASTFIRE = { who: 'Mamon', name: 'Burn With Me', sub: 'Nothing left to lose', say: 'If I fall, this whole wood falls with me!', clip: 'pyre', time: 7.4,
  run(L, B, g) {
    const T = X().pyre; g.arena.setPhase(2); for (let i = 0; i < 7; i++) L.at(.3 + i * .34, () => { const P = g.player; L.circle(P.pos.clone().addScaledVector(P.vel, .2), T.r, .75, 9, q => { burn(g, q, 1.4, 30, 1.6); g.fx.crack(q, 1.6, 3, FIRE.a); g.audio.boom(.4); g.shake(.15); }); if (i % 2) rootAt(g, V(rand(-6, 6), 0, rand(-6, 6)), { r: 1.6, delay: .8, dmg: 10 }); });
    L.at(3.0, () => { B.an.play(B.C.clips.roots, { t: .3 }); g.hud.call('Through it', '#ffb27a', 1); L.closing(FIRE, 6.4, 16); });
    L.at(5.3, () => { const P = g.player, a = P.yaw + Math.PI, q = P.pos.clone().addScaledVector(yawDir(a), 3.4); if (q.length() > g.arenaR - 1) q.setLength(g.arenaR - 1); B.blink(q); L.blow('frenzy', 5, 1.1, { fin: 1, dmg: 24 }); });
  } };

/** both places of his fight. leg: how the hero got here (nothing: the battle starts on the summit) */
export class Wildfire {
  constructor(g, leg) {
    this.g = g; this.B = g.boss; this.summit = leg?.arena !== 'blackwood'; this.t = this.et = 0; this.done = {}; this.held = null; this.out = 0; this.staged = !this.summit; this.burnT = 0; LAST.mamonfury ||= LASTFIRE; this.angel = new Angel(g); this.guest = null; this.scene = null; this.bye = null;
    if (!this.summit) { this.label = 'Fire'; this.state = 'run'; this.text = 'The wood is dry'; this.k = 0; this.B.pos.set(0, 0, -3.4); this.B.yaw = 0; }
  }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  get hush() { return !!this.out || !!this.scene; } get idle() { return !this.hush; } hit() { } fell() { }
  /** the second partner button is his, from the moment he lands */
  call(i) { const g = this.g; if (i !== 1 || !this.guest) return false; if (g.over || g.cine) return true; if (g.duel.cool.a1 > 0) { g.hud.call('Azrael is gathering it', '#d9cfc4', 1); g.audio.ui(2); return true; } if (this.angel.strike()) { g.duel.cool.a1 = TUNE.azrael.cool; g.hud.cutin('azrael', 'Azrael', 1); } else g.audio.ui(2); return true; }
  step(dt) {
    const g = this.g, B = this.B, P = g.player; if (g.over) return; if (this.scene) return this.arrive(dt); if (this.staged) return this.enter(dt); this.t += dt;
    if (this.summit) { if (!g.cine) { this.once('a', .2, () => g.hud.talk('Mamon', 'You are ripe at last. I will not leave anything of you.')); this.once('b', 4, () => g.hud.talk()); } return this.hang(dt); }
    if (!this.guest && this.ripe()) return this.call_(); this.angel.step(dt, g.cine || g.last.on);
    g.arenaR = Math.min(g.arena.R, g.arena.fireR + .3); const on = g.arena.burn > .5; this.k = g.arena.burn; if (on) { this.text = 'Stay out of the flames'; this.state = 'close'; this.once('hot', this.t, () => g.hud.call('The fire is closing in', '#ffb27a', 1)); }
    const W = X().fire, near = on && Math.hypot(P.pos.x, P.pos.z) > g.arenaR - W.near; this.burnT = near ? this.burnT + dt : 0; if (this.burnT > W.every && !['dead', 'fall', 'exec', 'choked'].includes(P.st) && !P.iframe) { this.burnT = 0; P.damage(W.dmg * g.diff.dmg, true); P.fig.flash('#ff8a3a', .6, 8); burn(g, P.chest(), .3, 12); g.audio.noise(.12, .2, 2600, 900, { Q: 1 }); }
    this.hang(dt);
  }
  /** the fire dies with him */
  render(dt) { this.angel.render(dt); this.bye?.render(dt); }
  /** is it time for him? Half way through the wood, or when Mamon sets it alight; never in the middle of something else */
  ripe() { const g = this.g, B = this.B, P = g.player, D = g.duel; return (B.phase > 1 || B.hp <= B.maxHp * TUNE.azrael.at) && !g.cine && !g.last.on && !B.lasted && !D.u && !D.c && !D.r && !D.p && ['idle', 'attack', 'recoil', 'hop'].includes(B.st) && ['move', 'attack', 'heavy', 'dodge', 'parry', 'charge', 'hurt', 'choked', 'aim'].includes(P.st) && P.alt < .1; }
  /** the roots take the hero, and somebody burns them off from above */
  call_() {
    const g = this.g, B = this.B, P = g.player; this.scene = { t: 0, done: {} }; this.staged = true; g.cine = true; g.hud.cine(true); g.clearHazards(); g.duel.shut(); g.input.flush(); this.held = null; P.hold = 0; P.pending = null; P.combo = 0; if (P.st !== 'move') P.toMove(); P.vel.set(0, 0, 0); B.seize('scene', 'roar'); B.inv = true;
    const d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z); if (d.length() < .1) d.set(0, 0, -1); d.normalize(); if (P.pos.length() > 6) P.pos.setLength(6); B.pos.copy(P.pos).addScaledVector(d, 3.6); if (B.pos.length() > g.arenaR - 1) B.pos.setLength(g.arenaR - 1); this.scene.d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(); B.yaw = Math.atan2(-this.scene.d.x, -this.scene.d.z); P.yaw = B.yaw + Math.PI;
    erupt(g, P.pos, 1.1, 2.6); P.set('choked', 'choked'); P.fig.u.uFace.value = 2; g.audio.hurt(); g.shake(.4); g.audio.music(-1);
  }
  arrive(dt) {
    const g = this.g, B = this.B, P = g.player, Z = this.angel, S = this.scene, f = g.fx, t = S.t += dt, on = (k, at, fn) => { if (t >= at && !S.done[k]) { S.done[k] = 1; fn(); } }, d = S.d, s = V(-d.z, 0, d.x), me = HEROES[P.id].name; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); Z.step(dt, true);
    on('gloat', .5, () => g.hud.talk('Mamon', 'Stay. Let me watch you burn from close by.'));
    on('red', 2.4, () => { g.hud.talk(); const p = P.pos.clone().setY(.8); for (let i = 0; i < 3; i++) f.bolt(p.clone().add(V(rand(-3, 3), 18, rand(-3, 3))), p, i ? PAL.azrael.a : '#ffffff', .22 - i * .06, .35, 1.2); f.sparks(p, PAL.azrael.a, 60, 12, { life: .8 }); f.ring(PAL.azrael.a, P.pos, .4, 4, .5, { w: .2 }); lights.flash(p, PAL.azrael.a, 26, .8, 2); g.audio.thunder(.9); g.audio.boom(.8); g.shake(.6); P.toMove(); P.fig.u.uFace.value = 0; P.yaw = Math.atan2(d.x, d.z); });
    on('land', 3.0, () => { const at = P.pos.clone().addScaledVector(s, -1.9).addScaledVector(d, .5); if (at.length() > g.arenaR - 1) at.setLength(g.arenaR - 1); S.at = at; Z.join(at, Math.atan2(d.x, d.z)); });
    on('thud', 3.45, () => { f.dustRing(S.at, 2.6); f.crack(S.at, 1.8, 4, PAL.azrael.a); g.audio.boom(.6); g.shake(.35); g.hud.phaseCard('He did not come to watch', 'Azrael'); });
    on('s1', 4.6, () => g.hud.talk('Azrael', 'Up. I did not cross the dark to watch you be planted.')); on('s2', 7.2, () => g.hud.talk('Mamon', 'Azrael. Still choosing who is allowed to die?')); on('s3', 9.8, () => g.hud.talk('Azrael', 'Keep him looking at you. I will do the burning.'));
    if (t < 12.2) return;
    this.scene = null; this.staged = false; g.cine = false; g.hud.cine(false); g.hud.talk(); P.inv = 1; B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; this.guest = 'azrael'; g.duel.cool.a1 = TUNE.azrael.first; g.audio.music(B.stage + 1); g.input.flush(); g.hud.call('Azrael fights with you. The second partner button asks him for everything', PAL.azrael.a, 1);
  }
  release() { const g = this.g, P = g.player; if (!this.held) return; this.held = null; P.hold = 0; P.fig.u.uFace.value = 0; P.toMove(); P.inv = 1; g.input.flush(); g.fx.chunks(P.pos.clone().setY(.8), 14, 8, '#2a1c24'); }
  /** Mamon is down: what follows is not his */
  won() {
    const g = this.g, P = g.player, B = this.B; if (this.out) return; this.out = 2; this.staged = true; this.held = null; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.duel.shut(); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); P.hold = 0; if (P.st !== 'move') P.toMove(); P.vel.set(0, 0, 0); P.alt = 0; B.vel.set(0, 0, 0); this.angel.clear(); this.angel.put(this.angel.on ? this.angel.pos.clone() : V(2, 0, 2), this.angel.yaw); this.bye = new Farewell(g, this.angel); g.hud.talk();
  }
  card() { return { title: 'Azrael has fallen', line: 'He did not finish the sentence. Whoever wears that name is waiting at the Black Tower.', rank: 1 }; }
  /** caught: every button pulls a little. Left alone too long, the roots crush and throw him out */
  snared() { const g = this.g, P = g.player; this.held = { t: 0, k: 0, P }; P.set('choked', 'choked'); P.vel.set(0, 0, 0); P.fig.u.uFace.value = 2; P.combo = 0; g.combo.reset(); g.duel.shut(); g.input.flush(); P.stats.hits++; g.audio.hurt(); g.shake(.35); g.input.rumble(.8, .6, 300); erupt(g, P.pos, .75, X().snare.hold + .1); g.hud.call('Break free! Press the attack buttons', '#ffd0c8', 1); }
  hang(dt) {
    const H = this.held; if (!H) return; const g = this.g, P = g.player, B = this.B, T = X().snare; if (P !== H.P || P.st !== 'choked') { this.held = null; P.hold = 0; return; } H.t += dt; if (B.st === 'idle') B.t = 0; // he watches: nothing new is started while the hero is held
    for (const a of ['light', 'heavy', 'dodge', 'parry', 'grab']) if (g.input.buffered(a, .12)) { g.input.consume(a); H.k += T.tap; P.shakeT = .08; g.audio.noise(.06, .12, 900, 1600); } H.k = Math.max(0, H.k - T.slip * dt); P.hold = H.k; if (H.k < 1 && H.t < T.hold) return; this.held = null; P.hold = 0; P.fig.u.uFace.value = 0; P.toMove(); g.input.flush(); g.fx.chunks(P.pos.clone().setY(.8), 14, 8, '#2a1c24'); if (H.k < 1) { P.inv = 0; P.takeHit({ dmg: T.crush, heavy: 1, src: B.pos.clone() }); } else { P.inv = 1; g.fx.ring(P.pal.a, P.pos.clone().setY(1), .3, 3, .3, { up: true, face: yawDir(P.yaw), w: .14 }); g.audio.parry(0); }
  }
  /** the fall: roots close round both of them and pull the summit away */
  drag() {
    const g = this.g, B = this.B, P = g.player; if (this.out) return; this.out = 1; this.et = 0; this.done = {}; this.held = null; this.staged = true; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.duel.shut(); g.clearHazards(); B.clearHaz(); B.atk = null; B.execReady = false; B.inv = true; B.vel.set(0, 0, 0); B.alt = B.airY = 0; B.seize('scene', 'roar'); P.hold = 0; P.toMove(); P.vel.set(0, 0, 0); P.alt = 0; g.audio.music(-1); g.hud.cine(true); g.slow(.4, .6);
  }
  frame(dt) {
    if (this.bye) return this.bye.step(dt);
    const g = this.g, B = this.B, P = g.player, f = g.fx, t = this.et += dt, on = (k, at, fn) => this.once(k, at, fn, t); B.vel.set(0, 0, 0); P.vel.set(0, 0, 0); B.yaw = B.toPlayer(); P.yaw = B.yaw + Math.PI;
    on('say', .4, () => g.hud.talk('Mamon', 'Too much light up here. Come down to where I grew.')); on('roar', .9, () => { g.audio.roar(); g.shake(.6); f.ring(FIRE.a, B.pos, .5, 8, .6, { w: .2 }); f.crack(B.pos, 7, 10, FIRE.a); });
    for (let i = 0; i < 14; i++) on('r' + i, 1.5 + i * .09, () => { const a = i * 2.4, r = 1.3 + (i % 4) * .5; erupt(g, P.pos.clone().add(V(Math.sin(a) * r, 0, Math.cos(a) * r)), .8 + (i % 3) * .25, 4); g.audio.boom(.3); g.shake(.2); });
    on('grip', 2.6, () => { erupt(g, P.pos, 1.3, 3); P.set('choked', 'choked'); P.fig.u.uFace.value = 2; g.hud.talk(); g.audio.break_(); g.shake(.8); }); if (t > 2.6) P.alt = -1.6 * smooth(2.8, 3.7, t); on('dark', 3.3, () => g.hud.dark(true)); return t > 4.1;
  }
  next() { return this.bye ? null : { boss: 'mamonfury', arena: 'blackwood', task: Wildfire, at: 1, phase: 1, hp: 1, retry: 'Try again from the wood' }; }
  /** down in the wood: he is already waiting */
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, t = this.t += dt; g.cine = true; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0); g.arenaR = g.arena.R;
    this.once('set', 0, () => { g.hud.dark(false); g.hud.cine(true); g.arena.setPhase(B.stage, true); B.seize('scene', 'land'); B.inv = true; B.pos.set(0, 0, -3.4); B.yaw = 0; g.audio.tone(52, 44, 2.2, .35, 'sawtooth', { a: .5, wet: .7 }); for (let i = 0; i < 6; i++) erupt(g, V(Math.sin(i * 1.05) * 3, 0, -3.4 + Math.cos(i * 1.05) * 3), .7, 1.2); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('name', .5, () => g.hud.phaseCard('Nothing grows here but him', 'The black wood')); this.once('me', 2.0, () => g.hud.talk(HEROES[P.id].name, 'The trees... they move with him.')); this.once('up', 3.6, () => { g.hud.talk(); B.an.play(B.C.clips.roar); g.audio.roar(); g.shake(.5); });
    this.once('go', 5.4, () => { if (B.phase > 1 && !this.guest) { this.angel.join(V(-3, 0, 1), Math.PI); this.guest = 'azrael'; g.duel.cool.a1 = TUNE.azrael.first; } this.staged = false; this.t = 0; g.cine = false; g.hud.cine(false); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = .8; B.queue = [...B.C.opener[B.phase]]; g.audio.music(B.stage + 1); g.hud.phaseCard(...B.C.phases[B.phase]); g.input.flush(); });
  }
  cam() {
    if (this.bye) return this.bye.cam(); const g = this.g, B = this.B, P = g.player, m = P.pos.clone().lerp(B.pos, .5); if (this.scene) { const t = this.scene.t, d = this.scene.d, s = V(-d.z, 0, d.x); if (t < 2.3) return { pos: P.pos.clone().addScaledVector(d, -2.4).addScaledVector(s, 1.3).setY(1.9), look: B.pos.clone().setY(1.3), fov: 44, kp: t < .1 ? 60 : 4 }; if (t < 4.5) return { pos: P.pos.clone().addScaledVector(d, 4.2).addScaledVector(s, -1.2).setY(lerp(1.0, 1.4, smooth(3, 4.4, t))), look: P.pos.clone().addScaledVector(s, -1).setY(lerp(2.3, 1.2, smooth(2.9, 3.6, t))), fov: 48, kp: t < 2.4 ? 60 : 5 }; if (t < 7.1 || t > 9.7) return { pos: (this.angel.pos).clone().addScaledVector(d, 2.3).addScaledVector(s, .6).setY(1.55), look: this.angel.pos.clone().setY(1.45), fov: 36, kp: t < 4.6 || t > 9.7 && t < 9.9 ? 60 : 3 }; return { pos: B.pos.clone().addScaledVector(d, -2.4).addScaledVector(s, .7).setY(1.5), look: B.pos.clone().setY(1.5), fov: 38, kp: t < 7.3 ? 60 : 3 }; } if (this.out) { const t = this.et, s = V(B.pos.z - P.pos.z, 0, P.pos.x - B.pos.x).normalize(); if (t < 1.4) return { pos: B.pos.clone().addScaledVector(yawDir(B.yaw), 3.6).addScaledVector(s, .8).setY(1.1), look: B.pos.clone().setY(1.4), fov: 46, kp: t < .1 ? 60 : 5 }; return { pos: m.addScaledVector(s, 7).setY(lerp(2.2, 4.6, smooth(1.5, 3.8, t))), look: P.pos.clone().setY(.8), fov: 48, kp: 3 }; }
    const t = this.t; if (t < 2) return { pos: V(3.2, lerp(4.5, 2.4, t / 2), 7.5), look: V(0, 1.2, -3), fov: 52, kp: 4 }; if (t < 3.5) return { pos: V(P.pos.x + 1.2, 1.55, P.pos.z - 2.6), look: P.pos.clone().setY(1.5), fov: 36, kp: 6 }; return { pos: V(.9, 1.2, -.2), look: V(0, 1.45, -3.4), fov: 40, kp: 5 };
  }
  dispose() { this.angel.hide(); this.bye?.end(); this.g.hud.cine(false); const P = this.g.player; if (P) { P.hold = 0; P.alt = 0; } }
}
