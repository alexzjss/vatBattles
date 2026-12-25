// Mikhail's skills and ultimates: the wind (blades that turn), the dandelion, and the golden form (rays and feathers).
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, mirror, star, burst, zap, moon, fist, funnel, runner, foe } from './kit.js';
/** a dandelion seed: the tuft and its stalk */
const seed = (x, y, r, a = 0) => G(`translate(${x} ${y}) rotate(${a})`, k([-60, -30, 0, 30, 60].map(q => `M0 0L${(Math.sin(q * .01745) * r).toFixed(1)} ${(-Math.cos(q * .01745) * r).toFixed(1)}`).join('') + `M0 0V${r}`, 1.6) + dot(0, r + 2, 2.2));
const clock = (x, y, r, angles) => angles.map(a => seed(x + Math.sin(a * .01745) * r, y - Math.cos(a * .01745) * r, r * .45, a)).join('');

export default {
  // the hound of shadow, mid-leap, its shade behind it
  hound: k('M4 30H24M2 44H18', 3) + G('translate(56 36) scale(.78) translate(-48 -48)', K('M4 66C12 56 16 44 24 38L19 7 39 26C47 24 54 26 60 32L94 46C96 52 92 58 86 58L68 58 84 66 76 73 56 68C48 76 40 82 40 95L32 84 22 94 22 80 6 88 14 74 3 74 12 68Z') + W('M50 36L64 40 52 45Z') + W('M70 58L73 68 77 58ZM80 57L82 64 86 57Z')) + tilt(K('M-4.6 30V-26L0-40 4.6-26V30Z') + K('M-11 30H11V36H-11Z'), -52, 1, 40, 70) + G('translate(20 70) scale(.62)', `<g opacity=".55">${runner()}</g>`) + k('M60 84H88M52 92H74', 3),
  // the flower going to seed in the wind
  dandelion: tilt(K('M-6 22V-34L0-50 6-34V22Z') + c('M0-38V14', 1.4) + K('M-13 22H13V29H-13Z') + K('M-4.6 29H4.6V50H-4.6Z'), 45, 1) + k('M20 80C44 92 60 70 40 66C26 62 34 46 52 54C72 62 76 40 58 40C46 40 52 24 70 30C82 34 90 22 84 14', 3.6) + seed(22, 30, 10, -40) + seed(40, 16, 9, -10) + seed(80, 56, 10, 70) + seed(70, 78, 9, 140) + seed(16, 54, 7, -80),
  // one great crescent of wind that goes and comes back
  windblade: moon(32, 50, 50, -72, 72, 24) + c('M64 20C78 36 78 64 64 80', 2.4) + k('M50 10C24-2 2 18 8 42', 4) + K('M0 36L8 52 17 36Z') + k('M12 62H36M6 74H32M22 85H40', 3.4),
  // the spinning leap: the circle of the blade, the dagger in the middle
  spin: moon(48, 48, 45, 140, 330, 14) + moon(48, 48, 45, -26, 92, 10) + G('translate(48 48) rotate(122) scale(.9)', runner()) + tilt(K('M-4.4 6V-22L0-34 4.4-22V6Z') + K('M-10 6H10V12H-10Z') + K('M-3.6 12H3.6V24H-3.6Z'), 128, 1, 66, 66),
  // the aura turned tornado that drinks bolt, venom and fire
  cinetico: funnel(48, 14, 80, 10, 70, 6) + zap([[66, 2], [52, 22], [68, 26], [52, 50]], 5) + dot(12, 56, 5) + hole(11, 55, 1.6) + K('M82 50C92 60 90 70 82 72C74 70 74 62 80 58C80 62 82 63 83 63C86 58 80 56 82 50Z') + dot(24, 76, 3.4) + k('M30 93H66', 4),
  // two fingers on the brow and the spiral that takes the mind
  genjutsu: G('translate(64 56) scale(1.55)', foe()) + hole(64, 39, 9) + k('M64 39c2 0 2 3 0 3c-4 0-5-6 0-6c6 0 6 10-1 10c-8 0-9-13 0-13', 2) + K('M2 62L22 42C28 36 40 34 46 33L58 30C64 30 62 36 58 38L46 42C54 44 52 50 46 49L36 52 30 62 14 76Z') + c('M46 42L36 43M45 49L36 47', 1.8) + k('M70 12c8-4 16 2 14 10M58 8c2-4 6-6 10-6', 3),
  // wind at his feet: the long leap over the waves
  ventania: k('M8 78C16 24 52 2 82 22', 4) + K('M90 30L72 28 86 12Z') + G('translate(44 36) rotate(-24)', runner()) + burst(16, 76, 5, 17, 8) + k('M2 92c8-8 15 4 23 0s15 4 23 0s15 5 23 0s13 3 21-1', 3.6) + K('M50 92L58 70 66 82 74 66 82 92Z'),
  // the spin that throws a whirlwind rolling ahead
  corrente: funnel(62, 18, 62, 16, 60, 5) + G('translate(63 48) rotate(32) scale(.8)', foe()) + moon(32, 50, 30, 80, 280, 11) + tilt(K('M-4 18V-20L0-30 4-20V18Z') + K('M-10 18H10V24H-10Z') + K('M-3.6 24H3.6V36H-3.6Z'), 58, 1, 22, 50) + k('M6 86C20 80 34 82 46 90M50 90H86', 3.4),
  // three lashes, the last one grabs
  tentaculo: G('translate(68 34) scale(1.05)', foe()) + c('M2 92C22 58 40 74 52 54C60 42 66 46 90 46', 11) + k('M2 92C22 58 40 74 52 54C60 42 66 46 88 45C100 42 94 30 80 34C64 40 50 34 56 22', 7) + k('M4 76C10 46 26 48 30 30C34 16 46 6 62 6M14 96C34 82 44 90 62 74C72 64 82 66 94 58', 4) + c('M22 72C32 68 40 62 48 56', 2),
  // the beam held between both palms
  canhao: K('M34 42L96 18V78L34 54Z') + W('M38 45L96 36V60L38 51Z') + ring(60, 48, 6, 3, 21) + ring(79, 48, 7, 3.4, 29) + dot(31, 48, 14) + hole(31, 48, 6) + K('M2 20L18 16C24 14 36 22 40 30C42 35 37 37 33 34L27 29 29 37C29 42 22 43 21 38L12 34 2 36Z') + G('translate(0 96) scale(1 -1)', K('M2 20L18 16C24 14 36 22 40 30C42 35 37 37 33 34L27 29 29 37C29 42 22 43 21 38L12 34 2 36Z')),
  // from above, down: the freezing beam and the spikes of ice it raises
  canhaoG: G('translate(20 24) rotate(16) scale(.68)', runner()) + K('M32 26L46 18 82 66 66 76Z') + W('M38 27L44 24 78 66 72 70Z') + K('M32 92L46 66 54 82 68 56 78 78 88 66 96 92Z') + c('M68 60L72 88M46 70L48 88', 1.8) + k('M22 93H96', 4) + star(80, 26, 10) + star(22, 66, 8),
  // the wind reorders the turns: the girl of the wind, two arrows of hair and ribbon going round her
  alice: G('translate(33 52) scale(.82) translate(-48 -46)', K('M38 32C35 14 61 14 58 32C62 44 70 48 76 46C70 58 59 54 57 42L52 44 61 55 70 80 53 71 48 84 43 71 26 80 35 55 44 44 39 42C37 52 27 56 20 52C31 50 36 42 38 32Z') + hole(48, 30, 6) + K('M40 28C39 17 57 17 56 28C52 23 44 23 40 28Z')) + tilt(K('M-5 24V-24L0-38 5-24V24Z') + K('M-12 24H12V31H-12Z') + K('M-4 31H4V46H-4Z'), 214, .9, 76, 40) + k('M76 76C92 66 94 46 86 34M60 8C44 0 20 6 12 22', 3.6) + K('M6 30L8 14 20 24Z') + k('M58 84L74 92', 3),
  // the screw rush that ends in a punch wound in a tornado
  tornado: [0, 1, 2, 3].map(i => ring(16 + i * 14, 48, 6 + i * 1.6, 6 - i * .7, 40 - i * 6)).join('') + k('M2 22C30 6 54 20 76 36M2 74C28 92 58 80 76 62', 3) + G('translate(68 49) scale(1.05)', fist(true)),
  // the field planted: the ring on the ground and the seeds over it
  dente: ring(48, 74, 43, 6, 18) + ring(48, 74, 27, 2.6, 10) + bar('M48 74V38', 3.4) + dot(48, 30, 5) + clock(48, 30, 13, [0, 45, 90, 135, 225, 270, 315]) + seed(15, 38, 9, -22) + seed(81, 28, 9, 26) + seed(23, 14, 7, -40) + seed(76, 55, 7, 14) + seed(20, 62, 6, -10),
  // golden form: the gold gathered in cupped hands, loosed
  caca: K('M38 56L82 2 98 16 48 68Z') + W('M46 56L86 9 90 13 50 60Z') + zap([[46, 28], [58, 34], [54, 20], [70, 14]], 3) + zap([[60, 60], [66, 46], [76, 54], [88, 30]], 3) + burst(34, 66, 10, 21, 10) + hole(34, 66, 6) + K('M2 70C8 54 18 50 25 55L20 64 29 66C33 71 28 77 22 75L19 84 6 96Z') + K('M44 94C58 90 64 81 61 72L50 74 52 66C50 59 43 61 41 68L35 72 30 90Z'),
  // the winged blade of light and the six cuts
  azrael: tilt(K('M-6 14C-30 16-42-8-34-44C-30-28-26-24-20-24C-24-14-20-8-14-8C-18 0-12 6-6 6ZM6 14C30 16 42-8 34-44C30-28 26-24 20-24C24-14 20-8 14-8C18 0 12 6 6 6Z') + K('M-6 16L-8-42 0-66 8-42 6 16Z') + c('M0 8V-50', 2) + K('M-11 14H11V22H-11Z') + K('M-4.6 22H4.6V46H-4.6Z') + dot(0, 51, 6), 45, .9) + k('M48 8L88 34M62 70L90 76M8 34L22 60', 2.4),
  // the sphere of wind gathered in the palm
  wakaze: K('M8 94L23 78C29 68 35 70 45 73L70 71C79 71 81 79 72 80L56 82 67 85C71 91 60 93 53 91L30 98Z') + K('M23 78L16 66C14 59 24 57 27 64L37 74Z') + dot(52, 38, 22) + c('M42 28C52 22 67 30 63 43C59 55 42 51 45 42C47 35 58 37 55 43', 3) + [0, 120, 240].map(a => turn(a, moon(52, 38, 35, -66, 40, 9), 52, 38)).join(''),
  // the same, frozen: a hard six-pointed crystal
  wakazeG: K('M8 94L23 78C29 68 35 70 45 73L70 71C79 71 81 79 72 80L56 82 67 85C71 91 60 93 53 91L30 98Z') + K('M23 78L16 66C14 59 24 57 27 64L37 74Z') + G('translate(52 38) scale(.74)', [0, 60, 120, 180, 240, 300].map(a => turn(a, K('M-7-26L0-50 7-26 0-18Z') + k('M0-34L-11-46M0-34L11-46', 3.4), 0, 0)).join('') + K('M0-22L19-11V11L0 22-19 11V-11Z') + c('M-19-11L0 0 19-11M0 0V22', 2)) + k('M4 24H18M2 40H16', 3.4),
};
