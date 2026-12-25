// Standing poses of the scene cast of Leva 1. Everybody stands straight with the arms let down long (hang: rig.js); the others are gestures of the scenes.
import { NEUTRAL } from './pose.js';
export const AT_EASE = { ...NEUTRAL, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [1, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] };
export const L1_POSES = {
  ease: AT_EASE,
  /** the hooded one raises a hand and points (the right arm, straight at whoever he faces) */
  point: { ...AT_EASE, hang: 0, R: [-.17, 1.40, .66], Rp: [-.6, -.8, 0], Rg: [.1, 1, 0], L: [.27, .86, .02], Lp: [.5, -.2, -1], s: [3, -8, 0], hd: [6, 4, 0], fR: 0, fL: .3 },
  /** Benjamin's back does not straighten: bent forward under the crates, the face lifted */
  hunch: { ...AT_EASE, h: [0, .86, -.09], hr: [16, 0, 0], s: [36, 0, 0], hd: [-34, 0, 0], RF: [-.14, 0, .0, -16, 0], LF: [.14, 0, .06, 16, 0] },
  /** an Oni at rest: knees a little bent, head low, the hands open like hooks */
  oni: { ...AT_EASE, h: [0, .89, 0], s: [14, 0, 0], hd: [-8, 0, 0], RF: [-.17, 0, -.04, -18, 0], LF: [.17, 0, .08, 14, 0], fR: .35, fL: .35 },
  /** the Supreme: chin up, looking down on them */
  lofty: { ...AT_EASE, s: [-3, 0, 0], hd: [10, 0, 0] },
};
