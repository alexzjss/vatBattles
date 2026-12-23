// Runs the skills listed in skillset.js. Mixed into Player: buffs, steps, blows, forms and Doença.
import { V, clamp, yawDir, rand } from '../core/math.js';
import { PAL, lights } from '../vfx/vfx.js';
import { StormBlade } from '../vfx/stormblade.js';
import { SKILLS, FORMS, ILL, SICK } from './skillset.js';
import { loadout, split } from './loadout.js';
export { SKILLS, FORMS, ILL };
const TRACE = { a: '#ff4a5a', b: '#5a0018', hot: '#ffd0d0', style: 3 };
export const Skills = {
  resetSkills() { this.slots = loadout(this.H, this.g.setup.gear[this.id]?.skills); this.buff = Object.fromEntries(Object.keys(SKILLS).filter(k => SKILLS[k].time && !SKILLS[k].dist).map(k => [k, 0])); this.unhide(); this.fx2 = 0; this.steel(); this.dropProp(); this.sick = 0; this.sickT = 0; this.stored = 0; this.surge = 0; this.absorbT = 0; this.coolA = 0; this.asked = null; this.curT = 0; this.tint(); this.g.fx?.aura('trace', TRACE, this.pos, 0); },
  has(id) { return !!this.H.skills?.includes(id); },
  on(id) { return this.buff?.[id] > 0; },
  /** the form he is in, if any */
  get form() { return this.awake > 0 && this.H.form ? FORMS[this.H.form] : null; },
  get swift() { const m = this.on('manto') ? SKILLS.manto : null, f = this.form; return m || (f?.run ? f : null); },
  get reflex() { return Math.max(this.on('cintila') ? SKILLS.cintila.reflex : 1, this.form?.reflex || 1); },
  get inField() { return this.on('dente') && this.g.boss.pos.distanceTo(this.field) < SKILLS.dente.r; },
  /** what the running skills do to one of his blows */
  boost(B) { return (this.on('incons') ? SKILLS.incons.dmg : 1) * (this.on('clareza') && B.st === 'attack' ? SKILLS.clareza.gap : 1) * (this.surge && (this.st === 'skill' || this.st === 'art' && this.art.special) ? 1 + this.surge : 1); },
  /** his colours now: those of the blow, of the form, or his own */
  tint() { const p = this.st === 'art' && this.art?.pal || this.form?.pal || PAL[this.id]; if (p !== this.pal) { this.pal = p; this.trail.tint(p); } },
  unhide() { if (this.hidden) { this.hidden = false; this.fig.group.visible = true; } },
  dropProp() { this.prop?.end(); this.prop = null; },
  /** puts the real weapon back in his hand */
  steel() { this.blade?.show(0); if (this.fig.wm) this.fig.wm.visible = this.fig.wh.visible = true; },

  /** can it be used at all now? The HUD hides the ones that cannot */
  offered(id) { const S = SKILLS[id]; if (!this.slots[id]) return false; if (S.form) return this.awake > 0 && this.H.form === S.form; if (S.with && !S.with.every(k => k === this.id || this.g.reserve.includes(k))) return false; return !(this.awake > 0 && this.H.skills.some(k => k !== id && SKILLS[k].form === this.H.form && this.slots[k] === this.slots[id])); },
  /** a skill button on a touch screen */
  ask(id) { this.asked = id; this.askT = this.time + .25; },
  /** which skill Charge + key means at this moment */
  pickSkill(key, I) {
    if (this.asked && this.time < this.askT) { if (this.slots[this.asked]?.split('_')[0] === key) return this.asked; } if (!I.held('charge') || !I.buffered(key)) return null;
    const L = (this.H.skills || []).filter(k => this.offered(k) && split(this.slots[k]).key === key), back = k => split(this.slots[k]).back; return L.find(k => back(k) && this.lean() === 'back') || L.find(k => !back(k)) || null;
  },
  /** @returns true when the press was used up, even if only to say no */
  trySkill(key, I) {
    const id = this.pickSkill(key, I); if (!id || !this.has(id)) return false; const S = SKILLS[id], tap = this.asked === id, g = this.g; this.asked = null; const no = t => { I.consume(key); g.hud.call(t, '#d9cfc4', 1); g.audio.ui(2); return true; };
    if (S.dist) { if (!this.spend(S.cost)) { if (tap) I.fire('dodge'); return false; } I.consume(key); this.fall_ill(S); this.startStep(id); return true; } // too little energy: an ordinary dodge still saves him
    if (key === 'parry') { if (tap) I.fire('parry'); if (id === 'absorve') { if (this.coolA <= 0) { this.absorbT = S.window; this.coolA = S.cool; } } else if (!this.on(id) && this.spend(S.cost)) { this.buff[id] = S.time; this['cast_' + id](); } return false; } // the parry itself goes on as usual
    if (!this.offered(id)) return no('Not now'); if (this.on(id)) return no(S.name + ' is already active'); if (S.with && (g.duel.p || !g.figs[S.with.find(k => k !== this.id)])) return no('His partner is busy');
    I.consume(key); if (!this.spend(S.cost)) { g.hud.deny(); g.audio.ui(2); return true; } this.fall_ill(S);
    if (S.art) { this.surge = this.stored * SKILLS.absorve.store; this.stored = 0; this.startArt(id, { name: S.name, ...S.art }); return true; }
    this.set('cast', S.clip); this.casting = id; g.hud.call(S.name, this.pal.a); g.audio.tone(180, 820, .35, .2, 'sawtooth'); g.fx.ring(this.pal.a, this.pos, 2.2, .3, .3); return true;
  },
  fall_ill(S) { if (!S.sick) return; this.sick = Math.min(ILL.max, this.sick + S.sick); this.sickT = ILL.heal; this.g.fx.puff(this.chest(), '#7a1a3a', 4, .3, 1.8, 1, .5); },

  // ---- buffs ----
  castStep(dt, t) {
    const S = SKILLS[this.casting], f = this.g.fx; this.vel.multiplyScalar(Math.exp(-12 * dt)); this.face(10 * dt); if (!this.fired && Math.random() < .2) f.sparks(this.casting === 'indra' ? this.tip() : this.chest(), this.pal.a, 1, 4, { life: .25 });
    if (!this.fired && t >= S.at) { this.fired = 1; this.buff[this.casting] = S.time; this['cast_' + this.casting](); } if (t > S.end) this.toMove();
  },
  cast_indra() { const g = this.g, f = g.fx, p = this.tip(), c = this.chest(); f.bolt(p.clone().setY(10), p, '#ffffff', .12, .3, .9); f.bolt(p.clone().setY(10), p, this.pal.a, .08, .36, 1.1); f.sparks(p, this.pal.a, 22, 10); f.ring(this.pal.a, c, .2, 2.4, .3, { up: true, face: yawDir(this.yaw), w: .16 }); lights.flash(p, this.pal.a, 15, .45, 1.7); g.audio.zap(1.2); g.shake(.25); g.impact(.35, this.pal.hot); },
  cast_manto() { const g = this.g, f = g.fx, p = this.pos.clone(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; f.bolt(p.clone().add(V(Math.sin(a) * 1.7, 0, Math.cos(a) * 1.7)), this.chest(), i % 2 ? '#ffffff' : this.pal.a, .05, .28, .5); } f.ring(this.pal.a, p, .3, 3.6, .4, { w: .2 }); f.dustRing(p, 2.6); this.fig.ghost(this.pal.a, .45); lights.flash(this.chest(), this.pal.a, 13, .5, 1.6); g.audio.zap(.9); g.audio.noise(.6, .3, 300, 2600, { Q: 1 }); g.shake(.22); },
  cast_cintila() { const g = this.g, f = g.fx; for (const s of ['L', 'R']) for (const [a, b] of [['up', 'fo'], ['fo', 'ha'], ['th', 'sh'], ['sh', 'ft']]) f.bolt(this.rig.world(a + s, V()), this.rig.world(b + s, V()), '#ffffff', .03, .4, .12); f.glint(this.rig.world('head', V()), this.pal.a, 1.3); f.ring(this.pal.a, this.chest(), 1.8, .2, .3, { up: true, face: yawDir(this.yaw), w: .12 }); this.fig.flash(this.pal.hot, .7, 6); g.audio.zap(.7); },
  cast_incons() { const g = this.g, f = g.fx; f.ring('#ffffff', this.pos, 7, .3, .5, { w: .1 }); f.burst(this.chest(), SICK, 1); f.crack(this.pos, 2.6, 5, TRACE.a); f.dustRing(this.pos, 3); g.audio.boom(.9); g.audio.bell(); g.shake(.4); g.impact(1, '#ffffff'); g.slow(.4, .3); },
  cast_clareza() { const g = this.g; this.foresee = 1; g.hud.call(SKILLS.clareza.name, this.pal.a); g.fx.glint(this.rig.world('head', V()), '#ffffff', 1.5); g.fx.ring('#ffffff', this.chest(), .2, 3.4, .5, { up: true, face: this.toBoss(), w: .06 }); g.audio.tone(900, 1800, .4, .2, 'sine', { wet: .8 }); },
  cast_dente() { const g = this.g, f = g.fx, S = SKILLS.dente, c = this.field = this.pos.clone().setY(0); f.tornado(this.pal, c, 1.5, 3.2, .5); f.ring(this.pal.a, c, .5, S.r, .5, { w: .16 }); f.dustRing(c, 4); g.audio.noise(1, .45, 250, 2400, { Q: 1, a: .2 }); g.shake(.35); },
  /** Clareza: the first blow that would land is not there any more */
  slipFirst() { if (!this.on('clareza') || !this.foresee) return false; this.foresee = 0; this.inv = Math.max(this.inv, .45); this.perfectDodge(); this.vel.addScaledVector(yawDir(this.yaw + 1.57), rand() < .5 ? -9 : 9); return true; },
  /** Absorver Carga: the blow goes into the arm and waits for the next special */
  absorb() { if (this.absorbT <= 0) return; const S = SKILLS.absorve, g = this.g, f = g.fx, h = this.rig.world('haL', V()); this.absorbT = 0; this.stored = Math.min(S.max, this.stored + 1); this.coolA = 0; for (let i = 0; i < 5; i++) f.bolt(h.clone().add(V(rand(-2, 2), rand(-1, 2), rand(-2, 2))), h, i % 2 ? '#ffffff' : this.pal.a, .05, .3, .5); f.ring(this.pal.a, h, 2.2, .1, .3, { up: true, face: yawDir(this.yaw), w: .16 }); lights.flash(h, this.pal.a, 12, .4, 1.4); g.audio.zap(.8); g.hud.call('Charge absorbed', this.pal.a, 1); },

  // ---- steps ----
  startStep(id) { this.step_ = id; const m = this.wish.clone(); if (m.lengthSq() < .05) m.copy(yawDir(this.yaw)).multiplyScalar(-1); this.dd = m.normalize(); const f = yawDir(this.yaw), a = m.dot(f), b = m.dot(V(f.z, 0, -f.x)); this.pending = null; this.stats.dodges++; this.set('passo', Math.abs(a) > Math.abs(b) ? a > 0 ? 'dodgeF' : 'dodgeB' : b > 0 ? 'dodgeL' : 'dodgeR', { rate: 1.05 }); this.from = this.chest(); this.gT = 0; this.trail.clear(); this.fig.ghost(SKILLS[id].hide ? this.pal.a : SICK.a, .4); this.g.fx.dustRing(this.pos, 1.4); this.g.audio.dodge(1); if (SKILLS[id].hide) this.g.audio.zap(.7); else { this.g.fx.crack(this.pos, 1.3, 3, SICK.a); this.g.audio.punch(); } },
  passoStep(dt, t) {
    const g = this.g, S = SKILLS[this.step_], f = g.fx, [a, b] = S.gone; if (t >= a && t < b) {
      this.vel.copy(this.dd).multiplyScalar(S.dist / (b - a)); if (S.hide && !this.hidden) { this.hidden = true; this.fig.group.visible = false; f.sparks(this.chest(), this.pal.a, 16, 9, { life: .3 }); lights.flash(this.chest(), this.pal.a, 9, .25, 1.1); }
      if ((this.gT -= dt) < 0) { this.gT = .045; const q = this.pos.clone().setY(1.1), p = this.from; if (S.hide) { f.bolt(p, q, '#ffffff', .07, .2, .4); f.bolt(p, q, this.pal.a, .1, .26, .7); f.bolt(q, q.clone().add(V(rand(-1, 1), -1.05, rand(-1, 1))), this.pal.a, .04, .18, .4); } else { this.fig.ghost(SICK.a, .28); f.speedLines(q, this.dd, SICK.a, 5); f.puff(this.pos.clone().setY(.6), '#7a1a3a', 2, .8, 1.2, .8); } this.from = q; }
    } else { if (this.hidden) { this.unhide(); const q = this.pos.clone().setY(1.1); f.bolt(this.from, q, this.pal.a, .1, .24, .6); f.bolt(q.clone().setY(6), this.pos.clone(), this.pal.a, .07, .22, .8); f.ring(this.pal.a, this.pos, .2, 2, .28, { w: .2 }); f.sparks(q, this.pal.a, 14, 8, { life: .3 }); lights.flash(q, this.pal.a, 9, .28, 1.2); this.fig.flash(this.pal.hot, .5, 9); this.trail.clear(); } this.vel.multiplyScalar(Math.exp(-16 * dt)); }
    this.face(t > b ? 30 * dt : 0); if (t > S.time) this.toMove();
  },

  // ---- Suplex: up over the shoulder and down behind ----
  suplexStep(dt, t) {
    const g = this.g, B = g.boss, f = g.fx, hit = .58, d = yawDir(this.yaw); this.vel.set(0, 0, 0);
    if (!this.fired) { if (B.st !== 'held') return this.toMove(); const k = clamp((t - .2) / (hit - .2)), a = k * k * (3 - 2 * k) * Math.PI; B.pos.copy(this.pos).addScaledVector(d, Math.cos(a) * .95); B.alt = Math.sin(a) * 1.15; B.vel.set(0, 0, 0); B.yaw = this.yaw + Math.PI; if (t > .22 && !this.up) { this.up = 1; B.an.play(B.C.clips.blown, { blend: .12 }); g.audio.swing(1); f.dustRing(this.pos, 1.8); }
      if (t >= hit) { this.fired = 1; this.up = 0; const w = d.clone().negate(); B.pos.copy(this.pos).addScaledVector(w, 1.3); this.strike(120, 14, { heavy: 1, range: 5, hs: .16 }); if (B.st === 'held') { B.st = 'idle'; B.alt = .12; B.react('spike', w, { force: 1, dmg: 60 }); } f.burst(B.pos.clone().setY(.6), SICK, 1.6); f.crack(B.pos, 4, 6, SICK.a); f.chunks(B.pos, 20, 10); g.impact(.8, SICK.hot); g.shake(.6); g.fov(6); } }
    if (t > 1) this.toMove();
  },

  // ---- every step of the clock ----
  skillTimers(dt) {
    const g = this.g, B = g.boss, f = g.fx; if (this.hidden && this.st !== 'passo') this.unhide(); if (this.prop && this.st !== 'art') this.dropProp(); this.tint(); this.absorbT = Math.max(0, this.absorbT - dt); this.coolA = Math.max(0, this.coolA - dt); if (g.cine || g.over) return;
    for (const id in this.buff) if (this.buff[id] > 0 && (this.buff[id] -= dt) <= 0) { this.buff[id] = 0; if (this.st === 'dead' || this.st === 'exec') continue; g.hud.call(SKILLS[id].name + ' fades', '#d9cfc4', 1); f.sparks(id === 'indra' ? this.tip() : this.chest(), this.pal.a, 12, 5); }
    if (this.sick) { if (this.hp > ILL.floor) this.hp = Math.max(ILL.floor, this.hp - ILL.drain * this.sick * dt); if ((this.sickT -= dt) <= 0) { this.sick--; this.sickT = ILL.heal; } }
    const C = this.form?.current; if (C && (this.curT -= dt) <= 0) { this.curT = C.every; if (B.hittable && this.pos.distanceTo(B.pos) < C.r) { B.damage(C.dmg, .6, { quiet: 1 }); f.bolt(this.chest(), B.hitPoint(this.pos), this.pal.a, .035, .16, .4); } }
  },
  /** Forma Dourada: every light blow lands again a moment later */
  twice(dmg) { if (!this.form?.twice) return; const g = this.g; let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; if (t < .09) return true; if (g.boss.hittable && this.pos.distanceTo(g.boss.pos) < this.H.range + 1.5) { this.strike(dmg, 2, { hs: .03, range: this.H.range + .8 }); g.fx.bolt(this.chest(), g.boss.hitPoint(this.pos), this.pal.a, .05, .18, .5); } return false; } }); },

  /** what the running skills look like, once per drawn frame */
  skillRender(dt) {
    const f = this.g.fx, live = dt > 0 && this.fig.group.visible, B = this.on('indra') ? this.blade ||= new StormBlade(this.fig) : this.blade; if (B) { B.show(clamp(B.k + (this.on('indra') ? 6 : -7) * dt, 0, 1), this.g.time); const real = B.k < .05; this.fig.wm.visible = this.fig.wh.visible = real; }
    const foe = this.g.boss; if (this.has('incons')) f.aura('trace', TRACE, foe.rig.pos, this.on('incons') && !foe.dead && this.g.state === 'fight' ? 1 : 0, 1.4);
    if (!live || (this.fx2 -= dt) > 0) return; this.fx2 = .09;
    if (this.on('indra')) { const m = this.rig.weapon.m, y = rand(.2, .8), a = V(0, y, 0).applyMatrix4(m), b = V(0, y + rand(.2, .45), 0).applyMatrix4(m); f.bolt(a, b.add(V(rand(-.12, .12), rand(-.12, .12), rand(-.12, .12))), PAL[this.id].a, .016, .12, .16); if (Math.random() < .3) lights.flash(a, PAL[this.id].a, 2.5, .16, .5); }
    const limb = (n, w) => { const a = this.rig.world(n[Math.random() * n.length | 0], V()), b = this.rig.world(n[Math.random() * n.length | 0], V()), o = V(rand(-.3, .3), rand(-.1, .3), rand(-.3, .3)); f.bolt(a.add(o), b.addScaledVector(o, -1), this.pal.a, w, .14, .3); };
    if (this.on('manto')) { limb(['shL', 'shR', 'foL', 'foR', 'hips', 'chest'], .018); if (this.vel.length() > 4) { f.sparks(this.pos.clone().setY(.1), this.pal.a, 2, 4, { life: .3 }); this.fig.ghost(this.pal.b, .2); } }
    if (this.on('cintila') && Math.random() < .5) limb(['haL', 'foL', 'upL'], .012); if (this.form?.twice) limb(['shL', 'shR', 'foL', 'foR', 'chest', 'head'], .024);
    if (this.form?.reflex && this.vel.length() > 3) this.fig.ghost(this.pal.b, .22); if (this.stored && Math.random() < .3 * this.stored) limb(['haL', 'foL'], .02);
    if (this.sick && Math.random() < .12 * this.sick) f.puff(this.chest(), '#7a1a3a', 1, .4, .6, 1, .8);
    if (this.on('dente')) { const R = SKILLS.dente.r, a = rand(6.28), q = R * Math.sqrt(Math.random()), p = this.field.clone().add(V(Math.sin(a) * q, rand(.1, 1.8), Math.cos(a) * q)); f.add.emit({ p, v: V(Math.cos(a) * 3.4, rand(.3, 1.2), -Math.sin(a) * 3.4), life: 1, s: .07, s1: .03, c: this.pal.a, pow: 1.5, d: .4 }); if (Math.random() < .12) f.arc({ ...this.pal, hot: this.pal.b }, this.field.clone().setY(rand(.08, .3)), a, 0, R * rand(.75, 1), .5); if (Math.random() < .3) f.ring(this.pal.a, this.field, R, R * .97, .7, { w: .1, pow: 3 }); }
  },
};
