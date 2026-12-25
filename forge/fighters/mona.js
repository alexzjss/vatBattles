import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, min, max, abs, waist, boots, hairFit, skull, armF, skinPart } from '../kit/tailor.js';
import { shell, strandlock, drape } from '../kit/hair.js';
import { skirt, wideSleeves } from '../kit/ato1.js';
import { capelet, sheet } from '../kit/l1.js';
import { WOMAN } from '../kit/norte.js';
import { dress } from '../kit/dress.js';
// 306, Mona Aristmongard, keeper of a Codex: pale blue skin, long ash-teal hair in waves to the waist, a very wide hat of night slate whose soft crown
// folds back, ringed by a band of tarnished silver with small hanging drops, a long high-waisted gown of the same night colour under a short shoulder
// cape, and the Codex chained at her left hip. The spectral glow round her is put on in the game (src/characters/l3/aura.js).
export default () => {
  const A = avatar({ ...WOMAN, headK: 1.0, slant: .07, browY: .001, lid: .72, eye: [1.14, 1.12] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#aebfe0', hair = '#8ea6ae', sheen = '#d2e2e4', root = '#4c626c', night = '#232844', night2 = '#141728', cape = '#2d3458', silver = '#a9b4c6', leather = '#3a2c3c', gem = '#7fe6ff';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .09)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .020 - y, wx - .09 - abs(x)))._relax(8).push(() => .009), { color: night, inner: night2, th: .006 });
  wideSleeves(b, A, { from: .055, to: -.05, r0: .050, r1: .095, drop: .16, color: night, inner: cape, trim: silver, band: .90 });
  skirt(b, { y0: 1.075, y1: .045, r0: .120, r1: .300, color: night, inner: night2, trim: silver, hem: .018, follow: .62, wave: .014, rows: 22 });
  b.mesh(body.clip((x, y) => min(y - .94, 1.085 - y, .3 - abs(x))).push(() => .014), { color: night, th: .006 });
  b.mesh(waist(A, 1.075, 1.110, .022), { color: silver, th: .008, mat: 5 });
  b.mesh(body.clip((x, y) => min(y - ny + .035, .07 - abs(x), ny + .045 - y)).push(() => .016), { color: night2, th: .004 });
  boots(b, A, { color: night2, sole: '#0a0a12', top: .26, off: .010 });
  capelet(b, A, { color: cape, inner: night2, drop: .20, rag: .035, out: .085 });
  const D = dress(b, A);
  D.pendant(silver, gem, { y: 1.27, off: .055, r: .020, shape: 'drop', mat: 7 });
  // the Codex: a thick book in dark leather with silver corners and a clasp, hung by two chains from the girdle
  { const x = .215, y = .80, z = .085, g = (w, h, d, c, m, dx = 0, dy = 0, dz = 0) => b.geo(new THREE.BoxGeometry(w, h, d), 'hips', c, m, T(x + dx, y + dy, z + dz, 0, .6, 0));
    g(.150, .195, .046, '#e2d9c0', 0); for (const s of [-1, 1]) g(.166, .212, .012, leather, 5, s * .017, 0, s * .024); g(.018, .212, .060, leather, 5, -.068, 0, -.047);
    for (const s of [-1, 1]) for (const t of [-1, 1]) g(.030, .030, .016, silver, 4, s * .052 + .017, t * .090, .024 - s * .034);
    b.geo(new THREE.OctahedronGeometry(.020), 'hips', gem, 7, T(x + .029, y, z + .030, 0, .6, 0, [1, 1.2, .5]));
    for (const dx of [-.04, .05]) for (let i = 0; i <= 8; i++) { const t = i / 8; b.geo(new THREE.TorusGeometry(.009, .0028, 5, 10), 'hips', silver, 4, T(lerp(.12 + dx * .5, x + dx, t), lerp(1.085, y + .105, t), lerp(.115, z - dx * .4, t), 0, i % 2 ? 1.57 : .4, 0)); } }
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.07, brow: .66, side: -.1, nape: -.66 });
    // long waves to the waist, down the back and over the shoulders
    for (let i = 0; i < 30; i++) { const q = i / 29, a = lerp(1.02, 5.26, q), S = Math.sin(a), C = Math.cos(a), w = i % 2 ? 1 : -1, back = max(0, -C), end = lerp(1.30, 1.02, back) + .03 * (i % 3), R = (r, y, t = 0, dz = 0) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r * .95 - dz);
      strandlock(b, hair, sheen, [R(.055, 1.800), R(.142, 1.735), R(.150, 1.640, w * .030), R(.150, 1.530, -w * .025, .025 * back), R(.215, 1.420, w * .040, .050 * back), R(.215, lerp(1.42, end, .5), -w * .040, .070 * back), R(.230, end, w * .025, .070 * back)], .034, { th: .3, seg: 34, sharp: .7 }); }
    for (const s of [-1, 1]) strandlock(b, hair, sheen, [V(s * .096, 1.735, .080), V(s * .136, 1.620, .090), V(s * .112, 1.520, .106), V(s * .150, 1.400, .150), V(s * .120, 1.270, .150)], .024, { th: .3, seg: 26 });
    drape(b, hair, sheen, [[-52, 56, -.112, 1.570, .026, .044, -.02, .018], [-30, 66, -.080, 1.650, .032, .034, -.03, .012], [-8, 72, -.040, 1.690, .030, .030, -.02, .006], [16, 72, .060, 1.660, .036, .036, .03, -.008], [40, 64, .100, 1.600, .030, .040, .03, -.012]]);
    // the hat: a wide brim dipped on her right, a soft tall crown folding back, a silver band with drops
    const N = 56, ctr = V(0, 1.752, -.012), tiltZ = .11, tiltX = -.12, Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, 0, tiltZ)), put = (x, y, z) => V(x, y, z).applyQuaternion(Q).add(ctr);
    const ring = (R, y, bendZ = 0, wav = 0) => Array.from({ length: N + 1 }, (_, k) => { const a = k / N * 6.28318, S = Math.sin(a), C = Math.cos(a); return put(S * R, y + wav * Math.sin(a * 3 + 1) - .030 * (R > .2 ? (R - .2) / .16 : 0) * (S * S), C * R * 1.04 + bendZ); });
    const skin_ = (rows, c, flip, m = 0) => { const P = [], I = [], n = rows[0].length; rows.forEach(r => r.forEach(p => P.push(p.x, p.y, p.z))); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, q = a + n; flip ? I.push(a, q, a + 1, a + 1, q, q + 1) : I.push(a, a + 1, q, a + 1, q + 1, q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, 'head', c, m); };
    const brim = [ring(.335, -.012, 0, .012), ring(.285, -.004, 0, .008), ring(.215, .006, 0, .003), ring(.132, .012)], under = brim.map(r => r.map(p => p.clone().add(V(0, -.009, 0))));
    skin_(brim, night); skin_(under, '#3a4270', 1); skin_([under[0], brim[0]], silver, 0, 4);
    skin_([ring(.136, .006), ring(.130, .045), ring(.112, .100, -.012), ring(.086, .150, -.038), ring(.058, .186, -.082), ring(.034, .196, -.140), ring(.016, .180, -.200), ring(.002, .148, -.232)], night);
    skin_([ring(.140, .012), ring(.137, .030), ring(.132, .050)], silver, 0, 4);
    for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * 6.28318, R = .318, p = put(Math.sin(a) * R, -.036 - .030 * (.7 * Math.sin(a) ** 2), Math.cos(a) * R * 1.04), L = i % 2 ? .045 : .075;
      b.geo(new THREE.CylinderGeometry(.0016, .0016, L, 4), 'head', silver, 4, T(p.x, p.y - L / 2 + .02, p.z)); b.geo(new THREE.OctahedronGeometry(.0105).scale(.7, 1.6, .7), 'head', i % 2 ? silver : gem, i % 2 ? 4 : 7, T(p.x, p.y - L + .012, p.z)); }
  });
  const train = { name: 'veil', cols: 9, rows: 12, colorOut: cape, colorIn: night2, trim: silver, trimHem: 1, th: .006, grav: 8, drag: .980, wind: .8, stiff: 1.0, body: 1.12, bone: 'chest', pleat: 5, amp: .016, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(.20, .34, v); return V(q * w, 1.33 - .02 * q * q - .98 * v, -.185 + .09 * q * q * (1 - v * .4) - .14 * v); } };
  return { id: 'mona', A, b, scale: .93, lift: .035, sho: sx + .006, weapon: null, face: { skin, blush: '#8a96cc', lash: '#1c2440', brow: '#50687a', eye: { col: '#4fd8ff', dark: '#14507a', light: '#e0fbff' }, iris: .96, mouthW: 36, sheet: 1 }, cloth: [train] };
};
