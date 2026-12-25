// The two dragons of the Battle of the Dragons, one of each for the whole battle, and what it takes to put a hero on the back of one.
import { clamp } from '../core/math.js'; import { Wyrm } from '../characters/wyrm.js'; import { RIDE } from '../anim/trovaoClips.js';
/** metres from the saddle down to his feet */
const SEAT = -.80;
const LEGS = Object.fromEntries(['h', 'LF', 'RF', 'Lk', 'Rk'].map(k => [k, RIDE[k]]));
/** the white dragon, one for the whole battle */
export const charlieOf = g => { if (!g.charlie) { g.charlie = new Wyrm(g.scene, 1, { '#efedf2': '#d2d6e8', '#d5d1dc': '#b2b7d0' }); g.charlie.seat.visible = true; } return g.charlie; };
export const wyrmOf = g => g.wyrm ||= new Wyrm(g.scene);
/** put a Player on a dragon: from now on it carries him. Undo with unseat(). step: what runs in place of his own step */
export function saddle(P, D, step = () => { }) {
  P.mount = D; P.step = step; P.vel.set(0, 0, 0); P.alt = 0; P.trail.clear(); if (P.st !== 'dead') P.toMove();
  P.kitPose = pose => ({ ...pose, ...LEGS, am: 0, kn: 0, y: 0, sp: 0, hr: [clamp(pose.hr[0], -4, 14), clamp(pose.hr[1], -26, 26), 0], tilt: D.lean || [0, 0] });
  P.render = dt => { P.vel.set(0, 0, 0); const q = D.perch(SEAT * P.rig.scale); P.pos.set(q.x, 0, q.z); P.alt = q.y; P.yaw = D.yaw; Object.getPrototypeOf(P).render.call(P, dt); };
}
export function unseat(P) { if (!P?.mount) return; delete P.step; delete P.kitPose; delete P.render; P.mount = null; P.alt = 0; }
