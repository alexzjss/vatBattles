import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, cap, skull, rolled, trousers, near } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js'; import { printer } from '../kit/suit.js';
// Bruce, the prince's sword: a young prodigy. Layered sand-blond hair parted over the brow and tied low, one stray hair on top; a short blue jacket over a white shirt, a black waist guard, long coat tails, white trousers cut below the knee, white boots.
export default () => {
  const A = avatar({ ...YOUNG, build: .75, wide: .042, neckK: 1.1, headK: 1.0, X: prof([1.0, .96], [1.14, 1.16], [1.32, 1.18], [1.5, 1.18]), Z: prof([1.0, 1.04], [1.15, 1.06], [1.32, .98], [1.5, 1.02]), jaw: [.006, .95], browS: .34, browY: -.006, browH: 2.2, slant: .12, eye: [1.14, 1.10] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f2caae', hair = '#d3bc8c', tip = '#f1e3c0', deep = '#a78e64', blue = '#2e527f', blueL = '#5f95bd', black = '#181a25', white = '#ecebf0', steel = '#bcc6d8', cord = '#b23044', lilac = '#8d88b4', pink = '#d8577c', jade = '#3f9a86';
  skull(b, A, deep, skin, .080);
  // under-sleeves and black arm guards to the knuckles
  b.mesh(body.clip((x, y) => min(y - 1.15, ex + .075 - abs(x), abs(x) - ex + .03)).push(() => .007), { color: white, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - 1.15, wx + .030 - abs(x), abs(x) - ex - .055)).push(() => .008), { color: black, mat: 5 });
  // white trousers that stop below the knee, a blue hem band, bare ankle, low white boots
  b.mesh(body.clip((x, y) => min(.36 - y, y - .10, .32 - abs(x))), { color: skin, mat: 1 });
  b.mesh(trousers(A, { top: 1.0, bot: .345, k: prof([.345, .012], [.42, .020], [.55, .022], [.75, .022], [.92, .015], [1.0, .012]) }), { color: white, th: .006, sim: { grow: (x, y) => .008 + .02 * near(y, .47, .10), pin: (x, y) => max(smooth(.90, .96, y), smooth(.37, .355, y), .2), drop: .2 } });
  b.mesh(body.clip((x, y) => min(.392 - y, y - .345, .32 - abs(x))).push(() => .022), { color: blue, th: .006, mat: 0 });
  boots(b, A, { color: white, sole: '#8a8ea2', top: .275, off: .016, cuff: '#d8d6e2' });
  b.mesh(body.clip((x, y) => min(.006 - abs(y - .312), x - .02, .3 - x)).push(() => .009), { color: cord, th: .004, mat: 0 });
  // white shirt with a low stand collar and knotted closures
  b.mesh(body.clip((x, y, z) => min(y - .93, ny + .010 - y, sx - .05 - abs(x), z > -.01 ? 1 : -1)).push(() => .010), { color: white, mat: 0 });
  collar(b, 'neck', white, t => { const a = (180 - 176 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = max(0, C); return [[S * .086, ny - .010 - .010 * f, C * .078 + .008], [S * .088, ny + .046 - .012 * f, C * .082 + .012]]; }, 34, .009, 0);
  // the jacket: short, open down the front, wide sleeves to the elbow edged in black
  const open = y => .030 + .050 * smooth(1.36, 1.12, y);
  b.mesh(body.clip((x, y, z) => min(y - 1.055, ex + .025 - abs(x), abs(x) < .15 ? ny + .004 - y : 1, z > 0 ? abs(x) - open(y) : 1))._relax(18).push((x, y) => abs(x) > sx ? .022 + .032 * smooth(sx, ex + .02, abs(x)) : .040 + .012 * near(y, 1.10, .14)), { color: blue, th: .009, inner: blueL, sim: { grow: (x, y) => abs(x) > sx ? .022 : .008, soft: x => .45 * smooth(sx + .03, sx + .12, abs(x)), pin: (x, y) => max(.45, smooth(ny - .05, ny, y), smooth(1.08, 1.06, y) * .7), drop: .22 } });
  both((s, n) => { const e = J['fo' + n]; rolled(b, { ['fo' + n]: .6, ['ut' + n]: .4 }, ex - .010, ex + .034, e, s, [[0, .060], [0, .080], [1, .082], [1, .060]], black); rolled(b, { ['fo' + n]: .6, ['ut' + n]: .4 }, ex + .016, ex + .022, e, s, [[0, .075], [0, .0845], [1, .0845], [1, .075]], '#c9b47a'); });
  const P = printer(b, body, J), at = (x, y, o) => P.at('trunk', Math.sign(x) || 1, y, abs(x), o);
  for (const y of [1.350, 1.295, 1.240]) { for (const d of [-7, 7]) { const p = at(d, y, .020), q = at(0, y, .022); b.geo(new THREE.CapsuleGeometry(.0055, p.distanceTo(q), 3, 8), 'chest', '#9ba0b8', 0, new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()), V(1, 1, 1))); } }
  // a silver clasp with three bells on the left of the chest, the red cord that holds it
  { for (let i = 0; i < 9; i++) { const t = i / 8, a = lerp(52, 18, t), q = at(a, 1.405 - .060 * t, .046); b.geo(new THREE.SphereGeometry(.0072, 8, 6), 'chest', cord, 0, T(q.x, q.y, q.z)); } const q = at(17, 1.340, .052); b.geo(new THREE.SphereGeometry(.024, 14, 10), 'chest', steel, 4, T(q.x, q.y, q.z, 0, 0, 0, [1.3, 1, .5])); for (const d of [-.020, 0, .020]) b.geo(new THREE.SphereGeometry(.0095, 10, 8), 'chest', steel, 4, T(q.x + d, q.y - .040 + abs(d) * .4, q.z + .004)); }
  // black waist guard with a pale wing on it, over a lilac sash
  b.mesh(waist(A, .985, 1.105, .036), { color: black, th: .012, mat: 5 }); b.mesh(waist(A, .968, 1.002, .044), { color: lilac, th: .006, mat: 0 }); b.mesh(waist(A, 1.088, 1.100, .050), { color: '#c9b47a', th: .004, mat: 4 });
  for (let i = 0; i < 4; i++) { const q = at(4 + i * 7, 1.030 + i * .020, .058); b.geo(new THREE.ConeGeometry(.012, .070 - i * .008, 4), 'mid', steel, 4, T(q.x, q.y, q.z, 0, (4 + i * 7) * DEG, -1.0 - i * .12, [1, 1, .35])); }
  // the charm on the right hip: pink pouch, jade ring, tassel
  { const x = -.110, z = .150; b.geo(new THREE.SphereGeometry(.034, 14, 12), 'hips', pink, 0, T(x, .920, z, 0, 0, 0, [1, 1.15, .7])); b.geo(new THREE.SphereGeometry(.016, 10, 8), 'hips', pink, 0, T(x, .968, z - .004)); b.geo(new THREE.TorusGeometry(.019, .0065, 8, 16), 'hips', jade, 4, T(x, .858, z + .006)); b.geo(new THREE.ConeGeometry(.022, .110, 10), 'hips', pink, 0, T(x, .778, z + .008)); }
  // two spare swords behind the left hip
  for (const [dz, rz, c, w] of [[-.050, .22, '#2a3350', '#d8dbe6'], [-.094, .38, '#24466e', '#c9b47a']]) { const M = T(.178, 1.00, dz, .95 + rz, 0, .10), g = (geo, col, m, y) => b.geo(geo, 'hips', col, m, new THREE.Matrix4().multiplyMatrices(M, T(0, y, 0, 0, 0, 0, [.72, 1, 1.15]))); g(new THREE.CylinderGeometry(.0185, .015, .66, 12), c, 5, -.33); g(new THREE.CylinderGeometry(.020, .020, .03, 12), w, 4, -.012); g(new THREE.CylinderGeometry(.017, .010, .03, 12), w, 4, -.665); g(new THREE.CylinderGeometry(.036, .036, .009, 8), w, 4, .010); g(new THREE.CylinderGeometry(.0135, .0135, .20, 8), '#20222e', 0, .115); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75); shell(b, deep, { k: 1.05 });
    // layered and loose, falling to the shoulders, tied low at the nape
    flames(b, hair, tip, [
      { el: -24, az: [112, 248], n: 7, L: .15, w: .036, rise: .14, dir: [0, -1, -.35], fan: .3 }, { el: -2, az: [84, 276], n: 9, L: .19, w: .044, rise: .14, dir: [0, -1, -.45], fan: .22 }, { el: 24, az: [78, 282], n: 9, L: .19, w: .048, rise: .14, dir: [0, -.7, -.7], fan: .18 }, { el: 48, az: [56, 304], n: 9, L: .15, w: .048, rise: .14, dir: [0, -.2, -1], fan: .15 }, { el: 70, az: [0, 360], n: 8, L: .12, w: .048, rise: .18, dir: [0, .1, -1], fan: .3 }], { seed: 14 });
    // wings of loose hair that flick out at the sides, down to the shoulders
    for (const s of [1, -1]) for (const [y0, z0, x, y, z, w] of [[1.735, .010, .158, 1.585, .030, .040], [1.720, -.045, .172, 1.540, -.050, .046], [1.690, -.075, .150, 1.485, -.105, .044], [1.770, -.040, .160, 1.660, -.090, .040]]) { const p = V(s * .075, y0, z0), e = V(s * x, y, z), m = V(s * (x - .022), (y0 + y) / 2, (z0 + z) / 2); b.lock({ path: [p, p.clone().lerp(m, .55).add(V(s * .016, .016, 0)), m, m.clone().lerp(e, .55).add(V(-s * .012, 0, 0)), e], w, color: hair, tip, c: [0, 1.66, -.02], th: .35, thTip: .4, seg: 18, belly: .4, root: .45, sharp: 1.0, puff: .4, st: Math.round(y * 9), clean: 1 }); }
    const K = V(0, 1.585, -.120); b.geo(new THREE.TorusGeometry(.020, .010, 8, 18), 'head', blue, 0, T(K.x, K.y, K.z, 1.2));
    for (let i = 0; i < 4; i++) { const sp = (i - 1.5) * .022; b.lock({ path: [K, K.clone().add(V(sp * .7, -.050, -.022)), K.clone().add(V(sp * 1.4, -.125, -.030)), K.clone().add(V(sp * 2.0, -.200 - (i % 2) * .03, -.022))], w: .024, color: hair, tip, c: [0, 1.62, -.05], th: .4, thTip: .4, seg: 16, belly: .45, root: .5, sharp: .9, puff: .4, st: i * 3 }); }
    // the fringe parted over the middle, two long thin locks in front of the ears, one stray hair
    drape(b, hair, tip, [
      [78, 46, .122, 1.445, .018, .016, .004, -.004], [66, 50, .116, 1.545, .030, .018, 0, -.008], [46, 58, .092, 1.608, .032, .024, 0, -.012], [24, 68, .068, 1.640, .030, .034, .006, -.012], [10, 74, .044, 1.668, .022, .040, .010, -.008],
      [-78, 46, -.122, 1.445, .018, .016, -.004, .004], [-66, 50, -.116, 1.545, .030, .018, 0, .008], [-46, 58, -.092, 1.608, .032, .024, 0, .012], [-22, 68, -.062, 1.632, .032, .034, -.006, .012], [-6, 76, -.022, 1.645, .024, .040, -.016, .008]]);
    b.lock({ path: [V(.004, 1.800, .02), V(.03, 1.880, .035), V(-.035, 1.915, .02), V(-.055, 1.870, .045)], w: .011, color: hair, tip, c: HC0, th: .5, seg: 16, belly: .4, puff: .2 });
  });
  // the long tails of the coat: a wide one behind, a longer one on the left
  const tail = (name, u0, u1, len, col, amp) => ({ name, cols: 7, rows: 10, colorOut: col, colorIn: blueL, trim: '#cfe2ee', th: .008, grav: 9, drag: .982, wind: 1.0, stiff: 1.2, body: 1.14, bone: 'hips', skirt: 1, pleat: 3, amp, rest: (u, v) => { const a = lerp(u0, u1, u) * DEG, r = lerp(.165, .245, v); return V(Math.sin(a) * r, .995 - len * v - .07 * v * Math.abs(u - .5), Math.cos(a) * r * .86); } });
  const cloth = [tail('tailB', 140, 220, .55, blue, .012), tail('tailL', 62, 136, .64, blue, .010), tail('tailR', 224, 290, .42, black, .008)];
  // the prince's sword: a light spaulder on the sword shoulder, the house crest
  { const D = dress(b, A); D.pauldron('#bcc6d8', '#c9b47a', { side: 'R', r: .078, plates: 2, lift: .012 }); D.knee('#bcc6d8', '#c9b47a', { r: .044, fwd: .022 }); }
  return { id: 'bruce', A, b, scale: .975, lift: .055, sho: sx + .01, legScale: 1.25, weapon: 'katana', face: { skin, lash: '#3a2c1c', brow: '#8c7446', eye: { col: '#c89a3a', dark: '#4a3210', light: '#f4dc92' }, iris: .86 }, cloth };
};
const HC0 = [0, 1.7, 0];
