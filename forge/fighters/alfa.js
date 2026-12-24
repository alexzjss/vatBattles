import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, skull, armF, skinPart, trousers, near, rolled, WEAPONS } from '../kit/tailor.js';
import { shell, strandlock, lay } from '../kit/hair.js';
import { tail, rapierGeo } from '../kit/norte.js';
// The master on the top floor: "the Alpha and the Omega, last Master of the Moon". Tall and lean, white hair combed back and tied low, a single lock loose over one eye, a long blue coat with silver moons,
// a dark buttoned waistcoat and a white cravat, black riding boots, a rapier. An old school teacher's calm, not a warrior's pose.
WEAPONS.moonrapier = rapierGeo;
export default () => {
  const A = avatar({ ...ADULT, build: .80, headK: .92, wide: .044, neckK: 1.12, armL: 1.14, jaw: [.016, .94], browS: .16, browH: 1.4, slant: .10, eye: [1.04, .92], arm: prof([0, 1.24], [.24, 1.26], [.45, 1.10], [.57, 1.20], [.72, 1.10], [.88, .96], [1, .98]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#e6c0ac', hair = '#e4e6f0', tip = '#ffffff', deep = '#9298ae', blue = '#193268', blueDk = '#0c1a40', lining = '#8a94b0', vest = '#161a2c', white = '#e8e8ee', silver = '#c4cde0', legs = '#1a2038', leather = '#121016';
  skull(b, A, deep, skin, .076);
  b.mesh(body.clip((x, y) => min(y - .96, ny + .02 - y, sx + .02 - abs(x))).push(() => .006), { color: vest, mat: 5 });
  const D = dress(b, A);
  D.studs(silver, { y0: 1.06, y1: 1.30, n: 6, r: .0085, off: .016 });
  // the cravat
  for (const [y, w, h, o] of [[1.452, .060, .028, .020], [1.415, .050, .050, .022], [1.370, .040, .052, .020]]) b.geo(new THREE.SphereGeometry(1, 16, 8), 'chest', white, 0, T(0, y, D.surf(0, y) + o, -.1, 0, 0, [w * .7, h * .7, .012]));
  b.geo(new THREE.OctahedronGeometry(.012), 'chest', '#7fa8ff', 7, T(0, 1.428, D.surf(0, 1.428) + .040));
  collar(b, 'neck', white, t => { const a = (180 - 155 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .064, ny - .010, C * .060 + .006], [S * .068, ny + .036, C * .064 + .012]]; }, 30, .005, 0);
  // the coat: open from shoulder to hem, broad turned-back lapels, a standing collar, deep cuffs
  const open = prof([.98, .085], [1.15, .072], [1.30, .082], [1.47, .100]);
  b.mesh(body.clip((x, y, z) => min(y - .975, abs(x) < .15 ? ny - .004 - y : 1, wx - .050 - abs(x), z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(10).push((x, y) => .026 + .006 * smooth(sx + .04, sx + .18, abs(x))), { color: blue, inner: blueDk, th: .007, mat: 5 });
  both(s => { const at = (x, y, o) => [s * x, y, D.surf(s * x, y) + o]; const lap = (i0, i1, o, c, m) => b.strip(Array.from({ length: 11 }, (_, i) => { const t = i / 10, y = lerp(1.462, 1.13, t), a = open(y) + .002, w = a + .052 * Math.sin(Math.PI * (1 - t) * .72) + .012; return [at(lerp(a, w, i0), y, o), at(lerp(a, w, i1), y, o + .001)]; }), y => y > 1.22 ? 'chest' : 'mid', c, m, .005); lap(0, 1, .034, blueDk, 5); lap(.84, 1, .038, silver, 4);
    b.strip(Array.from({ length: 6 }, (_, i) => { const y = lerp(1.125, .985, i / 5); return [at(open(y) + .002, y, .032), at(open(y) + .014, y, .032)]; }), 'spine', silver, 4, .003); });
  collar(b, 'chest', blueDk, t => { const a = (180 - 138 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .092, ny - .028, C * .086 + .002], [S * .108, ny + .066 - .034 * f * f, C * .100 + .004]]; }, 32, .007, 5);
  both((s, n) => { rolled(b, 'fw' + n, wx - .175, wx - .055, J['ha' + n], s, [[0, .040], [0, .070], [.2, .072], [1, .050], [1, .036]], blueDk, 24, 5); rolled(b, 'fw' + n, wx - .176, wx - .158, J['ha' + n], s, [[0, .060], [0, .074], [1, .074], [1, .060]], silver, 24, 4); b.mesh(body.clip((x, y) => min(s * x - (wx - .070), y - 1.2)).push(() => .0038), { color: leather, th: .004, mat: 5 }); });
  // a silver crescent on each shoulder and a chain between them across the back
  both(s => { const p = V(s * .165, 1.405, D.surf(s * .165, 1.405) + .036); b.geo(new THREE.TorusGeometry(.026, .0075, 8, 24, Math.PI * 1.45), 'chest', silver, 4, T(p.x, p.y, p.z, -.3, s * .3, s > 0 ? .9 : .8)); b.geo(new THREE.OctahedronGeometry(.009), 'chest', '#7fa8ff', 7, T(p.x, p.y, p.z + .006)); });
  { const z = D.surf(0, 1.33, true) - .050, g = new THREE.TorusGeometry(.062, .010, 8, 30, Math.PI * 1.4); b.geo(g, 'chest', silver, 4, T(0, 1.32, z, 0, 0, 2.5)); }
  b.mesh(waist(A, .958, 1.000, .040), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.TorusGeometry(.026, .006, 6, 24), 'hips', silver, 4, T(0, .979, D.surf(0, .979) + .058));
  b.mesh(trousers(A, { top: .99, bot: .30, k: prof([.30, .008], [.55, .010], [.75, .022], [.92, .016], [1.0, .010]) }), { color: legs, inner: '#10152a', th: .004, mat: 5 });
  boots(b, A, { color: leather, sole: '#08070a', top: .47, off: .014, cuff: '#2a2430' }); both((s, n) => { const k = J['sh' + n]; b.geo(new THREE.TorusGeometry(.062, .006, 5, 24).rotateX(Math.PI / 2), 'sh' + n, silver, 4, T(k.x, .435, k.z)); });
  const cloth = [1, -1].map(s => tail('coat' + (s > 0 ? 'L' : 'R'), s > 0 ? 34 : -178, s > 0 ? 178 : -34, { y0: .985, len: .80, r0: .162, r1: .295, color: blue, inner: lining, trim: silver, trimSide: s > 0 ? 1 : -1, trimHem: 1, cols: 9, rows: 14, pleat: 3, amp: .014, grav: 8 }));
  hairFit(b, A.fm.k, () => {
    shell(b, deep, { k: 1.055, brow: .66, side: -.06, nape: -.70 });
    lay(b, hair, tip, [[4, 8, 86, .040, .10, .006], [24, 10, 80, .040, .10, .000], [50, 13, 72, .040, .10, -.004], [78, 14, 62, .038, .12, -.004], [104, 13, 46, .034, .16, .000]], { seed: 27, tilt: -66, swirl: 2, k: 1.085, brow: .66, side: -.36, nape: -.85 });
    // tied low at the nape with a blue ribbon, the tail to between the shoulders
    for (let i = 0; i < 6; i++) { const q = (i - 2.5) / 2.5; strandlock(b, hair, tip, [V(q * .030, 1.615, -.128), V(q * .052, 1.540, -.175), V(q * .046, 1.440, -.185 - (i % 2) * .012), V(q * .060, 1.320 - (i % 3) * .03, -.195)], .026, { th: .4, seg: 22 }); }
    b.geo(new THREE.TorusGeometry(.030, .012, 8, 20).rotateX(Math.PI / 2 - .6), 'head', '#24458f', 5, T(0, 1.590, -.150));
    // the one loose lock
    strandlock(b, hair, tip, [V(.022, 1.808, .070), V(.070, 1.812, .128), V(.072, 1.720, .150), V(.040, 1.640, .140)], .016, { th: .3, seg: 24 });
  });
  return { id: 'alfa', A, b, scale: 1.045, lift: .06, sho: sx + .01, legScale: 1.5, weapon: 'moonrapier', face: { skin, blush: '#c88c7c', lash: '#2a3048', brow: '#b4bacc', eye: { col: '#7fa8d8', dark: '#22386a', light: '#e0f0ff' }, iris: .66, hatch: 1, bags: 1 }, cloth };
};
