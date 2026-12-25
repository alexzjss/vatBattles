// Icons of what is found and kept: the materials (combat/wild/progress.js) and the relics (combat/wild/relics.js), each under its own key: m_ and the material, r_ and the relic.
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, star, burst, zap } from './kit.js';

export default {
  // old steel: the snapped half of a blade, its ragged end, two pieces beside it
  m_steel: tilt(K('M-10-44L0-62 10-44V18L4 10 0 26-5 14-10 22Z') + c('M0-50V4', 2.4) + dot(-3, -20, 2.6, PAPER) + dot(4, -4, 1.8, PAPER), 40, .96, 46, 46) + K('M60 70L76 66 72 84Z') + K('M70 56L84 58 79 68Z'),
  // grave bone: a long bone with its knobs, crossed by a smaller one
  m_bone: tilt(bar('M0-26V26', 6) + K('M-12-30C-18-42-4-48 0-37C4-48 18-42 12-30L4-24H-4Z') + K('M-12 30C-18 42-4 48 0 37C4 48 18 42 12 30L4 24H-4Z'), -48, .82, 48, 48) + tilt(bar('M0-30V30', 7) + K('M-13-34C-20-47-4-54 0-41C4-54 20-47 13-34L5-28H-5Z') + K('M-13 34C-20 47-4 54 0 41C4 54 20 47 13 34L5 28H-5Z') + c('M-2-18L3-6-3 4', 1.8), 45, .92),
  // a heart of ice: faceted, spikes growing out of it
  m_frost: K('M48 88L18 56 16 36 30 24 48 36 66 24 80 36 78 56Z') + K('M28 26L22 6 40 28ZM58 28L74 8 70 28ZM44 34L48 14 54 34Z') + c('M48 36V88M48 36L32 48 48 88 64 48ZM16 36L32 48 30 24M80 36L64 48 66 24', 2.2) + W('M22 42L29 49 26 55Z'),
  // a demon's horn, ringed, the broken root below
  m_horn: K('M22 90C14 84 16 76 24 70C44 60 50 44 44 26C41 17 46 8 58 6C54 14 58 20 66 28C82 46 76 74 46 90C38 93 28 93 22 90Z') + c('M28 68C38 70 46 76 50 86M40 56C50 58 60 66 64 76M47 40C56 42 68 48 72 58M46 26C52 26 60 28 64 32', 2.8) + K('M16 92L20 80 28 88 34 82 40 94Z'),
  // golden amber: a drop with a moth caught inside
  m_amber: K('M50 4C58 24 78 40 78 62C78 80 64 92 48 92C32 92 18 80 18 62C18 44 40 28 50 4Z') + c('M26 62C26 76 34 84 44 86', 3.6) + W('M48 52C40 40 30 46 34 56C36 62 44 62 48 58C52 62 60 62 62 56C66 46 56 40 48 52ZM48 60C42 62 38 70 44 72ZM48 60C54 62 58 70 52 72Z') + k('M48 46V76', 4) + c('M48 46L42 38M48 46L54 38', 1.6),
  // the frozen lark, stiff on its twig, icicles under it
  r_cotovia: bar('M8 68L88 60', 5) + K('M18 34L36 36C40 24 56 20 64 30L80 32 66 40C68 56 52 66 40 60L14 72 30 52C24 46 22 40 18 34Z') + c('M38 44C46 40 56 44 58 52C50 54 42 52 38 44Z', 2) + hole(58, 32, 2.6) + K('M26 68L31 90 36 68ZM46 66L50 82 55 65ZM68 63L71 76 75 62Z') + star(80, 16, 10),
  // the brass eyelid: a lid of riveted metal half shut over an eye
  r_palpebra: K('M4 50C22 22 74 22 92 50C74 78 22 78 4 50Z') + W('M14 52C30 40 66 40 82 52C66 70 30 70 14 52Z') + dot(48, 56, 11) + hole(52, 52, 3.4) + K('M4 50C22 16 74 16 92 50C70 44 26 44 4 50Z') + [24, 36, 48, 60, 72].map(x => hole(x, x === 48 ? 30 : x === 36 || x === 60 ? 32 : 37, 2.2)).join('') + k('M18 70L12 82M34 76L31 90M48 78V92M62 76L65 90M78 70L84 82', 3.6),
  // two wedding bands linked
  r_alianca: ring(36, 54, 24, 12) + ring(36, 54, 24, 1.8, 24, PAPER) + ring(62, 44, 24, 13.5, 24, PAPER) + ring(62, 44, 24, 10) + ring(62, 44, 24, 1.6, 24, PAPER) + star(22, 18, 11) + star(80, 80, 7),
  // the watcher's signet: a thick ring with an open eye for its stone
  r_anel: ring(48, 62, 25, 11) + ring(48, 62, 25, 1.8, 25, PAPER) + K('M14 32C28 8 68 8 82 32C68 52 28 52 14 32Z') + W('M25 31C36 18 60 18 71 31C60 43 36 43 25 31Z') + dot(48, 31, 9) + hole(51, 28, 2.6) + K('M34 46H62L58 56H38Z'),
  // the halo, cracked through, a piece falling off
  r_aureola: ring(48, 42, 34, 11, 17) + ring(48, 42, 34, 1.8, 17, PAPER) + c('M68 20L62 30 70 34 64 44', 4) + c('M24 56L32 48 28 44', 3) + K('M66 68L80 64 84 74 72 78Z') + k('M48 8V16M20 14L26 21M76 8L71 16', 4) + k('M28 70L24 82M46 74V90M58 72L60 80', 3),
  // the violet ember: a live coal and its tongue of flame
  r_brasa: K('M50 4C66 24 56 30 68 40C74 34 74 28 72 24C90 42 88 66 70 76H28C10 66 10 44 26 30C26 42 32 44 36 44C28 26 46 20 50 4Z') + W('M48 36C60 50 62 62 48 72C34 62 36 50 48 36Z') + dot(48, 62, 6) + K('M16 74L34 70 50 78 68 70 82 76 74 92H24Z') + c('M30 72L36 90M50 78L48 92M66 72L60 90', 2),
  // the spare key: an ornate bow, a long shank, two teeth
  r_chave: tilt(ring(0, -40, 17, 8) + dot(0, -40, 5) + K('M-24-42L-17-40-24-38ZM24-42L17-40 24-38ZM-2-66L0-58 2-66Z') + bar('M0-23V48', 8) + K('M-9-18H9V-10H-9Z') + K('M4 26H20V34H12V38H20V48H4Z'), 45, .94),
  // a length of rope that ties into itself and frays at both ends
  r_corda: k('M10 82C24 86 30 70 40 58C52 44 72 24 72 42C72 62 34 70 28 48C22 28 46 20 56 34C66 50 70 70 86 16', 11) + k('M10 82C24 86 30 70 40 58C52 44 72 24 72 42C72 62 34 70 28 48C22 28 46 20 56 34C66 50 70 70 86 16', 1.4).replace(INK, PAPER) + k('M86 16L80 4M86 16L92 4M86 16L94 12M10 82L2 74M10 82L2 86M10 82L8 94', 2.6),
  // the peg of a lute: broad head, tapering spindle, the string wound and snapped
  r_cravelha: tilt(K('M-20-58C-20-66 20-66 20-58C20-38 6-34 6-28H-6C-6-34-20-38-20-58Z') + c('M-10-56V-42M10-56V-42', 2.6) + hole(0, -50, 4.6) + K('M-8-28H8L4 52-4 52Z') + c('M-8-10L8-14M-7-4L7-8M-7 2L7-2M-6 8L6 4', 2.6) + k('M5 4C30 8 34 30 18 36C6 40 8 56 26 54', 2.4), 40, .92),
  // the first Snape's tooth: a long fang on a cord
  r_dente: k('M8 16C24 34 72 34 88 16', 4) + K('M30 32C36 24 60 24 66 32C68 52 58 74 40 92C46 72 44 62 36 52C30 46 28 40 30 32Z') + K('M30 28H66V40H30Z') + c('M32 33H64', 2) + [38, 48, 58].map(x => hole(x, 37, 1.8)).join('') + c('M58 46C58 58 54 68 48 76', 2.6),
  // the golden splinter: a long sliver that shines
  r_farpa: K('M84 6L60 46 70 44 42 66 50 68 8 92 30 62 22 62 44 40 36 40Z') + c('M78 14L48 52 34 66', 2) + star(76, 66, 15) + star(20, 22, 11) + star(62, 84, 6),
  // the coin of the still lake: a square-holed coin over flat water
  r_moeda: ring(48, 40, 31, 3) + K('M48 12C64 12 76 24 76 40S64 68 48 68 20 56 20 40 32 12 48 12Z') + c('M48 18C61 18 70 28 70 40S61 62 48 62 26 52 26 40 35 18 48 18Z', 2) + W('M39 31H57V49H39Z') + c('M48 20V27M48 53V60M28 40H35M61 40H68', 3) + k('M8 76C20 72 28 80 40 76S62 72 72 76S84 78 90 76M20 86C30 83 38 89 50 86S68 84 76 86', 3.6),
  // velvet from the antlers: a rack with the soft skin hanging off it in strips
  r_veludo: k('M44 68C38 48 20 46 14 24M28 46C18 46 10 42 6 34M24 36C26 26 32 22 34 12M52 68C58 48 76 46 82 24M68 46C78 46 86 42 90 34M72 36C70 26 64 22 62 12', 6) + K('M32 66C40 58 56 58 64 66L60 82 48 90 36 82Z') + hole(41, 72, 3) + hole(55, 72, 3) + K('M14 26L8 56 16 48 18 66 22 40ZM82 26L88 56 80 48 78 66 74 40Z') + c('M12 32L12 46M84 32L84 46', 1.6),
  // water that never froze: a round flask, the water moving in it
  r_agua: K('M38 6H58V14H38Z') + K('M40 14H56V30C72 34 82 48 82 62C82 80 68 92 48 92C28 92 14 80 14 62C14 48 24 34 40 30Z') + W('M20 60C30 52 38 68 48 60S66 52 76 60C78 76 66 86 48 86C30 86 18 76 20 60Z') + k('M28 70C36 64 42 76 50 70S62 66 68 70', 3.4) + c('M24 48C28 42 34 38 40 37', 3) + dot(58, 46, 2.6, PAPER) + dot(50, 38, 1.8, PAPER),
  // the knight's last breath: the closed helm and what leaves through the slits
  r_suspiro: K('M16 40C16 16 32 6 46 6S72 18 72 40V70L56 90H30L16 70Z') + W('M22 36H66V43H22Z') + c('M44 8V36M44 44V88', 2.4) + [52, 60, 68].map(y => hole(30, y, 2.4) + hole(38, y, 2.4)).join('') + k('M56 58C68 52 70 66 80 60S92 48 88 40M58 68C70 68 72 78 84 74M56 50C66 40 76 50 80 40', 3.6),
  // the sorcerer's amulet: a chain, a three-pointed frame, the sigil inside
  r_amuleto: k('M24 4C28 16 40 24 48 28C56 24 68 16 72 4', 3.4) + ring(48, 30, 6, 4) + K('M48 34L84 88H12Z') + c('M48 46L73 82H23Z', 2.4) + W('M36 70C42 61 54 61 60 70C54 79 42 79 36 70Z') + dot(48, 70, 5) + burst(48, 57, 2, 6, 6),
  // the hunt's talisman: a paw print cut in a hanging disc, two feathers
  r_talisma: k('M30 4L48 20 66 4', 3.4) + ring(48, 22, 5, 3.6) + `<circle cx="48" cy="54" r="30" fill="${INK}" stroke="${PAPER}" stroke-width="1.4"/>` + W('M48 52C58 52 66 68 58 72C54 74 52 70 48 70S42 74 38 72C30 68 38 52 48 52Z') + hole(33, 50, 5.4) + hole(42, 39, 5.6) + hole(54, 39, 5.6) + hole(63, 50, 5.4) + K('M24 70C10 74 8 86 12 94C22 90 30 82 30 74ZM72 70C86 74 88 86 84 94C74 90 66 82 66 74Z') + c('M26 74L14 90M70 74L82 90', 1.6),
};
