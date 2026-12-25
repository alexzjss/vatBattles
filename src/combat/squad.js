// Several opponents at once. Everything the hero does goes to g.boss, so a squad is a set of ordinary Boss objects and g.boss is simply the one he is facing: aim() changes who that is.
// recruit(boss) turns a Boss into a member: no phases, no execution, a shield that light blows do not pass, and an end of its own. Any later battle can use this file; the numbers come from the entry's `tune`.
//   Squad.step(dt)  steps the members Game does not (Game steps and renders g.boss)      token: only the member that holds it may attack
//   sweep()         the same blow also reaches whoever stands beside the target           on: { down(member), hit(member) }
import * as THREE from 'three'; import { V, clamp, rand, pick, turnTo, wrap, yawDir } from '../core/math.js'; import { lights } from '../vfx/vfx.js'; import { REACT } from './reactions.js'; import { celEnv, prep } from '../render/cel.js'; import { prop } from '../characters/props.js';
const BLUE = '#5aa0ff', near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const Member = {
  get stage() { return 0; },
  /** the shield is up: only between attacks, and only to the front */
  get guarded() { return this.shield && this.st === 'idle' && this.t > .12; },
  covers(p) { return Math.abs(wrap(Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.yaw)) < 1.25; },
  enlist(squad, at, yaw = 0) { this.reset(0); this.stepped = false; this.sq = squad; this.doomed = false; this.out = false; this.shield = !!this.C.shield; this.goal = null; this.pos.copy(at); this.yaw = yaw; this.wait = 99; this.ring = rand(3.9, 5.2); this.side = pick([-1, 1]); this.loose = null; if (this.sh) this.sh.visible = this.shield; this.fig.group.visible = true; for (const c of this.fig.cloths) c.ready = false; return this; },
  damage(d, post, { heavy, quiet } = {}) {
    if (this.dead || this.doomed && !this.airborne && this.st !== 'held') return; const g = this.g, P = g.player; this.blocked = false; this.sq.on.hit?.(this);
    if (this.guarded && !quiet && this.covers(P.pos)) { if (heavy) this.disarm(); else { this.blocked = true; const p = this.rig.world('haL'); g.fx.sparks(p, BLUE, 12, 8); g.fx.ring(BLUE, p, .1, .9, .18, { up: true, face: yawDir(this.yaw), w: .3 }); g.audio.guard(); this.shakeT = .06; this.an.impulse(-50); d *= this.T.block; } }
    this.hp = Math.max(this.floor ? 1 : 0, this.hp - d); g.dealt += d; this.fig.flash('#ffffff', heavy ? 1 : .6, heavy ? 10 : 16); if (!this.blocked) { this.shakeT = heavy ? .16 : .08; this.an.impulse(heavy ? -190 : -90, rand(-90, 90), rand(-40, 40)); }
    if (this.hp <= (this.floor ? 1 : 0)) { this.doomed = true; if (!this.floor && !REACT.has(this.st)) this.topple(P.pos, heavy); }
  },
  /** the blow that ends it always throws him */
  topple(from, hard) { const d = this.pos.clone().sub(from).setY(0).normalize(); this.shed(d); const ok = Object.getPrototypeOf(this).react.call(this, 'blast', d, { force: 1, speed: hard ? 17 : 10 }); if (ok === false) return this.perish(); /* too heavy to be thrown: he falls where he stands */ this.valt = hard ? 5 : 3.6; },
  react(kind, dir, o = {}) {
    if (this.blocked) { this.blocked = false; return false; } if (this.doomed && this.st === 'blown') return false; if (kind !== 'poke' && kind !== 'light' && this.shield) this.disarm(1);
    return Object.getPrototypeOf(this).react.call(this, kind, dir, kind === 'launch' || kind === 'break' ? { ...o, force: 1 } : o);
  },
  parried(h) { this.sq.aim(this); this.hp = Math.max(1, this.hp - this.T.parried); const g = this.g; if (g.player.el === 'Lightning') { const p = this.pos; g.fx.bolt(p.clone().setY(10), p.clone().setY(.2), '#8fd0ff', .1, .24, 1); } if (!h.fin) { this.an.impulse(-160, 90); this.vel.multiplyScalar(-.3); return; } this.disarm(1); this.atk = null; this.set('recoil', 'recoil'); this.vel.copy(yawDir(this.yaw)).multiplyScalar(-6); },
  /** a heavy blow tears the shield off his arm */
  disarm(silent) { if (!this.shield) return; const g = this.g; this.shed(g.player.pos.clone().sub(this.pos).setY(0).normalize().negate()); g.audio.break_(); g.shake(.25); if (!silent) { g.hud.call('Escudo quebrado', BLUE, 1); if (this.st === 'idle') { this.set('crumple', 'crumple'); this.vel.copy(yawDir(this.yaw)).multiplyScalar(-6); } } },
  shed(d) { if (!this.shield) return; this.shield = false; const m = this.sh; this.loose = { p: V().setFromMatrixPosition(m.matrix), v: d.clone().multiplyScalar(5).add(V(rand(-2, 2), 5.5, rand(-2, 2))), e: new THREE.Euler(0, this.yaw, 0), t: 0 }; this.g.fx.glass(this.loose.p, { a: BLUE, b: '#1b3f8a', hot: '#e8f2ff', style: 4 }, 14, 7); lights.flash(this.loose.p, BLUE, 8, .25, 1); },
  breakGuard() { this.posture = 0; }, toPhase() { }, kneel() { }, yield() { }, slip() { },
  recover(x) { if (this.doomed) return this.perish(); this.sq.yieldToken(this); Object.getPrototypeOf(this).recover.call(this, x); this.wait = 99; },
  stand(x) { if (this.doomed) return this.perish(); Object.getPrototypeOf(this).stand.call(this, x); },
  land(h) { Object.getPrototypeOf(this).land.call(this, h); if (this.doomed) this.perish(); },
  perish() { if (this.dead) return; this.dead = true; this.atk = null; this.alt = this.valt = 0; this.execReady = false; this.set('dying', this.C.clips.lie ? 'lie' : 'die'); this.sq.yieldToken(this); this.sq.on.down?.(this); },
  handPos(h, o = V()) { return h.hand === 'L' ? this.rig.world('haL', o) : o.set(0, this.fig.w.y1 * .9, 0).applyMatrix4(this.rig.weapon.m); },
  swingFx(h) { const g = this.g, f = g.fx, d = yawDir(this.yaw), p = this.handPos(h).clone(); if (h.s?.type === 'circle') { const q = this.pos.clone().addScaledVector(d, .4); f.crack(q, 2.6, 4, this.pal.a); f.ring(this.pal.a, q, .4, h.s.r * 1.3, .32, { w: .24 }); f.dustRing(q, h.s.r); f.chunks(q, 10, 7); for (let i = 0; i < 5; i++) { const a = i * 1.26; f.bolt(q.clone().setY(.2), q.clone().add(V(Math.sin(a) * h.s.r, .15, Math.cos(a) * h.s.r)), this.pal.a, .05, .2, .5); } g.audio.boom(.6); g.audio.zap(.5); g.shake(.3); return; } g.audio.swing(h.heavy); if (h.hand === 'L') { f.ring(BLUE, p, .2, 1.6, .24, { up: true, face: d, w: .24 }); f.speedLines(p, d.clone().negate(), BLUE, 10); g.audio.punch(); g.shake(.14); } else f.arc(this.pal, this.pos.clone().setY(1.2), this.yaw, h.back ? .1 : -.8, 2.1, .2, h.back ? -1 : 1); lights.flash(p, this.pal.a, 5, .2, .7); },
  step(dt) {
    if (this.stepped) return; this.stepped = true; const g = this.g, B = Object.getPrototypeOf(this); if (this.loose) this.tumble(dt); if (this.out) return;
    if (this.dead) { this.t += dt; this.vel.multiplyScalar(Math.exp(-5 * dt)); this.pos.addScaledVector(this.vel, dt); this.fig.u.uDissolve.value = clamp((this.t - 1.4) / 1.3); if (this.t > 2.8) { this.out = true; this.fig.group.visible = false; } return; }
    if (this.doomed && !this.floor && (this.st === 'idle' || this.st === 'attack' || this.st === 'crumple' && this.t > .5)) return this.topple(g.player.pos);
    if (this.st === 'idle' || this.st === 'enter' || this.st === 'hunt') { this.t += dt; this.alive(dt); this.roam(dt); this.pos.addScaledVector(this.vel, dt); if (this.st !== 'enter') this.keep(); } else B.step.call(this, dt);
  },
  keep() { const r = Math.hypot(this.pos.x, this.pos.z), l = this.g.arenaR - .7; if (r > l) { this.pos.x *= l / r; this.pos.z *= l / r; } },
  /** what he does with his feet while he waits: keeps a ring round the hero, or walks to his goal */
  roam(dt) {
    const g = this.g, P = g.player.pos, go = (x, z, v, k = 6) => { const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz) || 1; this.vel.lerp(V(dx / d * v, 0, dz / d * v), 1 - Math.exp(-k * dt)); return d; };
    if (this.st === 'enter') { const d = go(this.goal.x, this.goal.z, 5.2); this.yaw = turnTo(this.yaw, Math.atan2(this.vel.x, this.vel.z), 9 * dt); if (d < .8) { this.goal = null; this.st = 'idle'; this.t = 0; } return; }
    if (this.st === 'hunt') return this.sq.on.hunt?.(this, dt, go);
    if (g.over || g.cine) { this.vel.multiplyScalar(Math.exp(-6 * dt)); this.yaw = turnTo(this.yaw, this.toPlayer(), 4 * dt); return; }
    this.yaw = turnTo(this.yaw, this.toPlayer(), 7 * dt); const d = near(this.pos, P), mine = this.sq.token === this, R = mine ? this.next?.from ?? 2.6 : this.ring, a = Math.atan2(this.pos.x - P.x, this.pos.z - P.z) + this.side * (mine ? .10 : .30); go(P.x + Math.sin(a) * R, P.z + Math.cos(a) * R, mine ? 4.2 : clamp(Math.abs(d - R) * 1.6, 1.0, 3.8), 7); if (Math.random() < dt * .25) this.side *= -1;
    if (mine && this.next && this.t > .25 && d < this.next.from + .9 && d > this.next.from - 2.2) { const k = this.next.id; this.next = null; this.start(k); } else if (mine && this.next && this.t > 3) { const r = this.C.rush || 'ram'; this.next = { id: r, from: 6 }; if (d < 9) { this.next = null; this.start(r); } }
  },
  tumble(dt) { const L = this.loose; L.t += dt; if (L.p.y > .08 || L.v.y > 0) { L.v.y -= 18 * dt; L.p.addScaledVector(L.v, dt); L.e.x += 9 * dt; L.e.y += 5 * dt; } if (L.p.y <= .08 && L.v.y < 0) { if (L.v.y < -3) { L.v.multiplyScalar(.35); L.v.y = 2.4; this.g.audio.guard(); } else { L.v.set(0, 0, 0); L.p.y = .06; L.e.x = Math.PI / 2; } } if (L.t > 4) { this.loose = null; this.sh.visible = false; } },
  render(dt) { Object.getPrototypeOf(this).render.call(this, dt); this.fig.group.visible = !this.out; this.carry(); },
  /** the shield rides on the forearm and faces wherever the arm pushes it */
  carry() { const m = this.sh; if (!m) return; m.visible = !this.out && (this.shield || !!this.loose); if (!m.visible) return; const k = this.rig.scale, S = V(k, k, k); if (!this.shield) { const L = this.loose; m.matrix.compose(L.p, new THREE.Quaternion().setFromEuler(L.e), S); return; } const h = this.rig.world('haL'), s = this.rig.world('upL'), up = this.rig.world('chest').sub(this.rig.world('hips')).normalize(), n = h.clone().sub(s).normalize().multiplyScalar(.35).add(yawDir(this.yaw + .10)).normalize(), x = V().crossVectors(up, n).normalize(); up.crossVectors(n, x); m.matrix.makeBasis(x, up, n).scale(S).setPosition(h.addScaledVector(n, .115).addScaledVector(up, -.12)); },
};
export function recruit(B) { if (!B.sq0) { Object.defineProperties(B, Object.getOwnPropertyDescriptors(Member)); B.sq0 = 1; if (B.C.shield) { const m = B.sh = new THREE.Mesh(prop(B.C.shield).geo, celEnv()); m.matrixAutoUpdate = false; m.frustumCulled = false; m.layers.enable(2); m.visible = false; B.g.scene.add(m); } } return B; }

export class Squad {
  /** n figures are kept and used again: that is how many can be on the ground at once */
  constructor(g, n, on = {}, own) { this.g = g; this.on = on; this.lead = g.boss; const Boss = Object.getPrototypeOf(g.boss).constructor, fig = g.boss.fig, pool = own || (g.boss.pool ||= [g.boss]); while (pool.length < n) pool.push(new Boss(g, new fig.constructor(fig.D), g.boss.id)); /* own: bosses of different kinds, already made */ this.all = pool.slice(0, n).map(recruit); this.all.forEach(B => { B.sq = this; B.out = true; B.fig.group.visible = false; }); this.token = null; this.rest = 1; this.dwell = 0;
    const k = this.pin = g.boss.pin ||= (() => { const m = new THREE.Mesh(prep(new THREE.ConeGeometry(.13, .24, 4).rotateX(Math.PI).toNonIndexed(), '#ff4a4a', 7), celEnv()); g.scene.add(m); return m; })(); k.visible = false; }
  get live() { return this.all.filter(B => !B.out && !B.dead && !B.doomed); }
  get free() { return this.all.find(B => B.out && !B.loose); }
  /** a member comes in, walking from `from` to `to` */
  send(from, to) { const B = this.free; if (!B) return null; B.enlist(this, from, Math.atan2(to.x - from.x, to.z - from.z)); B.goal = to.clone(); B.st = 'enter'; B.t = 0; return B; }
  aim(B) { if (this.g.boss === B || B.out) return; this.g.boss = B; this.dwell = 0; }
  yieldToken(B) { if (this.token === B) { this.token = null; this.rest = rand(...B.T.gap[0]); } }
  /** where the stick points, or whoever is about to strike: that is the one the hero faces */
  choose(dt) {
    const g = this.g, P = g.player, B = g.boss, D = g.duel; this.dwell += dt; if (D.u || D.c || D.r || D.window || ['exec', 'riposte', 'toss', 'suplex', 'passo', 'cast', 'air', 'chase', 'ult', 'wakaze', 'cdash'].includes(P.st) || P.canAir > 0 && B.airborne || B.st === 'held') return; const gone = B.dead || B.out || B.doomed, L = this.live; if (!L.length || !gone && (this.dwell < .45 || P.st !== 'move' && P.st !== 'dodge')) return;
    const w = P.wish, on = !!w && w.lengthSq() > .2, cost = M => { const d = near(M.pos, P.pos), a = on ? wrap(Math.atan2(M.pos.x - P.pos.x, M.pos.z - P.pos.z) - Math.atan2(w.x, w.z)) : 0; return d + (on ? Math.abs(a) * 2.6 : 0) - (M === B ? 1.8 : 0) - (M.st === 'attack' ? 1.6 : 0) - (M.st === 'hunt' ? 1 : 0) + (M.st === 'enter' ? 6 : 0); }; this.aim(L.reduce((a, b) => cost(b) < cost(a) ? b : a));
  }
  step(dt) {
    for (const B of this.all) { B.step(dt); B.stepped = false; } this.choose(dt); const L = this.live, P = this.g.player; if (this.token && (this.token.dead || this.token.doomed || this.token.out || this.token.st === 'hunt')) this.token = null;
    for (const B of L) for (const o of L) if (B !== o) { const d = near(B.pos, o.pos); if (d < 1.5) { const k = (1.5 - d) * .5 / (d || 1); if (!B.airborne) { B.pos.x += (B.pos.x - o.pos.x) * k * Math.min(1, dt * 14); B.pos.z += (B.pos.z - o.pos.z) * k * Math.min(1, dt * 14); } } }
    if (P.alt < .5 && !['dodge', 'chase', 'ult', 'cdash', 'dead'].includes(P.st)) for (const B of L) if (B !== this.g.boss && B.alt < 1) { const d = near(B.pos, P.pos); if (d < 1.1) { const k = (1.1 - d) / (d || 1); B.pos.x += (B.pos.x - P.pos.x) * k; B.pos.z += (B.pos.z - P.pos.z) * k; B.keep(); } }
  }
  /** hands the right to attack to one member at a time */
  drill(dt, moves) { if (this.token || this.g.over || this.g.cine || (this.rest -= dt * (['charge', 'aim', 'cast', 'beam', 'drink'].includes(this.g.player.st) ? 2.5 : 1)) > 0) return; const L = this.live.filter(B => B.st === 'idle' && B.t > .3); if (!L.length) return; const P = this.g.player.pos, B = L.reduce((a, b) => near(b.pos, P) + (b === this.last ? 2 : 0) < near(a.pos, P) + (a === this.last ? 2 : 0) ? b : a), d = near(B.pos, P), c = moves.filter(m => (!m.shield || B.shield) && (!m.who || m.who === B.id)), m = pick(c.flatMap(q => Array(q.w).fill(q))); this.token = this.last = B; B.next = { id: m.id, from: m.from }; B.t = Math.min(B.t, .5); }
  /** everybody in front of the hero and within reach takes part of the blow */
  sweep(P, dmg, post, heavy, range) { const T = this.g.boss, r = Math.min(range, 4.2) + .3, y = P.yaw; for (const B of this.live) { if (B === T || near(B.pos, P.pos) > r || Math.abs(wrap(Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z) - y)) > 1.15) continue; const d = B.pos.clone().sub(P.pos).setY(0).normalize(); B.damage(dmg * P.power * B.T.beside, post, { heavy }); if (!B.doomed) B.react(heavy ? 'break' : 'light', d, { push: 2.6 }); const p = B.hitPoint(P.pos); this.g.fx.star(p, P.pal.a, 1.2, .1); this.g.fx.sparks(p, P.pal.a, 8, 8, { dir: d }); } }
  render(dt) { const g = this.g; for (const B of this.all) if (B !== g.boss) { if (!B.out || B.loose) B.render(dt); else B.carry(); } else B.carry(); const T = g.boss, k = this.pin, on = g.state === 'fight' && !g.cine && !g.over && !T.out && !T.dead && !T.doomed && this.live.length > 1 && !!g.task?.elite; /* common ones are marked by their bar (ui/foes.js) */ k.visible = on; if (on) { T.rig.world('head', k.position); k.position.y += .62 + Math.sin(g.time * 5) * .04; k.rotation.y += dt * 3; } }
  dispose() { for (const B of this.all) { B.out = true; B.loose = null; B.fig.group.visible = false; B.fig.u.uDissolve.value = 0; if (B.sh) B.sh.visible = false; } this.pin.visible = false; if (this.all.includes(this.g.boss)) this.g.boss = this.lead; }
}
