// The last part of the Beast of Kansas. HEART: what is inside it (bosses.js: own), and what it does. Within: the task, the three roots that hold the heart and the last blow.
// Farewell: the harbour after it. The Beast comes apart into light and rain, and the boy it was is left in his chair. No blow is ever aimed at him.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, damp, lerp, rand, pick, smooth } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js'; import { spot } from './guardian.js'; import { BEAST } from './beast.js'; import { Cut } from './spine.js'; import { Beat } from './cataclysm.js'; import { ROOTS, HEART as AT } from '../characters/heart.js'; import { Animator, clip, NEUTRAL } from '../anim/pose.js'; import { celEnv, prep } from '../render/cel.js';
const X = () => TUNE.within, GOLD = '#ffd27a', RED = '#ff2a3c', flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), up = B => Object.getPrototypeOf(B);

const lash = (B, g, t, on, S) => {
  const P = g.player; B.atk.hits.forEach((h, i) => { const key = 'c' + i, s = h.hand === 'L' ? 1 : -1; if (t < h.t - .9 || t > h.t + .3) return; if (t < h.t - .18 || !S[key]) S[key] = P.pos.clone(); on('g' + i, h.t - .75, () => { const q = S[key].clone().addScaledVector(B.right(), s * 3.6); g.fx.tentacle(q, 3.4, .34, 1.15 / B.rate, Math.atan2(-B.right().x * s, -B.right().z * s)); g.fx.ring(RED, q, .2, 2, .5, { w: .2 }); g.audio.noise(.5, .35, 120, 700, { Q: 1, a: .3 }); }); });
};
export const HEART_ATTACKS = {
  /** two roots come up beside him and strike: gold. Thrown back, the blow goes into the root */
  lash: { dur: 3.0, hits: [{ t: 1.15, kind: 'p', dmg: 16, hand: 'R' }, { t: 2.0, kind: 'p', dmg: 20, hand: 'L', fin: 1, heavy: 1 }], w: [3], run: lash },
  thrash: { dur: 3.6, hits: [{ t: 1.0, kind: 'p', dmg: 13, hand: 'R' }, { t: 1.55, kind: 'p', dmg: 13, hand: 'L' }, { t: 2.6, kind: 'p', dmg: 22, hand: 'R', fin: 1, heavy: 1 }], w: [2], run: lash },
  /** the heart swells and the wave goes out over the water */
  pulse: { dur: 3.4, hits: [], w: [2], run(B, g, t, on) { on('a', .1, () => { g.audio.noise(1, .4, 60, 300, { Q: 1.6, a: .9 }); g.hud.warn(); }); const c = V(AT.x, 0, AT.z), wave = () => { g.shockring(c, 10.5, 30); g.audio.boom(1.1); g.shake(.4); B.fig.flash('#ff6a4a', .6, 6); }; on('b', 1.0, wave); on('c', 1.9, wave); } },
  /** what it remembers comes up through the floor, where he stands */
  veins: { dur: 3.4, hits: [], w: [2], run(B, g, t, on) { [.2, .8, 1.4].forEach((a, i) => on('s' + i, a, () => { const P = g.player, q = P.pos.clone().addScaledVector(P.vel, i * .25); spot(g, q, { r: 2.3, delay: .9 / B.rate, dmg: X().vein, pal: B.pal }); })); } },
};
for (const k in HEART_ATTACKS) HEART_ATTACKS[k].range = [0, 99];

export const HEART = {
  reset(p) { up(this).reset.call(this, p); this.S = {}; this.bare = 0; this.roots = ROOTS.map(() => X().root); const F = this.fig; F.p.copy(AT); F.core.position.copy(AT); F.open.value = F.crack.value = 0; F.u.uDissolve.value = 0; F.roots.forEach(r => { r.cut.value = 0; r.m.visible = true; }); this.hold = 1; this.target_ = 1; this.pos.copy(ROOTS[1]); },
  get girth() { return this.bare > 0 ? 1.7 : .4; }, get solid() { return false; }, get movable() { return false; }, get harm() { return 1; }, get opened() { return this.bare > 0; },
  get hittable() { return !this.dead && !this.inv && this.fig.group.visible; },
  fwd() { const d = this.g.player.pos.clone().sub(AT).setY(0); return d.lengthSq() ? d.normalize() : V(0, 0, 1); }, right() { const d = this.fwd(); return V(d.z, 0, -d.x); },
  dist() { return this.pos.distanceTo(this.g.player.pos); },
  start(id) { const A = this.C.attacks[id]; this.cold = this.chillT > 0; this.atk = A; this.aid = id; this.last = [id, ...this.last].slice(0, 3); this.fired = new Set(); this.told = new Set(); this.at = 0; this.S = {}; this.over_ = 0; this.set('attack'); },
  set(st) { this.st = st; this.t = 0; }, blink() { }, slip() { }, chill(s) { this.chillT = Math.max(this.chillT, s); }, react() { return false; },
  handPos(h, o = V()) { const c = this.S['c' + this.atk?.hits.indexOf(h)] || this.g.player.pos; return o.copy(c).addScaledVector(this.right(), h.hand === 'L' ? 2.6 : -2.6).setY(1.4); },
  attackStep(dt) { BEAST.attackStep.call(this, dt); },
  drop() { this.S = {}; this.atk = null; this.set('idle'); }, recover(x = 0) { this.drop(); const [a, b] = this.T.gap[0]; this.wait = rand(a, b) * (this.hp < this.maxHp * .5 ? .7 : 1) + x + this.late; this.late = 0; },
  cut() { this.drop(); }, clearHaz() { }, stand(x) { this.recover(x); }, seize(st) { this.drop(); this.set(st); }, beginExec() { }, endExec() { }, toPhase() { },
  breakGuard() { this.posture = 0; this.g.clearHazards(); this.drop(); this.set('limp'); this.g.hud.call('Ela vacila', GOLD); this.g.audio.break_(); this.g.hitstop(.12); this.fig.flash('#ffffff', 1, 5); },
  parried(h) { this.posture += h.fin ? 34 : 16; if (h.fin && this.bare <= 0) this.wound(this.target_, X().thrown); if (this.posture >= 100) this.breakGuard(); },
  /** root i takes d; cut through, it falls away, and with the last of them the heart is bare */
  wound(i, d) {
    if (this.bare > 0 || this.roots[i] <= 0 || this.dead) return; const g = this.g, R = this.fig.roots[i]; this.roots[i] -= d; this.fig.flash('#ffffff', .4, 10); if (this.roots[i] > 0) return; const p = ROOTS[i].clone().setY(1.1); g.fx.burst(p, this.pal, 3.5); g.fx.sparks(p, '#ff7a3a', 50, 16, { life: .8 }); g.fx.ring(GOLD, p, .3, 5, .4, { w: .2 }); lights.flash(p, '#ff5a2a', 26, .6, 2); g.audio.break_(); g.audio.roar(); g.hitstop(.14); g.shake(.6); this.share(X().share);
    if (this.roots.every(r => r <= 0)) { this.bare = X().open; this.fig.p.set(AT.x, 1.55, AT.z + 2.2); g.hud.call('O coração está exposto', GOLD); g.slow(.4, .4); } else g.hud.call('Uma raiz cede', GOLD, 1);
  },
  /** what reaches the heart itself */
  share(d, post = 0, o) { up(this).damage.call(this, d, post, o); },
  damage(d, post, o = {}) { if (this.dead || this.inv) return; if (this.bare > 0) return this.share(d * X().bareDmg, post, o); this.posture += post * this.T.strikePosture * .5; this.g.dealt += d; this.wound(this.target_, d); if (this.posture >= 100) this.breakGuard(); },
  yield() { this.drop(); this.inv = this.dead = true; this.hp = 0; this.g.clearHazards(); this.g.onVictory(); },
  hitPoint(from) { const c = this.pos, d = V(from.x - c.x, 0, from.z - c.z), l = d.length() || 1; d.divideScalar(l); return c.clone().addScaledVector(d, Math.min(l * .6, this.bare > 0 ? 1.7 : .5)).setY(rand(.9, 1.7)); },
  step(dt) {
    const g = this.g, P = g.player; this.t += dt; this.habit.fade(dt); this.chillT = Math.max(0, this.chillT - dt); this.vel.set(0, 0, 0); this.alt = this.valt = this.airY = 0; this.posture = Math.max(0, this.posture - this.T.postureDecay * dt); if (g.over && this.st === 'attack') this.drop();
    if (this.bare > 0 && !g.cine && !this.dead && this.st !== 'scene') { this.bare -= dt; if (this.bare <= 0) { this.bare = 0; this.roots.fill(X().root); this.fig.p.copy(AT); g.hud.call('Ela se fecha de novo', '#ff8a7a', 1); g.audio.noise(.6, .4, 200, 900, { Q: 1, a: .4 }); } }
    if (this.st === 'idle') { if (!g.cine && !g.over && this.t > this.wait) this.start(this.pick()); } else if (this.st === 'attack') this.attackStep(dt); else if (this.st === 'limp' && this.t > this.T.brokenFor) this.recover(.2);
    // what can be struck: the nearest root still standing, or the heart
    if (this.bare > 0) this.pos.set(AT.x, 0, AT.z + 2.2); else { let best = this.target_, bd = 1e9; ROOTS.forEach((q, i) => { const d = flat(q, P.pos) - (i === this.target_ ? .8 : 0); if (this.roots[i] > 0 && d < bd) { bd = d; best = i; } }); this.target_ = best; this.pos.copy(ROOTS[best]); }
    this.yaw = this.toPlayer();
  },
  bulk() { if (this.g.task?.sc) return []; const list = this.bare > 0 ? [{ a: V(AT.x, .4, AT.z + 2.2), b: V(AT.x, 2.4, AT.z + 2.2), r: 1.7 }] : ROOTS.filter((q, i) => this.roots[i] > 0).map(q => ({ a: q.clone().setY(.2), b: q.clone().setY(1.8), r: .45 })); return list; },
  render(dt) {
    const F = this.fig, g = this.g; F.open.value = damp(F.open.value, this.bare > 0 ? 1 : 0, 4, dt); if (g.arena) g.arena.hot = this.bare > 0 ? 1 : 0; F.roots.forEach((r, i) => { r.cut.value = clamp(damp(r.cut.value, this.roots[i] > 0 && !this.dead ? 0 : 1.05, 3.5, dt), 0, 1.05); r.m.visible = r.cut.value < .98; }); F.update(dt); F.rig.pos.copy(this.pos);
    if (dt > 0 && this.st !== 'scene' && !this.dead && this.bare <= 0 && !g.cine && (this.mt = (this.mt || 0) - dt) < 0) { this.mt = .55; g.fx.ring(GOLD, this.pos, 1.9, 1.1, .55, { w: .09, pow: 1.4 }); }
    this.hpGhost = this.hpGhost > this.hp ? Math.max(this.hp, this.hpGhost - dt * 260) : this.hp;
  },
};

/** the hero comes to inside it */
class Wake extends Cut {
  constructor(task) { super(task); const P = this.g.player; P.pos.set(0, 0, 8); }
  step(dt) { this.t += dt; const g = this.g, P = g.player; P.yaw = Math.PI; this.once('card', .5, () => { g.hud.phaseCard('Dentro dela', 'Ela só morre por dentro'); g.audio.bell(); }); this.once('beat', 1.6, () => { g.audio.boom(1); g.shake(.4); g.hud.talk(); }); if (this.t > 3.4) this.end(); }
  end() { super.end(); this.task.cut = null; this.B.wait = this.B.t + 1.2; }
  cam() { const k = smooth(0, 3.4, this.t), P = this.g.player; return { pos: V(2.4 - k * 1.2, 1.1 + k * 1.7, P.pos.z + 3.6 + k * 2), look: V(0, 2.8, AT.z), fov: 56, kp: this.t < .05 ? 300 : 6 }; }
}
/** the last blow, at the heart */
class Last extends Cut {
  constructor(task) { super(task); const { g, B } = this, P = g.player; g.clearHazards(); g.duel.shut(); B.drop(); B.inv = B.dead = true; B.st = 'scene'; P.pending = null; P.combo = 0; P.vel.set(0, 0, 0); P.toMove(); this.from = P.pos.clone(); this.to = V(AT.x, 0, AT.z + 6); this.ring = null; this.hit = 0; }
  step(dt) {
    this.t += dt; const g = this.g, P = g.player, B = this.B, F = B.fig, f = g.fx, t = this.t; P.st = 'ult'; P.inv = 1; P.vel.set(0, 0, 0); F.p.set(AT.x, 2.1, AT.z + 1.2); F.roots.forEach(r => { r.cut.value = Math.min(1.05, r.cut.value + dt); r.m.visible = r.cut.value < .98; });
    if (!this.hit) { P.pos.lerpVectors(this.from, this.to, smooth(.2, 1.4, t)); P.yaw = Math.PI; this.once('walk', .15, () => P.an.play(P.clips.judge || P.clips.charge)); F.crack.value = Math.min(.25, t * .12);
      if (t > 1.6 && !this.task.beat) { this.task.beat = new Beat('heavy', 1.4, 'last' + t.toFixed(2)); g.input.flush(); } const b = this.task.beat; if (b) { b.t += dt; if (g.input.buffered('heavy', .12)) { g.input.consume('heavy'); const ok = b.t > .14 && b.good; g.hud.ink.hit(ok); this.task.beat = null; if (ok) { this.hit = t; this.strike(); } } else if (b.late) { g.hud.ink.hit(false); this.task.beat = null; } } return false; }
    const u = t - this.hit; P.pos.lerpVectors(this.to, V(AT.x, 0, AT.z + 3.4), smooth(0, .18, u)); F.crack.value = .25 + .75 * smooth(.1, 1.5, u); if (u < 1.8) { g.shake(dt * 1.5); if (Math.random() < .4) { const c = F.core.position, d = V(rand(-1, 1), rand(-.3, 1), rand(-.2, 1)).normalize(); f.bolt(c.clone(), c.clone().addScaledVector(d, rand(5, 11)), '#fff0d8', .12, .25, .8); } }
    this.once('burst', this.hit + 1.3, () => { g.audio.thunder(1.4); g.impact(1, '#ffffff', F.core.position.clone()); f.burst(F.core.position.clone(), B.pal, 6); for (let i = 0; i < 4; i++) f.ring('#fff0d8', V(AT.x, 0, AT.z), 1, 14 + i * 6, .8 + i * .15, { w: .2 }); }); this.once('dark', this.hit + 2.4, () => g.hud.dark(true)); return u > 3.2;
  }
  strike() { const g = this.g, P = g.player, F = this.B.fig; P.an.play(P.clips.airSlam || P.clips.l4, { t: .2 }); P.fig.ghost(P.pal.a, .4); const p = F.core.position.clone(); g.fx.arc(P.edge, p, P.yaw, .4, 6, .4, 1); g.fx.sparks(p, P.pal.a, 60, 18, { life: 1 }); lights.flash(p, P.pal.a, 50, 1, 2.6); g.audio.hit(1, P.el); g.audio.break_(); g.hitstop(.2); g.slow(.35, .5); g.shake(1); g.input.rumble(1, 1, 600); }
  cam() { const P = this.g.player, k = this.hit ? smooth(0, 2.4, this.t - this.hit) : 0; return { pos: V(3.6 - k * 1.2, 2.2 + k * .9, P.pos.z + 5.6 + k * 3.4), look: V(0, 2.3 + k * .6, AT.z + 1), fov: 56, kp: 5 }; }
}

/** the task of the fight inside: what holds the heart */
export class Within {
  constructor(g) { this.g = g; this.label = 'O aperto dela'; this.state = 'run'; this.k = 1; this.beat = null; this.hints = 0; this.far = g.arena.far; g.arena.hot = 0; const P = g.player; P.hp = P.hpGhost = Math.max(P.hp, 70); g.down = g.setup.team.filter(id => id !== P.id); g.boss.wait = 2; this.cut = new Wake(this); g.boss.hp = g.boss.hpGhost = g.boss.maxHp; g.audio.music(3); }
  get B() { return this.g.boss; }
  get idle() { return false; } get hush() { return this.g.over === 'exit'; }
  get sc() { return this.cut; } get staged() { return !!this.cut; }
  get text() { return this.B.bare > 0 ? 'O coração está exposto' : 'Corte o que o sustenta'; }
  get prompt() { const g = this.g, B = this.B, P = g.player; if (this.cut || g.over || P.st !== 'move' || this.hints > 0 || B.st === 'attack') return ''; return flat(B.pos, P.pos) > 3 ? 'light|Cortar as raízes' : ''; }
  /** no one can follow him in here */
  call() { this.g.hud.call('Você está sozinho aqui', '#ff8a7a', 1); this.g.audio.ui(2); return true; }
  hit() { this.hints++; }
  step(dt) { const B = this.B; if (this.cut && !this.g.over) this.cut.step(dt); this.k = B.bare > 0 ? clamp(B.bare / X().open) : B.roots.reduce((s, r) => s + Math.max(0, r), 0) / (3 * X().root); this.state = B.bare > 0 ? 'close' : 'run'; }
  render() { }
  won() { const g = this.g; if (g.over) return; this.cut?.end?.(); g.over = 'exit'; g.endT = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); g.slow(.3, .7); this.cut = new Last(this); }
  frame(dt) { return this.cut.step(dt); }
  next() { return { boss: 'beast', arena: 'harbour', task: Farewell, mark: this.g.mark, last: 1 }; }
  cam() { return this.cut?.cam(); }
  dispose() { this.cut = null; this.beat = null; this.g.arena.far = this.far; }
}

// ---- what is left ----
/** a silver chair, pushed by hand: two large wheels with their rims, two small ones, a seat, a back and a footrest. Its seat is at the height of the boy's hips */
const chair = () => {
  const S = '#c3c8d4', D = '#1d1d24', C = '#2b3040', l = [], add = (g, color, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = (g.index ? g.toNonIndexed() : g); q.deleteAttribute('uv'); q.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); l.push(prep(q, color, mat)); };
  const tube = (a, b, r = .016) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 8).toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); l.push(prep(g, S, 2)); };
  for (const s of [-1, 1]) { const x = s * .285; add(new THREE.TorusGeometry(.30, .030, 8, 36), D, 0, x, .33, -.10, 0, Math.PI / 2); add(new THREE.TorusGeometry(.255, .010, 6, 36), S, 2, x + s * .045, .33, -.10, 0, Math.PI / 2); add(new THREE.CylinderGeometry(.045, .045, .07, 12), S, 2, x, .33, -.10, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) add(new THREE.CylinderGeometry(.006, .006, .56, 5), S, 2, x, .33, -.10, i * Math.PI / 8);
    add(new THREE.TorusGeometry(.075, .026, 6, 18), D, 0, s * .22, .10, .33, 0, Math.PI / 2); tube(V(s * .22, .10, .33), V(s * .22, .42, .30)); tube(V(s * .22, .42, -.20), V(s * .22, .42, .30)); tube(V(s * .22, .42, -.20), V(s * .22, .98, -.27)); tube(V(s * .22, .98, -.27), V(s * .22, 1.0, -.37)); add(new THREE.CylinderGeometry(.022, .022, .10, 8), D, 0, s * .22, 1.0, -.37, Math.PI / 2); tube(V(s * .22, .42, .30), V(s * .14, .13, .42)); tube(V(s * .26, .62, -.16), V(s * .26, .62, .18)); add(new THREE.BoxGeometry(.06, .03, .34), C, 0, s * .26, .645, .01); tube(V(s * .26, .62, .12), V(s * .22, .42, .12)); }
  add(new THREE.BoxGeometry(.42, .035, .42), C, 0, 0, .425, .04); add(new THREE.BoxGeometry(.42, .34, .025), C, 0, 0, .74, -.245, -.12); add(new THREE.BoxGeometry(.32, .02, .14), S, 2, 0, .12, .45, .12); tube(V(-.28, .33, -.10), V(.28, .33, -.10), .014);
  const m = new THREE.Mesh(mergeGeometries(l), celEnv()); m.layers.enable(2); m.frustumCulled = false; return m;
};
const SIT = { ...NEUTRAL, h: [0, .60, -.04], hr: [-4, 0, 0], s: [8, 0, 0], hd: [20, 0, 0], R: [-.10, .80, .24], L: [.10, .80, .24], Rp: [-.8, -.5, -.3], Lp: [.8, -.5, -.3], Rg: [.5, .2, .8], Lg: [-.5, .2, .8], RF: [-.11, .15, .48, -4, 0], LF: [.11, .15, .48, 4, 0], fR: .35, fL: .35 };
const sit = (keys, o) => clip(SIT, keys, { blend: .5, ...o }), K = (t, p = {}) => ({ t, ...p });
const BOY = { breathe: sit([K(0), K(1.8, { s: [10, 0, 0], hd: [22, 0, 0] }), K(3.6, { s: [8, 0, 0], hd: [20, 0, 0] })], { loop: true }), up: sit([K(0), K(2.2, { s: [0, 0, 0], hd: [-22, 0, 0] }), K(60)], {}), rest: sit([K(0, { s: [0, 0, 0], hd: [-12, 0, 0] }), K(2.6, { s: [14, 0, 0], hd: [32, 6, 8], R: [-.12, .74, .26], L: [.12, .74, .26] }), K(60)], {}) };
const GOLDHAIR = new THREE.Color('#e8b534');

export class Farewell {
  constructor(g) {
    this.g = g; this.t = 0; this.done = {}; this.label = ''; this.state = 'run'; this.k = 0; this.sc = true; const B = g.boss, F = B.fig, A = g.arena; g.over = 'exit'; g.endT = 0; g.cine = true; A.wreck.set(3); A.setPhase(2, true); A.folk.m.visible = false; this.far = A.far; A.far = 200; A.shadowDirty = true; this.rain = A.rainM.uniforms.k;
    B.moving = 1; B.inv = B.dead = true; B.set('farewell'); F.pos.set(0, 0, -26); F.yaw = B.yaw = 0; Object.assign(F.want, { low: .75, fwd: -2, arch: .2, jaw: .1, ears: -.2, tails: -.5, fan: 1 }); F.speed = 2; B.stare(1); for (const h of F.hands) { h.mode = 'gait'; h.q.copy(B.rest(h.s)); h.yaw = 0; } F.snap(); this.near = F.u.uNear.value;
    this.at = V(0, 0, -10.5); const fig = g.figs.martie; this.fig = fig; g.scene.add(fig.group); fig.group.visible = true; this.chair = chair(); this.chair.position.copy(this.at); g.scene.add(this.chair); this.an = new Animator(SIT, { freq: 1, stride: 0, lean: 0 }); this.an.play(BOY.breathe); fig.u.uFace.value = 4; this.rig = fig.rig;
    const geo = fig.mesh.geometry, c = geo.userData.color ||= geo.getAttribute('aColor').clone(), own = c.clone(); geo.setAttribute('aColor', own); this.hair = { own, base: c, mat: geo.getAttribute('aMat') }; this.turned = -1;
  }
  get idle() { return false; } get hush() { return true; } get staged() { return true; } get prompt() { return ''; }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  step() { } hit() { } call() { return true; }
  /** the dark goes out of his hair */
  turn(k) { if (Math.abs(k - this.turned) < .01) return; this.turned = k; const { own, base, mat } = this.hair, c = new THREE.Color(); for (let i = 0; i < own.count; i++) if (Math.abs(mat.getX(i) - 3) < .5) { c.setRGB(base.getX(i), base.getY(i), base.getZ(i)).lerp(GOLDHAIR, k * clamp(.55 + base.getX(i) * 8)); own.setXYZ(i, c.r, c.g, c.b); } own.needsUpdate = true; }
  motes(dt, F) { const g = this.g; if (Math.random() < dt * 60 * (1 - smooth(6, 9, this.t))) { const n = pick(['chest', 'sp1', 'hips', 'head', 'haL', 'haR', 't2_6', 't6_6', 't4_8', 't0_4', 't8_4']); g.fx.add.emit({ p: F.at(n).add(V(rand(-3, 3), rand(-2, 3), rand(-3, 3))), v: V(rand(-.5, .5), rand(1.2, 3.4), rand(-.5, .5)), life: rand(1.6, 3), s: rand(.16, .42), c: pick(['#fff0c8', '#ffd27a', '#ffffff']), pow: 2.2, g: -1, d: .3 }); } }
  frame(dt) {
    const g = this.g, B = g.boss, F = B.fig, A = g.arena, P = g.player, t = this.t += dt; g.cine = true; g.hud.cine(true);
    this.once('in', 0, () => { g.hud.dark(false); g.impact(1, '#ffffff'); g.audio.music(-1); g.audio.noise(5, .35, 300, 900, { Q: .4, a: 1.5, wet: .6 }); }); this.once('pose', .02, () => { P.toMove(); P.fig.u.uFace.value = 4; }); P.energy = 0; P.awake = 0;
    P.st = 'move'; P.vel.set(0, 0, 0); P.alt = 0; P.pos.set(3.4, 0, -7.4); P.yaw = Math.atan2(this.at.x - P.pos.x, this.at.z - P.pos.z);
    F.u.uRage.value = 0; F.u.uDissolve.value = smooth(1.2, 7.5, t); if (t < 7.5) this.motes(dt, F); B.smoke(t < 6 ? .25 : 0); this.once('gone', 7.8, () => { B.hidden = 1; });
    A.target = 0; A.phase = 0; this.rain.value = 1 - smooth(10.5, 15, t);
    this.once('card', 5.2, () => { g.hud.phaseCard('Era só um menino', 'Martie'); g.audio.bell(); }); this.turn(smooth(6.4, 10.5, t));
    this.once('up', 8.6, () => { this.an.play(BOY.up); this.fig.u.uFace.value = 0; }); this.once('smile', 10.2, () => { this.fig.u.uFace.value = 5; }); this.once('rest', 12.2, () => { this.an.play(BOY.rest); this.fig.u.uFace.value = 6; });
    if (t > 8 && t < 12 && Math.random() < dt * 14) g.fx.add.emit({ p: this.at.clone().add(V(rand(-1.4, 1.4), rand(.2, 3), rand(-1, 1))), v: V(0, rand(.3, .8), 0), life: 2, s: rand(.04, .09), c: '#fff0c8', pow: 1.8, g: -.5 });
    this.once('dark', 17, () => g.hud.dark(true)); return t > 19;
  }
  render(dt) { const f = this.fig; if (!this.an) return; const h = Math.min(dt, .05); this.rig.pos.copy(this.at); this.rig.yaw = 0; f.act = false; f.rdt = h; f.update(h, this.an.update(h, 0, 0, 5)); }
  cam() {
    const a = this.at, t = this.t; if (t < 5) { const k = smooth(0, 5, t); return { pos: V(5 - k * 2, 1.5 + k * .4, -.5 - k * 1.5), look: V(-.3, lerp(6.5, 3.4, k), -16), fov: 56, kp: t < .05 ? 300 : 3 }; }
    if (t < 11.6) { const k = smooth(5, 11.6, t); return { pos: a.clone().add(V(-1.3 + k * .7, 1.22, 3.4 - k * 1.5)), look: a.clone().setY(.92), fov: 40, kp: t < 5.05 ? 300 : 3 }; }
    const k = smooth(11.6, 18, t); return { pos: a.clone().add(V(-1.0 - k * 1.6, 1.1 + k * 2.6, 2.4 + k * 5)), look: a.clone().setY(.95 - k * .3), fov: 42, kp: 2 };
  }
  next() { return null; }
  card() { return { title: 'A chuva para', line: 'Quem se alimentava do porto era um menino que não podia sair da cadeira. Ele se chamava Martie.' }; }
  dispose() { const g = this.g, A = g.arena; g.scene.remove(this.fig.group, this.chair); this.chair.geometry.dispose(); this.fig.u.uFace.value = 0; if (A.rainM) { this.rain.value = 1; A.folk.m.visible = true; A.far = this.far; } this.an = null; }
}
