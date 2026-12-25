// The equipped set of a hero: skill slots, the wind on his blade, the charge of Wakaze and the tools he aims (rifle, rope, pickaxe).
// Mixed into Player. What an item is called and costs is in gear.js; what he is wearing is in this.kit (null for a partner who only drops in).
import { LUZ } from './solar.js';
import * as THREE from 'three';
import { TUNE } from './tuning.js'; import { V, clamp, damp, lerp, rand, turnTo, wrap, yawDir } from '../core/math.js';
import { ITEMS as I_, CAP, loadout, BOON, forged } from './gear.js';
import { RULES as R } from './arts.js';
import { SKILLS } from './skillset.js'; import { near } from '../characters/body.js';
import { lights } from '../vfx/vfx.js'; import { prop } from '../characters/props.js';
import { Fio } from '../characters/ato3/fio.js'; import { palm } from '../characters/ato2/kit.js';
export const SHADE = { a: '#8f5cff', b: '#1c0a38', hot: '#eadcff', style: 1 };
const N = { n: V(), d: 0, s: 0, t: 0 }, UP = V(0, 1, 0), AIM = { time: .16, after: .44, pitch: [-.55, .95], turn: 2.3, near: .5 };
export const Kit = {
  resetKit() { this.wind = 0; this.seeds = 0; this.ray = null; this.reloads = {}; this.hookCool = 0; this.saltCool = 0; this.endSalt(); this.toolAt = this.g.toolSel?.[this.id] || 0; this.aimAt = null; this.endTools(); this.houndHit = 0; this.endOrb(); this.kit = loadout(this.id); this.restyle(); if (this.kit) { this.fig.wield(0); this.fig.group.visible = true; } },
  /** the open land of the open world: nothing here is round the middle of the map, and the ground goes up and down */
  get open() { return !!(this.g.arena.wild && this.g.arena.track); },
  /** what a sight, a bullet or a rope can find */
  sightList() { const g = this.g; if (!this.open) return [g.boss]; return (g.task?.pack?.all || []).filter(B => !B.out && !B.dead && !B.doomed); },
  /** the foe nearest the middle of the view, within cone of yaw; where there is one boss, him */
  quarry(yaw, cone = .7, far = 45) { if (!this.open) return this.g.boss; let best = null, s = 1e9; for (const B of this.sightList()) { const dx = B.pos.x - this.pos.x, dz = B.pos.z - this.pos.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dx, dz) - yaw)); if (d > far || off > cone || !B.hittable) continue; const k = off * 30 + d; if (k < s) { s = k; best = B; } } return best; },
  /** he was found: the duel turns to him, and if he had not seen anybody, now he has */
  found(B) { const g = this.g, P = g.task?.pack; if (!this.open || !P) return; P.aim(B); if (B.st === 'hunt') { if (B.group) P.wake(B.group); else { B.st = 'idle'; B.t = 0; } } },
  /** how far from a, along d, the land or a wall stands in the way; null when nothing does */
  landHit(a, d, far, from = .6) { if (!this.open) return null; const A = this.g.arena, T = A.tr; for (let s = from; s <= far; s += .4) { const x = a.x + d.x * s, y = a.y + d.y * s, z = a.z + d.z * s; if (y < A.y(x, z) || T.inside(x, z, y + T.h, .1)) return s; } return null; },
  /** colours of the weapon: ruby, or wind while Dente-de-Leão lasts */
  get edge() { return this.on('graca') ? LUZ : this.kit && !(this.wind > 0) && !this.form && !this.art?.pal && !this.on('raijin') && !this.on('veneno') && (forged(this.kit.weapon)?.trail || I_[this.kit.weapon].trail) || this.pal; },
  /** the tools he carries, and the one in hand (named gun: the HUD and the pad bind to it) */
  get tools() { const own = this.kit?.acc.filter(k => k && I_[k].prop) || [], made = this.g.player === this && this.g.task?.brew?.held; return made?.length ? [...own, ...made] : own; },
  /** the name of a thing in hand; what is used up says how many are left */
  toolName(k) { return I_[k].brew ? `${I_[k].name} (${this.g.task.brew.count(k)})` : I_[k].name; },
  get gun() { const T = this.tools; return T.length ? T[this.toolAt % T.length] : null; },
  /** the latch of the iron boots is shut: heavy. Kept in the save of the open world, the only place they exist */
  get iron() { return !!(this.g.task?.F_?.iron && this.kit?.acc.includes('botas')); },
  latch() { const g = this.g, F = g.task?.F_; if (!F) return; F.iron = F.iron ? 0 : 1; this.toMove(); this.an.land(F.iron ? .5 : .2); g.audio.noise(.12, .4, 900, 200, { Q: 4 }); g.audio.tone(F.iron ? 140 : 260, 60, .25, .25, 'square'); if (F.iron) g.fx.dustRing(this.pos, 1.2); g.task.tell(F.iron ? 'Trava fechada' : 'Trava solta', '#cfd6e4'); g.task.again(); },
  /** the copper spool: a stake where he stands, or the stakes taken back when he stands on one (combat/wild/secrets.js keeps them) */
  stake() { this.toMove(); this.an.land(.35); this.g.task?.secrets?.stake(this.pos); },
  /** 0 when the tool can be used; else how much of its rest is left (the pickaxe: 1 while it lies on the floor) */
  toolWait(k) { return k === 'picareta' ? this.axe ? 1 : 0 : (k === 'hook' || k === 'teia' ? this.hookCool : k === 'sal' ? this.saltCool : this.reloads[k] || 0) / (I_[k].cool * (k === 'sal' ? 1 : this.H.attr.reload)) || 0; },
  /** the barrier that stops bullets stops the thrown iron too; the rope goes through */
  sealed(k) { const t = this.g.task; if (I_[k].brew || k === 'carretel' || k === 'lampiao' || k === 'botas' || k === 'hook' || k === 'teia' || k === 'sal' || this.on('tsukuyomi') || !t?.seal?.('rifle')) return false; t.fizzle('rifle'); return true; },

  // ---- slots ----
  kitKeys(I, S) {
    if (this.st === 'aim') return this.aimKeys(I); if (this.st === 'beam') return this.rayKeys(I); const i = [0, 1, 2].findIndex(n => I.buffered('slot' + n)), g = this.g;
    if (i >= 0) {
      const id = this.slot(i), A = I_[id], tax = !S.busy || !S.spent || this.awake > 0 ? 0 : R.cost.cancel; if (!A) { I.consume('slot' + i); g.hud.lack('#slots'); g.audio.ui(2); return false; }
      if (this.recast(id)) { I.consume('slot' + i); return true; }
      const no = this.refuse(id); if (no) { I.consume('slot' + i); g.task?.fizzle?.(id); g.hud.lack(`[data-s="${id}"]`); g.audio.ui(2); return false; }
      if (A.quick ? S.defOk || S.spent || this.st === 'attack' : !S.busy || this.st === 'attack' && this.fired || S.spent) { I.consume('slot' + i); if (this.energy < A.cost + tax) { g.hud.deny(); g.audio.ui(2); return false; } if (tax) this.cancel(); this.energy -= A.cost; this.cast(id, S.lean); return true; }
    }
    if (I.buffered('aim') && !S.busy && this.st !== 'charge') { I.consume('aim'); const T = this.tools; if (!T.length) return false; if (this.toolWait(this.gun)) { g.hud.lack(`[data-s="${this.gun}"]`); g.audio.ui(2); return false; } if (this.sealed(this.gun)) return false; if (this.gun === 'sal') { this.pourSalt(); return true; } this.startAim(); if (I_[this.gun].brew) g.hud.call(this.toolName(this.gun), this.pal.a, 1); return true; } return false;
  },
  cast(id, lean) { this.trail.clear(); if (id === 'hound') { this.houndHit = 0; this.away = lean === 'back'; } if (SKILLS[id]) this.castSkill(id); else if (I_[id].way) this.startSpecial(I_[id].way); else this.startArt(id); },

  // ---- Passo do Cão-de-Caça ----
  houndStep(k, dt) {
    const g = this.g, f = g.fx, B = g.boss, IN = .08, OUT = .30; this.sinceDodge = 0;
    if (k < IN) { this.face(20 * dt); this.vel.multiplyScalar(Math.exp(-14 * dt)); return; }
    if (this.fired < 1) {
      this.fired = 1; const d = this.toBoss(), D = this.pos.distanceTo(B.pos), lim = g.arenaR - 1.1, big = B.mounted ? 4.2 : 1.85 + B.girth * 1.2; this.from = this.pos.clone(); this.fangs(this.from.clone()); let to = null;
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
  bloom() { const g = this.g, f = g.fx, p = this.chest(); this.seeds = 0; this.wind = I_.dandelion.time; g.audio.noise(.8, .4, 400, 3200, { Q: 1.2, a: .05 }); g.audio.tone(660, 1320, .5, .14, 'triangle', { wet: .7 }); f.tornado(this.pal, this.pos, 1.5, 3.4, .55); for (let i = 0; i < 3; i++) f.ring(i % 2 ? '#ffffff' : this.pal.a, this.pos, .3, 3 + i * 1.3, .35 + i * .1, { w: .14 }); f.dustRing(this.pos, 2.6); for (let i = 0; i < 26; i++) this.seed(p, 3.2); lights.flash(p, this.pal.a, 12, .5, 1.3); this.fig.flash(this.pal.hot, .3, 8); g.shake(.2); },
  /** one seed of the dandelion, drifting */
  seed(p, sp = .7) { const c = this.g.fx; c.add.emit({ p: p.clone().add(V(rand(-.1, .1), rand(-.1, .1), rand(-.1, .1))), v: V(rand(-1, 1), rand(-.2, 1.2), rand(-1, 1)).multiplyScalar(sp), life: rand(.6, 1.3), s: rand(.07, .13), s1: .05, g: -.5, d: 1.6, c: Math.random() < .5 ? '#ffffff' : this.pal.a, pow: .9, t: 3 }); },

  // ---- Lâmina de Vento ----
  windBlade() {
    const g = this.g, f = g.fx, W = I_.windblade, P = this, p = this.at(1.2).addScaledVector(yawDir(this.yaw), 1.4), m = f.crescent(this.pal), big = this.wind > 0 ? 1.35 : 1, tilt = -.42; let yaw = this.yaw, t = 0, em = 0;
    g.audio.swing(1); g.audio.noise(.55, .36, 900, 4200, { Q: 2 }); f.arc(this.pal, this.at(1.15), this.yaw, tilt, 3, .24); f.ring(this.pal.a, p, .2, 2.6, .28, { up: true, face: yawDir(yaw), w: .14 }); f.dustRing(this.pos, 1.8); g.shake(.2); this.vel.addScaledVector(yawDir(yaw), -4);
    let back = 0, bit = 0; const span = .85; // out and home again: it may cut him once on each way
    g.addHaz({ friendly: 1, step: dt => {
      t += dt; const B = g.boss, goal = back ? P.pos : B.pos, want = Math.atan2(goal.x - p.x, goal.z - p.z); if (back) yaw = turnTo(yaw, want, 9 * dt); else if (Math.abs(wrap(want - yaw)) < 1.3 && !bit) yaw = turnTo(yaw, want, 1.7 * dt); const d = yawDir(yaw); p.addScaledVector(d, W.speed * (back ? Math.min(1, .25 + (t - back) * 3) : 1) * dt); p.y = damp(p.y, 1.2 + (B.airborne ? B.alt : 0), 6, dt); m.set(p, yaw, tilt * (back ? -1 : 1), 2.1 * big * Math.min(1, .45 + t * 6), Math.min(1, t * 14));
      g.task?.touch?.('vento', p, p); if ((em += dt) > .022) { em = 0; f.speedLines(p, d, P.pal.a, 2); f.puff(p.clone().setY(.05), '#d9cbbd', 1, .7, 1.4, .3, .4); if (Math.random() < .5) P.seed(p, 1.5); }
      if (!bit && B.hittable && Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < (B.mounted ? 2.2 : 1.25 + B.girth)) { bit = 1; const air = B.airborne, q = B.hitPoint(p); P.strike(W.dmg, W.post, { heavy: 1, range: 60, hs: .08 }); B.react(air ? 'pop' : 'light', d, { push: back ? 4 : 6 }); f.arc(P.pal, q, yaw + .6, 1.1, 2.4, .3); f.arc(P.pal, q, yaw - .6, -1.1, 2.4, .3, -1); g.impact(.3, P.pal.hot); if (!back) t = Math.max(t, span - .16); }
      if (!back && (t > span || Math.hypot(p.x, p.z) > g.arenaR + 1)) { back = t; bit = 0; yaw += Math.PI; f.ring(P.pal.a, p, .3, 2, .28, { up: true, face: d, w: .16 }); g.audio.swing(1); }
      return !back || t - back < 1.6 && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > .9;
    }, end: () => m.end() });
  },

  // ---- Wakaze: the charge. The cutscene is in duel.js ----
  palmL(o = V()) { const q = this.rig; return o.copy(q.palmL).applyQuaternion(q.q[q.hand.L]).add(q.p[q.hand.L]).applyMatrix4(q.root); },
  endOrb() { this.orb?.end(); this.orb = null; },
  startWakaze() { const g = this.g, A = I_[this.kit.ult]; if (!g.duel.canUlt(R.ult.range + 4)) return false; this.energy -= A.start; this.zen = 0; this.zenReady = false; this.trail.clear(); this.endOrb(); this.wk = { ph: 0, s: .05, near: 0 }; this.set('wakaze', 'waForm'); this.tint(); this.orb = g.fx.rasen(this.pal); g.hud.call(A.name, this.pal.a); g.audio.noise(.7, .35, 300, 2600, { Q: 1, a: .45 }); g.audio.tone(180, 720, .6, .18, 'sawtooth', { a: .3 }); g.fx.dustRing(this.pos, 2); return true; },
  wakazeStep(dt, t) {
    const g = this.g, f = g.fx, B = g.boss, A = I_[this.kit.ult], W = this.wk, d = this.toBoss(), D = this.pos.distanceTo(B.pos);
    if (W.ph === 0) { this.face(14 * dt); this.vel.multiplyScalar(Math.exp(-14 * dt)); W.s = lerp(.05, .24, clamp(t / A.form)); const p = this.palmL(), q = V(rand(-1, 1), rand(-.6, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.7, 1.4)); if (Math.random() < .5) f.add.emit({ p: p.clone().add(q), v: q.multiplyScalar(-4.5), life: .2, s: .045, c: this.pal.a, pow: 1.8 }); g.shake(.02); if (t >= A.form) { W.ph = 1; this.t = 0; this.an.play(this.clips.waRun, { rate: 1.25 }); f.dustRing(this.pos, 2.6); f.crack(this.pos, 1.6, 3, this.pal.a); this.fig.ghost(this.pal.a, .4); g.audio.dodge(1); g.audio.noise(.9, .34, 700, 2400, { Q: 1 }); g.fov(8); } return; }
    if (W.ph === 1) {
      this.yaw = turnTo(this.yaw, Math.atan2(d.x, d.z), 9 * dt); this.vel.copy(yawDir(this.yaw)).multiplyScalar(A.speed); if ((this.gT = (this.gT || 0) - dt) < 0) { this.gT = .05; this.fig.ghost(this.pal.b, .28); f.speedLines(this.chest(), d, this.pal.a, 4); f.puff(this.pos, '#c9bdb4', 2, 1, 2.4, .3); }
      const touch = B.mounted ? 3.9 : 1.75 + B.girth; if (!W.near && D < touch + 2.6) { W.near = 1; if (B.st === 'idle' && !B.huge && Math.random() < A.slip[B.stage]) { B.slip(); return this.wakazeMiss(1); } } // a boss who is free and watching may slip aside
      if (D < touch) { if (!g.duel.canUlt(99, 1)) return this.wakazeMiss(); this.energy = Math.max(0, this.energy - (A.cost - A.start)); return g.duel.wakaze(); } if (t > A.rush || g.over) this.wakazeMiss(); return;
    }
    this.vel.multiplyScalar(Math.exp(-7 * dt)); if (t > .62) this.toMove();
  },
  wakazeMiss(slipped) { const g = this.g, f = g.fx, p = this.palmL(); this.wk.ph = 2; this.t = 0; this.an.play(this.clips.waHit, { rate: .8 }); this.endOrb(); f.burst(p, this.pal, .9); f.ring(this.pal.a, p, .3, 3.4, .35, { up: true, face: yawDir(this.yaw), w: .16 }); f.puff(p, '#e6f6f0', 6, .45, 3); g.audio.noise(.5, .35, 2400, 400, { Q: 1 }); g.shake(.25); if (slipped) g.hud.call('Ele escapa', '#ff9b8a', 1); },

  // ---- Rifle de Caça ----
  startAim() { const g = this.g, q = this.quarry(g.camYaw), c = q?.rig.world('chest'), y = c ? Math.atan2(c.x - this.pos.x, c.z - this.pos.z) : g.camYaw; this.set('aim', this.aimClip); this.trail.clear(); this.fig.tool(I_[this.gun].prop); this.fig.wield(1); this.aimAt = { y, p: 0, on: null, shot: 0, fresh: 1, q }; this.yaw = y; g.audio.noise(.05, .3, 1800, 900, { Q: 3 }); g.audio.noise(.05, .3, 2600, 1200, { Q: 3, at: .09 }); },
  get aimClip() { return { hook: 'aimHook', teia: 'teiaAim', picareta: 'aimThrow' }[this.gun] || I_[this.gun]?.aim || 'aim'; },
  /** Disparo Elétrico: the rifle comes to the shoulder and stays there until Light, a dodge, or the aim button */
  startVolt(id) { const k = this.stored; this.stored = 0; this.toolAt = this.tools.indexOf(SKILLS[id].gun); this.startAim(); Object.assign(this.aimAt, { stay: 1, volt: id, kept: k }); this.g.hud.call(SKILLS[id].name, this.pal.a); this.g.audio.zap(1); },
  /** heavy, while aiming: the next tool that is ready */
  /** the tool in hand is chosen at any moment (B, the wheel), and each hero keeps his choice */
  cycleTool(d) { const T = this.tools, a = this.st === 'aim' && this.aimAt; if (T.length < 2 || a && (a.shot || a.volt)) return false; this.toolAt = (this.toolAt % T.length + d + T.length) % T.length; (this.g.toolSel ||= {})[this.id] = this.toolAt; if (a) { this.fig.tool(I_[this.gun].prop); this.an.play(this.clips[this.aimClip]); this.t = 0; } this.g.audio.ui(0); return true; },
  swapTool() { const T = this.tools, g = this.g; for (let j = 1; j < T.length; j++) { const n = (this.toolAt + j) % T.length; if (this.toolWait(T[n])) continue; this.toolAt = n; (g.toolSel ||= {})[this.id] = n; const k = this.gun; this.fig.tool(I_[k].prop); this.an.play(this.clips[this.aimClip]); this.t = 0; g.hud.call(this.toolName(k), this.pal.a, 1); g.audio.ui(0); return true; } return false; },
  aimKeys(I) {
    if (I.buffered('heavy') && !this.aimAt.shot && !this.aimAt.volt) { I.consume('heavy'); this.swapTool(); return true; }
    const a = this.aimAt; for (const [k, go] of [['dodge', 'startDodge'], ['parry', 'startParry']]) if (I.buffered(k, .1)) { I.consume(k); if (k === 'dodge' && !this.tire(this.dodgeCost)) return false; this[go](); return true; }
    if (a.shot) return false; if (this.t > AIM.time && (I.buffered('light') || I.buffered('grab'))) { I.consume('light'); I.consume('grab'); if (I_[this.gun].brew) this.throwBrew(); else if (this.gun === 'botas') this.latch(); else if (this.gun === 'carretel') this.stake(); else if (this.gun === 'sal') this.pourSalt(); else if (this.gun === 'lampiao') this.setLamp(); else if (this.gun === 'hook' || this.gun === 'teia') this.throwHook(); else if (this.sealed(this.gun)) this.toMove(); else if (this.gun === 'picareta') this.throwPick(); else this.shoot(); return true; } if (a.stay ? I.buffered('aim') : !I.held('aim')) { I.consume('aim'); if (!a.stay && this.t < .25) a.stay = 1; else { this.toMove(); return true; } } return false;
  },
  aimStep(dt, t) { const a = this.aimAt, m = this.g.input.move, f = yawDir(a.y), r = V(-f.z, 0, f.x), w = this.g.cine ? 0 : I_[this.gun].walk, G_ = a.shot && I_[this.gun]; this.yaw = a.y; this.vel.lerp(f.multiplyScalar(m.y * w).addScaledVector(r, m.x * w), 1 - Math.exp(-(G_?.drag || 14) * dt)); /* while the recoil carries him his feet do not answer */ if (a.shot && t > (G_?.after || AIM.after)) this.toMove(); },
  /** once per frame: the stick or mouse turns the sight, which drags a little when it crosses him */
  aimLook(dt) { const a = this.aimAt, L = this.g.input.look, k = AIM.turn * (a.beam && this.ray?.f ? this.ray.R.drag : a.on ? .6 : 1) * dt; if (a.fresh) { a.fresh = 0; const q = a.q !== undefined ? a.q : this.quarry(a.y); if (q) this.aimOn(q.rig.world('chest')); } const e = this.eye(), T = this.open ? this.quarry(a.y, .25) : this.g.boss, c = T ? T.rig.world('chest') : e.clone().addScaledVector(this.aimDir(), 14), b = Math.atan2(c.x - e.x, c.z - e.z), off = Math.abs(wrap(b - a.y)); if (T && a.T === T && off < .16) a.y += clamp(wrap(b - a.b), -.05, .05) * .8; /* a sight already on him follows most of his step */ a.T = T; a.b = b; const lx = clamp(L.x + (a.beam && this.ray?.f ? this.g.input.move.x : 0), -9, 9); a.y = wrap(a.y - lx * k); /* k is less while a ray pours out */ a.p = clamp(a.p - L.y * k * .75, ...AIM.pitch);
    // a ray keeps to him by itself while no hand moves the sight: firmly as he gathers, slowly once it burns
    if (a.beam) { a.hand = Math.abs(lx) + Math.abs(L.y) > .05 ? .6 : Math.max(0, (a.hand || 0) - dt); if (!a.hand) { const v = this.ray?.f ? this.ray.R.drag * .8 : 7, q = wrap(b - a.y), r = Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z)) - a.p; a.y = wrap(a.y + clamp(q, -v * dt, v * dt)); a.p = clamp(a.p + clamp(r, -v * dt, v * dt), ...AIM.pitch); } }
    a.on = this.sight()?.part || null; },
  /** point the sight at c; the eye swings with it, so settle in a few turns */
  aimOn(c) { const a = this.aimAt; for (let i = 0; i < 6; i++) { const e = this.eye(); a.y = Math.atan2(c.x - e.x, c.z - e.z); a.p = clamp(Math.atan2(c.y - e.y, Math.hypot(c.x - e.x, c.z - e.z)), ...AIM.pitch); } },
  aimDir(o = V()) { const a = this.aimAt, c = Math.cos(a.p); return o.set(Math.sin(a.y) * c, Math.sin(a.p), Math.cos(a.y) * c); },
  /** where the camera sits while aiming: over the right shoulder */
  eye() { const y = this.aimAt.y, [s, b, h] = this.aimAt.beam ? [1.75, 3.1, 2.15] : [.50, 1.45, 1.60]; const e = this.at(h).add(V(-Math.cos(y) * s - Math.sin(y) * b, 0, Math.sin(y) * s - Math.cos(y) * b)), r = Math.hypot(e.x, e.z), m = TUNE.camera.maxRadius - .05; if (r > m && !this.open) { e.x *= m / r; e.z *= m / r; } /* the open land has no rim to keep the eye inside */ return e; },
  aimCam() { const e = this.eye(); return { pos: e, look: e.clone().addScaledVector(this.aimDir(), 14), fov: this.aimAt.beam ? 50 : this.aimAt.shot ? 44 : 38, kp: this.t < .22 ? 20 : 60 }; },
  /** first solid part on the line of sight: { part, p, d } */
  sight() { const a = this.eye(), d = this.aimDir(), far = 45; return this.struck(a, a.clone().addScaledVector(d, far), AIM.near); },
  /** first solid part of him on the line from a to b, further than `from` metres along it */
  struck(a, b, from = 0, pad = .035) {
    const far = a.distanceTo(b), d = b.clone().sub(a).normalize(); if (far < 1e-4) return null; let hit = null, B = null; const test = (part, p, q, r) => { near(a, b, p, q, N); const at = N.s * far; if (N.d < r && at > from && (!hit || at < hit.d - (part === 'head' ? .35 : 0) && !(hit.part === 'head' && at > hit.d - .35))) hit = { part, B, d: Math.max(.5, at - r * .7) }; };
    for (B of this.sightList()) { if (!B.hittable || !B.rig.vol) continue; for (const n in B.rig.vol) { const v = B.rig.vol[n], s = B.rig.scale; test(n === 'head' ? 'head' : 'body', v.a.clone().applyMatrix4(B.rig.root), v.b.clone().applyMatrix4(B.rig.root), v.r * s + pad); } if (B.mounted && B.beast) for (const c of B.beast.solid()) test('body', c.a, c.b, c.r + pad); }
    if (hit) { const w = this.landHit(a, d, hit.d, from + .3); if (w !== null && w < hit.d - .5) return null; hit.p = a.clone().addScaledVector(d, hit.d); } return hit;
  },
  /** a shotgun's cone: a fixed ring of pellets round the sight, each with its own line. { hits, head, part, B, p, ends, dmg } */
  scatter(G_) {
    const e = this.eye(), d = this.aimDir(), side = V(-d.z, 0, d.x).normalize(), up = V().crossVectors(side, d), out = { hits: 0, head: 0, dmg: 0, ends: [], B: null, p: null };
    for (let i = 0; i < G_.pellets; i++) {
      const a = i * 2.399963, k = G_.spread * Math.sqrt((i + .15) / G_.pellets), q = d.clone().addScaledVector(side, Math.cos(a) * k).addScaledVector(up, Math.sin(a) * k).normalize(), h = this.struck(e, e.clone().addScaledVector(q, G_.reach), AIM.near, G_.fat);
      out.ends.push(h ? h.p : e.clone().addScaledVector(q, this.landHit(e, q, G_.reach) ?? G_.reach));
      if (!h || out.B && h.B !== out.B) continue; const far = h.p.distanceTo(this.pos), fall = 1 - .85 * clamp((far - G_.near) / (G_.full - G_.near)); /* the lead is spent by `full` metres */ out.B = h.B; out.p ||= h.p; out.hits++; if (h.part === 'head') out.head++; out.dmg += (h.part === 'head' ? G_.head : G_.dmg) * fall;
    }
    return out;
  },
  /** what the shot does to the one who fires: thrown back, the muzzle jumps, the lens takes it, and the ground under a heavy kick gives up its dust */
  recoil(G_, d) {
    const g = this.g, f = g.fx, hard = G_.kick / 17; this.aimAt.p = clamp(this.aimAt.p + G_.climb, ...AIM.pitch); this.vel.addScaledVector(d, -G_.kick).setY(0); g.shake(G_.shake, d.clone().negate()); g.jolt(d.clone().negate(), G_.shake * .35, hard > .5); g.fov(2 + 9 * hard); g.input.rumble(1, .4 + .6 * hard, 90 + 180 * hard | 0);
    if (hard > .4) { f.dustRing(this.pos, 1 + 2 * hard); f.puff(this.pos.clone().setY(.15), '#b9ada2', 4 + 8 * hard | 0, .7, 1.5 + 2 * hard, .5); }
  },
  shoot() {
    if (!this.aimAt.volt && I_[this.gun].pellets) return this.blast(I_[this.gun]);
    const g = this.g, f = g.fx, V_ = SKILLS[this.aimAt.volt], G_ = V_ || I_[this.gun], h = this.sight(), d = this.aimDir(), m = this.tip(), end = h ? h.p : this.eye().addScaledVector(d, this.landHit(this.eye(), d, 45) ?? 32); g.task?.touch?.('rifle', this.eye(), end.clone().addScaledVector(d, .9)); if (h) this.found(h.B); const B = h?.B || g.boss; this.aimAt.shot = 1; this.t = 0; if (!V_) this.reloads[this.gun] = G_.cool * this.H.attr.reload; else this.volt(m, end); this.an.play(this.clips[!V_ && G_.fire || 'gunshot']); if (!this.open && end.y < 0) end.lerp(m, clamp(-end.y / (m.y - end.y)));
    const r = f.ray({ a: '#ffd9a0', b: '#ff9a3a', hot: '#ffffff', style: 0 }); r.life(.16, k => r.set(m, end, .030 * (1 - k), 1 - k)); f.star(m, '#ffd9a0', 1.7, .09, 3); f.sparks(m, '#ffc27a', 12, 12, { dir: d, spread: .5, life: .25 }); f.puff(m, '#e9e0d8', 4, .38, 1.6, .6, .5); lights.flash(m, '#ffb65a', 10, .16, 1.6); g.audio.noise(.07, .9, 5200, 1400, { Q: .4 }); g.audio.tone(170, 38, .3, .8); g.audio.noise(.8, .3, 1400, 220, { type: 'lowpass', wet: .8, at: .02 }); g.audio.noise(.05, .28, 2200, 1100, { Q: 3, at: .34 }); this.recoil(V_ ? I_[this.gun] : G_, d);
    if (!h) { f.sparks(end, '#ffcf8a', 10, 7); return; }
    const head = h.part === 'head', dmg = (head ? G_.head : G_.dmg) * g.combo.scale * (this.awake > 0 ? R.awake.dmg : 1) * (V_ ? 1 + this.aimAt.kept * SKILLS.absorve.store : 1) * this.H.attr.ranged, dir = this.toBoss(), was = B.airborne; g.combo.hit(dmg); B.damage(dmg, V_ ? V_.post : G_.post[head ? 1 : 0], { heavy: 1 }); B.react(was ? 'pop' : V_ || G_.dmg > 50 || head && G_.push > 5 ? 'break' : 'light', dir, { push: V_ ? 9 : G_.push }); if (V_) this.spread(); this.gain(TUNE.aura.shot);
    const heavy = V_ || G_.dmg > 50; f.star(end, '#ffe0b0', heavy ? head ? 2.8 : 2.1 : head ? 1.7 : 1.1, .14); f.sparks(end, '#ffcf8a', heavy ? head ? 36 : 26 : head ? 14 : 8, heavy ? 15 : 9, { dir: d, spread: .9 }); B.fig.geki(dir, heavy || head ? 1 : .5); g.audio.hit(heavy ? 1.3 : .7); g.hitstop((V_ ? [.07, .14] : G_.stop)[head ? 1 : 0]); if (head) g.hud.call('Na cabeça', '#ffd27a', 1); if (heavy) { g.impact(head ? .45 : .28, '#e8d8c4', end); g.shake(.3, d); f.puff(end, '#cfc4ba', 7, .7, 2.6, .5, .5); }
  },

  /** both barrels: every pellet draws its own streak, and what lands is one blow */
  blast(G_) {
    const g = this.g, f = g.fx, h = this.scatter(G_), d = this.aimDir(), m = this.tip(); g.task?.touch?.('rifle', this.eye(), this.eye().addScaledVector(d, (this.landHit(this.eye(), d, G_.reach) ?? G_.reach) + .9)); if (h.B) this.found(h.B); const B = h.B || g.boss; this.aimAt.shot = 1; this.t = 0; this.reloads[this.gun] = G_.cool * this.H.attr.reload; this.an.play(this.clips[G_.fire]);
    for (const end of h.ends) { if (!this.open && end.y < 0) end.lerp(m, clamp(-end.y / (m.y - end.y))); const r = f.ray({ a: '#ffd9a0', b: '#ff9a3a', hot: '#ffffff', style: 0 }); r.life(.11, k => r.set(m, end, .014 * (1 - k), .8 * (1 - k))); if (!h.B) f.sparks(end, '#ffcf8a', 3, 5); }
    f.star(m, '#ffd9a0', 1.9, .09, 4); f.sparks(m, '#ffc27a', 26, 14, { dir: d, spread: .8, life: .28 }); f.puff(m, '#d9d0c8', 9, .55, 2.4, .7, .6); lights.flash(m, '#ffb65a', 9, .15, 1.8); g.audio.noise(.11, 1, 3600, 700, { Q: .4 }); g.audio.tone(120, 30, .4, .95); g.audio.noise(1, .38, 1100, 160, { type: 'lowpass', wet: .8, at: .02 }); g.audio.noise(.06, .3, 1900, 900, { Q: 3, at: .42 }); this.recoil(G_, d);
    if (!h.hits) return;
    const head = h.head * 2 > h.hits, k = Math.min(1, h.dmg / (G_.pellets * G_.dmg)) /* how much of the lead arrived, distance counted */, dmg = h.dmg * g.combo.scale * (this.awake > 0 ? R.awake.dmg : 1) * this.H.attr.ranged, dir = this.toBoss(), was = B.airborne; g.combo.hit(dmg); B.damage(dmg, G_.post[head ? 1 : 0] * k, { heavy: 1 }); /* most of the lead from close by throws him off his feet */ const close = k > .6 && h.p.distanceTo(this.pos) < G_.near + 1 && !B.C.big; if (!(close && !was && B.react('blast', dir, { speed: G_.push }))) B.react(was ? 'pop' : k > .5 ? 'break' : 'light', dir, { push: 4 + 8 * k }); this.gain(TUNE.aura.shot);
    f.star(h.p, '#ffe0b0', 1 + k, .12); f.sparks(h.p, '#ffcf8a', 10 + 24 * k | 0, 13, { dir: d, spread: 1 }); B.fig.geki(dir, k); g.audio.hit(.8 + .7 * k); g.hitstop(G_.stop[0] + (G_.stop[1] - G_.stop[0]) * k); g.shake(.45 * k, d); if (k > .5) { g.impact(.4 * k, '#e8d8c4', h.p); f.puff(h.p, '#cfc4ba', 12, 1, 3.4, .6, .6); } if (head) g.hud.call('Na cabeça', '#ffd27a', 1);
  },

  /** the bullet's trail of lightning */
  volt(a, b) { const g = this.g, f = g.fx; for (let i = 0; i < 4; i++) f.bolt(a, b.clone(), i % 2 ? '#ffffff' : this.pal.a, i ? .09 : .2, .3 + i * .06, .5 + i * .2); const r = f.ray(this.pal); r.life(.35, k => r.set(a, b, .16 * (1 - k * k), 1 - k)); for (let i = 1; i < 4; i++) f.ring(this.pal.a, a.clone().lerp(b, i / 4), .2, 1.4, .26, { up: true, face: this.aimDir(), w: .2 }); g.audio.thunder(1); g.audio.zap(1.4); g.shake(.6); g.impact(.8, this.pal.hot, a); g.fov(9); },
  /** and what it leaves running through him */
  spread() { const g = this.g, B = g.boss, f = g.fx; for (let i = 0; i < 5; i++) this.after(.12 + i * .14, () => { if (B !== g.boss || !B.hittable) return; const c = B.rig.world('chest'); for (let k = 0; k < 3; k++) f.bolt(c, c.clone().add(V(rand(-2.2, 2.2), rand(-1.2, 1.4), rand(-2.2, 2.2))), k ? this.pal.a : '#ffffff', .06, .22, .5); this.sting(12, 3); g.audio.zap(.8 + i * .1); }); },

  // ---- Corda com gancho, and Teia de Aura ----
  /** where the sight rests: on him, else on the floor, else the far end of the rope */
  aimPoint(range) {
    const e = this.eye(), d = this.aimDir(), h = this.sight(); if (h) return { p: h.p, boss: h.B };
    if (this.open) { const s = this.landHit(e, d, range); return { p: e.addScaledVector(d, s === null ? range : Math.max(.5, s - .5)) }; }
    let t = d.y < -.03 ? e.y / -d.y : range; t = Math.min(t, range); const p = e.addScaledVector(d, t), r = Math.hypot(p.x, p.z), lim = this.g.arenaR - .7; if (r > lim) { p.x *= lim / r; p.z *= lim / r; } p.y = Math.max(0, p.y); return { p };
  },
  throwHook() {
    const g = this.g, web = this.gun === 'teia', A = I_[this.gun], open = this.open, t = this.aimPoint(open ? A.range * 1.8 : A.range), B = t.boss || g.boss, to = t.p.clone().setY(0); if (t.boss) this.found(B); g.task?.touch?.(this.gun, this.eye(), t.p);
    if (t.boss) { const back = this.pos.clone().sub(B.pos).setY(0).normalize(); to.copy(B.pos).addScaledVector(back, 1.7 + B.girth).setY(0); }
    const r = Math.hypot(to.x, to.z), lim = g.arenaR - .7; if (r > lim) { to.x *= lim / r; to.z *= lim / r; }
    /* the web: a foe off his balance is the light end of the strand, and he is the one who moves */
    const pull = web && t.boss && B.movable && !B.C.big && !B.huge && (B.airborne || ['stagger', 'recoil', 'crumple', 'broken', 'blown', 'down'].includes(B.st)); if (pull) to.copy(this.pos).setY(0);
    const d = (pull ? B.pos : to).clone().sub(this.pos).setY(0), L = to.distanceTo(this.pos.clone().setY(0)); if (d.length() > .1) this.yaw = Math.atan2(d.x, d.z);
    this.aimAt.shot = 1; this.hookCool = A.cool * this.H.attr.reload; this.set('zip', web ? 'teiaCast' : 'hookShot'); this.airSteps = 0;
    /* on open land the rope also lifts him: up a bank, onto a wall, from where Mikhail can glide */ const T = g.arena.tr, lift = open && !pull, y1 = lift ? Math.max(g.arena.y(to.x, to.z), t.boss ? 0 : t.p.y - .2) + T.h : null;
    // the web is a thread of aura that leaves his hand as the arm snaps out; the rope is thrown at once
    const rope = web ? null : new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1, 5, 1, true).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#8a7048' })), head = web ? null : this.thrown('hook'), fio = web ? new Fio(g.scene, 'aura', 1.9 /* read from the fight camera, far off */) : null; if (rope) { rope.frustumCulled = false; g.scene.add(rope); }
    this.zip = { from: this.pos.clone(), to, anchor: t.p.clone().setY(open ? t.p.y : Math.max(.05, t.p.y)), y0: lift ? T.h + this.alt : null, y1, fly: clamp(t.p.distanceTo(this.pos) / 90, .06, .16), go: clamp(Math.max(L, lift ? Math.abs(y1 - T.h - this.alt) : 0) / A.speed, .08, lift ? 1.3 : .6), wind: web ? .1 : 0, done: 0, rope, head, fio, web, pull, boss: t.boss && B };
    g.audio.noise(.3, .4, 900, 3600, { Q: 2 }); g.audio.swing(1);
  },
  zipStep(dt, t) {
    const g = this.g, f = g.fx, Z = this.zip; if (!Z) return this.toMove(); this.vel.set(0, 0, 0);
    t -= Z.wind; if (t < Z.fly) return; if (!Z.bit) { Z.bit = 1; const B = Z.boss; if (Z.web && B && B === g.boss && B.hittable) { B.damage(I_.teia.shock, 6, { quiet: 1 }); f.bolt(this.chest(), Z.anchor, this.pal.a, .1, .3, .5); g.audio.zap(1); if (Z.pull) { this.tug(.4, 24, 1.7 + B.girth, this.pos); if (B.airborne) B.react('pop', this.toBoss().negate(), { push: 0 }); } } f.sparks(Z.anchor, '#ffcf8a', 12, 7); f.ring('#d9cbbd', Z.anchor, .1, 1, .2, { up: true, face: yawDir(this.yaw), w: .2 }); g.audio.noise(.08, .6, 3000, 900, { Q: 4 }); g.input.rumble(.5, .5, 90); g.fov(7); if (Z.web) this.an.play(this.clips[Z.pull ? 'teiaPull' : 'teiaZip'], Z.pull ? { rate: 1.2, t: .06 } : { rate: clamp(.3 / Math.max(.12, Z.go * .7), 1, 2.6) }); }
    const u = clamp((t - Z.fly) / Z.go); this.pos.lerpVectors(Z.from, Z.to, u * u * (3 - 2 * u)); const arc = Math.sin(u * Math.PI) * Math.min(.9, Z.from.distanceTo(Z.to) * .08); this.valt = 0;
    if (Z.y1 === null) this.alt = arc; else { const T = g.arena.tr, k = u * u * (3 - 2 * u), y = Math.max(lerp(Z.y0, Z.y1, Math.min(1, k * 1.25)) + arc, T.height(this.pos.x, this.pos.z) + .05); this.alt = y - T.h; T.peak = y; /* the rope breaks the fall */ }
    if ((this.gT = (this.gT || 0) - dt) < 0) { this.gT = .05; this.fig.ghost(this.pal.b, .22); f.speedLines(this.chest(), Z.to.clone().sub(Z.from).normalize(), this.pal.a, 3); }
    if (u < 1) return; if (!Z.done) { if (Z.y1 === null) this.alt = 0; f.dustRing(this.pos, 1.6); g.audio.dodge(); if (Z.web && Z.y1 === null && !Z.pull) this.an.play(this.clips.teiaLand, { t: .05, rate: 1.3 }); }
    // the web lets him finish the gesture (the landing, or the heave), but any order of the player cuts it short
    Z.done += dt; const I = g.input, busy = Math.hypot(I.move.x, I.move.y) > .3 || ['light', 'heavy', 'dodge', 'parry', 'skill', 'grab', 'aim'].some(k => I.buffered(k)); if (!Z.web || Z.y1 !== null || busy || Z.done > (Z.pull ? .26 : .2)) this.toMove();
  },
  endZip() { const Z = this.zip; if (!Z) return; this.zip = null; if (Z.y1 === null) this.alt = 0; if (Z.fio) Z.fio.dispose(); else { this.g.scene.remove(Z.rope); Z.rope.geometry.dispose(); Z.rope.material.dispose(); this.g.scene.remove(Z.head); } this.fig.steel(); /* the strand kept the weapon out of sight */ },

  // ---- Pedra de Sal ----
  setLamp() { this.set('cast', 'plant'); this.casting = 'lampiao'; this.trail.clear(); },
  cast_lampiao() { this.g.task?.lamp?.use(); },
  throwBrew() { this.set('cast', 'plant'); this.casting = this.gun; this.trail.clear(); },
  cast_frasco() { this.g.task?.brew?.use('frasco'); }, cast_oleo() { this.g.task?.brew?.use('oleo'); }, cast_isca() { this.g.task?.brew?.use('isca'); },
  pourSalt() { this.set('cast', 'plant'); this.casting = 'sal'; this.trail.clear(); this.g.audio.noise(.5, .3, 2600, 5200, { Q: 1.5 }); },
  cast_sal() {
    const g = this.g, f = g.fx, S = I_.sal, p = this.pos.clone().setY(0); g.task?.touch?.('sal', p, p); this.endSalt(); this.saltCool = S.cool * (BOON.relic?.('cravelha') ? .8 : 1);
    const G = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#f4f7ff', transparent: true, opacity: .92, depthWrite: false }), flat = (a, b) => new THREE.RingGeometry(a, b, 72).rotateX(-Math.PI / 2);
    for (const [a, b] of [[S.r - .14, S.r], [S.r * .62, S.r * .62 + .05]]) G.add(new THREE.Mesh(flat(a, b), mat));
    const grain = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.055), mat, 150), M = new THREE.Matrix4(); for (let i = 0; i < 150; i++) { const a = rand(6.283), r = i < 110 ? S.r + rand(-.28, .14) : rand(S.r); grain.setMatrixAt(i, M.makeTranslation(Math.sin(a) * r, .03, Math.cos(a) * r)); } G.add(grain);
    G.position.copy(p).setY(.04); g.scene.add(G); this.salt = { p, h0: this.open ? g.arena.tr.h : null, t: S.time * this.H.attr.hold, arena: g.arena, m: G, mat, e: 0 };
    g.hud.call(S.name, '#ffffff', 1); f.ring('#ffffff', p, .3, S.r, .45, { w: .16 }); f.dustRing(p, S.r); f.glass(p.clone().setY(.3), this.pal, 14, 6); lights.flash(p.clone().setY(1), '#ffffff', 8, .4, 1.4); g.audio.glass(.9); g.audio.bell(); g.shake(.2);
  },
  saltStep(dt) {
    const g = this.g, C = this.salt; if (C.arena !== g.arena || (C.t -= dt) <= 0) return this.endSalt(); C.mat.opacity = .92 * Math.min(1, C.t / 2); if (C.h0 !== null) { C.m.position.y += C.h0 - g.arena.tr.h; C.h0 = g.arena.tr.h; } /* it stays on its own ground */
    if ((C.e -= dt) < 0) { C.e = .08; const a = rand(6.283), r = I_.sal.r * (this.salted && Math.random() < .5 ? rand(.15, .4) : 1), o = this.salted && r < I_.sal.r ? g.boss.pos : C.p; g.fx.add.emit({ p: V(o.x + Math.sin(a) * r, .05, o.z + Math.cos(a) * r), v: V(0, rand(.8, 2), 0), life: .7, s: .06, c: '#ffffff', pow: 1.2 }); }
  },
  endSalt() { const C = this.salt; if (!C) return; this.salt = null; this.g.scene.remove(C.m); C.m.traverse(o => o.geometry?.dispose()); C.mat.dispose(); },

  // ---- Picareta ----
  /** a tool loose in the world, drawn with the fighter's own paint and ink. Its origin is the middle of the haft */
  thrown(id) { const G = new THREE.Group(), P = prop(id), mid = (P.hold.lo + P.hold.hi) / 2; for (const m of this.fig.bm) { const q = new THREE.Mesh(P.geo, m.material); q.frustumCulled = false; q.position.y = -mid; G.add(q); } G.children[0].layers.enable(2); G.rotation.order = 'YXZ'; this.g.scene.add(G); return G; },
  throwPick() {
    const g = this.g, A = I_.picareta, h = this.sight(), e = this.eye(), end = h ? h.p : e.addScaledVector(this.aimDir(), this.landHit(e, this.aimDir(), 30) ?? 30);
    const from = this.at(1.5).addScaledVector(yawDir(this.yaw), .5), d = end.clone().sub(from).normalize();
    this.aimAt.shot = 1; this.t = 0; this.an.play(this.clips.toss1); this.axe = { h0: this.open ? g.arena.tr.h : null, t: 0, p: from, v: d.multiplyScalar(A.speed), yaw: this.yaw, spin: 0, flew: 0, mode: 'fly', arena: g.arena, m: this.thrown('picareta') }; this.axe.m.position.copy(from);
    this.fig.wm.visible = this.fig.wh.visible = false; g.audio.swing(1); g.audio.noise(.45, .35, 500, 1800, { Q: 2 }); g.shake(.12);
  },
  axeStep(dt) {
    const g = this.g, f = g.fx, A = I_.picareta, X = this.axe; if (X.arena !== g.arena) return this.endAxe(); /* the place changed under it: it is back on his belt */
    const open = X.h0 !== null; if (open) { X.p.y += X.h0 - g.arena.tr.h; X.h0 = g.arena.tr.h; X.m.position.copy(X.p); }
    const floor = open ? g.arena.y(X.p.x, X.p.z) : 0;
    if (X.mode === 'floor') { const far = Math.hypot(this.pos.x - X.p.x, this.pos.z - X.p.z); if (far < A.reach && Math.abs(this.alt + .2 - X.p.y) < 1.6 && this.st !== 'dead') { lights.flash(X.p, this.pal.a, 5, .2, .8); f.star(X.p.clone().setY(X.p.y + .4), this.pal.a, 1.1, .12); g.audio.ui(1); this.endAxe(); } else if (open && ((X.t += dt) > 7 || far > 28 && X.t > 2)) { g.hud.call('A picareta voltou', this.pal.a, 1); g.audio.ui(1); this.endAxe(); } else if ((X.gT -= dt) < 0) { X.gT = .9; f.glint(X.p.clone().setY(X.p.y + .25), this.pal.a, .6); } return; }
    const a = X.p.clone(); if (X.mode === 'drop') X.v.y -= 22 * dt; X.p.addScaledVector(X.v, dt); X.flew += X.v.length() * dt; X.spin += dt * (X.mode === 'fly' ? 22 : 12);
    if (X.mode !== 'floor' && g.task?.touch?.('picareta', a, X.p)) { X.v.multiplyScalar(-.2); X.v.y = 4; X.mode = 'drop'; }
    if (open && g.arena.tr.inside(X.p.x, X.p.z, X.p.y + g.arena.tr.h, .05)) { g.task?.touch?.('picareta', a, X.p); X.p.copy(a); X.v.x = X.v.z = 0; X.mode = 'drop'; }
    if (X.mode === 'fly') {
      const h = this.struck(a, X.p);
      if (h) {
        this.found(h.B); const B = h.B; const head = h.part === 'head', dmg = (head ? A.head : A.dmg) * g.combo.scale * (this.awake > 0 ? R.awake.dmg : 1) * this.H.attr.ranged, dir = X.v.clone().setY(0).normalize(), was = B.airborne; g.combo.hit(dmg); B.damage(dmg, head ? A.post * 1.6 : A.post, { heavy: 1 }); B.react(was ? 'pop' : head ? 'break' : 'light', dir, { push: 5 }); this.gain(TUNE.aura.shot);
        f.star(h.p, this.pal.a, head ? 2.6 : 1.8, .14); f.sparks(h.p, '#ffcf8a', head ? 30 : 18, 12, { dir: dir.clone().negate(), spread: .9 }); B.fig.geki(dir, 1); g.audio.hit(1); g.hitstop(head ? .14 : .09); g.shake(.25);
        // it comes off him and falls short, where it can be reached
        X.mode = 'drop'; X.p.copy(h.p); X.v.copy(dir).multiplyScalar(-(3.6 + B.girth * 2)); X.v.y = 5;
      } else if (X.flew > 26) { X.mode = 'drop'; X.v.multiplyScalar(.35); }
    }
    const r = Math.hypot(X.p.x, X.p.z), lim = g.arenaR - 1; if (r > lim && X.v.x * X.p.x + X.v.z * X.p.z > 0) { X.p.x *= lim / r; X.p.z *= lim / r; X.v.x = X.v.z = 0; X.mode = 'drop'; }
    const ground = open ? g.arena.y(X.p.x, X.p.z) : 0; if (X.p.y <= ground + .2) { // the point goes into the floor and stays there
      X.mode = 'floor'; X.gT = .3; X.t = 0; X.p.y = ground + .2; X.v.set(0, 0, 0); X.spin = 2.5; f.sparks(X.p, '#ffcf8a', 10, 6); f.dustRing(X.p.clone().setY(ground), .9); f.crack(X.p.clone().setY(ground), .7, 2.5, this.pal.a); g.audio.noise(.12, .6, 1800, 500, { Q: 3 });
    }
    X.m.position.copy(X.p); X.m.rotation.set(X.spin, X.yaw, 0);
  },
  endAxe() { if (!this.axe) return; this.g.scene.remove(this.axe.m); this.axe = null; },
  endTools() { this.endZip?.(); this.endAxe?.(); this.endSalt?.(); },

  // ---- every step, every frame ----
  kitTimers(dt) { const g = this.g; if (!this.kit) return; for (const n in this.reloads) this.reloads[n] = Math.max(0, this.reloads[n] - dt); this.hookCool = Math.max(0, this.hookCool - dt); this.saltCool = Math.max(0, this.saltCool - dt); if (this.salt && !g.cine) this.saltStep(dt); if (this.zip && this.st !== 'zip') this.endZip(); if (this.axe && !g.cine) this.axeStep(dt); if (this.wind > 0 && !g.cine && (this.wind -= dt) <= 0) { this.wind = 0; this.burstSeeds(); g.fx.ring(this.pal.a, this.pos, 1.6, .2, .4); for (let i = 0; i < 10; i++) this.seed(this.tip(), 1.4); } if (!this.sighting && this.aimAt) { const a = this.aimAt; if (a.volt && !a.shot && this.st !== 'dead') this.energy = Math.min(100, this.energy + SKILLS[a.volt].cost); if (!g.cine) { g.camYaw = this.aimAt.y; if (g.task && 'camYaw' in g.task) g.task.camYaw = this.aimAt.y; } this.aimAt = null; this.fig.wield(0); this.trail.clear(); } if (this.orb && this.st !== 'wakaze' && this.st !== 'ult') this.endOrb(); if (this.st !== 'art' && this.st !== 'ult' && !this.fig.group.visible) this.fig.group.visible = true; },
  /** the rifle follows the sight up and down, and the feet keep walking under it */
  kitPose(P, dt, lx, lz) { if (this.st === 'drink' && Math.hypot(lx, lz) > .3) { const L = this.an.loco(dt, lx, lz, 4.2); return { ...P, LF: L.LF, RF: L.RF }; } /* he drinks on the move */ const a = this.aimAt; if (!a || !this.sighting) return P; P = { ...P, am: 0 }; /* both hands are on the gun */ const q = a.p * (a.beam ? a.k : 1), c = Math.cos(q), n = Math.sin(q), Y = 1.22, tip = v => [v[0], v[1] * c + v[2] * n, v[2] * c - v[1] * n], arm = v => { const r = tip([v[0], v[1] - Y, v[2]]); return [r[0], r[1] + Y, r[2]]; }; // arms, gun and chest lean as one block, so the wrists keep their shape
    const o = { ...P, w: tip(P.w), e: P.e ? tip(P.e) : P.e, R: arm(P.R), L: arm(P.L), Rp: P.Rp ? tip(P.Rp) : P.Rp, Lp: P.Lp ? tip(P.Lp) : P.Lp, s: [P.s[0] - q * 46, P.s[1], P.s[2]], hd: [P.hd[0] - q * 12, P.hd[1], P.hd[2]] }; if (Math.hypot(lx, lz) > .4) { const L = this.an.loco(dt, lx, lz, 4.2); o.LF = L.LF; o.RF = L.RF; } return o; },
  kitRender(dt) {
    if (!this.kit) return; const f = this.g.fx, W = this.fig.uW; const Z = this.zip; if (Z?.web) { Z.fio.speed = 1 / Z.fly; Z.fio.update(dt, palm(this.fig, 'R'), Z.anchor, this.t >= Z.wind && !Z.done, Z.bit); this.fig.wm.visible = this.fig.wh.visible = false; } else if (Z) { const h = this.rig.world('haR'), u = clamp(this.t / Z.fly), p = h.clone().lerp(Z.anchor, u), d = p.clone().sub(h), L = d.length() || .001; Z.rope.position.copy(h); Z.rope.scale.set(1, L, 1); Z.rope.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); Z.head.position.copy(p); Z.head.quaternion.copy(Z.rope.quaternion); this.fig.wm.visible = this.fig.wh.visible = false; } this.trail.tint(this.edge); if (this.orb && this.st === 'wakaze') { const p = this.palmL(), s = this.wk.s; this.orb.set(p.addScaledVector(yawDir(this.yaw), s * .35).add(V(0, s * .5, 0)), s * (1 + .06 * Math.sin(this.g.time * 47)), 1); if (dt > 0 && Math.random() < .6) lights.flash(p, this.pal.a, 4, .1, .8); }
    const on = this.wind > 0 ? Math.min(1, this.wind) : 0, own = this.fig.wielding !== 1 && (forged(this.kit.weapon)?.aura || I_[this.kit.weapon].aura); W.uAura.value.set(on || !own ? this.pal.a : own).multiplyScalar(on * (.75 + .2 * Math.sin(this.g.time * 13)) || (own ? .5 + .2 * Math.sin(this.g.time * 6) : 0));
    /* a weapon with a light of its own gives off wisps of it */ if (own && dt > 0 && this.fig.group.visible && this.st !== 'aim' && Math.random() < .4) { const p = V(rand(-.03, .03), rand(this.fig.w.y0, this.fig.w.y1), rand(-.1, .1)).applyMatrix4(this.rig.weapon.m); f.add.emit({ p, v: V(rand(-.2, .2), rand(.4, 1.1), rand(-.2, .2)), life: rand(.35, .7), s: .06, s1: .01, c: own, pow: 1.6 }); } if (on && dt > 0 && this.fig.group.visible && this.st !== 'aim') { const y = rand(this.fig.w.y0, this.fig.w.y1), p = this.fig.bare ? this.rig.world(Math.random() < .5 ? 'haL' : 'haR', V()) : V(0, y, 0).applyMatrix4(this.rig.weapon.m); if (Math.random() < .28) this.seed(p); if (Math.random() < .12) f.ring(this.pal.a, p, .06, .34, .26, { up: true, face: this.fig.bare ? yawDir(this.yaw) : this.rig.weapon.dir.clone().transformDirection(this.rig.root), w: .22 }); }
  },
};
export { CAP };
