// Ato III, capítulo 3.1, "O Rio Styx": o capítulo inteiro. A entrada de BOSSES (bosses.js pega HADES) e as três tarefas:
//   Furia      o Pecado da Ira: cada golpe leve que leva o enche de ira (mais forte e mais rápido); o golpe pesado fere mais e não a alimenta
//   Correntes  o gigante preso (a luta `guardian`, de guardian.js), com a chegada dele e o fim do capítulo depois
//   Margem     em cena: as Garras de Hades com Azrael e Gadreel, e o barco do barqueiro
// Cada uma é um Game.shift(): perder no gigante retoma no gigante.
import { V, yawDir, smooth } from '../../core/math.js';
import { Player } from '../player.js'; import { Binding } from '../guardian.js'; import { Cena } from '../ato1/pecado.js'; import { HEROES } from '../tuning.js';
import { bossClips } from '../../anim/bossClips.js'; import { clawClips, CS_ } from '../../anim/clawClips.js'; import { AT_EASE } from '../../anim/l1Poses.js'; import { L3A_POSES } from '../../anim/l3aPoses.js';
import { garra } from '../../characters/ato3/index.js'; import { Barco } from '../../characters/l3/barco.js';
import { PAL, lights } from '../../vfx/vfx.js';

Object.assign(PAL, { ira: { a: '#ff3a24', b: '#4a0406', hot: '#ffd4c0', style: 2 } });

// ================================================================================================================ o Pecado da Ira
const arc = (r = 2.9, a = 75) => ({ type: 'arc', r, a }), hit = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 };
/** os tempos casam com clawClips; furia (o golpe da ira cheia) usa o corpo de slam */
const IRA_ATTACKS = {
  rake: { hits: [hit(.74, 10), hit(1.28, 14, { ...fin, hand: 'L' })], moves: [[.40, .74, 1.6, 10], [.95, 1.28, 1.6, 9]], range: [0, 9], w: [3, 2.4] },
  frenzy: { hits: [hit(.66, 7), hit(1.08, 7, { hand: 'L' }), hit(1.50, 8), hit(2.20, 16, { ...fin, s: arc(3.2, 80) })], moves: [[.36, .66, 1.6, 9], [.85, 1.08, 1.6, 8], [1.3, 1.5, 1.6, 8], [1.9, 2.2, 1.6, 11]], range: [0, 8], w: [1.4, 2.4] },
  clutch: { hits: [{ t: 1.10, kind: 'r', dmg: 17, hand: 'R', s: arc(2.8, 55), heavy: 1 }], moves: [[.75, 1.10, 1.3, 14]], range: [0, 10], w: [1.4, 1.5] },
  slam: { hits: [{ t: 1.0, kind: 'r', dmg: 17, s: { type: 'circle', r: 3.0 }, heavy: 1 }], moves: [[.45, .95, 1.4, 6]], range: [0, 5], w: [1.2, 1.4] },
  pounce: { hits: [{ t: 1.12, kind: 'r', dmg: 17, s: { type: 'circle', r: 2.6 }, heavy: 1 }], leap: [.60, 1.12], range: [3.5, 30], w: [2, 2] },
  furia: { hits: [{ t: 1.0, kind: 'r', dmg: 20, s: { type: 'circle', r: 4.8 }, heavy: 1 }], range: [0, 30], w: [0, 0] },
};
const IRA_CLIPS = { ...bossClips, ...clawClips, furia: clawClips.slam };
const FULL = 8, CALM = 3.2;
/** o que passa por cima de Boss: a ira enche com golpe leve, e a força e o passo dele sobem com ela */
const IRA = {
  get rate() { return this.T.rate[this.phase] * (this.cold ? .74 : 1) * (this.g.player?.hex?.rate ?? 1) * (this.boost_ || 1); },
  handPos(h, o = V()) { return this.rig.world(h.hand === 'L' ? 'haL' : 'haR', o); },
  swingFx(h) {
    const g = this.g, f = g.fx, d = yawDir(this.yaw);
    if (h.s?.type === 'circle') { const big = this.aid === 'furia', q = this.pos.clone().addScaledVector(d, big ? 0 : .5), r = h.s.r; f.crack(q, r * 1.2, 6, this.pal.a); f.ring(this.pal.a, q, .4, r * 1.25, .42, { w: .3 }); f.dustRing(q, r); f.chunks(q, big ? 26 : 12, 10, '#6d5257'); f.puff(q, '#8d6a66', big ? 12 : 6, 1.4, 4, .5); lights.flash(q.clone().setY(.8), this.pal.a, big ? 16 : 8, .4, 1.5); g.audio.boom(big ? 1.3 : .7); g.shake(big ? .6 : .25); return; }
    const flip = h.hand === 'L' ? -1 : 1; g.audio.swing(h.heavy ? 1 : 0); g.audio.punch(); for (const [y, r] of [[1.45, 1], [1.15, .86]]) f.arc(this.pal, this.pos.clone().setY(y), this.yaw, -flip * .5, 2.3 * r, h.heavy ? .28 : .17, flip); if (h.heavy) g.shake(.2);
  },
  start(id) {
    const T = this.g.task; if (T?.full && id !== 'furia') id = 'furia'; const k = T?.k || 0; this.boost_ = 1 + .24 * k;
    Object.getPrototypeOf(this).start.call(this, id); if (id === 'furia') { T?.vent?.(); this.g.audio.roar(); this.g.hud.call('A ira transborda', this.pal.a, 1); }
    const A = this.atk, m = 1 + .6 * k; this.atk = { ...A, hits: A.hits.map(h => ({ ...h, dmg: h.dmg * m })) };
  },
  damage(d, post, o = {}) {
    const T = this.g.task; /* só o golpe de quem está sendo jogado conta: os aliados batem com g.player trocado */
    if (T?.feed && this.hittable && !o.quiet && this.g.player instanceof Player && !['broken', 'exec', 'kneel', 'phase'].includes(this.st)) {
      if (o.heavy) { d *= 1.35; post *= 1.3; } else { d *= .6; post *= .65; T.feed(1); }
    }
    return Object.getPrototypeOf(this).damage.call(this, d, post, o);
  },
};

export class Furia {
  constructor(g) { this.g = g; this.battle = true; this.label = 'Ira'; this.n = 0; this.k = 0; this.state = 'held'; this.text = `0 de ${FULL}`; this.quiet = 0; this.hot = 0; this.et = 0; this.done = {}; this.phase = 0; }
  get staged() { return this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; } get full() { return this.n >= FULL; }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  tell() { this.k = this.n / FULL; this.text = `${this.n} de ${FULL}`; this.state = this.full ? 'free' : 'held'; }
  feed(n) { if (this.g.over) return; const was = this.n; this.n = Math.min(FULL, this.n + n); this.quiet = 0; this.tell(); if (was < FULL / 2 && this.n >= FULL / 2) { this.g.hud.call('Ele fica mais furioso', PAL.ira.a, 1); this.g.audio.roar(); } }
  vent() { this.n = 3; this.tell(); }
  hit() { }
  step(dt) {
    const g = this.g, B = g.boss; g.arena.clampIn?.(B.pos, .6); if (g.over) return;
    if (B.phase !== this.phase) { this.phase = B.phase; this.n = 0; this.tell(); }
    if (this.n && !this.full && (this.quiet += dt) > CALM) { this.n--; this.quiet = CALM - 1.2; this.tell(); }
    /* a ira se vê no corpo: fumaça e brasa que sobem */
    if (this.n > 2 && !g.cine && (this.hot += dt * this.n) > .7) { this.hot = 0; const q = B.rig.world('chest'); g.fx.sparks(q, PAL.ira.a, 2, 2.5, { dir: V(0, 1, 0), life: .5, g: -2 }); if (this.n > 5) g.fx.puff(q, '#3a0a08', 1, .6, 1, .6); }
  }
  won() { const g = this.g; if (g.over) return; this.et = 0; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.audio.sting('win'); }
  frame(dt) {
    const g = this.g, P = g.player; this.et += dt; P.vel.set(0, 0, 0); this.once('calm', .1, () => P.toMove());
    this.once('say', 2.2, () => g.hud.talk('', 'A Ira cai. No fundo da caverna, as correntes se mexem.')); this.once('dark', 5.0, () => { g.hud.talk(); g.hud.dark(true); }); return this.et > 6;
  }
  next() { return GIGANTE(); }
  /* da Ira caída para o fundo da caverna, onde as correntes estão */
  cam() { const B = this.g.boss, k = smooth(1.6, 4.2, this.et), d = yawDir(B.yaw), s = V(d.z, 0, -d.x), near = B.pos.clone().addScaledVector(d, 3.6).addScaledVector(s, 1.4).setY(1.5); return { pos: near.lerp(V(1.5, 2.2, 6), k), look: B.pos.clone().setY(.8).lerp(V(0, 4.2, -12), k), fov: 46 + k * 8, kp: 4 }; }
  render() { }
  dispose() { this.g.hud.talk(); }
}

// ================================================================================================================ o gigante preso
const ENTER = 3.4;
export class Correntes extends Binding {
  constructor(g, leg) { super(g); this.t_ = 0; this.in_ = true; /* quem caiu contra a Ira volta, mal de pé */ if (leg?.after) g.trio?.next(); }
  get entering() { return this.in_; } get staged() { return this.in_ || super.staged; } get hush() { return super.hush; }
  resume(n) { super.resume(n); this.in_ = false; this.g.cine = false; }
  step(dt) {
    if (!this.in_) return super.step(dt); const g = this.g, B = g.boss, P = g.player;
    if (!this.t_) { g.cine = true; g.hud.cine(true); g.hud.dark(false); g.audio.music(-1); P.pos.set(0, 0, 5); P.yaw = g.camYaw = Math.PI; B.wait = ENTER + 1.4; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); g.hud.talk('', 'Um gigante preso por quatro correntes. Nos braços dele, as Garras de Hades.'); g.audio.roar(); g.shake(.4); }
    this.t_ += dt; P.vel.set(0, 0, 0);
    if (this.t_ >= ENTER) { this.in_ = false; g.hud.talk(); g.cine = false; g.hud.cine(false); g.input.flush(); g.audio.music(1); B.t = 0; B.wait = 1.4; g.hud.phaseCard(...B.C.phases[0]); }
  }
  cam() { if (this.in_) { const k = smooth(0, ENTER, this.t_); return { pos: V(4.2 - k * 2.2, 1.2 + k * 1.2, 4.6 + k * 4), look: V(0, 3.0 - k * .8, -5), fov: 52, kp: 3 }; } return super.cam(); }
  next() { return MARGEM(); }
  dispose() { this.g.hud.talk(); }
}

// ================================================================================================================ a margem: as Garras e o barqueiro
const WATER = -1.5, face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const say = (who, line, cam, o = {}) => ({ who, line, cam, ...o }), told = (line, cam, o = {}) => say('', line, cam, o);
/** as duas Garras erguidas ao céu, cada um com o braço de fora */
const RAISE_R = { ...AT_EASE, hang: 0, two: 0, R: [-.36, 1.98, .16], Rp: [-1, 0, -.3], L: [.30, .88, .06], hd: [-22, 0, 0], s: [-6, 0, 0] };
const RAISE_L = { ...AT_EASE, hang: 0, two: 0, L: [.36, 1.98, .16], Lp: [1, 0, -.3], R: [-.30, .88, .06], hd: [-22, 0, 0], s: [-6, 0, 0] };
function margem(c) {
  const g = c.g, f = g.fx; g.hud.dark(false); g.hud.cine(true);
  const TRIO = ['shinkai', 'thomas', 'mikhail'], spots = [[-1.5, 3.2], [0, 3.8], [1.5, 3.2]];
  TRIO.forEach((id, i) => c.put(id, ...spots[i], face(...spots[i], 0, -1), { calm: 1 }));
  const az = c.put('azrael', -1.0, -1.4, .18), ga = c.put('gadreelaliado', 1.0, -1.4, -.18);
  /* no chão, até que alguém as vista; depois, presas no antebraço de cada um */
  const claws = [-1, 1].map(s => { const k = garra(); k.group.position.set(s * .5, .07, .5); k.group.rotation.set(-Math.PI / 2, 0, s * .5); g.scene.add(k.group); k.chamas(); return k; });
  let worn = false; c.add({ update: dt => { for (const k of claws) k.update(dt); }, dispose: () => claws.forEach(k => k.dispose()) });
  const wear = () => { if (worn) return; worn = true; claws[0].vestir(az.fig, 'R'); claws[1].vestir(ga.fig, 'L'); for (const a of [az, ga]) { const q = a.pos.clone().setY(1.2); f.sparks(q, '#b76aff', 20, 6); f.ring('#9a3cff', q, .2, 1.8, .4, { w: .16 }); } g.audio.glass(.8); };
  const sky = () => { az.pose = RAISE_R; ga.pose = RAISE_L; for (const k of claws) k.jogar(g.scene); g.audio.boom(1); g.audio.roar(); g.shake(.5); g.clarao?.(null, .5); };
  /* o barco, na água, ao longo da margem */
  const boat = new Barco(); boat.rig.pos.set(0, WATER + .06, 16.5); boat.rig.yaw = Math.PI / 2; boat.group.visible = false; g.scene.add(boat.group);
  const fer = c.put('barqueiro', .5, 16.5, Math.PI, { calm: 0, y: WATER + .06 + boat.deck, pose: L3A_POSES.ferry, hidden: 1 });
  c.add({ update: dt => { boat.update(dt); fer.pos.y = boat.rig.pos.y + boat.deck + boat.body.position.y; }, dispose: () => boat.dispose() });
  const toShore = () => { boat.group.visible = true; fer.hidden = false; const at = [[-2.0, 11.0], [-.4, 10.6], [1.3, 11.1]]; TRIO.forEach((id, i) => c.put(id, ...at[i], face(...at[i], .4, 16.5), { calm: 1 })); c.put('azrael', -3.4, 9.6, face(-3.4, 9.6, .4, 16.5)); c.put('gadreelaliado', 2.9, 9.8, face(2.9, 9.8, .4, 16.5)); az.pose = ga.pose = AT_EASE; for (const k of claws) k.apagar(); };
  return [
    told('Os braços do gigante caíram. Na pedra ficam as duas Garras de Hades, ainda em chamas roxas.', shot(1.9, 2.3, 3.6, 0, 0, -.2, 50), { dur: 4.6 }),
    told('Cada garra pede um receptáculo. Azrael toma uma, Gadreel a outra.', shot(.2, 1.7, 2.4, 0, 1.15, -1.4, 46), { on: wear, dur: 4.4 }),
    told('Os dois as erguem, e uma energia roxa sobe ao céu.', shot(.3, .8, 2.2, 0, 2.5, -1.4, 62), { on: sky, dur: 4.6 }),
    told('Um barco encosta na margem. Quem toca a água do Styx, morre.', shot(8.0, 3.2, 21.5, -.8, -.1, 13.2, 46), { on: toShore, dur: 4.2 }),
    say('O Barqueiro', 'A travessia custa um lampião da vila dos ferreiros.', shot(-2.6, 1.0, 20.2, .4, 0, 16.0, 40)),
    say('O Barqueiro', 'Fica anotada a dívida. Ela vence em 28.105 dias. E quero o sim de sete.', shot(1.9, .5, 19.4, .4, .2, 16.5, 36)),
    say(HEROES.mikhail.name, 'Então anota. A gente paga.', shot(1.2, 1.7, 13.2, -.4, 1.35, 10.6, 40)),
  ];
}
export class Margem extends Cena {
  card() { return { title: 'As Garras de Hades', line: 'O gigante caiu, e o barco segue pelo Styx até o Cinzeiro dos Arautos.', rank: 1 }; }
}

// ================================================================================================================ as passagens entre as partes
const GIGANTE = () => ({ boss: 'guardian', arena: 'styx', task: Correntes, after: 1, retry: 'Tentar de novo a partir do gigante' });
const MARGEM = () => ({ boss: 'guardian', arena: 'styx', task: Margem, script: margem, to: null, last: 1 });

export const HADES = {
  ira: {
    battle: 1, then: ['guardian', 'azrael', 'gadreelaliado', 'barqueiro'], legs: ['styx'], task: Furia, own: IRA, attacks: IRA_ATTACKS, clips: IRA_CLIPS, stance: CS_, style: { freq: 1.3, stride: .40, lean: 11 },
    tune: { phaseHp: [2600, 2900], postureDecay: 2.2, strikePosture: .4, rate: [1, 1.1], gap: [[.65, 1.05], [.4, .75]], tell: .46, brokenFor: 3.6 },
    opener: [['rake'], ['pounce', 'frenzy']], special: 'frenzy', fallback: 'rake', aura: [.9, .08, .04], warm: '#ff9a7a', eye: 1.8, arena: 'styx',
    title: 'O Pecado da Ira', vs: '#5c0c08', phases: [['“Minhas garras”', 'Pecado da Ira'], ['Ele não sente mais nada além dela', 'A Ira Solta']], win: ['', ''],
    lose: ['A ira não passa', ['Golpe leve alimenta a ira: com ela ele bate mais forte e mais depressa. Bata pouco e pesado, ou espere que ela esfrie.', 'Com a ira cheia ele explode ao redor. Afaste-se, e não troque golpe leve com ele.']],
  },
};
