import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, skull, rolled } from '../kit/tailor.js';
import { printer } from '../kit/suit.js'; import { lay } from '../kit/hair.js';
// Sirius: the golden son of the castle, the perfect hero. A skin-tight royal-blue suit over a huge chest, a great gold star on a round shield, a wine-red cape to the heels, red boots,
// a gold belt. What is left of the blue suit of the story is the white collar and two sharp lapels. Golden hair combed back without a strand out of place, a cold smile.
// fallen: the same man once he is redeemed (fighters/siriusfree, only seen at the end of the battle). The gold has gone out of his hair, one strand falls, and a black tear runs down his cheek.
export const sirius = fallen => {
  const A = avatar({ ...ADULT, build: 1.6, headK: .90, wide: .082, neckK: 1.34, jaw: [.016, 1.06], armL: 1.13, hand: 1.18, footK: 1.06, arm: prof([0, 1.72], [.24, 1.74], [.45, 1.34], [.57, 1.60], [.72, 1.40], [.88, 1.16], [1, 1.14]), leg: prof([0, 1.36], [.3, 1.32], [.5, 1.04], [.68, 1.24], [1, .98]), X: prof([1.0, 1.02], [1.15, 1.14], [1.32, 1.52], [1.5, 1.28]), Z: prof([1.0, 1.06], [1.15, 1.04], [1.32, 1.34], [1.5, 1.14]), browS: .34, browY: -.004, browH: 1.9, slant: .12, eye: [1.14, 1.06] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f0c9aa', white = '#f4f2ee', blue = '#1d4cb0', deepBlue = '#122f72', ink = '#0d1020', gold = '#eab84c', red = fallen ? '#5a1626' : '#b51c34', redDark = fallen ? '#2a0a14' : '#6a0e22';
  const hair = fallen ? '#1a1722' : '#e2ab38', tip = fallen ? '#35313f' : '#ffe18a', deep = fallen ? '#0e0c14' : '#a86f1a';
  skull(b, A, deep, skin, .074);
  // the suit is the man: it follows every muscle
  b.mesh(body.clip((x, y) => min(ny + .006 - y, wx - .028 - abs(x))).push(() => .0038), { color: blue, mat: 16 });
  const P = printer(b, body, J), K = P.claw;
  both(s => { for (const [y, e, w] of [[1.16, 24, .016], [1.095, 30, .014], [1.035, 36, .012]]) { K('trunk', s, [y, 96], [y + .022, e], w, deepBlue, { off: .007 }); K('trunk', s, [y, 92], [y + .022, 180 - e], w, deepBlue, { off: .007 }); }
    K('leg', s, [.86, 76], [.56, 30], .030, deepBlue, { off: .006 }); K('leg', s, [.86, 104], [.56, 150], .030, deepBlue, { off: .006 }); K('arm', s, [sx + .07, -20], [sx + .17, 130], .018, deepBlue, { off: .006 }); K('arm', s, [sx + .07, 340], [sx + .17, 200], .018, deepBlue, { off: .006 }); });
  // gloves, gauntlets and boots
  both((s, n) => { b.mesh(body.clip((x, y) => min(s * x - (wx - .045), y - 1.2)).push(() => .0042), { color: red, th: .004, mat: 5 }); rolled(b, 'fw' + n, wx - .17, wx - .03, J['ha' + n], s, [[0, .030], [0, .056], [.2, .062], [1, .047], [1, .030]], red); rolled(b, 'fw' + n, wx - .176, wx - .158, J['ha' + n], s, [[0, .040], [0, .068], [1, .067], [1, .040]], gold); });
  boots(b, A, { color: red, sole: redDark, top: .47, off: .014, cuff: gold });
  // the chest: a raised shell, and on it the star of his name, on a round shield
  const shell = body.clip((x, y, z) => min(1.405 - y, y - 1.215, .175 - abs(x), z - .02))._relax(4).push(() => .010); b.mesh(shell, { color: blue, th: .008, mat: 5 });
  const Q = printer(b, shell, J); { const y0 = 1.305, z = Q.at('trunk', 1, y0, 0, .002).z + .006, put = (g, c, m, x = 0, y = 0, d = 0, rz = 0, s = [1, 1, 1]) => b.geo(g, 'chest', c, m, T(x, y0 + y, z + d, -.10, 0, rz, s));
    put(new THREE.CylinderGeometry(.098, .098, .014, 48).rotateX(Math.PI / 2), gold, 4); put(new THREE.CylinderGeometry(.082, .082, .016, 48).rotateX(Math.PI / 2), redDark, 5, 0, 0, .002); put(new THREE.TorusGeometry(.098, .007, 8, 48), white, 4, 0, 0, .008);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i === 0 || i === 4 ? .094 : i % 2 ? .046 : .074; put(new THREE.ConeGeometry(i % 2 ? .013 : .019, l, 4), '#ffd86a', 4, Math.sin(a) * l * .5, Math.cos(a) * l * .5, .012, -a, [1, 1, .35]); }
    put(new THREE.OctahedronGeometry(.022), fallen ? '#8a9ab8' : '#fff6c8', 7, 0, 0, .016, 0, [1, 1, .6]); }
  // the belt: gold, with a smaller star for a buckle
  b.mesh(waist(A, .952, 1.002, .014), { color: gold, th: .012, mat: 4 }); { const z = P.at('trunk', 1, .977, 0, .022).z; b.geo(new THREE.CylinderGeometry(.040, .040, .016, 8), 'hips', redDark, 5, T(0, .977, z, Math.PI / 2)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.geo(new THREE.ConeGeometry(.010, .040, 4), 'hips', '#ffd86a', 4, T(Math.sin(a) * .018, .977 + Math.cos(a) * .018, z + .010, 0, 0, -a, [1, 1, .4])); } }
  // the collar and the two lapels: all that is left of the suit
  collar(b, 'neck', deepBlue, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .096, ny - .024, C * .088 + .004], [S * .104, ny + .044 - .014 * smooth(.6, 1, f), C * .094 + .010]]; }, 30, .008, 5);
  collar(b, 'neck', white, t => { const a = (180 - 156 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .090, ny + .020, C * .082 + .008], [S * .096, ny + .058, C * .090 + .014]]; }, 30, .004, 5);
  both(s => { const at = (x, y, o) => V(s * x, y, Q.at('trunk', s, Math.min(1.40, y), 0, o).z + (y > 1.40 ? -.02 * (y - 1.40) / .05 : 0)); b.strip(Array.from({ length: 9 }, (_, i) => { const t = i / 8, y = 1.470 - t * .115; return [at(lerp(.062, .096, t), y, .012).toArray(), at(lerp(.140, .104, t), y - .012 * (1 - t), .014).toArray()]; }), 'chest', white, 5, .006); });
  // the cape is held by two gold stars at the shoulders
  both(s => { const p = V(s * .150, 1.432, .085); b.geo(new THREE.CylinderGeometry(.034, .036, .016, 20), 'chest', gold, 4, T(p.x, p.y, p.z, Math.PI / 2 - .35, 0, -s * .25)); b.geo(new THREE.OctahedronGeometry(.016), 'chest', '#fff0b0', 7, T(p.x, p.y + .002, p.z + .012)); });
  b.mesh(body.clip((x, y, z) => min(y - 1.395, ny - .006 - y, sx + .050 - abs(x), abs(x) - .085 + (z < 0 ? .1 : 0)))._relax(4).push(() => .018), { color: red, th: .010, mat: 5 });
  hairFit(b, A.fm.k, () => {
    cap(b, fallen ? deep : hair, 1.736); lay(b, hair, tip, [[6, 7, 80, .046, .48, .030], [22, 9, 76, .044, .44, .024], [44, 13, 78, .044, .44, .022], [70, 14, 72, .042, .42, .016], [98, 14, 60, .038, .38, .006], [124, 13, 48, .034, .32, -.002]], { seed: 6, tilt: -60, swirl: 8, k: 1.11, brow: .60, side: -.34 });
    if (fallen) for (const [x, w] of [[.030, .020], [.004, .014]]) b.lock({ path: [[x, 1.806, .060], [x + .022, 1.804, .112], [x + .034, 1.752, .136], [x + .026, 1.700, .146]], w, th: .30, color: hair, tip, mat: 3, seg: 16, belly: .45, root: .5, sharp: .85, c: [0, 1.685, .002] });
  });
  // a long cape, from shoulder to shoulder to the heels
  const cape = { name: 'cape', cols: 11, rows: 15, colorOut: red, colorIn: redDark, trim: gold, th: .010, grav: 7, drag: .983, wind: 1.5, stiff: 1.2, body: 1.15, bone: 'chest', pleat: 6, amp: .016, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .045, .52, Math.pow(v, .8)); return V(q * w, 1.455 - .030 * q * q * (1 - v) - 1.36 * v, -.125 + .075 * q * q * (1 - v) - .040 * smooth(0, .12, v) - .16 * v); } };
  const face = { skin, blush: fallen ? '#d9a48c' : '#e09c84', lash: '#1a1216', brow: fallen ? '#1b1722' : '#a8721c', eye: fallen ? { col: '#5b6c86', dark: '#1b2436', light: '#b8c6dc', line: '#0a0e18' } : { col: '#3f86e8', dark: '#143a86', light: '#a8d4ff', line: '#0c1a3c' }, iris: .76, hatch: fallen ? 1 : 0, ...(fallen ? {} : { mouth: 'smirk' }) };
  // the tear: black as ink, from the corner of the eye down to the jaw
  if (fallen) face.marks = g => { g.globalAlpha = 1; g.fillStyle = '#08060c'; g.beginPath(); g.moveTo(668, 516); g.quadraticCurveTo(690, 520, 688, 556); g.quadraticCurveTo(680, 640, 692, 720); g.quadraticCurveTo(702, 748, 682, 756); g.quadraticCurveTo(660, 752, 668, 722); g.quadraticCurveTo(674, 640, 664, 556); g.closePath(); g.fill(); };
  return { id: fallen ? 'siriusfree' : 'sirius', A, b, scale: 1.08, lift: .07, sho: sx + .012, weapon: null, face, cloth: [cape] };
};
export default () => sirius(0);
