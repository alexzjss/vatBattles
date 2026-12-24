import { dress } from '../kit/dress.js';
import { THREE, Builder, WEAPONS, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, skull, trousers, near, rolled, pieceGeo } from '../kit/tailor.js';
import { strandlock, shell } from '../kit/hair.js';
// The Sorcerer (chapter 6.5): the camp's strategist. An old man under a tall crooked hat, a standing collar, a striped scarf, a long heavy winter cloak and a staff that ends in a hook.
// Original: the reference picture only gives the silhouette and the mood. His face is never seen: shadow under the brim and two cold lights. His own ornaments.
WEAPONS.staff = () => {
  const tube = (pts, r0, r1, n = 24) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), g = new THREE.TubeGeometry(c, n, 1, 8), P = g.attributes.position, q = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const at = c.getPointAt(i / n), r = lerp(r0, r1, i / n) * (1 + .10 * Math.sin(i * 2.3)); for (let k = 0; k <= 8; k++) { const v = i * 9 + k; q.fromBufferAttribute(P, v).sub(at).multiplyScalar(r).add(at); P.setXYZ(v, q.x, q.y, q.z); } } g.computeVertexNormals(); return g; };
  return { y0: .45, y1: .92, geo: pieceGeo([
    [tube([[0, -.86, 0], [.008, -.55, 0], [-.006, -.20, 0], [0, .10, 0], [.008, .42, 0], [-.004, .66, 0]], .010, .022, 40), '#6b4530', 0],
    // the hook: up, over towards the edge side and down again
    [tube([[-.004, .65, 0], [-.004, .79, -.02], [0, .88, .02], [0, .89, .09], [0, .83, .135], [0, .75, .12]], .024, .010, 28), '#6b4530', 0],
    [new THREE.IcosahedronGeometry(.012, 0), '#6b4530', 0, T(0, .75, .12)], [new THREE.ConeGeometry(.012, .075, 6), '#3d281c', 0, T(0, -.89, 0, Math.PI)],
    ...[-.08, -.05, -.02, .01, .04].map(y => [new THREE.TorusGeometry(.0185, .0048, 5, 10), '#c8b694', 0, T(0, y, 0, Math.PI / 2 + .28)]),
    ...[.60, .625].map(y => [new THREE.TorusGeometry(.024, .0055, 5, 12), '#8a6a3a', 4, T(-.004, y, 0, Math.PI / 2)]),
    // a small winter charm on two cords: a sliver of clear stone
    [new THREE.CylinderGeometry(.0022, .0022, .12, 5), '#c8b694', 0, T(.028, .54, 0, 0, 0, .12)], [new THREE.OctahedronGeometry(.017), '#bfe4ff', 7, T(.036, .465, 0, 0, 0, 0, [.7, 1.7, .7])],
  ]) };
};
export default () => {
  const A = avatar({ ...ADULT, build: .25, headK: .95, wide: .026, neckK: .96, jaw: [.010, .90], browS: .10, browY: -.004, browH: 2.4, slant: -.02, eye: [1.08, .86], lid: .66, nose: [.006, .004], arm: prof([0, 1.16], [.3, 1.14], [.6, 1.0], [1, .92]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(77);
  const skin = '#d2a68c', shade = '#0b0910', hair = '#b9b6b4', hairT = '#e2e0de', hat = '#a8823a', hat2 = '#7d5e2a', band = '#7a3b2c', blue = '#46638c', blue2 = '#33496a', lining = '#232f46', trim = '#c49a48', scarf = '#d8ccae', stripe = '#a8603c', tunic = '#5b7496', shirt = '#5f7a5c', legs = '#8a9a92', leather = '#7a5a40', dark = '#2e2420', brass = '#b99a56';
  skull(b, A, shade, shade, .085); // under the hat there is only shadow: the hands alone show his age
  // shirt, short tunic with a skirt split in front, a green hem that shows under it
  b.mesh(body.clip((x, y) => min(y - .93, ny + .006 - y, wx - .055 - abs(x)))._relax(6).push((x, y) => .016 + .014 * smooth(sx, sx + .20, abs(x))), { color: tunic, inner: lining, th: .006, colorFn: (x, y, z, c) => z > 0 && abs(x - .012) < .009 && y < ny - .03 ? c.set(trim) : c });
  { const skirt = (y1, r1, col, off, gap) => { const w = (x, y) => { const k = smooth(.98, .60, y) * .66, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; }, r = 8, n = 40; for (const f of [0, 1]) { const Q = [], I = []; for (let j = 0; j <= r; j++) { const v = j / r; for (let i = 0; i <= n; i++) { const a = lerp(gap, 6.283 - gap, i / n), rr = lerp(.170, r1, v) + off - f * .008; Q.push(Math.sin(a) * rr * 1.08, lerp(1.0, y1, v), Math.cos(a) * rr * .94 - .004); } } for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, w, f ? lining : col, 0); } };
    skirt(.70, .225, shirt, -.006, .05); skirt(.77, .228, tunic, .004, .30); }
  // loose striped trousers gathered into heavy boots with a turned cuff
  b.mesh(trousers(A, { top: 1.0, bot: .30, k: prof([.30, .012], [.40, .052], [.55, .048], [.75, .036], [.9, .018], [1.0, .010]) }), { color: legs, th: .005, colorFn: (x, y, z, c) => Math.sin(Math.atan2(z, abs(x) - .10) * 9) > .72 ? c.multiplyScalar(.72) : c });
  boots(b, A, { color: leather, sole: '#2a1c14', top: .33, off: .030, cuff: '#c9c4b4' });
  both((s, n) => { const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.014, 10, 8), n === 'L' ? 'shL' : 'shR', brass, 4, T(k.x + s * .085, .325, k.z)); });
  // belt, buckle, a second strap slung low and one pouch
  b.mesh(waist(A, .975, 1.040, .036), { color: dark, th: .012, mat: 5 }); b.geo(new THREE.TorusGeometry(.030, .009, 6, 20), 'hips', brass, 4, T(0, 1.008, .188)); b.geo(new THREE.CylinderGeometry(.017, .017, .012, 14), 'hips', '#2f6f86', 4, T(0, 1.008, .190, Math.PI / 2));
  b.mesh(body.clip((x, y) => min(.018 - abs(y - .950 - x * .22), .3 - abs(x))).push(() => .042), { color: leather, th: .008, mat: 5 });
  b.geo(new THREE.BoxGeometry(.075, .105, .046), 'hips', '#8a7a86', 5, T(.150, .875, .165, 0, .55, .06)); b.geo(new THREE.BoxGeometry(.082, .040, .054), 'hips', '#6e5f6c', 5, T(.150, .918, .167, 0, .55, .06));
  // sleeves that widen to a turned cuff
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .165, wx - .055, h, s, [[0, .048], [.2, .060], [.85, .070], [1, .046]], tunic, 24); rolled(b, 'fw' + n, wx - .085, wx - .048, h, s, [[0, .066], [.4, .076], [1, .058]], '#c9c4b4', 24); b.mesh(body.clip((x, y) => min(s * x - (wx - .060), y - 1.2)).push(() => .004), { color: skin, th: .002, mat: 1 }); });
  // the cloak over the shoulders, edged in faded gold, open at the front
  const mantle = (col, f, edge) => { const n = 60, L = 10, Q = [], I = []; for (let j = 0; j <= L; j++) { const v = j / L; for (let i = 0; i <= n; i++) { const a = lerp(.50, 6.283 - .50, i / n), S = Math.sin(a), C = Math.cos(a), rx = lerp(.096, sx + .140, Math.pow(v, .72)), rz = lerp(.096, .200, Math.pow(v, .6)); Q.push(S * (rx - f * .009), ny + .026 - .06 * v - .19 * v * v * (1 - .45 * abs(S)), C * (rz - f * .009) - .014); } } for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const w = (x) => { const k = smooth(sx - .04, sx + .10, abs(x)) * .65; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, w, col, 0);
    if (edge) for (let i = 0; i < n; i++) { const at = k => V(Q[(L * (n + 1) + k) * 3], Q[(L * (n + 1) + k) * 3 + 1], Q[(L * (n + 1) + k) * 3 + 2]), p = at(i), q = at(i + 1), m = p.clone().add(q).multiplyScalar(.5), d = q.clone().sub(p), M = new THREE.Matrix4().compose(m, new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d.clone().normalize()), V(1, 1, 1)); b.geo(new THREE.BoxGeometry(d.length() * 1.15, .014, .008), w(m.x), trim, 0, M); } };
  mantle(blue, 0, 1); mantle(lining, 1);
  // a clasp on the right of the chest
  b.geo(new THREE.CylinderGeometry(.024, .024, .012, 8), 'chest', brass, 4, T(-.105, ny - .095, .160, Math.PI / 2 - .25, 0, .35)); b.geo(new THREE.OctahedronGeometry(.013), 'chest', '#bfe4ff', 7, T(-.105, ny - .095, .172));
  // the standing collar, high at the back and the sides, open over the chin
  for (const [f, col] of [[0, blue], [1, lining]]) collar(b, 'chest', col, t => { const a = (180 - 146 * t) * DEG, S = Math.sin(a), C = Math.cos(a), h = 1 - .35 * t * t; return [[S * (.090 - f * .006), ny - .02, C * (.086 - f * .006) - .004], [S * (.150 - f * .008), ny + .13 * h + .03 * abs(t), C * (.135 - f * .008) - .018]]; }, 34, .005, 0);
  for (const s of [-1, 1]) collar(b, 'chest', trim, t => { const q = s * (.02 + .98 * (t + 1) / 2), a = (180 - 146 * q) * DEG, S = Math.sin(a), C = Math.cos(a), h = 1 - .35 * q * q, y = ny + .13 * h + .03 * abs(q); return [[S * .1475, y - .008, C * .1325 - .018], [S * .153, y + .004, C * .138 - .018]]; }, 20, .006, 0);
  // the striped scarf: two loose turns and one end thrown forward
  for (let i = 0; i < 2; i++) { const g = new THREE.TorusGeometry(.082 + i * .012, .030 - i * .004, 10, 48).rotateX(Math.PI / 2); const P = g.attributes.position, C = []; g.scale(1.08, 1, 1.02); for (let k = 0; k < 8; k++) { const part = new THREE.TorusGeometry(.082 + i * .012, (.030 - i * .004) * (k % 2 ? 1.0 : .995), 10, 6, Math.PI / 4).rotateX(Math.PI / 2).rotateY(k * Math.PI / 4); part.scale(1.08, 1, 1.02); b.geo(part, 'chest', k % 2 ? stripe : scarf, 0, T(0, ny + .012 - i * .040, -.002 + i * .016, .12 + i * .10, 0, i ? .08 : -.05)); } }
  for (let k = 0; k < 7; k++) { const y0 = ny - .035 - k * .040, w = .066 + k * .003; b.geo(new THREE.BoxGeometry(w, .042, .016), k > 3 ? 'mid' : 'chest', k % 2 ? stripe : scarf, 0, T(.055 + k * .006, y0, .158 - .002 * k * k * .4 + (k < 2 ? -.016 + k * .012 : 0), k < 2 ? -.35 : .05, 0, .16)); }
  for (let i = 0; i < 6; i++) b.geo(new THREE.CylinderGeometry(.004, .002, .050, 5), 'mid', scarf, 0, T(.070 + i * .012, ny - .325 + i * .002, .150, 0, 0, .16));
  // the eyes of the painted face are pushed back out of sight, behind the dark skin
  for (const g of ['EyeWhite', 'EyeIris', 'EyeHighlight', 'FaceEyelash', 'FaceEyeline', 'FaceBrow', 'FaceMouth']) for (const i of new Set(A.fm.G[g])) A.fm.P[i * 3 + 2] -= .06;
  A.fm.Mo = {}; // nothing of a face that is not seen moves (no blink or open mouth showing through the dark)
  hairFit(b, A.fm.k, () => {
    b.geo(new THREE.SphereGeometry(1, 20, 14), 'head', shade, 7, T(0, 1.622, .040, 0, 0, 0, [.092, .045, .058])); // dark behind the eye openings
    // two cold points where the eyes would be
    for (const s of [-1, 1]) b.geo(new THREE.SphereGeometry(1, 12, 8), 'head', '#a8dcff', 7, T(s * .037, 1.622, .118, 0, s * .28, s * .16, [.0125, .0042, .004]));
    shell(b, hair, { k: 1.07, brow: .80, side: .02, nape: -.60 });
    for (let i = 0; i < 26; i++) { const a = (74 + i / 25 * 212) * DEG, S = Math.sin(a), C = Math.cos(a); strandlock(b, hair, hairT, [V(S * .100, 1.725, C * .108), V(S * .132, 1.695, C * .138), V(S * .136, 1.620, C * .140), V(S * .122 + (R() - .5) * .02, 1.555 - R() * .03, C * .132)], .022, { th: .28, seg: 12 }); }
    // the hat: a wide wavy brim and a tall crown that bends twice
    const H = V(0, 1.734, -.006), tilt = -.04, put = (x, y, z) => { const c = Math.cos(tilt), q = Math.sin(tilt); return V(H.x + x, H.y + y * c - z * q, H.z + z * c + y * q); };
    const sheet = (rows, col, flip) => { const P = [], I = [], n = rows[0].length; rows.forEach(r => r.forEach(p => P.push(p.x, p.y, p.z))); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, q = a + n; flip ? I.push(a, q, a + 1, a + 1, q, q + 1) : I.push(a, a + 1, q, a + 1, q + 1, q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, 'head', col, 5); };
    const ring = (r, y, ox = 0, oz = 0, wave = 0) => Array.from({ length: 49 }, (_, k) => { const a = k / 48 * 6.2832, S = Math.sin(a), C = Math.cos(a), w = wave * (.026 * Math.sin(a * 3 + .6) + .030 * S * S - .022 * max(0, C) + .012 * Math.sin(a * 7)); return put(ox + S * r * (1 + .10 * wave * S * S), y + w, oz + C * r); });
    const brim = [ring(.315, -.024, 0, 0, 1), ring(.265, -.015, 0, 0, .72), ring(.205, -.004, 0, 0, .36), ring(.150, .004, 0, 0, .10), ring(.130, .012)];
    const under = brim.map(r => r.map(p => p.clone().add(V(0, -.008, 0)))); sheet(brim, hat); sheet(under, hat2, 1); sheet([under[0], brim[0]], hat2);
    sheet([ring(.130, .012), ring(.124, .045), ring(.112, .090), ring(.094, .140, -.006, -.006), ring(.078, .185, -.004, -.022), ring(.066, .225, .014, -.044), ring(.055, .262, .040, -.052), ring(.042, .300, .058, -.040), ring(.030, .338, .056, -.022), ring(.018, .376, .040, -.030), ring(.002, .420, .018, -.070)], hat);
    sheet([ring(.135, .020), ring(.132, .042), ring(.125, .064)], band);
    // a plain square buckle on the band and two folds in the felt
    for (const [w, h, c, o] of [[.046, .040, brass, 0], [.026, .022, band, .006]]) b.geo(new THREE.BoxGeometry(w, h, .010), 'head', c, 4, T(...put(.060, .042, .118 + o).toArray(), tilt, .47, 0));
    for (const [r, y, ox, oz] of [[.096, .135, -.005, -.005], [.062, .235, .022, -.047]]) b.geo(new THREE.TorusGeometry(r, .007, 5, 32), 'head', hat2, 5, T(...put(ox, y, oz).toArray(), Math.PI / 2 + tilt, .18, 0));
  });
  const cape = { name: 'cape', cols: 11, rows: 13, colorOut: blue2, colorIn: lining, trim, th: .012, grav: 8, drag: .982, wind: 1.1, stiff: 1.1, body: 1.2, bone: 'chest', pleat: 3, amp: .014, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .02, .44, Math.pow(v, .8)); return V(q * w, 1.42 - .030 * q * q * (1 - v) - 1.22 * v + .06 * v * v * ((u * 4 % 1) > .5 ? 1 : 0), -.170 + .075 * q * q - .10 * v); } };
  const side = (name, a) => { const S = Math.sin(a * DEG), C = Math.cos(a * DEG); return { name, bone: 'chest', cols: 4, rows: 11, flat: 1, colorOut: blue2, colorIn: lining, grav: 7, wind: 1.0, body: 1.15, th: .008, legScale: 1.5, rest: (u, v) => { const k = (u - .5) * (.12 + .07 * v), r = .190 + .06 * Math.min(1, v * 4) + .07 * v; return V(S * r * 1.08 + C * k, 1.40 - 1.02 * v, C * r * .9 - S * k - .015); } }; };
  // the strategist: scroll case at his back, herb pouches, a bronze seal
  { const D = dress(b, A); D.roll('#5a3a24', '#a8803c', { y: 1.0, len: .28, r: .040, off: .15, tilt: .35 }); D.pouch('#6a4a2a', '#3a2616', { x: -.18, off: .11 }); D.pouch('#4a5a3a', '#2a361e', { x: -.11, w: .055, h: .07, y: .90, off: .12 }); D.badge('#a8803c', '#5a3a14', { x: .08, y: 1.30, r: .030, off: .085 }); }
  return { id: 'feiticeiro', A, b, scale: 1.0, lift: .02, sho: sx + .01, legScale: 1.6, weapon: 'staff', face: { skin: shade, blush: shade, lash: shade, brow: shade, sclera: shade, scleraShade: shade, inkCol: shade, eye: { col: shade, dark: shade, light: shade, line: shade }, iris: .5 }, cloth: [cape, side('sideL', 104), side('sideR', -104)] };
};
