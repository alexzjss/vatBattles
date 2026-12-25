// I09, the Grisory Core: what looked like a torch in the middle of the cave. A sphere of cold blue light inside three broken rings of grey stone
// with veins of the same light, two curved shards of an old shell floating above and below, over a low round pedestal. About 1.2 m across.
// Item space: the floor under it at the origin; the heart floats at 1.25.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus } from './kit.js'; import { Esfera, Fios, Halo, Poeira } from './efeitos.js'; import { V, damp, rand } from '../../core/math.js'; import { lights } from '../../render/cel.js';

const P = '#54585e', P2 = '#383b41', P3 = '#6e7278', A = '#4fc8ff', H = 1.25;
/** a ring of cut blocks with gaps; veins of light on some */
function ringOf(R, n, gap, w, h, seed) {
  const list = [], arc = Math.PI * 2 / n;
  for (let i = 0; i < n; i++) {
    if ((i + seed) % gap === 0) continue; const a = i * arc, len = R * arc * (.82 + .12 * Math.sin(i * 7 + seed)), k = 1 + .18 * Math.sin(i * 3 + seed);
    const place = (g, col, mat, r = R, y = 0) => [g, col, mat, new THREE.Matrix4().makeRotationY(a).multiply(T(0, y, r))];
    list.push(place(box(len, h * k, w), i % 3 ? P : P2, 2), place(box(len * .62, h * k * .34, w * 1.14), P3, 2));
    if (i % 2) list.push(place(box(len * .74, .006, .006), A, 7, R + w / 2 + .002, h * .22), place(box(.006, h * .5, .006), A, 7, R + w * .58, -h * .12), place(box(len * .5, .006, .008), A, 7, R, h * k / 2 + .002));
  }
  return build(list);
}
/** a curved piece of the shell: part of a sphere with a ragged rim and a hole */
function shard(R, a0, a1, t0, t1) {
  const g = new THREE.SphereGeometry(R, 14, 7, a0, a1 - a0, t0, t1 - t0).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), lat = Math.acos(v.y / R), lon = Math.atan2(v.z, -v.x); if (lat > t1 - .08) { v.y += .045 * Math.sin(lon * 17) + .03 * Math.sin(lon * 7); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export function nucleo() {
  const base = build([
    [cyl(.52, .60, .14, 12), P2, 2, T(0, .07, 0)], [cyl(.42, .46, .08, 12), P, 2, T(0, .18, 0)], [torus(.34, .010, 4, 48), A, 7, T(0, .224, 0, Math.PI / 2)], [torus(.20, .007, 4, 40), A, 7, T(0, .224, 0, Math.PI / 2)],
    ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2; return [cyl(.030, .036, .05, 8), P3, 2, T(Math.sin(a) * .34, .24, Math.cos(a) * .34)]; }),
    ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2, b = (i + 2) / 5 * Math.PI * 2, x = Math.sin(a) * .34, z = Math.cos(a) * .34, X = Math.sin(b) * .34, Z = Math.cos(b) * .34; return [box(.010, .006, Math.hypot(X - x, Z - z)), A, 7, T((x + X) / 2, .222, (z + Z) / 2, 0, Math.atan2(X - x, Z - z))]; }),
  ]);
  const p = new Peca(base, { w: { y0: 0, y1: 2 }, k: 0, on: 0, spin: 0, broke: 0 });
  const heart = new THREE.Group(); heart.position.y = H; p.body.add(heart);
  const rings = [[.56, 22, 7, .075, .058, 1, [1.25, 0, .25]], [.44, 18, 5, .058, .046, 2, [.15, 0, -.55]], [.33, 14, 6, .046, .038, 3, [-.7, 0, .7]]].map(([R, n, gap, w, h, seed, rot], i) => { const g = new THREE.Group(); heart.add(g); const inner = new THREE.Group(); g.add(inner); g.rotation.set(...rot); p.add(ringOf(R, n, gap, w, h, seed), inner); return { g, inner, v: [.35, -.55, .9][i] }; });
  const shells = [[1, shard(.62, .3, 2.3, 0, .85)], [-1, shard(.60, 3.4, 5.0, 0, .62)]].map(([s, geo]) => { const g = new THREE.Group(); heart.add(g); const m = build([[geo.clone(), P, 2], [geo.clone().scale(.985, .985, .985), P2, 2], [torus(.62 * Math.sin(.45), .006, 4, 30, 1.6), A, 7, T(0, .62 * Math.cos(.45) + .003, 0, Math.PI / 2, 0, -.3 - (s < 0 ? 3.1 : 0))]]); if (s < 0) m.rotateZ(Math.PI); p.add(m, g); return { g, s }; });
  /** the heart: the sphere of light, only once it stands in a scene */
  p.acordar = scene => { if (!p.orb) { p.orb = new Esfera(scene); p.halo = new Halo(scene, '#3ab0ff'); p.fx = new Poeira(scene, { color: '#9fdcff', n: 60, radius: .85, rise: .1, speed: .2 }); p.fios = new Fios(scene, { n: 18, halo: '#1a78ff', core: '#d0ecff', reach: 1.5 }); } return p; };
  /** touched: the rings run wild, streams are drawn in (what comes next, the cave and the tower, belongs to the scene) */
  p.tocar = scene => { p.on = 1; if (scene) p.acordar(scene); return p; };
  p.tick = dt => {
    p.k = damp(p.k, p.on, 1.8, dt); p.spin += dt * (1 + p.k * 7);
    for (const r of rings) r.inner.rotation.y = p.spin * r.v; rings[1].g.rotation.x = .15 + Math.sin(p.spin * .3) * .25;
    heart.position.y = H + .03 * Math.sin(p.t * 1.3); for (const { g, s } of shells) { g.position.y = s * (.10 + .025 * Math.sin(p.t * 1.7 + s) + p.k * .22); g.rotation.y = p.t * .12 * s + p.spin * .04; }
    if (!p.orb) return; p.group.updateMatrixWorld(); const at = heart.getWorldPosition(V()), pulse = 1 + .05 * Math.sin(p.t * (3 + p.k * 12));
    p.halo.set(at, (.36 + p.k * .25) * pulse, .85); p.orb.set(at, .15 * pulse * (1 + p.k * .25), 1); p.orb.disc.visible = false; p.fx.update(dt, at, 1); p.fios.update(dt, at, p.k);
    if ((p.glow = (p.glow || 0) - dt) < 0) { p.glow = .12; lights.flash(at, '#3aa8ff', 1 + p.k * 2.4, .3, 2); }
  };
  p.tick(0); const end = p.dispose.bind(p); p.dispose = () => { p.orb?.dispose(); p.halo?.dispose(); p.fx?.dispose(); p.fios?.dispose(); end(); };
  return p;
}
