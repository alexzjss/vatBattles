import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, collar, hairFit, rolled, skinPart, DEG } from '../kit/tailor.js';
import { sheet, hood, capelet } from '../kit/l1.js';
import { skirt, panel, cord } from '../kit/ato1.js';
import { surf } from '../kit/prologo.js';
import { grime, stud } from '../kit/l2a.js';
// Samael (210), the greenish angel over the serpent: like a figure off a temple front come alive. A deep hood with a calm face in its shade,
// a long cloak, a cuirass with a sunburst of feathers, a kilt of straps, greaves and sandals, everything the green of old bronze.
// The six wings are built in code (characters/l2a/wings.js); the serpent is characters/l2a/ouroboros.js.
export default () => {
  const A = avatar({ ...ADULT, build: 1.05, headK: .94, neckK: 1.12, wide: .052, lid: .42, slant: .06, jaw: [.008, .94], nose: [.006, .008], browS: .08 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#86b4a2', bronze = '#2f6a5a', bronze2 = '#1c463c', pale = '#73a895', cloth = '#1f4c42', cloth2 = '#102b26', gold = '#8fc2a6', glow = '#9affc8';
  const patina = (x, y, z, c) => { const n = grime(x * .9, y * .9, z * .9); return n > .38 ? c.set(bronze2) : n < -.48 ? c.set(pale) : c; };
  b.mesh(body.clip((x, y) => y - .06)._relax(2), { color: skin, mat: 1 });
  // tunic under the armour, short sleeves
  b.mesh(body.clip((x, y) => min(y - .93, ny - .006 - y, abs(x) > sx ? ex - .09 - abs(x) : 1))._relax(10).push((x, y) => .012 + .004 * Math.sin(x * 60 + y * 20)), { color: cloth, inner: cloth2, th: .005 });
  // the muscled cuirass
  b.mesh(body.clip((x, y) => min(y - 1.00, ny - .055 - y, sx - .040 - abs(x)))._relax(3).push(() => .026), { color: bronze, inner: bronze2, th: .009, mat: 4, colorFn: patina });
  { const z = y => surf(A, 0, y) + .044; b.geo(new THREE.SphereGeometry(.030, 14, 10), 'chest', gold, 4, T(0, 1.30, z(1.30), 0, 0, 0, [1, 1, .5]));
    for (let i = 0; i < 10; i++) { const a = (i / 9 * 2 - 1) * 1.9, len = .085 - .02 * abs(i / 9 * 2 - 1); b.geo(new THREE.ConeGeometry(.010, len, 4), 'chest', gold, 4, T(Math.sin(a) * (.030 + len / 2), 1.30 + Math.cos(a) * (.030 + len / 2), z(1.30 + Math.cos(a) * .06) - .004, 0, 0, -a, [1, 1, .4])); } }
  b.mesh(waist(A, .975, 1.030, .040), { color: gold, th: .012, mat: 4 });
  // the straps of the kilt, each with a round boss, over a short pleated skirt
  skirt(b, { y0: .99, y1: .60, r0: .165, r1: .225, color: cloth, inner: cloth2, wave: .010, off: .002 });
  const legw = (x, y) => { const k = smooth(.98, .6, y) * .68, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
  for (let i = 0; i < 16; i++) { const a0 = (i + .5) / 16 * 6.283, da = .30 / 2; sheet(b, (u, v) => { const a = a0 + (u - .5) * 2 * da * (v > .88 ? 1 - (v - .88) * 4 : 1), r = lerp(.188, .240, v); return [Math.sin(a) * r * 1.08, .985 - .27 * v, Math.cos(a) * r * .93]; }, 4, 6, { color: i % 2 ? bronze : bronze2, inner: cloth2, bone: legw, mat: 4 });
    b.geo(new THREE.SphereGeometry(.014, 8, 6), legw(Math.sin(a0) * .2, .93), gold, 4, T(Math.sin(a0) * .200 * 1.08, .945, Math.cos(a0) * .200 * .93)); }
  both((s, n) => {
    const u = J['up' + n], h = J['ha' + n], e = abs(J['fo' + n].x);
    b.geo(new THREE.SphereGeometry(.088, 18, 8, 0, Math.PI * 2, 0, Math.PI * .46), 'up' + n, bronze, 4, T(u.x + s * .010, u.y + .018, u.z, 0, 0, -s * .46, [1, .82, 1.08])); b.geo(new THREE.TorusGeometry(.087, .006, 5, 24), 'up' + n, gold, 4, T(u.x + s * .012, u.y + .024, u.z, Math.PI / 2, -s * .46, 0, [1, 1.06, 1]));
    rolled(b, 'fw' + n, wx - .140, wx - .020, h, s, [[0, .047], [.1, .054], [.85, .042], [1, .038]], bronze, 24, 4);
    b.mesh(body.clip((x, y) => min(x * s - .006, .3 - x * s, .46 - y, y - .09))._relax(6).push((x, y, z) => .014 + (z > 0 ? .006 : -.004)), { color: bronze, inner: bronze2, th: .007, mat: 4, colorFn: patina });
    const k = J['sh' + n]; b.geo(new THREE.SphereGeometry(.052, 14, 8, 0, Math.PI * 2, 0, Math.PI * .5), 'sh' + n, gold, 4, T(k.x, k.y, k.z + .032, Math.PI / 2, 0, 0, [1, .7, 1.2]));
    for (const y of [.075, .115]) b.geo(new THREE.TorusGeometry(.043, .0075, 6, 20), 'sh' + n, bronze2, 4, T(s * abs(J['ft' + n].x), y, J['ft' + n].z + .004, Math.PI / 2, 0, 0, [1, 1.15, 1]));
  });
  b.mesh(A.shoes.clip((x, y) => .035 - y).push(() => .006), { color: bronze2, mat: 4 });
  // the cloak: clasped on the shoulders, falling behind to the ankles in long folds
  capelet(b, A, { color: cloth, inner: cloth2, drop: .17, rag: 0, out: .10 });
  const back = (x, y) => { const up = smooth(1.0, 1.36, y), k = smooth(1.0, .45, y) * .4, s = smooth(-.10, .10, x); return up > 0 ? { hips: (1 - up) * .4, mid: (1 - up) * .6, chest: up } : { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
  sheet(b, (u, v) => { const a = lerp(112, 248, u) * DEG, r = lerp(.165, .34, Math.pow(v, .8)) + .030 * v * Math.sin(u * 25) + .012 * Math.sin(u * 57); return [Math.sin(a) * r * 1.12 * lerp(1.25, 1, smooth(0, .3, v)), lerp(1.43, .10, v), Math.cos(a) * r * .80 - .035]; }, 40, 22, { color: cloth, inner: cloth2, bone: back });
  for (const s of [1, -1]) b.geo(new THREE.CylinderGeometry(.030, .030, .016, 16), 'chest', gold, 4, T(s * .115, ny - .052, surf(A, s * .115, ny - .06) + .042, Math.PI / 2 - .2));
  hood(b, A, { color: cloth, inner: '#08140f', r: .166, reach: .165 });
  return { id: 'samael', A, b, scale: 1.12, lift: .08, sho: sx + .012, capScale: 1.1, legScale: 1.3, weapon: 'lanceta', face: { skin, blush: '#5e8c7c', lash: '#173a30', brow: '#2a584a', sclera: '#c9fbe4', scleraShade: '#6fc8a4', eye: { col: glow, dark: '#2aa074', light: '#eafff6', line: '#0f3a2a' }, iris: .9, sheet: 1, inkCol: '#1e463a', noseShade: '#4a7a6a' }, cloth: [] };
};
