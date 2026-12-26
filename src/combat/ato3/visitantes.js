// Ato III, capítulo 3.6 "Os visitantes", em duas partes (entradas 'visitantes' e 'visitantes2' do seletor). As entradas de BOSSES
// (bosses.js pega VISITANTES) e as tarefas que as ligam. Cada trecho é um Game.shift(): uma luta perdida recomeça de onde foi perdida.
//   Parte 1
//     Chegada    cena ao pé da torre do sino: Musashi, Dean, Harry e Barone; os lançadores de fio
//     Escalada   a subida da torre no fio, um anel por viga (errar custa fôlego e um pouco de vida)
//     Reuniao    cena no campanário: o Renascimento de Vínculo e quem chega com ele
//     Mar        o Monstro do Oceano: a luta é no dorso dele; as seis escamas de exaustão primeiro, a carne depois
//     Poco       cena no poço assombrado
//     Obscura    o Cavaleiro da Vingança, corrente e fogo, na floresta Obscura
//     Dojo       cena no dojo do velho Yamaji (fecha a parte 1)
//   Parte 2 (só Mikhail e Thomas: o Shinkai é possuído)
//     Velorio    cena na funerária da Freya: a faxina, os corvos, o fantasma que arrasta Mikhail
//     Tumulo     cena no cemitério: a Dark Aura e o túmulo errado
//     Snape      D. Maximillian Snape solto, com as espadas flutuantes
//     Deuses     cena: o velho caça-deuses
//     Possesso   o Shinkai possuído (termina sem zerar a vida dele)
//     Cerco      cena: os selos, The One na funerária, Gadreel, Zack de Alighieri
//     Azazel     o primeiro encontro: ele desvia de tudo e some numa explosão. Não se vence; dura o quanto ele quiser
//     Partida    cena: Harry rompe, Dean vai atrás, Alice some (fecha a parte 2)
import * as THREE from 'three'; import { V, clamp, damp, lerp, rand, pick, smooth, turnTo, yawDir, wrap, TAU } from '../../core/math.js';
import { Cena } from '../ato1/pecado.js'; import { Beat } from '../cataclysm.js'; import { spot } from '../guardian.js'; import { AZAZEL_ATTACKS } from '../azazel.js'; import { arc, fin, h as p, red, stills, still } from '../hunts/kit.js';
import { bossClips, BS } from '../../anim/bossClips.js'; import { azazelClips, AS } from '../../anim/azazelClips.js'; import { clip, NEUTRAL } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { AT_EASE } from '../../anim/l1Poses.js';
import { PAL, lights } from '../../vfx/vfx.js'; import { TUNE } from '../tuning.js';
import { dress } from '../../characters/roster.js';
import { L3_GRANDES } from '../../characters/l3/grandes.js'; import { l3dFighter, dressL3d, L3D_CREATURES, L3D_POSES } from '../../characters/l3/d.js';
import { lancadores, cubo, mapa } from '../../characters/ato3/index.js';

const PALETA = (a, b, hot = '#ffffff', style = 0) => ({ a, b, hot, style });
Object.assign(PAL, {
  visitantes: PALETA('#c8d4ff', '#141824'), visitantes2: PALETA('#c8d4ff', '#141824'), monstrooceano: PALETA('#46b0a0', '#0a1c1c', '#d8fff4', 2), vinganca: PALETA('#ff7a20', '#2a0a02', '#ffe0a8', 1), maximillian: PALETA('#a8b8d8', '#141828', '#eef2ff', 2), shinkaipossuido: PALETA('#8a3ae0', '#0a0410', '#ff6a78', 2), azazelcova: PALETA('#e01830', '#160306', '#ffc0c8', 2),
});

// ================================================================================================================ o que todas as cenas usam
const shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);
/** a câmera de frente para quem fala, onde ele estiver agora */
const vis = (a, d = 2.3, fov = 38) => () => { const q = V(a.pos.x, 0, a.pos.z), f = yawDir(a.yaw); return { pos: q.clone().addScaledVector(f, d).add(V(f.z * .35, 1.62, -f.x * .35)), look: q.setY(1.42), fov }; };
/** os heróis na cena: o que o jogador controla anda no lugar dele, os outros são atores. at: { id: [x, z, yaw] } */
const trio = (c, at) => Object.fromEntries(Object.entries(at).map(([id, [x, z, yaw]]) => [id, c.put(id, x, z, yaw, { calm: 1 })]));
/** faz um ator andar até um ponto durante a fala */
const goes = (a, to, speed = 1.6) => dt => { const d = V(to.x - a.pos.x, 0, to.z - a.pos.z), L = d.length(); if (L > .05) a.pos.addScaledVector(d, Math.min(1, speed * dt / L)); };

/** uma cena: o cartão do fim vem da etapa que fecha cada parte */
class Trecho extends Cena {
  card() { return this.leg.card || super.card(); }
}
/** uma cena que fecha o trecho no próprio roteiro (sem ninguém a vencer depois) */
const cena = (arena, script, to, o = {}) => ({ boss: o.boss || 'visitantes', arena, task: o.task || Trecho, script, to, last: 1, ...o });

// ================================================================================================================ parte 1: as cenas
function chegada(c) {
  const g = c.g, face = Math.PI;
  const h = trio(c, { shinkai: [-1.6, 2.2, face], mikhail: [0, 1.6, face], thomas: [1.6, 2.2, face] });
  const M = c.put('musashi', -2.4, -2.0, 0), D = c.put('dean', -.8, -2.4, 0), H = c.put('harry', .8, -2.4, 0), B = c.put('barone', 2.4, -2.0, 0), A = c.put('andromeda', 3.2, 1.4, face - .2);
  const L = lancadores().vestir(H.fig); L.addTo(g.scene); c.add({ update: dt => L.update(dt), dispose: () => L.dispose() });
  const alvo = () => (g.arena.ganchos?.[1] || V(-3, 7, -18)).clone();
  return [
    told('Na cidade do regime, quatro visitantes chegam na virada do ano: Musashi, Dean, Harry e Barone.', shot(3.4, 2.0, 6.2, -.3, 1.5, -2, 50), { dur: 5 }),
    say('Harry', 'Trouxe os lançadores de fio. Funcionam com sangue, então não gastem à toa.', vis(H)),
    told('Thomas e Andrômeda olham para a torre do sino, no fim da praça.', shot(-1.0, 1.5, 6.0, 0, 8, -18, 62), { dur: 4.5 }),
    say('Thomas', 'Dá para chegar lá em cima com isso?', vis(h.thomas)),
    say('Harry', 'Dá. Jogue o fio, sinta esticar e solte o peso.', vis(H), { on: () => { L.disparar(g.scene, 'R', alvo()); g.audio.noise(.3, .3, 2000, 600, { Q: 3 }); } }),
  ];
}
export class Chegada extends Trecho {
  constructor(g, leg) { super(g, leg?.script ? leg : { script: chegada, to: ESCALADA() }); }
}

const REUNIAO = () => cena('torreSinoAlto', reuniao, MAR(), { task: Trecho });
function reuniao(c) {
  const face = Math.PI;
  const h = trio(c, { shinkai: [-1.5, 3.0, face], mikhail: [0, 2.4, face], thomas: [1.5, 3.0, face] });
  const H = c.put('harry', 3.4, 2.4, face - .5);
  const who = [['hayasaka', -2.6, -1.8], ['jiraiya', -1.2, -2.4], ['sakura', .2, -2.6], ['tsukasa', 1.6, -2.4], ['mikella', 2.9, -1.8], ['toba', -4.4, -.4], ['tobab', -4.9, 1.2], ['tobac', 4.6, -.4]];
  const novos = who.map(([id, x, z]) => c.put(id, x, z, 0, { hidden: 1 }));
  const chegam = () => { c.g.audio.bell(); for (const a of novos) { a.hidden = false; c.g.fx.puff(a.pos.clone().setY(1), '#3a3a58', 8, 1, 1.4, .5); } };
  return [
    told('Lá em cima, junto do sino, há um Renascimento de Vínculo.', shot(4.2, 3.0, 5.0, 0, 1.6, 0, 56), { on: () => { c.g.arena.tocar?.(.8); c.g.audio.bell(); }, dur: 4.2 }),
    told('Chegam Hayasaka, Jiraiya, Sakura, Tsukasa, Mikella e o grupo de Toba.', shot(.5, 2.4, 4.8, 0, 1.2, -2.2, 56), { on: chegam, dur: 5 }),
    say('Sakura', 'Chegamos tarde para a festa?', vis(novos[2])),
    say('Thomas', 'Na hora exata. O sino ainda nem parou.', vis(h.thomas)),
    told('De repente, o mar lá fora se levanta. Alguma coisa enorme está subindo.', shot(-4.0, 3.4, 3.0, 3, 3, -20, 62), { on: () => { c.g.audio.roar(); c.g.shake(.45); }, dur: 4.5 }),
  ];
}

const POCO = () => cena('pocoAssombrado', poco, OBSCURA(), { task: Trecho });
function poco(c) {
  const g = c.g, face = Math.PI;
  const h = trio(c, { shinkai: [-1.4, 4.6, face], mikhail: [0, 4.0, face], thomas: [1.4, 4.6, face] });
  return [
    told('De volta à terra, a neve começa a cobrir tudo. Uma cerca de ferro quebrada cerca um poço.', shot(5.0, 3.0, 7.4, 0, .8, -1, 54), { on: () => g.arena.assombrar?.(0), dur: 5.2 }),
    say('Shinkai', 'Esse poço está nos olhando.', vis(h.shinkai)),
    told('O fundo acende em vermelho.', shot(2.6, 2.8, 3.4, 0, .6, -2.5, 52), { on: () => { g.arena.assombrar?.(1); g.audio.tone(90, 50, 2.6, .25, 'sawtooth', { a: .4, wet: .9 }); g.shake(.3); }, dur: 3.6 }),
  ];
}

const DOJO = () => cena('dojoTatame', dojo, null, { task: Trecho, card: { title: 'O Punho do Dragão', line: 'O velho Yamaji ensinou o que sabe. A parte 2 começa na funerária da Freya.', rank: 1 } });
function dojo(c) {
  const face = Math.PI;
  const h = trio(c, { shinkai: [-1.8, 3.0, face], mikhail: [0, 2.6, face], thomas: [1.8, 3.0, face] });
  const Y = c.put('yamaji', 0, -2.2, 0); c.put('tom', -1.9, -2.6, .2); c.put('ada', 1.9, -2.6, -.2);
  return [
    told('No dojo do velho Yamaji é véspera de Natal de 1912. Tom e Ada estão com ele.', shot(5.2, 3.0, 5.2, -.4, 1.2, -1.2, 54), { dur: 5 }),
    say('Velho Yamaji', 'Vocês chegam na noite certa. Chão limpo, chá quente e um velho com tempo.', vis(Y)),
    say('Velho Yamaji', 'O que eu vou ensinar se chama Punho do Dragão. Se aprenderem, nenhum de vocês sai daqui o mesmo.', vis(Y, 2.9, 40)),
    say('Mikhail', 'Ensine.', vis(h.mikhail)),
    told('O grupo treina até a neve cobrir o pátio.', shot(-5.0, 3.4, 4.4, 1, 1, -1, 56), { dur: 4.2 }),
  ];
}

// ================================================================================================================ a escalada no fio
const ESCALADA = () => ({ boss: 'visitantes', arena: 'torreSino', task: Escalada, last: 1, to: REUNIAO(), retry: 'Tentar de novo a escalada' });
/** o herói pendurado: os dois braços no fio */
const PENDE = { ...NEUTRAL, h: [0, .92, 0], s: [-4, 0, 0], hd: [-20, 0, 0], R: [-.14, 1.96, .10], L: [.14, 1.96, .10], Rp: [-1, -.2, .2], Lp: [1, -.2, .2], hang: 0, RF: [-.12, .10, .02, 0, 30], LF: [.12, .02, -.04, 0, 40] };
const KEYS = ['light', 'heavy', 'dodge', 'parry'];
export class Escalada {
  constructor(g, leg) { this.g = g; this.leg = leg; this.i = 0; this.t = 0; this.wait = 1.4; this.beat = null; this.move = null; this.label = 'Torre do sino'; this.k = 0; this.state = 'held'; this.done = false; this.built = false; }
  get idle() { return false; } get staged() { return true; } get unarmed() { return true; } get solo() { return true; }
  get text() { return `${this.i} de ${this.N}`; }
  get N() { return this.g.arena.ganchos?.length || 8; }
  /** onde o herói fica pendurado sob a viga n (-1: no chão) */
  hang(n) { if (n < 0) return V(0, 0, -11); const q = this.g.arena.ganchos[n]; return V(q.x * .8, Math.max(0, q.y - 2.2), q.z + .9); }
  build() {
    const g = this.g, P = g.player; this.built = 1; g.boss.gone = true; g.boss.inv = true; g.boss.seize('scene'); g.boss.pos.set(0, 0, 20); g.cine = true; g.hud.cine(false); g.lock = false;
    this.at = this.hang(-1); P.pos.set(this.at.x, 0, this.at.z); P.yaw = Math.PI; this.line = lancadores().vestir(P.fig); this.line.addTo(g.scene); g.hud.phaseCard('Acerte o anel para puxar o fio', 'A torre do sino'); g.input.flush();
    const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); P.an.play(clip(P.an.cur, [K(0, {}), K(.35, PENDE), K(999, PENDE)], { blend: .1 }));
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, P = g.player; if (this.done) return; this.t += dt; P.vel.set(0, 0, 0); P.inv = 9;
    const at = this.at;
    if (this.move) { const m = this.move; m.t += dt; const u = clamp(m.t / m.T), e = smooth(0, 1, u); at.lerpVectors(m.a, m.b, e); at.z += Math.sin(u * Math.PI) * m.swing; if (u >= 1) { this.move = null; this.wait = .25; if (this.i >= this.N) return this.finish(); } }
    else if (this.beat) {
      const b = this.beat; b.t += dt; let hit = null; for (const k of KEYS) if (g.input.buffered(k, .1)) { g.input.consume(k); if (b.t > .12) hit = k === b.key && b.good; } if (hit === null && b.late) hit = false;
      if (hit !== null) { this.beat = null; g.hud.ink.hit(hit); hit ? this.pull() : this.slip(); }
    } else if ((this.wait -= dt) <= 0) { g.input.flush(); this.beat = new Beat(pick(KEYS), Math.max(.9, 1.3 - this.i * .05), 'wire' + this.i + ':' + Math.round(this.t * 10)); const q = g.arena.ganchos[this.i]; this.line.disparar(g.scene, this.i % 2 ? 'L' : 'R', q); g.audio.noise(.25, .25, 2400, 700, { Q: 3 }); }
    P.pos.set(at.x, 0, at.z); P.alt = at.y; P.valt = 0; P.yaw = Math.PI;
    this.line.update(dt);
  }
  pull() {
    const g = this.g; this.line.puxar(this.i % 2 ? 'L' : 'R'); this.move = { a: this.at.clone(), b: this.hang(this.i), t: 0, T: .6, swing: (this.i % 2 ? 1 : -1) * .9 }; this.i++; this.k = this.i / this.N; g.audio.tone(200 + this.i * 40, 520 + this.i * 40, .5, .14, 'triangle'); g.fx.dustRing(V(this.at.x, this.at.y, this.at.z), .8);
  }
  slip() {
    const g = this.g, P = g.player; this.line.recolher(); P.hp = Math.max(1, P.hp - 8); P.hpGhost = P.hp; g.audio.punch(); g.shake(.3); this.move = { a: this.at.clone(), b: this.hang(this.i - 1), t: 0, T: .4, swing: 0 }; this.move.a.y = Math.max(0, this.at.y - 1.1); g.hud.hint('O fio escapou', '#ff9b8a'); this.wait = .6;
  }
  finish() { const g = this.g; this.done = true; this.k = 1; this.beat = null; this.line.recolher(); g.over = 'exit'; g.endT = 0; g.audio.bell(); g.arena.tocar?.(1); g.hud.dark(true); }
  hit() { } won() { } frame() { this.line?.update(this.g.rdt); return this.g.endT > 1.6; }
  next() { return { ...this.leg.to }; }
  cam() { const at = this.at || V(0, 0, -11), k = at.y; return { pos: V(at.x * 1.15, k + 2.4, at.z + 8.6), look: V(at.x * .7, k + 2.2, at.z - 2), fov: 52, kp: this.t < .1 ? 300 : 3 }; }
  render() { }
  dispose() { const g = this.g; this.beat = null; this.line?.dispose(); this.line = null; g.player.alt = 0; g.player.an.stop(.1); g.hud.dark(false); g.hud.cine(false); g.cine = false; g.boss.gone = false; }
}

// ================================================================================================================ uma luta que leva a outra
/** vencida, o jogo não mostra a tela final: espera um pouco, escurece e passa para a etapa seguinte */
class Luta {
  constructor(g, leg) { this.g = g; this.leg = leg; this.B = g.boss; this.t = 0; this.et = 0; this.done = {}; this.built = false; this.label = ''; this.k = 0; this.state = 'held'; }
  get idle() { return false; } get hush() { return this.g.over === 'exit'; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  hit() { }
  won() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; this.et = 0; g.hud.cine(true); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); g.player.toMove(); g.player.inv = 99; this.fim?.(); }
  frame(dt) { this.et += dt; this.after?.(dt); this.once('dark', this.leave_ - 1.4, () => this.g.hud.dark(true), this.et); return this.et > this.leave_; }
  get leave_() { return 4.6; }
  next() { return { ...this.leg.to }; }
  dispose() { const g = this.g; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); g.cine = false; this.B.gone = false; }
}

// ================================================================================================================ o Monstro do Oceano
const MAR = () => ({ boss: 'monstrooceano', arena: 'marMonstro', task: Mar, to: POCO(), retry: 'Tentar de novo a partir do mar' });
/** onde o corpo fica: virado para o norte, o dorso (4,7 m acima da linha d'água) rente ao chão da luta */
const DORSO = { y: -4.7, z: -5, yaw: Math.PI }, ELIPSE = [6.2, 13.2], ESCAMA = 420, NUCA = [0, 8.5];
/** um ponto do corpo (x, z no modelo) no mundo */
const doCorpo = (x, z, o = V()) => o.set(-x, 0, DORSO.z - z);
const limite = (q, m = .6) => { const a = ELIPSE[0] - m * .5, b = ELIPSE[1] - m * .5, k = Math.hypot(q.x / a, q.z / b); if (k > 1) { q.x /= k; q.z /= k; } return q; };
export class Mar extends Luta {
  constructor(g, leg) { super(g, leg); this.in_ = true; this.label = 'Escamas de exaustão'; this.hp = null; this.nape = false; this.mira = V(); }
  get idle() { return this.in_; } get entering() { return this.in_; } get staged() { return this.in_ || this.g.over === 'exit'; } get hush() { return this.in_ || this.g.over === 'exit'; }
  get text() { const n = this.B.fig.exposed || 0; return this.nape ? 'A carne está exposta' : `${n} de 6 quebradas`; }
  build() {
    const g = this.g, F = this.B.fig; this.built = 1; this.hp = Array(6).fill(ESCAMA); F.state = 'submerged'; F.act = null; F.rig.pos.set(0, -.6, -52); F.rig.yaw = 0; /* de frente, na linha d'água */ F.update(1); this.B.anchorAt = doCorpo(...NUCA); this.B.gone = true; this.B.inv = true;
  }
  /** o corpo vai para baixo de quem luta, e o navio fica para trás */
  embarca() {
    const g = this.g, F = this.B.fig; g.arena.montar(limite); F.state = 'idle'; F.act = null; F.rig.pos.set(0, DORSO.y, DORSO.z); F.rig.yaw = DORSO.yaw; F.update(1); g.arenaR = 15; this.swapped = true; this.target(); this.B.pos.copy(this.mira);
  }
  /** quem leva os golpes: a escama inteira mais perto (com folga para não ficar pulando), depois a nuca */
  target() {
    const F = this.B.fig, P = this.g.player.pos; if (this.nape) return doCorpo(...NUCA, this.mira);
    let best = null, d = 1e9; for (let i = 0; i < 6; i++) { if (F.scales[i].broken) continue; const q = F.scales[i].pos(V()), k = Math.hypot(q.x - P.x, q.z - P.z) - (i === this.cur ? 2.2 : 0); if (k < d) { d = k; best = i; } }
    if (best === null) return this.mira; this.cur = best; const q = F.scales[best].pos(V()); return limite(this.mira.set(q.x, 0, q.z), 0);
  }
  /** golpes na escama; sem escama inteira, valem na carne */
  crack(d) {
    const g = this.g, F = this.B.fig, i = this.cur; if (this.nape || i === undefined || F.scales[i].broken) return; this.hp[i] -= d; g.fx.sparks(F.scales[i].pos(V()).setY(1), '#ffb060', 6, 6); F.flash('#ffd0a0', .12);
    if (this.hp[i] > 0) return; F.shatter(i); const q = F.scales[i].pos(V()).setY(.8); g.audio.glass(1); g.audio.boom(.8); g.fx.chunks(q, 14, 7); g.fx.puff(q, '#c8c4b8', 14, 1.4, 3, .7); g.shake(.55); g.hitstop(.1); g.hud.call('Escama quebrada', '#ffb060', 1); this.k = F.exposed / 6;
    if (F.exposed === 6) this.expose();
  }
  expose() {
    const g = this.g, B = this.B; this.nape = true; B.phase = 1; B.queue = ['mordida']; g.arena.setPhase?.(B.stage); g.hud.phaseCard(...B.C.phases[1]); g.audio.roar(); g.shake(.8); g.audio.music(B.stage + 1); this.label = 'Monstro do Oceano'; g.clearHazards(); B.recover(1);
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = this.B, P = g.player, F = B.fig; if (g.over) return; this.t += dt;
    if (this.in_) return this.enter();
    g.arenaR = 15; this.target(); B.anchorAt.copy(this.mira); this.k = this.nape ? 1 : F.exposed / 6;
  }
  enter() {
    const g = this.g, B = this.B, P = g.player, F = B.fig; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4); P.yaw = g.camYaw = Math.PI; B.seize('scene'); const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); });
    this.once('a', .4, () => g.hud.talk('', 'O mar se abre. Um colosso escamoso sobe à frente do que restou do navio.'));
    this.once('up', 1.6, () => { B.gone = false; F.state = 'idle'; this.breach = 0; g.audio.roar(); g.shake(.7); g.arena.rugir(1); });
    if (this.breach !== undefined && this.breach < 3.5) F.act = { id: 'breach', t: this.breach += g.rdt }; else if (this.breach !== undefined) F.act = null;
    this.once('b', 4.8, () => g.hud.talk('Thomas', 'Ele é grande o bastante para se andar em cima.'));
    this.once('dark', 7.4, () => { g.hud.talk(); g.hud.dark(true); });
    this.once('swap', 8.2, () => this.embarca());
    this.once('light', 8.6, () => { g.hud.dark(false); g.hud.talk('', 'O grupo salta para o dorso. Nas costas, seis escamas soltam vapor: enquanto inteiras, ele não sente nada.'); });
    this.once('go', 12.4, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.gone = false; B.inv = false; B.set('idle'); B.an.stop(.1); B.wait = 1.4; B.queue = [...B.C.opener[0]]; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }
  resume() { if (!this.built) this.build(); this.embarca(); this.in_ = false; }
  fim() { const g = this.g; g.shake(.9); g.audio.roar(); this.B.fig.act = null; g.arena.rugir(1); }
  after() { this.once('a', .8, () => this.g.hud.talk('', 'O monstro para de se debater, e o mar vai ficando quieto.'), this.et); }
  get leave_() { return 6; }
  cam() {
    const g = this.g, t = this.t;
    if (this.in_) { if (t >= 8.2) return { pos: V(4.6, 3.6, 12), look: V(0, .6, -6), fov: 54, kp: t < 8.4 ? 400 : 2 }; return { pos: V(5 - t * .5, 2.6, 9 - t * .2), look: V(0, 4.0, -30), fov: 62, kp: t < .1 ? 300 : 3 }; }
    if (g.over === 'exit') return { pos: V(8, 5.0, 12), look: V(0, 0, -12), fov: 58, kp: 2 };
    return null;
  }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.B.fig.fx(dt, this.g.cam); }
  dispose() { super.dispose(); const g = this.g; g.arena.montar?.(null); if (this.B.fig) { this.B.fig.act = null; this.B.fig.state = 'idle'; } }
}
/** o corpo não anda: o chefe é o ponto dele que se está batendo */
const COLOSSO = {
  step(dt) { Object.getPrototypeOf(this).step.call(this, dt); if (this.anchorAt) this.pos.copy(this.anchorAt); this.vel.set(0, 0, 0); this.airY = 0; },
  damage(d, post, o) { const T = this.g.task; if (T?.crack && !T.nape) { if (this.hittable) T.crack(d); return; } Object.getPrototypeOf(this).damage.call(this, d, 0, o); },
  react() { return false; }, hitPoint() { return this.pos.clone().setY(rand(.6, 1.3)); }, bulk() { return []; },
  yield() { const g = this.g; this.clearHaz(); g.clearHazards(); this.execReady = false; this.atk = null; this.inv = this.dead = true; this.set('yield', 'yield'); g.slow(.25, .9); g.impact(1, '#d8fff4', this.pos.clone().setY(2)); g.shake(.8); g.audio.break_(); g.onVictory(); },
  render(dt) {
    const F = this.fig, T = this.g.task; if (!T?.built) return;
    if (!T.in_) F.act = this.st === 'attack' && ACT_MAR[this.aid] ? { id: ACT_MAR[this.aid], t: this.at } : null;
    F.boss = null; F.update(dt); if (T.swapped) { F.group.position.y -= F.bones.root.position.y; F.group.updateMatrixWorld(true); }
    this.hpGhost = this.hpGhost > this.hp ? Math.max(this.hp, this.hpGhost - dt * 260) : this.hp;
  },
};
const ACT_MAR = { sacode: 'buck', cauda: 'tail', mordida: 'bite' };
/** golpes do monstro: o que cai no chão é o próprio perigo */
const sacode = (B, g) => { g.shockring(V(0, 0, -3), 11, 24); g.audio.boom(1); g.shake(.6); g.arena.rugir(.5); };
const cauda = (B, g) => { const P = g.player, q = P.pos.clone().addScaledVector(P.vel, .25), a = Math.atan2(q.x, q.z - 22); g.lane(q, a, 3.2, .95, 17); g.audio.swing(1); };
const mordida = (B, g) => { const P = g.player; spot(g, P.pos.clone().addScaledVector(P.vel, .3), { r: 3.0, delay: 1.0, dmg: 20, kind: 'rock', pal: PAL.monstrooceano }); g.audio.roar(); };
/** o vapor sai das bocas: pelas inteiras, um sopro; pelas quebradas, um jorro escuro */
const vapor = (B, g) => { const F = B.fig, broken = F.exposed === 6; for (let i = 0; i < 6; i++) { if (F.scales[i].broken !== broken) continue; const q = F.scales[i].pos(V()).setY(0); spot(g, limite(q, .2), { r: 1.9, delay: .9 + i * .08, dmg: 10, kind: 'black', pal: PAL.monstrooceano }); } };
const MAR_ATTACKS = {
  sacode: { hits: [], cues: [[1.3, sacode]], range: [0, 40], w: [2, 2.4] },
  cauda: { hits: [], cues: [[.45, cauda], [1.2, (B, g) => { if (B.phase) cauda(B, g); }]], range: [0, 40], w: [2.6, 2.4] },
  mordida: { hits: [], cues: [[.2, mordida]], range: [0, 40], w: [2.2, 3] },
  vapor: { hits: [], cues: [[.3, vapor]], range: [0, 40], w: [1.6, 1.8] },
};

// ================================================================================================================ o Cavaleiro da Vingança
const OBSCURA = () => ({ boss: 'vinganca', arena: 'florestaObscura', task: Obscura, to: DOJO(), retry: 'Tentar de novo a partir da floresta' });
const chama = (g, q, r, n = 16) => { g.fx.flames(q, r, n); lights.flash(q.clone().setY(1), '#ff7a20', 7, .5, 1.2); };
const fogo = (g, at, r, delay, dmg) => { const q = spot(g, at, { r, delay, dmg, kind: 'rock', pal: PAL.vinganca }); let t = 0; g.addHaz({ step: dt => { if ((t += dt) < delay) return true; chama(g, q, r); g.audio.noise(.6, .3, 900, 200, { Q: .8 }); return false; } }); };
const chicote = (B, g) => { g.task.extra?.list[1]?.chain.lash(g.player.pos.clone().setY(1.1)); g.audio.noise(.25, .3, 2600, 600, { Q: 4 }); };
/** a corrente risca o chão e o fogo sobe atrás dela */
const arrasto = (B, g) => { const P = g.player, q = P.pos.clone().addScaledVector(P.vel, .2), d = V(q.x - B.pos.x, 0, q.z - B.pos.z).normalize(); chicote(B, g); for (let i = 1; i <= 5; i++) fogo(g, B.pos.clone().addScaledVector(d, i * 2.0), 1.15, .55 + i * .12, 11); };
/** o tornado de fogo: um anel que abre e brasas em volta */
const tornado = (B, g) => { g.shockring(B.pos.clone(), 10, 14); chama(g, B.pos.clone(), 2.2, 40); g.audio.roar(); g.shake(.4); };
const brasas = (B, g) => { const P = g.player; for (let i = 0; i < 4; i++) fogo(g, P.pos.clone().add(V(rand(-3.4, 3.4), 0, rand(-3.4, 3.4))), 1.3, .9 + i * .22, 10); };
const cue = (t, f) => [t - .22, f];
const VINGANCA_ATTACKS = {
  chicote: { hits: [p(.5, 11, { s: arc(6.0, 34) }), p(1.06, 12, { s: arc(6.0, 34) }), p(1.83, 17, { ...fin, s: arc(6.2, 46) })], cues: [cue(.5, chicote), cue(1.06, chicote), cue(1.83, chicote)], range: [2.4, 6.6], w: [3, 2.6] },
  socos: { hits: [p(.64, 8), p(.88, 8, { hand: 'L' }), p(1.12, 8), p(1.36, 8, { hand: 'L' }), p(2.12, 19, { ...fin, s: arc(3.2, 90) })], moves: [[.3, .64, 1.75, 10], [.7, .88, 1.75, 6], [.95, 1.12, 1.75, 6], [1.2, 1.36, 1.75, 6], [1.75, 2.12, 1.75, 8]], range: [0, 3.6], w: [2.4, 2.4] },
  bote: { hits: [p(.88, 18, { ...fin, s: arc(3.2, 60) })], moves: [[.66, .88, 1.8, 60]], range: [4.5, 30], w: [2, 2], dash: 1 },
  arrasto: { hits: [], cues: [[.45, arrasto]], range: [3, 30], w: [2.4, 2.6] },
  brasas: { hits: [], cues: [[.4, brasas]], range: [0, 30], w: [1, 2] },
  tornado: { hits: [], cues: [[.6, tornado], [1.15, tornado]], range: [0, 30], w: [0, 2.4] },
};
const VC = { ...bossClips, chicote: bossClips.jab3, socos: bossClips.flurry, bote: bossClips.lunge, arrasto: bossClips.slam, brasas: bossClips.fan, tornado: bossClips.dial, yield: bossClips.die };
export class Obscura extends Luta {
  constructor(g, leg) { super(g, leg); this.in_ = true; }
  get idle() { return true; } get entering() { return this.in_; } get staged() { return this.in_; } get hush() { return this.in_ || this.g.over === 'exit'; }
  build() { this.built = 1; this.extra = dressL3d('vinganca', this.B.fig, this.g.scene); }
  step(dt) {
    if (!this.built) this.build(); const g = this.g; if (g.over) return; this.t += dt; if (this.in_) return this.enter();
  }
  enter() {
    const g = this.g, B = this.B, P = g.player; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -6); B.yaw = 0; B.seize('scene'); B.gone = true; B.inv = true; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); });
    this.once('a', .4, () => g.hud.talk('', 'O grupo acorda no meio da floresta Obscura. Sob a lua vermelha, uma corrente arrasta no chão.'));
    this.once('come', 3.2, () => { B.gone = false; const q = B.pos.clone(); chama(g, q, 2, 50); g.audio.roar(); g.shake(.5); g.hud.talk('', 'O Cavaleiro da Vingança.'); });
    this.once('go', 6.6, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.gone = B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; B.queue = [...B.C.opener[0]]; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }
  resume() { this.in_ = false; this.g.cine = false; this.B.gone = false; }
  after() { this.once('a', 1.0, () => this.g.hud.talk('Cavaleiro da Vingança', 'Não terminou.'), this.et); }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.extra.step(dt, this.g.cam); }
  cam() { if (!this.in_) return null; const t = this.t; return t < 3.2 ? { pos: V(3, 2.6, 8), look: V(0, 1.4, -6), fov: 52, kp: t < .1 ? 300 : 3 } : { pos: V(1.6, 1.3, -1.4), look: V(0, 1.6, -6), fov: 42, kp: 3 }; }
  dispose() { super.dispose(); this.extra?.dispose(); this.extra = null; this.built = 0; }
}

// ================================================================================================================ parte 2: as cenas
function velorio(c) {
  const g = c.g, face = Math.PI, pl = g.arena.poleiros || [V(-3, 2, -4), V(3, 2, -4), V(-4, 2, -2), V(4, 2, -2)];
  trio(c, { mikhail: [-.8, 2.4, face], thomas: [1.2, 2.8, face] });
  const F = c.put('freya', 0, -2.4, 0);
  ['corvo_monoculo', 'corvo_sino', 'corvo_pena', 'corvo_bico'].forEach((id, i) => { const k = L3D_CREATURES[id](), q = pl[i % pl.length]; k.rig.pos.copy(q); k.rig.yaw = Math.atan2(-q.x, -q.z); g.scene.add(k.group); c.add({ n: i, t: 0, update(dt) { this.t += dt; if ((this.t + this.n) % 4.3 < dt) k.caw?.(); k.update(dt); }, dispose: () => k.group.removeFromParent() }); });
  const G = L3D_CREATURES.fantasma(); G.rig.pos.set(4.5, 0, -1); G.rig.yaw = -1.6; G.group.visible = false; g.scene.add(G.group);
  const gh = { on: false, aim: null, update(dt) { if (!this.on) return; G.update(dt); }, dispose: () => G.dispose() }; c.add(gh);
  const M = c.actors.find(a => a.id === 'mikhail') || { pos: g.player.pos, get yaw() { return g.player.yaw; } };
  const volta = () => { gh.on = false; G.group.visible = false; g.fx.puff(G.rig.pos.clone().setY(1.2), '#2a5a60', 18, 1.4, 2.2, .6); g.audio.vanish(); };
  const arrasta = () => { gh.on = true; G.group.visible = true; G.rig.pos.set(M.pos.x + .9, 0, M.pos.z - .6); G.rig.yaw = -1.9; g.audio.tone(130, 70, 2.6, .2, 'sine', { a: .2, wet: 1 }); };
  return [
    told('Na funerária da Freya, a casa onde ela nasceu, de noite se faz faxina de caixões. De dia, treino.', shot(5.6, 3.6, 5.4, -.4, 1.4, -2, 54), { dur: 5.6 }),
    say('Freya', 'Caixão limpo até amanhecer. E não respondam aos corvos, que eles tomam gosto.', shot(.6, 1.65, .2, 0, 1.4, -2.4, 40)),
    say('Corvos', 'Faxina! Faxina! Esqueceram um canto!', shot(-.4, 1.7, .8, pl[0].x * .5, 2.0, pl[0].z, 52), { on: () => { g.audio.tone(720, 500, .25, .14, 'square'); g.audio.tone(640, 420, .3, .12, 'square'); } }),
    say('Thomas', 'São sempre quatro. E falam os quatro ao mesmo tempo.', shot(.2, 1.6, .7, 1.2, 1.4, 2.8, 40)),
    told('Um fantasma agarra Mikhail e o arrasta pelo salão.', shot(4.8, 2.4, 3.8, -.4, 1.0, 1.0, 50), { on: arrasta, tick: dt => { if (!gh.on) return; const d = dt * 1.1; M.pos.x += d; M.pos.z -= d * .7; G.rig.pos.set(M.pos.x + .9, 0, M.pos.z - .6); G.reach(V(M.pos.x, 1.0, M.pos.z)); }, dur: 3.8 }),
    say('Mikhail', 'Me solta. Agora.', vis(M)),
    told('Só com o grito dos quatro corvos o fantasma desiste.', shot(3.6, 2.2, 3.6, 1.2, 1.2, .8, 46), { on: volta }),
  ];
}
export class Velorio extends Trecho {
  constructor(g, leg) { super(g, leg?.script ? leg : { script: velorio, to: TUMULO() }); }
}

const TUMULO = () => cena('cemiterioVelas', tumulo, SNAPE(), { boss: 'visitantes2', task: Trecho });
function tumulo(c) {
  const g = c.g, face = Math.PI, caixao = g.arena.caixao || V(0, 0, -3);
  trio(c, { mikhail: [-1.0, 2.4, face], thomas: [1.2, 2.8, face] });
  const M = c.put('maximillian', caixao.x, caixao.z, 0, { hidden: 1 });
  return [
    told('No cemitério, a névoa é tanta que não se vê o portão. O trabalho é extrair Dark Aura dos caixões.', shot(5.0, 2.8, 6.0, 0, .8, -2, 52), { on: () => { g.arena.tampa?.(false, true); g.arena.velas?.(16); }, dur: 5.6 }),
    say('Mikhail', 'Este aqui está cercado de velas.', shot(.8, 1.6, .4, -1.0, 1.3, 2.4, 40)),
    told('O grupo abre o túmulo errado.', shot(3.0, 2.2, 1.6, caixao.x, .6, caixao.z, 46), { on: () => { g.arena.tampa?.(true); g.audio.noise(1.6, .3, 240, 60, { type: 'lowpass' }); g.shake(.4); }, dur: 3.6 }),
    told('Um homem se levanta erguendo espadas que flutuam sozinhas: D. Maximillian Snape.', shot(1.6, 1.7, 1.2, caixao.x, 1.5, caixao.z, 40), { on: () => { M.hidden = false; g.fx.puff(M.pos.clone().setY(1), '#1a1a28', 20, 1.6, 2.4, .8); g.audio.roar(); g.arena.velas?.(0); }, dur: 4.5 }),
  ];
}

const DEUSES = () => cena('cemiterioVelas', deuses, POSSESSO(), { boss: 'visitantes2', task: Trecho });
function deuses(c) {
  const g = c.g, face = Math.PI;
  trio(c, { mikhail: [-1.0, 2.4, face], thomas: [1.2, 2.8, face] });
  const O = c.put('cacadeuses', 4.4, -2.0, -1.2, { hidden: 1 });
  const tiro = () => { O.hidden = false; const q = O.pos.clone().setY(1.4), d = V(-Math.sin(.9), 0, .3).normalize(); g.fx.ring('#ffd27a', q, .05, 1.0, .18, { up: true, face: d, w: .3 }); g.fx.sparks(q, '#ffd27a', 30, 12, { dir: d, life: .3 }); lights.flash(q, '#ffd27a', 12, .25, 1.6); g.audio.boom(1); g.audio.noise(.6, .4, 3000, 200, { Q: .7 }); g.shake(.5); };
  return [
    told('Um velho de barba grisalha, que caça deuses, atira com o que parece ser o Colt.', shot(2.4, 1.7, .8, 4.4, 1.4, -2.0, 40), { on: tiro, dur: 4.6 }),
    say('Thomas', 'Aquilo era o Colt?', shot(.2, 1.6, .7, 1.2, 1.4, 2.8, 40)),
    told('Ele vai embora na névoa sem dizer quem é.', shot(5.6, 2.2, 3.0, 4.4, 1.2, -3.5, 52), { tick: goes(O, V(4.8, 0, -9), 1.6), dur: 3.8 }),
    told('De volta à funerária, alguma coisa está muito errada com Shinkai.', shot(1.0, 1.8, 4.4, 0, 1.2, -1, 50), { dur: 4.6 }),
  ];
}

const CERCO = () => cena('funerariaSalao', cerco, AZAZEL_(), { boss: 'visitantes2', task: Cerco });
function cerco(c) {
  const g = c.g, face = Math.PI;
  trio(c, { mikhail: [-1.6, 2.8, face], thomas: [1.0, 3.2, face] });
  const S = c.put('shinkaipossuido', -4.6, -3.6, .7, { pose: L3D_POSES.bound }), extra = dressL3d('shinkaipossuido', S.fig, g.scene), chains = extra.list[2];
  chains.anchor([V(-4.6, 3.2, -6.4), V(-7.4, 3.2, -3.6), V(-5.0, .3, -5.8), V(-6.6, .3, -4.2)]); c.add({ update: dt => extra.step(dt, g.cam), dispose: () => extra.dispose() });
  const A = c.put('alice', 2.8, .2, face - .6), G = c.put('gadreelaliado', -2.6, 0, face + .7);
  const One = c.put('one', 0, -.6, 0, { hidden: 1 }), Z = c.put('zack', 3.8, -1.6, -1.1, { hidden: 1 });
  const Q = cubo(), W = mapa(); Q.group.position.set(2.8, 1.0, -1.4); W.group.position.set(2.0, 1.1, -.6); Q.group.visible = W.group.visible = false; g.scene.add(Q.group, W.group);
  c.add({ update: dt => { Q.tick?.(dt); Q.update(dt); W.update(dt); }, dispose: () => { Q.dispose(); W.dispose(); } });
  const ataque = () => { One.hidden = false; g.audio.boom(1); g.shake(.8); g.fx.puff(One.pos.clone().setY(1), '#4a5a8a', 24, 2, 3, 1); g.fx.ring('#5a8aff', One.pos.clone(), .3, 4, .4, { w: .3 }); };
  return [
    told('Shinkai está preso à parede por correntes azuis. Alice explica o que são os selos.', shot(-1.0, 2.2, .6, -4.6, 1.4, -3.6, 48), { dur: 4.8 }),
    say('Alice', 'Existe um selo em cada continente. O do Vento foi partido em 66 partes por Samuel Colt.', vis(A)),
    say('Thomas', 'Então o que atiraram no cemitério...', shot(.2, 1.6, .9, 1.0, 1.4, 3.2, 40)),
    told('A porta explode. The One ataca a funerária.', shot(-4.0, 2.2, 4.0, 0, 1.5, -1, 54), { on: ataque, dur: 3.6 }),
    told('Ele avança sobre Gadreel e o massacra.', shot(-4.2, 1.6, 2.6, -1.2, 1.0, -.2, 46), { on: () => { g.shake(.9); g.audio.punch(); g.audio.break_(); G.fig.flash('#ff2a3c', 1, 2); }, tick: dt => { goes(One, V(-2.0, 0, -.3), 6)(dt); G.pos.x = Math.max(-4.2, G.pos.x - dt * 1.2); G.fig.u.uDissolve.value = Math.min(1, G.fig.u.uDissolve.value + dt * .45); }, dur: 3.8 }),
    told('Zack de Alighieri aparece, abre um cubo azul e solta o Shinkai demônio.', shot(1.8, 1.9, 2.2, 1.8, 1.4, -3.0, 50), { on: () => { G.hidden = true; G.fig.u.uDissolve.value = 0; Z.hidden = false; Q.group.visible = true; Q.abrir(g.scene); g.fx.puff(Z.pos.clone().setY(1), '#2a1030', 16, 1.4, 2, .7); g.audio.aura(); chains.k = 0; }, dur: 4.6 }),
    say('Zack de Alighieri', 'O regime sabe quando recuar. Vocês é que ainda não aprenderam.', shot(1.8, 1.6, -.1, 3.8, 1.4, -1.6, 40), { on: () => { One.hidden = true; g.fx.puff(One.pos.clone().setY(1), '#4a5a8a', 20, 1.6, 2.4, .7); g.audio.vanish(); Q.apagar(); } }),
    told('Ele devolve as Pedras Primevas melhoradas e deixa um mapa incompleto.', shot(1.6, 1.7, .4, 2.2, 1.0, -.8, 36), { on: () => { Q.group.visible = false; W.group.visible = true; }, dur: 4.6 }),
    say('Thomas', 'Isto é um mapa. Faltam pedaços.', shot(.2, 1.55, .6, 1.0, 1.4, 3.2, 38)),
  ];
}
export class Cerco extends Trecho { }

const PARTIDA = () => cena('cemiterioVelas', partida, null, { boss: 'visitantes2', task: Trecho, card: { title: 'Os visitantes se vão', line: 'Harry rompe com o grupo, Dean vai atrás dele e Alice desaparece. Sakura propõe treinar longe: o próximo passo é o Monte da Sabedoria.', rank: 1 } });
function partida(c) {
  const g = c.g, face = Math.PI;
  trio(c, { mikhail: [-1.0, 2.4, face], thomas: [1.2, 2.8, face] });
  const H = c.put('harry', -2.0, -2.2, .2), D = c.put('dean', -3.4, -2.0, .4), A = c.put('alice', 2.2, -2.0, -.3);
  const S = c.put('sakura', .4, -2.8, 0, { hidden: 1 });
  return [
    told('No cemitério, a explosão de Azazel deixa só terra queimada.', shot(5.0, 3.0, 5.0, 0, .6, -2, 54), { dur: 4 }),
    say('Harry', 'Cansei. Cada vez que seguimos alguém daqui, alguém morre. Acabou para mim.', vis(H)),
    told('Harry vira as costas e vai embora. Dean vai atrás.', shot(1.0, 2.2, 3.0, -3, 1.0, -3, 52), { tick: dt => { goes(H, V(-9, 0, -6), 1.8)(dt); goes(D, V(-9.5, 0, -4), 1.7)(dt); H.yaw = D.yaw = -1.9; }, dur: 4.2 }),
    say('Alice', 'A culpa é minha. Fui eu quem trouxe vocês até aqui.', vis(A)),
    told('Quando olham de novo, Alice sumiu.', shot(2.6, 2.0, 2.8, 2.2, 1.1, -2.4, 46), { on: () => { g.fx.puff(A.pos.clone().setY(1), '#2a2a3a', 18, 1.4, 1.8, .7); A.hidden = true; g.audio.vanish(); }, dur: 3.6 }),
    say('Sakura', 'Aqui vocês não treinam mais. Vamos para longe: o Monte da Sabedoria. Tom, Tsukasa e Michael Vance vão junto.', vis(S, 2.6), { on: () => { S.hidden = false; } }),
  ];
}

// ================================================================================================================ Maximillian
const SNAPE = () => ({ boss: 'maximillian', arena: 'cemiterioVelas', task: Snape, to: DEUSES(), retry: 'Tentar de novo a partir do túmulo' });
const lanca = hand => (B, g) => { const q = B.rig.world('ha' + hand).addScaledVector(yawDir(B.yaw), .4).setY(1.3); g.audio.swing(1); g.fx.ring(B.pal.a, q, .1, .9, .2, { up: true, face: yawDir(B.yaw), w: .2 }); g.wave(q, B.yaw, 16, false, { y: 1.3, dmg: 11, turn: .7 }); g.task.aponta(g.player.pos); };
const chuva = (B, g) => { const P = g.player; for (let i = 0; i < 5; i++) spot(g, P.pos.clone().addScaledVector(P.vel, .2).add(i ? V(rand(-3, 3), 0, rand(-3, 3)) : V()), { r: 1.15, delay: .8 + i * .16, dmg: 11, kind: 'rock', pal: PAL.maximillian }); g.task.aponta(P.pos); };
const SNAPE_ATTACKS = {
  espadas: { hits: [], cues: [[.54, lanca('R')], [.94, lanca('L')], [1.5, lanca('R')]], range: [3, 30], w: [2.8, 2.4] },
  cortes: { hits: [p(.5, 10, { hand: 'L', s: arc(3.2, 80) }), p(1.06, 12, { s: arc(3.2, 80) }), p(1.83, 17, { ...fin, s: arc(3.4, 100) })], moves: [[.18, .5, 1.9, 9], [.75, 1.06, 1.9, 9], [1.4, 1.83, 1.95, 9]], range: [0, 5.5], w: [2.6, 2.4] },
  investida: { hits: [p(.88, 18, { ...fin, s: arc(3.3, 60) })], moves: [[.66, .88, 1.8, 60]], range: [4.5, 30], w: [2, 2.6], dash: 1 },
  chuva: { hits: [], cues: [[.4, chuva]], range: [0, 30], w: [1.2, 2.6] },
  giro: { hits: [{ t: .74, kind: 'r', dmg: 19, s: { type: 'circle', r: 3.2 }, heavy: 1 }], range: [0, 4.5], w: [1.6, 1.8] },
};
const SC = { ...bossClips, espadas: bossClips.volley, cortes: bossClips.jab3, investida: bossClips.lunge, chuva: bossClips.fan, giro: bossClips.slam, yield: bossClips.die };
export class Snape extends Luta {
  constructor(g, leg) { super(g, leg); this.in_ = true; this.mira = V(); this.hold = 0; }
  get idle() { return true; } get entering() { return this.in_; } get staged() { return this.in_; } get hush() { return this.in_ || this.g.over === 'exit'; }
  build() { this.built = 1; this.extra = dressL3d('maximillian', this.B.fig, this.g.scene); this.swords = this.extra.list[0]; this.g.arena.tampa?.(true, true); this.g.arena.velas?.(0); }
  aponta(q) { this.mira.copy(q).setY(1.1); this.swords.aim = this.mira; this.hold = 1.2; }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = this.B, P = g.player; if (g.over) return; this.t += dt;
    if (this.hold > 0 && (this.hold -= dt) <= 0) this.swords.aim = null;
    if (this.in_) return this.enter();
    // ele avança em quem é "Salazar"
    if (P.id === 'thomas' && B.st === 'idle' && B.wait > .35 && B.dist() > 5) B.wait = .35;
  }
  enter() {
    const g = this.g, B = this.B, P = g.player; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.copy(g.arena.caixao || V(0, 0, -3)).setY(0); B.pos.z += .8; B.yaw = 0; B.seize('scene'); B.inv = true; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); });
    this.once('a', .5, () => g.hud.talk('Maximillian Snape', P.id === 'thomas' ? 'Um Salazar. Ainda há Salazar andando por aí.' : 'Quem abriu a minha cova?'));
    this.once('go', 4.6, () => this.go());
  }
  go() { const g = this.g, B = this.B, P = g.player; this.in_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = .9; B.queue = P.id === 'thomas' ? ['investida', ...B.C.opener[0]] : [...B.C.opener[0]]; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }
  resume() { this.in_ = false; this.g.cine = false; }
  after() { this.once('a', 1.0, () => this.g.hud.talk('', 'As espadas caem na névoa.'), this.et); }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.extra.step(dt, this.g.cam); }
  cam() { if (!this.in_) return null; return { pos: V(2.2, 1.9, 2.6), look: V(this.B.pos.x, 1.5, this.B.pos.z), fov: 44, kp: this.t < .1 ? 300 : 3 }; }
  dispose() { super.dispose(); this.extra?.dispose(); this.extra = null; this.built = 0; this.g.arena.resetTower?.(); }
}

// ================================================================================================================ o Shinkai possuído
const POSSESSO = () => ({ boss: 'shinkaipossuido', arena: 'funerariaSalao', task: Possesso, to: CERCO(), retry: 'Tentar de novo a partir do Shinkai' });
const raio = (B, g) => { const P = g.player, q = P.pos.clone().addScaledVector(P.vel, .25); g.lane(q, Math.atan2(q.x - B.pos.x, q.z - B.pos.z), 1.7, .75, 15); g.audio.zap(.5); };
const raios = (B, g) => { const P = g.player; for (let i = 0; i < 4; i++) spot(g, P.pos.clone().addScaledVector(P.vel, .2).add(i ? V(rand(-3, 3), 0, rand(-3, 3)) : V()), { r: 1.2, delay: .75 + i * .18, dmg: 12, kind: 'black', pal: PAL.shinkaipossuido }); };
const PRESAS = { t: 1.12, kind: 'r', dmg: 20, hand: 'R', s: arc(2.6, 50), heavy: 1 };
const POSSESSO_ATTACKS = {
  garras: { hits: [p(.64, 8), p(.88, 8, { hand: 'L' }), p(1.12, 8), p(1.36, 8, { hand: 'L' }), p(2.12, 17, { ...fin, s: arc(3.2, 90) })], moves: [[.3, .64, 1.75, 10], [.7, .88, 1.75, 6], [.95, 1.12, 1.75, 6], [1.2, 1.36, 1.75, 6], [1.75, 2.12, 1.75, 8]], range: [0, 7], w: [3, 3] },
  rasgo: { hits: [p(.5, 10, { hand: 'L' }), p(1.06, 12), p(1.83, 17, { ...fin, s: arc(3.1, 100) })], moves: [[.18, .5, 1.75, 9], [.75, 1.06, 1.75, 9], [1.4, 1.83, 1.8, 9]], range: [0, 6], w: [2.6, 2.4] },
  presas: { hits: [PRESAS], moves: [[.84, 1.12, 1.4, 12]], range: [0, 9], w: [1.2, 1.8] },
  raio: { hits: [], cues: [[.4, raio], [.9, raio]], range: [4, 30], w: [2.6, 2.2] },
  descarga: { hits: [], cues: [[.45, raios]], range: [0, 30], w: [1, 2.4] },
};
const PC = { ...bossClips, garras: bossClips.flurry, rasgo: bossClips.jab3, presas: bossClips.lunge, raio: bossClips.volley, descarga: bossClips.dial, yield: clip(BS, [K(0, { s: [20, 0, 0] }), K(.5, { h: [0, .62, -.05], s: [30, 0, 0], hd: [22, 0, 0] }), K(9, { h: [0, .62, -.05], s: [30, 0, 0], hd: [22, 0, 0] })], { blend: .06 }) };
export class Possesso extends Luta {
  constructor(g, leg) { super(g, leg); this.in_ = true; }
  get idle() { return true; } get entering() { return this.in_; } get staged() { return this.in_; } get hush() { return this.in_ || this.g.over === 'exit'; }
  build() { this.built = 1; this.extra = dressL3d('shinkaipossuido', this.B.fig, this.g.scene); this.chains = this.extra.list[2]; this.chains.k = 0; }
  step(dt) { if (!this.built) this.build(); const g = this.g; if (g.over) return; this.t += dt; if (this.in_) return this.enter(); }
  enter() {
    const g = this.g, B = this.B, P = g.player; P.vel.set(0, 0, 0); g.cine = true;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 3.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -4); B.yaw = 0; B.seize('scene'); B.inv = true; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); });
    this.once('a', .5, () => g.hud.talk('Thomas', 'Shinkai? Não é você falando aí dentro.'));
    this.once('b', 3.4, () => { g.hud.talk('', 'O corpo se curva, as presas aparecem e um raio negro salta dele.'); g.audio.roar(); g.shake(.4); });
    this.once('go', 6.4, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; B.queue = [...B.C.opener[0]]; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }
  resume() { this.in_ = false; this.g.cine = false; }
  after() {
    this.once('a', .9, () => this.g.hud.talk('', 'Sem ferir de morte: o corpo dele cai, e correntes azuis o prendem à parede.'), this.et);
    this.once('b', 1.4, () => { const B = this.B, at = B.pos; this.chains.k = 1; this.chains.anchor([V(at.x + 2.2, 3.0, at.z - 2.6), V(at.x - 2.2, 3.0, at.z - 2.6), V(at.x + 1.6, .4, at.z - 2.6), V(at.x - 1.6, .4, at.z - 2.6)]); this.g.audio.glass(.5); }, this.et);
  }
  get leave_() { return 5.6; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.extra.step(dt, this.g.cam); }
  cam() { if (!this.in_) return null; return { pos: V(1.8 - this.t * .1, 1.7, 1.6 - this.t * .25), look: V(0, 1.3, -4), fov: 44, kp: this.t < .1 ? 300 : 3 }; }
  dispose() { super.dispose(); this.extra?.dispose(); this.extra = null; this.built = 0; }
}

// ================================================================================================================ Azazel
const AZAZEL_ = () => ({ boss: 'azazelcova', arena: 'cemiterioVelas', task: Azazel, to: PARTIDA(), retry: 'Tentar de novo a partir do Azazel' });
/** quanto ele brinca antes de ir embora, em segundos */
export const AZAZEL_T = 42;
/** nada o toca: ele sai da frente, de um lado para o outro */
const ESQUIVA = {
  damage(d, post, o) { const T = this.g.task; if (this.hittable && T?.dodge) T.dodge(); },
  react() { return false; },
};
export class Azazel extends Luta {
  constructor(g, leg) { super(g, leg); this.in_ = true; this.label = 'Azazel brinca'; this.gap = 0; this.fight = 0; }
  get idle() { return this.in_ || !!this.fuse; } get entering() { return this.in_; } get staged() { return this.in_ || !!this.fuse; } get hush() { return this.in_ || !!this.fuse || this.g.over === 'exit'; }
  get text() { return this.fight > AZAZEL_T * .7 ? 'Ele está se cansando' : 'Nada o toca'; }
  build() { this.built = 1; this.g.arena.velas?.(16); }
  dodge() {
    const g = this.g, B = this.B; if (this.gap > 0 || this.fuse) return; this.gap = .28; const f = yawDir(B.yaw), s = V(f.z, 0, -f.x).multiplyScalar(pick([-1, 1])), q = B.pos.clone().addScaledVector(s, rand(2.6, 3.8)); if (Math.hypot(q.x, q.z) > g.arenaR - 1.5) q.copy(B.pos).addScaledVector(s, -3);
    g.fx.puff(B.pos.clone().setY(1.1), '#4a0a10', 10, 1, 1.4, .5); B.pos.copy(q); B.fig.ghost(B.pal.a, .35); g.audio.vanish(); if (++this.miss % 4 === 1) g.hud.call('Ele desvia', '#ff9a9a');
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, B = this.B, P = g.player; if (g.over) return; this.t += dt; this.gap -= dt;
    if (this.in_) return this.enter(); if (this.fuse) return this.burst(dt);
    this.fight += dt; this.k = clamp(this.fight / AZAZEL_T);
    this.once('m', AZAZEL_T * .45, () => g.hud.talk('Azazel', 'Muito devagar.')); this.once('m2', AZAZEL_T * .45 + 2.6, () => g.hud.talk());
    if (this.fight >= AZAZEL_T && !['execDown', 'exec', 'broken'].includes(B.st)) { this.fuse = .01; g.clearHazards(); g.cine = true; g.hud.cine(true); B.seize('scene'); B.inv = true; g.audio.music(-1); g.hud.talk('Azazel', 'Já chega por hoje. Vejo vocês de novo.'); }
  }
  burst(dt) {
    const g = this.g, B = this.B, P = g.player; this.fuse += dt; P.vel.set(0, 0, 0); P.inv = 9;
    this.once('boom', 2.6, () => { const q = B.pos.clone().setY(1); B.gone = true; B.fig.group.visible = false; g.fx.burst(q, '#ff2030', 3.4); g.fx.flames(q, 3, 70); g.fx.dustRing(B.pos, 6); g.fx.chunks(q, 40, 12); lights.flash(q, '#ff3040', 24, .9, 3); g.audio.boom(1); g.audio.break_(); g.shake(1); g.impact(1, '#ffd0d0', q); }, this.fuse);
    if (this.fuse > 3.4 && !this.won_) { this.won_ = 1; this.won(); }
  }
  enter() {
    const g = this.g, B = this.B, P = g.player; P.vel.set(0, 0, 0); g.cine = true; this.miss = 0;
    this.once('set', 0, () => { g.hud.cine(true); g.audio.music(-1); P.pos.set(0, 0, 4.5); P.yaw = g.camYaw = Math.PI; B.pos.set(0, 0, -5); B.yaw = 0; B.seize('scene'); B.inv = true; const q = this.cam(); g.camPos.copy(q.pos); g.camLook.copy(q.look); });
    this.once('a', .5, () => g.hud.talk('Azazel', 'Eu já observei vocês quinze vezes.'));
    this.once('b', 4.0, () => g.hud.talk('Azazel', 'Vamos ver o que mudou desde a última.'));
    this.once('go', 7.4, () => this.go());
  }
  go() { const g = this.g, B = this.B; this.in_ = false; g.cine = false; g.hud.cine(false); g.hud.talk(); B.inv = false; B.set('idle'); B.an.stop(.3); B.wait = 1; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }
  resume() { this.in_ = false; this.g.cine = false; }
  after() { this.once('a', .6, () => this.g.hud.talk('', 'Azazel some numa explosão. Ninguém o tocou.'), this.et); }
  get leave_() { return 4.4; }
  cam() { if (this.in_) return { pos: V(1.6, 1.8, .4), look: V(0, 1.5, -5), fov: 44, kp: this.t < .1 ? 300 : 2.4 }; if (this.fuse || this.g.over === 'exit') return { pos: V(3.6, 2.4, 6.5), look: V(this.B.pos.x, 1.2, this.B.pos.z), fov: 52, kp: 2 }; return null; }
  render() { }
  dispose() { super.dispose(); this.g.arena.resetTower?.(); }
}

// ================================================================================================================ as entradas
const stand = (arena, o = {}) => ({ battle: 1, part: 1, name: 'Os visitantes', attacks: {}, clips: bossClips, stance: BS, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#fff', eye: 1.7, arena, title: 'Os visitantes', vs: '#1a2030', phases: [['', ''], ['', '']], win: ['', ''], lose: ['Os visitantes partem cedo', ['']], ...o });
const luta = (o) => ({ battle: 1, part: 1, cold: 1, spared: 1, style: { freq: 1.3, stride: .38, lean: 8 }, opener: [[]], aura: [0, 0, 0], warm: '#ffc8a0', eye: 1.75, vs: '#1a2030', win: ['', ''], ...o });
const tune = o => ({ rate: [1, 1.1], gap: [[.65, 1.05], [.45, .85]], tell: .46, postureDecay: 3, strikePosture: .45, brokenFor: 3.4, ...o });
export const VISITANTES = {
  visitantes: stand('torreSino', { task: Chegada, cold: 1, fig: 'vinganca', art: 'vinganca', focus: [.47, .09], title: 'Os visitantes', then: ['harry', 'dean', 'musashi', 'barone', 'andromeda', 'hayasaka', 'jiraiya', 'sakura', 'tsukasa', 'mikella', 'toba', 'tobab', 'tobac', 'monstrooceano', 'vinganca', 'yamaji', 'tom', 'ada', 'shinkai', 'thomas', 'mikhail'], legs: ['torreSino', 'torreSinoAlto', 'marMonstro', 'pocoAssombrado', 'florestaObscura', 'dojoTatame'] }),
  monstrooceano: luta({ name: 'Monstro do Oceano', own: COLOSSO, big: 1.6, girth: 1.2, figure: () => L3_GRANDES.monstrooceano(), task: Mar, attacks: MAR_ATTACKS, clips: stills({ sacode: 2.6, cauda: 2.8, mordida: 2.8, vapor: 2.6 }), stance: NEUTRAL, arena: 'marMonstro', focus: [.87, .91], vs: '#06282a',
    tune: tune({ hp: 2400, winAt: 0, steps: [], rate: [1, 1.06], gap: [[1.0, 1.5], [.8, 1.25]] }), opener: [['cauda', 'vapor', 'sacode'], ['mordida']], special: 'vapor', fallback: 'cauda',
    title: 'O Monstro do Oceano', phases: [['No dorso do monstro', 'As escamas de exaustão'], ['A carne está exposta', 'Monstro do Oceano']],
    lose: ['O mar fica com vocês', ['Bata nas escamas que soltam vapor, uma por vez: enquanto inteiras, ele não sente nada.', 'Quando ele sacode o dorso, atravesse o anel com uma esquiva. As manchas no chão estouram onde você estava.']] }),
  vinganca: luta({ name: 'Cavaleiro da Vingança', task: Obscura, attacks: VINGANCA_ATTACKS, clips: VC, stance: BS, arena: 'florestaObscura', focus: [.47, .09], vs: '#3a1204',
    tune: tune({ phaseHp: [2500, 2700] }), opener: [['chicote'], ['tornado', 'arrasto']], special: 'tornado', fallback: 'bote', counter: ['socos', 'arrasto'], warm: '#ffb070', aura: [.9, .3, .04], glow: .1,
    title: 'O Cavaleiro da Vingança', phases: [['Floresta Obscura', 'Corrente e fogo'], ['Ele chama o fogo', 'Tornado de fogo']],
    lose: ['A corrente arrasta vocês', ['A corrente alcança longe: apare os três golpes dela ou chegue perto. O fogo no chão estoura um instante depois de marcar.', 'No tornado, atravesse o anel com uma esquiva, não recue.']] }),
  visitantes2: stand('funerariaSalao', { task: Velorio, cold: 1, name: 'Azazel', fig: 'azazel', art: 'azazel', title: 'Os visitantes', then: ['freya', 'maximillian', 'cacadeuses', 'shinkaipossuido', 'alice', 'gadreelaliado', 'one', 'zack', 'azazelcova', 'harry', 'dean', 'sakura', 'thomas', 'mikhail'], legs: ['funerariaSalao', 'cemiterioVelas'] }),
  maximillian: luta({ name: 'D. Maximillian Snape', task: Snape, attacks: SNAPE_ATTACKS, clips: SC, stance: BS, arena: 'cemiterioVelas', focus: [.51, .09], vs: '#141828',
    tune: tune({ phaseHp: [2500, 2500] }), opener: [['espadas'], ['chuva', 'investida']], special: 'chuva', fallback: 'investida', counter: ['cortes', 'giro'], warm: '#c8d4ff',
    title: 'D. Maximillian Snape', phases: [['O túmulo errado', 'Espadas flutuantes'], ['Todas de uma vez', 'Maximillian solto']],
    lose: ['O túmulo se fecha sobre vocês', ['As espadas lançadas podem ser aparadas: elas voltam para ele. O giro de perto não se apara, afaste-se.', 'Ele avança sem parar em quem é Salazar: com Thomas, apare a investida.']] }),
  shinkaipossuido: luta({ name: 'Shinkai', figure: () => l3dFighter('shinkaipossuido'), task: Possesso, attacks: POSSESSO_ATTACKS, clips: PC, stance: BS, arena: 'funerariaSalao', focus: [.7, .22], vs: '#1a0830', eye: 1.65,
    tune: tune({ hp: 4200, winAt: .28, steps: [.62], rate: [1.04, 1.14], postureDecay: 3.4 }), opener: [['rasgo'], ['descarga', 'garras']], special: 'descarga', fallback: 'presas', counter: ['garras', 'raio'], warm: '#d0b0ff', aura: [.35, .06, .7], glow: .12,
    title: 'Shinkai possuído', phases: [['O sangue de Lúcifer', 'Shinkai'], ['Raio negro', 'O demônio em Shinkai']],
    lose: ['Ele não volta sozinho', ['Os golpes de garra podem ser aparados; a mordida, só esquivada. O raio corre em linha e a descarga marca o chão antes de cair.', 'A luta termina antes de a vida dele acabar: não se preocupe em matar.']] }),
  azazelcova: { battle: 1, part: 1, cold: 1, name: 'Azazel', fig: 'azazel', blood: 1, own: ESQUIVA, big: 1, spared: 1, task: Azazel, attacks: { claw: AZAZEL_ATTACKS.claw, whip: AZAZEL_ATTACKS.whip, mist: AZAZEL_ATTACKS.mist, bloom: AZAZEL_ATTACKS.bloom }, clips: azazelClips, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, arena: 'cemiterioVelas', warm: '#ff8a7a', eye: 1.75, vs: '#5a0a18', aura: [.75, .04, .07], glow: .14,
    tune: { ...TUNE.azazel, winAt: 0, steps: [], phaseHp: [1000], rate: [1.06], gap: [[.55, .95]] }, opener: [['claw', 'whip']], special: 'bloom', fallback: 'mist', title: 'Azazel', phases: [['Cemitério', 'Azazel'], ['Cemitério', 'Azazel']], win: ['', ''], lose: ['Ele estava só brincando', ['Não há como acertá-lo: aguente. Apare as garras e os chicotes, atravesse o anel com uma esquiva e saia quando ele sumir em névoa.']] },
};
