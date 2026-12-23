// Appel-Kai, first part: the parade. The regent stands in an open car that creeps down the avenue, a marksman fires from the eaves, and men with black eyes come out of the crowd. Nobody here is killed: they are knocked out, and wake up.
// Parade is a task like Square (see ritual.js for the names Game calls). The street runs under the car (world/kai.js). A shot is turned by standing on its mark and parrying as the ring closes. The numbers are in TUNE.parade.
import { V, clamp, lerp, rand, smooth, turnTo } from '../core/math.js'; import { TUNE } from './tuning.js'; import { Squad } from './squad.js'; import { Citizen, LOOKS } from './folk.js'; import { Animator, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { CS, folkClips, guardClips } from '../anim/guardClips.js'; import { STANCES } from '../anim/playerClips.js'; import { lights } from '../vfx/vfx.js'; import { ROUTE, ROOF, CAR, HALL_Z } from '../world/kai.js';
const T = () => TUNE.parade, GOLD = '#ffd27a', RED = '#ff2a3c', DARK = '#7a3cff', SEAT = V(0, .72, 1.05), HIT = V(0, 1.85, 1.05);
/** the cheering of the crowd and the wave of the regent, in the civilians' stance */
const wave = clip(CS, [K(0, { R: [-.46, 1.62, .16], fR: 0, Rg: [0, 1, .2], hd: [-4, -10, 0] }), K(.35, { R: [-.30, 1.70, .18] }), K(.7, { R: [-.48, 1.60, .16], hd: [-4, 12, 0] }), K(1.05, { R: [-.30, 1.70, .18] }), K(1.4, { R: [-.46, 1.62, .16], hd: [-4, -10, 0] })], { loop: true, blend: .2 });
const cheer = clip(CS, [K(0, { R: [-.34, 1.66, .12], L: [.34, 1.50, .14], fR: 0, fL: 0, h: [0, .92, 0] }), K(.3, { R: [-.40, 1.80, .10], L: [.40, 1.70, .12], h: [0, .95, 0] }), K(.6, { R: [-.34, 1.66, .12], L: [.34, 1.50, .14], h: [0, .91, 0] })], { loop: true, blend: .2 });
/** the rifle at the shoulder (the hero's own aim, artClips.js) */
const rifle = clip(STANCES.katana, [K(0, { arm: 1, two: 1, grip: .27, R: [-.19, 1.425, .23], L: [-.16, 1.385, .43], w: [0, 0, 1], e: [0, -1, 0], Rp: [-1.45, -.24, -.52], Lp: [.7, -.8, .1], h: [0, .84, -.02], hr: [2, -30, 0], s: [4, -22, 0], hd: [6, 0, -7], LF: [.13, 0, .24, 6, 0], RF: [-.19, 0, -.26, -50, 0] }), K(9, {})], { blend: .11 });
export class Parade {
  constructor(g, leg) { this.g = g; this.label = 'Regent'; this.from = leg?.from || 0; this.k = leg?.regent ?? 1; this.state = 'run'; this.text = ''; this.t = 0; this.et = 0; this.done = {}; this.dist = this.from; this.halt = false; this.shots = []; this.queue = []; this.turned = 0; this.lesson = null; this.reached = ''; this.prompt = null; this.beat = null; this.sc = null; this.drift = V(); this.built = false; this.orb = [0, 0]; this.hurtT = 0; this.ambush = null; g.arena.setPhase(0, true); g.arena.drive(this.dist); }
  get foes() { return this.sq?.live || []; }
  /** no bar for the enemy while there is none */
  get solo() { return !this.sq?.live.length; }
  get staged() { return true; }
  get entering() { return this.t < .1; }
  once(k, at, fn, t = this.dist) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** built on the first frame of the fight, when every figure is known to be loaded */
  build() {
    const g = this.g; this.built = true; this.sq = new Squad(g, T().pool, { down: B => this.down(B), hit: B => this.struck(B), hunt: (B, dt, go) => this.hunt(B, dt, go) });
    const man = id => { const fig = g.figs[id]; g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; return fig; };
    this.regent = { fig: man('regent'), an: new Animator(CS, { freq: 1.6, stride: .3, lean: 4 }), pos: SEAT.clone(), yaw: Math.PI, t: 0 }; this.regent.an.play(wave);
    const M = this.man = { fig: man('marksman'), an: new Animator(STANCES.katana, { freq: 1.9, stride: .4, lean: 14 }), pos: V(ROOF.x, ROOF.y, -12), to: -12, yaw: -Math.PI / 2, aim: null }; M.fig.arm('rifle'); M.an.play(rifle);
    this.folk = g.kaiFolk ||= LOOKS.map(l => new Citizen(g, l)); this.folk.forEach((c, i) => { const s = i % 2 ? 1 : -1, z = -14 + i * 4.6; c.place(V(s > 0 ? 7.75 : -7.75, 0, z), -s * Math.PI / 2); c.away = false; c.do('stand'); c.an.play(cheer, { rate: c.k }); c.an.t = rand(1); c.fig.u.uFace.value = 0; c.fear = 0; });
    const P = g.player; P.pos.set(3.2, 0, .6); P.yaw = Math.PI; g.camYaw = Math.PI; g.lock = false; this.park(); this.plan();
    if (!this.from) { this.say('Regent Ysolde', 'Stay at my side. They came to see me, and I will not hide from them.', 5); g.hud.phaseCard('Velmara, the day of the parade', 'Escort the regent to the town hall'); } else g.hud.phaseCard('Velmara, the avenue', 'The second stretch');
    g.audio.bell(); this.cam(0, true);
  }
  /** what happens along the route: [metres the car has come, what] */
  plan() {
    const S = (n, o = {}) => () => { for (let i = 0; i < n; i++) this.queue.push({ wait: i ? o.gap || 1.3 : 0, aim: o.aim || T().aim }); };
    this.events = [[6, S(1, { aim: T().first })], [15, S(1, { aim: 2.0 })], [23, S(1)], [31, () => this.raid(3, 3, 0, 'They have no eyes. Only black.')], [39, S(2, { gap: 1.5 })], [46, () => this.raid(5, 3, T().crossfire, 'More of them. And he is still up there!')],
      [56, S(3, { gap: 1.25 })], [65, S(2, { gap: .85, aim: 1.4 })], [74, () => this.raid(5, 3, T().crossfire - 1, 'The town hall is right there. Hold them!')], [86, S(3, { gap: 1.1, aim: 1.4 })]].filter(([at]) => at > this.from);
    this.tutor = !this.from;
  }
  say(who, line, time = 3.5) { this.g.hud.talk(who, line); this.talk = time; }
  /** the marksman and the hero's mark, when nobody else gives the hero somebody to face */
  park() { const B = this.g.boss, M = this.man; if (!this.sq.live.length && B.out) { B.pos.set(ROOF.x - 1, 0, M.pos.z); B.vel.set(0, 0, 0); } }
  // ---- the men out of the crowd ----
  raid(n, atOnce, fire, line) { this.ambush = { left: n, atOnce, fire, next: fire * .6, gap: 0, calm: 4.5 }; this.halt = true; this.say('Regent Ysolde', line); this.g.hud.call('Stop the car!', '#ffd890'); this.g.audio.tell(1); this.g.arena.setPhase(0); for (let i = 0; i < Math.min(atOnce, n); i++) this.send(i); }
  send(i = 0) {
    const s = (i + this.ambush.left) % 2 ? 1 : -1, z = rand(-9, 6), from = V(s > 0 ? 8.6 : -8.6, 0, z), to = V(s * rand(3.4, 5.2), 0, z + rand(-1, 1)); const B = this.sq.send(from, to); if (!B) return; this.ambush.left--; this.g.fx.puff(V(from.x, 1.2, from.z), '#1a1024', 8, 1.2, 1.6, .5);
  }
  raids(dt) {
    const A = this.ambush, S = this.sq; if (!A) return; const P = this.g.player.pos; if (A.left > 0 && S.live.length < A.atOnce && (A.gap -= dt) < 0) { A.gap = 2.2; this.send(); }
    if (A.fire && !this.shots.length && !this.queue.length && (A.next -= dt) < 0) { A.next = A.fire; this.queue.push({ wait: 0, aim: T().aim + .7 }); }
    if (this.prey) { if (this.prey.by.st !== 'hunt') this.release(); } else if ((A.calm -= dt) < 0 && S.live.length > 1) { const B = S.live.filter(b => b.st === 'idle' && b !== S.token && b !== this.g.boss).sort((a, b) => b.pos.distanceTo(P) - a.pos.distanceTo(P))[0]; if (B) { this.prey = { by: B, t: -1, x: (B.pos.x > 0 ? 1 : -1) * (CAR.x + .75), z: rand(.4, 1.6) }; B.st = 'hunt'; B.t = 0; this.state = 'close'; this.g.hud.call('One of them is going for the car', '#ff8a90', 1); this.g.audio.tell(1); } }
    if (!A.left && !S.live.length) { this.ambush = null; this.halt = false; this.k = Math.min(1, this.k + T().mend); this.say('Regent Ysolde', 'They are breathing. Good. Drive on.'); }
  }
  hunt(B, dt, go) {
    const q = this.prey, g = this.g; if (!q || q.by !== B || g.over) { B.st = 'idle'; B.t = 0; B.an.stop(.2); return; } const d = Math.hypot(q.x - B.pos.x, q.z - B.pos.z); B.yaw = turnTo(B.yaw, Math.atan2(-B.pos.x, q.z - B.pos.z), 8 * dt);
    if (q.t < 0) { if (d > .5) go(q.x, q.z, 3.2); else { q.t = 0; B.an.play(guardClips.threat); const w = T().threat; g.fx.ring(RED, B.pos, 1.5, 1.5, w, { w: .12, pow: 1.6 }); g.fx.ring(RED, B.pos, 0, 1.5, w, { w: .5, pow: .9 }); g.audio.tell(1); this.regent.an.play(folkClips.cower); } return; }
    B.vel.multiplyScalar(Math.exp(-9 * dt)); q.t += dt; if (q.t > T().threat && !q.hit) { q.hit = 1; B.an.play(guardClips.strike); g.audio.swing(1); } if (q.t > T().threat + .12) { this.prey = null; this.ambush && (this.ambush.calm = T().calm); this.wound(T().club, 'The regent is struck'); B.st = 'recoil'; B.t = .5; this.state = 'run'; }
  }
  struck(B) { if (B.st === 'hunt') { B.set('stagger', 'stagA'); if (this.prey?.by === B) { this.release(); this.g.hud.call('Held back', GOLD, 1); } } }
  release() { this.prey = null; if (this.ambush) this.ambush.calm = T().calm; this.state = 'run'; this.regent.an.play(wave); }
  /** what rode him leaves by the eyes */
  down(B) { const g = this.g, p = B.rig.world('head'); g.fx.puff(p, '#12081c', 12, 1.1, 2.2, 1.6); g.fx.ring(DARK, p, .1, 1.5, .4, { up: true, w: .2 }); g.audio.noise(.6, .3, 900, 200, { Q: 2, wet: .7 }); if (this.prey?.by === B) this.release(); }
  // ---- the shots ----
  /** the marksman moves along the eaves to a new place, and aims */
  shoot(o) {
    const g = this.g, M = this.man; let z; do z = rand(-15, -1); while (Math.abs(z - M.to) < 5); M.to = z; const k = 3.1 / ROOF.x, spot = V(3.1, 0, HIT.z + (z - HIT.z) * k);
    const s = { t: -T().move, A: o.aim, z, spot, first: this.tutor }; this.tutor = false; this.shots.push(s); return s;
  }
  /** the line and the ring, once he has stopped */
  sight(s) {
    const g = this.g, M = this.man; s.line = g.fx.ray({ a: GOLD, b: '#8a5a10', hot: '#fff2c8', style: 2 }); g.fx.ring(GOLD, s.spot, 2.5, .75, s.A, { w: .10, pow: 2.4 }); g.fx.ring(GOLD, s.spot, .75, .75, s.A, { w: .16, pow: 1.6 }); g.fx.ring(GOLD, s.spot, 0, .7, s.A, { w: .5, pow: .5 });
    const m = this.muzzle(); g.fx.glint(m, '#fff2c8', 2.6); g.audio.tone(700, 1400, s.A * .9, .06, 'sine', { a: s.A * .5, wet: .5 }); g.audio.tell(1); this.folk.forEach(c => { if (c.fear <= 0 && Math.random() < .5) c.fear = s.A + 1.2; });
    if (s.first) { this.say('', 'A glint on the roof. Stand on the gold ring, between him and the car, and parry as it closes.', s.A + 1.5); }
  }
  muzzle(o = V()) { const F = this.man.fig; return o.set(0, F.w.y1, 0).applyMatrix4(F.rig.weapon.m); }
  shooting(dt) {
    const g = this.g, P = g.player, M = this.man; if (this.queue.length && !this.shots.length) { const q = this.queue[0]; if ((q.wait -= dt) <= 0) { this.queue.shift(); this.shoot(q); } }
    for (const s of this.shots) {
      const was = s.t; s.t += dt; if (was < 0 && s.t >= 0) { M.pos.z = s.z; this.sight(s); }
      if (s.t < 0) continue; const m = this.muzzle(); s.line?.set(m, m.clone().lerp(HIT, clamp(s.t / .25)), .016 + .012 * s.t / s.A, .8);
      if (s.t >= s.A) { s.done = 1; s.line?.end(); this.fire(s, m); }
    }
    this.shots = this.shots.filter(s => !s.done);
  }
  /** a streak that is there for a moment */
  tracer(a, b, col = '#fff2c8') { const g = this.g, r = g.fx.ray({ a: col, b: '#8a5a10', hot: '#ffffff', style: 0 }); let t = 0; r.set(a, b, .09, 1); g.addHaz({ friendly: 1, step: dt => { t += dt; r.set(a.clone().lerp(b, clamp(t / .16 - .2)), b, .09 * (1 - t / .2), 1); return t < .19; }, end: () => r.end() }); }
  bang(m) { const g = this.g; g.fx.star(m, '#ffd890', 2.6, .09, 3); g.fx.sparks(m, '#ffd890', 16, 9); lights.flash(m, '#ffc070', 10, .2, 1.2); g.fx.puff(m, '#b9b4aa', 6, .9, 1.2, .5); g.audio.boom(.55); g.audio.noise(.25, .5, 5000, 700, { Q: .7 }); this.man.an.impulse(-120); }
  fire(s, m) {
    const g = this.g, P = g.player, at = s.spot.clone().setY(1.25); this.bang(m); const mine = Math.hypot(P.pos.x - s.spot.x, P.pos.z - s.spot.z) < T().reach && P.st !== 'dead';
    let got = false; if (mine) { P.yaw = Math.atan2(ROOF.x - P.pos.x, s.z - P.pos.z); const q = P.receive({ kind: 'p', dmg: T().bullet, src: V(ROOF.x, 1.6, s.z), onParry: () => this.turnBack(P.rig.world('chest'), s) }); got = q !== 'dodge'; if (q === 'guard') g.hud.call('Blocked', '#ffcf8a', 1); if (q === 'none') { g.fx.sparks(at, '#ffcf8a', 16, 8); g.audio.guard(); } }
    this.tracer(m, got ? P.rig.world('chest') : HIT.clone());
    if (!got) { this.regent.an.play(folkClips.cower); this.regent.t = 1.6; if (s.first) { g.hud.call('A warning shot', '#ffcf8a'); g.fx.sparks(HIT.clone().setY(1.4), '#ffd890', 20, 8); this.say('Regent Ysolde', 'That one was meant to miss. The next will not be.'); this.tutor = true; } else this.wound(T().shot, 'The regent is hit'); }
  }
  /** parried: the bullet goes back where it came from, and the hero's element rides with it */
  turnBack(p, s) {
    const g = this.g, P = g.player, m = this.muzzle(); this.turned++; this.tracer(p.clone(), m, P.pal.a); g.fx.bolt(p, m, P.pal.a, .12, .22, .9); g.fx.bolt(p, m, P.pal.hot, .05, .18, .6); if (P.el === 'Lightning') g.fx.bolt(V(p.x, 12, p.z), p, P.pal.a, .12, .24, 1); if (P.el === 'Corrosion') g.fx.puff(p, '#62c936', 10, 1.2, 3); if (P.el === 'Wind') for (let i = 0; i < 4; i++) g.fx.arc(P.pal, p.clone().setY(.8 + i * .35), P.yaw + i * 1.7, rand(-.3, .3), 1.7, .35);
    g.fx.star(m, P.pal.a, 3, .16, 3); g.fx.sparks(m, P.pal.a, 26, 12); g.fx.ring(P.pal.a, m, .2, 2.6, .35, { up: true, face: V(-1, 0, 0), w: .18 }); lights.flash(m, P.pal.a, 12, .35, 1.6); this.man.an.impulse(-260, 120); g.audio.zap(.7); if (this.turned === 1) g.hud.call('Turned back on him', P.pal.a, 1);
  }
  wound(d, line) {
    if (this.g.over || this.lost) return; this.k = Math.max(0, this.k - d); this.hurtT = 1.2; this.state = 'close'; const g = this.g; g.fx.star(HIT, '#ff5a6e', 2, .16); g.audio.hurt(); g.shake(.4); g.hud.call(line, '#ff5a6e'); g.post.fx.red = .8; if (this.k <= .001) this.fail();
  }
  fail() { const g = this.g; this.lost = 1; this.regent.an.play(folkClips.fall); g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.lesson = ['The regent is down', 'Stand on the gold ring between the marksman and the car, and parry as it closes. A man who walks up to the car is stopped by any blow.']; this.reached = `${Math.round(this.dist / ROUTE * 100)}% of the avenue`; g.over = 'lose'; g.endT = 0; g.clearHazards(); this.quiet(); g.audio.music(-1); g.audio.bell(); }
  quiet() { for (const s of this.shots) s.line?.end(); this.shots = []; this.queue = []; this.prompt = null; this.beat = null; this.g.hud.talk(); }
  // ---- the black shot, at the steps of the town hall ----
  blackShot() {
    const g = this.g, M = this.man; this.halt = true; M.to = M.pos.z = -16; const spot = V(3.1, 0, HIT.z + (-16 - HIT.z) * 3.1 / ROOF.x); this.last = { t: 0, spot, ph: 'call', i: 0, good: 0, line: null, tries: 0 }; g.arena.setPhase(1); g.audio.music(3); g.hud.phaseCard('The marksman stops running', 'The black shot'); this.say('Regent Ysolde', 'Look at the muzzle. That is no bullet any gun should hold.', 4);
  }
  finale(dt) {
    const L = this.last, g = this.g, P = g.player, f = g.fx; if (!L) return; L.t += dt; const m = this.muzzle();
    if (L.ph === 'call') { L.line ||= f.ray({ a: DARK, b: '#14062a', hot: '#e0c8ff', style: 1 }); L.line.set(m, m.clone().lerp(HIT, clamp((L.t - .6) / .4)), .03 + .02 * Math.sin(L.t * 14), 1); if (Math.random() < dt * 40) { const d = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(1.6); f.add.emit({ p: m.clone().add(d), v: d.multiplyScalar(-3), life: .5, s: .12, c: DARK, pow: 2.2 }); }
      if ((L.ring = (L.ring || 0) - dt) < 0) { L.ring = .7; f.ring(DARK, L.spot, 2.2, .7, .7, { w: .12, pow: 2.4 }); f.ring(GOLD, L.spot, .75, .75, .72, { w: .14, pow: 1.4 }); f.ring(DARK, m, 1.6, .2, .6, { up: true, face: V(-1, 0, 0), w: .2 }); g.audio.tone(70 + L.t * 12, 90 + L.t * 14, .5, .2, 'sawtooth', { a: .1, wet: .5 }); }
      const near = Math.hypot(P.pos.x - L.spot.x, P.pos.z - L.spot.z) < T().reach; this.prompt = near ? null : 'move|Stand between the black shot and the car';
      if (L.t > 2.6 && near && P.st === 'move') { L.ph = 'hold'; L.t = 0; this.prompt = null; this.sc = 1; g.cine = true; g.hud.cine(true); g.input.flush(); P.pos.copy(L.spot); P.vel.set(0, 0, 0); P.yaw = Math.atan2(ROOF.x - L.spot.x, -16 - L.spot.z); P.set('choked', 'parry'); this.bang(m); g.slow(.4, .5); g.hud.talk(); L.i = 0; L.good = 0; this.ask(); }
      else if (L.t > T().patience) { this.bang(m); this.tracer(m, HIT.clone(), DARK); this.wound(T().black, 'The black shot lands'); L.t = 0; }
    } else if (L.ph === 'hold') {
      const hand = P.rig.world('haR'), mid = m.clone().lerp(hand, .93 - .03 * L.i); L.line.set(m, mid, .12 + .03 * Math.sin(L.t * 30), 1); if (Math.random() < dt * 50) f.sparks(mid, Math.random() < .5 ? DARK : P.pal.a, 3, 10); if (Math.random() < dt * 14) f.bolt(mid, mid.clone().add(V(rand(-1.6, 1.6), rand(-.8, 1.8), rand(-1.6, 1.6))), P.pal.a, .05, .18, .6); P.shakeT = .1; g.shake(.02);
      const b = this.beat; if (!b) return; if (b.gap > 0) { b.gap -= dt; if (b.gap <= 0) g.input.flush(); return; } b.t += dt; const hit = ['light', 'heavy', 'parry', 'dodge'].find(a => g.input.buffered(a, .1)); if (hit) g.input.consume(hit); const ok = hit === b.key && b.t > b.max * .55;
      if (!hit && b.t < b.max + .16) return;
      if (ok) { L.good++; f.bolt(V(mid.x, 14, mid.z), mid, P.pal.a, .18, .3, 1.2); f.star(mid, P.pal.hot, 2.6, .16, 3); lights.flash(mid, P.pal.a, 14, .35, 1.8); g.audio.parry(1); g.audio.zap(.8); g.hitstop(.08); g.shake(.35); } else { g.audio.guard(); g.shake(.2); g.hud.call('It pushes through', '#c8a0ff', 1); }
      L.i++; if (L.i < 3) this.ask(); else this.verdict(m);
    }
  }
  ask() { const i = this.last.i; this.beat = { key: ['parry', 'light', 'heavy'][i], i, t: 0, max: T().ring, gap: i ? .35 : .5 }; }
  verdict(m) {
    const L = this.last, g = this.g, P = g.player, f = g.fx; this.beat = null; this.sc = null; L.line.end(); L.line = null; g.cine = false; g.hud.cine(false); P.toMove(); const at = P.rig.world('haR');
    if (L.good >= 2) { this.last = null; for (let i = 0; i < 7; i++) f.bolt(V(at.x + rand(-3, 3), 15, at.z + rand(-3, 3)), at, i % 2 ? P.pal.a : P.pal.hot, .2 - i * .018, .4, 1.4); this.turnBack(at, {}); f.ring(P.pal.a, P.pos, .4, 9, .6, { w: .2 }); g.impact(1, P.pal.hot, at); g.audio.boom(1); g.hitstop(.18); g.shake(.8); g.slow(.3, .9); g.hud.stroke?.('The shot breaks', P.pal); this.win(); return; }
    this.tracer(m, HIT.clone(), DARK); this.wound(T().black, 'The black shot lands'); if (!g.over) { L.ph = 'call'; L.t = 0; this.say('Regent Ysolde', 'I am still standing. So are you. Again!'); }
  }
  win() { const g = this.g; if (g.over) return; this.quiet(); g.over = 'exit'; g.endT = 0; g.cine = true; g.hud.cine(true); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(4); this.man.an.stop(.25); this.man.flee = 0; }
  // ---- the frame of it ----
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player, S = this.sq; this.t += dt; if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk();
    for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } this.park(); S.step(dt);
    for (const B of S.all) if (!B.out) { const p = B.pos, ax = Math.abs(p.x) - (CAR.x + .35), az = Math.abs(p.z - .1) - (CAR.z + .3); if (ax < 0 && az < 0 && B.alt < 1) { if (ax > az) p.x = Math.sign(p.x || 1) * (CAR.x + .35); else p.z = .1 + Math.sign(p.z - .1 || 1) * (CAR.z + .3); } }
    if (g.over) return; g.lock = S.live.length > 0; if (this.shots.length) S.rest = Math.max(S.rest, .6); /* they hold back while he aims: the hero is given the time to get there */ S.drill(dt, MOVES);
    const moving = !this.halt && !this.shots.some(s => s.first), v = moving ? T().speed : 0; this.speed = lerp(this.speed || 0, v, 1 - Math.exp(-2.5 * dt)); this.dist = Math.min(ROUTE, this.dist + this.speed * dt); this.drift.set(0, 0, P.st === 'move' ? this.speed : 0); if (this.speed > .02) this.carry(this.speed * dt);
    g.arena.drive(this.dist); if (this.events.length && this.dist >= this.events[0][0] && !this.ambush && !this.shots.length && !this.queue.length) this.events.shift()[1]();
    this.once('mark', 50, () => { g.mark = { boss: 'procession', arena: 'kai', from: 50, regent: Math.max(.6, this.k), retry: 'Try again from halfway down the avenue' }; this.say('Regent Ysolde', 'Halfway. Do not stop looking at the roofs.'); });
    if (this.dist >= ROUTE && !this.events.length && !this.ambush && !this.shots.length && !this.queue.length && !this.last && !this.done.black) { this.done.black = 1; this.blackShot(); }
    this.raids(dt); this.shooting(dt); this.finale(dt);
    this.hurtT -= dt; if (this.hurtT <= 0 && !this.prey && this.state === 'close') this.state = 'run'; this.text = this.halt ? (S.live.length ? 'The car has stopped' : 'At the town hall') : `Town hall: ${Math.max(0, Math.round(ROUTE - this.dist))} m`;
    this.regent.t -= dt; if (this.regent.t <= 0 && this.regent.an.clip === folkClips.cower && !this.prey) this.regent.an.play(wave);
    if (this.shots.some(s => s.first && s.t > 0)) this.prompt = 'parry|On the gold ring, parry as it closes'; else if (this.prompt?.startsWith('parry')) this.prompt = null;
  }
  /** the street carries along whatever stands on it and is not the car */
  carry(d) { for (const c of this.folk) { c.pos.z += d; if (c.pos.z > 13) c.pos.z -= 27.6; if (c.pos.z < HALL_Z + (ROUTE - this.dist) + 2) c.pos.z += 27.6; } }
  sweep(...a) { this.sq?.sweep(...a); }
  hit() { } won() { }
  /** the end: he runs for it */
  frame(dt) {
    const g = this.g, M = this.man; this.et += dt; this.drift.set(0, 0, 0); this.once('turn', 1.7, () => this.say('Marksman', 'Not... my hand. Get it out of my head!', 3.2), this.et);
    if (this.et > 2.6) this.flee(this.et - 2.6);
    this.once('she', 4.4, () => this.say('Regent Ysolde', 'He is running for the roofs. Do not kill him. Bring him back to himself.', 4), this.et);
    return this.et > 7.6;
  }
  /** along the eave, a leap up to the roof of the town hall, and away towards its tower */
  flee(t) {
    const M = this.man, g = this.g, roof = HALL_Z - 4.5, A = V(ROOF.x, ROOF.y, -16), B = V(ROOF.x, ROOF.y, -20), C = V(9.5, 10.5, roof), D = V(-1, 10.5, roof); M.run = 8;
    if (t < .5) M.pos.lerpVectors(A, B, t / .5); else if (t < 1.4) { const k = (t - .5) / .9; M.pos.lerpVectors(B, C, k); M.pos.y += Math.sin(k * Math.PI) * 2.6; this.once('leap', .5, () => g.audio.noise(.4, .3, 500, 1800, { Q: 1 }), t); } else M.pos.lerpVectors(C, D, clamp((t - 1.4) / 2.6));
    M.yaw = t < .5 ? Math.PI : t < 1.4 ? Math.atan2(C.x - B.x, C.z - B.z) : -Math.PI / 2; if (t > 1.4) this.once('land', 1.4, () => g.fx.dustRing(M.pos.clone(), 1.6), t); M.gone = t >= 4;
  }
  card() { return { title: 'The regent lives', line: 'The marksman flees across the roofs of Velmara, and something black goes with him.', rank: 1, rows: [['Shots turned back', this.turned], ['Regent', `${Math.round(this.k * 100)}%`]] }; }
  get shame() { return Math.round((1 - this.k) * 30); }
  next() { return null; }
  /** behind the hero and above, looking down the avenue with the eaves in sight. The right stick swings it */
  cam(dt = this.g.rdt, cut = false) {
    const g = this.g, P = g.player, I = g.input, O = this.orb, free = Math.hypot(I.look.x, I.look.y) > .05; if (free) { O[0] = clamp(O[0] - I.look.x * 2.4 * dt, -1.1, 1.1); O[1] = clamp(O[1] + I.look.y * 1.4 * dt, -.5, .8); } else { O[0] *= Math.exp(-1.2 * dt); O[1] *= Math.exp(-1.2 * dt); }
    const yaw = Math.PI + O[0]; g.camYaw = yaw; let pos = V(P.pos.x * .72 + Math.sin(yaw) * -8.2 - 1.6, 4.3 + O[1] * 4, P.pos.z * .5 + Math.cos(yaw) * -8.2 + .6), look = V(P.pos.x * .55 + 1.7 + Math.sin(yaw) * 4, 2.6, P.pos.z * .5 + Math.cos(yaw) * 4), fov = 52, kp = 5;
    if (this.sc && this.man) { const M = this.man; pos = V(P.pos.x + 1.5, 2.2, P.pos.z + 3.6); look = V(P.pos.x + 2.6, 3.4, P.pos.z - 5); fov = 54; kp = 8; }
    if (g.over === 'exit') { const M = this.man; if (this.et < 2.6) { pos = V(M.pos.x - 6.5, M.pos.y + .2, M.pos.z + 3.5); look = V(M.pos.x, M.pos.y + 1.2, M.pos.z); fov = 32; kp = 40; } else { pos = V(1.5, 5.5, 3); look = M.pos.clone().setY(M.pos.y + .5); fov = 42; kp = 4; } }
    if (cut) { g.camPos.copy(pos); g.camLook.copy(look); }
    return { pos, look, fov, kp };
  }
  render(dt) {
    const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt);
    for (const c of this.folk) { if (c.fear > 0) { if (c.st !== 'cower') c.do('cower'); if ((c.fear -= dt) <= 0) { c.do('stand'); c.an.play(cheer, { rate: c.k }); } } c.fig.u.uFace.value = c.fear > 0 ? 2 : 0; c.t += dt; c.render(dt); }
    const draw = (a, floor, lean = null) => { const F = a.fig; F.group.visible = !a.gone; F.rig.pos.copy(a.pos); if (floor) F.rig.pos.y = floor; F.rig.yaw = a.yaw; F.act = false; F.rdt = this.g.rdt; let pose = a.an.update(dt, 0, a.run || 0, 5); if (lean) pose = lean(pose); F.update(dt, pose); };
    draw(this.regent, SEAT.y);
    const M = this.man, moving = Math.abs(M.to - M.pos.z) > .05; if (this.g.over !== 'exit') { if (moving) { const d = M.to - M.pos.z, step = Math.sign(d) * Math.min(Math.abs(d), 14 * dt); M.pos.z += step; M.run = 7; M.yaw = d > 0 ? 0 : Math.PI; if (M.an.clip) M.an.stop(.1); } else { M.run = 0; M.yaw = turnTo(M.yaw, Math.atan2(HIT.x - M.pos.x, HIT.z - M.pos.z), 12 * dt); if (!M.an.clip) M.an.play(rifle); } } else if (!M.run) M.yaw = Math.atan2(HIT.x - M.pos.x, HIT.z - M.pos.z);
    const q = -Math.atan2(ROOF.y + 1.4 - HIT.y, Math.hypot(ROOF.x, M.pos.z - HIT.z)); draw(M, M.pos.y, M.an.clip === rifle ? P => tip(P, q) : null);
  }
  dispose() { this.quiet(); this.last?.line?.end(); this.last = null; this.g.cine = false; this.g.hud.cine(false); if (!this.built) return; this.sq.dispose(); for (const c of this.folk) c.fig.group.visible = false; this.regent.fig.group.visible = this.man.fig.group.visible = false; this.built = false; }
}
/** arms, gun and chest lean as one, down towards the street (as Kit.kitPose does for the hero) */
function tip(P, q) { const c = Math.cos(q), n = Math.sin(q), Y = 1.22, rot = v => [v[0], v[1] * c + v[2] * n, v[2] * c - v[1] * n], arm = v => { const r = rot([v[0], v[1] - Y, v[2]]); return [r[0], r[1] + Y, r[2]]; }; return { ...P, w: rot(P.w), R: arm(P.R), L: arm(P.L), s: [P.s[0] - q * 46, P.s[1], P.s[2]], hd: [P.hd[0] - q * 12, P.hd[1], P.hd[2]] }; }
/** id, how far away it starts from, how often */
const MOVES = [{ id: 'swing', from: 2.9, w: 3 }, { id: 'jab', from: 3.1, w: 2 }, { id: 'slam', from: 2.6, w: 1 }];
