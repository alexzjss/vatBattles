// Ato I, 1.3 "Castelo do Sol Primordial": o capítulo inteiro. Entradas de BOSSES (bosses.js pega SOL) e as duas tarefas:
//   Aula   na Câmara de Jade, o Mestre da Lua ensina (cena: falas em story/scenes.js, CENAS.sol.aula), e o caminho desce à planície
//   Cume   o Elemental de Neve, 25 m, filhote. Os golpes no chão só quebram a postura: o núcleo está nos olhos, e se chega lá
//          escalando os cristais de uma das patas (7 degraus). Ele se sacode para derrubar quem sobe: quem segura a defesa fica.
//          Ao vencer, o lobo de neve Fubuki adota Mikhail.
// Como no Prólogo A, cada parte é um Game.shift(): quem perde retoma dali, quem recomeça não repete a aula.
import { V, clamp, lerp, rand, smooth, wrap, yawDir } from '../../core/math.js';
import { creature, stills, still, BODY } from '../hunts/kit.js'; import { RULES } from '../arts.js'; import { HEROES } from '../tuning.js';
import { ATO1_BODIES, SNOW_CLIPS, SNOW_HITS } from '../../characters/ato1/index.js'; import { SnowBurst } from '../../vfx/ato1Fx.js';
import { Animator } from '../../anim/pose.js'; import { L1_POSES } from '../../anim/l1Poses.js'; import { PAL, lights } from '../../vfx/vfx.js';
import { tell, scene } from '../../story/scene.js';

Object.assign(PAL, { sol: { a: '#9fc4ff', b: '#1c3a7a', hot: '#eef5ff', style: 0 }, neve: { a: '#38d8ff', b: '#123a6a', hot: '#e8fbff', style: 4 } });
const EASE = { freq: 1.2, stride: .36, lean: 6 };
const HEROIS = ['mikhail', 'shinkai', 'thomas'];

/** alguém parado em cena: em pé, braços soltos (L1_POSES.ease) */
const actor = (g, fig, pos, yaw) => { g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths || []) c.ready = false; return { fig, an: new Animator(L1_POSES.ease, EASE), pos, yaw }; };
const draw = (a, g, dt) => { const F = a.fig; F.group.visible = !a.gone; F.rig.pos.copy(a.pos); F.rig.yaw = a.yaw; F.act = false; F.rdt = g.rdt; F.update(dt, a.an.update(dt, 0, 0, 4)); };

// ---------------------------------------------------------------------------------------------------------------- a aula
const MESTRE = V(1.5, 0, -11.6), ALUNOS = { shinkai: V(0, 0, -7.6), mikhail: V(-1.7, 0, -7.9), thomas: V(1.7, 0, -7.9) };
/** o plano de cada momento: onde a câmera está, para onde olha, a abertura */
const SHOTS = {
  chegada: { pos: V(0, 2.6, 2.5), look: V(0, 1.6, -10), fov: 50 },
  mestre: { pos: V(.2, 1.65, -8.9), look: V(1.5, 1.45, -11.6), fov: 38 },
  alunos: { pos: V(3.0, 2.0, -12.6), look: V(-.4, 1.3, -7.6), fov: 46 },
  livro: { pos: V(-1.3, 2.3, -11.4), look: V(.2, 1.15, -13.4), fov: 38 },
  amuletos: { pos: V(-4.6, 1.9, -7.2), look: V(.3, 1.3, -9.4), fov: 46 },
  teseu: { pos: V(4.4, 2.4, -12.4), look: V(-.6, 1.2, -5.6), fov: 50 },
  lenda: { pos: V(-.5, 1.4, -5.0), look: V(3.5, 4.2, -15), fov: 56 },
  descida: { pos: V(2.2, 3.2, 1.0), look: V(0, 1.4, -10), fov: 52 },
};

export class Aula {
  constructor(g) { this.g = g; this.solo = this.hush = this.unarmed = this.staged = true; this.lesson = null; this.t = 0; this.shot = 'chegada'; this.cast = null; this.line = -1; this.done = false; this.over = 0; }
  begin() {
    const g = this.g, P = g.player; g.cine = true; g.hud.cine(true); g.audio.music(-1); P.pos.copy(ALUNOS[P.id] || ALUNOS.shinkai);
    this.cast = HEROIS.filter(id => g.figs[id]).map(id => ({ id, ...actor(g, g.figs[id], (id === P.id ? P.pos.clone() : ALUNOS[id].clone()), Math.PI) }));
    this.mestre = actor(g, g.figs.sol, MESTRE.clone(), 0); this.face(this.mestre, V(0, 0, -7.6));
    for (const a of this.cast) this.face(a, this.mestre.pos);
    if (g.walked.has('sol_aula')) { this.done = true; return; }
    const lines = scene('sol', 'aula');
    this.lines = lines; tell(g, lines).then(() => { this.done = true; g.walked.add('sol_aula'); });
    // as falas passam por cima da própria câmara: sem fundo escuro e sem retrato
    const el = this.el = document.querySelector('#scene'); if (el && lines) { el.style.background = 'transparent'; el.querySelector('.who').style.display = 'none'; }
  }
  face(a, at) { a.yaw = Math.atan2(at.x - a.pos.x, at.z - a.pos.z); }
  /** a fala na tela decide o plano e o que acontece na câmara */
  follow() {
    const g = this.g; if (!this.el?.isConnected) return; const text = this.el.querySelector('p').textContent, i = this.lines.findIndex(l => l.texto === text); if (i < 0 || i === this.line) return; this.line = i; const L = this.lines[i];
    if (L.plano && L.plano !== this.shot) { this.shot = L.plano; this.cut = 1; }
    const M = this.mestre;
    if (L.faz === 'amuletos') for (const a of this.cast) { const p = a.pos.clone().setY(1.25); g.fx.ring('#e8c26a', p, .9, .1, .7, { up: true, face: V(0, 0, -1), w: .1 }); g.fx.sparks(p, '#ffd98a', 14, 2.4, { life: .9, g: -1 }); lights.flash(p, '#ffd98a', 6, .9, 1.2); g.audio.tone(660, 990, .9, .08, 'sine', { a: .02, wet: .8 }); }
    if (L.faz === 'some') { g.fx.puff(M.pos.clone().setY(1.1), '#dfe8ff', 9, .9, 1.4, .5); g.audio.vanish(); M.pos.set(-.9, 0, -4.4); this.face(M, V(0, 0, -7.6)); g.fx.puff(M.pos.clone().setY(1.1), '#dfe8ff', 9, .9, 1.4, .5); lights.flash(M.pos.clone().setY(1.4), '#9fc4ff', 10, .5, 1.4); for (const a of this.cast) this.face(a, M.pos); }
    if (L.faz === 'volta') { g.fx.puff(M.pos.clone().setY(1.1), '#dfe8ff', 9, .9, 1.4, .5); g.audio.vanish(); M.pos.copy(MESTRE); this.face(M, V(0, 0, -7.6)); for (const a of this.cast) this.face(a, M.pos); }
  }
  step(dt) {
    const g = this.g, B = g.boss; B.gone = true; B.inv = true; if (B.st !== 'scene') B.seize('scene'); if (g.over) return; this.t += dt; if (!this.cast) this.begin(); this.follow();
    if (this.done && (this.over += dt) > 0) { g.hud.dark(true); if (this.over > .8) { g.over = 'exit'; g.endT = 0; } }
  }
  cam() { const s = SHOTS[this.shot], kp = this.cut || this.t < .1 ? 400 : 2; this.cut = 0; const drift = V(Math.sin(this.t * .12) * .35, 0, 0); return { pos: s.pos.clone().add(drift), look: s.look.clone().setY(s.look.y - .55), fov: s.fov + 3, kp }; }
  render(dt) { if (!this.cast) return; for (const a of this.cast) draw(a, this.g, dt); draw(this.mestre, this.g, dt); }
  won() { } hit() { } frame() { return true; }
  next() { return { boss: 'neve', arena: 'campoNeve', task: Cume, retry: 'Tentar de novo a partir do Elemental de Neve' }; }
  dispose() {
    const g = this.g; if (this.el?.isConnected) this.el.querySelector('[data-s="skip"]').click(); if (this.cast) for (const a of [...this.cast, this.mestre]) if (a.fig !== g.player.fig) a.fig.group.visible = false;
    g.hud.dark(false); g.hud.cine(false); g.cine = false;
  }
}

// ---------------------------------------------------------------------------------------------------------------- o Elemental
const HOME = V(0, 0, 0), RUNGS = 7, REACH = 4.4, SHAKEN = .45;
const CUME = { turn: .26, jump: .5, eye: 120, every: .42, grip: 17, gripTop: 27, fall: 18, again: [[2.6, 4.2], [2.0, 3.2]], stomp: 24, wave: 20 };
/** a pata que está do lado do herói */
const side = (B, g) => wrap(B.toPlayer() - B.yaw) >= 0 ? 'L' : 'R';
/** um golpe de área que já caiu: esquivar (ou estar no ar) é a única saída */
const blow = (g, inside, dmg, from, live = .12) => { let t = 0, done = false; g.addHaz({ step: dt => { t += dt; const P = g.player; if (!done && P.alt < 1 && inside(P) && P.receive({ kind: 'r', dmg, heavy: 1, src: from() }) !== 'none') done = true; return t < live; } }); };
const stomp = (B, g) => {
  const at = B.rig.world(B.aid === 'stompL' ? 'haL' : 'haR').setY(0); g.task.snow.stomp(at, 3.2); g.shake(.8); g.thud(.5); g.audio.boom(1.5); g.input.rumble(.8, .5, 220);
  blow(g, P => Math.hypot(P.pos.x - at.x, P.pos.z - at.z) < 4.8, CUME.stomp, () => at.clone()); if (B.phase > 0) g.shockring(at, 13, 20);
};
const avalanche = (B, g) => {
  const d = yawDir(B.toPlayer()), from = B.pos.clone().addScaledVector(d, 8.5), run = g.task.snow.avalanche(from, d, { length: 30, width: B.phase > 0 ? 11 : 9, speed: B.phase > 0 ? 23 : 19 });
  g.shake(.7); g.audio.boom(1.6); g.audio.noise(1.8, .5, 900, 200, { Q: .6, wet: .4 });
  blow(g, P => { const x = P.pos.x - run.from.x, z = P.pos.z - run.from.z, u = x * run.dir.x + z * run.dir.z; return u > 0 && u < run.front && u > run.front - 4.5 && Math.abs(x * run.dir.z - z * run.dir.x) < run.width * .5; }, CUME.wave, () => run.from.clone(), 30 / run.speed + .1);
};
const roar = (B, g) => { g.audio.roar(); g.audio.noise(1.6, .4, 180, 60, { Q: 1.5, a: .4, wet: .5 }); };
const SNOW_ATTACKS = {
  stompL: { hits: [], cues: [[SNOW_HITS.stompL, stomp]], range: [0, 40], w: [1, 1] },
  stompR: { hits: [], cues: [[SNOW_HITS.stompR, stomp]], range: [0, 40], w: [1, 1] },
  avalanche: { hits: [], cues: [[.3, roar], [SNOW_HITS.avalanche, avalanche]], range: [0, 40], w: [1, 1] },
  shake: { hits: [], cues: [[.2, roar]], range: [0, 40], w: [0, 0] },
};

/** os corpos do Ato I usam fig.act para o golpe de uma cena; o Boss grava ali um sim/não (para os tecidos), que calaria os golpes da luta */
const elemental = () => Object.defineProperty(ATO1_BODIES.snow(), 'act', { get: () => null, set() { } });
/** o que um gigante faz diferente de um Boss: não anda, vira devagar, só a cabeça morre */
const up = B => Object.getPrototypeOf(B);
const NEVE = {
  ...BODY,
  /** enquanto alguém está agarrado nele, o corpo não empurra */
  bulk() { return this.g.task?.climb ? [] : BODY.bulk.call(this); },
  render(dt) { if (this.turning && dt > 0) { this.fig.speed = .22; this.fig.phase = (this.fig.phase + dt * .42) % 1; } BODY.render.call(this, dt); },
  pick() { const g = this.g, d = this.dist(), n = this.count = (this.count || 0) + 1; return d > 15 || n % 4 === 0 ? 'avalanche' : 'stomp' + side(this, g); },
  step(dt) {
    const g = this.g, y = this.yaw; up(this).step.call(this, dt); this.pos.copy(HOME); this.vel.set(0, 0, 0);
    let want = y; const free = !g.over && !g.task?.climb && !g.cine && (this.st === 'idle' || this.st === 'attack' && this.aid === 'avalanche' && this.at < 1.8);
    if (free) want = y + clamp(wrap(this.toPlayer() - y), -CUME.turn * dt, CUME.turn * dt); this.yaw = want; this.turning = free && Math.abs(wrap(this.toPlayer() - y)) > .12;
  },
  /** a pata mais perto de quem bate */
  hitPoint(from) { let best = null, d = 1e9; for (const n of ['haL', 'haR', 'ftL', 'ftR']) { const p = this.rig.world(n), q = Math.hypot(p.x - from.x, p.z - from.z); if (q < d) { d = q; best = p; } } const to = V(from.x - best.x, 0, from.z - best.z).clampLength(0, 1.1); return best.add(to).setY(rand(1, 2)); },
  /** o couro não cede: fora dos olhos, um golpe só abala a postura */
  damage(d, post, o) {
    const eye = this.eyeHit; if (!eye && this.hittable && d > 0 && !this.told_) { this.told_ = 1; this.g.hud.hint('O couro não cede. O núcleo está nos olhos', '#8fe6ff'); }
    up(this).damage.call(this, eye ? d : 0, eye ? 0 : post, o);
  },
  breakGuard() { up(this).breakGuard.call(this); this.execReady = false; this.vel.set(0, 0, 0); this.g.shake(.7); this.g.hud.hint('Ele caiu de joelhos', '#ffd27a'); },
  lastHold() { return false; },
  yield() { this.clearHaz(); this.g.clearHazards(); this.execReady = false; this.atk = null; this.inv = this.dead = true; this.set('yield', 'yield'); this.g.slow(.3, 1.2); this.g.shake(.9); this.g.audio.break_(); this.g.audio.roar(); this.g.onVictory(); },
  leave() { },
};

export class Cume {
  constructor(g, leg) {
    this.g = g; this.B = g.boss; this.leg = leg; this.idle = true; /* no second bar beside the health */ this.t = 0; this.climb = null; this.enterT = leg?.at ? null : 0; this.end = null; this.wantGrab = false; this.snow = new SnowBurst(g.fx); this.fubuki = null; this.extra = null; this.taught = false; this.done = {};
  }
  get entering() { return this.enterT !== null; }
  get staged() { return this.enterT !== null || !!this.end; }
  get prompt() {
    if (this.g.over || this.enterT !== null) return ''; const c = this.climb; if (c) return c.ph !== 'hold' ? '' : c.rung === RUNGS - 1 ? 'light|Golpear o olho' : 'light|Subir';
    return this.paw() ? 'grab|Escalar' : '';
  }
  /** o lado cuja pata está ao alcance da mão */
  paw() {
    const g = this.g, P = g.player, B = this.B; if (this.climb || P.alt > .3 || !['move', 'parry', 'attack'].includes(P.st) || !['idle', 'attack', 'broken', 'recoil'].includes(B.st)) return null;
    for (const s of ['l', 'r']) { const p = B.fig.hold(0, s); if (Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < REACH) return s; } return null;
  }
  key(a) { if (a === 'grab' && this.paw()) this.wantGrab = true; }
  hit() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  resume() { this.enterT = null; this.B.pos.copy(HOME); this.B.yaw = 0; }

  step(dt) {
    const g = this.g, B = this.B; this.t += dt; this.snow.update(dt);
    if (this.end) return this.after(dt); if (this.enterT !== null) return this.enter(dt); if (g.over) { if (this.climb) this.drop(); return; }
    if (B.fig.shaking > .15) this.snow.shed(B.fig, B.fig.shaking, dt);
    if (this.wantGrab) { this.wantGrab = false; g.input.consume('grab'); const s = this.paw(); if (s) this.mount(s); }
    if (this.climb) this.climbing(dt);
  }
  /** ele sai da nevasca */
  enter(dt) {
    const g = this.g, B = this.B, P = g.player, t = this.enterT += dt; g.cine = true; g.hud.cine(true); P.vel.set(0, 0, 0);
    this.once('set', 0, () => { g.audio.music(-1); P.pos.set(0, 0, 16); P.yaw = g.camYaw = Math.PI; B.seize('scene'); B.inv = true; B.yaw = 0; B.pos.set(0, 0, -30); B.rig.pos.copy(B.pos); }, t);
    if (t < 5.4) { B.pos.set(0, 0, lerp(-30, HOME.z, smooth(.4, 5.2, t))); B.yaw = 0; }
    for (const s of [1.2, 2.3, 3.4, 4.4]) this.once('passo' + s, s, () => { g.shake(.35); g.audio.boom(.8); this.snow.stomp(B.fig.rig.world(s % 2 > 1 ? 'haL' : 'haR').setY(0), 3); }, t);
    this.once('card', 2.2, () => g.hud.phaseCard('Vinte e cinco metros, e ainda é um filhote', 'Elemental de Neve'), t);
    this.once('rugido', 5.4, () => { B.set('attack', 'shake'); B.atk = SNOW_ATTACKS.shake; B.aid = 'shake'; B.at = 0; B.fired = new Set(); B.told = new Set(); roar(B, g); g.shake(.6); }, t);
    if (t > 7) { this.enterT = null; g.cine = false; g.hud.cine(false); B.inv = false; B.atk = null; B.set('idle'); B.an.stop(.3); B.wait = 1.2; g.audio.music(1); g.input.flush(); }
  }

  // ---- a escalada ----
  mount(s) {
    const g = this.g, P = g.player; g.duel.shut?.(); P.pending = null; P.vel.set(0, 0, 0); P.combo = 0; P.set('ult'); this.climb = { s, rung: -1, to: 0, ph: 'jump', t: 0, from: P.pos.clone().setY(0), cool: 0, next: rand(1.4, 2.4) };
    P.an.play(P.clips.dodgeF); g.audio.dodge(1); g.fx.dustRing(P.pos, 1.6); g.input.flush();
    if (!this.taught) { this.taught = true; g.hud.hint('Segure a defesa para se agarrar. Esquive para descer', '#8fe6ff'); }
  }
  /** onde os pés ficam no degrau i */
  shelf(i, s, o = V()) { return this.B.fig.hold(i, s, o); }
  climbing(dt) {
    const g = this.g, B = this.B, P = g.player, I = g.input, c = this.climb, f = g.fx;
    if (c.ph === 'fall') return this.falling(dt); if (B.st === 'phase' || B.st === 'yield') return this.thrown(false);
    P.st = 'ult'; P.inv = .2; P.vel.set(0, 0, 0); c.t += dt; c.cool -= dt; const shaking = B.fig.shaking > SHAKEN, at = this.shelf(c.ph === 'jump' ? c.to : c.rung, c.s);
    // o corpo decide quando ele se sacode
    if (B.st === 'idle') { B.wait = B.t + 1; if ((c.next -= dt) <= 0) { c.next = rand(...CUME.again[B.phase]) + 3.2; B.start('shake'); } }
    const eye = B.fig.eye(c.s === 'l' ? 0 : 1), look = c.rung === RUNGS - 1 ? eye : B.pos; P.yaw = Math.atan2(look.x - at.x, look.z - at.z);
    if (c.ph === 'jump') {
      const u = clamp(c.t / CUME.jump), k = smooth(0, 1, u); P.pos.set(lerp(c.from.x, at.x, k), 0, lerp(c.from.z, at.z, k)); P.alt = lerp(c.from.y, at.y, k) + Math.sin(u * Math.PI) * 1.3;
      if (shaking && u > .2 && u < .9) return this.thrown(true); if (u >= 1) { c.ph = 'hold'; c.rung = c.to; c.t = 0; P.an.stop(.15); g.audio.land(.6); f.puff(at, '#dfeaf6', 4, .5, 1.2, .3); }
      return;
    }
    P.pos.set(at.x, 0, at.z); P.alt = at.y;
    const grip = I.held('parry') && P.stamina > 0;
    if (grip) { P.stamina = Math.max(0, P.stamina - (c.rung === RUNGS - 1 ? CUME.gripTop : CUME.grip) * dt); P.rest = .5; if (!c.grip) { P.an.play(P.clips.charge); g.audio.guard(); } } else if (c.grip) P.an.stop(.15); c.grip = grip;
    if (shaking && !grip) return this.thrown(true);
    if (grip) { for (const k of ['light', 'heavy', 'dodge']) I.consume(k); return; }
    if (I.buffered('dodge', .12)) { I.consume('dodge'); return this.thrown(false); }
    if (I.buffered('light', .12) || I.buffered('heavy', .12)) {
      I.consume('light'); I.consume('heavy');
      if (c.rung < RUNGS - 1) { c.to = c.rung + 1; c.ph = 'jump'; c.t = 0; c.from.copy(at); P.an.play(P.clips.dodgeF); g.audio.dodge(); }
      else if (c.cool <= 0) { c.cool = CUME.every; c.n = (c.n || 0) + 1; P.an.play(P.clips['l' + (1 + c.n % 3)] || P.clips.l1, { t: .1, blend: .03 }); g.audio.swing(c.n % 2); c.blow = .13; }
    }
    if (c.blow !== undefined && (c.blow -= dt) <= 0) { c.blow = undefined; this.strike(c, eye); }
  }
  strike(c, eye) {
    const g = this.g, B = this.B, P = g.player, f = g.fx, dmg = CUME.eye * P.power, d = V(eye.x - P.pos.x, 0, eye.z - P.pos.z).normalize();
    B.eyeHit = 1; const can = B.hittable; if (can) B.damage(dmg, 0, { heavy: c.n % 3 === 0 }); B.eyeHit = 0; if (!can) return;
    g.combo.hit(dmg); P.gain(3); f.hitMark(P.pal, eye, 1, d, P.el); f.sparks(eye, '#bff4ff', 24, 12, { dir: d.clone().negate(), spread: 1 }); f.chunks(eye, 6, 7, '#bcd8f4'); f.brilho?.(eye, '#38d8ff', 2.6, .2, 1.4); lights.flash(eye, '#38d8ff', 14, .3, 1.6); g.audio.hit(1, P.el); g.hitstop(.05); g.shake(.2); g.input.rumble(.6, .4, 120);
  }
  /** para o chão: derrubado (machuca) ou por vontade própria */
  thrown(hurt) {
    const g = this.g, P = g.player, c = this.climb, out = V(P.pos.x - this.B.pos.x, 0, P.pos.z - this.B.pos.z).normalize(), to = V(P.pos.x, 0, P.pos.z).addScaledVector(out, hurt ? 5 : 2.5), r = Math.hypot(to.x, to.z), l = g.arenaR - 1.5; if (r > l) to.multiplyScalar(l / r);
    c.ph = 'fall'; c.t = 0; c.hurt = hurt; c.from = V(P.pos.x, P.alt, P.pos.z); c.to = to; c.blow = undefined; P.an.play(hurt ? P.clips.fall : P.clips.dodgeB, { t: .1 }); if (hurt) { g.audio.hurt(); g.hud.call('Arremessado', '#ff9b8a'); }
  }
  falling(dt) {
    const g = this.g, P = g.player, c = this.climb; c.t += dt; const T = .35 + c.from.y * .028, u = clamp(c.t / T); P.st = 'ult'; P.inv = .2; P.vel.set(0, 0, 0); P.pos.set(lerp(c.from.x, c.to.x, u), 0, lerp(c.from.z, c.to.z, u)); P.alt = c.from.y * (1 - u * u) + Math.sin(u * Math.PI) * 1.5; if (u < 1) return;
    this.drop(); g.fx.dustRing(P.pos, 2.4); g.fx.puff(P.pos, '#e4ecf6', 10, 1.2, 3.4, .4); g.audio.land(1); g.shake(.35);
    if (c.hurt) { P.inv = 0; P.receive({ kind: 'r', dmg: CUME.fall, heavy: 1, src: this.B.pos.clone() }); if (P.st !== 'dead') P.inv = 1.2; } else P.inv = .5;
  }
  drop() { const g = this.g, P = g.player; this.climb = null; P.alt = P.valt = 0; P.toMove(); g.input.flush(); }

  // ---- o fim ----
  won() {
    const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.over = 'exit'; g.endT = 0; g.hud.cine(true); g.cine = true; this.end = { t: 0 }; g.clearHazards(); g.audio.music(-1); if (this.climb) this.thrown(false);
  }
  after(dt) {
    const g = this.g, B = this.B, P = g.player, E = this.end; const t = E.t += dt, once = (k, at, fn) => this.once('e' + k, at, fn, t);
    if (this.climb) this.falling(dt); else P.vel.set(0, 0, 0);
    once('chao', 1.4, () => { this.snow.stomp(B.rig.world('chest').setY(0), 9); g.shake(1); g.audio.boom(2); });
    once('cabeca', 3.2, () => { this.snow.stomp(B.rig.world('head').setY(0), 7); g.shake(.7); g.audio.boom(1.4); });
    once('escuro', 4.6, () => g.hud.dark(true));
    once('lobo', 5.4, () => {
      if (this.climb) this.drop(); P.toMove(); P.alt = 0; const at = this.at = V(-13, 0, 11); P.pos.copy(at); if (P.id !== 'mikhail') P.pos.x += 1.8;
      this.extra = actor(g, g.figs.mikhail, at.clone(), 0);
      const F = this.fubuki = ATO1_BODIES.fubuki(); g.scene.add(F.group); F.rig.pos.set(at.x + .4, 0, at.z + 7); F.rig.yaw = Math.PI; g.hud.dark(false); g.hud.cine(true); P.energy = Math.min(P.energy, 60); P.vel.set(0, 0, 0);
    });
    if (this.fubuki) {
      const F = this.fubuki, near = this.at.z + 1.5; if (t < 8.4) F.rig.pos.z = lerp(this.at.z + 7, near, smooth(5.8, 8.4, t));
      once('senta', 8.6, () => { F.state = 'sit'; F.bark = .7; g.audio.tone(720, 1100, .16, .12, 'triangle'); g.audio.tone(820, 1250, .16, .12, 'triangle', { at: .24 }); });
      once('nome', 7.2, () => g.hud.talk(HEROES.mikhail.name, 'Um lobo… filhote também.'));
      once('adota', 9.6, () => g.hud.talk(HEROES.mikhail.name, 'Fubuki. Quer vir comigo?'));
    }
    once('fim', 12.2, () => g.hud.dark(true)); once('pronto', 13.0, () => { g.hud.talk(); this.ready = true; });
  }
  frame() { return !!this.ready; }
  next() { return null; }
  card() { return { title: 'O núcleo se apaga', line: 'O Elemental de Neve tomba, e o lobo de neve Fubuki adota Mikhail.', rank: 1 }; }
  cam() {
    const g = this.g, B = this.B, t = this.end ? this.end.t : this.enterT;
    if (this.end) {
      if (t < 5.4) return { pos: V(22, 7, 24), look: V(0, 7 - smooth(0, 3.5, t) * 3, 2), fov: 54, kp: t < .1 ? 60 : 2.5 };
      const at = this.at || g.player.pos, k = smooth(5.4, 9, t); return { pos: at.clone().add(V(lerp(5.0, 4.4, k), lerp(2.0, 1.2, k), lerp(4.6, 2.2, k))), look: at.clone().add(V(.4, .75, .8)), fov: 40, kp: t < 5.6 ? 400 : 3 };
    }
    return { pos: V(lerp(9, 4, smooth(0, 6, t)), 2.2, 27), look: B.pos.clone().setY(9), fov: 56, kp: t < .1 ? 400 : 3 };
  }
  render(dt) {
    if (this.extra) draw(this.extra, this.g, dt); if (this.fubuki) this.fubuki.update(dt);
  }
  dispose() {
    const g = this.g; this.snow.dispose(); this.fubuki?.dispose(); if (this.extra && this.extra.fig !== g.player.fig) this.extra.fig.group.visible = false; this.fubuki = this.extra = null; if (this.climb) { this.climb = null; g.player.alt = 0; g.player.toMove(); } g.hud.cine(false); g.hud.talk(); g.hud.dark(false); g.cine = false;
  }
}

/** a câmera de um gigante: atrás do herói, erguida para a cabeça; na escalada, do lado de fora */
NEVE.frame = function (pos, look, dt) {
  const g = this.g, P = g.player, c = g.task?.climb;
  if (c && c.rung === RUNGS - 1 && c.ph === 'hold') { // no alto: de cima e pela frente, com o herói na testa e o olho logo abaixo
    const at = P.pos.clone().setY(P.alt), eye = this.fig.eye(c.s === 'l' ? 0 : 1), fwd = yawDir(this.yaw), out = V(fwd.z, 0, -fwd.x).multiplyScalar(c.s === 'l' ? 1 : -1); pos.copy(at).addScaledVector(fwd, 6).addScaledVector(out, 3); pos.y = at.y + 6; look.copy(at).lerp(eye, .4); look.y += .9; return { fov: 52, kp: 4 };
  }
  if (c) { const at = P.pos.clone().setY(P.alt), out = V(at.x - this.pos.x, 0, at.z - this.pos.z).normalize(), s = V(out.z, 0, -out.x).multiplyScalar(c.s === 'l' ? 1 : -1); pos.copy(at).addScaledVector(out, 7.5).addScaledVector(s, 5); pos.y = Math.max(1.4, at.y + 2.6); look.copy(at).addScaledVector(out, -1.5); look.y = at.y + 1.1; return { fov: 58, kp: 5 }; }
  const to = V(this.pos.x - P.pos.x, 0, this.pos.z - P.pos.z), d = to.length() || 1; to.divideScalar(d); g.camYaw = Math.atan2(to.x, to.z); const r = V(-to.z, 0, to.x);
  pos.copy(P.pos).addScaledVector(to, -7.6).addScaledVector(r, 1.4).setY(2.5); look.copy(P.pos).addScaledVector(to, clamp(d * .7, 4, 12)).setY(4.6); return { fov: 62, kp: 6 };
};

export const SOL = {
  sol: {
    battle: 1, part: 1, cold: 1, solo: 1, name: 'Mestre da Lua', title: 'Castelo do Sol Primordial', fig: 'alfa', task: Aula, then: ['mikhail', 'shinkai', 'thomas', 'neve'], legs: ['campoNeve'], arena: 'camaraJade', focus: [.63, .1],
    attacks: {}, clips: { intro: still(1) }, stance: L1_POSES.ease, style: EASE, tune: { phaseHp: [1], rate: [1], gap: [[1, 1]] }, opener: [[]], aura: [0, 0, 0], phases: [['Capítulo 1.3', 'Castelo do Sol Primordial']], vs: '#1c4c48', win: ['', ''], lose: ['', ['']],
  },
  neve: {
    ...creature({
      name: 'Elemental de Neve', title: 'Castelo do Sol Primordial', figure: elemental, own: NEVE, clips: stills(SNOW_CLIPS), attacks: SNOW_ATTACKS, fallback: 'stompL', special: 'avalanche', arena: 'campoNeve',
      phases: [['O núcleo arde nos olhos', 'Elemental de Neve'], ['A nevasca aperta', 'Nevasca']], opener: [[], ['avalanche']], aura: [0, 0, 0], warm: '#bfe8ff', eye: 12, wide: 4, vs: '#123a6a',
      lose: ['A nevasca cobre tudo', ['Os golpes no chão só abalam o Elemental. Suba pelos cristais de uma pata até os olhos.', 'Quando o corpo dele começar a sacudir, segure a defesa até parar. Sem fôlego, ninguém se agarra.']],
    }),
    solo: 1, big: 2.3, girth: 8, then: ['mikhail'], art: 'neve',
  },
};
Object.assign(SOL.neve.tune, { phaseHp: [1700, 2000], rate: [1, 1.12], gap: [[1.3, 2.0], [.9, 1.4]], brokenFor: 9 });
