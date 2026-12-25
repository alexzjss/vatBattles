// Icons of the skill tree (combat/wild/progress.js, TREE), under t_ and the node: each shows who acts, what happens and to whom.
import { INK, PAPER, K, W, k, c, bar, dot, hole, ring, G, tilt, star, burst, zap, moon, fist, runner, foe, mirror } from './kit.js';

/** a charged art held in the air: a disc with a spiral cut in it */
const orb = (x, y, r) => dot(x, y, r + 1.6, PAPER) + dot(x, y, r) + c(`M${x - r * .5} ${y}a${r * .5} ${r * .5} 0 1 1 ${r * .5} ${r * .55}a${r * .28} ${r * .28} 0 0 1 0-${r * .55}`, 2);

export default {
  // a second art: the hero between two of them
  t_art2: G('translate(46 60) scale(.86)', runner()) + orb(20, 30, 13) + orb(76, 28, 13),
  // and a third, crowning him
  t_art3: G('translate(46 64) scale(.78)', runner()) + orb(17, 45, 12) + orb(48, 18, 13) + orb(79, 45, 12),
  // the heavy hand: the fist going into him
  t_might: G('translate(30 52) scale(1.08)', fist(1)) + burst(60, 48, 7, 19, 8) + G('translate(77 48) rotate(18) scale(.82)', foe()) + k('M6 30H24M4 74H26', 3.4),
  // the guard broken: his shield splits under the blow
  t_breaker: G('translate(68 54) scale(.95)', foe()) + K('M38 22L58 30V56C58 70 48 78 38 84C28 78 18 70 18 56V30Z') + c('M46 24L34 44 44 50 30 80', 4) + tilt(bar('M0-6V34', 6) + K('M-13-26H13V-6H-13Z'), -52, 1, 24, 34) + star(50, 34, 12),
  // thick hide: plated chest, the blades glancing off
  t_grit: `<ellipse cx="48" cy="18" rx="10" ry="11" fill="${INK}"/>` + K('M28 32C40 26 56 26 68 32L78 56 68 60 66 88H30L28 60 18 56Z') + c('M34 44H62M34 56H62M36 68H60M38 80H58M48 34V88', 2.6) + k('M6 26L22 42M90 24L74 42', 5) + k('M22 42L14 52M74 42L84 52', 3) + star(22, 43, 8) + star(74, 43, 8),
  // the last breath: down on one knee and still not down
  t_stand: `<ellipse cx="54" cy="30" rx="10" ry="11" fill="${INK}"/>` + K('M42 40L62 42 68 62 56 66 72 74 70 90H60L60 80 42 72 36 90H18L20 82H30L36 62Z') + K('M42 44L30 58 22 56 20 62 34 68 48 54Z') + bar('M22 56L18 90', 4) + k('M62 46L78 58 76 70', 6) + burst(76, 18, 4, 12, 7) + k('M8 36C10 24 18 16 28 14M84 40C88 46 90 52 88 58', 3),
  // shoulder to shoulder: two of them, backs close
  t_bond: G('translate(30 52) scale(.78)', runner()) + mirror(G('translate(30 52) scale(.78)', runner())) + k('M14 88H82', 5) + star(48, 14, 11),
  // the entrance: he lands and they are thrown
  t_entrance: G('translate(46 38) rotate(14) scale(.76)', runner()) + `<ellipse cx="48" cy="74" rx="34" ry="9" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="16 4 6 4"/>` + burst(48, 72, 5, 16, 8) + G('translate(14 56) rotate(-46) scale(.5)', foe()) + G('translate(82 56) rotate(46) scale(.5)', foe()),
  // thunder for answer: the parry, and lightning on all of them
  t_thunder: tilt(bar('M0-34V22', 5) + K('M-9 20H9V26H-9Z') + bar('M0 26V38', 4), 58, 1, 46, 62) + tilt(bar('M0-28V28', 4), -48, 1, 50, 62) + burst(48, 60, 4, 13, 7) + zap([[22, 4], [14, 26], [24, 26], [16, 52]], 5) + zap([[74, 4], [66, 28], [78, 28], [68, 54]], 5) + zap([[48, 6], [42, 22], [52, 22], [48, 40]], 4) + G('translate(18 76) scale(.56)', foe()) + G('translate(78 76) scale(.56)', foe()),
  // what is left behind: the fallen one dissolving in the pool
  t_rot: `<ellipse cx="48" cy="72" rx="40" ry="17" fill="${INK}"/>` + c('M20 72C30 82 66 82 76 72', 2.6) + G('translate(48 52) rotate(72) scale(.9)', foe()) + W('M26 68C34 62 44 70 52 66S68 62 72 68C68 78 30 78 26 68Z') + k('M30 70C38 66 46 74 54 70S66 68 68 70', 3.4) + [[20, 46, 5], [74, 40, 7], [64, 22, 4], [28, 24, 6], [46, 14, 3.4]].map(([x, y, r]) => dot(x, y, r) + hole(x - r * .3, y - r * .3, r * .3)).join(''),
  // wind at his back: the one he felled, and what comes back to him
  t_tail: G('translate(58 46) scale(.84)', runner()) + moon(34, 46, 30, 120, 250, 6) + moon(36, 52, 20, 110, 240, 5) + k('M6 68C20 66 28 72 40 68', 3.6) + G('translate(24 82) rotate(-70) scale(.54)', foe()) + star(84, 76, 10) + star(72, 86, 6),
};
