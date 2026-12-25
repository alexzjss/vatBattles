// The heroes' trunk, reshaped: the meshes came with a pinched waist over wide hips, an hourglass. Applied as they are loaded, to the
// model, its cloth and every outfit of fighters/<id>/gear alike; the files are left as the forge wrote them. Shoulders, arms, face and hair stay.
// Each hero has his own build, none of them extreme: Thomas the strongest and roughest, Mikhail in between, Shinkai the leanest.
import * as THREE from 'three';
/** the heights of the rows below, before the legs were stretched */
const Y = [.80, .88, .94, 1.00, 1.06, 1.12, 1.18, 1.24, 1.31];
/** per hero and per height: [how much wider, how much deeper] */
const HEROES = {
  thomas: [[1, 1], [.945, 1], [.99, 1.02], [1.16, 1.05], [1.22, 1.07], [1.22, 1.08], [1.17, 1.07], [1.08, 1.04], [1, 1]],
  mikhail: [[1, 1], [.925, .99], [.955, 1], [1.11, 1.02], [1.17, 1.04], [1.16, 1.05], [1.10, 1.03], [1.01, 1], [1, 1]],
  shinkai: [[1, 1], [.91, .97], [.93, .975], [1.05, .985], [1.09, .99], [1.08, .99], [1.03, .98], [.965, .97], [1, 1]],
};
const at = (K, y) => { if (y <= Y[0] || y >= Y[Y.length - 1]) return null; let i = 1; while (Y[i] < y) i++; const a = K[i - 1], b = K[i], t = (y - Y[i - 1]) / (Y[i] - Y[i - 1]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
/** flat [x, y, z, ...] rest points, moved in place. each(i, kx, kz) for the ones that moved */
function widen(K, P, lift, each) { for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], k = Math.abs(x) < .30 && at(K, P[i * 3 + 1] - lift); if (!k) continue; P[i * 3] = x * k[0]; P[i * 3 + 2] *= k[1]; each?.(i, ...k); } }
/** a geometry of fighter `id` (fighter.js unpack: positions are its own, the normals may be shared and packed) */
export function shapeTrunk(id, geo, lift = 0) {
  if (!HEROES[id]) return geo; const moved = [];
  widen(HEROES[id], geo.attributes.position.array, lift, (i, kx, kz) => moved.push([i, kx, kz]));
  for (const name of ['normal', 'aSN']) { const a = geo.attributes[name]; if (!a) continue; const N = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) for (let q = 0; q < 3; q++) N[i * 3 + q] = a.getComponent(i, q); for (const [i, kx, kz] of moved) { const x = N[i * 3] / kx, y = N[i * 3 + 1], z = N[i * 3 + 2] / kz, l = Math.hypot(x, y, z) || 1; N.set([x / l, y / l, z / l], i * 3); } geo.setAttribute(name, new THREE.BufferAttribute(N, 3)); }
  return geo;
}
/** the rest points of the soft net (soft.js) go with the clothes sewn on them */
export function shapeNet(id, soft, lift = 0) { if (!HEROES[id] || !soft) return soft; const P = Float32Array.from(soft.P); widen(HEROES[id], P, lift); return { ...soft, P }; }
