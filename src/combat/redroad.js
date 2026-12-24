// The walk to the coliseum (chapter `giant`): a Journey (journey.js) that keeps the bridge playing and ends on top of the hill, looking first at the one on the lance and then down at what waits.
import { Journey } from './journey.js'; import { HEROES } from './tuning.js'; import { V, clamp, damp, lerp, smooth, wrap } from '../core/math.js';
/** what he says on the way: [how far in, line] */
const LINES = [[47, 'Sem sol. Sem lua. Só vermelho.'], [14.5, 'Música. Ninguém está tocando.'], [-20, 'Alguma coisa está queimando lá em cima.'], [-33, '...Someone.']];
/** the walk ends here by itself, a few steps short of the lance */
const CREST = -38, SPOT = { x: .4, z: -41 };
export class RedRoad extends Journey {
  step(dt) {
    super.step(dt); const g = this.g, P = g.player, A = g.arena; if (g.over || !A.tick) return; const z = P.pos.z; A.tick(g, dt, z);
    if (this.at !== undefined) return; this.line ||= 0; const L = LINES[this.line]; if (L && z < L[0] && this.t > 3.6) { this.line++; if (this.seek.on === undefined) A.voice(HEROES[P.id].name, L[1]); } if (z < CREST) this.exit();
  }
  /** by the skip button, from anywhere; or by walking up to the crest */
  exit() { const g = this.g; if (this.at !== undefined) return; this.at = 0; this.skipped = g.player.pos.z > CREST + 1; this.prompt = null; this.seek.end(); g.hud.talk(); g.cine = true; g.hud.cine(true); g.clearHazards(); g.arena.marks?.forEach((_, i) => g.arena.mark(i, false)); if (!this.skipped) { this.path.free = true; this.to = V(g.arena.track.mid(SPOT.z) + SPOT.x, 0, SPOT.z); } }
  leave(dt) {
    const g = this.g, P = g.player, t = this.at += dt, once = (k, s, fn) => this.once(k, s, fn, t); if (P.st !== 'move') P.toMove(); P.alt = 0;
    if (this.skipped) { P.vel.set(0, 0, 0); once('dark', 0, () => g.hud.dark(true)); once('end', .75, () => { g.over = 'exit'; g.endT = 0; }); return; }
    const d = this.to.clone().sub(P.pos).setY(0), far = d.length(); if (far > .15) { d.multiplyScalar(Math.min(2.6, far * 2.5) / far); P.vel.copy(d); P.yaw += wrap(Math.atan2(d.x, d.z) - P.yaw) * Math.min(1, dt * 6); } else { P.vel.set(0, 0, 0); P.yaw += wrap((t < 5 ? 2.0 : Math.PI) - P.yaw) * Math.min(1, dt * 2.5); }
    once('card', 5.6, () => { g.hud.phaseCard('O coliseu', 'O Gigante Vermelho'); g.audio.bell(); }); once('dark', 9.4, () => g.hud.dark(true)); once('end', 10.3, () => { g.over = 'exit'; g.endT = 0; });
  }
  cam() {
    if (this.at === undefined || this.skipped) return super.cam(); const g = this.g, P = g.player, A = g.arena, t = this.at, lift = A.scene.position.y, body = A.body.clone().add(V(0, lift, 0));
    // low behind his shoulder, climbing to the face on the lance; then up and past it, over the rim of the hill
    if (t < 4.8) { const u = smooth(.3, 4.4, t); return { pos: V(P.pos.x - 2.4 + u * .7, 1.0 + u * .5, P.pos.z + 4.6 - u * 1.2), look: P.pos.clone().setY(1.4).lerp(body, .35 + u * .65), fov: lerp(54, 46, u), kp: this.a ? 3.5 : (this.a = 1, 6) }; }
    const u = smooth(4.8, 9.6, t); return { pos: V(lerp(-3.2, -.6, u), lerp(4.2, 6.4, u), lerp(-40, -49, u)), look: V(lerp(1.5, 0, u), lerp(-1, -6, u), lerp(-70, -104, u)), fov: 50, kp: this.b ? 2.2 : (this.b = 1, 3) };
  }
}
