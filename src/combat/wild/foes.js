// What walks the open world. A Pack is a Squad (combat/squad.js) without a fixed cast: figures are made the first time their kind is needed and kept, groups wake when the heroes come near and go back when they leave,
// and each enemy has a prey of its own, which may be any of the three. While an enemy whose prey is a partner takes its step, Game.player is that partner: everything Boss does then reads and strikes him (allies.js answers to the same names).
//   Feral     laid over Member (squad.js): prey, lurking, walking on uneven ground
//   KINDS     the attacks each kind is sent with, what it is worth and what it leaves
import { V, clamp, rand, pick, turnTo, wrap, yawDir } from '../../core/math.js'; import { recruit, Squad } from '../squad.js'; import { lights } from '../../vfx/vfx.js';
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), PIKE = [['thrust', 4.0, 3], ['sweep', 3.5, 3], ['chop', 2.9, 2], ['ram', 6.4, 2]];
/** tint: colour of the body and how much of it. mist: what comes off it. drop: [material, chance, how many] */
export const KINDS = {
  w_wraith: { body: 'thrall', tint: [.05, .035, .10, .96], mist: '#6a4ad8', souls: 22, moves: [['swing', 2.9, 3], ['jab', 3.1, 2], ['ram', 5.6, 2], ['slam', 2.6, 1]], rush: 'ram', drop: [['steel', .30, 1], ['bone', .20, 1]] },
  w_hollow: { body: 'cultist', mist: '#3ce0a0', souls: 38, moves: [['strings', 2.8, 3], ['lunge', 6, 2], ['fang', 2.6, 1]], rush: 'lunge', drop: [['steel', .4, 1], ['bone', .3, 1]] },
  w_rime: { body: 'trooper', tint: [.62, .84, 1.05, .35], mist: '#bfeaff', souls: 34, moves: [['thrust', 3.8, 3], ['sweep', 3.3, 3], ['chop', 2.7, 2], ['ram', 6.4, 2]], rush: 'ram', drop: [['frost', .30, 1], ['steel', .35, 1]] },
  w_frozen: { body: 'soldier', tint: [.42, .74, 1.10, .82], mist: '#9fe4ff', souls: 48, moves: PIKE, rush: 'ram', drop: [['frost', .5, 1], ['steel', .4, 1]] },
  w_fiend: { body: 'soldier', tint: [.80, .13, .07, .86], mist: '#ff5a1c', souls: 58, moves: PIKE, rush: 'ram', drop: [['horn', .5, 1], ['steel', .4, 1]] },
  w_butcher: { body: 'headsman', tint: [.72, .16, .10, .5], mist: '#ff5a1c', souls: 160, moves: [['held', 2.8, 2], ['exhale', 4.5, 2], ['surge', 2.6, 2]], rush: 'held', drop: [['horn', 1, 2], ['steel', 1, 2]] },
  w_demon: { body: 'claw', tint: [.55, .05, .09, .8], mist: '#ff2a4a', souls: 120, moves: [['rake', 2.9, 3], ['frenzy', 2.9, 2], ['slam', 2.8, 1], ['pounce', 7, 2]], rush: 'pounce', drop: [['horn', .7, 1], ['bone', .5, 1]] },
  w_lord: { body: 'royal', tint: [.46, .10, .62, .8], mist: '#ff3a6a', great: 1, souls: 2000, moves: [['combo', 2.8, 3], ['lunge', 5.5, 2], ['step', 3.6, 3]], rush: 'lunge', drop: [['amber', 1, 3], ['horn', 1, 4]] },
  // the ones who roam: one of each, stronger than anything round them, with something nobody else has
  w_keeper: { body: 'headsman', tint: [.92, .74, .38, .42], mist: '#ffd27a', great: 1, souls: 700, moves: [['held', 2.8, 2], ['exhale', 4.5, 2], ['surge', 2.6, 2]], rush: 'held', drop: [['amber', 1, 2], ['steel', 1, 4]] },
  w_knight: { body: 'royal', tint: [.50, .78, 1.12, .55], mist: '#c8f0ff', great: 1, souls: 800, moves: [['combo', 2.8, 3], ['lunge', 5.5, 2], ['step', 3.6, 2]], rush: 'lunge', drop: [['amber', 1, 1], ['frost', 1, 4]] },
  w_antler: { body: 'claw', mist: '#ff5a3a', great: 1, souls: 750, moves: [['rake', 2.9, 3], ['frenzy', 2.9, 2], ['slam', 2.8, 2], ['pounce', 7, 2]], rush: 'pounce', drop: [['amber', 1, 1], ['bone', 1, 5]] },
};
const Feral = {
  /** who it is after: the one played, or a partner */
  get mark() { const X = this.prey, P = this.g.player; return X && X !== P && X.hp > 0 && X.st !== 'down' && !X.gone ? X : P; },
  parried(h, who) { this.sq0.parried.call(this, h); if (who?.ally && this.g.boss === this) this.sq.dwell = 1; },
  /** what the hero put on his blade stays on whoever it touches */
  damage(d, post, o) { if (this.dead) return; this.sq.task.brew?.mark(this); this.sq0.damage.call(this, d, post, o); },
  handPos(h, o = V()) { return this.fig.w && h.hand !== 'L' && !h.foot ? this.sq0.handPos.call(this, h, o) : this.rig.world(h.foot ? 'ftR' : h.hand === 'L' ? 'haL' : 'haR', o); },
  step(dt) {
    if (this.burnT > 0 && !this.dead) { this.burnT -= dt; this.hp = Math.max(1, this.hp - this.maxHp * .025 * dt); if (Math.random() < dt * 24) this.g.fx.add.emit({ p: V(this.pos.x + rand(-.3, .3), this.lift + this.alt + rand(.2, 1.5), this.pos.z + rand(-.3, .3)), v: V(0, rand(.8, 1.8), 0), life: .4, s: .1, s1: .01, c: '#ff8a2a', pow: 1.8 }); }
    if (this.stepped) return; const g = this.g, P = g.player, X = this.mark, p = this.pos, x = p.x, z = p.z; g.player = X; try { this.sq0.step.call(this, dt); } finally { g.player = P; } if (!this.out) this.ground(dt, x, z);
    if (!this.dead && !this.out && this.K.mist && Math.random() < dt * (this.K.great ? 22 : 7)) g.fx.add.emit({ p: V(p.x + rand(-.35, .35), this.lift + this.alt + rand(.3, 1.7), p.z + rand(-.35, .35)), v: V(rand(-.2, .2), rand(.3, .9), rand(-.2, .2)), life: rand(.5, 1.1), s: rand(.05, .12), s1: .01, c: this.K.mist, pow: 1.6 });
  },
  /** feet on the ground: not through walls, not up a cliff, not off a ledge by its own will. Thrown over one, it falls */
  ground(dt, x, z) {
    const A = this.g.arena, T = A.tr, p = this.pos, h0 = this.gh ?? T.height(x, z); T.push(p, .45, h0 + this.alt); let h = T.height(p.x, p.z); const free = this.airborne || this.alt > .05 || this.st === 'blown', d = Math.hypot(p.x - x, p.z - z);
    if (h - h0 > Math.max(.35, d * 1.5) + this.alt || !free && h0 - h > Math.max(.6, d * 1.9)) { p.x = x; p.z = z; h = T.height(x, z); this.side *= -1; if (this.st === 'blown' && this.alt < 1.4) this.vel.multiplyScalar(-.2); } else if (free && h0 - h > .02) this.alt += h0 - h;
    this.gh = h; this.lift = h - T.h; if (h < -12 || this.lift + this.alt < -46) { this.hp = 0; this.doomed = true; this.perish(); }
  },
  roam(dt) {
    const g = this.g, S = this.sq, P = g.player.pos, go = (x, z, v, k = 6) => { const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz) || 1; if (this.chillT > 0) v *= .45; this.vel.lerp(V(dx / d * v, 0, dz / d * v), 1 - Math.exp(-k * dt)); return d; };
    /* the frost slows it; the horn calls it away */ if (this.chillT > 0) { if (this.st !== 'attack') this.chillT -= dt; }
    if (this.lureT > 0 && !g.cine) { this.lureT -= dt; S.yieldToken(this); const d = go(this.lureP.x, this.lureP.z, 4.5); if (d < 1.2) this.vel.set(0, 0, 0); if (this.vel.lengthSq() > .1) this.yaw = turnTo(this.yaw, Math.atan2(this.vel.x, this.vel.z), 8 * dt); return; }
    if (this.st === 'hunt') return this.lurk(dt, go); if (g.over || g.cine || S.quiet) { this.vel.multiplyScalar(Math.exp(-6 * dt)); this.yaw = turnTo(this.yaw, this.toPlayer(), 4 * dt); return; }
    this.yaw = turnTo(this.yaw, this.toPlayer(), 7 * dt); const d = near(this.pos, P), mine = this.lic, R = mine ? this.next?.from ?? 2.6 : this.ring, a = Math.atan2(this.pos.x - P.x, this.pos.z - P.z) + this.side * (mine ? .10 : .30), far = d > 9 ? 6.4 : mine ? 4.4 : clamp(Math.abs(d - R) * 1.6, 1.0, 3.8); go(P.x + Math.sin(a) * R, P.z + Math.cos(a) * R, far, 7); if (Math.random() < dt * .25) this.side *= -1;
    if (mine && this.next && this.t > .25 && d < this.next.from + .9 && d > this.next.from - 2.2) { const k = this.next.id; this.next = null; this.start(k); } else if (mine && this.next && this.t > 3) { const r = this.K.rush; this.next = { id: r, from: 6 }; if (d < 9) { this.next = null; this.start(r); } else if (this.t > 6) S.yieldToken(this); }
  },
  /** nobody near: it stands, turns, walks a little round the place it belongs to */
  lurk(dt, go) {
    const H = this.home, p = this.pos; if (!H) return; if ((this.idleT = (this.idleT ?? rand(1, 4)) - dt) < 0) { this.idleT = rand(3, 7); const a = rand(6.28), r = rand(0, 5); this.spot = Math.random() < .55 ? V(H.x + Math.sin(a) * r, 0, H.z + Math.cos(a) * r) : null; } const w = near(p, H) > 9 ? H : this.spot;
    if (w && near(p, w) > .6) { go(w.x, w.z, w === H ? 4.5 : 1.3, 4); if (this.vel.lengthSq() > .1) this.yaw = turnTo(this.yaw, Math.atan2(this.vel.x, this.vel.z), 5 * dt); } else this.vel.multiplyScalar(Math.exp(-6 * dt)); this.hp = Math.min(this.maxHp, this.hp + this.maxHp * .12 * dt); this.hpGhost = this.hp;
  },
  keep() { }, tumble() { this.loose = null; if (this.sh) this.sh.visible = false; },
};
export class Pack extends Squad {
  constructor(task) { super(task.g, 0, {}, []); this.task = task; this.on.down = B => this.fell(B); this.groups = []; this.restP = 1; this.restA = 1; this.eyeT = 0; this.wild = task.g.wildPool ||= {}; }
  /** whoever fights now. Those that have not seen anybody are in `all` too, but nothing aims at them */
  get live() { return this.all.filter(B => !B.out && !B.dead && !B.doomed && B.st !== 'hunt'); }
  /** one enemy of this kind on the ground, at a place of the zone */
  put(kind, at, o = {}) {
    const g = this.g, L = this.wild[kind] ||= [], K = KINDS[kind]; let B = L.find(b => b.out && !this.all.includes(b)) || this.all.find(b => b.id === kind && b.out && !b.busy);
    if (!B) { const src = g.figs[K.body], Boss = Object.getPrototypeOf(this.lead).constructor, f = new src.constructor(src.D); B = recruit(new Boss(g, f, kind)); B.sq0 = { step: B.step, parried: B.parried, handPos: B.handPos, damage: B.damage }; Object.defineProperties(B, Object.getOwnPropertyDescriptors(Feral)); B.K = K; if (K.tint) f.u.uTint.value.set(...K.tint); L.push(B); }
    const k = o.mul || 1; B.T.phaseHp = [Math.round(B.C.tune.phaseHp[0] * k)]; B.enlist(this, at, o.yaw ?? rand(6.28)); B.gone = false; B.home = at.clone(); B.prey = null; B.lic = 0; B.gh = null; B.chillT = B.burnT = B.lureT = 0; B.group = o.group || null; B.busy = 1; B.idleT = null; B.spot = null; B.lift = g.arena.y(at.x, at.z); B.st = o.awake ? 'idle' : 'hunt'; B.t = 0; if (!this.all.includes(B)) this.all.push(B);
    if (o.awake) this.rise(B); return B;
  }
  /** it comes out of the ground, or out of the dark */
  rise(B) { const g = this.g, p = B.pos.clone().setY(B.lift + .4); g.fx.puff(p, '#1a1420', 12, 1.3, 3, 1, .8); g.fx.ring(B.K.mist, p.setY(B.lift + .05), .3, 2.6, .4, { w: .2 }); lights.flash(p.setY(B.lift + 1), B.K.mist, 8, .4, 1); g.audio.vanish(); }
  away(B) { B.out = true; B.busy = 0; B.lic = 0; B.fig.group.visible = false; if (this.g.boss === B) this.g.boss = this.lead; this.all.splice(this.all.indexOf(B), 1); }
  clear() { for (const B of this.all.slice()) this.away(B); this.groups.length = 0; }
  fell(B) { const g = this.g; B.lic = 0; this.task.reap(B); const G = B.group; if (G && !this.all.some(x => x.group === G && !x.dead && !x.out)) { G.st = 'clear'; this.task.cleared(G); } else if (G) this.wake(G); g.audio.noise(.5, .2, 900, 120, { Q: .8, wet: .5 }); }
  wake(G) { if (G.st === 'fight') return; G.st = 'fight'; for (const B of this.all) if (B.group === G && B.st === 'hunt') { B.st = 'idle'; B.t = 0; } }
  yieldToken(B) { if (!B.lic) return; if (B.lic === 1) this.restP = rand(...B.T.gap[0]); else this.restA = rand(.5, 1.3); B.lic = 0; }
  aim(B) { if (this.g.boss === B || B.out) return; super.aim(B); const h = this.g.hud; if (this.shown !== B.id) { this.shown = B.id; h.boss(B.id, B.T); } }
  /** who each of them goes for: mostly the nearest, never all on one man */
  share(dt) {
    if ((this.eyeT -= dt) > 0) return; this.eyeT = .7; const P = this.g.player, M = [P, ...this.task.standing], n = new Map(M.map(m => [m, 0])), L = this.live; for (const B of L) if (n.has(B.prey)) n.set(B.prey, n.get(B.prey) + 1);
    for (const B of L) { if (B.lic || B.st !== 'idle') continue; const c = m => near(B.pos, m.pos) + 3.2 * (n.get(m) - (B.prey === m ? 1 : 0)) - (m === P && B === this.g.boss ? 3 : 0) - (m === B.prey ? 1 : 0), w = M.reduce((a, b) => c(b) < c(a) ? b : a); if (w !== B.prey) { if (n.has(B.prey)) n.set(B.prey, n.get(B.prey) - 1); n.set(w, n.get(w) + 1); B.prey = w; } }
  }
  /** one strikes at the hero at a time (two when they are many), one more at the partners */
  send_(dt) {
    const g = this.g, P = g.player, L = this.live; if (g.over || g.cine || this.quiet) return; const fast = ['charge', 'aim', 'cast', 'beam', 'drink'].includes(P.st) ? 2.5 : 1; this.restP -= dt * fast; this.restA -= dt; const nP = L.filter(B => B.lic === 1).length, nA = L.filter(B => B.lic === 2).length;
    for (const [mine, n, max, rest] of [[1, nP, L.length > 5 || g.diff.dmg > 1 && L.length > 3 ? 2 : 1, this.restP], [0, nA, 1, this.restA]]) { if (n >= max || rest > 0) continue; const C = L.filter(B => !B.lic && B.st === 'idle' && B.t > .3 && (B.mark === P) === !!mine && near(B.pos, B.mark.pos) < 14); if (!C.length) continue; const c = B => near(B.pos, B.mark.pos) + (B === this.last ? 2.5 : 0) + rand(0, 1.5), B = C.reduce((a, b) => c(b) < c(a) ? b : a), m = pick(B.K.moves.flatMap(q => Array(q[2]).fill(q))); this.last = B; B.lic = mine ? 1 : 2; B.next = { id: m[0], from: m[1] }; B.t = Math.min(B.t, .5); if (mine) this.restP = .5; else this.restA = .5; }
  }
  step(dt) {
    this.token = null; for (const B of this.all) if (B.lic && (B.dead || B.doomed || B.st === 'hunt' || !['idle', 'attack'].includes(B.st))) this.yieldToken(B); super.step(dt); this.share(dt); this.send_(dt);
    for (const B of this.all.slice()) if (B.out && B.dead) { B.fig.u.uDissolve.value = 0; this.away(B); } const g = this.g; if (g.boss !== this.lead && !this.live.length && !g.duel.u && !g.duel.c && !g.duel.r && ['move', 'dodge', 'dead'].includes(g.player.st)) g.boss = this.lead;
  }
  /** what a partner can go for */
  get targets() { return this.live; }
  dispose() { this.clear(); this.pin.visible = false; if (this.g.bossId === this.lead.id) this.g.boss = this.lead; }
}
export { wrap, yawDir, near };
