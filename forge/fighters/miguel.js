import { THREE, Builder, V, T, lerp, DEG, prof, smooth, both, avatar, ADULT, min, max, abs, collar, boots, hairFit, trousers, near, skull, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { dress } from '../kit/dress.js';
import { hoop, lames, reach, boneAt } from '../kit/l2b.js';
import { hipSword } from '../kit/l3e.js';
// 331, the Templar Miguel: white hair, rose eyes, white and gold harness under a white surcoat with a red cross, and a halo broken in pieces behind his head.
export default () => {
  const A = avatar({ ...ADULT, build: .95, headK: .98, neckK: 1.14, wide: .030, slant: .04, browS: .06, eye: [1.14, 1.06], lid: .74 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f0d4c6', hair = '#eceaf2', sheen = '#ffffff', white = '#e6e3da', white2 = '#b9b6b4', steel = '#cdd0da', gold = '#c9a24e', red = '#a81620', dark = '#2a2830', leather = '#4a3630';
  skull(b, A, '#c9c6d4', skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx + .070 - abs(x))).push(() => .006), { color: dark, mat: 0 });
  collar(b, 'neck', white, t => { const a = (180 - 164 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .082, ny - .016, C * .078 + .004], [S * .086, ny + .052, C * .082 + .006]]; }, 30, .008, 0);
  collar(b, 'neck', gold, t => { const a = (180 - 164 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .087, ny + .047, C * .083 + .006], [S * .088, ny + .060, C * .084 + .006]]; }, 30, .009, 4);
  b.mesh(trousers(A, { top: .975, bot: .36, k: prof([.36, .014], [.55, .026], [.80, .020], [1.0, .010]) }), { color: white2, th: .005, mat: 0 });
  boots(b, A, { color: white, sole: '#4a4048', top: .40, off: .020, cuff: gold });
  // the surcoat: a fitted white tunic, the red cross on breast and back
  const cross = (x, y, z, c) => { const k = abs(x) < .026 && y > 1.03 && y < 1.385 ? 1 : abs(y - 1.265) < .027 && abs(x) < .105 ? 1 : 0; return k ? c.set(red) : c; };
  b.mesh(body.clip((x, y) => min(y - .95, ny - .020 - y, sx + .03 - abs(x))).push(() => .024), { color: white, inner: white2, th: .008, mat: 0 });
  { const sheetCross = (z0, sgn) => { const bar = (x0, x1, y0, y1) => { const n = 5, m = 12; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = lerp(x0, x1, (i + .5) / n), y = lerp(y0, y1, (j + .5) / m), z = reach(A, x, y, sgn < 0) + sgn * .030; b.geo(new THREE.BoxGeometry((x1 - x0) / n * 1.15, (y1 - y0) / m * 1.2, .006), boneAt(y), red, 0, T(x, y, z)); } }; bar(-.024, .024, 1.05, 1.39); bar(-.10, .10, 1.25, 1.295); }; sheetCross(0, 1); sheetCross(0, -1); }
  hoop(b, A, .996, 1.014, { off: .040, color: gold, m: 1 });
  const D = dress(b, A);
  D.belt(leather, { y: .975, h: .046, off: .050, metal: gold }); D.pouch(leather, '#2e221e', { x: -.17, off: .075 });
  // the tabard hanging front and back, the cross carried down
  const tab = (name, z, sgn) => ({ name, cols: 7, rows: 13, colorOut: white, colorIn: white2, trim: gold, trimHem: 1, th: .007, grav: 9, drag: .983, wind: .6, stiff: 1.0, body: 1.16, bone: 'hips', flat: 1, rest: (u, v) => V((u - .5) * .22 * (1 + .25 * v), .96 - .46 * v - .05 * (1 - abs(u - .5) * 2) * v, z + sgn * .06 * v) });
  // the back cape, short, from the shoulders
  const cape = { name: 'cape', cols: 8, rows: 13, colorOut: white, colorIn: white2, trim: gold, trimHem: 1, th: .008, grav: 8, drag: .982, wind: 1.1, stiff: 1.0, body: 1.24, bone: 'chest', pleat: 4, amp: .022, rest: (u, t) => V(lerp(-.20 - .09 * t, .20 + .09 * t, u), 1.45 - .82 * t, -.19 - .13 * t) };
  // armour: gorget, pauldrons of three lames, vambraces, knees and greaves
  hoop(b, A, 1.40, 1.450, { off: .026, color: steel, th: .008, wide: .12 }); hoop(b, A, 1.398, 1.410, { off: .034, color: gold, wide: .12, m: 1 });
  D.pauldron(white, gold, { r: .092, plates: 3, lift: .010 });
  both((s, n) => { const h = J['ha' + n];
    rolled(b, 'fw' + n, wx - .205, wx - .018, h, s, [[0, .034], [0, .052], [.4, .054], [1, .038], [1, .028]], white, 22, 4); for (const x of [.207, .120, .030]) rolled(b, 'fw' + n, wx - x, wx - x + .012, h, s, [[0, .036], [0, .058 - (.21 - x) * .07], [1, .058 - (.21 - x) * .07], [1, .036]], gold, 22, 4);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .014), y - 1.2)).push(() => .006), { color: white2, th: .003, mat: 5 });
    D.knee(steel, gold, { side: n }); const k = J['sh' + n]; b.geo(new THREE.CylinderGeometry(.078, .064, .29, 16, 1, true, -1.7, 3.4), 'sh' + n, white, 4, T(k.x, k.y - .205, k.z - .002)); b.geo(new THREE.BoxGeometry(.011, .28, .011), 'sh' + n, gold, 4, T(k.x, k.y - .205, k.z + .072, -.05));
  });
  hipSword(b, { color: white, metal: gold, grip: '#3a2a2e', wrap: red, x: .225, z: -.01 });
  // the broken halo: arcs of light that do not touch, floating behind the head
  { const cy = A.J.head.y + .185, z = -.185, lit = '#ffe7a0';
    for (const [a0, len, r, dz, dr] of [[.20, 1.05, .175, 0, 0], [1.50, .62, .178, -.012, .008], [2.45, .34, .170, .006, -.004], [3.40, .88, .176, -.004, .004], [4.62, .26, .190, .010, .012], [5.35, .66, .172, -.008, 0]]) { b.geo(new THREE.TorusGeometry(r + dr, .0085, 6, 30, len), 'head', lit, 7, T(0, cy + dr, z + dz, 0, 0, a0)); b.geo(new THREE.TorusGeometry(r + dr - .022, .0028, 4, 24, len * .7), 'head', gold, 7, T(0, cy + dr, z + dz, 0, 0, a0 + len * .2)); }
    for (const [a, r, k] of [[1.38, .215, 1], [2.95, .150, .8], [3.05, .225, .6], [4.42, .200, .9], [6.10, .225, .7]]) b.geo(new THREE.OctahedronGeometry(.017 * k), 'head', lit, 7, T(Math.cos(a) * r, cy + Math.sin(a) * r, z, 0, 0, a, [2.2, .7, .5])); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.08, brow: .56, side: -.10, nape: -.66 });
    // a straight soft cut: a full fringe down to the brows, locks over the ears, short at the nape
    lay(b, hair, sheen, [[18, 9, 70, .050, .05, -.006], [48, 14, 74, .048, .09, -.008], [82, 16, 60, .042, .12, -.004]], { seed: 4, k: 1.11, brow: .60, side: -.45, nape: -.80, swirl: 7 });
    for (const [x0, x1, y1, w] of [[-.050, -.104, 1.640, .030], [-.034, -.064, 1.636, .030], [-.016, -.028, 1.630, .028], [.002, .006, 1.642, .024], [.018, .040, 1.632, .028], [.036, .070, 1.646, .030], [.052, .106, 1.638, .030]]) strandlock(b, hair, sheen, [V(x0 * .6, 1.800, .040), V(x0, 1.780, .108), V(lerp(x0, x1, .7), 1.710, .138), V(x1, y1, .128)], w, { th: .24, seg: 22 });
    for (const s of [1, -1]) { strandlock(b, hair, sheen, [V(s * .096, 1.755, .040), V(s * .130, 1.670, .046), V(s * .122, 1.580, .060), V(s * .104, 1.520, .082)], .032, { th: .3, seg: 20 }); strandlock(b, hair, sheen, [V(s * .090, 1.760, -.040), V(s * .134, 1.660, -.040), V(s * .110, 1.560, -.050)], .036, { th: .3, seg: 16 }); }
  });
  return { id: 'miguel', A, b, scale: 1.0, lift: .05, sho: sx + .02, weapon: null, legScale: 1.25, face: { skin, blush: '#e0a0a0', lash: '#8a7a92', brow: '#b4aec0', eye: { col: '#f0306e', dark: '#8a0a38', light: '#ffc0d8' }, iris: .96, sheet: 1, mouthW: 30 }, cloth: [cape, tab('tabF', .172, 1), tab('tabB', -.175, -1)] };
};
