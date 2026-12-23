// The One in his dive, and a hand on his cape. He goes back up with the hero behind him, and up there they trade blows: every ring in time is one that lands on him, every other one is his.
// Enough of them, the last one included, and he is swung round once and thrown down into the square. Otherwise the cape slips out of the hand.
import { V, clamp, damp, lerp, rand, smooth, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js'; import { Scene, Beat } from './cataclysm.js';
const T = () => TUNE.one.cape, EYE = { a: '#ff2a2a', b: '#7a0008', hot: '#ffe0c8', style: 3 }, KEYS = ['light', 'heavy', 'light', 'heavy'], BLOWS = ['l1', 'heavy', 'l3', 'heavy'];
export class Cape extends Scene {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player, f = g.fx; this.C = B.pos.clone().setY(0); if (this.C.length() > g.arenaR - 6) this.C.setLength(Math.max(0, g.arenaR - 6)); this.a = Math.atan2(B.pos.x - this.C.x, B.pos.z - this.C.z); this.n = this.good = 0; this.from = B.alt; this.was = P.pos.clone(); this.d = B.do_.d.clone(); this.close = 1.02; this.left = B.plan;
    g.cine = true; B.settle(); g.clearHazards(); g.duel.shut(); P.pending = null; P.combo = 0; P.vel.set(0, 0, 0); P.set('ult'); P.an.play(P.clips.cling); P.fig.u.uFace.value = 1; B.seize('scene', 'soar'); B.inv = true; B.fig.u.uFace.value = 2; const p = P.chest(); f.star(p, P.pal.a, 2.2, .14); f.ring(P.pal.a, p, .2, 3, .35, { up: true, face: this.d, w: .16 }); f.dustRing(P.pos, 3); g.audio.guard(); g.audio.noise(1, .5, 300, 1700, { Q: 1, a: .2 }); g.hitstop(.10); g.shake(.5); g.input.rumble(.9, .7, 260); g.hud.call('You have him by the cape', P.pal.a);
  }
  step(dt) {
    const { g, B } = this, P = g.player, f = g.fx, t = this.t += dt, u = smooth(0, 1.1, t); if (this.fin) return this.after(t - this.fin, dt);
    this.a += dt * (t < 1.1 ? 2.2 : .55); this.close = damp(this.close, 1.02, 5, dt); const r = 3.4 * u, y = lerp(this.from, T().high, u) + Math.sin(t * 2.2) * .25 * u, o = yawDir(this.a), s = V(o.z, 0, -o.x); B.vel.set(0, 0, 0); P.vel.set(0, 0, 0); P.st = 'ult'; P.inv = .3; B.pos.lerp(this.C.clone().addScaledVector(o, r), 1 - Math.exp(-9 * dt)); B.alt = y; B.airY = 1.01;
    if (t < 1.1) { B.yaw = Math.atan2(s.x, s.z); const q = B.pos.clone().addScaledVector(s, -1.0); P.pos.lerp(q, 1 - Math.exp(-16 * dt)); P.yaw = B.yaw; P.alt = damp(P.alt, y - .95, 12, dt); if (Math.random() < .6) f.speedLines(P.chest(), V(0, -1, 0), '#cfe0ff', 3); g.shake(dt * .8); }
    else { const w = B.pos.clone().addScaledVector(s, -this.close); P.pos.lerp(w, 1 - Math.exp(-14 * dt)); P.alt = damp(P.alt, y - .05, 10, dt); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); B.yaw = P.yaw + Math.PI; if (Math.random() < dt * 8) f.puff(P.pos.clone().setY(y - 1.4), '#dfe6f4', 1, 1.4, 1, .1, .8); }
    this.once('turn', 1.1, () => { B.an.play(B.C.clips.hang); P.an.stop(.2); g.audio.boom(.4); }); this.once('b0', T().first, () => this.ring()); this.play(dt);
    if (this.nextT && t >= this.nextT) { this.nextT = 0; if (this.n >= T().n) this.close_(); else this.ring(); }
  }
  ring() { const k = KEYS[this.n % KEYS.length]; this.g.input.flush(); this.task.beat = new Beat(k, T().beat - this.n * .05, 'cape' + this.n); }
  beatDone(ok) {
    const { g, B } = this, P = g.player, f = g.fx, i = this.n++, d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(); this.last = ok; this.nextT = this.t + .5;
    if (ok) { this.good++; const p = B.rig.world(i % 2 ? 'chest' : 'head'), heavy = i % 2; P.an.play(P.clips[BLOWS[i % 4]], { t: Math.max(0, (heavy ? P.H.heavy[1] : P.H.hits[i % 4]) - .06), blend: .04 }); B.an.play(B.C.clips[i % 2 ? 'stagB' : 'stagA']); this.wound(T().blow, heavy); f.star(p, P.pal.a, heavy ? 2.6 : 1.9, .12); f.sparks(p, P.pal.a, 24, 11, { dir: d, spread: .8 }); f.ring('#ffffff', p, .2, 3, .3, { up: true, face: d, w: .14 }); lights.flash(p, P.pal.a, 14, .3, 1.4); g.audio.hit(1, P.el); g.audio.punch(); g.hitstop(.09); g.shake(.4, d); g.combo.hit(T().blow); g.input.rumble(.8, .6, 160); }
    else { B.an.play(B.C.clips.jab3, { t: .42, blend: .04 }); const p = P.chest(); P.an.play(P.clips.hurt); P.hp = Math.max(1, P.hp - T().hurt * g.diff.dmg); P.stats.hits++; g.combo.reset(); P.fig.flash('#ff3a4a', .8, 8); f.star(p, EYE.a, 2, .12); f.sparks(p, EYE.a, 18, 9); g.audio.punch(); g.audio.hurt(); g.hitstop(.07); g.shake(.4); this.close = 1.7; g.input.rumble(.6, .9, 200); }
  }
  /** health off his bar from inside a scene: it never ends a phase by itself */
  wound(d, heavy) { const B = this.B; B.inv = false; B.floor = true; B.damage(d, 0, { heavy }); B.floor = false; B.inv = true; }
  close_() {
    const { g, B } = this, P = g.player, f = g.fx; this.fin = this.t; this.won = this.good >= T().need && this.last; if (this.won) { P.an.play(P.clips.toss); g.hud.call('Down you go', P.pal.a); g.audio.swing(1); g.audio.noise(.6, .4, 400, 1500, { Q: 1, a: .3 }); g.slow(.6, .3); return; }
    f.burst(B.rig.world('chest'), EYE, 1.8); g.audio.roar(); g.shake(.5); g.hud.call('The cape slips out of your hand', '#ff8a90', 1); this.release(); P.alt = B.alt - .5; P.valt = -10; P.plunge(1); B.inv = false; B.st = 'fly'; B.t = 0; B.plan = this.left; B.an.play(B.C.clips.hang); B.next('drift');
  }
  after(t, dt) {
    const { g, B } = this, P = g.player, f = g.fx; B.vel.set(0, 0, 0); P.st = 'ult'; P.inv = .3; const w = this.spin = (this.spin || 0) + dt * (6 + 16 * smooth(0, .6, t)), a = this.a0 ??= Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); P.yaw = a + w; B.pos.copy(P.pos).addScaledVector(yawDir(a + w), 1.25); B.yaw = a + w + Math.PI; B.alt = P.alt + .1; if (Math.random() < .5) f.arc(P.pal, P.chest(), P.yaw, 0, 2.1, .2, 1);
    if (t < .72) return; const q = this.C.clone().multiplyScalar(.7); B.pos.x = q.x; B.pos.z = q.z; this.release(); B.inv = false; B.airY = 0; B.set('air', 'air'); B.alt = P.alt; B.react('spike', yawDir(P.yaw).negate(), { force: 1, dmg: T().throw }); B.skyT = TUNE.one.sky; B.posture = Math.min(99, B.posture + 30); P.alt = clamp(P.alt, 4, 7.5); P.valt = -16; P.plunge(1); g.impact(.8, P.pal.hot, B.rig.world('chest')); g.audio.boom(1); g.shake(.6); g.combo.hit(T().throw);
  }
  release() { const { g, B, task } = this, P = g.player; P.vel.set(0, 0, 0); P.fig.u.uFace.value = 0; B.fig.u.uFace.value = 1; g.input.flush(); P.inv = 1.2; task.over_scene(); }
  end() { this.task.beat = null; }
  cam() {
    const { g, B, t } = this, P = g.player, m = B.pos.clone().lerp(P.pos, .5).setY((B.alt + P.alt) / 2 + 1.1); if (t < 1) { const s = V(this.d.z, 0, -this.d.x); return { pos: m.clone().addScaledVector(s, 5.4).add(V(0, lerp(-.4, -2.4, smooth(0, 1, t)), 0)).addScaledVector(this.d, -1), look: m, fov: 58, kp: t < .05 ? 30 : 9 }; }
    const a = this.a + 1.0, k = this.fin && this.won ? 5.6 : 4.0; return { pos: m.clone().add(V(Math.sin(a) * k, .5 + Math.sin(t * .7) * .3, Math.cos(a) * k)), look: m, fov: 52, kp: 6 };
  }
}
