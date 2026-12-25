// I08, the chrysolite amulet: a yellow-green drop held by three claws of silver inside an open crescent, spurs of ice grown down from it, on a chain.
// It pushes water away, and turns it to ice. Item space: the stone's middle at the origin, +y up, +z its face.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar } from './kit.js'; import { Gelo, Poeira, Halo } from './efeitos.js'; import { V, damp } from '../../core/math.js';

const AG = '#c3cbd6', AG2 = '#8d96a4', G = '#9cc422', G2 = '#d8f060', ICE = '#cfeeff';
export function amuleto() {
  const n = 8, ring = (w, h, y, z) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return [s * w * (c > 0 ? 1 - c * c * .65 : 1), y + c * h * (c > 0 ? 1.45 : 1), z]; });
  const stone = () => { const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c); for (const z of [1, -1]) { const t = ring(.0095, .0115, -.004, z * .0105), g = ring(.0190, .0210, -.004, 0); for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = z > 0 ? [[t[i], g[i], g[j]], [t[i], g[j], t[j]], [[0, -.004, .0118], t[i], t[j]]] : [[t[i], g[j], g[i]], [t[i], t[j], g[j]], [[0, -.004, -.0118], t[j], t[i]]]; for (const f of q) tri(...f); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const crescent = Array.from({ length: 27 }, (_, i) => { const a = -2.62 + i / 26 * 5.24; return [Math.sin(a) * .040, -Math.cos(a) * .040 - .004, 0]; });
  const tube = (pts, r, col, mat = 4, seg = pts.length * 3) => [bar(pts, r, seg, 5), col, mat];
  const chain = [-1, 1].flatMap(s => Array.from({ length: 11 }, (_, i) => { const u = i / 10, x = s * (.022 + .030 * u + .012 * Math.sin(u * 3)), y = .030 + u * .118; return [torus(.0068, .0015, 4, 10), AG2, 4, T(x, y, -.002 - u * .008, 0, i % 2 ? 1.35 : 0, -s * (.35 + u * .15), [.8, 1.25, 1])]; }));
  const list = [
    [stone(), G, 4], [ball(.006, 8, 6), G2, 7, T(-.003, .001, .0075, 0, 0, 0, [.8, 1.3, .3])],
    tube(crescent, .0058, AG), tube(crescent.map(([x, y]) => [x * 1.11, (y + .004) * 1.11 - .004, 0]).slice(3, -3), .0022, AG2),
    ...[-1, 1].map(s => [ball(.0075, 8, 6), AG, 4, T(s * .020, .0307, 0)]),
    // the claws that hold the stone
    ...[0, 2.25, -2.25].map(a => tube([[Math.sin(a) * .040, -Math.cos(a) * .040 - .004, 0], [Math.sin(a) * .024, -Math.cos(a) * .026 - .004, .004], [Math.sin(a) * .015, -Math.cos(a) * .017 - .004, .011]], .0026, AG, 4, 8)),
    // ice grown down off the lower rim
    ...[[-.038, -.024, .022], [-.022, -.042, .034], [-.006, -.050, .024], [.012, -.047, .042], [.029, -.034, .020], [.040, -.018, .028]].map(([x, y, l]) => [new THREE.ConeGeometry(.0055, l, 5), ICE, 4, T(x, y - l / 2 + .004, 0, Math.PI, 0, 0)]),
    ...chain,
  ];
  const p = new Peca(build(list), { w: { y0: -.09, y1: .15 }, on: 0, gelo: null });
  /** it wakes where it is: water (or floor) at `at` freezes over. Give it the scene */
  p.gelar = (scene, fig) => { p.on = 1; if (scene) { const at = p.hand ? p.hand.fig.rig.pos.clone().setY(0) : V(p.group.position.x, 0, p.group.position.z); p.gelo ||= new Gelo(scene, at, { radius: 1.3, n: 46 }); p.halo ||= new Halo(scene, '#8fd0ff'); p.fx ||= new Poeira(scene, { color: '#d8f2ff', n: 50, radius: .3, rise: -.2, size: 12 }); } return p; };
  p.tick = dt => {
    if (p.gelo) p.gelo.update(dt);
    if (p.halo) { p.group.updateMatrixWorld(); const at = p.body.getWorldPosition(V()); p.halo.set(at, .14 * (1 + .1 * Math.sin(p.t * 5)), p.on * .4); p.fx.update(dt, at, p.on); }
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.gelo?.dispose(); p.halo?.dispose(); p.fx?.dispose(); end(); };
  return p;
}
