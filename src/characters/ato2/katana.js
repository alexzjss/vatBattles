// I06, the white katana of the Thunder: white wrap and lacquer, gold fittings, and the mark of lightning in the guard and down the scabbard.
// Sword and scabbard share one space, so a sheathed blade is the two at the same matrix (as characters/sheath.js does).
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar, plate, loft } from './kit.js'; import { V } from '../../core/math.js';

const W = '#eeeae0', W2 = '#cfc9ba', G = '#c9a041', G2 = '#f0d382', D = '#6c5422', S = '#b9c1cf', H = '#f6f8ff';
const sori = y => -.085 * Math.max(0, (y - .08) / .9) ** 1.8, span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
/** a zigzag laid on a face at x = s*off(y), following the curve */
const zig = (s, y0, y1, n, amp, off, r = .0022) => bar(span(y0, y1, n).map((y, i) => [s * off, y, sori(y) + (i % 2 ? amp : -amp)]), r, n * 3, 4);

function blade() {
  // lozenge section: edge, ridge, back
  const rows = [...span(.075, .90, 12).map(y => [y, .0150 - (y - .075) * .0030, .0042 - (y - .075) * .0012]), [.945, .0100, .0030], [.985, .0010, .0006]];
  const P = [], at = ([y, e, h]) => { const c = sori(y) - (y > .93 ? (y - .93) * .22 : 0); return [[0, y, c + e], [h, y, c - e * .3], [0, y, c - e], [-h, y, c - e * .3]]; };
  for (let i = 0; i < rows.length - 1; i++) { const a = at(rows[i]), b = at(rows[i + 1]); for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; P.push(...a[q], ...a[r], ...b[r], ...a[q], ...b[r], ...b[q]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}

export function katana() {
  // the guard: four blunt points, notched like a bolt, seen from the tip
  const guard = new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, k = [1, .78, .66, .60, .72, .66][i % 6]; return new THREE.Vector2(Math.sin(a) * .046 * k, Math.cos(a) * .054 * k); })), { depth: .007, bevelEnabled: false }); guard.deleteAttribute('uv'); guard.rotateX(Math.PI / 2).translate(0, .060, 0);
  const sword = build([
    [blade(), S, 5], [bar(span(.085, .90, 24).map(y => [0, y, sori(y) + .0128 - (y - .075) * .0028]), .0016, 48, 4), H, 5], // the bright edge
    [box(.014, .030, .036), G, 4, T(0, .078, .000)], [guard, G, 4], [torus(.030, .0022, 5, 24), G2, 4, T(0, .0605, 0, Math.PI / 2, 0, 0, [.9, 1.05, 1])],
    [cyl(.0185, .0185, .016, 12), G, 4, T(0, .044, 0, 0, 0, 0, [.8, 1, 1.15])],
    // grip: white cord crossed, gold lozenges under it, gold cap
    [cyl(.0150, .0158, .262, 12), W2, 0, T(0, -.093, 0, 0, 0, 0, [.82, 1, 1.18])],
    ...Array.from({ length: 8 }, (_, i) => [-1, 1].map(k => [torus(.0162, .0036, 4, 14), W, 0, T(0, -.205 + i * .031, 0, Math.PI / 2 + k * .60, 0, 0, [.84, 1.18, 1])])).flat(),
    ...[-1, 1].flatMap(s => [-.150, -.075, .000].map(y => [new THREE.OctahedronGeometry(.0085), G2, 4, T(s * .0166, y, 0, s * .5, 0, 0, [.45, 1.6, .8])])),
    [cyl(.0185, .0178, .040, 12), G, 4, T(0, -.243, 0, 0, 0, 0, [.82, 1, 1.18])], [ball(.0060), G2, 4, T(0, -.266, 0)], [torus(.0185, .0022, 5, 16), D, 4, T(0, -.228, 0, Math.PI / 2, 0, 0, [.82, 1.18, 1])],
  ]);
  // the scabbard, mouth at .068
  const ring = (y, k = 1) => [[0, y, sori(y)], .0135 * k, .0245 * k], wrap = (y0, y1, c, k) => [loft(span(y0, y1, 3).map(y => ring(y, k)), 10), c, 4];
  const saya = build([
    [loft(span(.068, 1.005, 20).map(y => ring(y, y > .97 ? .95 : 1)), 10), W, 0],
    wrap(.068, .092, G, 1.10), wrap(.945, 1.020, G, 1.08), wrap(1.016, 1.028, D, .9),
    ...[.130, .143, .156, .169].map(y => [torus(.0205, .0034, 4, 14), W2, 0, T(0, y, sori(y), Math.PI / 2, 0, 0, [.66, 1.2, 1])]), // the knot for the sash cord
    ...[-1, 1].flatMap(s => [[zig(s, .26, .46, 6, .008, .0137), G, 4], [zig(s, .62, .80, 5, .008, .0137), G, 4], ...[.215, .545, .875].map(y => [new THREE.OctahedronGeometry(.010), G2, 4, T(s * .0136, y, sori(y), 0, 0, 0, [.3, 1.5, .8])])]),
  ]);
  const k = new Peca(sword, { w: { y0: .12, y1: .98 }, hold: { lo: -.27, hi: .98, r: .015, handle: .0155 } });
  const scab = new Peca(saya, { w: { y0: .07, y1: 1.02 } });
  scab.cintura = (fig, side = 1) => { scab.soltar(); scab.belt = { fig, side }; return scab; };
  const base = scab.update.bind(scab);
  scab.update = dt => {
    base(dt); const b = scab.belt; if (!b) return; const { rig } = b.fig, s = rig.scale || 1, yaw = rig.yaw, turn = v => v.applyAxisAngle(V(0, 1, 0), yaw);
    // hung in the sash at his left hip: mouth forward, the rest back, down and a little out
    const at = rig.world('hips', V()).add(turn(V(.20 * b.side, .09, .07)).multiplyScalar(s)), d = turn(V(.13 * b.side, -.46, -.88).normalize()), e = V(0, 1, 0).addScaledVector(d, -d.y).normalize().negate(), x = V().crossVectors(d, e);
    const g = scab.group; g.matrixAutoUpdate = false; g.matrix.makeBasis(x, d, e).scale(V(s, s, s)).setPosition(at.addScaledVector(d, -.16 * s)); g.matrixWorldNeedsUpdate = true;
  };
  k.bainha = scab;
  const take = k.segurar.bind(k); k.segurar = fig => { k.embainhar(false); return take(fig); }; // drawn
  /** the blade goes into the scabbard, wherever the scabbard is (in a scene or at the hip) */
  k.embainhar = (on = true) => { if (on) { k.soltar(); scab.body.add(k.body); k.in = true; } else if (k.in) { k.group.add(k.body); k.in = false; } return k; };
  return k;
}
