// I06, Zack's incomplete map and the blue cube. The map: an old sheet with a corner torn away, rows of signs, a ring of the lands cut short by the tear,
// part of it written in an ink that shines blue. The cube: the faceted form of the reference in deep blue glass with a ringed dragon on its faces;
// laid on the floor it wakes, rises and gives off a red energy. Signs, coast and dragon are drawn here, stroke by stroke (no copied art).
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar } from './kit.js'; import { Fios, Poeira, Halo } from './efeitos.js'; import { V, damp, smooth, TAU } from '../../core/math.js'; import { lights } from '../../render/cel.js';

const PAPER = '#96866a', PAPER2 = '#6f604a', INK = '#2a1c14', BLUE = '#0848d8';
const W = .30, H = .38;
// the outline of the sheet, clockwise from the top left; the lower left corner is torn off in teeth
const EDGE = [[-.150, .188], [-.052, .192], [.048, .186], [.150, .190], [.146, .060], [.151, -.070], [.147, -.186], [.040, -.190], [-.030, -.184], [-.046, -.150], [-.062, -.158], [-.074, -.122], [-.096, -.130], [-.100, -.096], [-.126, -.090], [-.132, -.058], [-.152, -.050], [-.147, .070]];
/** the sheet bends a little: every stroke laid on it follows the same curve */
const bend = x => .016 * (x / (W / 2)) ** 2;
export function mapa() {
  const shape = new THREE.Shape(EDGE.map(p => new THREE.Vector2(...p))), sheet = new THREE.ExtrudeGeometry(shape, { depth: .0016, bevelEnabled: false });
  // cut fine so it can curve
  let g = sheet.index ? sheet.toNonIndexed() : sheet; const src = g.attributes.position, P = [];
  const split = (a, b, c, d) => { if (!d) { P.push(a, b, c); return; } const m = (u, v) => u.clone().add(v).multiplyScalar(.5), ab = m(a, b), bc = m(b, c), ca = m(c, a); split(a, ab, ca, d - 1); split(ab, b, bc, d - 1); split(ca, bc, c, d - 1); split(ab, bc, ca, d - 1); };
  for (let i = 0; i < src.count; i += 3) split(...[0, 1, 2].map(k => V().fromBufferAttribute(src, i + k)), 3);
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(v => [v.x, v.y, v.z + bend(v.x)]), 3)); g.computeVertexNormals();
  const list = [[g, PAPER, 0]];
  const line = (pts, col, mat, r = .0012) => list.push([bar(pts.map(([x, y]) => [x, y, .0022 + bend(x)]), r, Math.max(4, pts.length * 4), 3), col, mat]);
  // rows of signs: each a few strokes on a little grid, from a fixed seed
  let s = 7; const rnd = n => (s = (s * 137 + 91) % 1009) % n;
  const sign = (x, y, col, mat) => { const at = () => [x + (rnd(3) - 1) * .0062, y + (rnd(3) - 1) * .0085]; line([[x + (rnd(3) - 1) * .005, y + .009], [x + (rnd(3) - 1) * .005, y - .009]], col, mat, .0010); for (let i = 0; i < 2; i++) line([at(), at()], col, mat, .0010); };
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { if (rnd(9) === 0) continue; const lit = (row * 9 + i) % 7 === 2; sign(-.118 + i * .029, .156 - row * .033, lit ? BLUE : INK, lit ? 7 : 0); }
  // the ring of the world, broken off where the sheet is torn: five parts and a half moon in the middle
  const C = [.030, -.068], R = .094, arc = (r, a0, a1) => Array.from({ length: 17 }, (_, i) => { const a = a0 + (a1 - a0) * i / 16; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; });
  line(arc(R, -1.9, 3.55), INK, 0, .0016); line(arc(R * .84, -1.75, 3.45), INK, 0, .0010); line(arc(R * .36, 0, TAU), INK, 0);
  for (let i = 0; i < 5; i++) { const a = .35 + i * TAU / 5; if (i === 3) continue; line([[C[0] + Math.cos(a) * R * .36, C[1] + Math.sin(a) * R * .36], [C[0] + Math.cos(a) * R * .84, C[1] + Math.sin(a) * R * .84]], INK, 0); }
  for (let i = -3; i <= 3; i++) { const y = i * .0085, x = Math.sqrt(Math.max(0, (R * .30) ** 2 - y * y)); line([[C[0] + .002, C[1] + y], [C[0] + x, C[1] + y]], BLUE, 7, .0030); }
  for (const i of [0, 1, 2, 4]) { const a = .98 + i * TAU / 5; sign(C[0] + Math.cos(a) * R * .61, C[1] + Math.sin(a) * R * .61, BLUE, 7); }
  // a coast that runs off the torn edge, and marks along the right side
  line([[-.140, .028], [-.112, .046], [-.096, .030], [-.074, .042], [-.066, .016], [-.086, -.004], [-.072, -.030], [-.098, -.046], [-.104, -.082]], INK, 0, .0017); line([[-.120, .012], [-.108, .016], [-.110, .002], [-.120, .012]], BLUE, 7);
  for (const [x, y] of [[-.040, .046], [-.006, .050], [.030, .046], [.108, .042], [.128, -.168], [-.010, -.176]]) sign(x, y, INK, 0);
  // creases and stains
  line([[-.146, .098], [-.040, .092], [.060, .104], [.146, .096]], PAPER2, 0, .0009); line([[.004, .186], [.012, .070], [-.002, -.030]], PAPER2, 0, .0009);
  const p = new Peca(build(list), { w: { y0: -H / 2, y1: H / 2 } });
  return p;
}

/** the cube: a truncated cube (26 faces), ringed dragons on its four sides */
export function cubo() {
  const a = .046, b = .074, V3 = [];
  for (const [i, j, k] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const v = [0, 0, 0]; v[i] = x * b; v[j] = y * a; v[k] = z * a; V3.push(new THREE.Vector3(...v)); }
  const hull = polyhedron(V3);
  const face = m => { const at = (pts, r, col, mat, n = 24) => [bar(pts, r, n, 4).applyMatrix4(m), col, mat]; const ring = (R, r, col, mat) => [torus(R, r, 5, 32).translate(0, 0, b + .0012).applyMatrix4(m), col, mat];
    const dragon = Array.from({ length: 22 }, (_, i) => { const u = i / 21; return [Math.sin(u * Math.PI * 3.4) * .0150 * (1 - u * .35), .016 - u * .040, b + .0030]; });
    return [ring(.0340, .0026, '#b98d3a', 4), ring(.0285, .0012, '#e8c46a', 4), at(dragon.slice(0, 12), .0040, '#e8862a', 4, 32), at(dragon.slice(11), .0024, '#e8862a', 4, 32), [new THREE.ConeGeometry(.0085, .017, 5).rotateZ(1.9).translate(-.006, .021, b + .004).applyMatrix4(m), '#ffc060', 4], [new THREE.ConeGeometry(.004, .011, 4).rotateZ(2.4).translate(-.009, .015, b + .004).applyMatrix4(m), '#d8452a', 4], [ball(.0062, 8, 6).translate(.001, .019, b + .004).applyMatrix4(m), '#ffc060', 4], [ball(.0016, 6, 4).translate(-.001, .021, b + .0105).applyMatrix4(m), '#ff5a3a', 7],
      at([[.004, .022, b + .003], [.014, .030, b + .003]], .0012, '#e8c46a', 4, 4), at([[.000, .024, b + .003], [.003, .034, b + .003]], .0012, '#e8c46a', 4, 4), ...[5, 12].map(i => at([dragon[i], [dragon[i][0] + .010, dragon[i][1] - .006, b + .003]], .0014, '#e8c46a', 4, 4)), [ball(.0042, 8, 6).translate(-.012, -.026, b + .003).applyMatrix4(m), '#ff5a3a', 7]]; };
  const edges = new THREE.EdgesGeometry(hull, 10).attributes.position, rims = [];
  for (let i = 0; i < edges.count; i += 2) rims.push([bar([0, 1].map(k => V().fromBufferAttribute(edges, i + k).toArray()), .0011, 1, 3), '#4a7ab8', 4]);
  const list = [[hull, '#0b2050', 4], ...rims, ...[0, 1, 2, 3].flatMap(i => face(new THREE.Matrix4().makeRotationY(i * Math.PI / 2)))];
  const p = new Peca(build(list), { w: { y0: -b, y1: b }, on: 0, k: 0, up: 0, spin: 0 });
  /** laid down, it wakes: rises and pours out red energy. Give it the scene */
  p.abrir = scene => { p.on = 1; if (scene && !p.fios) { p.fios = new Fios(scene, { n: 26, halo: '#c81418', core: '#ffc0a8', reach: .75, turns: 1.3 }); p.halo = new Halo(scene, '#c0201c'); p.fx = new Poeira(scene, { color: '#ff7a5a', n: 70, radius: .42, rise: .3 }); } return p; };
  p.apagar = () => { p.on = 0; return p; };
  p.tick = dt => {
    p.k = damp(p.k, p.on, 1.6, dt); p.spin += dt * p.k * 1.7; const lift = smooth(0, 1, p.k);
    p.body.position.y = lift * (.34 + .02 * Math.sin(p.t * 2.4)); p.body.rotation.set(lift * .35, p.spin, lift * .18);
    if (!p.fios) return; p.group.updateMatrixWorld(); const at = p.body.getWorldPosition(V()), pulse = 1 + .1 * Math.sin(p.t * 8);
    p.fios.update(dt, at, p.k); p.halo.set(at, .30 * pulse, p.k * .55); p.fx.update(dt, at, p.k);
    if (p.k > .2 && (p.glow = (p.glow || 0) - dt) < 0) { p.glow = .12; lights.flash(at, '#ff3020', .9 * p.k, .3, 1); }
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.fios?.dispose(); p.halo?.dispose(); p.fx?.dispose(); end(); };
  return p;
}
/** convex hull of points that all lie on it (a small cube with cut corners): faces found by testing every plane */
function polyhedron(pts) {
  const P = [], seen = new Set(), n = pts.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const nor = pts[j].clone().sub(pts[i]).cross(pts[k].clone().sub(pts[i])); if (nor.lengthSq() < 1e-12) continue; nor.normalize(); if (nor.dot(pts[i]) < 0) nor.negate();
    const d = nor.dot(pts[i]); if (pts.some(p => nor.dot(p) > d + 1e-5)) continue; const key = [nor.x, nor.y, nor.z].map(v => Math.round(v * 100)).join(); if (seen.has(key)) continue; seen.add(key);
    const face = pts.filter(p => Math.abs(nor.dot(p) - d) < 1e-5), c = face.reduce((s, p) => s.add(p), V()).divideScalar(face.length), x = face[0].clone().sub(c).normalize(), y = nor.clone().cross(x);
    face.sort((a, b) => { const A = a.clone().sub(c), B = b.clone().sub(c); return Math.atan2(A.dot(y), A.dot(x)) - Math.atan2(B.dot(y), B.dot(x)); });
    for (let q = 1; q < face.length - 1; q++) P.push(face[0], face[q], face[q + 1]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(v => v.toArray()), 3)); g.computeVertexNormals(); return g;
}
