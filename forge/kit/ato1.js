// Shared shapes of the Act I cast (chapters 1.4 and 1.5): long hair that follows the back, skirts and coat tails,
// wide sleeves, wrappings, hoods, blades and scabbards. Each recipe still draws its own costume out of these.
import { THREE, BI, V, lerp, DEG, smooth, T, both, abs, max, min, pieceGeo, bladeGeo, rng } from './tailor.js';
import { curtain } from './hair.js';

/** a young woman's mould (the same one Lilian is cut from); a recipe changes what makes her different */
export const fem = prof => ({ build: .28, headK: 1.03, neckK: .90, wide: .002, armL: 1.08, hand: .95, footK: .90, slant: .05, browH: 1.3, browS: .04, eye: [1.18, 1.30], arm: prof([0, 1.02], [.3, .98], [.6, .98], [1, .92]), X: prof([1.0, 1.10], [1.12, .92], [1.32, 1.06], [1.5, .98]), Z: prof([1.0, 1.05], [1.12, .92], [1.32, 1.12], [1.5, 1.0]) });

/** which bones carry a point of long hair: the head above, the back below */
const down = y => {
  const mix = (a, b, k) => k <= 0 ? { [a]: 1 } : k >= 1 ? { [b]: 1 } : { [a]: 1 - k, [b]: k };
  if (y > 1.45) return mix('chest', 'head', smooth(1.45, 1.58, y));
  if (y > 1.16) return mix('mid', 'chest', smooth(1.16, 1.30, y));
  return mix('hips', 'mid', smooth(.96, 1.14, y));
};
/** re-weight the last vertices added by where they hang, not by the head alone */
export function settle(b, from) {
  const a = b.a; for (let i = from; i < a.mat.length; i++) { const e = Object.entries(down(a.pos[i * 3 + 1])); for (let q = 0; q < 4; q++) { a.si[i * 4 + q] = e[q] ? BI[e[q][0]] : 0; a.sw[i * 4 + q] = e[q] ? e[q][1] : 0; } }
}
/**
 * Long locks from the crown down the back and sides of the head to y1. from/to: azimuth, 0 = face, 180 = nape.
 * out: how far behind the back they hang; wave: side to side; flare: how much the ends spread; split: [from, to] heights where the colour turns into the tip's.
 */
export function longHair(b, color, tip, { from = 80, to = 280, n = 13, y0 = 1.77, y1 = 1.05, w = .040, out = .150, wave = 0, flare = 1, seed = 3, len = .10, split } = {}) {
  const R = rng(seed), c0 = new THREE.Color(color), c1 = new THREE.Color(tip), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : .5, a = (lerp(from, to, t) + (R() - .5) * 6) * DEG, S = Math.sin(a), C = Math.cos(a), end = y1 + (R() - .5) * len * 2, back = max(0, -C), side = abs(S);
    const at = (v, x, z) => V(x + Math.sin(v * 9 + i * 1.7) * wave * v, lerp(1.62, end, v), z);
    const path = [V(S * .050, y0 + .022, C * .055), V(S * .122, y0 - .040, C * .132 - .012), at(0, S * .150, C * .140 - .020),
      at(.30, S * .152 * (1 - .12 * back), min(C * .10, -out * (.55 + .45 * back)) * (1 - .35 * side * (1 - back))), at(.65, S * .150 * flare, -(out + .035) * (.6 + .4 * back)), at(1, S * .140 * flare * flare + (R() - .5) * .04, -(out + .045) * (.55 + .45 * back))];
    const q = b.a.mat.length; b.lock({ path, w: w * (.85 + R() * .3), color, tip: split ? color : tip, c: [0, 1.45, 0], th: .28, thTip: .4, seg: 30, belly: .5, root: .45, sharp: .85, puff: .4, ridge: .4, st: i * 2 });
    if (split) for (let v = q; v < b.a.mat.length; v++) { c.copy(c0).lerp(c1, smooth(split[0], split[1], b.a.pos[v * 3 + 1])); b.a.col[v * 3] = c.r; b.a.col[v * 3 + 1] = c.g; b.a.col[v * 3 + 2] = c.b; }
    settle(b, q);
  }
}
/** a full fringe: the listed locks of curtain(), widened, with one more lock in every gap so that no stripes of skin show */
export function bangs(b, color, tip, list, z = .148) {
  const full = []; [...list].sort((a, c) => a[2] - c[2]).forEach((l, i) => { full.push([l[0], l[1], l[2], l[3], l[4] * 1.35, l[5], l[6] || 0, l[7] || 0]); const n = list[i + 1]; if (n) { const m = k => ((l[k] || 0) + (n[k] || 0)) / 2; full.push([m(0), m(1), m(2), m(3) + .016, (l[4] + n[4]) / 2 * 1.3, m(5) * .85, m(6), -.006]); } });
  curtain(b, color, tip, full, z);
}
/**
 * A skirt or the long hem of a coat, cut as one surface that follows the legs. gap: half width of the front opening in radians (0 closed).
 * off: how far it stands off; hem/trim: a coloured edge at the bottom.
 */
export function skirt(b, { y0 = 1.0, y1 = .60, r0 = .165, r1 = .24, color, inner, gap = 0, trim, hem = .03, off = 0, sx = 1.06, sz = .92, follow = .66, mat = 0, colorFn, n = 48, rows = 12, wave = 0 }) {
  const w = (x, y) => { const k = smooth(y0, y1, y) * follow, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
  for (const f of [0, 1]) {
    const Q = [], I = [];
    for (let j = 0; j <= rows; j++) { const v = j / rows; for (let i = 0; i <= n; i++) { const a = lerp(gap, 6.2832 - gap, i / n), rr = lerp(r0, r1, Math.pow(v, .8)) + off - f * .008 + wave * v * Math.sin(a * 9); Q.push(Math.sin(a) * rr * sx, lerp(y0, y1, v), Math.cos(a) * rr * sz - .006); } }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); }
    const band = (from, to, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I.filter((_, i) => { const t = i - i % 3, j = Math.floor(I[t] / (n + 1)); return j >= from && j < to; })); g.computeVertexNormals(); const before = b.a.mat.length; b.geo(g.toNonIndexed(), w, col, mat); if (colorFn && !f && col === color) { const c = new THREE.Color(); for (let q = before; q < b.a.mat.length; q++) { c.set(col); colorFn(b.a.pos[q * 3], b.a.pos[q * 3 + 1], b.a.pos[q * 3 + 2], c); b.a.col[q * 3] = c.r; b.a.col[q * 3 + 1] = c.g; b.a.col[q * 3 + 2] = c.b; } } };
    const k = trim ? Math.max(1, Math.round(rows * hem / (y0 - y1))) : 0;
    band(0, rows - k, f ? inner || color : color); if (k) band(rows - k, rows, f ? inner || color : trim);
  }
}
/** a strip of cloth that swings in the game: angle round the waist (0 = front), width, top height and length */
export const panel = (name, { a = 180, w = .16, y = .99, len = .45, r = .17, color, inner, trim, bone = 'hips', taper = .2, body = 1.12, grav = 7 }) => {
  const S = Math.sin(a * DEG), C = Math.cos(a * DEG);
  return { name, bone, cols: 4, rows: 9, flat: 1, colorOut: color, colorIn: inner || color, trim, trimHem: trim ? 1 : 0, grav, wind: 1.1, body, th: .006, legScale: 1.4, rest: (u, v) => { const k = (u - .5) * w * (1 + taper * v); return V(S * (r + .05 * v) + C * k, y - len * v, C * (r + .05 * v) - S * k); } };
};
/** sleeves that open towards the wrist and hang under the forearm */
export function wideSleeves(b, A, { from = .075, to = -.06, r0 = .066, r1 = .10, drop = .12, color, inner, trim, band = .86, mat = 0 }) {
  const { J, sx, wx } = A;
  both((s, n) => {
    const h = J['ha' + n], Q = [], I = [], m = 28, L = 12, x0 = sx + from, x1 = wx + to;
    for (const f of [0, 1]) { const o = Q.length / 3; for (let j = 0; j <= L; j++) { const v = j / L, x = lerp(x0, x1, v), r = lerp(r0, r1, v) - f * .006; for (let i = 0; i <= m; i++) { const a = i / m * 6.2832, dn = max(0, -Math.sin(a)); Q.push(s * x, h.y + Math.sin(a) * r - dn * drop * Math.pow(v, 1.5), h.z + Math.cos(a) * r * .82); } } for (let j = 0; j < L; j++) for (let i = 0; i < m; i++) { const p = o + j * (m + 1) + i, q = p + m + 1; (s > 0) === !f ? I.push(p, p + 1, q, p + 1, q + 1, q) : I.push(p, q, p + 1, p + 1, q, q + 1); } }
    const half = Q.length / 3 / 2, e = abs(J['fo' + n].x), weigh = x => { const k = smooth(e - .05, e + .05, abs(x)); return { ['up' + n]: 1 - k, ['fo' + n]: k }; };
    for (const [a0, a1, c, inside] of [[0, band, color, 0], [band, 1, trim || color, 0], [0, 1, inner || color, 1]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I.filter((_, i) => { const t = i - i % 3, inn = I[t] >= half, j = Math.floor(I[t] % half / (m + 1)) / L; return inn === !!inside && j >= a0 - .001 && j < a1 - .001; })); g.computeVertexNormals(); b.geo(g.toNonIndexed(), weigh, c, mat); }
  });
}
/** close wrappings with their ridges, round a forearm (arm: 'L'/'R', x along the arm) or a shin */
export function wrapArm(b, A, side, x0, x1, color, off = .008) {
  const s = side === 'L' ? 1 : -1;
  b.mesh(A.body.clip((x, y) => min(x * s - x0, x1 - x * s, y - 1.0)).push((x, y, z) => off + .0035 * abs(Math.sin(x * 120 + Math.atan2(z, y - 1.4) * 1.6))), { color, th: .003, mat: 0 });
}
export function wrapShin(b, A, side, y0, y1, color, off = .014) {
  const s = side === 'L' ? 1 : -1;
  b.mesh(A.body.clip((x, y) => min(x * s - .004, .3 - x * s, y - y0, y1 - y))._relax(6).push((x, y, z) => off + .0035 * abs(Math.sin(y * 105 + Math.atan2(z, abs(x) - .09) * 1.5))), { color, th: .003, mat: 0 });
}
/** a hood round the head, open at the face. Build it inside hairFit (canonical head). front: how far forward its rim sits; high/wide: the opening */
export function hood(b, color, inner, { rx = .142, ry = .160, rz = .170, front = .108, peak = .03, edge, drape = 1 } = {}) {
  const cy = 1.662, m = 56, K = 16, z0 = -.004;
  for (const f of [0, 1]) {
    const Q = [], I = [];
    for (let j = 0; j <= K; j++) { const v = j / K, z = lerp(front, -rz * .995, v), s = Math.sqrt(max(0, 1 - (z / rz) ** 2)), open = lerp(.80, 1, smooth(0, .45, v));
      for (let i = 0; i <= m; i++) { const a = lerp(-2.55, 2.55, i / m), S = Math.sin(a), C = Math.cos(a), top = max(0, C); Q.push(S * (rx - f * .007) * s / lerp(.80, 1, open) * open, cy + C * (ry - f * .007) * s + (C > 0 ? .018 * C * (1 - v) : 0), z + z0 - peak * Math.sin(v * 3.1416) * top * top * smooth(.4, 1, v) + (j === 0 ? .022 * top : 0)); } }
    for (let j = 0; j < K; j++) for (let i = 0; i < m; i++) { const p = j * (m + 1) + i, o = p + m + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g.toNonIndexed(), 'head', f ? inner : color, 0);
    if (!f) cord(b, 'head', edge || color, Array.from({ length: 29 }, (_, i) => { const k = i / 28 * m | 0; return [Q[k * 3], Q[k * 3 + 1], Q[k * 3 + 2]]; }), .0085, 0);
  }
  if (!drape) return;
  // the cloth that falls from it round the neck and onto the shoulders
  const n = 44, L = 6;
  for (const f of [0, 1]) {
    const Q = [], I = [];
    for (let j = 0; j <= L; j++) { const v = j / L; for (let i = 0; i <= n; i++) { const a = lerp(.62, 6.2832 - .62, i / n), r = lerp(.118, .215, Math.pow(v, .8)) - f * .006; Q.push(Math.sin(a) * r * 1.12, 1.575 - .17 * v - .025 * v * max(0, -Math.cos(a)), Math.cos(a) * r * .82 - .012); } }
    for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g.toNonIndexed(), (x, y) => { const k = smooth(1.57, 1.47, y); return { neck: 1 - k, chest: k }; }, f ? inner : color, 0);
  }
}
/** a thick cord or ribbon through points */
export const cord = (b, bone, color, pts, r = .006, mat = 5) => b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), pts.length * 8, r, 7), bone, color, mat);
/** a scabbard from p (mouth) to q (tip), on one bone */
export function scabbard(b, bone, p, q, { color = '#17141b', metal = '#8d8a96', r = .022 } = {}) {
  const a = V(...p), c = V(...q), d = c.clone().sub(a), l = d.length(), m = a.clone().add(c).multiplyScalar(.5), Q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), at = (g, pos) => g.applyQuaternion(Q).translate(pos.x, pos.y, pos.z);
  const body = new THREE.CylinderGeometry(r * .82, r, l, 10); body.scale(.62, 1, 1.15); b.geo(at(body, m), bone, color, 5);
  for (const [t, h] of [[.02, .03], [.30, .016], [.98, .045]]) { const g = new THREE.CylinderGeometry(r * 1.16, r * 1.16, h, 10); g.scale(.66, 1, 1.18); b.geo(at(g, a.clone().lerp(c, t)), bone, metal, 4); }
}
/** a single-edged blade of the hunters: every recipe picks its own length, curve, steel, grip and guard */
export function sword({ len = .97, width = .0185, curve = .07, steel = '#dfe7f5', line, grip = '#17161e', wrap = '#8d8a96', guard = '#8d8a96', round = 0, sides = 6, gripLen = .26 } = {}) {
  const tip = .05 + len, g0 = -gripLen + .05;
  return () => ({ y0: .16, y1: tip, geo: pieceGeo([[bladeGeo(.05, tip, width, curve, Math.min(.09, len * .14), .8), steel, 4],
    ...(line ? [[bladeGeo(.07, tip - .05, width * .2, curve, .05, 1), line, 5, T(0, 0, width * .82, 0, 0, 0, [1.12, 1, 1])]] : []),
    [new THREE.CylinderGeometry(.0165, .0152, gripLen, 8), grip, 0, T(0, g0 / 2 + .025, 0, 0, 0, 0, [1, 1, 1.3])],
    ...Array.from({ length: Math.round(gripLen / .05) }, (_, i) => [new THREE.TorusGeometry(.0168, .0034, 5, 8), wrap, 0, T(0, g0 + .03 + i * .046, 0, Math.PI / 2 + .35)]),
    [new THREE.CylinderGeometry(round || .044, round || .044, .011, sides), guard, 4, T(0, .05, 0, 0, 0, 0, [.82, 1, 1.2])], [new THREE.CylinderGeometry(.019, .019, .022, 8), guard, 4, T(0, g0, 0, 0, 0, 0, [1, 1, 1.3])]]) });
}
