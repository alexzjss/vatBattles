import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Azrael (battle 20, the Coliseum): tall and drawn, ashen skin, long black hair falling over one eye, red eyes. A high-collared black coat without sleeves, split to the calf, lined and seamed in red; bare arms with red lines that run like lightning under the skin; black trousers wrapped in red at the shin, black boots. No weapon.
export const bolts = g => { let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; g.save(); g.lineCap = g.lineJoin = 'miter'; g.strokeStyle = '#a4101c';
  const run = (x, y, a, l, w, n) => { if (n < 1) return; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); let px = x, py = y; for (let i = 1; i <= 3; i++) { px = x + Math.cos(a) * l * i / 3 + (r() - .5) * l * .35; py = y + Math.sin(a) * l * i / 3 + (r() - .5) * l * .35; g.lineTo(px, py); } g.stroke(); run(px, py, a - .6 - r() * .4, l * .6, w * .6, n - 1); if (r() < .5) run(px, py, a + .5 + r() * .5, l * .5, w * .55, n - 1); };
  run(512 - 210, 500, Math.PI / 2 + .35, 90, 9, 3); run(512 + 240, 880, -Math.PI / 2 - .5, 80, 7, 3); g.restore(); };
export default () => {
  const A = avatar({ ...ADULT, build: .92, headK: .93, neckK: 1.12, wide: .040, jaw: [.022, .90], slant: .18, browS: .30, browH: 2.0, browY: -.002, eye: [1.06, 1.12], arm: prof([0, 1.30], [.24, 1.30], [.45, 1.04], [.57, 1.20], [.72, 1.08], [.88, .96], [1, .94]) }), { J, body, sx, wx, ex, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d8cbc8', hair = '#0c0a10', tip = '#1c1622', black = '#17151c', lining = '#8a0e1a', red = '#c8121e', boot = '#100d12';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx - .06)), { color: skin, mat: 1 });
  const lines = (x, y, z, c) => { const u = abs(x) - sx, a = Math.atan2(y - J.haL.y, z), k = u * 9 + Math.sin(a * 2 + u * 40) * .16 + Math.sin(u * 95) * .05; return u > .03 && ((k % 1) + 1) % 1 < .07 && Math.cos(a * 1.5 + u * 8) > -.2 ? c.set(red) : c; };
  b.mesh(A.body.clip((x, y) => min(abs(x) - (sx + .02), wx - .004 - abs(x), y - 1.0)).push(() => .0025), { color: skin, th: .002, mat: 1, colorFn: lines });
  // the coat: close over the chest, no sleeves, a red seam down the front
  b.mesh(body.clip((x, y) => min(y - .95, ny + .002 - y, sx + .012 - abs(x)))._relax(6).push(() => .013), { color: black, inner: lining, th: .007, colorFn: (x, y, z, c) => (z > 0 && abs(x - .014 * (y - 1.2) * 4) < .008) || abs(x) > sx - .012 ? c.set(red) : c,
    sim: { grow: () => .012, pin: (x, y) => max(smooth(1.36, 1.43, y), smooth(1.04, .98, y), .30), soft: () => .1, drop: .15 } });
  collar(b, 'neck', black, t => { const a = (180 - 150 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .066, ny - .016, C * .064 + .004], [S * .092, ny + .066 - .012 * f, C * .088 + .002]]; }, 32, .009, 0);
  // its skirt: long, split in front, moving with the legs
  { const n = 44, r = 14, Q = [], I = []; for (let j = 0; j <= r; j++) { const v = j / r, y = lerp(1.0, .34, v); for (let i = 0; i <= n; i++) { const a = .46 + i / n * (6.2832 - .92), R = lerp(.150, .262, Math.pow(v, .8)) * (1 + .045 * v * Math.sin(a * 9)); Q.push(Math.sin(a) * R * 1.10, y - (j === r ? (i % 3) * .022 : 0), Math.cos(a) * R * .96 - .006); } } for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
    const w = (x, y) => { const k = smooth(.96, .46, y) * .66, s = smooth(-.10, .10, x), t = smooth(.62, .36, y) * .5; return { hips: 1 - k, thL: k * s * (1 - t), thR: k * (1 - s) * (1 - t), shL: k * s * t, shR: k * (1 - s) * t }; };
    for (const f of [0, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q.map((x, i) => i % 3 === 1 || !f ? x : x * .95), 3)); g.setIndex(f ? I.map((_, i) => I[i - i % 3 + [0, 2, 1][i % 3]]) : I); g.computeVertexNormals(); b.geo(g, w, f ? lining : black, f ? 5 : 0); } }
  b.mesh(trousers(A, { top: .985, bot: .085, k: prof([.08, .012], [.2, .018], [.5, .016], [.8, .014], [1.0, .010]) }), { color: black, inner: '#0c0b10', th: .005, colorFn: (x, y, z, c) => y > .16 && y < .42 && ((y * 26 + Math.atan2(z, abs(x) - .095) * .9) % 1 + 1) % 1 < .34 ? c.set(lining) : c, sim: { grow: () => .006, pin: (x, y) => max(smooth(.90, .95, y), .2), drop: .12 } });
  b.mesh(waist(A, .955, 1.015, .030), { color: lining, th: .012, mat: 5 });
  boots(b, A, { color: boot, sole: '#07060a', top: .22, off: .014, cuff: lining });
  b.mesh(A.body.clip((x, y) => min(abs(x) - (wx - .09), wx - .004 - abs(x), y - 1.0)).push(() => .007), { color: black, th: .005, mat: 0 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.736); lay(b, hair, tip, [[66, 17, 72, .048, .30, .010], [90, 18, 84, .050, .24, -.004], [116, 17, 92, .048, .22, -.014], [142, 14, 74, .042, .20, -.016], [42, 13, 60, .044, .36, .020], [24, 9, 44, .042, .40, .028]], { seed: 23, k: 1.09, brow: .50, side: -.55, nape: -1.25, tilt: 42, swirl: 8, sharp: 1.25 });
    // one long fall across the forehead to the side, and two that frame the face down to the collar
    for (const [x0, x1, y1, w] of [[.052, .006, 1.752, .040], [.040, -.040, 1.730, .046], [.012, -.078, 1.712, .044], [-.022, -.104, 1.664, .036]]) strandlock(b, hair, tip, [V(x0, 1.766, .074), V(x0 - .004, 1.812, .110), V((x0 + x1) / 2, 1.802, .142), V(x1, y1 + .030, .138), V(x1 - .012, y1, .118)], w, { th: .45, seg: 22, sharp: 1.0, puff: .5 });
    both(s => strandlock(b, hair, tip, [V(s * .090, 1.752, .020), V(s * .122, 1.690, .030), V(s * .122, 1.610, .026), V(s * .112, 1.520, .030), V(s * .120, 1.430, .046)], .046, { th: .5, seg: 20, sharp: 1.1 })); });
  // a buckled strap over the coat, a red cord with a shard, iron bands on the wrists
  { const D = dress(b, A); D.strap('#2a1418', { dir: -1, off: .030, buckle: '#8a8a96' }); D.belt('#0d0b10', { y: .985, off: .050, metal: '#9a9aa8' }); D.bracer('#100d12', '#8a0e1a', { from: .66, to: .95, at: [.5] }); }
  return { id: 'colazrael', A, b, scale: 1.04, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#b49aa0', lash: '#08060a', brow: hair, sclera: '#f4ecec', scleraShade: '#c0a0a6', eye: { col: '#e01420', dark: '#4a040a', light: '#ff8a70' }, iris: .78, bags: 1, mouth: 'smirk', marks: bolts }, cloth: [] };
};
