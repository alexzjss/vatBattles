import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, rng, T, lerp, avatar, ADULT, smooth, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, flames, strandlock } from '../kit/hair.js';
import { surf, boneAt } from '../kit/prologo.js';
// Caim: beekeeper and brewer, veteran of an old holy war. Middle aged, swept-back hair going grey, a grizzled beard, a cream henley, a bottle in his hand. An original face.
WEAPONS.garrafa = () => ({ y0: .02, y1: .26, geo: pieceGeo([[new THREE.CylinderGeometry(.033, .033, .17, 14), '#3a1c0c', 4, T(0, .04, 0)], [new THREE.CylinderGeometry(.013, .033, .050, 14), '#3a1c0c', 4, T(0, .150, 0)], [new THREE.CylinderGeometry(.0125, .013, .070, 12), '#3a1c0c', 4, T(0, .210, 0)], [new THREE.CylinderGeometry(.0145, .0145, .014, 12), '#c9c4b4', 4, T(0, .252, 0)], [new THREE.CylinderGeometry(.0338, .0338, .065, 14, 1, true), '#e8e0cc', 0, T(0, .035, 0)], [new THREE.CylinderGeometry(.0342, .0342, .012, 14, 1, true), '#a82a24', 0, T(0, .050, 0)], [new THREE.CylinderGeometry(.033, .030, .014, 14), '#2a1408', 4, T(0, -.052, 0)]]) });
export default () => {
  const A = avatar({ ...ADULT, headK: .95, wide: .060, neckK: 1.3, build: 1.0, slant: .03, browS: .06, browH: 2.3, browY: -.003, eye: [1.02, .92], lid: .72, jaw: [.006, 1.04] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), R = rng(17), skin = '#d9a88c', hair = '#332c2a', grey = '#8d8884', shirt = '#d9d0bd', shirtIn = '#a89e8a', legs = '#3a3f4c', boot = '#3b2a20';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .07)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, wx - .050 - abs(x), abs(x) < .15 ? ny + .002 - y : 1))._relax(8).push((x, y) => .013 + .008 * smooth(1.12, .96, y)), { color: shirt, inner: shirtIn, th: .006, mat: 0, sim: { grow: (x, y) => .010 + .018 * smooth(1.12, .94, y), pin: (x, y) => max(smooth(1.38, 1.45, y) * (abs(x) < sx + .03), .30, smooth(wx - .09, wx - .06, abs(x))), soft: (x, y) => .3 * smooth(1.1, .94, y), drop: .22 } });
  collar(b, 'neck', '#c2b8a2', t => { const a = (180 - 172 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a); return [[S * .080, ny - .030, C * .076 + .006], [S * .086, ny + .004, C * .082 + .010]]; }, 30, .008, 0);
  // the placket of the henley
  for (let i = 0; i < 4; i++) { const y = ny - .075 - i * .052; b.geo(new THREE.SphereGeometry(.0085, 8, 6).scale(1, 1, .5), boneAt(y), '#f4efe2', 5, T(.004, y, surf(A, 0, y) + .034)); }
  b.mesh(trousers(A, { top: .975, bot: .10, k: prof([.10, .024], [.2, .028], [.5, .024], [.8, .020], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .008 + .026 * near(y, .17, .09), pin: (x, y) => max(smooth(.89, .94, y), .16), soft: (x, y) => .2 * smooth(.45, .15, y), drop: .18 } });
  b.mesh(waist(A, .935, .978, .032), { color: '#2a1d16', th: .010, mat: 5 }); b.geo(new THREE.BoxGeometry(.050, .040, .012), 'hips', '#a89a7a', 4, T(0, .956, surf(A, 0, .956) + .044));
  boots(b, A, { color: boot, sole: '#17100b', top: .20, off: .016 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07, brow: .64, side: .0, nape: -.66 });
    // full, swept back from a low hairline
    flames(b, hair, '#4a423e', [
      { el: -14, az: [105, 255], n: 7, L: .10, w: .042, rise: .2, dir: [0, -.9, -.2], curl: [0, .3, -.3] },
      { el: 16, az: [86, 274], n: 10, L: .13, w: .046, rise: .25, dir: [0, -.5, -.9], curl: [0, .1, -.1] },
      { el: 44, az: [70, 290], n: 10, L: .14, w: .048, rise: .25, dir: [0, -.1, -1], curl: [0, -.1, 0] },
      { el: 62, az: [-70, 70], n: 7, L: .16, w: .048, rise: .42, dir: [0, .15, -1], curl: [0, -.4, -.2], fan: .3 },
      { el: 80, az: [-130, 130], n: 6, L: .15, w: .048, rise: .25, dir: [0, 0, -1], curl: [0, -.4, 0], fan: .4 },
      { el: 56, az: [-42, 42], n: 6, L: .15, w: .044, rise: .34, dir: [0, .5, -1], curl: [0, -.3, -.2], fan: .3 },
    ], { seed: 71 });
    // the front, rising off the forehead in one wave
    for (let i = -4; i <= 4; i++) { const x = i * .019, d = abs(i) * .005; strandlock(b, i % 3 ? hair : '#4a423e', hair, [V(x, 1.738 - d * 1.6, .112 - d * 2.2), V(x * 1.08, 1.792 - d, .112 - d * 2), V(x * 1.2, 1.818 - d * 1.5, .030), V(x * 1.15, 1.775 - d, -.085)], .022, { th: .4, seg: 16, root: .8 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) strandlock(b, grey, grey, [V(s * .104, 1.748 - i * .022, .060), V(s * .128, 1.740 - i * .024, .010), V(s * .122, 1.705 - i * .028, -.055), V(s * .095, 1.680 - i * .030, -.098)], .019, { th: .25, seg: 14 });
    // the beard: rows of short locks along the jaw, darker at the sideburns, pale on the chin
    const tuft = (p, q, w, c) => b.lock({ path: [V(...p), V(lerp(p[0], q[0], .5) * 1.06, lerp(p[1], q[1], .45), lerp(p[2], q[2], .5) + .014), V(...q)], w, color: c, tip: c === hair ? '#5a524e' : '#c4beb6', c: [0, 1.60, -.02], th: .55, seg: 8, belly: .35, puff: .5, ridge: .4 });
    for (const s of [-1, 1]) { tuft([s * .100, 1.625, .040], [s * .096, 1.545, .052], .017, hair); tuft([s * .096, 1.580, .052], [s * .078, 1.512, .076], .022, hair); tuft([s * .082, 1.555, .070], [s * .058, 1.488, .096], .024, grey); tuft([s * .064, 1.540, .086], [s * .036, 1.470, .108], .026, grey);
      // moustache
      tuft([s * .004, 1.556, .128], [s * .052, 1.528, .108], .0115, hair); }
    for (let i = -2; i <= 2; i++) tuft([i * .019, 1.516, .108 - abs(i) * .006], [i * .020, 1.452 + abs(i) * .008, .104 - abs(i) * .006], .024, i % 2 ? grey : '#a9a39c');
  });
  // beekeeper and brewer: a tool belt, a smoker's flask, rolled cloth bracers, the old war's tag
  { const D = dress(b, A); D.belt('#4a2c1c', { y: .965, off: .044, metal: '#a8803c' }); D.pouch('#6a4428', '#3a261c', { x: -.15 }); D.roll('#8d8a86', '#3a261c', { y: .93, len: .10, r: .040, off: .07, tilt: 1.57 }); D.pendant('#3a3a42', '#b8bcc8', { shape: 'tag', y: 1.27, off: .030 }); D.bracer('#4a2c1c', null, { side: 'L', from: .66, to: .95 }); }
  return { id: 'caim', A, b, scale: 1.02, lift: .035, sho: sx + .01, weapon: 'garrafa', face: { skin, blush: '#b97a66', lash: '#1d1614', brow: '#3a302c', eye: { col: '#8fc2e8', dark: '#2f5a80', light: '#e4f6ff' }, iris: .72, sheet: 1, mouthW: 44, lines: (g, ln) => { g.globalAlpha = .45; for (const s of [1, -1]) { const X = x => 512 + s * x; ln(g, '#6a3a2a', 4, [[X(96), 622], [X(160), 646], [X(222), 624]]); ln(g, '#6a3a2a', 4, [[X(62), 660], [X(104), 720], [X(112), 780]]); } for (const y of [318, 360]) ln(g, '#6a3a2a', 4, [[400, y + 10], [512, y], [624, y + 10]]); } }, cloth: [] };
};
