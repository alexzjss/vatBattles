// I02 and I03, one book: the emerald grimoire of Thomas, which is Salazar's. Dark green leather, a serpent of metal on the cover, silver corners,
// "H. 13" inside. It floats, opens by itself and draws red energy in (efeitos.js). Origin at its centre, cover +z, spine -x, head +y.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar, loft, solid } from './kit.js'; import { Fios } from './efeitos.js'; import { V, clamp, damp } from '../../core/math.js';

const L = '#1d6347', L2 = '#0f3a2b', PG = '#e4d6b0', EDGE = '#b59f72', SV = '#8d939c', SV2 = '#666d78', INK = '#3a2a20', RED = '#ff3a2a';
const W = .200, H = .280, D = .024, C = .006; // D: half the block of pages, C: a cover
/** lines of writing on a page: words as short dark strokes. z: the face, x0..x1: the margins */
const writing = (z, x0, x1, seed) => { const out = []; let k = seed; const r = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let y = H / 2 - .040; y > -H / 2 + .030; y -= .0155) { let x = x0; while (x < x1 - .012) { const l = .006 + r() * .020; out.push([box(Math.min(l, x1 - x), .0038, .0006), INK, 0, T(x + Math.min(l, x1 - x) / 2, y, z)]); x += l + .006; } } return out; };

/** the serpent of the cover: an S of silver, thick in the middle, head up and turned, red eyes */
function serpent(z) {
  const path = new THREE.CatmullRomCurve3([[-.010, -.098], [.038, -.086], [.050, -.052], [.012, -.030], [-.040, -.012], [-.046, .022], [-.012, .040], [.036, .048], [.044, .078], [.016, .098], [-.012, .094]].map(([x, y]) => V(x, y, z)));
  const out = [], n = 64; for (let i = 0; i < n; i++) { const a = path.getPointAt(i / n), b = path.getPointAt((i + 1.25) / (n + .25)), u = i / n, r = .0022 + .0078 * Math.sin(Math.PI * Math.min(1, u * .9 + .02)) ** .7, d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length() * 1.15, 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a.lerp(b, .5).toArray()); g.scale(1, 1, 1); out.push([g, i % 4 < 2 ? SV : SV2, 0]); if (i % 3 === 0 && i > 4 && i < n - 6) { const t = new THREE.TorusGeometry(r * .98, .0011, 4, 10); t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d)); t.translate(...path.getPointAt(u).toArray()); out.push([t, '#343b46', 4]); } } // scales
  out.push([ball(.012, 10, 8), SV, 0, T(-.020, .092, z, 0, 0, .25, [1.35, .85, .75])], ...[-1, 1].map(s => [ball(.0024, 6, 5), RED, 7, T(-.024, .092 + s * .0055, z + .0078)]), [bar([[-.034, .090, z], [-.046, .088, z]], .0012, 4), RED, 5], ...[-1, 1].map(s => [bar([[-.046, .088, z], [-.054, .088 + s * .006, z]], .0009, 4), RED, 5]));
  return out;
}
/** a cover as seen closed at height z (its outer face at z + C/2*out) */
const cover = (z, out, front) => [
  [box(W + .008, H + .012, C), L, 0, T(0, 0, z)],
  // a tooled frame and silver corners
  ...[-1, 1].flatMap(s => [[box(W - .040, .0032, .0016), L2, 0, T(0, s * (H / 2 - .020), z + out * C / 2)], [box(.0032, H - .040, .0016), L2, 0, T(s * (W / 2 - .020), 0, z + out * C / 2)]]),
  ...[-1, 1].flatMap(sx => [-1, 1].flatMap(sy => { const x = sx * (W / 2 + .004), y = sy * (H / 2 + .006), tri = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-sx * .044, 0), new THREE.Vector2(0, -sy * .044)]), { depth: C + .0035, bevelEnabled: false }); tri.deleteAttribute('uv'); if (sx * sy < 0) { const p = tri.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let q = 0; q < 3; q++) { const t = p[i + 3 + q]; p[i + 3 + q] = p[i + 6 + q]; p[i + 6 + q] = t; } } tri.computeVertexNormals(); tri.translate(x, y, z - (C + .0035) / 2); return [[tri, SV2, 4], [ball(.0042, 8, 6), SV, 4, T(x - sx * .012, y - sy * .012, z + out * (C / 2 + .002))]]; })),
  ...(front ? serpent(z + out * (C / 2 + .004)) : []),
];

export function livro() {
  const zf = D + C / 2;
  // right side: back cover, the lower half of the pages and the spine
  const back = build([
    ...cover(-zf, -1, false), [box(W - .006, H - .006, D), PG, 0, T(-.001, 0, -D / 2)], ...[0, 1, 2, 3].map(i => [box(W - .004, H - .004, .0006), EDGE, 0, T(-.001, 0, -D + .004 + i * .005)]),
    ...writing(.0004, -W / 2 + .018, W / 2 - .016, 7),
  ]);
  // left side, built closed, turning on the spine
  const front = build([
    ...cover(zf, 1, true), [box(W - .006, H - .006, D), PG, 0, T(-.001, 0, D / 2)], ...[0, 1, 2, 3].map(i => [box(W - .004, H - .004, .0006), EDGE, 0, T(-.001, 0, D - .004 - i * .005)]),
    ...writing(-.0004, -W / 2 + .016, W / 2 - .018, 31),
    // "H. 13", at the foot of its first leaf
    ...[[-.006, 0, .003, .022], [.006, 0, .003, .022], [0, 0, .012, .003], [.016, -.009, .004, .004], [.030, 0, .003, .022], [.044, .0095, .012, .003], [.044, 0, .012, .003], [.044, -.0095, .012, .003], [.049, 0, .003, .022]].map(([x, y, w, h]) => [box(w, h, .0012), '#8a1a14', 0, T(.014 - x, -H / 2 + .022 + y, -.0008)]),
  ]);
  const p = new Peca(null, { w: { y0: -H / 2, y1: H / 2 }, size: [W, H, D * 2 + C * 2] });
  const hinge = new THREE.Group(), lid = new THREE.Group(); hinge.position.set(-W / 2, 0, 0); lid.position.set(W / 2, 0, 0); hinge.add(lid); p.add(back); p.add(front, lid); p.body.add(hinge);
  p.add(build([[cyl(D + C, D + C, H + .012, 10), L, 0, T(-W / 2 - .002, 0, 0, 0, 0, 0, [.42, 1, 1])], ...[-.09, -.045, .045, .09].map(y => [torus(D + C + .001, .0042, 5, 14), L2, 0, T(-W / 2 - .002, y, 0, Math.PI / 2, 0, 0, [.46, 1, 1])])]));
  // loose leaves that lift and turn while it is open
  const leaf = build([[box(W - .010, H - .012, .0008), PG, 0, T(W / 2 - .002, 0, 0)], ...writing(.0007, .014, W - .020, 97)]);
  const leaves = [0, 1, 2].map(() => { const g = new THREE.Group(); g.position.set(-W / 2 + .002, 0, .001); g.add(solid(leaf)); g.visible = false; p.body.add(g); return g; });
  Object.assign(p, { k: 0, want: 0, float: 0, floatWant: 0, pull: 0, fios: null });
  p.abrir = (k = 1) => { p.want = clamp(k); return p; };
  p.levitar = (on = true) => { p.floatWant = on ? 1 : 0; return p; };
  /** red energy from round about runs into its pages while on. scene: where the streams are drawn */
  p.absorver = (scene, on = true) => { if (on) { p.fios ||= new Fios(scene, { n: 22, halo: '#d4101c', core: '#ff9a7a', reach: 1.1, turns: .7 }); p.abrir(1).levitar(true); } p.pull = on ? 1 : 0; return p; };
  p.tick = dt => {
    p.k = damp(p.k, p.want, 3.6, dt); p.float = damp(p.float, p.floatWant, 2.5, dt); hinge.rotation.y = -p.k * 2.96; // the spine
    p.body.position.set(p.k * W / 2 * .96, p.float * (.10 + .018 * Math.sin(p.t * 1.9)), 0); p.body.rotation.set(-.34 * p.float, 0, .03 * p.float * Math.sin(p.t * 1.1));
    leaves.forEach((g, i) => { g.visible = p.k > .9; if (!g.visible) return; const u = (p.t * (p.pull ? 1.5 : .45) + i / 3) % 1; g.rotation.y = -2.9 * u * u * (3 - 2 * u); g.position.z = .002 + Math.sin(u * Math.PI) * .006; });
    if (p.fios) { p.group.updateMatrixWorld(); p.fios.update(dt, p.body.localToWorld(V(-W / 2 * p.k, 0, .02)), p.pull * clamp((p.k - .5) * 2)); }
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.fios?.dispose(); end(); };
  return p;
}
