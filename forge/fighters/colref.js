import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, cap, skull, armF, skinPart } from '../kit/tailor.js';
import { lay } from '../kit/hair.js';
// The referee of the Coliseum: black hair in a high knot with two gold pins, a high-collared crimson coat to the knee with cream cuffs and a gold hem, dark trousers, short boots. Her parasol is drawn by the battle (src/combat/coliseum.js).
export default () => {
  const A = avatar({ ...YOUNG, build: .30, headK: .98, neckK: .92, wide: .004, hand: .96, footK: .92, slant: .12, browS: .20, browH: 1.4, eye: [1.10, 1.24], arm: prof([0, 1.06], [.3, 1.02], [.6, 1.0], [1, .94]), X: prof([1.0, 1.08], [1.12, .94], [1.32, 1.08], [1.5, 1.0]), Z: prof([1.0, 1.04], [1.12, .92], [1.32, 1.14], [1.5, 1.0]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#e6b793', hair = '#1d1620', red = '#a3243a', deep = '#5f1220', cream = '#efe3c6', gold = '#d3a544', legs = '#2b2632', boot = '#241c1e';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(wx - .040 - abs(x), y - .96, abs(x) < .15 ? ny + .002 - y : 1))._relax(5).push((x, y) => .012 + .006 * smooth(sx + .05, sx + .2, abs(x))), { color: red, inner: deep, th: .006, colorFn: (x, y, z, c) => abs(x) > wx - .10 ? c.set(cream) : z > 0 && abs(x - .02) < .009 && y < 1.42 ? c.set(gold) : c,
    sim: { grow: () => .012, pin: (x, y) => max(smooth(1.38, 1.44, y) * (abs(x) < sx + .03), .24, smooth(wx - .08, wx - .05, abs(x))), soft: () => .12, drop: .12 } });
  // the skirt of the coat: one bell to the knee, open in front, weighted between hips and thighs
  { const n = 44, r = 12, Q = [], I = []; for (let j = 0; j <= r; j++) { const v = j / r, y = lerp(1.03, .50, v); for (let i = 0; i <= n; i++) { const a = .22 + i / n * (6.2832 - .44), R = lerp(.140, .240, Math.pow(v, .8)) * (1 + .035 * v * Math.sin(a * 9)); Q.push(Math.sin(a) * R * 1.10, y, Math.cos(a) * R * .96 - .004); } } for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; I.push(p, q, p + 1, p + 1, q, q + 1); } const w = (x, y) => { const k = smooth(.98, .52, y) * .66, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; };
    for (const f of [0, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q.map((x, i) => i % 3 === 1 || !f ? x : x * .955), 3)); g.setIndex(f ? I.map((_, i) => I[i - i % 3 + [0, 2, 1][i % 3]]) : I); g.computeVertexNormals(); b.geo(g, w, f ? deep : red, f ? 5 : 0); }
    for (let i = 0; i <= 40; i++) { const a = .22 + i / 40 * (6.2832 - .44); b.geo(new THREE.BoxGeometry(.040, .022, .008), w, gold, 4, T(Math.sin(a) * .240 * 1.10, .505, Math.cos(a) * .240 * .96 - .004, 0, a, 0)); } }
  b.mesh(body.clip((x, y) => min(.98 - y, y - .10, .3 - abs(x))).push(() => .006), { color: legs, th: .004, mat: 0 });
  b.mesh(waist(A, 1.00, 1.055, .026), { color: cream, th: .010, mat: 5 }); b.geo(new THREE.BoxGeometry(.05, .045, .014), 'hips', gold, 4, T(.02, 1.028, .128));
  boots(b, A, { color: boot, sole: '#140f10', top: .24, off: .012 });
  collar(b, 'neck', red, t => { const a = (180 - 165 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .062, ny - .012, C * .060 + .004], [S * .070, ny + .040, C * .068 + .006]]; }, 30, .006, 0);
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.738); lay(b, hair, '#3a2a3e', [[92, 15, 54, .034, .24, -.004], [118, 14, 58, .036, .26, -.010], [70, 12, 52, .038, .30, .006], [44, 9, 44, .036, .34, .012]], { seed: 8, k: 1.05, brow: .48, side: -.46, nape: -.9 });
    b.geo(new THREE.SphereGeometry(1, 24, 18).scale(.066, .062, .062), 'head', hair, 0, T(0, 1.806, -.040));
    for (const s of [-1, 1]) { b.geo(new THREE.CylinderGeometry(.0045, .0045, .20, 6), 'head', gold, 4, T(s * .040, 1.836, -.040, 0, 0, -s * .75)); b.geo(new THREE.SphereGeometry(.012, 10, 8), 'head', cream, 4, T(s * .108, 1.908, -.040)); } });
  // the referee: the Coliseum's seal, a gold cord and her score roll
  { const D = dress(b, A); D.badge('#e0ac3c', '#6a1018', { x: .072, y: 1.34, r: .026, off: .028 }); D.strap('#e0ac3c', { dir: -1, y: 1.20, w: .008, off: .030 }); D.roll('#ede4d0', '#b0222e', { y: .99, len: .18, r: .026, off: .12 }); }
  return { id: 'colref', A, b, scale: .96, lift: .02, sho: sx + .01, weapon: null, lod: 30000, face: { skin, blush: '#d98a80', lash: '#160c12', brow: '#24161c', eye: { col: '#8a3a2a', dark: '#3a1208', light: '#f0a880' }, iris: .90, mouth: 'smirk' }, cloth: [] };
};
