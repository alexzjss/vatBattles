// Pieces of the first cast of Act III (301 to 307): a sword carried across the back and curved blades of armour. Each recipe draws its own costume.
import { THREE, V, T, lerp, bladeGeo } from './tailor.js';

/** how far the bare body reaches back (or forward) near (x, y) */
export function depth(A, x, y, back = true) { let z = 0; for (let i = 0; i < A.body.n; i++) { const p = A.body.v(i); if (Math.abs(p[0] - x) < .04 && Math.abs(p[1] - y) < .04) z = back ? Math.min(z, p[2]) : Math.max(z, p[2]); } return z; }

/** a long sword slung across the back: the grip stands above one shoulder (side 1 his left, -1 his right), the point falls past the other hip */
export function backSword(b, A, { side = -1, z = null, len = .92, w = .048, steel = '#c9cfd8', fuller = '#7c828e', grip = '#2a1c22', metal = '#b99a52' } = {}) {
  const zz = z ?? Math.min(depth(A, 0, 1.30), depth(A, 0, 1.10)) - .085, hilt = V(side * .175, 1.50, zz), tip = V(-side * .20, 1.50 - len * .86, zz - .03);
  const d = tip.clone().sub(hilt).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), put = (g, at, c, m) => { g.applyQuaternion(Q); g.translate(at.x, at.y, at.z); b.geo(g, 'chest', c, m); };
  const L = hilt.distanceTo(tip), along = t => hilt.clone().addScaledVector(d, t);
  const flat = g => g.rotateY(Math.PI / 2); // the flat of the blade lies against the back
  put(flat(bladeGeo(0, L, w, 0, .16, 1)), hilt, steel, 4);
  put(new THREE.BoxGeometry(w * .30, L * .72, .018), along(L * .38), fuller, 4);
  put(new THREE.BoxGeometry(.19, .030, .036), along(-.004), metal, 4);
  for (const s of [-1, 1]) put(new THREE.ConeGeometry(.018, .07, 4).rotateZ(Math.PI).translate(s * .098, .030, 0), along(-.004), metal, 4);
  put(new THREE.CylinderGeometry(.017, .016, .19, 10), along(-.11), grip, 0);
  for (let i = 0; i < 5; i++) put(new THREE.TorusGeometry(.0172, .0035, 5, 10).rotateX(Math.PI / 2), along(-.040 - i * .034), metal, 4);
  put(new THREE.OctahedronGeometry(.030), along(-.228), metal, 4);
}
/** a curved blade of armour swept from p through q to r */
export function fin(b, bone, p, q, r, w, color, tip = color, th = .35, mat = 4) { b.lock({ path: [V(...p), V(...q), V(...r)], w, th, color, tip, c: [0, 1.6, 0], bone, mat, seg: 14, belly: .3, root: .9, sharp: 1.1, puff: 0, ridge: 0 }); }
