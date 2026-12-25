// The stock of the forge and the satchel: one stencil for each material (keys of combat/wild/progress.js MATS), and one for souls.
import { K, W, c, k, bar, hole, ring, tilt, star } from './kit.js';

export default {
  // two old bars, one across the other, pitted and nicked
  mat_steel: K('M14 56L58 40 82 52 38 70Z') + K('M14 56L38 70V82L14 68Z') + K('M38 70L82 52V64L38 82Z') + c('M38 70L82 52M14 56L38 70V82', 2) + K('M26 34L66 18 84 28 44 46Z') + K('M26 34L44 46V56L26 44Z') + K('M44 46L84 28V38L44 56Z') + c('M44 46L84 28M26 34L44 46V56', 2) + hole(52, 30, 2.4) + hole(60, 58, 2) + hole(48, 63, 1.6) + c('M36 34L44 33 46 38', 1.6),
  // a long bone, knuckled at both ends, cracked
  mat_bone: tilt(K('M-7-30C-20-26-26-40-15-44C-20-58-2-58 0-47C2-58 20-58 15-44C26-40 20-26 7-30L6 30C20 26 26 40 15 44C20 58 2 58 0 47C-2 58-20 58-15 44C-26 40-20 26-6 30Z') + c('M-2-20L3-8-3 2 2 12M-3 2L-6 7', 2), 45, .84),
  // a heart of ice: facets cut out of the black
  mat_frost: K('M48 86L18 50 22 28 38 18 48 30 58 18 74 28 78 50Z') + c('M48 86L36 48 22 28M48 86L62 46 74 28M36 48L48 30 62 46ZM18 50L36 48M78 50L62 46', 2.4) + W('M39 44L48 33 50 45Z') + star(72, 14, 9) + star(22, 14, 6),
  // the demon's horn: curled, ringed, broken at the root
  mat_horn: K('M20 84L16 68 24 72 28 62 36 70 42 64 44 78C70 68 76 42 62 14C88 26 94 68 66 82C50 90 34 90 20 84Z') + c('M46 76C54 82 56 84 58 87M58 68C68 72 72 76 76 72M66 54C76 56 80 58 86 54M68 40C76 40 80 38 83 36M66 28C70 27 73 25 75 23', 2.2),
  // amber: a drop with something caught inside
  mat_amber: K('M48 8C60 30 78 42 76 62C74 78 62 88 48 88S22 78 20 62C18 42 36 30 48 8Z') + W('M48 24C56 40 68 48 67 62C66 74 58 80 48 80S30 74 29 62C28 48 40 40 48 24Z') + K('M48 50C54 50 56 62 48 70C40 62 42 50 48 50Z') + k('M44 56L34 50M52 56L62 50M43 62L33 66M53 62L63 66M46 50L42 42M50 50L54 42', 2.4),
  // a soul: a flame with a hollow face
  mat_souls: K('M50 8C54 26 76 36 74 58C72 76 62 86 48 86S22 76 22 60C22 48 30 42 34 34C36 44 40 48 44 48C40 32 44 20 50 8Z') + hole(39, 62, 5) + hole(57, 62, 5) + W('M42 74C46 70 52 70 55 74C52 80 46 80 42 74Z'),
};
