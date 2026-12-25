import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, strandlock, lay } from '../kit/hair.js';
import { sheet } from '../kit/l1.js';
import { links } from '../kit/l2a.js';
import { skirt } from '../kit/ato1.js';
import { surf, apron } from '../kit/l3d.js';
// 325, Zack de Alighieri: an elegant man with a book in his hand. A long dark wine-black mantle worn open, its high collar lined in old gold,
// a fitted frock coat, a pale cravat with a red stone, a watch chain, silver-grey gloves; dark hair combed back, a short pointed beard.
WEAPONS.tomo = () => { const d = .055, w = .15, h = .21, at = (g, x, y, z) => [g, T(x, y, z)]; const P = (g, c, m, x, y, z) => [g, c, m, T(x, y, z)];
  // held by the spine side, closed, hanging along the leg
  return { y0: -.10, y1: .12, geo: pieceGeo([P(new THREE.BoxGeometry(d * .2, h, w), '#4a1620', 5, d * .5, -.055, .02), P(new THREE.BoxGeometry(d * .2, h, w), '#4a1620', 5, -d * .5, -.055, .02), P(new THREE.BoxGeometry(d * 1.2, .016, w), '#4a1620', 5, 0, .045, .02), P(new THREE.BoxGeometry(d * .82, h * .94, w * .92), '#d9cdb0', 0, 0, -.060, .024),
    ...[[1, 1], [1, -1]].flatMap(() => []), ...[-1, 1].flatMap(s => [-1, 1].flatMap(u => [-1, 1].map(v => P(new THREE.BoxGeometry(.006, .030, .030), '#b9954a', 4, s * d * .62, -.055 + u * .085, .02 + v * .055)))), ...[-1, 1].map(s => P(new THREE.TorusGeometry(.030, .004, 5, 6), '#b9954a', 4, s * d * .63, -.055, .02))]) }; };
export default () => {
  const A = avatar({ ...ADULT, build: .20, muscle: null, arm: prof([0, 1.10], [.24, 1.04], [.45, .94], [.57, 1.02], [.72, .98], [.88, .94], [1, .98]), X: prof([1.0, 1.0], [1.15, 1.02], [1.32, 1.16], [1.5, 1.08]), headK: .92, neckK: 1.14, wide: .046, armL: 1.15, jaw: [.016, .94], browS: .20, browY: -.004, slant: .09, lid: .66, eye: [1.06, .88], nose: [.010, .011] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d2ab92', hair = '#231a1e', sheen = '#4c3a44', coat = '#24202c', coat2 = '#141119', mantle = '#2e141c', mantle2 = '#180a10', gold = '#a8874a', ivory = '#e6e0d0', glove = '#8d8c96', pants = '#1e1c24', boot = '#141015';
  skull(b, A, hair, skin, .084);
  b.mesh(body.clip((x, y) => min(y - .95, ny + .004 - y, wx - .06 - abs(x))).push(() => .006), { color: ivory, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .93, ny - .012 - y, wx - .058 - abs(x), z > 0 && abs(x) < .13 ? abs(x) - max(0, y - 1.20) * .34 : 1))._relax(8).push((x, y) => .022 + .006 * smooth(sx - .02, sx + .1, abs(x))), { color: coat, inner: coat2, th: .007, mat: 5 });
  for (const s of [1, -1]) sheet(b, (u, v) => { const y = lerp(ny - .02, 1.17, v), x = s * lerp(.064 + .034 * u, .006 + .012 * u, v); return [x, y, surf(A, x, y) + .034 + .004 * u]; }, 3, 10, { color: '#3a1a24', inner: coat2 });
  for (const y of [1.05, 1.11, 1.165]) both(s => b.geo(new THREE.SphereGeometry(.008, 8, 6), y > 1.12 ? 'mid' : 'spine', gold, 4, T(s * .032, y, surf(A, .032, y) + .030)));
  // cravat and stone
  for (const [dy, w] of [[0, .034], [-.024, .040], [-.050, .030]]) b.geo(new THREE.SphereGeometry(w, 14, 8), 'chest', ivory, 0, T(0, ny - .040 + dy, surf(A, 0, ny - .05) + .014, 0, 0, 0, [1, .55, .45]));
  b.geo(new THREE.OctahedronGeometry(.014), 'chest', '#c2182e', 7, T(0, ny - .060, surf(A, 0, ny - .06) + .038, 0, 0, 0, [.85, 1.2, .6]));
  collar(b, 'neck', ivory, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .066, ny - .018, C * .064 + .008], [S * .066, ny + .030, C * .064 + .012]]; }, 30, .005, 0);
  links(b, 'mid', [[.020, 1.14, surf(A, .02, 1.14) + .034], [.060, 1.085, surf(A, .06, 1.09) + .046], [.105, 1.11, surf(A, .1, 1.11) + .040]], gold, .0075);
  // the mantle: from the shoulders to the ankle, behind the arms
  sheet(b, (u, v) => { const a = lerp(1.80, 4.48, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.11, sx + .050 + .13 * v, smooth(0, .25, v)), rz = lerp(.115, .175 + .13 * v, smooth(0, .25, v)), fold = 1 + .10 * Math.sin(u * 28) * v; return [rx * S * fold, ny + .014 - .08 * smooth(0, .25, v) * S * S - (ny - .16) * v, C * rz * fold - .032 - .02 * v]; }, 34, 18, { color: mantle, inner: '#5a1a24', th: .008, bone: (x, y) => (y < .55 ? { hips: .5, [x > 0 ? 'shL' : 'shR']: .25, [x > 0 ? 'thL' : 'thR']: .25 } : y < .86 ? { hips: .6, [x > 0 ? 'thL' : 'thR']: .4 } : y < 1.05 ? { spine: .5, hips: .5 } : { chest: 1 }) });
  collar(b, 'chest', mantle, t => { const a = (180 - 128 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .100, ny - .030 - .03 * f, C * .094], [S * .150, ny + .095 - .085 * f * f, C * .132 - .030]]; }, 36, .010, 5);
  collar(b, 'chest', gold, t => { const a = (180 - 128 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t), y = ny + .095 - .085 * f * f; return [[S * .146, y - .012, C * .128 - .030], [S * .153, y + .006, C * .135 - .031]]; }, 36, .011, 4);
  both(s => { const p = [s * (sx - .035), ny - .035, surf(A, sx - .035, ny - .06) + .045]; b.geo(new THREE.CylinderGeometry(.022, .022, .012, 12), 'chest', gold, 4, T(...p, Math.PI / 2)); });
  links(b, 'chest', [[-(sx - .035), ny - .045, .11], [0, ny - .115, surf(A, 0, ny - .115) + .050], [sx - .035, ny - .045, .11]], gold, .0065);
  skirt(b, { y0: .98, y1: .60, r0: .176, r1: .214, color: coat, inner: coat2, gap: .80, off: .004, mat: 5 });
  b.mesh(waist(A, .955, .995, .040), { color: '#2a1a16', th: .010, mat: 5 });
  both((s, n) => { b.mesh(body.clip((x, y) => min(x * s - (wx - .060), y - 1)).push(() => .006), { color: glove, mat: 5 }); rolled(b, 'fw' + n, wx - .090, wx - .055, J['ha' + n], s, [[0, .034], [0, .050], [1, .046], [1, .030]], coat2, 22, 5); });
  b.mesh(trousers(A, { top: .98, bot: .36, k: prof([.36, .006], [.6, .014], [1.0, .008]) }), { color: pants, th: .004 });
  boots(b, A, { color: boot, sole: '#08060a', top: .43, off: .012, cuff: '#2a2026' });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.06, brow: .80, side: -.12, nape: -.68 });
    lay(b, hair, sheen, [[14, 10, 62, .036, .14, .008], [44, 14, 66, .034, .10, .004], [76, 15, 58, .032, .10, -.004]], { seed: 9, tilt: -52, swirl: 6, brow: .66, side: -.25, nape: -.80 });
    for (let i = 0; i < 15; i++) { const a = lerp(2.1, 4.18, i / 14), S = Math.sin(a), C = Math.cos(a); strandlock(b, hair, sheen, [V(S * .108, 1.66, C * .112), V(S * .126, 1.60, C * .130), V(S * .120, 1.53, C * .122 - .012), V(S * .128, 1.49 + .012 * (i % 3), C * .128 - .028)], .018, { th: .35, seg: 12 }); }
    for (const s of [1, -1]) strandlock(b, hair, sheen, [V(s * .003, 1.578, .134), V(s * .022, 1.577, .136), V(s * .038, 1.564, .132), V(s * .046, 1.556, .124)], .0042, { th: .5, seg: 9 });
    for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1, x = q * .026, z = .128 - q * q * .014; strandlock(b, hair, sheen, [V(x, 1.542, z - .014), V(x, 1.524, z), V(x * .7, 1.502, z - .004), V(x * .3, 1.478 + .016 * q * q, z - .012)], .0080, { th: .45, seg: 9 }); }
  });
  return { id: 'zack', A, b, scale: 1.035, lift: .055, sho: sx + .01, weapon: 'tomo', legScale: 1.4, face: { skin, blush: '#b0705c', lash: '#1a1014', brow: '#231a1e', eye: { col: '#a8762a', dark: '#3a2008', light: '#f0cc80' }, iris: .68, mouth: 'flat' }, cloth: [] };
};
