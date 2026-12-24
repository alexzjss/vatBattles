// On the back of the Beast of Kansas. Climb: a chain with a three-pronged hook goes over its shoulder, the hero goes up after it and strikes the spine until he is thrown off or done. Swallow: how the second part of the battle ends.
// Cut: what these scenes share. While one runs, task.sc is set and the HUD draws task.beat, the ring that closes on a button (Beat, cataclysm.js).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, clamp, damp, lerp, rand, smooth, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js'; import { Beat } from './cataclysm.js'; import { Chain } from '../world/chain.js'; import { celEnv, prep } from '../render/cel.js'; import { HEROES } from './tuning.js';
const T = () => TUNE.beast.climb, GOLD = '#ffd27a', UP = V(0, 1, 0), LINKS = 44, SIZE = 1.5, MARROW = { a: '#ff5a2a', b: '#7a0408', hot: '#ffd8b0', style: 1 };
export class Cut {
  constructor(task) { this.task = task; const g = this.g = task.g; this.B = g.boss; this.F = g.boss.fig; this.t = 0; this.did = {}; g.arena.far = 400; /* these scenes look from outside the harbour */ g.cine = true; g.hud.cine(true); g.input.flush(); }
  once(k, at, fn) { if (this.t >= at && !this.did[k]) { this.did[k] = 1; fn(); } }
  end() { const g = this.g; g.arena.far = this.task.far; g.cine = false; g.hud.cine(false); g.input.flush(); }
}
/** the hook: a shank and three prongs that bend back */
const hook = () => { const l = [new THREE.CylinderGeometry(.07, .09, .9, 7), new THREE.TorusGeometry(.17, .05, 6, 12).translate(0, .58, 0)]; for (let i = 0; i < 3; i++) { const c = new THREE.QuadraticBezierCurve3(V(0, -.42, 0), V(.62, -.62, 0), V(.72, .16, 0)), g = new THREE.TubeGeometry(c, 8, .075, 6).rotateY(i * 2.094), p = new THREE.ConeGeometry(.15, .36, 6).translate(.72, .3, 0).rotateY(i * 2.094); l.push(g, p); } const m = new THREE.Mesh(prep(mergeGeometries(l.map(q => { const n = q.toNonIndexed(); n.deleteAttribute('uv'); return n; })), '#8a8794', 2), celEnv()); m.layers.enable(2); m.frustumCulled = false; m.scale.setScalar(1.5); return m; };

export class Climb extends Cut {
  constructor(task) {
    super(task); const { g, B } = this, P = g.player; g.clearHazards(); g.duel.shut(); g.combo.t = 9; this.e = B.pos.clone(); this.from = P.pos.clone(); this.d = B.fwd(); B.seize('ridden'); B.moving = 1; B.posture = 0; B.floor = true; B.part = 'spine'; P.pending = null; P.combo = 0; P.vel.set(0, 0, 0); P.set('ult'); P.an.play(P.clips.judge || P.clips.charge); P.fig.u.uFace.value = 1;
    this.ph = 'throw'; this.left = T().time; this.cool = this.side = this.sway = this.miss = this.n = 0; this.beats = [...T().beats]; this.lim = B.phase < B.final ? B.T.steps[B.phase] * B.maxHp - 1 : B.T.winAt * B.maxHp + 1; this.hook = hook(); this.chain = new Chain(g.scene, LINKS, '#ffb060', SIZE); this.chain.lit = .35; g.scene.add(this.hook); this.hp_ = V(); g.audio.noise(.9, .3, 900, 2600, { Q: 5 }); g.hud.call('O gancho de três pontas', GOLD);
  }
  /** where the hook holds, and where the hero stands on its back */
  bite(o = V()) { return this.F.at('chest', o, _a.set(0, 3.0, -.6)); }
  seat(o = V()) { return this.F.at('sp2', o, _a.set(this.side, 2.75, -.7)); }
  hand(o = V()) { return this.g.player.rig.world('haR', o); }
  get prompt() { return this.beat ? { dodge: 'dodge|Saia da frente', parry: 'parry|Desviar a cauda', heavy: 'heavy|Cravar' }[this.beat.key] : this.ph === 'ride' ? 'light|Golpear a espinha' : ''; }
  step(dt) { this.t += dt; this[this.ph](dt); }
  go(ph) { this.ph = ph; this.t = 0; this.did = {}; }
  /** what the Beast does under him. Called by the Beast itself (state 'ridden') */
  pose(dt) {
    const { B, F, e, d, g } = this, W = F.want, H = F.head, R = V(d.z, 0, -d.x), ride = this.ph === 'ride', k = ride ? smooth(0, .8, this.t) : 0, s = g.time, wild = this.beat ? 1 : .65; F.speed = 5; H.k = 6; F.u.uSpine.value = damp(F.u.uSpine.value, this.ph === 'off' ? 0 : 1, 4, dt); W.tails = lerp(-.8, .5, k); W.low = lerp(.95, .5, k); W.fwd = clamp(Math.hypot(e.x - F.pos.x, e.z - F.pos.z) - 13, 3, 26) * lerp(1, .6, k); W.roll = Math.sin(s * 2.1) * .20 * k * wild; W.sway = Math.sin(s * 1.7) * 2.6 * k * wild; W.arch = .3 * k + .25 * k * Math.sin(s * 3.1); W.jaw = lerp(.3, .75, k); W.ears = k;
    const h0 = e.clone().addScaledVector(d, -6.2).setY(2.2), h1 = F.out(Math.sin(s * 1.7 + 1) * 4.5, 11 + Math.sin(s * 2.6) * 2, 10 + W.fwd); H.q.lerpVectors(h0, h1, k); H.e.copy(d).setY(lerp(-.05, .12, k)).addScaledVector(R, Math.sin(s * 1.7 + 1) * .5 * k).normalize(); for (const h of F.hands) { h.mode = 'atk'; h.k = 8; h.q.copy(e).addScaledVector(R, (h.s === 'L' ? 1 : -1) * 6.4).addScaledVector(d, -4.5); h.yaw = F.yaw; h.curl = .4; h.pitch = 0; }
  }
  throw(dt) {
    const { g } = this, P = g.player, f = g.fx, u = clamp((this.t - .45) / .42); this.d_(P); { const u = smooth(0, .4, this.t), q = this.e.clone().addScaledVector(this.d, 3.6), l = Math.hypot(q.x, q.z), m = g.arenaR - 1; if (l > m) q.multiplyScalar(m / l); P.pos.lerpVectors(this.from, q, u); } this.once('go', .45, () => { P.an.play(P.clips.heavy || P.clips.l3, { t: .2 }); g.audio.swing(1); g.audio.noise(.5, .4, 1200, 3600, { Q: 6 }); }); const h = this.hand(), b = this.bite(), w = this.t * 13; if (this.t < .45) this.hp_.copy(h).add(V(Math.cos(w) * 1.5, .9 + Math.sin(w) * 1.5, 0)); else { this.hp_.lerpVectors(h, b, u); this.hp_.y += Math.sin(u * Math.PI) * 5; }
    this.once('bite', .87, () => { f.sparks(b, '#ffd9a0', 40, 14, { life: .6 }); f.ring(GOLD, b, .3, 5, .35, { up: true, face: this.d, w: .2 }); f.star(b, '#ffd9a0', 4, .16); lights.flash(b, '#ffb060', 20, .4, 1.4); g.audio.guard(); g.audio.roar(); g.shake(.6); g.hitstop(.07); g.input.rumble(1, .6, 260); }); if (this.t > 1.05) { this.go('pull'); this.p0 = P.pos.clone(); P.an.play(P.clips.cdash); P.fig.ghost(P.pal.a, .4); g.audio.dodge(1); f.dustRing(P.pos, 3); }
  }
  d_(P) { P.st = 'ult'; P.inv = 1; P.vel.set(0, 0, 0); P.valt = 0; P.yaw = Math.atan2(-this.d.x, -this.d.z); }
  pull(dt) {
    const { g } = this, P = g.player, u = smooth(0, .62, this.t) ** 1.2, s = this.seat(); this.d_(P); P.pos.set(lerp(this.p0.x, s.x, u), 0, lerp(this.p0.z, s.z, u)); P.alt = lerp(0, s.y, u) + Math.sin(u * Math.PI) * 5; this.hp_.copy(this.bite()); g.fx.speedLines(P.chest(), this.d.clone().negate(), P.pal.a, 2);
    if (this.t > .64) { this.go('ride'); P.an.stop(.12); g.audio.punch(); g.shake(.35); g.fx.puff(s, '#5a1512', 8, .8, 3, .4, .5); g.hud.phaseCard('A espinha dela', 'Golpeie antes que ela derrube você'); g.input.flush(); }
  }
  /** what he hits: the great plate between the shoulders */
  mark(o = V()) { return this.F.at('chest', o, _a.set(this.side * .3, 3.6, -1.6)); }
  blow(dmg, heavy) {
    const { g, B } = this, P = g.player, f = g.fx, p = this.mark(), d = yawDir(P.yaw); B.hittable && B.damage(dmg * P.power, 0, { heavy }); B.hp = Math.max(B.hp, this.lim); this.F.u.uFlash.value = Math.min(this.F.u.uFlash.value, heavy ? .3 : .12); g.combo.hit(dmg); P.gain(heavy ? 3 : 1); this.task.ease(heavy ? .010 : .003); this.n++; f.hitMark(P.pal, p, heavy ? 1 : 0, d, P.el); f.arc(P.edge, P.chest(), P.yaw, rand(-1, 1), heavy ? 3.6 : 2.6, .24, this.n % 2 ? 1 : -1); f.sparks(p, '#ff7a3a', heavy ? 34 : 14, heavy ? 15 : 10, { dir: UP, spread: 1 }); f.star(p, P.pal.a, heavy ? 2.6 : 1.5, .1); P.element?.(p, d, heavy); lights.flash(p, heavy ? '#ff7a3a' : P.pal.a, heavy ? 16 : 8, .25, 1.2); g.audio.hit(heavy ? 1 : 0, P.el); g.hitstop(heavy ? .07 : .025); g.shake(heavy ? .4 : .14); g.input.rumble(heavy ? .8 : .3, .4, heavy ? 160 : 60); this.F.u.uPulse.value = Math.min(1, this.F.u.uPulse.value + (heavy ? .5 : .2));
  }
  ride(dt) {
    const { g, B, F } = this, P = g.player, I = g.input, f = g.fx; this.d_(P); this.F.u.uPulse.value = damp(F.u.uPulse.value, .15, 3, dt); this.side = damp(this.side, this.sway, this.sway ? 16 : 4, dt); if ((this.swayT -= dt) < 0) this.sway = 0; const s = this.seat(); P.pos.set(s.x, 0, s.z); P.alt = s.y; this.hp_.copy(this.bite()); this.cool -= dt; g.shake(dt * .5);
    if (this.beat) return this.ring(dt); this.left -= dt; const L = I.buffered('light', .12), H = I.buffered('heavy', .12);
    if (this.cool <= 0 && (L || H)) { I.consume(H ? 'heavy' : 'light'); const c = P.clips; P.an.play(H ? c.airSlam || c.l4 : c[['l1', 'l2', 'l3'][this.n % 3]] || c.l1, { t: H ? .16 : .08, blend: .03 }); this.cool = H ? .46 : .15; this.next = { t: H ? .10 : .04, H }; } if (this.next && (this.next.t -= dt) < 0) { const h = this.next.H; this.next = null; this.blow(h ? T().heavy : T().light, h); }
    const full = B.hp <= this.lim + 1; if (this.beats.length && !full && this.t > this.beats[0]) { this.beats.shift(); this.tail(); } else if (this.left <= 0 || full) { this.beat = new Beat('heavy', T().ring, 'end'); this.next = null; P.an.play(P.clips.judge || P.clips.charge); g.audio.tone(200, 900, 1, .22, 'triangle', { wet: .6, a: .5 }); g.slow(.7, .6); }
  }
  /** one of its own tails comes for him */
  tail() { const { g, F } = this, key = this.k_ = this.k_ === 'dodge' ? 'parry' : 'dodge', A = this.T = F.tails[key === 'dodge' ? 4 : 2 + this.n % 2 * 4]; this.beat = new Beat(key, T().ring, 'tail' + this.beats.length); A.path = [V(), V(), V(), V()]; A.go = 1; A.speed = 6; this.next = null; g.audio.tell(key === 'dodge' ? 1 : 0); g.audio.noise(1, .4, 200, 1200, { Q: 1, a: .7 }); this.aim(0); }
  aim(u) { const { F, d } = this, A = this.T, s = this.seat(), k = clamp((u - .82) / .16), over = s.clone().addScaledVector(d, 7.5).setY(s.y + 4.2 + Math.sin(u * 9) * .4); s.y += .8; A.path[0].copy(A.P[0]); F.at('hips', A.path[1], _a.set(0, 24, -8)); A.path[2].copy(over).lerp(s, k * .5).addScaledVector(d, 3 - 2 * k).setY(over.y + 8 - 6 * k); A.path[3].copy(over).lerp(s, k * k); }
  ring(dt) {
    const { g } = this, b = this.beat, I = g.input; b.t += dt; const u = b.t / b.max, keys = b.key === 'heavy' ? ['heavy'] : ['dodge', 'parry']; if (b.key !== 'heavy') { this.aim(u); for (const k of ['light', 'heavy']) if (I.buffered(k, .12)) I.consume(k); } let ok = null; for (const k of keys) if (I.buffered(k, .1)) { I.consume(k); if (b.t > .14) ok = k === b.key && b.good; } if (ok === null && b.late) ok = false; if (ok === null) return; this.beat = null; g.hud.ink.hit(ok); b.key === 'heavy' ? this.drive(ok) : this.tailed(ok, b.key);
  }
  tailed(ok, key) {
    const { g, B } = this, P = g.player, f = g.fx, A = this.T, p = this.seat(); A.go = 0; A.speed = 2.4; this.T = null;
    if (ok) { if (key === 'dodge') { this.sway = rand() < .5 ? 1.7 : -1.7; this.swayT = .7; P.an.play(P.clips.dodgeL); P.fig.ghost(P.pal.a, .4); g.audio.dodge(1); g.hud.call('Ela golpeou as próprias costas', P.pal.a, 1); } else { P.an.play(P.clips.parryHit); g.audio.parry(1); f.sparks(p.clone().setY(p.y + 1.6), '#ffd9a0', 34, 15); f.star(p.clone().setY(p.y + 1.6), P.pal.a, 3.2, .2, 3); P.gain(10); P.stats.perfect++; g.hud.call('Desviada', P.pal.a, 1); } this.blow(T().tail, 1); g.slow(.4, .25); g.impact(.7, P.pal.hot, p); }
    else { this.miss++; const lost = this.miss >= T().slips; P.damage(Math.min(T().dmg * g.diff.dmg * B.harm, P.hp - 1), true); P.an.play(P.clips.hurt); P.shakeT = .2; f.hitMark(B.pal, P.chest(), 1, this.d, P.el); g.audio.hurt(); g.hitstop(.08); g.shake(.6); g.input.rumble(1, .7, 260); g.post.fx.red = 1; g.hud.hint(lost ? 'Arremessado' : 'Segure firme', '#ff8a7a', 1); if (lost) this.leave(0); }
  }
  /** the last blow, with everything he has */
  drive(ok) { const { g, B, F } = this, P = g.player, f = g.fx, p = this.mark(); P.an.play(P.clips.airSlam || P.clips.l4, { t: .2 }); this.blow(ok ? T().end : T().end * .35, 1); this.task.ease(ok ? T().ease : T().ease * .3); if (ok) { const r = f.ray(P.pal), top = p.clone().setY(60); r.life(.9, u => r.set(top, p, 1.8 * (1 - u * u), 1)); f.burst(p, P.pal, 4); f.burst(p, MARROW, 3); f.chunks(p, 24, 13, '#e9dcc4'); g.audio.thunder(1.2); g.audio.break_(); g.impact(1, P.pal.hot, p); g.shake(1); g.slow(.25, .5); g.input.rumble(1, 1, 500); lights.flash(p, P.pal.a, 50, .9, 2.4); } g.audio.roar(); g.hud.call(ok ? 'A espinha dela cede' : 'Cedo ou tarde demais', ok ? GOLD : '#ffb0a8'); this.leave(1); }
  leave(good) { const P = this.g.player, s = this.seat(); this.beat = null; this.go('off'); this.good = good; this.p0 = V(s.x, s.y, s.z); this.to = this.e.clone().addScaledVector(this.d, 3.5); const r = Math.hypot(this.to.x, this.to.z), l = this.g.arenaR - 2.5; if (r > l) this.to.multiplyScalar(l / r); this.hookOff = 1; if (this.T) { this.T.go = 0; this.T = null; } if (!good) this.g.audio.roar(); P.an.play(good ? P.clips.dodgeB : P.clips.fall, { t: .1 }); }
  off() {
    const { g, B } = this, P = g.player, u = clamp((this.t - (this.good ? .55 : .1)) / .75); this.d_(P); const s = u > 0 ? this.p0 : this.p0.copy(this.seat()); P.pos.set(lerp(s.x, this.to.x, u), 0, lerp(s.z, this.to.z, u)); P.alt = lerp(s.y, 0, u) + Math.sin(u * Math.PI) * 4; P.yaw = Math.atan2(-this.d.x, -this.d.z); if (u < 1) return;
    this.stop(); super.end(); this.task.climb = null; P.alt = P.valt = 0; P.inv = 1; g.fx.dustRing(P.pos, 3); g.audio.punch(); g.shake(.3); P.fig.u.uFace.value = 0; if (this.good) P.toMove(); else { P.set('fall', 'fall'); P.t = .3; } B.floor = false; B.moving = 0; B.fall_ = null; B.inv = false; B.set('idle'); B.part = 'head'; B.damage(2, 0, { quiet: 1 }); if (B.st === 'idle') { B.inv = true; B.set('execDown'); g.audio.roar(); }
  }
  /** the chain and the hook go */
  stop() { this.B.floor = false; this.g.scene.remove(this.hook, this.chain.m, this.chain.g); this.hook.geometry.dispose(); this.chain.m.dispose(); this.beat = null; if (this.F.u.uSpine) this.F.u.uSpine.value = 0; }
  render(dt) {
    const C = this.chain, on = !this.hookOff; C.visible = this.hook.visible = on; if (!on) return; const h = this.hand(), b = this.hp_, L = Math.max(1, h.distanceTo(b)), pitch = C.pitch; const n = clamp(Math.ceil(L * 1.06 / pitch), 3, LINKS); if (n !== C.n) { if (n > C.n) for (let i = C.n + 1; i <= n; i++) { C.p[i] ||= V(); C.p[i].copy(b); C.o[i] ||= V(); C.o[i].copy(b); } C.n = n; C.m.count = C.g.count = n; } C.step(Math.max(dt, .001), h, b, { length: L * 1.04, floor: -9, g: 6 }); this.hook.position.copy(b); this.hook.quaternion.setFromUnitVectors(UP, _b.subVectors(h, b).normalize());
  }
  cam() {
    const { F, d } = this, P = this.g.player, t = this.t, R = V(d.z, 0, -d.x), at = P.pos.clone().setY(P.alt); if (this.ph === 'throw') { const b = this.bite(); return { pos: at.clone().addScaledVector(d, 6.4).addScaledVector(R, 4.4).setY(1.35), look: at.clone().lerp(b, .34).setY(lerp(2.2, b.y * .62, smooth(.3, .9, t))), fov: 64, kp: t < .05 ? 300 : 9 }; }
    if (this.ph === 'pull') return { pos: at.clone().addScaledVector(d, 5.5).addScaledVector(R, 3).setY(P.alt + 2.2), look: at.clone().setY(P.alt + 1.5), fov: 68, kp: 14 };
    if (this.ph === 'off') return { pos: this.to.clone().addScaledVector(d, 8).addScaledVector(R, 3.5).setY(2.2), look: at.clone().lerp(F.at('chest'), .35).setY(P.alt * .6 + 3), fov: 64, kp: t < .05 ? 8 : 6 };
    const w = .62 + Math.sin(t * .35) * .35, tl = this.beat && this.beat.key !== 'heavy', D = tl ? 6.8 : 5.4; return { pos: at.clone().addScaledVector(d, -Math.cos(w) * D).addScaledVector(R, Math.sin(w) * D).setY(P.alt + (tl ? 2.5 : 3.1)), look: at.clone().addScaledVector(d, tl ? 2.6 : 1.6).setY(P.alt + (tl ? 2.1 : 1.15)), fov: this.beat ? tl ? 66 : 56 : 63, kp: 9 };
  }
}

/** it is beaten, and it takes one of them with it: a hand comes down out of the dark, lifts him to its eyes, and the jaws open. The next part begins inside */
export class Swallow extends Cut {
  constructor(task) { super(task); const { g, B, F } = this, P = g.player; this.pal = g.reserve?.[0]; B.moving = 1; this.d = V(P.pos.x - F.pos.x, 0, P.pos.z - F.pos.z).normalize(); this.p = P.pos.clone(); P.pending = null; this.R = V(this.d.z, 0, -this.d.x); this.near = F.u.uNear.value; F.u.uNear.value = 2; }
  /** the hollow of the closed hand */
  palm(o = V()) { return this.F.at('haR', o, _a.set(0, -2.1, 1.7)); }
  frame(dt) {
    const { g, B, F, d, R, p } = this, P = g.player, t = this.t += dt, f = g.fx, W = F.want, H = F.head, h = B.hand('R'), l = B.hand('L'); F.yaw = B.yaw = Math.atan2(d.x, d.z); F.speed = 4; H.k = 5; F.u.uRage.value = damp(F.u.uRage.value, .9, 2, dt); g.hud.cine(true); const reach = Math.hypot(p.x - F.pos.x, p.z - F.pos.z);
    // it staggers back; for a moment it looks as if it were over
    if (t < 1.7) { W.low = .7; W.fwd = -5; W.arch = 1; W.ears = .2; W.jaw = .5; W.tails = -.7; H.q.copy(F.out(2, 9, 6)); H.e.copy(d).setY(-.5).normalize(); P.vel.set(0, 0, 0); if (P.st !== 'move' && P.st !== 'win') P.toMove(); P.alt = 0; } this.once('talk', .9, () => g.hud.phaseCard('Ela se alimenta de sofrimento', 'E o seu é o maior'));
    const down = 1.95, up = 2.55, close = 4.3, gulp = 6.0; if (t >= 1.5 && t < down) { const u = clamp((t - 1.5) / (down - 1.5)); h.mode = 'atk'; h.k = 30; h.q.copy(p).addScaledVector(d, -2.4 + u * .9).setY(lerp(17, 0, u * u)); h.yaw = F.yaw; h.pitch = .5 * (1 - u); h.curl = -.15; W.low = .85; W.fwd = clamp(reach - 15, 3, 24); W.arch = 0; F.speed = 9; H.q.copy(F.out(1, 9, 8 + W.fwd)); H.e.copy(d).setY(-.35).normalize(); }
    this.once('grab', down, () => { h.curl = 1; f.crack(p, 6, 8, '#ff5a2a'); f.dustRing(p, 7); f.puff(p, '#8b8794', 22, 2.6, 8, .6, 1.2); f.chunks(p, 30, 13, '#4a4650'); g.audio.boom(1.8); g.audio.hurt(); g.shake(1); g.impact(.8, '#ffd0c0', p); g.hitstop(.12); g.input.rumble(1, 1, 500); P.set('choked', 'choked'); P.fig.u.uFace.value = 2; }); this.once('name', down + .55, () => { if (this.pal) g.hud.talk(HEROES[this.pal].name, `${HEROES[P.id].name}!`); });
    if (t >= down) { const u = smooth(up, close, t), v = smooth(close + .8, gulp - .1, t); h.mode = 'atk'; h.k = 7; h.curl = lerp(1, .72, u); h.q.copy(p).addScaledVector(d, -1.5).lerp(F.out(-2.5, 0, 23 - v * 5), u).setY(6.6 * u + .8 * v + Math.sin(t * 1.4) * .2 * u); h.pitch = -1.4 * u; h.yaw = F.yaw + .1 * u; W.low = lerp(.85, .1, u); W.fwd = lerp(clamp(reach - 15, 3, 24), 0, u); W.arch = .3 * u; W.jaw = lerp(.15, 1, smooth(close + .5, close + 1.2, t)); W.ears = .8; W.tails = .8 * u; H.q.copy(F.out(1.5 - v * 1.5, 15.2 + v * 2.2, 9.5 + v * 3)); H.e.copy(this.palm()).sub(H.q).normalize().lerp(_b.copy(d).setY(-.34), v).normalize(); const q = this.palm(); P.st = 'choked'; P.vel.set(0, 0, 0); P.pos.set(q.x, 0, q.z); P.alt = Math.max(0, q.y - .9); P.yaw = F.yaw + Math.PI; }
    this.once('low', up + .4, () => g.audio.noise(3, .5, 40, 160, { Q: 2, a: 1, wet: .6 })); this.once('open', close + .55, () => { g.audio.roar(); g.shake(.5); F.u.uPulse.value = 1; }); this.once('dark', gulp, () => { g.audio.boom(2); g.hud.talk(); g.hud.dark(true); P.fig.group.visible = false; }); return t > gulp + 1.7;
  }
  step() { } render() { }
  stop() { this.g.hud.dark(false); this.F.u.uNear.value = this.near; }
  cam() { const { d, R, p, F, t } = this, P = this.g.player; if (t < 1.95) return { pos: p.clone().addScaledVector(d, 7 - t * .4).addScaledVector(R, 2.6).setY(1.4), look: p.clone().addScaledVector(d, -5).setY(5.4), fov: 60, kp: t < .05 ? 60 : 4 }; if (t < 4.0) return { pos: p.clone().addScaledVector(d, 9).addScaledVector(R, 4.5).setY(2 + smooth(2.5, 4, t) * 4), look: P.pos.clone().setY(P.alt * .9 + 2.4), fov: 60, kp: 5 }; const q = P.pos.clone().setY(P.alt + 1.2), k = smooth(4.6, 6, t); return { pos: q.clone().addScaledVector(d, lerp(6.2, 4.4, k)).addScaledVector(R, lerp(-5.6, -5, k)).setY(q.y + lerp(1.4, 1, k)), look: q.clone().addScaledVector(d, -4.5).addScaledVector(R, 1).setY(q.y + 2.2 + k * 2.6), fov: 60, kp: t < 4.06 ? 400 : 10 }; }
}
const _a = V(), _b = V();
