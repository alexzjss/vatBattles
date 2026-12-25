import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, hairFit, skull, trousers, boots, rolled, HC } from '../kit/tailor.js';
import { claws } from '../kit/l1.js';
import { stud } from '../kit/l2a.js';
import { strips, sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { fin } from '../kit/l3a.js';
// 301, Satan (scene only; he takes the mind of whoever puts the armour on). A tall full harness of black iron, lame over lame, every edge swept into a
// blade: a closed helm with a narrow slit where two red eyes burn, two long horns swept back over a low row of spines, huge ridged shoulders, clawed
// gauntlets, and behind him a heavy torn mantle with a collar of black fur. His own armour, taken from neither reference.
export default () => {
  const A = avatar({ ...ADULT, build: 1.25, headK: .90, neckK: 1.35, wide: .075, armL: 1.20, hand: 1.28, footK: 1.12 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const iron = '#1c1a22', iron2 = '#100f15', edge = '#474350', black = '#0c0a10', cloth = '#141016', fur = '#1c1820', red = '#ff1e14';
  skull(b, A, black, black);
  b.mesh(body.clip((x, y) => min(ny + .02 - y, wx + .05 - abs(x), y - .09)).push(() => .006), { color: iron2, mat: 5 });
  const plate = (f, off, c = iron, th = .012) => b.mesh(body.clip(f).push(() => off), { color: c, inner: iron2, th, mat: 5 });
  // cuirass: a breastplate that comes to a keel, a gorget, lames down the belly
  b.mesh(body.clip((x, y) => min(y - 1.19, ny - .03 - y, sx - .005 - abs(x)))._relax(10).push((x, y, z) => [.034 + (z > 0 ? .040 * max(0, 1 - abs(x) / .12) * smooth(1.2, 1.3, y) : 0), 0]), { color: iron, inner: iron2, th: .012, mat: 5 });
  for (let i = 0; i < 4; i++) { const y = 1.19 - i * .052; plate((x, yy) => min(yy - (y - .050) + .022 * max(0, 1 - abs(x) / .07), y - yy, .19 - abs(x)), .040 - i * .002, i % 2 ? iron2 : iron); }
  const D = dress(b, A);
  { // the raised edges of the breastplate: two ridges from shoulder to keel
    for (const s of [1, -1]) for (let i = 0; i <= 16; i++) { const t = i / 16, x = s * lerp(.165, .006, t), y = lerp(1.405, 1.235, t ** .8); b.geo(new THREE.SphereGeometry(.0085, 8, 6), 'chest', edge, 4, T(x, y, D.surf(x, y) + .076 + .028 * t)); } }
  for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(.098 + i * .012, .110 + i * .012, .038, 28, 1, true); b.geo(g, 'neck', i % 2 ? iron : edge, 5, T(0, ny + .040 - i * .030, -.004, 0, 0, 0, [1, 1, 1.02])); }
  // tassets over the hips and thighs, each a plate with a point
  b.mesh(waist(A, .950, 1.015, .060), { color: iron2, th: .014, mat: 5 });
  b.geo(new THREE.ConeGeometry(.055, .13, 4), 'hips', edge, 4, T(0, .93, D.surf(0, .97) + .068, Math.PI, Math.PI / 4, 0, [1, 1, .45]));
  both((s, n) => { for (let i = 0; i < 3; i++) plate((x, y) => min(x * s - .045 - i * .006, .3 - x * s, (.94 - i * .085) - y, y - (.82 - i * .085) + .045 * max(0, 1 - abs(x * s - .125) / .06)), .052 - i * .008, i % 2 ? iron2 : iron);
    // thighs, greaves, sabatons, a spike at each knee
    plate((x, y) => min(x * s - .005, .3 - x * s, .70 - y, y - .53), .020); plate((x, y) => min(x * s - .005, .3 - x * s, .47 - y, y - .09), .026);
    const k = J['sh' + n], z = k.z + .062; b.geo(new THREE.SphereGeometry(.070, 16, 10, 0, 6.2832, 0, 1.5), 'sh' + n, edge, 4, T(k.x, k.y, z - .010, Math.PI / 2, 0, 0, [.95, .75, 1.3])); stud(b, 'sh' + n, [k.x, k.y + .012, z + .040], [0, .5, 1], edge, .024, .10);
    fin(b, 'sh' + n, [k.x, .40, k.z + .07], [k.x, .28, k.z + .10], [k.x, .15, k.z + .085], .016, edge, iron);
    // the arm: rerebrace, a fan at the elbow, a vambrace with a blade along it, a clawed gauntlet
    const e = abs(J['fo' + n].x), ax = x => x * s;
    plate((x, y) => min(ax(x) - sx - .07, e - .045 - ax(x), y - 1.1), .024); plate((x, y) => min(ax(x) - e - .035, wx - .015 - ax(x), y - 1.1), .030);
    const E = J['fo' + n]; b.geo(new THREE.SphereGeometry(.060, 14, 10), 'fo' + n, edge, 4, T(E.x, E.y, E.z - .008, 0, 0, 0, [.9, 1, 1])); stud(b, 'fo' + n, [E.x, E.y, E.z - .05], [s * .35, .1, -1], edge, .026, .16);
    for (let i = 0; i < 3; i++) { const x = s * (e + .09 + i * .062); fin(b, 'fw' + n, [x, E.y, E.z - .045], [x + s * .035, E.y, E.z - .11], [x + s * .110, E.y + .006, E.z - .135], .018 - i * .002, edge, iron); }
    b.mesh(body.clip((x, y) => min(ax(x) - wx + .020, y - 1.1)).push(() => .008), { color: iron, th: .006, mat: 5 });
    rolled(b, 'fw' + n, wx - .085, wx - .012, J['ha' + n], s, [[0, .046], [0, .074], [.35, .066], [1, .050], [1, .040]], iron, 20, 5);
    // the pauldron: three broad plates and two blades standing off it
    const u = J['up' + n]; for (let i = 0; i < 3; i++) { const r = .150 - i * .018, a = -s * (.30 + i * .28), x = u.x + s * (i * .052 - .012), y = u.y + .040 - i * .030; b.geo(new THREE.SphereGeometry(r, 24, 10, 0, 6.2832, 0, 1.45), 'up' + n, i % 2 ? iron2 : iron, 5, T(x, y, u.z, 0, 0, a, [1, .80, 1.10])); b.geo(new THREE.TorusGeometry(r * .985, .008, 6, 32), 'up' + n, edge, 4, T(x + s * .010 * i, y + .016, u.z, Math.PI / 2, a, 0, [1, 1.10, 1])); }
    fin(b, 'up' + n, [u.x + s * .02, u.y + .13, u.z], [u.x + s * .12, u.y + .22, u.z - .02], [u.x + s * .15, u.y + .36, u.z - .07], .040, iron, edge);
    fin(b, 'up' + n, [u.x + s * .10, u.y + .09, u.z], [u.x + s * .21, u.y + .13, u.z - .01], [u.x + s * .28, u.y + .24, u.z - .05], .030, iron, edge);
  });
  boots(b, A, { color: iron2, sole: black, top: .16, off: .024 });
  claws(b, A, edge, .062, .011);
  // the mantle: a collar of black fur and two layers of torn cloth to the calves
  for (let i = 0; i < 46; i++) { const a = lerp(62, 298, i / 45) * DEG, S = Math.sin(a), C = Math.cos(a), r = .205 + .02 * (i % 3), y = 1.465 - .03 * abs(S) + .012 * (i % 2); b.lock({ path: [V(S * r * .70, y + .03, C * .10 - .05), V(S * r, y + .012, C * .17 - .07), V(S * r * 1.06, y - .075 - .02 * (i % 3), C * .19 - .09)], w: .034, th: .6, color: fur, tip: black, c: [0, 1.4, 0], bone: 'chest', mat: 0, seg: 8, belly: .4, root: .9, sharp: 1, puff: 0, ridge: 0 }); }
  const cloth_ = [{ name: 'mantle', cols: 11, rows: 14, colorOut: '#3a0a10', colorIn: cloth, th: .010, grav: 9, drag: .982, wind: .8, stiff: 1.4, body: 1.22, bone: 'chest', pleat: 7, amp: .028, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(.30, .52, v), rag = v > .99 ? .10 * abs(Math.sin(u * 17)) : 0; return V(q * w, 1.42 - .03 * q * q - 1.14 * v + rag, -.230 + .07 * q * q * (1 - v * .5) - .20 * v); } }];
  // the helm: closed, a deep slit, red eyes, horns swept back, a row of spines, a jaw that comes to a point
  hairFit(b, A.fm.k, () => {
    const H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    H(new THREE.SphereGeometry(1, 36, 26).scale(.128, .150, .142), iron, 5, 0, 1.678, .004);
    H(new THREE.ConeGeometry(.108, .150, 6).rotateX(Math.PI).scale(1, 1, .95), iron2, 5, 0, 1.540, .040);
    H(new THREE.BoxGeometry(.165, .034, .030), black, 0, 0, 1.662, .132);
    for (const s of [1, -1]) {
      H(new THREE.SphereGeometry(1, 14, 8).scale(.026, .0095, .008), red, 7, s * .040, 1.662, .148, 0, s * .22, s * .30);
      b.lock({ path: [V(0, 1.690, .162), V(s * .048, 1.694, .156), V(s * .100, 1.718, .118), V(s * .138, 1.745, .060)], w: .021, th: .7, color: edge, tip: iron, c: [0, 1.6, 0], mat: 4, seg: 14, belly: .3, root: .9, sharp: .8, puff: 0, ridge: 0 }); // the brow
      b.lock({ path: [V(s * .084, 1.770, .060), V(s * .165, 1.850, .030), V(s * .185, 1.935, -.070), V(s * .150, 2.000, -.200)], w: .038, th: .95, color: iron, tip: '#8a2018', c: [0, 1.68, 0], mat: 5, seg: 22, belly: .12, root: 1, sharp: 1.2, puff: 0, ridge: 0 }); // the horns
      b.lock({ path: [V(s * .110, 1.640, .070), V(s * .152, 1.610, .010), V(s * .160, 1.640, -.070), V(s * .140, 1.700, -.140)], w: .026, th: .4, color: iron2, tip: edge, c: [0, 1.6, 0], mat: 4, seg: 14, belly: .3, root: .9, sharp: 1, puff: 0, ridge: 0 });
      for (let i = 0; i < 4; i++) H(new THREE.BoxGeometry(.0075, .050 - i * .007, .008), black, 0, s * (.018 + i * .017), 1.588 - i * .004, .132 - i * .010, -.25, s * .3, s * .12);
    }
    stud(b, 'head', [0, 1.700, .150], [0, 1, .35], edge, .016, .075);
    for (let i = 0; i < 5; i++) { const a = .15 + i * .42; stud(b, 'head', [0, 1.678 + Math.cos(a) * .146, .004 - Math.sin(a) * .138 + .02], [0, Math.cos(a), -Math.sin(a) - .25], edge, .019, .085 - i * .007); }
  });
  { const P = A.fm.P; for (let i = 0; i < A.fm.n; i++) { P[i * 3] *= .55; P[i * 3 + 1] = 1.64 + (P[i * 3 + 1] - 1.66) * .55; P[i * 3 + 2] *= .55; } } // the face of the mould stays deep inside the helm
  return { id: 'satan', A, b, scale: 1.14, lift: .065, sho: sx + .03, legScale: 1.35, weapon: null, face: { skin: black, blush: black, lash: black, brow: black, eye: { col: black, dark: black, light: black }, iris: .4, sheet: 1 }, cloth: cloth_ };
};
