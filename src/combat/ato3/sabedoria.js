// Ato III, capítulo 3.7, "Monte da Sabedoria": o capítulo inteiro. As entradas de BOSSES (bosses.js pega SABEDORIA) e as tarefas:
//   Passagem    em cena: a cabana, o rio, a cratera, os tronos, a caverna do Núcleo, a torre do olho e o fim. O lobo branco é de
//               Joseph e fica com ele: a adoção é a do Fubuki, no 1.3 (decisão do autor)
//   Cabana      o primeiro encontro do Lobisomem: Mikhail sozinho, dentro da cabana. Acaba na bala de prata
//   Rio         o segundo: a criatura sai do cadáver sob a lua cheia. Thomas sozinho, no frio; a bala explode por dentro
//   Tronos      o Cérbero, com o trio e o Templário Miguel. Cada fase acende um trono e a sua frase
//   Soldados    a guarda do The One na margem do lago, no frio, com Gabriel e o Assassino
// No frio a Aura e os selos falham (decisão da bíblia), e a Cólera que Tom ensina faz o herói ferido bater mais forte.
// Cada passagem é um Game.shift(): perder retoma na própria luta.
import * as THREE from 'three'; import { V, clamp, rand, pick, smooth, yawDir } from '../../core/math.js';
import { TUNE, HEROES } from '../tuning.js'; import { Cena } from '../ato1/pecado.js'; import { Actor } from '../ato1/vale.js'; import { Squad } from '../squad.js';
import { GUARD_ATTACKS } from '../square.js'; import { guardClips, GS } from '../../anim/guardClips.js'; import { SKILLS } from '../skills.js';
import { stills, BODY } from '../hunts/kit.js'; import { L3_GRANDES } from '../../characters/l3/grandes.js'; import { pistola, amuleto, nucleo } from '../../characters/ato3/index.js';
import { NEUTRAL, clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { stanceOf } from '../../anim/playerClips.js'; import { PAL, lights } from '../../vfx/vfx.js';

const ICE = '#cfe8ff';
Object.assign(PAL, {
  sabedoria: { a: ICE, b: '#1c3a5a', hot: '#ffffff', style: 1 }, lobomonte: { a: '#c8d4e8', b: '#2a3248', hot: '#ffffff', style: 2 },
  cadaver: { a: '#c6e26a', b: '#2a3a14', hot: '#f4ffd8', style: 2 }, cerbero: { a: '#ff7a2a', b: '#5a1404', hot: '#ffe6b0', style: 1 },
  soldadone: { a: '#c8404a', b: '#2a0a10', hot: '#ffd8c8', style: 2 },
});

/** números da luta. colera: quanto a mais o golpe vale com a vida no fim; sopro: o fogo do Cérbero (dano, intervalo, alcance, meia abertura); aliado: dano de um convidado */
export const MONTE = { colera: .35, sopro: { dmg: 6, cada: .42, r: 11, meio: .42 }, aliado: 8, soldados: 8, juntos: 3 };

const once = (o, k, at, t, fn) => { if (t >= at && !o[k]) { o[k] = 1; fn(); } };
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);
const nome = id => HEROES[id].name;

// ================================================================================================================ o frio e a Cólera
/** a Aura e os selos falham: não há carga, habilidade, supremo nem forma */
function gelar(g) {
  for (const who of [g.player, ...(g.trio?.party || [])]) who.energy = 0;
  const P = g.player; if (P.awake > 0) P.awake = .01; if (P.wind > 0) P.wind = .01; if (P.buff) for (const k in P.buff) if (P.buff[k] > 0) P.buff[k] = .01; P.stored = 0;
}
const FRIO = 'No frio do monte a Aura falha';
const semSelo = {
  seal(id) { return !this.g.over && (id === 'ult' || id === 'awaken' || SKILLS[id] && !SKILLS[id].gun) ? FRIO : ''; },
  fizzle() { const g = this.g, P = g.player; if ((this.said || 0) > g.time - .7) return; this.said = g.time; g.fx.puff(P.chest(), '#aab8cc', 7, .7, 1.2, .4); g.audio.tone(220, 90, .35, .14, 'sine', { wet: .5 }); g.hud.call(FRIO, ICE, 1); },
};
/** a Cólera: quanto mais ferido, mais força. Só no golpe de quem está sendo jogado */
const colera = (g, d, o) => { const P = g.player; return o?.quiet ? d : d * (1 + MONTE.colera * clamp(1 - P.hp / P.maxHp)); };

// ================================================================================================================ o que todas as lutas têm
class Luta {
  constructor(g, leg) { this.g = g; this.leg = leg || {}; this.t = 0; this.et = 0; this.done = {}; this.in_ = true; this.end = null; this.built = false; this.short = !!g.walked.has('sab_' + this.key_); this.label = ''; this.k = 0; this.state = 'held'; this.text = ''; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end; }
  get idle() { return this.in_; }
  get hush() { return this.in_ || !!this.end; }
  once(k, at, fn, t = this.t) { once(this.done, k, at, t, fn); }
  hit() { } resume() { this.in_ = false; this.g.cine = false; }
  say(who, line, time = 3.6) { this.g.hud.talk(who, line); this.talk = time; }
  /** quem a luta pede, sem o aviso de troca: a passagem já mostrou quem é */
  swap(id) { const g = this.g, old = g.player; if (old.id === id) return; const stats = old.stats; g.stow(old); g.mkPlayer(id, g.figs[id]); g.unstow(g.player); g.player.stats = stats; g.hud.hero(id); }
  /** a câmera presa na entrada: o que a tarefa mostrar */
  open(x = 0, z = 3.5, yaw = Math.PI) { const g = this.g, P = g.player; g.cine = true; g.hud.cine(true); g.hud.dark(false); g.audio.music(-1); P.pos.set(x, 0, z); P.yaw = g.camYaw = yaw; P.vel.set(0, 0, 0); const c = this.cam(); if (c) { g.camPos.copy(c.pos); g.camLook.copy(c.look); } }
  go() {
    const g = this.g, B = g.boss; this.in_ = false; g.walked.add('sab_' + this.key_); g.cine = false; g.hud.cine(false); g.hud.talk(); B.gone = B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1.2; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]);
  }
  step(dt) {
    const g = this.g; if (!this.built) { this.built = true; this.build(); } if (this.cold) gelar(g); if (this.talk > 0 && (this.talk -= dt) <= 0) g.hud.talk(); if (g.over) return;
    this.t += dt; if (this.in_) { g.player.vel.set(0, 0, 0); return this.enter(dt); } this.fight?.(dt);
  }
  won() {
    const g = this.g; if (g.over) return; this.end = { t: 0 }; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.shut(); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.audio.sting('win');
  }
  frame(dt) { const E = this.end; E.t += dt; this.g.player.vel.set(0, 0, 0); this.out(E.t); once(this.done, 'dark', this.dur - 1.6, E.t, () => { this.g.hud.talk(); this.g.hud.dark(true); }); return E.t > this.dur; }
  get dur() { return 6; }
  dispose() { const g = this.g; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); g.cine = false; if (g.boss) g.boss.gone = false; }
}
/** as duas lutas de um só contra o Lobisomem: ninguém ao lado, e cair é perder */
class Sozinho extends Luta {
  constructor(g, leg) { super(g, leg); this.alone = true; }
  /** ninguém é chamado: nem de ajuda (call), nem de troca */
  call() { return true; }
  fallen() { const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.over = 'lose'; g.endT = 0; g.fated = true; g.slow(.25, 1.2); g.audio.music(-1); g.audio.bell(); g.hud.fate(false); g.audio.sting('lose'); g.clearHazards(); return true; }
}

// ================================================================================================================ 1º encontro: a cabana
export class Cabana extends Sozinho {
  get key_() { return 'cabana'; }
  fight() { this.g.duel.cool.swap = .5; }
  build() {
    const g = this.g, B = g.boss; this.swap('mikhail'); B.seize('scene', 'intro'); B.inv = true; B.gone = true; B.pos.set(0, 0, 5.4); B.yaw = Math.PI; g.arena.consertar(); g.arena.lareira(1); this.open(0, -2.4, 0);
  }
  enter() {
    const g = this.g, B = g.boss, k = this.short ? .3 : 1;
    this.once('howl', .5 * k, () => { g.audio.roar(); g.shake(.3); this.say('', 'Lá fora, algo uiva perto da porta.'); });
    this.once('door', 3.2 * k, () => { g.arena.arrombar(); B.gone = false; g.audio.boom(1.2); g.audio.glass(.9); g.shake(.8); g.fx.puff(V(0, 1, 5.4), '#e4ecf6', 26, 2.2, 5, .7); this.say('', 'A porta cai, e a neve entra junto.'); });
    this.once('mik', 5.6 * k, () => this.say(nome('mikhail'), 'Ficam atrás de mim. Esse é meu.'));
    this.once('go', 8 * k, () => this.go());
  }
  get dur() { return 8.4; }
  out(t) {
    const g = this.g, B = g.boss;
    once(this.done, 'aim', .7, t, () => {
      const P = g.player, S = stanceOf(P.id, P.mv), aim = { two: 0, hang: 0, R: [-.16, 1.42, .66], Rp: [-1, -.6, -.2], s: [2, -10, 0] };
      P.yaw = face(P.pos.x, P.pos.z, B.pos.x, B.pos.z); P.toMove(); P.fig.steel(false); P.an.play(clip(S, [K(0, {}), K(.45, aim), K(99, aim)], { blend: .1 }));
      this.gun = pistola().naPalma(P.fig, 'R'); g.scene.add(this.gun.group); this.say('', 'Mikhail levanta a pistola de Joseph. Uma bala só.');
    });
    this.gun?.update(g.rdt);
    once(this.done, 'shot', 2.6, t, () => { const p = B.rig.world('chest'), m = g.player.rig.world('haR'); g.fx.bolt(m, p, '#ffffff', .05, .22, 0); g.fx.star(p, '#ffffff', 2.4, .2); g.fx.sparks(p, '#e8e8f4', 26, 10); lights.flash(m, '#fff0c0', 14, .25, 1.4); g.audio.boom(1); g.audio.noise(.3, .5, 4200, 600, { Q: .7 }); g.shake(.6); g.hitstop(.14); });
    once(this.done, 'fall', 4.0, t, () => this.say('', 'A bala de prata fica dentro. O lobo cai e não se mexe mais.'));
  }
  dispose() { if (this.gun) { this.gun.dispose(); this.gun = null; this.g.player.fig.steel(true); } super.dispose(); }
  cam() {
    const g = this.g, B = g.boss;
    if (this.end) {
      /* sempre do lado de dentro da sala: do atirador para o lobo, e depois sobre o corpo, vindo do meio */
      const P = g.player, d = B.pos.clone().sub(P.pos).setY(0).normalize(), side = V(-d.z, 0, d.x), dentro = v => { v.x = clamp(v.x, -5.4, 5.4); v.z = clamp(v.z, -4.8, 4.8); return v; };
      if (this.end.t < 3.4) return { pos: dentro(P.pos.clone().addScaledVector(d, -1.8).addScaledVector(side, 1.3)).setY(1.8), look: P.pos.clone().lerp(B.pos, .6).setY(1.1), fov: 48, kp: 4 };
      const c = V(-B.pos.x, 0, -B.pos.z); if (c.lengthSq() < 1) c.set(0, 0, -1); return { pos: dentro(B.pos.clone().addScaledVector(c.normalize(), 3.6)).setY(2.1), look: B.pos.clone().setY(.5), fov: 48, kp: 3 };
    }
    if (!this.in_) return null; return { pos: V(2.4, 2.1, -5.2), look: V(0, 1.1, 4), fov: 52, kp: this.t < .1 ? 300 : 3 };
  }
  next() { return RIO_CENA(); }
}

// ================================================================================================================ 2º encontro: o rio
export class Rio extends Sozinho {
  constructor(g, leg) { super(g, leg); this.cold = true; }
  get key_() { return 'rio'; }
  /** o corpo só sai do cadáver em cena */
  pose(B) { const F = B.fig; if (this.in_) { F.state = this.rise < 0 ? 'corpse' : 'idle'; F.act = this.rise >= 0 && this.rise < 3.4 ? { id: 'emerge', t: this.rise } : null; return true; } return false; }
  fight() { this.g.duel.cool.swap = .5; }
  build() {
    const g = this.g, B = g.boss; this.swap('thomas'); this.rise = -1; B.seize('scene', 'intro'); B.inv = true; B.gone = false; B.pos.set(0, 0, -4); B.yaw = 0; this.open(0, 3.5);
  }
  enter(dt) {
    const g = this.g, B = g.boss, k = this.short ? .3 : 1;
    this.once('a', .6 * k, () => this.say('', 'Na margem, a carcaça do lobo. Debaixo da pele alguma coisa se mexe.'));
    this.once('rise', 3.6 * k, () => { this.rise = 0; g.audio.roar(); g.audio.noise(2.4, .3, 120, 500, { Q: 1 }); g.shake(.4); });
    if (this.rise >= 0) this.rise += dt * (this.short ? 2 : 1);
    this.once('b', 7.4 * k, () => this.say(nome('thomas'), 'A bala ainda está aí dentro. Só preciso abrir o caminho.'));
    this.once('go', 9.6 * k, () => this.go());
  }
  go() { this.g.boss.fig.act = null; this.g.boss.fig.state = 'idle'; super.go(); this.g.hud.hint('No frio a Aura e os selos falham. A lâmina resolve.', ICE); }
  get dur() { return 7.6; }
  out(t) {
    const g = this.g, B = g.boss;
    once(this.done, 'a', .5, t, () => this.say('', 'Thomas o retalha até o peito abrir.'));
    once(this.done, 'boom', 2.6, t, () => { const p = B.rig.world('chest'); g.fx.burst(p, PAL.cadaver, 2.6); g.fx.sparks(p, '#ffffff', 70, 17, { life: .9 }); g.fx.puff(p, '#2a2a22', 24, 2.4, 6, .9, 1); lights.flash(p, '#f4f8ff', 30, .8, 2.4); g.audio.boom(1.8); g.audio.break_(); g.shake(.9); g.impact(1, '#ffffff', p); g.hitstop(.16); this.say('', 'A bala de prata explode por dentro.'); });
  }
  cam() {
    const g = this.g, B = g.boss;
    if (this.end) { const P = g.player, m = P.pos.clone().lerp(B.pos, .5), d = B.pos.clone().sub(P.pos).setY(0), far = d.length(); d.normalize(); const side = V(-d.z, 0, d.x); if (side.z < 0) side.negate(); /* o rio fica ao norte: a câmera vem da margem */ return { pos: m.clone().addScaledVector(side, 3.2 + far * .7).setY(2.1), look: m.setY(1.1), fov: 48, kp: 3 }; }
    if (!this.in_) return null; const k = smooth(3.6, 7, this.t); return { pos: V(3.4 - k * 1.6, 1.0 + k * 1.2, 1.5 + k * 3.5), look: V(0, .7 + k * 1.4, -4.5), fov: 50, kp: this.t < .1 ? 300 : 2.5 };
  }
  next() { return CRATERA(); }
}
Object.assign(Rio.prototype, semSelo);

// ================================================================================================================ os convidados que lutam
/** como os que seguram a linha no 1.4: avança no que estiver perto do posto, corta e volta. Ajuda, não decide; não é alvo */
function ajuda(a, dt, foes, post, reach, hit) {
  const g = a.g; a.cool -= dt; let B = null, d = reach; for (const f of foes) { const q = f.pos.distanceTo(a.pos); if (q < d && f.pos.distanceTo(post) < reach) { d = q; B = f; } }
  if (a.st === 'cut') { a.vel.set(0, 0, 0); a.t += dt; if (!a.hit && a.t > .27) { a.hit = 1; const F = a.foe; if (F && !F.dead && a.pos.distanceTo(F.pos) < 3 + (F.girth || 0)) { hit(F, a); g.audio.noise(.05, .12, 1800, 500, { Q: 1 }); } } if (a.t > .75) { a.st = 'move'; a.cool = rand(2.6, 4.2); a.an.stop(.2); } return; }
  const gap = 1.7 + (B?.girth || 0);
  if (B && !g.cine) { a.face(B.pos, dt, 9); if (d > gap + .3) a.walk(B.pos.clone().addScaledVector(a.pos.clone().sub(B.pos).setY(0).normalize(), gap), dt, 4.2); else { a.vel.set(0, 0, 0); if (a.cool < 0 && B.hittable) { a.st = 'cut'; a.t = 0; a.hit = 0; a.foe = B; a.play('l' + (1 + (Math.random() * 3 | 0))); g.audio.swing(0); } } }
  else a.walk(post, dt, 3);
}
/** as lutas com o trio ao lado (trio.js): quem caiu antes volta mal de pé */
class Juntos extends Luta {
  guests(list) { this.friends = list.map(([id, x, z]) => { const a = new Actor(this.g, id, V(x, 0, z), Math.PI); a.guard(); a.post = V(x, 0, z); return a; }); }
  render(dt) { for (const a of this.friends || []) a.draw(dt); }
  dispose() { for (const a of this.friends || []) a.dispose(); this.friends = []; super.dispose(); }
}

// ================================================================================================================ o Cérbero
const FRASES = ['“Seja forte”', '“Encontre o caído”', '“Encare o seu medo”'];
export class Tronos extends Juntos {
  constructor(g, leg) { super(g, leg); this.ph = -1; this.breath = 0; this.lesson = ['Os três tronos', 'O fogo sai para a frente: saia do cone ou atravesse na esquiva. Três mordidas vêm seguidas, apare a última.']; }
  get key_() { return 'tronos'; }
  get reached() { return FRASES[this.g.boss.phase]; }
  build() {
    const g = this.g, B = g.boss; if (this.leg.after) g.trio?.next(); this.swap('mikhail'); B.seize('scene', 'intro'); B.inv = true; B.gone = false; B.pos.set(0, 0, -7); B.yaw = 0; [0, 1, 2].forEach(i => g.arena.acender(i, 0)); this.guests([['miguel', 4, 2]]); this.open(0, 5);
  }
  enter() {
    const g = this.g, k = this.short ? .3 : 1;
    this.once('a', .5 * k, () => this.say('', 'Três tronos em chamas. Diante deles, um cão de três cabeças arrasta as correntes.'));
    this.once('roar', 3.6 * k, () => { g.audio.roar(); g.shake(.6); });
    this.once('b', 4.6 * k, () => this.say('Templário Miguel', 'Três cabeças, três tronos. Eu fico do seu lado.'));
    this.once('go', 7.6 * k, () => this.go());
  }
  go() { super.go(); this.trono(0); }
  trono(i) { const g = this.g; this.ph = i; g.arena.acender(i, 1.6); g.audio.bell(); this.say('', FRASES[i], 3.2); }
  fight(dt) {
    const g = this.g, B = g.boss; if (B.phase !== this.ph && B.st !== 'phase') this.trono(B.phase);
    for (const a of this.friends) ajuda(a, dt, [B], a.post, 14, (F, who) => { const floor = F.phase < F.final ? F.T.steps[F.phase] * F.maxHp : 0; if (F.hp > floor + MONTE.aliado) Object.getPrototypeOf(F).damage.call(F, MONTE.aliado, 1, { quiet: 1 }); });
    if (B.st === 'attack' && B.aid === 'flames') this.sopro(B, dt); else this.breath = 0;
  }
  /** o fogo das três bocas: um cone à frente, que a esquiva atravessa. Pega também quem está ao lado */
  sopro(B, dt) {
    if (B.at < 1.05 || B.at > 2.4) return; const g = this.g, F = MONTE.sopro, d = yawDir(B.yaw);
    if ((this.breath -= dt) > 0) return; this.breath = F.cada; g.audio.noise(.5, .35, 200, 1100, { Q: .8 }); g.shake(.12); lights.flash(B.pos.clone().addScaledVector(d, 3.5).setY(1.4), '#ff7a2a', 10, .4, 1.4);
    for (const who of [g.player, ...(g.trio?.standing || [])]) {
      const x = who.pos.x - B.pos.x, z = who.pos.z - B.pos.z, L = Math.hypot(x, z); if (L > F.r || L < .1 || (x * d.x + z * d.z) / L < Math.cos(F.meio) || who.st === 'dodge' || who.inv > 0 || g.over) continue;
      who.receive({ kind: 'r', dmg: F.dmg, src: B.pos.clone(), by: B });
    }
  }
  get dur() { return 6.6; }
  out(t) {
    once(this.done, 'a', .9, t, () => this.say('', 'As três cabeças baixam, uma depois da outra.'));
    once(this.done, 'b', 3.2, t, () => { [0, 1, 2].forEach(i => this.g.arena.acender(i, 2)); this.g.audio.bell(); this.say('', 'Os três tronos ardem mais alto.'); });
  }
  cam() {
    const g = this.g, B = g.boss;
    if (this.end) return { pos: V(B.pos.x * .4 + 5, 3, B.pos.z + 10), look: B.pos.clone().setY(1.8), fov: 52, kp: 2 };
    if (!this.in_) return null; const k = smooth(0, 6, this.t); return { pos: V(5 - k * 3, 1.6 + k * 1.4, 7 + k * 2), look: V(0, 4 - k * 2, -14 + k * 6), fov: 56, kp: this.t < .1 ? 300 : 2.5 };
  }
  next() { return NUCLEO(); }
}

// ================================================================================================================ os soldados do The One
const PORTAS = [[-11, -2], [11, -2], [-9, 8], [9, 8], [-7, -6], [7, -6]];
const MOVES = [{ id: 'swing', from: 2.9, w: 3 }, { id: 'jab', from: 3.1, w: 2 }, { id: 'ram', from: 5.6, w: 2 }, { id: 'slam', from: 2.6, w: 1 }];
export class Soldados extends Juntos {
  constructor(g, leg) { super(g, leg); this.cold = true; this.left = MONTE.soldados; this.gap = 2; this.label = 'Soldados'; this.lesson = ['O frio não perdoa', 'Sem Aura, um de cada vez: apare o último golpe de cada sequência, e saia do anel da pancada no chão.']; }
  get key_() { return 'soldados'; }
  get foes() { return this.sq?.live.length ? this.sq.live : [this.g.boss]; }
  get reached() { return 'A margem do lago'; }
  tell() { const n = this.left + (this.sq?.live.length || 0); this.k = 1 - n / MONTE.soldados; this.text = `${MONTE.soldados - n} de ${MONTE.soldados}`; const e = document.querySelector('#bn'); if (e) e.textContent = n > 1 ? `Soldados do The One, faltam ${n}` : 'Soldados do The One, o último'; }
  build() {
    const g = this.g; g.trio?.next(); this.swap('thomas'); this.sq = new Squad(g, MONTE.juntos, { down: () => this.tell() });
    for (const B of this.sq.all) { const d0 = B.damage; Object.defineProperty(B, 'damage', { configurable: true, value: (d, p, o) => d0.call(B, colera(g, d, o), p, o) }); }
    [[0, -5], [-4.5, -6], [4.5, -6]].forEach(([x, z], i) => { const B = this.sq.all[i]; B.enlist(this.sq, V(x, 0, z), 0); B.set('intro', 'intro'); B.an.t = i * .2; this.left--; });
    this.guests([['gabriel', -5, 2], ['assassino', 5, 2]]); this.tell(); this.open(0, 4);
  }
  enter(dt) {
    const g = this.g, k = this.short ? .3 : 1; for (const B of this.sq.all) if (!B.out) B.step(dt), B.stepped = false;
    this.once('a', .5 * k, () => this.say('', 'Do lado de fora, o frio. E os soldados do The One na margem.'));
    this.once('knife', 3.4 * k, () => { const [, A] = this.friends; const from = A.pos.clone().setY(1.4), to = V(0, 1.3, -5); g.fx.bolt(from, to, '#e8eef8', .02, .2, 0); g.fx.sparks(to, '#ffb45a', 24, 8); g.audio.swing(1); this.say('', 'O Assassino larga um papel e atira uma faca numa chama que se aproxima.'); });
    this.once('b', 6.6 * k, () => this.say('Gabriel', 'Em pé. O frio pega quem fica parado.'));
    this.once('go', 9 * k, () => this.go());
  }
  go() {
    const g = this.g; this.in_ = false; g.walked.add('sab_' + this.key_); g.cine = false; g.hud.cine(false); g.hud.talk(); for (const B of this.sq.all) if (B.st === 'intro') { B.set('idle'); B.an.stop(.3); } g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard('A margem do lago', 'Soldados do The One');
  }
  fight(dt) {
    const g = this.g, S = this.sq; S.step(dt); for (const B of S.live) g.arena.clampIn?.(B.pos, .6); S.drill(dt, MOVES);
    const foes = S.live.filter(B => B.st !== 'enter'); for (const a of this.friends) ajuda(a, dt, foes, a.post, 9, (B, who) => { B.damage(MONTE.aliado, 1, { quiet: 1 }); if (!B.doomed) B.react('light', B.pos.clone().sub(who.pos).setY(0).normalize(), { push: 1.2 }); });
    if (this.left > 0 && S.live.length < MONTE.juntos && (this.gap -= dt) < 0) { const P = g.player.pos, q = PORTAS.map(([x, z]) => V(x, 0, z)).sort((a, b) => b.distanceTo(P) - a.distanceTo(P))[Math.floor(rand(0, 3))]; if (S.send(q, q.clone().multiplyScalar(.6))) { this.left--; this.gap = 1.8; this.tell(); } }
    this.name(); if (!this.left && !S.live.length && S.all.every(B => B.dead || B.out)) this.won();
  }
  name() { const e = document.querySelector('#bn'); if (e && !e.textContent.startsWith('Soldados')) this.tell(); }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  render(dt) { super.render(dt); const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; this.sq?.render(dt); }
  get dur() { return 5; }
  out(t) { once(this.done, 'a', .8, t, () => this.say('Gabriel', 'Acabou. Agora saiam do frio.')); }
  cam() {
    const g = this.g; if (this.end) { const P = g.player, d = yawDir(P.yaw); return { pos: P.pos.clone().addScaledVector(d, 3.6).setY(1.8), look: P.pos.clone().setY(1.25), fov: 46, kp: 2 }; }
    if (!this.in_) return null; return { pos: V(5 - this.t * .25, 2.6, 9), look: V(0, 1.6, -8), fov: 54, kp: this.t < .1 ? 300 : 2 };
  }
  next() { return FIM(); }
  dispose() { this.sq?.dispose(); this.sq = null; super.dispose(); }
}
Object.assign(Soldados.prototype, semSelo);

// ================================================================================================================ as cenas
/** uma passagem: leg.script(cena) põe quem está em cena e devolve as falas */
export class Passagem extends Cena {
  card() { return { title: 'Longe do frio', line: 'O Lobisomem, o Cérbero e os soldados ficaram no Monte da Sabedoria. O olho da torre continua olhando.', rank: 1 }; }
}
export class Chegada extends Passagem {
  constructor(g, leg) { super(g, leg?.script ? leg : { script: cabana, to: CABANA() }); }
}
/** um corpo feito em código posto em cena */
function bicho(c, id, x, z, yaw, state) {
  const g = c.g, w = L3_GRANDES[id](); w.rig.pos.set(x, 0, z); w.rig.yaw = yaw; w.state = state; g.scene.add(w.group);
  c.add({ update: dt => { w.update(dt); w.fx?.(dt, g.cam); }, dispose: () => { g.scene.remove(w.group); w.dispose(); } }); return w;
}
/** uma peça pequena posta no mundo */
function item(c, make, x, y, z, s = 1) { const g = c.g, p = make(); p.group.position.set(x, y, z); p.group.scale.setScalar(s); g.scene.add(p.group); c.add({ update: dt => p.update?.(dt), dispose: () => { g.scene.remove(p.group); p.dispose?.(); } }); return p; }
function cabana(c) {
  const g = c.g, N = Math.PI; g.arena.lareira(1); g.arena.consertar();
  c.put('mikhail', -1.0, .2, face(-1, .2, 1.4, -1.6), { calm: 1 }); c.put('thomas', -2.4, 1.4, face(-2.4, 1.4, 1, -1.6), { calm: 1 });
  c.put('joseph', 1.5, -1.7, face(1.5, -1.7, -1, .2)); c.put('kaiser', 2.7, -.5, face(2.7, -.5, 1.5, -1.7)); c.put('tom', -3.2, -1.6, .9); c.put('tsukasa', -1.9, -2.6, .5); c.put('michael', 3.4, 1.6, -2.2);
  const lobo = bicho(c, 'lobojoseph', 1.0, -.2, face(1, -.2, -1, .2), 'idle');
  item(c, pistola, -5.2, .93, -3.4, 2.2);
  return [
    told('Uma cabana na montanha, fria e escura até a lareira acender. Na parede, um anjo pintado sobre um demônio.', shot(3.6, 2.4, 3.8, -.6, 1.5, -4, 56), { dur: 5.5 }),
    told('O lobo branco morde Mikhail. Depois fareja a ferida e se deita ao lado dele.', shot(.6, 1.2, 2.6, -.4, .7, -.2, 46), { on: () => { lobo.act = { id: 'bite', t: 0 }; g.audio.punch(); }, tick: (dt, t) => { if (lobo.act) { lobo.act.t += dt; if (lobo.act.t > 1.1) { lobo.act = null; lobo.state = t > 2.4 ? 'lie' : 'sniff'; } } else if (t > 2.6) lobo.state = 'lie'; }, dur: 5 }),
    told('Joseph Michael, padrinho de Kaiser, conta a noite em que Kaiser nasceu.', shot(-.2, 1.65, .4, 1.8, 1.45, -1.3, 40), { on: () => { lobo.act = null; lobo.state = 'lie'; }, dur: 4.6 }),
    say('Joseph Michael', 'Mikhail. Leva a pistola. É uma bala só, e é de prata.', shot(.3, 1.6, -.2, 1.5, 1.5, -1.7, 34)),
    say(nome('mikhail'), 'Uma já serve.', shot(.8, 1.6, -.9, -1.0, 1.5, .2, 36)),
    told('Lá fora, algo uiva.', shot(-1.8, 1.8, -3.2, 0, 1.3, 6, 52), { on: () => { g.audio.roar(); g.shake(.25); } }),
  ];
}
function rio(c) {
  c.put('thomas', -.6, 3.0, Math.PI, { calm: 0 }); c.put('mikhail', 1.2, 3.6, Math.PI, { calm: 1 }); c.put('tom', -2.6, 4.2, 2.8); c.put('tsukasa', 2.8, 4.6, -2.8); c.put('kaiser', -4, 5, 2.6);
  bicho(c, 'lobomonte', 0, -4.6, 1.9, 'dying');
  return [
    told('Na volta, o caminho segue rio abaixo. É lua cheia.', shot(5.5, 2.6, 8, -1.5, 3, -18, 58), { dur: 5 }),
    say(nome('mikhail'), 'Eu matei aquilo.', shot(2.4, 1.6, 1.0, 1.2, 1.5, 3.6, 38)),
    say(nome('thomas'), 'Então por que está ali na margem?', shot(-1.8, 1.6, .9, -.6, 1.5, 3.0, 36)),
  ];
}
function cratera(c) {
  const g = c.g, N = Math.PI;
  c.put('mikhail', -.8, 1.5, N, { calm: 1 }); c.put('thomas', 1.0, 1.9, N, { calm: 1 }); c.put('kaiser', -2.6, 2.4, 2.9); c.put('tom', 2.8, 2.8, -2.8); c.put('tsukasa', -3.8, 3.8, 2.6); c.put('michael', 4.0, 4.2, -2.6);
  const M = c.put('miguel', 0, -3.6, 0, { hidden: 1 });
  return [
    told('No alto, a cratera: um lago de gelo, um meteoro e uma espada de lâmina azul. O frio é tanto que a Aura não responde.', shot(5, 3.4, 9, 0, 1.6, -14, 56), { on: () => g.arena.frio(.8), dur: 6 }),
    told('Um templário de armadura branca se aproxima pela neve.', shot(2.2, 1.9, .4, 0, 1.4, -3.6, 46), { on: () => { M.hidden = false; g.fx.puff(V(0, 1, -3.6), '#e8ecf8', 18, 1.6, 3, .7); }, dur: 4.4 }),
    say('Templário Miguel', 'Procuro sete maculados.', shot(.9, 1.7, -1.4, 0, 1.6, -3.6, 34)),
    told('Ele estende a mão sobre o grupo, e as feridas fecham.', shot(-3.6, 2.2, 4.8, 0, 1.0, .4, 50), { on: () => { g.arena.frio(.35); lights.flash(V(0, 2, 1), '#fff0c8', 18, 1, 2); g.fx.ring('#fff0c8', V(0, .1, 1), .4, 6, .9, { w: .2 }); g.audio.bell(); const P = g.player; P.hp = P.hpGhost = P.maxHp; g.down.length = 0; g.bench = {}; if (g.trio) g.trio.flask = TUNE.hard.flask.n; }, dur: 4.6 }),
    say(nome('thomas'), 'E se a gente for dois dos sete?', shot(2.0, 1.65, -.4, 1.0, 1.5, 1.9, 38)),
    say('Templário Miguel', 'Então eu vou junto.', shot(.7, 1.7, -1.6, 0, 1.6, -3.6, 34)),
  ];
}
function tronosCena(c) {
  const N = Math.PI;
  c.put('mikhail', -.8, 6, N, { calm: 1 }); c.put('thomas', .9, 6.4, N, { calm: 1 }); c.put('miguel', 2.6, 6, N); c.put('kaiser', -2.6, 6.6, N);
  [0, 1, 2].forEach(i => c.g.arena.acender(i, 1));
  return [
    told('Depois do lago, uma caverna. No fundo, um salão com três tronos em chamas.', shot(4.5, 3.2, 11, 0, 2.6, -16, 58), { dur: 5.5 }),
    told(`Em cada trono, uma frase: ${FRASES.join(', ')}.`, shot(-3, 2.2, 2, 0, 2.2, -17, 52), { dur: 5.5 }),
    say(nome('mikhail'), 'Alguém está vindo cobrar.', shot(.6, 1.7, 3.6, -.6, 1.5, 6, 36)),
  ];
}
function nucleoCena(c) {
  const g = c.g, N = Math.PI;
  const T = c.put('thomas', 0, -4.6, N, { calm: 1 }); c.put('mikhail', -2.2, -2.8, 2.6, { calm: 1 }); c.put('miguel', 2.4, -2.8, -2.6); c.put('kaiser', 3.4, -1.0, -2.4);
  const A = g.arena, nu = nucleo(); A.pousar(nu); A.tremer(0); /* a arena é guardada: ao sair da cena a de agora já é outra */
  c.add({ update: dt => nu.update?.(dt), dispose: () => A.pousar(null) });
  return [
    told('No meio da caverna do lago há o que parece uma tocha, e não é.', shot(3.2, 2.2, .4, 0, 1.0, -7.5, 48), { dur: 4.6 }),
    told('É o Núcleo Grisório. Thomas estende a mão e toca.', shot(1.8, 1.7, -2.4, 0, 1.2, -7.0, 42), { on: () => { T.fig.steel(false); nu.tocar?.(g.scene); g.audio.tone(120, 900, 2.2, .18, 'sine', { a: .5, wet: .9 }); }, dur: 4.6 }),
    told('A caverna desaba.', shot(-4.4, 2.6, 2.6, 0, 1.8, -7.5, 56), { on: () => { g.arena.tremer(1); g.audio.boom(1.8); g.audio.noise(3, .5, 90, 50, { Q: .7 }); g.shake(1); }, tick: () => g.shake(.02), dur: 4.2 }),
  ];
}
function olhoCena(c) {
  const g = c.g, N = Math.PI;
  c.put('thomas', -.4, 3, N, { calm: 1 }); c.put('mikhail', 1.2, 3.4, N, { calm: 1 }); c.put('miguel', -2.2, 3.8, N);
  g.arena.abrir(0, true); g.arena.olhar(V(-.4, 1.6, 3));
  return [
    told('Das pedras caídas se levanta uma torre.', shot(4.0, 1.6, 9, 0, 9, -20, 60), { dur: 4.2 }),
    told('No alto dela, um olho se abre.', shot(1.6, 1.4, 7, 0, 14, -20, 52), { on: () => { g.arena.abrir(1); g.audio.roar(); g.shake(.5); }, dur: 4.2 }),
    say('O Olho', 'Eu estou te vendo.', shot(.6, 1.5, 5.4, -.3, 8, -20, 46), { dur: 4.4 }),
    say(nome('thomas'), 'Está falando comigo.', shot(.6, 1.7, .8, -.4, 1.5, 3, 36)),
  ];
}
function fim(c) {
  const g = c.g, N = Math.PI;
  c.put('mikhail', -.6, 2.4, N, { calm: 1 }); c.put('thomas', 1.2, 2.8, N, { calm: 1 }); c.put('joseph', -2.6, .6, .7); c.put('gabriel', 3.4, 1.0, -1.2); c.put('kaiser', 2.6, 4.2, -2.8);
  const lobo = bicho(c, 'lobojoseph', -2.0, 2.0, face(-2, 2, -.6, 2.4), 'walk'); const am = item(c, amuleto, .7, 1.25, 2.3, 2.4);
  return [
    told('Thomas fica com um amuleto crisólido, que transforma água em gelo.', shot(2.2, 1.7, .4, .8, 1.3, 2.6, 36), { on: () => am.gelar?.(g.scene), dur: 4.8 }),
    told('O fogo de Kaiser agora arde preto e branco, e o vento de Mikhail sai em chamas.', shot(-4.4, 2.2, -2.2, .4, 1.2, 3, 50), { on: () => { am.group.visible = false; if (am.halo) am.halo.sprite && (am.halo.sprite.visible = false); }, dur: 4.8 }),
    told('O lobo branco de Joseph encosta mais uma vez em Mikhail, antes de voltar para o dono.', shot(.4, 1.4, -.8, -1.0, .8, 2.3, 46), { on: () => { lobo.state = 'walk'; }, tick: (dt, t) => { const p = lobo.rig.pos; if (p.x < -1.35) p.x += dt * .6; else lobo.state = t > 3 ? 'lie' : 'sniff'; }, dur: 5 }),
    say('Joseph Michael', 'Ele gostou de você. Isso é raro.', shot(-.6, 1.65, 2.4, -2.6, 1.5, .6, 36)),
  ];
}

// ================================================================================================================ as passagens entre as partes
const cena = (arena, script, o) => ({ boss: 'sabedoria', arena, task: Passagem, script, last: 1, ...o });
const CABANA = () => ({ boss: 'lobomonte', arena: 'cabanaDentro', task: Cabana, retry: 'Tentar de novo na cabana' });
const RIO_CENA = () => cena('rioGelado', rio, { to: { boss: 'cadaver', arena: 'rioGelado', task: Rio, retry: 'Tentar de novo no rio' } });
const CRATERA = () => cena('crateraMeteoro', cratera, { to: cena('salaoTronos', tronosCena, { to: { boss: 'cerbero', arena: 'salaoTronos', task: Tronos, after: 1, retry: 'Tentar de novo a partir do Cérbero' } }) });
const NUCLEO = () => cena('cavernaNucleo', nucleoCena, { to: cena('torreOlho', olhoCena, { to: { boss: 'soldadone', arena: 'lagoSentinela', task: Soldados, retry: 'Tentar de novo na margem do lago' } }) });
const FIM = () => cena('lagoSentinela', fim);

// ================================================================================================================ os corpos
const arc = (r, a) => ({ type: 'arc', r, a }), circle = r => ({ type: 'circle', r }), hit = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(2.9, 60), ...o }), red = (t, dmg, r, o = {}) => ({ t, kind: 'r', dmg, s: circle(r), heavy: 1, ...o }), fin = { fin: 1, heavy: 1 };
/** um corpo feito em código: o que passa por cima de Boss. shown(aid, t): o golpe que o corpo conhece, para os que são compostos */
const CRIATURA = (shown = (aid, t) => [aid, t]) => ({
  render(dt) {
    const F = this.fig; if (!this.g.task?.pose?.(this)) { const v = Math.hypot(this.vel.x, this.vel.z); F.state = v > 4 ? 'run' : v > .35 ? 'walk' : 'idle'; const s = this.st === 'attack' && shown(this.aid, this.at); F.act = s ? { id: s[0], t: s[1] } : null; }
    F.boss = this; Object.getPrototypeOf(this).render.call(this, dt); F.fx?.(dt, this.g.cam);
  },
  bulk: BODY.bulk,
  damage(d, post, o = {}) { Object.getPrototypeOf(this).damage.call(this, colera(this.g, d, o), post, o); },
  lastHold() { return false; },
  /* o corpo fica no chão: quem o tira de cena é a passagem */
  leave() { },
  hitPoint(from) { const d = V(from.x - this.pos.x, 0, from.z - this.pos.z).normalize(), p = this.pos.clone().addScaledVector(d, this.C.girth * .7); p.y = rand(.8, 1.5); return p; },
  handPos(h, o = V()) { return this.rig.world(h?.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(h) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw);
    if (h.s.type === 'circle') { const q = this.pos.clone(), r = h.s.r; f.crack(q, r * 1.1, 5, this.pal.a); f.ring(this.pal.a, q, .4, r * 1.15, .4, { w: .24 }); f.dustRing(q, r); f.puff(q.clone().setY(.3), '#dfe6f4', 12, 1.6, 4, .5); lights.flash(q.clone().setY(1), this.pal.a, 10, .35, 1.4); g.audio.boom(.9); g.shake(.4); return; }
    g.audio.swing(h.heavy ? 1 : 0); g.audio.punch(); f.arc(this.pal, this.pos.clone().setY(1.2), this.yaw, h.hand === 'L' ? .5 : -.5, h.s.r * .7, h.heavy ? .26 : .17, h.hand === 'L' ? -1 : 1); if (h.heavy) g.shake(.2);
  },
});
const LOBO_ATTACKS = {
  bite: { hits: [hit(.55, 15, fin)], moves: [[.25, .55, 2.3, 11]], range: [0, 9], w: [3, 2] },
  duplo: { hits: [hit(.55, 11), hit(1.30, 16, { ...fin, hand: 'L' })], moves: [[.25, .55, 2.3, 10], [.95, 1.30, 2.3, 10]], range: [0, 9], w: [2, 3] },
  pounce: { hits: [red(.82, 21, 2.5)], moves: [[.48, .80, 2.0, 17]], range: [3.5, 30], w: [2.4, 2.4] },
  howl: { hits: [red(1.15, 16, 3.8)], range: [0, 6], w: [.8, 1.4] },
};
const CADAVER_ATTACKS = {
  claw: { hits: [hit(.60, 13, { s: arc(3.2, 70) }), hit(.95, 18, { ...fin, hand: 'L', s: arc(3.2, 70) })], moves: [[.30, .60, 1.9, 9], [.72, .95, 1.9, 8]], range: [0, 10], w: [3, 3] },
  slam: { hits: [red(.90, 23, 3.3)], moves: [[.35, .85, 1.6, 6]], range: [0, 7], w: [2, 2.4] },
  bote: { hits: [hit(1.20, 18, { ...fin, hand: 'L', s: arc(3.4, 75) })], moves: [[.75, 1.18, 1.9, 18]], range: [3.5, 30], w: [2.4, 2.4] },
  howl: { hits: [], rings: [{ t: 1.0, v: 11, max: 14 }], range: [0, 30], w: [0, 1.4] },
};
const CERBERO_ATTACKS = {
  bite: { hits: [hit(.60, 10, { s: arc(5.2, 50) }), hit(.85, 10, { s: arc(5.2, 50), hand: 'L' }), hit(1.10, 16, { ...fin, s: arc(5.4, 55) })], moves: [[.20, .60, 3.8, 7], [.95, 1.10, 3.8, 6]], range: [0, 8], w: [3, 3, 2.6] },
  stomp: { hits: [red(.92, 22, 5.4)], rings: [{ t: .95, v: 10, max: 16, p3: 1 }], range: [0, 7], w: [2, 2, 2] },
  tail: { hits: [red(.82, 17, 4.8)], range: [0, 6], w: [1.4, 1.6, 1.8] },
  flames: { hits: [], range: [3.5, 30], w: [1.4, 2.2, 2.6] },
  salto: { hits: [red(1.3, 20, 4.2)], leap: [.55, 1.3], range: [5, 30], w: [0, 1.6, 2] },
};
/** cérbero não conhece o salto: sobe para o baque */
const CERBERO_SHOWN = (aid, t) => aid === 'salto' ? ['stomp', clamp(t - .4, 0, 1.6)] : [aid, t];

const corpo = (id, o) => ({
  battle: 1, part: 1, cold: 1, spared: 1, art: id, figure: () => L3_GRANDES[id](), stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 4 }, aura: [0, 0, 0], win: ['', ''], opener: [[]], ...o,
});
const LOSE = ['O monte fica com eles', ['A mordida e a garra se aparam. O salto e a pancada no chão, não: saia de baixo.', 'Quando a guarda dele quebra, chegue perto: é a hora de bater. Ferido, a Cólera faz o golpe pesar mais.']];
const CENA_ENTRY = {
  battle: 1, part: 1, cold: 1, name: 'Monte da Sabedoria', fig: 'dummy', art: 'lobomonte', attacks: {}, clips: stills({}), stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 },
  tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena: 'cabanaDentro', task: Chegada,
  then: ['mikhail', 'thomas', 'kaiser', 'tom', 'tsukasa', 'michael', 'joseph', 'miguel', 'gabriel', 'assassino', 'lobomonte', 'cadaver', 'cerbero', 'soldadone'],
  legs: ['rioGelado', 'crateraMeteoro', 'salaoTronos', 'cavernaNucleo', 'torreOlho', 'lagoSentinela'],
  title: 'Monte da Sabedoria', vs: '#1c2c48', phases: [['Monte da Sabedoria', 'A cabana']], win: ['', ''], lose: ['O monte fica com eles', ['']],
};
export const SABEDORIA = {
  sabedoria: CENA_ENTRY,
  lobomonte: corpo('lobomonte', {
    name: 'Lobisomem do Monte', task: Cabana, own: CRIATURA((aid, t) => aid === 'duplo' ? ['bite', t < .9 ? t : t - .75] : [aid, t]), big: 1.1, back: .4, high: .1, girth: .55, eye: 1.6, warm: '#d8e4ff', arena: 'cabanaDentro',
    attacks: LOBO_ATTACKS, clips: stills({ bite: 1.15, duplo: 1.9, pounce: 1.5, howl: 2.8 }), special: 'howl', fallback: 'bite', counter: ['bite', 'bite'],
    tune: { hp: 4200, winAt: 0, steps: [.5], postureDecay: 2, strikePosture: .45, gap: [[.75, 1.15], [.5, .9]], rate: [1, 1.08], tell: TUNE.boss.tell, brokenFor: 3.4, brokenDmg: 1.35 },
    opener: [['bite'], ['howl', 'pounce']], title: 'O Lobisomem do Monte', vs: '#1c2438', phases: [['A fera na porta', 'Lobisomem do Monte'], ['A cabana é pequena para os dois', 'A Fome']], lose: LOSE,
  }),
  cadaver: corpo('cadaver', {
    name: 'O que saiu do cadáver', task: Rio, own: CRIATURA((aid, t) => aid === 'bote' ? ['claw', clamp(t - .25, 0, 1.6)] : [aid, t]), big: 1.2, back: .9, high: .5, girth: .45, eye: 2.3, warm: '#d8f0a0', arena: 'rioGelado',
    attacks: CADAVER_ATTACKS, clips: stills({ claw: 1.7, slam: 2.0, bote: 2.0, howl: 2.6 }), special: 'howl', fallback: 'claw', counter: ['claw', 'slam'],
    tune: { hp: 4600, winAt: 0, steps: [.5], postureDecay: 2, strikePosture: .42, gap: [[.7, 1.05], [.45, .8]], rate: [1, 1.1], tell: TUNE.boss.tell, brokenFor: 3.4, brokenDmg: 1.35 },
    opener: [['claw'], ['howl', 'bote']], title: 'Sob a lua cheia', vs: '#1a2a14', phases: [['Sob a lua cheia', 'O que saiu do cadáver'], ['A carne não para', 'Sem pele']], lose: LOSE,
  }),
  cerbero: corpo('cerbero', {
    name: 'Cérbero', task: Tronos, own: CRIATURA(CERBERO_SHOWN), big: 1.8, back: 2.4, high: 1.4, girth: 1.7, wide: 2.4, eye: 3.0, warm: '#ffb070', arena: 'salaoTronos',
    attacks: CERBERO_ATTACKS, clips: stills({ bite: 1.9, stomp: 1.8, tail: 1.7, flames: 3.1, salto: 2.2 }), special: 'flames', fallback: 'bite', counter: ['bite', 'tail'],
    tune: { hp: 7000, winAt: 0, steps: [.66, .33], postureDecay: 1.8, strikePosture: .45, gap: [[.85, 1.3], [.65, 1.05], [.5, .85]], rate: [1, 1.05, 1.1], tell: TUNE.boss.tell, brokenFor: 4, brokenDmg: 1.3 },
    opener: [['bite'], ['flames'], ['salto', 'bite']], title: 'O salão dos três tronos', vs: '#5a1a08', phases: [['Seja forte', 'Cérbero'], ['Encontre o caído', 'Cérbero'], ['Encare o seu medo', 'Cérbero']],
    lose: ['Os tronos continuam ardendo', ['As mordidas se aparam, a última abre a guarda dele.', 'O fogo sai para a frente: saia do cone ou atravesse na esquiva.', 'Ele agora salta: não fique onde estava.']],
  }),
  soldadone: {
    battle: 1, part: 1, cold: 1, name: 'Soldados do The One', fig: 'policia', then: ['gabriel', 'assassino'], task: Soldados, attacks: GUARD_ATTACKS, clips: guardClips, stance: GS, style: { freq: 1.5, stride: .38, lean: 9 },
    tune: { ...TUNE.square, phaseHp: [380] }, opener: [[]], special: 'slam', fallback: 'swing', aura: [.5, .1, .15], warm: '#ffb0a0', eye: 1.55, arena: 'lagoSentinela',
    title: 'A margem do lago', vs: '#5a0a18', phases: [['A margem do lago', 'Soldados do The One']], win: ['', ''], lose: ['O frio não perdoa', ['']],
  },
};
