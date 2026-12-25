// Weapons: the outline of each follows its body in characters/props.js (or the blade of the model), standing, then laid across.
import { INK, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, star, burst, moon, fist } from './kit.js';

/** the wrapped grip of a hilt between two heights */
const grip = (y0, y1, w) => { let d = ''; for (let y = y0 + 3; y < y1 - 4; y += 6) d += `M${-w} ${y}L${w} ${y + 5}M${w} ${y}L${-w} ${y + 5}`; return K(`M${-w} ${y0}H${w}V${y1}H${-w}Z`) + c(d, 1.6); };

export default {
  // clean steel: one long temper line, oval guard, the curve of a true katana
  katana: tilt(K('M-6 18C-8-10-5-36 9-62C10-42 9-12 6 18Z') + c('M1 14C0-10 1-32 6-50', 1.8) + K('M-6 17H6V23H-6Z') + K('M-13 25a13 5 0 1 0 26 0a13 5 0 1 0-26 0Z') + grip(30, 54, 5.5) + K('M-6 54H6V61H-6Z'), 45, .98),
  // the old hunting one: rust eaten out of the steel, round pierced guard, the cord with its tassel
  cacadora: tilt(K('M-8 16C-10-10-7-34 10-58C12-36 10-8 8 16Z') + W('M-5 8C-2 5-2 0-5-3ZM-6-14C-1-13-2-22-6-24ZM-4-33C1-31 2-39-1-42ZM7 4C3 2 3-4 8-7ZM8-24C5-26 5-30 8-33Z') + hole(1, -14, 1.8) + hole(-1, 0, 1.3) + hole(4, -30, 1.2) + K('M0 14a14 11 0 1 0 .1 0Z') + hole(-8, 25, 2.6) + hole(8, 25, 2.6) + hole(0, 18, 2) + grip(36, 54, 5) + k('M0 56C12 58 6 66 14 68', 3) + K('M11 64L22 68 17 74 9 70Z'), 45, .9),
  // the samurai's: a black blade that smokes, a round guard with four windows, the night moon behind
  noite: moon(36, 36, 30, 130, 320, 13) + tilt(K('M-5 18C-6-8-3-36 12-62C11-40 7-10 5 18Z') + c('M4 12C5-14 8-36 10-50', 1.2) + k('M-10 4C-18-10-6-18-12-32M12-8C20-20 12-26 18-40', 2.4) + K('M0 17a10 10 0 1 0 .1 0Z') + W('M-7 25H-3V29H-7ZM3 25H7V29H3ZM-2 19H2V23H-2ZM-2 31H2V35H-2Z') + grip(37, 58, 4.6) + K('M-5 58H5V63H-5Z'), 45, .98),
  // cut from one ruby: hard facets, a jagged outline
  rubra: tilt(K('M-10 18L-15-4-9-22-16-40-8-50 0-62 8-50 10-38 16-22 11-6 12 18Z') + c('M0-58L1-30-1 16M1-30L-13-40M1-30L13-22M-1-4L-12-4M0-6L11-10M-8-50L1-44 8-50', 1.5) + K('M-20 15L-8 18 0 12 8 18 20 10 16 25 6 23H-6L-19 28Z') + hole(0, 20, 3) + grip(25, 50, 5) + K('M0 49L9 57 0 66-9 57Z') + c('M-4 57H4', 1.6), 45, .94),
  // a jaw for a guard, a spine for a blade, a skull at the end
  osso: tilt(K('M-5 18L-6-36C-5-48 1-56 14-62C7-52 7-42 8-30L7 18Z') + c('M1 14V-44', 1.4) + [10, -3, -16, -29, -42].map((y, i) => K(`M-4 ${y}C-12 ${y - 1}-18 ${y - 9}-17 ${y - 15}C-12 ${y - 10}-9 ${y - 9}-3 ${y - 9}Z`) + hole(1, y - 4, 2)).join('') + K('M-24 10C-22 30-9 32 0 25C9 32 22 30 24 10L16 17 14 23 10 18 6 24 0 19-6 24-10 18-14 23-16 17Z') + grip(29, 48, 5) + K('M0 46a9 9 0 0 1 9 9l-4 3v5h-10v-5l-4-3a9 9 0 0 1 9-9Z') + hole(-3.6, 54, 2.4) + hole(3.6, 54, 2.4), 45, .94),
  // a scalloped edge like clouds, a dragon's head biting the blade, the cloud it breathes
  retalhadora: tilt(K('M-6 14C-8-10-5-34 12-62C11-50 9-45 9-39C18-38 17-28 9-27C18-24 17-13 9-14C18-11 16-1 8-2C15 2 13 10 7 14Z') + c('M0 8C-1-18 2-36 8-50M9-39C4-38 4-34 6-32M9-27C4-26 4-22 6-20M9-14C4-13 4-9 6-7', 1.6) + K('M-13 14C-18 6-12 0-7 5C-8-4 3-6 4 6C10 2 17 9 12 15C19 19 13 30 5 25L-6 27C-15 29-20 18-13 14Z') + hole(-4, 14, 2.6) + hole(5, 14, 2.6) + c('M-7 21L-3 19 0 22 3 19 7 21M-9 8C-13 6-15 8-15 11', 1.6) + grip(28, 52, 5) + K('M0 51a7 7 0 1 0 .1 0Z') + c('M-3 58C-1 54 5 56 2 60', 1.6), 45, .94) + k('M58 76C76 76 86 66 78 60C71 55 66 65 74 67', 3.4),
  // black hilt with chains, and a torn blade of energy: cut hollow
  starcutter: tilt(K('M-9 8L-10-20-18-28-9-32-9-48 3-64 12-46 10-10 17 0 9 3 9 8Z') + W('M-4 4L-5-44 3-56 6-42 4 4Z') + k('M0 0L2-14-1-22 1-44', 1.6) + K('M-10 8H10L12 20H-12Z') + K('M-24-2L-12 12-5 12-5 19H-15L-22 9ZM24-2L12 12 5 12 5 19H15L22 9Z') + grip(20, 46, 5.5) + K('M-8 46H8L0 62Z') + [0, 1, 2, 3].map(i => ring(10 + Math.sin(i * 1.1) * 4, 26 + i * 7, i % 2 ? 2 : 3.6, 2.2, 4.4)).join(''), 45, .94),
  // a slab of dark steel with hooks and teeth, runes cut in it, two strands of light round it
  saqueadora: k('M16 88C12 60 58 70 44 46C36 30 78 30 72 8', 3) + tilt(K('M-14 8L-14-4-24-8-13-13-23-22-13-27-22-36-13-40-14-46 2-64 10-56 19-42 14-22 17 8Z') + c('M11-52L12-42 9-22 11 6', 1.8) + c('M0-42V-32M-3-24L3-20-3-16M0-10V2M-3-37H3M-3-4H3', 2.6) + K('M-25 8C-27-4-19-6-18 2L-9 8H9L18 2C19-6 27-4 25 8L15 18H-15Z') + hole(0, 13, 4.4) + grip(18, 48, 5.5) + ring(0, 56, 7, 5), 45, .94) + k('M8 72C32 86 28 52 50 46C72 40 62 22 88 18', 3),
  // a long maul: a great block banded at both faces, riveted
  maul: tilt(bar('M0-28V54', 7) + grip(30, 54, 5) + K('M-7 54H7V62H-7Z') + K('M-22-56H22V-26H-22Z') + K('M-31-59H-21V-23H-31ZM21-59H31V-23H21Z') + c('M-21-50H21M-21-32H21', 1.6) + hole(-12, -41, 2.6) + hole(0, -41, 2.6) + hole(12, -41, 2.6), 45, .92),
  // the hand axe: a short haft, a bearded head with two horns, a spike behind, blood running
  hatchet: tilt(bar('M0-30V50', 8) + grip(26, 52, 6) + K('M-6-28L-23-34-4-42Z') + K('M-8-46L6-52C13-55 15-60 16-64C19-57 23-53 30-51C39-40 40-23 32-8C29-15 25-20 21-22C19-17 15-17 12-19C10-26 6-28-8-28Z') + c('M28-48C34-38 34-25 30-16', 3) + hole(0, -39, 3) + W('M8-44C15-40 13-31 19-29C13-27 9-33 6-32Z'), 40, .98) + dot(72, 62, 3.6) + dot(64, 74, 2.4),
  // two demon horns on an iron haft, the cinders still burning in them
  chifre: tilt(bar('M0-30V52', 7) + c('M-4 2L4 7M-4 11L4 16M-4 20L4 25M-4 29L4 34', 2) + K('M0 52a6 6 0 1 0 .1 0Z') + K('M2-46C18-60 38-52 40-22C35-12 29-6 24-3C28-22 21-30 2-28Z') + K('M-2-46C-14-56-27-54-33-38C-23-44-15-40-2-30Z') + c('M10-50C22-50 31-40 32-27M-9-48C-17-50-23-48-27-43', 2.4) + K('M-9-49H9V-26H-9Z') + hole(0, -37, 4), 45, .94) + K('M72 8C84 16 74 20 82 30C68 28 70 20 72 8Z') + dot(86, 40, 2.4),
  // the drill: the bell over the forearm and a great stepped cone turning
  drill: tilt(K('M-10 28H10L13 56H-13Z') + c('M-12 40H12', 2) + K('M-23 14C-25 24-19 31-10 31H10C19 31 25 24 23 14L16 8H-16Z') + K('M-25 6H25V15H-25Z') + [-16, -5, 6, 17].map(x => hole(x, 10.5, 2)).join('') + K('M-19 6L0-66 19 6Z') + c('M-16-5C-4-3 8-9 15-11M-12-22C-2-20 7-25 11-27M-8-37C-1-35 5-39 7-41M-4-50C0-49 3-51 4-52M-18 4C-6 7 8 0 17-1', 3), 45, .86) + k('M70 6C80 8 90 18 90 28M60 4C76-4 98 16 94 36', 2.6),
  // a slim blade, the basket of ribs round the hand, the eagle's head
  rapier: tilt(K('M-3.4 10L-2.4-44 2-66 4-44 3.6 10Z') + k('M-24 4C-14 12-6 9 0 9C8 9 14 5 24 9', 4) + k('M-2 11C-22 13-24 36-6 46', 3.4) + k('M2 11C22 13 24 36 6 46', 3.4) + k('M-13 16C-6 33 9 32 16 21', 2.6) + grip(14, 42, 3.6) + K('M0 42a8 8 0 1 0 .1 0Z') + K('M6 46L17 51 6 55Z') + hole(1.6, 48, 1.8) + K('M-7 57L-8 66-3 61 0 67 3 61 8 66 7 57Z'), 45, .9),
  // a shard of old ice on a silver hilt, frost falling from it
  geada: tilt(K('M-7 14L-11-16-5-22-14-31-4-37 0-66 5-39 13-35 5-24 10-14 7 14Z') + c('M0-58V12M0-30L-8-34M0-20L7-30M0-6L-6-12', 1.5) + K('M-18 17a18 5.4 0 1 0 36 0a18 5.4 0 1 0-36 0Z') + grip(22, 48, 4) + K('M0 47L8 56 0 65-8 56Z'), 45, .92) + [[72, 62, 9], [28, 26, 7]].map(([x, y, r]) => k(`M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}M${x - r * .7} ${y - r * .7}L${x + r * .7} ${y + r * .7}M${x + r * .7} ${y - r * .7}L${x - r * .7} ${y + r * .7}`, 2)).join(''),
  // the lance of the phoenix, golden form: crowns of feathers spread like wings, a stepped blade, ribbons
  lancara: tilt(bar('M0-12V62', 4.6) + K('M0 54L7 61 0 70-7 61Z') + K('M-2-4C-18 2-8 22-24 36C-14 32-6 22-4 10ZM3-2C16 8 6 22 16 30C8 30 0 16 0 6Z') + K('M-3-6C-24-8-30-28-24-42C-22-32-18-30-14-30C-20-26-10-16-3-18ZM3-6C24-8 30-28 24-42C22-32 18-30 14-30C20-26 10-16 3-18Z') + K('M-6-24L-14-33-7-38-9-49 0-68 9-49 7-38 14-33 6-24Z') + W('M0-60L3-42 0-29-3-42Z') + hole(0, -18, 4), 45, .88),
  // the same, silver: two crescents, the serpent wound round the blade, a trident at the foot
  lancaserp: tilt(bar('M0-12V52', 4.6) + k('M0 50V66M-10 49C-10 59-4 59 0 56C4 59 10 59 10 49', 3.4) + K('M-4-20C-23-17-28-38-15-54C-18-37-13-30-4-30ZM4-20C23-17 28-38 15-54C18-37 13-30 4-30Z') + K('M-5-22L-9-42 0-68 9-42 5-22Z') + c('M9-8C-18-16-11-24 4-27C17-30 13-38-2-40C-13-42-9-50 3-52', 8.6) + k('M9-8C-18-16-11-24 4-27C17-30 13-38-2-40C-13-42-9-50 3-52', 5) + K('M0-57C9-59 15-55 15-50C10-46 4-46 0-48Z') + hole(8, -53, 1.7) + k('M15-50L21-49 25-53M21-49L25-46', 1.8) + ring(0, -12, 4, 3), 45, .88),
  // bare hands, three schools. karate: the open knife-hand out of a wide sleeve, and the line it cuts
  karate: K('M8 82L24 60 42 78 26 94Z') + c('M17 71L34 86', 2) + K('M26 60L40 46 66 14C71 8 80 14 76 20L66 35 81 19C87 13 94 21 89 27L68 52 57 69 42 77Z') + c('M66 35L52 50M74 40L60 55M40 46C50 46 55 56 50 62', 2) + k('M10 40C16 24 30 12 48 8', 3.4) + k('M18 48C24 34 34 24 48 20', 2),
  // brawl: a hook that lands with a crack
  brawl: burst(72, 32, 10, 26, 9) + G('translate(40 56) rotate(-30) scale(1.4)', fist(true)) + k('M14 82C32 92 58 88 74 72', 3),
  // sambo: a straight right, wrapped, straight out of the guard
  sambo: k('M2 30H28M0 48H18M6 66H30', 3.4) + G('translate(58 48) scale(1.45)', fist(true) + K('M-9-16L4-17 5 17-8 16Z') + c('M-8-8L4-11M-8 2L4-1M-8 11L4 8', 1.6)) + k('M88 26C96 38 96 58 88 70', 4),
};
