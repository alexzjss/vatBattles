// Appel-Kai, third part: the marksman at bay on the roof of the town hall, and what holds him. He is not killed: when he can fight no longer, the hand is pulled out of him.
// MARKSMAN_ATTACKS: same format as omega.js (rifle butt, bayonet, shots that can be turned, shadows underfoot). Tower is a task like Ritual (see ritual.js): the way in, the liberation and the end. The numbers are in TUNE.marksman and TUNE.tower.
import { V, clamp, rand, turnTo, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { PAL, lights } from '../vfx/vfx.js'; import { Animator, NEUTRAL, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { CS } from '../anim/guardClips.js';
const T = () => TUNE.tower, GOLD = '#ffd27a', DARK = '#7a3cff', arc = (r = 2.9, a = 70) => ({ type: 'arc', r, a }), h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.2, 85) };
const near = (a, stop = 1.9, v = 11) => a.map(([x, y]) => [x, y, stop, v]);
/** one bullet: the line follows the hero from `aim` seconds into the attack until `fire`. Parried, it goes back. A blow that breaks the attack spoils it */
const shot = (aim, fire) => [aim, (B, g) => {
  const A = B.atk, wait = (fire - aim) / B.rate, f = g.fx, line = f.ray({ a: GOLD, b: '#8a5a10', hot: '#fff2c8', style: 2 }), rings = [f.ring(GOLD, g.player.pos, 2.4, .7, wait, { w: .10, pow: 2.4 }), f.ring(GOLD, g.player.pos, .7, .7, wait, { w: .16, pow: 1.6 })], muzzle = (o = V()) => o.set(0, B.fig.w.y1, 0).applyMatrix4(B.rig.weapon.m); let t = 0; g.audio.tell(0); f.glint(muzzle(), '#fff2c8', 2.2);
  const H = g.addHaz({ shot: wait, gone_: 0, step: dt => {
    if (B.st !== 'attack' || B.atk !== A) return false; t += dt; H.left = wait - t; const P = g.player, m = muzzle(); for (const q of rings) { q.m.position.x = P.pos.x; q.m.position.z = P.pos.z; } line.set(m, P.rig.world('chest'), .012 + .014 * t / wait, .85); if (t < wait) return true;
    f.star(m, '#ffd890', 2.4, .09, 3); f.sparks(m, '#ffd890', 14, 9); lights.flash(m, '#ffc070', 9, .2, 1.2); g.audio.boom(.45); g.audio.noise(.22, .45, 5000, 700, { Q: .7 }); g.shake(.12);
    const back = () => { const p = P.rig.world('chest'), q = B.rig.world('chest'); f.bolt(p, q, P.pal.a, .12, .22, .7); f.bolt(p, q, P.pal.hot, .05, .18, .5); f.star(q, P.pal.a, 2.6, .15, 3); f.sparks(q, P.pal.a, 22, 12); g.audio.zap(.6); B.an.impulse(-240, 110); if (B.hittable) B.damage(TUNE.tower.back, TUNE.tower.jolt, { heavy: 1 }); };
    const tr = f.ray({ a: '#fff2c8', b: '#8a5a10', hot: '#ffffff', style: 0 }), a = m.clone(), b = P.rig.world('chest'); let u = 0; tr.set(a, b, .08, 1); g.addHaz({ friendly: 1, step: d => { u += d; tr.set(a.clone().lerp(b, clamp(u / .14 - .2)), b, .08 * (1 - u / .18), 1); return u < .17; }, end: () => tr.end() });
    P.receive({ kind: 'p', dmg: TUNE.tower.bullet, src: B.pos.clone(), onParry: back }); return false;
  }, end: () => line.end() });
}];
export const MARKSMAN_ATTACKS = {
  stock: { hits: [h(.55, 10), h(1.0, 11), h(1.62, 18, fin)], moves: near([[.22, .55], [.72, 1.0], [1.3, 1.62]]), range: [0, 6], w: [3, 2.4] },
  lunge: { hits: [h(.85, 19, { ...fin, s: arc(3.3, 40) })], moves: [[.56, .85, 1.6, 34]], range: [3, 14], w: [3, 2.4] },
  sweep: { hits: [{ t: .80, kind: 'r', dmg: 18, s: { type: 'circle', r: 2.7 }, heavy: 1 }], range: [0, 3.6], w: [1.4, 1.6], tellAt: .26 },
  shot: { hits: [], cues: [shot(.30, 1.35)], range: [4.5, 30], w: [3, 1.6] },
  volley: { hits: [], cues: [shot(.28, 1.10), shot(1.14, 1.80), shot(1.84, 2.50)], range: [5, 30], w: [1.4, 2.6] },
  step: { hits: [h(.9, 13), h(1.7, 19, fin)], blinks: [.45, 1.28], moves: near([[.62, .9], [1.45, 1.7]], 1.9, 15), range: [0, 30], w: [1.4, 2.4] },
  shades: { hits: [], rifts: [.55, .9, 1.25], range: [0, 30], w: [0, 2.2] },
  ricochet: { hits: [], center: 1, inv: [0, 3.5], cues: [[.3, (B, g) => g.hud.call('Os tiros enchem o ar: fique fora das linhas', '#c8a0ff', 1)]], lanes: { t: .6, n: 6, gap: .46 }, break: 3.5, range: [0, 30], w: [0, 0] },
};
/** down on one knee with nothing left, and the regent standing by */
const KNEEL = { ...NEUTRAL, h: [0, .50, -.06], hr: [10, 0, 0], s: [24, 0, 0], hd: [20, 0, 0], R: [-.30, .46, .22], L: [.20, .66, .34], fR: .5, fL: .5, RF: [-.14, 0, -.40, -8, 54], LF: [.16, 0, .26, 8, 0] };
const kneel = clip(KNEEL, [K(0, {}), K(1.2, { h: [0, .49, -.06], s: [26, 0, 0] }), K(2.4, {})], { loop: true, blend: .2 }), rise = clip(KNEEL, [K(0, {}), K(1.2, { hd: [-14, 0, 0], s: [8, 0, 0], h: [0, .52, -.04] }), K(9, { hd: [-14, 0, 0], s: [8, 0, 0], h: [0, .52, -.04] })], { blend: .5 });
const KEYS = ['light', 'parry', 'heavy'];
export class Tower {
  constructor(g, leg) { this.g = g; this.leg = leg; this.label = 'A mente dele'; this.k = 0; this.state = 'run'; this.text = ''; this.t = 0; this.done = {}; this.ph = leg ? 'enter' : 'fight'; this.et = 0; this.beat = null; this.sc = null; this.prompt = null; this.talk = 0; g.arena.setPhase(0, true); g.boss.fig.arm?.('rifle'); }
  get idle() { return this.ph === 'fight' || this.ph === 'enter'; }
  get entering() { return this.ph === 'enter'; }
  get staged() { return this.ph !== 'fight'; }
  get hush() { return this.ph === 'wake'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  say(who, line, time = 3.4) { this.g.hud.talk(who, line); this.talk = time; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; this.t += dt; if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk(); if (g.over) return;
    if (this.ph === 'enter') this.enter(dt); else if (this.ph === 'free') this.free(dt); else if (this.ph === 'wake') this.wake(dt);
  }
  /** straight from the roofs: a few words before the first blow */
  enter() {
    const g = this.g, B = g.boss, P = g.player; this.once('set', 0, () => { g.cine = true; g.hud.cine(true); B.pos.set(0, 0, -6); B.yaw = 0; P.pos.set(0, 0, 4.5); P.yaw = Math.PI; B.set('intro', 'intro'); g.audio.music(-1); });
    B.wait = B.t + 1; this.once('a', .2, () => this.say('O Atirador', 'Por favor. Eu dava corda neste relógio toda manhã. Eu não quero isso.', 2.2)); this.once('b', 2.4, () => this.say('', '"Ele é meu até o último tiro ser disparado."', 1.9));
    this.once('go', 4.3, () => { this.ph = 'fight'; g.cine = false; g.hud.cine(false); g.hud.talk(); B.set('idle'); B.an.stop(.3); B.wait = 1; B.queue = [...B.C.opener[0]]; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); });
  }
  /** he has no fight left in him (boss.yield): from here on nothing can be lost */
  won() { const g = this.g; if (this.ph !== 'fight') return; this.ph = 'free'; this.t = 0; this.done = {}; this.i = 0; this.walking = 1; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.cine = true; g.hud.cine(true); g.input.flush(); g.audio.music(-1); g.clearHazards(); this.beat = null; }
  hit() { }
  /** the dark that stands over him, with two points for eyes */
  dark(dt, k) {
    const g = this.g, B = g.boss, f = g.fx, c = B.pos.clone().setY(1.5); if (Math.random() < dt * 46 * k) f.puff(c.clone().add(V(rand(-.5, .5) * k, rand(0, 2.2) * k, rand(-.5, .5) * k)), '#100818', 2, .9 + k, .8, 1.1, .9);
    if (Math.random() < dt * 7 * k) f.bolt(c, c.clone().add(V(rand(-1.6, 1.6), rand(.4, 2.8), rand(-1.6, 1.6))), DARK, .05, .2, .7); if ((this.eyes = (this.eyes || 0) - dt) < 0) { this.eyes = .12; const d = yawDir(B.yaw), r = V(-d.z, 0, d.x); for (const s of [-1, 1]) f.glint(c.clone().add(V(0, 1.1 + .9 * k, 0)).addScaledVector(r, s * .28 * (.5 + k)), '#b070ff', .9 * k + .2); }
  }
  free(dt) {
    const g = this.g, B = g.boss, P = g.player, f = g.fx, t = this.t; const to = B.pos.clone().addScaledVector(V(P.pos.x - B.pos.x, 0, P.pos.z - B.pos.z).normalize(), 1.8), d = Math.hypot(to.x - P.pos.x, to.z - P.pos.z);
    this.k = this.i / 3; this.text = `${this.i} de 3`; this.state = 'close'; this.dark(dt, 1 - this.i * .26); this.once('plea', .5, () => this.say('O Atirador', 'Está com a minha mão. Tirem isso... por favor, tirem!', 3));
    if (this.walking) { if (t > 1.4) { if (d > .12 && t < 4.5) { if (P.st !== 'move') P.toMove(); P.vel.set((to.x - P.pos.x) / d * 2.6, 0, (to.z - P.pos.z) / d * 2.6); P.pos.addScaledVector(P.vel, dt); P.yaw = turnTo(P.yaw, Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z), 9 * dt); } else { this.walking = 0; P.vel.set(0, 0, 0); P.pos.copy(to); P.yaw = Math.atan2(B.pos.x - P.pos.x, B.pos.z - P.pos.z); P.set('choked', 'parry'); this.sc = 1; this.say('', 'Agarre aquilo. Aperte quando cada anel fechar.', 2.4); this.ask(1.1); } } else P.vel.set(0, 0, 0); return; }
    P.vel.set(0, 0, 0); const hand = P.rig.world('haR'), c = B.pos.clone().setY(1.6); if (Math.random() < dt * 30) f.bolt(hand, c.clone().add(V(rand(-.4, .4), rand(-.3, .8), rand(-.4, .4))), P.pal.a, .03, .12, .6); g.shake(.012);
    const b = this.beat; if (!b) { if ((this.gap -= dt) < 0) this.ask(.4); return; } if (b.gap > 0) { if ((b.gap -= dt) <= 0) g.input.flush(); return; } b.t += dt; const hit = ['light', 'heavy', 'parry', 'dodge'].find(a => g.input.buffered(a, .1)); if (hit) g.input.consume(hit); if (!hit && b.t < b.max + .18) return; const ok = hit === b.key && b.t > b.max * .55; this.beat = null; this.gap = .5; g.hud.ink.hit(ok);
    if (ok) { this.i++; f.bolt(V(c.x, 14, c.z), c, P.pal.a, .2, .35, 1.2); f.star(c, P.pal.hot, 3, .18, 3); f.sparks(c, P.pal.a, 40, 13); f.ring(P.pal.a, B.pos, .4, 4 + this.i, .45, { w: .2 }); lights.flash(c, P.pal.a, 14, .4, 1.8); g.audio.parry(1); g.audio.zap(.7); g.hitstop(.1); g.shake(.4); B.an.impulse(-200, rand(-120, 120)); if (this.i >= 3) this.burst(); }
    else { f.star(hand, DARK, 2.4, .16, 2); g.audio.hurt(); g.shake(.3); g.post.fx.red = .8; g.hud.call('Aquilo não solta', '#c8a0ff', 1); P.hp = Math.max(1, P.hp - T().lash * g.diff.dmg); g.hud.hurt(); }
  }
  ask(gap) { this.beat = { key: KEYS[this.i], i: this.i, t: 0, max: T().ring, gap }; }
  /** it comes out: a flash, and the man who was under it */
  burst() {
    const g = this.g, B = g.boss, P = g.player, f = g.fx, c = B.pos.clone().setY(1.6); this.ph = 'wake'; this.t = 0; this.done = {}; this.sc = null; this.beat = null; this.k = 1; this.text = 'Livre';
    for (let i = 0; i < 8; i++) f.bolt(V(c.x + rand(-3, 3), 16, c.z + rand(-3, 3)), c, i % 2 ? P.pal.a : P.pal.hot, .2 - i * .018, .45, 1.4); f.puff(c, '#100818', 26, 2.4, 7, 2.4, 1.3); f.sparks(c, DARK, 60, 14); f.ring('#ffffff', B.pos, .4, 11, .7, { w: .16 }); g.impact(1, '#ffffff', c); g.audio.boom(1.2); g.audio.glass(1); g.hitstop(.2); g.shake(.9); g.slow(.3, 1); g.hud.stroke?.('Solte-o', P.pal);
    const man = id => { const F = g.figs[id]; g.scene.add(F.group); F.group.visible = true; for (const q of F.cloths) q.ready = false; return F; };
    this.man = { fig: man('ilyan'), an: new Animator(KNEEL, { freq: 1, stride: .3, lean: 2 }), pos: B.pos.clone(), yaw: B.yaw, v: 0 }; this.man.an.play(kneel);
    const s = P.pos.x > B.pos.x ? -1 : 1; this.she = { fig: man('regent'), an: new Animator(CS, { freq: 1.6, stride: .3, lean: 4 }), pos: V(clamp(B.pos.x + s * 7, -9, 9), 0, clamp(B.pos.z - 1, -8, 8)), yaw: 0, v: 0 }; this.she.fig.group.visible = false; B.gone = true; B.pos.set(0, -40, 0); P.toMove(); g.arena.dawn?.(); g.audio.music(4);
  }
  wake(dt) {
    const g = this.g, P = g.player, M = this.man, S = this.she; g.boss.gone = true; P.vel.set(0, 0, 0); P.yaw = turnTo(P.yaw, Math.atan2(M.pos.x - P.pos.x, M.pos.z - P.pos.z), 4 * dt);
    this.once('a', 1.6, () => { this.say('Ilyan', 'Onde... o desfile. Eu dava corda no relógio, e alguém sussurrou.', 3.6); M.an.play(rise); });
    this.once('b', 5.4, () => this.say('Ilyan', 'Eu acertei alguém?', 2.2)); this.once('her', 5.0, () => { S.fig.group.visible = true; S.on = 1; });
    this.once('c', 8.0, () => this.say('Regente Ysolde', 'Ninguém. Você está em casa, Ilyan.', 2.8)); this.once('d', 11.0, () => this.say('Regente Ysolde', 'Quem segurava a sua mão soltou. Vamos descobrir quem era.', 3.6));
    if (S.on) { const side = V(S.pos.x - M.pos.x, 0, S.pos.z - M.pos.z), d = side.length(); if (d > 1.3) { S.pos.addScaledVector(side.normalize(), -Math.min(d - 1.3, 2.0 * dt)); S.v = 2; S.yaw = Math.atan2(-side.x, -side.z); } else { S.v = 0; S.yaw = turnTo(S.yaw, Math.atan2(-side.x, -side.z), 6 * dt); M.yaw = turnTo(M.yaw, Math.atan2(side.x, side.z), 2 * dt); } }
    if (this.t > 14.8) { g.hud.talk(); g.over = 'exit'; g.endT = 0; }
  }
  frame(dt) { this.et += dt; return this.et > .8; }
  next() { return null; }
  card() { return { title: 'Ilyan volta para casa', line: 'A regente vive, ninguém morreu, e o que prendia o atirador perdeu o poder sobre Velmara.', rank: 1, rows: [] }; }
  cam() {
    const g = this.g, P = g.player, B = g.boss, t = this.t; if (this.ph === 'fight') return null;
    if (this.ph === 'enter') return t < 2.6 ? { pos: V(1.6 - t * .3, 1.4, B.pos.z + 3.4), look: V(0, 1.55, B.pos.z), fov: 38, kp: 50 } : { pos: V(3.2, 2.4, 9), look: V(0, 1.4, -3), fov: 50, kp: 3 };
    const c = this.man?.pos || B.pos, mid = P.pos.clone().lerp(c, .55), d = V(c.x - P.pos.x, 0, c.z - P.pos.z).normalize(), s = V(-d.z, 0, d.x);
    if (this.ph === 'free') return { pos: mid.clone().addScaledVector(s, 4.6).addScaledVector(d, -.6).setY(1.7), look: mid.setY(1.55), fov: 48, kp: 4 };
    return t < 5 ? { pos: c.clone().addScaledVector(d, -.7).addScaledVector(s, 2.9).setY(1.4), look: c.clone().setY(.95), fov: 40, kp: 3 } : { pos: mid.clone().addScaledVector(s, 5.4).addScaledVector(d, -1.2).setY(2.0), look: c.clone().setY(1.05), fov: 46, kp: 2 };
  }
  render(dt) { if (this.ph !== 'wake') return; for (const a of [this.man, this.she]) { if (!a.fig.group.visible) continue; const F = a.fig; F.rig.pos.copy(a.pos); F.rig.yaw = a.yaw; F.act = false; F.rdt = this.g.rdt; if (a === this.man) F.u.uFace.value = this.t < 1.6 ? 6 : 4; F.update(dt, a.an.update(dt, 0, a.v, 5)); } }
  dispose() { this.beat = null; this.sc = null; this.g.cine = false; this.g.hud.cine(false); this.g.hud.talk(); if (this.man) this.man.fig.group.visible = false; if (this.she) this.she.fig.group.visible = false; this.man = this.she = null; }
}
