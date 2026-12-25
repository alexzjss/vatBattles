import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, skull, rolled } from '../kit/tailor.js';
import { sword, scabbard, cord } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { bodice, armCloth, hands, legsClose, legsLoose, turned } from '../kit/l3c.js';
// 317, Jiraiya, the ninja in red and gold armour: a full lacquered helm with a pale visor, rows of red plates on the chest, gold on the edges,
// white cloth wrapping the upper arms, dark mail on forearms and shins, a straight blade across the back.
// Original design: the reference gives the red, the gold, the white and the visor; the helm and the plates are our own.
export default () => {
  const A = avatar({ ...ADULT, build: .95, headK: .93, neckK: 1.28, wide: .050 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c99a7c', red = '#841a1c', red2 = '#4e1012', gold = '#a8833e', gold2 = '#76592a', white = '#dcd8d0', mail = '#3a3a42', mail2 = '#24242a', black = '#161418', visor = '#8ee8e0';
  skull(b, A, black, black); hands(b, A, mail2, wx - .06);
  const weave = (x, y, z, c) => (Math.floor(y * 90) + Math.floor((Math.atan2(z, x) * 9 + x * 40))) % 2 ? c.set(mail2) : c;
  bodice(b, A, black, { wide: .02 });
  // mail on the forearms, white cloth above the elbow
  armCloth(b, A, white, { from: sx - .02, to: ex + .02, off: .010 });
  b.mesh(body.clip((x, y) => min(abs(x) - ex, wx - .010 - abs(x), y - 1.0)).push(() => .007), { color: mail, th: .003, colorFn: weave });
  legsClose(b, A, black);
  legsLoose(b, A, red2, { top: 1.0, bot: .50, k: [[.50, .010], [.62, .040], [.85, .034], [1.0, .012]] });
  b.mesh(body.clip((x, y) => min(.50 - y, y - .09, .3 - abs(x))).push(() => .008), { color: mail, th: .003, colorFn: weave });
  boots(b, A, { color: black, sole: '#08070a', top: .20, off: .012, low: 1, cuff: gold2 });
  // the cuirass: a red breastplate and lacquered rows below it, each edged in gold
  b.mesh(body.clip((x, y) => min(y - 1.165, ny - .040 - y, .155 - abs(x) - max(0, y - 1.34) * .5))._relax(9).push(() => .030), { color: red, inner: red2, th: .012, mat: 5 });
  for (let i = 0; i < 3; i++) { const y = 1.135 - i * .042; b.mesh(waist(A, y - .019, y + .019, .030 + i * .003), { color: red, th: .010, mat: 5 }); b.mesh(waist(A, y - .022, y - .014, .040 + i * .003), { color: gold, th: .006, mat: 4 }); }
  for (const s of [-1, 1]) cord(b, 'chest', gold, [[s * .005, 1.205, .172], [s * .070, 1.300, .172], [s * .140, 1.375, .125]], .0065);
  b.geo(new THREE.CylinderGeometry(.038, .038, .016, 8), 'chest', gold, 4, T(0, 1.300, .185, Math.PI / 2)); b.geo(new THREE.OctahedronGeometry(.020), 'chest', red, 5, T(0, 1.300, .197, 0, 0, 0, [1, 1, .6]));
  collar(b, 'neck', gold, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .075, ny - .018, C * .072 + .004], [S * .066, ny + .040, C * .064 + .006]]; }, 34, .010, 4);
  // the belt and the hanging plates: front flap and one over each thigh, laced
  b.mesh(waist(A, .965, 1.010, .046), { color: black, th: .012, mat: 5 });
  b.geo(new THREE.BoxGeometry(.085, .052, .020), 'hips', gold, 4, T(0, .988, .190));
  const plate = (x0, z0, ry, w, rows, col) => { const C = Math.cos(ry), S = Math.sin(ry), k = x0 === 0 ? 0 : .5; for (let i = 0; i < rows; i++) { const y = .955 - i * .072, grow = 1 + i * .08, weights = { hips: 1 - (k || .3) * i / rows, [x0 < 0 ? 'thR' : 'thL']: (k || .3) * i / rows }; for (const [h, dy, c, o] of [[.078, 0, col, 0], [.014, -.036, gold, .008]]) sheet(b, (u, v) => { const q = (u - .5) * w * grow, bow = .020 * (1 - (2 * u - 1) ** 2); return [x0 * grow + C * q + S * (bow + o + i * .012), y + dy - v * h + (h < .02 ? h / 2 : 0), z0 * grow - S * q + C * (bow + o + i * .012)]; }, 6, 1, { color: c, inner: red2, bone: weights, th: .009, mat: c === gold ? 4 : 5 }); } };
  plate(0, .185, 0, .13, 3, red); plate(.195, .020, 1.45, .17, 3, red); plate(-.195, .020, -1.45, .17, 3, red); plate(0, -.175, 3.1416, .20, 2, red2);
  // shoulders: a large layered guard on the left, a smaller one on the right
  { for (const [side, s, r, n] of [['upL', 1, .108, 3], ['upR', -1, .088, 2]]) { const u = J[side]; for (let i = 0; i < n; i++) { const q = r - i * .010; b.geo(new THREE.SphereGeometry(q, 20, 8, 0, 6.2832, 0, 1.30), side, i ? red : gold, i ? 5 : 4, T(u.x + s * (.000 + i * .055), u.y + .030 - i * .016, u.z, 0, 0, -s * (.42 + i * .22), [1, .72, 1.08])); b.geo(new THREE.TorusGeometry(q * .965, .0075, 6, 28), side, gold, 4, T(u.x + s * (.000 + i * .055) + s * q * .10, u.y + .030 - i * .016 + q * .18, u.z, Math.PI / 2, -s * (.42 + i * .22), 0, [1, 1.08, 1])); } } }
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .175, wx - .030, h, s, [[0, .030], [0, .048], [.5, .052], [1, .042], [1, .030]], red, 20, 5); for (const x of [.160, .045]) rolled(b, 'fw' + n, wx - x - .010, wx - x + .004, h, s, [[0, .040], [0, .058], [1, .058], [1, .040]], gold, 20, 4);
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.062, 16, 8, 0, 6.2832, 0, 1.45), 'sh' + n, red, 5, T(k.x, k.y, k.z + .040, Math.PI / 2, 0, 0, [1, .7, 1.25])); b.geo(new THREE.TorusGeometry(.060, .006, 6, 24), 'sh' + n, gold, 4, T(k.x, k.y, k.z + .046, 0, 0, 0, [1, 1.25, 1])); });
  // the helm: closed round the whole head, a wide pale visor, a gold crest sweeping back and a guard over the mouth
  hairFit(b, A.fm.k, () => {
    const H = (g, c, m, ...t) => b.geo(g, 'head', c, m, T(...t));
    H(new THREE.SphereGeometry(1, 36, 26), red, 5, 0, 1.678, .006, 0, 0, 0, [.128, .140, .140]);
    H(new THREE.SphereGeometry(1, 28, 18, 0, 6.2832, 0, 1.5708), black, 5, 0, 1.578, .030, Math.PI, 0, 0, [.092, .072, .104]);
    for (let i = 0; i < 4; i++) H(new THREE.BoxGeometry(.060 - i * .008, .006, .010), gold, 4, 0, 1.566 - i * .016, .132 - i * .010, -.3);
    // the visor: a band that wraps the front
    { const g = new THREE.CylinderGeometry(.141, .136, .042, 36, 1, true, -1.05, 2.10); g.scale(.935, 1, 1.02); H(g, visor, 7, 0, 1.658, .008); }
    for (const [y, r] of [[1.684, .143], [1.633, .137]]) { const g = new THREE.TorusGeometry(r, .0075, 8, 40, 2.30); g.rotateZ(Math.PI / 2 - 1.15); g.rotateX(Math.PI / 2); g.scale(.935, 1, 1.02); H(g, gold, 4, 0, y, .008); }
    H(new THREE.ConeGeometry(.016, .070, 4), gold, 4, 0, 1.720, .139, .25);
    // crest: three blades, the middle one long
    b.lock({ path: [V(0, 1.745, .130), V(0, 1.870, .070), V(0, 1.905, -.045), V(0, 1.880, -.175)], w: .030, color: gold, tip: gold2, c: [0, 1.68, 0], mat: 4, th: .5, seg: 22, belly: .4, root: .7, puff: 0, ridge: .2, side: [0, .2, 1] });
    for (const s of [-1, 1]) { b.lock({ path: [V(s * .030, 1.740, .128), V(s * .110, 1.800, .070), V(s * .140, 1.815, -.020), V(s * .150, 1.800, -.110)], w: .016, color: gold, tip: gold2, c: [0, 1.68, 0], mat: 4, th: .7, seg: 18, belly: .35, root: .8, puff: 0, ridge: 0 });
      H(new THREE.CylinderGeometry(.038, .038, .018, 20), gold, 4, s * .124, 1.648, -.004, 0, 0, Math.PI / 2); H(new THREE.CylinderGeometry(.020, .020, .022, 14), black, 5, s * .126, 1.648, -.004, 0, 0, Math.PI / 2); }
  });
  // the blade across his back and its two straps
  scabbard(b, 'chest', [.215, 1.545, -.190], [-.235, .860, -.200], { color: black, metal: gold, r: .025 });
  b.geo(new THREE.CylinderGeometry(.017, .017, .22, 8), 'chest', black, 0, T(.285, 1.652, -.188, 0, 0, -.58)); for (let i = 0; i < 4; i++) b.geo(new THREE.TorusGeometry(.018, .004, 5, 9), 'chest', red, 0, T(.245 + i * .025, 1.592 + i * .038, -.188, Math.PI / 2, -.58, 0)); b.geo(new THREE.CylinderGeometry(.040, .040, .012, 8), 'chest', gold, 4, T(.222, 1.556, -.189, 0, 0, -.58));
  b.mesh(body.clip((x, y) => min(.022 - abs(y - 1.19 - x * 1.05) * .70, .20 - abs(x), y - 1.02, ny - .03 - y)).push(() => .040), { color: black, th: .008, mat: 5 });
  return { id: 'jiraiya', A, b, scale: 1.04, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#b07868', lash: '#201418', brow: '#2a1c18', eye: { col: '#6a4a2a', dark: '#241408', light: '#c0946a' }, iris: .8 }, cloth: [] };
};
