import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, hairFit, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, curtain, strandlock, lay } from '../kit/hair.js';
import { squadUniform, surf, flat } from '../kit/prologo.js';
// Lilian, the Yaksha of Butterflies: about 1.65 m, purple hair, the black uniform with a butterfly on the back, a white mantle worn off the shoulders, a blade as thin as a needle with a rainbow grip.
const RAIN = ['#e8344a', '#f08a28', '#f2d434', '#3cc46a', '#2fb4e8', '#4a62e0', '#9a4ad8'];
WEAPONS.agulha = () => ({ y0: .14, y1: 1.00, geo: pieceGeo([[new THREE.CylinderGeometry(.0016, .0052, .92, 6), '#e8ecfa', 4, T(0, .53, 0)], [new THREE.ConeGeometry(.0030, .07, 6), '#ffffff', 4, T(0, 1.02, 0)],
  ...RAIN.map((c, i) => [new THREE.CylinderGeometry(.0150, .0150, .030, 8), c, 5, T(0, .030 - .030 * i - .030, 0)]),
  [new THREE.TorusGeometry(.030, .0050, 6, 20), '#e0b84a', 4, T(0, .055, 0, Math.PI / 2)], ...[0, 1, 2, 3].map(i => [new THREE.TorusGeometry(.016, .0030, 5, 10), '#e0b84a', 4, T(Math.cos(i * 1.5708) * .030, .055, Math.sin(i * 1.5708) * .030, Math.PI / 2)]), [new THREE.SphereGeometry(.017, 10, 8), '#e0b84a', 4, T(0, -.205, 0)]]) });
export default () => {
  const A = avatar({ ...YOUNG, build: .28, headK: 1.04, neckK: .90, wide: .002, armL: 1.08, hand: .95, footK: .90, slant: .05, browH: 1.3, browS: .04, eye: [1.18, 1.34], arm: prof([0, 1.02], [.3, .98], [.6, .98], [1, .92]), X: prof([1.0, 1.10], [1.12, .92], [1.32, 1.08], [1.5, .98]), Z: prof([1.0, 1.05], [1.12, .92], [1.32, 1.16], [1.5, 1.0]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f6d8c8', hair = '#4a2473', sheen = '#8d52c8', white = '#f1eef6', lilac = '#b9a4e0';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  squadUniform(b, A);
  // the butterfly on her back: four wings and a body
  { const y = 1.30, z = surf(A, 0, y, -1) - .024, wing = (s, pts, c) => b.geo(flat(pts.map(([x, yy]) => [x * s, yy])), 'chest', c, 5, T(0, y, z - .004));
    for (const s of [-1, 1]) { wing(s, [[.006, .008], [.040, .062], [.078, .070], [.084, .036], [.052, .004], [.008, -.002]], white); wing(s, [[.008, -.008], [.048, -.012], [.060, -.040], [.036, -.064], [.014, -.044]], lilac); }
    b.geo(new THREE.CylinderGeometry(.0045, .0045, .10, 6), 'chest', white, 5, T(0, y, z - .006)); for (const s of [-1, 1]) b.geo(new THREE.CylinderGeometry(.0018, .0018, .055, 4), 'chest', white, 5, T(s * .014, y + .072, z - .006, 0, 0, -s * .5)); }
  // the mantle's sleeves: wide, open, hanging from below the shoulder, so that the back stays bare
  both((s, n) => { const h = J['ha' + n], Q = [], I = [], C = [], m = 28, L = 10; for (const f of [0, 1]) { const o = Q.length / 3; for (let j = 0; j <= L; j++) { const v = j / L, x = lerp(sx + .075, wx - .075, v), r = lerp(.070, .105, v) - f * .006; for (let i = 0; i <= m; i++) { const a = i / m * 6.283, dn = max(0, -Math.sin(a)); Q.push(s * x, h.y + Math.sin(a) * r - dn * .13 * Math.pow(v, 1.4), h.z + Math.cos(a) * r * .82); } } for (let j = 0; j < L; j++) for (let i = 0; i < m; i++) { const p = o + j * (m + 1) + i, q = p + m + 1; (s > 0) === !f ? I.push(p, p + 1, q, p + 1, q + 1, q) : I.push(p, q, p + 1, p + 1, q, q + 1); } }
    const half = Q.length / 3 / 2, e = abs(J['fo' + n].x); for (const [from, to, c] of [[0, .86, white], [.86, 1, lilac]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I.filter((_, i) => { const t = i - i % 3, j = Math.floor(I[t] % half / (m + 1)) / L; return j >= from - .001 && j < to - .001; })); g.computeVertexNormals(); b.geo(g, x => { const k = smooth(e - .05, e + .05, abs(x)); return { ['up' + n]: 1 - k, ['fo' + n]: k }; }, c, 0); } });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .62, side: -.08, nape: -.70 });
    lay(b, hair, sheen, [[50, 10, 60, .044, .12, -.004], [80, 14, 62, .046, .18, -.006], [106, 15, 56, .042, .24, .004], [126, 12, 46, .036, .32, .016]], { seed: 12, k: 1.09, brow: .54, side: -.55, nape: -.92, swirl: 10 });
    // parted fringe, two long side locks turning lilac, and the hair gathered behind into one tail
    curtain(b, hair, sheen, [[-.012, 1.790, -.084, 1.636, .030, .030, -.012], [-.004, 1.792, -.050, 1.664, .026, .034, -.010], [.012, 1.790, .086, 1.622, .034, .030, .012], [.004, 1.792, .046, 1.646, .026, .036, .012], [.000, 1.794, .006, 1.602, .018, .040, .006, .004]], .148);
    for (const s of [-1, 1]) strandlock(b, hair, sheen, [V(s * .098, 1.740, .045), V(s * .130, 1.660, .052), V(s * .120, 1.560, .064), V(s * .138, 1.455, .070)], .028, { th: .32, seg: 18 });
    for (let i = 0; i < 7; i++) { const q = (i - 3) / 3; strandlock(b, hair, sheen, [V(q * .030, 1.745, -.105), V(q * .075, 1.720, -.215 - .02 * (1 - q * q)), V(q * .120, 1.600, -.215), V(q * .075 + .02, 1.455 + abs(q) * .07, -.245)], .036 - abs(q) * .008, { th: .4, seg: 22 }); }
    // a butterfly clasp holds the tail
    for (const s of [-1, 1]) { b.geo(flat([[.004, .004], [.040, .040], [.062, .026], [.040, .000], [.008, -.004]].map(([x, y]) => [x * s, y])), 'head', '#7fd8ff', 5, T(0, 1.755, -.138, .25)); b.geo(flat([[.006, -.006], [.036, -.012], [.030, -.038], [.010, -.026]].map(([x, y]) => [x * s, y])), 'head', '#c47cff', 5, T(0, 1.755, -.138, .25)); }
  });
  const mantle = { name: 'mantle', cols: 9, rows: 11, colorOut: '#cfc4e6', colorIn: white, trim: lilac, trimHem: 1, th: .006, grav: 8, drag: .980, wind: .9, stiff: 1.0, body: 1.12, bone: 'chest', pleat: 6, amp: .018, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(.235, .38, v); return V(q * w, 1.215 - .025 * q * q - .82 * v, -.150 + .105 * q * q * (1 - v * .4) - .10 * v); } };
  // Butterflies: a butterfly clasp, a rainbow cord round the waist
  { const D = dress(b, A); D.badge('#9a4ad8', '#eeeae0', { x: -.07, y: 1.33, r: .020, off: .036 }); ['#e8344a', '#f2d434', '#2fb4e8'].forEach((c, i) => D.belt(c, { y: .995 - i * .012, h: .008, off: .056 })); D.bracer('#2a1c3a', '#9a4ad8', { from: .62, to: .94, at: [.9] }); }
  return { id: 'lilian', A, b, scale: .92, lift: .02, sho: sx + .01, weapon: 'agulha', face: { skin, blush: '#e79a98', lash: '#23113a', brow: '#3a1c5e', eye: { col: '#9a5ae0', dark: '#351464', light: '#e6c4ff' }, iris: 1.05, sheet: 1, mouthW: 40 }, cloth: [mantle] };
};
