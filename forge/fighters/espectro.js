import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, skinPart, legA } from '../kit/tailor.js';
import { sheet, hood, capelet, sleeves, strips, abyssHead, claws } from '../kit/l1.js';
import { noFace, bolt } from '../kit/prologo.js';
// The blue creature, of the same race as the one in the ravine: a tall starved thing with a black face and green eyes, clawed hands,
// and a shroud of layered blue rags that ends before the floor: the legs below it are thin and bare.
export default () => {
  const A = avatar({ ...ADULT, build: .2, headK: .92, wide: .010, neckK: .80, armL: 1.34, hand: 1.34, footK: 1.05, arm: prof([0, .92], [.3, .76], [.5, .72], [.7, .84], [1, .70]), leg: prof([0, .84], [.3, .72], [.5, .70], [.7, .72], [1, .56]), X: prof([1.0, .84], [1.15, .80], [1.32, 1.06], [1.5, 1.04]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const hide = '#2b3f8e', dark = '#111736', rag = '#18447f', rag2 = '#0f2a58', inner = '#0a1234', claw = '#0a0c1c', green = '#62ff7a';
  b.mesh(body.clip((x, y) => y - .02)._relax(2), { color: hide, mat: 1, colorFn: (x, y, z, c) => (Math.sin(y * 63 + x * 29) > .72 || abs(x) > wx - .09 ? c.set(dark) : c) });
  noFace(A); abyssHead(b, A, { eye: green });
  // ribs that show through, a sunken belly
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(.090 - i * .004, .0065, 5, 16, 1.5), 'chest', dark, 1, T(s * .006, 1.30 - i * .042, .006, Math.PI / 2 + .15, 0, s > 0 ? .06 : 1.58, [1, 1.12, 1]));
  claws(b, A, claw, .085, .0095);
  hood(b, A, { color: rag, inner, r: .178, reach: .185, cy: 1.680 });
  capelet(b, A, { color: rag, inner, drop: .34, rag: .12, out: .17 });
  capelet(b, A, { color: rag2, inner, drop: .22, rag: .08, out: .135, y: ny + .045 });
  sleeves(b, A, { color: rag2, inner, r0: .060, r1: .135, hang: .16, to: wx - .13, rag: .05 });
  strips(b, { color: rag2, inner, n: 14, r0: .135, r1: .27, y0: 1.22, y1: .34, off: .5, seed: 21, wide: .44 });
  strips(b, { color: rag, inner, n: 13, r0: .150, r1: .28, y0: 1.08, y1: .56, off: 0, seed: 4, wide: .40 });
  both((s, n) => { const h = J['ha' + n]; for (let i = 0; i < 3; i++) b.geo(new THREE.TorusGeometry(.033 - i * .002, .0055, 5, 14), 'fw' + n, rag2, 0, T(s * (wx - .13 + i * .030), h.y, h.z, 0, Math.PI / 2 + (i % 2 ? .3 : -.25))); });
  return { id: 'espectro', A, b, scale: 1.06, lift: .03, sho: sx + .01, weapon: null, face: { skin: dark, lash: dark, brow: dark, eye: { col: dark, dark, light: dark }, iris: .4 }, cloth: [] };
};
