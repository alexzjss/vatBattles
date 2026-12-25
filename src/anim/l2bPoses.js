// Standing poses of the cast of Leva 2 (Act II, 212-221). Everybody stands straight with the arms let down long (hang: rig.js).
import { NEUTRAL } from './pose.js';
export const AT_EASE = { ...NEUTRAL, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [1, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] };
export const L2B_POSES = {
  ease: AT_EASE,
  /** broad bodies (armour, the giant): feet apart */
  broad: { ...AT_EASE, h: [0, .915, 0], RF: [-.19, 0, -.01, -14, 0], LF: [.19, 0, .02, 14, 0] },
  /** lance bearers: feet apart, arms still long, the lance standing upright beside them */
  spear: { ...AT_EASE, h: [0, .915, 0], RF: [-.19, 0, -.01, -14, 0], LF: [.19, 0, .02, 14, 0], pole: 1 },
  /** Hermione gives the helmet she carried */
  offer: { ...AT_EASE, hang: 0, R: [-.10, 1.12, .34], Rp: [-.8, -.4, -.2], Rg: [0, 1, 0], L: [.10, 1.12, .34], Lp: [.8, -.4, -.2], s: [4, 0, 0], hd: [4, 0, 0], fR: .2, fL: .2 },
};
