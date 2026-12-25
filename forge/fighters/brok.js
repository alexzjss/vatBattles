import { THREE, Builder, prof, V, T, rng, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, trousers, near, rolled, skull, skinPart } from '../kit/tailor.js';
import { sheet } from '../kit/l1.js';
import { reach, rune } from '../kit/l2b.js';
// 217, Brok, the renegade of the frost giants: pale blue skin, a beard of ice, old runes cut into chest and arms, a belt of black iron over hide,
// and a heavy helm. The three stones of the helm are its weak points and are pieces of their own (src/characters/l2b/parts.js). Sixteen metres tall.
export default () => {
  const A = avatar({ ...ADULT, build: 1.9, headK: .90, neckK: 1.9, wide: .125, armL: 1.20, hand: 1.55, footK: 1.35, slant: .06, browS: .24, browH: 2.8, eye: [1.0, .82], lid: .60, jaw: [.016, 1.06], arm: prof([0, 1.9], [.24, 2.0], [.45, 1.6], [.57, 1.95], [.72, 1.75], [.88, 1.45], [1, 1.5]), leg: prof([0, 1.65], [.3, 1.6], [.5, 1.3], [.68, 1.55], [1, 1.35]), X: prof([1.0, 1.18], [1.15, 1.34], [1.32, 1.66], [1.5, 1.38]), Z: prof([1.0, 1.25], [1.15, 1.34], [1.32, 1.5], [1.5, 1.3]) });
  const { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(12);
  const skin = '#6e8fae', skin2 = '#4e6f8e', ice = '#b4d4e4', ice2 = '#6c9cba', rn = '#5ad8ff', hide = '#4a3a34', hide2 = '#2c2220', fur = '#8e96a2', iron = '#32343e', iron2 = '#555a68', bronze = '#8a7a5a';
  skull(b, A, skin2, skin);
  b.mesh(body.clip((x, y) => min(ny + .012 - y, y - .10))._relax(3).push(() => .002), { color: skin, mat: 1, colorFn: (x, y, z, c) => (abs(Math.sin(x * 37 + Math.sin(y * 23) * 2) * Math.sin(y * 29 + z * 17)) > .93 ? c.set(skin2) : c) });
  // hide trousers, fur at the waist and the boots
  b.mesh(trousers(A, { top: 1.0, bot: .42, k: prof([.42, .020], [.7, .040], [1.0, .016]) }), { color: hide, th: .006, mat: 5 });
  boots(b, A, { color: hide2, sole: '#14100e', top: .40, off: .040, cuff: fur });
  const tuft = (bone, x, y, z, l, w, dir = [0, -1, 0], c = fur) => b.spike({ p: [x, y, z], d: dir, l, w, th: .5, bone, color: c, mat: 3, seg: 4 });
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, S = Math.sin(a), C = Math.cos(a), y = .98 - R() * .03; tuft({ hips: .7, [S > 0 ? 'thL' : 'thR']: .3 }, S * .225, y, C * .185, .12 + R() * .08, .035, [S * .35, -1, C * .35]); }
  for (let i = 0; i < 9; i++) { const u = (i - 4) * .11, a = u * 2.6, S = Math.sin(a), C = Math.cos(a); sheet(b, (p, v) => { const aa = a + (p - .5) * .50 * (1 - .4 * v), r = .235 + .03 * v; return [Math.sin(aa) * r, .97 - v * (.32 - abs(u) * .2 + (p > .2 && p < .8 ? .05 : 0)), Math.cos(aa) * r * .86]; }, 3, 4, { color: i % 2 ? hide : hide2, bone: { hips: .55, [S > 0 ? 'thL' : 'thR']: .45 }, th: .012, mat: 5 }); void C; }
  b.mesh(waist(A, .955, 1.045, .050), { color: iron, th: .018, mat: 4 });
  { const z = reach(A, 0, 1.0) + .082; b.geo(new THREE.CylinderGeometry(.078, .078, .03, 8), 'hips', iron2, 4, T(0, 1.0, z, Math.PI / 2)); b.geo(new THREE.TorusGeometry(.078, .012, 6, 8), 'hips', bronze, 4, T(0, 1.0, z + .012)); rune(b, 'hips', rn, [0, 1.0, z + .022], .045, 2); }
  // one strap across the chest, an iron collar, a shoulder of iron and fur on the left
  b.mesh(body.clip((x, y) => min(.042 - abs(y - 1.22 - x * .95) * .72, .24 - abs(x), y - 1.03, ny - .02 - y)).push(() => .024), { color: hide2, th: .012, mat: 5 });
  { const u = J.upL; for (let i = 0; i < 3; i++) { const q = .155 - i * .016; b.geo(new THREE.SphereGeometry(q, 18, 8, 0, 6.2832, 0, 1.45), 'upL', i ? iron : iron2, 4, T(u.x + .01 + i * .065, u.y + .045 - i * .018, u.z, 0, 0, -.45 - i * .2, [1, .8, 1.1])); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; tuft({ upL: .6, chest: .4 }, u.x - .02 + Math.cos(a) * .09, u.y + .04, u.z + Math.sin(a) * .14, .10, .030, [Math.cos(a) * .6, -.7, Math.sin(a) * .9]); }
    for (const [dx, l] of [[-.02, .22], [.07, .17]]) b.geo(new THREE.ConeGeometry(.038, l, 6), 'upL', ice, 4, T(u.x + dx, u.y + .17 + l / 2, u.z - .02, 0, 0, -.5 - dx * 3)); }
  both((s, n) => { const h = J['ha' + n], e = J['fo' + n];
    rolled(b, 'fw' + n, wx - .220, wx - .020, h, s, [[0, .070], [0, .100], [.2, .108], [.85, .086], [1, .092], [1, .060]], iron, 16, 4); for (const x of [.195, .045]) rolled(b, 'fw' + n, wx - x - .022, wx - x, h, s, [[0, .085], [0, .116 - (.2 - x) * .09], [1, .116 - (.2 - x) * .09], [1, .085]], bronze, 16, 4);
    // runes along the upper arm, ice grown on the elbow
    const u = J['up' + n]; for (let i = 0; i < 3; i++) rune(b, 'ut' + n, rn, [lerp(u.x, e.x, .36 + i * .24), u.y + .004, reach(A, lerp(u.x, e.x, .36 + i * .24), u.y) + .012], .034, i + (s > 0 ? 0 : 2));
    for (const [dx, l] of [[0, .16], [s * .05, .11]]) b.geo(new THREE.ConeGeometry(.030, l, 5), 'fo' + n, ice2, 4, T(e.x + dx, e.y - .01, e.z - .10 - l * .3, -1.8, 0, s * .2));
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.098, 14, 8, 0, 6.2832, 0, 1.45), 'sh' + n, iron2, 4, T(k.x, k.y, k.z + .045, Math.PI / 2, 0, 0, [1, .7, 1.2]));
  });
  // runes on the chest and belly
  for (const [x, y, i, k] of [[-.115, 1.375, 0, .048], [.105, 1.385, 1, .044], [-.050, 1.300, 3, .040], [.0, 1.22, 4, .034], [.0, 1.13, 2, .034], [-.12, 1.14, 1, .030], [.13, 1.10, 3, .028]]) rune(b, y > 1.22 ? 'chest' : 'mid', rn, [x, y, reach(A, x, y) + .010], k, i);
  for (const [x, y, i] of [[-.09, 1.34, 2], [.10, 1.36, 4], [0, 1.20, 0]]) rune(b, y > 1.22 ? 'chest' : 'mid', rn, [x, y, reach(A, x, y, true) - .010], .06, i, Math.PI);
  // head: helm of black iron with a bronze rim, nasal and cheeks, short horns of ice; the beard of ice below it
  hairFit(b, A.fm.k, () => {
    const cy = 1.706, H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    H(new THREE.SphereGeometry(.142, 26, 14, 0, 6.2832, 0, 1.36), iron, 5, 0, cy, -.004, -.06, 0, 0, [1, 1.08, 1.08]);
    H(new THREE.TorusGeometry(.145, .017, 8, 36), bronze, 4, 0, cy + .026, -.002, Math.PI / 2 - .06, 0, 0, [1, 1.09, 1]);
    H(new THREE.TorusGeometry(.150, .012, 6, 24, Math.PI), bronze, 4, 0, cy + .02, -.004, 0, Math.PI / 2, 0, [1.08, 1.08, 1]);
    H(new THREE.BoxGeometry(.028, .105, .028), bronze, 4, 0, cy - .030, .158);
    for (const s of [-1, 1]) { H(new THREE.BoxGeometry(.030, .135, .085), iron, 4, s * .133, cy - .060, .040, 0, s * .25, s * .08);
      b.lock({ path: [V(s * .128, cy + .065, .000), V(s * .230, cy + .075, -.020), V(s * .285, cy + .160, .030), V(s * .270, cy + .260, .100)], w: .046, th: .95, color: ice2, tip: '#f0fbff', c: [0, cy, 0], mat: 4, seg: 16, belly: .05, root: 1, puff: 0, sharp: .7, ridge: .3 }); }
    H(new THREE.CylinderGeometry(.142, .175, .085, 26, 1, true, Math.PI * .50, Math.PI), iron, 4, 0, cy - .045, -.012);
    // beard and brows of ice: flat shards, long at the middle
    const shard = (x, y, z, l, w, dx, dz, c) => { const g = new THREE.ConeGeometry(w, l, 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(dx, -1, dz).normalize())); b.geo(g, 'head', c, 4, T(x + dx * l * .4, y - l * .45, z + dz * l * .4)); };
    for (let row = 0; row < 3; row++) for (let i = -5; i <= 5; i++) { const u = i / 5; if (row === 0 && abs(i) < 2) continue; shard(u * (.104 - row * .018), 1.590 - row * .030 + u * u * .035, .122 - u * u * .065 + row * .006, (.11 + row * .055) * (1 - abs(u) * .45) * (.85 + R() * .3), .022 - abs(u) * .006, u * .18, .16 + row * .05, (i + row) % 2 ? ice : ice2); }
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) shard(s * (.020 + i * .026), 1.606 - i * .006, .138 - i * .008, .085 - i * .012, .015, s * (.35 + i * .2), .10, ice);
      shard(s * .045, 1.695, .138, .060, .012, s * 1.6, .2, ice); }
  });
  return { id: 'brok', A, b, scale: 8.6, lift: .02, sho: sx + .03, weapon: null, face: { skin, blush: '#5c7c9a', lash: '#1c2c44', brow: '#e4f6ff', eye: { col: '#8ae8ff', dark: '#2a6aa0', light: '#ffffff' }, iris: .70, sheet: 1, mouthW: 46, noseShade: '#3a5a78', inkCol: '#24384c' }, cloth: [] };
};
