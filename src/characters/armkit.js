// Weapon modelling kit: whole parts (blade, grip, guard, pommel, rivets, chain, gem) instead of loose cylinders.
// Same space as props.js: the palm is the origin, +y runs to the tip, +z is the edge. Lengths in metres.
// Every part returns a list of [geometry, colour, material, matrix]; montar() turns the lists into a finished weapon.
// Materials (docs/SHADERS.md): 0 cloth, 4 metal, 5 leather, 7 light of its own (the glowing part).
import * as THREE from 'three';
import { T, cyl, build, plate, bar, lathe, gem, blade } from './props.js';
export { T, cyl, plate, bar, lathe, gem, blade, THREE };

export const ACO = { claro: '#dfe5f2', medio: '#a9b1c4', escuro: '#5b6172', negro: '#23232b' };
export const METAL = { ouro: '#c99a45', latao: '#a8803c', prata: '#cfd4d8', ferro: '#3a3c48' };
const ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;

/** A faceted blade. largura: half width at the foot; ponta: length over which it closes to the point;
 *  curva: how far the point leans back (negative: towards the edge); barriga: extra width near the point (0.3 = 30%);
 *  costas: width of the back side against the edge side (1 = double edged, .6 = sabre); sulco: colour of a channel down the middle;
 *  fio: colour of a ground edge; serra: number of teeth on the back. */
export function lamina({ de = .07, ate = 1.0, largura = .018, espessura = .0048, ponta = .12, curva = 0, barriga = 0, costas = .85, afina = .25, cor = ACO.claro, sulco, fio, serra = 0, linhas = 24 } = {}) {
  const ys = Array.from({ length: linhas + 1 }, (_, i) => de + (ate - de) * ease(i / linhas) * .5 + (ate - de) * (i / linhas) * .5);
  const at = y => { const u = (y - de) / (ate - de), k = Math.min(1, Math.max(0, (ate - y) / ponta)), w = largura * (1 - afina * u + barriga * Math.exp(-(((u - .78) / .14) ** 2))) * Math.max(.04, Math.pow(k, .65)); return { w, lean: -curva * u * u, h: espessura * (1 - .5 * u) * Math.max(.1, Math.pow(k, .4)) }; };
  const rows = ys.map(y => { const { w, lean, h } = at(y); return [y, w, w * costas, h, lean]; }), B = blade(rows), out = [[gem(rows), cor, 4]];
  const ch = ys.filter(y => y < ate - ponta * .9);
  if (sulco && ch.length > 1) out.push([B.paint(ch, y => B.ridge(y) - at(y).w * .16, y => B.ridge(y) + at(y).w * .16), sulco, 4]);
  if (fio) out.push([B.paint(ys, y => B.edge(y) - at(y).w * .30, y => B.edge(y)), fio, 4]);
  for (let i = 0; i < serra; i++) { const y = de + (ate - ponta - de) * (i + .5) / serra, x = B.back(y); out.push([new THREE.ConeGeometry(.006, .020, 4), cor, 4, T(0, y, x - .006, -2.0)]); }
  return out;
}
/** Grip between y = de (by the pommel) and ate (by the guard). enrolamento: 'fita' (rings), 'losango' (crossed cord), 'arame' (tight wire), '' plain. */
export function cabo({ de = -.15, ate = .045, raio = .0155, cor = '#15151d', enrolamento = 'fita', corFita = '#3a3c48', achatado = 1.15 } = {}) {
  const h = ate - de, mid = (ate + de) / 2, out = [[cyl(raio, raio * .93, h, 12), cor, 0, T(0, mid, 0, 0, 0, 0, [1, 1, achatado])]];
  const ring = (y, tilt, r) => [new THREE.TorusGeometry(raio * 1.02, r, 5, 14), corFita, 5, T(0, y, 0, Math.PI / 2 + tilt, 0, 0, [1, achatado, 1])];
  if (enrolamento === 'fita') for (let i = 0, n = Math.round(h / .03); i < n; i++) out.push(ring(de + h * (i + .5) / n, .38, .0030));
  if (enrolamento === 'losango') for (let i = 0, n = Math.round(h / .034); i < n; i++) for (const s of [.42, -.42]) out.push(ring(de + h * (i + .5) / n, s, .0026));
  if (enrolamento === 'arame') for (let i = 0, n = Math.round(h / .0075); i < n; i++) out.push(ring(de + h * (i + .5) / n, .12, .0013));
  return out;
}
/** Guard at height y. tipo: 'disco' (round tsuba), 'cruz' (bar with end knobs), 'asas' (two wings curling to the point), 'copo' (cup). */
export function guarda({ tipo = 'cruz', y = .055, largura = .085, cor = METAL.prata, detalhe = METAL.ouro } = {}) {
  if (tipo === 'disco') return [[cyl(largura * .55, largura * .55, .010, 24), cor, 4, T(0, y, 0)], [new THREE.TorusGeometry(largura * .55, .0028, 5, 28), detalhe, 4, T(0, y, 0, Math.PI / 2)], [new THREE.TorusGeometry(largura * .28, .0022, 5, 20), detalhe, 4, T(0, y + .006, 0, Math.PI / 2)]];
  if (tipo === 'copo') return [[lathe([[.002, 0], [largura * .5, .014], [largura * .62, .040], [largura * .58, .046]]), cor, 4, T(0, y - .012, 0)], [new THREE.TorusGeometry(largura * .6, .0026, 5, 24), detalhe, 4, T(0, y + .032, 0, Math.PI / 2)]];
  if (tipo === 'asas') return [[new THREE.BoxGeometry(.020, .022, .040), cor, 4, T(0, y, 0)], ...[-1, 1].flatMap(s => [[bar([[0, y, 0], [0, y + .006, s * largura * .55], [0, y + .030, s * largura * .90], [0, y + .062, s * largura * .78]], .0065, 16), cor, 4], ...[0, 1, 2].map(i => [new THREE.ConeGeometry(.0055, .030 - i * .005, 4), detalhe, 4, T(0, y - .006 + i * .008, s * (largura * (.35 + i * .2)), s * (2.1 - i * .3))])])];
  return [[new THREE.BoxGeometry(.026, .020, largura * 1.6), cor, 4, T(0, y, 0)], ...[-1, 1].map(s => [new THREE.SphereGeometry(.012, 10, 8), detalhe, 4, T(0, y, s * largura * .8)]), [new THREE.BoxGeometry(.030, .030, .028), detalhe, 4, T(0, y, 0)]];
}
/** Pommel under the grip. tipo: 'bola', 'capa' (cap), 'anel', 'joia'. */
export function pomo({ tipo = 'capa', y = -.165, raio = .019, cor = METAL.prata, joia = '#e02434' } = {}) {
  const cap = [cyl(raio * .92, raio * 1.05, .020, 14), cor, 4, T(0, y + .006, 0)];
  if (tipo === 'bola') return [cap, [new THREE.SphereGeometry(raio, 14, 10), cor, 4, T(0, y - .010, 0)]];
  if (tipo === 'anel') return [cap, [new THREE.TorusGeometry(raio * 1.1, raio * .28, 6, 18), cor, 4, T(0, y - .022, 0, 0, Math.PI / 2)]];
  if (tipo === 'joia') return [cap, [new THREE.OctahedronGeometry(raio), joia, 7, T(0, y - .018, 0, 0, Math.PI / 4)], ...[0, 1, 2, 3].map(i => [new THREE.ConeGeometry(.004, .022, 4), cor, 4, T(Math.sin(i * 1.571) * raio * .8, y - .012, Math.cos(i * 1.571) * raio * .8, Math.PI)])];
  return [cap, [new THREE.SphereGeometry(raio, 12, 8), cor, 4, T(0, y - .004, 0, 0, 0, 0, [1, .55, 1])]];
}
/** round heads along points [[x,y,z],...] */
export const rebites = (pontos, { raio = .0038, cor = METAL.ouro } = {}) => pontos.map(([x, y, z]) => [new THREE.SphereGeometry(raio, 7, 5), cor, 4, T(x, y, z)]);
/** a gem set into both faces at height y */
export const joia = ({ y = .055, raio = .009, x = .016, z = 0, cor = '#39c0ff' } = {}) => [-1, 1].flatMap(s => [[new THREE.OctahedronGeometry(raio), cor, 7, T(s * x, y, z, 0, 0, 0, [.5, 1.15, 1])], [new THREE.TorusGeometry(raio * 1.1, .0018, 4, 10), METAL.ouro, 4, T(s * x, y, z, 0, Math.PI / 2)]]);
/** links hanging from one point to another, sagging by `folga` */
export function corrente(a, b, { elos = 12, raio = .009, folga = .03, cor = ACO.medio } = {}) {
  return Array.from({ length: elos }, (_, i) => { const t = (i + .5) / elos; return [new THREE.TorusGeometry(raio, raio * .25, 4, 8), cor, 4, T(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * folga, lerp(a[2], b[2], t), 0, i % 2 ? Math.PI / 2 : 0, .2)]; });
}
/** round shaft for spears, hafts and staves */
export const haste = ({ de = -.5, ate = 1.0, raio = .0155, cor = '#3b2b28', aneis = [], corAnel = METAL.ferro } = {}) => [[cyl(raio, raio, ate - de, 10), cor, 0, T(0, (ate + de) / 2, 0)], ...aneis.map(y => [new THREE.TorusGeometry(raio * 1.08, .0045, 5, 12), corAnel, 4, T(0, y, 0, Math.PI / 2)])];

/** Joins the parts. corte: [y0, y1], the stretch that hits and leaves the trail. The solid the arms respect comes from the parts' own size. */
export function montar(partes, { corte, raio = .016, punho = .0165 } = {}) {
  const geo = build(partes.flat()), bb = (geo.computeBoundingBox(), geo.boundingBox);
  return { w: { y0: corte?.[0] ?? .14, y1: corte?.[1] ?? +bb.max.y.toFixed(3) }, hold: { lo: +bb.min.y.toFixed(3), hi: +bb.max.y.toFixed(3), r: raio, handle: punho }, geo };
}
