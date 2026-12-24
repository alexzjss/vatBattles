import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Gracie, jiu-jitsu (battle 20, the Coliseum): a woman in a white gi, its jacket crossed and bound by a black belt with long ends, a blue rash guard under it, brown hair in a tight braid and a blue headband, bare-soled mat shoes.
export default () => {
  const A = avatar({ ...YOUNG, build: .62, headK: .98, neckK: .98, wide: .008, hand: 1.0, footK: .94, slant: .10, browS: .18, browH: 1.6, eye: [1.08, 1.20], arm: prof([0, 1.14], [.3, 1.10], [.6, 1.06], [1, .94]), X: prof([1.0, 1.06], [1.12, .95], [1.32, 1.06], [1.5, 1.0]), Z: prof([1.0, 1.03], [1.12, .94], [1.32, 1.10], [1.5, 1.0]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#d9a27a', hair = '#4a2a1a', tip = '#7a4a2a', gi = '#eeeae0', shade = '#b8b4ac', black = '#1a181e', blue = '#2a62b8';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .14)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - 1.02, ny - .004 - y, wx - .09 - abs(x))).push(() => .004), { color: blue, th: .004, mat: 0 });
  const open = prof([.88, -.03], [1.10, -.02], [1.20, .012], [1.32, .040], [1.46, .072]);
  b.mesh(body.clip((x, y, z) => min(y - .91, wx - .115 - abs(x), abs(x) < .15 ? ny + .004 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(6).push((x, y) => .016 + .006 * smooth(sx + .05, sx + .2, abs(x))), { color: gi, inner: shade, th: .010, colorFn: (x, y, z, c) => (z > 0 && abs(x) - open(y) < .022 && y > 1.02) || (abs(x) > wx - .15) ? c.set(shade) : c, sim: { grow: (x, y) => .012 + .018 * smooth(1.05, .92, y), pin: (x, y) => max(smooth(1.37, 1.43, y) * (abs(x) < sx + .03), .26, smooth(wx - .15, wx - .12, abs(x))), soft: () => .18, drop: .18 } });
  b.mesh(trousers(A, { top: .985, bot: .150, k: prof([.15, .014], [.22, .030], [.40, .030], [.60, .032], [.80, .028], [.95, .016], [1.0, .010]) }), { color: gi, inner: shade, th: .008, colorFn: (x, y, z, c) => y < .178 ? c.set(shade) : c, sim: { grow: (x, y) => .010 + .020 * near(y, .22, .09), pin: (x, y) => max(smooth(.90, .95, y), .14), drop: .2 } });
  b.mesh(waist(A, .975, 1.025, .040), { color: black, th: .014, mat: 5 }); b.geo(new THREE.BoxGeometry(.060, .048, .022), 'hips', black, 5, T(.01, 1.0, .150, 0, 0, .4));
  for (const [dx, len, sw] of [[-.030, .24, -.05], [.030, .27, .05]]) { b.strip([[[dx - .020, .990, .158], [dx + .020, .990, .158]], [[dx - .020 + sw * .5, .990 - len * .5, .162], [dx + .022 + sw * .5, .990 - len * .5, .162]], [[dx - .022 + sw, .990 - len, .158], [dx + .022 + sw, .990 - len, .158]]], 'hips', black, 5, .008); b.geo(new THREE.BoxGeometry(.046, .026, .012), 'hips', '#c8242c', 5, T(dx + sw * .8, .990 - len * .84, .168)); }
  // bare ankles between the trousers and the shoes
  b.mesh(A.body.clip((x, y) => min(.215 - y, y - .050, .3 - abs(x))), { color: skin, mat: 1 });
  boots(b, A, { color: black, sole: '#3a3640', top: .075, off: .006, low: 1 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.738); lay(b, hair, tip, [[70, 13, 58, .036, .24, -.002], [96, 15, 60, .038, .22, -.006], [122, 14, 56, .036, .24, -.012], [44, 10, 46, .034, .30, .010]], { seed: 17, k: 1.05, brow: .50, side: -.70, nape: -1.0, tilt: 48, swirl: 6 });
    b.geo(new THREE.TorusGeometry(.112, .0095, 8, 40), 'head', blue, 5, T(0, 1.722, -.008, Math.PI / 2 - .30, 0, 0, V(1.02, 1.12, 1))); });
  for (let i = 0; i < 9; i++) { const u = i / 8, r = .036 - u * .015; b.geo(new THREE.SphereGeometry(1, 12, 9).scale(r, r * 1.3, r * .85), u < .3 ? 'head' : u < .55 ? 'neck' : 'chest', hair, 0, T((i % 2 ? .009 : -.009), 1.61 - u * .30, -.104 - .060 * smooth(0, .5, u), 0, 0, i % 2 ? .5 : -.5)); }
  b.geo(new THREE.CylinderGeometry(.020, .020, .022, 10), 'chest', blue, 5, T(0, 1.305, -.166));
  // jiu-jitsu: academy patches, stripes on the belt's end, ankle wraps
  { const D = dress(b, A); D.badge('#2a62b8', '#eeeae0', { x: .085, y: 1.33, r: .028, off: .032 }); D.armband('#2a62b8', { side: 'R', at: .42, h: .05, off: .026, trim: '#1a181e' }); D.shin(null, '#2a62b8', { y0: .14, y1: .19, off: .024, at: [.5] }); }
  return { id: 'colgracie', A, b, scale: .955, lift: .02, sho: sx + .01, weapon: null, face: { skin, blush: '#d08068', lash: '#24120a', brow: hair, eye: { col: '#4a8a5a', dark: '#163a20', light: '#a0e0a8' }, iris: .90 }, cloth: [] };
};
