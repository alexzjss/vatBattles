// Shared pieces of the Leva 2, Act II cast (201 to 211): torn cloth, a charred skull, links of chain, studs, drawn age on a face.
// Each recipe still draws its own costume out of these.
import { THREE, V, T, lerp, smooth, min, max, abs, rng, hairFit, bladeGeo, pieceGeo, WEAPONS } from './tailor.js';
import { cord, scabbard } from './ato1.js';
import { bolt } from './prologo.js';
export { cord, scabbard, bolt };

/** a cheap, steady noise from a position: rot, rust, holes */
export const grime = (x, y, z) => Math.sin(x * 37 + Math.sin(z * 23)) * Math.sin(y * 29 + Math.sin(x * 41)) * Math.sin(z * 33 + y * 11 + 2);
/** a ragged edge: add it to a height to tear a hem */
export const tear = (x, z, amp = .03) => amp * (Math.sin(x * 71 + z * 29) * .6 + Math.sin(x * 33 - z * 61 + 2) * .4);

/** links of a chain laid along the points; bone is a name or a function of the height */
export function links(b, bone, pts, color, r = .016, mat = 4) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), L = c.getLength(), n = Math.max(2, Math.round(L / (r * 1.7)));
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = c.getPointAt(t), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.getTangentAt(t)), g = new THREE.TorusGeometry(r, r * .26, 5, 12); g.scale(.72, 1.25, 1); g.rotateY(i % 2 ? Math.PI / 2 : 0); g.applyQuaternion(q); g.translate(p.x, p.y, p.z); b.geo(g, typeof bone === 'function' ? bone(p.y) : bone, color, mat); }
}
/** a pointed stud from p along d */
export function stud(b, bone, p, d, color, r = .010, len = .040, mat = 4) {
  const g = new THREE.ConeGeometry(r, len, 6); g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...d).normalize())); g.translate(...p); b.geo(g, bone, color, mat);
}

/**
 * A charred, bare skull for a fighter with no face (call noFace first). Built on the canonical head, so call inside hairFit.
 * jaw: how square the jaw is; crack: colour of the fire in the seams; lit: colour of the eyes' embers
 */
export function deadSkull(b, { bone = '#d6c3a0', dark = '#a8906c', hole = '#120806', crack = '#ff7a1e', lit = '#ff9a2a', jaw = 1, cracks } = {}) {
  const Sph = (p, s, col, mat = 0, rot = [0, 0, 0]) => b.geo(new THREE.SphereGeometry(1, 24, 18), 'head', col, mat, T(...p, ...rot, s));
  Sph([0, 1.678, -.004], [.096, .100, .108], bone); Sph([0, 1.622, .040], [.084, .052, .072], bone); Sph([0, 1.585, .058], [.052 * jaw, .036, .058], bone);
  for (const s of [1, -1]) {
    Sph([s * .058, 1.612, .072], [.028, .016, .030], bone); Sph([s * .036, 1.644, .100], [.028, .022, .018], hole, 0, [0, s * .22, s * .12]); Sph([s * .034, 1.641, .117], [.0068, .0068, .004], lit, 7);
    b.geo(new THREE.TorusGeometry(.030, .0085, 8, 20, 3.3), 'head', bone, 0, T(s * .037, 1.648, .108, -.1, s * .24, s * .12 - .08 * s, [1, .85, 1]));
    cord(b, 'head', dark, [[s * .080, 1.606, .048], [s * .074 * jaw, 1.556, .046], [s * .052 * jaw, 1.530, .082], [s * .018, 1.522, .104]], .010, 0);
  }
  b.geo(new THREE.ConeGeometry(.012, .028, 3), 'head', hole, 0, T(0, 1.606, .114, -.25));
  Sph([0, 1.558, .070], [.040, .016, .034], hole);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .19, x = Math.sin(a) * .045, z = .078 + Math.cos(a) * .033; b.geo(new THREE.BoxGeometry(.0085, .017, .008), 'head', '#e8dcc0', 0, T(x, 1.571, z, 0, a, 0)); b.geo(new THREE.BoxGeometry(.0078, .014, .008), 'head', '#d8cbb0', 0, T(x * .93, 1.543, z - .004, 0, a, 0)); }
  Sph([0, 1.520, .098], [.028 * jaw, .014, .018], bone);
  for (const [pts, w] of cracks || [[[[.020, 1.762, .074], [.034, 1.732, .096], [.022, 1.708, .106], [.040, 1.678, .112]], .0042], [[[-.064, 1.732, .060], [-.072, 1.700, .078], [-.060, 1.678, .096]], .0034]]) bolt(b, 'head', crack, pts, w);
}
/** the vertebrae of a bare neck */
export function spine(b, A, color, dark) { for (let i = 0; i < 5; i++) { const y = A.ny - .010 + i * .024; b.geo(new THREE.CylinderGeometry(.026 - i * .001, .028 - i * .001, .016, 10), 'neck', i % 2 ? dark : color, 0, T(0, y, -.004 + i * .003)); b.geo(new THREE.ConeGeometry(.008, .036, 5), 'neck', dark, 0, T(0, y, -.036 + i * .003, -1.75)); } }

/** age drawn on a face sheet: forehead lines, crow's feet, the folds from the nose. deep 0..1 */
export const age = (col = '#6e3a2a', deep = 1) => g => {
  g.save(); g.lineCap = 'round'; g.strokeStyle = col; const l = (a, w, p) => { g.globalAlpha = a * deep; g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke(); };
  for (const [y, w] of [[260, 165], [310, 200]]) l(.55, 4.5, [[512 - w, y + 10], [512, y - 14], [512 + w, y + 10]]);
  for (const s of [1, -1]) { const X = x => 512 + s * x; l(.6, 4, [[X(24), 424], [X(34), 460], [X(26), 502]]); for (const d of [-24, 4, 30]) l(.55, 3.5, [[X(248), 556 + d * .3], [X(272), 562 + d * .8], [X(300), 558 + d * 1.6]]); l(.7, 5, [[X(56), 664], [X(116), 728], [X(112), 820]]); l(.5, 3.5, [[X(108), 632], [X(170), 672], [X(234), 626]]); l(.45, 3.5, [[X(186), 690], [X(204), 750], [X(180), 830]]); }
  g.restore();
};

/** a spade for a gravedigger: a worn handle with a crossbar grip, a blade of rusty iron. Grip at the origin, +y to the blade */
WEAPONS.pa = () => {
  const blade = new THREE.ExtrudeGeometry(new THREE.Shape([[-.085, 0], [.085, 0], [.092, .15], [.055, .235], [0, .265], [-.055, .235], [-.092, .15]].map(p => new THREE.Vector2(...p))), { depth: .008, bevelEnabled: true, bevelThickness: .004, bevelSize: .006, bevelSegments: 1 }).translate(0, 0, -.004); blade.deleteAttribute('uv');
  return { y0: .55, y1: 1.05, geo: pieceGeo([[new THREE.CylinderGeometry(.018, .0185, .98, 8), '#5a4230', 0, T(0, .26, 0)], [new THREE.CylinderGeometry(.016, .016, .15, 8), '#3e2c20', 0, T(0, -.24, 0, Math.PI / 2)], ...[-.22, -.19, .20].map(y => [new THREE.TorusGeometry(.0195, .004, 5, 10), '#4a4038', 4, T(0, y, 0, Math.PI / 2)]),
    [new THREE.CylinderGeometry(.024, .020, .12, 8), '#56504c', 4, T(0, .77, 0)], [blade, '#6e655e', 4, T(0, .80, 0)], [new THREE.BoxGeometry(.020, .17, .022), '#56504c', 4, T(0, .88, .004)], [new THREE.BoxGeometry(.176, .020, .028), '#8a5a3a', 4, T(0, .805, 0)]]) };
};
/** the templar's blade after the fire: broad, straight, black, the fuller glowing */
WEAPONS.templaria = () => ({ y0: .16, y1: 1.04, geo: pieceGeo([[bladeGeo(.06, 1.04, .030, 0, .14, 1), '#332e38', 5], [bladeGeo(.09, .82, .0065, 0, .25, 1), '#ff6a14', 7, T(0, 0, 0, 0, 0, 0, [1.5, 1, 1])], [new THREE.CylinderGeometry(.017, .0155, .22, 8), '#2a1a18', 0, T(0, -.06, 0)], ...[-.14, -.09, -.04, .01].map(y => [new THREE.TorusGeometry(.018, .0045, 5, 9), '#6a5a48', 4, T(0, y, 0, Math.PI / 2 + .3)]),
  [new THREE.BoxGeometry(.034, .032, .21), '#6a5a48', 4, T(0, .055, 0)], ...[-1, 1].map(s => [new THREE.BoxGeometry(.030, .060, .030), '#6a5a48', 4, T(0, .070, s * .100, s * .35)]), [new THREE.CylinderGeometry(.033, .033, .022, 10), '#6a5a48', 4, T(0, -.19, 0, 0, 0, Math.PI / 2)]]) });
/** Salazar's wand: a twisted dark stick, a serpent climbing it, the tip lit green */
WEAPONS.varinha = () => {
  const snake = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = t * 14; return V(Math.cos(a) * (.017 - .005 * t), -.02 + t * .24, Math.sin(a) * (.017 - .005 * t)); })), 60, .0042, 6);
  return { y0: .06, y1: .42, geo: pieceGeo([[new THREE.CylinderGeometry(.0065, .0145, .46, 7), '#2a1c14', 0, T(0, .16, 0)], [new THREE.SphereGeometry(.020, 10, 8), '#1e140e', 0, T(0, -.075, 0)], [snake, '#8a9a80', 4], [new THREE.SphereGeometry(.009, 8, 6), '#8a9a80', 4, T(.012, .225, 0)], [new THREE.SphereGeometry(.0095, 10, 8), '#5dff6a', 7, T(0, .395, 0)]]) };
};
/** the winged guardian's sword: long, straight, the wings of the guard folded down */
WEAPONS.lanceta = () => ({ y0: .16, y1: 1.16, geo: pieceGeo([[bladeGeo(.07, 1.18, .024, 0, .20, 1), '#8fc4b0', 4], [bladeGeo(.10, .95, .006, 0, .25, 1), '#9affc8', 7, T(0, 0, 0, 0, 0, 0, [1.4, 1, 1])], [new THREE.CylinderGeometry(.016, .0145, .26, 8), '#12322c', 0, T(0, -.08, 0)], [new THREE.BoxGeometry(.028, .030, .070), '#4a8a78', 4, T(0, .06, 0)],
  ...[-1, 1].flatMap(s => [0, 1, 2].map(i => [new THREE.ConeGeometry(.014 - i * .002, .13 - i * .025, 4), i ? '#2e6a5c' : '#4a8a78', 4, T(0, .045 - i * .028, s * (.070 + i * .012), s * (2.05 + i * .22), 0, 0, [.5, 1, 1.3])])), [new THREE.OctahedronGeometry(.024), '#4a8a78', 4, T(0, -.23, 0)]]) });
export { hairFit };
