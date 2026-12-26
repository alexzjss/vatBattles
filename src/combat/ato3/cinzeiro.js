// Capítulo 3.2, "Cinzeiro dos Arautos": o capítulo inteiro. As entradas de BOSSES (bosses.js pega CINZEIRO) e as tarefas que as ligam:
//   Cinzas   em cena, no campo de cinzas: as armaduras de Pedra Primeva, o Trovão Branco sai do corpo de Mikhail
//   Conves   em cena, no navio voador: Jack Ward, Alice e Mona Aristmongard; depois a queda na caverna
//   Duelo    Thomas contra o segundo Trovão Branco na caverna das memórias: flechas, golpes em pernas e ombros e a flauta
//            Oceano Cinza, que ergue a besta do lago. Um golpe pesado enquanto ele sopra cala a flauta
// Cada trecho é um Game.shift(): uma luta perdida recomeça de onde foi perdida.
import * as THREE from 'three'; import { V, clamp, lerp, rand, smooth, yawDir } from '../../core/math.js';
import { Cena } from '../ato1/pecado.js';
import { bossClips, BS } from '../../anim/bossClips.js'; import { clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js';
import { L3A_POSES } from '../../anim/l3aPoses.js'; import { AT_EASE } from '../../anim/l1Poses.js';
import { PAL, lights } from '../../vfx/vfx.js'; import { LIT_ADD } from '../../render/cel.js';
import { HEROES } from '../tuning.js'; import { ITEMS, loadout } from '../gear.js'; import { dress } from '../../characters/roster.js';
import { Aura } from '../../characters/l3/aura.js'; import { L3_GRANDES } from '../../characters/l3/grandes.js';
import { flauta, pedra } from '../../characters/ato3/index.js';
import { BESTA } from '../../world/a3c1/index.js';

const BRANCO = '#e8f0ff', AZUL = '#1f8cff';
Object.assign(PAL, {
  cinzeiro: { a: BRANCO, b: '#1c1e2a', hot: '#ffffff', style: 0 }, trovao2: { a: BRANCO, b: '#1c1e2a', hot: '#ffffff', style: 0 },
});
/** a cor que cada um assume com a sua pedra */
const COR = { mikhail: ['#9a50e0'], shinkai: ['#ff8a20'], thomas: ['#9a50e0', '#ff8a20'] };
/** o único ponto por onde a armadura entra no capítulo (o item é 'primeva' em combat/gear.js): veste, por cima do que ele tiver escolhido */
export const veste = (fig, id) => ITEMS.primeva && dress(fig, id, { ...loadout(id), outfit: 'primeva' });
/** os modelos são os mesmos do resto do jogo: ao sair de um trecho, cada um volta à roupa escolhida (o trecho seguinte veste de novo) */
const despe = g => { for (const id of ['shinkai', 'thomas', 'mikhail']) if (g.figs[id]) dress(g.figs[id], id); };

// ================================================================================================================ as etapas
const CONVES = () => ({ boss: 'cinzeiro', arena: 'navioVoador', task: Conves, script: conves, to: DUELO(), last: 1 });
const DUELO = () => ({ boss: 'trovao2', arena: 'cavernaMemorias', task: Duelo, retry: 'Tentar de novo a partir da caverna' });

// ================================================================================================================ cenas
const shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);
const nome = id => HEROES[id].name;

/** o campo de cinzas: as armaduras e o Trovão Branco que sai do corpo de Mikhail */
function cinzas(c) {
  const g = c.g, at = { shinkai: [-1.6, 1.0], mikhail: [0, .2], thomas: [1.6, 1.0] };
  const all = {}; for (const id in at) { all[id] = c.put(id, at[id][0], at[id][1], Math.PI, { calm: 1 }); dress(all[id].fig, id); }
  const T = c.put('trovao', at.mikhail[0], at.mikhail[1], Math.PI, { hidden: 1, pose: AT_EASE }); T.fig.u.uDissolve.value = 1;
  const acende = id => () => {
    const a = all[id], p = a.pos.clone().setY(1.1); veste(a.fig, id);
    COR[id].forEach((cor, i) => { lights.flash(p, cor, 9, .8, 1); g.fx.ring(cor, a.pos.clone(), .3, 1.8 + i * .5, .5, { w: .18 }); g.fx.sparks(p, cor, 26, 7, { dir: V(0, 1, 0) }); });
    g.audio.aura();
  };
  const sai = () => { T.hidden = false; T.out = 0; g.audio.glass(.8); g.fx.glass(all.mikhail.pos.clone().setY(1.2), PAL.cinzeiro, 30, 8); g.shake(.35); };
  return [
    told('Um campo de cinzas sob a lua vermelha. Estátuas de bestas fazem uma roda, com uma fênix no meio.', shot(2.2, 2.4, 8.5, -.5, 4.0, -20, 56), { dur: 5.5 }),
    told('Entre as cinzas, pedras de meteoro refinadas: as Pedras Primevas. Cada um assume uma cor.', shot(.4, 2.0, -4.6, 0, 1.15, .8, 46)),
    say(nome('mikhail'), 'Roxo.', shot(.9, 1.55, -2.0, 0, 1.3, .2, 38), { on: acende('mikhail'), dur: 2.6 }),
    say(nome('shinkai'), 'Laranja. Combina comigo.', shot(-.5, 1.55, -1.3, -1.6, 1.3, 1.0, 38), { on: acende('shinkai'), dur: 3 }),
    say(nome('thomas'), 'Metade de cada. Claro.', shot(.5, 1.55, -1.3, 1.6, 1.3, 1.0, 38), { on: acende('thomas'), dur: 3 }),
    told('Alguma coisa se descola do corpo de Mikhail. O Trovão Branco sai dele e fica de pé nas cinzas.', shot(4.6, 1.8, -1.0, 0, 1.15, -.9, 48), {
      on: sai, dur: 5.5,
      tick: (dt) => { if (T.hidden) return; T.out = Math.min(1, T.out + dt * .55); const u = smooth(0, 1, T.out); T.fig.u.uDissolve.value = 1 - u; T.pos.z = at.mikhail[1] - 2.3 * u; T.yaw = Math.PI * (1 - smooth(.6, 1, T.out)); },
    }),
    say(nome('thomas'), 'Ele estava aí dentro esse tempo todo?', shot(.3, 1.6, -3.9, 1.2, 1.3, .8, 42), { on: () => { T.hidden = false; T.out = 1; T.fig.u.uDissolve.value = 0; T.pos.set(0, 0, at.mikhail[1] - 2.3); T.yaw = 0; } }),
    told('No alto, um navio pirata atravessa a névoa. Alguém está de pé na proa.', shot(-3.0, .9, 6.0, 1.0, 6.0, -14, 60), { on: () => g.audio.bell() }),
  ];
}
export class Cinzas extends Cena {
  constructor(g, leg) { super(g, leg?.script ? leg : { script: cinzas, to: CONVES() }); }
  dispose() { super.dispose(); despe(this.g); }
}

/** o convés: o capitão, Alice e a guardiã do Codex */
function conves(c) {
  const g = c.g, face = Math.PI;
  const J = c.put('jackward', 0, 10.2, face), A = c.put('alice', -1.9, 9.9, face - .2), M = c.put('mona', 1.9, 9.9, face + .2, { pose: L3A_POSES.still });
  const aura = c.add(new Aura(g.scene).on(M.fig)); c.add({ update: dt => aura.step(dt), dispose: () => aura.dispose() });
  for (const [id, x, z] of [['shinkai', -2.2, 7.8], ['mikhail', 0, 7.2], ['thomas', 2.2, 7.8]]) { const a = c.put(id, x, z, 0, { calm: 1 }); veste(a.fig, id); }
  return [
    told('O navio voador do capitão Jack Ward vira o transporte do grupo.', shot(5.6, 4.4, -2.5, -.5, 2.0, 10, 52), { dur: 4.5 }),
    say('Jack Ward', 'Todos a bordo. Daqui pra frente, vocês andam no meu navio.', shot(1.2, 1.9, 7.4, 0, 1.45, 10.2, 40)),
    told('A bordo estão Alice e Mona Aristmongard, guardiã de um Codex.', shot(.3, 1.9, 6.2, 0, 1.3, 10.0, 48)),
    told('Mais tarde, o grupo cai numa caverna, e a água amortece a queda.', shot(-4.8, 3.0, 2.0, 1.0, 1.0, 10, 56), { dur: 4.5 }),
  ];
}
export class Conves extends Cena {
  dispose() { super.dispose(); despe(this.g); }
}

// ================================================================================================================ a flauta
/** as duas mãos sobem para o rosto: a flauta fica atravessada na boca do elmo */
const SOPRO = { two: 0, hang: 0, arm: 1, h: [0, .90, 0], hr: [0, -8, 0], s: [2, -6, 0], hd: [6, 10, 0], R: [-.30, 1.34, .24], L: [-.04, 1.37, .30], Rp: [-1, -.9, -.2], Lp: [1, -1.2, .1] };
const flautaClip = clip(BS, [K(0, {}), K(.55, SOPRO), K(4.1, SOPRO), K(4.7, BS)], { blend: .1 });
const yieldClip = clip(BS, [K(0, { s: [-14, 0, 0], hd: [-12, 0, 0] }), K(.4, { h: [0, .70, -.08], s: [20, 0, 0], hd: [18, 0, 0] }), K(1.4, { h: [0, .86, 0], s: [6, 0, 0], hd: [0, 0, 0] }), K(2.2, AT_EASE), K(9, AT_EASE)], { blend: .06 });

/** uma flecha de energia: a mesma alça de fx.wave() (set, end), para poder ser aparada e voltar */
let ARROW = null;
const arrowGeo = () => ARROW ||= [new THREE.CylinderGeometry(.022, .008, 1.25, 6).rotateX(Math.PI / 2), new THREE.ConeGeometry(.085, .42, 4).rotateX(Math.PI / 2).translate(0, 0, .80), new THREE.CylinderGeometry(.075, .0, 1.5, 6).rotateX(Math.PI / 2).translate(0, 0, -.55)];
function arrow(g, big) {
  const m = new THREE.Group(), core = new THREE.MeshBasicMaterial({ color: '#ffffff' }), halo = new THREE.MeshBasicMaterial({ color: '#7fa8ff', transparent: true, opacity: .5, depthWrite: false, ...LIT_ADD });
  arrowGeo().forEach((geo, i) => { const q = new THREE.Mesh(geo, i < 2 ? core : halo); q.frustumCulled = false; m.add(q); }); m.rotation.order = 'YXZ'; m.scale.setScalar(big ? 1.5 : 1); g.scene.add(m);
  return { set: (p, yaw, k, back) => { m.position.copy(p); m.rotation.y = yaw; m.scale.setScalar(Math.max(.01, k) * (big ? 1.5 : 1)); if (back) halo.color.set(back.a); }, end: () => { if (!m.parent) return; g.scene.remove(m); core.dispose(); halo.dispose(); } };
}
/** uma flecha sai da mão */
const shoot = (hand, big) => (B, g) => {
  const d = yawDir(B.yaw), p = B.rig.world('ha' + hand).addScaledVector(d, .35), w = arrow(g, big);
  g.audio.zap(.45); g.fx.ring(B.pal.a, p, .08, big ? 1.1 : .7, .18, { up: true, face: d, w: .2 }); lights.flash(p, '#9cc0ff', big ? 7 : 4, .18, .9);
  g.wave(p, B.yaw, big ? 20 : 17, !!big, { make: () => w, y: p.y, dmg: big ? 16 : 10, turn: big ? .3 : .6 });
};
const summon = (B, g) => g.task?.summon?.();

// ---- os golpes: os tempos casam com bossClips (punhos, chutes), que batem nas pernas e nos ombros ----
const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a }), p = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 };
const ATTACKS = {
  jab3: { hits: [p(.5, 10, { hand: 'L' }), p(1.06, 12), p(1.83, 17, { ...fin, foot: 1, s: arc(3.1, 100) })], moves: [[.18, .5, 1.75, 9], [.75, 1.06, 1.75, 9], [1.4, 1.83, 1.8, 9]], range: [0, 6], w: [3, 2.4] },
  kick2: { hits: [p(.54, 12, { foot: 1, s: arc(3.3, 90) }), p(1.22, 16, { ...fin, foot: 1, s: arc(3.4, 140) })], moves: [[.2, .54, 2.0, 10], [.8, 1.22, 2.0, 10]], range: [0, 6], w: [2.6, 2] },
  flurry: { hits: [p(.64, 8), p(.88, 8, { hand: 'L' }), p(1.12, 8), p(1.36, 8, { hand: 'L' }), p(2.12, 20, { ...fin, s: arc(3.2, 90) })], moves: [[.3, .64, 1.75, 10], [.7, .88, 1.75, 6], [.95, 1.12, 1.75, 6], [1.2, 1.36, 1.75, 6], [1.75, 2.12, 1.75, 8]], range: [0, 7], w: [0, 2.6] },
  lunge: { hits: [p(.88, 18, { ...fin, s: arc(3.2, 60) })], moves: [[.66, .88, 1.8, 60]], range: [4.5, 30], w: [2, 2], dash: 1 },
  arrows: { hits: [], cues: [[.54, shoot('R')], [.94, shoot('L')], [1.5, shoot('R', 1)]], range: [4, 30], w: [2.6, 2.2] },
  flauta: { hits: [], cues: [[.6, summon]], range: [0, 30], w: [0, 0] },
};

/** ele só toca a flauta de novo quando a besta já voltou para o fundo */
const PLAYER_2 = { start(id) { if (id === 'flauta' && !this.g.task?.quiet) id = 'arrows'; return Object.getPrototypeOf(this).start.call(this, id); } };

/** a besta: quanto dura cada tempo e o que o raio faz */
const BEAST = { emerge: 3.6, beam: 4.9, sink: 2.4, dmg: 14, every: .55, r: 1.7, track: 6.5, hold: 3.4, choke: 130, from: BESTA[1], deep: -30 };

export class Duelo {
  constructor(g, leg) { this.g = g; this.leg = leg; this.B = g.boss; this.t = 0; this.done = {}; this.in_ = true; this.short = !!g.walked.has('cinzeiro_caverna'); this.end = null; this.beast = null; this.stage_ = 'off'; this.bt = 0; this.reveal = 0; this.shown = false; this.label = 'Flauta Oceano Cinza'; this.k = 0; this.state = 'quiet'; this.voice = 9; this.cool = 0; this.poke = 0; }
  get entering() { return this.in_; }
  get staged() { return this.in_ || !!this.end || this.reveal > 0; }
  get hush() { return this.in_ || !!this.end; }
  get idle() { return this.in_ || !!this.end || this.B.phase < 1; }
  get quiet() { return this.stage_ === 'off'; }
  get text() { return { off: 'Calada', emerge: 'Tocando', beam: 'A besta responde', sink: 'Calando' }[this.stage_]; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  key() { }
  build() {
    const g = this.g, P = g.player; this.built = 1; veste(P.fig, P.id);
    this.beast = L3_GRANDES.bestaflauta(); const c = this.beast; c.rig.pos.set(BESTA[0], BEAST.deep, BESTA[2]); c.rig.yaw = 0; c.state = 'buried'; c.update(1); g.scene.add(c.group); g.compile(c.group); c.group.visible = false;
    this.flute = flauta(); g.scene.add(this.flute.group); this.flute.group.visible = false; this.beamAt = V(0, 0, -8); g.arena.acender?.(-1);
  }
  /** a flauta toca: a água se agita e a besta começa a subir */
  summon() {
    const g = this.g, c = this.beast; if (!c || this.stage_ !== 'off') return; this.stage_ = 'emerge'; this.bt = 0; this.poke = 0; this.k = 0; this.state = 'chant';
    c.group.visible = true; c.state = 'idle'; c.rig.pos.y = BEAST.from; c.act = { id: 'emerge', t: 0 };
    this.flute.group.visible = true; this.flute.naBoca(this.B.fig).sangue(g.scene); this.flutePlays = true;
    g.audio.tone(392, 370, 2.6, .18, 'sine', { a: .3, wet: .9 }); g.audio.tone(466, 440, 2.6, .10, 'triangle', { a: .5, wet: .9 }); g.audio.noise(3, .35, 90, 260, { Q: 1, a: 1 }); g.shake(.4);
    const U = g.arena.agua; if (U) U.agita.value = 1;
    if (!this.shown) { this.shown = true; this.reveal = 3.6; g.player.inv = Math.max(g.player.inv, 3.8); g.hud.talk('', 'Ele sopra a flauta. No fundo do lago, alguma coisa muito grande se levanta.'); this.said = 3.4; }
  }
  /** guarda a flauta */
  mute() { if (!this.flutePlays) return; this.flutePlays = false; this.flute.apagar(); this.flute.group.visible = false; }
  sink() { const c = this.beast; if (!c || this.stage_ === 'off' || this.stage_ === 'sink') return; this.stage_ = 'sink'; this.bt = 0; this.sunk = c.rig.pos.y; c.act = null; this.state = 'quiet'; const U = this.g.arena.agua; if (U) U.agita.value = .5; }
  /** um golpe pesado, ou vários, enquanto ele sopra: a flauta cala e a besta desiste */
  hit(d, heavy) {
    const B = this.B, g = this.g; if (!d || g.over || !this.flutePlays || B.aid !== 'flauta' || B.st !== 'attack') return; this.poke += d; if (!heavy && this.poke < BEAST.choke) return;
    this.mute(); this.sink(); B.set('recoil', 'recoil'); B.vel.copy(yawDir(B.yaw)).multiplyScalar(-5); g.hud.hint('A flauta calou'); g.audio.glass(.9); g.fx.sparks(B.rig.world('head'), '#3fe0ac', 30, 9); g.shake(.35); g.hitstop(.07);
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = this.B, P = g.player; this.t += dt; if (this.end || g.over) return; if (this.in_) return this.enter();
    if (this.said > 0 && (this.said -= dt) <= 0) g.hud.talk();
    if (this.reveal > 0) this.reveal -= dt;
    // as vozes das memórias alheias: um cristal por vez acende
    if ((this.voice -= dt) <= 0) { this.voice = rand(11, 16); const i = Math.random() * 6 | 0; g.arena.acender?.(i); this.lit = 3.2; g.audio.tone(220 + i * 46, 200 + i * 40, 2.2, .06, 'sine', { a: .7, wet: 1 }); }
    if (this.lit > 0 && (this.lit -= dt) <= 0) g.arena.acender?.(-1);
    // a flauta sai da boca quando o sopro acaba ou é interrompido
    if (this.flutePlays && (B.st !== 'attack' || B.aid !== 'flauta' || B.at > 4.3)) { const cut = !(B.st === 'attack' && B.aid === 'flauta') && this.stage_ === 'emerge' && this.bt < 2.4; this.mute(); if (cut) this.sink(); }
    this.monster(dt);
  }
  monster(dt) {
    const g = this.g, c = this.beast, P = g.player; if (!c || this.stage_ === 'off') return; this.bt += dt;
    if (this.stage_ === 'emerge') {
      c.act.t = this.bt; this.k = clamp(this.bt / BEAST.emerge) * .4;
      if (this.bt >= BEAST.emerge) { this.stage_ = 'beam'; this.bt = 0; c.act = { id: 'beam', t: 0 }; c.aim = this.beamAt.set(P.pos.x, 0, P.pos.z - 7); g.audio.roar(); g.shake(.5); }
    } else if (this.stage_ === 'beam') {
      c.act.t = this.bt; this.k = .4 + clamp(this.bt / BEAST.hold) * .6;
      // o raio anda atrás de Thomas, mais devagar que a corrida dele
      const to = V(P.pos.x - this.beamAt.x, 0, P.pos.z - this.beamAt.z), L = to.length(), v = (c.beamK > .1 ? BEAST.track : 16) * dt; if (L > .01) this.beamAt.addScaledVector(to, Math.min(1, v / L));
      if (c.beamK > .4) {
        g.clarao(null, .15); g.shake(dt * 1.2); const h = c.hitPoint;
        if ((this.burn_ = (this.burn_ || 0) - dt) <= 0) { this.burn_ = .12; g.fx.crack(V(h.x, .02, h.z), 1.1, 1.6, AZUL); g.fx.sparks(V(h.x, .25, h.z), '#9fe4ff', 14, 9, { dir: V(0, 1, 0) }); g.fx.puff(V(h.x, .2, h.z), '#9aa8c4', 4, 1.2, 2.4, .5); lights.flash(V(h.x, .6, h.z), AZUL, 10, .2, 1.4); g.audio.noise(.16, .3, 900, 200, { Q: 1 }); }
        this.cool -= dt; if (this.cool <= 0 && Math.hypot(P.pos.x - h.x, P.pos.z - h.z) < BEAST.r && P.inv <= 0 && !g.over) { this.cool = BEAST.every; P.takeHit({ dmg: BEAST.dmg, kind: 'r', heavy: 1, src: V(h.x, 0, h.z - 2) }); }
      }
      if (this.bt >= BEAST.beam) this.sink();
    } else {
      const u = clamp(this.bt / BEAST.sink); c.rig.pos.y = lerp(this.sunk, BEAST.deep, u * u); this.k = 1 - u;
      if (u >= 1) { this.stage_ = 'off'; this.k = 0; c.group.visible = false; c.state = 'buried'; const U = g.arena.agua; if (U) U.agita.value = 0; }
    }
  }
  enter() {
    const g = this.g, B = this.B, P = g.player, q = this.short ? .25 : 1; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -5); B.yaw = 0; B.seize('scene'); B.gone = false; B.inv = true; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
    this.once('a', .4 * q, () => { g.hud.talk('', 'Uma caverna de memórias alheias: vozes, e um cristal de cada cor.'); g.arena.acender?.(3); });
    this.once('b', 4.4 * q, () => { g.hud.talk('Thomas', 'Essas vozes não são minhas.'); g.arena.acender?.(4); });
    this.once('c', 7.6 * q, () => { g.hud.talk('', 'Outro Trovão Branco o espera, preto e branco, de capacete. Aquilo não parece uma armadura de verdade.'); g.arena.acender?.(-1); });
    this.once('go', 12.4 * q, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; this.t = 0; g.walked.add('cinzeiro_caverna'); g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); g.input.flush(); }
  resume() { this.in_ = false; this.shown = false; }
  won() {
    const g = this.g; if (g.over) return; this.end = { t: 0, at: null }; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.hud.cine(true); g.hud.talk(); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); this.reveal = 0; this.mute(); this.sink(); g.arena.acender?.(-1);
  }
  /** vencido, ele não morre: some, e fica a pedra verde apontando para o corpo */
  frame(dt) {
    const g = this.g, B = this.B, E = this.end; E.t += dt; this.monster(dt);
    this.once('e1', 1.2, () => g.hud.talk('Trovão Branco', 'Eu nunca vou perecer.'), E.t);
    this.once('e2', 4.0, () => { g.hud.talk(); E.at = B.pos.clone().setY(0); B.leave(); this.stone = pedra(); this.stone.group.position.copy(E.at).setY(.07); g.scene.add(this.stone.group); this.stone.apontar(E.at.clone().add(V(-6, .07, -14)), g.scene); }, E.t);
    this.once('e3', 5.4, () => g.hud.talk('', 'No lugar dele fica uma pedra verde. Ela vibra, sempre apontando para o mesmo lado: para o corpo.'), E.t);
    this.once('e4', 10.0, () => g.hud.talk('Thomas', 'Então ele ainda está em algum lugar.'), E.t);
    this.once('e5', 13.2, () => { g.hud.talk(); g.hud.dark(true); }, E.t);
    return E.t > 14;
  }
  next() { return null; }
  card() { return { title: 'A pedra verde', line: 'O segundo Trovão Branco não morreu. As armaduras de Pedra Primeva ficam no equipamento dos três, e o navio do Jack Ward parte para o Templo dos Deuses.', rank: 1 }; }
  cam() {
    const g = this.g, B = this.B, t = this.t;
    if (this.end) {
      const E = this.end; if (!E.at) { const P = g.player, d = V(B.pos.x - P.pos.x, 0, B.pos.z - P.pos.z).normalize(); return { pos: V(B.pos.x + d.z * 3.4 - d.x * 1.4, 1.6, B.pos.z - d.x * 3.4 - d.z * 1.4), look: V(B.pos.x, 1.15, B.pos.z), fov: 44, kp: 3 }; }
      const u = smooth(4.0, 9, E.t); return { pos: V(E.at.x + lerp(1.6, .7, u), lerp(1.5, .62, u), E.at.z + lerp(2.4, .95, u)), look: V(E.at.x, .08, E.at.z), fov: 40, kp: 2 };
    }
    if (this.in_) { if (this.short || t > 7.6) return { pos: V(1.6, 1.6, .2), look: V(0, 1.3, -5), fov: 44, kp: t < .1 ? 300 : 2.2 }; return { pos: V(-3.0 + t * .3, 2.6, 9.5 - t * .4), look: V(0, 1.8, -8), fov: 58, kp: t < .1 ? 300 : 3 }; }
    if (this.reveal > 0) return { pos: V(3.5, 2.0, 8.5), look: V(BESTA[0], 10.5, BESTA[2]), fov: 68, kp: 3 };
    return null;
  }
  render(dt) {
    const g = this.g, c = this.beast; if (!this.built) return;
    if (g.over && g.over !== 'exit' && this.stage_ !== 'off') { this.mute(); this.sink(); this.monster(dt); }
    if (c?.group.visible) { c.update(dt); c.fx(dt, g.cam); }
    this.flute?.update(dt); this.stone?.update(dt);
  }
  dispose() {
    const g = this.g; this.beast?.group.removeFromParent(); this.beast?.dispose(); this.flute?.dispose(); this.stone?.dispose(); this.beast = this.flute = this.stone = null; this.built = 0; this.flutePlays = false; despe(g);
    g.arena.acender?.(-1); if (g.arena.agua) g.arena.agua.agita.value = 0; g.hud.talk(); g.hud.cine(false); g.hud.dark(false); g.cine = false; this.B.gone = false;
  }
}

// ================================================================================================================ as entradas
/** quem segura o lugar do chefe nas cenas: não aparece */
const stand = (arena, o = {}) => ({ battle: 1, part: 1, name: 'Trovão Branco', fig: 'trovao2', attacks: {}, clips: bossClips, stance: BS, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena, title: 'Cinzeiro dos Arautos', vs: '#3a1418', phases: [['', '']], win: ['', ''], lose: ['As cinzas cobrem tudo', ['']], ...o });
export const CINZEIRO = {
  cinzeiro: stand('cinzeiroArautos', { task: Cinzas, cold: 1, solo: 1, then: ['trovao', 'trovao2', 'jackward', 'mona', 'alice', 'shinkai', 'mikhail'], legs: ['navioVoador', 'cavernaMemorias'] }),
  trovao2: {
    battle: 1, solo: 1, task: Duelo, own: PLAYER_2, attacks: ATTACKS, clips: { ...bossClips, arrows: bossClips.volley, flauta: flautaClip, yield: yieldClip }, stance: BS, spared: 1, style: { freq: 1.4, stride: .38, lean: 9 },
    tune: { phaseHp: [3100, 3300], postureDecay: 2.4, strikePosture: .44, rate: [1.02, 1.1], gap: [[.6, 1.0], [.45, .8]], tell: .46, brokenFor: 3.6 },
    opener: [['arrows'], ['flauta']], special: 'flauta', fallback: 'lunge', counter: ['kick2', 'flurry'], aura: [.5, .6, .9], warm: '#dfe8ff', eye: 1.75, arena: 'cavernaMemorias',
    title: 'O segundo Trovão Branco', vs: '#1c2a4a', phases: [['Caverna das memórias', 'Flechas e golpes'], ['Ele tira a flauta', 'Oceano Cinza']], win: ['', ''],
    lose: ['As memórias ficam na caverna', ['As flechas podem ser aparadas: elas voltam para quem atirou. De perto, ele bate em sequência; o último golpe aparado o deixa aberto.', 'Enquanto ele sopra a flauta, um golpe pesado o cala. Se a besta já subiu, corra de lado: o raio vem atrás, mas é mais lento que você.']],
  },
};
