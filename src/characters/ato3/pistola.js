// I07, the pistol with the silver bullet: an old revolver of its own (not the Colt of Act II) with a long octagonal barrel, a walnut grip and the works
// open on the side. On the trigger, golden runes light along the barrel and the gears turn. Frame as colt.js: palm at the origin, +y to the muzzle, barrel towards -z.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar, plate, solid } from './kit.js'; import { Halo, Poeira } from './efeitos.js'; import { V, damp, clamp } from '../../core/math.js'; import { lights } from '../../render/cel.js';

const S = '#6a6e76', K = '#383b43', D = '#17181c', B = '#a8854a', B2 = '#d8b86a', W = '#5c3420', AG = '#dfe6ee', O = '#ffc23a';
const BORE = -.076, CZ = -.062;
/** a toothed wheel flat on the side of the frame, axis x */
const gear = (R, n, h) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, r = R * ((i % 4) < 2 ? 1 : .78); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } s.holes.push(new THREE.Path().absarc(0, 0, R * .28, 0, Math.PI * 2, true)); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -h / 2); g.deleteAttribute('uv'); return g.rotateY(Math.PI / 2); };
/** a silver bullet, standing: brass case, silver head. About 4 cm */
export function bala() { return new Peca(build([[cyl(.0075, .0075, .024, 12), B, 4, T(0, -.008, 0)], [torus(.0072, .0012, 4, 14), B2, 4, T(0, -.019, 0, Math.PI / 2)], [cyl(.0068, .0068, .006, 12), AG, 4, T(0, .007, 0)], [new THREE.SphereGeometry(.0068, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), AG, 4, T(0, .010, 0, 0, 0, 0, [1, 1.8, 1])], [torus(.0069, .0005, 3, 14), '#9fd0ff', 7, T(0, .006, 0, Math.PI / 2)]]), { w: { y0: -.02, y1: .022 } }); }

export function pistola() {
  const along = (r0, r1, h, y, z, c, m = 4, n = 8) => [cyl(r0, r1, h, n), c, m, T(0, y, z, 0, Math.PI / n)];
  const list = [
    // the grip: walnut, with a silver cross inlaid and a brass cap
    [plate([[-.052, .012], [-.022, .016], [.004, .000], [.034, -.026], [.064, -.046], [.086, -.054], [.078, -.084], [.050, -.082], [.016, -.056], [-.018, -.040], [-.050, -.028]], .0140, .006), W, 0],
    [bar([[0, -.055, .086], [0, -.070, .082], [0, -.088, .076]], .0070, 8), B, 4], ...[-1, 1].flatMap(s => [[box(.0016, .030, .0055), AG, 4, T(s * .0196, -.030, .026, .9)], [box(.0016, .0055, .022), AG, 4, T(s * .0196, -.026, .022, .9)]]),
    // frame, recoil shield
    [box(.026, .052, .046), K, 4, T(0, .030, -.047)], [box(.030, .010, .058), K, 4, T(0, .053, -.057)], [cyl(.032, .032, .010, 14), K, 4, T(0, .051, CZ)],
    // long octagonal barrel with its sights and a rib under it
    along(.0165, .0185, .040, .152, BORE + .004, K), along(.0112, .0132, .290, .315, BORE, S), along(.0132, .0132, .014, .462, BORE, K), [cyl(.0062, .0062, .004, 10), D, 0, T(0, .4695, BORE)],
    [box(.020, .044, .032), K, 4, T(0, .152, -.056)], [box(.006, .250, .010), K, 4, T(0, .300, BORE + .0155)], [box(.0032, .016, .014), B2, 4, T(0, .445, BORE - .018)], [box(.014, .006, .009), D, 4, T(0, .140, BORE - .019)],
    // hammer cocked, trigger and guard
    [plate([[-.072, .006], [-.098, -.008], [-.112, -.032], [-.100, -.037], [-.090, -.017], [-.066, -.014], [-.060, .008]], .0045, .002), S, 4],
    [bar([[0, .010, -.026], [0, .012, .008], [0, .030, .016], [0, .058, .012], [0, .070, -.006], [0, .070, -.028]], .0042, 24), B, 4], [bar([[0, .036, -.026], [0, .030, -.008], [0, .037, .004]], .0030, 8), D, 4],
  ];
  const p = new Peca(build(list), { gun: 1, hip: 1, w: { y0: .15, y1: .47, z: BORE }, hold: { lo: -.05, hi: .47, r: .019, handle: .016 }, muzzle: new THREE.Vector3(0, .475, BORE), k: 0, on: 0, spin: 0, shot: 9 });
  // the cylinder turns on the bore of the frame
  const drum = new THREE.Group(); drum.position.set(0, .095, CZ); p.body.add(drum);
  p.add(build([[cyl(.0295, .0295, .076, 6), S, 4], ...[-.026, .026].map(y => [torus(.0298, .0020, 5, 24), B, 4, T(0, y, 0, Math.PI / 2)]), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return [[cyl(.0070, .0070, .004, 8), D, 0, T(Math.sin(a) * .019, .039, Math.cos(a) * .019)], [box(.008, .030, .002), K, 4, T(Math.sin(a + .5236) * .0262, 0, Math.cos(a + .5236) * .0262, 0, a + .5236)]]; }).flat()]), drum);
  // the open works: two wheels on each side and their pins
  const wheels = [[.0185, 9, .030, -.046], [.0120, 7, .058, -.040], [.0095, 6, .012, -.034]].flatMap(([R, n, y, z], i) => [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * (.0165 + (i === 1 ? .0012 : 0)), y, z); p.body.add(g); p.add(build([[gear(R, n, .0042), i === 1 ? S : B2, 4], [cyl(.0032, .0032, .009, 8), D, 4, T(0, 0, 0, 0, 0, Math.PI / 2)]]), g); return { g, s, v: [1, -1.55, -2][i] }; }));
  // the runes, on the two sides of the barrel: dull until the trigger
  const runes = col => build([-1, 1].flatMap(s => [.195, .225, .255, .285, .315, .345, .375, .405].flatMap((y, i) => {
    const x = s * .0132, q = [[[-.005, -.008], [.005, .000], [-.005, .008]], [[0, -.010], [0, .010]], [[-.005, -.006], [.005, .006]], [[.005, -.008], [-.004, -.002], [.004, .008]], [[-.005, .006], [0, -.008], [.005, .006]]];
    return [q[i % 5], q[(i * 2 + 1) % 5]].map(pts => [bar(pts.map(([z, dy]) => [x, y + dy, BORE + z]), .00115, pts.length * 3, 3), col, 7]);
  })));
  const dull = p.add(runes('#4a3410')), lit = p.add(runes(O)); lit.visible = false;
  /** the trigger: runes, gears, a flash at the muzzle. Give it the scene */
  p.atirar = scene => { p.on = 1; p.shot = 0; if (scene && !p.halo) { p.halo = new Halo(scene, '#ffb030'); p.fx = new Poeira(scene, { color: '#ffd070', n: 60, radius: .28, rise: .1, speed: .7 }); } return p; };
  p.tick = dt => {
    p.shot += dt; p.on = p.shot < 2.4 ? 1 : 0; p.k = damp(p.k, p.on, p.on ? 9 : 2, dt); p.spin += dt * p.k * 7;
    lit.visible = p.k > .25; dull.visible = !lit.visible; for (const w of wheels) w.g.rotation.x = p.spin * w.v * w.s ** 2;
    drum.rotation.y = Math.min(1, p.shot / .22) * Math.PI / 3 * (p.shot < 2.4 ? 1 : 0);
    if (!p.halo) return; p.group.updateMatrixWorld(); const m = p.body.localToWorld(p.muzzle.clone()), f = clamp(1 - p.shot / .16);
    p.halo.set(m, .05 + .22 * f, p.shot < .16 ? f : p.k * .25); p.fx.update(dt, m, p.shot < 1.2 ? 1 : 0);
    if (p.shot < .1) lights.flash(m, '#ffc060', 1.6, .15, .7);
  };
  const end = p.dispose.bind(p); p.dispose = () => { p.halo?.dispose(); p.fx?.dispose(); end(); };
  return p;
}
