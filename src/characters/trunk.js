// The heroes' trunk, reshaped: the meshes came with a pinched waist over wide hips, an hourglass. Applied as they are loaded, to the
// model, its cloth and every outfit of fighters/<id>/gear alike; the files are left as the forge wrote them. Face, hair and hands stay.
// Each hero has his own build, none of them extreme: Thomas just a little more muscular than Mikhail, Shinkai the leanest.
// Thomas's mesh was forged much thicker than the others', so his arms are thinned here too (ARMS) and his rows reach the shoulders.
import * as THREE from 'three';
/** the heights of the rows below, before the legs were stretched */
const Y = [.80, .88, .94, 1.00, 1.06, 1.12, 1.18, 1.24, 1.31, 1.40, 1.50];
/** per hero and per height: [how much wider, how much deeper] */
const HEROES = {
  thomas: [[1, 1], [.945, 1], [.97, .99], [1.11, .99], [1.18, .95], [1.14, .95], [1.08, .99], [1.00, .95], [.95, .93], [.96, .94], [1, 1]],
  mikhail: [[1, 1], [.925, .99], [.955, 1], [1.11, 1.02], [1.17, 1.04], [1.16, 1.05], [1.10, 1.03], [1.01, 1], [1, 1], [1, 1], [1, 1]],
  shinkai: [[1, 1], [.91, .97], [.93, .975], [1.05, .985], [1.09, .99], [1.08, .99], [1.03, .98], [.965, .97], [1, 1], [1, 1], [1, 1]],
};
const at = (K, y) => { if (y <= Y[0] || y >= Y[Y.length - 1]) return null; let i = 1; while (Y[i] < y) i++; const a = K[i - 1], b = K[i], t = (y - Y[i - 1]) / (Y[i] - Y[i - 1]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
/** the arms, rest pose out along x: how thick at each distance from the middle [|x|, factor around the arm's axis]. Shoulder to wrist */
const ARMS = { thomas: [[.19, 1], [.29, .84], [.45, .82], [.55, .80], [.72, .80], [.77, 1]] };
/** the arm's axis, before the legs were stretched */
const AXIS = [1.404, .004];
const thick = (A, x) => { if (x <= A[0][0] || x >= A[A.length - 1][0]) return 1; let i = 1; while (A[i][0] < x) i++; const [x0, a] = A[i - 1], [x1, b] = A[i]; return a + (b - a) * (x - x0) / (x1 - x0); };
/** flat [x, y, z, ...] rest points, moved in place. each(i, kx, ky, kz) for the ones that moved */
function reshape(id, P, lift, each) {
  const K = HEROES[id], A = ARMS[id], ay = AXIS[0] + lift, az = AXIS[1];
  for (let i = 0; i < P.length / 3; i++) {
    const x = P[i * 3], k = Math.abs(x) < .30 && at(K, P[i * 3 + 1] - lift), arm = A && Math.hypot(P[i * 3 + 1] - ay, P[i * 3 + 2] - az) < .19 ? thick(A, Math.abs(x)) : 1;
    if (!k && arm === 1) continue; const [kx, kz] = k || [1, 1];
    P[i * 3] = x * kx; P[i * 3 + 2] *= kz; if (arm !== 1) { P[i * 3 + 1] = ay + (P[i * 3 + 1] - ay) * arm; P[i * 3 + 2] = az + (P[i * 3 + 2] - az) * arm; } each?.(i, kx, arm, kz * arm);
  }
}
/** a geometry of fighter `id` (fighter.js unpack: positions are its own, the normals may be shared and packed) */
export function shapeTrunk(id, geo, lift = 0) {
  if (!HEROES[id]) return geo; const moved = [];
  reshape(id, geo.attributes.position.array, lift, (i, ...k) => moved.push([i, ...k]));
  for (const name of ['normal', 'aSN']) { const a = geo.attributes[name]; if (!a) continue; const N = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) for (let q = 0; q < 3; q++) N[i * 3 + q] = a.getComponent(i, q); for (const [i, kx, ky, kz] of moved) { const x = N[i * 3] / kx, y = N[i * 3 + 1] / ky, z = N[i * 3 + 2] / kz, l = Math.hypot(x, y, z) || 1; N.set([x / l, y / l, z / l], i * 3); } geo.setAttribute(name, new THREE.BufferAttribute(N, 3)); }
  return geo;
}
/** the rest points of the soft net (soft.js) go with the clothes sewn on them */
export function shapeNet(id, soft, lift = 0) { if (!HEROES[id] || !soft) return soft; const P = Float32Array.from(soft.P); reshape(id, P, lift); return { ...soft, P }; }
