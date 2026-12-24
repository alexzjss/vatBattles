// Rays he aims himself: hold the skill to gather, let go to fire, and drag the ray with the stick or mouse while it lasts. Mixed into Player.
// A skill becomes one with `ray` in skillset.js. Times in seconds, distances in metres.
//   clip: animation, hold: where it waits while he gathers, go: where the ray leaves, keep: where it stays while the ray lasts
//   charge: seconds to a full charge, time: [tapped, full] length of the ray, w: [tapped, full] thickness, drag: how fast the sight turns while it fires
//   dmg, post, every: one bite and the seconds between two; end: the last bite { dmg, post, react }; more: extra damage at full charge (.7 = +70%)
//   tip: leaves the weapon instead of the open hand; bare: no weapon in his hand; lift: he fires from the air; ice: freezes, and what it drew on the floor shatters at the end
//   rod: bolts that fall on whoever was struck { n, every, dmg }
import { V, clamp, damp, lerp, rand, yawDir } from '../core/math.js';
import { lights } from '../vfx/vfx.js'; import { SKILLS } from './skillset.js'; import { mundoDe } from '../vfx/tinta.js';
const SLOT = ['light', 'heavy', 'parry'], WAIT = 1.4, REACH = 30, UP = V(0, 1, 0);
export const Rays = {
  /** over the shoulder: with a tool in hand, or a ray about to leave it */
  get sighting() { return !!this.aimAt && (this.st === 'aim' || this.st === 'beam'); },
  /** is the button of slot i down: its own, or the pair of buttons of a pad */
  slotHeld(i) { const I = this.g.input; return I.held('slot' + i) || I.held('skill') && I.held(SLOT[i]); },
  startRay(id) {
    const g = this.g, S = SKILLS[id], R = S.ray, c = g.boss.rig.world('chest'), y = Math.atan2(c.x - this.pos.x, c.z - this.pos.z), f = g.fx;
    this.ray = { id, R, S, pal: S.pal, slot: [0, 1, 2].findIndex(n => this.slot(n) === id), ph: 0, c: 0, f: 0, n: 0, em: 0, ice: [], fed: 0 }; this.set('beam', R.clip); this.aimAt = { y, p: 0, on: null, shot: 0, fresh: 1, beam: 1, k: 0 }; this.yaw = y; this.trail.clear(); this.tint(); if (R.lift) this.inv = Math.max(this.inv, .45);
    g.hud.call(S.name, this.pal.a); f.ring(this.pal.a, this.pos, 2.6, .3, .28); f.dustRing(this.pos, R.lift ? 3 : 1.6); g.audio.noise(.75, .3, 300, 3200, { Q: 1.2, a: .5 }); g.audio.tone(160, 900, .65, .18, 'sawtooth', { a: .4 }); if (R.lift) g.audio.dodge(1);
  },
  /** what the buttons do meanwhile: a dodge or a parry lets go of it. Nothing was fired yet, nothing is paid */
  rayKeys(I) {
    const W = this.ray; if (W.ph === 1 && W.f < .2) return false;
    for (const [k, go] of [['dodge', 'startDodge'], ['parry', 'startParry']]) if (I.buffered(k, .1)) { I.consume(k); if (k === 'dodge' && !this.tire(this.dodgeCost)) return false; if (!W.ph) { this.energy = Math.min(100, this.energy + W.S.cost); this.stored = W.kept || 0; } this[go](); return true; }
    return false;
  },
  rayStep(dt, t) {
    const g = this.g, f = g.fx, W = this.ray, a = this.aimAt; if (!W || !a) return this.toMove(); const R = W.R, m = g.input.move, F = yawDir(a.y), walk = W.ph || R.lift || g.cine ? 0 : 1.8; this.yaw = a.y; this.vel.lerp(F.clone().multiplyScalar(m.y * walk).addScaledVector(V(-F.z, 0, F.x), m.x * walk), 1 - Math.exp(-14 * dt)); a.k = damp(a.k, W.ph === 1 ? 1 : 0, 16, dt);
    if (R.lift) { this.lifted = 1; this.valt = 0; const up = W.ph < 2 ? 2.4 * clamp((t - .1) / .24) ** .6 : Math.max(0, this.alt - 9 * dt); this.alt = up; }
    if (g.over) return this.toMove();
    if (W.ph === 0) {
      if (this.an.t >= R.hold) this.an.rate = 0; const was = W.c; W.c = Math.min(1, W.c + dt / R.charge); this.gather(W, dt); if (was < 1 && W.c >= 1) { f.ring('#ffffff', this.muzzle(), 1.6, .1, .25, { up: true, face: F, w: .16 }); lights.flash(this.muzzle(), this.pal.a, 12, .4, 1.4); g.audio.tone(500, 1400, .3, .2, 'triangle', { wet: .5 }); }
      if (t > R.hold && (!this.slotHeld(W.slot) || t > R.charge + WAIT)) { W.ph = 1; this.an.rate = 1; } return;
    }
    if (W.ph === 1) {
      if (this.an.t < R.go) return; if (!W.f) this.release(W); if (this.an.t >= R.keep) this.an.rate = 0; W.f += dt; const T = lerp(...R.time, W.c), p = this.muzzle(), end = this.rayEnd(), d = end.clone().sub(p).normalize(), w = lerp(...R.w, W.c) * Math.min(1, W.f / .05, (T - W.f) / .1 + .1);
      this.prop ||= f.ray(R.lit || this.pal, 2.1); this.prop.set(p, end, w, 1); this.vel.copy(F).multiplyScalar(R.lift ? 0 : -(R.recoil || 1.6)); this.along(W, p, end, d, dt);
      if ((W.em -= dt) <= 0 && W.f < T) { W.em = R.every; this.bite(W, p, end, d, 0); if (this.st !== 'beam') return; }
      if (W.f >= T) { this.bite(W, p, end, d, 1); this.dropProp(); if (this.st !== 'beam') return; this.shatterIce(W); W.ph = 2; W.out = 0; this.an.rate = 1; } return;
    }
    if ((W.out += dt) > .3 && this.alt < .05) this.toMove();
  },
  /** where the ray leaves him */
  muzzle() { const R = this.ray.R; if (R.finger) return this.rig.world('f12R', V()).addScaledVector(yawDir(this.yaw), .06); return R.tip ? this.tip() : this.rig.world('haL', V()).addScaledVector(yawDir(this.yaw), .15); },
  /** where it lands: on him, on the floor, or far away */
  rayEnd() { const e = this.eye(), d = this.aimDir(), h = this.sight(); if (h) return h.p.clone().addScaledVector(d, .3); return e.addScaledVector(d, d.y < -.01 ? Math.min(REACH, e.y / -d.y) : REACH); },
  gather(W, dt) {
    const g = this.g, f = g.fx, R = W.R, u = W.c, a = this.muzzle(), m = R.bare && !R.finger ? a.lerp(this.rig.world('haR', V()), .5) : a; this.prop ||= f.orb(R.lit || this.pal); this.prop.set(m, (.14 + u * .42) * (R.finger ? .6 : 1), 1); g.shake(.008 + u * .02);
    if ((W.fed -= dt) > 0) return; W.fed = .035; const q = V(rand(-1, 1), rand(-.7, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.8, 1.7));
    if (R.ice) { if (Math.random() < .4) f.glass(m, this.pal, 1, 2); } else if (this.el === 'Lightning') f.bolt(m.clone().add(q), m, Math.random() < .4 ? '#ffffff' : this.pal.a, .03, .12, .4); f.add.emit({ p: m.clone().add(q), v: q.multiplyScalar(-4.5), life: .2, s: .05, c: this.pal.a, pow: 1.8 }); if (Math.random() < .2) f.ring(this.pal.a, this.pos, 2.2, .3, .32, { w: .12 });
  },
  release(W) {
    const g = this.g, f = g.fx, d = this.aimDir(), k = .6 + .4 * W.c; this.dropProp(); const p = this.muzzle(); if (W.c > .5) g.clarao(mundoDe(W.R.lit || this.pal), .34, p); f.burst(p, this.pal, .45 * k); for (let i = 0; i < 3; i++) f.ring(i ? this.pal.a : '#ffffff', p, .3, (2.2 + i * 1.2) * k, .28 + i * .07, { up: true, face: d, w: .2 }); if (!W.R.lift) { f.dustRing(this.pos, 3.4 * k); f.crack(this.pos, 2.4 * k, 5, this.pal.a); }
    if (W.R.recoil) { f.chunks(this.pos, 10, 6); f.puff(this.pos.clone().addScaledVector(d, -.8).setY(.2), '#d9cbbd', 8, 1.2, 3, .6); this.fig.ghost(this.pal.b, .3); g.audio.tone(90, 30, .35, .8); g.shake(.5, d.clone().negate()); } g.audio.wave(); g.audio.boom(1.1 * k); if (this.el === 'Lightning') g.audio.zap(1.4 * k); g.shake(.6 * k); g.impact(.7 * k, this.pal.hot); g.fov(8 * k); lights.flash(p, this.pal.a, 14 * k, .5, 1.8);
  },
  /** what it leaves on its way */
  along(W, a, b, d, dt) {
    const f = this.g.fx; if ((W.fed -= dt) > 0) return; W.fed = .03; const n = Math.random(); if (this.el === 'Lightning' && n < .8) f.bolt(a, b, n < .25 ? '#ffffff' : this.pal.a, .07, .14, 1.1); if (n < .3) f.ring(this.pal.a, a.clone().lerp(b, rand(.05, .8)), .3, 1.6, .2, { up: true, face: d, w: .16 }); const B = this.g.boss, foot = W.R.ice && !B.airborne && Math.hypot(b.x - B.pos.x, b.z - B.pos.z) < 1.2 + B.girth; if (b.y > .4 && !foot) return; // on him, the ice gathers at his feet
    f.puff(b.clone().setY(.2), W.R.ice ? '#d8f4ff' : '#d9cbbd', 1, .9, 2, .5); const L = W.ice, q = b.clone().setY(0); if (Math.hypot(q.x, q.z) > this.g.arenaR || L.length && L[L.length - 1].distanceTo(q) < 1.3) return; L.push(q); f.crack(q, 1.6, 4, this.pal.a); if (W.R.ice) { f.pane(this.pal, q.clone().setY(.8), this.yaw + rand(-.6, .6), 1.4, .9); this.g.audio.glass(.4); }
  },
  /** one bite of the ray, on whoever stands in it */
  bite(W, a, b, d, last) {
    const g = this.g, B = g.boss, R = W.R, wide = lerp(...R.w, W.c) * .6 + .1, far = b.clone().addScaledVector(d, .8), k = 1 + R.more * W.c, E = last ? R.end : R, hit = this.struck(a, far, 0, wide), flat = d.clone().setY(0); if (flat.lengthSq() < .01) flat.copy(this.toBoss()); flat.normalize();
    if (hit) { W.n++; if (this.strike(E.dmg * k, E.post, { heavy: last, range: 99, hs: last ? .12 : .02 }) && this.st === 'beam') {
      if (R.ice && (W.n === 2 || last)) B.chill(7 * this.H.attr.hold); if (last) { if (B.react(R.end.react, flat, { speed: 22 }) && R.end.react === 'blast') { g.duel.open(0); g.slow(.4, .16); if (W.c > .5) g.clarao(mundoDe(W.R.lit || this.pal), .3, b); } g.impact(.7, this.pal.hot); this.g.fx.burst(b, this.pal, 1.3 + W.c); } else if (W.n % 3 === 1 && B.react('light', flat, { push: 3 })) B.juice = Math.max(0, B.juice - .5); /* a ray wears his patience half as much */ if (R.rod && W.n === 1) this.rod(R.rod); } }
    // the others in its path: guards of a squad, bells, mirrors
    const by = (p, r) => { const v = V(p.x - a.x, 0, p.z - a.z), L = Math.hypot(far.x - a.x, far.z - a.z), s = v.dot(flat); return s > 0 && s < L + r && v.addScaledVector(flat, -s).length() < r + wide; };
    for (const Q of g.task?.foes || []) if (Q !== B && Q.hittable && by(Q.pos, .5)) { Q.damage(E.dmg * k * this.power, E.post, { heavy: last }); if (!Q.doomed) Q.react(last ? 'break' : 'light', flat, { push: 3 }); } if (!hit) for (const o of [...g.things.list]) if (by(o.p, o.r)) o.hit(this, E.dmg * k, last);
  },
  /** the lance stays in him and calls the sky */
  rod(O) { const g = this.g, f = g.fx, B = g.boss; for (let i = 1; i <= O.n; i++) this.after(i * O.every, () => { if (B !== g.boss || !B.hittable) return; const p = B.hitPoint(this.pos); f.bolt(p.clone().setY(11), p.clone().setY(.1), i % 2 ? this.pal.a : '#ffffff', .13, .26, 1); f.crack(B.pos, 1.6, 3, this.pal.a); lights.flash(p, this.pal.a, 11, .3, 1.4); g.audio.zap(.9); this.sting(O.dmg, 4); B.react('light', this.toBoss()); }); },
  /** the road of ice breaks all at once, under him if he stands on it */
  shatterIce(W) {
    if (!W.R.ice || !W.ice.length) return; const pal = this.pal; this.after(.4, () => { const g = this.g, f = g.fx, B = g.boss, S = W.R.shatter; W.ice.forEach((q, i) => { if (i % 2 && W.ice.length > 8) return; f.glass(q.clone().setY(.5), pal, 12, 9); f.ring(pal.a, q, .2, 1.9, .3, { w: .2 }); }); g.audio.glass(1.3); g.audio.boom(.7); g.shake(.4);
    if (B.hittable && !B.airborne && W.ice.some(q => Math.hypot(q.x - B.pos.x, q.z - B.pos.z) < 1.7 + B.girth)) { this.strike(S.dmg, S.post, { heavy: 1, range: 99, hs: .1 }); if (B.react('blast', this.toBoss())) g.duel.open(0); B.chill(7 * this.H.attr.hold); } });
  },
};
