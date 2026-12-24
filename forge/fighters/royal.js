import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, rolled, boots, hairFit, trousers, near, span } from '../kit/tailor.js';
import { printer } from '../kit/suit.js';
// Royal Guard of the Castle of the Wind: white enamel armour edged in gold over deep blue, a closed helmet with a tall crest, a long blue cloak. A straight sword.
export default () => {
  const A = avatar({ ...ADULT, headK: .93, wide: .050, neckK: 1.14, build: .85 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), white = '#dfe3f2', steel = '#aab2cc', gold = '#d8a93c', blue = '#2443a0', dark = '#1b2150';
  b.mesh(body.clip((x, y) => min(ny + .012 - y, y - .93, wx - .03 - abs(x))).push(() => .008), { color: dark, mat: 0 }); b.mesh(body.clip((x, y) => min(y - 1.15, abs(x) - wx + .055)).push(() => .006), { color: steel, mat: 4 });
  b.mesh(trousers(A, { top: 1.0, bot: .30, k: prof([.30, .012], [.55, .022], [.92, .016], [1.0, .010]) }), { color: dark, th: .005 });
  boots(b, A, { color: steel, sole: '#14182c', top: .46, off: .018, cuff: gold });
  const shell = body.clip((x, y) => min(y - 1.02, ny + .004 - y, sx - .030 - abs(x)))._relax(10), V1 = span(shell).push(() => .030); b.mesh(V1, { color: white, th: .014, mat: 4 });
  b.mesh(shell.clip((x, y) => .016 - abs(y - 1.02 - .015)).push(() => .038), { color: gold, th: .012, mat: 4 }); b.mesh(shell.clip((x, y, z) => min(.012 - abs(abs(x) - (y - 1.14) * .42), y - 1.14, 1.40 - y, z)).push(() => .040), { color: gold, th: .01, mat: 4 });
  { const P = printer(b, V1, J), q = P.at('trunk', 1, 1.30, 0, .022); b.geo(new THREE.OctahedronGeometry(.040), 'chest', '#57c9ff', 7, T(0, 1.30, q.z, 0, 0, 0, [.75, 1.2, .45])); b.geo(new THREE.TorusGeometry(.045, .007, 6, 24), 'chest', gold, 4, T(0, 1.30, q.z)); }
  b.mesh(waist(A, .955, 1.0, .030), { color: gold, th: .012, mat: 4 });
  for (let i = -2; i <= 2; i++) b.geo(new THREE.BoxGeometry(.066, .17 - abs(i) * .012, .012), 'hips', i % 2 ? steel : white, 4, T(i * .064, .875, .128 - abs(i) * .014, -.14, i * .2));
  both((s, n) => { const u = J['up' + n]; for (let i = 0; i < 3; i++) b.geo(new THREE.SphereGeometry(.104 - i * .012, 18, 10, 0, 6.2832, 0, 1.4), 'up' + n, i === 1 ? gold : white, 4, T(u.x + s * (.016 + i * .040), u.y + .012 - i * .020, u.z, 0, 0, -s * (.45 + i * .2), [1.05, .86, 1.04]));
    rolled(b, 'fw' + n, wx - .17, wx - .045, J['ha' + n], s, [[0, .038], [0, .062], [.2, .068], [1, .054], [1, .036]], white); rolled(b, 'fw' + n, wx - .058, wx - .044, J['ha' + n], s, [[0, .036], [0, .064], [1, .064], [1, .036]], gold);
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.070, 16, 10, 0, 6.2832, 0, 1.5), 'sh' + n, white, 4, T(k.x, k.y - .002, k.z + .030, Math.PI / 2, 0, 0, [.95, .75, 1.25])); });
  collar(b, 'neck', blue, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .090, ny - .026, C * .082 + .004], [S * .096, ny + .050, C * .088 + .010]]; }, 30, .008, 5);
  hairFit(b, A.fm.k, () => {
    const cy = 1.695, cz = .004, dome = (r, y0, y1, c, m, k = 1) => { const g = new THREE.SphereGeometry(1, 40, 26, 0, 6.2832, y0, y1 - y0); g.scale(.136 * r * k, .150 * r, .156 * r); b.geo(g, 'head', c, m, T(0, cy, cz)); };
    dome(1.0, 0, 3.14, dark, 5, .93); dome(1.07, 0, 1.62, white, 4); const rim = new THREE.TorusGeometry(1, .06, 8, 44).rotateX(Math.PI / 2); rim.scale(.148, .13, .168); b.geo(rim, 'head', gold, 4, T(0, cy - .010, cz));
    const vis = new THREE.CylinderGeometry(1.0, .84, 1, 30, 1, true, -1.3, 2.6); vis.scale(.150, .13, .170); b.geo(vis, 'head', steel, 4, T(0, cy - .072, cz)); for (const s of [-1, 1]) b.geo(new THREE.BoxGeometry(.055, .012, .012), 'head', '#57c9ff', 7, T(s * .040, cy - .040, cz + .168, 0, s * .22, s * .12)); b.geo(new THREE.BoxGeometry(.012, .12, .014), 'head', gold, 4, T(0, cy - .068, cz + .170, .06));
    const jaw = new THREE.CylinderGeometry(1, .70, 1, 24); jaw.scale(.116, .056, .132); b.geo(jaw, 'head', steel, 4, T(0, cy - .135, cz + .004));
    for (let i = 0; i < 9; i++) { const a = -.5 + i * .27; b.geo(new THREE.ConeGeometry(.022, .13 - i * .004, 4), 'head', blue, 5, T(0, cy + .165 * Math.cos(a) + .02, cz - .165 * Math.sin(a), -a - .35, 0, 0, [.55, 1, 1.3])); } b.geo(new THREE.BoxGeometry(.020, .03, .24), 'head', gold, 4, T(0, cy + .156, cz - .01));
    for (const s of [-1, 1]) b.geo(new THREE.ConeGeometry(.020, .14, 4), 'head', gold, 4, T(s * .152, cy + .045, cz - .02, -.7, 0, -s * .55, [.5, 1, 1]));
  });
  { const F = A.fm.P; for (let i = 0; i < A.fm.n; i++) { F[i * 3] *= .78; F[i * 3 + 1] = 1.66 + (F[i * 3 + 1] - 1.66) * .78; F[i * 3 + 2] *= .74; } }
  const cape = { name: 'cape', cols: 9, rows: 12, colorOut: blue, colorIn: dark, trim: gold, th: .009, grav: 8, drag: .982, wind: 1.1, stiff: 1.2, body: 1.1, bone: 'chest', pleat: 6, amp: .012, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .010, .36, Math.pow(v, .8)); return V(q * w, 1.450 - .032 * q * q * (1 - v) - 1.10 * v, -.140 + .070 * q * q * (1 - v) - .030 * smooth(0, .12, v) - .08 * v); } };
  // Royal Guard: the castle's sunburst on the breast, gilt knee plates
  { const D = dress(b, A); D.badge('#e0ac3c', '#2456a8', { x: 0, y: 1.30, r: .034, off: .070 }); D.knee('#eeeae8', '#d8a83c', { r: .062, fwd: .048 }); }
  return { id: 'royal', A, b, scale: 1.05, lift: .06, sho: sx + .01, weapon: 'sword', face: { skin: '#c99a7a', lash: '#101014', brow: '#101014', eye: { col: '#57c9ff', dark: '#135', light: '#bdf' }, iris: .8 }, cloth: [cape] };
};
