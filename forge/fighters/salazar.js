import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, DEG } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { skirt, wideSleeves, panel, cord } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { surf } from '../kit/prologo.js';
import { age } from '../kit/l2a.js';
// Salazar the Ancient (209): very tall, very old, upright. A long beard and long hair gone grey, robes of dark green to the ground with a
// standing collar, pale silver borders that wind like a snake, a serpent ring on the right hand and a wand (WEAPONS.varinha). Green eyes.
export default () => {
  const A = avatar({ ...ADULT, build: .35, muscle: null, headK: .92, neckK: .98, wide: .030, armL: 1.18, hand: 1.14, slant: .14, lid: .66, eye: [1.04, .84], browH: 2.4, browS: .22, jaw: [.014, .90], nose: [.012, .010] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b9a396', hair = '#a7a6a4', hair2 = '#d6d5d0', robe = '#153a2a', robe2 = '#0b2016', over = '#0f2b1f', silver = '#9fb0a2', belt = '#2a241a', gem = '#5dff6a';
  skull(b, A, '#8a8884', skin, .075); b.mesh(skinPart(A, armF(wx - .12)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx - .09 - abs(x)))._relax(10).push(() => .018), { color: robe, inner: robe2, th: .006 });
  skirt(b, { y0: 1.01, y1: .055, r0: .170, r1: .295, color: robe, inner: robe2, trim: silver, hem: .022, follow: .60, wave: .012, rows: 20 });
  // the open over-robe: heavy, with borders that wind down it
  skirt(b, { y0: 1.02, y1: .14, r0: .188, r1: .325, color: over, inner: robe2, gap: .50, off: .006, follow: .60, rows: 18 });
  b.mesh(body.clip((x, y, z) => min(y - .98, ny - .004 - y, wx - .12 - abs(x), z > 0 ? abs(x) - .046 - max(0, y - 1.15) * .10 : 1))._relax(10).push((x, y) => .032 + .006 * smooth(sx - .02, sx + .08, abs(x))), { color: over, inner: robe2, th: .008, mat: 5 });
  wideSleeves(b, A, { from: .10, to: -.035, r0: .070, r1: .115, drop: .17, color: over, inner: robe2, trim: silver, band: .92 });
  for (const s of [1, -1]) {
    const chest = Array.from({ length: 16 }, (_, i) => { const t = i / 15, y = ny - .02 - .44 * t, x = s * (.050 + max(0, y - 1.15) * .10 + .012 * Math.sin(t * 17)); return [x, y, surf(A, x, y) + .044]; });
    cord(b, 'chest', silver, chest.slice(0, 7), .0052); cord(b, 'mid', silver, chest.slice(6, 12), .0052); cord(b, 'spine', silver, chest.slice(11), .0052);
  }
  collar(b, 'chest', over, t => { const a = (180 - 140 * t) * DEG, S = Math.sin(a), C = Math.cos(a), h = 1 - .5 * t * t; return [[S * .092, ny - .030, C * .088 - .002], [S * .140, ny + .115 * h, C * .128 - .026]]; }, 34, .007, 0);
  collar(b, 'chest', silver, t => { const a = (180 - 140 * t) * DEG, S = Math.sin(a), C = Math.cos(a), h = 1 - .5 * t * t; return [[S * .137, ny + .100 * h, C * .125 - .025], [S * .143, ny + .122 * h, C * .131 - .027]]; }, 34, .008, 5);
  b.mesh(waist(A, .975, 1.045, .046), { color: belt, th: .012, mat: 5 });
  // the clasp: a serpent biting its tail
  { const z = surf(A, 0, 1.01) + .062; b.geo(new THREE.TorusGeometry(.040, .0085, 8, 28, 5.9), 'spine', '#8a9a80', 4, T(0, 1.01, z, 0, 0, 1.9)); b.geo(new THREE.ConeGeometry(.012, .030, 6), 'spine', '#8a9a80', 4, T(-.012, 1.048, z, 0, 0, 1.9)); b.geo(new THREE.SphereGeometry(.014, 10, 8), 'spine', gem, 7, T(0, 1.01, z - .002, 0, 0, 0, [1, 1, .5])); }
  // the serpent ring, on the hand that holds the wand
  { const f = J.f10R || J.haR, g = J.f11R || f, p = f.clone().lerp(g, .45), d = g.clone().sub(f).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.lengthSq() ? d : V(-1, 0, 0));
    for (let i = 0; i < 2; i++) { const t = new THREE.TorusGeometry(.0125, .0032, 6, 16); t.applyQuaternion(q); t.translate(p.x + d.x * i * .008, p.y + d.y * i * .008, p.z + d.z * i * .008); b.geo(t, 'f10R', '#c9d4c0', 4); } b.geo(new THREE.SphereGeometry(.0065, 8, 6), 'f10R', gem, 7, T(p.x, p.y + .015, p.z)); }
  boots(b, A, { color: '#14100c', sole: '#0a0806', top: .22, off: .012 });
  hairFit(b, A.fm.k, () => {
    shell(b, '#8e8d8a', { k: 1.05, brow: .80, side: -.05, nape: -.62 });
    for (let i = 0; i < 24; i++) { const q = i / 23, a = lerp(1.25, 5.03, q), S = Math.sin(a), C = Math.cos(a), back = max(0, -C), end = 1.40 - .10 * back + .03 * ((i * 3) % 4) / 3; strandlock(b, hair, hair2, [V(S * .048, 1.802, C * .050), V(S * .140, 1.735, C * .140), V(S * .140, 1.59, C * .162 - .018), V(S * .115, end, C * .150 - .035 * back)], .020, { th: .3, seg: 20 }); }
    for (const s of [1, -1]) { strandlock(b, hair, hair2, [V(s * .020, 1.800, .060), V(s * .100, 1.760, .100), V(s * .128, 1.67, .104), V(s * .128, 1.55, .090)], .018, { th: .3, seg: 16 });
      strandlock(b, hair2, hair2, [V(s * .004, 1.580, .134), V(s * .032, 1.570, .140), V(s * .062, 1.530, .134), V(s * .070, 1.455, .140)], .0125, { th: .45, seg: 12 }); }
    // the beard: full from the cheeks, long to the breast, parted into points
    for (let i = 0; i < 21; i++) { const q = i / 20 * 2 - 1, x = q * .078, z = .132 - q * q * .064, y = 1.538 + q * q * .075, len = .40 - .22 * q * q - .05 * (i % 2);
      strandlock(b, hair, hair2, [V(x * .95, y, z - .026), V(x * 1.04, y - .060, z + .016), V(x * .80 + .006 * Math.sin(i * 2.1), y - .060 - len * .55, z + .050), V(x * .42, y - .060 - len, z + .040 - .02 * q * q)], .017, { th: .42, seg: 18 }); }
    for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1; strandlock(b, hair2, hair2, [V(q * .040, 1.530, .120), V(q * .046, 1.480, .152), V(q * .030, 1.34 + .02 * abs(q), .190), V(q * .016, 1.23 + .06 * abs(q), .196)], .012, { th: .45, seg: 14 }); }
  });
  const tail = panel('tail', { a: 180, w: .26, y: 1.02, len: .84, r: .215, color: over, inner: robe2, taper: .5 });
  return { id: 'salazar', A, b, scale: 1.10, lift: .085, sho: sx + .01, legScale: 1.3, weapon: 'varinha', face: { skin, blush: '#a9786a', lash: '#6e6a66', brow: '#c9c8c4', eye: { col: '#3f9a5a', dark: '#103020', light: '#9ef0b0' }, iris: .62, bags: 1, hatch: 1, mouth: 'flat', marks: age() }, cloth: [tail] };
};
