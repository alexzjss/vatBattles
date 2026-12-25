// Accessories and what is made at the fire: as each one looks in the hand (characters/props.js).
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, star, burst, zap } from './kit.js';

export default {
  // three flukes on a short shank, the rope in coils
  hook: k('M36 62C14 66 8 82 22 87C38 93 54 82 42 74C30 68 14 76 20 84C28 93 62 92 88 72', 3.6) + tilt(bar('M0-18V24', 6) + ring(0, 30, 6, 3.6) + bar('M0-18C-4-42-30-36-26-6', 5) + bar('M0-18C4-42 30-36 26-6', 5) + K('M-32-12L-21-10-25 6ZM32-12L21-10 25 6Z') + bar('M0-18V-34', 5) + K('M-7-32L0-48 7-32Z') + K('M-8-21H8V-12H-8Z'), 45, .88, 55, 40),
  // short haft, a long point ahead and an adze behind
  picareta: tilt(bar('M0-30V54', 7) + c('M-3 32H3M-3 39H3M-3 46H3', 2) + K('M-7-45C12-50 32-42 43-14C27-30 14-32-7-30Z') + K('M-7-45C-18-45-26-39-30-33L-39-37-34-21-20-24C-18-29-14-31-7-31Z') + K('M-9-49H9V-27H-9Z') + hole(0, -38, 3), 45, .94, 46, 52),
  // the boot: riveted plates, two straps and the latch on the side
  botas: K('M30 8H64L62 56C72 60 86 62 90 74V82H28L32 50Z') + K('M28 8H66V18H28Z') + c('M38 24L56 24 54 52 40 52Z', 2) + k('M31 34H63M32 46H62', 7) + c('M31 30H63M32 50H62', 1.6) + c('M62 64C72 66 84 70 84 82M30 72H60', 2) + K('M22 83H92V92H22Z') + [34, 48, 62, 76, 86].map(x => hole(x, 87.5, 2)).join('') + K('M64 30L76 34 72 52 62 48Z') + bar('M69 37L77 20', 3),
  // the spool: cheeks and spokes, the wire wound, three stakes each with its ring
  carretel: k('M62 46C86 40 90 62 74 70C62 76 50 70 40 82', 2.6) + K('M56 8c8 0 14 13 14 30s-6 30-14 30-14-13-14-30S48 8 56 8Z') + K('M28 17H56C63 27 63 49 56 59H28Z') + c('M36 18C43 30 43 46 36 58M43 18C50 30 50 46 43 58M50 18C57 30 57 46 50 58', 2) + K('M28 8c8 0 15 13 15 30S36 68 28 68 13 55 13 38 20 8 28 8Z') + c('M28 14V62M18 24L38 52M38 24L18 52', 2.4) + hole(28, 38, 6) + bar('M28 38L9 42V56', 3.4)
    + [52, 67, 82].map(x => K(`M${x - 4} 72H${x + 4}L${x} 95Z`) + ring(x, 69, 4.6, 3)).join(''),
  // the eight-sided plate ringed with hooked blades that all lean one way
  escudo: [0, 1, 2, 3, 4, 5, 6, 7].map(i => turn(i * 45, K('M37 21C37 10 46 3 58 1L69 4C59 9 57 14 59 22Z'))).join('') + K('M34 15H62L81 34V62L62 81H34L15 62V34Z') + c('M37 23H59L73 37V59L59 73H37L23 59V37Z', 2.4) + [45, 135, 225, 315].map(a => turn(a, W('M44.5 35L48 24 51.5 35Z'))).join('') + hole(48, 48, 12) + K('M48 35L55 48 48 61 41 48Z') + [[48, 28], [68, 48], [48, 68], [28, 48]].map(([x, y]) => hole(x, y, 2.4)).join(''),
  // a thread shot from the hand that opens into a web, crackling
  teia: k('M10 86L58 38', 5) + [[92, 6], [94, 38], [58, 2], [28, 8], [90, 68]].map(([x, y]) => k(`M58 38L${x} ${y}`, 2.6)).join('') + k('M58 16Q68 24 75 21Q72 31 82 38Q70 44 75 57Q63 53 58 59M58 16Q50 24 42 21Q46 31 34 38M58 28Q63 32 67 29Q67 34 70 38Q64 42 68 50Q61 47 58 49M58 28Q54 32 49 29Q50 34 46 38', 2.2) + dot(58, 38, 4.6) + dot(10, 86, 7) + hole(10, 86, 2.6) + zap([[18, 66], [32, 66], [27, 76], [40, 74]], 2.8),
  // the stone, and the circle of salt poured round him
  sal: `<ellipse cx="48" cy="69" rx="39" ry="19" fill="none" stroke="${INK}" stroke-width="8" stroke-dasharray="13 3 5 3 9 3"/>` + [[24, 88], [52, 93], [80, 82], [90, 60], [8, 60]].map(([x, y]) => dot(x, y, 2)).join('') + K('M31 30L44 8 63 13 72 34 60 61 40 59 27 44Z') + c('M44 8L50 36 63 13M50 36L60 61M50 36L27 44', 1.8) + W('M44 13L48 33 32 41 34 30Z') + dot(51, 73, 2.6) + dot(43, 66, 1.8),
  // six sides of iron, thick glass, a cold flame that does not waver
  lampiao: k('M36 20C32 0 64 0 60 20', 4.4) + K('M27 28L48 13 69 28Z') + K('M24 27H72V34H24Z') + K('M28 34H68L71 74H25Z') + W('M32 38H64L66 70H30Z') + K('M48 42C58 54 57 62 48 69C39 62 38 54 48 42Z') + W('M48 53C52 58 51 62 48 64C45 62 44 58 48 53Z') + k('M40 34L38 74M56 34L58 74', 3.4) + K('M22 73H74V81H22Z') + K('M32 81H64L58 91H38Z') + k('M6 50H16M80 50H90M9 30L18 35M87 30L78 35M9 70L18 65M87 70L78 65', 3),
  // bolt rifle: one stock, a long barrel, the scope on two rings
  rifle: tilt(K('M-5 14L6 12 9 30 18 60 0 63-5 40-7 26Z') + c('M-3 30C2 34 4 44 8 52', 1.6) + K('M-5-24H6V14H-5Z') + K('M-3-36H3V14H-3Z') + K('M-2.6-70H2.6V-36H-2.6Z') + K('M-4-72H4V-65H-4Z') + K('M-15-30H-6V8H-15Z') + K('M-18-42H-4V-30H-18ZM-16 8H-5V17H-16Z') + bar('M5 2L14 9', 2.4) + dot(15, 10, 3.6) + k('M6 12C16 14 16 28 6 27M8 17L10 22', 2.6), 45, .94),
  // two barrels side by side, a cut-down stock
  escopeta: tilt(K('M-7 10H8L10 24C16 28 24 40 26 53L8 60 1 40C-1 34-6 30-7 26Z') + c('M4 24C10 30 16 40 19 52', 1.8) + K('M-13-46H-1V8H-13ZM1-46H13V8H1Z') + c('M-9-42V4M5-42V4', 2) + dot(-7, -47, 5) + dot(7, -47, 5) + hole(-7, -47.5, 2.4) + hole(7, -47.5, 2.4) + K('M-14-22H14V4C11 10-11 10-14 4Z') + c('M-14-15H14M-14-8H14M-14-1H14', 2) + K('M-14 6H14V18H-14Z') + k('M-7 18C-19 21-17 36-6 31M-9 21L-10 27', 2.8), 45, .9),
  // long slide, laced grip
  pistola: turn(-14, K('M11 25H86L91 30V43L84 47H11L7 36Z') + c('M11 32H84', 1.8) + c('M18 36V44M24 36V44M30 36V44', 2.4) + K('M85 30H93V43H85Z') + hole(90, 36.5, 2.4) + K('M22 47H76L72 55H40Z') + K('M13 25L17 16 24 25ZM74 25L77 18 82 25Z') + K('M17 47H44L36 87 11 82Z') + c('M20 57L37 60M18 66L34 69M16 75L32 78', 3) + k('M44 47C44 68 64 68 63 55M49 52L53 62', 3.4)),
  // stoppered flask, faceted, the frost shard inside
  frasco: K('M39 22H57V32L74 46V76L61 90H35L22 76V46L39 32Z') + W('M29 49L40 40V80L29 72Z') + c('M48 40L59 58 48 80 37 58ZM48 40V80M37 58H59', 2) + c('M22 68C40 76 58 76 74 68', 3) + K('M36 17H60V24H36Z') + K('M40 4H56L53 17H43Z') + star(80, 22, 10) + star(14, 30, 6),
  // squat clay jar, stoppered with a rag, dripping
  oleo: K('M36 34H60C78 40 88 54 86 68C84 85 68 92 48 92C28 92 12 85 10 68C8 54 18 40 36 34Z') + c('M22 56C24 48 30 43 36 41', 4) + K('M34 25H62V36H34Z') + K('M39 24C34 10 48 12 52 2C57 10 70 12 57 25Z') + c('M12 66C34 77 62 77 84 66', 3) + W('M47 36C55 44 52 52 57 61C59 68 50 72 47 65C46 56 43 46 39 36Z') + W('M51 76C57 83 55 87 50 87C45 87 45 82 51 76Z'),
  // the bound horn, and the call it sends
  isca: k('M70 14C78 18 82 24 82 32M72 4C86 6 94 18 93 30', 3.4) + K('M58 15C69 13 78 20 75 31C71 53 56 83 10 90C30 77 40 62 40 46C40 30 46 17 58 15Z') + `<ellipse cx="62" cy="22" rx="12" ry="6" transform="rotate(24 62 22)" fill="${INK}" stroke="${PAPER}" stroke-width="2.6"/>` + c('M43 36C50 44 61 48 72 45', 5) + c('M40 50C48 58 57 60 64 59M37 64C42 68 48 70 55 70', 2.6) + k('M46 30C20 24 14 54 30 70', 3),
};
