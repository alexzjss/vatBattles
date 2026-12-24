// Grabs and contests of strength against a body that fights back. Every grab goes through struggle(), so all of them are as
// hard as each other, scaled by who is doing the holding, and feel the same. The HUD (ui/ink.js) draws g.struggle.
import { TUNE } from './tuning.js';
import { clamp, rand } from '../core/math.js';

const BUTTONS = ['light', 'heavy', 'dodge', 'parry', 'grab'];
/** how strong he is: it sets how hard the grab and the clash of powers are. Whoever is not listed is 1 */
const MIGHT = {
  .9: ['square', 'blackring', 'akademia', 'lancer', 'cultist', 'castle', 'muster', 'camp', 'colray', 'colkung', 'colallan', 'colconnor'],
  1.08: ['azazel', 'mamon', 'crono', 'trovao', 'kansas', 'trent', 'agouro', 'alkor', 'bruce', 'depths', 'shade', 'reaper', 'sirius', 'gadreel', 'colbowie', 'colclint', 'colgracie', 'hooded', 'guardian'],
  1.15: ['cronos', 'omega', 'ritual', 'one', 'mamonfury', 'headmaster', 'fallen', 'heart', 'colazrael', 'sata', 'rhadamanthus'],
};
export const might = g => +(Object.keys(MIGHT).find(k => MIGHT[k].includes(g.bossId)) || 1);
/** presses a second it takes, by difficulty */
export const rate = (g, base, top) => Math.min(top, base[g.diff.dmg < 1 ? 0 : g.diff.dmg > 1 ? 2 : 1] * might(g));

const S = () => TUNE.struggle;
/** what the HUD is shown: k held 0..1, left of the time 0..1 (null: none), squeeze while he tightens, n presses so far */
export function show(g, k, left = null) {
  let s = g.struggle; if (!s || g.time - s.at > .12 || g.time < s.at) s = g.struggle = { n: 0, clock: 0, next: rand(...S().squeeze.every), squeeze: 0 };
  s.at = g.time; s.k = clamp(k); s.left = left === null ? null : clamp(left); return s;
}
/** one press: both bodies wrench, the sound climbs as the hold gives */
export function wrench(g, s) {
  const P = g.player, k = s.k; s.n++; P.shakeT = .09; P.an.impulse(-55 - 30 * k, rand(-40, 40), rand(-25, 25)); g.boss.an.impulse(14 + 30 * k, rand(-20, 20), 0);
  g.audio.noise(.06, .13, 700 + 900 * k, 1600 + 900 * k); g.audio.tone(130 + 240 * k, 90 + 200 * k, .09, .09, 'triangle'); g.shake(.035 + .05 * k); g.input.rumble(.2 + .3 * k, .35, 70);
}
/** a frame of being held. k: how much of the hold is broken. t: seconds held, T: seconds until it crushes (open: no limit,
 *  T is only the measure), slip: lost per second, k0: where it starts. Returns the new k; at 1 he is loose */
export function struggle(g, k, dt, { t = 0, T, slip = .2, k0 = 0, open = false, press = null }) {
  const C = S(), s = show(g, k, open ? null : 1 - t / T), Q = C.squeeze;
  if ((s.clock += dt) > s.next) { s.clock = 0; s.next = rand(...Q.every); s.squeeze = Q.for; g.shake(.16); g.audio.noise(.22, .22, 220, 90, { type: 'lowpass' }); g.input.rumble(.7, .3, 180); }
  const tight = s.squeeze > 0; s.squeeze = Math.max(0, s.squeeze - dt);
  // the value of a press comes from the presses a second he asks for, so no grab can ask for more than a hand can give
  const duty = Q.for / ((Q.every[0] + Q.every[1]) / 2 + Q.for), drain = slip * C.slip, avg = drain * (1 + (Q.slip - 1) * duty);
  const worth = (avg * T + 1 - k0) / (rate(g, C.rate, C.top) * T) / (1 - (1 - Q.press) * duty);
  for (const a of BUTTONS) if (g.input.buffered(a, .12)) { g.input.consume(a); k += worth * (1 + C.tire * (.5 - k)) * (tight ? Q.press : 1); s.k = clamp(k); wrench(g, s); press?.(); }
  k = clamp(k - drain * (tight ? Q.slip : 1) * dt); s.k = k; g.fov(-(2 + 6 * k + (tight ? 2 : 0)));
  return k;
}
