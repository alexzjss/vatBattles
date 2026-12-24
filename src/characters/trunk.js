// The heroes' trunk, filled out: the meshes came with a pinched waist over wide hips, an hourglass. Applied as they are loaded, to the
// model, its cloth and every outfit of fighters/<id>/gear alike; the files are left as the forge wrote them. Chest, shoulders, arms, face and hair stay.
import * as THREE from 'three';
const HEROES = { shinkai: 1, thomas: 1, mikhail: 1 };
/** [height before the legs were stretched, how much wider, how much deeper] */
const K = [[.80, 1, 1], [.88, .935, 1], [.94, .97, 1.02], [1.00, 1.18, 1.06], [1.06, 1.27, 1.09], [1.12, 1.26, 1.10], [1.18, 1.18, 1.07], [1.24, 1.05, 1.02], [1.31, 1, 1]];
const at = y => { if (y <= K[0][0] || y >= K[K.length - 1][0]) return null; let i = 1; while (K[i][0] < y) i++; const a = K[i - 1], b = K[i], t = (y - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
/** flat [x, y, z, ...] rest points, moved in place. each(i, kx, kz) for the ones that moved */
function widen(P, lift, each) { for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], k = Math.abs(x) < .30 && at(P[i * 3 + 1] - lift); if (!k) continue; P[i * 3] = x * k[0]; P[i * 3 + 2] *= k[1]; each?.(i, ...k); } }
/** a geometry of fighter `id` (fighter.js unpack: positions are its own, the normals may be shared and packed) */
export function shapeTrunk(id, geo, lift = 0) {
  if (!HEROES[id]) return geo; const moved = [];
  widen(geo.attributes.position.array, lift, (i, kx, kz) => moved.push([i, kx, kz]));
  for (const name of ['normal', 'aSN']) { const a = geo.attributes[name]; if (!a) continue; const N = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) for (let q = 0; q < 3; q++) N[i * 3 + q] = a.getComponent(i, q); for (const [i, kx, kz] of moved) { const x = N[i * 3] / kx, y = N[i * 3 + 1], z = N[i * 3 + 2] / kz, l = Math.hypot(x, y, z) || 1; N.set([x / l, y / l, z / l], i * 3); } geo.setAttribute(name, new THREE.BufferAttribute(N, 3)); }
  return geo;
}
/** the rest points of the soft net (soft.js) go with the clothes sewn on them */
export function shapeNet(id, soft, lift = 0) { if (!HEROES[id] || !soft) return soft; const P = Float32Array.from(soft.P); widen(P, lift); return { ...soft, P }; }
