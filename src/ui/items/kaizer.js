// Kaizer's sword, skills and ultimate: the sun at his back.
import { INK, PAPER, K, W, k, c, dot, hole, ring, G, turn, tilt, star, burst, moon, runner, foe } from './kit.js';

/** the rays of a sun: n black wedges from r0 to r1 round x y */
const rays = (x, y, r0, r1, n = 12, a = 0) => Array.from({ length: n }, (_, i) => turn(a + i * 360 / n, K(`M${x - 2.6} ${y - r0}L${x} ${y - (i % 2 ? r1 * .84 : r1)} ${x + 2.6} ${y - r0}Z`), x, y)).join('');
/** a man standing square, the sword raised over his head */
const herald = () => K('M-9-14H9L13 12 7 13 6 4 9 30 2 30 0 12-2 30-9 30-6 4-7 13-13 12Z') + `<ellipse cx="0" cy="-22" rx="7" ry="7.6" fill="${INK}" stroke="${PAPER}" stroke-width="1.2"/>` + K('M-8-28C-2-36 10-32 12-20C8-24 4-24 2-22C2-26-2-28-8-28Z');

export default {
  // the long golden katana: a round guard cut as a sun, the cord tail hanging from the pommel
  aurora: tilt(K('M-5.5 16C-7-10-4-38 10-64C10-42 8-14 5.5 16Z') + c('M1 12C0-12 2-34 7-52', 1.8) + K('M-6 15H6V21H-6Z') + rays(0, 27, 9, 17, 10) + K('M0 17a10 10 0 1 0 .1 0Z') + hole(0, 27, 3.4) + K('M-4.6 36H4.6V58H-4.6Z') + c('M-4.6 40L4.6 46M-4.6 46L4.6 52M4.6 40L-4.6 46', 1.3) + K('M-6 58H6V63H-6Z') + k('M2 62C10 68 2 72 9 80', 2.6), 45, .9, 46, 46),
  // gone and behind him: the man in flight, the two cuts crossing on the foe
  alvorada: k('M2 36H24M4 52H18M6 70H30', 3.6) + G('translate(36 54) scale(1.1)', runner()) + G('translate(76 58) scale(1.05)', foe()) + moon(70, 54, 30, -150, -10, 8) + moon(74, 58, 28, 20, 150, 7) + star(76, 24, 10),
  // a crescent of sunlight thrown across the field into the foe
  feixesol: G('translate(20 56) scale(.86)', runner()) + moon(30, 50, 40, -58, 58, 17) + k('M36 28H56M34 50H52M36 72H56', 3) + G('translate(82 52) scale(.95)', foe()) + burst(72, 50, 4, 12, 8) + hole(72, 50, 3),
  // the grace: the sun opens round him as the blade goes up
  graca: rays(48, 46, 25, 45, 16) + dot(48, 46, 26) + hole(48, 46, 21) + G('translate(48 60)', herald()) + K('M52 52L62 34 68 37 58 58Z') + K('M62 30L68 2 74 6 68 32Z') + c('M65 28L70 8', 1.4) + K('M57 28L73 33 72 37 56 32Z') + dot(64, 36, 4) + star(20, 80, 7) + star(78, 80, 7),
  // the cross: the sun behind him, one cut from sky to floor and one from side to side through the foe
  solcruz: rays(26, 30, 17, 29, 12) + dot(26, 30, 18) + hole(26, 30, 12) + dot(26, 30, 6) + G('translate(20 70) scale(.62)', runner()) + G('translate(62 60) scale(1.3)', foe()) + K('M58 2L66 2 63 92 61 92Z') + K('M16 49L96 54 96 59 16 56Z') + c('M62 6V86M22 52.6L92 56', 1.8) + burst(62, 55, 5, 15, 8) + hole(62, 55, 4),
};
