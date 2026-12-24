import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, trousers, near, rolled, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { surf, boneAt, bolt, noFace } from '../kit/prologo.js';
// The Yaksha of Flames (Kaizer, the first Yaksha; not Kaiser Salazar, fighters/kaiser): black plate cracked with red light, a horned closed helm, a ragged black mantle, a great sword and a second glowing blade.
const PLATE = '#24222a', PLATE2 = '#16151b', EDGE = '#4a4652', RED = '#ff2a10', HOT = '#ff7a2a';
WEAPONS.emberblade = () => ({ y0: .22, y1: 1.45, geo: pieceGeo([
  [bladeGeo(.16, 1.50, .062, .03, .34, .9), PLATE2, 4], [bladeGeo(.20, 1.46, .030, .03, .32, 1), RED, 7, T(0, 0, .004, 0, 0, 0, [1.5, 1, 1])], [bladeGeo(.24, 1.36, .010, .03, .30, 1), HOT, 7, T(0, 0, .004, 0, 0, 0, [2.0, 1, 1])],
  [new THREE.CylinderGeometry(.020, .018, .38, 10), PLATE2, 0, T(0, -.06, 0)], ...[-.20, -.13, -.06, .01, .08].map(y => [new THREE.TorusGeometry(.021, .0045, 5, 10), '#5a1a14', 0, T(0, y, 0, Math.PI / 2 + .3)]),
  [new THREE.BoxGeometry(.050, .045, .17), EDGE, 4, T(0, .15, 0)], ...[-1, 1].map(s => [new THREE.ConeGeometry(.024, .16, 5), PLATE, 4, T(0, .19, s * .14, s * .95)]), [new THREE.OctahedronGeometry(.028), RED, 7, T(0, .15, 0, 0, 0, 0, [1.2, 1, 1])], [new THREE.OctahedronGeometry(.034), PLATE, 4, T(0, -.28, 0)]]) });
export default () => {
  const A = avatar({ ...ADULT, headK: .92, wide: .070, neckK: 1.3, build: 1.3 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(23);
  b.mesh(body.clip((x, y) => min(ny + .03 - y, y - .09)).push(() => .012), { color: PLATE2, mat: 5 });
  // breastplate and back plate, then the glowing ribs on the chest
  b.mesh(body.clip((x, y) => min(y - 1.14, ny - .03 - y, sx - .01 - abs(x)))._relax(14).push((x, y) => .034 + .012 * smooth(1.25, 1.34, y)), { color: PLATE, th: .012, mat: 5 });
  for (let i = 0; i < 5; i++) both(s => { const y = 1.375 - i * .047, w = .125 - i * .012, pts = [0, .28, .62, 1].map(u => { const x = s * (.014 + w * u), yy = y - .030 * Math.sin(u * 2.2) + .012 * u; return [x, yy, surf(A, x, yy) + .050]; }); bolt(b, boneAt(y), RED, pts, .0085); });
  bolt(b, 'chest', HOT, [1.40, 1.33, 1.26, 1.19].map((y, i) => [(i % 2 ? .004 : -.004), y, surf(A, 0, y) + .052]), .009);
  for (const [x, y] of [[-.06, 1.36], [.07, 1.30]]) bolt(b, 'chest', RED, [[x, y, surf(A, x, y, -1) - .050], [x * .6, y - .08, surf(A, x * .6, y - .08, -1) - .048], [x * 1.1, y - .15, surf(A, x, y - .15, -1) - .046]], .006);
  // abdomen lames and belt
  for (let i = 0; i < 3; i++) b.mesh(waist(A, 1.00 + i * .048, 1.055 + i * .048, .030 + i * .004), { color: i % 2 ? PLATE2 : PLATE, th: .010, mat: 5 });
  b.mesh(waist(A, .945, .995, .050), { color: EDGE, th: .012, mat: 5 }); b.geo(new THREE.OctahedronGeometry(.040), 'hips', RED, 7, T(0, .97, surf(A, 0, .97) + .064, 0, 0, 0, [1, 1, .45]));
  both((s, n) => { const u = J['up' + n], e = J['fo' + n], k = J['sh' + n], h = J['ha' + n];
    // layered pauldrons with a blade turned up
    for (let i = 0; i < 3; i++) { const g = new THREE.SphereGeometry(.125 - i * .012, 9, 5, 0, 6.2832, 0, 1.25 + i * .14); b.geo(g, 'up' + n, i % 2 ? PLATE2 : PLATE, 4, T(u.x + s * (.012 + i * .042), u.y - i * .014 + .012, u.z, 0, 0, -s * (.45 + i * .24), [1.1, .9, 1.05])); }
    for (let i = 0; i < 3; i++) b.geo(new THREE.ConeGeometry(.034 - i * .006, .20 - i * .045, 4), 'up' + n, i ? PLATE2 : EDGE, 4, T(u.x + s * (.02 + i * .060), u.y + .125 - i * .030, u.z - i * .014, -.15, 0, -s * (.35 + i * .35), [1, 1, .45]));
    bolt(b, 'up' + n, RED, [[u.x + s * .01, u.y + .10, u.z + .09], [u.x + s * .055, u.y + .055, u.z + .112], [u.x + s * .11, u.y + .02, u.z + .095]], .007);
    b.geo(new THREE.SphereGeometry(.062, 9, 6), 'fo' + n, EDGE, 4, T(e.x, e.y, e.z - .008)); b.geo(new THREE.ConeGeometry(.022, .12, 4), 'fo' + n, PLATE, 4, T(e.x, e.y, e.z - .075, -Math.PI / 2));
    rolled(b, 'fw' + n, wx - .215, wx - .045, h, s, [[0, .050], [0, .068], [.3, .072], [1, .052], [1, .040]], PLATE, 14, 4);
    bolt(b, 'fw' + n, HOT, [[s * (wx - .19), h.y + .045, h.z + .058], [s * (wx - .13), h.y + .012, h.z + .074], [s * (wx - .07), h.y + .02, h.z + .056]], .006);
    // knee cop, greave and the crack down the shin
    b.geo(new THREE.SphereGeometry(.078, 8, 6, 0, 6.2832, 0, 1.6), 'sh' + n, EDGE, 4, T(k.x, k.y, k.z + .040, Math.PI / 2, 0, 0, [.95, .8, 1.3])); b.geo(new THREE.ConeGeometry(.030, .12, 4), 'sh' + n, PLATE, 4, T(k.x, k.y + .07, k.z + .085, .25, 0, 0, [1, 1, .5]));
    b.geo(new THREE.CylinderGeometry(.090, .068, .34, 8, 1, false), 'sh' + n, PLATE, 4, T(k.x, k.y - .23, k.z + .002));
    bolt(b, 'sh' + n, RED, [[k.x, k.y - .09, k.z + .098], [k.x + s * .014, k.y - .19, k.z + .090], [k.x - s * .008, k.y - .30, k.z + .082]], .007);
    b.geo(new THREE.BoxGeometry(.088, .105, .26, 1, 1, 1), 'th' + n, PLATE2, 5, T(J['th' + n].x + s * .075, .80, .005, 0, 0, s * .12)); });
  b.mesh(trousers(A, { top: 1.0, bot: .12, k: prof([.12, .02], [.5, .03], [.9, .02], [1.0, .012]) }), { color: PLATE2, th: .006, mat: 5 });
  boots(b, A, { color: PLATE, sole: '#09080b', top: .16, off: .030 });
  // tassets and the torn black skirt: long pointed strips, the ember showing at their tips
  { const w = (x, y) => { const k = smooth(.98, .5, y) * .60, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
    for (let i = 0; i < 14; i++) { const a0 = (i + .5) / 14 * 6.283, front = Math.cos(a0) > .85, da = 6.283 / 14 * .72, end = front ? .62 : .24 + R() * .18, L = 8;
      for (const f of [0, 1]) { const Q = [], I = []; for (let j = 0; j <= L; j++) { const v = j / L, y = lerp(.99, end, v), r = lerp(.185, .31, Math.pow(v, .85)) - f * .006, wd = da * (v < .66 ? 1 : lerp(1, .05, (v - .66) / .34)); for (let q = 0; q <= 4; q++) { const a = a0 + (q / 2 - 1) * wd / 2; Q.push(Math.sin(a) * r * 1.10, y, Math.cos(a) * r * .94); } } for (let j = 0; j < L; j++) for (let q = 0; q < 4; q++) { const p = j * 5 + q, o = p + 5; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, w, f ? '#3a0c08' : i % 2 ? PLATE2 : PLATE, 0); }
      if (!front && i % 2) b.geo(new THREE.ConeGeometry(.012, .09, 4), w, RED, 7, T(Math.sin(a0) * .345, end + .02, Math.cos(a0) * .29, Math.PI)); }
    for (const [x, c] of [[-.07, PLATE], [.07, PLATE]]) b.geo(new THREE.BoxGeometry(.11, .22, .022), 'hips', c, 4, T(x, .85, surf(A, x, .90) + .100, -.10)); }
  // the second blade, in his left hand: point down and forward, glowing
  { const h = J.haL, M = T(h.x + .072, h.y - .014, h.z, -Math.PI / 2, 0, -.10), g = (q, c, m, t) => b.geo(q, 'haL', c, m, M.clone().multiply(t));
    g(bladeGeo(.07, .86, .040, .05, .24, .7), PLATE2, 4, T(0, 0, 0)); g(bladeGeo(.09, .83, .022, .05, .22, .9), RED, 7, T(0, 0, .004, 0, 0, 0, [1.6, 1, 1])); g(new THREE.CylinderGeometry(.017, .015, .18, 8), PLATE2, 0, T(0, -.01, 0)); g(new THREE.BoxGeometry(.036, .030, .12), EDGE, 4, T(0, .085, 0)); }
  // the closed helm: faceted, a red slit, two long horns swept back
  hairFit(b, A.fm.k, () => {
    const cy = 1.690, H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    const L = [[.001, .215], [.070, .198], [.128, .140], [.150, .050], [.146, -.030], [.128, -.105], [.090, -.155]].map(p => new THREE.Vector2(...p)).reverse(), sk = new THREE.LatheGeometry(L, 10); sk.scale(1, 1, 1.10); H(sk, PLATE, 4, 0, cy, 0);
    H(new THREE.BoxGeometry(.19, .020, .05), '#060406', 5, 0, cy + .000, .142); H(new THREE.BoxGeometry(.075, .012, .02), RED, 7, -.045, cy + .001, .166); H(new THREE.BoxGeometry(.075, .012, .02), RED, 7, .045, cy + .001, .166);
    H(new THREE.BoxGeometry(.028, .19, .032), EDGE, 4, 0, cy + .075, .156, -.20); H(new THREE.BoxGeometry(.020, .12, .03), EDGE, 4, 0, cy - .07, .160, .10);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) H(new THREE.BoxGeometry(.008, .044, .012), RED, 7, s * (.022 + i * .020), cy - .075, .150 - i * .013);
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(s * .095, cy + .10, .02), V(s * .175, cy + .20, -.01), V(s * .185, cy + .33, -.08), V(s * .130, cy + .43, -.15)]); for (let i = 0; i < 9; i++) { const a = c.getPoint(i / 9), d = c.getPoint((i + 1) / 9), r = .036 * (1 - i / 10), g = new THREE.CylinderGeometry(r * .82, r, a.distanceTo(d) * 1.12, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().sub(a).normalize())); H(g, i > 6 ? RED : i % 2 ? PLATE2 : EDGE, i > 6 ? 7 : 4, ...a.add(d).multiplyScalar(.5).toArray()); }
      H(new THREE.ConeGeometry(.022, .13, 4), PLATE2, 4, s * .150, cy - .01, -.04, -.6, 0, -s * 1.15); }
  });
  noFace(A);
  const cape = { name: 'cape', cols: 9, rows: 13, colorOut: '#42100a', colorIn: '#19161c', trim: '#d8280e', trimHem: 1, th: .008, grav: 8, drag: .982, wind: 1.3, stiff: 1.0, body: 1.3, bone: 'chest', pleat: 6, amp: .030, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .06, .50, Math.pow(v, .8)); return V(q * w, 1.47 - .040 * q * q * (1 - v) - 1.30 * v + .18 * v * v * ((u * 5 % 1) > .5 ? 1 : 0), -.215 + .060 * q * q * (1 - v) - .16 * v); } };
  // flames: rags burnt at the hip
  { const D = dress(b, A); D.hang('ragF', -.13, { z: .17, len: .42, w: .085, color: '#2a1410', inner: '#8a2410', y: .98 }); D.hang('ragG', .13, { z: .17, len: .36, w: .08, color: '#2a1410', inner: '#8a2410', y: .98 }); }
  return { id: 'yaksha', A, b, scale: 1.12, lift: .05, sho: sx + .01, weapon: 'emberblade', face: { skin: '#0a0608', lash: '#040303', brow: '#040303', eye: { col: '#0a0608', dark: '#040303', light: '#0a0608' }, iris: .4 }, cloth: [cape] };
};
