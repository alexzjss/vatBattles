// What a hero can do beyond the basic string: combo tree, air combo, chase, grab, specials, aura, awakening, stamina, dash.
// Mixed into Player. Data lives in arts.js, moments shared by both fighters in duel.js.
import { mundoDe } from '../vfx/tinta.js';
import { V, clamp, damp, lerp, turnTo, yawDir, rand } from '../core/math.js';
import { TUNE } from './tuning.js';
import { RULES as R } from './arts.js'; import { SKILLS, FORMS } from './skills.js';
import { lights } from '../vfx/vfx.js';
import { CAP, ITEMS } from './gear.js'; import { FORMA } from '../anim/heroPoses.js';
const LOCKED = new Set(['hurt', 'fall', 'dead', 'exec', 'win', 'intro', 'chase', 'ult', 'clash', 'rush', 'awaken', 'toss', 'suplex', 'melt', 'drop', 'wakaze', 'plunge', 'choked', 'zip']);
export const SAFE = new Set(['chase', 'ult', 'clash', 'rush', 'air', 'toss', 'suplex', 'melt', 'drop', 'plunge', 'choked']);
export const Techniques = {
  resetArts() { this.veil?.end(); this.veil = null; this.alt = 0; this.valt = 0; this.awake = 0; this.awoke = 0; this.stamina = R.stamina.max; this.rest = 0; this.lvl = 0; this.canAir = 0; this.grabCool = 0; this.art = null; this.fig.u.uAwake.value = 0; this.resetKit(); },
  get power() { const a = this.awake > 0 ? R.awake.dmg : 1; return this.wind > 0 ? Math.min(CAP.dmg, a * ITEMS.dandelion.dmg) : a; }, get haste() { const a = (this.awake > 0 ? R.awake.rate : 1) * (this.swift?.haste || 1); return this.wind > 0 ? Math.min(CAP.rate, a * ITEMS.dandelion.rate) : a; },
  at(y) { return this.pos.clone().setY(y + this.alt); },
  toBoss() { const b = this.g.boss.pos; return V(b.x - this.pos.x, 0, b.z - this.pos.z).normalize(); },
  /** where the stick points, seen from the duel: fwd, back, side or none */
  lean() { if (this.wish.lengthSq() < .16) return 'none'; const f = this.wish.clone().normalize().dot(this.toBoss()); return f > .55 ? 'fwd' : f < -.55 ? 'back' : 'side'; },
  spend(n) { if (this.energy < n) return false; this.energy -= n; return true; },
  cancel() { if (this.awake <= 0 && !this.spend(R.cost.cancel)) return false; const f = this.g.fx; f.ring('#ffffff', this.chest(), .2, 1.9, .24, { up: true, face: this.toBoss(), w: .14 }); this.fig.ghost('#ffffff', .3); this.g.audio.tone(700, 1500, .12, .16, 'triangle'); this.g.hud.call('Cancelado', '#ffffff', 1); return true; },

  /** a walk with nobody to fight: the weapon stays down and only the legs answer, jump and dodge */
  stroll(I) { if (I.buffered('light')) { I.consume('light'); this.g.task.examine?.(); } const go = I.buffered('dodge') && this.st === 'move', up = I.buffered('jump') && this.st === 'move' && this.alt <= 0; I.press = {}; if (up) { this.startJump(); return true; } if (!go || this.stamina < this.dodgeCost) return false; this.tire(this.dodgeCost); this.startDodge(); return true; },
  startJump() { const p = this.pos.clone().setY(this.alt); this.set('hop', 'jumpCoil'); this.falling = false; this.valt = 0; this.coil = TUNE.jump.coil; this.g.fx.dustRing(p, .6); },
  /** the legs let go */
  liftoff() { const p = this.pos.clone().setY(this.alt); this.coil = 0; this.an.play(this.clips.jumpUp); this.valt = TUNE.jump.up; this.alt = .02; this.g.fx.dustRing(p, 1.2); this.g.fx.puff(p, '#c9bdb4', 3, .7, 2, .3); this.g.audio.noise(.14, .2, 500, 1600, { Q: 1 }); },
  /** feet on the floor again: the longer the fall, the more it costs him */
  touch(speed) { const g = this.g, L = TUNE.land, k = clamp((speed - L.soft) / (L.hard - L.soft), .2, 1); this.an.land(k); this.vel.multiplyScalar(1 - L.slow * k); this.heavyT = L.drag * k; g.fx.dustRing(this.pos, 1.3 + k * 1.4); g.fx.puff(this.pos, '#c9bdb4', 3 + Math.round(k * 6), .8 + k * .4, 2 + k * 1.5, .3); g.audio.land(k); g.thud(L.sag * k); g.shake(.1 + k * .28); g.input.rumble(.2 + k * .5, .2, 60 + k * 120); },
  tryActions() {
    const g = this.g, I = g.input, T = TUNE, B = g.boss, st = this.st, t = this.t; if (st === 'clash' || st === 'rush') return g.duel.keys(I); if (g.cine) return false; if (g.task?.use?.(I) || g.trio?.use(I)) return true; if (g.task?.unarmed) return this.stroll(I);
    if (g.duel.window && I.buffered('dodge', .1)) { I.consume('dodge'); if (g.duel.window.t >= R.chase.lead) { this.startChase(); return true; } g.duel.shut(); return false; }
    if (LOCKED.has(st)) return false; if (st === 'air') return this.airKeys(I);
    // in the saddle or on the wind only these: get down, jump, let go
    if (st === 'ride') return this.rideKeys(I);
    if (st === 'glide') { if (this.fly.t > .3 && (I.buffered('jump') || I.buffered('dodge', .1) && I.device === 'kb')) { I.consume('jump'); I.consume('dodge'); this.glideEnd(false); return true; } return false; }
    for (const i of [0, 1]) if (I.buffered('assist' + i)) { I.consume('assist' + i); g.duel.press(i); }
    const A = this.art, last = A && A.hits.length ? A.hits[A.hits.length - 1].t / this.artRate : .5;
    const spent = (st === 'heavy' && this.fired >= 1 && !this.whiffed) || (st === 'art' && t > last + .02) || (st === 'skill' && t > .6);
    const busy = { attack: t < this.cancelT, heavy: t < this.cancelT, skill: t < .62, riposte: t < .55, dodge: t < T.dodge.cancel, parry: t < T.parry.recover && !this.parryOk, art: t < this.cancelT, cdash: t < .06, cast: 1, passo: t < SKILLS[this.step_]?.next }[st];
    // defence cuts offence at almost any time: that is what keeps it responsive. After a heavy blow it costs a little aura.
    const defOk = !busy || st === 'attack' || (st === 'heavy' && t < .3) || (st === 'parry' && t > .12) || (st === 'dodge' && this.el === 'Wind' && this.airSteps < 2 && t > .2) || (st === 'art' && !A.special && t < A.hits[0]?.t * .55);
    if (this.kit && (st === 'aim' || st !== 'riposte')) { if (this.kitKeys(I, { busy, spent, defOk, lean: this.lean() })) return true; if (this.st === 'aim' || this.st === 'beam') return false; }
    if (I.buffered('parry', .1) && st !== 'riposte' && (defOk || (spent && this.cancel()))) { I.consume('parry'); this.startParry(); return true; }
    const lean = this.lean(), dist = this.pos.distanceTo(B.pos);
    if (I.buffered('dodge') && st === 'dodge' && t > .015 && t < .32 && (lean === 'none' || lean === 'fwd') && dist > 2.9) { I.consume('dodge'); if (this.tire(R.stamina.dash)) { this.startDash(); return true; } return false; }
    if (I.buffered('dodge') && !(st === 'parry' && t < .06) && (defOk || spent)) { I.consume('dodge'); const cost = this.dodgeCost; if (this.stamina < cost * (this.swift?.tire || 1)) this.tire(cost); else if (defOk || this.cancel()) { this.tire(cost); this.startDodge(); return true; } }
    if (this.alt <= 0 && I.buffered('jump') && (st === 'move' || st === 'dodge' && t > .2 || st === 'attack' && t > this.cancelT)) { I.consume('jump'); this.startJump(); return true; }
    const free = !busy || st === 'attack' || st === 'parry';
    if (B.execReady && dist < (g.task?.reach ?? 6.5) && (I.buffered('heavy') || (I.buffered('light') && !I.held('charge'))) && free && !this.comboLive) { I.consume('heavy'); I.consume('light'); this.startExec(); return true; }
    if (this.riposteT > 0 && st !== 'riposte' && (I.buffered('light', .3) || I.buffered('heavy', .3)) && t > .06) { I.consume('light'); I.consume('heavy'); this.startRiposte(); return true; }
    const mod = I.held('charge');
    if (g.task?.seal?.('ult') && (I.buffered('ult') || mod && I.buffered('skill'))) { I.consume('ult'); I.consume('skill'); if (free) g.task.fizzle('ult'); return false; }
    if (free && (I.buffered('ult') || (mod && I.buffered('skill')))) { I.consume('ult'); I.consume('skill'); if (g.task?.ult?.()) return true; if (ITEMS[this.kit?.ult]?.start ? this.startWakaze() : g.duel.ult()) return true; }
    if (free && (I.buffered('awaken') || (mod && this.H.form && I.buffered('heavy')))) { if (g.task?.seal?.('awaken')) { I.consume('awaken'); I.consume('heavy'); g.task.fizzle('awaken'); return false; } I.consume('awaken'); if (this.H.form) I.consume('heavy'); if (this.startAwaken()) return true; }
    if (busy) return false;
    if (this.canAir > 0 && B.st === 'air' && (I.buffered('light') || I.buffered('heavy') || I.buffered('dodge'))) { I.consume('dodge'); this.startAir(); return true; }
    if (I.buffered('grab') && g.task?.grab?.(this)) { I.consume('grab'); return true; }
    if (I.buffered('grab')) { I.consume('grab'); if (this.grabCool > 0) { g.hud.call('Agarrão ainda não', '#d9cfc4', 1); g.audio.ui(2); } else { this.grabCool = R.grab.cool; this.startArt('grab'); return true; } }
    const n = st === 'attack' ? this.ci + 1 : this.comboT > 0 ? this.combo : 0;
    if (I.buffered('heavy', st === 'attack' ? .34 : undefined)) {
      I.consume('heavy'); if (n === 1) this.startArt('brk'); else if (n === 2) this.startArt(lean === 'side' || lean === 'back' ? 'sweep' : 'launch'); else if (n === 3) this.startArt(lean === 'back' || lean === 'side' ? 'storm' : 'blast'); else if (n === 4 && this.arts.finale) this.startArt('finale');
      else { const r = this.H.slow || 1; this.set('heavy', 'heavy', { rate: r, hits: [this.H.heavy[1]] }); this.cancelT = this.H.heavy[2] / r; this.lvl = 0; this.ch = 0; g.audio.swing(1); this.combo = 0; } return true;
    }
    if (I.buffered('light')) {
      I.consume('light'); if (this.comboT <= 0) this.combo = 0; if (st === 'cdash') { this.startArt('run'); return true; } if (this.combo === 0 && st !== 'attack') { if (st === 'dodge' || this.sinceDodge < .16) { this.startArt('dodgeAtk'); return true; } if (lean === 'back') { this.startArt('retreat'); return true; } if (lean === 'fwd' && dist > 3.6 && this.vel.length() > 4) { this.startArt('run'); return true; } }
      if (this.combo === 2 && this.delayAt && this.time >= this.delayAt && this.arts.delay) { this.startArt('delay'); return true; } const i = this.combo, r = this.H.rate * this.haste; /* a beat of patience before the third makes it another blow */ this.delayAt = this.cueAt = i === 1 ? this.time + this.H.cancel[1] / r + .18 : 0; this.combo = (i + 1) % 4; this.ci = i; this.set('attack', 'l' + (i + 1), { rate: r, hits: [this.H.hits[i]] }); this.cancelT = this.H.cancel[i] / r; this.comboT = this.cancelT + .42; g.audio.swing(i === 3); return true;
    }
    if (mod && (st === 'move' || !busy && st !== 'charge') && (this.energy < 100 || !this.zenReady)) { this.set('charge', 'charge'); this.g.audio.aura(); return true; }
    return false;
  },
  /** a finisher waits for the string, an execution should not steal it */
  get comboLive() { return this.st === 'attack' && this.g.boss.st !== 'kneel' && this.g.input.buffered('heavy') && this.ci >= 1; },

  // ---- arts: every data-driven move ----
  startArt(id, own) { this.delayAt = this.cueAt = 0; const A = own || (id === 'grab' ? { clip: 'grab', hits: [], cancel: .7, reach: 2.6, grab: 1 } : this.arts[id]); if (!own) this.surge = 0; this.art = A; this.artId = id; const r = this.artRate = (A.rate || 1) * this.haste * (A.special ? 1 : .5 + .5 * this.H.rate); this.set('art', A.clip || id, { rate: r, hits: A.hits.map(h => h.t) }); this.dropProp(); this.tint(); this.evI = 0; this.cancelT = A.cancel / r; this.combo = A.next || 0; this.comboT = this.cancelT + .42; this.g.audio.swing(1); this.artHit = 0; this.trail.life = .17; if (A.special || A.named) { this.g.hud.call(A.name, this.pal.a); if (!A.ink) { this.g.fx.ring(this.pal.a, this.pos, 2.6, .3, .28); this.g.fx.dustRing(this.pos, 1.6); } lights.flash(this.chest(), this.pal.a, 7, .4, .8); this.g.audio.tone(200, 900, .3, .2, 'sawtooth'); } if (A.cena) this.g.filmar(A.cena); },
  /** a special of his own: an entry of arts.js */
  startSpecial(k) { const up = this.stored * SKILLS.absorve.store; this.startArt(k); this.surge = up; this.stored = 0; },
  artStep(dt, t) {
    const A = this.art, r = this.artRate, g = this.g, B = g.boss, f = g.fx, h0 = A.hits[0] ? A.hits[0].t / r : A.grab ? .2 / r : .3, d = this.toBoss(), k = t * r;
    if (A.step) A.step(this, k, dt); else if (A.rushIn && k >= A.rushIn[0] && k < A.rushIn[1]) { this.face(16 * dt); const D = this.pos.distanceTo(B.pos); this.vel.copy(d).multiplyScalar(clamp((D - A.rushIn[3] - B.girth) * 14, 0, A.rushIn[2])); if (Math.random() < .3) f.puff(this.pos, '#c9bdb4', 1, .9, 2, .3); if ((this.gT = (this.gT || 0) - dt) < 0) { this.gT = .06; this.fig.ghost(this.pal.b, .28); } }
    else if (t < h0 && A.reach) { this.face(16 * dt); if (A.back) { this.vel.multiplyScalar(Math.exp(-14 * dt)); if (k > .06) this.vel.addScaledVector(d, -A.back * 9 * dt); } else this.magnet(dt, h0, this.H.stop * (A.grab ? .62 : 1), A.reach); }
    else { if (t < h0) this.face(12 * dt); this.vel.multiplyScalar(Math.exp(-(A.back ? 5 : 11) * dt)); }
    if (A.ev) while (this.evI < A.ev.length && k >= A.ev[this.evI][0]) A.ev[this.evI++][1](this, g, B, f);
    A.tick?.(this, k, f);
    while (this.fired < A.hits.length && k >= A.hits[this.fired].t) { const i = this.fired++, h = A.hits[i], fin = i === A.hits.length - 1; this.artHit = this.blow(h, !A.special && fin) || this.artHit; if (this.st !== 'art') return; if (fin && this.awake > 0 && !A.next) g.duel.echo(this); }
    if (A.grab && !this.fired && k >= .2) { this.fired = 1; this.seize(); if (this.st !== 'art') return; }
    if (t > (this.an.clip?.dur || .8) / r) this.toMove();
  },
  /** one blow of an art: effects, damage and what it does to him */
  blow(h, fin) {
    const g = this.g, B = g.boss, d = this.toBoss(), was = B.st, range = h.range || this.H.range + .35; if (h.line) { const w = V(B.pos.x - this.pos.x, 0, B.pos.z - this.pos.z), y = yawDir(this.yaw), a = w.dot(y); if (a < 0 || w.addScaledVector(y, -a).length() > h.line) return false; }
    const ok = this.strike(h.dmg, h.post, { heavy: h.heavy, range, arc: h.arc, thrust: h.thrust, punch: h.punch, hs: h.hs ?? (h.heavy ? .085 : .035) }); if (!ok) return false;
    h.then?.(this, g, B); const did = B.react(h.react, d, { push: 2.2, speed: h.speed, force: h.force || h.react === 'launch' && this.inField }); if (h.chill) B.chill(h.chill * this.H.attr.hold); if (did && h.react === 'launch') { if (this.inField && B.st === 'air') B.valt *= SKILLS.dente.lift; this.canAir = .85; g.slow(.45, .22); g.cut('launch'); } if (did && h.react === 'blast') { g.duel.open(0); g.slow(.4, .16); g.fov(6); g.cut('blast'); } if (fin) { g.impact(h.react === 'blast' ? .7 : .35, this.pal.hot); this.element(B.hitPoint(this.pos), d, 1); }
    if (did && h.react === 'break' && was === 'idle') g.hud.call('Guarda esmagada', this.pal.a, 1); return true;
  },

  // ---- grab and throw ----
  seize() { const g = this.g, B = g.boss, d = this.pos.distanceTo(B.pos) - B.girth; if (d > R.grab.range || !B.hittable) return; if (!B.movable || (B.st === 'attack' && !B.open) || B.airborne) { g.hud.call('Ele se solta', '#ff9b8a', 1); g.audio.guard(); g.fx.sparks(this.chest(), '#ffcf8a', 14, 8); this.set('hurt', 'hurt'); this.vel.copy(this.toBoss()).multiplyScalar(-9); this.fig.u.uFace.value = 2; return; } B.seize('held', 'held'); if (this.art.grab === 'melt') this.startMelt(); else if (this.art.grab === 'suplex') { this.up = 0; this.rolls = 0; this.set('suplex', 'suplex'); } else this.set('toss', 'toss'); this.tossed = 0; g.audio.guard(); g.hitstop(.07); g.shake(.15); },
  tossStep(dt, t) { const g = this.g, B = g.boss; this.vel.multiplyScalar(Math.exp(-14 * dt)); if (!this.tossed) { const want = this.wish.lengthSq() > .1 ? this.wish.clone().normalize() : yawDir(this.yaw), y = Math.atan2(want.x, want.z); this.yaw = turnTo(this.yaw, y, 7 * dt); const f = yawDir(this.yaw); B.pos.copy(this.pos).addScaledVector(f, .92 + t * .3); B.yaw = this.yaw + Math.PI; B.alt = Math.min(.12, t); if (t >= .32) { this.tossed = 1; const w = g.ruins?.aim(this.pos, f) || f; this.strike(46 * this.power * (this.H.toss || 1), 10, { heavy: 1, range: 4, hs: .08 }); if (B.st === 'held') { B.st = 'idle'; if (B.react('throw', w, { force: 1, speed: 25 })) g.duel.open(0); } g.audio.punch(); g.impact(.4, this.pal.hot); g.fx.speedLines(this.chest(), w, this.pal.a, 14); } } if (t > .8) this.toMove(); },

  // ---- air ----
  startAir() { this.canAir = 0; this.st = 'air'; this.airN = 0; this.g.fx.dustRing(this.pos, 1.8); this.fig.ghost(this.pal.a, .4); this.g.audio.dodge(); this.g.hud.call('Combo aéreo', this.pal.a, 1); this.airHit(); },
  airHit() { const slam = this.airN >= 4 || this.g.input.buffered('heavy'); this.g.input.consume('light'); this.g.input.consume('heavy'); this.slam = slam; const n = this.airN++; this.t = 0; this.fired = 0; const r = slam ? 1 : 1.1 * this.haste; this.airT = (slam ? .26 : .13) / r; this.an.play(this.clips[slam ? 'airSlam' : 'air' + (n + 1)], { rate: r, hits: [slam ? .26 : .13] }); this.g.audio.swing(slam); this.airI = n; },
  airKeys(I) { if (!this.fired || this.slam || this.t < this.airT + .1) return false; if (I.buffered('light') || I.buffered('heavy')) { this.airHit(); return true; } return false; },
  airStep(dt, t) {
    const g = this.g, B = g.boss, f = g.fx, d = this.toBoss(), up = this.slam ? .55 : 0; this.yaw = Math.atan2(d.x, d.z); const lost = !B.airborne && !(this.slam && this.fired); if (lost || t > (this.slam ? .52 : .5)) return this.fall();
    if (!(this.slam && this.fired)) { const q = B.pos.clone().addScaledVector(d, -1.45); this.vel.set(0, 0, 0); this.pos.x = damp(this.pos.x, q.x, 26, dt); this.pos.z = damp(this.pos.z, q.z, 26, dt); this.alt = damp(this.alt, B.alt + up, 24, dt); this.valt = 0; if (!this.fired) B.hang = Math.max(B.hang, .2); }
    if (!this.fired && t >= this.airT) { this.fired = 1; const i = this.airI; if (this.slam) { this.strike(52, 8, { heavy: 1, hs: .12, range: 5, ...this.shape.slam }); B.react('spike', d, { force: 1, dmg: 44 }); g.impact(.8, this.pal.hot); g.fov(7); this.element(B.hitPoint(this.pos), d, 1); f.speedLines(this.chest(), V(0, -1, 0), this.pal.a, 16); } else { this.strike(17, 2, { hs: .04, range: 5, ...this.shape.air[i] }); B.react('pop', d); } }
  },
  fall() { this.set('drop', 'fallAir'); this.valt = Math.min(0, this.valt || 0); },

  // ---- the chase: vanish, meet him on the way, send him back ----
  startChase() { const g = this.g, B = g.boss, w = g.duel.window, n = w.n, f = g.fx, d = B.vel.clone().setY(0).normalize(); g.duel.shut(); this.fig.ghost(this.pal.a, .4); f.ring(this.pal.a, this.chest(), 1.4, .1, .18, { up: true, face: d }); f.puff(this.pos, '#ffffff', 4, .7, 2); g.audio.vanish(); const lim = g.arenaR - .7; this.pos.copy(B.pos).addScaledVector(d, 2.5); const r = Math.hypot(this.pos.x, this.pos.z); if (r > lim) this.pos.multiplyScalar(lim / r); if (this.pos.distanceTo(B.pos) < 1.4) B.pos.addScaledVector(d, -1.4); this.alt = Math.max(0, B.alt - .2); this.valt = 0; const q = this.toBoss(); this.yaw = Math.atan2(q.x, q.z); this.vel.set(0, 0, 0); B.vel.multiplyScalar(.12); B.hang = .4; this.set('chase', 'chase', { rate: 1 + n * .12 }); this.chN = n; this.trail.clear(); this.fig.ghost('#ffffff', .3); g.hud.call(['Perseguir', 'De novo', 'O último'][n], this.pal.a, 1); g.fov(5); },
  chaseStep(dt, t) { const g = this.g, B = g.boss, n = this.chN; this.vel.set(0, 0, 0); if (!this.fired && t >= .12 / (1 + n * .12)) { this.fired = 1; const d = this.toBoss(), end = n >= 2; this.strike(R.chase.dmg[n], 6, { heavy: 1, range: 6, hs: end ? .16 : .08, ...this.shape.chase[n] }); g.impact(end ? 1 : .5, this.pal.hot); g.shake(.35); g.fov(-6); this.element(B.hitPoint(this.pos), d, 1); if (end) B.react('spike', d, { force: 1, dmg: 60 }); else if (B.react('blast', d, { force: 1, speed: 24 + n * 4 })) g.duel.open(n + 1); } if (t > .46) this.alt > .1 ? this.fall() : this.toMove(); },

  // ---- aura ----
  /** the Zenith: it runs out by itself, and it cannot stand on an aura that is not full */
  zenith(dt) { if (this.energy < 100) this.zen = 0; else if (this.st !== 'charge') this.zen = Math.max(0, this.zen - dt / R.zenith.drain); if (!this.zen) this.zenReady = false; },
  fillZenith(dt) {
    const g = this.g, f = g.fx; this.zen = Math.min(1, this.zen + dt / R.zenith.fill); g.shake(.04); if (Math.random() < .3) f.sparks(this.chest(), '#ffffff', 2, 7, { dir: V(0, 1.8, 0), life: .35, g: -3 });
    if (this.zen < 1) return; this.zenReady = true; f.ring('#ffffff', this.pos, .4, 6, .4, { w: .25 }); f.ring(this.pal.a, this.chest(), .2, 3, .3, { up: true, face: this.toBoss(), w: .2 }); f.dustRing(this.pos, 3); lights.flash(this.chest(), this.pal.a, 20, .5, 1.6); g.audio.zap(.7); g.audio.boom(.6); g.shake(.35); g.hud.call('Zênite!', this.pal.a, 1);
  },
  startDash() { this.set('cdash', 'cdash', { rate: 1.3 }); this.fig.ghost(this.pal.a, .4); this.g.audio.dodge(1); this.g.fx.ring(this.pal.a, this.chest(), .2, 2.2, .26, { up: true, face: this.toBoss(), w: .2 }); this.g.fx.dustRing(this.pos, 1.8); this.pending = null; },
  dashStep(dt, t) { const g = this.g, B = g.boss, d = this.toBoss(), D = this.pos.distanceTo(B.pos); this.yaw = Math.atan2(d.x, d.z); this.vel.copy(d).multiplyScalar(R.dash.speed); if ((this.gT = (this.gT || 0) - dt) < 0) { this.gT = .05; this.fig.ghost(this.pal.b, .3); g.fx.speedLines(this.chest(), d, this.pal.a, 3); g.fx.puff(this.pos, '#c9bdb4', 1, .8, 2, .3); } if (D < R.dash.stop + .2 + B.girth || t > R.dash.time) { this.vel.multiplyScalar(.3); this.toMove(); } },
  chargeStep(dt, t) { const g = this.g, f = g.fx; this.vel.multiplyScalar(Math.exp(-14 * dt)); this.face(8 * dt); if (t > R.charge.wind) { const was = this.energy; if (was < 100) this.gain(R.charge.rate * dt); else if (!this.zenReady || this.zen < 1) this.fillZenith(dt); g.shake(.022); if (Math.random() < .12) f.sparks(this.pos.clone().add(V(rand(-1, 1), .1, rand(-1, 1))), this.pal.a, 2, 5, { dir: V(0, 1.6, 0), life: .5, g: -2 }); if (Math.random() < .05) f.chunks(this.pos.clone().add(V(rand(-1.4, 1.4), 0, rand(-1.4, 1.4))), 2, 4); if ((this.gT = (this.gT || 0) - dt) < 0) { const c = this.chest(), q = rand(6.283), p = this.pos.clone().add(V(Math.sin(q) * 1.7, 0, Math.cos(q) * 1.7)); g.audio.noise(.3, .12, 200, 900, { Q: 2 });
      if (this.el === 'Lightning') { this.gT = .17; f.bolt(p.setY(.05), c, this.pal.a, .04, .15, .5); f.bolt(c, this.pos.clone().add(V(rand(-1, 1), rand(1.6, 2.6), rand(-1, 1))), '#ffffff', .022, .12, .4); if (rand() < .4) f.ring(this.pal.a, this.pos, 2.4, .4, .3, { w: .1 }); } // in fits and starts
      else if (this.el === 'Wind') { this.gT = .15; f.arc(this.pal, this.pos.clone().setY(.25 + rand(1.6)), q, rand(-.2, .2), 1.0 + rand(.7), .36); f.add.emit({ p: p.setY(rand(.1, 1.8)), v: V(Math.cos(q) * 4, 1.4, -Math.sin(q) * 4), life: .5, s: .06, d: 1, c: this.pal.a, pow: 1.6 }); } // round and round
      else { this.gT = .30; g.audio.crackle(this.energy / 100); f.crack(this.pos, 1.5, 1.4, this.pal.a); f.puff(p, this.pal.a, 2, .9, .8, 2, .8); f.puff(this.pos, this.pal.b, 2, 1.2, 1.2, 1.4, .9); f.chunks(p, 2, 4); f.ring(this.pal.a, this.pos, .3, 2.2, .36, { w: .14 }); g.shake(.07); } } if (was < 100 && this.energy >= 100) { f.ring(this.pal.a, this.pos, .4, 4, .4, { w: .2 }); lights.flash(this.chest(), this.pal.a, 12, .4, 1.4); g.audio.tone(500, 1400, .3, .2, 'triangle', { wet: .5 }); g.hud.call('Aura cheia', this.pal.a, 1); } } if (!g.input.held('charge') || this.zen >= 1 && t > .4) this.toMove(); },
  get formPal() { return FORMS[this.H.form]?.pal || this.pal; },
  /** the world holds its breath while he transforms: game.js steps nobody else */
  get transforming() { return this.st === 'awaken'; },
  /** only those with a form of their own can transform (form, in fighter.json) */
  startAwaken() {
    const g = this.g, F = FORMS[this.H.form]; if (this.awake > 0) return false; if (!F) { g.hud.call('Ele não tem outra forma', '#d9cfc4', 1); g.audio.ui(2); return false; } const low = this.hp <= R.awake.low / 100 * this.maxHp && !this.awoke; if (!low && this.energy < 100) { g.hud.call('Aura cheia ou vida baixa', '#d9cfc4', 1); g.audio.ui(2); return false; }
    if (low) this.awoke = 1; else this.energy = 0; this.set('awaken', 'forma'); this.pending = null; this.trail.clear(); this.inv = FORMA.end + .9; this.vel.set(0, 0, 0); this.face(9); this.fs = 0; g.input.flush(); g.audio.ultimate(); g.hud.cine(true); this.veil = g.fx.rush(F.pal); g.audio.noise(1.2, .3, 160, 900, { Q: 1, a: .7 }); g.audio.tone(90, 60, .8, .2, 'sine', { wet: .6 }); return true;
  },
  /** eyes, the body gathering, the burst, the pose. Any attack button jumps to the burst once the eyes have been seen */
  awakenStep(dt, t) {
    const g = this.g, f = g.fx, A = this.formPal, T = FORMA, c = this.chest(), gold = this.el === 'Lightning', I = g.input; this.vel.set(0, 0, 0);
    if (!this.fired && t > T.look && t < T.burst - .2 && (I.buffered('light') || I.buffered('heavy') || I.buffered('dodge'))) { this.t = t = this.an.t = T.burst - .1; } I.press = {};
    if (this.veil && t >= T.look) { this.veil.end(); this.veil = null; g.shake(.25); f.dustRing(this.pos, 2.4); f.ring(A.a, this.pos, .3, 4, .4, { w: .16 }); g.audio.boom(.5); }
    if (t > T.look && !this.fired) { // it gathers: faster and faster
      const k = (t - T.look) / (T.burst - T.look); g.shake(.015 + .05 * k); f.storm(A, .35 + .5 * k); if ((this.fs -= dt) <= 0) { this.fs = lerp(.13, .05, k); const q = rand(6.283), r = rand(1.6, 3.4), p = V(this.pos.x + Math.sin(q) * r, rand(.1, 2.4), this.pos.z + Math.cos(q) * r);
        if (gold) { f.bolt(p, c, rand() < .3 ? '#ffffff' : A.a, .03 + .03 * k, .13, .5); if (rand() < .5) f.chunks(p.setY(0), 1, 3.5); if (rand() < k * .5) f.bolt(p.clone().setY(9), p.clone().setY(.05), A.a, .06, .16, .9); }
        else { f.arc(A, this.pos.clone().setY(.3 + rand(1.7)), q, rand(-.25, .25), 1.1 + rand(.9), .34); f.add.emit({ p, v: c.clone().sub(p).multiplyScalar(2.2), life: .42, s: .07, c: A.a, pow: 1.8 }); }
        lights.flash(c, A.a, 5 + 8 * k, .14, .8 + k); g.audio.noise(.09, .10 + .1 * k, 300 + 900 * k, 1400 + 1600 * k, { Q: 2 }); } }
    if (!this.fired && t >= T.burst) {
      this.fired = 1; this.awake = R.awake.time; this.tint(); const B = g.boss; f.burst(c, A, 2.4); for (let i = 0; i < 3; i++) f.ring(i % 2 ? '#ffffff' : A.a, this.pos, .4, 6 + i * 3, .45 + i * .12, { w: .2 }); f.crack(this.pos, 4.2, 6, A.a); f.chunks(this.pos, 30, 12); f.dustRing(this.pos, 5); f.storm(A, 1, 1.4); lights.flash(c, A.a, 26, 1, 2.2); g.audio.boom(1.2); g.audio.zap(.8); g.shake(.8); g.clarao(mundoDe(A), .7, c); g.hud.stroke(FORMS[this.H.form].name, A);
      if (gold) for (let i = 0; i < 7; i++) { const q = i * .9; f.bolt(this.pos.clone().setY(13).add(V(rand(-2, 2), 0, rand(-2, 2))), this.pos.clone().add(V(Math.sin(q) * i * .35, .05, Math.cos(q) * i * .35)), i % 3 ? A.a : '#ffffff', .13, .4, 1.1); } else { f.tornado(A, this.pos, 2.9, 7, .5); for (let i = 0; i < 7; i++) f.arc(A, this.pos.clone().setY(.4 + i * .32), i * 1.3, rand(-.4, .4), 2 + i * .22, .5, i % 2 ? 1 : -1); }
      if (this.pos.distanceTo(B.pos) < 5.5) B.react('break', this.toBoss()); g.input.rumble(1, 1, 500);
    }
    if (t > T.held && this.fired === 1) { this.fired = 2; f.dustRing(this.pos, 1.8); f.ring(A.a, this.pos, .3, 3, .3, { w: .2 }); }
    if (t > T.end) { g.hud.cine(false); this.toMove(); }
  },
  /** the lens stays on him: eyes, a slow turn round the gathering, then low and wide for the burst */
  awakenCam() {
    const t = this.t, T = FORMA, d = yawDir(this.yaw), s = V(d.z, 0, -d.x), h = this.rig.world('head'), p = this.pos;
    if (t < T.look) { const k = t / T.look; return { pos: h.clone().addScaledVector(d, 1.02 - k * .22).addScaledVector(s, .34 - k * .22).add(V(0, .02, 0)), look: h.clone().add(V(0, .05, 0)), fov: 30, kp: 90 }; }
    if (t < T.burst) { const k = (t - T.look) / (T.burst - T.look), a = -1 + k * 1.5, r = 2.9 - k * .9; return { pos: p.clone().addScaledVector(d, Math.cos(a) * r).addScaledVector(s, Math.sin(a) * r).setY(.55 + k * .45), look: p.clone().setY(1.02 + k * .2), fov: 44, kp: 60 }; }
    const k = clamp((t - T.burst) / (T.end - T.burst)); return { pos: p.clone().addScaledVector(d, 1.7 + k * .5).addScaledVector(s, 3.2 + k * .5).setY(.42 + k * .4), look: p.clone().setY(1.4), fov: 54 - k * 8, kp: 60 };
  },
  // ---- stamina ----
  /** pays for a dodge or a rush. With too little left the button does nothing but say so. */
  tire(n) { n *= this.swift?.tire || 1; if (this.stamina < n) { this.g.hud.winded(); return false; } this.stamina -= n; this.rest = R.stamina.delay; return true; },
  recoverStamina(dt) { const S = R.stamina; if (this.st === 'dodge' || this.st === 'cdash') return; if (this.rest > 0) { this.rest -= dt; return; } this.stamina = Math.min(S.max, this.stamina + S.regen * dt * (this.swift?.regen || 1) * (this.st === 'move' && this.vel.lengthSq() < 1 || this.awake > 0 ? S.idle : 1)); },
  /** timers that run whatever he is doing */
  artTimers(dt) {
    const g = this.g; if (this.cueAt && this.time >= this.cueAt) { this.cueAt = 0; if (this.combo === 2 && this.comboT > 0 && this.arts.delay) g.fx.glint(this.tip(), '#ffffff', .8); } // now the third blow is another one
    this.zenith(dt); this.kitTimers(dt); this.canAir = Math.max(0, this.canAir - dt); this.grabCool = Math.max(0, this.grabCool - dt); this.recoverStamina(dt); this.skillTimers(dt); this.sinceDodge = this.st === 'dodge' ? 0 : (this.sinceDodge ?? 9) + dt;
    if (this.awake > 0 && !g.cine) { this.awake -= dt; if (this.awake <= 0) { this.awake = 0; g.hud.call('A luz se apaga', '#d9cfc4', 1); g.fx.ring(this.pal.a, this.pos, 2, .2, .4); } }
    if (this.alt > 0 && !['air', 'chase', 'ult', 'rush', 'plunge', 'choked', 'glide'].includes(this.st)) { const J = TUNE.jump; this.valt = Math.max(-J.cap, (this.valt || 0) - ((this.valt || 0) > 0 ? J.rise : J.fall) * dt); this.alt = Math.max(0, this.alt + this.valt * dt); if (this.st === 'hop' && !this.falling && this.valt < 1.5) { this.falling = true; this.an.play(this.clips.jumpFall); } if (this.alt <= 0) { this.touch(-this.valt); this.valt = 0; } } if (this.st === 'drop') { this.vel.multiplyScalar(Math.exp(-3 * dt)); if (this.alt <= 0) this.toMove(); }
  },
};
