// The Kazerehai gone black-green (Kumoze). Not yet in ui/icons.js: whoever turns it into equipment adds it there.
import { K, k, c, hole, tilt } from './kit.js';

export default {
  // a black blade with a single thin light along its edge, the dragon biting it, and the mist of the Cloud coiled round it
  kazerehai: k('M10 58C2 44 20 36 28 44C34 51 25 58 20 53', 3.4) + k('M12 70C30 82 54 70 66 52C74 40 88 40 88 50C88 58 76 58 77 50', 3.4) + k('M30 18C42 6 58 14 52 22C48 28 40 22 45 18', 3)
    + tilt(K('M-7 16C-11-14-8-42 12-64C15-44 12-14 8 16Z') + c('M4 12C7-16 8-38 11-58', 1.5) + c('M-4 4C-1-2-7-8-3-13C1-18-4-24 0-29C4-34 0-40 4-44', 2.2)
      + K('M-16 16C-20 4-8 2-7 10L0 6 7 10C8 2 20 4 16 16C22 24 14 33 6 27H-6C-14 33-22 24-16 16Z') + hole(-7, 18, 2.8) + hole(7, 18, 2.8) + c('M-8 25L-4 22 0 26 4 22 8 25', 1.6)
      + K('M-5.5 29H5.5V54H-5.5Z') + c('M-5 34L5 39M5 34L-5 39M-5 44L5 49M5 44L-5 49', 1.5) + K('M0 53a7 7 0 1 0 .1 0Z'), 40, .94),
};
