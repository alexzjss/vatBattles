// What the Beast of Kansas lives on. Harbour: the task of the battle. A second bar rises with everyone it hurts and makes it faster and harder; people caught in the open can be saved; between phases a piece of the town falls.
// Taught: the Beast's Habit (habit.js). It cannot raise a guard, so a move it has seen too often makes it take the open part back. Kin: the three people it reaches for (BEAST_ATTACKS.reap). Fall: the scenes that bring the town down.
// The climb on its back and what happens at the end are in spine.js.
import { V, clamp, damp, lerp, rand, pick, smooth, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js'; import { Habit } from './habit.js'; import { Citizen, LOOKS } from './folk.js'; import { Climb, Swallow, Cut } from './spine.js'; import { Within } from './within.js';
const X = () => TUNE.beast, GOLD = '#ffd27a', DUST = '#8b8794', LIGHT = { a: '#ff2410', b: '#7a0408', hot: '#ff7a48', style: 1 };

export class Taught extends Habit {
  /** the first phase only watches. The more it has eaten, the sooner it learns */
  get limit() { return X().read[this.B.phase] - .7 * (this.B.g.task?.k || 0); }
  fade(dt) { for (const k in this.n) this.n[k] = Math.max(0, this.n[k] - X().forget * dt); }
  get free() { const B = this.B; return B.opened && !B.inv && (B.st === 'attack' || B.st === 'limp'); }
  aside(P, again) {
    const B = this.B, g = B.g, f = g.fx, p = B.hitPoint(P.pos), d = P.toBoss(); g.hud.call(this.told ? 'Ela conhece esse golpe' : 'Ela aprendeu esse golpe. Mude', '#cfd6e6', 1); this.told = 1; f.ring('#cfd6e6', p, .1, 3, .25, { up: true, face: d, w: .2 }); f.sparks(p, '#ffe6b0', 22, 11, { dir: d.clone().negate(), spread: .8 }); lights.flash(p, '#cfd6e6', 10, .2, 1.2); g.audio.guard(); g.hitstop(.06); g.shake(.3, d); g.input.rumble(.6, .3, 120); P.vel.addScaledVector(d, -9); g.task.count.read++; B.deny(); return 0;
  }
}

/** three people of the harbour who did not get away in time */
class Kin {
  constructor(task) { const g = this.g = task.g; this.task = task; this.all = g.folk ||= LOOKS.map(l => new Citizen(g, l)); for (const c of this.all) this.hide(c); this.st = 'off'; this.wait = X().kin.first; this.turn = 0; this.set = []; }
  hide(c) { c.away = true; c.fig.group.visible = false; }
  /** they come running from the houses and stop where they are cut off */
  come() { const g = this.g, B = g.boss, d = yawDir(B.th), s = V(d.z, 0, -d.x).multiplyScalar(pick([-1, 1])); this.at = d.clone().multiplyScalar(rand(4, 7)).addScaledVector(s, rand(6.5, 8.5)); this.out = s; this.set = [0, 1, 2].map(i => this.all[(this.turn * 3 + i) % 6]); this.turn++; this.set.forEach((c, i) => { const a = i / 3 * 6.28 + .6; c.goal = this.at.clone().add(V(Math.sin(a) * .85, 0, Math.cos(a) * .85)); c.place(this.at.clone().addScaledVector(s, 13 + i * 1.3).addScaledVector(d, i - 1), 0); c.cut = 1; c.flee([c.goal]); }); this.st = 'in'; this.t = 0; }
  step(dt) {
    const g = this.g, B = g.boss; for (const c of this.set) { if (!c.lost && c.away && c.cut) { c.away = false; c.cut = 0; c.pos.copy(c.goal); c.yaw = B.toPlayer() + rand(-.4, .4); c.do(pick(['cower', 'huddle'])); c.fig.group.visible = true; } c.step(dt); } this.t += dt;
    if (this.st === 'off') { if (!g.cine && B.phase < 9 && (this.wait -= dt) < 0 && B.st === 'idle') this.come(); } else if (this.st === 'in') { if (this.t > 1 && this.set.every(c => !c.cut)) { this.st = 'held'; g.hud.call('Eles estão isolados. Fique junto deles', GOLD); } } else if (this.st === 'gone' && this.t > 6) { this.set.forEach(c => this.hide(c)); this.st = 'off'; this.wait = rand(...X().kin.every); }
  }
  run() { this.set.forEach((c, i) => c.flee([this.at.clone().addScaledVector(this.out, 6 + i).add(V(0, 0, i)), this.at.clone().addScaledVector(this.out, 15 + i)])); this.st = 'gone'; this.t = 0; }
  lose(from) { this.set.forEach(c => c.fall(from)); this.st = 'gone'; this.t = 0; }
  render(dt) { for (const c of this.set) c.render(dt); }
  dispose() { for (const c of this.all) this.hide(c); }
}

/** a piece of the town falls: 1 the gate, under its tails; 2 the watchtower, pushed over; 3 the hill, cut by the red light */
class Fall extends Cut {
  constructor(task, n) {
    super(task); this.n = n; this.W = this.g.arena.wreck; const { g, B, F } = this; g.clearHazards(); g.duel.shut(); B.drop(); B.st = 'phase'; B.moving = 1; B.th = Math.PI; F.air = 0; F.u.uDissolve.value = 0; Object.assign(F.want, { low: .2, fwd: 0, sway: 0, roll: 0, arch: .3, jaw: .3, ears: 1, tails: .3, fan: 1 });
    const [x, z, yaw] = [0, [2, -31, .15], [-13, -37, -.95], [8, -46, Math.PI]][n]; F.pos.set(x, 0, z); F.yaw = B.yaw = yaw; this.W.on = this.hooks(); this.pose(0); F.snap(); for (const h of F.hands) { h.mode = 'atk'; } this.dur = [0, 3.5, 4.3, 5.4][n];
  }
  hooks() {
    const { g } = this, f = g.fx, A = g.audio; return {
      burst: (p, r) => { f.puff(p, DUST, 24, r * .8, 7, .7, 1.8); f.chunks(p, 26, 15, '#4a4650'); f.sparks(p, '#ffb060', 30, 16, { life: .8 }); lights.flash(p, '#ff7a3a', 30, .6, 2.4); A.boom(1.6); g.shake(.8); g.input.rumble(1, .8, 420); },
      lean: () => { A.noise(2, .5, 60, 240, { Q: 2, a: .6, wet: .4 }); }, land: p => { f.dustRing(p, 9); f.puff(p, DUST, 26, 3.4, 9, .5, 2.2); f.ring('#cfc8d6', p, 1, 22, .8, { w: .2 }); g.impact(.6, '#ffe0c8'); g.shake(1); A.boom(2); },
      thud: p => { f.puff(p, '#6a6472', 14, 9, 11, .8, 3); f.puff(p, '#ff7a3a', 5, 4, 9, 1, 1); A.boom(1.5); g.shake(.6); g.input.rumble(.8, .5, 260); }, slide: p => { A.noise(3.4, .6, 40, 200, { Q: 1, a: .5, wet: .5 }); for (let i = 0; i < 16; i++) f.puff(p.clone().add(V(rand(-34, 34), rand(-20, 0), rand(2, 26))), i % 3 ? '#5d5866' : '#8b7a78', 3, 11, 9, .7, 3.6); },
    };
  }
  /** what it does with its body, by the clock */
  pose(dt) {
    const { g, B, F, n, t } = this, W = F.want, H = F.head, f = g.fx; H.k = 7; F.speed = 5;
    if (n === 1) { // three tails come round and go through the gate
      const u = clamp((t - .75) / .42), c = V(41, 5, -33); W.sway = -3 * smooth(.1, .8, t) + 6 * u; W.roll = .12; H.q.copy(F.out(3, 13, 9)); H.e.set(.75, -.25, .4).normalize(); W.jaw = .8; [8, 7, 6].forEach((i, k) => { const T = F.tails[i]; T.path ||= [V(), V(), V(), V()]; T.go = 1; T.speed = 5; T.fat = 1.25; const a = lerp(2.5, 1.35, u) - k * .06, D = 43 - k * 3; T.path[0].copy(T.P[0]); F.out(18, 15 - 6 * u, -16, T.path[1]); T.path[3].copy(F.pos).add(V(Math.sin(a) * D, lerp(17, 4 + k * 2.4, u), Math.cos(a) * D)); T.path[2].copy(F.pos).add(V(Math.sin(a + .3) * D * .68, lerp(20, 6 + k * 2, u), Math.cos(a + .3) * D * .68)); }); if (t < .2) return;
      this.once('go', .75, () => { g.audio.swing(1); g.audio.noise(.6, .6, 800, 140, { Q: .7 }); }); this.once('hit', 1.10, () => { this.W.fall(1, V(.55, 0, .75)); g.impact(1, '#ffd0a0', c); this.task.toll(.16, c); }); if (t > 1.9) [8, 7, 6].forEach(i => { F.tails[i].go = 0; F.tails[i].speed = 2; });
    } else if (n === 2) { // both hands on the wall, and its whole weight behind them
      const push = smooth(.25, 1.0, t), c = V(-27, 0, -27); W.low = .05; W.fwd = lerp(-2, 5, push); W.arch = .6 * (1 - push); W.jaw = .9; H.q.copy(F.out(-1, 15.5, 11 + push * 4)); H.e.copy(c).setY(9).sub(H.q).normalize(); for (const h of F.hands) { const s = h.s === 'L' ? 1 : -1, r = V(Math.cos(F.yaw), 0, -Math.sin(F.yaw)), d = yawDir(F.yaw); h.mode = 'atk'; h.k = 9; h.q.copy(c).addScaledVector(d, -3.4 + smooth(1.0, 1.8, t) * 3).addScaledVector(r, s * 2).setY(lerp(3, 8 + s, smooth(0, .7, t)) - smooth(1.6, 2.4, t) * 7); h.yaw = F.yaw; h.pitch = -1.2 * (1 - smooth(1.6, 2.4, t)); h.curl = .35; }
      this.once('grab', .75, () => { const p = c.clone().setY(8.5); f.puff(p, DUST, 12, 1.6, 7, .4, .9); f.chunks(p, 20, 9, '#4a4650'); g.audio.boom(1); g.shake(.5); }); this.once('go', 1.0, () => { this.W.fall(2); g.audio.roar(); this.task.toll(.16, c); });
    } else { // the red light goes through the hill from side to side
      const fire = 1.5, len = 1.25, on = t > fire && t < fire + len, u = clamp((t - fire) / len), to = V(lerp(-26, 58, u), lerp(20, 30, u), -124); W.low = .05; W.arch = .4; W.tails = -.2; W.fan = .62; W.jaw = t < fire + len ? 1 : .3; H.q.copy(F.out(0, 18.5, 10)); H.e.copy(t < fire ? V(-26, 20, -124) : to).sub(H.q).normalize(); H.k = 12; F.u.uPulse.value = smooth(0, fire, t) * (1 - smooth(fire + len, fire + len + .6, t)); const m = F.muzzle(); if (t < fire && dt) { this.o ||= f.orb(LIGHT); this.o.set(m, .4 + 3 * smooth(.1, fire, t), 1); lights.flash(m, '#ff3020', 20, .12, 1); }
      this.once('tone', .05, () => g.audio.noise(fire, .6, 60, 900, { Q: 1.2, a: fire * .9, wet: .5 })); this.once('fire', fire, () => { this.o?.end(); this.r = f.ray(LIGHT); g.audio.thunder(1.3); g.audio.roar(); g.impact(1, '#ff8a5a', m); g.shake(1); g.input.rumble(1, 1, 900); }); if (on) { this.r.set(m, to, 2.1 + .3 * Math.sin(t * 60), 1); g.shake(.08); if (Math.random() < .5) { f.puff(to, '#ff7a3a', 2, 6, 8, .8, .8); lights.flash(to, '#ff4a20', 30, .2, 3); } } this.once('fall', fire + .35, () => { this.W.fall(3); this.task.toll(.22, V(20, 0, -80)); }); if (dt && t > fire + .4 && t < fire + 3 && Math.random() < .22) f.puff(V(rand(-18, 50), rand(14, 34), rand(-118, -108)), Math.random() < .2 ? '#ff7a3a' : '#8a767c', 2, rand(5, 9), 7, .6, 2.6); this.once('off', fire + len, () => { this.r?.end(); this.r = null; g.audio.boom(1.3); });
    }
  }
  step(dt) { this.t += dt; this.pose(dt); if (this.t > this.dur) this.end(); }
  end() { const { g, B, F } = this; this.o?.end(); this.r?.end(); super.end(); B.drop(); B.st = 'phase'; B.t = 1.2; B.rd = B.wantR(); B.place(1); F.snap(); F.u.uPulse.value = 0; this.task.ruin = null; g.camYaw = Math.atan2(F.pos.x - g.player.pos.x, F.pos.z - g.player.pos.z); }
  cam() { const t = this.t, k = smooth(0, this.dur, t), hard = t < .06 ? 400 : 6; return [0, { pos: V(18 + k * 1.5, 2.4, -17 - k), look: V(37, 6.4, -32), fov: 62, kp: hard }, { pos: V(-5 + k * 2, 1.7, -6 + k * 3), look: V(-25, lerp(10, 5, smooth(1.4, 3, t)), -27.5), fov: 62, kp: hard }, t < 1.45 ? { pos: V(-9 + t, 22, -78), look: V(8, 15, -52), fov: 52, kp: hard } : { pos: V(-26 + k * 6, 37 + k * 2, -78 - k * 4), look: V(13, 30 - k * 8, -126), fov: 62, kp: t < 1.52 ? 400 : 6 }][this.n]; }
}

// ---- the battle ----
export class Harbour {
  constructor(g) { this.g = g; this.k = 0; this.label = 'Sofrimento'; this.fed = 0; this.done = {}; this.hints = 0; this.cry = 0; this.rays = 0; this.kin = new Kin(this); this.cut = null; this.count = { saved: 0, lost: 0, ruined: 0, climbs: 0, read: 0, feasts: 0, peak: 0 }; g.arena.onShot = null; this.far = g.arena.far; if (g.arena.wreck) g.arena.wreck.on = {}; }
  get B() { return this.g.boss; }
  get idle() { return false; } get hush() { return this.g.over === 'exit'; }
  get state() { return this.fed > 0 ? 'heard' : this.k > .6 ? 'close' : this.k > .3 ? 'run' : 'quiet'; }
  get text() { return this.fed > 0 ? 'Embriagada de dor' : this.k > .6 ? 'Ela cresce' : this.k > .3 ? 'Ela está se alimentando' : 'Ela está com fome'; }
  /** the scene that has the stage: a piece of the town, the climb, or the end */
  get sc() { return this.cut || this.ruin || this.climb; }
  get beat() { return this.climb?.beat; }
  get staged() { return !!this.sc || this.g.player.st === 'exec'; }
  get prompt() { const g = this.g, B = this.B, P = g.player; if (g.over) return ''; if (this.climb) return this.climb.prompt; if (this.ruin) return ''; if (B.execReady && B.phase > 0) return 'heavy|Fisgar a espinha'; if (B.aid === 'reap' && B.st === 'attack' && B.S.c0 && B.at < 3.2) return B.S.c0.distanceTo(P.pos) > X().kin.r ? 'dodge|Vá até eles' : 'parry|Rebater a mão'; if (P.st !== 'move' || !B.opened || B.execReady || this.hints > 5) return ''; return Math.hypot(B.pos.x - P.pos.x, B.pos.z - P.pos.z) > B.girth + 2.6 ? { head: 'light|Golpear a cabeça', tail: 'light|Golpear a cauda' }[B.part] || 'light|Golpear a mão' : ''; }
  opened() { this.hints++; }
  hit() { }
  /** how much stronger it has become */
  get fury() { return this.k + (this.fed > 0 ? .5 : 0); }
  /** somebody was hurt at p: what they felt goes to it */
  feel(k, p) {
    const g = this.g; if (k <= 0 || g.over) return; if (this.fed <= 0) this.k = Math.min(1, this.k + k * X().feed.scale); this.count.peak = Math.max(this.count.peak, +this.k.toFixed(2)); if (p) { const c = this.B.fig.at('chest'); for (let i = 0; i < Math.min(10, 2 + k * 60); i++) { const q = p.clone().add(V(rand(-1.5, 1.5), rand(.4, 2), rand(-1.5, 1.5))); g.fx.add.emit({ p: q, v: c.clone().sub(q).multiplyScalar(1 / rand(.9, 1.4)), life: 1, s: rand(.12, .22), c: pick(['#ff2a1e', '#ff6a4a']), pow: 2.2 }); } }
    if (k > .02 && g.time - this.cry > 9) { this.cry = g.time; g.hud.call('A dor deles a alimenta', '#ff8a7a', 1); } if (this.k >= 1 && this.fed <= 0) this.feast();
  }
  toll(k, p) { this.count.ruined++; this.feel(k, p); }
  ease(k) { this.k = Math.max(0, this.k - k); }
  /** the bar is full: for a while it is faster than it has ever been */
  feast() { const g = this.g, B = this.B, c = B.fig.at('chest'); this.fed = X().feed.time; this.count.feasts++; g.hud.call('Ela está embriagada de dor', '#ff5a4a'); g.audio.roar(); g.impact(.8, '#ff8a6a', c); g.shake(.8); for (let i = 0; i < 3; i++) g.fx.ring('#ff2a1e', B.fig.pos, 2, 26 + i * 8, .8 + i * .2, { w: .2 }); lights.flash(c, '#ff2a1e', 60, 1, 2); g.input.rumble(1, .8, 500); }
  /** which attack comes next, when the battle has a say in it */
  choose() { const B = this.B; if (this.kin.st === 'held') return 'reap'; if (B.phase === 2 && ++this.rays % 6 === 4) return 'ray'; return null; }
  saved() { const g = this.g, K = this.kin; if (K.st !== 'held') return; this.count.saved += 3; K.run(); this.ease(X().kin.save); g.player.gain(20); g.hud.call('Eles escaparam', '#9affc8'); g.audio.bell(); g.fx.ring('#9affc8', K.at, .5, 7, .6, { w: .14 }); }
  lost() { const K = this.kin, g = this.g; if (K.st !== 'held') return; this.count.lost += 3; K.lose(this.B.fig.pos); this.feel(X().kin.loss, K.at); g.hud.call('Tarde demais', '#ff8a7a'); }
  /** the hero answers the prompt on a fallen Beast. false: an ordinary execution */
  exec() { if (this.B.phase < 1 || this.B.st !== 'broken') return false; this.count.climbs++; this.climb = new Climb(this); return true; }
  step(dt) {
    const g = this.g; if (g.over) return; this.fed = Math.max(0, this.fed - dt); if (this.fed > 0) this.k = damp(this.k, X().feed.after, .16, dt); else if (!g.cine) this.ease(dt / X().feed.fade); this.kin.step(dt); if (this.ruin) this.ruin.step(dt); else if (this.climb) this.climb.step(dt);
  }
  render(dt) { this.kin.render(dt); this.climb?.render(dt); this.cut?.render(dt); }
  collapse(n) { if (!this.g.arena.wreck || this.g.arena.wreck.n >= n) return; if (this.g.arena.wreck.n < n - 1) this.g.arena.wreck.set(n - 1); this.ruin = new Fall(this, n); }
  /** "Try again" from phase n: what had fallen is on the ground */
  resume(n) { this.g.arena.wreck?.set(n); this.k = .1 * n; }
  won() { const g = this.g, B = g.boss; if (g.over) return; this.climb?.stop(); this.climb = null; B.drop(); B.inv = B.dead = true; B.set('yield'); g.over = 'exit'; g.endT = 0; g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.music(-1); g.slow(.3, .8); g.impact(1, '#ffffff'); g.shake(.8); g.audio.roar(); this.cut = new Swallow(this); }
  frame(dt) { return this.cut.frame(dt); }
  /** swallowed: the fight goes on inside it */
  next() { return { boss: 'heart', arena: 'within', task: Within, retry: 'Tentar de novo a partir de dentro dela' }; }
  cam() { const g = this.g, P = g.player; if (this.sc) return this.sc.cam(); const d = P.toBoss(), r = V(-d.z, 0, d.x), k = Math.min(P.t, 1.3); return { pos: P.pos.clone().addScaledVector(r, 9.5 - k).addScaledVector(d, -2.2 + k * 1.8).setY(1.7 + k * .5), look: P.pos.clone().addScaledVector(d, 3.4).setY(2.3), fov: 54, kp: 12 }; }
  dispose() { this.g.arena.far = this.far; this.climb?.stop(); this.cut?.stop?.(); this.kin.dispose(); if (this.B.fig.u.uSpine) this.B.fig.u.uSpine.value = 0; }
}
