import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { drape, shell, flames, strandlock } from '../kit/hair.js';
import { sheet, sleeves } from '../kit/l1.js';
import { surf, flat } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
// Akashi Kodama: of the Kodama of the Sun, born by the Ocean. Golden hair combed up and back with a long lock over one eye,
// a long charcoal coat lined in gold with the clan's sun-and-wave on the back, the high dark uniform under it, a katana.
WEAPONS.kodama = () => ({ y0: .16, y1: 1.04, geo: pieceGeo([
  [bladeGeo(.05, 1.04, .0185, .075, .08, .8), '#e8e6dc', 4], [new THREE.CylinderGeometry(.0165, .0150, .27, 8), '#e8e0c8', 0, T(0, -.085, 0, 0, 0, 0, [1, 1, 1.3])], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.TorusGeometry(.0168, .0038, 5, 8), '#b8862a', 0, T(0, -.20 + i * .045, 0, Math.PI / 2 + (i % 2 ? .4 : -.4))]),
  [new THREE.CylinderGeometry(.046, .046, .012, 24), '#c9a24e', 4, T(0, .050, 0)], ...Array.from({ length: 8 }, (_, i) => [new THREE.ConeGeometry(.008, .028, 4), '#c9a24e', 4, T(Math.cos(i * .785) * .056, .050, Math.sin(i * .785) * .056, Math.sin(i * .785) * 1.57, 0, -Math.cos(i * .785) * 1.57)]), [new THREE.CylinderGeometry(.020, .020, .024, 8), '#c9a24e', 4, T(0, -.232, 0)]]) });
export default () => {
  const A = avatar({ ...YOUNG, build: .5, headK: 1.01, wide: .020, neckK: 1.02, slant: .02, browS: -.04, eye: [1.14, 1.12], lid: .76, jaw: [.004, .94] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#efc9a4', hair = '#e0a52c', sheen = '#ffe08a', root = '#9a6a1c', coat = '#2e2c30', gold = '#c89a30', dim = '#8a6a22', uni = '#17161c', legs = '#1e1d24', white = '#e6e2da', boot = '#181418';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .94, ny + .004 - y, sx + .04 - abs(x))).push(() => .012), { color: uni, mat: 0 });
  collar(b, 'neck', uni, t => { const a = (180 - 172 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .072, ny - .020, C * .068 + .005], [S * .070, ny + .046, C * .066 + .008]]; }, 30, .007, 0);
  for (const y of [ny - .06, ny - .14, ny - .22, ny - .30]) b.geo(new THREE.SphereGeometry(.0105, 10, 8).scale(1, 1, .6), y > 1.24 ? 'chest' : 'mid', gold, 4, T(0, y, surf(A, 0, y) + .020));
  // the coat: open, the gold lining showing in the lapels
  const open = y => .055 + .030 * smooth(1.10, 1.40, y);
  b.mesh(body.clip((x, y, z) => min(y - .95, wx - .085 - abs(x), abs(x) < .15 ? ny + .002 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(10).push(() => .028), { color: coat, inner: gold, th: .007 });
  both(s => sheet(b, (u, v) => { const y = lerp(ny - .02, .99, v), w = lerp(.050, .014, v); return [s * (open(y) - .002 + u * w), y, .128 + .012 * Math.sin(v * 2.9) - .018 * u - .014 * smooth(1.34, 1.46, y)]; }, 3, 16, { color: gold, bone: (x, y) => y > 1.2 ? 'chest' : y > 1.08 ? 'mid' : 'spine', th: .004 }));
  collar(b, 'chest', coat, t => { const a = (180 - 138 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .096, ny - .030, C * .092 + .008], [S * (.124 + .03 * f), ny - .006 - .03 * f, C * .118 + .014]]; }, 32, .008, 5);
  sleeves(b, A, { color: coat, inner: gold, r0: .074, r1: .112, hang: .085, to: wx - .10, trim: dim });
  b.mesh(trousers(A, { top: .975, bot: .28, k: prof([.28, .012], [.36, .050], [.5, .055], [.8, .030], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .012 + .045 * near(y, .42, .14), pin: (x, y) => max(smooth(.89, .94, y), smooth(.32, .30, y), .12), drop: .26 } });
  b.mesh(body.clip((x, y) => min(.315 - y, y - .085))._relax(10).push((x, y) => .011 + .0025 * abs(Math.sin(y * 95 + abs(x) * 55))), { color: white, th: .004, mat: 0 });
  boots(b, A, { color: boot, sole: '#0b090b', top: .10, off: .013, low: 1 });
  b.mesh(waist(A, .955, 1.005, .044), { color: white, th: .010, mat: 5 }); b.geo(new THREE.BoxGeometry(.060, .046, .012), 'hips', gold, 4, T(0, .98, surf(A, 0, .98) + .056));
  // the crest on the back: a sun over two waves
  { const y = 1.30, z = surf(A, 0, y, -1) - .040, g = (q, c, t) => b.geo(q, 'chest', c, 5, t); g(new THREE.CylinderGeometry(.026, .026, .006, 24), gold, T(0, y + .018, z, Math.PI / 2)); for (let i = 0; i < 7; i++) { const a = -1.9 + i * .633; g(new THREE.BoxGeometry(.007, .024, .005), gold, T(Math.sin(a) * .046, y + .018 + Math.cos(a) * .046, z, 0, 0, -a)); }
    for (const [dy, w] of [[-.022, .070], [-.044, .052]]) g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V((i / 8 - .5) * 2 * w, y + dy + .008 * Math.sin(i * 1.571), z - .001))), 24, .0042, 5), gold); }
  const panel = (name, x, z, w, ry) => ({ name, cols: 7, rows: 13, colorOut: gold, colorIn: coat, trim: dim, trimHem: 1, th: .007, grav: 8, drag: .984, wind: .9, stiff: 1.0, body: 1.16, bone: 'hips', pleat: 4, amp: .016, rest: (u, v) => { const q = (u - .5) * w * (1 + .45 * v); return V(x + q * Math.cos(ry), 1.00 - .64 * v, z - .11 * v + q * Math.sin(ry)); } });
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.07, side: -.1 });
    flames(b, hair, sheen, [
      { el: -16, az: [105, 255], n: 7, L: .09, w: .040, rise: .25, dir: [0, -.9, -.3], curl: [0, .2, -.3] },
      { el: 16, az: [84, 276], n: 10, L: .12, w: .046, rise: .35, dir: [0, -.2, -1], curl: [0, .5, -.1] },
      { el: 46, az: [56, 304], n: 10, L: .14, w: .050, rise: .50, dir: [0, .25, -.9], curl: [0, .5, -.2] },
      { el: 72, az: [-90, 90], n: 8, L: .16, w: .050, rise: .65, dir: [-.2, .5, -.6], curl: [0, -.2, -.5], fan: .7 },
    ], { seed: 57 });
    drape(b, hair, sheen, [[30, 68, .086, 1.560, .024, .062, .03, -.010], [6, 70, .052, 1.612, .022, .060, .04, -.010], [-34, 62, -.094, 1.610, .030, .040, -.02, .016], [-10, 68, -.052, 1.652, .030, .056, .03, .012], [56, 52, .110, 1.610, .028, .034, .01, -.014]]);
    // tied at the back in a short tail
    for (let i = -2; i <= 2; i++) strandlock(b, hair, sheen, [V(i * .012, 1.720, -.120), V(i * .030, 1.700, -.180), V(i * .045, 1.640, -.200), V(i * .050, 1.560 + abs(i) * .014, -.195)], .020, { th: .4, seg: 14 });
    b.geo(new THREE.TorusGeometry(.026, .009, 8, 18), 'head', '#8a1c1c', 5, T(0, 1.712, -.135, 1.0));
  });
  { const D = dress(b, A); D.strap('#4a3a20', { dir: 1, y: 1.12, off: .050, buckle: gold }); D.pouch('#3a3430', '#22201c', { x: -.16, off: .07 }); D.bracer(uni, gold, { from: .50, to: .97, at: [.9] }); }
  return { id: 'akashi', A, b, scale: .955, lift: .035, sho: sx + .01, weapon: 'kodama', face: { skin, blush: '#dc9a80', lash: '#3a2408', brow: '#8a5a14', eye: { col: '#d8901c', dark: '#6a3a04', light: '#ffe090' }, iris: .90, sheet: 1, mouthW: 40 }, cloth: [panel('back', 0, -.190, .28, 0), panel('sideL', .205, -.075, .15, 1.2), panel('sideR', -.205, -.075, .15, -1.2)] };
};
