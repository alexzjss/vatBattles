// The One, first part: the square. Guards hold the people of the city, and the way to the restaurant opens one guard at a time.
// GUARD_ATTACKS: same format as attacks.js. Square is a task like Ritual (see ritual.js for the names Game calls); the opponents are a Squad and the people are Citizens.
import { V, clamp, rand, turnTo, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { Squad } from './squad.js'; import { Citizen, LOOKS } from './folk.js'; import { DOOR, STEP, STREETS } from '../world/city.js'; import { guardClips } from '../anim/guardClips.js';
const arc = (r = 2.7, a = 65) => ({ type: 'arc', r, a }), h = (t, dmg, o = {}) => ({ t, kind: 'p', dmg, hand: 'R', s: arc(), ...o }), fin = { fin: 1, heavy: 1 }, RED = '#ff2a3c', T = () => TUNE.square;
export const GUARD_ATTACKS = {
  swing: { hits: [h(.62, 8), h(1.12, 11, { ...fin, back: 1 })], moves: [[.30, .62, 1.6, 8], [.84, 1.12, 1.6, 8]], range: [0, 9], w: [1] },
  jab: { hits: [h(.70, 11, fin)], moves: [[.34, .70, 1.6, 10]], range: [0, 9], w: [1] },
  ram: { hits: [h(.92, 13, { ...fin, hand: 'L', s: arc(2.6, 50) })], moves: [[.58, .92, 1.3, 22]], range: [0, 12], w: [1] },
  slam: { hits: [{ t: .92, kind: 'r', dmg: 15, s: { type: 'circle', r: 2.5 }, heavy: 1 }], moves: [[.30, .70, 1.4, 6]], range: [0, 9], w: [1], tellAt: .24 },
};
/** id, how far away it starts from, how often */
const MOVES = [{ id: 'swing', from: 2.9, w: 3 }, { id: 'jab', from: 3.1, w: 2 }, { id: 'ram', from: 5.6, w: 2, shield: 1 }, { id: 'slam', from: 2.6, w: 2 }];
const PLACES = [[-8.6, -2.6, 1.2], [-7.4, -4.0, .8], [8.4, -1.2, -1.5], [9.4, -2.6, -1.1], [2.6, -11.0, 0], [-1.6, -11.4, .2]], LINE = [[0, -5.5, 0], [-4.4, -4.4, .5], [4.6, -4.2, -.5]];
export class Square {
  constructor(g) { this.g = g; this.label = 'Civilians'; this.k = 1; this.state = 'run'; this.text = ''; this.built = false; this.et = 0; this.done = {}; this.downs = 0; this.lesson = null; this.reached = ''; this.hints = 0; this.voice = 0; g.arena.setPhase(0, true); }
  get hush() { return this.g.over === 'exit'; } get foes() { return this.sq?.live || [this.g.boss]; } get shame() { return this.lost * T().shame; } get lost() { return this.folk?.filter(c => c.lost).length || 0; } get safe() { return this.folk?.filter(c => c.away).length || 0; }
  /** built on the first frame of the fight, when every figure is known to be loaded; the menus never see it */
  build() {
    const g = this.g; this.built = true; this.left = T().guards; this.sq = new Squad(g, 4, { down: B => this.down(B), hit: B => this.struck(B), hunt: (B, dt, go) => this.hunt(B, dt, go) }); this.folk = g.folk ||= LOOKS.map(l => new Citizen(g, l)); this.folk.forEach((c, i) => { const [x, z, a] = PLACES[i]; c.place(V(x, 0, z), a); }); LINE.forEach(([x, z, a], i) => { const B = this.sq.all[i]; B.enlist(this.sq, V(x, 0, z), a); B.set('intro', 'intro'); B.an.t = i * .15; this.left--; }); this.prey = null; this.calm = T().calm; this.gap = 0; this.told = 0; this.tell();
  }
  tell() { const n = this.folk.length, out = n - this.safe - this.lost; this.k = (n - this.lost) / n; this.text = !out ? `${this.safe} safe` : this.safe ? `${this.safe} safe, ${out} outside` : `${out} outside`; const e = document.querySelector('#bn'), m = this.left + this.sq.live.length; if (e) e.textContent = m > 1 ? `City Guard, ${m} left` : 'City Guard, the last one'; }
  step(dt) {
    if (!this.built) this.build(); const g = this.g, S = this.sq; for (const B of S.all) if (B.st === 'intro' && !g.cine) { B.set('idle'); B.an.stop(.3); } S.step(dt); for (const c of this.folk) if (!c.away) { const was = c.away; c.step(dt); if (c.away && !was) this.sheltered(c); } if (g.over) return;
    if (!this.done.voice && (this.voice += dt) > 2.8) { this.done.voice = 1; g.hud.call('Citizens. Kneel, and be counted.', '#e8d8c0', 1); g.audio.noise(.4, .25, 900, 1400, { Q: 6, wet: .5 }); }
    S.drill(dt, MOVES); if (this.left > 0 && S.live.length < 3 && (this.gap -= dt) < 0) { const P = g.player.pos, q = STREETS.slice().sort((a, b) => b.distanceTo(P) - a.distanceTo(P))[Math.random() < .6 ? 0 : 1], to = q.clone().setLength(11.5); if (S.send(q, to)) { this.left--; this.gap = T().gapIn; g.audio.tone(880, 660, .5, .10, 'square', { a: .02, wet: .6 }); this.tell(); } }
    // now and then one of them turns to the people instead of the hero
    if (this.prey) { if (this.prey.by.st !== 'hunt') this.release(); } else if ((this.calm -= dt) < 0 && S.live.length > 1) { const P = g.player.pos, held = this.folk.filter(c => c.held), B = S.live.filter(b => b.st === 'idle' && b !== S.token && b !== g.boss).sort((a, b) => b.pos.distanceTo(P) - a.pos.distanceTo(P))[0]; if (B && held.length) { const c = held.sort((a, b) => a.pos.distanceTo(B.pos) - b.pos.distanceTo(B.pos))[0]; this.prey = { c, by: B, t: -1 }; B.st = 'hunt'; B.t = 0; this.state = 'close'; g.hud.call('A guard is after the civilians', '#ff8a90', 1); g.audio.tell(1); } }
    if (!S.live.length && !this.left && S.all.every(B => B.dead || B.out)) { for (const c of this.folk) if (c.held) c.flee([STEP, DOOR]); if (this.folk.every(c => c.away || c.lost)) this.clear(); }
  }
  hunt(B, dt, go) {
    const q = this.prey, g = this.g; if (!q || q.by !== B || g.over) { B.st = 'idle'; B.t = 0; B.an.stop(.2); return; } const c = q.c, d = Math.hypot(c.pos.x - B.pos.x, c.pos.z - B.pos.z); B.yaw = turnTo(B.yaw, Math.atan2(c.pos.x - B.pos.x, c.pos.z - B.pos.z), 8 * dt);
    if (q.t < 0) { if (d > 1.7) go(c.pos.x, c.pos.z, 3.4); else { q.t = 0; B.an.play(guardClips.threat); c.do('plead'); c.yaw = Math.atan2(B.pos.x - c.pos.x, B.pos.z - c.pos.z); const w = T().threat; g.fx.ring(RED, c.pos, 1.5, 1.5, w, { w: .12, pow: 1.6 }); g.fx.ring(RED, c.pos, 0, 1.5, w, { w: .5, pow: .9 }); g.audio.tell(1); } return; }
    B.vel.multiplyScalar(Math.exp(-9 * dt)); q.t += dt; if (q.t > T().threat && !q.hit) { q.hit = 1; B.an.play(guardClips.strike); g.audio.swing(1); } if (q.t > T().threat + .12) { this.prey = null; this.calm = T().calm; c.fall(B.pos); g.audio.punch(); g.audio.hurt(); g.fx.star(c.pos.clone().setY(1), RED, 1.8, .14); g.shake(.3); g.hud.call('Civilian lost', '#ff5a6e'); B.st = 'recoil'; B.t = .5; this.state = 'run'; this.tell(); if (this.folk.every(x => x.lost)) this.fail(); }
  }
  /** a blow on the guard is enough to stop him */
  struck(B) { if (B.st === 'hunt') { B.set('stagger', 'stagA'); if (this.prey?.by === B) this.release(1); } else if (B.guarded && this.hints < 3 && this.g.time - (this.hintT || -9) > 5) { this.hints++; this.hintT = this.g.time; this.g.hud.call('Shield up: strike heavy, or parry him', '#9cc6ff', 1); } }
  release(saved) { const c = this.prey?.c; this.prey = null; this.calm = T().calm; this.state = 'run'; if (!c || c.lost) return; if (saved) { this.g.hud.call('Civilian saved', '#ffd890', 1); c.flee([STEP, DOOR]); } else c.do('cower'); }
  down(B) { this.downs++; this.gap = Math.max(this.gap, 1); this.tell(); const free = this.folk.filter(c => c.held && c !== this.prey?.c).sort((a, b) => a.pos.distanceTo(B.pos) - b.pos.distanceTo(B.pos))[0]; if (free) free.flee([STEP, DOOR]); }
  sheltered() { const g = this.g; this.tell(); g.audio.tone(520, 780, .3, .14, 'triangle', { wet: .4 }); }
  hit() { } won() { }
  fail() { const g = this.g; g.bestCombo = Math.max(g.bestCombo, g.combo.best); this.lesson = ['Nobody left to save', 'A guard who turns away from you is going for the civilians. Any blow stops him, and the civilian runs.']; this.reached = 'The square'; g.over = 'lose'; g.endT = 0; g.clearHazards(); g.audio.music(-1); g.audio.bell(); }
  clear() { const g = this.g; if (g.over) return; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.clearHazards(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); }
  once(k, at, fn) { if (this.et >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  /** the bell answers the silence */
  frame(dt) { const g = this.g; this.et += dt; for (const [i, t] of [.7, 2.2, 3.7].entries()) this.once('b' + i, t, () => { g.arena.ring(1); g.audio.bell(); g.shake(.22); }); this.once('sky', 1.6, () => g.arena.setPhase(1)); this.once('card', 2.4, () => g.hud.phaseCard('The bell tolls', 'He has been told')); this.once('dark', 5.2, () => g.hud.dark(true)); return this.et > 6.2; }
  get staged() { return this.g.over === 'exit'; }
  cam() { const u = clamp(this.et / 5.5); return { pos: V(6.5 - u * 2, 1.2 + u * .6, -3.5), look: V(16.4, 19.5 + u * 3.5, -20.5), fov: 46, kp: 3 }; }
  next() { return null; }
  card() { const n = this.folk.length; return { title: 'The square is clear', line: this.lost ? 'The bell tolls over the city. Not everyone made it inside.' : 'The bell tolls over the city, and everyone made it inside.', rows: [['Civilians saved', `${this.safe} of ${n}`]], rank: 1 }; }
  render(dt) { const s = this.g.state; if (s !== 'intro' && s !== 'fight' && s !== 'end') return; if (!this.built) this.build(); this.sq.render(dt); for (const c of this.folk) c.render(dt); if (this.g.arena.door) this.g.arena.door.visible = !this.g.over; }
  dispose() { if (!this.built) return; this.sq.dispose(); for (const c of this.folk) c.fig.group.visible = false; this.built = false; }
}
