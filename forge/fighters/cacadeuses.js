import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, strandlock, flames, drape } from '../kit/hair.js';
import { skirt } from '../kit/ato1.js';
import { dress } from '../kit/dress.js';
import { age } from '../kit/l2a.js';
import { surf } from '../kit/l3d.js';
// P04, the old god-hunter of the graveyard mist: wavy grey hair to the shoulders, a full grey beard, a worn dark coat to the knee over an
// olive work jacket and a rust-brown shirt, a cartridge belt, an old long-barrelled revolver hanging in his hand.
WEAPONS.revolvervelho = () => {
  const x = .0, P = (g, c, m, px, py, pz, rx = 0) => [g, c, m, T(px, py, pz, rx)];
  // held by the butt, the barrel down along the leg
  return { y0: .02, y1: .34, geo: pieceGeo([P(new THREE.BoxGeometry(.030, .100, .040), '#5a3420', 5, x, -.005, -.012, .35), P(new THREE.BoxGeometry(.026, .060, .046), '#34343c', 4, x, .058, .006), P(new THREE.CylinderGeometry(.028, .028, .058, 12), '#4a4a54', 4, x, .095, .016), ...[0, 1, 2, 3, 4, 5].map(i => P(new THREE.CylinderGeometry(.0062, .0062, .060, 6), '#222228', 4, Math.sin(i * 1.047) * .022, .095, .016 + Math.cos(i * 1.047) * .022)),
    P(new THREE.CylinderGeometry(.0105, .0105, .235, 8), '#3a3a44', 4, x, .240, .030), P(new THREE.CylinderGeometry(.0062, .0062, .180, 6), '#34343c', 4, x, .215, .012), P(new THREE.BoxGeometry(.006, .012, .018), '#2a2a30', 4, x, .350, .040), P(new THREE.BoxGeometry(.008, .030, .016), '#2a2a30', 4, x, .045, -.020, -.6), P(new THREE.TorusGeometry(.020, .0035, 5, 14, 3.6).rotateY(Math.PI / 2), '#8a7a50', 4, x, .060, .030)]) };
};
export default () => {
  const A = avatar({ ...ADULT, build: .20, muscle: null, arm: prof([0, 1.10], [.24, 1.04], [.45, .94], [.57, 1.02], [.72, .98], [.88, .94], [1, .98]), X: prof([1.0, 1.0], [1.15, 1.02], [1.32, 1.16], [1.5, 1.08]), headK: .93, neckK: 1.2, wide: .052, jaw: [.012, 1.06], browS: .12, browY: -.008, browH: 2.6, slant: .06, lid: .62, eye: [1.02, .80], nose: [.012, .012] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#bc9280', grey = '#7e7a78', grey2 = '#c2bdb6', coat = '#2c2c38', coat2 = '#181820', jacket = '#514a30', jacket2 = '#322e1e', shirt = '#6a3a28', pants = '#2e2a28', leather = '#3c2a1c', boot = '#2a1e16';
  skull(b, A, '#6a6664', skin, .084); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .95, ny + .002 - y, wx - .07 - abs(x))).push(() => .010), { color: shirt, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .99, ny - .016 - y, wx - .09 - abs(x), z > 0 && abs(x) < .15 ? abs(x) - .006 - max(0, y - 1.24) * .30 : 1))._relax(8).push((x, y) => .024 ), { color: jacket, inner: jacket2, th: .007, mat: 5 });
  for (let i = 0; i < 12; i++) b.geo(new THREE.BoxGeometry(.008, .024, .008), i < 6 ? 'spine' : 'mid', '#8a7a58', 4, T(.004, 1.04 + i * .026, surf(A, 0, 1.04 + i * .026) + .032));
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .006 - y, wx - .068 - abs(x), z > 0 && abs(x) < .2 ? abs(x) - .082 - max(0, y - 1.2) * .10 : 1))._relax(8).push((x, y) => .040 + .006 * smooth(sx - .02, sx + .1, abs(x)) + .003 * Math.sin(abs(x) * 52 + y * 9)), { color: coat, inner: coat2, th: .009, mat: 5 });
  skirt(b, { y0: .99, y1: .46, r0: .200, r1: .268, color: coat, inner: coat2, gap: .85, off: .008, mat: 5, colorFn: (x, y, z, c) => (y < .52 + .025 * Math.sin(x * 53 + z * 41) ? c.set('#22212a') : c) });
  collar(b, 'chest', coat, t => { const a = (180 - 140 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .100, ny - .030, C * .092], [S * .140, ny + .036 - .09 * f * f, C * .124 - .008]]; }, 34, .010, 5);
  both((s, n) => rolled(b, 'fw' + n, wx - .120, wx - .060, J['ha' + n], s, [[0, .044], [0, .066], [.85, .068], [1, .052]], coat2, 24, 5));
  b.mesh(trousers(A, { top: .99, bot: .26, k: prof([.26, .012], [.4, .022], [.55, .018], [.9, .016], [1.0, .010]) }), { color: pants, th: .005 });
  b.mesh(waist(A, .952, 1.000, .050), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.056, .044, .014), 'hips', '#8a7a58', 4, T(0, .976, surf(A, 0, .976) + .066));
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const x = s * (.050 + i * .017); b.geo(new THREE.CylinderGeometry(.0062, .0062, .044, 8), 'hips', '#b89a56', 4, T(x, .976, surf(A, x, .976) + .064)); }
  boots(b, A, { color: boot, sole: '#0f0a06', top: .34, off: .018, cuff: leather });
  { const D = dress(b, A); D.strap(leather, { dir: 1, y: 1.20, off: .050, buckle: '#8a7a58' }); D.pouch(leather, '#24180f', { x: -.16, off: .085 }); D.pendant('#2a1c14', '#cfc6a8', { shape: 'tooth', y: 1.30, off: .040, r: .016 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, '#5c5856', { k: 1.06, brow: .80, side: -.20, nape: -.68 });
    flames(b, grey, grey2, [
      { el: -8, az: [95, 265], n: 9, L: .17, w: .036, rise: .18, dir: [0, -1, -.15], curl: [.25, .35, -.1] },
      { el: 24, az: [78, 282], n: 11, L: .19, w: .040, rise: .32, dir: [0, -.8, -.35], curl: [-.2, .35, 0] },
      { el: 54, az: [50, 310], n: 10, L: .20, w: .042, rise: .38, dir: [0, -.3, -.8], curl: [.2, -.4, 0] },
      { el: 76, az: [-120, 120], n: 8, L: .18, w: .038, rise: .35, dir: [.6, .0, -.7], curl: [0, -.6, 0] },
    ], { seed: 17 });
    drape(b, grey, grey2, [[-40, 66, -.108, 1.640, .034, .050, -.022, -.01], [-14, 70, -.086, 1.700, .030, .058, -.040, -.008], [16, 70, .088, 1.702, .030, .058, .040, .008], [42, 66, .110, 1.636, .034, .050, .022, .01]]);
    for (const s of [1, -1]) { strandlock(b, grey2, grey, [V(s * .094, 1.70, .062), V(s * .126, 1.65, .076), V(s * .112, 1.57, .082), V(s * .130, 1.50, .060)], .015, { th: .4, seg: 12 });
      strandlock(b, grey2, grey, [V(s * .003, 1.580, .134), V(s * .028, 1.578, .140), V(s * .052, 1.548, .132), V(s * .060, 1.512, .118)], .0120, { th: .45, seg: 10 }); }
    for (let i = 0; i < 21; i++) { const q = i / 20 * 2 - 1, x = q * .082, z = .128 - q * q * .068, y = 1.536 + q * q * .072; strandlock(b, grey, grey2, [V(x * .92, y, z - .022), V(x, y - .026, z + .004), V(x * .96, y - .058, z), V(x * .78 + .008 * Math.sin(i * 3), y - .088 - .030 * (1 - q * q), z - .020)], .015, { th: .45, seg: 10 }); }
  });
  return { id: 'cacadeuses', A, b, scale: 1.0, lift: .045, sho: sx + .01, legScale: 1.35, weapon: 'revolvervelho', face: { skin, blush: '#a46a58', lash: '#6a645e', brow: '#8a847c', eye: { col: '#8aa0b0', dark: '#28343c', light: '#d0dee8' }, iris: .62, bags: 1, mouth: 'flat', marks: age() }, cloth: [] };
};
