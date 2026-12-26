// Ato III, capítulo 3.3, "Templo dos Deuses": o capítulo inteiro. As entradas de BOSSES (bosses.js pega DEUSES) e as tarefas que as ligam:
//   Quadro       as cenas: a sala da roleta de cores, a queda do Akira, a volta do Azrael
//   Olhos        o Ventarok: um gigante de vento. O corpo é vento e os golpes passam; o que fere são os olhos, que descem ao chão
//                depois de um baque, de um soco em cada dois ou de um aparo
//   Tempestades  o Elemental das Trevas e o da Tempestade ao mesmo tempo, sem fraqueza por cor (decisão do autor)
// Cada trecho é um Game.shift(): uma luta perdida recomeça de onde foi perdida.
import { V, clamp, rand, pick, lerp, smooth, turnTo, wrap, yawDir } from '../../core/math.js'; import { TUNE, HEROES } from '../tuning.js';
import { Cena } from '../ato1/norte.js'; import { Actor } from '../angel.js';
import { bossClips } from '../../anim/bossClips.js'; import { NEUTRAL, clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { stanceOf } from '../../anim/playerClips.js';
import { Elemental } from '../../characters/l3/elemental.js'; import { PAL, lights } from '../../vfx/vfx.js';

Object.assign(PAL, {
  deuses: { a: '#e8cc9a', b: '#3a2a14', hot: '#fff6e0', style: 0 }, deusesCena: { a: '#e8cc9a', b: '#3a2a14', hot: '#fff6e0', style: 0 },
  ventarok: { a: '#bfe4ff', b: '#16384e', hot: '#f4fbff', style: 1 }, elementaltrevas: { a: '#b86cff', b: '#1c0a34', hot: '#f0e0ff', style: 2 }, elementaltempestade: { a: '#ffe27a', b: '#26304a', hot: '#fffbe8', style: 0 },
});

// ================================================================================================================ o corpo
/** o tamanho no jogo (10 m), o quanto ele se curva e a altura em que os olhos param quando descem */
const SIZE = .62, TILT = .42, EYE_Y = 12.99 * SIZE, EYE_Z = 2.1 * SIZE, EYE_LOW = 1.35;
/** um Elemental posa sozinho (o que Boss.render escreve em fig.act não passa por cima do golpe) e sabe baixar a cabeça até o chão: low 0 a 1 */
const gigante = kind => () => {
  const f = new Elemental(kind, SIZE); f.low = 0; f.gesto = null; Object.defineProperty(f, 'act', { get: () => f.gesto, set() { } });
  const base = f.animate.bind(f);
  f.animate = (dt, B) => {
    base(dt, B); const k = smooth(0, 1, f.low), a = TILT * k, y = EYE_Y * Math.cos(a) - EYE_Z * Math.sin(a), z = EYE_Y * Math.sin(a) + EYE_Z * Math.cos(a);
    /* no supremo o jogo o ergue (B.lift): os olhos sobem só até onde a cena os procura */
    f.body.rotation.x = a; f.body.position.set(0, (EYE_LOW - y) * k - Math.max(0, f.rig.pos.y) * .64, -z * k);
  };
  return f;
};
/** por cima de Boss: nada de arma, de empurrão ou de guarda; a vida quem cuida é a tarefa */
const CORPO = {
  render(dt) { this.fig.boss = this; Object.getPrototypeOf(this).render.call(this, dt); this.fig.fx(dt, this.g.cam); },
  bulk() { const r = this.C.girth; return [{ a: V(this.pos.x, .2, this.pos.z), b: V(this.pos.x, 2, this.pos.z), r }]; },
  damage(d, post, o = {}) { this.g.task?.ferir?.(this, d, o); },
  parried() { this.g.task?.aparado?.(this); },
  react() { return false; }, breakGuard() { }, toPhase() { }, kneel() { }, yield() { }, slip() { }, sweep() { }, leave() { this.gone = true; },
  swingFx(h) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw), circ = h.s?.type === 'circle', p = this.pos.clone().addScaledVector(d, circ ? 2 : 4).setY(.2);
    f.puff(p, this.id === 'elementaltrevas' ? '#1c1226' : '#aebccb', circ ? 26 : 12, circ ? 2.6 : 1.6, circ ? 7 : 4, .5); f.dustRing(p, circ ? h.s.r : 2.4);
    if (circ) { f.crack(p, h.s.r, 5, this.pal.a); g.audio.boom(1.2); g.shake(.55); } else { g.audio.swing(1); g.audio.noise(.6, .25, 180, 800, { Q: 1 }); g.shake(.2); }
  },
  /** os golpes saem do punho, não de uma lâmina */
  hitPoint(from) {
    const E = this.fig.eyes.filter(e => e.open > 0); if (this.fig.low > .5 && E.length) { let best = null, d = 1e9; for (const e of E) { const q = e.pos(V()), k = q.distanceTo(from); if (k < d) { d = k; best = q; } } return best; }
    const p = V(from.x - this.pos.x, 0, from.z - this.pos.z).normalize().multiplyScalar(.8).add(this.pos); return p.setY(rand(.9, 1.7));
  },
};

// ---- os golpes. Os tempos casam com characters/l3/elemental.js ----
const arc = (r, a) => ({ type: 'arc', r, a });
const ATTACKS = {
  punch: { hits: [{ t: .9, kind: 'p', dmg: 17, heavy: 1, fin: 1, s: arc(7.2, 34) }], range: [0, 30], w: [1] },
  slam: { hits: [{ t: 1.3, kind: 'r', dmg: 23, heavy: 1, s: { type: 'circle', r: 6.4 } }], range: [0, 30], w: [1] },
  gust: { hits: [], range: [0, 30], w: [1] },
  bolt: { hits: [], cues: [[.45, (B, g) => g.task?.raio?.(B)]], range: [0, 30], w: [1] },
};
/** um corpo feito em código posa sozinho: dos clipes só a duração importa */
const still = d => clip({ ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] }, [K(0, {}), K(d, {})]);
const CLIPS = { ...bossClips, ...Object.fromEntries(Object.entries({ intro: 1, punch: 1.9, slam: 2.4, gust: 3.3, bolt: 2.4, hop: 1.4, recoil: 1.4, broken: 1.4, phase: 1.4, die: 6, execHit: 1.4, yield: 6 }).map(([k, d]) => [k, still(d)])) };

// ================================================================================================================ a luta
const VENT = ['#cfe6ff', '#9fb8cc'], PUXA = { ventarok: '#aebccb', elementaltrevas: '#241632', elementaltempestade: '#56607a' };
/** o que passa quando os olhos estão no alto: o resto é vento */
const PELO_VENTO = .12;
/** números da luta. janela: segundos com os olhos embaixo; pausa: entre um golpe e outro */
export const EYES_TUNE = { janela: [3.4, 2.9], pausa: [[.55, .95], [.3, .65]], longe: 7, raio: 2.4 };

export class Olhos {
  constructor(g, leg) { this.g = g; this.leg = leg; this.B = g.boss; this.t = 0; this.done = {}; this.in_ = true; this.end = null; this.next_ = 1.6; this.socos = 0; this.short = !!g.walked.has('dz_' + g.bossId); this.lesson = ['O vento não se corta', 'Os golpes passam pelo corpo. Espere a cabeça descer e acerte os olhos; um aparo no punho também a traz para baixo.']; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  get solo() { return this.in_ || !!this.end; }
  get hush() { return this.in_ || !!this.end; }
  get all() { return [this.B]; }
  /** a barra de baixo: onde estão os olhos de quem o herói encara */
  get label() { return 'Olhos'; }
  get reached() { const B = this.B; return `${B.C.name}${B.phase ? ', já com um olho só' : ''}`; }
  get k() { return this.g.boss.fig.low || 0; }
  get state() { return this.k > .6 ? 'free' : 'held'; }
  get text() { return this.k > .6 ? 'Ao alcance' : 'No alto'; }
  hit() { } key() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() { this.built = 1; for (const B of this.all) this.ready(B); }
  ready(B) { const F = B.fig; F.state = 'idle'; F.gesto = null; F.low = 0; for (const e of F.eyes) e.open = e.o = 1; B.bow = null; B.undone = false; if (B.phase > 0) F.eyes[0].open = F.eyes[0].o = 0; }

  // ---- a entrada: o vento se junta no meio do salão ----
  enter(dt) {
    const g = this.g, P = g.player, K_ = this.short ? .25 : 1; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 6); P.yaw = g.camYaw = Math.PI; this.place(); for (const B of this.all) { B.seize('scene'); B.inv = true; B.gone = true; } const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('wind', .4 * K_, () => { g.audio.noise(2.4, .35, 120, 900, { Q: 1, a: 1.2 }); g.shake(.2); });
    this.once('rise', 2.0 * K_, () => { for (const B of this.all) { B.gone = false; B.fig.grow = 0; B.fig.low = 1; g.fx.puff(B.pos.clone().setY(1), PUXA[B.id], 30, 3, 8, .7); g.fx.dustRing(B.pos, 6); } g.audio.roar(); g.shake(.7); });
    for (const B of this.all) if (this.done.rise) B.fig.low = Math.max(0, B.fig.low - dt * (this.short ? 2 : .55));
    this.intro(K_);
  }
  place() { this.B.pos.set(0, 0, -5); this.B.yaw = 0; }
  intro(k) {
    const g = this.g;
    this.once('a', .5 * k, () => g.hud.talk('', 'O vento dentro do templo começa a girar, todo para o mesmo lugar.'));
    this.once('b', 3.8 * k, () => g.hud.talk('', this.B.id === 'ventarok' ? 'Um gigante de nuvem se ergue do redemoinho: Ventarok, o elemental do vento.' : `Um gigante de nuvem escura se ergue do redemoinho: o ${this.B.C.name}.`));
    this.once('c', 7.2 * k, () => g.hud.talk(HEROES[g.player.id].name, 'Ele é feito de vento. Os olhos, não.'));
    this.once('go', 10 * k, () => this.go());
  }
  go() {
    const g = this.g; this.in_ = false; this.t = 0; g.walked.add('dz_' + g.bossId); g.cine = false; g.hud.cine(false); g.hud.talk(); for (const B of this.all) { B.inv = false; B.gone = false; B.fig.low = 0; B.set('idle'); B.an.stop(.2); } g.audio.music(1); g.hud.phaseCard(...this.B.C.phases[this.B.phase]); g.input.flush();
  }
  resume() { this.in_ = false; this.g.cine = false; if (!this.built) this.build(); this.ready(this.B); }

  // ---- os olhos ----
  /** a cabeça desce até perto do herói */
  abre(B, secs) {
    if (B.undone || B.bow) return; const g = this.g, P = g.player.pos, d = B.pos.clone().sub(P).setY(0); if (d.lengthSq() < .1) d.set(0, 0, -1); const to = P.clone().addScaledVector(d.normalize(), 3.4).setY(0), R = Math.hypot(to.x, to.z); if (R > 9) to.multiplyScalar(9 / R);
    B.bow = { t: 0, dur: secs, to }; g.audio.noise(1.0, .2, 500, 140, { Q: 1, a: .4 });
  }
  aparado(B) { if (B.st !== 'attack') return; const g = this.g; B.atk = null; B.fig.gesto = null; B.set('idle'); B.an.stop(.2); g.audio.glass(.8); g.shake(.25); this.abre(B, EYES_TUNE.janela[B.phase] * .8); }
  ferir(B, d, o) {
    const g = this.g; if (B.undone || !B.hittable || g.over || this.in_) return; const hex = g.player.hex; d *= (hex?.hurt || 1) / (1 + TUNE.hard.team * g.helpers);
    const aberto = B.fig.low > .6 || ['ult', 'exec'].includes(g.player.st) || g.cine;
    if (!aberto) { d *= PELO_VENTO; const p = B.hitPoint(g.player.pos); if (!o.quiet) { g.fx.puff(p, PUXA[B.id], 4, .8, 2.4, .3); this.vao = (this.vao || 0) + 1; if (this.vao === 6) g.hud.hint('Os golpes passam pelo vento. Espere os olhos descerem.'); } }
    else if (!o.quiet) { const p = B.hitPoint(g.player.pos); g.fx.sparks(p, B.pal.hot, o.heavy ? 22 : 10, 9); g.fx.star(p, B.pal.a, o.heavy ? 1.6 : .9, .14); }
    B.hp = Math.max(0, B.hp - d); g.dealt += d; B.fig.flash('#ffffff', aberto ? (o.heavy ? .9 : .55) : .2, o.heavy ? 10 : 16); if (B.hp <= 0) this.cai(B);
  }
  /** o golpe largo: num inimigo só não há quem mais pegar */
  sweep() { }

  // ---- os golpes dele ----
  escolhe(B) {
    const d = Math.hypot(this.g.player.pos.x - B.pos.x, this.g.player.pos.z - B.pos.z), L = [['punch', d < 8 ? 3 : 1], ['slam', d < 7 ? 2.6 : .5], ['gust', d > 7.5 ? 3 : 1]];
    if (B.id === 'elementaltempestade') L.push(['bolt', 2.4]);
    const M = L.filter(([k]) => k !== B.last?.[0] || Math.random() < .2); let s = M.reduce((a, q) => a + q[1], 0) * Math.random(); for (const [k, w] of M) if ((s -= w) <= 0) return k; return 'punch';
  }
  ataca(B, id) { const P = this.g.player; B.yaw = Math.atan2(P.pos.x - B.pos.x, P.pos.z - B.pos.z); B.start(id); B.didId = id; }
  /** o que um corpo faz a cada passo: baixa a cabeça, volta, ou anda com o redemoinho */
  corpo(B, dt) {
    const g = this.g, F = B.fig, P = g.player.pos;
    F.gesto = B.st === 'attack' ? { id: B.aid, t: B.at } : null;
    if (B.undone) { F.low = Math.max(0, F.low - dt); return; }
    const O = B.bow;
    if (O) {
      O.t += dt; F.low = clamp(Math.min(O.t / .6, (O.dur + 1.3 - O.t) / .6)); const k = 1 - Math.exp(-7 * dt); if (O.t < .7) { B.pos.x = lerp(B.pos.x, O.to.x, k); B.pos.z = lerp(B.pos.z, O.to.z, k); }
      B.yaw = turnTo(B.yaw, Math.atan2(P.x - B.pos.x, P.z - B.pos.z), 1.2 * dt); if (O.t > O.dur + 1.3) { B.bow = null; F.low = 0; }
    } else if (B.st === 'idle') {
      F.low = Math.max(0, F.low - dt * 2); const d = Math.hypot(P.x - B.pos.x, P.z - B.pos.z), a = Math.atan2(B.pos.x - P.x, B.pos.z - P.z), tx = P.x + Math.sin(a) * EYES_TUNE.longe, tz = P.z + Math.cos(a) * EYES_TUNE.longe;
      if (Math.abs(d - EYES_TUNE.longe) > 1) { const dx = tx - B.pos.x, dz = tz - B.pos.z, L = Math.hypot(dx, dz) || 1, v = Math.min(2.6, L) * dt; B.pos.x += dx / L * v; B.pos.z += dz / L * v; }
      B.yaw = turnTo(B.yaw, Math.atan2(P.x - B.pos.x, P.z - B.pos.z), 2.4 * dt);
    }
    const R = Math.hypot(B.pos.x, B.pos.z); if (R > 9.5) { B.pos.x *= 9.5 / R; B.pos.z *= 9.5 / R; }
    // acabou um golpe: depois do baque, e de um soco em cada dois, a cabeça desce
    if (B.wasSt === 'attack' && B.st === 'idle' && !O) { if (B.didId === 'slam' || B.didId === 'punch' && ++this.socos % 2 === 0) this.abre(B, EYES_TUNE.janela[B.phase]); else if (B.phase > 0 && B.didId === 'punch' && Math.random() < .5) this.ataca(B, 'punch'); }
    B.wasSt = B.st;
    if (B.st === 'attack' && B.aid === 'gust') this.sopro(B, dt);
  }
  /** o sopro: um cone de vento que empurra e corta; a esquiva atravessa */
  sopro(B, dt) {
    if (B.at < 1.2 || B.at > 2.8) return; const g = this.g, P = g.player, d = yawDir(B.yaw), s = V(d.z, 0, -d.x), col = PUXA[B.id];
    for (let i = 0; i < 3; i++) { const u = rand(2, 13), q = B.pos.clone().addScaledVector(d, u).addScaledVector(s, rand(-.55, .55) * u).setY(rand(.2, 2.2)); g.fx.add.emit({ p: q, v: d.clone().multiplyScalar(rand(12, 20)), life: .25, s: .05, c: i ? B.pal.a : B.pal.hot, pow: 1.6 }); if (Math.random() < dt * 14) g.fx.puff(q, col, 1, .9, 3, .35); }
    if ((this.ruge = (this.ruge || 0) - dt) <= 0) { this.ruge = .5; g.audio.noise(.6, .3, 200, 1100, { Q: 1 }); g.shake(.1); }
    const dx = P.pos.x - B.pos.x, dz = P.pos.z - B.pos.z; this.corta = (this.corta || 0) - dt;
    if (Math.abs(wrap(Math.atan2(dx, dz) - B.yaw)) > .55 || Math.hypot(dx, dz) > 14 || P.st === 'dodge' || P.inv > 0 || g.over) return;
    P.pos.addScaledVector(d, 4.5 * dt); g.arena.clampIn?.(P.pos, .5); if (this.corta <= 0) { this.corta = .5; P.receive({ kind: 'r', dmg: 6, src: B.pos.clone() }); }
  }
  /** o raio do Elemental da Tempestade: o chão faísca onde ele vai cair */
  raio(B) {
    const g = this.g, P = g.player, p = P.pos.clone().addScaledVector(P.vel, .25).setY(0), n = 1 + (this.solteiro ? 2 : 0);
    for (let i = 0; i < n; i++) {
      const q = i ? p.clone().add(V(rand(-4, 4), 0, rand(-4, 4))) : p.clone(), delay = .95 + i * .22; let t = 0;
      const inside = X => Math.hypot(X.pos.x - q.x, X.pos.z - q.z) < EYES_TUNE.raio;
      const z = g.addHaz({ t: 0, delay, inside, step: dt => {
        const a = z.t; z.t += dt; if (z.t < delay && (t -= dt) <= 0) { t = .09; const w = q.clone().add(V(rand(-1.6, 1.6), .05, rand(-1.6, 1.6))); g.fx.bolt(w.clone().setY(rand(.3, .9)), w, B.pal.a, .03, .1, .4); g.fx.sparks(w, B.pal.a, 2, 3); }
        if (a < delay && z.t >= delay) { g.fx.bolt(q.clone().setY(15), q, B.pal.a, .3, .3, 1.4); g.fx.bolt(q.clone().add(V(1, 12, 0)), q, '#ffffff', .12, .24, 1.2); g.fx.crack(q, 2.4, 4, B.pal.a); lights.flash(q.clone().setY(2), B.pal.a, 20, .35, 1.6); g.audio.thunder?.(.8); g.shake(.4); if (inside(g.player) && !g.over) g.player.receive({ kind: 'r', dmg: 18, heavy: 1, src: q.clone().add(V(0, 0, 1)) }); }
        return z.t < delay + .1;
      } });
    }
  }
  /** quem ataca e quando */
  ritmo(dt) {
    const g = this.g, B = this.B; if (B.st !== 'idle' || B.bow || g.cine) return;
    this.next_ -= dt * (g.player.st === 'drink' ? 4 : 1); if (this.next_ <= 0) { this.next_ = rand(...EYES_TUNE.pausa[B.phase]); this.ataca(B, this.escolhe(B)); }
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = this.B; this.t += dt; if (this.end) return this.leaving(dt); if (this.in_) return this.enter(dt); if (g.over) return;
    // na metade da vida um olho se fecha
    if (!B.phase && B.C.phases.length > 1 && B.hp <= B.maxHp * B.T.steps[0]) this.umOlho(B);
    this.corpo(B, dt); this.ritmo(dt);
  }
  umOlho(B) {
    const g = this.g; B.phase = 1; B.fig.eyes[0].open = 0; B.atk = null; B.fig.gesto = null; B.bow = null; B.set('idle'); B.an.stop(.2); g.clearHazards(); const p = B.fig.eyes[0].pos(V()); g.fx.sparks(p, B.pal.hot, 50, 14); lights.flash(p, B.pal.a, 24, .8, 2); g.audio.glass(1.3); g.audio.roar(); g.shake(.8); g.hitstop(.12);
    g.arena.setPhase(B.stage); g.audio.music(B.stage + 1); g.hud.phaseCard(...B.C.phases[1]); this.next_ = 1.4;
  }
  /** um deles se desfaz */
  cai(B) {
    const g = this.g; B.undone = true; B.dead = B.inv = true; B.atk = null; B.bow = null; B.fig.gesto = null; B.fig.state = 'dying'; B.set('idle'); g.audio.roar(); g.audio.glass(1.4); g.shake(.9); g.hitstop(.15); g.slow(.3, .8);
    const p = B.pos.clone().setY(2); g.fx.puff(p, PUXA[B.id], 40, 3, 9, .8); g.fx.sparks(p, B.pal.hot, 60, 16); lights.flash(p, B.pal.a, 26, 1, 2);
    this.depois(B);
  }
  depois() { this.ganhou(); }
  ganhou() {
    const g = this.g; if (g.over) return; this.end = { t: 0 }; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.hud.cine(true); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); g.audio.sting('win');
  }
  leaving(dt) {
    const g = this.g, E = this.end; E.t += dt; g.player.vel.set(0, 0, 0); for (const B of this.all) { B.fig.low = Math.max(0, B.fig.low - dt); if (E.t > 2.6) { B.fig.state = 'gone'; B.gone = true; } }
    this.once('e1', 1.2, () => g.hud.talk('', this.fim), E.t); this.once('dark', 4.2, () => { g.hud.talk(); g.hud.dark(true); }, E.t);
  }
  get fim() { return `O redemoinho perde a força, e o ${this.B.C.name} se desfaz no ar.`; }
  frame() { return !!this.end && this.end.t > 4.9; }
  next() { return AKIRA(); }
  card() { return { title: 'O vento parou', line: `O ${this.B.C.name} se desfez no Templo dos Deuses.`, rank: 1 }; }
  cam() {
    const g = this.g, t = this.t; if (this.end) return { pos: V(6, 3.2, 11), look: V(0, 3.4, -3), fov: 56, kp: 2 };
    if (!this.in_) return null;
    return this.short ? { pos: V(3, 3, 13), look: V(0, 4, -5), fov: 58, kp: t < .1 ? 300 : 3 } : { pos: V(4.5 - t * .25, 1.8 + t * .12, 12.5), look: V(0, 1.5 + clamp((t - 2) / 2.5) * 3.4, -5), fov: 58, kp: t < .1 ? 300 : 2.5 };
  }
  render() { }
  dispose() {
    const g = this.g; this.built = 0; g.hud.cine(false); g.hud.talk(); g.hud.dark(false); g.cine = false; for (const B of this.all) { B.gone = false; B.undone = false; B.bow = null; if (B.fig) { B.fig.low = 0; B.fig.gesto = null; B.fig.state = 'idle'; } }
  }
}

// ================================================================================================================ os dois juntos
export class Tempestades extends Olhos {
  constructor(g, leg) { super(g, leg); this.trevas = g.boss; this.temp = null; this.dwell = 0; this.turno = 0; this.lesson = ['Trevas e tempestade', 'Só um de cada vez ataca, mas os dois baixam a cabeça: acerte os olhos de quem estiver embaixo. O chão que faísca leva um raio.']; }
  get all() { return [this.trevas, this.temp].filter(Boolean); }
  get reached() { return this.solteiro ? 'O último elemental' : 'Os dois elementais'; }
  get foes() { const L = this.all.filter(B => !B.undone && !B.gone); return L.length ? L : [this.g.boss]; }
  get solteiro() { return this.all.filter(B => !B.undone).length === 1; }
  get fim() { return 'As duas sombras no céu do templo se apagam.'; }
  build() {
    const g = this.g; const Boss = Object.getPrototypeOf(this.trevas).constructor; this.temp = g.bossObj.elementaltempestade ||= new Boss(g, g.figs.elementaltempestade, 'elementaltempestade'); this.temp.reset(0); super.build(); this.place();
  }
  place() { this.trevas.pos.set(-4.6, 0, -5); this.temp?.pos.set(4.6, 0, -5); for (const B of this.all) B.yaw = Math.atan2(-B.pos.x, 6 - B.pos.z); }
  intro(k) {
    const g = this.g;
    this.once('a', .5 * k, () => g.hud.talk('', 'O vento volta a girar, agora em dois lugares.'));
    this.once('b', 3.6 * k, () => g.hud.talk('', 'De um lado, o Elemental das Trevas. Do outro, o da Tempestade.'));
    this.once('c', 7 * k, () => g.hud.talk(HEROES[g.player.id].name, 'Dois de uma vez.'));
    this.once('go', 9.4 * k, () => this.go());
  }
  go() { super.go(); this.troca(this.trevas, true); }
  /** troca quem o herói encara, com a barra e o nome dele */
  troca(B, force) { const g = this.g; if (!B || g.boss === B && !force) return; g.boss = B; g.hud.boss(B.id, B.T); g.hud.phv = null; this.dwell = 0; }
  choose(dt) {
    const g = this.g, P = g.player, B = g.boss, D = g.duel; this.dwell += dt; const L = this.foes; if (B.undone) return this.troca(L[0]);
    if (L.length < 2 || this.dwell < .5 || D.c || D.r || D.u || !['move', 'dodge'].includes(P.st)) return;
    const w = P.wish, on = !!w && w.lengthSq() > .2, cost = M => Math.hypot(M.pos.x - P.pos.x, M.pos.z - P.pos.z) + (on ? Math.abs(wrap(Math.atan2(M.pos.x - P.pos.x, M.pos.z - P.pos.z) - Math.atan2(w.x, w.z))) * 2.6 : 0) - (M.fig.low > .6 ? 4 : 0) - (M === B ? 2 : 0);
    const best = L.reduce((a, b) => cost(b) < cost(a) ? b : a); this.troca(best);
  }
  ritmo(dt) {
    const g = this.g, L = this.all.filter(B => !B.undone);
    /* com uma cabeça no chão o outro espera: é a hora de revidar */ if (g.cine || L.some(B => B.st === 'attack' || B.bow && B.bow.t < B.bow.dur)) return;
    this.next_ -= dt * (g.player.st === 'drink' ? 4 : 1); if (this.next_ > 0) return;
    const free = L.filter(B => !B.bow); if (!free.length) return; const B = free[++this.turno % free.length]; this.next_ = rand(...EYES_TUNE.pausa[this.solteiro ? 1 : 0]); this.ataca(B, this.escolhe(B));
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g; this.t += dt; if (this.end) return this.leaving(dt); if (this.in_) return this.enter(dt); if (g.over) return;
    const other = g.boss === this.trevas ? this.temp : this.trevas; other.step(dt);
    for (const B of this.all) this.corpo(B, dt);
    const [a, b] = this.all; if (!a.undone && !b.undone && !a.bow && !b.bow) { const dx = b.pos.x - a.pos.x, d = Math.hypot(dx, b.pos.z - a.pos.z) || 1; if (d < 7) { const k = (7 - d) / d * Math.min(1, dt * 2), dz = b.pos.z - a.pos.z; a.pos.x -= dx * k; a.pos.z -= dz * k; b.pos.x += dx * k; b.pos.z += dz * k; } }
    this.ritmo(dt); this.choose(dt);
  }
  /** o golpe largo também pega o outro */
  sweep(P, dmg, post, heavy, range) {
    const g = this.g; for (const B of this.all) if (B !== g.boss && !B.undone && B.fig.low > .6 && Math.hypot(B.pos.x - P.pos.x, B.pos.z - P.pos.z) - B.C.girth < Math.min(range, 4.2)) this.ferir(B, dmg * P.power * .5, { heavy });
  }
  depois(B) {
    const L = this.all.filter(q => !q.undone); if (!L.length) return this.ganhou();
    this.g.hud.phaseCard(B.id === 'elementaltrevas' ? 'As trevas se desfazem' : 'A tempestade se cala', 'Resta um'); this.next_ = 1.2; L[0].phase = 0;
  }
  next() { return AZRAEL(); }
  card() { return { title: 'Silêncio no templo', line: 'O Elemental das Trevas e o da Tempestade se desfizeram.', rank: 1 }; }
  render(dt) {
    const g = this.g, s = g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) return;
    for (const B of this.all) if (B !== g.boss) { B.fig.group.visible = !B.gone; if (!B.gone) B.render(g.freeze > 0 ? 0 : dt); }
  }
  dispose() { const g = this.g, S = this.temp; if (g.boss === S) g.boss = this.trevas; super.dispose(); if (S) { S.clearHaz(); S.fig.group.visible = false; } this.temp = null; }
}

// ================================================================================================================ as cenas
const HERO = id => !!HEROES[id];
/** em pé, com os braços soltos */
const stand = id => { const S = HERO(id) ? stanceOf(id, HEROES[id].moves) : NEUTRAL; return { ...S, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [S.s[0] * .15, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] }; };
const facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const nome = id => ({ kenny: 'Kenny', andromeda: 'Adella', kaiser: 'Kaiser', akira: 'Akira', azrael: 'Azrael', gadreelaliado: 'Gadreel' })[id] || HEROES[id]?.name || id;
export class Quadro extends Cena {
  /* a barra do chefe não aparece: a tarefa conta, escondida (hud.task) */
  constructor(g, leg) { super(g, leg); this.idle = false; this.label = ''; this.k = 0; this.state = 'held'; this.text = ''; }
  actor(id, pos, yaw) {
    const g = this.g; if (id === g.player.id) { const P = g.player; P.pos.copy(pos); P.yaw = yaw; return P; }
    let a = this.actors.get(id); if (!a) { a = new Actor(g, id, stand(id), { freq: 1.5, stride: .38, lean: 8 }); this.actors.set(id, a); } a.put(pos, yaw); return a;
  }
  who(id) { return id === this.g.player.id ? this.g.player : this.actors.get(id); }
  /** uma pose que fica */
  hold(id, pose) { const P = id === this.g.player.id ? this.g.player : null, a = this.actors.get(id), S = a ? a.an.stance : stand(id), k = clip(S, [{ t: 0 }, { t: .5, ...pose }, { t: 90, ...pose }], { blend: .08 }); (P || a)?.an.play(k); }
  end() { super.end(); if (this.leg.to) this.g.hud.dark(true); }
  frame() { return this.g.endT > .5; }
  card() { return this.leg.card; }
  dispose() { this.g.hud.dark(false); super.dispose(); }
}
const GRUPO = ['shinkai', 'thomas', 'mikhail', 'kenny', 'andromeda', 'kaiser'];
const at = (x, z) => V(x, 0, z);
const shot = (px, py, pz, lx, ly, lz, fov = 46, kp = 3) => [V(px, py, pz), V(lx, ly, lz), fov, kp];

// ---- a sala da roleta: a cor de cada um ----
const LUZES = { amarelo: '#ffd23a', azul: '#4a8aff', vermelho: '#ff4438', branco: '#eef2ff', preto: '#8a5ac8' };
/** onde cada um fica: em volta do disco, fora dele */
const RODA = { shinkai: [-2.2, 7.6], mikhail: [0, 8.2], thomas: [2.2, 7.6], kenny: [-5.6, 5.6], andromeda: [5.6, 5.6], kaiser: [-7.4, 2.4] };
function roleta(c) {
  const g = c.g, A = () => g.arena, mid = at(0, 0);
  const all = () => GRUPO.forEach(id => { const p = at(...RODA[id]); c.actor(id, p, facing(p, mid)); });
  const brilho = (id, cor) => { const P = c.who(id); if (!P) return; const p = P.pos.clone().setY(1.2), k = LUZES[cor]; g.fx.ring(k, P.pos.clone().setY(.05), .3, 1.8, .6, { w: .2 }); g.fx.sparks(p, k, 30, 6); lights.flash(p, k, 9, .8, 1.2); g.audio.tone(330, 660, .6, .14, 'sine', { a: .05, wet: .7 }); };
  const perto = id => { const [x, z] = RODA[id], d = Math.hypot(x, z); return shot(x - x / d * 3.4 + z / d * 1.2, 1.75, z - z / d * 3.4 - x / d * 1.2, x, 1.15, z, 40, 4); };
  const vez = (id, cor, line, o = {}) => ({ t: o.t || 4.6, line, cam: shot(0, 10.5, 9, 0, 0, -1, 50, 2), on: () => { A().girar?.(cor, o.t ? 2.2 : 3); g.audio.noise(2.4, .12, 500, 1500, { Q: 5, a: .6 }); c.cor = [id, cor]; }, run: (cc, dt, u) => { if (u > .62 && c.cor?.[0] === id && c.cor[1] === cor) { c.cor = null; c.q = perto(id); brilho(id, cor); } } });
  return [
    { t: 5, line: 'Depois do Cinzeiro dos Arautos, o navio pousa no Templo dos Deuses. No salão, um grande disco de pedra.', cam: shot(7, 6.5, 14, 0, .6, 1, 52, 400), on: () => { A().mostrar?.(false, true); all(); } },
    { t: 4, line: 'O disco acende. É uma roleta, e ela gira para cada um deles.', cam: shot(0, 11, 11, 0, 0, 0, 52, 2), on: () => { A().mostrar?.(true); g.audio.bell(); } },
    vez('shinkai', 'amarelo', 'Para Shinkai, amarelo.'),
    { t: 3.6, line: 'E a cor de Shinkai muda: azul.', cam: perto('shinkai'), on: () => { A().girar?.('azul', 1.4); c.cor = null; brilho('shinkai', 'azul'); } },
    vez('kenny', 'vermelho', 'Para Kenny, vermelho.', { t: 3.6 }),
    vez('thomas', 'amarelo', 'Para Thomas, amarelo.', { t: 3.6 }),
    vez('mikhail', 'branco', 'Para Mikhail, branco.', { t: 3.6 }),
    vez('andromeda', 'azul', 'Para Adella, azul.', { t: 3.6 }),
    vez('kaiser', 'preto', 'Para Kaiser, preto.', { t: 3.6 }),
    { t: 4.4, line: 'A roleta se retrai no piso. Alguém chega ao salão: Gadreel.', cam: shot(2.4, 2, 1.6, 0, 1.3, -3.4, 44, 3), on: () => { A().mostrar?.(false); const p = at(0, -3.6); c.actor('gadreelaliado', p, 0); g.fx.puff(p.clone().setY(1), '#e8e2d0', 16, 1.2, 2.4, .6); lights.flash(p.clone().setY(1.5), '#fff0c8', 16, .8, 1.6); g.audio.vanish(); for (const id of GRUPO) { const P = c.who(id); if (P) P.yaw = facing(P.pos, p); } } },
    { t: 3.4, who: nome(g.player.id), line: 'Gadreel.', cam: shot(-1.2, 1.7, .4, .2, 1.45, -3.6, 34, 3) },
  ];
}

// ---- entre o vento e os outros dois: Akira cai ----
function akira(c) {
  const g = c.g, mid = at(0, -5);
  const spots = { shinkai: at(-1.4, 3.6), thomas: at(1.4, 3.6), mikhail: at(0, 4.4), kenny: at(-3.6, 3.0), andromeda: at(3.6, 3.0), kaiser: at(-4.8, 1.4) };
  const flat = { two: 0, hang: 0, hr: [-72, 0, 0], s: [-6, 0, 0], hd: [-4, 16, 0], h: [0, .2, -.4], R: [-.45, .2, -.1], L: [.64, .2, -.45], RF: [-.22, .02, .42, -10, -20], LF: [.24, .1, .46, 10, -10] };
  return [
    { t: 3.6, line: 'O vento se foi, mas o templo ainda treme.', cam: shot(5, 3, 9, 0, 1.2, 1, 50, 400), on: () => { g.hud.dark(false); GRUPO.forEach(id => c.actor(id, spots[id], facing(spots[id], mid))); c.actor('gadreelaliado', at(2.6, 1.2), facing(at(2.6, 1.2), mid)); c.actor('akira', at(-1.8, .6), Math.PI); g.shake(.3); } },
    { t: 4, line: 'Akira cai.', cam: shot(-4.2, 1.5, 2.6, -1.8, .6, .4, 44, 3), on: () => { c.hold('akira', flat); g.audio.boom(.8); g.shake(.45); g.fx.dustRing(at(-1.8, .6), 2); } },
    { t: 3, who: nome(g.player.id), line: 'Akira!', cam: shot(1, 1.7, -.2, -.3, 1.2, 4, 40, 3), on: () => { for (const id of GRUPO) { const P = c.who(id); if (P) P.yaw = facing(P.pos, at(-1.8, .6)); } } },
    { t: 4, line: 'Não há tempo para mais nada: o ar volta a girar, agora escuro.', cam: shot(3, 2.4, 9, -1, 4, -7, 56, 2), on: () => { g.arena.thunder?.(1); g.audio.thunder?.(1); g.shake(.5); for (const [x, col] of [[-4.6, '#241632'], [4.6, '#56607a']]) g.fx.puff(at(x, -5).setY(2), col, 30, 2.6, 7, .8); } },
  ];
}

// ---- o fim: Azrael volta, o templo aponta o caminho e explode ----
function azrael(c) {
  const g = c.g, az = at(0, -2.4), mid = at(0, 3);
  const spots = { shinkai: at(-1.3, 2.6), thomas: at(1.3, 2.6), mikhail: at(0, 3.6), kenny: at(-3.4, 3.0), andromeda: at(3.4, 3.0), kaiser: at(-4.6, 1.8) };
  const raio = p => { g.fx.bolt(p.clone().setY(18), p.clone().setY(.05), '#9fd0ff', .24, .34, 1.4); lights.flash(p.clone().setY(2), '#bfe0ff', 24, .5, 1.8); g.audio.thunder?.(.9); g.shake(.4); };
  return [
    { t: 3.4, line: 'O salão fica em silêncio.', cam: shot(6, 3.4, 10, 0, 1.4, 0, 50, 400), on: () => { g.hud.dark(false); GRUPO.forEach(id => c.actor(id, spots[id], facing(spots[id], az))); c.actor('gadreelaliado', at(3, .6), facing(at(3, .6), az)); } },
    { t: 4.2, line: 'Um raio cai no meio do círculo. Azrael retorna.', cam: shot(1.6, 1.5, 1.4, 0, 1.3, -2.4, 40, 4), on: () => { c.actor('azrael', az, facing(az, mid)); raio(az); g.fx.puff(az.clone().setY(1), '#cfe4ff', 18, 1.6, 3, .6); } },
    { t: 4, who: nome('shinkai'), line: 'Azrael? Eu vi você morrer.', cam: shot(.7, 1.65, -.2, -1.2, 1.45, 2.6, 36, 3) },
    { t: 4, line: 'Ele não explica como voltou.', cam: shot(-.9, 1.65, .4, 0, 1.45, -2.4, 34, 1.5) },
    { t: 5, line: 'Os olhos dos seis dragões acendem e apontam o mesmo lugar: a Cidade da Estrela Cadente.', cam: shot(0, 2.2, 11, 0, 5.5, -12, 62, 1.6), on: () => { g.audio.bell(); g.audio.tone(196, 392, 2.4, .2, 'sine', { a: .5, wet: .9 }); for (let i = 0; i < 6; i++) { const a = [150, 210, 270, 330, 30, 90][i] * Math.PI / 180, p = V(Math.sin(a) * 15, 7.2, Math.cos(a) * 15), col = ['#3ad070', '#3a8cff', '#ff3a22', '#f0f4ff', '#b050ff', '#ffb828'][i]; g.fx.bolt(p, V(0, 13, -16), col, .08, 1.6, .2); g.fx.glint(p, col, 3); lights.flash(p, col, 10, 2, .6); } } },
    { t: 4.4, line: 'Uma explosão toma o Templo dos Deuses.', cam: shot(9, 5, 13, 0, 2, -3, 60, 3), on: () => { for (let i = 0; i < 7; i++) { const p = V(rand(-11, 11), rand(0, 3), rand(-12, 2)); g.fx.burst?.(p, PAL.deuses, rand(1.5, 3)); g.fx.chunks(p, 16, 13); g.fx.puff(p, '#8a8072', 8, 2, 6, .8); } lights.flash(V(0, 4, -5), '#ffd9a0', 40, 1.4, 3); g.audio.boom(1.6); g.shake(1); g.impact(1, '#fff0d0', V(0, 3, -5)); }, run: () => g.shake(.02) },
  ];
}

const AKIRA = () => ({ boss: 'deusesCena', arena: 'temploDeuses', task: Quadro, beats: akira, to: DUPLA(), last: 1 });
const DUPLA = () => ({ boss: 'elementaltrevas', arena: 'temploDeuses', task: Tempestades, retry: 'Tentar de novo a partir dos dois elementais' });
const AZRAEL = () => ({ boss: 'deusesCena', arena: 'temploDeuses', task: Quadro, beats: azrael, last: 1, card: { title: 'A Cidade da Estrela Cadente', line: 'O Templo dos Deuses ficou para trás, em ruínas. O caminho agora é a Cidade da Estrela Cadente.', rank: 1 } });
const VENTO = () => ({ boss: 'ventarok', arena: 'temploDeuses', task: Olhos, retry: 'Tentar de novo a partir do Ventarok' });
const ROLETA = () => ({ boss: 'deusesCena', arena: 'salaRoleta', task: Quadro, beats: roleta, to: VENTO(), last: 1 });
/** a entrada do capítulo: quem escolhe vê o Ventarok no templo, e a batalha passa na hora para a sala da roleta */
class Passagem {
  constructor(g) { this.g = g; this.solo = this.hush = this.unarmed = this.staged = true; this.label = ''; this.k = 0; this.state = 'held'; this.text = ''; }
  get entering() { return true; }
  step() { const g = this.g; if (g.over) return; g.boss.gone = g.boss.inv = true; g.cine = true; g.hud.dark(true); g.over = 'exit'; g.endT = 0; }
  frame() { return true; } next() { return ROLETA(); } cam() { return null; } render() { } hit() { } won() { }
  dispose() { const g = this.g; g.boss.gone = false; g.cine = false; g.hud.dark(false); }
}

// ================================================================================================================ as entradas
/** quem segura o lugar do chefe nas cenas: não aparece */
const stands = (arena, o = {}) => ({ battle: 1, part: 1, cold: 1, name: 'Templo dos Deuses', fig: 'gadreelaliado', attacks: {}, clips: bossClips, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 }, tune: { hp: 100, gap: [[1, 1]], rate: [1], steps: [] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena, title: 'Templo dos Deuses', vs: '#3a2a14', phases: [['', '']], win: ['', ''], lose: ['O templo segue de pé', ['']], ...o });
const elemental = (kind, name, o) => ({
  battle: 1, part: 1, cold: 1, name, figure: gigante(kind), own: CORPO, still: 1, big: 2.4, back: 6, girth: 1.1, wide: 3.4, attacks: ATTACKS, clips: CLIPS, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 }, opener: [[]], fallback: 'punch', aura: [0, 0, 0], warm: '#e8f0ff', eye: 5.5, arena: 'temploDeuses', goal: 'Os olhos', title: 'O Templo dos Deuses', win: ['', ''], ...o,
});
export const DEUSES = {
  deuses: elemental('ventarok', 'Ventarok', {
    fig: 'ventarok', task: Passagem, then: ['deusesCena', 'ventarok', 'elementaltrevas', 'elementaltempestade', 'shinkai', 'thomas', 'mikhail', 'kenny', 'andromeda', 'kaiser', 'gadreelaliado', 'akira', 'azrael'], legs: ['salaRoleta'],
    tune: { hp: 100, steps: [], gap: [[1, 1]], rate: [1] }, vs: '#3a2a14', phases: [['Templo dos Deuses', 'A roleta de cores']], lose: ['O templo segue de pé', ['']],
  }),
  deusesCena: stands('temploDeuses'),
  ventarok: elemental('ventarok', 'Ventarok', {
    task: Olhos, then: ['deusesCena', 'elementaltrevas', 'elementaltempestade', 'kenny', 'andromeda', 'kaiser', 'gadreelaliado', 'akira', 'azrael'], tune: { hp: 3400, steps: [.5], gap: [[.5, .9], [.3, .6]], rate: [1, 1.1] }, vs: '#16384e',
    phases: [['O vento tem olhos', 'Ventarok'], ['Resta um olho', 'Ventarok']], lose: ['O vento não se corta', ['O corpo é vento: espere a cabeça descer e acerte os olhos. O sopro se atravessa na esquiva.', 'Com um olho só ele emenda os socos. Apare um deles para trazer a cabeça ao chão.']],
  }),
  elementaltrevas: elemental('trevas', 'Elemental das Trevas', {
    task: Tempestades, then: ['deusesCena', 'elementaltempestade', 'kenny', 'andromeda', 'kaiser', 'gadreelaliado', 'akira', 'azrael'], tune: { hp: 1600, steps: [], gap: [[.5, .9]], rate: [1] }, vs: '#1c0a34',
    phases: [['Trevas e tempestade', 'Os dois elementais']], lose: ['O templo escurece', ['Os olhos de quem estiver com a cabeça embaixo são o alvo. O chão que faísca leva um raio: saia dali.']],
  }),
  /* sozinho (no Duelo) ele luta como o Ventarok; no capítulo entra junto do das Trevas */
  elementaltempestade: elemental('tempestade', 'Elemental da Tempestade', {
    task: Olhos, then: ['deusesCena', 'elementaltrevas', 'kenny', 'andromeda', 'kaiser', 'gadreelaliado', 'akira', 'azrael'],
    tune: { hp: 1600, steps: [], gap: [[.5, .9]], rate: [1] }, vs: '#26304a', phases: [['Trevas e tempestade', 'Elemental da Tempestade']], lose: ['O templo escurece', ['O chão que faísca leva um raio: saia dali.']],
  }),
};
