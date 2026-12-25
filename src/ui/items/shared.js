// What two or three of them do together.
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, turn, tilt, mirror, star, burst, zap, moon, fist, foe } from './kit.js';
/** a sword standing, the pommel down; cut: a pale core tells the second blade from the first */
const sword = core => K('M-6 14V-42L0-56 6-42V14Z') + (core ? W('M-2.4 8V-38L0-44 2.4-38V8Z') : c('M0-44V8', 1.4)) + K('M-15 14H15V21H-15Z') + K('M-4.6 21H4.6V39H-4.6Z') + dot(0, 44, 6);

export default {
  // two fists from two sides meeting on one point
  dual: burst(48, 46, 14, 46, 10, -1.57) + G('translate(23 49)', fist(true)) + mirror(G('translate(23 49)', fist(true))) + star(48, 47, 17, PAPER),
  // two different swords crossed, one mark
  brothers: moon(48, 48, 44, 208, 332, 10) + moon(48, 48, 44, 28, 152, 10) + tilt(sword(true), 45, .84) + tilt(sword(false), -45, .84) + star(48, 48, 15, PAPER) + star(48, 48, 9),
  // three blades fall on one from three sides
  trio: [0, 120, 240].map(a => turn(a, K('M48 34L42 20 43 4 48 0 53 4 54 20Z') + c('M48 6V28', 1.6) + K('M37 1H59V8H37Z') + k('M28 8L36 26M68 8L60 26', 2.6), 48, 52)).join('') + ring(48, 52, 40, 2.4) + G('translate(48 52) scale(.92)', foe()),
};
