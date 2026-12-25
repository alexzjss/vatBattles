import { dress } from '../kit/dress.js';
import { THREE, Builder, V, lerp, T, both, avatar, ADULT, smooth, min, max, abs, hairFit, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { flames, drape, shell, fall, mane, strandlock } from '../kit/hair.js';
import { squadUniform, surf } from '../kit/prologo.js';
// Kaizer, the Yaksha of flames (the first Yaksha; not Kaiser Salazar, fighters/kaiser), his everyday look. The armoured one is fighters/yaksha.
// An original design (chosen by the author): the squad uniform, a full mane of dark red hair, a mantle in the colours of embers on one shoulder. The author's reference gave the mood and the silhouette only.
const L = { hair: '#5a1712', sheen: '#c2471c', trim: '#d8632a', out: '#1c1418', inner: '#6e1410', hem: '#f08a2c', sash: '#8e1f14', eye: { col: '#e07a24', dark: '#5a2408', light: '#ffd48a' } };
WEAPONS.brasido = () => ({ y0: .16, y1: 1.22, geo: pieceGeo([[bladeGeo(.13, 1.20, .040, .010, .075, .12), '#c9ced8', 4], [bladeGeo(.15, 1.14, .008, .010, .072, .12), '#ff8a3a', 7, T(0, 0, .016)],
  [new THREE.CylinderGeometry(.0165, .0165, .27, 10), '#4a1210', 5, T(0, -.02, 0)], ...[-.12, -.07, -.02, .03, .08].map(y => [new THREE.TorusGeometry(.0172, .0034, 5, 10), '#15100f', 0, T(0, y, 0, Math.PI / 2 + .35)]),
  [new THREE.CylinderGeometry(.050, .050, .012, 6), '#2a1a14', 4, T(0, .125, 0)], [new THREE.TorusGeometry(.050, .0055, 5, 6), '#d8892c', 4, T(0, .125, 0, Math.PI / 2)], [new THREE.SphereGeometry(.020, 10, 8), '#d8892c', 4, T(0, -.165, 0)]]) });
export default () => {
  const A = avatar({ ...ADULT, headK: .93, wide: .052, neckK: 1.18, build: .62, slant: .10, browS: .20, eye: [1.04, .94], lid: .60, jaw: [.014, .98] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e6b08c';
  skull(b, A, L.hair, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  squadUniform(b, A, { trim: L.trim, button: '#e8b45a' });
  hairFit(b, A.fm.k, () => {
    shell(b, L.hair, { k: 1.085, brow: .60, side: -.10, nape: -.72 });
    // a full mane falling to the shoulders, a broken fringe over the forehead
    mane(b, L.hair, L.sheen, [[52, [-150, -105, -60, 60, 105, 150, 180], .13, .050, .030, .02, .03], [24, [-160, -118, -80, 80, 118, 160, 180], .18, .050, .026, -.02, .04], [-4, [-165, -130, -98, 98, 130, 165, 180], .22, .048, .022, -.05, .04]], { seed: 17, k: 1.14 });
    flames(b, L.hair, L.sheen, [
      { el: 2, az: [80, 280], n: 11, L: .25, w: .052, rise: .35, dir: [0, -1, -.4], curl: [0, .2, -.3] },
      { el: 40, az: [60, 300], n: 11, L: .23, w: .056, rise: .5, dir: [0, -.6, -.7], curl: [0, .3, -.2] },
      { el: 66, az: [-140, 140], n: 11, L: .19, w: .058, rise: .32, dir: [0, -.3, -.9], curl: [0, -.3, -.2], fan: 1.2 },
    ], { seed: 23 });
    fall(b, L.hair, L.sheen, [[-52, -.112, 1.668, .036, .030, -.010], [-24, -.062, 1.712, .040, .040, -.020], [2, -.012, 1.690, .034, .046, -.014], [24, .052, 1.718, .040, .040, .020], [52, .112, 1.660, .036, .030, .012]]);
    for (const q of [-1, 1]) strandlock(b, L.hair, L.sheen, [V(q * .102, 1.745, .050), V(q * .140, 1.660, .060), V(q * .128, 1.560, .066), V(q * .150, 1.470, .058)], .034, { th: .34, seg: 20 });
  });
  // the yoke of the tunic, up to the collar: without it the trapezius shows through
  b.mesh(body.clip((x, y) => min(y - (ny - .055), ny + .034 - y, abs(x) - .066, .20 - abs(x))).push(() => .017), { color: '#17171f', mat: 0 });
  { const D = dress(b, A); D.belt(L.sash, { y: .935, h: .040, off: .048 }); D.hang('sash', .12, { z: .16, len: .40, w: .085, color: L.sash, inner: '#3a0c08', y: .93, trim: L.hem }); D.bracer('#241616', L.hem, { from: .48, to: .86, at: [.92] });
    D.pauldron('#2a1a16', '#d8892c', { side: 'L', r: .082, plates: 2, lift: .008 }); D.strap('#3a1a12', { dir: 1, y: 1.14, off: .040, buckle: '#d8892c' }); }
  // the mantle, from the left shoulder only: the right arm is free
  const cape = { name: 'cape', cols: 8, rows: 13, colorOut: L.out, colorIn: L.inner, trim: L.hem, trimHem: 1, th: .008, grav: 8, drag: .982, wind: 1.2, stiff: 1.0, body: 1.28, bone: 'chest', pleat: 5, amp: .026, rest: (u, t) => { const x = lerp(lerp(-.06, -.16, t), lerp(sx + .09, .44, t), u); return V(x, 1.47 - .03 * u - (.92 + .26 * u) * t, -.19 + .07 * u * u * (1 - t) - .15 * t); } };
  return { id: 'kaizer', A, b, scale: 1.07, lift: .05, sho: sx + .01, weapon: 'brasido', face: { skin, blush: '#c9856a', lash: '#1c0e0a', brow: '#4a140e', eye: L.eye, iris: .80, mouth: 'smirk' }, cloth: [cape] };
};
