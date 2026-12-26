// Ato III, capítulo 3.4, "Cidade da Estrela Cadente". As entradas de BOSSES (bosses.js pega ESTRELA) e as tarefas:
//   Torres       uma fase curta por torre: a criatura das Garras sobe diante de cada uma. Guarda quebrada, o herói a segura no chão enquanto
//                Azrael ou Gadreel ergue a sua Garra, e a torre acende. Com as seis acesas, ela cresce no centro da cidade (a sétima arena)
//   depois vêm Cronos (crono.js) e Mamon (mamon.js), as mesmas lutas, com o fim deste capítulo
// O jogador toca tudo pelo capítulo 'estrela'. Perder numa torre retoma naquela torre.
import { V, clamp, damp, lerp, rand, yawDir, smooth } from '../../core/math.js'; import { TUNE } from '../tuning.js'; import { PAL, lights } from '../../vfx/vfx.js';
import { GarraHades, GARRA_HITS, GARRA_DUR } from '../../characters/l3/garra.js'; import { garra } from '../../characters/ato3/garras.js';
import { stills, BODY } from '../hunts/kit.js'; import { TOWERS } from '../../world/starfall.js'; import { spot } from '../guardian.js'; import { struggle } from '../struggle.js';
import { Actor } from '../ato1/vale.js'; import { haul } from '../../anim/guardianClips.js'; import { stanceOf } from '../../anim/playerClips.js'; import { NEUTRAL } from '../../anim/pose.js';
import { Stardust } from '../crono.js'; import { Contempt } from '../mamon.js';

PAL.estrela = { a: '#a85cff', b: '#1c0636', hot: '#efdcff', style: 3 };

/** quanto a criatura cresce: diante das torres e no centro */
const SIZE = 1.5, BIG = 2.0, HP = 7600;
/** nome, gênero e cor de cada torre, na ordem em que acendem (world/starfall.js) */
const NAMES = ['verde', 'azul', 'vermelha', 'branca', 'roxa', 'dourada'];
const LAST = TOWERS.length; // a fase do centro
const toward = i => V(Math.sin(TOWERS[i].a), 0, -Math.cos(TOWERS[i].a));
/** onde a criatura se planta em cada fase */
const rootOf = n => n < LAST ? toward(n).multiplyScalar(6.4) : V(0, 0, -2.4);
const top = i => TOWERS[i].p.clone().setY(TOWERS[i].h * 1.02);

// ================================================================================================================ os golpes
const hit = (t, dmg, r, a, o = {}) => ({ t, kind: 'r', dmg, s: { type: 'arc', r, a }, heavy: 1, hand: 'R', ...o });
const gone = (B, g) => { B.sink = 1; g.fx.puff(B.pos.clone().setY(.4), '#130a1e', 14, 1.6, 2.4, .8); g.audio.vanish(); };
/** ela atravessa o chão e sobe perto do herói */
const rise = (B, g) => {
  const P = g.player, T = P.pos.clone().addScaledVector(P.vel, .2), from = V(B.root.x - T.x, 0, B.root.z - T.z); if (from.lengthSq() < 1) from.set(0, 0, -1); T.addScaledVector(from.normalize(), 3.9);
  const r = Math.hypot(T.x, T.z), l = g.arenaR - 2; if (r > l) T.multiplyScalar(l / r); B.root.copy(T.setY(0)); B.pos.copy(B.root); B.yaw = B.toPlayer(); B.sink = 0; g.fx.dustRing(B.pos, 3); g.fx.puff(B.pos.clone().setY(.4), '#130a1e', 16, 1.8, 3, .8); g.audio.boom(.6); g.shake(.25);
};
/** a sombra estoura debaixo de quem está ali: o anel no chão é o próprio perigo */
const burst = (B, g) => { const P = g.player; spot(g, P.pos.clone().addScaledVector(P.vel, .25), { r: 1.6, delay: .85, dmg: 13, kind: 'black' }); };
const CREATURE_ATTACKS = {
  sweep: { hits: [{ t: GARRA_HITS.sweep, kind: 'p', dmg: 16, hand: 'R', s: { type: 'arc', r: 5.4, a: 95 }, fin: 1, heavy: 1 }], range: [0, 30], w: [3, 3, 2.4, 2, 2, 2, 2] },
  slam: { hits: [hit(GARRA_HITS.slam, 20, 5.2, 34)], range: [0, 30], w: [3, 2.4, 2, 2, 1.6, 1.6, 1.6] },
  grab: { hits: [hit(GARRA_HITS.grab, 22, 5.0, 28)], range: [0, 6.5], w: [0, 2, 2, 1.8, 1.8, 1.8, 1.8] },
  mergulho: { hits: [{ t: 2.3, kind: 'p', dmg: 16, hand: 'R', s: { type: 'arc', r: 5.4, a: 95 }, fin: 1, heavy: 1 }], inv: [.35, 1.45], cues: [[.20, gone], [1.20, rise]], range: [0, 40], w: [.3, .6, 1.8, 1.8, 2, 2, 2] },
  duplo: { hits: [hit(1.3, 17, 5.2, 34), hit(2.7, 22, 5.4, 40)], range: [0, 30], w: [0, 0, 0, 1.8, 1.8, 2, 2] },
  sombras: { hits: [], cues: [[.35, burst], [.85, burst], [1.35, burst]], range: [3, 30], w: [0, 0, 0, 0, 2, 2, 2.2] },
};
const CLIPS = stills({ sweep: GARRA_DUR.sweep, slam: GARRA_DUR.slam, grab: GARRA_DUR.grab, mergulho: 3.6, duplo: 4.0, sombras: 2.6 });
/** o corpo só conhece três golpes: os compostos são feitos deles. [golpe, tempo] */
const SHOWN = { mergulho: t => t > 1.2 ? ['sweep', t - 1.2] : null, duplo: t => t < 2.0 ? ['slam', t] : ['slam', t - 1.4], sombras: t => ['slam', t] };

/** o que passa por cima de Boss: uma criatura presa ao chão, que não cai abaixo da marca da torre que falta */
const CREATURE = Object.defineProperties({}, Object.getOwnPropertyDescriptors({
  get floorHp() { return this.phase < LAST ? this.T.steps[this.phase] * this.maxHp : 0; },
  get stage() { return this.phase >= LAST ? 2 : this.phase >= 3 ? 1 : 0; },
  reset(p) { Object.getPrototypeOf(this).reset.call(this, p); (this.root ||= V()).copy(rootOf(this.phase)); this.sink = this.depth = 0; this.grow = this.phase >= LAST ? BIG : SIZE; this.fig.act = null; this.fig.state = null; },
  step(dt) {
    Object.getPrototypeOf(this).step.call(this, dt); this.root ||= this.pos.clone(); this.pos.copy(this.root); this.vel.set(0, 0, 0);
  },
  damage(d, post, o) { const open = this.st === 'broken'; Object.getPrototypeOf(this).damage.call(this, d, post, o); if (this.hp < this.floorHp) this.hp = this.floorHp; if (open && this.st === 'broken' && this.phase < LAST && this.hp <= this.floorHp) this.t = Math.min(this.t, 2); },
  toPhase() { this.hp = this.floorHp; if (['broken', 'scene', 'exec', 'execDown'].includes(this.st)) return; this.breakGuard(); },
  breakGuard() { Object.getPrototypeOf(this).breakGuard.call(this); this.g.clearHazards(); this.sink = 0; if (this.phase < LAST) this.g.hud.hint('Ela caiu. Segure-a junto da torre', '#dcc0ff'); },
  yield() { const g = this.g, p = this.rig.world('chest'); this.clearHaz(); g.clearHazards(); this.execReady = false; this.atk = null; this.inv = this.dead = true; this.set('yield', 'yield'); this.fig.act = null; g.slow(.25, .9); g.impact(1, '#efdcff', p); g.shake(.8); g.audio.roar(); g.audio.break_(); g.onVictory(); },
  hitPoint(from) { const d = V(from.x - this.pos.x, 0, from.z - this.pos.z).normalize(), p = this.pos.clone().addScaledVector(d, .55 * this.grow); p.y = rand(.8, 1.7); return p; },
  handPos(h, o = V()) { return this.rig.world(h?.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(h) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), c = this.pos.clone().setY(1.1), R = h.s.r;
    if (h.kind === 'p') { g.audio.swing(1); g.audio.noise(.3, .4, 320, 1400, { Q: .8 }); for (const [y, r, l] of [[1.6, .95, .3], [.9, .9, .26]]) f.arc(this.pal, c.clone().setY(y), this.yaw, 0, R * r, l, 1); g.shake(.2); return; }
    const p = this.pos.clone().addScaledVector(d, R * .72); f.crack(p, 2, 6, this.pal.a); f.puff(p.clone().setY(.2), '#1a1028', 12, 1.6, 4, .6, 1); f.dustRing(p, 2.6); f.sparks(p.clone().setY(.2), this.pal.a, 18, 9, { dir: V(0, 1, 0), life: .6 }); lights.flash(p.clone().setY(1), this.pal.a, 10, .35, 1.4); g.audio.boom(.9); g.audio.punch(); g.shake(.4);
  },
  render(dt) {
    const F = this.fig; this.depth = damp(this.depth ?? 0, this.sink, 6, dt); this.grow = damp(this.grow ?? SIZE, this.phase >= LAST ? BIG : SIZE, 2, dt); F.size = this.grow; F.body.scale.setScalar(this.grow); F.body.position.y = -this.depth * 3.6 * this.grow;
    const s = this.st === 'attack' && SHOWN[this.aid]; if (s) { const q = s(this.at); F.act = q ? { id: q[0], t: q[1] } : null; } else F.act = null;
    F.boss = this; Object.getPrototypeOf(this).render.call(this, dt);
  },
  bulk: BODY.bulk,
}));

// ================================================================================================================ as torres
const once = (o, k, at, t, fn) => { if (t >= at && !o[k]) { o[k] = 1; fn(); } };
/** o braço erguido com a Garra */
const HIGH = { ...NEUTRAL, h: [0, .94, 0], s: [-8, 0, 0], hd: [-24, 0, 0], L: [.30, 2.02, .20], Lp: [.9, -.2, -.2], Lg: [0, 1, .15], hang: 0 };
const RAISERS = [['azrael', 'Azrael'], ['gadreelaliado', 'Gadreel']];

export class Torres {
  constructor(g, leg) { this.g = g; this.leg = leg || {}; this.label = 'Torres'; this.state = 'held'; this.t = 0; this.et = 0; this.done = {}; this.entered = false; this.p = null; this.lit = 0; this.beams = []; this.who = []; this.tick = 0; }
  get k() { return this.lit / LAST; } get text() { return `${this.lit} de ${LAST} acesas`; }
  get idle() { return !this.entered || !!this.p; } get hush() { return this.g.over === 'exit'; }
  get entering() { return !this.entered; } get staged() { return !this.entered || !!this.p || this.g.over === 'exit'; }
  get reach() { return 9; }
  get prompt() { const g = this.g, B = g.boss; if (g.over || !this.entered) return ''; if (this.p) return this.p.won || this.p.t < .5 ? '' : 'light|Aperte sem parar para segurar'; return B.phase < LAST && B.execReady && B.dist() < this.reach ? 'heavy|Erguer a Garra' : ''; }
  hit() { } resume(n) { this.entered = true; for (let i = 0; i < Math.min(n, LAST); i++) this.light(i, true); const B = this.g.boss; B.root.copy(rootOf(n)); B.pos.copy(B.root); B.grow = n >= LAST ? BIG : SIZE; B.fig.state = null; B.sink = B.depth = 0; B.gone = false; }
  /** uma torre acende e fica acesa: a luz sobe dela */
  light(i, quiet) {
    if (this.beams[i]) return; const g = this.g, W = TOWERS[i]; this.lit++; this.beams[i] = { r: g.fx.ray({ a: W.c, b: W.c, hot: '#ffffff', style: 3 }), k: quiet ? 1 : 0, age: quiet ? 9 : 0, p: top(i) }; if (quiet) return;
    g.arena.call(i); lights.flash(V(toward(i).x * 9, 4, toward(i).z * 9), W.c, 22, 1.2, 2.2); g.audio.bell(); g.audio.boom(.7); g.shake(.35); g.hud.call(`Torre ${NAMES[i]} acesa`, W.c, 1);
  }
  /** forte na hora em que acende; depois baixa, para não disputar com os golpes */
  glow(dt, flare = 0) { const A = this.g.arena; this.beams.forEach((b, i) => { if (!b) return; b.k = Math.min(1, b.k + dt * .9); b.age += dt; const e = Math.max(flare, 1 - smooth(2.2, 3.6, b.age)); if (A.hl?.[i]) A.hl[i].k = b.k * lerp(1.1, 1.7, e); const q = b.p.clone().setY(b.p.y + 46); b.r.set(b.p, q, lerp(.6, 1.5, e) * (1 + flare) * b.k, lerp(.45, .85, e) * b.k); }); }
  /** quem ergue a Garra: entra na luta só para isso */
  raiser(n, pos, yaw) {
    const g = this.g, [id, name] = RAISERS[n % 2], a = new Actor(g, id, pos, yaw), c = garra().vestir(a.fig, 'L'); g.scene.add(c.group); const who = { a, c, name, up: false }; this.who.push(who);
    const p = pos.clone().setY(1); g.fx.puff(p, '#1c1030', 10, 1.2, 1.6, .6); g.fx.ring(PAL.estrela.a, p, .2, 2.4, .3, { up: true, face: yawDir(yaw), w: .16 }); g.audio.vanish(); return who;
  }
  lift(who) { who.up = true; who.a.keep(HIGH, .45); who.c.jogar(this.g.scene); this.g.audio.tone(180, 620, 1.4, .18, 'sawtooth', { a: .5, wet: .8 }); }
  dismiss(puff = true) { const g = this.g; for (const w of this.who) { if (puff) g.fx.puff(w.a.pos.clone().setY(1), '#1c1030', 10, 1.2, 1.6, .6); w.c.apagar(); w.c.dispose(); w.a.dispose(); } this.who = []; }

  enter(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.t += dt, say = (who, line) => g.hud.talk(who, line);
    once(this.done, 'set', 0, t, () => { B.seize('scene', 'hop'); B.root.copy(rootOf(0)); B.pos.copy(B.root); B.sink = B.depth = 1; B.gone = true; B.inv = true; P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; g.cine = true; g.hud.cine(true); g.audio.music(-1); g.audio.bell(); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    B.yaw = Math.atan2(-B.pos.x, -B.pos.z); P.vel.set(0, 0, 0);
    once(this.done, 'name', .6, t, () => g.hud.phaseCard('Seis torres sob um céu rachado', 'Cidade da Estrela Cadente'));
    once(this.done, 'a', 3.4, t, () => say('Azrael', 'As torres respondem às Garras. Segurem o que guarda a cidade, e nós acendemos uma de cada vez.'));
    once(this.done, 'up', 7.2, t, () => { say(); B.gone = false; B.sink = 0; g.audio.roar(); g.shake(.6); g.fx.dustRing(B.pos, 4); g.fx.puff(B.pos.clone().setY(.5), '#130a1e', 22, 2.2, 3, 1); });
    once(this.done, 'go', 9.6, t, () => this.go());
  }
  go() {
    const g = this.g, B = g.boss; this.entered = true; g.cine = false; g.hud.cine(false); g.hud.talk(); B.gone = B.inv = false; B.sink = 0; B.set('idle'); B.an.stop(.3); B.wait = 1.1; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]);
  }
  /** no lugar da execução: o herói segura a criatura */
  exec() {
    const g = this.g, B = g.boss, P = g.player; if (B.phase >= LAST) return false; if (this.p || B.st !== 'broken') return true;
    const n = B.phase, root = B.root.clone(), back = V(-root.x, 0, -root.z).normalize(), side = V(-back.z, 0, back.x), to = root.clone().addScaledVector(back, 3.4);
    g.clearHazards(); g.duel.shut(); g.input.flush(); g.cine = true; g.hud.cine(true); B.execReady = false; B.posture = 0; P.pending = null; P.vel.set(0, 0, 0); P.combo = 0; P.inv = 99;
    this.p = { n, t: 0, k: .15, won: 0, done: {}, from: P.pos.clone(), to, back, side }; P.st = 'haul'; P.t = 0; P.fired = 0; this.clips = haul(stanceOf(P.id, P.mv), P.mv === 'spear'); P.fig.ghost(P.pal.a, .4); g.audio.dodge(1);
    const at = to.clone().addScaledVector(side, n % 2 ? -3 : 3).addScaledVector(back, -.6); this.p.who = this.raiser(n, at, Math.atan2(root.x - at.x, root.z - at.z)); return true;
  }
  hold(dt) {
    const g = this.g, B = g.boss, P = g.player, q = this.p; q.t += dt; P.st = 'haul'; P.inv = 9; P.vel.set(0, 0, 0); if (q.won) return this.after(q);
    P.pos.lerpVectors(q.from, q.to, smooth(0, .35, q.t)); P.yaw = Math.atan2(-q.back.x, -q.back.z); B.t = Math.min(B.t, 2);
    once(q.done, 'grab', .4, q.t, () => { P.an.play(this.clips.tug); g.audio.guard(); g.shake(.25); }); if (q.t < .5) return;
    q.k = clamp(struggle(g, q.k, dt, { t: q.t - .5, T: 6, slip: .14, k0: .15, press: () => { B.an.impulse(60, 0, 0); B.fig.flash('#c78bff', .35, 8); g.shake(.07); g.fx.sparks(B.rig.world('chest'), PAL.estrela.a, 8, 7); } }), .02, 1);
    if (q.k >= 1) { q.won = 1; q.t = 0; q.done = {}; g.hitstop(.1); g.impact(.8, '#efdcff', B.rig.world('chest')); g.audio.parry(1); } else if (q.t > 6.5) this.slipped(q);
  }
  slipped(q) { const g = this.g, B = g.boss, P = g.player; g.hud.call('Ela se solta', '#ff9b8a'); this.free(); P.vel.copy(q.back).multiplyScalar(7); B.posture = 40; B.recover(.7); }
  free() { const g = this.g, P = g.player; this.p = null; this.dismiss(); P.inv = .8; P.toMove(); g.cine = false; g.hud.cine(false); g.input.flush(); }
  after(q) {
    const g = this.g, B = g.boss, t = q.t, n = q.n, next = n + 1;
    once(q.done, 'lift', .1, t, () => { this.lift(q.who); B.t = 0; });
    once(q.done, 'light', 1.2, t, () => this.light(n));
    once(q.done, 'sink', 2.9, t, () => { B.seize('scene', 'hop'); B.inv = true; gone(B, g); });
    once(q.done, 'move', 3.7, t, () => { B.phase = next; B.posture = 0; B.root.copy(rootOf(next)); B.pos.copy(B.root); B.yaw = Math.atan2(-B.pos.x, -B.pos.z); g.arena.setPhase(B.stage); g.audio.music(-1); });
    once(q.done, 'back', 4.0, t, () => { B.sink = 0; g.audio.roar(); g.shake(.5); g.fx.dustRing(B.pos, 4); g.fx.puff(B.pos.clone().setY(.5), '#130a1e', 20, 2.2, 3, 1); });
    once(q.done, 'go', 5.2, t, () => { this.free(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; B.queue = [...B.C.opener[next]]; g.audio.music(B.stage + 1); g.hud.phaseCard(...B.C.phases[next]); g.input.flush(); });
  }
  step(dt) { const g = this.g; if (g.over) return; if (!this.entered) return this.enter(dt); if (this.p) this.hold(dt); }
  render(dt) {
    const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; this.glow(dt, this.g.over === 'exit' ? smooth(3, 5, this.et) : 0);
    for (const w of this.who) { w.a.draw(dt); w.c.update(dt); }
  }
  // ---- o fim das torres ----
  won() {
    const g = this.g, B = g.boss, P = g.player; g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; this.done = {}; this.p = null; this.dismiss(false); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); g.hud.cine(true); P.toMove(); P.inv = 99; B.fig.state = 'dying';
  }
  frame(dt) {
    const g = this.g, P = g.player, t = this.et += dt, on = (k, at, fn) => once(this.done, k, at, t, fn); P.vel.set(0, 0, 0); if (t > 2) g.boss.gone = true;
    on('in', 2.2, () => { P.pos.set(0, 0, 5); P.yaw = Math.PI; for (let i = 0; i < 2; i++) this.raiser(i, V(i ? 2.6 : -2.6, 0, 2.6), Math.PI); });
    on('lift', 3.2, () => this.who.forEach(w => this.lift(w)));
    on('tear', 4.6, () => { g.arena.tearTo = 1; g.arena.quake = 1; g.audio.glass(1.6); g.audio.break_(); g.shake(.9); TOWERS.forEach((_, i) => g.arena.call(i)); });
    on('say', 5.6, () => g.hud.talk('Azrael', 'O céu abriu. É por ali que a gente sai deste reino.'));
    on('dark', 8.6, () => { g.hud.talk(); g.hud.dark(true); });
    return t > 9.4;
  }
  next() { return { boss: 'crono', arena: 'starfall', task: CronosEstrela, retry: 'Tentar de novo a partir de Cronos' }; }
  cam() {
    const g = this.g, B = g.boss, P = g.player;
    if (g.over === 'exit') { const t = this.et; if (t < 2.2) return { pos: V(B.pos.x * .3 + 3.5, 2.6, B.pos.z + 9), look: B.pos.clone().setY(1.6), fov: 50, kp: 3 }; const k = smooth(3.4, 5.6, t); return { pos: V(lerp(4.6, 1.5, k), lerp(1.7, 1.2, k), 9.4), look: V(0, lerp(1.8, 11, k), -14), fov: lerp(52, 62, k), kp: t < 2.3 ? 60 : 3 }; }
    if (!this.entered) { const t = this.t; if (t < 3.2) { const k = smooth(0, 3.2, t); return { pos: V(lerp(3, -3, k), lerp(2.2, 3.4, k), 11.5), look: V(lerp(-22, 22, k), 11, -60), fov: 62, kp: t < .1 ? 60 : 5 }; } const d = toward(0), k = smooth(6.6, 8.2, t); return { pos: V(lerp(1.8, -d.x * 2.6, k), lerp(1.7, 2.0, k), lerp(8.6, -d.z * 2.6 + 3, k)), look: V(lerp(0, d.x * 8, k), lerp(5.5, 3.4, k), lerp(-14, d.z * 8, k)), fov: 52, kp: 3 }; }
    const q = this.p; if (!q) return null; const root = rootOf(q.n), d = toward(q.n);
    if (q.won && q.t > 1.0 && q.t < 2.8) return { pos: q.to.clone().addScaledVector(q.back, 3.2).setY(1.3), look: d.clone().multiplyScalar(30).setY(14), fov: 58, kp: 4 };
    if (q.won && q.t >= 2.8) return { pos: V(B.pos.x * .15, 3.4, B.pos.z * .15 + 7), look: B.pos.clone().setY(2.0), fov: 54, kp: 3 };
    const s = q.n % 2 ? 1 : -1; return { pos: q.to.clone().addScaledVector(q.back, 3.6).addScaledVector(q.side, s * 2.6).setY(1.9), look: root.clone().lerp(q.to, .2).setY(2.3), fov: 54, kp: 5 };
  }
  dispose() { const g = this.g; this.dismiss(false); this.beams.forEach(b => b?.r.end()); this.beams = []; if (g.boss?.fig) g.boss.fig.state = null; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); }
}

// ================================================================================================================ Cronos e Mamon neste capítulo
export class CronosEstrela extends Stardust { next() { return { boss: 'mamon', arena: 'starfall', task: MamonEstrela, retry: 'Tentar de novo a partir de Mamon' }; } }
export class MamonEstrela extends Contempt { card() { return { title: 'Ele foi embora', line: 'As seis torres acenderam, Cronos escapou e Mamon sumiu com a luta pela metade. Ninguém venceu esta noite. O céu sobre a cidade se fechou.', rank: 1 }; } }

// ================================================================================================================ as entradas
const CENTER = 'No centro da cidade';
export const ESTRELA = {
  estrela: {
    battle: 1, part: 1, cold: 1, name: 'Criatura das Garras', art: 'garra', focus: [.5, .3], figure: () => new GarraHades({ size: SIZE }), own: CREATURE, big: 1.5, girth: 1.0, wide: 2.4, spared: 1,
    then: ['crono', 'mamon', 'azrael', 'gadreelaliado'], legs: ['starfall'], task: Torres, goal: 'Acenda as seis torres', attacks: CREATURE_ATTACKS, clips: CLIPS, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 4 },
    tune: { hp: HP, winAt: 0, steps: [.91, .82, .73, .64, .55, .46], postureDecay: 1.5, strikePosture: .55, tell: TUNE.boss.tell, rate: [1, 1, 1.03, 1.05, 1.08, 1.08, 1.12], gap: [[.9, 1.35], [.85, 1.3], [.8, 1.2], [.7, 1.1], [.65, 1], [.6, .95], [.5, .85]], brokenFor: 6, brokenDmg: 1.25 },
    opener: [['sweep', 'slam'], ['grab'], ['mergulho'], ['duplo'], ['sombras', 'grab'], ['mergulho', 'duplo'], ['sombras', 'duplo']], special: 'mergulho', fallback: 'slam', counter: ['sweep', 'sweep'], aura: [.5, .1, 1.0], glow: .1, warm: '#d8b8ff', eye: 3.2, arena: 'starfall', vs: '#2a0c4a',
    title: 'As Garras de Hades', phases: [...NAMES.map(n => [`Diante da torre ${n}`, `Torre ${n}`]), [CENTER, 'O centro']], win: ['', ''],
    lose: ['A cidade continua no escuro', [
      'Apare a varrida da garra para abrir a guarda dela. A pancada de cima não se apara: saia para o lado.', 'Quando a mão se abre para agarrar, esquive atravessando, não recue.', 'Ela some no chão e sobe às suas costas. Não pare de se mexer e espere a varrida.',
      'Depois da primeira pancada vem outra: não ataque entre as duas.', 'As manchas no chão estouram onde você estava. Ande sempre para fora delas.', 'Falta uma torre. Gaste a Aura quando a guarda dela cair.', 'No centro ela é maior e usa tudo. Apare as varridas: cada uma abre a guarda dela.']],
  },
};
