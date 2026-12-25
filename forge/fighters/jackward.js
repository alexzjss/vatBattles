import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, hairFit, skull } from '../kit/tailor.js';
import { hunter } from '../kit/hunter.js'; import { shell, strandlock } from '../kit/hair.js';
import { dress } from '../kit/dress.js';
import { scabbard } from '../kit/ato1.js';
// 305, Jack Ward, captain of the flying ship (id jackward: `jack` is the Whitechapel killer). A lean, weathered sailor: an oxblood head scarf knotted
// over the left ear, long matted locks with brass rings and a few beads, a short full beard, a long sea coat of faded petrol blue open over a rust shirt,
// a wide ochre sash, a baldric with a brass plate and a short curved blade in its scabbard at the left hip. His own face and his own cut.
export default () => {
  const A = avatar({ ...ADULT, build: .5, headK: .94, neckK: 1.12, wide: .044, jaw: [.012, 1.02], browS: .12, browY: -.002, browH: 2.0, slant: .06, lid: .76, eye: [1.06, .94], nose: [.008, .012] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b07e62', hair = '#2a1c16', hair2 = '#4c3526', scarf = '#6e241e', scarf2 = '#451510', brass = '#b9914e', C = { coat: '#24414a', edge: '#31555c', vest: '#7a3a22', legs: '#3a2f2a', boot: '#1f1612', sole: '#0c0908', lining: '#5a241c', button: '#b9914e', sash: '#a8762c', sash2: '#7c5420', belt: '#3a2418', crest: '#3a2418', trim: '#b9914e' };
  skull(b, A, hair, skin);
  const open = prof([.84, .085], [.98, .060], [1.08, .050], [1.2, .058], [1.32, .080], [1.45, .085]);
  const suit = hunter(b, A, C, skin, { seed: 23, sleeve: 'long', open, collar: 'turned', gap: 38, shirt: 0, lapel: { y0: 1.08, y1: 1.33, w: .070 }, buttons: 1, hem: .955, sash: { y0: .955, y1: 1.035, tail: 1.15 }, belt: 1.045, skirt: { front: 16, lap: 0, back: 176, len: .58, flare: .17, tail: () => .03, rag: .03 } });
  { const a = b.a; for (let i = 0; i < a.mat.length; i++) if (a.mat[i] >= 17 && a.mat[i] <= 20) a.mat[i] = 5; for (const s of b.sew) s.sim.mat = 5; }
  const D = dress(b, A);
  D.strap('#3a2418', { dir: -1, y: 1.21, w: .026, off: .066, buckle: brass });
  D.pendant('#2a1a10', '#d8d0bc', { shape: 'tooth', y: 1.33, off: .040, r: .016 });
  D.bracer('#3a2418', brass, { side: 'R', from: .55, to: .94, off: .022, at: [.9] });
  // the cutlass at his left hip: scabbard, a brass cup over the hand, a wrapped grip
  { const top = [.205, 1.00, .05], tip = [.305, .40, -.20]; scabbard(b, 'hips', top, tip, { color: '#1c1210', metal: brass, r: .030 });
    const d = V(top[0] - tip[0], top[1] - tip[1], top[2] - tip[2]).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), at = (g, t, c, m) => { g.applyQuaternion(Q); g.translate(top[0] + d.x * t, top[1] + d.y * t, top[2] + d.z * t); b.geo(g, 'hips', c, m); };
    at(new THREE.SphereGeometry(.036, 14, 8, 0, 6.2832, 0, 1.6).scale(1, .7, 1.2), .022, brass, 4); at(new THREE.CylinderGeometry(.016, .017, .12, 8), .085, '#2a1a12', 0); at(new THREE.TorusGeometry(.050, .006, 6, 20, 3.3).rotateZ(-1.55).rotateY(-Math.PI / 2), .075, brass, 4); at(new THREE.SphereGeometry(.022, 10, 8), .150, brass, 4); }
  // boots turned down at the knee
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - .005, .3 - x * s, .475 - y, y - .405)).push(() => .040), { color: '#3a281c', inner: '#1f1612', th: .010, mat: 5 }); D.shin(null, brass, { side: n, y0: .16, y1: .24, off: .030, at: [.5] }); });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.05, brow: .72, side: -.1, nape: -.62 });
    // the scarf over the crown, tied above the left ear, its two ends falling
    const cap_ = new THREE.SphereGeometry(1, 36, 18, 0, 6.2832, 0, 1.56); cap_.scale(.132, .132, .142); b.geo(cap_, 'head', scarf, 0, T(0, 1.700, -.004, -.12));
    const band = new THREE.TorusGeometry(.128, .017, 8, 40); band.rotateX(Math.PI / 2).scale(1.01, 1, 1.09); b.geo(band, 'head', scarf2, 0, T(0, 1.702, -.002, -.12));
    b.geo(new THREE.SphereGeometry(.028, 12, 10), 'head', scarf, 0, T(.130, 1.708, -.030));
    for (const [dx, dz, len] of [[.030, -.020, .20], [.008, -.055, .26]]) b.lock({ path: [V(.134, 1.708, -.034), V(.152 + dx, 1.690, -.050 + dz), V(.150 + dx, 1.730 - len, -.075 + dz), V(.166 + dx, 1.700 - len, -.085 + dz)], w: .030, th: .14, color: scarf, tip: scarf2, c: [0, 1.6, 0], mat: 0, seg: 16, belly: .5, root: .5, sharp: .7, puff: 0 });
    // the locks: round and matted, to the shoulders and below; rings and beads on some
    for (let i = 0; i < 24; i++) {
      const a = lerp(62, 298, i / 23) * DEG, S = Math.sin(a), Cz = Math.cos(a), len = 1.45 - .06 * max(0, -Cz) - .035 * (i % 3), w = i % 2 ? 1 : -1;
      const P = (r, y, t = 0) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r * .96 - .004);
      strandlock(b, hair, hair2, [P(.112, 1.730), P(.146, 1.665, w * .03), P(.150 + .02 * (1 - abs(Cz)), 1.575, -w * .04), P(.146 + .030 * abs(S), len + .03, w * .05), P(.150 + .034 * abs(S), len - .045, w * .02)], .016, { th: .9, seg: 20, belly: .5, root: .8, sharp: .35, puff: 0 });
      if (i % 4 === 1) { const p = P(.150 + .018, 1.555, -w * .04); b.geo(new THREE.TorusGeometry(.0165, .0058, 6, 14), 'head', brass, 4, T(p.x, p.y, p.z, Math.PI / 2)); }
      if (i === 3 || i === 20) { const p = P(.150 + .034 * abs(S), len - .065, w * .02); for (const [dy, c, r] of [[0, '#2a6a6a', .016], [-.030, '#d8d0bc', .013], [-.054, brass, .009]]) b.geo(new THREE.SphereGeometry(r, 10, 8), 'head', c, 5, T(p.x, p.y + dy, p.z)); }
    }
    for (const s of [1, -1]) strandlock(b, hair, hair2, [V(s * .076, 1.718, .104), V(s * .118, 1.665, .100), V(s * .112, 1.580, .100), V(s * .124, 1.500, .112)], .011, { th: .85, seg: 16, sharp: .5 });
    // moustache and a short full beard
    for (const s of [1, -1]) strandlock(b, hair, hair2, [V(s * .002, 1.577, .136), V(s * .022, 1.576, .137), V(s * .040, 1.562, .132), V(s * .052, 1.540, .120)], .0062, { th: .5, seg: 9 });
    for (let i = 0; i < 23; i++) { const q = i / 22 * 2 - 1, x = q * .076, z = .124 - q * q * .062, y = 1.528 + q * q * .066; strandlock(b, hair, hair2, [V(x, y + .012, z - .022), V(x * 1.02, y - .010, z - .008), V(x * .96, y - .030, z - .012), V(x * .88, y - .046 - .016 * (1 - abs(q)), z - .022)], .0105, { th: .5, seg: 8 }); }
  });
  const scar = g => { g.save(); g.lineCap = 'round'; g.strokeStyle = '#7a4434'; g.globalAlpha = .85; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 560); g.lineTo(392, 640); g.stroke(); g.restore(); };
  return { id: 'jackward', A, b, scale: 1.02, lift: .05, sho: sx + .012, legScale: 1.25, weapon: null, face: { skin, blush: '#9a5a45', lash: '#140c08', brow: '#2a1c16', eye: { col: '#5a7a70', dark: '#1a2a26', light: '#c0e0d4' }, iris: .76, mouth: 'smirk', smirk: 1, marks: scar }, cloth: suit.cloth };
};
