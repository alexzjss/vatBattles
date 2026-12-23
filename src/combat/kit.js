// The equipped set of a hero: skill slots, the wind on his blade, the charge of Wakaze and the rifle.
// Mixed into Player. What an item is called and costs is in gear.js; what he is wearing is in this.kit (null for a partner who only drops in).
import { TUNE } from './tuning.js'; import { V, clamp, damp, lerp, rand, turnTo, wrap, yawDir } from '../core/math.js';
import { ITEMS as I_, CAP, loadout } from './gear.js';
import { RULES as R } from './arts.js';
import { SKILLS } from './skillset.js'; import { near } from '../characters/body.js';
import { lights } from '../vfx/vfx.js';
export const SHADE = { a: '#8f5cff', b: '#1c0a38', hot: '#eadcff', style: 1 };
const N = { n: V(), d: 0, s: 0, t: 0 }, UP = V(0, 1, 0), AIM = { time: .16, after: .44, pitch: [-.55, .95], turn: 2.3, near: .5 };
export const Kit = {
  resetKit() { this.wind = 0; this.gunCool = 0; this.aimAt = null; this.houndHit = 0; this.endOrb(); this.kit = loadout(this.id); this.restyle(); if (this.kit) { this.fig.wield(0); this.fig.group.visible = true; } },
  /** colours of the weapon: ruby, or wind while Dente-de-Leão lasts */
  get edge() { return this.kit && !(this.wind > 0) && !this.form && !this.art?.pal && I_[this.kit.weapon].trail || this.pal; },
  get gun() { return this.kit?.acc.find(k => k && I_[k].prop) || null; },

  // ---- slots ----
  kitKeys(I, S) {
    if (this.st === 'aim') return this.aimKeys(I); const i = [0, 1, 2].findIndex(n => I.buffered('slot' + n)), g = this.g;
    if (i >= 0) {
      const id = this.slot(i), A = I_[id], tax = !S.busy || !S.spent || this.awake > 0 ? 0 : R.cost.cancel; if (!A) { I.consume('slot' + i); g.hud.call('Empty slot', '#d9cfc4', 1); g.audio.ui(2); return false; }
      const no = this.refuse(id); if (no) { I.consume('slot' + i); g.task?.fizzle?.(id); g.hud.call(no, '#d9cfc4', 1); g.audio.ui(2); return false; }
      if (A.quick ? S.defOk || S.spent || this.st === 'attack' : !S.busy || this.st === 'attack' && this.fired || S.spent) { I.consume('slot' + i); if (this.energy < A.cost + tax) { g.hud.deny(); g.audio.ui(2); return false; } if (tax) this.cancel(); this.energy -= A.cost; this.cast(id, S.lean); return true; }
    }
    if (I.buffered('aim') && !S.busy && this.st !== 'charge') { I.consume('aim'); if (!this.gun) return false; if (g.task?.seal?.('rifle')) { g.task.fizzle('rifle'); return false; } if (this.gunCool > 0) { g.hud.call('Reloading', '#d9cfc4', 1); g.audio.ui(2); return false; } this.startAim(); return true; } return false;
  },
  cast(id, lean) { this.trail.clear(); if (id === 'hound') { this.houndHit = 0; this.away = lean === 'back'; } if (SKILLS[id]) this.castSkill(id); else if (I_[id].way) this.startSpecial(I_[id].way); else this.startArt(id); },

  // ---- Passo do Cão-de-Caça ----
  houndStep(k, dt) {
    const g = this.g, f = g.fx, B = g.boss, IN = .08, OUT = .30; this.sinceDodge = 0;
    if (k < IN) { this.face(20 * dt); this.vel.multiplyScalar(Math.exp(-14 * dt)); return; }
    if (this.fired < 1) {
      this.fired = 1; const d = this.toBoss(), D = this.pos.distanceTo(B.pos), lim = g.arenaR - 1.1, big = B.mounted ? 4.2 : 1.85 + B.girth * 1.2; this.from = this.pos.clone(); let to = null;
      if (this.away) to = [0, .7, -.7, 1.4, -1.4].map(a => this.pos.clone().addScaledVector(d.clone().applyAxisAngle(UP, Math.PI + a), 6)).find(p => Math.hypot(p.x, p.z) < lim); else if (D > 10) to = this.pos.clone().addScaledVector(d, 8); else to = [0, .9, -.9, 1.7, -1.7].map(a => B.pos.clone().addScaledVector(d.clone().applyAxisAngle(UP, a), big)).find(p => Math.hypot(p.x, p.z) < lim);
      this.to = (to || this.pos.clone()).setY(0); for (let i = 0; i < 3; i++) this.fig.ghost(i % 2 ? SHADE.b : SHADE.a, .3 + i * .1); this.smoke(9); f.ring(SHADE.a, this.chest(), 1.7, .1, .2, { up: true, face: d }); g.audio.vanish(); this.fig.group.visible = false; this.gT = 0;
    }
    if (k < OUT) { // a shadow on the ground, faster than the eye
      const u = clamp((k - IN) / (OUT - IN - .02)); this.vel.set(0, 0, 0); this.pos.lerpVectors(this.from, this.to, u * u * (3 - 2 * u)); if ((this.gT -= dt) < 0) { this.gT = .012; const p = this.pos.clone().setY(rand(.05, .5)); f.nrm.emit({ p, v: V(rand(-.5, .5), rand(.1, .9), rand(-.5, .5)), life: rand(.25, .5), s: rand(.35, .6), s1: .05, d: 2, c: '#150a26', t: 1, w: rand(-3, 3) }); f.sparks(p, SHADE.a, 1, 3, { life: .3, g: 0 }); } return;
    }
    if (this.fired < 2) { this.fired = 2; this.pos.copy(this.to); this.vel.set(0, 0, 0); const d = this.toBoss(); this.yaw = Math.atan2(d.x, d.z); this.fig.group.visible = true; for (const c of this.fig.cloths) c.ready = false; this.smoke(6); this.fig.ghost(SHADE.a, .35); f.dustRing(this.pos, 1.6); lights.flash(this.pos.clone().setY(1), SHADE.a, 7, .3, 1); g.audio.dodge(); if (this.houndHit) { this.riposteT = 1.1; f.glint(this.pos.clone().setY(1.3), SHADE.a, 1.1); } }
    this.face(18 * dt); this.vel.multiplyScalar(Math.exp(-12 * dt));
  },
  smoke(n) { const p = this.pos.clone().setY(.9 + this.alt); this.g.fx.puff(p, '#150a26', n, .62, 3.4, .8, .5); this.g.fx.sparks(p, SHADE.a, n * 2, 7, { life: .45 }); },
  /** a blow went through him while he was shadow */
  houndCatch() { if (this.houndHit) return; this.houndHit = 1; this.stats.dodges++; this.perfectDodge(); },

  // ---- Dente-de-Leão ----
  bloom() { const g = this.g, f = g.fx, p = this.chest(); this.wind = I_.dandelion.time; g.audio.noise(.8, .4, 400, 3200, { Q: 1.2, a: .05 }); g.audio.tone(660, 1320, .5, .14, 'triangle', { wet: .7 }); f.tornado(this.pal, this.pos, 1.5, 3.4, .55); for (let i = 0; i < 3; i++) f.ring(i % 2 ? '#ffffff' : this.pal.a, this.pos, .3, 3 + i * 1.3, .35 + i * .1, { w: .14 }); f.dustRing(this.pos, 2.6); for (let i = 0; i < 26; i++) this.seed(p, 3.2); lights.flash(p, this.pal.a, 12, .5, 1.3); this.fig.flash(this.pal.hot, .3, 8); g.shake(.2); },
  /** one seed of the dandelion, drifting */
  seed(p, sp = .7) { const c = this.g.fx; c.add.emit({ p: p.clone().add(V(rand(-.1, .1), rand(-.1, .1), rand(-.1, .1))), v: V(rand(-1, 1), rand(-.2, 1.2), rand(-1, 1)).multiplyScalar(sp), life: rand(.6, 1.3), s: rand(.07, .13), s1: .05, g: -.5, d: 1.6, c: Math.random() < .5 ? '#ffffff' : this.pal.a, pow: .9, t: 3 }); },

  // ---- Lâmina de Vento ----
  windBlade() {
    const g = this.g, f = g.fx, W = I_.windblade, P = this, p = this.at(1.2).addScaledVector(yawDir(this.yaw), 1.4), m = f.crescent(this.pal), big = this.wind > 0 ? 1.35 : 1, tilt = -.42; let yaw = this.yaw, t = 0, em = 0;
    g.audio.swing(1); g.audio.noise(.55, .36, 900, 4200, { Q: 2 }); f.arc(this.pal, this.at(1.15), this.yaw, tilt, 3, .24); f.ring(this.pal.a, p, .2, 2.6, .28, { up: true, face: yawDir(yaw), w: .14 }); f.dustRing(this.pos, 1.8); g.shake(.2); this.vel.addScaledVector(yawDir(yaw), -4);
    g.addHaz({ friendly: 1, step: dt => {
      t += dt; const B = g.boss, want = Math.atan2(B.pos.x - p.x, B.pos.z - p.z); if (Math.abs(wrap(want - yaw)) < 1.3) yaw = turnTo(yaw, want, 1.7 * dt); const d = yawDir(yaw); p.addScaledVector(d, W.speed * dt); p.y = damp(p.y, 1.2 + (B.airborne ? B.alt : 0), 6, dt); m.set(p, yaw, tilt, 2.1 * big * Math.min(1, .45 + t * 6), Math.min(1, t * 14) * clamp((.95 - t) * 8));
      if ((em += dt) > .022) { em = 0; f.speedLines(p, d, P.pal.a, 2); f.puff(p.clone().setY(.05), '#d9cbbd', 1, .7, 1.4, .3, .4); if (Math.random() < .5) P.seed(p, 1.5); }
      if (B.hittable && Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < (B.mounted ? 2.2 : 1.25 + B.girth)) { const air = B.airborne, q = B.hitPoint(p); P.strike(W.dmg, W.post, { heavy: 1, range: 60, hs: .09 }); B.react(air ? 'pop' : 'light', d, { push: 6 }); f.arc(P.pal, q, yaw + .6, 1.1, 2.4, .3); f.arc(P.pal, q, yaw - .6, -1.1, 2.4, .3, -1); g.impact(.35, P.pal.hot); return false; }
      return t < .95 && Math.hypot(p.x, p.z) < g.arenaR + 2;
    }, end: () => m.end() });
  },

  // ---- Wakaze: the charge. The cutscene is in duel.js ----
  palmL(o = V()) { const q = this.rig; return o.copy(q.palmL).applyQuaternion(q.q[q.hand.L]).add(q.p[q.hand.L]).applyMatrix4(q.root); },
  endOrb() { this.orb?.end(); this.orb = null; },
  startWakaze() { const g = this.g, A = I_.wakaze; if (!g.duel.canUlt(R.ult.range + 4)) return false; this.energy -= A.start; this.trail.clear(); this.endOrb(); this.orb = g.fx.rasen(this.pal); this.wk = { ph: 0, s: .05, near: 0 }; this.set('wakaze', 'waForm'); g.hud.call(A.name, this.pal.a); g.audio.noise(.7, .35, 300, 2600, { Q: 1, a: .45 }); g.audio.tone(180, 720, .6, .18, 'sawtooth', { a: .3 }); g.fx.dustRing(this.pos, 2); return true; },
  wakazeStep(dt, t) {
    const g = this.g, f = g.fx, B = g.boss, A = I_.wakaze, W = this.wk, d = this.toBoss(), D = this.pos.distanceTo(B.pos);
    if (W.ph === 0) { this.face(14 * dt); this.vel.multiplyScalar(Math.exp(-14 * dt)); W.s = lerp(.05, .24, clamp(t / A.form)); const p = this.palmL(), q = V(rand(-1, 1), rand(-.6, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.7, 1.4)); if (Math.random() < .5) f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-4.5), life: .2, s: .045, c: this.pal.a, pow: 1.8 }); g.shake(.02); if (t >= A.form) { W.ph = 1; this.t = 0; this.an.play(this.clips.waRun, { rate: 1.25 }); f.dustRing(this.pos, 2.6); f.crack(this.pos, 1.6, 3, this.pal.a); this.fig.ghost(this.pal.a, .4); g.audio.dodge(1); g.audio.noise(.9, .34, 700, 2400, { Q: 1 }); g.fov(8); } return; }
    if (W.ph === 1) {
      this.yaw = turnTo(this.yaw, Math.atan2(d.x, d.z), 9 * dt); this.vel.copy(yawDir(this.yaw)).multiplyScalar(A.speed); if ((this.gT = (this.gT || 0) - dt) < 0) { this.gT = .05; this.fig.ghost(this.pal.b, .28); f.speedLines(this.chest(), d, this.pal.a, 4); f.puff(this.pos, '#c9bdb4', 2, 1, 2.4, .3); }
      const touch = B.mounted ? 3.9 : 1.75 + B.girth; if (!W.near && D < touch + 2.6) { W.near = 1; if (B.st === 'idle' && !B.huge && Math.random() < A.slip[B.stage]) { B.slip(); return this.wakazeMiss(1); } } // a boss who is free and watching may slip aside
      if (D < touch) { if (!g.duel.canUlt(99, 1)) return this.wakazeMiss(); this.energy = Math.max(0, this.energy - (A.cost - A.start)); return g.duel.wakaze(); } if (t > A.rush || g.over) this.wakazeMiss(); return;
    }
    this.vel.multiplyScalar(Math.exp(-7 * dt)); if (t > .62) this.toMove();
  },
  wakazeMiss(slipped) { const g = this.g, f = g.fx, p = this.palmL(); this.wk.ph = 2; this.t = 0; this.an.play(this.clips.waHit, { rate: .8 }); this.endOrb(); f.burst(p, this.pal, .9); f.ring(this.pal.a, p, .3, 3.4, .35, { up: true, face: yawDir(this.yaw), w: .16 }); f.puff(p, '#e6f6f0', 6, .45, 3); g.audio.noise(.5, .35, 2400, 400, { Q: 1 }); g.shake(.25); if (slipped) g.hud.call('He slips away', '#ff9b8a', 1); },

  // ---- Rifle de Caça ----
  startAim() { const g = this.g, c = g.boss.rig.world('chest'), y = Math.atan2(c.x - this.pos.x, c.z - this.pos.z); this.set('aim', 'aim'); this.trail.clear(); this.fig.wield(1); this.aimAt = { y, p: 0, on: null, shot: 0, fresh: 1 }; this.yaw = y; g.audio.noise(.05, .3, 1800, 900, { Q: 3 }); g.audio.noise(.05, .3, 2600, 1200, { Q: 3, at: .09 }); },
  aimKeys(I) {
    const a = this.aimAt; for (const [k, go] of [['dodge', 'startDodge'], ['parry', 'startParry']]) if (I.buffered(k, .1)) { I.consume(k); if (k === 'dodge' && !this.tire(R.stamina.dodge)) return false; this[go](); return true; }
    if (a.shot) return false; if (this.t > AIM.time && (I.buffered('light') || I.buffered('grab'))) { I.consume('light'); I.consume('grab'); this.shoot(); return true; } if (a.stay ? I.buffered('aim') : !I.held('aim')) { I.consume('aim'); if (!a.stay && this.t < .25) a.stay = 1; else { this.toMove(); return true; } } return false;
  },
  aimStep(dt, t) { const a = this.aimAt, m = this.g.input.move, f = yawDir(a.y), r = V(-f.z, 0, f.x), w = this.g.cine ? 0 : I_[this.gun].walk; this.yaw = a.y; this.vel.lerp(f.multiplyScalar(m.y * w).addScaledVector(r, m.x * w), 1 - Math.exp(-14 * dt)); if (a.shot && t > AIM.after) this.toMove(); },
  /** once per frame: the stick or mouse turns the sight, which drags a little when it crosses him */
  aimLook(dt) { const a = this.aimAt, L = this.g.input.look, k = AIM.turn * (a.on ? .6 : 1) * dt; if (a.fresh) { a.fresh = 0; this.aimOn(this.g.boss.rig.world('chest')); } const e = this.eye(), c = this.g.boss.rig.world('chest'), b = Math.atan2(c.x - e.x, c.z - e.z), off = Math.abs(wrap(b - a.y)); if (a.b !== undefined && off < .16) a.y += clamp(wrap(b - a.b), -.05, .05) * .8; /* a sight already on him follows most of his step */ a.b = b; a.y = wrap(a.y - L.x * k); a.p = clamp(a.p - L.y * k * .75, ...AIM.pitch); a.on = this.sight()?.part || null; },
  /** point the sight at c; the eye swings with it, so settle in a few turns */
  aimOn(c) { const a = this.aimAt; for (let i = 0; i < 6; i++) { const e = this.eye(); a.y = Math.atan2(c.x - e.x, c.z - e.z); a.p = clamp(Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z)), ...AIM.pitch); } },
  aimDir(o = V()) { const a = this.aimAt, c = Math.cos(a.p); return o.set(Math.sin(a.y) * c, Math.sin(a.p), Math.cos(a.y) * c); },
  /** where the camera sits while aiming: over the right shoulder */
  eye() { const y = this.aimAt.y; const e = this.at(1.60).add(V(-Math.cos(y) * .50 - Math.sin(y) * 1.45, 0, Math.sin(y) * .50 - Math.cos(y) * 1.45)), r = Math.hypot(e.x, e.z), m = TUNE.camera.maxRadius - .05; if (r > m) { e.x *= m / r; e.z *= m / r; } return e; },
  aimCam() { const e = this.eye(); return { pos: e, look: e.clone().addScaledVector(this.aimDir(), 14), fov: this.aimAt.shot ? 44 : 38, kp: this.t < .22 ? 20 : 60 }; },
  /** first solid part on the line of sight: { part, p, d } */
  sight() {
    const B = this.g.boss, a = this.eye(), d = this.aimDir(), far = 45, b = a.clone().addScaledVector(d, far); if (!B.hittable || !B.rig.vol) return null; let hit = null; const test = (part, p, q, r) => { near(a, b, p, q, N); const at = N.s * far; if (N.d < r && at > AIM.near && (!hit || at < hit.d - (part === 'head' ? .35 : 0) && !(hit.part === 'head' && at > hit.d - .35))) hit = { part, d: Math.max(.5, at - r * .7) }; };
    for (const n in B.rig.vol) { const v = B.rig.vol[n], s = B.rig.scale; test(n === 'head' ? 'head' : 'body', v.a.clone().applyMatrix4(B.rig.root), v.b.clone().applyMatrix4(B.rig.root), v.r * s + .035); } if (B.mounted && B.beast) for (const c of B.beast.solid()) test('body', c.a, c.b, c.r); if (hit) hit.p = a.addScaledVector(d, hit.d); return hit;
  },
  shoot() {
    const g = this.g, f = g.fx, B = g.boss, G_ = I_[this.gun], h = this.sight(), d = this.aimDir(), m = this.tip(), end = h ? h.p : this.eye().addScaledVector(d, 32); this.aimAt.shot = 1; this.t = 0; this.gunCool = G_.cool; this.an.play(this.clips.gunshot); if (end.y < 0) end.lerp(m, clamp(-end.y / (m.y - end.y)));
    const r = f.ray({ a: '#ffd9a0', b: '#ff9a3a', hot: '#ffffff', style: 0 }); r.life(.16, k => r.set(m, end, .030 * (1 - k), 1 - k)); f.star(m, '#ffd9a0', 1.7, .09, 3); f.sparks(m, '#ffc27a', 12, 12, { dir: d, spread: .5, life: .25 }); f.puff(m, '#e9e0d8', 4, .38, 1.6, .6, .5); lights.flash(m, '#ffb65a', 10, .16, 1.6); g.audio.noise(.07, .9, 5200, 1400, { Q: .4 }); g.audio.tone(170, 38, .3, .8); g.audio.noise(.8, .3, 1400, 220, { type: 'lowpass', wet: .8, at: .02 }); g.audio.noise(.05, .28, 2200, 1100, { Q: 3, at: .34 }); g.shake(.34, d.clone().negate()); g.fov(5); g.input.rumble(1, .6, 150); this.vel.addScaledVector(d, -3).setY(0);
    if (!h) { f.sparks(end, '#ffcf8a', 10, 7); return; }
    const head = h.part === 'head', dmg = (head ? G_.head : G_.dmg) * g.combo.scale * (this.awake > 0 ? R.awake.dmg : 1), dir = this.toBoss(), was = B.airborne; g.combo.hit(dmg); B.damage(dmg, head ? 18 : 8, { heavy: 1 }); B.react(was ? 'pop' : head ? 'break' : 'light', dir, { push: 5 }); this.energy = Math.min(100, this.energy + 6);
    f.star(end, '#ffe0b0', head ? 2.8 : 1.8, .14); f.sparks(end, '#ffcf8a', head ? 30 : 16, 13, { dir: d, spread: .9 }); B.fig.geki(dir, head ? 1 : .7); g.audio.hit(1); g.hitstop(head ? .14 : .07); if (head) { g.hud.call('Headshot', '#ffd27a', 1); g.impact(.6, '#fff0d8', end); f.ring('#ffd9a0', end, .2, 2.8, .3, { up: true, face: d, w: .14 }); }
  },

  // ---- every step, every frame ----
  kitTimers(dt) { const g = this.g; if (!this.kit) return; this.gunCool = Math.max(0, this.gunCool - dt); if (this.wind > 0 && !g.cine && (this.wind -= dt) <= 0) { this.wind = 0; g.fx.ring(this.pal.a, this.pos, 1.6, .2, .4); for (let i = 0; i < 10; i++) this.seed(this.tip(), 1.4); } if (this.st !== 'aim' && this.aimAt) { if (!g.cine) g.camYaw = this.aimAt.y; this.aimAt = null; this.fig.wield(0); this.trail.clear(); } if (this.orb && this.st !== 'wakaze' && this.st !== 'ult') this.endOrb(); if (this.st !== 'art' && this.st !== 'ult' && !this.fig.group.visible) this.fig.group.visible = true; },
  /** the rifle follows the sight up and down, and the feet keep walking under it */
  kitPose(P, dt, lx, lz) { const a = this.aimAt; if (!a || this.st !== 'aim') return P; const q = a.p, c = Math.cos(q), n = Math.sin(q), Y = 1.22, tip = v => [v[0], v[1] * c + v[2] * n, v[2] * c - v[1] * n], arm = v => { const r = tip([v[0], v[1] - Y, v[2]]); return [r[0], r[1] + Y, r[2]]; }; // arms, gun and chest lean as one block, so the wrists keep their shape
    const o = { ...P, w: tip(P.w), e: tip(P.e), R: arm(P.R), L: arm(P.L), Rp: tip(P.Rp), Lp: tip(P.Lp), s: [P.s[0] - q * 46, P.s[1], P.s[2]], hd: [P.hd[0] - q * 12, P.hd[1], P.hd[2]] }; if (Math.hypot(lx, lz) > .4) { const L = this.an.loco(dt, lx, lz, 4.2); o.LF = L.LF; o.RF = L.RF; } return o; },
  kitRender(dt) {
    if (!this.kit) return; const f = this.g.fx, W = this.fig.uW; this.trail.tint(this.edge); if (this.orb && this.st === 'wakaze') { const p = this.palmL(), s = this.wk.s; this.orb.set(p.addScaledVector(yawDir(this.yaw), s * .35).add(V(0, s * .5, 0)), s * (1 + .06 * Math.sin(this.g.time * 47)), 1); if (dt > 0 && Math.random() < .6) lights.flash(p, this.pal.a, 4, .1, .8); }
    const on = this.wind > 0 ? Math.min(1, this.wind) : 0; W.uAura.value.set(this.pal.a).multiplyScalar(on * (.75 + .2 * Math.sin(this.g.time * 13))); if (on && dt > 0 && this.fig.group.visible && this.st !== 'aim') { const y = rand(this.fig.w.y0, this.fig.w.y1), p = this.fig.bare ? this.rig.world(Math.random() < .5 ? 'haL' : 'haR', V()) : V(0, y, 0).applyMatrix4(this.rig.weapon.m); if (Math.random() < .28) this.seed(p); if (Math.random() < .12) f.ring(this.pal.a, p, .06, .34, .26, { up: true, face: this.fig.bare ? yawDir(this.yaw) : this.rig.weapon.dir.clone().transformDirection(this.rig.root), w: .22 }); }
  },
};
export { CAP };
