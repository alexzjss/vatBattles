// The way into a battle, on foot: nobody to fight, things to look at, and each of them says something about whoever waits at the end.
// Journey is a task like Approach (see kansas.js) and keeps the camera. The roads themselves are in world/walk.js and world/roads/. Seeker does the looking, and Approach uses it too.
import { V, clamp, damp, lerp, smooth, yawDir, wrap } from '../core/math.js'; import { TUNE } from './tuning.js'; import { ease } from './kansas.js'; import { START, END } from '../world/walk.js';
const T = () => TUNE.walk;
/** the things worth a look on a road. finds: { at, name, text, hint }, key: the opponent they speak of; mark(i, on) puts the sign over one on or off */
export class Seeker {
  constructor(g, finds, key, mark) { Object.assign(this, { g, finds, key, mark }); this.found = new Set(); this.held = 0; const L = g.clues[key] ||= []; finds.forEach((f, i) => { const old = L.some(c => c.name === f.name); if (old) this.found.add(i); mark?.(i, !old); }); this.show(); }
  show() { this.g.hud.road(this.found.size, this.finds.length); }
  /** the one within reach. A known one can be read again */
  near() { const p = this.g.player.pos, h = this.g.arena.track?.floor?.(); let k = -1, d = T().reach; this.finds.forEach((f, i) => { if (h !== undefined && Math.abs(f.at.y - h) > 3) return; const q = Math.hypot(f.at.x - p.x, f.at.z - p.z); if (q < d) { d = q; k = i; } }); return k; }
  /** true once the skip button has been held long enough */
  step(dt) { const g = this.g; this.k = this.near(); if (this.on !== undefined) { this.left -= dt; const f = this.finds[this.on].at, p = g.player.pos; if (this.left < 0 || Math.hypot(f.x - p.x, f.z - p.z) > T().leave) this.close(); } this.held = g.input.held('charge') ? this.held + dt : 0; g.hud.skip(clamp(this.held / T().skip)); return this.held >= T().skip; }
  get prompt() { return this.on !== undefined ? 'light|Fechar' : this.k >= 0 ? 'light|' + (this.found.has(this.k) ? 'Olhar de novo' : 'Examinar') : null; }
  /** what a press of the light attack does here */
  use() { if (this.on !== undefined) return this.close(); if (this.k < 0) return; const g = this.g, i = this.on = this.k, f = this.finds[i]; this.left = T().read; g.hud.talk(); const m = f.at.clone().sub(g.camPos), y = yawDir(g.camYaw); g.hud.clue({ ...f, left: m.z * y.x - m.x * y.z > 0 }); if (this.found.has(i)) return g.audio.ui(0); this.found.add(i); g.clues[this.key].push({ name: f.name, hint: f.hint }); this.mark?.(i, false); g.audio.tone(587, 587, .5, .10, 'sine', { a: .01, wet: .7 }); g.audio.tone(880, 880, .8, .08, 'sine', { a: .01, wet: .8, at: .09 }); this.show(); }
  close() { this.on = undefined; this.g.hud.clue(); }
  /** the camera leans towards what is being read */
  look(cam) { const f = this.on === undefined ? null : this.finds[this.on]; this.lean = damp(this.lean || 0, f ? 1 : 0, 4, this.g.rdt); if (f) this.at = V(f.at.x, (f.h || 1.7) - .7, f.at.z); if (this.at && this.lean > .01) { cam.look.lerp(this.at, this.lean * .55); cam.fov = lerp(cam.fov, 42, this.lean); } return cam; }
  end() { this.close(); this.g.hud.road(0, 0); }
}
export class Journey {
  /** leg.road: an entry of ROADS. leg.to: what comes after, handed on by next() */
  constructor(g, leg) { this.g = g; this.leg = leg; this.solo = this.hush = this.unarmed = this.staged = true; this.pace = T().pace; this.k = 0; this.t = 0; this.done = {}; this.orb = [0, 0]; this.steps = 0; this.path = g.arena.track; }
  once(k, at, fn, t = this.t) { if (t >= at && !this.done[k]) { this.done[k] = 1; fn(); } }
  place() {
    const g = this.g, P = g.player, A = g.arena; g.cine = true; g.hud.cine(true); g.lock = false; P.pos.copy(this.path.point(START)); P.yaw = g.camYaw = this.path.yaw(START); P.vel.set(0, 0, 0); A.lift(START); g.audio.music(-1); this.guard = ease(P); this.seek = new Seeker(g, A.finds, this.leg.boss, (i, on) => A.mark(i, on)); A.voice = (who, line) => { if (this.seek.on === undefined) { g.hud.talk(who, line); this.hush_ = 3.2; } }; const c = this.cam(); g.camPos.copy(c.pos); g.camLook.copy(c.look); g.hud.phaseCard(this.leg.road.place, this.leg.road.title);
  }
  /** a press of the light attack. Not `use`: that one is asked every frame of a fight (see techniques.js) */
  examine() { if (!this.g.cine) this.seek?.use(); }
  step(dt) {
    const g = this.g, P = g.player, B = g.boss; this.once('place', 0, () => this.place()); const t = this.t += dt; B.gone = true; if (B.st !== 'scene') B.seize('scene'); if (g.over) return; B.pos.copy(this.path.point(this.path.of(P.pos) - 3)); B.alt = 0; g.lock = false; if (this.hush_ > 0 && (this.hush_ -= dt) <= 0) g.hud.talk();
    if (this.at !== undefined) return this.leave(dt); if (this.seek.step(dt)) return this.exit(); if (t < T().look) return; this.once('go', 0, () => { g.cine = false; g.hud.cine(false); g.input.flush(); });
    const v = Math.hypot(P.vel.x, P.vel.z); this.k = this.path.a; this.idle = v > .6 ? 0 : (this.idle || 0) + dt; if (this.k > .05) this.moved = 1; this.prompt = this.seek.prompt || (this.idle > 1.6 && !this.moved ? 'move|Siga em frente' : null); if ((this.steps += v * dt) > 1.35) { this.steps = 0; g.audio.noise(.07, .06, 1300, 380, { Q: .8 }); }
    g.arena.pass(P, g, dt); if (this.path.of(P.pos) < END + .6) this.exit();
  }
  /** through the arch by himself, and into the dark */
  exit() { const g = this.g; if (this.at !== undefined) return; this.at = 0; this.fast = this.path.of(g.player.pos) > END + 3; this.prompt = null; this.seek.end(); g.hud.talk(); g.cine = true; g.hud.cine(true); this.path.free = !this.fast; g.clearHazards(); }
  leave(dt) { const g = this.g, P = g.player, t = this.at += dt; if (P.st !== 'move') P.toMove(); P.alt = 0; if (this.fast) P.vel.set(0, 0, 0); else { const o = this.path.leaving(P.pos); P.vel.copy(o.v); P.yaw += wrap(o.yaw - P.yaw) * Math.min(1, dt * 7); } this.once('dark', this.fast ? 0 : .7, () => g.hud.dark(true), t); this.once('end', this.fast ? .75 : 1.5, () => { g.over = 'exit'; g.endT = 0; }, t); }
  dispose() { this.guard?.(); this.seek?.end(); this.g.hud.skip(0); this.g.hud.cine(false); this.g.hud.talk(); }
  won() { } hit() { } frame() { return true; } next() { return { ...this.leg.to, walked: 1 }; }
  /** behind his shoulder, never outside the road, and higher where the road climbs behind him */
  behind(P) { const g = this.g, z0 = this.path.of(P.pos); this.way = this.way === undefined ? this.path.yaw(z0) : this.way + wrap(this.path.yaw(z0) - this.way) * (1 - Math.exp(-2.4 * g.rdt)); const y = g.camYaw = this.way + this.orb[0], f = yawDir(y), r = V(-f.z, 0, f.x), pos = P.pos.clone().addScaledVector(f, -3.7).addScaledVector(r, .6), T_ = this.path; pos.y = 1.85 + this.orb[1] * 2.6 + Math.max(0, T_.rise(clamp(T_.of(pos), END, START)) - T_.rise(z0)); const look = P.pos.clone().addScaledVector(f, 5); T_.camFit(pos, z0, look); return { pos, look: look.setY(1.8 - this.orb[1] * 5 + (T_.rise(Math.max(END, z0 - 5)) - T_.rise(z0)) * .5), fov: 56, kp: 8 }; }
  cam() {
    const g = this.g, P = g.player, dt = g.rdt, t = this.t, I = g.input, O = this.orb; if (this.at !== undefined) return this.still ||= { pos: g.camPos.clone(), look: g.camLook.clone(), fov: 54, kp: 3 };
    if (t < T().look) { const u = smooth(0, T().look, t), b = this.behind(P), v = g.arena.view, m = this.path.overlook(P.pos); return { pos: m.lerp(b.pos, u * u), look: v.clone().lerp(b.look, u * u * u), fov: lerp(46, 56, u), kp: this.in ? 14 : (this.in = 1, 400) }; }
    const free = Math.hypot(I.look.x, I.look.y) > .05, go = Math.hypot(P.vel.x, P.vel.z) > 1; if (free) { O[0] = clamp(O[0] - I.look.x * 2.8 * dt, -2.4, 2.4); O[1] = clamp(O[1] + I.look.y * 1.8 * dt, -.42, .6); } else if (go) { O[0] = damp(O[0], 0, .9, dt); O[1] = damp(O[1], 0, .9, dt); } return this.seek.look(this.behind(P));
  }
}
