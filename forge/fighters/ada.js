import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, hairFit, skull, boots } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, longHair, skirt, wideSleeves, cord, bangs } from '../kit/ato1.js';
import { bodice, hands, legsClose, blossom } from '../kit/l3c.js';
// 321, Ada: black hair down to the knees in long waves, its points turning ember, pink eyes. A long pink kimono scattered with white petals,
// an under-collar of white and night blue, a broad plum obi with its knot at the back, white socks and lacquered sandals.
// Original design: the reference gives the black hair, the pink eyes and the pink kimono; the petal pattern is our own.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: 0, headK: 1.04, neckK: .90, armL: 1.07, browS: -.16, browH: 1.2, slant: -.02, eye: [1.20, 1.40] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f8ded0', hair = '#211820', tip = '#b25a32', pink = '#bf6e88', deep = '#86385a', white = '#e6e0de', night = '#232440', plum = '#4a2244', gold = '#b8934e';
  skull(b, A, hair, skin); hands(b, A, skin, wx - .09);
  // scattered five-petalled flowers
  const petals = (x, y, z, c) => { const u = Math.atan2(x, z) * 2.6 + x * 5, v = y * 9.5, i = Math.floor(u), j = Math.floor(v), h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; if (h < .42) { const dx = u - i - .5, dy = (v - j - .5), r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (r < .20 + .12 * Math.cos(a * 5 + h * 30)) return c.set(r < .08 ? deep : white); } return c; };
  bodice(b, A, pink, { y0: .96, wide: .03, inner: deep });
  b.mesh(body.clip((x, y, z) => min(y - 1.03, ny - .002 - y, sx + .03 - abs(x)))._relax(9).push(() => .017), { color: pink, inner: deep, th: .007, colorFn: petals });
  // the crossed collar: white under night blue
  for (const [w, c, o] of [[.011, night, 0], [.006, white, -.020]]) { cord(b, 'chest', c, [[-.062 - o * .4, 1.470 + o * .3, .066], [-.040 + o, 1.390, .140], [.012 + o, 1.280, .178], [.080 + o, 1.155, .155]], w); cord(b, 'chest', c, [[.062 + o * .4, 1.470 + o * .3, .066], [.040 - o, 1.400, .136], [.006 - o, 1.335, .164]], w); }
  wideSleeves(b, A, { from: -.01, to: -.045, r0: .062, r1: .098, drop: .27, color: pink, inner: deep, trim: deep, band: .90 });
  // the kimono falls straight to the ankle, narrow, closed to one side
  legsClose(b, A, pink, { y0: .12 });
  skirt(b, { y0: 1.02, y1: .125, r0: .172, r1: .228, color: pink, inner: deep, gap: 0, trim: deep, hem: .05, off: .012, rows: 30, follow: .90, colorFn: petals, n: 64 });
  cord(b, 'hips', night, [[.040, 1.00, .158], [.060, .72, .160], [.085, .42, .170], [.100, .16, .188]], .0065);
  // the obi, its knot and the cord over it
  b.mesh(waist(A, .975, 1.140, .036), { color: plum, th: .012 }); b.mesh(waist(A, 1.050, 1.064, .052), { color: gold, th: .005, mat: 4 });
  blossom(b, 'spine', [-.045, 1.058, .192], white, deep, { r: .022 });
  b.geo(new THREE.BoxGeometry(.200, .130, .070), 'spine', plum, 0, T(0, 1.075, -.185)); b.geo(new THREE.BoxGeometry(.075, .148, .084), 'spine', deep, 0, T(0, 1.075, -.186));
  for (const s of [-1, 1]) b.geo(new THREE.BoxGeometry(.066, .230, .016), 'hips', plum, 0, T(s * .048, .900, -.200, .12, 0, s * .13));
  // white socks and black lacquered sandals with pink thongs
  b.mesh(A.shoes.clip((x, y) => .11 - y).push(() => .005), { color: white, mat: 0 });
  for (const s of [1, -1]) { const f = J[s > 0 ? 'ftL' : 'ftR'], bone = s > 0 ? 'ftL' : 'ftR'; b.geo(new THREE.BoxGeometry(.092, .030, .235), bone, '#18121a', 5, T(f.x, .004, f.z + .055)); cord(b, bone, deep, [[f.x - .045, .022, f.z + .075], [f.x, .085, f.z + .125], [f.x + .045, .022, f.z + .075]], .0062); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.04, nape: -.70 });
    lay(b, hair, hair, [[30, 10, 64, .048, .10, -.004], [58, 14, 64, .048, .14, -.006], [88, 16, 52, .044, .22, .010]], { seed: 21, k: 1.095, brow: .56, side: -.48, nape: -.86, swirl: 10 });
    bangs(b, hair, hair, [[-.008, 1.795, -.096, 1.636, .032, .034, -.012], [-.002, 1.796, -.054, 1.658, .028, .040, -.010], [.004, 1.797, -.012, 1.668, .024, .046, -.002], [.012, 1.796, .034, 1.652, .028, .044, .010], [.022, 1.792, .092, 1.624, .034, .034, .016]], .148);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .102, 1.730, .050), V(s * .162, 1.560, .082), V(s * .130, 1.330, .140), V(s * .180, 1.080, .160)], .034, { th: .3, seg: 30 });
    longHair(b, hair, tip, { from: 86, to: 274, n: 18, y1: .66, w: .056, out: .195, wave: .040, flare: 1.34, seed: 31, split: [1.06, .86] });
    longHair(b, hair, tip, { from: 110, to: 250, n: 12, y1: .86, w: .054, out: .220, wave: .034, flare: 1.2, seed: 71, split: [1.14, .96] });
    // the ribbon tied high on one side
    for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(.030, .010, 8, 18), 'head', '#e8a0b8', 0, T(.096 + s * .020, 1.795 + s * .014, .030, .3, .7, s * .7, [1.2, .6, .6])); b.geo(new THREE.SphereGeometry(.013, 10, 8), 'head', deep, 0, T(.098, 1.795, .034));
  });
  return { id: 'ada', A, b, scale: .91, lift: .03, sho: sx + .01, weapon: null, face: { skin, blush: '#f0969c', lash: '#24141e', brow: '#3a2230', eye: { col: '#e8589a', dark: '#701848', light: '#ffc0dc' }, iris: 1.10, sheet: 1, mouthW: 32, calm: 1 }, cloth: [] };
};
