// Standing poses of the first cast of Act III (301 to 307). Everybody stands with the arms let down long (hang: rig.js).
import { AT_EASE } from './l1Poses.js';
export const L3A_POSES = {
  ease: AT_EASE,
  /** Satan: tall and unmoving, the head a little down, the claws open */
  lord: { ...AT_EASE, s: [-1, 0, 0], hd: [9, 0, 0], RF: [-.17, 0, -.02, -12, 0], LF: [.17, 0, .04, 12, 0], fR: .25, fL: .25 },
  /** Wrath: bent forward, knees soft, the long hands hooked */
  wrath: { ...AT_EASE, h: [0, .88, 0], s: [17, 0, 0], hd: [-10, 0, 0], RF: [-.19, 0, -.05, -18, 0], LF: [.19, 0, .08, 16, 0], fR: .3, fL: .3 },
  /** the ferryman: a little stooped, the staff planted upright in the right hand */
  ferry: { ...AT_EASE, pole: 1, s: [7, 0, 0], hd: [8, 0, 0], fR: 1, fL: .5 },
  /** the second White Thunder: upright, chin level */
  thunder: { ...AT_EASE, s: [0, 0, 0], hd: [3, 0, 0] },
  /** Mona: very still, the head a little to one side */
  still: { ...AT_EASE, s: [0, 0, 0], hd: [6, -6, 5], RF: [-.08, 0, 0, -6, 0], LF: [.08, 0, .03, 8, 0], fR: .2, fL: .2 },
};
