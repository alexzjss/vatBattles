// Standing poses of the Act II cast (Leva 2, 201 to 211). Everybody stands with the arms let down long (hang: rig.js); the others are gestures.
import { AT_EASE } from './l1Poses.js';
export const L2A_POSES = {
  ease: AT_EASE,
  /** the living dead: the weight all on one side, the head fallen to the other */
  dead: { ...AT_EASE, h: [.02, .91, 0], hr: [0, 6, 4], s: [13, -5, -3], hd: [14, 8, 15], RF: [-.15, 0, -.06, -22, 0], LF: [.12, 0, .09, 6, 0], fR: .3, fL: .4 },
  dead2: { ...AT_EASE, h: [-.02, .90, 0], hr: [0, -5, -3], s: [17, 6, 3], hd: [8, -10, -14], RF: [-.13, 0, .08, -6, 0], LF: [.16, 0, -.05, 20, 0], fR: .4, fL: .3 },
  /** the Renegade: tall, a little bowed, the long hands open */
  shade: { ...AT_EASE, s: [7, 0, 0], hd: [12, 0, 0], RF: [-.09, 0, -.02, -6, 0], LF: [.09, 0, .02, 6, 0], fR: .25, fL: .25 },
  /** the Ancient: upright, chin up */
  ancient: { ...AT_EASE, s: [-2, 0, 0], hd: [6, 0, 0] },
  /** Garikl shows the brace: the left forearm raised across the chest, the right hand loose */
  brace: { ...AT_EASE, hang: 0, two: 0, h: [0, .91, 0], hr: [0, -18, 0], s: [4, -10, 0], hd: [4, 16, 0], L: [.05, 1.22, .34], Lp: [1, -.5, 0], Lg: [-1, 0, 0], R: [-.30, .86, .04], Rp: [-.6, .1, -1], RF: [-.18, 0, -.14, -28, 0], LF: [.14, 0, .18, 8, 0], fR: .8, fL: 1 },
};
