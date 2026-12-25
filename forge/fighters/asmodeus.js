import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, rolled, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { drape, shell, strandlock } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { lames, hoop, skirtPlates, reach, shaft } from '../kit/l2b.js';
// 214, Asmodeus, who leads the hunters' squad: crimson plate edged in old gold, black under it, a long split coat tail, white-streaked black hair swept back,
// red eyes, and a tall lance: red shaft, gold guard, a long leaf blade with two hooked wings.
const RED = '#8c141a', RED2 = '#5e0c12', GOLD = '#b08a3c', BLACK = '#17141a', STEEL = '#dce3ee';
WEAPONS.asmolance = () => { const plate = (pts, d = .014) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: true, bevelThickness: .004, bevelSize: .007, bevelOffset: -.007, bevelSegments: 1 }).translate(0, 0, -d / 2); g.deleteAttribute('uv'); return g.rotateY(-Math.PI / 2); };
  return { y0: .80, y1: 1.62, geo: pieceGeo([...shaft('#9a161c', GOLD, [-.70, 1.00]),
    [new THREE.CylinderGeometry(.026, .020, .12, 10), GOLD, 4, T(0, 1.01, 0)], [new THREE.OctahedronGeometry(.030), '#46d88a', 7, T(0, 1.085, 0, 0, 0, 0, [.9, 1.2, .9])],
    [plate([[-.030, 1.10], [-.062, 1.20], [-.040, 1.42], [0, 1.66], [.040, 1.42], [.062, 1.20], [.030, 1.10]]), STEEL, 4], [plate([[-.009, 1.12], [-.013, 1.36], [0, 1.52], [.013, 1.36], [.009, 1.12]], .022), GOLD, 4],
    ...[1, -1].flatMap(s => [[plate([[s * .030, 1.06], [s * .120, 1.09], [s * .155, 1.19], [s * .128, 1.31], [s * .116, 1.20], [s * .085, 1.17], [s * .100, 1.245], [s * .048, 1.15], [s * .030, 1.12]]), GOLD, 4], [plate([[s * .032, 1.02], [s * .095, .96], [s * .078, 1.02], [s * .036, 1.07]]), STEEL, 4]]),
    [new THREE.CylinderGeometry(.022, .022, .06, 10), GOLD, 4, T(0, -.70, 0)], [bladeGeo(0, .16, .022, 0, .12, 1), STEEL, 4, T(0, -.73, 0, Math.PI)], ...[1, -1].map(s => [new THREE.ConeGeometry(.012, .085, 4), GOLD, 4, T(0, -.74, s * .040, Math.PI + s * .7)])]) }; };
export default () => {
  const A = avatar({ ...ADULT, build: 1.3, headK: .92, slant: .12, browS: .28, eye: [1.04, .90], lid: .64, jaw: [.012, .93] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#dcb69e', hair = '#1a1618', sheen = '#6a5c62', streak = '#d8d4da';
  skull(b, A, hair, skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .010 - y, wx + .070 - abs(x))).push(() => .006), { color: BLACK, mat: 0 });
  collar(b, 'neck', BLACK, t => { const a = (180 - 170 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .082, ny - .020, C * .078 + .004], [S * .084, ny + .056, C * .080 + .006]]; }, 30, .006, 0);
  b.mesh(trousers(A, { top: .99, bot: .34, k: prof([.34, .014], [.50, .030], [.75, .022], [1.0, .012]) }), { color: BLACK, th: .005, mat: 0 });
  boots(b, A, { color: '#1c141a', sole: '#0b0709', top: .34, off: .018 });
  // cuirass: two red plates with gold edges, lames over the belly
  lames(b, A, { y0: 1.02, y1: 1.20, n: 3, color: RED2, edge: GOLD, off: .016 });
  hoop(b, A, 1.196, 1.392, { off: .034, color: RED, th: .014, wide: .19 }); hoop(b, A, 1.384, 1.402, { off: .042, color: GOLD, wide: .19, m: 1 }); hoop(b, A, 1.190, 1.208, { off: .042, color: GOLD, wide: .19, m: 1, dip: .03 });
  { const z = reach(A, 0, 1.31) + .044; b.geo(new THREE.ConeGeometry(.030, .11, 3), 'chest', GOLD, 4, T(0, 1.295, z, Math.PI, 0, 0, [1, 1, .35])); for (const s of [-1, 1]) b.geo(new THREE.ConeGeometry(.016, .11, 4), 'chest', GOLD, 4, T(s * .052, 1.34, z - .002, 0, 0, -s * 1.25, [1, 1, .35])); b.geo(new THREE.OctahedronGeometry(.018), 'chest', '#ff3a2a', 7, T(0, 1.348, z + .006, 0, 0, 0, [1, 1.3, .6])); }
  // the high gorget and the pauldrons: three curved plates, the top one with a raised blade
  hoop(b, A, 1.40, 1.452, { off: .012, color: RED2, th: .008, wide: .10, from: .55, to: 5.73 });
  both((s, n) => { const u = J['up' + n], h = J['ha' + n];
    for (let i = 0; i < 3; i++) { const q = .098 - i * .010, x = u.x + s * (.012 + i * .045), y = u.y + .034 - i * .014, a = -s * (.36 + i * .18);
      b.geo(new THREE.SphereGeometry(q, 20, 8, 0, Math.PI * 2, 0, Math.PI * .46), 'up' + n, i ? RED : RED2, 5, T(x, y, u.z, 0, 0, a, [1, .80, 1.10])); b.geo(new THREE.TorusGeometry(q * .985, .0065, 5, 26), 'up' + n, GOLD, 4, T(x + s * .004, y + .009, u.z, Math.PI / 2, a, 0, [1, 1.08, 1])); }
    b.geo(new THREE.ConeGeometry(.030, .16, 4), 'up' + n, GOLD, 4, T(u.x + s * .050, u.y + .150, u.z - .006, 0, 0, -s * .75, [.45, 1, 1]));
    rolled(b, 'fw' + n, wx - .230, wx - .010, h, s, [[0, .036], [0, .058], [.3, .062], [1, .040], [1, .030]], RED, 22, 4); for (const x of [.232, .125, .022]) rolled(b, 'fw' + n, wx - x, wx - x + .013, h, s, [[0, .040], [0, .064 - (.23 - x) * .09], [1, .064 - (.23 - x) * .09], [1, .040]], GOLD, 22, 4);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .012), y - 1.2)).push(() => .005), { color: '#2a161a', th: .003, mat: 5 });
    const k = J['sh' + n]; b.geo(new THREE.CylinderGeometry(.080, .064, .30, 16, 1, true, -1.9, 3.8), 'sh' + n, RED, 5, T(k.x, k.y - .215, k.z - .004)); b.geo(new THREE.BoxGeometry(.012, .29, .012), 'sh' + n, GOLD, 4, T(k.x, k.y - .215, k.z + .070, -.05));
    b.geo(new THREE.SphereGeometry(.066, 16, 8, 0, 6.2832, 0, 1.5), 'sh' + n, RED2, 5, T(k.x, k.y, k.z + .030, Math.PI / 2, 0, 0, [1, .75, 1.25])); b.geo(new THREE.ConeGeometry(.022, .10, 4), 'sh' + n, GOLD, 4, T(k.x, k.y + .055, k.z + .082, .5, 0, 0, [1, 1, .4]));
  });
  b.mesh(waist(A, .960, 1.020, .050), { color: '#2a161a', th: .012, mat: 5 }); b.geo(new THREE.CylinderGeometry(.036, .036, .014, 6), 'hips', GOLD, 4, T(0, .99, reach(A, 0, .99) + .070, Math.PI / 2));
  skirtPlates(b, { n: 8, rows: 3, top: .965, len: .27, r0: .188, r1: .240, color: RED, edge: GOLD, a0: 6.2832 / 16, skip: a => Math.cos(a) < -.3 });
  // the coat tails: two long panels of black lined in red, behind
  const panel = (name, x) => ({ name, cols: 6, rows: 14, colorOut: '#1c1418', colorIn: RED2, th: .007, grav: 8, drag: .984, wind: .9, stiff: 1.0, body: 1.18, bone: 'hips', flat: 1, rest: (u, v) => V(x + (u - .5) * .17 * (1 + .25 * v) - x * .1 * v, 1.00 - .72 * v - .05 * v * abs(u - .5), -.185 - .13 * v) });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07, brow: .58 });
    // swept back to the nape, a few long locks on the shoulders, one pale streak
    for (let i = 0; i < 26; i++) { const q = i / 25, a = lerp(-2.6, 2.6, q), S = Math.sin(a), C = Math.cos(a), f = max(0, C), end = 1.55 - .07 * abs(Math.sin(i * 2.7));
      strandlock(b, i === 15 || i === 16 ? '#a8a4ac' : hair, i === 15 || i === 16 ? streak : sheen, [V(S * .070, 1.775 + .02 * f, C * .100), V(S * .125, 1.800 - abs(S) * .06, C * .085 - .05 * f), V(S * .135, 1.680, -.10 - .03 * f), V(S * .115, end, -.115)], .030, { th: .3, seg: 20, sharp: .7 }); }
    drape(b, hair, sheen, [[-40, 66, -.118, 1.590, .030, .050, -.02, -.012], [-16, 70, -.088, 1.668, .034, .046, -.03, -.008], [6, 70, -.040, 1.712, .034, .040, -.03, -.006], [24, 68, .060, 1.718, .034, .040, .02, .006], [44, 64, .104, 1.670, .030, .046, .02, .010], [62, 56, .124, 1.600, .022, .050, .01, .012]]);
  });
  return { id: 'asmodeus', A, b, scale: 1.04, lift: .06, sho: sx + .02, weapon: 'asmolance', face: { skin, blush: '#b87466', lash: '#14090c', brow: '#1e1214', eye: { col: '#e0141c', dark: '#5c0308', light: '#ff9a80' }, iris: .74, sheet: 1, mouthW: 38 }, cloth: [panel('tailL', .105), panel('tailR', -.105)] };
};
