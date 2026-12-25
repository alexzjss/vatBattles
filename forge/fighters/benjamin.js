import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, trousers, near, boots } from '../kit/tailor.js';
import { sheet, hood, capelet, sleeves, abyssHead, claws } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { noFace, surf } from '../kit/prologo.js';
// Benjamin: of the same blue race, but small, round and hunchbacked, clumsy and glad to help. A patched hooded smock, a leather apron,
// and on his back a tower of crates roped together, a lantern swinging from it.
export default () => {
  const A = avatar({ ...ADULT, build: .25, headK: 1.06, wide: .014, neckK: .95, armL: 1.26, hand: 1.30, footK: 1.20, arm: prof([0, 1.0], [.3, .92], [.6, .96], [1, .86]), X: prof([1.0, 1.24], [1.15, 1.22], [1.32, 1.14], [1.5, 1.0]), Z: prof([1.0, 1.2], [1.15, 1.2], [1.32, 1.14], [1.5, 1.0]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const hide = '#2b3f8e', dark = '#111736', smock = '#2a4478', smock2 = '#1c2c54', inner = '#0b1438', apron = '#7a4a2a', strap = '#3a2418', wood = '#a8743c', wood2 = '#7c5228', iron = '#4c4a56', rope = '#d8b878';
  b.mesh(body.clip((x, y) => min(abs(x) - wx + .07, y - 1.2)), { color: hide, mat: 1 }); noFace(A); abyssHead(b, A, { grin: 1 });
  claws(b, A, '#0a0c1c', .045, .0085);
  b.mesh(body.clip((x, y) => min(y - .80, ny + .010 - y, wx - .055 - abs(x)))._relax(12).push((x, y) => .026 + .020 * smooth(1.15, .9, y)), { color: smock, inner, th: .008, sim: { grow: (x, y) => .010 + .040 * smooth(1.15, .82, y), pin: (x, y) => max(smooth(1.30, 1.40, y), smooth(wx - .09, wx - .07, abs(x)), .22), soft: (x, y) => .3 * smooth(1.05, .85, y), drop: .2 } });
  b.mesh(trousers(A, { top: .99, bot: .16, k: prof([.16, .016], [.30, .050], [.55, .045], [.8, .030], [1.0, .012]) }), { color: smock2, th: .005, sim: { grow: (x, y) => .012 + .030 * near(y, .35, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.19, .17, y), .2), drop: .15 } });
  boots(b, A, { color: '#3a2a20', sole: '#17100b', top: .18, off: .022 });
  // the smock's skirt, and over it a leather apron with two patches that hangs straight down
  const hips = (x, y) => { const k = smooth(1.0, .7, y) * .55, t = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * t, thR: k * (1 - t) }; };
  sheet(b, (u, v) => { const a = u * 6.283, r = lerp(.185, .250, v) * (1 + .03 * Math.sin(a * 9) * v); return [Math.sin(a) * r * 1.05, lerp(1.04, .66, v) - (v === 1 && Math.round(u * 40) % 5 === 0 ? .025 : 0), Math.cos(a) * r * .96]; }, 40, 8, { color: smock, inner, bone: hips, th: .008 });
  sheet(b, (u, v) => { const a = (u - .5) * lerp(1.0, 1.35, v), r = lerp(.212, .266, v); return [Math.sin(a) * r * 1.05, lerp(1.06, .60, v), Math.cos(a) * r * .98 + .010]; }, 14, 10, { color: apron, inner: strap, bone: hips, mat: 5 });
  b.mesh(body.clip((x, y, z) => min(y - 1.04, 1.22 - y, z - .02, .10 - abs(x))).push(() => .062), { color: apron, th: .008, mat: 5 });
  for (const [x, y, c, z] of [[-.075, .82, '#a2714a', .258], [.060, 1.15, '#5a3018', 0]]) { const Z = z || surf(A, x, y) + .080; b.geo(new THREE.BoxGeometry(.060, .055, .006), y > 1 ? 'spine' : 'hips', c, 5, T(x, y, Z, 0, x * 3)); for (const k of [-1, 1]) b.geo(new THREE.BoxGeometry(.006, .016, .006), y > 1 ? 'spine' : 'hips', rope, 5, T(x + k * .028, y + .01, Z + .004, 0, x * 3, .5)); }
  b.mesh(waist(A, 1.005, 1.050, .060), { color: strap, th: .012, mat: 5 });
  sleeves(b, A, { color: smock, inner, r0: .075, r1: .085, hang: .03, to: wx - .085, trim: smock2 });
  capelet(b, A, { color: smock2, inner, drop: .20, rag: .025, out: .12 });
  hood(b, A, { color: smock, inner, r: .180, reach: .17, cy: 1.678 });
  // the hump
  { const g = new THREE.SphereGeometry(1, 28, 20); g.scale(.185, .165, .145); b.geo(g, 'chest', smock, 0, T(.035, 1.345, -.095, -.25, 0, -.12)); }
  // the crates: three of them, roped, standing off behind the hump
  const crate = (w, h, d, x, y, z, ry, rz, c = wood) => { const M = T(x, y, z, 0, ry, rz), g = (q, col, m, t) => b.geo(q, 'chest', col, m, M.clone().multiply(t || T(0, 0, 0)));
    g(new THREE.BoxGeometry(w, h, d), c, 5); for (const sx_ of [-1, 1]) for (const sz of [-1, 1]) g(new THREE.BoxGeometry(.022, h + .008, .022), wood2, 5, T(sx_ * (w / 2 - .006), 0, sz * (d / 2 - .006))); for (const k of [-1, 1]) { g(new THREE.BoxGeometry(w + .008, .022, d + .008), wood2, 5, T(0, k * (h / 2 - .012), 0)); } g(new THREE.BoxGeometry(.020, Math.hypot(w, h) * .92, .008), wood2, 5, T(0, 0, -d / 2 - .004, 0, 0, Math.atan2(w, h))); for (const sx_ of [-1, 1]) g(new THREE.SphereGeometry(.007, 8, 6), iron, 4, T(sx_ * (w / 2 - .012), h / 2 - .012, -d / 2 - .010)); };
  crate(.34, .22, .19, .01, 1.185, -.345, .06, -.03); crate(.27, .20, .17, -.02, 1.405, -.345, -.20, .09, '#96622f'); crate(.20, .15, .14, .045, 1.585, -.335, .34, -.14, '#b88a50');
  for (const x of [-.09, .09]) { b.geo(new THREE.CylinderGeometry(.009, .009, .64, 8), 'chest', rope, 5, T(x, 1.36, -.450, .06, 0, x * -.5)); b.geo(new THREE.CylinderGeometry(.010, .010, .24, 8), 'chest', rope, 5, T(x, 1.415, -.232, 1.35, 0, 0)); }
  // a small lantern hanging off the bottom crate
  { const g = (q, c, m, ...t) => b.geo(q, 'chest', c, m, T(...t)); g(new THREE.CylinderGeometry(.004, .004, .09, 6), iron, 4, .20, 1.21, -.34); g(new THREE.CylinderGeometry(.032, .032, .065, 10), '#ffd070', 7, .20, 1.135, -.34); for (const y of [1.172, 1.098]) g(new THREE.CylinderGeometry(.040, .040, .012, 10), iron, 4, .20, y, -.34); g(new THREE.ConeGeometry(.036, .030, 10), iron, 4, .20, 1.192, -.34); }
  { const D = dress(b, A); D.strap(strap, { dir: 1, y: 1.20, off: .048, buckle: '#c8a860' }); D.strap(strap, { dir: -1, y: 1.20, off: .050 }); D.pouch('#6a4428', strap, { x: -.17, off: .075 }); D.pouch('#5a3a22', strap, { x: .17, y: .90, off: .075, w: .065, h: .07 }); }
  return { id: 'benjamin', A, b, scale: .84, lift: .03, sho: sx + .01, weapon: null, face: { skin: dark, lash: dark, brow: dark, eye: { col: dark, dark, light: dark }, iris: .4 }, cloth: [] };
};
