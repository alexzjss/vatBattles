import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, rolled, boots, hairFit, trousers } from '../kit/tailor.js';
// The Dark Enemy (battle 22): a tall figure in black. A hood over a closed mask with a narrow visor shaped like a T and a ribbed breather, plates on the shoulders and chest,
// a box of small lights over the heart, a cloak to the ankles and a red sabre. Inside it is a machine (stage 3).
export default () => {
  const A = avatar({ ...ADULT, headK: .90, neckK: 1.05, wide: .060, build: .95, armL: 1.14, hand: 1.15, footK: 1.05 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const void_ = '#08070b', cloth = '#131118', leather = '#1c1a22', plate = '#24222c', edge = '#4a4654', steel = '#6e6a7a', red = '#ff1a2c';
  // the under-suit: ribbed black from neck to toe, nothing of a person showing
  b.mesh(body.clip((x, y) => min(ny + .03 - y, wx + .09 - abs(x))).push(() => .006), { color: void_, mat: 16 });
  b.mesh(body.clip((x, y) => min(y - .95, ny - .004 - y, wx - .02 - abs(x)))._relax(5).push(() => .016), { color: cloth, th: .008 });
  b.mesh(trousers(A, { top: 1.0, bot: .30, k: y => .022 + .016 * smooth(.95, .6, y) }), { color: leather, th: .006 });
  boots(b, A, { color: '#0e0d12', sole: '#050507', top: .48, off: .018, cuff: edge });
  // a tabard split at the front, and a heavy belt
  b.mesh(body.clip((x, y, z) => min(y - .93, ny - .03 - y, .105 + .03 * smooth(1.25, 1.42, y) - abs(x), abs(z) - .01))._relax(5).push(() => .028), { color: leather, th: .006 });
  b.mesh(waist(A, .955, 1.035, .040), { color: plate, th: .010, mat: 5 }); b.geo(new THREE.BoxGeometry(.075, .060, .020), 'hips', steel, 4, T(0, .995, .172)); for (const s of [1, -1]) b.geo(new THREE.CylinderGeometry(.020, .020, .050, 14), 'hips', edge, 4, T(s * .115, .995, .155, 0, 0, 0));
  // the chest box: three rows of small lights
  b.geo(new THREE.BoxGeometry(.150, .095, .030), 'chest', '#141219', 5, T(0, 1.300, .175)); b.geo(new THREE.BoxGeometry(.166, .110, .012), 'chest', steel, 4, T(0, 1.300, .160));
  for (let i = 0; i < 4; i++) b.geo(new THREE.BoxGeometry(.018, .012, .006), 'chest', [red, '#e8eefc', '#3f8cff', red][i], 7, T(-.048 + i * .032, 1.323, .192)); for (let i = 0; i < 3; i++) b.geo(new THREE.CylinderGeometry(.008, .008, .008, 12), 'chest', i === 1 ? '#3bd96a' : red, 7, T(-.036 + i * .036, 1.296, .192, Math.PI / 2)); b.geo(new THREE.BoxGeometry(.110, .010, .006), 'chest', edge, 4, T(0, 1.272, .192));
  // the gorget, and one plate on each shoulder
  collar(b, 'neck', plate, t => { const a = (180 - 180 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .094, ny - .040, C * .092 + .004], [S * .140, ny - .010, C * .130 - .004]]; }, 34, .010, 5);
  both((s, n) => { const u = J['up' + n]; for (const [r, dx, dy, tilt, c] of [[.100, -.006, .022, .62, plate], [.108, .022, -.022, .90, leather]]) { const g = new THREE.SphereGeometry(r, 26, 12, 0, 6.2832, 0, 1.30); b.geo(g, 'up' + n, c, 5, T(u.x + s * dx, u.y + dy, u.z, 0, 0, -s * tilt, [1.15, .72, 1.15])); b.geo(new THREE.TorusGeometry(r * .97, .0055, 6, 30).rotateX(Math.PI / 2), 'up' + n, edge, 4, T(u.x + s * (dx + r * .14 * Math.sin(tilt)), u.y + dy + r * .12, u.z, 0, 0, -s * tilt, [1.15, .72, 1.15])); }
    rolled(b, 'fw' + n, ex + .045, wx - .010, J['ha' + n], s, [[0, .040], [0, .058], [.6, .050], [1, .046], [1, .034]], plate); for (const k of [.09, .14, .19]) rolled(b, 'fw' + n, ex + k, ex + k + .010, J['ha' + n], s, [[0, .040], [0, .062], [1, .061], [1, .040]], edge);
    b.mesh(A.body.clip((x, y) => min(s * x - wx + .03, y - 1.15)).push(() => .009), { color: '#0c0b10', mat: 5 });
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.060, 18, 10, 0, 6.2832, 0, 1.5), 'sh' + n, plate, 5, T(k.x, k.y - .004, k.z + .040, Math.PI / 2, 0, 0, [.95, .70, 1.4])); });
  // the mask and the hood
  hairFit(b, A.fm.k, () => {
    const cy = 1.665, half = y => lerp(.108, .066, smooth(0, .15, cy - y)), dep = y => lerp(.140, .118, smooth(.02, .15, cy - y)), front = (x, y, o = 0) => { const q = 1 - (x / half(y)) ** 2 - ((y - cy) / .17) ** 2; return dep(y) * Math.sqrt(max(.02, q)) + .022 * Math.exp(-((x / .03) ** 2)) * smooth(cy + .02, cy - .06, y) + o; };
    const S = new THREE.SphereGeometry(1, 48, 36), q = S.attributes.position; for (let i = 0; i < q.count; i++) { const uy = q.getY(i), y = cy + uy * .165, x = q.getX(i) * half(y), z = q.getZ(i) * (q.getZ(i) < 0 ? .130 : dep(y)); q.setXYZ(i, x, y, z + (z > 0 ? .022 * Math.exp(-((x / .03) ** 2)) * smooth(cy + .02, cy - .06, y) * smooth(0, .05, z) : 0)); } S.computeVertexNormals(); b.geo(S, 'head', plate, 5);
    const line = (pts, r, c, m, seg = 24) => b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 7), 'head', c, m), pt = (x, y, o = 0) => V(x, y, front(x, y, o));
    // the T of the visor: a red slit across the eyes and a short drop down the nose, in a black bed
    const bar = y => Array.from({ length: 13 }, (_, i) => { const x = -.074 + i * .148 / 12; return pt(x, y + abs(x) * .10, .001); }); line(bar(cy + .002), .0105, '#050406', 5); line(bar(cy + .002).map(p => p.setZ(p.z + .0085)), .0048, red, 7); line([pt(0, cy - .004, .004), pt(0, cy - .030, .004), pt(0, cy - .052, .002)], .0040, red, 7);
    line(Array.from({ length: 15 }, (_, i) => { const x = -.090 + i * .180 / 14; return pt(x, cy + .030 + abs(x) * .06, .004); }), .0085, edge, 4);
    // the breather: a boxed snout with bars, and two filters
    b.geo(new THREE.CylinderGeometry(.040, .052, .070, 6), 'head', leather, 5, T(0, cy - .100, .122, .20)); for (let i = -2; i <= 2; i++) b.geo(new THREE.BoxGeometry(.006, .050, .006), 'head', steel, 4, T(i * .014, cy - .100, .171 - abs(i) * .005, .20)); for (const s of [1, -1]) { b.geo(new THREE.CylinderGeometry(.022, .022, .040, 12), 'head', edge, 4, T(s * .062, cy - .098, .100, 0, 0, s * 1.25)); line([pt(s * .050, cy - .105, .012), V(s * .100, cy - .140, .050), V(s * .085, cy - .185, .000)], .011, void_, 5); }
    // the hood: a deep shell open at the front, its point falling behind
    const nu = 48, nv = 20, P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, a = lerp(-2.62, 2.62, u), edge_ = smooth(0, .12, min(u, 1 - u)); const top = V(Math.sin(a) * .150, 1.715 + Math.cos(a) * .150 - .004 * Math.sin(a * 9 + v * 6), 0), k = v; const z = lerp(.150 - .030 * abs(Math.sin(a)) + .025 * Math.cos(a) * (1 - abs(Math.sin(a))), -.175, k); const r = 1 - .10 * k * k - .02 * (1 - edge_); P.push(top.x * r * (1 + .06 * Math.sin(k * 3.14)), 1.715 + (top.y - 1.715) * r - .060 * k * k, z); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
    // two skins, a finger apart: the outside faces out, the lining faces in
    const skin_ = (k, col, flip) => { const Q = P.slice(); for (let i = 0; i < Q.length; i += 3) { Q[i] *= k; Q[i + 1] = 1.715 + (Q[i + 1] - 1.715) * k; } const J_ = I.slice(); const at = i => V(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]); const m = J_.length >> 1, a0 = at(J_[m - m % 3]), n = at(J_[m - m % 3 + 1]).sub(a0).cross(at(J_[m - m % 3 + 2]).sub(a0)), out = n.dot(a0.clone().setZ(0).sub(V(0, 1.715, 0))) > 0; if (out === flip) for (let i = 0; i < J_.length; i += 3) [J_[i + 1], J_[i + 2]] = [J_[i + 2], J_[i + 1]]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(J_); g.computeVertexNormals(); b.geo(g, 'head', col, 0); };
    skin_(1.05, cloth, false); skin_(.99, '#07050a', true);
    b.geo(new THREE.SphereGeometry(.10, 20, 12), 'head', cloth, 0, T(0, 1.69, -.085, 0, 0, 0, [1.15, 1.25, .95]));
  });
  { const F = A.fm.P; for (let i = 0; i < A.fm.n; i++) { F[i * 3] *= .60; F[i * 3 + 1] = 1.66 + (F[i * 3 + 1] - 1.66) * .62; F[i * 3 + 2] *= .50; } } // the face of the base body stays inside the mask
  // the cloak: from the shoulders to the ankles, in five falls that overlap
  const fall = (name, x, a, w, l, d) => ({ name, bone: 'chest', cols: 5, rows: 12, flat: 1, colorOut: '#2a070e', colorIn: '#0f0d14', grav: 7, wind: 1.3, body: 1.1, th: .006, legScale: 1.3, rest: (u, v) => V(x + (u - .5) * w * (1 + .9 * v) + x * .9 * v, 1.47 - abs(x) * .30 - l * v, d - .10 * v - .02 * Math.sin(u * 9) * v + a * v * v) });
  // ammunition cells on the belt
  { const D = dress(b, A); for (const x of [-.14, -.10, .10, .14]) b.geo(new THREE.BoxGeometry(.030, .056, .028), 'hips', '#4a4c58', 4, T(x, .96, D.surf(x, .96) + .068, 0, x * 4, 0)); }
  return { id: 'blackring', A, b, scale: 1.12, lift: .09, sho: sx + .01, inkBody: .4, capScale: 1.15, weapon: 'sabre', face: { skin: '#08060a', lash: '#000', brow: '#000', eye: { col: '#111', dark: '#000', light: '#222' }, iris: .8 },
    cloth: [fall('c0', 0, 0, .21, 1.36, -.160), fall('cl', .100, 0, .18, 1.30, -.150), fall('cr', -.100, 0, .18, 1.30, -.150), fall('sl', .185, .05, .09, 1.18, -.095), fall('sr', -.185, .05, .09, 1.18, -.095)] };
};
