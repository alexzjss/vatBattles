// Shared pieces of the Act I cast (1.2 and 1.3): a woman's mould, loose skirts and coat tails, wraps and stubble.
import { THREE, V, lerp, DEG, smooth, T, both, YOUNG, prof, rng, min, max, abs, bladeGeo, pieceGeo } from './tailor.js';

/** a grown woman fighter: narrow waist, lighter arms and neck */
export const WOMAN = { ...YOUNG, build: .20, headK: 1.01, neckK: .88, wide: .000, armL: 1.12, hand: .93, footK: .90, slant: .06, browH: 1.3, browS: .03, eye: [1.14, 1.26],
  arm: prof([0, 1.04], [.3, .99], [.6, .98], [1, .92]), X: prof([1.0, 1.10], [1.12, .91], [1.32, 1.07], [1.5, .99]), Z: prof([1.0, 1.06], [1.12, .91], [1.32, 1.15], [1.5, 1.0]) };

/** Coat tail or skirt panel that swings in the game (cloth.js). a0..a1: degrees round the hips (0 = front, +90 = his left); y0: waist; len: length; r0, r1: radius at waist and hem. */
export const tail = (name, a0, a1, { y0 = .99, len = .62, r0 = .150, r1 = .260, color, inner = color, trim, trimSide = 0, trimHem = 0, cols = 7, rows = 12, grav = 8, wind = .8, pleat = 2, amp = .010 } = {}) => ({
  name, cols, rows, colorOut: color, colorIn: inner, ...(trim && { trim, trimSide, trimHem }), grav, wind, drag: .978, stiff: 1.2, body: 1.0, skirt: 1, bone: 'hips', th: .007, pleat, amp,
  rest: (u, v) => { const a = lerp(a0, a1, u) * DEG, r = lerp(r0, r1, Math.pow(v, .85)); return V(Math.sin(a) * r * 1.08, y0 - len * v, Math.cos(a) * r * (Math.cos(a) < 0 ? 1.06 : .94) - .004); },
});

/** A skirt that moves with the legs (no simulation): rings from y0 to y1, open in front when gap > 0 (degrees). hem(a) adds to the hem height. */
export function skirt(b, { y0 = 1.02, y1 = .45, r0 = .135, r1 = .24, gap = 0, color, inner = color, hem, trim, trimH = .03, pleat = 9, swing = .55, paint }) {
  const n = 56, m = 18, a0 = gap / 2 * DEG, a1 = Math.PI * 2 - a0;
  for (const f of [0, 1]) {
    const Q = [], I = [], col = [], c0 = new THREE.Color(f ? inner : color), ct = new THREE.Color(trim || color);
    for (let j = 0; j <= m; j++) { const v = j / m; for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n), y = lerp(y0, y1 + (hem ? hem(a) : 0), v), r = lerp(r0, r1, Math.pow(v, .78)) * (1 + .045 * v * Math.sin(a * pleat) + .02 * v * Math.sin(a * pleat * 2.3)) - f * .007;
      Q.push(Math.sin(a) * r * 1.08, y, Math.cos(a) * r * .95 - .004); const c = !f && paint && paint(a > Math.PI ? a - Math.PI * 2 : a, v) || (trim && !f && (v > 1 - trimH || (gap && (i < 2 || i > n - 2))) ? ct : c0); col.push(c.r, c.g, c.b);
    } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; f ? I.push(p, p + 1, q, p + 1, q + 1, q) : I.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); const o = b.a.mat.length;
    b.geo(g, (x, y) => { if (y > 1.08) { const k = smooth(1.06, 1.16, y); return { mid: k, hips: 1 - k }; } const k = smooth(1.0, .45, y) * swing, s = smooth(-.10, .10, x), t = smooth(.62, .30, y) * .55; return { hips: 1 - k, thL: k * s * (1 - t), thR: k * (1 - s) * (1 - t), shL: k * s * t, shR: k * (1 - s) * t }; }, color, f ? 5 : 0);
    for (let i = 0; i < col.length / 3; i++) b.a.col.splice((o + i) * 3, 3, col[i * 3], col[i * 3 + 1], col[i * 3 + 2]);
  }
}

/** A wide hanging sleeve from a share of the upper arm to the wrist: the mouth drops below the hand. */
export function wideSleeve(b, A, { color, trim, from = .35, r0 = .060, r1 = .095, drop = .14 }) {
  const { J, wx } = A;
  both((s, n) => { const h = J['ha' + n], u = abs(J['up' + n].x), e = abs(J['fo' + n].x), x0 = lerp(u, e, from), m = 26, L = 12;
    for (const f of [0, 1]) for (const [p, q, c] of [[0, .86, color], [.86, 1, trim || color]]) { const Q = [], I = [];
      for (let j = 0; j <= L; j++) { const v = lerp(p, q, j / L), x = lerp(x0, wx - .03, v), r = lerp(r0, r1, v) - f * .006; for (let i = 0; i <= m; i++) { const a = i / m * 6.2832, dn = max(0, -Math.sin(a)); Q.push(s * x, h.y + Math.sin(a) * r - dn * drop * Math.pow(v, 1.6), h.z + Math.cos(a) * r * .84); } }
      for (let j = 0; j < L; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, c2 = a + m + 1; (s > 0) === !f ? I.push(a, a + 1, c2, a + 1, c2 + 1, c2) : I.push(a, c2, a + 1, a + 1, c2, c2 + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals();
      b.geo(g, x => { const k = smooth(e - .05, e + .05, abs(x)); return { ['up' + n]: 1 - k, ['fo' + n]: k }; }, c, f ? 5 : 0); }
  });
}

/** cloth strips wound round the forearms and hands (a boxer's wraps): `from` is a share of elbow -> wrist */
export function wraps(b, A, color, dark, { from = .5, off = .006, sides = [1, -1] } = {}) {
  const { J, body } = A;
  for (const s of sides) { const n = s > 0 ? 'L' : 'R', e = abs(J['fo' + n].x), h = abs(J['ha' + n].x), x0 = lerp(e, h, from), c0 = new THREE.Color(color), c1 = new THREE.Color(dark);
    b.mesh(body.clip((x, y) => min(x * s - x0, h + .075 - x * s, y - 1.0)).loop().push(() => off), { color, mat: 6, th: .003, colorFn: (x, y, z, c) => { const k = (abs(x) * 30 + Math.atan2(y - J['ha' + n].y, z - J['ha' + n].z) * .42) % 1; return c.copy((k + 1) % 1 < .16 ? c1 : c0); } }); }
}

/** short beard shadow dotted on the face texture; rows in face-tile pixels (the mouth sits near 780) */
export const stubble = (color = '#2a1c18', { n = 2600, a = .42, seed = 8, moustache = 1 } = {}) => g => {
  const r = rng(seed); g.save(); g.fillStyle = color;
  for (let i = 0; i < n; i++) { const x = 512 + (r() * 2 - 1) * 300, y = 690 + r() * 220, mouth = ((x - 512) / 92) ** 2 + ((y - 782) / 34) ** 2 < 1, cheek = abs(x - 512) > 150 || y > 820 || (moustache && y < 764 && abs(x - 512) < 100 && y > 724); if (mouth || !cheek) continue; g.globalAlpha = a * (.5 + r() * .5); g.fillRect(x, y, 4, 6); }
  g.restore();
};

/** thin straight blade, swept cup guard, silver and gold */
export const rapierGeo = () => ({ y0: .14, y1: 1.12, geo: pieceGeo([[bladeGeo(.06, 1.12, .0105, 0, .16, 1), '#e8eefb', 4], [bladeGeo(.07, .80, .0030, 0, .2, 1), '#8fb4ff', 7, T(0, 0, 0, 0, 0, 0, [2.3, 1, 1])],
  [new THREE.CylinderGeometry(.0135, .0125, .21, 8), '#14182c', 0, T(0, -.055, 0)], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(.0138, .0024, 5, 10), '#c8a85a', 4, T(0, -.14 + i * .038, 0, Math.PI / 2 + .35)]),
  [new THREE.SphereGeometry(.044, 18, 8, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), '#c8a85a', 4, T(0, .082, 0)], [new THREE.CylinderGeometry(.0050, .0050, .17, 6), '#c8a85a', 4, T(0, .062, 0, Math.PI / 2)], [new THREE.CylinderGeometry(.0050, .0050, .11, 6), '#c8a85a', 4, T(0, .062, 0, 0, 0, Math.PI / 2)],
  [new THREE.TorusGeometry(.070, .0042, 5, 24, Math.PI), '#c8a85a', 4, T(0, -.045, .010, 0, -Math.PI / 2, -Math.PI / 2, [1, 1.45, 1])], [new THREE.SphereGeometry(.019, 10, 8), '#c8a85a', 4, T(0, -.172, 0)], [new THREE.ConeGeometry(.008, .034, 6), '#c8a85a', 4, T(0, -.196, 0, Math.PI)]]) });
