// Shared pieces of the Act III cast of the city and the graveyard (trecho l3-d). Each recipe still draws its own costume out of these.
import { THREE, V, T, lerp, smooth, min, max, abs, DEG } from './tailor.js';
import { surf, boneAt } from './prologo.js';
export { surf, boneAt };

/** round spectacles; canonical head space, so call inside hairFit */
export function glasses(b, { color = '#c2a96a', r = .022, x = .040, y = 1.601, z = .140, half, tube = .0020 } = {}) {
  for (const s of [1, -1]) {
    const g = half ? new THREE.TorusGeometry(r, tube, 5, 20, Math.PI).rotateZ(Math.PI) : new THREE.TorusGeometry(r, tube, 5, 24);
    b.geo(g, 'head', color, 4, T(s * x, y, z, 0, s * .14, 0));
    b.geo(new THREE.CylinderGeometry(tube * .8, tube * .8, .120, 5), 'head', color, 4, T(s * (x + r + .024), y + .004, z - .052, Math.PI / 2, s * .30, 0));
  }
  b.geo(new THREE.TorusGeometry(.012, .0020, 5, 12, Math.PI), 'head', color, 4, T(0, y + .006, z + .004));
}
/** a book, its spine to -x: cover, pages, two gilt bands */
export function book(b, bone, m, { w = .15, h = .19, d = .045, cover = '#5a2a22', page = '#d9cdb0', gilt = '#b9954a' } = {}) {
  const at = (g, color, mat = 5) => { g.applyMatrix4(m); b.geo(g, bone, color, mat); };
  for (const s of [1, -1]) at(new THREE.BoxGeometry(w, h, d * .18).translate(0, 0, s * d * .5), cover);
  at(new THREE.BoxGeometry(d * .2, h, d * 1.14).translate(-w / 2 + d * .1, 0, 0), cover);
  at(new THREE.BoxGeometry(w * .92, h * .94, d * .86).translate(.004, 0, 0), page, 0);
  for (const y of [h * .28, -h * .28]) at(new THREE.BoxGeometry(d * .24, h * .05, d * 1.2).translate(-w / 2 + d * .1, y, 0), gilt, 4);
}
/** an apron from the chest (or the waist, top = .97) down, hugging the body above the belt and hanging free below */
export function apron(b, A, { color, inner = color, top = 1.30, bot = .50, w = .15, tie = color, bib = .09, off = .045 }) {
  const n = 14, m = 8, ref = y => surf(A, 0, Math.max(y, .93)) + off;
  const P = [], I = [];
  for (let j = 0; j <= n; j++) { const t = j / n, y = lerp(top, bot, t), half = y > 1.05 ? bib : lerp(bib, w, smooth(1.05, .95, y)); for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1, x = u * half, z = ref(y) - u * u * .045 + (y < .93 ? .014 * Math.sin(u * 7 + y * 9) * (.93 - y) * 2 : 0); P.push(x, y, z); } }
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, c = a + m + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
  for (const [flip, col, dz] of [[0, color, 0], [1, inner, -.006]]) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.map((v, i) => i % 3 === 2 ? v + dz : v), 3)); g.setIndex(flip ? I.flatMap((_, i) => i % 3 ? [] : [I[i], I[i + 2], I[i + 1]]) : I); g.computeVertexNormals();
    b.geo(g.toNonIndexed(), (x, y) => y > 1.0 ? { [boneAt(y)]: 1 } : y > .80 ? { hips: 1 } : { hips: .5, [x > 0 ? 'thL' : 'thR']: .5 }, col, 0);
  }
  if (top > 1.1) for (const s of [1, -1]) b.strip([[bib * .9, top - .01, surf(A, .08, top) + off], [bib * .8, top + .09, surf(A, .07, top + .09) + off * .8], [.055, A.ny - .004, .075]].map(([x, y, z]) => [[s * x, y, z], [s * (x - .016), y, z]]), 'chest', tie, 0, .004);
}
/** hair as a smooth curtain of thick strands round the head, from the temples back: canonical head space */
export function longHair(b, color, tip, { len = .45, n = 26, w = .022, out = 1, seed = 3, wild = .012 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = lerp(1.05, 5.23, i / (n - 1)), S = Math.sin(a), C = Math.cos(a), back = max(0, -C), L = len * (.72 + .28 * back) * (1 + .12 * Math.sin(i * 2.7 + seed)), j = wild * Math.sin(i * 5.1 + seed);
    const y1 = 1.66, y3 = y1 - L;
    b.lock({ path: [V(S * .055, 1.792, C * .060), V(S * .132 * out, 1.70, C * .134 * out), V(S * .140 * out + j, lerp(y1, y3, .45), C * .140 * out - .02 - .03 * back), V(S * .120 * out + j * 2, y3, C * .120 * out - .05 * back - .02)], w: w * (1 + .25 * (i % 3 === 0)), color, tip, th: .32, seg: 18, belly: .35, puff: .55, sharp: .8, bone: 'head' });
  }
}
/** a strap with a brass plate, round the chest from one shoulder */
export const by = y => ({ [boneAt(y)]: 1 });
export { DEG };
