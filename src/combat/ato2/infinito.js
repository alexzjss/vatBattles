// Ato II, capítulo 2.6, "Castelo Infinito": o capítulo inteiro. As entradas de BOSSES (bosses.js pega INFINITO) e as tarefas que as ligam:
//   Passagem  as cenas puláveis em cena: o catalisador do Harry, a mansão voadora, o sanatório, o amuleto, o portão de crânio e o casebre
//   Castelo   o reino dos Onis: três etapas, e entre elas as salas giram (arena.reconfigurar)
//   Matilha   os lobos espectrais no pátio do sanatório: só sob o luar têm corpo
//   Chao      Brok no chão (no Domínio de Arquimedes a Aura é anulada, aqui e na escalada)
//             pisão, soco que congela (deixa gelo que atrasa), varrida e os dois punhos
//   Escalada  o paredão desaba em degraus: subir até o capacete e quebrar as três pedras
// Cada trecho é um Game.shift(): perder recomeça da etapa ou da fase em que se perdeu.
import * as THREE from 'three'; import { V, clamp, rand, pick, smooth, turnTo, yawDir } from '../../core/math.js';
import { clip, NEUTRAL } from '../../anim/pose.js'; import { K } from '../../anim/forms.js'; import { L2B_POSES } from '../../anim/l2bPoses.js'; import { AT_EASE } from '../../anim/l1Poses.js';
import { bossClips } from '../../anim/bossClips.js'; import { Squad } from '../squad.js'; import { Beat } from '../cataclysm.js'; import { Cena } from '../ato1/pecado.js'; import { VALE } from '../ato1/vale.js';
import { SpectralWolf } from '../../characters/ato2/lobos.js'; import { creature, stills, BODY, h } from '../hunts/kit.js'; import { SKILLS } from '../skills.js'; import { dressUp } from '../../characters/l2b/index.js'; import { amuleto, catalisador } from '../../characters/ato2/index.js';
import { PAL, lights } from '../../vfx/vfx.js'; import { LIT_ADD } from '../../render/cel.js';

const ICE = '#a8e4ff';
Object.assign(PAL, {
  infinito: { a: '#e8a860', b: '#3a1c10', hot: '#fff0d8', style: 2 }, infinitoOni: { a: '#c8442e', b: '#2a0806', hot: '#ffd8c0', style: 2, blood: 1 },
  infinitoLobo: { a: '#46ff9a', b: '#043a1c', hot: '#e0ffee', style: 3 }, infinitoOniFogo: { a: '#ff7a22', b: '#4a1404', hot: '#fff0c0', style: 2 }, brok: { a: '#8fd8ff', b: '#1c3c5c', hot: '#f0fbff', style: 4 },
});
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);

// ================================================================================================================ passagens
/** uma Cena (pecado.js) que traz o próprio cartão de fim */
export class Passagem extends Cena {
  constructor(g, leg) { super(g, leg?.script ? leg : CASA()); }
  card() { return this.leg.card; }
}
const TRIO = ['shinkai', 'thomas', 'mikhail'];
// o Kenny está junto (resposta do autor)
/** o trio e quem vai junto, em fila, voltados para (tx, tz) */
function party(c, spots, tx, tz) {
  const out = {}; for (const [id, x, z] of spots) out[id] = c.put(id, x, z, face(x, z, tx, tz), { calm: TRIO.includes(id) ? 1 : 0 }); return out;
}
/** um objeto do Ato II na cena: atualizado depois dos lutadores, solto ao sair */
const prop_ = (c, o) => { c.g.scene.add(o.group); c.add({ update: dt => o.update(dt), dispose: () => o.dispose() }); return o; };

function casaDoHarry(c) {
  const g = c.g, f = g.fx;
  party(c, [['shinkai', -1.2, 2.2], ['thomas', 0, 2.8], ['mikhail', 1.2, 2.2]], 1.6, -2);
  const h = c.put('harry', 1.9, -.4, face(1.9, -.4, 0, 2.5)); c.put('andromeda', -2.2, .8, face(-2.2, .8, 1.9, -.4)); c.put('kenny', -1.2, 3.8, face(-1.2, 3.8, 1.9, -.4));
  const cat = prop_(c, catalisador()); cat.group.position.set(5.9, 1.4, -6.1); cat.group.visible = false; cat.group.scale.setScalar(1.6);
  const hatch = V(5.9, 0, -6.1); let fly = 0;
  return [
    told('Na casa em Whitechapel, Harry afasta a mesa e abre a escotilha.', shot(-3.4, 2.4, 4.6, 2.0, .9, -1.6, 50), { on: () => g.arena.alcapao?.(true) }),
    say('Harry', 'Já viram um catalisador?', shot(.9, 1.65, 1.5, 1.9, 1.45, -.4, 36)),
    told('Ele joga o catalisador na escotilha, e uma aura brilhante toma a sala.', shot(1.4, 2.6, -1.0, 5.2, .5, -5.6, 50), {
      dur: 4.2,
      tick: (dt, t) => {
        fly = Math.min(1, t / .9); cat.group.visible = fly < 1 || !cat.on; const from = V(h.pos.x, 1.3, h.pos.z); cat.group.position.lerpVectors(from, hatch, fly).y += Math.sin(fly * Math.PI) * 1.4;
        if (fly >= 1 && !cat.on) { cat.ativar(g.scene, hatch); cat.group.visible = true; g.audio.tone(330, 990, 2.2, .18, 'sine', { a: .3, wet: .8 }); g.clarao?.(null, .5); }
        if (cat.on && t > 2.4) { if (Math.random() < dt * 30) f.sparks(V(5.9 + rand(-1, 1), rand(.2, 2.4), -6.1 + rand(-1, 1)), '#fff4d0', 3, 3, { life: .6, g: -2 }); g.shake(dt * .6); }
        if (t > 3.6) g.hud.dark(true);
      },
    }),
  ];
}
function mansao(c) {
  const g = c.g; g.hud.dark(false); g.hud.cine(true); /* clarear também desliga o modo de cena */
  party(c, [['shinkai', -1.3, 4.5], ['thomas', 0, 5.2], ['mikhail', 1.3, 4.5]], 0, -30); c.put('harry', -2.5, 3.2, face(-2.5, 3.2, 0, -30)); c.put('andromeda', 2.5, 3.2, face(2.5, 3.2, 0, -30)); c.put('kenny', -3.4, 5.0, face(-3.4, 5.0, 0, -30));
  return [
    told('O Castelo Infinito, o reino dos Onis. Lá longe, uma grande mansão voa.', shot(4.0, 2.2, 11, -1, 8, -46, 54)),
    told('Basta desviar o olhar: quando voltam a ver, ela está diante deles.', shot(-3.2, 1.6, 8.5, 0, 6.5, -40, 40)),
    say('Harry', 'Aqui o espaço se dobra para tomar a forma que quiser. Subam, e fiquem juntos.', shot(-.6, 1.7, .6, -2.5, 1.45, 3.2, 40)),
    told('As escadas formam o caminho até a porta.', shot(0, 3.0, 2, 0, 4.0, -30, 56)),
  ];
}
function sanatorio(c) {
  party(c, [['shinkai', -1.4, 8.5], ['thomas', 0, 9.2], ['mikhail', 1.4, 8.5]], 0, -20); c.put('harry', 0, 6.2, Math.PI); c.put('andromeda', 2.6, 7.6, face(2.6, 7.6, 0, -20)); c.put('kenny', -2.8, 7.8, face(-2.8, 7.8, 0, -20));
  return [
    told('Fora do Castelo, sob uma chuva forte, Harry sobe o morro até o Sanatório Waverly Hills.', shot(3.6, 2.4, 15, -1, 6, -24, 52)),
    say('Harry', 'Minha família ergueu este lugar contra a Síndrome de Closter.', shot(-1.4, 1.8, 3.4, 0, 1.55, 6.2, 40)),
    say('Harry', 'Aqui dentro está a coisa que sabe quem é Jack.', shot(.9, 1.6, 4.2, 0, 1.55, 6.2, 34)),
  ];
}
function ala(c) {
  const g = c.g;
  const T = party(c, [['shinkai', -1.5, 4.0], ['thomas', 1.6, 4.4], ['mikhail', .2, 4.9]], 0, -2);
  c.put('harry', -2.0, 2.0, face(-2.0, 2.0, 0, -1.5)); const and = c.put('andromeda', 1.0, 1.4, Math.PI + .5); c.put('dean', -.2, -1.6, 0); c.put('kenny', -2.6, 3.4, face(-2.6, 3.4, 0, -1.5));
  const am = prop_(c, amuleto()); am.group.visible = false; am.group.scale.setScalar(1.8);
  return [
    told('Numa ala do sanatório, o grupo encontra Dean.', shot(2.4, 1.9, 7.0, -.4, 1.3, -1, 50)),
    say('Harry', 'Dean.', shot(.8, 1.6, .6, -.2, 1.35, -1.6, 36)),
    told('Ali, o amuleto de Atlas é dado a Andrômeda.', shot(.1, 1.55, .1, .85, 1.02, 1.15, 38), {
      dur: 4.6, on: () => { am.group.visible = true; and.pose = L2B_POSES.offer; am.naPalma(and.fig, 'R', { y: .1 }); g.audio.tone(440, 660, 1.4, .1, 'sine', { a: .2, wet: .9 }); },
      tick: (dt) => { if (Math.random() < dt * 8) g.fx.sparks(am.group.position.clone(), '#ffc860', 2, 1.6, { life: .7, g: -1 }); },
    }),
    told('Depois do sanatório, o caminho leva ao Domínio de Arquimedes.', shot(-2.6, 2.2, 6.4, 0, 1.2, 0, 52)),
  ];
}
function portao(c) {
  const g = c.g, f = g.fx;
  party(c, [['shinkai', -1.5, 15.5], ['thomas', 0, 16.5], ['mikhail', 1.5, 15.5]], 0, -4); c.put('harry', -2.8, 14.4, face(-2.8, 14.4, 0, -4)); c.put('andromeda', 2.8, 14.4, face(2.8, 14.4, 0, -4)); c.put('dean', 4.2, 15.4, face(4.2, 15.4, 0, -4)); c.put('kenny', -4.2, 15.6, face(-4.2, 15.6, 0, -4));
  const br = c.put('brok', 0, -6, 0, { calm: 0 }); if (!br.fig.stones) dressUp(br.fig); br.pose = L2B_POSES.broad; br.fig.stones.reset(); br.hidden = true;
  return [
    told('A Tundra de Arquimedes. Entra-se pela boca de um crânio gigante.', shot(5, 3.4, 6, 0, 6, 30, 58)),
    told('Do outro lado, alguma coisa muito grande se levanta.', shot(1.2, 1.7, 19.5, 0, 6, -6, 56), { on: () => { br.hidden = false; f.puff(V(0, .5, -6), '#cfe8ff', 30, 4, 8, .7, 1.6); f.dustRing(V(0, 0, -6), 8); g.audio.roar(); g.audio.boom(1.6); g.shake(.8); } }),
    told('Brok, o renegado dos gigantes de gelo. No capacete, três pedras.', shot(2.0, 12.5, 5.5, 0, 13.8, -5, 34)),
    told('Neste domínio, a Aura é anulada.', shot(-3.6, 2.2, 21, 0, 3.0, 10, 52)),
    say('Mikhail', 'Setenta toneladas. Pelas pernas primeiro, e depois a gente vê aquele capacete.', shot(1.6, 1.8, 13.4, 1.4, 1.5, 15.6, 40)),
  ];
}
function casebre(c) {
  party(c, [['shinkai', -1.4, -8], ['thomas', 0, -7.2], ['mikhail', 1.4, -8]], .5, -18); c.put('harry', -2.8, -8.8, face(-2.8, -8.8, .5, -18)); c.put('andromeda', 2.8, -8.8, face(2.8, -8.8, .5, -18)); c.put('dean', 4.2, -7.8, face(4.2, -7.8, .5, -18)); c.put('kenny', -4.2, -7.6, face(-4.2, -7.6, .5, -18));
  return [
    told('O gigante tomba, e com ele as três pedras do capacete.', shot(4.5, 3.0, -1.5, 0, 2.0, -16, 52)),
    told('Adiante, num descampado sem cor, um casebre de madeira branca, coberto de cinzas até a janela.', shot(-3.4, 1.9, -5.5, .8, 1.8, -18, 44), { dur: 5.6 }),
    say('Shinkai', 'Cinza até a janela. O que foi que queimou aqui?', shot(.2, 1.6, -11, -1.4, 1.5, -8, 38)),
  ];
}
const leg = (arena, script, to, extra) => ({ boss: 'infinito', arena, task: Passagem, script, to, last: 1, ...extra });
export const CASA = () => leg('casaHarry', casaDoHarry, leg('infinitoMansao', mansao, CASTELO(0)));
export const SANATORIO = () => leg('waverly', sanatorio, LOBOS());
const ALA = () => leg('waverlyAla', ala, leg('arquimedes', portao, CHAO()));
export const CASEBRE = () => leg('casebre', casebre, null, { card: { title: 'Brok tomba', line: 'As três pedras se partiram. Adiante, só o casebre branco e as cinzas.', rank: 1 } });

// ================================================================================================================ o castelo
const CASTELO = stage => ({ boss: 'infinitoOni', arena: 'infinito', task: Castelo, stage, retry: stage ? `Tentar de novo a partir da etapa ${stage + 1}` : 'Tentar de novo a partir do Castelo' });
/** quem vem em cada etapa, na ordem */
export const ETAPAS = [
  ['infinitoOni', 'infinitoOni', 'infinitoOni', 'infinitoOni'],
  ['infinitoOni', 'infinitoOni', 'infinitoOniFogo', 'infinitoOni', 'infinitoOni'],
  ['infinitoOniFogo', 'infinitoOni', 'infinitoOni', 'infinitoOniFogo', 'infinitoOni', 'infinitoOni'],
];
const POOL = { infinitoOni: 3, infinitoOniFogo: 2 }, LIMIT = 3;
const MOVES = { infinitoOni: [{ id: 'swipe', from: 2.2, w: 3 }, { id: 'twin', from: 2.2, w: 2 }, { id: 'pounce', from: 4.5, w: 1 }], infinitoOniFogo: [{ id: 'strings', from: 2.8, w: 3 }, { id: 'fang', from: 2.6, w: 1 }, { id: 'ram', from: 6, w: 1 }] };
class Horda extends Squad {
  of(kind) { return this.all.find(B => B.id === kind && B.out && !B.loose); }
  bring(kind, from, to) { const B = this.of(kind); if (!B) return false; B.enlist(this, from, Math.atan2(to.x - from.x, to.z - from.z)); B.fig.u.uDissolve.value = 0; B.goal = to.clone(); B.st = 'enter'; B.t = 0; return true; }
  drill(dt) { if (this.token || this.g.over || this.g.cine || (this.rest -= dt * (['charge', 'aim', 'cast', 'beam'].includes(this.g.player.st) ? 2.5 : 1)) > 0) return; const L = this.live.filter(B => B.st === 'idle' && B.t > .3); if (!L.length) return; const P = this.g.player.pos, B = L.reduce((a, b) => b.pos.distanceTo(P) + (b === this.last ? 2 : 0) < a.pos.distanceTo(P) + (a === this.last ? 2 : 0) ? b : a), m = pick(MOVES[B.id].flatMap(q => Array(q.w).fill(q))); this.token = this.last = B; B.next = { id: m.id, from: m.from }; B.t = Math.min(B.t, .5); }
}
export class Castelo {
  constructor(g, n) { this.g = g; this.stage = n?.stage || 0; this.built = false; this.turn = null; this.et = 0; this.done = {}; }
  get hush() { return this.g.over === 'exit'; } get staged() { return !!this.turn || this.g.over === 'exit'; } get idle() { return true; }
  get foes() { return this.sq?.live.length ? this.sq.live : [this.g.boss]; }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; const lead = g.boss, Boss = Object.getPrototypeOf(lead).constructor;
    if (!lead.pool) { lead.pool = [lead]; for (const [id, n] of Object.entries(POOL)) for (let i = lead.pool.filter(B => B.id === id).length; i < n; i++) { const f = g.figs[id === 'infinitoOni' ? 'oni' : 'onifogo']; lead.pool.push(new Boss(g, new f.constructor(f.D), id)); } }
    this.sq = new Horda(g, lead.pool.length, { down: () => this.tell() });
    // o Oni de mãos vazias golpeia com as garras: um risco curto, sem anel
    for (const B of this.sq.all) if (!B.fig.wm) Object.defineProperties(B, { swingFx: { value(h) { const f = this.g.fx; f.arc(this.pal, this.pos.clone().setY(1.15), this.yaw, rand(-.7, .7), 1.5, .16, h.back ? -1 : 1); this.g.audio.swing(0); }, configurable: true }, handPos: { value(h, o = V()) { return this.rig.world('haL', o); }, configurable: true } });
    g.arena.reconfigurar?.(this.stage, true); g.cine = false; g.hud.cine(false); g.hud.dark(false); this.open();
  }
  open() { const g = this.g; this.queue = [...ETAPAS[this.stage]]; this.gap = 1.2; this.tell(); g.hud.phaseCard(...[['O reino dos Onis', 'Castelo Infinito'], ['As salas mudaram de lugar', 'Segunda etapa'], ['O Castelo fecha o caminho', 'Terceira etapa']][this.stage]); g.audio.bell(); }
  tell() { const n = (this.queue?.length || 0) + (this.sq?.live.length || 0), e = document.querySelector('#bn'); if (e) e.textContent = n > 1 ? `Onis, faltam ${n}` : 'Oni, o último'; }
  spawn() {
    const g = this.g, kind = this.queue[0], P = g.player.pos; if (!this.sq.of(kind)) return;
    const spots = [0, 1, 2, 3, 4, 5].map(i => V(Math.sin(i * 1.047 + .5) * 13.2, 0, Math.cos(i * 1.047 + .5) * 13.2)).sort((a, b) => b.distanceTo(P) - a.distanceTo(P)), from = spots[Math.random() * 3 | 0];
    this.sq.bring(kind, from, from.clone().multiplyScalar(.62)); g.fx.puff(from.clone().setY(.6), '#241418', 10, 1.2, 1.6, .6); g.audio.tone(120, 70, .7, .14, 'sawtooth', { a: .05, wet: .7 }); this.queue.shift(); this.tell();
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } S.step(dt); if (g.over) return;
    if (this.turn) return this.turning(dt); if (g.cine) return; S.drill(dt);
    if (this.queue.length && S.live.length < LIMIT && (this.gap -= dt) < 0) { this.gap = 1.2; this.spawn(); }
    if (!this.queue.length && !S.live.length && S.all.every(B => B.dead || B.out)) { if ((this.wait = (this.wait || 0) + dt) > 1.2) { this.wait = 0; this.stage === ETAPAS.length - 1 ? this.leave() : this.rotate(); } }
  }
  /** as salas giram: em cena, entre uma etapa e a outra */
  rotate() {
    const g = this.g, len = g.arena.reconfigurar?.(this.stage + 1) || 0; g.cine = true; g.hud.cine(true); g.clearHazards(); g.input.flush(); this.turn = { t: 0, len: len + .5 };
    g.audio.tone(60, 38, len, .3, 'sawtooth', { a: .5, wet: .8 }); g.audio.noise(len, .25, 90, 260, { Q: .8, a: .6 }); g.shake(.4); g.hud.talk('', 'O Castelo se move. As salas giram e trocam de lugar.');
  }
  turning(dt) {
    const g = this.g, T = this.turn, P = g.player; T.t += dt; P.vel.set(0, 0, 0); g.shake(dt * .5); if (T.t < T.len) return;
    this.turn = null; this.stage++; g.cine = false; g.hud.cine(false); g.hud.talk(); g.input.flush();
    P.hp = P.hpGhost = Math.min(P.maxHp, P.hp + P.maxHp * .25);
    g.mark = { ...CASTELO(this.stage), bout: g.bout }; this.open();
  }
  leave() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.audio.sting('win'); g.hud.cine(true); }
  frame(dt) { const g = this.g; this.et += dt; this.once('say', .6, () => g.hud.talk('', 'O caminho das escadas se abre para fora do Castelo.')); this.once('dark', 3.0, () => g.hud.dark(true)); return this.et > 3.9; }
  cam() {
    if (this.turn) { const v = this.g.arena.vista, k = smooth(0, this.turn.len, this.turn.t); return { pos: v.pos.clone().add(V(-4 + k * 8, 0, 0)), look: v.look, fov: v.fov, kp: this.turn.t < .1 ? 200 : 2 }; }
    const P = this.g.player, d = yawDir(P.yaw); return { pos: P.pos.clone().addScaledVector(d, 3.4).setY(1.7), look: P.pos.clone().setY(1.25), fov: 46, kp: 2 };
  }
  next() { return SANATORIO(); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); }
  dispose() { this.g.hud.talk(); if (!this.built) return; this.sq.dispose(); this.built = false; this.g.hud.cine(false); this.g.hud.dark(false); }
}

// ================================================================================================================ os lobos espectrais
export const LOBOS = () => ({ boss: 'infinitoLobo', arena: 'waverlyPatio', task: Matilha, retry: 'Tentar de novo a partir do pátio' });
/** quantos vêm em cada leva */
export const LEVAS = [3, 4];
const MOON = '#cfe0ff', GHOST = '#46ff9a';
const WOLF_MOVES = [{ id: 'bite', from: 2.3, w: 3 }, { id: 'pounce', from: 5.0, w: 1 }];
const LOBO_ATTACKS = {
  bite: { hits: [h(.62, 9, { fin: 1, heavy: 1, s: { type: 'arc', r: 2.6, a: 70 } })], moves: [[.30, .62, 1.6, 9]], range: [0, 9], w: [3] },
  pounce: { hits: [{ t: 1.05, kind: 'r', dmg: 12, s: { type: 'circle', r: 2.1 }, heavy: 1 }], leap: [.60, 1.05], range: [2.5, 14], w: [1.4] },
};
/** o luar sobre um ponto do pátio */
const lit = (A, p) => !!A.luar?.some(l => Math.hypot(p.x - l.x, p.z - l.z) < l.r + .6);
/** sem luar não há corpo: nada o acerta, empurra ou agarra */
function spectral(B) {
  const damage = B.damage, react = B.react;
  Object.defineProperties(B, {
    moonlit: { get() { return lit(this.g.arena, this.pos); }, configurable: true },
    hittable: { get() { return !this.dead && !this.inv && this.fig.group.visible && this.moonlit; }, configurable: true },
    solid: { get() { return !this.dead && this.airY < 1 && this.fig.group.visible && this.moonlit; }, configurable: true },
    damage: { value(d, post, o) { if (this.moonlit) return damage.call(this, d, post, o); const P = this.g.player.pos; if ((this.missed || 0) < this.g.time - .25 && Math.hypot(P.x - this.pos.x, P.z - this.pos.z) < 4) { this.missed = this.g.time; this.g.fx.puff(this.pos.clone().setY(.9), '#1c6a44', 4, .8, 1.4, .5); this.g.audio.vanish(); } }, configurable: true },
    react: { value(k, d, o) { return this.moonlit ? react.call(this, k, d, o) : false; }, configurable: true },
    handPos: { value(hh, o = V()) { return this.rig.world('head', o); }, configurable: true },
    swingFx: { value() { const g = this.g, d = yawDir(this.yaw); g.fx.sparks(this.rig.world('head').addScaledVector(d, .3), GHOST, 10, 6, { dir: d }); g.audio.swing(0); }, configurable: true },
  });
}
/** o facho de luar sobre cada mancha do chão: é por ele que se vê onde os lobos têm corpo */
function beam(r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .62, r, 11, 40, 1, true).translate(0, 5.5, 0), new THREE.ShaderMaterial({ ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 n,e;varying float y;void main(){y=position.y/11.;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,e;varying float y;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.42,.54,.82)*pow(f,2.)*.16*pow(1.-y,1.4),1.);}' }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(r * .88, r, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ ...LIT_ADD, color: '#5a78b0', transparent: true, opacity: .4, depthWrite: false }));
  ring.position.y = .03; m.add(ring); m.frustumCulled = false; return m;
}
export class Matilha {
  constructor(g, leg) { this.g = g; this.wave = leg?.wave || 0; this.built = false; this.et = 0; this.done = {}; this.beams = []; this.t = 0; }
  get idle() { return true; } get staged() { return this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; }
  get foes() { return this.sq?.live.length ? this.sq.live : [this.g.boss]; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  build() {
    const g = this.g; this.built = true; const lead = g.boss, Boss = Object.getPrototypeOf(lead).constructor;
    lead.pool ||= [lead]; while (lead.pool.length < 3) lead.pool.push(new Boss(g, new SpectralWolf(), 'infinitoLobo'));
    this.sq = new Squad(g, 3, { down: B => { g.fx.puff(B.pos.clone().setY(.8), '#1c6a44', 14, 1.4, 2.4, .7); this.tell(); } });
    for (const B of this.sq.all) { if (!B.spectral_) { B.spectral_ = 1; spectral(B); } B.fig.boss = B; }
    this.beams = g.arena.luar.map(l => { const m = beam(l.r); g.scene.add(m); return { m, l }; });
    g.cine = false; g.hud.cine(false); g.hud.dark(false); this.open();
  }
  open() { const g = this.g; this.left = LEVAS[this.wave]; this.gap = this.wave ? 1.4 : .6; this.tell(); g.hud.phaseCard(this.wave ? 'Eles voltam' : 'O pátio do sanatório', this.wave ? 'Segunda leva' : 'Lobos espectrais'); g.audio.bell(); }
  tell() { const n = this.left + (this.sq?.live.length || 0), e = document.querySelector('#bn'); if (e) e.textContent = n > 1 ? `Lobos espectrais, faltam ${n}` : 'Lobo espectral, o último'; }
  send() {
    const g = this.g, B = this.sq.free; if (!B) return; const P = g.player.pos;
    const spots = [0, 1, 2, 3].map(i => V(Math.sin(i * 1.571 + .785) * 11.5, 0, Math.cos(i * 1.571 + .785) * 11.5)).sort((a, b) => b.distanceTo(P) - a.distanceTo(P)), from = spots[Math.random() * 2 | 0];
    B.enlist(this.sq, from, face(from.x, from.z, P.x, P.z)); B.fig.u.uDissolve.value = 0; B.fig.boss = B; B.goal = from.clone().multiplyScalar(.6); B.st = 'enter'; B.t = 0; this.left--; this.tell();
    g.fx.puff(from.clone().setY(.6), '#1c6a44', 12, 1.2, 1.8, .7); g.audio.tone(300, 520, 1.1, .08, 'sine', { a: .4, wet: .9 });
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; this.t += dt; S.step(dt); if (g.over) return;
    this.once('h', .8, () => g.hud.talk('Harry', 'Lobos espectrais. As lâminas passam por eles: só sob o luar têm corpo.'));
    this.once('q', 6.0, () => g.hud.talk());
    S.drill(dt, WOLF_MOVES);
    if (this.left > 0 && S.live.length < 3 && (this.gap -= dt) < 0) { this.gap = 1.3; this.send(); }
    for (const B of S.live) if (Math.random() < dt * 10) g.fx.sparks(B.rig.world('chest').add(V(rand(-.4, .4), rand(-.3, .4), rand(-.4, .4))), GHOST, 1, .5, { life: .7, g: -1 });
    if (!this.left && !S.live.length && S.all.every(B => B.dead || B.out)) {
      if ((this.rest = (this.rest || 0) + dt) < 1.4) return; this.rest = 0;
      if (this.wave === LEVAS.length - 1) return this.clear();
      this.wave++; const P = g.player; P.hp = P.hpGhost = Math.min(P.maxHp, P.hp + P.maxHp * .25); g.mark = { ...LOBOS(), wave: this.wave, bout: g.bout, retry: 'Tentar de novo a partir da segunda leva' }; this.open();
    }
  }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.audio.sting('win'); g.hud.cine(true); g.hud.talk(); }
  frame(dt) { const g = this.g; this.et += dt; this.once('say', .6, () => g.hud.talk('', 'Os lobos se desfazem na chuva.'), this.et); this.once('dark', 2.8, () => g.hud.dark(true), this.et); return this.et > 3.7; }
  cam() { const P = this.g.player, d = yawDir(P.yaw); return { pos: P.pos.clone().addScaledVector(d, 3.6).setY(1.9), look: P.pos.clone().setY(1.2), fov: 48, kp: 2 }; }
  next() { return ALA(); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  render(dt) {
    const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build();
    for (const { m, l } of this.beams) m.position.set(l.x, 0, l.z);
    for (const B of this.sq.all) B.fig.moon = B.moonlit ? 1 : .0; this.sq.render(dt);
  }
  dispose() { for (const { m } of this.beams) { m.removeFromParent(); m.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } this.beams = []; this.g.hud.talk(); if (!this.built) return; this.sq.dispose(); this.built = false; this.g.hud.cine(false); this.g.hud.dark(false); }
}

// ================================================================================================================ Brok
/** o gigante parado: em pé, pés afastados, os braços soltos e compridos */
const BROK = { ...L2B_POSES.broad };
/** de onde os golpes saem: braços livres, punhos fechados */
const ARMS = { hang: 0, two: 0, arm: 0, fR: .9, fL: .9, Rp: [-1, -.2, -.4], Lp: [1, -.2, -.4], Rg: [0, -.4, 1], Lg: [0, -.4, 1] };
const bc = (k, o) => clip(BROK, k, { blend: .25, ...o });
const brokClips = {
  ...bossClips,
  intro: bc([K(0, { ...ARMS, h: [0, .62, 0], s: [34, 0, 0], R: [-.4, .5, .4], L: [.4, .5, .4] }), K(1.0, {}), K(1.9, { h: [0, .93, 0], s: [-12, 0, 0], hd: [-22, 0, 0], R: [-.8, 1.4, -.1], L: [.8, 1.4, -.1] }, 'out'), K(2.6, BROK)]),
  stomp: bc([K(0, {}), K(.55, { ...ARMS, h: [0, .93, 0], s: [-6, 0, 0], R: [-.7, 1.1, .1], L: [.7, 1.1, .1], RF: [-.20, .42, .14, -14, -18] }), K(1.12, { RF: [-.20, .55, .16, -14, -24], s: [-10, 0, 0] }), K(1.30, { h: [0, .72, .04], s: [24, 0, 0], RF: [-.24, 0, .18, -14, 0], R: [-.6, .75, .2], L: [.6, .75, .2] }, 'in'), K(1.75, {}), K(2.5, BROK)]),
  swat: bc([K(0, {}), K(.75, { ...ARMS, h: [0, .84, -.04], hr: [0, -22, 0], s: [0, -36, 0], R: [-.86, 1.42, -.30], L: [.45, 1.1, .3], hd: [0, 24, 0] }), K(1.12, {}), K(1.35, { hr: [0, 20, 0], s: [28, 32, 0], R: [.30, .66, .72], L: [.5, .9, -.2], h: [0, .70, .16] }, 'snap'), K(1.75, { R: [.56, .80, .40], s: [22, 40, 0] }), K(2.6, BROK)]),
  punch: bc([K(0, {}), K(.6, { ...ARMS, h: [0, .92, -.04], s: [-14, -14, 0], R: [-.42, 2.14, -.14], L: [.52, 1.2, .42] }), K(1.20, { R: [-.40, 2.20, -.20], s: [-18, -16, 0] }), K(1.45, { h: [0, .56, .20], s: [46, 12, 0], R: [-.10, .24, .86], L: [.5, .8, -.1], hd: [-14, 0, 0] }, 'snap'), K(2.2, {}), K(3.0, BROK)]),
  slam: bc([K(0, {}), K(.65, { ...ARMS, h: [0, .94, 0], s: [-18, 0, 0], R: [-.24, 2.18, -.1], L: [.24, 2.18, -.1], hd: [-12, 0, 0] }), K(1.30, { s: [-22, 0, 0] }), K(1.52, { h: [0, .52, .16], s: [50, 0, 0], R: [-.24, .20, .78], L: [.24, .20, .78], hd: [-18, 0, 0] }, 'snap'), K(2.3, {}), K(3.1, BROK)]),
  broken: bc([K(0, {}), K(.5, { ...ARMS, h: [0, .52, .08], s: [42, 0, 6], R: [-.50, .16, .50], L: [.34, .66, .36], RF: [-.22, 0, .24, -14, 0], LF: [.24, .06, -.34, 14, 46], hd: [20, 0, 0] }), K(99, {})]),
  recoil: bc([K(0, {}), K(.25, { ...ARMS, s: [-20, 14, 0], h: [0, .86, -.12], R: [-.8, 1.2, -.2], L: [.7, 1.3, .1] }, 'out'), K(1.3, BROK)]),
  execHit: bc([K(0, {}), K(.3, { s: [-18, 0, 0] }), K(1.4, BROK)]),
  /* na escalada: curvado sobre o paredão, o braço que desce sobre os degraus, e a queda */
  lean: bc([K(0, {}), K(.9, { ...ARMS, h: [0, .90, 0], s: [10, 0, 0], hd: [-6, 0, 0], R: [-.62, 1.18, .44], L: [.62, 1.18, .44] }), K(999, {})]),
  swatUp: bc([K(0, { ...ARMS, h: [0, .90, 0], s: [10, 0, 0], R: [-.62, 1.18, .44], L: [.62, 1.18, .44] }), K(.55, { s: [4, -20, 0], R: [-.80, 1.90, -.10] }), K(.95, { s: [20, 22, 0], R: [.02, 1.52, .72] }, 'snap'), K(1.5, {}), K(2.1, { s: [10, 0, 0], R: [-.62, 1.18, .44] })]),
  fallDown: bc([K(0, { ...ARMS, s: [10, 0, 0] }), K(.6, { s: [-20, 0, 0], hd: [-26, 0, 0], R: [-.8, 1.5, 0], L: [.8, 1.5, 0] }, 'out'), K(1.8, { h: [0, .52, .1], s: [34, 0, 8], R: [-.5, .4, .5], L: [.5, .4, .5], hd: [24, 0, 0] }, 'in'), K(3.0, { h: [0, .30, .32], s: [68, 0, 10], R: [-.6, .12, .8], L: [.6, .12, .8] }, 'in'), K(999, {})]),
};
/** o gelo que o soco deixa: quem pisa anda mais devagar */
class Ice {
  constructor(g, at, r = 3.6) {
    this.g = g; this.p = at.clone().setY(0); this.r = r; this.t = 0; this.life = 7;
    const mat = (c, o) => new THREE.MeshBasicMaterial({ ...LIT_ADD, color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    const geo = new THREE.CircleGeometry(r, 28); const P = geo.attributes.position; for (let i = 1; i < P.count; i++) { const k = .82 + .18 * Math.abs(Math.sin(i * 2.7)); P.setXY(i, P.getX(i) * k, P.getY(i) * k); }
    this.m = new THREE.Group(); const disc = new THREE.Mesh(geo, mat('#3a7ea8', .34)), rim = new THREE.Mesh(new THREE.RingGeometry(r * .8, r * .94, 28), mat('#a8e4ff', .22)); disc.rotation.x = rim.rotation.x = -Math.PI / 2; disc.position.y = .03; rim.position.y = .04; this.m.add(disc, rim); this.m.position.copy(this.p); g.scene.add(this.m);
  }
  has(q) { return Math.hypot(q.x - this.p.x, q.z - this.p.z) < this.r * .92; }
  step(dt) { this.t += dt; const k = Math.min(1, this.t * 6, (this.life - this.t) / 1.2); this.m.scale.setScalar(clamp(this.t * 5, .2, 1)); this.m.children[0].material.opacity = .34 * k; this.m.children[1].material.opacity = .22 * k; if (Math.random() < dt * 5) { const a = rand(6.28), d = Math.sqrt(Math.random()) * this.r; this.g.fx.sparks(V(this.p.x + Math.sin(a) * d, .1, this.p.z + Math.cos(a) * d), ICE, 1, .8, { life: .7, g: -1 }); } return this.t < this.life; }
  dispose() { this.m.removeFromParent(); for (const c of this.m.children) { c.geometry.dispose(); c.material.dispose(); } }
}
/** o soco que congela: o punho cai onde o herói estava quando subiu; ali fica o gelo */
const freeze = (B, g) => {
  const P = g.player.pos, d = V(P.x - B.pos.x, 0, P.z - B.pos.z), L = clamp(d.length(), 6, 13); d.setLength(L); const at = B.pos.clone().add(d).setY(0), wait = .95 / B.rate;
  g.audio.tone(200, 90, wait, .14, 'sawtooth', { a: .3 });
  g.addHaz({ t: 0, delay: wait, inside: Q => Math.hypot(Q.pos.x - at.x, Q.pos.z - at.z) < 3.4, step(dt) {
    this.t += dt; if (this.t < wait) return true; const f = g.fx; f.crack(at, 4.2, 5, ICE); f.glass(at.clone().setY(.6), { a: ICE, b: '#1b4a8a', hot: '#f4fdff', style: 4 }, 30, 10); f.puff(at.clone().setY(.4), '#dcf2ff', 14, 2.4, 6, .5, 1); f.dustRing(at, 3.6); g.audio.boom(1.2); g.audio.glass(1); g.shake(.5); lights.flash(at.clone().setY(1.5), ICE, 18, .4, 1.6);
    if (Math.hypot(g.player.pos.x - at.x, g.player.pos.z - at.z) < 3.4) g.player.receive({ kind: 'r', dmg: 18, heavy: 1, boss: true, by: B, src: B.pos.clone() });
    g.task?.ice?.(at); return false;
  } });
};
const circle = r => ({ type: 'circle', r }), arc = (r, a) => ({ type: 'arc', r, a });
const BROK_ATTACKS = {
  stomp: { hits: [{ t: 1.30, kind: 'r', dmg: 20, s: circle(7.6), heavy: 1, foot: 1 }], rings: [{ t: 1.32, v: 12, max: 20 }], moves: [[.2, .9, 6, 4]], range: [0, 9], w: [3] },
  swat: { hits: [{ t: 1.35, kind: 'p', dmg: 18, hand: 'R', fin: 1, heavy: 1, s: arc(11, 85) }], moves: [[.2, 1.0, 8, 4]], range: [0, 13], w: [2.6] },
  punch: { hits: [], cues: [[.50, freeze]], range: [6, 40], w: [2.4] },
  slam: { hits: [{ t: 1.52, kind: 'r', dmg: 24, s: circle(9), heavy: 1 }], rings: [{ t: 1.54, v: 11, max: 22 }, { t: 2.1, v: 11, max: 22 }], moves: [[.2, 1.1, 7, 4]], range: [0, 11], w: [1.4] },
};
const BROK_BODY = {
  /** a barra acaba: ele não cai, é a escalada */
  lastHold() { this.hp = 1; this.g.task?.fell?.(); return true; },
  hitPoint(from) { const d = V(from.x - this.pos.x, 0, from.z - this.pos.z), l = d.length() || 1; d.divideScalar(l); return this.pos.clone().addScaledVector(d, Math.min(l * .7, this.girth)).setY(rand(.9, 1.8)); },
};
/** o Domínio de Arquimedes anula a Aura: não há carga, habilidade, supremo nem forma, e a lâmina fica nua */
function void_(g) {
  for (const who of [g.player, ...(g.trio?.party || [])]) { who.energy = 0; }
  const P = g.player; P.awake = P.awake > 0 ? .01 : 0; P.wind = P.wind > 0 ? .01 : 0; if (P.buff) for (const k in P.buff) if (P.buff[k] > 0) P.buff[k] = .01; P.stored = 0;
}
const NO_AURA = {
  seal(id) { return !this.g.over && (id === 'ult' || id === 'awaken' || SKILLS[id] && !SKILLS[id].gun) ? 'Aqui a Aura é anulada' : ''; },
  fizzle() { const g = this.g, P = g.player; if ((this.said || 0) > g.time - .7) return; this.said = g.time; g.fx.puff(P.chest(), '#8a8f9c', 7, .7, 1.2, .4); g.audio.tone(220, 90, .35, .14, 'sine', { wet: .5 }); g.hud.call('Aqui a Aura é anulada', '#c4cbd8', 1); },
};
/** o Brok com o capacete: as pedras são peças à parte */
const dressed = g => { const F = g.boss.fig; if (!F.stones) dressUp(F); return F; };
const CHAO = () => ({ boss: 'brok', arena: 'arquimedes', task: Chao, retry: 'Tentar de novo a partir de Brok' });
export class Chao {
  constructor(g) { this.g = g; this.t = 0; this.et = 0; this.done = {}; this.entering_ = true; this.patches = []; this.cold = false; }
  get idle() { return true; } get entering() { return this.entering_; } get staged() { return this.entering_ || this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; }
  /** quanto se anda: no gelo, menos */
  get pace() { return this.cold ? .55 : 1; }
  /** um gigante não se executa: a postura quebrada é a janela de dano */
  exec() { return true; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  resume() { this.entering_ = false; }
  ice(at) { this.patches.push(new Ice(this.g, at)); }
  hit() { } won() { }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; dressed(g).stones.reset(); void_(g); if (g.over) return; this.t += dt;
    if (this.entering_) {
      this.once('set', 0, () => { g.arena.setPhase(0, true); P.pos.set(0, 0, 13); P.yaw = Math.PI; B.seize('scene', 'intro'); B.pos.set(0, 0, -6); B.yaw = 0; B.inv = true; B.gone = false; g.cine = true; g.hud.cine(true); g.hud.dark(false); g.audio.music(-1); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); });
      this.once('roar', 1.6, () => { g.audio.roar(); g.shake(.6); });
      this.once('go', 3.0, () => { this.entering_ = false; g.cine = false; g.hud.cine(false); B.set('idle'); B.an.stop(.4); B.wait = .8; B.inv = false; g.lock = true; g.input.flush(); g.audio.music(1); g.hud.phaseCard(...B.C.phases[0]); }); return;
    }
    this.cold = false; this.patches = this.patches.filter(q => { const alive = q.step(dt); if (!alive) q.dispose(); else if (q.has(P.pos)) this.cold = true; return alive; });
    if (Math.random() < dt * 14) { const p = B.rig.world(pick(['chest', 'head', 'haR', 'haL'])); g.fx.puff(p, '#cfe8ff', 1, .8, .9, .5, .6); }
  }
  fell() {
    const g = this.g, B = g.boss; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.shut(); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); for (const q of this.patches) q.dispose(); this.patches = []; g.hud.cine(true); g.audio.music(-1); this.et = 0; this.done = {}; this.from = B.pos.clone(); B.inv = true; B.seize('scene', 'recoil'); g.audio.roar(); g.shake(.7);
  }
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.et += dt, once = (k, at, fn) => this.once('e' + k, at, fn, t), A = g.arena; P.vel.set(0, 0, 0); B.vel.set(0, 0, 0);
    once('say', .4, () => { g.hud.talk('', 'Brok cambaleia até o paredão do norte.'); });
    once('walk', 1.2, () => { B.an.play(brokClips.lean); });
    const k = smooth(1.0, 3.6, t); B.pos.lerpVectors(this.from, A.encosto, k); B.yaw = turnTo(B.yaw, Math.PI, 3 * dt); if (k > 0 && k < 1 && Math.random() < dt * 4) { g.audio.boom(.5); g.shake(.2); g.fx.dustRing(B.pos, 5); }
    once('rock', 3.6, () => { A.setPhase(1); g.audio.boom(1.8); g.audio.noise(2.4, .4, 120, 60, { Q: .7 }); g.shake(.8); for (const p of A.escalada) g.fx.puff(p.clone(), '#8a8490', 16, 2.6, 4, .7, 1.2); g.hud.talk('', 'O impacto racha a rocha, e do paredão saltam degraus.'); });
    once('dark', 7.2, () => { g.hud.talk(); g.hud.dark(true); }); return t > 8.0;
  }
  cam() {
    const g = this.g, B = g.boss;
    if (g.over === 'exit') return this.et < 3.4 ? { pos: V(B.pos.x + 17, 8, B.pos.z + 14), look: B.pos.clone().setY(8), fov: 52, kp: 3 } : { pos: V(15, 11, 2), look: V(-2, 8, -22), fov: 52, kp: 3 };
    return { pos: V(5 - this.t, 2.4, 17), look: V(0, 8.5, -6), fov: 54, kp: this.t < .1 ? 300 : 2 };
  }
  next() { return ESCALADA(); }
  dispose() { for (const q of this.patches) q.dispose(); this.patches = []; const g = this.g; g.hud.talk(); g.hud.dark(false); g.hud.cine(false); }
}

// ================================================================================================================ a escalada
const ESCALADA = () => ({ boss: 'brok', arena: 'arquimedes', task: Escalada, retry: 'Tentar de novo a partir da escalada' });
/** as pedras, na ordem em que se quebram: a testa por último */
const ORDER = [2, 1, 0];
export class Escalada {
  constructor(g) { this.g = g; this.t = 0; this.et = 0; this.done = {}; this.at = null; this.i = -1; this.stone = 0; this.sub = 'walk'; this.wait = 0; this.beat = null; this.jump = null; this.built = false; this.alone = true; }
  get idle() { return true; } get entering() { return this.t < 1.6; }
  get staged() { return !!this.at || this.entering || this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; }
  get aloft() { return !!this.at; }
  get left() { return 3 - this.stone; }
  get prompt() {
    if (this.g.over) return '';
    if (this.sub === 'walk' && this.near()) return 'grab|Subir na rocha'; return '';
  }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  foot() { const L = this.g.arena.escalada[0]; return V(L.x, 0, L.z + 2.4); }
  near() { const p = this.g.player.pos, f = this.foot(); return Math.hypot(p.x - f.x, p.z - f.z) < 3.2; }
  grab() { if (this.g.over || this.sub !== 'walk' || !this.near()) return false; this.leap(this.g.arena.escalada[0], 0, .7, 1.2); this.sub = 'leap'; return true; }
  exec() { return true; }
  hit() { } won() { }
  build() {
    const g = this.g, B = g.boss, P = g.player, A = g.arena; this.built = true; dressed(g).stones.reset(); A.setPhase(1, true);
    B.seize('scene', 'lean'); B.pos.copy(A.encosto); B.yaw = Math.PI; B.gone = false; B.inv = true; B.hp = B.hpGhost = B.maxHp; B.bulk = () => [];
    g.down.length = 0; g.bench = {}; P.hp = P.hpGhost = P.maxHp; P.pos.set(-7.5, 0, -13); P.yaw = g.camYaw = Math.PI; g.cine = true; g.hud.cine(true); g.hud.dark(false); g.audio.music(-1); const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look);
  }
  /** um salto em arco até `to` (os pés), em `dur` segundos, `up` metros acima da reta */
  leap(to, i, dur = .62, up = 1.6, then) {
    const g = this.g, P = g.player, from = this.at ? this.at.clone() : V(P.pos.x, 0, P.pos.z); this.jump = { from, to: to.clone(), i, t: 0, dur, up, then }; this.at = from.clone(); g.audio.dodge(1); P.an.play(P.clips.cling); P.fig.ghost('#ffffff', .3); g.fx.puff(from.clone().setY(from.y + .2), '#cfc8d4', 5, .8, 1.6, .4);
  }
  press(dt) {
    const g = this.g, b = this.beat; if (!b) { /* outro herói tomou o lugar do que caiu: a vez recomeça */ this.sub = 'rest'; this.wait = .8; return null; } b.t += dt; let res = null; for (const k of ['light', 'heavy', 'parry', 'dodge']) if (g.input.buffered(k, .1)) { g.input.consume(k); if (b.t > .15) res = k === b.key && b.good; }
    if (res === null && b.late) res = false; if (res === null) return null; this.beat = null; g.hud.ink.hit(res); return res;
  }
  ask(key, max) { const d = this.g.diff.dmg; this.g.input.flush(); if (!this.told_) { this.told_ = true; this.g.hud.hint('Aperte o botão quando o anel fechar', '#dcd8ea', 1); } this.beat = new Beat(key, max * (d < 1 ? 1.3 : d > 1 ? .85 : 1), 'brok' + this.sub + this.i + this.stone + (this.n = (this.n || 0) + 1)); }
  hurt(k) {
    const g = this.g, P = g.player; P.damage(P.maxHp * k * g.diff.dmg); g.audio.hurt(); g.shake(.5); g.input.rumble(.9, .6, 260); P.fig.flash('#ff8070', .9, 7); g.fx.sparks(P.chest(), '#ff6a5a', 18, 9);
    if (P.hp > 0) return false; P.hp = 0; P.set('dead', 'die'); this.beat = null; this.sub = 'rest'; this.wait = .8; g.onDeath(); return true;
  }
  /** o braço dele desce sobre o degrau */
  swipe() { const g = this.g; g.boss.an.play(brokClips.swatUp); g.audio.noise(.9, .3, 100, 420, { Q: .8, a: .5 }); this.sub = 'swipe'; this.wait = .28; this.asked = false; }
  step(dt) {
    const g = this.g, B = g.boss, P = g.player; if (!this.built) this.build(); void_(g); this.t += dt; B.inv = true; B.gone = false; B.vel.set(0, 0, 0); if (B.st !== 'scene') B.seize('scene', 'lean');
    if (g.over) return;
    this.once('say', .2, () => g.hud.talk('', 'Lá em cima, o capacete. Pelos degraus, até a altura dele.'));
    this.once('go', 1.6, () => { g.cine = false; g.hud.cine(false); g.input.flush(); g.audio.music(3); g.hud.phaseCard('Três pedras no capacete', 'A escalada'); });
    this.once('quiet', 4.2, () => g.hud.talk());
    if (this.entering) { P.vel.set(0, 0, 0); return; }
    if (this.sub === 'walk') { this.at = null; P.alt = 0; if (P.st === 'haul') P.toMove(); if (this.locked) { this.locked = false; g.cine = false; g.input.flush(); } return; }
    /* nos degraus os botões são só os do anel: o herói não ataca nem esquiva por conta própria */ this.locked = true; g.cine = true;
    P.st = 'haul'; P.t = 0; P.vel.set(0, 0, 0); P.inv = .2; P.pending = null;
    const J = this.jump;
    if (J) {
      const k = Math.min(1, (J.t += dt) / J.dur); this.at.lerpVectors(J.from, J.to, k); this.at.y += Math.sin(k * Math.PI) * J.up;
      if (k >= 1) { this.jump = null; if (J.i !== undefined) this.i = J.i; g.fx.puff(J.to.clone().setY(J.to.y + .1), '#cfc8d4', 6, 1, 2, .4); g.audio.land(1); if (J.then) J.then(); else if (this.i < 0) { this.at = null; this.sub = 'walk'; P.alt = 0; P.toMove(); } else { this.sub = 'rest'; this.wait = .55; } }
    }
    if (this.at) { P.pos.set(this.at.x, 0, this.at.z); P.alt = this.at.y; if (this.sub !== 'strike') P.yaw = face(this.at.x, this.at.z, B.pos.x, B.pos.z); }
    if (J) return;
    if (this.sub === 'rest') { if ((this.wait -= dt) <= 0) this.swipe(); return; }
    if (this.sub === 'swipe') {
      if (!this.asked) { if ((this.wait -= dt) <= 0) { this.asked = true; this.ask('dodge', 1.05); } return; }
      const res = this.press(dt); if (res === null) return; const L = g.arena.escalada[this.i];
      if (res) { this.sub = 'leap'; g.fx.dustRing(L.clone(), 2); this.leap(L, this.i, .42, 1.3, () => { this.sub = 'ready'; this.wait = .45; }); }
      else { g.fx.chunks(L.clone().setY(L.y + .4), 16, 9, '#66605c'); g.audio.boom(1); if (this.hurt(.16)) return; this.sub = 'leap'; const back = this.i - 1, to = back < 0 ? this.foot() : g.arena.escalada[back]; this.leap(to, back, .8, .6); g.hud.call('O degrau treme', '#ff8a90', 1); }
      return;
    }
    if (this.sub === 'ready') { if ((this.wait -= dt) <= 0) { const top = this.i >= g.arena.escalada.length - 1; this.sub = top ? 'aim' : 'jump'; this.ask(top ? 'heavy' : 'light', 1.3); } return; }
    if (this.sub === 'jump') {
      const res = this.press(dt); if (res === null) return;
      if (res) { this.sub = 'leap'; this.leap(g.arena.escalada[this.i + 1], this.i + 1, .7, 1.8); }
      else { if (this.hurt(.07)) return; this.sub = 'rest'; this.wait = .5; g.hud.call('A rocha escorrega', '#ff8a90', 1); g.audio.noise(.3, .4, 800, 200, { Q: 1 }); }
      return;
    }
    if (this.sub === 'aim') {
      const res = this.press(dt); if (res === null) return;
      if (res) this.strike(); else { if (this.hurt(.12)) return; this.sub = 'rest'; this.wait = .6; g.hud.call('O golpe passa', '#ff8a90', 1); }
    }
  }
  /** do degrau até a pedra, o golpe, e de volta */
  strike() {
    const g = this.g, B = g.boss, P = g.player, k = ORDER[this.stone], s = B.fig.stones.at(k), home = g.arena.escalada[this.i]; this.sub = 'strike';
    const to = s.clone().add(V(0, -1.3, -1.5)); P.yaw = face(to.x, to.z, s.x, s.z);
    this.leap(to, this.i, .5, 1.0, () => {
      B.fig.stones.crack(k); this.stone++; B.hp = B.hpGhost = Math.max(1, B.maxHp * this.left / 3); B.an.impulse(-220, rand(-90, 90)); B.fig.flash('#ffffff', 1, 10);
      const f = g.fx, p = B.fig.stones.at(k); P.an.play(P.clips.heavy); f.glass(p, { a: ICE, b: '#1b4a8a', hot: '#f4fdff', style: 4 }, 36, 12); f.star(p, ICE, 3.6, .25, 3); f.sparks(p, ICE, 40, 15, { life: .9 }); f.hitMark(P.pal, p, 2, yawDir(P.yaw), 'Steel'); lights.flash(p, ICE, 26, .6, 2); g.hitstop(.14); g.shake(.8); g.impact(.8, '#e8f8ff', p); g.audio.glass(1.4); g.audio.boom(1.4); g.input.rumble(1, .8, 300);
      if (this.stone >= 3) return this.fall_();
      this.sub = 'leap'; this.leap(home, this.i, .55, 1.2);
    });
  }
  fall_() {
    const g = this.g, B = g.boss; g.over = 'exit'; g.endT = 0; g.cine = true; g.hud.cine(true); g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.audio.roar(); g.slow(.45, .8); this.et = 0; this.done = {}; this.sub = 'down'; this.beat = null; B.an.play(brokClips.fallDown); this.leap(g.arena.escalada[this.i], this.i, .6, 1.0, () => { });
  }
  frame(dt) {
    const g = this.g, B = g.boss, P = g.player, t = this.et += dt, once = (k, at, fn) => this.once('e' + k, at, fn, t);
    P.st = 'haul'; P.vel.set(0, 0, 0); const J = this.jump; if (J) { const k = Math.min(1, (J.t += dt) / J.dur); this.at.lerpVectors(J.from, J.to, k); this.at.y += Math.sin(k * Math.PI) * J.up; if (k >= 1) this.jump = null; } if (this.at) { P.pos.set(this.at.x, 0, this.at.z); P.alt = this.at.y; }
    once('quake', 1.8, () => { g.audio.boom(1.4); g.shake(.8); g.fx.dustRing(B.pos, 8); });
    once('ground', 2.9, () => { g.audio.boom(2.2); g.shake(1); g.input.rumble(1, 1, 600); g.fx.puff(B.pos.clone().setY(1), '#cfd8e8', 36, 4, 10, .8, 2); g.fx.dustRing(B.pos, 11); g.fx.chunks(B.pos.clone(), 40, 12, '#66605c'); g.hud.talk('', 'As três pedras se partiram. O gigante tomba.'); });
    once('dark', 5.6, () => { g.hud.talk(); g.hud.dark(true); }); return t > 6.4;
  }
  cam() {
    const g = this.g, B = g.boss, P = g.player, H = V(B.pos.x, 14, B.pos.z - 1.5);
    if (this.entering) return { pos: V(-19, 7, -4), look: V(-1, 9, -21), fov: 54, kp: this.t < .1 ? 300 : 2 };
    if (g.over === 'exit') return { pos: V(-18 - this.et * .4, 9 - this.et * .6, -2), look: V(B.pos.x, Math.max(3, 12 - this.et * 3), B.pos.z - 3), fov: 52, kp: 2.4 };
    const at = this.at || P.pos, y = at.y, look = V(at.x, y + 1.2, at.z).lerp(H, this.sub === 'aim' || this.sub === 'strike' ? .45 : .22);
    const aim = this.sub === 'aim' || this.sub === 'strike'; return { pos: V(at.x - (aim ? 8.5 : 9.5), y + (aim ? 4.2 : 3.2), at.z + (aim ? 2.6 : 7.5)), look, fov: aim ? 56 : 50, kp: 4 };
  }
  next() { return CASEBRE(); }
  dispose() { const g = this.g, B = g.bossObj?.brok; if (B) delete B.bulk; this.beat = null; this.jump = null; g.player.alt = 0; if (this.locked) { this.locked = false; g.cine = false; } g.hud.talk(); g.hud.dark(false); g.hud.cine(false); }
}

Object.defineProperties(Chao.prototype, Object.getOwnPropertyDescriptors(NO_AURA)); Object.defineProperties(Escalada.prototype, Object.getOwnPropertyDescriptors(NO_AURA));

// ================================================================================================================ as entradas
const ONI_LOSE = ['O Castelo não solta', ['As garras vêm uma ou duas vezes: apare a segunda para abrir o Oni. O bote não se apara, saia debaixo.', 'Não deixe os Onis cercarem você: golpes pesados acertam quem está ao lado.']];
const oni = (base, o) => ({ ...base, ...o, title: 'Castelo Infinito', vs: '#4a2410', phases: [['O reino dos Onis', 'Castelo Infinito']], lose: ONI_LOSE, task: Castelo, arena: 'infinito' });
/** quem aparece nas cenas e as figuras da horda */
const EXTRAS = ['infinitoOni', 'infinitoOniFogo', 'brok', 'oni', 'onifogo', 'harry', 'andromeda', 'dean', 'kenny', 'infinitoLobo', ...TRIO];
export const INFINITO = {
  /** o começo do capítulo, e quem segura o lugar do chefe nas passagens: não aparece */
  infinito: {
    battle: 1, part: 1, cold: 1, name: 'Castelo Infinito', fig: 'oni', art: 'brok', focus: [.45, .16], attacks: {}, clips: bossClips, stance: NEUTRAL, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [100], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#ffd8b0', eye: 1.7, arena: 'casaHarry',
    then: EXTRAS, legs: ['casaHarry', 'infinitoMansao', 'infinito', 'waverly', 'waverlyPatio', 'waverlyAla', 'arquimedes', 'casebre'], task: Passagem, title: 'Castelo Infinito', vs: '#2a1420', phases: [['', '']], win: ['', ''], lose: ['', ['']],
  },
  infinitoOni: oni(VALE.valeOni, { name: 'Oni', fig: 'oni' }),
  infinitoOniFogo: oni(VALE.valeOniFogo, { name: 'Oni da espada de fogo', fig: 'onifogo' }),
  infinitoLobo: {
    ...creature({
      name: 'Lobo espectral', figure: () => new SpectralWolf(), own: BODY, clips: stills({ bite: 1.3, pounce: 1.9 }), attacks: LOBO_ATTACKS, fallback: 'bite', special: 'pounce', rush: 'pounce', arena: 'waverlyPatio', task: Matilha, title: 'Sanatório Waverly Hills', phases: [['Só o luar os alcança', 'Lobos espectrais']],
      art: 'brok', focus: [.45, .16], eye: 1.2, wide: 1.4, vs: '#0c3a26', warm: '#c8ffe0', aura: [0, .5, .25],
      lose: ['A matilha fica no pátio', ['Fora do luar a lâmina passa por eles: espere dentro da mancha clara, ou leve o lobo até ela.', 'A mordida se apara. O bote não: saia debaixo.']],
    }, { hp: 240, block: .12, beside: .7, parried: 0, postureDecay: 9, gap: [[.5, 1.0]], brokenFor: 1 }),
    spared: 1,
  },
  brok: {
    battle: 1, part: 1, name: 'Brok', fig: 'brok', focus: [.45, .16], own: BROK_BODY, big: 5, back: 9, high: 4.6, girth: 3.1, spared: 1, attacks: BROK_ATTACKS, clips: brokClips, stance: BROK, style: { freq: .5, stride: .46, lean: 4 },
    tune: { phaseHp: [4600], postureDecay: 1.6, strikePosture: .4, rate: [1], gap: [[1.0, 1.7]], brokenFor: 4.6, tell: .6 }, opener: [['stomp']], special: 'slam', fallback: 'swat', aura: [.2, .5, .8], warm: '#d8f0ff', eye: 14, arena: 'arquimedes', task: Chao,
    title: 'O gigante de gelo renegado', vs: '#123048', phases: [['Setenta toneladas de gelo', 'Brok']], win: ['', ''],
    lose: ['O gelo cobre tudo', ['A varrida da mão se apara. Pisão e punhos, não: saia de perto.', 'Onde o punho cai fica gelo, e no gelo se anda devagar.', 'Os anéis que correm pelo chão se esquivam quando chegam em você.']],
  },
};
