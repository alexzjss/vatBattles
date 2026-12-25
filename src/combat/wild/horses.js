// The horses lost over the land of the open world. They graze and wander where they were left; any hero may walk up to one and ride it (combat/travel.js). They live in the land's own group, so they are gone with it in the other places.
import { V, clamp, rand, turnTo, yawDir, TAU } from '../../core/math.js'; import { waymarks } from '../../world/wild/wayside.js'; import { PLACES, outside } from '../../world/wild/globe.js'; import { floor as ground } from '../../world/wild/land.js'; import { Horse3D } from '../../world/wild/horse.js'; import { RIDE } from '../travel.js';
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** where they were lost: one at each inn and at each place of the story; and beside the roads, one in sight of the first camp */
export const LOST = [...waymarks().map(w => [w.x + 9 * Math.sin(w.yaw) + 6 * Math.cos(w.yaw), w.z + 9 * Math.cos(w.yaw) - 6 * Math.sin(w.yaw)]), ...PLACES.filter(p => p.story).map(p => [p.x + p.story.camp[0] + 5, p.z + p.story.camp[1] + 6]), [34, 350], [-20, 322], [6, 228], [-96, 202], [-226, 206], [112, 160], [228, 132], [-12, 74], [-282, 56], [-176, -82], [252, -72], [180, -104], [-86, -240], [92, -236], [10, 618], [-92, 712], [150, 724], [-12, 940]];

export class Horses {
  constructor(task) {
    this.T = task; this.g = task.g; const A = this.A = task.A;
    this.list = LOST.map(([x, z], i) => { const M = new Horse3D(i), p = V(x, 0, z); A.landG.add(M.root); const H = { M, pos: p, home: p.clone(), yaw: i * 2.4, rider: null, speed: 0, wait: rand(1, 6), goal: null, alt: 0, seat: RIDE.seat, ride: null, release: null }; if (outside(x, z)) { M.root.visible = false; H.ride = (P, dt) => this.carried(H, P, dt); H.release = P => this.release(H, P); return H; } /* put on the ground when somebody comes near */ H.ride = (P, dt) => this.carried(H, P, dt); H.release = P => this.release(H, P); this.draw(H); return H; });
  }
  /** the one within reach, if any */
  near(p) { return this.list.find(H => !H.rider && near(H.pos, p) < 2.3) || null; }
  release(H, P) { H.rider = null; H.pos.copy(P.pos); H.yaw = P.yaw; H.home.copy(H.pos); H.speed = 0; H.alt = 0; H.wait = rand(4, 9); H.goal = null; this.draw(H); }
  /** under his rider: it goes where he goes, and draws its own stride */
  carried(H, P, dt) {
    H.pos.copy(P.pos); H.yaw = P.yaw; H.alt = P.alt; const g = this.g, v = P.alt > .05 ? 0 : P.pace_, r = H.M.pose(dt, v, 0, clamp(P.alt / .9)); H.seat = RIDE.seat + r.bob; this.draw(H);
    if (r.step && dt > 0 && P.alt <= .05) { g.audio.footfall?.(v > 11 ? 1.5 : 1); if (v > 8) g.fx.puff(H.pos.clone().addScaledVector(yawDir(H.yaw), -.6), '#c9bdb4', 1, .6, 1.6, .4, .3); }
  }
  /** left alone: it grazes, and now and then walks a little way off */
  step(dt) {
    if (this.A.zone.id !== 'land') return; const T = this.A.tr, p = this.g.player.pos;
    for (const H of this.list) {
      if (H.rider || near(H.pos, p) > 190) continue; if (!H.placed) { H.placed = 1; H.M.root.visible = true; T.push(H.pos, .9, T.height(H.pos.x, H.pos.z)); H.home.copy(H.pos); this.draw(H); } /* out of any wall or tree it was lost in */ let v = 0; const close = near(H.pos, p) < 5;
      if (close) { H.goal = null; H.wait = Math.max(H.wait, 1.5); } // it stands and lets him come
      else if (H.goal) { const d = near(H.pos, H.goal); if (d < .6 || (H.wait -= dt) <= 0) { H.goal = null; H.wait = rand(4, 11); } else { v = 1.4; H.yaw = turnTo(H.yaw, Math.atan2(H.goal.x - H.pos.x, H.goal.z - H.pos.z), 1.8 * dt); const f = yawDir(H.yaw), x = H.pos.x + f.x * v * dt, z = H.pos.z + f.z * v * dt, h = T.height(H.pos.x, H.pos.z); if (Math.abs(T.height(x, z) - h) > .12 || T.inside(x, z, h + .8, .7)) { H.goal = null; H.wait = rand(2, 5); } else { H.pos.x = x; H.pos.z = z; } } }
      else if ((H.wait -= dt) <= 0) { const a = rand(TAU), r = rand(2, 6); H.goal = V(H.home.x + Math.sin(a) * r, 0, H.home.z + Math.cos(a) * r); H.wait = 8; }
      H.M.pose(dt, v, !close && !H.goal && H.wait > 2 ? 1 : 0); this.draw(H);
    }
  }
  /** on the slope it stands on: nose up going up */
  draw(H) { const R = H.M.root, f = yawDir(H.yaw), x = H.pos.x, z = H.pos.z, h = ground(x, z); R.position.set(x, h + H.alt, z); R.rotation.set(H.alt > .05 ? 0 : clamp(-Math.atan2(ground(x + f.x * .7, z + f.z * .7) - ground(x - f.x * .7, z - f.z * .7), 1.4), -.45, .45), H.yaw, 0); }
  dispose() { for (const H of this.list) this.A.landG.remove(H.M.root); this.list = []; }
}
