// What the hour does in each land: every land of the Nation of Nature has its own dawn, day, dusk and night. Only numbers here, blended across the borders by the same weights as the ground (lands.js),
// so that light, haze, colour, what floats in the air and the weather change a little with every step and every minute. wild.js hands them to the shaders; the task takes the weather from here.
//   far    how clear the air is: multiplies the distance the haze starts at         sat, line: colour and ink of the scenery, over the hour's own
//   mist   mist lying in the low ground at dawn, by day, at dusk, by night, 0..1     hue   what the low sky and the haze are multiplied by at those four hours
//   air    what floats there at those hours (FLOAT); null: nothing                    cover how much more cloud than elsewhere; sky: the weathers it has, as often as they are written
import { lerp, smooth } from '../../core/math.js'; import { blend } from './lands.js'; import { landOf } from './globe.js';
const O = [1, 1, 1];
export const FLOAT = {
  pollen: { c: [1.15, 1.0, .55], fall: .06, size: .022, blink: 0, k: .45 }, petal: { c: [1.15, .80, .86], fall: .35, size: .05, blink: 0, k: .45 }, bloom: { c: [1.22, .84, .92], fall: .42, size: .062, blink: 0, k: 1 },
  fly: { c: [1.3, 2.1, .55], fall: 0, size: .035, blink: 1, k: .45 }, wisp: { c: [.55, 1.5, 1.6], fall: -.08, size: .05, blink: 1, k: .28 }, spore: { c: [.85, 1.1, .62], fall: -.10, size: .034, blink: 0, k: .6 }, ember: { c: [2.4, .75, .2], fall: -.55, size: .035, blink: 0, k: .5 },
  leaf: { c: [.95, .52, .16], fall: .7, size: .075, blink: 0, k: .4 }, blade: { c: [.55, .72, .26], fall: .6, size: .06, blink: 0, k: .5 }, sand: { c: [.95, .62, .38], fall: .05, size: .026, blink: 0, k: .8 }, salt: { c: [1.1, 1.08, 1.12], fall: .04, size: .020, blink: 1, k: .7 }, frost: { c: [1.15, 1.3, 1.6], fall: .12, size: .020, blink: 1, k: .5 }, spray: { c: [.9, 1.0, 1.08], fall: -.05, size: .022, blink: 0, k: .5 }, ash: { c: [.42, .40, .40], fall: .25, size: .04, blink: 0, k: .5 },
};
const L = (far, sat, line, mist, hue, air, cover, sky) => ({ far, sat, line, mist, hue, air, cover, sky });
export const CLIMES = {
  terracos: L(1.1, 1.05, .95, [.5, 0, .1, .2], [[1.10, .96, .84], O, [1.14, .92, .72], O], ['pollen', 'pollen', 'petal', 'fly'], 0, ['fair', 'fair', 'fair', 'rain']),
  falesias: L(1.25, .92, 1, [.6, .1, .15, .4], [[.98, 1.0, 1.06], [.94, 1.02, 1.06], [1.10, .86, .86], [.9, .98, 1.1]], ['spray', 'spray', 'spray', 'spray'], .1, ['fair', 'fair', 'rain', 'storm', 'fog']),
  serra: L(1.3, .82, 1.1, [.4, .05, .2, .35], [[1.08, .94, 1.0], [.95, 1, 1.08], [1.16, .84, .94], [.84, .98, 1.22]], ['frost', 'frost', 'frost', 'frost'], .1, ['fair', 'fair', 'blizzard', 'fog']),
  gargantas: L(1.15, .76, 1.05, [.15, 0, .05, .1], [[1.18, .86, .74], [1.06, .98, .88], [1.24, .80, .64], [1.02, .92, 1.04]], ['sand', 'sand', 'ember', 'sand'], -.15, ['fair', 'fair', 'fair', 'fair', 'storm']),
  lagos: L(1.05, .98, .95, [1, .1, .35, .7], [[1.02, .98, 1.0], [.95, 1.03, 1.04], [1.08, .90, .82], [.84, 1.02, 1.12]], ['pollen', 'pollen', 'fly', 'fly'], 0, ['fair', 'fair', 'fog', 'rain']),
  vapor: L(.7, .84, 1.05, [1, .55, .7, .9], [[1.0, .96, 1.04], O, [1.16, .80, .82], [1.04, .92, 1.12]], ['frost', 'spray', 'ember', 'ember'], .15, ['fair', 'fog', 'blizzard']),
  brejo: L(.5, .74, 1.15, [1, .55, .8, 1], [[.92, .98, .80], [.90, .96, .80], [1.02, .88, .56], [.76, 1.04, .80]], ['spore', 'spore', 'fly', 'wisp'], .3, ['fog', 'fog', 'rain', 'fair', 'storm']),
  aguas: L(1, 1.06, .95, [.8, .1, .25, .5], [[1.04, 1.0, .88], [.98, 1.04, .94], [1.16, .90, .66], [.88, 1.0, 1.06]], ['leaf', 'leaf', 'leaf', 'fly'], 0, ['fair', 'fair', 'rain']),
  barro: L(.85, .74, 1.1, [.1, .1, .2, .05], [[1.16, .90, .78], [1.12, .98, .80], [1.22, .82, .62], [1.04, .94, .98]], ['sand', 'sand', 'ember', 'ash'], -.2, ['fair', 'fair', 'fair', 'storm']),
  gigantes: L(.65, 1.0, 1.05, [.9, .35, .5, .8], [[.96, 1.06, .84], [.90, 1.08, .82], [1.08, .98, .62], [.72, 1.08, .98]], ['spore', 'spore', 'spore', 'wisp'], .1, ['fair', 'fair', 'fog', 'rain']),
  prados: L(1.3, 1.08, .92, [.45, 0, .1, .2], [[1.10, .96, .88], O, [1.18, .90, .66], O], ['pollen', 'petal', 'pollen', 'fly'], 0, ['fair', 'fair', 'fair', 'rain']),
  sinos: L(.9, .80, 1.1, [.8, .2, .5, .7], [[1.06, .92, 1.04], [1.0, .96, 1.02], [1.20, .78, .86], [.96, .88, 1.20]], ['petal', 'ash', 'petal', 'wisp'], .15, ['fair', 'fog', 'fair', 'storm']),
  bambuzal: L(.7, 1.0, 1, [.9, .25, .45, .7], [[1.0, 1.05, .82], [.94, 1.08, .82], [1.12, 1.0, .58], [.78, 1.08, .96]], ['blade', 'blade', 'blade', 'fly'], .05, ['fair', 'fair', 'fog', 'rain']),
  cerejeiras: L(1, .88, .95, [.7, .1, .3, .4], [[1.14, .88, .96], [1.05, .98, 1.02], [1.22, .80, .84], [1.02, .88, 1.16]], ['bloom', 'bloom', 'bloom', 'bloom'], 0, ['fair', 'fair', 'fair', 'fog', 'rain']),
  petrea: L(.8, .56, 1.25, [.7, .3, .5, .75], [[1.0, .98, .98], [.98, .98, .96], [1.12, .92, .80], [.92, .96, 1.04]], ['ash', 'ash', 'ash', 'wisp'], .25, ['fair', 'fog', 'fair', 'storm']),
  salar: L(1.5, .62, .9, [.35, 0, .05, .3], [[1.16, .92, 1.0], [1.05, 1.03, 1.04], [1.26, .76, .92], [.94, .92, 1.22]], ['salt', 'salt', 'salt', 'salt'], -.3, ['fair', 'fair', 'fair', 'fair', 'fog']),
  mangue: L(.7, .88, 1.05, [1, .35, .5, .85], [[1.02, .98, .84], [.94, 1.02, .90], [1.20, .84, .58], [.78, 1.04, .98]], ['spray', 'pollen', 'fly', 'fly'], .15, ['fair', 'rain', 'rain', 'fog', 'fair']),
  fiordes: L(1.1, .72, 1.15, [.6, .2, .35, .3], [[1.06, .94, 1.04], [.94, .99, 1.08], [1.14, .84, 1.0], [.70, 1.08, 1.12]], ['frost', 'spray', 'frost', 'frost'], .2, ['fair', 'fair', 'fog', 'blizzard']),
};
/** the rest of the world, until each nation has its own */
const ELSE = L(1, .96, 1, [.3, .05, .1, .25], [O, O, O, O], ['pollen', 'petal', 'pollen', 'fly'], 0, ['fair', 'fair', 'rain', 'fog', 'storm']);
/** the scenery's grade at each of the four hours: colour, light, tint, bloom, ink */
const HOURS = [[.88, .91, [1.03, .985, .98], .75, 1], [.92, .92, [1, 1, 1], .6, 1], [.84, .88, [1.04, .985, .94], .8, 1.02], [.72, .84, [.90, .96, 1.09], .7, 1.15]];
/** how much of dawn, day, dusk and night there is; t: 0..1, midnight at 0 */
export function quarters(t) { t = ((t % 1) + 1) % 1; const dawn = smooth(.21, .27, t) * smooth(.38, .31, t), day = smooth(.31, .38, t) * smooth(.69, .60, t), dusk = smooth(.60, .69, t) * smooth(.88, .80, t); return [dawn, day, dusk, Math.max(0, 1 - dawn - day - dusk)]; }
const of4 = (a, Q) => a[0] * Q[0] + a[1] * Q[1] + a[2] * Q[2] + a[3] * Q[3];
/** everything at a point, at an hour. o is written over and given back */
export function climate(x, z, t, o = {}) {
  const Q = o.q = quarters(t), land = o.land = landOf(x, z), at = f => land ? blend(x, z, (T, id) => f(CLIMES[id] || ELSE)) : f(ELSE), main = CLIMES[land] || ELSE, top = Q.indexOf(Math.max(...Q));
  o.far = at(c => c.far); o.mist = at(c => of4(c.mist, Q)); o.cover = at(c => c.cover); o.hue = [0, 1, 2].map(i => at(c => c.hue[0][i] * Q[0] + c.hue[1][i] * Q[1] + c.hue[2][i] * Q[2] + c.hue[3][i] * Q[3]));
  const H = (i, j) => HOURS[0][i] * Q[0] + HOURS[1][i] * Q[1] + HOURS[2][i] * Q[2] + HOURS[3][i] * Q[3]; o.sat = H(0) * at(c => c.sat); o.expo = H(1); o.bloom = H(3); o.line = H(4) * at(c => c.line); o.tint = [0, 1, 2].map(i => HOURS[0][2][i] * Q[0] + HOURS[1][2][i] * Q[1] + HOURS[2][2][i] * Q[2] + HOURS[3][2][i] * Q[3]);
  o.air = FLOAT[main.air[top]]; o.aurora = land ? blend(x, z, (T, id) => id === 'fiordes' ? 1 : id === 'serra' ? .55 : 0) * Q[3] : 0; return o;
}
/** the weathers of a land, for a draw */
export const weathers = (x, z) => (CLIMES[landOf(x, z)] || ELSE).sky;
