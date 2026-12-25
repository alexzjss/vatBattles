// Where the secrets stand (combat/wild/secrets.js). The trees and the boulders keep clear of them, so that they can be seen.
import { V, TAU } from '../../core/math.js'; import { ground, road } from './land.js';
/** where each thing was meant to stand; it is moved to the nearest flat ground off the road */
const HEATH = { mill: [105, 40], yard: [185, -30], fires: [62, 98], stones: [62, -28], rock: [168, 24], chain: [44, 32], mast: [192, 98], eye: [224, 40], salt: [120, -36], levers: [124, 102], cache: [92, 148] };
/** iron crows: [where, height of its post, only by night] */
const PERCH = [[[82, 8], 1.5], [[140, 6], 4.5], [[146, 72], 1.5], [[208, 2], 5], [[30, 70], 4], [[98, -62], 1.5], [[166, 132], 5.5], [[222, 80], 1.5, 1], [[40, -8], 4.5, 1], [[218, -40], 4, 1]];
/** the flattest spot round (x, z) that no road runs through */
function flat([x, z]) { let best = [x, z], b = 1e9; for (let r = 0; r <= 16; r += 2) for (let a = 0; a < TAU; a += r ? 2 / r * 2 : TAU) { const u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (road(u, v).d < 9) continue; let k = r * .02; for (let i = 0; i < 8; i++) k += Math.abs(ground(u + Math.sin(i / 8 * TAU) * 6, v + Math.cos(i / 8 * TAU) * 6) - ground(u, v)) / 8; if (k < b) { b = k; best = [u, v]; } } return V(best[0], 0, best[1]); }

export const SITES = Object.fromEntries(Object.entries(HEATH).map(([k, p]) => [k, flat(p)]));
export const PERCHES = PERCH.map(([p, h, night]) => ({ p: flat(p), h, night }));
/* how far round each the trees stand back */
const ROOM = [...Object.entries(SITES).map(([k, p]) => [p, k === 'stones' || k === 'fires' || k === 'yard' ? 17 : k === 'mill' || k === 'levers' || k === 'salt' || k === 'eye' ? 15 : 11]), ...PERCHES.map(c => [c.p, 6])];
/** is (x, z) inside one of the clearings? */
export const cleared = (x, z) => ROOM.some(([p, r]) => Math.abs(x - p.x) < r && Math.abs(z - p.z) < r && Math.hypot(x - p.x, z - p.z) < r);
