// O que os cenários de 2.2 e 2.3 (C05 a C08) têm em comum. O resto vem do kit dos cenários do Ato I.
export * from '../ato1b/comum.js';
import { THREE, bar, box, bit, prep, V, TAU } from '../ato1b/comum.js';
import { celTree } from '../../render/cel.js';
export { celTree };

// Letras de traço reto, numa grade 4 x 6: cada segmento é um sulco. Só as que os túmulos e a estátua pedem.
const F = { A: '0006 0646 4640 0343', C: '4606 0600 0040', D: '0006 0636 3645 4541 4130 3000', E: '4606 0600 0040 0333', F: '4606 0600 0333', G: '4606 0600 0040 4043 4323', H: '0006 4046 0343', I: '2026', L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '0006 0646 4640 4000', R: '0006 0646 4643 4303 1340', S: '4606 0603 0343 4340 4000', T: '0646 2620', U: '0600 0040 4046', Z: '0646 4600 0040', '.': '1011', ' ': '' };
/** as letras de um texto, centradas em (x, y, z), viradas para +z. h: altura; c: cor do sulco */
export function letras(texto, x, y, z, h, c, m = 2) {
  const u = h / 6, passo = u * 5.6, w = texto.length * passo - u * 1.6, g = [];
  [...texto].forEach((ch, i) => { for (const s of (F[ch] || '').split(' ')) { if (!s) continue; const [a, b, d, e] = [...s].map(Number), x0 = x - w / 2 + i * passo; g.push(bar(V(x0 + a * u, y + (b - 3) * u, z), V(x0 + d * u, y + (e - 3) * u, z), u * .42, u * .42, c, m, 4)); } });
  return g;
}

/** árvores de galhos e folhas recortados (world/wild/trees.js), repetidas numa só malha. list: [x, z, escala, giro, y] */
export function bosque(scene, geo, list, { shadow = true, see = false, tinta = [.30, .34, .28] } = {}) {
  // o fundo da folha recortada é claro e, de longe, vaza nas folhas como neve: a tinta escura segura (só as folhas, não o tronco)
  geo = geo.clone(); const c = geo.attributes.aColor, mt = geo.attributes.aMat; for (let i = 0; i < c.count; i++) if (mt.getX(i) === 23) c.setXYZ(i, c.getX(i) * tinta[0], c.getY(i) * tinta[1], c.getZ(i) * tinta[2]);
  const m = new THREE.InstancedMesh(geo, celTree(see), list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = V(0, 1, 0);
  list.forEach(([x, z, s = 1, a = 0, y = 0], i) => m.setMatrixAt(i, M.compose(V(x, y, z), Q.setFromAxisAngle(U, a), V(s, s, s))));
  m.frustumCulled = false; if (shadow) m.layers.enable(1); scene.add(m); return m;
}

/** uma pedra solta, achatada no chão */
export const seixo = (R, x, z, s, c, y = 0, m = 24) => bit(new THREE.DodecahedronGeometry(s), c, m, x, y + s * .25, z, R() * TAU, R() * .5, R() * .5, 1, .5 + R() * .3, .8 + R() * .4);

/** um tufo de capim seco */
export const tufo = (g, x, z, R, k, cores) => { for (let i = 0; i < 9; i++) { const h = (.2 + R() * .55) * k; g.push(bit(new THREE.ConeGeometry(.022, h, 3), cores[i % cores.length], 2, x + (R() - .5) * .6, h * .42, z + (R() - .5) * .6, R() * 6, (R() - .5) * .7, (R() - .5) * .7)); } };

/** um trecho de muro em ruína, de a até b: fiadas de pedra com o topo quebrado */
export function muroQuebrado(a, b, h, R, { c = ['#6e6862', '#625c58', '#7a726a'], t = .5 } = {}) {
  const d = b.clone().sub(a), l = d.length(), ry = Math.atan2(d.x, d.z), n = Math.max(1, Math.round(l / .95)), g = [];
  for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, (i + .5) / n), k = Math.max(.18, h * (.35 + .65 * Math.abs(Math.sin(i * .83 + R() * .8))) * (R() < .12 ? .3 : 1)); g.push(box(t * (.9 + R() * .2), k, l / n + .02, p.x, k / 2, p.z, c[i % c.length], 1, ry)); if (R() < .4) g.push(seixo(R, p.x + (R() - .5) * 1.6, p.z + (R() - .5) * 1.6, .1 + R() * .2, c[R() * c.length | 0], 0, 1)); }
  return g;
}
