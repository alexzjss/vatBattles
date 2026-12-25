// I08, Harry's catalyst: a hand-sized cylinder of metal, rings that turn, a core of light. Thrown or set down, it raises a bright aura (efeitos.js). Origin at its middle, axis +y.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus } from './kit.js'; import { Aura } from './efeitos.js'; import { damp, V } from '../../core/math.js';

const S = '#868d9a', K = '#33353e', B = '#b79a58', L = '#fff4d0', C = '#ffe9a6';
export function catalisador() {
  const cap = s => [[cyl(.030, .030, .022, 14), S, 4, T(0, s * .062, 0)], [cyl(s > 0 ? .020 : .030, s > 0 ? .030 : .020, .012, 14), K, 4, T(0, s * .078, 0)], [torus(.0308, .0028, 5, 24), B, 4, T(0, s * .052, 0, Math.PI / 2)], [cyl(.010, .010, .008, 10), B, 4, T(0, s * .087, 0)], [cyl(.016, .022, .016, 10), K, 4, T(0, s * .044, 0)],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return [box(.005, .016, .003), K, 4, T(Math.sin(a) * .0302, s * .064, Math.cos(a) * .0302, 0, a)]; })];
  const p = new Peca(build([...cap(1), ...cap(-1), ...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3; return [cyl(.0034, .0034, .106, 6), S, 4, T(Math.sin(a) * .025, 0, Math.cos(a) * .025)]; })]), { w: { y0: -.09, y1: .09 }, hold: { lo: -.09, hi: .09, r: .031, handle: .022 }, on: 0, k: 0, aura: null });
  const core = p.add(build([[new THREE.OctahedronGeometry(.0165, 1), L, 7, T(0, 0, 0, 0, 0, 0, [1, 1.9, 1])], ...[-1, 1].map(s => [ball(.0055), C, 7, T(0, s * .034, 0)])]));
  const rings = [.047, .041, .036].map((R, i) => p.add(build([[torus(R, .0030, 6, 36), i === 1 ? B : S, 4], ...[0, 1, 2, 3].map(j => { const a = j * Math.PI / 2; return [new THREE.OctahedronGeometry(.0052), i === 1 ? C : B, i === 1 ? 7 : 4, T(Math.cos(a) * R, Math.sin(a) * R, 0)]; })])));
  let spin = 0;
  /** wake it: the rings turn faster, and with a scene the aura rises where it is (or at `at`) */
  p.ativar = (scene, at) => { p.on = 1; if (scene) { p.aura ||= new Aura(scene); p.auraAt = at?.clone() || null; } return p; };
  p.apagar = () => { p.on = 0; return p; };
  p.tick = dt => {
    p.k = damp(p.k, p.on, 3, dt); spin += dt * (.7 + p.k * 9); rings[0].rotation.set(Math.PI / 2 + Math.sin(spin * .5) * .5, spin * .8, 0); rings[1].rotation.set(spin, .6, spin * .3); rings[2].rotation.set(.4, -spin * 1.3, spin * .7); core.rotation.y = -spin; core.scale.setScalar(1 + p.k * (.18 + .08 * Math.sin(p.t * 9)));
    if (p.aura) { p.group.updateMatrixWorld(); p.aura.update(dt, p.auraAt || p.body.getWorldPosition(V()).setY(0), p.on); }
  };
  p.tick(0); const end = p.dispose.bind(p); p.dispose = () => { p.aura?.dispose(); end(); };
  return p;
}
