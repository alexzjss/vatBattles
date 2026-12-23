// The Frontier, second part: the two who keep the gate of the castle. A Royal Guard with a straight sword and the Executioner with his axe, together (squad.js): only one attacks at a time.
// Their attacks borrow the timing of the sabre clips (anim/trentClips.js): every blow lands on its hit time there. Gate: the task (names in ritual.js).
import { V, clamp, rand, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { Squad } from './squad.js'; import { PAL, lights } from '../vfx/vfx.js'; import { BOSSES } from './bosses.js';
const T = () => TUNE.court, RED = '#ff2a3c', arc = (r = 3.0, a = 80) => ({ type: 'arc', r, a }), h = (n, t, dmg, o = {}) => ({ t, n, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1, s: arc(3.4, 70) }, near = (a, stop = 1.9, v = 10) => a.map(([x, y, q]) => [x, y, stop, q || v]);
export const ROYAL_ATTACKS = {
  combo: { hits: [h('l1', .62, 9), h('l2', 1.06, 9), h('heavy', 1.78, 15, fin)], moves: near([[.28, .62], [.76, 1.06], [1.40, 1.78]]), range: [0, 7], w: [1] },
  lunge: { hits: [h('a5', .92, 13, { heavy: 1, s: arc(3.4, 55) }), h('l2', 1.62, 14, fin)], moves: [[.70, .92, 2, 40], [1.32, 1.62, 1.9, 10]], range: [3, 30], w: [1], dash: 1 },
  step: { hits: [h('l3', .90, 11, { n: 'heavy' }), h('l4', 1.66, 16, fin)], moves: near([[.62, .90], [1.34, 1.66]], 1.9, 13), range: [0, 30], w: [1] },
};
const quake = (B, g) => { const q = B.pos.clone().addScaledVector(yawDir(B.yaw), 1.4); g.fx.crack(q, 3, 5, B.pal.a); g.fx.dustRing(q, 3.6); g.fx.chunks(q, 16, 9, '#c3c0dc'); lights.flash(q.clone().setY(.8), B.pal.a, 10, .35, 1.4); g.audio.boom(1); g.shake(.45); };
export const HEADSMAN_ATTACKS = {
  /** two cuts, a long breath, and the axe comes down */
  held: { hits: [h('l1', .60, 11), h('l2', 1.02, 11), h('l4', 2.36, 24, { ...fin, s: arc(3.7, 65) })], moves: near([[.26, .60], [.72, 1.02], [2.16, 2.36, 22]]), cues: [[2.36, quake]], range: [0, 30], w: [1] },
  exhale: { hits: [h('l4', 1.66, 24, { ...fin, s: arc(3.7, 65) })], moves: near([[1.46, 1.66, 40]]), cues: [[1.66, quake]], range: [0, 12], w: [1] },
  /** the axe into the stone: only leaving its circle helps */
  surge: { hits: [{ t: 1.12, kind: 'r', dmg: 18, s: { type: 'circle', r: 3.6 }, heavy: 1 }], rings: [{ t: 1.16, v: 10, max: 9 }], cues: [[1.12, quake]], range: [0, 6], w: [1], tellAt: .30 },
};
/** id, how far away it starts from, how often, whose it is */
const MOVES = [{ id: 'combo', from: 2.8, w: 3, who: 'royal' }, { id: 'lunge', from: 5.5, w: 2, who: 'royal' }, { id: 'step', from: 3.6, w: 2, who: 'royal' }, { id: 'held', from: 2.8, w: 2, who: 'headsman' }, { id: 'exhale', from: 4.5, w: 2, who: 'headsman' }, { id: 'surge', from: 2.6, w: 2, who: 'headsman' }];
export class Gate {
  constructor(g) { this.g = g; this.label = 'The gate'; this.k = 1; this.state = 'run'; this.text = 'Two keep it'; this.built = false; this.et = 0; this.done = {}; this.lesson = null; this.reached = ''; this.on = false; this.it = 0; }
  get foes() { return this.sq?.live || [this.g.boss]; } get hush() { return this.g.over === 'exit'; } get staged() { return this.g.over === 'exit' || !this.on && this.g.cine; } get prompt() { return ''; }
  build() {
    const g = this.g; this.built = true; const Boss = Object.getPrototypeOf(g.boss).constructor, lead = g.boss, axe = g.bossObj.headsman ||= new Boss(g, g.figs.headsman, 'headsman');
    this.sq = new Squad(g, 2, { down: B => this.down(B) }, [lead, axe]); this.sq.all.forEach((B, i) => { const x = i ? 3.2 : -3.2; B.enlist(this.sq, V(x, 0, -6.5), 0); B.set('intro', 'intro'); B.wait = 99; }); this.told = 0; this.tell();
  }
  tell() { const all = this.sq.all, max = all.reduce((s, B) => s + B.maxHp, 0); this.k = clamp(all.reduce((s, B) => s + (B.dead || B.out ? 0 : B.hp), 0) / max); this.text = this.sq.live.length > 1 ? 'Two keep it' : 'One is left'; }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; if (!this.on) { this.it += dt; if (this.it > 2.2 || !g.cine) { this.on = true; if (g.cine) { g.cine = false; g.hud.cine(false); g.hud.phaseCard('At the gate of the castle', 'The Guard and the Headsman'); g.audio.music(1); } } } for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } S.step(dt); this.tell(); if (g.over) return;
    if (!this.done.voice && (this.et += dt) > 1.2) { this.done.voice = 1; g.hud.call('Nobody sees the King unannounced', '#e8e0ff', 1); }
    S.drill(dt, MOVES);
    if (!S.live.length && S.all.every(B => B.dead || B.out)) this.clear();
  }
  down(B) { const g = this.g, other = this.sq.live[0]; this.tell(); if (other) g.hud.call(other.id === 'headsman' ? 'The Guard has fallen' : 'The Executioner has fallen', '#cbb0ff', 1); }
  hit() { } won() { }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.duel.shut(); g.audio.music(-1); g.hud.cine(true); this.et = 0; this.done = {}; if (g.player.st !== 'move') g.player.toMove(); g.player.vel.set(0, 0, 0); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** the gate opens by itself */
  frame(dt) { const g = this.g, P = g.player; this.et += dt; P.vel.set(0, 0, 0); P.yaw = Math.PI; this.once('open', 1.0, () => { g.arena.swing(); g.audio.noise(2.4, .5, 90, 45, { type: 'lowpass', wet: .4 }); g.audio.bell(); }); if (this.et > 1 && this.et < 3.4) g.shake(dt * .7); this.once('word', 2.6, () => g.hud.talk('A voice from inside', 'Let them in. I want to see them.')); this.once('hush', 5.4, () => g.hud.talk()); this.once('dark', 5.6, () => g.hud.dark(true)); return this.et > 6.4; }
  cam() { if (!this.on) { const u = clamp(this.it / 2.2); return { pos: V(-4 + u * 5, 1.2 + u * 1.2, 1 + u * 6), look: V(0, 1.8, -7), fov: 50, kp: this.it < .05 ? 300 : 5 }; } const k = clamp(this.et / 6); return { pos: V(3.2 - k * 3, 2.2 + k * .6, 4 - k * 6), look: V(0, 3.4, -15.5), fov: 52, kp: this.et < .05 ? 300 : 3 }; }
  next() { return BOSSES.sirius ? { boss: 'sirius', arena: 'throne', retry: 'Try again from the throne room' } : null; }
  card() { return { title: 'The gate is open', line: 'The guard and the headsman are down.' }; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); }
  dispose() { if (!this.built) return; this.sq.dispose(); this.built = false; }
}
