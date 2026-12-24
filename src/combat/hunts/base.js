// What every hunt shares. A Hunt is a task like Ritual (ritual.js lists the names Game calls), with the things a hunt is made of:
//   roam()      walking the place with the weapon down, the camera behind: clues, the board, levers       fight()  the creature is loose
//   spot()      something that the heavy button works when the hero stands by it (light while walking)     end()    the way out of the hunt, back to the camp
//   lines(), say()   words on the screen                                                                  add()    things of its own in the scene, taken away with it
// Scene time is this.t; a hunt adds its own step in run(dt), which is not called once the hunt is over.
import { V, clamp, damp, lerp, smooth, wrap, yawDir, rand } from '../../core/math.js'; import { HEROES } from '../tuning.js'; import { ease } from '../kansas.js'; import { lights } from '../../vfx/vfx.js';
export const GOLD = '#ffd27a', RED = '#ff2a3c', PALE = '#eef2ff';
export class Hunt {
  constructor(g, leg) { this.g = g; this.B = g.boss; this.leg = leg || {}; this.k = 1; this.label = ''; this.state = 'run'; this.text = ''; this.t = 0; this.done = {}; this.et = 0; this.spots = []; this.own = []; this.later_ = []; this.orb = [0, 0]; this.lines_ = []; this.solo = true; }
  /** walking, only the walking keys are on the screen */
  get keys() { return this.roaming ? [['move', 'Andar'], ['light', 'Examinar, usar'], ['jump', 'Pular'], ['sprint', 'Correr, segure'], ['dodge', 'Esquiva']] : null; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  later(s, fn) { this.later_.push([this.t + s, fn]); }
  hero() { return HEROES[this.g.player.id].name; }
  say(who, line, s = 3.2) { this.g.hud.talk(who || this.hero(), line); this.mute = s; }
  /** words one after the other: [who ('' is the hero), line, seconds] */
  lines(list) { this.lines_ = list.slice(); this.mute = 0; }
  add(...o) { for (const x of o) { this.g.scene.add(x); this.own.push(x); } return o[0]; }
  // ---- the creature ----
  /** out of the way: nothing to hit, nothing drawn, and it does not think */
  away(B = this.B) { B.gone = true; B.inv = true; if (B.st !== 'scene') B.seize('scene'); B.vel.set(0, 0, 0); }
  loose(at, yaw, wait = 1) { const g = this.g, B = this.B; B.gone = false; B.inv = false; B.fig.group.visible = true; if (at) B.pos.copy(at); B.yaw = yaw ?? B.toPlayer(); B.set('idle'); B.an.stop(.2); B.wait = wait; B.queue = [...(B.C.opener[0] || [])]; for (const c of B.fig.cloths) c.ready = false; }
  // ---- walking the place ----
  roam(on = true) {
    const g = this.g; this.roaming = on; this.unarmed = on; this.pace = on ? .8 : 0; this.solo = on || !this.boss_; g.lock = !on; if (on) { this.guard ||= ease(g.player); this.camYaw ??= Math.PI; g.camYaw = this.camYaw; g.cine = false; g.hud.cine(false); } else { this.guard?.(); this.guard = null; this.prompt = null; this.g.input.flush(); } g.hud.kk = null;
  }
  get staged() { return !!(this.roaming || this.shotT > 0 || this.out); }
  get entering() { return false; }
  /** a camera of its own for a moment: at() gives { pos, look, fov } */
  shot(s, at) { this.shotT = s; this.shotF = at; this.g.cine = true; this.g.hud.cine(true); }
  /** the fight begins: the card of the creature and the music */
  fight(card, sub) { const g = this.g; this.card_ = null; g.hud.clue(); this.roam(false); this.boss_ = 1; this.solo = false; g.lock = true; g.cine = false; g.hud.cine(false); g.audio.music(1); if (card) g.hud.phaseCard(card, sub); g.input.flush(); }
  // ---- things to work ----
  /** o: { at, r, label(), go(), when() (absent: always), h: height of its mark, hold: stays gold even while not near } */
  spot(o) { this.spots.push(o); return o; }
  near() { const p = this.g.player.pos; let best = null, d = 1e9; for (const s of this.spots) { if (s.when && !s.when()) continue; const q = Math.hypot(s.at.x - p.x, s.at.z - p.z); if (q < (s.r || 2) && q < d) { d = q; best = s; } } return best; }
  /** the light attack, while walking */
  examine() { this.use(); }
  use(I) { const s = this.nearNow; if (!s || this.g.cine || this.g.over || !['move', 'dodge'].includes(this.g.player.st)) return false; if (I) { if (!I.buffered('heavy')) return false; I.consume('heavy'); } this.nearNow = null; s.go(); return true; }
  marks(dt) { this.markT = (this.markT || 0) - dt; if (this.markT > 0) return; this.markT = .9; const f = this.g.fx; for (const s of this.spots) if (!s.quiet && (!s.when || s.when())) { f.star(V(s.at.x, s.h ?? 1.9, s.at.z), GOLD, s === this.nearNow ? 1.5 : .8, .5, 1.4); f.ring(GOLD, V(s.at.x, 0, s.at.z), .25, .9, .8, { w: .08, pow: 1.2 }); } }
  // ---- the loop ----
  step(dt) {
    const g = this.g, P = g.player; if (g.over) return; this.t += dt; for (const e of this.later_.slice()) if (this.t >= e[0]) { this.later_.splice(this.later_.indexOf(e), 1); e[1](); }
    if (this.mute > 0 && (this.mute -= dt) <= 0) g.hud.talk(); if (!(this.mute > 0) && this.lines_.length) { const [who, line, s = 3] = this.lines_.shift(); this.say(who, line, s); }
    if (this.shotT > 0 && (this.shotT -= dt) <= 0) { this.shotT = 0; g.cine = false; g.hud.cine(false); g.input.flush(); this.camYaw = g.camYaw; }
    this.marks(dt); this.nearNow = g.cine ? null : this.near(); this.run?.(dt); if (g.over) return;
    this.prompt = this.nearNow ? (this.roaming ? 'light|' : 'heavy|') + (typeof this.nearNow.label === 'function' ? this.nearNow.label() : this.nearNow.label) : this.hint?.() ?? null;
    if (this.roaming) { P.alt = 0; if (!(this.stepT > 0) && Math.hypot(P.vel.x, P.vel.z) > 1.5) { this.stepT = .38; g.audio.noise(.06, .05, 1400, 420, { Q: .8 }); } else this.stepT -= dt; }
  }
  cam() {
    const g = this.g, P = g.player, I = g.input, dt = g.rdt; if (this.shotT > 0) return { kp: 4, fov: 50, ...this.shotF(this.t) }; if (this.out) return this.outCam ||= { pos: g.camPos.clone(), look: g.camLook.clone(), fov: 52, kp: 3 }; if (!this.roaming) return this.camFight?.() ?? null;
    const free = Math.hypot(I.look.x, I.look.y) > .05, v = Math.hypot(P.vel.x, P.vel.z), O = this.orb; this.camYaw ??= g.camYaw; if (free) { this.camYaw -= I.look.x * 2.8 * dt; O[1] = clamp(O[1] + I.look.y * 1.8 * dt, -.4, .6); } else if (v > 1 && Math.abs(wrap(P.yaw - this.camYaw)) < 2.3) this.camYaw += wrap(P.yaw - this.camYaw) * Math.min(1, dt * .9);
    g.camYaw = this.camYaw; const f = yawDir(this.camYaw), pos = P.pos.clone().addScaledVector(f, -4.4); pos.y = 2.35 + O[1] * 2.6; const l = (g.arena.camR || 99), r = Math.hypot(pos.x, pos.z); if (r > l) { pos.x *= l / r; pos.z *= l / r; } return { pos, look: P.pos.clone().addScaledVector(f, 4).setY(1.5 - O[1] * 4), fov: 56, kp: 8 };
  }
  // ---- the way out ----
  hit() { }
  won() { this.end(); }
  /** o: { line: said by the hero, title, spared, hold: seconds before the screen goes dark } */
  end(o = {}) {
    const g = this.g; if (g.over) return; this.out = o; this.et = 0; this.outDone = {}; this.roaming = false; this.prompt = null; this.shotT = 0; g.over = 'exit'; g.endT = 0; g.cine = true; g.bestCombo = Math.max(g.bestCombo, g.combo.best); g.duel.p?.end(); g.duel.p = null; g.clearHazards(); g.audio.music(-1); g.hud.cine(true); g.hud.talk(); if (o.card) g.hud.phaseCard(...o.card); if (g.player.st !== 'move') g.player.toMove(); g.player.alt = 0; g.player.vel.set(0, 0, 0);
  }
  frame(dt) { const g = this.g, t = this.et += dt, o = this.out, T = o.hold ?? 4.2; this.closing?.(dt, t); if (t > .8 && o.line && !this.outDone.l) { this.outDone.l = 1; g.hud.talk(this.hero(), o.line); } if (t > T && !this.outDone.d) { this.outDone.d = 1; g.hud.talk(); g.hud.dark(true); } return t > T + 1; }
  /** every hunt but the last goes back to the camp */
  next() { return { boss: 'hunts', arena: 'camp', task: this.campTask, walked: 1, mark: null }; }
  /** a creature that dies in the middle of a fight by the task, not by the bar */
  fail(title, line) { const g = this.g; if (g.over) return; this.lesson = [title, line]; this.reached = this.B.C.phases[0][1]; g.over = 'lose'; g.endT = 0; g.clearHazards(); g.audio.music(-1); g.audio.bell(); g.audio.sting('lose'); }
  dispose() { this.guard?.(); this.guard = null; for (const o of this.own) this.g.scene.remove(o); this.own.length = 0; this.g.hud.talk(); this.g.hud.clue(); this.g.hud.cine(false); this.g.post && (this.g.post.fx.dark = 0); this.g.hud.kk = null; }
}
/** shakes a creature's spot for a clue: the card of the walks, on the screen until the hero moves off or a few seconds pass */
export function clue(task, at, c) { const g = task.g, m = at.clone().sub(g.camPos), y = yawDir(g.camYaw); g.hud.clue({ ...c, left: m.z * y.x - m.x * y.z > 0 }); task.card_ = { at, t: 9 }; g.audio.tone(587, 587, .5, .1, 'sine', { a: .01, wet: .7 }); g.audio.tone(880, 880, .8, .08, 'sine', { a: .01, wet: .8, at: .09 }); const L = g.clues.hunts ||= []; if (!L.some(x => x.name === c.name)) L.push({ name: c.name, hint: c.hint }); }
export function tickClue(task, dt) { const c = task.card_; if (!c) return; const p = task.g.player.pos; if ((c.t -= dt) < 0 || Math.hypot(c.at.x - p.x, c.at.z - p.z) > 3.6) { task.card_ = null; task.g.hud.clue(); } }
