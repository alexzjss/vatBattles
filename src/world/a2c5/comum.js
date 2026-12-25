// O que os cenários do 2.7 têm em comum: a viga de secção achatada (raiz, lombo de serpente), as runas e o anel de chão.
import { THREE, mergeGeometries, Stage, Room, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, beam, rock, prep, lights, G, NOISE, V, rng, clamp, TAU, sky, ridge, flicker } from '../ato1b/comum.js';
export { THREE, mergeGeometries, Stage, Room, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, beam, rock, prep, lights, G, NOISE, V, rng, clamp, TAU, sky, ridge, flicker };
import { darkSky } from '../prologo/stage.js'; export { darkSky };

/** um corpo de secção elíptica ao longo de path(t) -> [x, y do topo, z]; half(t) é a meia largura do topo plano, deep(t) a espessura para baixo.
 *  Devolve [topo, flancos], com materiais separados */
export function viga(path, half, deep, { n = 80, top, side, mtTop = 9, mtSide = 22, k = 7, bulge = 1.18 }) {
  const T = [], S = [], at = i => { const t = i / n, p = V(...path(t)), d = V(...path(Math.min(1, t + .5 / n))).sub(V(...path(Math.max(0, t - .5 / n)))).setY(0).normalize(); return { p, r: V(-d.z, 0, d.x), w: half(t), h: deep(t) }; };
  // o contorno: a borda esquerda do topo, a barriga por baixo, a borda direita
  const ring = s => Array.from({ length: k * 2 + 1 }, (_, i) => { const a = Math.PI * i / (k * 2), x = -Math.cos(a) * s.w * (1 + (bulge - 1) * Math.sin(Math.min(1, Math.sin(a) * 2) * Math.PI / 2)), y = -Math.pow(Math.sin(a), .6) * s.h; return s.p.clone().addScaledVector(s.r, x).add(V(0, y, 0)); });
  let A = at(0), a = ring(A);
  for (let i = 1; i <= n; i++) {
    const B = at(i), b = ring(B);
    const l0 = a[0], r0 = a[a.length - 1], l1 = b[0], r1 = b[b.length - 1];
    T.push(l0, r0, l1, r0, r1, l1);
    for (let j = 0; j < a.length - 1; j++) S.push(a[j], b[j], a[j + 1], a[j + 1], b[j], b[j + 1]);
    A = B; a = b;
  }
  const geo = (P, c, m, up) => {
    // vira os triângulos para fora
    for (let i = 0; i < P.length; i += 3) { const nrm = P[i + 1].clone().sub(P[i]).cross(P[i + 2].clone().sub(P[i])); const mid = P[i].clone().add(P[i + 1]).add(P[i + 2]).multiplyScalar(1 / 3); let out; if (up) out = V(0, 1, 0); else { const q = path(clamp(Math.floor(i / 3 / (k * 4)) / n + .5 / n, 0, 1)); out = mid.clone().sub(V(q[0], q[1] - .4, q[2])); } if (nrm.dot(out) < 0) { const t = P[i + 1]; P[i + 1] = P[i + 2]; P[i + 2] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(v => [v.x, v.y, v.z]), 3)); g.computeVertexNormals(); return prep(g, c, m);
  };
  // as pontas, fechadas
  for (const t of [0, 1]) { const s = at(Math.round(t * n)), c = ring(s), o = s.p.clone().add(V(0, -s.h * .4, 0)), d = V(...path(t)).sub(V(...path(t ? 1 - 1 / n : 1 / n))); for (let j = 0; j < c.length; j++) { const p = c[j], q = c[(j + 1) % c.length]; const nrm = p.clone().sub(o).cross(q.clone().sub(o)); if (nrm.dot(d) > 0) S.push(o, p, q); else S.push(o, q, p); } }
  const cut = S.length - (k * 2 + 1) * 2 * 3, caps = S.splice(cut);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(caps.flatMap(v => [v.x, v.y, v.z]), 3)); g.computeVertexNormals();
  return [geo(T, top, mtTop, true), geo(S, side, mtSide), prep(g, side, mtSide)];
}
/** uma runa riscada: três ou quatro traços numa célula de tamanho s, no plano z = 0 */
export function runa(R, x, y, z, s, c, m = 2) {
  const g = [box(s * .09, s, .03, x + (R() - .5) * s * .2, y, z, c, m)];
  for (let i = 0; i < 2 + (R() * 2 | 0); i++) g.push(box(s * .09, s * (.35 + R() * .25), .03, x + (R() - .5) * s * .3, y + (R() - .5) * s * .6, z, c, m, 0, (R() < .5 ? -1 : 1) * (.6 + R() * .6)));
  return g;
}
/** um anel chato no chão, de r0 a r1 */
export const aro = (r0, r1, y, c, m = 4, n = 72, a0 = 0, al = TAU) => prep(new THREE.RingGeometry(r0, r1, n, 1, a0, al).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0), c, m);
/** leva uma lista de peças a um lugar, girada em y */
export function por(list, x, y, z, ry = 0, s = 1) { const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s)); for (const q of list) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); } return list; }
