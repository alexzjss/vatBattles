// Thomas's skills and ultimate: the sickness, its venom (drops and bubbles), the unarmed blows.
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, mirror, star, burst, zap, moon, fist, runner, foe } from './kit.js';
const drop = (x, y, r) => K(`M${x} ${y - r * 2.2}C${x + r * .4} ${y - r} ${x + r} ${y - r * .6} ${x + r} ${y}a${r} ${r} 0 1 1-${r * 2} 0C${x - r} ${y - r * .6} ${x - r * .4} ${y - r} ${x} ${y - r * 2.2}Z`);
/** an open hand reaching up and to the right */
const hand = 'M2 58L14 40C11 30 13 22 20 22C25 22 24 31 23 37L27 20C29 13 37 15 35 23L32 37 38 27C42 21 49 26 44 33L33 54 24 68 12 76Z';

export default {
  // the kick, the sickness dripping from the shin
  chute: moon(30, 32, 58, 8, 102, 15) + K('M4 20L30 12 50 40 68 54 75 46C82 52 88 62 95 76L83 86C76 77 68 72 60 70L36 56Z') + c('M18 24L44 56 62 66M62 52L76 70', 2.4) + K('M84 88L97 74 99 79 87 93Z') + drop(32, 80, 5.4) + drop(50, 92, 3.4) + drop(14, 64, 3.6),
  // the foe upside down, driven into the ground head first
  suplex: k('M22 58C8 30 26 8 48 8', 5) + K('M44 1L62 9 45 19Z') + K('M55 6L63 4 68 34 74 4 82 6 76 40 80 46 78 68H54L52 46 58 40Z') + K('M54 66H78L84 74 74 76 72 72H60L58 76 48 74Z') + dot(66, 80, 10) + c('M60 79L64 81M72 79L68 81', 2) + K('M4 44C20 40 38 44 56 48L82 46C88 48 86 56 80 57L58 59C40 60 22 58 6 62Z') + c('M10 53C30 50 46 54 80 51M70 47V57M76 47V56', 1.8) + k('M10 90H88', 6) + k('M50 90L36 80M80 90L92 80M42 90L24 96', 3),
  // the poisoned leap: the pool left behind and the body already gone
  esquivaD: K('M4 82c0-12 44-12 44 0s-44 12-44 0Z') + c('M12 82c0-5 26-6 28 0', 2) + drop(14, 66, 3.4) + drop(30, 68, 4.6) + dot(26, 52, 2) + G('translate(64 42) rotate(14) scale(1.08)', runner()) + k('M6 26H36M2 40H28M26 56L40 54', 3.4),
  // he lets go: head bowed, eyes shut, the dark coming up round him
  incons: burst(48, 40, 26, 46, 15) + G('translate(48 36) scale(.9) translate(-47 -40)', K('M40 66L40 57C28 51 23 36 27 24C33 7 62 5 71 21C76 33 73 48 64 57L63 66Z') + c('M29 28L34 33 38 22 43 34 50 20 56 34 62 23 66 35 71 26', 2.4) + c('M34 45C38 50 44 50 47 45M54 45C57 50 63 50 66 45', 3.4)) + G('translate(27 72) rotate(-52) scale(.82)', fist(true)) + mirror(G('translate(27 72) rotate(-52) scale(.82)', fist(true))),
  // the eye that reads: wide open, everything pointing into it
  clareza: G('translate(48 26) scale(.72) translate(-48 -48)', K('M5 48C20 23 36 17 48 17C62 17 78 25 91 48C78 71 62 79 48 79C34 79 20 73 5 48Z') + W('M14 48C26 32 36 27 48 27C62 27 72 34 82 48C72 62 62 69 48 69C35 69 26 64 14 48Z') + dot(48, 48, 18) + hole(55, 41, 5)) + tilt(K('M-5 26V-20L0-32 5-20V26Z') + K('M-11 26H11V32H-11Z'), 50, 1, 34, 68) + tilt(K('M-5 26V-20L0-32 5-20V26Z') + K('M-11 26H11V32H-11Z'), -58, 1, 64, 70) + burst(49, 62, 4, 15, 8) + hole(49, 62, 3),
  // all the body's energy at one fingertip, the other hand on the wrist
  shukoudan: K('M56 24L96 0V44L58 32Z') + W('M62 26L96 12V30L62 30Z') + burst(56, 29, 7, 15, 9) + hole(56, 29, 4) + G('translate(-10 3)', K('M2 66L30 52 44 72 14 90Z') + K('M28 52L46 40 68 32C74 30 77 38 71 40L58 45C66 47 64 54 58 54C62 58 58 63 52 62C54 67 48 71 42 68L40 72Z') + c('M58 45L47 50M58 54L47 56M52 62L45 62', 1.8) + K('M20 56L30 43 41 46 50 62 43 81 34 82Z') + c('M30 52L43 52M33 61L46 60M36 70L47 69', 1.8)),
  // the fist bursts through and out the other side
  socoaura: burst(68, 48, 16, 36, 10) + ring(66, 48, 9, 3.4, 33) + G('translate(34 50) scale(1.3)', fist(true)) + k('M2 18C20 22 30 28 36 36M2 84C20 80 30 74 36 66', 3.4),
  // a cut with a cloud of poison trailing from it
  rastro: [[14, 78, 12], [30, 68, 14], [44, 76, 11], [22, 88, 9], [36, 86, 8]].map(([x, y, r]) => dot(x, y, r)).join('') + hole(26, 68, 4) + hole(40, 76, 2.6) + hole(15, 76, 3) + G('translate(66 58) scale(1.2)', foe()) + moon(36, 56, 54, 278, 378, 14) + drop(52, 92, 3.4) + drop(10, 52, 3.4),
  // the forearm, its veins standing out
  veneno: K('M4 66L48 45 62 33C66 22 80 16 89 23C96 30 93 45 84 49L72 55 66 69 22 95Z') + c('M73 25L82 36M67 30L76 42M82 23L90 31', 2) + c('M8 83L28 70 40 73 54 56 68 50 78 37M28 70L35 57 50 52M40 73L50 76 60 66M54 56L57 43 68 33M68 50L82 46', 2.6) + drop(80, 82, 4.6),
  // both hands on the metal until it runs like wax
  derreter: G('translate(48 36) scale(1.5)', foe()) + W('M27 40H69V46H27Z') + K('M24 44H72C70 52 74 64 67 64C61 64 66 54 60 54C54 54 57 78 48 78C40 78 47 58 41 58C35 58 39 70 32 70C27 70 29 54 24 44Z') + drop(48, 93, 4.4) + drop(68, 80, 3.4) + G('translate(-6 8)', K(hand)) + mirror(G('translate(-6 8)', K(hand))) + c('M4 70L14 56 19 46M92 70L82 56 77 46', 2),
  // all the poison of the body in one fist, out the other side
  doentio: burst(68, 48, 15, 38, 13, .1) + G('translate(36 50) scale(1.45)', fist(true)) + c('M22 46L34 40 40 48 52 42 58 50M34 40L38 30M40 48L44 60 54 62', 2.4) + drop(84, 26, 5) + drop(90, 80, 4) + drop(66, 94, 3.6) + drop(68, 14, 3) + k('M4 14C18 18 28 24 34 30M4 88C18 84 28 78 34 72', 3.4),
};
