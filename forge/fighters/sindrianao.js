import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, boots, trousers, skull, armF, skinPart, hairFit } from '../kit/tailor.js';
import { capelet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { reach } from '../kit/l2b.js';
import { COLORS, monocle, cape, hairdo } from './sindri.js';
// 219, Sindri's own shape: a dwarf. The same copper hair, monocle and dark cape, on a short broad body with big hands, a braided beard and a smith's apron.
export default () => {
  const C = COLORS, A = avatar({ ...ADULT, build: 1.45, headK: 1.22, neckK: 1.3, wide: .075, hand: 1.42, footK: 1.22, armL: 1.02, slant: .04, browS: .10, browH: 2.6, eye: [1.10, 1.08], arm: prof([0, 1.6], [.3, 1.6], [.6, 1.4], [1, 1.35]), leg: prof([0, 1.5], [.5, 1.3], [1, 1.2]), X: prof([1.0, 1.25], [1.15, 1.34], [1.32, 1.45], [1.5, 1.25]), Z: prof([1.0, 1.3], [1.15, 1.34], [1.32, 1.35], [1.5, 1.2]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  skull(b, A, C.root, C.skin); b.mesh(skinPart(A, armF(wx - .14)), { color: C.skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx - .15 - abs(x)))._relax(8).push(() => .016), { color: C.coat, inner: C.coat2, th: .006, mat: 5 });
  b.mesh(trousers(A, { top: .975, bot: .24, k: () => .024 }), { color: C.legs, th: .005, mat: 0 });
  boots(b, A, { color: C.leather, sole: '#100a08', top: .36, off: .028, cuff: C.coat2 });
  // the apron of thick leather
  b.mesh(body.clip((x, y, z) => min(y - .93, 1.26 - y, .13 - abs(x), z)).push(() => .040), { color: '#6a4628', th: .010, mat: 5 });
  for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .072; b.geo(new THREE.BoxGeometry(.074, .34, .014), { hips: .5, [u > 0 ? 'thL' : 'thR']: .5 }, '#6a4628', 5, T(u, .775, reach(A, u, .93) + .066 - abs(u) * .12, -.07, u * 1.6)); }
  b.mesh(waist(A, .945, 1.025, .060), { color: C.leather, th: .014, mat: 5 }); b.geo(new THREE.CylinderGeometry(.040, .040, .016, 8), 'hips', C.brass, 4, T(0, .985, reach(A, 0, .985) + .086, Math.PI / 2));
  const D = dress(b, A); D.bracer(C.leather, C.brass, { from: .15, to: .92, off: .016, at: [.1, .5, .9] }); D.pouch(C.coat2, C.leather, { x: -.21, off: .095, w: .095 });
  capelet(b, A, { color: C.cape, inner: C.cape2, drop: .15, rag: 0, out: .16 });
  cape(b, A, .66, .19); monocle(b, A); hairdo(b, A);
  // the beard: a full mat over the jaw, two braids banded in brass, and a moustache
  hairFit(b, A.fm.k, () => {
    const lock = (path, w, o = {}) => b.lock({ path: path.map(p => V(...p)), w, th: .55, color: C.hair, tip: C.sheen, c: [0, 1.62, 0], bone: 'head', mat: 3, seg: 16, belly: .3, root: .8, puff: .5, ...o });
    for (let i = -4; i <= 4; i++) { const u = i / 4; lock([[u * .100, 1.600 - abs(u) * -.028, .100 - u * u * .055], [u * .118, 1.545, .150 - u * u * .060], [u * .086, 1.480 + abs(u) * .040, .165 - u * u * .050], [u * .040, 1.420 + abs(u) * .085, .158 - u * u * .040]], .030); }
    for (const s of [-1, 1]) { lock([[s * .010, 1.605, .138], [s * .058, 1.595, .140], [s * .092, 1.560, .118], [s * .104, 1.520, .096]], .016);
      const braid = [[s * .030, 1.500, .165], [s * .046, 1.430, .180], [s * .052, 1.360, .188], [s * .054, 1.300, .186]]; for (let k = 0; k < 7; k++) { const t = k / 7, y = 1.49 - t * .20; b.geo(new THREE.SphereGeometry(.022 - t * .008, 10, 7), 'head', k % 2 ? C.hair : '#c8502a', 3, T(s * (.032 + t * .022) + (k % 2 ? .005 : -.005), y, .168 + t * .022, 0, 0, 0, [1, 1.25, .9])); } b.geo(new THREE.TorusGeometry(.016, .006, 6, 16), 'head', C.brass, 4, T(s * .054, 1.292, .190, Math.PI / 2)); lock([[s * .054, 1.290, .190], [s * .056, 1.255, .192], [s * .058, 1.225, .188]], .016); void braid; }
  });
  return { id: 'sindrianao', A, b, scale: .70, lift: -.10, sho: sx + .01, weapon: null, legScale: 1.2, face: { skin: C.skin, blush: '#d88070', lash: '#3a140a', brow: '#8a2c14', eye: { col: '#d8a030', dark: '#3a2a5a', light: '#ffe8a0' }, iris: .86, mouthW: 44, sheet: 1 }, cloth: [] };
};
