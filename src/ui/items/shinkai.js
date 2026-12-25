// Shinkai's skills and ultimate: lightning, the storm, the realm of darkness.
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, mirror, star, burst, zap, moon, fist, runner, foe } from './kit.js';

export default {
  // the lightning fills the body and he runs through
  raijin: k('M4 34H32M2 50H24M8 66H30', 3.4) + G('translate(58 50) scale(1.22)', runner()) + c('M62 34L56 46 64 46 54 62', 2.4) + zap([[72, 6], [62, 20], [74, 20], [66, 30]], 4) + zap([[8, 14], [28, 24], [22, 30], [40, 40]], 4),
  // the leap, the turn in the air, the blade driven down and the burst
  raijinS: k('M6 66C0 28 22 6 46 8C58 9 66 14 68 22', 4.4) + G('translate(30 26) rotate(38) scale(.72)', runner()) + G('translate(66 74) scale(1.05)', foe()) + tilt(K('M-4.6-16H4.6V16L0 30-4.6 16Z') + K('M-10-22H10V-15H-10Z'), -40, 1, 57, 45) + burst(66, 60, 5, 20, 9) + zap([[66, 60], [84, 46], [80, 40], [94, 28]], 3.4) + zap([[66, 60], [42, 64], [46, 72], [24, 82]], 3.4),
  // the blade with the lightning running wild over it
  indra: tilt(zap([[-3, 18], [-13, 4], [-5, -4], [-16, -20], [-7, -26], [-10, -46], [0, -64]], 3.4) + zap([[4, 16], [14, 2], [7, -6], [17, -22], [8, -30], [12, -44]], 3.4) + K('M-5 18V-40L0-54 5-40V18Z') + c('M0-44L2-28-2-18 2-4 0 12', 1.6) + K('M-14 17H14V25H-14Z') + K('M-5 25H5V50H-5Z') + c('M-5 31L5 37M-5 40L5 46', 1.8) + dot(0, 56, 6.4), 45, .96),
  // the storm worn as a cloak: a hooded figure under the cloud
  manto: K('M20 30C8 24 14 9 29 11C32 0 54-1 61 9C74 3 89 16 80 28C88 36 80 44 72 40H26C14 44 10 34 20 30Z') + K('M38 44a11 11 0 0 1 20 0l8 8 18 36-12-6-6 12-10-12-8 14-8-14-10 12-6-12-12 6 18-36Z') + W('M42 46a6.6 7 0 0 1 12 0l-6 9Z') + c('M38 62L28 82M58 62L68 82', 2) + c('M52 58L42 72 52 72 44 86', 3.4) + zap([[14, 44], [22, 52], [14, 56], [20, 66]], 3) + zap([[82, 44], [74, 52], [82, 56], [76, 66]], 3),
  // gone from one place, there again in another
  passo: G('translate(20 56) scale(.78)', `<g fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="3 3"><ellipse cx="12" cy="-23" rx="7.6" ry="8.4"/><path d="M3-15L14-9 8 6 20 17 14 34 6 33 10 21-4 14-14 28-31 31-30 24-19 21-8 4-7-5-16 3-19 14-24 12-21-5-6-15Z"/></g>`) + zap([[22, 62], [46, 34], [44, 52], [66, 40]], 6) + G('translate(72 50) scale(.92)', runner()) + k('M6 86H34M56 86H92', 4),
  // the eye, and the glint the instant before the blow
  cintila: G('translate(30 54) rotate(-24) scale(.95)', runner()) + moon(30, 40, 54, -22, 62, 9) + k('M4 76H22M6 86H34', 3.4) + star(44, 18, 18) + hole(44, 18, 3) + zap([[46, 20], [66, 30], [60, 38], [84, 50]], 5) + burst(84, 52, 4, 13, 8),
  // the blade drinks the lightning and keeps three charges
  absorve: zap([[92, 6], [72, 16], [78, 24], [54, 42]], 5) + zap([[4, 8], [22, 22], [16, 28], [42, 42]], 5) + zap([[88, 68], [76, 62], [74, 70], [58, 54]], 3.6) + tilt(K('M-6 24V-24L0-40 6-24V24Z') + K('M-13 24H13V31H-13Z') + K('M-4.6 31H4.6V50H-4.6Z'), -45, 1, 45, 52) + burst(48, 49, 6, 16, 8) + hole(48, 49, 3.6) + [32, 48, 64].map(x => dot(x, 87, 5.4) + hole(x, 87, 1.8)).join(''),
  // the cartridge charged with current
  disparo: turn(-14, K('M2 44H44V54H2Z') + K('M2 56H30L24 70H2Z') + K('M10 34H36V42H10Z') + c('M4 49H42', 1.6)) + burst(52, 36, 7, 19, 9) + K('M66 25C78 24 87 27 95 31C87 37 79 40 68 40Z') + zap([[46, 16], [60, 22], [56, 26], [74, 14]], 3.4) + zap([[56, 46], [70, 52], [66, 58], [84, 64]], 3.4) + zap([[60, 33], [66, 30], [64, 36], [70, 34]], 2),
  // the moon of the realm: the eye that opens it, its three marks turning
  tsukuyomi: dot(48, 30, 25) + c('M48 17a13 13 0 1 0 .1 0Z', 1.6) + hole(48, 30, 5) + dot(48, 30, 2) + [0, 120, 240].map(a => turn(a, W('M48 12a3.6 3.6 0 1 1-.1 0C54 13 56 19 52 23C53 18 51 17 48 19Z'), 48, 30)).join('') + G('translate(48 74) scale(.95)', foe()) + k('M26 56C36 64 30 76 40 80M70 56C60 64 66 76 56 80M14 92C30 86 66 86 82 92', 4) + k('M8 30H18M78 30H88M18 8L25 15M78 8L71 15', 3),
  // cuts past counting, and the one bolt that ends them
  thousand: moon(48, 50, 42, 170, 290, 10) + moon(44, 52, 38, 20, 120, 9) + moon(52, 46, 36, -70, 30, 8) + k('M4 26L44 40M92 28L58 46M12 84L40 62M86 80L60 66M2 56L28 52M94 56L66 54', 2) + c('M62 2L38 42 56 44 34 94', 13) + zap([[62, 2], [39, 42], [56, 45], [34, 94]], 8),
};
