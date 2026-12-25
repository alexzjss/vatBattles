// Before the Prologues: Kaizer trains against Orion on a meadow, at night. Orion is a boss like the others (the omega cuts, faster, made of
// night); Treino teaches the fight one thing at a time and lets go of him only at the end. No attack is announced: the lessons speak of
// what the hero does.
import { OMEGA_ATTACKS } from './omega.js'; import { Despedida } from './despedida.js';

/** the same forms, a lighter hand: it is practice */
const soft = (A, k = .55) => ({ ...A, hits: A.hits.map(h => ({ ...h, dmg: Math.round(h.dmg * k) })) });
const ATTACKS = Object.fromEntries(['combo', 'dash', 'waves', 'rifts', 'flurry', 'step'].map(k => [k, soft(OMEGA_ATTACKS[k])]));

export class Treino {
  constructor(g) { this.g = g; this.k = 0; this.state = 'held'; this.label = 'Treino'; this.text = ''; this.lesson = null; this.prompt = null; this.i = -1; this.t = 0; this.n = 0; this.began = 0; }
  get steps() {
    return this._s ||= [
      { key: 'light', text: 'Corte com a katana', need: 4, say: 'Venha. Mostre o que as suas mãos sabem.', tick: (B, P) => this.hit(B, P, st => st === 'attack') },
      { key: 'heavy', text: 'Golpe pesado: quebra a guarda', need: 2, say: 'Mais peso. Um golpe que não se segura.', tick: (B, P) => this.hit(B, P, st => st === 'heavy') },
      { key: 'parry', text: 'Aguente os golpes dele sem ser atingido', need: 3, fights: 1, say: 'Agora é a minha vez. Apare, ou saia da frente.', tick: (B, P) => this.stood(B, P) },
      { key: 'slots', text: 'Use as três técnicas', need: 3, say: 'Use a luz. Todas as formas dela.', enter: P => { P.energy = 100; this.used = new Set(); }, tick: (B, P) => this.skills(P) },
      { key: 'ult', text: 'Cruz do Sol Nascente', need: 1, say: 'Tudo, Kaizer. De uma vez.', enter: P => this.fill(P), tick: (B, P) => { if (!this.g.duel.u && !this.fired) this.fill(P); else this.fired = 1; return this.fired && !this.g.duel.u ? 1 : 0; } },
      { key: null, text: 'Treino livre: vença Orion', need: Infinity, fights: 1, say: 'Chega de lições. Venha de verdade.', tick: () => 0 },
    ];
  }
  fill(P) { P.energy = 100; P.zen = 1; P.zenReady = true; }
  /** blows of one kind that found him */
  hit(B, P, is) { const lost = this.hp - B.hp; return lost > .5 && is(P.st) ? 1 : 0; }
  /** attacks of his that ended without touching the hero */
  stood(B, P) { let n = 0; const a = B.st === 'attack' ? B.atk : null; if (a && a !== this.atk) { this.atk = a; this.took = P.stats.hits; } if (!a && this.atk) { if (P.stats.hits === this.took) n = 1; this.atk = null; } return n; }
  skills(P) {
    const before = this.used.size; if (P.st === 'art' && (P.artId === 'alvorada' || P.artId === 'feixesol')) this.used.add(P.artId); if (P.on('graca')) this.used.add('graca');
    if (P.energy < 45 && P.st === 'move') P.energy = 100; return this.used.size - before;
  }
  next() {
    const g = this.g; this.i++; this.n = 0; this.t = 0; this.fired = 0; this.atk = null; const s = this.steps[this.i]; if (!s) return;
    g.hud.talk('Orion', s.say); this.quiet = 3.2; s.enter?.(g.player);
    g.hud.call(s.text + (s.need > 1 && s.need < 99 ? `  0/${s.need}` : ''), '#ffe2a0', 2);
    if (this.i === this.steps.length - 1) { g.boss.hp = g.boss.hpGhost = g.boss.maxHp; g.boss.posture = 0; }
  }
  /** the fight is won: instead of falling, the two go into the last scene (boss.lastHold asks) */
  clinch() { if (this.i < this.steps.length - 1) return false; if (!this.fin) { this.prompt = null; this.label = ''; this.text = ''; this.fin = new Despedida(this.g); } return true; }
  cam() { return this.fin?.cam() || null; }
  get staged() { return !!this.fin; }
  step(dt) {
    if (this.fin) { this.hush = true; return this.fin.step(dt); }
    const g = this.g, B = g.boss, P = g.player; if (g.over || g.state !== 'fight') return; if (!this.began) { this.began = 1; this.hp = B.hp; this.next(); }
    const s = this.steps[this.i]; this.t += dt; if (this.quiet > 0 && (this.quiet -= dt) <= 0) g.hud.talk();
    const free = this.i === this.steps.length - 1;
    if (!free) {
      // nobody falls in a lesson, and he only strikes when the lesson is about that
      if (B.hp < B.maxHp * .55) B.hp = B.hpGhost = B.maxHp; if (P.hp < P.maxHp * .35) P.hp = P.maxHp; P.used = null;
      if (!s.fights && B.st === 'idle') B.wait = B.t + 1; else if (s.fights && B.st === 'idle' && this.quiet > 0) B.wait = Math.max(B.wait, B.t + .5);
    }
    const got = s.tick(B, P); this.hp = B.hp; this.prompt = s.key && !g.duel.u ? `${s.key}|${s.text}${s.need > 1 ? `  ${Math.min(this.n, s.need)}/${s.need}` : ''}` : null;
    if (got) { this.n += got; if (this.n < s.need) g.audio.ui(0); }
    this.label = free ? 'Treino livre' : `Lição ${this.i + 1} de ${this.steps.length - 1}`; this.k = s.need > 99 ? 1 : Math.min(1, this.n / s.need); this.text = free ? 'Vença Orion' : s.text;
    if (this.n >= s.need && !this.due) this.due = .9;
    if (this.due && (this.due -= dt) <= 0 && !g.duel.u) { this.due = 0; g.audio.bell(); this.next(); }
  }
  dispose() { this.prompt = null; this.fin?.dispose(); this.fin = null; this.g.hud.talk(); }
}

export const TUTORIAL = (clips, stance) => ({
  orion: {
    battle: 1, solo: 1, name: 'Orion', attacks: ATTACKS, clips, stance, style: { freq: 1.75, stride: .42, lean: 13 }, blade: 1, dark: 1, shadow: 1,
    tune: { hp: 5200, winAt: .2, steps: [], rate: [1.34], gap: [[.3, .6]], tell: .3, postureDecay: 3, brokenFor: 3, rift: { r: 2.1, delay: .7, dmg: 9 }, lane: { w: 1.4, delay: .8, dmg: 9 } },
    task: Treino, own: { leave() { } }, opener: [[]], special: 'step', fallback: 'dash', counter: ['step', 'combo', 'step'], aura: [.35, .12, 1.0], glow: .1, warm: '#d8c4ff', eye: 1.7, arena: 'campo',
    title: 'Treino ao luar', vs: '#2a1450', phases: [['Antes de tudo', 'Treino ao luar']], win: ['Basta por hoje', 'Orion baixa a lâmina. A lua ainda está alta.'], lose: ['De novo', ['Não fique parado onde ele sumiu: ele volta pelas costas.', 'Saia das marcas no chão antes que se fechem.', 'Depois do último corte de uma sequência ele fica aberto.']],
  },
});
