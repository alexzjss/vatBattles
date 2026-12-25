// I07, the amulet of Atlas: a medallion of amber in an iron ring, a man on one knee holding the globe, an iron chain. Origin at the centre of the stone, face +z.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar } from './kit.js'; import { V } from '../../core/math.js';

const A = '#c67a14', A2 = '#f0a52c', I = '#3d3b42', I2 = '#24232a';
/** a limb between two points */
const limb = (a, b, r0, r1 = r0) => { const d = V(...b).sub(V(...a)), g = new THREE.CylinderGeometry(r1, r0, d.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate(...V(...a).addScaledVector(d, .5).toArray()); return [g, I2, 4]; };

export function amuleto() {
  const R = .046, z = .0105;
  const stone = build([
    [cyl(R, R, .012, 28), A, 5, T(0, 0, 0, Math.PI / 2)], [ball(R * .94, 28, 14), A, 5, T(0, 0, .002, 0, 0, 0, [1, 1, .17])], [new THREE.CircleGeometry(.024, 24), A2, 7, T(0, -.001, .0099)],
    // the iron ring, studded, and the eye for the chain
    [torus(R + .002, .0062, 8, 40), I, 4], [torus(R - .0065, .0016, 5, 40), I, 4, T(0, 0, .0085)], ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [ball(.0032, 7, 5), I2, 4, T(Math.sin(a) * (R + .002), Math.cos(a) * (R + .002), .0064)]; }),
    [torus(.0095, .0030, 6, 18), I, 4, T(0, R + .014, 0)], [box(.010, .010, .008), I, 4, T(0, R + .006, 0)],
    // Atlas: the globe with its two hoops on his shoulders, arms up round it, one knee down
    [ball(.0145, 16, 12), I, 4, T(0, .0175, z, 0, 0, 0, [1, 1, .45])], [torus(.0150, .0010, 4, 24), I2, 4, T(0, .0175, z + .0035)], [torus(.0150, .0009, 4, 24), I2, 4, T(0, .0175, z + .0042, 1.15, 0, .35)],
    [ball(.0052, 10, 8), I2, 4, T(.001, .0015, z + .004)], limb([0, -.0045, z + .002], [0, -.019, z + .001], .0055, .0072),
    ...[-1, 1].flatMap(s => [limb([s * .0065, -.0045, z + .002], [s * .0175, .0000, z + .002], .0030, .0026), limb([s * .0175, .0000, z + .002], [s * .0135, .0125, z + .003], .0026, .0020)]),
    limb([-.003, -.019, z], [-.016, -.024, z + .002], .0040, .0032), limb([-.016, -.024, z + .002], [-.014, -.036, z], .0032, .0026), limb([.003, -.019, z], [.009, -.033, z + .001], .0040, .0032), limb([.009, -.033, z + .001], [.021, -.034, z], .0030, .0025),
    [box(.046, .003, .002), I2, 4, T(.002, -.0380, z - .001)],
  ]);
  // the chain: links turned one across the other, in a loop that hangs from the eye
  const top = R + .020, links = [], N = 46, path = new THREE.CatmullRomCurve3([[0, top, 0], [.040, top + .040, -.004], [.052, top + .110, -.008], [.028, top + .160, -.010], [0, top + .172, -.010], [-.028, top + .160, -.010], [-.052, top + .110, -.008], [-.040, top + .040, -.004]].map(p => V(...p)), true);
  for (let i = 0; i < N; i++) { const u = i / N, q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), path.getTangentAt(u)); if (i % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)); links.push([torus(.0052, .0014, 4, 10), I, 4, new THREE.Matrix4().compose(path.getPointAt(u), q, V(.75, 1.35, 1))]); }
  const p = new Peca(stone, { w: { y0: -R, y1: R + .19 } }); p.chain = p.add(build(links)); return p;
}
