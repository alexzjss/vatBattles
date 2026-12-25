// Ato II, capítulo 2.4, "Vanagard": o capítulo inteiro. A entrada de BOSSES (bosses.js pega VANAGARD) e as duas tarefas:
//   Shogun     o duelo no porto: o Samurai alterna espada e garras, o aparo é o centro e os acúmulos do Shogun chamam o golpe forte
//   Travessia  em cena, no convés: os vinte mil quilômetros de mar que acabam em naufrágio (a passagem de pecado.js)
import { V, clamp, rand, yawDir } from '../../core/math.js';
import { Cena } from '../ato1/pecado.js';
import { bossClips } from '../../anim/bossClips.js'; import { clawClips, CS_ } from '../../anim/clawClips.js'; import { nightClips, NS } from '../../anim/pupilClips.js'; import { bruceClips } from '../../anim/bruceClips.js';
import { clip } from '../../anim/pose.js'; import { K } from '../../anim/forms.js';
import { PAL, lights } from '../../vfx/vfx.js';
import { HEROES } from '../tuning.js';

const STEEL = '#f0e6d4', FULL = 5;
Object.assign(PAL, { garras: { a: '#e8d8b8', b: '#5a1418', hot: '#fff4e0', style: 2 } });

// ---- os golpes. Os tempos casam com nightClips, clawClips e bruceClips.five ----
const arc = (r = 3.0, a = 75) => ({ type: 'arc', r, a }), p = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 };
const SWORD = {
  strings: { hits: [p(.58, 10), p(.98, 11), p(1.54, 19, fin)], moves: [[.26, .58, 1.8, 9], [.72, .98, 1.8, 8], [1.20, 1.54, 1.7, 9]], range: [0, 7], w: [3] },
  lunge: { hits: [p(.94, 18, { ...fin, s: arc(3.4, 65) })], moves: [[.66, .94, 1.6, 30]], range: [3.5, 30], w: [2] },
  ram: { hits: [p(.94, 16, { ...fin, s: arc(3.2, 70) })], moves: [[.56, .94, 1.6, 22]], range: [2.5, 14], w: [1.4] },
  fang: { hits: [{ t: 1.06, kind: 'r', dmg: 18, s: { type: 'circle', r: 3.0 }, heavy: 1 }], moves: [[.30, .70, 1.4, 5]], range: [0, 5], w: [.8], tellAt: .30 },
};
const CLAWS = {
  rake: { hits: [p(.74, 8), p(1.28, 13, { ...fin, hand: 'L' })], moves: [[.40, .74, 1.6, 11], [.95, 1.28, 1.6, 10]], range: [0, 8], w: [3] },
  frenzy: { hits: [p(.66, 6), p(1.08, 6, { hand: 'L' }), p(1.50, 7), p(2.20, 17, { ...fin, s: arc(3.2, 90) })], moves: [[.36, .66, 1.6, 10], [.80, 1.08, 1.6, 9], [1.22, 1.50, 1.6, 9], [1.80, 2.20, 1.6, 9]], range: [0, 7], w: [2.2] },
  clutch: { hits: [p(1.10, 18, { ...fin, s: arc(2.9, 100) })], moves: [[.70, 1.10, 1.5, 18]], range: [0, 9], w: [1.2] },
  pounce: { hits: [{ t: 1.12, kind: 'r', dmg: 18, s: { type: 'circle', r: 2.8 }, heavy: 1 }], leap: [.62, 1.12], range: [3.5, 30], w: [1.6] },
};
/** o golpe forte, com os acúmulos cheios: cinco cortes seguidos, todos se aparam */
const SHOGUN = { hits: [p(.48, 9), p(.76, 9), p(1.04, 9), p(1.32, 10), p(1.98, 24, { ...fin, s: arc(4, 45) })], moves: [[.2, .48, 1.9, 13], [.56, .76, 1.9, 10], [.84, 1.04, 1.9, 10], [1.12, 1.32, 1.9, 10], [1.6, 1.98, 2.1, 16]], range: [0, 30], w: [0] };

// ---- a troca de arma: cruza as mãos diante do peito e abre já com a outra ----
const toggle = sword => (B, g) => g.task?.draw?.(B, sword);
const SWAP = { sacar: { hits: [], cues: [[.40, toggle(true)]], range: [0, 30], w: [0] }, soltar: { hits: [], cues: [[.40, toggle(false)]], range: [0, 30], w: [0] } };
const cross = { two: 0, hang: 0, R: [.10, 1.24, .38], L: [-.10, 1.18, .40], Rp: [-1, -.3, -.2], Lp: [1, -.3, -.2], s: [10, 0, 0], hd: [6, 0, 0], h: [0, .80, 0] };
const swap = (from, to) => clip(from, [K(0, {}), K(.30, cross), K(.46, cross), K(.68, to, 'snap'), K(.95, to)], { blend: .1 });
const CLIPS = {
  ...nightClips, shogun: bruceClips.five, rake: clawClips.rake, frenzy: clawClips.frenzy, clutch: clawClips.clutch, pounce: clawClips.pounce,
  sacar: swap(CS_, NS), soltar: swap(NS, CS_),
};

/** escolhe um golpe da arma que está na mão, pela distância */
const choose = (table, d, last) => {
  const all = Object.entries(table), can = all.filter(([k, a]) => d >= a.range[0] && d <= a.range[1] && k !== last);
  const list = can.length ? can : all.filter(([, a]) => d <= a.range[1] || a.range[0] > 0); let s = list.reduce((q, [, a]) => q + a.w[0], 0) * Math.random();
  for (const [k, a] of list) if ((s -= a.w[0]) <= 0) return k; return all[0][0];
};
/** estados em que ele está aberto: fora deles a lâmina (ou as garras) desvia parte do golpe */
const OPEN = new Set(['broken', 'exec', 'execDown', 'recoil', 'air', 'down', 'crumple', 'stagger', 'wall', 'blown', 'held', 'daze', 'burst', 'scene', 'clash', 'rush']);
const SAMURAI = {
  start(id) { const T = this.g.task; return Object.getPrototypeOf(this).start.call(this, T?.pickFor?.(this, id) || id); },
  study(res) { const T = this.g.task; if (res === 'hit' || res === 'guard') T?.stack?.(1); return Object.getPrototypeOf(this).study.call(this, res); },
  parried(h, P) { this.g.task?.stack?.(-1); return Object.getPrototypeOf(this).parried.call(this, h, P); },
  damage(d, post, o = {}) {
    const P = this.g.player;
    if (this.hittable && !OPEN.has(this.st) && !(P.riposteT > 0) && !o.quiet) {
      d *= .45; post *= .6; if ((this.turned = (this.turned || 0) + 1) % 3 === 1) { const q = this.rig.world('chest'); this.g.fx.sparks(q, STEEL, 8, 6); this.g.audio.guard(); }
    }
    return Object.getPrototypeOf(this).damage.call(this, d, post, o);
  },
};

export class Shogun {
  constructor(g) { this.g = g; this.battle = true; this.label = 'Shogun'; this.n = 0; this.k = 0; this.state = 'held'; this.text = `0 de ${FULL}`; this.sword = true; this.count = 0; this.built = false; this.et = 0; this.done = {}; }
  get staged() { return this.g.over === 'exit'; } get hush() { return this.g.over === 'exit'; }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** a cor e o rastro do golpe seguem a arma: a lâmina deixa o traço da lâmina, as garras o da mão */
  draw(B, sword, quiet) {
    /* a folha dele é uma só: a troca de arma vale numa cópia */ if (B.C === VANAGARD.garras) B.C = Object.create(B.C);
    this.sword = sword; this.count = 0; B.C.blade = sword ? 1 : 0; B.an.stance = sword ? NS : CS_; B.fig.steel(sword); B.trail?.clear(); B.part = null;
    if (quiet) return; const g = this.g, q = B.rig.world('chest'); g.fx.sparks(q, STEEL, 14, 7); g.audio.noise(.22, .28, sword ? 2400 : 3600, sword ? 5200 : 1800, { Q: 6 }); lights.flash(q, STEEL, 6, .2, .8);
  }
  stack(n) { if (this.g.over) return; this.n = clamp(this.n + n, 0, FULL); this.tell(); }
  tell() { this.k = this.n / FULL; this.text = `${this.n} de ${FULL}`; this.state = this.n >= FULL ? 'free' : 'held'; }
  /** o que ele faz de fato quando ia fazer `id`: o golpe forte, a troca de arma, ou um golpe da arma que está na mão */
  pickFor(B, id) {
    if (id === 'sacar' || id === 'soltar') return id;
    if (this.n >= FULL) { if (!this.sword) return 'sacar'; this.n = 0; this.tell(); return 'shogun'; }
    if (this.count >= (B.phase ? 2 : 3)) return this.sword ? 'soltar' : 'sacar';
    this.count++; const table = this.sword ? SWORD : CLAWS; return table[id] ? id : choose(table, B.dist(), B.last[0]);
  }
  /** retomada a partir da segunda fase */
  resume() { this.n = 0; this.tell(); }
  step() {
    const g = this.g, B = g.boss; if (!this.built) { this.built = true; this.draw(B, true, true); }
    g.arena.clampIn?.(B.pos, .6); if (g.over) return;
    // caído ou atordoado, as mãos ficam como estavam; de pé, o aço acompanha a arma da vez
    if (B.st === 'idle') B.fig.steel(this.sword);
  }
  hit() { }
  won() { const g = this.g; if (g.over) return; this.et = 0; this.done = {}; g.over = 'exit'; g.endT = 0; g.cine = true; g.execCam = 0; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.hud.cine(true); g.audio.music(-1); g.audio.sting('win'); }
  frame(dt) {
    const g = this.g, P = g.player; this.et += dt; P.vel.set(0, 0, 0); this.once('calm', .1, () => P.toMove());
    this.once('say', 2.2, () => g.hud.talk(HEROES[P.id].name, 'O caminho está livre. Ao mar.')); this.once('dark', 4.6, () => { g.hud.talk(); g.hud.dark(true); }); return this.et > 5.6;
  }
  next() { return TRAVESSIA(); }
  cam() { const B = this.g.boss, d = yawDir(B.yaw), s = V(d.z, 0, -d.x); return { pos: B.pos.clone().addScaledVector(d, 3.4).addScaledVector(s, 1.4).setY(1.5), look: B.pos.clone().setY(.8), fov: 46, kp: 2 }; }
  render() { }
  dispose() { const B = this.g.bossObj?.garras; if (B) { B.C = VANAGARD.garras; B.fig.steel(true); } this.g.hud.talk(); this.built = false; }
}

// ---- a travessia: o navio de velas vermelhas, a tempestade, o naufrágio ----
const shot = (x, y, z, lx, ly, lz, fov = 46) => ({ pos: V(x, y, z), look: V(lx, ly, lz), fov });
const told = (line, cam, o = {}) => ({ who: '', line, cam, ...o }), say = (who, line, cam, o = {}) => ({ who, line, cam, ...o });
function convoy(c) {
  const g = c.g, P = g.player, me = P.id;
  const others = ['shinkai', 'mikhail', 'thomas'].filter(id => id !== me), at = [[0, 1.5], [-1.5, 2.3], [1.6, 2.1]];
  c.put(me, at[0][0], at[0][1], Math.PI, { calm: 1 }); others.forEach((id, i) => c.put(id, at[i + 1][0], at[i + 1][1], Math.PI + (i ? -.25 : .25), { calm: 1 }));
  const thunder = k => () => { g.arena.thunder?.(k); g.audio.boom(k * .8); g.shake(.25 * k); };
  /* a tempestade: o convés treme, a água salta por cima da amurada */
  const storm = k => (dt) => {
    g.shake(dt * k * 1.4); if (Math.random() < dt * k * 1.2) { g.arena.thunder?.(.5 + Math.random() * .5); g.audio.noise(1.4, .12 * k, 90, 300, { Q: 1, a: .3 }); }
    if (Math.random() < dt * k * 3) { const s = Math.random() < .5 ? -1 : 1, q = V(s * 5.4, .9, rand(-9, 8)); g.fx.splash(q, 22, 9); g.audio.splash(.3); }
  };
  return [
    told('Um navio de velas vermelhas surge no meio da névoa. São vinte mil quilômetros de mar.', shot(4.6, 4.2, 11, -.5, 2.6, -6, 54), { dur: 5 }),
    say(HEROES[me].name, 'Vanagard ficou para trás. Agora é só água.', shot(1.6, 1.7, -1.6, 0, 1.35, 1.8, 42)),
    told('Vem a tempestade, e o navio acelera.', shot(-4.8, 3.4, 9.5, 1, 3.4, -10, 56), { on: thunder(1), tick: storm(.6), dur: 4 }),
    say(HEROES[others[0]].name, 'Segurem em alguma coisa!', shot(-1.4, 1.6, -1.4, -.6, 1.3, 2, 44), { on: thunder(.7), tick: storm(1), dur: 3 }),
    told('O navio não resiste. A travessia termina em naufrágio.', shot(-6, 2.4, 8.5, 1.2, 1.0, -2, 62), { on: () => { thunder(1)(); g.audio.glass(.6); for (let i = 0; i < 14; i++) { const q = V(rand(-5, 5), .2, rand(-8, 6)); g.fx.splash(q, 18, 10); g.fx.chunks(q, 4, 6, '#5a4232'); } g.shake(.9); }, tick: storm(2), dur: 4.6 }),
  ];
}
export class Travessia extends Cena {
  card() { return { title: 'Naufrágio', line: 'A travessia que saiu de Vanagard termina no fundo de uma tempestade.', rank: 1 }; }
}
const TRAVESSIA = () => ({ boss: 'garras', arena: 'navioTempestade', task: Travessia, script: convoy, to: null, last: 1 });

export const VANAGARD = {
  garras: {
    battle: 1, part: 1, then: ['garikl'], legs: ['navioTempestade'], task: Shogun, own: SAMURAI, attacks: { ...SWORD, ...CLAWS, ...SWAP, shogun: SHOGUN }, clips: CLIPS, stance: NS, style: { freq: 1.4, stride: .38, lean: 9 },
    tune: { phaseHp: [3000, 3200], postureDecay: 2.2, strikePosture: .42, rate: [1, 1.1], gap: [[.55, .95], [.35, .7]], tell: .46, brokenFor: 3.6 },
    opener: [['strings'], ['soltar', 'frenzy']], special: 'shogun', fallback: 'strings', aura: [.55, .12, .1], warm: '#ffe0c0', eye: 1.75, arena: 'vanagardPorto', blade: 1, art: 'garras', focus: [.51, .15],
    title: 'O Samurai do Porto', vs: '#4a1418', phases: [['Espada numa hora, garras na outra', 'Samurai de Garras'], ['Ele troca de arma sem parar', 'Espada e Garras']], win: ['O porto é seu', 'O Samurai caiu no cais de Vanagard.'],
    lose: ['O samurai guarda o porto', ['O aparo é a sua arma: cada corte aparado o deixa mais perto de perder a guarda. Golpe solto a lâmina desvia.', 'Cada golpe que ele acerta enche o Shogun. Cheio, vêm cinco cortes seguidos: apare um a um, e cada aparo perfeito esvazia a barra.']],
  },
};
