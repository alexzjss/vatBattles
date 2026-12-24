// The Sky Dragon, second phase: Charlie can be fought too. Blows meant for a man in the saddle land on the dragon first; wound him enough and he comes down.
// While he lies there the hero may climb on. Charlie takes his true size, carries both above the clouds, and the duel goes on across his back until he throws them off.
// Flight: the bar under the boss and everything above, as the task of the battle (names in ritual.js, plus exec, aloft). RIDER: what White Thunder does differently from Boss (bosses.js: own).
// Up there the floor is still y = 0: it is the tower that sinks. B.aloft tells dragon.js where to hold his back: { c: middle of it in the world, s: how much he has grown, yaw, roll }.
import { Raycaster } from 'three'; import { V, clamp, lerp, rand, smooth, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { ARENA_R } from '../world/arena.js'; import { G, lights } from '../render/cel.js';
const T = () => TUNE.slash, GOLD = '#ffd27a', RIDE = ['combo', 'flurry', 'step', 'rush', 'storm'], BUSY = new Set(['broken', 'exec', 'execDown', 'scene', 'clash', 'rush', 'held']);
const up = B => Object.getPrototypeOf(B), get = (B, k) => Object.getOwnPropertyDescriptor(up(B), k).get.call(B);

export const RIDER = {
  get mounted() { return !this.aloft && get(this, 'mounted'); },
  reset(p) { this.aloft = null; up(this).reset.call(this, p); },
  /** in the saddle the dragon takes most of a blow, and all of it leaves a mark on him. A blow in a scene of the heroes reaches both */
  damage(d, post, o) {
    const F = this.g.task, was = this.hp; if (this.aloft) { const f = this.floor; this.floor = true; up(this).damage.call(this, d * T().ride.dmg, post, o); this.floor = f; return; }
    if (!this.mounted || !this.hittable || !F?.wound) return up(this).damage.call(this, d, post, o); if (this.st === 'felled') return up(this).damage.call(this, d * T().down.dmg, 0, o);
    up(this).damage.call(this, this.st === 'scene' ? d : d * T().share, post, o); if (this.hp < was && !this.dead) F.wound(d);
  },
  /** blows land on the dragon's neck, chest and legs while he carries his rider */
  hitPoint(from) { if (!this.mounted || !this.beast || this.beast.mnt < .8) return up(this).hitPoint.call(this, from); const L = this.beast.solid(), d = V(from.x - this.pos.x, 0, from.z - this.pos.z).normalize(), k = L[Math.floor(rand(L.length))], p = k.a.clone().lerp(k.b, rand(.1, .8)).addScaledVector(d, k.r); p.y = clamp(p.y, .4, 2.2); return p; },
  /** on Charlie's back he has only the dagger and the storm */
  pick() { if (!this.aloft) return up(this).pick.call(this); const d = this.dist(), c = RIDE.filter(k => { const r = this.C.attacks[k].range; return k !== this.last[0] && d >= r[0] && d <= r[1]; }); return c[Math.floor(Math.random() * c.length)] || 'step'; },
  /** there is no wall up there: thrown past the wing, he steps through the lightning and is back */
  crash() { this.aloft ? this.brink() : up(this).crash.call(this); },
};

export class Flight {
  constructor(g) { this.g = g; this.label = 'Charlie'; this.max = T().hp; this.hp = this.max; this.ph = null; this.t = 0; this.left = 0; this.gust = 0; this.rides = 0; this.done = {}; }
  get B() { return this.g.boss; }
  get aloft() { return !!this.B.aloft; }
  /** the bar only means something once the dragon is there */
  get idle() { return !this.B.ridden || this.B.dead; }
  get k() { return this.ph ? clamp(this.left / T().ride.time) : clamp(this.hp / this.max); }
  get state() { return this.ph ? 'run' : this.B.st === 'felled' ? 'close' : 'wing'; }
  get text() { return this.ph ? 'Nas costas dele' : this.B.st === 'felled' ? 'Ele caiu' : 'Golpeie o dragão'; }
  get staged() { return this.ph === 'climb' || this.ph === 'fall' || !!this.hung; }
  get prompt() { if (this.hung) return 'light|Subir'; const B = this.B; return B.st === 'felled' && !this.g.cine && B.dist() < this.reach ? 'heavy|Montar em Charlie' : ''; }
  get reach() { return 6.5; }
  hit() { }
  wound(d) { this.hp = Math.max(0, this.hp - d); }
  once(k, at, fn) { if (this.t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }

  step(dt) {
    const g = this.g, B = this.B; if (g.over || B.dead) return; if (this.ph) { this.t += dt; return this[this.ph](dt); }
    if (B.st === 'felled') { B.yaw = B.beast.yaw; if (!g.cine && B.t > T().down.time) this.rise(); return; }
    if (this.hp <= 0 && B.ridden && B.mounted && B.beast.mnt >= 1 && !B.inv && !g.cine && ['idle', 'attack', 'recoil'].includes(B.st)) this.fell();
  }
  /** the wings give way */
  fell() {
    const g = this.g, B = this.B, f = g.fx, first = !this.down; B.cut(); g.clearHazards(); B.vel.set(0, 0, 0); B.set('felled', 'felled'); B.execReady = true; B.fig.u.uFace.value = 2; const p = B.pos.clone();
    g.hud.hint(first ? 'Charlie caiu. Monte nele' : 'Charlie caiu', GOLD); g.audio.roar(); g.audio.boom(1.3); g.audio.break_(); g.hitstop(.16); g.slow(.35, .5); g.shake(.8); g.impact(1, '#fff0d8', p.clone().setY(1)); g.input.rumble(1, .7, 380); f.crack(p, 5, 7); f.dustRing(p, 5); f.puff(p, '#d9c8a6', 22, 2, 7, .6, 1.1); f.chunks(p, 26, 11, '#c9b28c'); f.ring('#ffe0a0', p, .5, 8, .5, { w: .2 }); this.down = 1;
  }
  /** nobody climbed: he is up again, less hurt than before */
  rise() { const g = this.g, B = this.B; this.down = 0; this.harden(T().back); B.execReady = false; B.fig.u.uFace.value = 0; g.audio.roar(); g.hud.call('Charlie se levanta', '#d9cfc4', 1); g.fx.dustRing(B.pos, 4); B.recover(.5); }
  /** he learns: each fall takes more than the last */
  harden(k) { this.max = Math.min(T().hp * 2, this.max * T().more); this.hp = this.max * k; }

  /** the hero answers the prompt. false: an ordinary execution */
  exec() {
    const g = this.g, B = this.B, P = g.player, D = B.beast; if (B.st !== 'felled') return false; g.clearHazards(); g.duel.shut(); g.combo.t = 9; g.cine = true; g.hud.cine(true); g.input.flush(); this.ph = 'climb'; this.t = 0; this.done = {}; this.left = T().ride.time; this.beaten = 0; this.down = 0; this.rides++;
    B.execReady = false; B.posture = 0; B.queue = []; this.from = P.pos.clone(); this.bf = B.pos.clone(); P.pending = null; P.combo = 0; P.vel.set(0, 0, 0); P.set('ult'); P.an.play(P.clips.chase); P.fig.ghost(P.pal.a, .4); g.audio.dodge(1); g.fx.dustRing(P.pos, 2);
    const y = D.yaw, c = D.deck(V()); B.aloft = { c, s: 1, yaw: y, roll: 0 }; this.c0 = c.clone(); this.fwd = yawDir(y); B.seize('scene', 'hop'); return true;
  }
  /** everything that belongs to the tower goes down (or comes back up) together */
  sink(y) { const g = this.g, A = g.arena.scene.position, a = this.g.time * .16, r = clamp(-y / T().high) * 16; A.set(Math.sin(a) * r, y, Math.cos(a) * r); G.uShift.value = y; for (const p of this.stones || []) p.m.visible = y > -1 && p.up; }
  climb(dt) {
    const g = this.g, B = this.B, P = g.player, A = B.aloft, t = this.t, f = g.fx, d = this.fwd, grow = smooth(.75, 1.9, t); if (!this.stones) { this.stones = g.ruins.list || []; g.ruins.list = []; }
    A.s = lerp(1, T().size, grow); A.c.lerpVectors(this.c0, V(), smooth(.7, 2.0, t)); this.sink(-T().high * smooth(.8, 3.0, t) ** 1.4); const gap = lerp(.55, 2.2, grow), y = A.c.y, h = smooth(0, .55, t);
    P.st = 'ult'; P.inv = 1; P.pos.lerpVectors(this.from, A.c.clone().addScaledVector(d, -gap), h).setY(0); P.alt = lerp(0, y, h) + Math.sin(h * Math.PI) * 1.7; P.yaw = Math.atan2(d.x, d.z); B.pos.lerpVectors(this.bf, A.c.clone().addScaledVector(d, gap), h).setY(0); B.alt = lerp(0, y, h) + Math.sin(h * Math.PI) * .8; B.yaw = P.yaw + Math.PI; B.vel.set(0, 0, 0);
    this.once('on', .55, () => { g.audio.punch(); g.shake(.2); P.an.stop(.25); B.an.stop(.25); B.fig.u.uFace.value = 0; }); this.once('grow', .78, () => { const q = A.c.clone(); f.clear(); g.audio.roar(); g.audio.boom(1.2); g.shake(.9); g.impact(1, B.pal.hot, q); g.arena.thunder(1); for (let i = 0; i < 6; i++) f.bolt(q.clone().add(V(rand(-5, 5), 15, rand(-5, 5))), q.clone().add(V(rand(-1, 1), 0, rand(-1, 1))), i % 2 ? B.pal.a : '#ffffff', .17, .4, 1.3); f.ring(B.pal.a, q, .5, 12, .7, { w: .2 }); f.chunks(q, 20, 10, '#262329'); lights.flash(q.setY(3), B.pal.a, 26, .8, 2.2); g.input.rumble(1, 1, 700); g.hud.call('Charlie assume o tamanho verdadeiro', B.pal.a); });
    if (t > .9) { this.wind(dt, 2.2, 1); g.shake(dt * 1.1); }
    if (t > 3.3) { A.s = T().size; A.c.set(0, 0, 0); this.sink(-T().high); P.alt = B.alt = P.valt = B.valt = 0; g.arenaR = T().ride.r; this.ph = 'ride'; this.t = 0; this.gust = rand(...T().ride.gust); g.cine = false; g.hud.cine(false); g.input.flush(); P.toMove(); P.inv = .6; B.set('idle'); B.an.stop(.3); B.wait = .8; B.sd = 0; g.hud.phaseCard('Acima da tempestade', 'Nas costas de Charlie'); }
  }
  /** air rushing by. k: how much, up: rising instead of flying */
  wind(dt, k = 1, rise) { const g = this.g; if (Math.random() < dt * 34 * k) { const s = V(this.fwd.z, 0, -this.fwd.x), p = V().addScaledVector(s, rand(-16, 16)).addScaledVector(this.fwd, rand(2, 20)).setY(rand(-3, 7)); g.fx.add.emit({ p, v: rise ? V(0, -rand(24, 40), 0) : this.fwd.clone().multiplyScalar(-rand(26, 44)), life: rand(.4, .8), s: rand(.05, .10), s1: .01, d: .1, c: '#dfe6ff', pow: 1.1 }); } }
  ride(dt) {
    const g = this.g, B = this.B, P = g.player, R = T().ride, A = B.aloft; this.sink(-T().high); this.wind(dt); A.roll *= Math.exp(-2 * dt); for (const q of [P, B]) q.pos.y = 0; if (this.hung) return this.hang(dt);
    if (g.cine || g.duel.u || g.duel.c || g.duel.r) return; this.left -= dt; if (B.hp <= 1.5) this.beaten = 1;
    // he leans into a turn and the wind takes whoever does not hold on
    if ((this.gust -= dt) < 0 && this.gust > -R.turn) { if (!this.side) { this.side = Math.random() < .5 ? 1 : -1; g.hud.hint('Charlie vira. Segure firme', '#dfe6ff', 1); g.audio.noise(R.turn, .4, 260, 1500, { Q: .8, a: .5, wet: .3 }); g.audio.tell(1); } const s = V(this.fwd.z, 0, -this.fwd.x).multiplyScalar(this.side), k = smooth(0, -.5, this.gust) * smooth(-R.turn, -R.turn + .4, this.gust); A.roll = lerp(A.roll, this.side * -3.5, 1 - Math.exp(-4 * dt)); for (const [q, m] of [[P, 1], [B, .55]]) if (!['dodge', 'exec', 'riposte', 'air', 'cdash'].includes(q.st)) q.pos.addScaledVector(s, R.pull * m * k * dt); if (Math.random() < dt * 50) { const p = V().addScaledVector(s, -7).add(V(rand(-6, 6), rand(.2, 2.6), rand(-6, 6))); g.fx.add.emit({ p, v: s.clone().multiplyScalar(rand(16, 24)), life: .55, s: .07, c: '#ffffff', pow: 1.2 }); } } else if (this.gust <= -R.turn) { this.gust = rand(...R.gust); this.side = 0; }
    if (this.over_edge(dt)) return;
    if ((this.left <= 0 || this.beaten) && !BUSY.has(B.st) && B.alt < .1 && P.alt < .1 && ['move', 'attack', 'heavy', 'dodge', 'parry', 'charge', 'art', 'hurt', 'fall'].includes(P.st)) this.shake();
  }
  /** pushed against the edge for a moment too long, by the wind, a blow or his own feet, the hero goes over it */
  over_edge(dt) {
    const g = this.g, B = this.B, P = g.player, r = Math.hypot(P.pos.x, P.pos.z), o = V(P.pos.x, 0, P.pos.z).normalize(), s = this.side ? V(this.fwd.z, 0, -this.fwd.x).multiplyScalar(this.side).dot(o) : 0; if (this.gripT > 0) this.gripT -= dt;
    const push = r < g.arenaR - .62 ? 0 : (s > .35 && this.gust < 0 ? 1 : 0) + (P.wish.dot(o) > .5 ? .8 : 0) + (['hurt', 'fall'].includes(P.st) ? 1.6 : 0); this.lean = Math.max(0, (this.lean || 0) + dt * (push || -2)); if (this.lean < T().hang.grip || this.gripT > 0 || !['move', 'hurt', 'fall', 'attack', 'parry', 'charge'].includes(P.st) || !['idle', 'attack', 'recoil'].includes(B.st) || B.alt > .1 || P.alt > .1) return false;
    const E = this.rim(o); this.lean = 0; this.hung = { t: 0, k: 0, o: E.o, r: E.r, y: E.y, next: T().hang.stomp[0] + Math.max(0, E.r - 6) * .12, feet: 0 }; g.arenaR = E.r + 2; g.duel.shut(); g.clearHazards(); B.cut(); P.pending = null; P.combo = 0; P.vel.set(0, 0, 0); P.set('ult'); P.an.play(P.clips.cling); P.fig.u.uFace.value = 2; g.input.flush(); B.seize('scene', 'hop'); B.an.stop(.3); g.hud.hint('Pela beirada. Suba antes que ele chegue', '#ffcf8a'); g.audio.noise(.7, .4, 300, 1500, { Q: 1, a: .2 }); g.audio.hurt(); g.shake(.4); g.input.rumble(.8, .5, 260); return true;
  }
  /** where his back really ends near direction o: the nearest place with nothing under it. Returns the direction, the distance and the height of the last solid point */
  rim(o) {
    const G_ = this.B.beast.group, ray = this.ray ||= new Raycaster(), a0 = Math.atan2(o.x, o.z), down = V(0, -1, 0); let best = null; G_.updateMatrixWorld(true); G_.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingSphere(); m.geometry.boundingBox = null; } });
    for (const da of [0, .3, -.3, .6, -.6, .9, -.9, 1.2, -1.2]) { const d = yawDir(a0 + da); let y = 0, r = 4.4; for (; r < 11; r += .3) { ray.set(d.clone().multiplyScalar(r).setY(5), down); const h = ray.intersectObject(G_, true).find(q => q.point.y > y - .8 && q.point.y < y + .8); if (!h) break; y = h.point.y; } const s = r + Math.abs(da) * 1.2; if (!best || s < best.s) best = { s, o: d, r: r - .25, y }; }
    return best;
  }
  /** holding on by the fingers while the boss walks over to step on them */
  hang(dt) {
    const g = this.g, B = this.B, P = g.player, H = this.hung, N = T().hang, f = g.fx, edge = H.o.clone().multiplyScalar(H.r).setY(H.y), t = H.t += dt; this.left -= dt; B.aloft.roll *= Math.exp(-2 * dt); P.st = 'ult'; P.inv = .3; P.vel.set(0, 0, 0); P.pos.lerp(edge.clone().addScaledVector(H.o, .32).setY(0), 1 - Math.exp(-9 * dt)); P.alt = lerp(P.alt, H.y - 1.98 + .55 * H.k, 1 - Math.exp(-12 * dt)); P.yaw = Math.atan2(-H.o.x, -H.o.z); this.wind(dt, 1.6);
    for (const a of ['light', 'heavy', 'grab', 'dodge', 'parry']) if (g.input.buffered(a, .12)) { g.input.consume(a); H.k += N.tap / (g.diff.dmg > 1 ? 1.15 : 1); P.shakeT = .06; g.audio.noise(.06, .14, 900, 1600); f.sparks(edge.clone(), '#dfe6ff', 3, 3); } H.k = clamp(H.k - N.slip * dt); P.hold = H.k;
    const spot = edge.clone().addScaledVector(H.o, -.8).setY(0), d = spot.clone().sub(B.pos).setY(0), l = d.length(), left = H.next - t; B.yaw = Math.atan2(d.x + H.o.x, d.z + H.o.z); if (!H.step) B.vel.copy(d.normalize()).multiplyScalar(Math.min(l * 6, Math.max(2.4, l / Math.max(.15, left - .7)))); else { B.vel.set(0, 0, 0); B.pos.lerp(spot, 1 - Math.exp(-10 * dt)); }
    B.alt = H.y * clamp((Math.hypot(B.pos.x, B.pos.z) - 3.5) / (H.r - 4)); B.valt = 0;
    if (!H.step && left < .56) { H.step = 1; B.an.play(B.C.clips.talon, { t: .5 }); g.audio.tell(1); f.ring('#ff2a3c', edge, 1.5, .3, .5, { w: .2 }); }
    if (H.k >= 1) { this.off(); this.gripT = 2.5; P.alt = 0; P.pos.copy(H.o).multiplyScalar(g.arenaR - 1.7); if (B.pos.length() > g.arenaR - .7) B.pos.setLength(g.arenaR - .7); P.toMove(); P.inv = 1; P.fig.u.uFace.value = 0; P.fig.ghost(P.pal.a, .4); g.audio.dodge(1); f.dustRing(P.pos, 1.6); const near = B.pos.distanceTo(P.pos) < 3; B.set('recoil', 'recoil'); B.vel.copy(H.o).multiplyScalar(near ? -9 : -1); if (near) B.posture = Math.min(99, B.posture + N.posture); g.hud.call(near ? 'Suba, e ele perde o equilíbrio' : 'De pé outra vez', P.pal.a, 1); g.input.flush(); return; }
    if (t >= H.next) { H.step = 0; H.feet++; H.next = t + N.stomp[1]; H.k = Math.max(0, H.k - .4); P.damage(Math.min(Math.max(0, P.hp - 1), N.dmg * g.diff.dmg), true); P.shakeT = .2; f.chunks(edge.clone(), 14, 8, '#c9b28c'); f.ring('#ffffff', edge, .2, 2.6, .3, { w: .2 }); g.audio.boom(.8); g.audio.hurt(); g.shake(.6); g.hitstop(.06); g.input.rumble(1, .6, 240); if (H.feet >= 2) { this.off(); this.lost = 1; this.shake(); } }
  }
  off() { this.hung = null; this.g.player.hold = 0; this.g.arenaR = T().ride.r; this.B.alt = this.B.valt = 0; }
  /** he has had enough of both of them */
  shake() {
    const g = this.g, B = this.B, P = g.player; this.ph = 'fall'; this.t = 0; this.done = {}; g.duel.shut(); g.clearHazards(); g.cine = true; g.hud.cine(true); g.input.flush(); P.pending = null; P.vel.set(0, 0, 0); g.fx.clear(); P.set('ult'); P.an.play(P.clips.plunge); B.seize('scene', 'air'); B.fig.u.uFace.value = 2; g.audio.roar(); g.shake(.8); g.hud.call(this.beaten ? 'Charlie cai com o cavaleiro' : this.lost ? 'Sua mão escorrega' : 'Charlie joga você longe', GOLD); this.lost = 0;
  }
  fall(dt) {
    const g = this.g, B = this.B, P = g.player, t = this.t, A = B.aloft, u = smooth(.25, 1.6, t);
    if (A) { A.roll = 190 * smooth(0, 1.1, t); A.c.copy(this.fwd).multiplyScalar(26 * smooth(.3, 1.5, t)).setY(-7 * smooth(.1, .8, t) + 16 * smooth(.8, 1.6, t)); A.s = lerp(T().size, 1, smooth(.4, 1.6, t)); this.sink(-T().high * (1 - u)); if (t < 1.65) { this.wind(dt, 3, 0); P.inv = 1; P.alt = 10 * smooth(.1, 1.4, t); B.alt = P.alt * .92; B.vel.set(0, 0, 0); g.shake(dt * 1.2); return; } }
    this.once('down', 1.65, () => { B.aloft = null; this.level(); P.alt = 10; P.valt = -12; P.plunge(1); B.set('air', 'air'); B.alt = 9; B.valt = -12; B.hang = 0; });
    if (P.alt > 0 || B.alt > 0 || t < 2.1) return; this.ph = null; g.cine = false; g.hud.cine(false); g.input.flush(); this.harden(1); B.fig.u.uFace.value = 0; P.inv = Math.max(P.inv, .8); if (this.beaten && !B.lastHold(0)) B.yield();
  }
  /** the terrace is a floor again */
  level() { const g = this.g; g.arena.scene.position.set(0, 0, 0); G.uShift.value = 0; g.arenaR = g.arena.R || ARENA_R; if (this.stones) { g.ruins.list = this.stones; this.stones.forEach(p => { p.m.visible = p.up; }); this.stones = null; } }
  dispose() { this.hung = null; this.level(); this.B.aloft = null; }

  cam() {
    if (this.hung) { const o = this.hung.o, s = V(o.z, 0, -o.x), H = this.hung, e = o.clone().multiplyScalar(H.r).setY(H.y); return { pos: e.clone().addScaledVector(o, 3.1).addScaledVector(s, 2.6).setY(H.y + .5), look: e.clone().addScaledVector(o, -.3).setY(H.y - .25), fov: 56, kp: 7 }; }
    const P = this.g.player, B = this.B, d = this.fwd, s = V(d.z, 0, -d.x), t = this.t;
    if (this.ph === 'climb') { const A = B.aloft, k = smooth(.7, 2.4, t); return { pos: A.c.clone().addScaledVector(d, -lerp(4.2, 7.6, k)).addScaledVector(s, lerp(3.8, 8.5, k) * (1 - .55 * smooth(2.3, 3.3, t))).setY(A.c.y + lerp(1.2, 4.4, k) - 1.6 * smooth(2.3, 3.3, t)), look: A.c.clone().addScaledVector(d, 1.2 * k).setY(A.c.y + 1), fov: 54, kp: t < .1 ? 14 : 7 }; }
    if (t > 1.65) return null; const m = P.pos.clone().lerp(B.pos, .4); return { pos: m.clone().addScaledVector(d, -7).addScaledVector(s, 3).setY(P.alt + 3.2), look: m.setY(P.alt + .3), fov: 60, kp: 9 };
  }
}
