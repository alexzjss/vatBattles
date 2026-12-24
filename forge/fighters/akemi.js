import { dress } from '../kit/dress.js';
import { THREE, Builder, V, prof, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, rolled } from '../kit/tailor.js';
import { shell, lay, strandlock } from '../kit/hair.js';
import { fem, skirt, panel, settle, cord, bangs } from '../kit/ato1.js';
// Akemi (1.4): steady and watchful. Brown hair drawn back into one heavy braid over her left shoulder, blue eyes, a sea-blue wrap jacket, a split over-skirt, dark leggings and travel boots. No weapon in the reference.
export default () => {
  const A = avatar({ ...YOUNG, ...fem(prof), build: .04, browH: 1.6, browS: .16, browY: -.003, slant: .08, eye: [1.16, 1.16] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d2a48a', hair = '#4a2c1e', sheen = '#7d5034', sea = '#2c5a72', sea2 = '#1c3c4e', pale = '#b9d2da', dark = '#1b242c', leather = '#6a4a34', leather2 = '#47301f';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .07)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .010 - y, wx - .13 - abs(x)))._relax(5).push(() => .008), { color: dark, th: .005 });
  b.mesh(body.clip((x, y) => min(.985 - y, y - .10, .3 - abs(x)))._relax(3).push(() => .007), { color: '#222c36', th: .004 });
  // wrap jacket, crossed to her right, with a pale edge
  b.mesh(body.clip((x, y) => min(y - .97, ny - .012 - y, sx + .035 - abs(x)))._relax(10).push(() => .020), { color: sea, inner: sea2, th: .007, });
  cord(b, 'chest', pale, [[.070, ny - .004, .070], [.045, 1.36, .140], [.005, 1.27, .158], [-.050, 1.18, .140], [-.095, 1.09, .128]], .008, 0);
  collar(b, 'neck', pale, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .066, ny - .014, C * .064 + .004], [S * .062, ny + .028, C * .060 + .006]]; }, 30, .006, 0);
  both((s, n) => { rolled(b, 'up' + n, sx + .01, sx + .12, J['up' + n], s, [[0, .050], [.4, .056], [.9, .051], [1, .040]], sea, 22); rolled(b, 'up' + n, sx + .104, sx + .122, J['up' + n], s, [[0, .054], [.5, .060], [1, .052]], pale, 22); });
  both((s, n) => { const h = J['ha' + n]; rolled(b, 'fw' + n, wx - .160, wx - .028, h, s, [[0, .034], [.1, .043], [.6, .039], [.95, .030], [1, .026]], leather, 22, 5); for (const x of [wx - .14, wx - .09, wx - .05]) rolled(b, 'fw' + n, x, x + .008, h, s, [[0, .040], [.5, .046], [1, .038]], leather2, 20, 5); });
  skirt(b, { y0: .99, y1: .68, r0: .160, r1: .235, color: sea, inner: sea2, gap: .62, trim: pale, hem: .022, off: .004 });
  b.mesh(waist(A, .965, 1.045, .030), { color: sea2, th: .010 }); b.mesh(waist(A, .985, 1.002, .044), { color: leather, th: .008, mat: 5 });
  boots(b, A, { color: leather, sole: '#24180f', top: .38, off: .013, cuff: leather2, strap: leather2 });
  { const D = dress(b, A); D.pouch(leather2, leather, { x: .14, off: .06 }); D.pendant('#2a1c12', '#7fc4e8', { y: 1.385, r: .016, off: .034 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075, brow: .50, side: -.04, nape: -.66 });
    lay(b, hair, sheen, [[20, 9, 62, .046, .03, 0], [46, 14, 66, .046, .05, 0], [76, 16, 54, .042, .06, 0]], { seed: 33, tilt: 8, k: 1.085, brow: .56, side: -.46, nape: -.84, swirl: 4 });
    // two loose strands at the temples and a short sweep over the brow
    // parted in the middle, swept to each side of the brow
    bangs(b, hair, sheen, [[-.008, 1.800, -.096, 1.640, .030, .034, -.020], [-.004, 1.800, -.056, 1.684, .026, .038, -.016], [.008, 1.800, .054, 1.682, .026, .038, .016], [.012, 1.800, .096, 1.636, .030, .034, .020]], .142);
    for (const s of [1, -1]) strandlock(b, hair, sheen, [V(s * .090, 1.730, .082), V(s * .128, 1.650, .086), V(s * .112, 1.570, .096), V(s * .122, 1.500, .092)], .015, { th: .3 });
    // the braid: from the nape, round the left of the neck, down her front
    const path = new THREE.CatmullRomCurve3([V(.02, 1.63, -.120), V(.092, 1.565, -.095), V(.128, 1.480, -.008), V(.120, 1.400, .110), V(.108, 1.310, .168), V(.100, 1.215, .165), V(.094, 1.140, .168)]), n = 15, at = b.a.mat.length;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), p = path.getPoint(t), d = path.getTangent(t), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), r = lerp(.034, .020, t);
      for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 12, 8); g.scale(r * .72, r * 1.35, r * .70); g.rotateZ(s * .55); g.applyQuaternion(q); const side = V(1, 0, 0).applyQuaternion(q).multiplyScalar(s * r * .42); g.translate(p.x + side.x, p.y + side.y + (s > 0 ? 0 : -.012), p.z + side.z); b.geo(g, 'head', i % 3 ? hair : '#553222', 3); } }
    settle(b, at);
    const e = path.getPoint(1); const k = b.a.mat.length; b.geo(new THREE.TorusGeometry(.020, .008, 6, 16), 'mid', pale, 0, T(e.x, e.y - .012, e.z, 1.5708)); for (const x of [-.014, 0, .014]) strandlock(b, hair, sheen, [V(e.x, e.y - .015, e.z), V(e.x + x, e.y - .055, e.z + .004), V(e.x + x * 2, e.y - .095, e.z - .004)], .012, { seg: 8 }); settle(b, k);
  });
  return { id: 'akemi', A, b, scale: .925, lift: .025, sho: sx + .01, weapon: null, face: { skin, blush: '#b9715e', lash: '#22120a', brow: '#3b2215', eye: { col: '#3f8fd0', dark: '#123a68', light: '#bfe6ff' }, iris: .98, sheet: 1, mouthW: 40 }, cloth: [panel('bk', { a: 180, w: .20, y: .985, len: .34, r: .172, color: sea, inner: sea2 })] };
};
