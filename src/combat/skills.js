// Runs the skills listed in skillset.js. Mixed into Player: buffs, steps, blows, forms and Doença.
import { V, clamp, yawDir, rand } from '../core/math.js';
import { PAL, lights } from '../vfx/vfx.js';
import { StormBlade } from '../vfx/stormblade.js';
import { SKILLS, FORMS, ILL, SICK, GALE } from './skillset.js'; import { RAI, VENOM } from './signature.js'; import { HEROES } from './tuning.js'; import { ITEMS } from './gear.js';
export { SKILLS, FORMS, ILL };
const AZRAEL = { core: 'vec3(1.05,.55,.0),vec3(1.5,1.15,.12)', glow: 'vec3(.95,.34,.0)', long: 1.05, wide: 1.9, solid: 1 };
const SHADOW = { a: '#8f5cff', b: '#1c0a38', hot: '#eadcff', style: 1 }, TRACE = { a: '#ff4a5a', b: '#5a0018', hot: '#ffd0d0', style: 3 };
export const Skills = {
  resetSkills() { this.buff = Object.fromEntries(Object.keys(SKILLS).filter(k => SKILLS[k].time && !SKILLS[k].dist).map(k => [k, 0])); this.unhide(); this.fx2 = 0; this.steel(); this.dropProp(); this.sick = 0; this.sickT = 0; this.stored = 0; this.surge = 0; this.absorbT = 0; this.coolA = 0; this.curT = 0; this.cools = {}; this.gust = 0; this.ray = null; this.boltT = 0; this.foresee = 0; this.clone = null; this.plague = 0; this.resetSignature(); this.tint(); this.g.fx?.aura('trace', TRACE, this.pos, 0); },
  has(id) { return !!this.kit?.skills.includes(id); },
  on(id) { return this.buff?.[id] > 0; },
  /** the form he is in, if any */
  get form() { return this.awake > 0 && this.H.form ? FORMS[this.H.form] : null; },
  get swift() { const m = this.on('raijin') ? SKILLS.raijin : this.on('manto') ? SKILLS.manto : null, f = this.form; return m || (f?.run ? f : null); },
  get reflex() { return Math.max(this.on('cintila') ? SKILLS.cintila.reflex : 1, this.form?.reflex || 1); },
  get inField() { return this.on('dente') && this.g.boss.pos.distanceTo(this.field) < SKILLS.dente.r; },
  /** the salt circle under the foe, if he is standing in it */
  get salted() { const c = this.salt, B = this.g.boss; return !!c && Math.hypot(B.pos.x - c.p.x, B.pos.z - c.p.z) < ITEMS.sal.r; },
  /** what weighs on the foe: rate, how fast he moves; hurt and post, what he takes; weak, what his blows are worth */
  get hex() { const D = this.on('tsukuyomi') ? SKILLS.tsukuyomi : null, S = this.salted ? ITEMS.sal : null; return { rate: (D?.rate || 1) * (S?.rate || 1), hurt: (D?.hurt || 1) * (S?.hurt || 1), post: (D?.post || 1) * (S?.post || 1), weak: S?.weak || 1 }; },
  /** what the running skills do to one of his blows */
  boost(B) { return (this.on('incons') ? SKILLS.incons.dmg : 1) * (this.on('veneno') ? SKILLS.veneno.dmg : 1) * (this.on('clareza') && B.st === 'attack' ? SKILLS.clareza.gap : 1) * (this.st === 'art' && this.artId === 'chute' ? 1 + SKILLS.chute.per * this.sick : 1) * (this.surge && (this.st === 'skill' || this.st === 'beam' || this.st === 'art' && this.art.special) ? 1 + this.surge : 1); },
  /** his colours now: those of the blow, of the form, or his own */
  tint() { const p = this.st === 'art' && this.art?.pal || this.st === 'beam' && this.ray?.pal || (this.st === 'wakaze' || this.st === 'ult') && ITEMS[this.kit?.ult]?.pal || this.form?.pal || (this.on('raijin') ? RAI : this.on('veneno') ? VENOM : PAL[this.id]); if (p !== this.pal) { this.pal = p; } },
  unhide() { if (this.hidden) { this.hidden = false; this.fig.group.visible = true; } },
  dropProp() { this.prop?.end(); this.prop = null; },
  /** puts the real weapon back in his hand */
  steel() { this.blade?.show(0); this.gold?.show(0); this.fig.steel(); },
  /** the lightning blade, cut to the length of the weapon it covers */
  indraBlade() { if (this.blade && this.fig.wielding !== 1 && this.blade.of !== this.fig.w) { this.blade.end(); this.blade = null; } return this.storm ? this.blade ||= new StormBlade(this.fig) : this.blade; },
  /** Azrael's blade of gold, cut the same way; it needs no steel under it */
  goldBlade(on) { if (this.gold && this.fig.wielding !== 1 && this.gold.of !== this.fig.w) { this.gold.end(); this.gold = null; } return on ? this.gold ||= new StormBlade(this.fig, AZRAEL) : this.gold; },

  /** what slot i does now: a form may lend it another skill */
  slot(i) { return this.form?.slots?.[i] || this.kit?.skills[i] || null; },
  /** why this skill cannot start now, or nothing */
  refuse(id) { const S = SKILLS[id], D = this.g.duel; const shut = !this.on('tsukuyomi') && this.g.task?.seal?.(S?.gun || id); if (shut) return shut; if (!S) return ''; if (S.gun && !this.kit?.acc.includes(S.gun)) return 'Exige: ' + ITEMS[S.gun].name; if (S.with && !S.with.every(k => k === this.id || this.g.reserve.includes(k))) return 'Exige ' + S.with.filter(k => k !== this.id).map(k => HEROES[k].name).join() + ' na equipe'; if (S.with && (D.p || !this.g.figs[S.with.find(k => k !== this.id)])) return 'O parceiro está ocupado'; if (this.on(id)) return S.name + ' já está em uso'; if (S.breath && this.stamina < S.breath) return 'Sem fôlego'; if (S.once && this.used?.has(id)) return S.name + ': uma vez por luta'; if (this.cools[id] > 0) return S.name + ' não está pronto'; return id === 'absorve' && this.coolA > 0 ? S.name + ' não está pronto' : ''; },
  /** already paid for: see kitKeys in kit.js */
  castSkill(id) {
    const S = SKILLS[id], g = this.g; if (S.once) (this.used ||= new Set()).add(id); if (S.inv) this.inv = Math.max(this.inv, S.inv); this.fall_ill(S); if (S.dist) return this.startStep(id); if (id === 'absorve' && this.stored >= S.max) { this.stored = 0; this.surge = 0; return this.startArt('descarga', S.full); } if (id === 'absorve') { this.absorbT = S.window; this.coolA = S.cool; return this.startParry(); }
    if (S.cool) this.cools[id] = S.cool; if (S.gun) return this.startVolt(id); if (S.ray) { const k = this.stored; this.surge = k * SKILLS.absorve.store; this.stored = 0; this.startRay(id); this.ray.kept = k; return; } const art = S.pick?.(this) || S.art; if (art) { this.surge = this.stored * SKILLS.absorve.store; this.stored = 0; return this.startArt(id, { name: S.name, ...art }); }
    this.set('cast', S.clip); this.casting = id; g.hud.call(S.name, this.pal.a); g.audio.tone(180, 820, .35, .2, 'sawtooth'); g.fx.ring(this.pal.a, this.pos, 2.2, .3, .3);
  },
  fall_ill(S) { if (!S.sick) return; this.sick = Math.min(ILL.max, this.sick + S.sick); this.sickT = ILL.heal; this.g.fx.puff(this.chest(), '#7a1a3a', 4, .3, 1.8, 1, .5); },

  // ---- what one skill does on top of another blow ----
  after(s, fn) { let t = 0; this.g.addHaz({ friendly: 1, step: dt => { if ((t += dt) < s) return true; if (!this.g.over && this.st !== 'dead') fn(); return false; } }); },
  /** a small after-blow, at any distance */
  sting(dmg, post, o) { return this.g.boss.hittable && this.strike(dmg, post, { range: 99, hs: .03, echo: 1, ...o }); },
  /** pulls the boss towards a point for s seconds, up to `stop` metres from it */
  tug(s, v, stop, to) { const g = this.g, B = g.boss; let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; const d = V(to.x - B.pos.x, 0, to.z - B.pos.z), L = d.length(); if (B !== g.boss || !B.movable || g.cine) return false; if (L > stop + B.girth) B.pos.addScaledVector(d, Math.min(v * dt, L - stop - B.girth) / L); return t < s; } }); },
  /** a plain blow of his has landed */
  onBlow(heavy) {
    const g = this.g, f = g.fx, I = SKILLS.indra; this.venomBlow(heavy); if (this.wind > 0) this.seeds = Math.min(ITEMS.dandelion.seeds, (this.seeds || 0) + (heavy ? 2 : 1));
    if (heavy && this.on('indra') && this.boltT <= 0) { this.boltT = I.rest; this.after(.14, () => { const B = g.boss; if (!B.hittable) return; const p = B.hitPoint(this.pos); f.bolt(p.clone().setY(11), p.clone().setY(.1), '#ffffff', .1, .24, 1); f.bolt(p.clone().setY(11), p.clone().setY(.1), this.pal.a, .14, .3, 1.2); f.crack(B.pos, 1.6, 3, this.pal.a); lights.flash(p, this.pal.a, 12, .3, 1.5); g.audio.thunder?.(.4); this.sting(I.bolt, 4); }); }
  },
  /** Cintilação: whatever he slips or parries at the last instant is answered by lightning, and his reflexes last longer */
  flicker() { const S = SKILLS.cintila, g = this.g, f = g.fx, B = g.boss; if (!this.on('cintila')) return; this.buff.cintila = Math.min(S.time, this.buff.cintila + S.extend); if (this.pos.distanceTo(B.pos) > S.far) return; this.after(.1, () => { if (!B.hittable) return; const a = this.chest(), q = B.hitPoint(this.pos); for (let i = 0; i < 3; i++) f.bolt(a, q, i ? this.pal.a : '#ffffff', .07, .22, .7); g.audio.zap(.9); this.sting(S.answer, 6); B.react('light', this.toBoss()); }); },
  /** Manto da Tempestade: a dodge leaves a body of lightning behind, and it goes off when the boss comes near */
  decoy(p) {
    if (!this.on('manto') || this.clone) return; const g = this.g, f = g.fx, S = SKILLS.manto, c = this.clone = p.clone().setY(1.1); let t = 0, em = 0;
    g.addHaz({ friendly: 1, step: dt => { t += dt; const B = g.boss; if ((em -= dt) < 0) { em = .05; const q = V(rand(-.35, .35), rand(-1, .7), rand(-.35, .35)); f.bolt(c.clone().add(q), c.clone().sub(q), Math.random() < .3 ? '#ffffff' : this.pal.a, .03, .1, .3); } if (this.clone !== c) return false;
      if (t > .14 && B.hittable && Math.hypot(B.pos.x - c.x, B.pos.z - c.z) < S.near + B.girth) { for (let i = 0; i < 5; i++) f.bolt(c, B.hitPoint(c), i % 2 ? '#ffffff' : this.pal.a, .06, .24, .6); f.burst(c, this.pal, 1); f.ring(this.pal.a, c.clone().setY(0), .3, 3.2, .35, { w: .2 }); g.audio.zap(1); this.sting(S.blast, 6); B.react('light', B.pos.clone().sub(c).setY(0).normalize()); return false; } return t < S.stay; }, end: () => { if (this.clone === c) this.clone = null; } });
  },
  /** Doença given to the boss: it eats him for a while, faster with each stage */
  infect(n) {
    const g = this.g, B = g.boss, S = SKILLS.chute, on = this.plague && this.plague.B === B && this.plague.t > 0; this.plague = { B, n: Math.max(n, on ? this.plague.n : 0), t: S.lasts }; if (on) return; const Q = () => this.plague; let k = 0;
    g.addHaz({ friendly: 1, step: dt => { const q = Q(); if (!q || q.B !== g.boss || B.dead) return false; q.t -= dt; if ((k += dt) > .5) { k = 0; B.damage(S.rot * q.n, 1, { quiet: 1 }); g.fx.puff(B.rig.world('chest'), '#7a1a3a', 2, .5, 1.2, 1, .8); } return q.t > 0; } });
  },
  /** Dente-de-Leão: every seed planted in him opens at once */
  burstSeeds() {
    const n = this.seeds || 0, g = this.g, B = g.boss, f = g.fx; this.seeds = 0; if (!n || !B.hittable || g.over) return false; const c = B.rig.world('chest'), d = this.toBoss(); for (let i = 0; i < n * 3; i++) this.seed(c, 5); for (let i = 0; i < 2 + n / 3; i++) f.arc(this.pal, c, rand(6.28), rand(-1.4, 1.4), 1.8 + n * .08, .35, i % 2 ? 1 : -1); f.ring(this.pal.a, c, .2, 1.5 + n * .2, .32, { up: true, face: d, w: .16 }); g.audio.noise(.6, .4, 500, 3400, { Q: 1 }); g.hud.call(n + ' sementes', this.pal.a, 1); this.sting(ITEMS.dandelion.burst * n, n, { heavy: n > 7 }); B.react(n > 7 ? 'break' : 'light', d); return true;
  },
  /** Passo do Cão-de-Caça: the shadow he leaves behind runs at the boss and bites */
  fangs(p) { const g = this.g, f = g.fx, H = ITEMS.hound; f.puff(p.clone().setY(.4), '#150a26', 7, .7, 1.2, .6, .9); this.after(.5, () => { const B = g.boss; if (!B.hittable || p.distanceTo(B.pos) > H.far) return; const q = B.hitPoint(p), a = p.clone().setY(.5), y = Math.atan2(q.x - p.x, q.z - p.z); for (let i = 0; i < 8; i++) f.puff(a.clone().lerp(q, i / 8), '#150a26', 1, .6, .8, .4, .45); for (const s of [1, -1]) f.arc(SHADOW, q, y, s * 1.1, 1.7, .28, s); f.sparks(q, SHADOW.a, 14, 8); g.audio.punch(); this.sting(H.bite, 6); B.react('light', B.pos.clone().sub(p).setY(0).normalize()); }); },
  /** a skill pressed again while it runs, at no cost. True when that did something; pressed a moment too soon, it is kept for later */
  recast(id) {
    const g = this.g, f = g.fx, B = g.boss; if (this.recastSignature(id)) return true; if (id === 'dandelion' && this.wind > 0 && this.seeds > 0) { this.wind = 0; return this.burstSeeds(); }
    if (id === 'step' && this.st === 'skill' && !this.went) { if (!(this.sk >= 4 && this.t > .4)) { this.back = 1; return true; } this.back = 0; this.went = 1; this.set('skill', 'skill', { t: .16 }); this.t = .16; g.hud.call('E volta', this.pal.a, 1); return true; }
    if (id !== 'dente' || !this.on('dente')) return false; const c = this.field.clone(), S = SKILLS.dente, near = B.pos.distanceTo(c) < S.r + 1; this.buff.dente = 0; for (let i = 0; i < 3; i++) f.ring(i % 2 ? '#ffffff' : this.pal.a, c, S.r, .3, .28 + i * .06, { w: .16 }); g.audio.noise(.5, .45, 2600, 300, { Q: 1 }); g.hud.call('O campo se fecha', this.pal.a, 1); if (near) this.tug(.26, 26, .3, c);
    this.after(.28, () => { f.tornado(this.pal, c, 2.2, 6, .7); f.dustRing(c, 4); for (let i = 0; i < 24; i++) this.seed(c.clone().setY(1), 5); g.audio.boom(1); g.shake(.5); if (!near || !B.hittable || B.pos.distanceTo(c) > S.r) return; this.sting(S.close, 12, { heavy: 1, hs: .1 }); if (B.react('launch', this.toBoss(), { force: 1 })) { B.valt *= 1.2; this.canAir = 1.1; } }); return true;
  },

  // ---- buffs ----
  castStep(dt, t) {
    const S = SKILLS[this.casting] || ITEMS[this.casting], f = this.g.fx; this.vel.multiplyScalar(Math.exp(-12 * dt)); this.face(10 * dt); if (!this.fired && Math.random() < .2) f.sparks(this.casting === 'indra' ? this.tip() : this.chest(), this.pal.a, 1, 4, { life: .25 });
    if (!this.fired && t >= S.at) { this.fired = 1; if (SKILLS[this.casting]) this.buff[this.casting] = S.time * (this.casting === 'dente' ? this.H.attr.hold : 1); this['cast_' + this.casting](); } if (t > S.end) this.toMove();
  },
  cast_indra() { const g = this.g, f = g.fx, p = this.tip(), c = this.chest(); f.bolt(p.clone().setY(10), p, '#ffffff', .12, .3, .9); f.bolt(p.clone().setY(10), p, this.pal.a, .08, .36, 1.1); f.sparks(p, this.pal.a, 22, 10); f.ring(this.pal.a, c, .2, 2.4, .3, { up: true, face: yawDir(this.yaw), w: .16 }); lights.flash(p, this.pal.a, 15, .45, 1.7); g.audio.zap(1.2); g.shake(.25); g.impact(.35, this.pal.hot); },
  cast_manto() { const g = this.g, f = g.fx, p = this.pos.clone(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; f.bolt(p.clone().add(V(Math.sin(a) * 1.7, 0, Math.cos(a) * 1.7)), this.chest(), i % 2 ? '#ffffff' : this.pal.a, .05, .28, .5); } f.ring(this.pal.a, p, .3, 3.6, .4, { w: .2 }); f.dustRing(p, 2.6); this.fig.ghost(this.pal.a, .45); lights.flash(this.chest(), this.pal.a, 13, .5, 1.6); g.audio.zap(.9); g.audio.noise(.6, .3, 300, 2600, { Q: 1 }); g.shake(.22); },
  cast_cintila() { const g = this.g, f = g.fx; for (const s of ['L', 'R']) for (const [a, b] of [['up', 'fo'], ['fo', 'ha'], ['th', 'sh'], ['sh', 'ft']]) f.bolt(this.rig.world(a + s, V()), this.rig.world(b + s, V()), '#ffffff', .03, .4, .12); f.glint(this.rig.world('head', V()), this.pal.a, 1.3); f.ring(this.pal.a, this.chest(), 1.8, .2, .3, { up: true, face: yawDir(this.yaw), w: .12 }); this.fig.flash(this.pal.hot, .7, 6); g.audio.zap(.7); },
  cast_incons() { const g = this.g, f = g.fx; f.ring('#ffffff', this.pos, 7, .3, .5, { w: .1 }); f.burst(this.chest(), SICK, 1); f.crack(this.pos, 2.6, 5, TRACE.a); f.dustRing(this.pos, 3); g.audio.boom(.9); g.audio.bell(); g.shake(.4); g.impact(1, '#ffffff'); g.slow(.4, .3); },
  /** Mundo do Tsukuyomi: the Dark Realm. What was lost is back in his hand, and nothing rests */
  cast_tsukuyomi() { const g = this.g, f = g.fx, p = this.pos.clone().setY(0), c = this.chest(); this.cools = {}; this.gunCool = this.hookCool = this.saltCool = 0; this.endAxe(); g.hud.call(SKILLS.tsukuyomi.name, '#ffffff'); for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : SHADOW.a, p, .4, 6 + i * 4, .5 + i * .14, { w: .14 }); f.burst(c, SHADOW, 2.2); f.crack(p, 6, 6, SHADOW.a); f.glass(c, SHADOW, 24, 9); lights.flash(c, SHADOW.a, 16, .7, 2); g.audio.bell(); g.audio.boom(1.2); g.audio.noise(1.8, .4, 90, 1400, { Q: .8, a: .2, wet: .8 }); g.shake(.6); g.impact(1, '#ffffff', c); g.slow(.35, .5); },
  cast_clareza() { const g = this.g; this.foresee = 1; g.hud.call(SKILLS.clareza.name, this.pal.a); g.fx.glint(this.rig.world('head', V()), '#ffffff', 1.5); g.fx.ring('#ffffff', this.chest(), .2, 3.4, .5, { up: true, face: this.toBoss(), w: .06 }); g.audio.tone(900, 1800, .4, .2, 'sine', { wet: .8 }); },
  cast_dente() { const g = this.g, f = g.fx, S = SKILLS.dente, c = this.field = this.pos.clone().setY(0); f.tornado(this.pal, c, 1.5, 3.2, .5); f.ring(this.pal.a, c, .5, S.r, .5, { w: .16 }); f.dustRing(c, 4); g.audio.noise(1, .45, 250, 2400, { Q: 1, a: .2 }); g.shake(.35); },
  /** Alice: the wind deals the turns again. The foe loses the one he was taking and comes last, partners are ready at once */
  cast_alice() {
    const g = this.g, f = g.fx, B = g.boss, p = this.pos.clone().setY(0), c = this.chest(), S = SKILLS.alice, d = this.toBoss(); g.clearHazards(); this.gust = 0;
    if (B.st === 'attack' && B.movable) B.react('break', d, { force: 1 }); B.late = Math.max(B.late, S.late); if (B.st === 'idle') B.wait = Math.max(B.wait, B.t + S.late); g.duel.cool.a0 = g.duel.cool.a1 = 0;
    f.gyre(GALE, p, V(0, 1, 0), 2.6, 5.6, 1.3); f.burst(c, GALE, .8); for (let i = 0; i < 4; i++) f.ring(i % 2 ? '#ffffff' : this.pal.a, p, .4, 4.5 + i * 3, .45 + i * .13, { w: .14 }); for (let i = 0; i < 6; i++) f.arc(GALE, p.clone().setY(.35 + i * .32), i * 1.9, rand(-.25, .25), 2.2 + i * .35, .5, i % 2 ? 1 : -1); for (let i = 0; i < 30; i++) this.seed(c, 5); this.shreds(c, 26, 7); f.dustRing(p, 5); f.crack(p, 3, 5, this.pal.b); f.gyre(GALE, B.pos.clone().setY(0), V(0, 1, 0), 1.6, 3.4, .8);
    this.fig.flash(this.pal.hot, .3, 9); lights.flash(c, GALE.a, 9, .6, 1.6); g.audio.noise(1.5, .5, 220, 3000, { Q: .9, a: .1, wet: .5 }); g.audio.bell(); g.audio.boom(.8); g.shake(.5); g.impact(.9, this.pal.hot, c); g.slow(.45, .35);
  },
  /** strips of blue and silver carried by the wind */
  shreds(p, n, sp) { for (let i = 0; i < n; i++) this.g.fx.nrm.emit({ p: p.clone().add(V(rand(-.4, .4), rand(-.5, .5), rand(-.4, .4))), v: V(rand(-1, 1), rand(-.1, .9), rand(-1, 1)).multiplyScalar(sp), life: rand(.6, 1.2), s: rand(.08, .2), s1: .03, g: 1.5, d: 1.6, w: rand(-9, 9), c: ['#2f62d8', '#16308c', '#e8ecff'][i % 3], t: 2 }); },
  /** Alice: of the blows that would land, every other one meets only wind */
  astray() { if (!this.on('alice')) return false; const S = SKILLS.alice; if (this.gust++ % S.miss) return false; const g = this.g, f = g.fx, d = this.toBoss(), s = V(d.z, 0, -d.x).multiplyScalar(rand() < .5 ? -1 : 1), c = this.chest(); this.inv = Math.max(this.inv, .25); this.vel.addScaledVector(s, 8); this.fig.ghost('#ffffff', .4); this.fig.ghost(this.pal.b, .3); for (let i = 0; i < 3; i++) f.arc(this.pal, c.clone().setY(c.y - .3 + i * .3), this.yaw + i * 2, rand(-.3, .3), 1.8 + i * .3, .3, i % 2 ? 1 : -1); f.ring(this.pal.a, c, .2, 2.4, .28, { up: true, face: d, w: .16 }); this.shreds(c, 5, 4); g.audio.dodge(1); g.hud.call('Errou', this.pal.a, 1); this.after(.14, () => { const B = g.boss; if (!B.hittable || this.pos.distanceTo(B.pos) > 9) return; for (const k of [1, -1]) f.arc(GALE, B.hitPoint(this.pos), this.yaw, k * .7, 2.2, .3, k); this.sting(S.answer, 5); }); /* and the wind answers */ return true; },
  /** Alice: he and the partner trade places. The hero comes out of the wind behind the foe; returns where he stood, or nothing when he cannot leave */
  changePlaces() {
    const g = this.g, f = g.fx, B = g.boss; if (g.arena.track || !['move', 'attack', 'heavy', 'dodge', 'parry', 'charge', 'cdash', 'riposte'].includes(this.st) || this.alt > .1) return null; const was = this.pos.clone().setY(0), d = this.toBoss(), gap = B.mounted ? 4.2 : 2.2 + B.girth * 1.2, lim = Math.min(g.arenaR, g.arena.rim || 99) - 1.1;
    const to = [0, .8, -.8, 1.6, -1.6].map(a => B.pos.clone().setY(0).addScaledVector(d.clone().applyAxisAngle(V(0, 1, 0), a), gap)).find(q => Math.hypot(q.x, q.z) < lim); if (!to) return null;
    const leave = q => { f.gyre(GALE, q, V(0, 1, 0), 1.2, 2.8, .5); f.ring(this.pal.a, q, .3, 2.6, .3, { w: .2 }); this.shreds(q.clone().setY(1.1), 9, 5); }; this.fig.ghost(this.pal.a, .5); this.fig.ghost('#ffffff', .3); leave(was); f.speedLines(was.clone().setY(1.2), d, this.pal.a, 14); this.toMove(); this.pending = null; this.pos.copy(to); this.vel.set(0, 0, 0); const n = this.toBoss(); this.yaw = Math.atan2(n.x, n.z); this.trail.clear(); for (const c of this.fig.cloths) c.ready = false; this.inv = Math.max(this.inv, .5); leave(to); g.audio.vanish(); g.audio.noise(.4, .3, 500, 3000, { Q: 1 }); return was;
  },
  /** Clareza: the first blow that would land is not there any more */
  slipFirst() { if (!this.on('clareza') || !this.foresee) return false; this.foresee = 0; this.inv = Math.max(this.inv, .45); this.perfectDodge(); this.vel.addScaledVector(yawDir(this.yaw + 1.57), rand() < .5 ? -9 : 9); return true; },
  /** Absorver Carga: the blow goes into the arm and waits for the next special */
  absorb() { if (this.absorbT <= 0) return; const S = SKILLS.absorve, g = this.g, f = g.fx, h = this.rig.world('haL', V()); this.absorbT = 0; this.stored = Math.min(S.max, this.stored + 1); this.coolA = 0; for (let i = 0; i < 5; i++) f.bolt(h.clone().add(V(rand(-2, 2), rand(-1, 2), rand(-2, 2))), h, i % 2 ? '#ffffff' : this.pal.a, .05, .3, .5); f.ring(this.pal.a, h, 2.2, .1, .3, { up: true, face: yawDir(this.yaw), w: .16 }); lights.flash(h, this.pal.a, 12, .4, 1.4); g.audio.zap(.8); g.hud.call('Carga absorvida', this.pal.a, 1); },

  // ---- steps ----
  startStep(id) { this.step_ = id; this.out = this.pos.clone().setY(0); this.decoy(this.pos); if (SKILLS[id].cloud) this.g.addPool(this.out, 1.9, SKILLS[id].cloud * this.H.attr.hold); const m = this.wish.clone(); if (m.lengthSq() < .05) m.copy(yawDir(this.yaw)).multiplyScalar(-1); this.dd = m.normalize(); const f = yawDir(this.yaw), a = m.dot(f), b = m.dot(V(f.z, 0, -f.x)); this.pending = null; this.stats.dodges++; this.set('passo', Math.abs(a) > Math.abs(b) ? a > 0 ? 'dodgeF' : 'dodgeB' : b > 0 ? 'dodgeL' : 'dodgeR', { rate: 1.05 }); this.from = this.chest(); this.gT = 0; this.trail.clear(); this.fig.ghost(SKILLS[id].hide ? this.pal.a : SICK.a, .4); this.g.fx.dustRing(this.pos, 1.4); this.g.audio.dodge(1); if (SKILLS[id].hide) this.g.audio.zap(.7); else { this.g.fx.crack(this.pos, 1.3, 3, SICK.a); this.g.audio.punch(); } },
  /** the way he took went through the boss */
  through(S) { const g = this.g, B = g.boss, f = g.fx, a = this.out, d = this.pos.clone().setY(0).sub(a), L = d.length() || .01, w = B.pos.clone().sub(a).setY(0), k = clamp(w.dot(d) / L, 0, L); d.divideScalar(L); if (!B.hittable || w.addScaledVector(d, -k).length() > 1.45 + B.girth) return; const p = B.hitPoint(a); if (S.cut) { for (let i = 0; i < 3; i++) f.bolt(p.clone().addScaledVector(d, -2), p.clone().addScaledVector(d, 2), i ? this.pal.a : '#ffffff', .09, .24, .5); f.arc(this.pal, p, Math.atan2(d.x, d.z), .2, 2.6, .28); g.audio.zap(1); this.sting(S.cut, 7, { heavy: 1 }); B.react('light', d); } else { f.puff(p, '#7a1a3a', 6, .8, 2, .8); this.infect(this.sick); } },
  passoStep(dt, t) {
    const g = this.g, S = SKILLS[this.step_], f = g.fx, [a, b] = S.gone; if (t >= a && t < b) {
      this.vel.copy(this.dd).multiplyScalar(S.dist / (b - a)); if (S.hide && !this.hidden) { this.hidden = true; this.fig.group.visible = false; f.sparks(this.chest(), this.pal.a, 16, 9, { life: .3 }); lights.flash(this.chest(), this.pal.a, 9, .25, 1.1); }
      if ((this.gT -= dt) < 0) { this.gT = .045; const q = this.pos.clone().setY(1.1), p = this.from; if (S.hide) { f.bolt(p, q, '#ffffff', .07, .2, .4); f.bolt(p, q, this.pal.a, .1, .26, .7); f.bolt(q, q.clone().add(V(rand(-1, 1), -1.05, rand(-1, 1))), this.pal.a, .04, .18, .4); } else { this.fig.ghost(SICK.a, .28); f.speedLines(q, this.dd, SICK.a, 5); f.puff(this.pos.clone().setY(.6), '#7a1a3a', 2, .8, 1.2, .8); } this.from = q; }
    } else { if (this.hidden) { this.unhide(); const q = this.pos.clone().setY(1.1); f.bolt(this.from, q, this.pal.a, .1, .24, .6); f.bolt(q.clone().setY(6), this.pos.clone(), this.pal.a, .07, .22, .8); f.ring(this.pal.a, this.pos, .2, 2, .28, { w: .2 }); f.sparks(q, this.pal.a, 14, 8, { life: .3 }); lights.flash(q, this.pal.a, 9, .28, 1.2); this.fig.flash(this.pal.hot, .5, 9); this.trail.clear(); this.through(S); } if (!S.hide && !this.fired && t >= b) { this.fired = 1; this.through(S); } this.vel.multiplyScalar(Math.exp(-16 * dt)); }
    this.face(t > b ? 30 * dt : 0); if (t > S.time) this.toMove();
  },

  // ---- Suplex: up over the shoulder and down behind ----
  suplexStep(dt, t) {
    const g = this.g, B = g.boss, f = g.fx, hit = .58, d = yawDir(this.yaw); this.vel.set(0, 0, 0);
    if (!this.fired) { if (B.st !== 'held') return this.toMove(); const k = clamp((t - .2) / (hit - .2)), a = k * k * (3 - 2 * k) * Math.PI; B.pos.copy(this.pos).addScaledVector(d, Math.cos(a) * .95); B.alt = Math.sin(a) * 1.15; B.vel.set(0, 0, 0); B.yaw = this.yaw + Math.PI; if (t > .22 && !this.up) { this.up = 1; B.an.play(B.C.clips.blown, { blend: .12 }); g.audio.swing(1); f.dustRing(this.pos, 1.8); }
      if (t >= hit) { this.fired = 1; this.up = 0; const w = d.clone().negate(); B.pos.copy(this.pos).addScaledVector(w, 1.3); const again = this.rolls < 2 && g.input.buffered('light', .32); this.strike(again ? 70 : 110, again ? 9 : 14, { heavy: 1, range: 5, hs: .16 }); if (B.st === 'held' && again) { this.rolls++; g.input.consume('light'); this.fall_ill(SKILLS.suplex); B.seize('held', 'held'); this.yaw += Math.PI; this.set('suplex', 'suplex', { t: .16 }); this.t = .16; g.hud.call(['De novo', 'E de novo'][this.rolls - 1], SICK.a, 1); } else if (B.st === 'held') { B.st = 'idle'; B.alt = .12; B.react('spike', w, { force: 1, dmg: 60 }); } f.burst(B.pos.clone().setY(.6), SICK, 1.6); f.crack(B.pos, 4, 6, SICK.a); f.chunks(B.pos, 20, 10); g.impact(.8, SICK.hot); g.shake(.6); g.fov(6); } }
    if (t > 1) this.toMove();
  },

  // ---- every step of the clock ----
  skillTimers(dt) {
    this.signatureTimers(); const g = this.g, B = g.boss, f = g.fx; if (this.hidden && this.st !== 'passo') this.unhide(); if (this.lifted && !(this.st === 'beam' && this.ray?.R.lift)) { this.alt = Math.max(0, this.alt - 9 * dt); if (!this.alt) this.lifted = 0; } if (this.prop && this.st !== 'art' && this.st !== 'beam') this.dropProp(); this.tint(); this.boltT = Math.max(0, this.boltT - dt); this.absorbT = Math.max(0, this.absorbT - dt); this.coolA = Math.max(0, this.coolA - dt); for (const k in this.cools) this.cools[k] = Math.max(0, this.cools[k] - dt); if (g.cine || g.over) return;
    for (const id in this.buff) if (this.buff[id] > 0 && (this.buff[id] -= dt) <= 0) { this.buff[id] = 0; if (this.st === 'dead' || this.st === 'exec') continue; g.hud.call(SKILLS[id].name + ' se apaga', '#d9cfc4', 1); f.sparks(id === 'indra' ? this.tip() : this.chest(), this.pal.a, 12, 5); }
    if (this.on('tsukuyomi') && !g.cine) this.gain(SKILLS.tsukuyomi.regen * dt);
    if (this.sick) { if (this.hp > ILL.floor) this.hp = Math.max(ILL.floor, this.hp - ILL.drain * this.sick * dt); if ((this.sickT -= dt) <= 0) { this.sick--; this.sickT = ILL.heal; } }
    const C = this.form?.current; if (C && (this.curT -= dt) <= 0) { this.curT = C.every; if (B.hittable && this.pos.distanceTo(B.pos) < C.r) { B.damage(C.dmg, .6, { quiet: 1 }); f.bolt(this.chest(), B.hitPoint(this.pos), this.pal.a, .035, .16, .4); } }
  },
  /** Forma Dourada: every light blow lands again a moment later */
  twice(dmg) { if (!this.form?.twice) return; const g = this.g; let t = 0; g.addHaz({ friendly: 1, step: dt => { t += dt; if (t < .09) return true; if (g.boss.hittable && this.pos.distanceTo(g.boss.pos) < this.H.range + 1.5) { this.strike(dmg, 2, { hs: .03, range: this.H.range + .8 }); g.fx.bolt(this.chest(), g.boss.hitPoint(this.pos), this.pal.a, .05, .18, .5); } return false; } }); },

  /** lightning between two joints of n */
  arcing(n, w) { const a = this.rig.world(n[Math.random() * n.length | 0], V()), b = this.rig.world(n[Math.random() * n.length | 0], V()), o = V(rand(-.3, .3), rand(-.1, .3), rand(-.3, .3)); this.g.fx.bolt(a.add(o), b.addScaledVector(o, -1), this.pal.a, w, .14, .3); },
  /** what the running skills look like, once per drawn frame */
  skillRender(dt) {
    this.signatureRender(dt);
    const bare = this.st === 'art' && this.art?.bare || this.st === 'beam' && this.ray?.R.bare, f = this.g.fx, live = dt > 0 && this.fig.group.visible, art = this.st === 'art' && this.art, angel = art && this.artId === 'azrael', B = this.indraBlade(), G = this.goldBlade(angel);
    if (B) B.show(this.st === 'aim' || angel || bare ? 0 : clamp(B.k + (this.storm ? 6 : -7) * dt, 0, 1), this.g.time); if (G) G.show(angel ? clamp(G.k + 9 * dt, 0, 1) : 0);
    if (B || G || bare || this.stowed) { this.stowed = !!bare; this.fig.steel(!this.stowed && !(B?.k >= .05) && !(G?.k >= .05)); }
    const foe = this.g.boss; if (this.has('incons')) f.aura('trace', TRACE, foe.rig.pos, this.on('incons') && !foe.dead && this.g.state === 'fight' ? 1 : 0, 1.4);
    if (!live || (this.fx2 -= dt) > 0) return; this.fx2 = .09;
    if (this.on('tsukuyomi') && !foe.dead && foe.fig.group.visible) { foe.fig.ghost(SHADOW.a, .55); if (Math.random() < .5) this.g.fx.puff(foe.pos.clone().setY(.1), '#150a26', 2, .6, 1, .5, .8); }
    if (this.on('indra') && this.fig.bare) this.arcing(['haL', 'haR', 'foL', 'foR'], .02);
    else if (this.on('indra')) { const m = this.rig.weapon.m, y = rand(.2, .8), a = V(0, y, 0).applyMatrix4(m), b = V(0, y + rand(.2, .45), 0).applyMatrix4(m); f.bolt(a, b.add(V(rand(-.12, .12), rand(-.12, .12), rand(-.12, .12))), PAL[this.id].a, .016, .12, .16); if (Math.random() < .3) lights.flash(a, PAL[this.id].a, 2.5, .16, .5); }
    const limb = (n, w) => this.arcing(n, w);
    if (this.on('manto')) { limb(['shL', 'shR', 'foL', 'foR', 'hips', 'chest'], .018); if (this.vel.length() > 4) { f.sparks(this.pos.clone().setY(.1), this.pal.a, 2, 4, { life: .3 }); this.fig.ghost(this.pal.b, .2); } }
    if (this.on('cintila') && Math.random() < .5) limb(['haL', 'foL', 'upL'], .012); if (this.form?.twice) limb(['shL', 'shR', 'foL', 'foR', 'chest', 'head'], .024);
    if (this.form?.reflex && this.vel.length() > 3) this.fig.ghost(this.pal.b, .22); if (this.stored && Math.random() < .3 * this.stored) limb(['haL', 'foL'], .02);
    if (this.sick && Math.random() < .12 * this.sick) f.puff(this.chest(), '#7a1a3a', 1, .4, .6, 1, .8);
    if (this.on('alice')) { const q = rand(6.28), r = rand(.8, 1.5), p = this.pos.clone().add(V(Math.sin(q) * r, this.alt + rand(.1, 1.9), Math.cos(q) * r)); f.add.emit({ p, v: V(Math.cos(q) * 5, rand(.4, 1.6), -Math.sin(q) * 5), life: .7, s: .07, s1: .02, c: Math.random() < .5 ? '#ffffff' : this.pal.a, pow: 1.6, d: .6 }); if (Math.random() < .4) f.arc({ ...this.pal, hot: this.pal.b }, this.pos.clone().setY(this.alt + rand(.15, 1.5)), q, rand(-.2, .2), rand(1.1, 1.7), .4, Math.random() < .5 ? 1 : -1); if (Math.random() < .3) this.shreds(p, 1, 1.6); if (Math.random() < .12) this.fig.ghost(this.pal.b, .18); }
    if (this.on('dente')) { const R = SKILLS.dente.r, a = rand(6.28), q = R * Math.sqrt(Math.random()), p = this.field.clone().add(V(Math.sin(a) * q, rand(.1, 1.8), Math.cos(a) * q)); f.add.emit({ p, v: V(Math.cos(a) * 3.4, rand(.3, 1.2), -Math.sin(a) * 3.4), life: 1, s: .07, s1: .03, c: this.pal.a, pow: 1.5, d: .4 }); if (Math.random() < .12) f.arc({ ...this.pal, hot: this.pal.b }, this.field.clone().setY(rand(.08, .3)), a, 0, R * rand(.75, 1), .5); if (Math.random() < .3) f.ring(this.pal.a, this.field, R, R * .97, .7, { w: .1, pow: 3 }); }
  },
};
