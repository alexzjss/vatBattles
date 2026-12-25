// I01, the Colt: an old percussion revolver with a very long octagonal barrel. The "third key". Original model: blued and bare steel, walnut, brass.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar, plate } from './kit.js';

export function colt() {
  const S = '#8d939e', K = '#3a3d47', D = '#1c1d22', B = '#b08d46', B2 = '#d8b86a', W = '#6a3b22', W2 = '#4a2716';
  const BORE = -.074, CZ = -.060, along = (r0, r1, h, y, z, c, m = 4, n = 8) => [cyl(r0, r1, h, n), c, m, T(0, y, z, 0, Math.PI / n)];
  const list = [
    // the grip: one curved piece of walnut with a brass strap round it
    [plate([[-.052, .012], [-.022, .016], [.004, .002], [.030, -.022], [.058, -.040], [.078, -.050], [.072, -.078], [.046, -.076], [.012, -.052], [-.022, -.038], [-.050, -.028]], .0135, .006), W, 0],
    [bar([[0, .016, -.022], [0, .004, .004], [0, -.022, .030], [0, -.042, .060], [0, -.050, .079], [0, -.064, .077], [0, -.080, .072], [0, -.078, .046], [0, -.054, .012], [0, -.038, -.022], [0, -.028, -.052]], .0042, 40), B, 4],
    ...[-1, 1].map(s => [ball(.0042), B2, 4, T(s * .0165, -.036, .026)]),
    // frame, recoil shield and side plate
    [box(.026, .050, .044), K, 4, T(0, .030, -.046)], [box(.030, .010, .056), K, 4, T(0, .052, -.056)], [cyl(.031, .031, .010, 14), K, 4, T(0, .050, CZ)],
    ...[-1, 1].flatMap(s => [[ball(.0032, 8, 6), D, 4, T(s * .0138, .018, -.038)], [ball(.0032, 8, 6), D, 4, T(s * .0138, .040, -.030)]]),
    // the cylinder: six flutes, the engraving as two bands and a chain of lozenges, chambers on its face, percussion nipples behind
    [cyl(.0285, .0285, .074, 18), S, 4, T(0, .093, CZ)], ...[.068, .118].map(y => [torus(.0286, .0017, 5, 24), B, 4, T(0, y, CZ, Math.PI / 2)]),
    ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + Math.PI / 6, x = Math.sin(a), z = Math.cos(a); return [
      [box(.010, .034, .0022), K, 4, T(x * .0282, .108, CZ + z * .0282, 0, a)],
      [new THREE.OctahedronGeometry(.0058), B, 4, T(x * .0285, .082, CZ + z * .0285, 0, a, 0, [1, 1.5, .22])],
      [cyl(.0066, .0066, .003, 8), D, 0, T(x * .018, .1312, CZ + z * .018)], [cyl(.0030, .0040, .010, 6), D, 4, T(x * .018, .052, CZ + z * .018)],
    ]; }).flat(),
    // the barrel: octagonal, stepped at the breech, with the wedge through it
    along(.0150, .0170, .040, .150, BORE + .004, K), along(.0108, .0125, .250, .292, BORE, K), along(.0122, .0122, .012, .418, BORE, S), [cyl(.0062, .0062, .004, 10), '#08080a', 0, T(0, .4248, BORE)],
    [box(.020, .042, .030), K, 4, T(0, .150, -.054)], [box(.040, .010, .008), S, 4, T(0, .152, -.050)],
    [box(.0035, .190, .0022), B, 4, T(0, .275, BORE - .0118)], // the brass line along the top flat
    [box(.0032, .016, .012), B2, 4, T(0, .405, BORE - .016)], [box(.014, .006, .008), D, 4, T(0, .136, BORE - .016)],
    // loading lever under the barrel, its catch and the plunger
    [bar([[0, .146, -.036], [0, .200, -.046], [0, .300, -.051], [0, .350, -.054]], .0048, 20), K, 4], [cyl(.0068, .0068, .050, 8), S, 4, T(0, .172, -.046)], [box(.012, .018, .024), K, 4, T(0, .352, -.060)], [ball(.0052), S, 4, T(0, .150, -.035)],
    // hammer cocked back, its spur, and the trigger in a squared brass guard
    [plate([[-.072, .006], [-.096, -.006], [-.108, -.030], [-.099, -.034], [-.090, -.016], [-.066, -.014], [-.060, .008]], .0045, .002), S, 4],
    [bar([[0, .010, -.026], [0, .014, .006], [0, .026, .014], [0, .062, .010], [0, .070, -.006], [0, .070, -.028]], .0045, 24), B, 4], [bar([[0, .036, -.026], [0, .030, -.010], [0, .036, .002]], .0030, 8), D, 4],
  ];
  return new Peca(build(list), { gun: 1, hip: 1, w: { y0: .15, y1: .42, z: BORE }, hold: { lo: -.04, hi: .42, r: .018, handle: .016 }, muzzle: new THREE.Vector3(0, .43, BORE) });
}
