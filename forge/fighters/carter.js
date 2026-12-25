import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, skinPart, armF, rolled, DEG } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { skirt, panel } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { surf } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { age, links, tear } from '../kit/l2a.js';
// Carter Slade (204), the old gravedigger of San Venganza: the living man John carries. A wide hat, a long weathered coat, a waistcoat and a red
// neckerchief faded to brick, a white moustache and a short beard, a spade. The same silhouette as John, worn out.
export default () => {
  const A = avatar({ ...ADULT, build: .1, muscle: null, arm: prof([0, 1.06], [.24, 1.0], [.45, .90], [.57, .98], [.72, .94], [.88, .90], [1, .96]), leg: prof([0, 1.08], [.3, 1.0], [.5, .90], [.68, .98], [1, .90]), X: prof([1.0, .98], [1.15, .98], [1.32, 1.14], [1.5, 1.08]), headK: .95, neckK: 1.12, wide: .040, armL: 1.15, slant: .02, lid: .60, eye: [1.02, .80], browH: 2.2, browS: .06, browY: -.006, jaw: [.012, 1.05], nose: [.008, .006] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b4968a', white = '#d8d4cb', white2 = '#f2eee4', coat = '#5c5046', coat2 = '#332b26', vest = '#2e2a30', shirt = '#a89c86', pants = '#38322e', leather = '#3c2a1e', leather2 = '#24180f', neck = '#8e3a2e', hat = '#3a3029';
  skull(b, A, '#a8a298', skin, .080); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .94, ny - .004 - y, wx - .08 - abs(x)))._relax(8).push(() => .010), { color: shirt, inner: '#6e6556', th: .005 });
  b.mesh(body.clip((x, y, z) => min(y - .99, ny - .035 - y, sx - .005 - abs(x), z > 0 ? abs(x) - .008 - max(0, y - 1.22) * .35 : 1))._relax(10).push(() => .020), { color: vest, inner: coat2, th: .006, mat: 5 });
  for (const y of [1.06, 1.11, 1.16]) b.geo(new THREE.SphereGeometry(.0075, 8, 6), y > 1.12 ? 'mid' : 'spine', '#8a7a58', 4, T(.004, y, surf(A, 0, y) + .030));
  // the neckerchief, knotted to one side with two ends
  collar(b, 'neck', neck, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .070, ny - .030 - .030 * max(0, C), C * .072 + .008], [S * .064, ny + .014, C * .062 + .004]]; }, 30, .012, 0);
  for (const [dx, len] of [[-.012, .12], [.022, .09]]) sheet(b, (u, v) => [.025 + dx * v + (u - .5) * .038 * (1 - v * .9), ny - .052 - len * v, surf(A, .03, ny - .055 - len * v) + .036], 3, 4, { color: neck, inner: '#5a221a', bone: 'chest' });
  // the coat: heavy, open, patched, long behind
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .010 - y, wx - .075 - abs(x), z > 0 ? abs(x) - .075 - max(0, y - 1.18) * .12 : 1))._relax(10).push((x, y) => .032 + .006 * smooth(sx - .02, sx + .1, abs(x)) + .004 * Math.sin(abs(x) * 52 + y * 9)), { color: coat, inner: coat2, th: .009, mat: 5 });
  both((s, n) => rolled(b, 'fw' + n, wx - .125, wx - .062, J['ha' + n], s, [[0, .046], [.15, .062], [.85, .066], [1, .050]], coat2, 24, 5));
  skirt(b, { y0: .99, y1: .52, r0: .192, r1: .262, color: coat, inner: coat2, gap: .62, off: .004, mat: 5, colorFn: (x, y, z, c) => (y < .60 + tear(x, z, .03) ? c.set('#453a32') : c) });
  collar(b, 'chest', coat2, t => { const a = (180 - 148 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .094, ny - .024, C * .088], [S * .128, ny + .046 - .06 * t * t, C * .118 - .010]]; }, 34, .009, 5);
  b.mesh(trousers(A, { top: .99, bot: .26, k: prof([.26, .012], [.4, .024], [.55, .018], [.9, .016], [1.0, .010]) }), { color: pants, inner: coat2, th: .005, sim: { grow: (x, y) => .010 + .02 * near(y, .40, .12), pin: (x, y) => max(smooth(.90, .95, y), smooth(.30, .28, y), .2), drop: .15 } });
  b.mesh(waist(A, .955, 1.000, .046), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.052, .042, .012), 'hips', '#8a7a58', 4, T(0, .978, surf(A, 0, .978) + .058));
  // the keys of the cemetery gates on a ring at the belt
  b.geo(new THREE.TorusGeometry(.030, .0050, 6, 18), 'hips', '#6e6a62', 4, T(.165, .935, .120, 0, .8, 0));
  for (const [dx, l, r] of [[-.016, .075, -.25], [.004, .095, 0], [.022, .065, .3]]) { b.geo(new THREE.CylinderGeometry(.0038, .0038, l, 6), 'hips', '#6e6a62', 4, T(.165 + dx, .905 - l / 2, .122, 0, 0, r)); b.geo(new THREE.BoxGeometry(.016, .014, .005), 'hips', '#6e6a62', 4, T(.171 + dx + r * l * .5, .905 - l, .122)); }
  boots(b, A, { color: leather2, sole: '#0f0a06', top: .38, off: .020, cuff: leather });
  { const D = dress(b, A); D.pouch(leather, leather2, { x: -.155, off: .072 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, '#b4aea2', { k: 1.05, brow: .80, side: -.05, nape: -.62 });
    for (let i = 0; i < 18; i++) { const a = lerp(1.7, 4.58, i / 17), S = Math.sin(a), C = Math.cos(a); strandlock(b, white, white2, [V(S * .110, 1.70, C * .112), V(S * .130, 1.66, C * .134), V(S * .128, 1.59, C * .128), V(S * .118, 1.53 + .02 * (i % 3), C * .112)], .018, { th: .35, seg: 12 }); }
    // moustache and short beard
    for (const s of [1, -1]) strandlock(b, white, white2, [V(s * .004, 1.578, .134), V(s * .028, 1.574, .136), V(s * .048, 1.548, .126), V(s * .056, 1.514, .116)], .0100, { th: .45, seg: 10 });
    for (let i = 0; i < 17; i++) { const q = i / 16 * 2 - 1, x = q * .072, z = .128 - q * q * .060, y = 1.535 + q * q * .065; strandlock(b, white, white2, [V(x * .92, y, z - .022), V(x, y - .022, z), V(x * .96, y - .048, z - .004), V(x * .80, y - .070 - .016 * (1 - q * q), z - .022)], .013, { th: .45, seg: 10 }); }
    // the hat: a broad soft brim, one side drooping, a creased crown and a plain cord
    const tilt = -.08, H = V(0, 1.748, -.010), put = (x, y, z) => V(H.x + x, H.y + y * Math.cos(tilt) - z * Math.sin(tilt), H.z + z * Math.cos(tilt) + y * Math.sin(tilt));
    for (const [f, col] of [[0, hat], [1, '#1c1612']]) { const n = 56, L = 6, Q = [], I = []; for (let j = 0; j <= L; j++) { const v = j / L; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, S = Math.sin(a), C = Math.cos(a), rx = lerp(.108, .215, v), rz = lerp(.118, .210, v), p = put(S * rx, (.022 * S * S - .028 * C * C - .022 * max(0, -S) ** 2) * v * v - f * .006 + (j === L ? .004 * Math.sin(a * 13) : 0), C * rz); Q.push(p.x, p.y, p.z); } } for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, o = p + n + 1; f ? I.push(p, p + 1, o, p + 1, o + 1, o) : I.push(p, o, p + 1, p + 1, o, o + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g.toNonIndexed(), 'head', col, 5); }
    { const g = new THREE.CylinderGeometry(.090, .112, .100, 40, 4, false), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y > .045) P.setY(i, y - .030 * max(0, 1 - abs(x) / .035) - .010 * z / .09); } g.computeVertexNormals(); const p = put(0, .050, 0); b.geo(g.toNonIndexed(), 'head', hat, 5, T(p.x, p.y, p.z, tilt, 0, 0, [1, 1, 1.08])); }
    b.geo(new THREE.TorusGeometry(.111, .0055, 6, 40).rotateX(Math.PI / 2), 'head', '#6e5436', 5, T(...put(0, .020, 0).toArray(), tilt, 0, 0, [1, 1, 1.08]));
  });
  const half = (name, a) => panel(name, { a, w: .17, y: .99, len: .62, r: .205, color: coat, inner: coat2, taper: .35 });
  return { id: 'carter', A, b, scale: 1.0, lift: .05, sho: sx + .01, legScale: 1.4, weapon: 'pa', face: { skin, blush: '#a96f5e', lash: '#8a847a', brow: '#d8d4cb', eye: { col: '#7f95a0', dark: '#2a363c', light: '#c2d2da' }, iris: .62, bags: 1, mouth: 'flat', marks: age() }, cloth: [half('tailL', 148), half('tailR', -148)] };
};
