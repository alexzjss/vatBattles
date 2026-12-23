// Akademia, first part: the courtyard of the school. Its own pupils come at the hero in three waves, the last one out of the four serpent statues.
// Assault is a task like Square (square.js): the opponents are a Squad, here of three different kinds (Mixed). Each kind is an entry of BOSSES with its own attacks (pupils.js) and clips.
import { V, clamp, rand, pick } from '../core/math.js'; import { Squad } from './squad.js'; import { MOVES } from './pupils.js'; import { lights } from '../vfx/vfx.js';
const WEAPON = { akademia: 'scythe', lancer: 'pike', hooded: 'nightblade' }, POOL = { akademia: 3, lancer: 2, hooded: 3 }, GREEN = '#2dff88', VIOLET = '#c04cff';
/** who comes, in order; no more than three stand on the yard at once */
export const WAVES = [
  { name: 'the pupils', card: ['The bell has stopped', 'The Pupils'], list: ['akademia', 'akademia', 'akademia'] },
  { name: 'the lances', card: ['The armoury is open', 'Lances'], list: ['lancer', 'akademia', 'lancer', 'akademia'] },
  { name: 'the statues', card: ['The stone serpents wake', 'The Hooded'], list: ['hooded', 'lancer', 'hooded', 'akademia', 'hooded'] },
];
const LINE = [[0, -5.5], [-3.6, -4.4], [3.6, -4.4]], DOORS = [V(0, 0, -17), V(0, 0, 16.5)];
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** a squad of more than one kind: a member is asked for by name and attacks with the list of its own kind */
class Mixed extends Squad {
  of(kind) { return this.all.find(B => B.id === kind && B.out && !B.loose); }
  bring(kind, from, to) { const B = this.of(kind); if (!B) return null; B.enlist(this, from, Math.atan2(to.x - from.x, to.z - from.z)); B.fig.u.uDissolve.value = 0; B.goal = to.clone(); B.st = 'enter'; B.t = 0; return B; }
  drill(dt) { if (this.token || this.g.over || this.g.cine || (this.rest -= dt * (['charge', 'aim', 'cast', 'beam'].includes(this.g.player.st) ? 2.5 : 1)) > 0) return; const L = this.live.filter(B => B.st === 'idle' && B.t > .3); if (!L.length) return; const P = this.g.player.pos, B = L.reduce((a, b) => near(b.pos, P) + (b === this.last ? 2 : 0) < near(a.pos, P) + (a === this.last ? 2 : 0) ? b : a), m = pick(MOVES[B.id].flatMap(q => Array(q.w).fill(q))); this.token = this.last = B; B.next = { id: m.id, from: m.from }; B.t = Math.min(B.t, .5); }
}
export class Assault {
  constructor(g, leg) { this.g = g; this.leg = leg?.wave !== undefined ? leg : null; this.wave = this.leg?.wave || 0; this.label = 'Enemies'; this.k = 1; this.state = 'held'; this.text = ''; this.built = false; this.et = 0; this.done = {}; this.born = []; }
  get hush() { return this.g.over === 'exit'; } get foes() { return this.sq?.live || [this.g.boss]; } get staged() { return this.g.over === 'exit'; }
  get total() { return WAVES.reduce((a, w) => a + w.list.length, 0); }
  /** built on the first frame of the fight, when every figure is known to be loaded; the menus never see it */
  build() {
    const g = this.g; this.built = true; const lead = g.boss, Boss = Object.getPrototypeOf(lead).constructor;
    if (!lead.pool) { lead.fig.arm(WEAPON.akademia); lead.pool = [lead]; for (const [id, n] of Object.entries(POOL)) for (let i = lead.pool.filter(B => B.id === id).length; i < n; i++) { const f = g.figs[id], fig = new f.constructor(f.D); fig.arm(WEAPON[id]); lead.pool.push(new Boss(g, fig, id)); } }
    this.sq = new Mixed(g, lead.pool.length, { down: B => this.down(B) }); this.queue = [...WAVES[this.wave].list]; this.killed = WAVES.slice(0, this.wave).reduce((a, w) => a + w.list.length, 0); this.gap = .8; this.rest = 0;
    if (this.leg) { g.cine = false; g.hud.cine(false); this.announce(); this.gap = 1.2; } else LINE.forEach(([x, z], i) => { const B = this.sq.of(this.queue.shift()); B.enlist(this.sq, V(x, 0, z), 0); B.set('intro', 'intro'); B.an.t = i * .2; });
    this.tell();
  }
  announce() { this.g.hud.phaseCard(...WAVES[this.wave].card); this.g.audio.bell(); }
  tell() { const left = this.total - this.killed; this.k = left / this.total; this.text = `${left} left`; }
  name() { const B = this.g.boss, e = document.querySelector('#bn'); if (e && e.textContent !== B.C.name) e.textContent = B.C.name; }
  /** one more comes in: the hooded out of a statue, the rest through the door of the school or up the stair */
  spawn() {
    const g = this.g, P = g.player.pos, kind = this.queue[0]; if (!this.sq.of(kind)) return;
    if (kind === 'hooded') { const A = g.arena, S = A.statues || [V(9, 0, 9), V(-9, 0, -9), V(9, 0, -9), V(-9, 0, 9)], free = S.map((p, i) => ({ p, i })).filter(q => q.p.distanceTo(P) > 5), q = pick(free.length ? free : S.map((p, i) => ({ p, i }))), at = q.p.clone().multiplyScalar(.9), B = this.sq.bring(kind, at, q.p.clone().multiplyScalar(.66)); B.fig.u.uDissolve.value = 1; this.born.push({ B, t: 0 }); A.wake?.(q.i); g.fx.ring(GREEN, at, .3, 2.6, .5, { w: .2 }); g.fx.puff(at.clone().setY(1), '#123a26', 12, 1.4, 2.5, 1); g.fx.chunks(at.clone().setY(1.6), 10, 7, '#6b6778'); g.audio.tone(120, 60, .9, .2, 'sawtooth', { a: .05, wet: .7 }); g.audio.noise(.7, .22, 4200, 900, { Q: 3, wet: .5 }); }
    else { const from = DOORS.slice().sort((a, b) => b.distanceTo(P) - a.distanceTo(P))[Math.random() < .7 ? 0 : 1].clone(); from.x += rand(-1.5, 1.5); this.sq.bring(kind, from, V(from.x * 2, 0, Math.sign(from.z) * 10.5)); g.audio.tone(300, 220, .5, .10, 'triangle', { wet: .7 }); }
    this.queue.shift();
  }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } S.step(dt); this.name(); if (g.over) return;
    for (const q of this.born) q.B.fig.u.uDissolve.value = clamp(1 - (q.t += dt) / .8); this.born = this.born.filter(q => q.t < .8 && !q.B.dead);
    if (g.cine) return; S.drill(dt);
    if (this.queue.length && S.live.length < 3 && (this.gap -= dt) < 0) { this.gap = 1.5; this.spawn(); }
    if (!this.queue.length && !S.live.length && S.all.every(B => B.dead || B.out)) { if (this.wave === WAVES.length - 1) { if ((this.rest += dt) > .6) this.clear(); } else if ((this.rest += dt) > 1.8) this.next_(); }
  }
  /** the next wave: a breath, some health back, and a place to start again from */
  next_() { const g = this.g, P = g.player; this.wave++; this.rest = 0; this.gap = 1.6; this.queue = [...WAVES[this.wave].list]; P.hp = Math.min(100, P.hp + 25); g.mark = { boss: 'akademia', arena: 'akademia', task: Assault, wave: this.wave, bout: g.bout, retry: `Try again from ${WAVES[this.wave].name}` }; this.announce(); g.audio.sting('phase'); if (this.wave === 2) { g.arena.setPhase(1); g.shake(.4); } }
  down(B) { this.killed++; this.gap = Math.max(this.gap, .9); this.tell(); if (B.id === 'hooded') this.g.fx.puff(B.pos.clone().setY(1), '#0d1a14', 10, 1.2, 2, .8); }
  hit() { } won() { }
  sweep(P, dmg, post, heavy, range) { this.sq?.sweep(P, dmg, post, heavy, range); }
  /** the end screen (game.showEnd) */
  card() { return { title: 'The courtyard is yours', line: 'Somewhere above, a voice is laughing. The headmaster’s room is waiting.', rank: 1 }; }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** somebody was watching all of it from the headmaster's window */
  frame(dt) {
    const g = this.g; this.et += dt; this.once('red', .8, () => { g.arena.red = 1; g.audio.bell(); g.shake(.3); [0, 1, 2, 3].forEach(i => g.arena.wake?.(i)); }); this.once('a', 1.6, () => g.hud.talk('Azazel', 'So many pupils, and you were so careful with them. Come up, little lambs.')); this.once('glow', 2.0, () => { lights.flash(V(0, 10, -22), '#ff2438', 40, 2.5, 2); g.audio.splash(1); }); this.once('b', 4.8, () => g.hud.talk('Azazel', 'The headmaster’s door is open.')); this.once('dark', 7.2, () => { g.hud.talk(); g.hud.dark(true); }); return this.et > 8;
  }
  cam() { const u = clamp((this.et - .4) / 5), P = this.g.player.pos; return this.et < 1.4 ? { pos: V(P.x + 2.6, 1.6, P.z + 3.4), look: V(P.x, 1.3, P.z - 2), fov: 48, kp: 3 } : { pos: V(3 - u * 1.6, 1.4 + u * 3.6, -5 - u * 6), look: V(0, 9 + u * 1.9, -22.5), fov: 48 - u * 12, kp: 2.4 }; }
  /** the second part (the headmaster's room) will be handed on from here */
  next() { return null; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); }
  dispose() { if (!this.built) return; this.sq.dispose(); this.built = false; const A = this.g.arena; if (A) A.red = 0; }
}
