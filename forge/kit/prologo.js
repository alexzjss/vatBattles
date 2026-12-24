// Shared pieces of the Prologue A cast: the squad uniform, surface finders, small solids.
import { THREE, V, lerp, smooth, T, both, min, max, abs, waist, boots, trousers, near, collar, rolled, prof } from './tailor.js';

/** furthest z of the bare body around (x, y): dir 1 = front, -1 = back */
export function surf(A, x, y, dir = 1) {
  const P = A.body.P; let q = 0; for (let i = 0; i < A.body.n; i++) if (abs(P[i * 3] - x) < .022 && abs(P[i * 3 + 1] - y) < .022) q = max(q, P[i * 3 + 2] * dir);
  return (q || .11) * dir;
}
export const boneAt = y => y > 1.24 ? 'chest' : y > 1.13 ? 'mid' : y > 1.02 ? 'spine' : 'hips';
/** a flat shape from [x, y] points, facing +z */
export const flat = (pts, d = .005) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }).toNonIndexed();
/** a jagged glowing bolt through the points, for sparks and cracks in armour */
export function bolt(b, bone, color, pts, w = .004, mat = 7) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = V(...pts[i]), c = V(...pts[i + 1]), d = c.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(w * (1 - (i + 1) / pts.length), w * (1 - i / (pts.length + 1)), l, 4);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a.add(c).multiplyScalar(.5).toArray()); b.geo(g, bone, color, mat);
  }
}
/** hides the face mesh inside the neck, for heads that show none (a hood, a closed helm) */
export function noFace(A) { const F = A.fm.P; for (let i = 0; i < A.fm.n; i++) { F[i * 3] = 0; F[i * 3 + 1] = 1.30; F[i * 3 + 2] = 0; } }

/**
 * The squad uniform: black high-collared tunic with pale buttons, white belt, wide trousers gathered below the knee, white leg bands.
 * open: half width of an unbuttoned front (with `shirt` under it). trim: colour of collar edge, cuffs and belt. seed pieces only move with the bones, except the trousers.
 */
export function squadUniform(b, A, { cloth = '#17171f', inner = '#0c0c12', trim = '#e9e6ee', button = '#f1ecd8', shirt = null, open = 0 } = {}) {
  const { body, sx, wx, ny } = A, opening = y => open * smooth(1.02, 1.30, y) + open * .35;
  if (shirt) b.mesh(body.clip((x, y, z) => min(y - .95, ny - .002 - y, z, .12 - abs(x))).push(() => .006), { color: shirt, mat: 0 });
  const jacket = body.clip((x, y, z) => min(y - .935, wx - .045 - abs(x), abs(x) < .15 ? ny + .002 - y : 1, open && z > 0 && abs(x) < .2 ? abs(x) - opening(y) : 1))._relax(8)
    .push((x, y) => .015 + .006 * smooth(1.10, .95, y) + .006 * smooth(sx + .05, sx + .2, abs(x)));
  b.mesh(jacket, { color: cloth, inner, th: .006, mat: 0 });
  collar(b, 'neck', cloth, t => { const a = (180 - (open ? 148 : 170) * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .076, ny - .020, C * .072 + .006], [S * .074, ny + .040, C * .070 + .008]]; }, 30, .007, 0);
  collar(b, 'neck', trim, t => { const a = (180 - (open ? 148 : 170) * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .075, ny + .036, C * .071 + .008], [S * .075, ny + .050, C * .071 + .008]]; }, 30, .009, 5);
  if (!open) for (const y of [ny - .055, ny - .125, ny - .195, ny - .265, ny - .335]) { const g = new THREE.SphereGeometry(.0115, 10, 8); g.scale(1, 1, .6); b.geo(g, boneAt(y), button, 4, T(0, y, surf(A, 0, y) + .020)); }
  else both(s => { for (let i = 0; i < 4; i++) { const y = 1.31 - i * .075, x = s * (opening(y) + .014), g = new THREE.SphereGeometry(.0105, 10, 8); g.scale(1, 1, .6); b.geo(g, boneAt(y), button, 4, T(x, y, surf(A, x, y) + .022)); } });
  // white cuffs
  both((s, n) => rolled(b, 'fw' + n, wx - .085, wx - .042, A.J['ha' + n], s, [[0, .036], [0, .047], [1, .045], [1, .034]], trim, 22, 5));
  b.mesh(trousers(A, { top: 1.0, bot: .30, k: prof([.30, .012], [.36, .062], [.45, .085], [.62, .070], [.80, .045], [.92, .022], [1.0, .010]) }), { color: cloth, inner, th: .005, sim: { grow: (x, y) => .020 + .075 * near(y, .42, .18), pin: (x, y) => max(smooth(.90, .96, y), smooth(.335, .315, y), .10), drop: .32 } });
  b.mesh(waist(A, .955, 1.005, .040), { color: trim, th: .010, mat: 5 });
  b.geo(new THREE.BoxGeometry(.066, .052, .012), 'hips', '#b9bccb', 4, T(0, .98, surf(A, 0, .98) + .050)); b.geo(new THREE.BoxGeometry(.042, .030, .014), 'hips', trim, 5, T(0, .98, surf(A, 0, .98) + .052));
  // leg bands over the shins, then plain dark shoes
  b.mesh(body.clip((x, y) => min(.335 - y, y - .085))._relax(10).push((x, y) => .011 + .0025 * Math.abs(Math.sin(y * 95 + abs(x) * 55))), { color: trim, th: .004, mat: 0 });
  boots(b, A, { color: '#1b1a22', sole: '#0b0a0e', top: .10, off: .013, low: 1 });
}
