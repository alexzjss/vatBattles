// Skills a hero owns on top of the specials every style shares: one per card. A fighter lists its own under "skills" in
// fighters/<id>/fighter.json. All of them are used by holding Charge and pressing `key`. Mixed into Player.
import { V, clamp, yawDir, rand } from '../core/math.js';
import { lights } from '../vfx/vfx.js';
import { StormBlade } from '../vfx/stormblade.js';
export const SKILLS = {
  // a blade of blue lightning takes the place of the katana. dmg, post: multipliers; reach: extra metres
  indra: { name: 'Lâmina de Indra', key: 'light', cost: 40, time: 16, clip: 'conjure', at: .36, end: .62, dmg: 1.25, post: 1.2, reach: .4, note: 'Lightning blade: more damage and reach' },
  // run, haste: multipliers on running and attack speed; tire: what a dodge costs; regen: stamina recovery
  manto: { name: 'Manto da Tempestade', key: 'grab', cost: 35, time: 14, clip: 'mantle', at: .3, end: .55, run: 1.3, haste: 1.12, tire: .6, regen: 1.4, note: 'Faster running and attacks, cheaper dodges' },
  // gone: when the body turns to lightning and back; safe: untouchable until here; next: when he may act again
  passo: { name: 'Passo Trovejante', key: 'dodge', cost: 14, time: .42, dist: 5.6, gone: [.05, .25], safe: .33, next: .3, note: 'Vanish and reappear in any direction, untouchable' },
};
const up = P => P.st !== 'dead' && P.st !== 'exec';
export const Skills = {
  resetSkills() { this.buff = { indra: 0, manto: 0 }; this.unhide(); this.fx2 = 0; this.steel(); },
  has(id) { return !!this.H.skills?.includes(id); },
  on(id) { return this.buff?.[id] > 0; },
  get swift() { return this.on('manto') ? SKILLS.manto : null; },
  unhide() { if (this.hidden) { this.hidden = false; this.fig.group.visible = true; } },
  /** a skill button on a touch screen */
  ask(id) { this.asked = id; this.askT = this.time + .25; },
  /** puts the real weapon back in his hand */
  steel() { this.blade?.show(0); if (this.fig.wm) this.fig.wm.visible = this.fig.wh.visible = true; },
  /** Charge + key. Falls through to the normal action when the skill is not owned, or already running. */
  trySkill(id, I) {
    const S = SKILLS[id], tap = this.asked === id && this.time < this.askT; if (!this.has(id) || this.on(id) || !tap && !(I.held('charge') && I.buffered(S.key))) return false; this.asked = null;
    if (id === 'passo') { if (!this.spend(S.cost)) { if (tap) I.fire('dodge'); return false; } I.consume(S.key); this.startPasso(); return true; } // too little energy: an ordinary dodge still saves him
    I.consume(S.key); if (!this.spend(S.cost)) { this.g.hud.deny(); this.g.audio.ui(2); return true; }
    this.set('cast', S.clip); this.casting = id; this.g.hud.call(S.name, this.pal.a); this.g.audio.tone(180, 820, .35, .2, 'sawtooth'); this.g.fx.ring(this.pal.a, this.pos, 2.2, .3, .3); return true;
  },
  castStep(dt, t) {
    const S = SKILLS[this.casting], f = this.g.fx; this.vel.multiplyScalar(Math.exp(-12 * dt)); this.face(10 * dt); if (!this.fired && Math.random() < .2) f.sparks(this.casting === 'indra' ? this.tip() : this.chest(), this.pal.a, 1, 4, { life: .25 });
    if (!this.fired && t >= S.at) { this.fired = 1; this.buff[this.casting] = S.time; this['cast_' + this.casting](); } if (t > S.end) this.toMove();
  },
  cast_indra() { const g = this.g, f = g.fx, p = this.tip(), c = this.chest(); f.bolt(p.clone().setY(10), p, '#ffffff', .12, .3, .9); f.bolt(p.clone().setY(10), p, this.pal.a, .08, .36, 1.1); f.sparks(p, this.pal.a, 22, 10); f.ring(this.pal.a, c, .2, 2.4, .3, { up: true, face: yawDir(this.yaw), w: .16 }); lights.flash(p, this.pal.a, 15, .45, 1.7); g.audio.zap(1.2); g.shake(.25); g.impact(.35, this.pal.hot); },
  cast_manto() { const g = this.g, f = g.fx, p = this.pos.clone(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; f.bolt(p.clone().add(V(Math.sin(a) * 1.7, 0, Math.cos(a) * 1.7)), this.chest(), i % 2 ? '#ffffff' : this.pal.a, .05, .28, .5); } f.ring(this.pal.a, p, .3, 3.6, .4, { w: .2 }); f.dustRing(p, 2.6); this.fig.ghost(this.pal.a, .45); lights.flash(this.chest(), this.pal.a, 13, .5, 1.6); g.audio.zap(.9); g.audio.noise(.6, .3, 300, 2600, { Q: 1 }); g.shake(.22); },

  startPasso() { const m = this.wish.clone(); if (m.lengthSq() < .05) m.copy(yawDir(this.yaw)).multiplyScalar(-1); this.dd = m.normalize(); const f = yawDir(this.yaw), a = m.dot(f), b = m.dot(V(f.z, 0, -f.x)); this.pending = null; this.stats.dodges++; this.set('passo', Math.abs(a) > Math.abs(b) ? a > 0 ? 'dodgeF' : 'dodgeB' : b > 0 ? 'dodgeL' : 'dodgeR', { rate: 1.05 }); this.from = this.chest(); this.trail.clear(); this.fig.ghost(this.pal.a, .4); this.g.fx.dustRing(this.pos, 1.4); this.g.audio.dodge(1); this.g.audio.zap(.7); },
  passoStep(dt, t) {
    const g = this.g, S = SKILLS.passo, f = g.fx, [a, b] = S.gone; if (t >= a && t < b) {
      if (!this.hidden) { this.hidden = true; this.fig.group.visible = false; f.sparks(this.chest(), this.pal.a, 16, 9, { life: .3 }); lights.flash(this.chest(), this.pal.a, 9, .25, 1.1); }
      this.vel.copy(this.dd).multiplyScalar(S.dist / (b - a)); if ((this.gT -= dt) < 0 || !(this.gT < 1)) { this.gT = .045; const q = this.pos.clone().setY(1.1), p = this.from; f.bolt(p, q, '#ffffff', .07, .2, .4); f.bolt(p, q, this.pal.a, .1, .26, .7); f.bolt(q, q.clone().add(V(rand(-1, 1), -1.05, rand(-1, 1))), this.pal.a, .04, .18, .4); this.from = q; }
    } else { if (this.hidden) { this.unhide(); const q = this.pos.clone().setY(1.1); f.bolt(this.from, q, this.pal.a, .1, .24, .6); f.bolt(q.clone().setY(6), this.pos.clone(), this.pal.a, .07, .22, .8); f.ring(this.pal.a, this.pos, .2, 2, .28, { w: .2 }); f.sparks(q, this.pal.a, 14, 8, { life: .3 }); lights.flash(q, this.pal.a, 9, .28, 1.2); this.fig.flash(this.pal.hot, .5, 9); this.trail.clear(); } this.vel.multiplyScalar(Math.exp(-16 * dt)); }
    this.face(t > b ? 30 * dt : 0); if (t > S.time) this.toMove();
  },
  skillTimers(dt) {
    if (this.hidden && this.st !== 'passo') this.unhide(); if (this.g.cine) return;
    for (const id in this.buff) if (this.buff[id] > 0 && (this.buff[id] -= dt) <= 0) { this.buff[id] = 0; if (!up(this)) continue; this.g.hud.call(SKILLS[id].name + ' fades', '#d9cfc4', 1); this.g.fx.sparks(id === 'indra' ? this.tip() : this.chest(), this.pal.a, 12, 5); }
  },
  /** what the running skills look like, once per drawn frame */
  skillRender(dt) {
    const f = this.g.fx, live = dt > 0 && this.fig.group.visible, B = this.on('indra') ? this.blade ||= new StormBlade(this.fig) : this.blade; if (B) { B.show(clamp(B.k + (this.on('indra') ? 6 : -7) * dt, 0, 1), this.g.time); const real = B.k < .05; this.fig.wm.visible = this.fig.wh.visible = real; }
    if (!live || (this.fx2 -= dt) > 0) return; this.fx2 = .09;
    if (this.on('indra')) { const m = this.rig.weapon.m, y = rand(.2, .8), a = V(0, y, 0).applyMatrix4(m), b = V(0, y + rand(.2, .45), 0).applyMatrix4(m); f.bolt(a, b.add(V(rand(-.12, .12), rand(-.12, .12), rand(-.12, .12))), this.pal.a, .016, .12, .16); if (Math.random() < .3) lights.flash(a, this.pal.a, 2.5, .16, .5); }
    if (this.on('manto')) { const n = ['shL', 'shR', 'foL', 'foR', 'hips', 'chest'], a = this.rig.world(n[Math.random() * 6 | 0], V()), b = this.rig.world(n[Math.random() * 6 | 0], V()); const o = V(rand(-.3, .3), rand(-.1, .3), rand(-.3, .3)); f.bolt(a.add(o), b.addScaledVector(o, -1), this.pal.a, .018, .14, .3); if (this.vel.length() > 4) { f.sparks(this.pos.clone().setY(.1), this.pal.a, 2, 4, { life: .3 }); this.fig.ghost(this.pal.b, .2); } }
  },
};
