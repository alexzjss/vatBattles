// What the scenes the player takes part in share (the ones of The One are in ato3/one.js): their colours, the ring and a figure that only acts.
// They use a Beat: a ring that closes on a button (the HUD draws whatever is in task.beat).
import { V } from '../core/math.js'; import { TUNE } from './tuning.js'; import { Animator } from '../anim/pose.js'; 
export const FIRE = { a: '#ff2a1a', b: '#700004', hot: '#ffb080', style: 1 }, WIND = { a: '#c4d2e6', b: '#4a5a78', hot: '#f4f8ff', style: 2 }, GALE = { a: '#5a6a86', b: '#28334a', hot: '#8a9ab4', style: 2 }, BLAZE = { a: '#98100c', b: '#380002', hot: '#c8402c', style: 1 }, BOLT = { a: '#b06aff', b: '#4a12c0', hot: '#f3e6ff', style: 0 }, ACID = { a: '#9dff4a', b: '#2f9a2a', hot: '#f0ffc8', style: 1 }, EYE = { a: '#ff2a2a', b: '#7a0008', hot: '#ffe0c8', style: 3 };
/** press as the ring reaches the button: from `from` to a little after it closes */
export class Beat { constructor(key, max, i) { Object.assign(this, { key, max, i, gap: 0, t: 0 }); } get good() { const u = this.t / this.max; return u >= TUNE.one.beat.from && u <= TUNE.one.beat.to; } get late() { return this.t / this.max > TUNE.one.beat.to; } }
const KEYS = ['light', 'heavy', 'parry', 'dodge'];
export class Scene {
  constructor(task) { this.task = task; this.g = task.g; this.B = task.B; this.t = 0; this.did = {}; this.g.input.flush(); this.g.hud.cine(true); }
  once(k, at, fn) { if (this.t >= at && !this.did[k]) { this.did[k] = 1; fn(); } }
  /** runs the ring on screen; calls back once with true or false */
  play(dt) { const b = this.task.beat; if (!b) return; b.t += dt; let hit = null; for (const k of KEYS) if (this.g.input.buffered(k, .1)) { this.g.input.consume(k); if (b.t > .12) hit = k === b.key && b.good; } if (hit === null && b.late) hit = false; if (hit === null) return; this.task.beat = null; this.g.hud.ink.hit(hit); this.beatDone(hit); }
  center(r) { const c = this.B.pos.clone().setY(0); if (c.length() > r) c.setLength(r); return c; }
}
/** a borrowed figure that only acts */
export class Actor {
  constructor(g, fig, clips, stance, style, pal) { Object.assign(this, { g, fig, clips, pal }); this.rig = fig.rig; this.an = new Animator(stance, style); this.an.size = this.rig.scale; this.pos = V(); this.yaw = 0; if (!fig.group.parent) g.scene.add(fig.group); fig.group.visible = true; for (const c of fig.cloths) c.ready = false; }
  render(dt) { this.fig.group.visible = true; this.rig.pos.copy(this.pos); this.rig.yaw = this.yaw; this.rig.look = null; this.fig.act = true; this.fig.rdt = this.g.rdt; this.fig.still = this.g.freeze > 0; this.fig.update(dt, this.an.update(dt, 0, this.gait || 0, 5)); }
  hide() { this.fig.group.visible = false; }
}
