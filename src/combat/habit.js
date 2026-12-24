// A boss that pays attention. The same move over and over is a move he has read: he turns it aside or steps out of its way, and answers. Changing moves makes him forget, and each different one hits a little harder.
// Habit: one per Boss (boss.js). Player.strike asks it about every blow before it lands. Numbers: TUNE.habit.
import { rand, yawDir } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js';
const T = () => TUNE.habit, ASIDE = '#cfd6e6';
/** what counts as one move: the whole string of light cuts is one, each art and special another. Counters, ultimates, throws, guns and skills that cost a slot are never read */
const name = P => ({ attack: 'string', heavy: 'heavy', art: P.artId, beam: P.ray?.id, skill: 'skill' })[P.st];
export class Habit {
  constructor(B) { this.B = B; this.reset(); }
  reset() { this.n = {}; this.last = []; this.use = null; this.verdict = null; }
  /** a boss of one phase, a dummy, or one in the middle of something has no time to learn. Nor does a mount: the blows land on the beast, which parries nothing */
  get awake() { const B = this.B; return !B.C.still && B.C.phases.length > 1 && !B.aloft && !B.mounted; }
  get limit() { return T().read[this.B.stage]; }
  fade(dt) { for (const k in this.n) this.n[k] = Math.max(0, this.n[k] - T().forget * dt); }
  /** called for every blow. Returns the factor of its damage, or 0 if it was turned aside */
  judge(P) {
    const k = this.awake && name(P); if (!k) return 1; const start = P.time - P.t, same = this.use && this.use.k === k && (Math.abs(this.use.at - start) < .02 || k === 'string' && P.ci > 0 && P.time - this.use.seen < 1.2 || P.st === 'art' && P.more > 0 && P.time - this.use.seen < .5 /* extra cuts wind the clip back: still the one art */);
    if (same) { this.use.seen = P.time; return this.verdict === 'read' && this.free ? this.aside(P, 1) : this.gain; }
    this.use = { k, at: start, seen: P.time }; const known = this.n[k] || 0; for (const q in this.n) if (q !== k) this.n[q] *= T().other; this.n[k] = Math.min(T().read[0] + 1, known + 1); this.last = [k, ...this.last].slice(0, 4); this.gain = 1 + T().fresh * (new Set(this.last).size - 1);
    this.verdict = known >= this.limit ? 'read' : null; return this.verdict && this.free ? this.aside(P) : this.gain;
  }
  /** he can only answer with his guard up: never while he attacks, reels or lies on the ground */
  get free() { return this.B.st === 'idle' && !this.B.inv; }
  aside(P, again) {
    const B = this.B, g = B.g, f = g.fx, d = P.toBoss(), p = B.hitPoint(P.pos).addScaledVector(d, -.35);
    if (!again) { g.hud.hint(this.told ? 'Ele já leu o golpe' : 'Ele já leu esse golpe. Mude', ASIDE, 1); this.told = 1; if (!B.huge && Math.random() < T().slip) { B.slip(); B.wait = B.t + .3; return 0; } if (B.mind && B.answer(B.mind.riposte)) B.wait = B.t + T().answer; }
    else if (Math.hypot(B.vel.x, B.vel.z) > 6) return 0;
    f.ring(ASIDE, p, .1, 1.5, .22, { up: true, face: d, w: .2 }); f.sparks(p, '#ffe6b0', 12, 9, { dir: d.clone().negate(), spread: .8 }); lights.flash(p, ASIDE, 7, .18, .9); g.audio.guard(); g.hitstop(.04); g.shake(.12, d); g.input.rumble(.4, .2, 80); B.an.impulse(-60, rand(-50, 50)); B.brace = .5; P.vel.addScaledVector(yawDir(P.yaw), -3); B.wait = Math.min(B.wait, B.t + T().answer); return 0;
  }
}
