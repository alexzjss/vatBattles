// I05, Harry's wire throwers, fed by blood: a leather bracer of about 1912 with brass fittings, the spool of dark wire open on top,
// a nozzle by the wrist, a little glass vial of blood that feeds it, and the key under the palm. Worn space: wrist at the origin, +y to the fingers, +z the back of the hand.
import * as THREE from 'three'; import { build, Vestido, T, cyl, box, ball, torus, bar } from './kit.js'; import { Fio } from './fio.js'; import { V } from '../../core/math.js';

const L = '#5a3a24', L2 = '#3b2517', B = '#b38f4c', B2 = '#dcbc74', S = '#9aa0aa', W = '#3c424e', R = '#b0121c', K = '#1b1a1f';
export function lancador() {
  const list = [
    [new THREE.CylinderGeometry(.047, .058, .150, 14, 1, true), L, 0, T(0, -.095, 0)], ...[-.168, -.022].map((y, i) => [torus(i ? .048 : .058, .0058, 5, 22), L2, 0, T(0, y, 0, Math.PI / 2)]),
    // two straps with buckles under the arm
    ...[-.135, -.062].flatMap(y => [[torus(.056, .0062, 4, 22), L2, 0, T(0, y, 0, Math.PI / 2, 0, 0, [1, 1, 1.3])], [box(.024, .022, .006), B, 4, T(0, y, -.061)], [box(.012, .012, .008), K, 4, T(0, y, -.062)]]),
    // the brass cradle and the spool, its wire wound tight
    [box(.050, .104, .008), B, 4, T(0, -.095, .057, .075)],
    ...[-1, 1].flatMap(s => [[cyl(.030, .030, .006, 18), B2, 4, T(s * .024, -.098, .082, 0, 0, Math.PI / 2)], [cyl(.0065, .0065, .012, 8), S, 4, T(s * .031, -.098, .082, 0, 0, Math.PI / 2)], [box(.006, .030, .040), B, 4, T(s * .030, -.098, .067)]]),
    ...Array.from({ length: 9 }, (_, i) => [torus(.0185, .0030, 5, 18), W, 4, T(-.018 + i * .0045, -.098, .082, 0, Math.PI / 2)]),
    // the nozzle at the wrist and the wire that runs to it
    [cyl(.0100, .0130, .042, 10), B, 4, T(0, -.012, .060)], [cyl(.0062, .0085, .024, 8), S, 4, T(0, .018, .060)], [bar([[0, -.082, .099], [0, -.050, .086], [0, -.028, .066]], .0022, 10, 4), W, 4],
    // the vial of blood and its brass tube
    [cyl(.0105, .0105, .056, 10), R, 7, T(-.044, -.092, .040)], ...[-.124, -.060].map(y => [cyl(.0130, .0130, .012, 10), B, 4, T(-.044, y, .040)]), [bar([[-.044, -.054, .040], [-.034, -.030, .058], [-.010, -.012, .066]], .0030, 10, 4), B, 4],
    // the trigger: a thin brass tongue into the palm
    [bar([[0, -.022, -.047], [0, .016, -.046], [0, .045, -.034]], .0032, 10, 4), B, 4], [box(.022, .016, .005), B2, 4, T(0, .048, -.032, .5)],
    ...[-1, 1].flatMap(s => [-.150, -.110, -.045].map(y => [ball(.0040, 6, 4), B2, 4, T(s * .0535, y, .010)])),
  ];
  const p = new Vestido(build(list), { alvo: null, on: 0, taut: 0, fio: null });
  /** throw the wire at a point of the world (give the scene the first time); puxar() once it bears weight; recolher() takes it back */
  p.disparar = (scene, alvo) => { p.alvo = (alvo?.isVector3 ? alvo : V(2.2, 2.6, .8)).clone(); p.on = 1; p.taut = 0; if (scene && !p.fio) p.fio = new Fio(scene, 'metal'); return p; };
  p.puxar = () => { p.taut = 1; return p; };
  p.recolher = () => { p.on = 0; return p; };
  /** where the wire leaves it, in the world */
  p.boca = (out = V()) => { p.group.updateMatrixWorld(); return p.body.localToWorld(out.set(0, .030, .060)); };
  p.tick = dt => { if (p.fio) p.fio.update(dt, p.boca(), p.alvo, p.on, p.taut); };
  const end = p.dispose.bind(p); p.dispose = () => { p.fio?.dispose(); end(); };
  return p;
}
/** Harry wears one on each arm: { R, L } with the same calls, the side first */
export function lancadores() {
  const R = lancador(), L = lancador(), both = { R, L };
  return { R, L, vestir(fig) { fig.steel?.(false); R.vestir(fig, 'R'); L.vestir(fig, 'L'); return this; }, disparar(scene, lado, alvo) { both[lado].disparar(scene, alvo); return this; }, puxar(lado) { both[lado].puxar(); return this; }, recolher(lado) { for (const k of lado ? [lado] : ['R', 'L']) both[k].recolher(); return this; }, addTo(scene) { scene.add(R.group, L.group); return this; }, update(dt) { R.update(dt); L.update(dt); }, dispose() { R.dispose(); L.dispose(); } };
}
