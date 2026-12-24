import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, min, max, abs, waist, collar, boots, hairFit, skull, armF, skinPart, trousers, near, rolled, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, strandlock, drape, lay } from '../kit/hair.js';
import { WOMAN, tail } from '../kit/norte.js';
// Seraphine, Yaksha of Ice: pale blue hair to the shoulders held by a dark band, a fitted midnight-blue coat with silver edges over a white high collar, one layered shoulder guard, a short cape off the other,
// dark trousers, silver greaves, and a blue greatsword taller than her hips. Cold, upright, no ornament she does not need.
WEAPONS.azure = () => { const plate = (pts, d = .022) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: true, bevelThickness: .006, bevelSize: .010, bevelOffset: -.010, bevelSegments: 1 }).translate(0, 0, -d / 2); g.deleteAttribute('uv'); return g.rotateY(-Math.PI / 2); };
  return { y0: .22, y1: 1.34, geo: pieceGeo([[plate([[-.052, .14], [-.094, .30], [-.078, 1.14], [0, 1.36], [.078, 1.14], [.094, .30], [.052, .14]]), '#2f6fd0', 4], [plate([[-.026, .18], [-.040, .34], [-.030, 1.10], [0, 1.24], [.030, 1.10], [.040, .34], [.026, .18]], .034), '#17386e', 4], [new THREE.BoxGeometry(.040, .86, .012), '#8fe0ff', 7, T(0, .66, 0)],
    ...[1, -1].map(s => [plate([[s * .050, .15], [s * .105, .20], [s * .082, 1.10], [s * .070, 1.12], [s * .086, .30], [s * .050, .15]], .010), '#cfe4ff', 4]),
    [new THREE.BoxGeometry(.050, .046, .26), '#c4ccda', 4, T(0, .12, 0)], ...[1, -1].map(s => [new THREE.ConeGeometry(.024, .11, 4), '#c4ccda', 4, T(0, .150, s * .160, s * 1.05)]), [new THREE.OctahedronGeometry(.038), '#8fe0ff', 7, T(0, .12, 0, 0, 0, 0, [.8, 1, 1])],
    [new THREE.CylinderGeometry(.020, .019, .34, 10), '#16203c', 0, T(0, -.075, 0)], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.TorusGeometry(.0205, .0036, 5, 12), '#c4ccda', 4, T(0, -.21 + i * .055, 0, Math.PI / 2 + .3)]), [new THREE.OctahedronGeometry(.036), '#c4ccda', 4, T(0, -.270, 0, 0, 0, 0, [1, 1.2, 1])]]) }; };
export default () => {
  const A = avatar({ ...WOMAN, build: .42, headK: 1.0, neckK: .92, wide: .008, hand: .98, slant: .08, browS: .10, eye: [1.14, 1.14], arm: prof([0, 1.12], [.3, 1.08], [.6, 1.04], [1, .96]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f4d6c6', hair = '#7ea6c8', tip = '#bcd4e8', deep = '#385a80', navy = '#1d2c58', dark = '#121a36', white = '#e9edf5', silver = '#b9c4d8', ice = '#7fb8e8', leather = '#1a1c28';
  skull(b, A, deep, skin, .075); b.mesh(skinPart(A, armF(wx - .075)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .96, ny + .03 - y, sx - .01 - abs(x))).push(() => .004), { color: white, mat: 0 });
  collar(b, 'neck', white, t => { const a = (180 - 162 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .056, ny - .012, C * .052 + .006], [S * .060, ny + .044, C * .056 + .010]]; }, 30, .005, 0);
  // the coat: fitted, open from the collarbone, long sleeves, silver on every edge
  const open = y => .006 + .066 * smooth(1.27, 1.46, y);
  b.mesh(body.clip((x, y, z) => min(y - .985, ny - .010 - y, wx - .080 - abs(x), z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push((x, y) => .014), { color: navy, inner: dark, th: .006, mat: 5 });
  const D = dress(b, A);
  both(s => { b.strip(Array.from({ length: 13 }, (_, i) => { const t = i / 12, y = lerp(1.452, .99, t), x = s * (open(y) + .004), z = D.surf(x, y) + .019; return [[x, y, z], [x + s * .011, y, z - .001]]; }), y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine', silver, 4, .003);
    for (let i = 0; i < 3; i++) { const y = 1.22 - i * .065; b.geo(new THREE.BoxGeometry(.050, .011, .008), y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : 'spine', silver, 4, T(s * .030, y, D.surf(s * .03, y) + .022)); } });
  b.mesh(body.clip((x, y) => min(y - 1.15, abs(x) - .11, sx - .02 - abs(x), ny - .03 - y)).push(() => .016), { color: ice, th: .003, mat: 5 });
  // a clasp of ice at the throat
  { const z = D.surf(0, 1.40) + .024; b.geo(new THREE.OctahedronGeometry(.020), 'chest', '#9fe8ff', 7, T(0, 1.395, z, 0, 0, 0, [.8, 1.3, .6])); b.geo(new THREE.TorusGeometry(.024, .005, 6, 6), 'chest', silver, 4, T(0, 1.395, z - .004)); }
  both((s, n) => { rolled(b, 'fw' + n, wx - .165, wx - .055, J['ha' + n], s, [[0, .030], [0, .047], [.3, .050], [1, .037], [1, .028]], silver, 22, 4); b.mesh(body.clip((x, y) => min(s * x - (wx - .060), y - 1.2)).push(() => .0034), { color: leather, th: .003, mat: 5 }); });
  D.pauldron('#26386c', silver, { side: 'L', r: .082, plates: 3, lift: .006 });
  // belt, the split tails of the coat, dark trousers, tall boots with silver greaves
  b.mesh(waist(A, .960, 1.005, .036), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.CylinderGeometry(.028, .028, .012, 6), 'hips', silver, 4, T(0, .982, D.surf(0, .98) + .056, Math.PI / 2));
  b.mesh(trousers(A, { top: .99, bot: .30, k: prof([.30, .006], [.6, .008], [.9, .010], [1.0, .008]) }), { color: dark, inner: '#0c1024', th: .004, mat: 5 });
  boots(b, A, { color: leather, sole: '#08090e', top: .52, off: .012, cuff: silver });
  both((s, n) => { const k = J['sh' + n]; b.geo(new THREE.CylinderGeometry(.062, .048, .30, 16, 1, true, -1.1, 2.2), 'sh' + n, silver, 4, T(k.x, k.y - .19, k.z + .010)); b.geo(new THREE.SphereGeometry(.052, 16, 10, 0, 6.2832, 0, 1.4), 'sh' + n, silver, 4, T(k.x, k.y + .006, k.z + .030, Math.PI / 2, 0, 0, [.9, .7, 1.25])); });
  const cloth = [tail('t1', 34, 108, { y0: .97, len: .46, r0: .150, r1: .225, color: navy, inner: '#2c4a78', trim: silver, trimHem: 1, cols: 5 }), tail('t2', -108, -34, { y0: .97, len: .46, r0: .150, r1: .225, color: navy, inner: '#2c4a78', trim: silver, trimHem: 1, cols: 5 }), tail('t3', 122, 238, { y0: .97, len: .66, r0: .156, r1: .260, color: navy, inner: '#2c4a78', trim: silver, trimHem: 1, cols: 7 }),
    { name: 'cape', cols: 9, rows: 13, colorOut: '#4f7aa6', colorIn: '#2c4a70', trim: white, trimHem: 1, th: .009, grav: 9.5, drag: .980, wind: .9, stiff: 1.5, body: 1.18, bone: 'chest', rest: (u, v) => V(lerp(-sx - .050, .020 + .08 * v, u) - .06 * v * (1 - u), 1.450 - .012 * (1 - u) - .66 * v - .10 * v * (1 - u), -.135 + .055 * (1 - u) * (1 - u) * (1 - v) - .14 * v) }];
  b.geo(new THREE.CylinderGeometry(.026, .028, .014, 16), 'chest', silver, 4, T(-.140, 1.432, .085, Math.PI / 2 - .35, 0, .25));
  hairFit(b, A.fm.k, () => {
    shell(b, deep, { k: 1.07, brow: .58, side: -.04, nape: -.70 });
    lay(b, hair, tip, [[10, 10, 68, .046, .26, .010], [38, 13, 70, .046, .24, .000], [68, 15, 62, .044, .22, -.004], [98, 16, 52, .040, .30, .010]], { seed: 14, k: 1.10, brow: .62, side: -.42, swirl: 12 });
    // fringe swept to one side, two locks to the collarbone, a soft bob turned in behind and one long strand
    drape(b, hair, tip, [[-44, 58, -.096, 1.652, .028, .024], [-26, 66, -.060, 1.668, .030, .030], [-8, 72, -.006, 1.650, .030, .032, .016], [10, 72, .040, 1.642, .030, .032, .022], [28, 66, .076, 1.652, .028, .028, .014], [46, 58, .100, 1.648, .026, .022]]);
    for (const s of [-1, 1]) strandlock(b, hair, tip, [V(s * .094, 1.742, .070), V(s * .130, 1.640, .080), V(s * .114, 1.550, .092), V(s * .130, 1.455, .108)], .022, { th: .30, seg: 20 });
    for (let i = 0; i < 13; i++) { const a = lerp(88, 272, i / 12) * DEG, S = Math.sin(a), C = Math.cos(a); b.lock({ path: [V(S * .106, 1.720, C * .116), V(S * .148, 1.620, C * .158), V(S * .136, 1.540 - (i % 2) * .016, C * .148), V(S * .092, 1.520 - (i % 2) * .02, C * .108)], w: .040, color: hair, tip, c: [0, 1.6, 0], bone: 'head', th: .34, thTip: .4, seg: 18, belly: .5, root: .7, sharp: .85, puff: .45, ridge: .4, st: i * 2 }); }
    strandlock(b, hair, tip, [V(-.050, 1.640, -.120), V(-.120, 1.520, -.150), V(-.100, 1.380, -.165), V(-.150, 1.270, -.170)], .034, { th: .34, seg: 26 });
    const band = new THREE.TorusGeometry(.126, .012, 6, 30, Math.PI * 1.04).rotateZ(-.06); band.scale(1.02, 1.04, 1.4); b.geo(band, 'head', dark, 5, T(0, 1.690, .012, -.18));
    for (let i = 0; i < 3; i++) b.geo(new THREE.ConeGeometry(.012, .085 - i * .018, 4), 'head', '#cfe8ff', 4, T(.118 + i * .006, 1.780 - i * .030, .030 - i * .016, 0, 0, -.55 - i * .25, [1, 1, .4]));
  });
  return { id: 'seraphine', A, b, scale: .985, lift: .05, sho: sx + .01, weapon: 'azure', face: { skin, blush: '#e6a2a4', lash: '#1a2c50', brow: '#4a6c98', eye: { col: '#8a5ac8', dark: '#2e1860', light: '#c8a8f0' }, iris: .90, sheet: 1, mouthW: 40 }, cloth };
};
