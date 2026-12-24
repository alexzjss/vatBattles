import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, skull, rolled } from '../kit/tailor.js';
import { printer } from '../kit/suit.js'; import { lay } from '../kit/hair.js';
// Sirius: the golden son of the castle, the hero nobody dares to look in the eye. A heavy, dark reading of the part: a suit of night-blue scaled like armour over a huge chest, an eight-point star
// pressed in old bronze gold, a long cape the colour of dried wine, dark boots. Two dark lapels edged in gold are what is left of the blue suit of the story. Ash-gold hair combed back, a hard brow, no smile.
// fallen: the same man once he is redeemed (fighters/siriusfree, only seen at the end of the battle). The gold has gone out of his hair, one strand falls, and a black tear runs down his cheek.
export const sirius = fallen => {
  const A = avatar({ ...ADULT, build: 1.6, headK: .90, wide: .082, neckK: 1.34, jaw: [.019, 1.10], armL: 1.13, hand: 1.18, footK: 1.06, arm: prof([0, 1.72], [.24, 1.74], [.45, 1.34], [.57, 1.60], [.72, 1.40], [.88, 1.16], [1, 1.14]), leg: prof([0, 1.36], [.3, 1.32], [.5, 1.04], [.68, 1.24], [1, .98]), X: prof([1.0, 1.02], [1.15, 1.14], [1.32, 1.52], [1.5, 1.28]), Z: prof([1.0, 1.06], [1.15, 1.04], [1.32, 1.34], [1.5, 1.14]), browS: .52, browY: -.012, browH: 1.3, slant: .20, eye: [1.10, .80] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d9ad92', blue = '#1a2a52', deepBlue = '#0d1630', seam = '#2b4070', gold = '#8e713c', goldLit = '#b59452', red = fallen ? '#2e0d14' : '#4e0f1a', redDark = fallen ? '#140508' : '#23060b', boot = '#121a30';
  const hair = fallen ? '#17151d' : '#a8803a', tip = fallen ? '#2c2934' : '#cfa95c', deep = fallen ? '#0c0a10' : '#5f4318';
  skull(b, A, deep, skin, .074);
  // the suit is the man: it follows every muscle
  b.mesh(body.clip((x, y) => min(ny + .006 - y, wx - .028 - abs(x))).push(() => .0038), { color: blue, mat: 16 });
  const P = printer(b, body, J), K = P.claw;
  both(s => { for (const [y, e, w] of [[1.16, 24, .016], [1.095, 30, .014], [1.035, 36, .012]]) { K('trunk', s, [y, 96], [y + .022, e], w, deepBlue, { off: .007 }); K('trunk', s, [y, 92], [y + .022, 180 - e], w, deepBlue, { off: .007 }); }
    K('leg', s, [.86, 76], [.56, 30], .030, deepBlue, { off: .006 }); K('leg', s, [.86, 104], [.56, 150], .030, deepBlue, { off: .006 }); K('arm', s, [sx + .07, -20], [sx + .17, 130], .018, deepBlue, { off: .006 }); K('arm', s, [sx + .07, 340], [sx + .17, 200], .018, deepBlue, { off: .006 }); });
  // scales pressed into the cloth: short raised chevrons in rows over the chest, the arms and the thighs
  both(s => { for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) { const y = .98 + r * .030, a = 20 + c * 34 + (r % 2) * 17; K('trunk', s, [y + .012, a], [y, a + 11], .0036, seam, { off: .0052, ends: 1 }); K('trunk', s, [y, a + 11], [y + .012, a + 22], .0036, seam, { off: .0052, ends: 1 }); }
    for (let i = 0; i < 7; i++) { const x = sx + .05 + i * .028; K('arm', s, [x, 20], [x + .016, 90], .0032, seam, { off: .005, ends: 1 }); K('arm', s, [x + .016, 90], [x, 160], .0032, seam, { off: .005, ends: 1 }); } for (let i = 0; i < 6; i++) { const y = .84 - i * .046; K('leg', s, [y, 55], [y - .022, 90], .0036, seam, { off: .0052, ends: 1 }); K('leg', s, [y - .022, 90], [y, 125], .0036, seam, { off: .0052, ends: 1 }); } });
  // gloves, gauntlets and boots
  both((s, n) => { b.mesh(body.clip((x, y) => min(s * x - (wx - .045), y - 1.2)).push(() => .0042), { color: deepBlue, th: .004, mat: 5 }); rolled(b, 'fw' + n, wx - .17, wx - .03, J['ha' + n], s, [[0, .030], [0, .056], [.2, .062], [1, .047], [1, .030]], boot); rolled(b, 'fw' + n, wx - .176, wx - .158, J['ha' + n], s, [[0, .040], [0, .068], [1, .067], [1, .040]], gold); });
  boots(b, A, { color: boot, sole: '#08080c', top: .47, off: .014, cuff: deepBlue });
  // the chest: a raised plate, and on it the star of his name, pressed in metal. No ring of light: it is seen when the light finds it
  const shell = body.clip((x, y, z) => min(1.405 - y, y - 1.215, .175 - abs(x), z - .02))._relax(4).push(() => .010); b.mesh(shell, { color: blue, th: .008, mat: 5 });
  const Q = printer(b, shell, J); { const y0 = 1.305, z = Q.at('trunk', 1, y0, 0, .002).z + .004, put = (g, c, m, x = 0, y = 0, d = 0, rz = 0, s = [1, 1, 1]) => b.geo(g, 'chest', c, m, T(x, y0 + y, z + d, -.10, 0, rz, s));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i === 4 ? .128 : i === 0 ? .082 : i === 2 || i === 6 ? .112 : .052; put(new THREE.ConeGeometry(i % 2 ? .011 : .020, l, 4), '#05070f', 5, Math.sin(a) * l * .52, Math.cos(a) * l * .52, .001, -a, [1.35, 1.05, .28]); put(new THREE.ConeGeometry(i % 2 ? .008 : .015, l * .96, 4), i % 2 ? gold : goldLit, 4, Math.sin(a) * l * .50, Math.cos(a) * l * .50, .008, -a, [1, 1, .4]); }
    put(new THREE.OctahedronGeometry(.020), gold, 4, 0, 0, .014, 0, [1, 1, .6]); }
  // the belt: gold, with a smaller star for a buckle
  b.mesh(waist(A, .960, .996, .014), { color: deepBlue, th: .010, mat: 5 }); b.mesh(waist(A, .972, .984, .018), { color: gold, th: .006, mat: 4 }); { const z = P.at('trunk', 1, .977, 0, .022).z; b.geo(new THREE.CylinderGeometry(.032, .032, .016, 8), 'hips', gold, 4, T(0, .977, z, Math.PI / 2)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.geo(new THREE.ConeGeometry(.010, .040, 4), 'hips', goldLit, 4, T(Math.sin(a) * .018, .977 + Math.cos(a) * .018, z + .010, 0, 0, -a, [1, 1, .4])); } }
  // the collar and the two lapels: all that is left of the suit
  collar(b, 'neck', deepBlue, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .096, ny - .024, C * .088 + .004], [S * .104, ny + .052 - .014 * smooth(.6, 1, f), C * .094 + .010]]; }, 30, .008, 5);
  both(s => { const at = (x, y, o) => V(s * x, y, Q.at('trunk', s, Math.min(1.40, y), 0, o).z + (y > 1.40 ? -.02 * (y - 1.40) / .05 : 0)); const strip = (i0, i1, o, c, m) => b.strip(Array.from({ length: 9 }, (_, i) => { const t = i / 8, y = 1.470 - t * .120, a = lerp(.066, .112, t), w = lerp(.136, .122, t); return [at(lerp(a, w, i0), y - .012 * (1 - t) * i0, o).toArray(), at(lerp(a, w, i1), y - .012 * (1 - t) * i1, o + .001).toArray()]; }), 'chest', c, m, .006); strip(0, 1, .012, deepBlue, 5); strip(.82, 1, .016, gold, 4); });
  // the cape is held by two gold stars at the shoulders
  both(s => { const p = V(s * .150, 1.432, .085); b.geo(new THREE.CylinderGeometry(.034, .036, .016, 20), 'chest', gold, 4, T(p.x, p.y, p.z, Math.PI / 2 - .35, 0, -s * .25)); b.geo(new THREE.OctahedronGeometry(.014), 'chest', goldLit, 4, T(p.x, p.y + .002, p.z + .012)); });
  b.mesh(body.clip((x, y, z) => min(y - 1.395, ny - .006 - y, sx + .050 - abs(x), abs(x) - .085 + (z < 0 ? .1 : 0)))._relax(4).push(() => .018), { color: red, th: .010, mat: 5 });
  hairFit(b, A.fm.k, () => {
    cap(b, fallen ? deep : hair, 1.736); lay(b, hair, tip, [[6, 7, 80, .046, .48, .030], [22, 9, 76, .044, .44, .024], [44, 13, 78, .044, .44, .022], [70, 14, 72, .042, .42, .016], [98, 14, 60, .038, .38, .006], [124, 13, 48, .034, .32, -.002]], { seed: 6, tilt: -60, swirl: 8, k: 1.11, brow: .60, side: -.34 });
    if (fallen) for (const [x, w] of [[.030, .020], [.004, .014]]) b.lock({ path: [[x, 1.806, .060], [x + .022, 1.804, .112], [x + .034, 1.752, .136], [x + .026, 1.700, .146]], w, th: .30, color: hair, tip, mat: 3, seg: 16, belly: .45, root: .5, sharp: .85, c: [0, 1.685, .002] });
  });
  // a long cape, from shoulder to shoulder to the heels
  const cape = { name: 'cape', cols: 11, rows: 15, colorOut: red, colorIn: redDark, th: .014, grav: 9.5, drag: .980, wind: 1.2, stiff: 1.2, body: 1.15, bone: 'chest', pleat: 6, amp: .016, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .045, .52, Math.pow(v, .8)); return V(q * w, 1.455 - .030 * q * q * (1 - v) - 1.36 * v, -.125 + .075 * q * q * (1 - v) - .040 * smooth(0, .12, v) - .16 * v); } };
  const face = { skin, blush: '#c08670', lash: '#100a0e', brow: fallen ? '#15121a' : '#4a3414', eye: fallen ? { col: '#4a586e', dark: '#141a28', light: '#98a6bc', line: '#06090f' } : { col: '#5b86b8', dark: '#15284a', light: '#b8d4f0', line: '#060c18' }, iris: .66, hatch: 1, bags: 1 };
  // the tear: black as ink, from the corner of the eye down to the jaw
  if (fallen) face.marks = g => { g.globalAlpha = 1; g.fillStyle = '#08060c'; g.beginPath(); g.moveTo(668, 516); g.quadraticCurveTo(690, 520, 688, 556); g.quadraticCurveTo(680, 640, 692, 720); g.quadraticCurveTo(702, 748, 682, 756); g.quadraticCurveTo(660, 752, 668, 722); g.quadraticCurveTo(674, 640, 664, 556); g.closePath(); g.fill(); };
  // the golden son: bronze-banded vambraces and knee plates
  { const D = dress(b, A); D.bracer('#14182e', '#8a6a34', { from: .46, to: .93, off: .018, at: [.08, .5, .92] }); D.knee('#1c2444', '#a8803c', { r: .050, fwd: .020 }); }
  return { id: fallen ? 'siriusfree' : 'sirius', A, b, scale: 1.08, lift: .07, sho: sx + .012, weapon: null, face, cloth: [cape] };
};
export default () => sirius(0);
