// Capítulo 2.7, "Yggdrasil e o Templo de Týr": o capítulo inteiro. As entradas de BOSSES (bosses.js pega YGGDRASIL) e as tarefas que as ligam:
//   Raizes   a raiz-estrada: segurar a placa de pressão até a engrenagem girar, com raízes que brotam e prendem
//   Salao    o Cavaleiro de Armadura Azul no salão dourado (lança e escudo)
//   Templo   em cena: as marcas nos braços, o sonho de Mikhail, Hermione e Sindri
//   Forja    em cena: Sindri forja as armas, e elas melhoram de verdade (combat/gear.js, forjar)
//   Fuga     pelo corpo da Jörmungandr, que dá botes e sacode o lombo
//   Visao    em cena: Svartalfheim vista de longe
// Cada trecho é um Game.shift(): uma luta perdida recomeça de onde foi perdida.
import * as THREE from 'three'; import { V, clamp, lerp, rand, smooth, wrap, damp, yawDir } from '../../core/math.js';
import { NEUTRAL } from '../../anim/pose.js'; import { bossClips } from '../../anim/bossClips.js'; import { lanceClips, LS } from '../../anim/pupilClips.js';
import { Actor } from '../ato1/vale.js'; import { forjar } from '../gear.js';
import { PAL, lights } from '../../vfx/vfx.js'; import { LanceAura } from '../../vfx/ato1Fx.js'; import { LABELS } from '../../core/input.js';
import { dressUp } from '../../characters/l2b/index.js'; import { Jormungandr } from '../../characters/l2b/jormungandr.js';
import { celEnv, prep } from '../../render/cel.js'; import { tube, mergeGeometries, cone } from '../../world/a2c5/comum.js'; import { PLACA } from '../../world/a2c5/index.js';
import { START, END } from '../../world/walk.js';

const AZUL = '#3a7cff', CARMIM = '#d81830';
Object.assign(PAL, {
  yggdrasil: { a: '#b8c46a', b: '#22301a', hot: '#f4ffd0', style: 2 }, yggCena: { a: '#b8c46a', b: '#22301a', hot: '#f4ffd0', style: 2 },
  cavazul: { a: AZUL, b: '#0a1a5a', hot: '#d8ecff', style: 0 },
});

// ================================================================================================================ as etapas
const SALAO = () => ({ boss: 'cavazul', arena: 'salaoOmega', task: Salao, retry: 'Tentar de novo a partir do salão dourado' });
const TEMPLO = () => ({ boss: 'yggCena', arena: 'temploTyr', task: Templo, retry: 'Rever o templo' });
const FORJA = () => ({ boss: 'yggCena', arena: 'forjaSindri', task: Forja, retry: 'Voltar à forja' });
const FUGA = () => ({ boss: 'yggCena', arena: 'fugaJormungandr', task: Fuga, retry: 'Tentar de novo a partir da fuga' });
const VISAO = () => ({ boss: 'yggCena', arena: 'visaoSvartalfheim', task: Visao, retry: 'Rever a visão' });

// ================================================================================================================ cenas
/** uma cena em cena: falas em legenda, uma de cada vez. Ataque leve passa à próxima; segurar Carregar pula tudo. beats: [segundos, quem, fala, fn] */
class Staged {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.hush = this.unarmed = this.alone = this.staged = true; this.i = -1; this.left = 0; this.t = 0; this.held = 0; this.spent = 0; this.actors = []; this.done = false; this.B = g.boss; this.B.gone = true; this.B.inv = true; }
  actor(id, x, z, yaw = 0, o) { const a = new Actor(this.g, id, V(x, 0, z), yaw, o); this.actors.push(a); return a; }
  key(a) { if (a === 'light' && this.i >= 0 && this.spent > .35) this.left = 0; }
  step(dt) {
    const g = this.g, B = this.B; B.gone = true; B.inv = true; if (B.st !== 'scene') B.seize('scene'); g.player.vel.set(0, 0, 0); if (g.over) return;
    if (!this.built) { this.built = 1; g.cine = true; g.hud.cine(true); g.input.flush(); const L = LABELS[g.hud.dev]; if (L) g.hud.hint(`${L.light}: próxima fala. Segure ${L.charge} para pular a cena.`); this.build(); const c = this.shot(); g.camPos.copy(c.pos); g.camLook.copy(c.look); }
    this.t += dt; this.spent += dt; this.tick?.(dt);
    this.held = g.input.held('charge') ? this.held + dt : 0; if (this.held > .9) return this.finish();
    if ((this.left -= dt) <= 0) { if (++this.i >= this.beats.length) return this.finish(); const [s, who, line, fn] = this.beats[this.i]; this.left = s; this.spent = 0; g.hud.talk(who, line); fn?.(); }
  }
  /** pulada ou não, o que a cena muda no jogo (skipped) tem de acontecer */
  finish() { const g = this.g; if (this.done) return; this.done = true; this.skipped?.(); g.hud.talk(); g.over = 'exit'; g.endT = 0; }
  frame() { this.g.hud.dark(true); return this.g.endT > .6; }
  cam() { if (!this.built) return null; const c = this.shot(); return { pos: c.pos, look: c.look, fov: c.fov || 46, kp: c.kp || 2.6 }; }
  render(dt) { if (!this.built) return; this.g.player.fig.group.visible = false; for (const a of this.actors) a.draw(dt); this.paint?.(dt); }
  won() { } hit() { }
  dispose() { for (const a of this.actors) a.dispose(); this.actors = []; const g = this.g; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); g.cine = false; g.player.fig.group.visible = true; this.B.gone = false; }
}

// ================================================================================================================ as raízes
const ROOT = { grow: .9, stay: 1.5, sink: .5, r: 1.15, dmg: 9, hold: 1.5, plate: 1.3, need: 16 };
/** uma raiz que sai do chão: três braços retorcidos em volta de quem ela pega */
let ROOT_GEO = null;
function rootGeo() {
  if (ROOT_GEO) return ROOT_GEO; const list = [];
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, p = (r, y, t) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r); list.push(tube([p(.85, -.3, 0), p(.72, .45, .5), p(.45, 1.05, 1.2), p(.30, 1.55, 2.1), p(.55, 1.8, 2.7)], t => .15 * (1 - t * .85), i % 2 ? '#8f8470' : '#726652', 22, 22, 7)); }
  return ROOT_GEO = mergeGeometries(list);
}
export class Raizes {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.alone = true; this.label = 'Engrenagem'; this.k = 0; this.state = 'held'; this.text = 'Parada'; this.t = 0; this.next_ = 4.5; this.roots = []; this.trap = 0; this.done = {}; this.on_ = 0; this.lesson = ['As raízes seguram', 'A engrenagem só anda com peso na placa. Quando o chão rachar sob os seus pés, saia; preso, golpeie para se soltar.']; }
  get reached() { return `A engrenagem, ${Math.round(this.k * 100)}% do giro`; }
  get hush() { return this.g.over === 'exit'; }
  get staged() { return this.g.over === 'exit'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  key(a) { if (this.trap > 0 && (a === 'light' || a === 'heavy')) { this.trap -= .22; this.g.fx.sparks(this.g.player.pos.clone().setY(.9), '#c8b890', 6, 4); this.g.audio.noise(.08, .25, 500, 200, { Q: 2 }); } }
  build() {
    const g = this.g, P = g.player; this.built = 1; const B = g.boss; B.gone = true; B.inv = true; B.seize('scene'); P.pos.set(0, 0, 8); P.yaw = g.camYaw = Math.PI; g.lock = false; g.cine = false; g.hud.cine(false); g.input.flush(); g.audio.music(1);
    this.mat = celEnv(); g.hud.phaseCard('As raízes da Yggdrasil', 'Não são galhos, são raízes');
  }
  /** uma raiz em (x, z): o chão racha primeiro, depois ela sai */
  sprout(x, z) {
    const g = this.g, m = new THREE.Mesh(rootGeo(), this.mat); m.position.set(x, -2, z); m.rotation.y = rand(6.28); m.frustumCulled = false; g.scene.add(m);
    g.fx.crack(V(x, .02, z), ROOT.r * 1.3, ROOT.grow + ROOT.stay); g.fx.puff(V(x, .1, z), '#8c8568', 5, .7, 1.4, .5); g.audio.noise(.8, .22, 220, 90, { Q: 2, a: .4 }); this.roots.push({ m, x, z, t: 0, bit: false });
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player, B = g.boss; B.gone = true; if (B.st !== 'scene') B.seize('scene'); g.lock = false; this.t += dt; if (g.over) return;
    this.once('a', 1.2, () => g.hud.talk('Shinkai', 'Uma raiz dessa largura... e nada embaixo.')); this.once('b', 5.0, () => g.hud.talk('', 'Uma engrenagem de pedra, parada. No chão, uma placa.')); this.once('c', 9.0, () => g.hud.talk());
    const on = Math.hypot(P.pos.x - PLACA[0], P.pos.z - PLACA[1]) < ROOT.plate && this.trap <= 0; this.on_ = on ? this.on_ + dt : 0;
    const floor = this.k >= .5 ? .5 : 0; this.k = clamp(on ? this.k + dt / ROOT.need : Math.max(floor, this.k - dt / 50));
    this.state = on ? 'free' : 'held'; this.text = on ? 'Girando' : 'Parada'; if (on && (this.clack = (this.clack || 0) - dt) < 0) { this.clack = .5; g.audio.noise(.1, .18, 300, 120, { Q: 4 }); g.shake(.05); }
    if (this.k >= .5) this.once('half', 0, () => { g.hud.talk('Thomas', 'Metade. Não voltou mais atrás.'); this.said = 3; g.audio.bell(); });
    if (this.said > 0 && (this.said -= dt) <= 0) g.hud.talk();
    if (this.k >= 1) return this.open();
    // as raízes: miram em quem anda, e mais depressa em quem fica na placa
    if ((this.next_ -= dt) <= 0 && this.trap <= 0) { this.next_ = lerp(3.0, 1.9, this.k) * rand(.85, 1.15); this.sprout(clamp(P.pos.x + P.vel.x * .4, -6, 6), clamp(P.pos.z + P.vel.z * .4, -14, 14)); }
    for (const r of this.roots) {
      r.t += dt; const up = smooth(ROOT.grow - .12, ROOT.grow + .12, r.t) * (1 - smooth(ROOT.grow + ROOT.stay, ROOT.grow + ROOT.stay + ROOT.sink, r.t)); r.m.position.y = lerp(-2.1, 0, up);
      if (!r.bit && r.t >= ROOT.grow) {
        r.bit = true; g.audio.noise(.25, .5, 900, 200, { Q: 1 }); g.fx.puff(V(r.x, .2, r.z), '#8c8568', 8, 1, 2.6, .5);
        if (Math.hypot(P.pos.x - r.x, P.pos.z - r.z) < ROOT.r && P.inv <= 0 && !g.over) { P.takeHit({ dmg: ROOT.dmg, kind: 'r', src: V(r.x, 0, r.z + .5) }); if (P.hp > 0) { this.trap = ROOT.hold; this.at = V(r.x, 0, r.z); this.holder = r; g.hud.call('Preso', '#d8d49a', 1); } }
      }
    }
    this.roots = this.roots.filter(r => { if (r.t < ROOT.grow + ROOT.stay + ROOT.sink) return true; g.scene.remove(r.m); return false; });
    if (this.trap > 0) { this.trap -= dt; P.pos.x = this.at.x; P.pos.z = this.at.z; P.vel.set(0, 0, 0); if (this.holder) this.holder.t = Math.min(this.holder.t, ROOT.grow + .2); if (this.trap <= 0) { this.holder = null; P.inv = Math.max(P.inv, .8); this.next_ = Math.max(this.next_, 1.2); } }
  }
  open() {
    const g = this.g; g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; this.trap = 0; g.hud.cine(true); g.hud.talk(); g.clearHazards(); g.audio.music(-1); g.audio.bell(); g.shake(.6);
  }
  frame(dt) {
    const g = this.g; this.et += dt; this.once('e1', .5, () => { g.hud.talk('', 'A engrenagem dá a volta, e a plataforma gira sob os pés do grupo.'); g.audio.roar(); g.shake(.5); }, this.et); this.once('e2', 4.2, () => { g.hud.talk(); g.hud.dark(true); }, this.et); if (this.et < 3.5) g.shake(dt * .5); return this.et > 4.8;
  }
  next() { return SALAO(); }
  cam() { const e = this.et || 0; return { pos: V(1.5 + e * .3, 3.4, -.5 - e * .5), look: V(-7.4, .9, -9), fov: 56, kp: 2.4 }; }
  render() { }
  dispose() { for (const r of this.roots) this.g.scene.remove(r.m); this.roots = []; this.built = 0; this.g.hud.talk(); this.g.hud.cine(false); this.g.hud.dark(false); this.g.cine = false; this.g.boss.gone = false; }
}

// ================================================================================================================ o salão dourado
const arc = (r, a) => ({ type: 'arc', r, a }), h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(4.0, 24), ...o }), fin = { fin: 1, heavy: 1 };
const KNIGHT = {
  thrust: { hits: [h(.72, 15, fin)], moves: [[.38, .72, 2.8, 10]], range: [0, 9], w: [3, 2] },
  triple: { hits: [h(.60, 8), h(.98, 8), h(1.42, 13, fin)], moves: [[.28, .60, 2.8, 8], [.70, .98, 2.6, 6], [1.12, 1.42, 2.4, 8]], range: [0, 9], w: [2, 3] },
  fan: { hits: [h(.88, 16, { ...fin, s: arc(3.6, 120) })], moves: [[.40, .88, 2.4, 7]], range: [0, 6], w: [1.6, 2] },
  ram: { hits: [{ t: 1.04, kind: 'r', dmg: 20, hand: 'R', s: arc(3.8, 26), heavy: 1 }], moves: [[.60, 1.04, 1.6, 24]], range: [4, 24], w: [1.2, 2.4] },
};
const FRONT = 1.15;
const covered = (B, from) => Math.abs(wrap(Math.atan2(from.x - B.pos.x, from.z - B.pos.z) - B.yaw)) < FRONT;
const KNIGHT_BODY = { damage(d, post, o = {}) { if (this.g.task?.guard?.(this, d, o)) return; Object.getPrototypeOf(this).damage.call(this, d, post, o); } };
export class Salao {
  constructor(g, leg) { this.g = g; this.leg = leg; this.B = g.boss; this.t = 0; this.done = {}; this.in_ = true; this.cracks = 0; this.down = 0; this.end = null; this.short = !!g.walked.has('ygg_salao'); this.label = 'Escudo'; this.state = 'held'; }
  /** a barra do escudo: inteiro, rachado, aberto */
  get k() { return this.B.phase > 0 ? 0 : this.down > 0 ? 0 : 1 - this.cracks / 2; }
  get text() { return this.B.phase > 0 ? 'Caído' : this.down > 0 ? 'Aberto' : this.cracks ? 'Rachado' : 'Erguido'; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  get solo() { return this.in_ || !!this.end; }
  get hush() { return this.in_ || !!this.end; }
  hit() { }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() { this.built = 1; const F = this.B.fig; if (!F.shield) dressUp(F); F.shield.show(true); }
  /** o escudo cobre a frente. Golpe leve não passa; um pesado abre uma racha, o segundo tira o escudo da frente por uns segundos */
  guard(B, d, o) {
    if (this.down > 0 || B.phase > 0 || this.in_ || ['broken', 'exec', 'execDown', 'kneel', 'phase', 'attack'].includes(B.st) || !covered(B, this.g.player.pos)) return false;
    const g = this.g, p = B.pos.clone().addScaledVector(yawDir(B.yaw), .7).setY(1.2);
    if (o.heavy) { g.audio.guard(); g.fx.sparks(p, '#d8ecff', 16, 9); if (++this.cracks >= 2) { this.cracks = 0; this.down = 7; g.audio.glass(1); g.shake(.3); g.hitstop(.07); g.hud.call('Escudo aberto', '#9cc4ff', 1); B.breakGuard?.(); } return true; }
    g.fx.sparks(p, '#d8ecff', 8, 6); g.fx.ring(AZUL, p, .1, .8, .16, { up: true, face: yawDir(B.yaw), w: .25 }); g.audio.guard(); B.an.impulse(-40); return true;
  }
  step(dt) {
    const g = this.g, B = this.B; if (!this.built) this.build(); this.t += dt; if (this.end || g.over) return; if (this.in_) return this.enter(dt);
    if (this.down > 0) this.down -= dt;
    // na segunda fase o escudo cai de vez
    if (B.phase > 0) this.once('noshield', 0, () => { B.fig.shield.show(false); g.audio.glass(1.4); g.fx.glass(B.rig.world('chest'), PAL.cavazul, 30, 10); }, 1);
  }
  enter() {
    const g = this.g, B = this.B, P = g.player, K = this.short ? .2 : 1; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -5); B.yaw = 0; B.seize('scene'); B.gone = false; B.inv = true; B.an.play(B.C.clips.intro); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('a', .5 * K, () => g.hud.talk('', 'Um salão dourado. Raízes brancas sobem pelas paredes.'));
    this.once('b', 4.2 * K, () => g.hud.talk('Mikhail', 'Tem alguém parado no meio. Armadura azul.'));
    this.once('c', 7.4 * K, () => { g.hud.talk('', 'O cavaleiro ergue a lança e põe o escudo à frente.'); g.audio.tone(523, 784, .9, .14, 'sine', { a: .08, wet: .8 }); });
    this.once('go', 10.4 * K, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; this.t = 0; g.walked.add('ygg_salao'); g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush(); }
  resume() { this.in_ = false; }
  won() {
    const g = this.g; if (g.over) return; this.end = { t: 0 }; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.hud.cine(true); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1);
  }
  frame(dt) {
    const g = this.g, E = this.end; E.t += dt; this.once('e1', 1.6, () => g.hud.talk('', 'A lança cai no chão de ouro. O caminho para o templo está aberto.'), E.t); this.once('e2', 4.8, () => { g.hud.talk(); g.hud.dark(true); }, E.t); return E.t > 5.4;
  }
  next() { return TEMPLO(); }
  cam() {
    const B = this.B, t = this.t; if (this.end) return { pos: V(B.pos.x + 3.4, 1.9, B.pos.z + 4.6), look: V(B.pos.x, 1.1, B.pos.z), fov: 46, kp: 2.4 };
    if (this.short || t > 7) return { pos: V(2.2, 1.6, 1.0), look: V(0, 1.3, -5), fov: 46, kp: t < .1 ? 300 : 2.2 };
    return { pos: V(.6, 3.4 - t * .2, 8.6 - t * .5), look: V(0, 1.6 + Math.max(0, 3 - t) * .7, -5), fov: 54, kp: t < .1 ? 300 : 3 };
  }
  render() { }
  dispose() { const g = this.g; this.built = 0; g.hud.cine(false); g.hud.talk(); g.hud.dark(false); g.cine = false; this.B.gone = false; }
}

// ================================================================================================================ o templo
const TRIO = ['shinkai', 'thomas', 'mikhail'];
export class Templo extends Staged {
  build() {
    const g = this.g; this.trio = [this.actor('shinkai', -1.5, 1.2, Math.PI), this.actor('mikhail', 0, .4, Math.PI), this.actor('thomas', 1.5, 1.2, Math.PI)];
    this.hermione = this.actor('hermione', -.8, -3.6, 0); this.sindri = this.actor('sindri', .9, -3.8, 0); this.hermione.gone = this.sindri.gone = true; this.view = 0;
    const show = k => () => { this.view = k; };
    this.beats = [
      [4.6, '', 'O Templo de Týr: uma plataforma suspensa, marcas riscadas e um portão selado.', show(0)],
      [4.6, '', 'No templo, o grupo mata uma criatura. Nos braços ficam marcas estranhas.', show(1)],
      [3.2, 'Shinkai', 'Isso não sai.', show(2)],
      [3.4, 'Thomas', 'Não arde. Só está ali.', show(2)],
      [5.0, '', 'Naquele descanso, Mikhail sonha com algo gigantesco e vermelho.', () => { this.view = 3; g.hud.dark(true); g.audio.tone(70, 45, 3.5, .25, 'sawtooth', { a: .6, wet: .8 }); }],
      [3.4, 'Mikhail', 'Era enorme. E vermelho.', () => { g.hud.dark(false); g.hud.cine(true); this.view = 3; }],
      [3.6, 'Hermione', 'Mikhail. Achei vocês.', () => { this.view = 4; this.hermione.gone = this.sindri.gone = false; for (const a of [this.hermione, this.sindri]) g.fx.puff(a.pos.clone().setY(.8), '#dfe8ff', 10, 1.2, 1.6, .5); g.audio.vanish(); }],
      [4.6, 'Sindri', 'Essas armas não aguentam o que vem aí. Tragam para a forja.', show(5)],
    ];
  }
  tick(dt) { const look = this.view >= 4 ? this.sindri.pos : null; for (const t of this.trio) if (look) t.face(look, dt, 4); }
  shot() {
    const t = this.i < 0 ? 0 : this.spent;
    return [{ pos: V(2.0, 4.6 - t * .2, 11 - t * .4), look: V(0, 2.4, -6), fov: 56 }, { pos: V(3.6, 1.8, 4.4), look: V(0, 1.1, 0), fov: 48 }, { pos: V(-.4, 1.5, -2.2), look: V(0, 1.15, 1.0), fov: 46 }, { pos: V(.55, 1.55, -1.7), look: V(0, 1.35, .4), fov: 38 }, { pos: V(2.2, 1.7, 3.6), look: V(-.2, 1.2, -3.6), fov: 46 }, { pos: V(-1.6 + t * .1, 1.6, -.4), look: V(.5, 1.25, -3.8), fov: 42 }][this.view];
  }
  next() { return FORJA(); }
}

// ================================================================================================================ a forja
/** a bigorna fica em (-3.4, -3.6): world/a2c5/templo.js */
const ANVIL = V(-3.4, 1.05, -3.6);
export class Forja extends Staged {
  build() {
    const g = this.g; this.sindri = this.actor('sindrianao', -4.7, -3.2, 1.45); this.thomas = this.actor('thomas', -1.7, -3.0, -1.45); this.shinkai = this.actor('shinkai', .3, -3.4, -1.3); this.mikhail = this.actor('mikhail', 1.8, -2.4, -1.5); this.hermione = this.actor('hermione', 3.0, -3.6, -1.2);
    this.thomas.fig.arm('lancara'); this.shinkai.fig.arm(); this.view = 0; this.blows = 0; this.lit = { lance: 0, blade: 0 }; this.blade = new THREE.Matrix4();
    const show = k => () => { this.view = k; };
    this.beats = [
      [4.4, '', 'A forja do Sindri: fornalha azulada, bigorna grande, runas nas paredes.', show(0)],
      [3.8, 'Sindri', 'Ponham aqui. A lança primeiro.', show(1)],
      [3.4, '', 'O martelo desce três vezes.', () => { this.view = 2; this.blows = 3; this.bt = .4; }],
      [4.4, 'Thomas', 'As chamas da lança ficaram carmesim.', () => { this.view = 3; this.light('lance'); }],
      [3.4, 'Sindri', 'Agora a espada.', () => { this.view = 2; this.blows = 3; this.bt = .4; }],
      [4.4, 'Shinkai', 'Uma aura azul... na lâmina inteira.', () => { this.view = 4; this.light('blade'); }],
      [4.2, '', 'O chão treme. Alguma coisa muito grande acordou debaixo do templo.', () => { this.view = 0; g.shake(.9); g.audio.roar(); }],
      [3.6, 'Hermione', 'Jörmungandr. Pela porta de trás, agora!', () => { this.view = 5; g.shake(.6); g.audio.boom(1.2); }],
    ];
  }
  light(which) {
    const g = this.g; if (this.lit[which]) return; this.lit[which] = 1; const a = which === 'lance' ? this.thomas : this.shinkai, p = a.pos.clone().setY(1.3);
    if (which === 'lance') { this.aura = new LanceAura(g.scene, 'ra', { col: CARMIM }); a.yaw = .25; a.keep({ two: 0, hang: 0, arm: 1, R: [-.36, 1.12, .34], w: [-.05, 1, .12] }); }
    else { this.blue = new LanceAura(g.scene, 'ra', { col: AZUL }); a.fig.uW?.uAura.value.set(AZUL).multiplyScalar(.9); a.yaw = .2; a.keep({ two: 0, hang: 0, arm: 1, R: [-.32, 1.14, .38], w: [-.55, .75, .35] }); }
    lights.flash(p, which === 'lance' ? CARMIM : AZUL, 10, .9, 1); g.fx.sparks(p, which === 'lance' ? '#ff7060' : '#9cc4ff', 34, 9); g.audio.aura(); g.shake(.2);
  }
  tick(dt) {
    const g = this.g; if (this.blows > 0 && (this.bt -= dt) <= 0) { this.blows--; this.bt = .75; this.sindri.an.impulse(-220); g.fx.sparks(ANVIL.clone(), '#bfe0ff', 26, 7); lights.flash(ANVIL.clone(), '#8cc8ff', 8, .25, .8); g.audio.parry(0); g.shake(.12); }
  }
  paint(dt) {
    if (this.aura) { this.aura.show(true); this.aura.update(dt, this.thomas.fig.rig.weapon.m); }
    /* a katana é mais curta que a lança: a mesma aura, encolhida até a ponta dela */ if (this.blue) { const b = this.shinkai.fig; this.blue.show(true); this.blue.update(dt, this.blade.copy(b.rig.weapon.m).scale(V(1, b.w.y1 / 1.6, 1))); }
  }
  shot() {
    const t = this.i < 0 ? 0 : this.spent;
    return [{ pos: V(1.0 - t * .1, 2.5, 2.8 - t * .2), look: V(-1.6, 1.0, -3.5), fov: 54 }, { pos: V(-2.6, 2.0, -.2), look: V(-3.3, 1.05, -3.4), fov: 48 }, { pos: V(-3.0 + t * .05, 1.9, -.9), look: V(-3.8, 1.0, -3.4), fov: 44 }, { pos: V(-1.0, 1.7, .6), look: V(-1.75, 1.55, -3.0), fov: 50 }, { pos: V(.9, 1.6, -.2), look: V(.15, 1.5, -3.4), fov: 48 }, { pos: V(.6, 1.7, .8), look: V(2.4, 1.3, -3.4), fov: 48 }][this.view];
  }
  /** a forja fica salva mesmo que a cena seja pulada */
  skipped() { forjar(); }
  next() { return FUGA(); }
  dispose() { this.aura?.dispose(); this.blue?.dispose(); this.aura = this.blue = null; const f = this.shinkai?.fig; f?.uW?.uAura.value.setRGB(0, 0, 0); super.dispose(); }
}

// ================================================================================================================ a fuga
const BITE = { t: 1.6, r: 2.7, dmg: 20 }, SPINE = { t: 1.0, dmg: 11, stay: .9 };
/** onde a cabeça chega no bote, medida de um corpo parado na origem, olhando para +z */
let REACH = null;
function reach() {
  if (REACH) return REACH; const s = new Jormungandr(1.15); s.update(1 / 30); s.state = 'strike'; for (let i = 0; i < 96; i++) s.update(1 / 60); s.group.updateMatrixWorld(true); const p = s.rig.world('mouth', V()); s.dispose?.(); return REACH = p;
}
let SPINE_GEO = null;
const spineGeo = () => SPINE_GEO ||= mergeGeometries([-.55, 0, .55].map((x, i) => cone(.26 - (i !== 1) * .06, 1.5 - (i !== 1) * .4, x, 0, (i - 1) * .12, '#b8b09a', 5, 7)));
export class Fuga {
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.alone = true; this.label = 'Pelo corpo da serpente'; this.k = 0; this.state = 'run'; this.text = 'Corra'; this.pace = 1.2; this.t = 0; this.done = {}; this.next_ = 4.2; this.nextSp = 7; this.bite = null; this.spines = []; this.side = 1; this.lesson = ['A serpente leva a melhor', 'A sombra no lombo é onde a cabeça vai cair: saia de dentro dela. Onde as escamas racham, sobem espinhos.']; }
  get reached() { return `A fuga, ${Math.round(this.k * 100)}% do caminho`; }
  get staged() { return true; }
  get hush() { return this.g.over === 'exit'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g, P = g.player, A = g.arena; this.built = 1; const B = g.boss; B.gone = true; B.inv = true; B.seize('scene'); g.lock = false; this.tr = A.track; this.tr.reset(); P.pos.copy(this.tr.point(START - 2)); this.tr.was = P.pos.z; P.yaw = g.camYaw = Math.PI; P.vel.set(0, 0, 0); A.lift(P.pos.z); A.bote = null; reach();
    this.mat = celEnv(); this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#05080c', transparent: true, opacity: 0, depthWrite: false })); this.shadow.renderOrder = 2; this.shadow.visible = false; g.scene.add(this.shadow);
    g.cine = false; g.hud.cine(false); g.input.flush(); g.audio.music(3); g.hud.phaseCard('Jörmungandr', 'Corra pelo corpo dela');
  }
  /** altura do lombo no mundo: o cenário desce e sobe sob os pés (walk.js, lift) */
  y(z) { return this.tr.rise(z) - this.tr.rise(this.tr.was ?? this.g.player.pos.z); }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player, B = g.boss, A = g.arena; B.gone = true; if (B.st !== 'scene') B.seize('scene'); g.lock = false; this.t += dt; if (g.over) return;
    A.lift(this.tr.was ?? P.pos.z); g.camYaw = this.tr.yaw(P.pos.z); const u = this.k = clamp((START - P.pos.z) / (START - END));
    B.pos.set(this.tr.mid(P.pos.z - 8), 0, P.pos.z - 8);
    this.once('a', .8, () => { g.hud.talk('Thomas', 'Isso no chão são escamas. Estamos em cima dela!'); g.audio.roar(); g.shake(.5); }); this.once('b', 5, () => g.hud.talk()); if (u > .55) this.once('c', 0, () => { g.hud.talk('Shinkai', 'O cais! Não parem!'); this.said = 2.6; }, 1); if (this.said > 0 && (this.said -= dt) <= 0) g.hud.talk();
    if (P.pos.z < END + 1.2) return this.through();
    // o bote da cabeça: a sombra cresce onde ela vai cair
    if (!this.bite && this.t > 3 && (this.next_ -= dt) <= 0 && P.pos.z > END + 10) {
      const z = clamp(P.pos.z + Math.min(0, P.vel.z) * 1.25, END + 4, START), x = this.tr.mid(z) + rand(-.9, .9), off = reach(), yaw = (this.side = -this.side) * Math.PI / 2, c = Math.cos(yaw), s = Math.sin(yaw);
      this.bite = { x, z, t: 0 }; A.bote = { x: x - (off.x * c + off.z * s), z: z - (-off.x * s + off.z * c), y: this.tr.rise(z) - off.y + .6, yaw }; A.serpente.state = 'idle'; g.audio.noise(1.5, .35, 200, 700, { Q: 1, a: 1.2 });
    }
    const S = this.bite;
    if (S) {
      const before = S.t; S.t += dt; if (before < .02) A.serpente.state = 'strike';
      // o pescoço balança de lado: enquanto desce, o corpo se acerta até a boca cair em cima da sombra
      if (S.t > .7 && S.t < BITE.t && A.bote) A.bote.z += (S.z - A.serpente.rig.world('mouth', this.mouth ||= V()).z) * Math.min(1, dt * 7);
      if (before < BITE.t && S.t >= BITE.t) {
        const p = V(S.x, this.y(S.z), S.z); g.shake(.8); g.audio.boom(1.4); g.fx.puff(p.clone().setY(p.y + .3), '#c4d0d8', 18, 1.6, 4, .6); g.fx.dustRing(p, 3.4);
        if (Math.hypot(P.pos.x - S.x, P.pos.z - S.z) < BITE.r && !g.over) P.takeHit({ dmg: BITE.dmg, kind: 'r', heavy: 1, src: V(S.x - this.side * 2, 0, S.z) });
      }
      if (S.t > BITE.t + 1.0) { A.serpente.state = 'idle'; A.bote = null; this.bite = null; this.next_ = lerp(2.6, 1.4, u) * rand(.85, 1.15); }
    }
    // o lombo se arrepia: uma fileira de espinhos atravessa o caminho, com uma brecha
    if (this.t > 5 && (this.nextSp -= dt) <= 0 && P.pos.z > END + 9) {
      this.nextSp = lerp(3.6, 2.2, u) * rand(.85, 1.2); const z = P.pos.z - rand(6, 9), w = this.tr.half(z), gap = rand(-w + 1, w - 1), m = this.tr.mid(z);
      for (let x = -w + .7; x <= w - .5; x += 1.35) if (Math.abs(x - gap) > 1.15) { const s = new THREE.Mesh(spineGeo(), this.mat); s.visible = false; s.frustumCulled = false; g.scene.add(s); g.fx.crack(V(m + x, this.y(z) + .03, z), .8, SPINE.t + SPINE.stay); this.spines.push({ s, x: m + x, z, t: 0, hit: false }); }
      g.audio.noise(.7, .25, 1400, 500, { Q: 3, a: .5 });
    }
    for (const q of this.spines) {
      q.t += dt; const up = smooth(SPINE.t - .08, SPINE.t + .06, q.t) * (1 - smooth(SPINE.t + SPINE.stay, SPINE.t + SPINE.stay + .3, q.t)); q.s.visible = up > .01; q.s.position.set(q.x, this.y(q.z) - 1.6 + up * 1.55, q.z);
      if (!q.hit && q.t >= SPINE.t && q.t < SPINE.t + SPINE.stay && Math.abs(P.pos.x - q.x) < .75 && Math.abs(P.pos.z - q.z) < .55 && P.inv <= 0 && !g.over) { for (const o of this.spines) if (o.z === q.z) o.hit = true; P.takeHit({ dmg: SPINE.dmg, kind: 'r', src: V(q.x, 0, q.z - 1) }); }
    }
    this.spines = this.spines.filter(q => { if (q.t < SPINE.t + SPINE.stay + .4) return true; g.scene.remove(q.s); return false; });
  }
  /** a sombra segue o chão, que sobe e desce */
  render() {
    const S = this.bite, m = this.shadow; if (!m) return; m.visible = !!S && S.t < BITE.t + .2; if (!m.visible) return; const k = clamp(S.t / BITE.t);
    m.position.set(S.x, this.y(S.z) + .08, S.z); m.scale.setScalar(BITE.r * lerp(.35, 1, k)); m.material.opacity = lerp(.25, .72, k);
  }
  through() { const g = this.g; if (g.over) return; this.k = 1; g.over = 'exit'; g.endT = 0; g.cine = true; this.et = 0; g.hud.cine(true); g.hud.talk(); g.clearHazards(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.audio.vanish(); g.audio.bell(); this.shadow.visible = false; this.bite = null; g.arena.serpente.state = 'idle'; g.arena.bote = null; }
  won() { } hit() { }
  frame(dt) {
    const g = this.g, P = g.player; this.et += dt; if (this.et < 1.6) { P.pos.z -= 4.5 * dt; this.tr.was = P.pos.z; } this.once('e1', .7, () => g.hud.talk('', 'O grupo salta da cauda para o cais de pedra.'), this.et); this.once('e2', 3.4, () => { g.hud.talk(); g.hud.dark(true); }, this.et); return this.et > 4;
  }
  next() { return VISAO(); }
  cam() {
    const g = this.g, P = g.player, t = this.t; if (!this.built) return null; const z = P.pos.z, f = yawDir(this.tr.yaw(z)), pos = P.pos.clone().addScaledVector(f, -6.4).setY(3.6 + this.y(z + 6.4) * .5), look = P.pos.clone().addScaledVector(f, 6).setY(.9 + this.y(z - 6) * .7);
    return { pos, look, fov: 60, kp: t < .15 ? 300 : 8 };
  }
  dispose() { const g = this.g, A = g.arena; for (const q of this.spines) g.scene.remove(q.s); this.spines = []; if (this.shadow) { g.scene.remove(this.shadow); this.shadow.geometry.dispose(); this.shadow.material.dispose(); this.shadow = null; } if (A.serpente) { A.serpente.state = 'idle'; A.bote = null; } this.built = 0; g.hud.talk(); g.hud.cine(false); g.hud.dark(false); g.cine = false; g.boss.gone = false; }
}

// ================================================================================================================ a visão
export class Visao extends Staged {
  build() {
    this.total = 17;
    this.beats = [
      [4.2, '', 'No cais, a vista se apaga. O que aparece não é este lugar.'],
      [4.4, '', 'Uma caverna sem céu: forjas e rios de metal, pontes de corrente.'],
      [4.0, '', 'Svartalfheim, vista de longe, como num sonho.'],
      [4.6, '', 'Depois, só uma igreja em ruínas e um corredor dourado à frente.'],
    ];
  }
  shot() { const q = this.g.arena.olhar(smooth(0, 1, clamp(this.t / this.total))); return { pos: q.pos, look: q.look, fov: q.fov, kp: this.t < .1 ? 300 : 3 }; }
  next() { return null; }
  card() { return { title: 'O corredor dourado', line: 'As armas forjadas pelo Sindri ficam no equipamento: a Lança da Criação do Thomas e a katana do Shinkai batem mais forte. O caminho leva à Torre de Babel.', rank: 1 }; }
}

// ================================================================================================================ as entradas
/** quem segura o lugar do chefe nas etapas sem luta: não aparece */
const stand = (arena, o = {}) => ({ battle: 1, part: 1, name: 'Yggdrasil', fig: 'cavazul', attacks: {}, clips: bossClips, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena, title: 'Yggdrasil', vs: '#2a3a14', phases: [['', '']], win: ['', ''], lose: ['As raízes seguram', ['']], ...o });
export const YGGDRASIL = {
  yggdrasil: stand('raizesYggdrasil', { name: 'Cavaleiro de Armadura Azul', task: Raizes, cold: 1, art: 'cavazul', then: ['yggCena', 'cavazul', 'hermione', 'sindri', 'sindrianao', 'shinkai', 'thomas', 'mikhail'], legs: ['salaoOmega', 'temploTyr', 'forjaSindri', 'fugaJormungandr', 'visaoSvartalfheim'] }),
  yggCena: stand('temploTyr'),
  cavazul: {
    battle: 1, name: 'Cavaleiro de Armadura Azul', task: Salao, own: KNIGHT_BODY, attacks: KNIGHT, clips: { ...bossClips, ...lanceClips }, stance: LS, style: { freq: 1.35, stride: .38, lean: 9 },
    tune: { phaseHp: [2100, 2300], gap: [[.7, 1.1], [.4, .75]], rate: [1, 1.12] }, opener: [[], ['ram']], special: 'fan', fallback: 'thrust', counter: ['fan', 'triple'], aura: [.15, .4, 1.2], warm: '#bcd8ff', eye: 1.75, arena: 'salaoOmega',
    title: 'O salão dourado', vs: '#122a6a', phases: [['Guardião do salão', 'Lança e escudo'], ['O escudo cai', 'Só a lança']], win: ['', ''],
    lose: ['O salão segue guardado', ['O escudo cobre a frente. Pelos lados e por trás ele não protege; um golpe pesado o racha, o segundo o abre.', 'Sem o escudo ele avança mais. A investida longa não se apara: saia da linha.']],
  },
};
