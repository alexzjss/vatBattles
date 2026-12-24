import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, skull, armF, skinPart, rolled, trousers, near } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { stubble, wraps } from '../kit/norte.js';
// Barone: the boxing coach behind the bar. Thick set and grey at the temples, a soft dark felt hat, black from neck to shoe, a chain with a cross, wraps on his hands that he never takes off.
export default () => {
  const A = avatar({ ...ADULT, build: 1.55, headK: .95, wide: .066, neckK: 1.44, armL: 1.08, hand: 1.24, jaw: [.002, 1.16], browS: .02, browH: 2.4, browY: -.010, slant: .10, eye: [1.00, .82], nose: [.006, .010], arm: prof([0, 1.60], [.24, 1.62], [.45, 1.34], [.57, 1.52], [.72, 1.34], [.88, 1.12], [1, 1.14]), leg: prof([0, 1.30], [.3, 1.27], [.5, 1.05], [.68, 1.22], [1, 1.02]), X: prof([1.0, 1.16], [1.15, 1.22], [1.32, 1.42], [1.5, 1.24]), Z: prof([1.0, 1.22], [1.15, 1.18], [1.32, 1.30], [1.5, 1.14]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#c28a6c', grey = '#605e66', dark = '#3a3438', jacket = '#1b1a20', lining = '#2a2830', shirt = '#121116', gold = '#c9a24e', leather = '#16131a', felt = '#26232a', hatband = '#4a1e24';
  skull(b, A, dark, skin, .082); b.mesh(skinPart(A, armF(sx + .12)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .95, ny - .004 - y + .03 * smooth(.02, .08, abs(x)), .17 - abs(x), z - .03)).push(() => .003), { color: shirt, mat: 0 });
  // a short jacket, zipped to the middle of the chest, sleeves pushed up to leave the forearm free for the wraps
  const cuff = ex + (wx - ex) * .32, open = prof([.93, .004], [1.14, .006], [1.24, .022], [1.34, .060], [1.47, .086]);
  b.mesh(body.clip((x, y, z) => min(y - .975, cuff - abs(x), abs(x) < .15 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(10).push((x, y) => .025 + .006 * smooth(sx, sx + .1, abs(x))),
    { color: jacket, inner: lining, th: .007, sim: { grow: (x, y) => .014 + .018 * smooth(1.15, 1.02, y), pin: (x, y) => max(smooth(1.37, 1.44, y) * (abs(x) < sx + .03), .24, smooth(1.03, .99, y), smooth(cuff - .05, cuff - .02, abs(x))), drop: .25 } });
  b.mesh(waist(A, .972, 1.012, .046), { color: lining, th: .012, mat: 5 }); both((s, n) => rolled(b, 'fw' + n, cuff - .030, cuff + .012, J['ha' + n], s, [[0, .050], [0, .070], [1, .066], [1, .048]], lining));
  both(s => { const Z = y => y > 1.3 ? .178 : y > 1.15 ? .170 : .162; b.strip(Array.from({ length: 9 }, (_, i) => { const y = lerp(1.02, 1.36, i / 8), x = s * open(y); return [[x, y, Z(y)], [x + s * .012, y, Z(y) - .002]]; }), y => y > 1.2 ? 'chest' : 'mid', '#77747e', 4, .003); });
  collar(b, 'chest', lining, t => { const a = (180 - 150 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .100, ny - .020 - .030 * f ** 3, C * .092 + .006], [S * .118, ny + .032 - .050 * f ** 2, C * .108 + .012]]; }, 32, .009, 5);
  // the chain and the cross
  { const D = dress(b, A); for (const s of [1, -1]) for (let i = 0; i <= 18; i++) { const t = i / 18, x = s * lerp(.082, .004, t), y = lerp(ny - .004, 1.285, t * t * .35 + t * .65); b.geo(new THREE.TorusGeometry(.0068, .0022, 4, 8), y > 1.24 ? 'chest' : 'mid', gold, 4, T(x, y, D.surf(x, y) + .030, 0, 0, i % 2 ? .8 : -.8)); }
    const z = D.surf(0, 1.25) + .038; b.geo(new THREE.BoxGeometry(.015, .066, .008), 'chest', gold, 4, T(0, 1.252, z)); b.geo(new THREE.BoxGeometry(.044, .015, .008), 'chest', gold, 4, T(0, 1.264, z)); }
  wraps(b, A, '#d8d0c2', '#968c7e', { from: .42, off: .008 });
  b.mesh(trousers(A, { top: 1.0, bot: .12, k: prof([.12, .018], [.3, .030], [.5, .026], [.75, .028], [.92, .018], [1.0, .012]) }), { color: '#1f1e25', inner: '#131217', th: .005, sim: { grow: (x, y) => .012 + .022 * near(y, .2, .09), pin: (x, y) => max(smooth(.90, .95, y), .18), drop: .2 } });
  b.mesh(waist(A, .945, .990, .040), { color: leather, th: .010, mat: 5 });
  boots(b, A, { color: leather, sole: '#08070a', top: .22, off: .018, cuff: '#232028' });
  hairFit(b, A.fm.k, () => {
    shell(b, dark, { k: 1.045, brow: .70, side: -.04, nape: -.64 });
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = .050 - i * .038; strandlock(b, grey, '#908e96', [V(s * .104, 1.752, z + .012), V(s * .122, 1.710, z - .004), V(s * .118, 1.660 - (i > 2) * .03, z - .016)], .022, { th: .4, seg: 9 }); }
    for (let i = 0; i < 9; i++) { const a = (i - 4) / 4 * 1.2, x = Math.sin(a), c = Math.cos(a); strandlock(b, grey, '#908e96', [V(x * .112, 1.720, -c * .112), V(x * .128, 1.660, -c * .132), V(x * .115, 1.592 + (i % 2) * .016, -c * .122)], .028, { th: .4, seg: 10 }); }
    // the hat: a soft crown pinched in front, a ribbon, a short brim turned down over the eyes
    const crown = new THREE.LatheGeometry([[.134, .000], [.130, .040], [.122, .080], [.112, .108], [.085, .122], [.045, .112], [.001, .106]].map(p => new THREE.Vector2(...p)), 44), Q = crown.attributes.position;
    for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), k = smooth(.03, .12, z) * smooth(.04, .11, y); Q.setXYZ(i, x * (1 - .28 * k), y - .012 * k, z * 1.16); } crown.computeVertexNormals();
    const at = (g, c, m, y, sx_ = 1) => b.geo(g, 'head', c, m, T(0, y, -.004, -.10, 0, .04, sx_));
    at(crown, felt, 0, 1.752); const rb = new THREE.CylinderGeometry(.132, .1355, .030, 44, 1, true); rb.scale(1, 1, 1.165); at(rb, hatband, 5, 1.770);
    for (const [flip, col] of [[1, felt], [-1, '#1a181e']]) { const br = new THREE.RingGeometry(.128, .198, 48, 3), P = br.attributes.position; br.rotateX(-Math.PI / 2); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), k = (r - .128) / .07; P.setXYZ(i, x * .98, -.028 * k * Math.max(0, z / r) + .022 * k * (x / r) ** 2 + (flip < 0 ? -.006 : 0), z * 1.13); } if (flip < 0) { const I = br.index.array; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; } br.computeVertexNormals(); at(br, col, 0, 1.754); }
  });
  return { id: 'barone', A, b, scale: .975, lift: .03, sho: sx + .012, weapon: null, face: { skin, blush: '#a4604e', lash: '#1a1210', brow: '#4a4448', eye: { col: '#5a4636', dark: '#1e140e', light: '#9a7c5c' }, iris: .68, hatch: 1, bags: 1, marks: stubble('#4e4a52', { a: .60, n: 3200, seed: 4 }) }, cloth: [] };
};
