import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { shell, halo, fall } from '../kit/hair.js';
import { surf, strip } from '../kit/prologobc.js';
// Kenny (Prologue B): the pale spiked hair of his sheet picture, the colours of the drawing posted in the first scene.
// A short cobalt jacket with a stiff standing collar, open over a black high-necked shirt; crossed harness, a heavy belt with pouches, dark trousers, pale knee plates, high boots.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.0, headK: 1.0, wide: .028, neckK: 1.12, jaw: [.010, .95], browS: .26, browY: -.005, browH: 2.0, slant: .14, eye: [1.10, .98], lid: .74 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#eec3a2', hair = '#d9c9a2', tip = '#f4ead0', shade = '#8f7c5a', blue = '#284a94', blue2 = '#182c5c', black = '#16161b', pants = '#23242c', steel = '#9aa0ac', strap = '#6c6e78', red = '#8e2a30', white = '#e6e8ee';
  skull(b, A, shade, skin, .080); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  // the black shirt: tight, high at the neck
  b.mesh(body.clip((x, y) => min(y - .95, ny + .030 - y, wx - .05 - abs(x))).push(() => .006), { color: black, mat: 0 });
  // the jacket: short, open, padded at the shoulders, a red seam down each arm
  const open = prof([1.08, .040], [1.25, .058], [1.42, .072]);
  const dye = (x, y, z, c) => abs(x) > sx + .02 && abs(y - J.upL.y - .030) < .010 && z > 0 ? c.set(red) : abs(x) > ex + .06 && abs(x) < ex + .09 ? c.set(white) : y < 1.115 && abs(x) < sx + .02 ? c.set(blue2) : c;
  b.mesh(body.clip((x, y, z) => min(y - 1.085, wx - .060 - abs(x), abs(x) < .15 ? ny + .002 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(10).loop().push((x, y) => .026 + .008 * smooth(sx - .02, sx + .08, abs(x)) * smooth(ex + .1, ex - .05, abs(x)) + .010 * smooth(ex, ex + .15, abs(x))), { color: blue, inner: blue2, th: .009, colorFn: dye });
  b.mesh(body.clip((x, y, z) => min(y - 1.085, 1.120 - y, .2 - abs(x), z > 0 ? abs(x) - .048 : 1))._relax(8).push(() => .046), { color: blue2, th: .008, mat: 5 });
  collar(b, 'chest', blue, t => { const a = (180 - 146 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .098, ny - .028 - .030 * f ** 3, C * .092 + .010], [S * .106, ny + .052 - .045 * f ** 2, C * .098 + .020]]; }, 36, .008, 5);
  both((s, n) => { rolled(b, 'fw' + n, wx - .105, wx - .056, J['ha' + n], s, [[0, .040], [0, .056], [1, .050], [1, .034]], black);
    // fingerless gloves
    b.mesh(body.clip((x, y) => min(x * s - (wx - .050), wx + .062 - x * s, y - 1)).push(() => .005), { color: '#1d1d24', mat: 5 }); });
  // the harness: two straps crossing on the chest and a ring where they meet
  for (const d of [1, -1]) b.mesh(body.clip((x, y, z) => min(.014 - abs(y - 1.17 - x * d * 1.25) * .62, .17 - abs(x), y - 1.0, 1.36 - y, z)).push(() => .016), { color: strap, th: .006, mat: 5 });
  b.geo(new THREE.TorusGeometry(.026, .007, 8, 20), 'mid', steel, 4, T(0, 1.17, surf(A, 0, 1.17) + .030));
  b.mesh(trousers(A, { top: .99, bot: .30, k: prof([.30, .012], [.42, .022], [.62, .020], [.85, .020], [.95, .012], [1.0, .010]) }), { color: pants, inner: '#181922', th: .005, sim: { grow: (x, y) => .008 + .020 * near(y, .40, .1), pin: (x, y) => max(smooth(.90, .95, y), smooth(.335, .315, y), .25), drop: .15 } });
  b.mesh(waist(A, .945, 1.005, .038), { color: '#4a4c56', th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.074, .052, .016), 'hips', steel, 4, T(0, .975, surf(A, 0, .975) + .052));
  boots(b, A, { color: '#1a1b22', sole: '#c49a5a', top: .34, off: .018, cuff: '#3c3e48', strap: '#6c6e78' });
  { const D = dress(b, A); D.pouch('#3c3e48', '#575a66', { x: .155, w: .070, h: .095, off: .075 }); D.pouch('#3c3e48', '#575a66', { x: -.17, w: .050, h: .075, off: .068 }); D.knee('#8d929e', '#4a4c56', { r: .040, fwd: .046 }); D.shin(null, red, { side: 'R', y0: .355, y1: .39, off: .026, at: [.5] }); }
  b.geo(new THREE.TorusGeometry(.0085, .0022, 6, 14), 'head', '#c8ccd8', 4, T(-.090, 1.590, .006, 0, 1.57, 0));
  hairFit(b, A.fm.k, () => {
    shell(b, shade, { k: 1.07, brow: .68, side: .02, nape: -.62 });
    halo(b, hair, tip, [[62, -180, 180, 11, .12, .050, .75, .016, .7, .15], [40, 55, 305, 13, .13, .046, .62, .006, .25, .25], [16, 80, 280, 11, .10, .040, .52, 0, -.15, .2], [-14, 120, 240, 7, .070, .032, .35, -.004, -.5, .1], [80, -180, 180, 7, .12, .048, .95, .02, .8, .1], [52, -70, 70, 7, .085, .040, .70, .012, .6, -.1]], { seed: 9, k: 1.13 });
    fall(b, hair, tip, [[-52, -.104, 1.660, .030, .016, -.008], [-24, -.052, 1.652, .032, .02, -.006], [-2, -.010, 1.640, .028, .022, -.014], [18, .034, 1.672, .032, .02, .010], [44, .092, 1.660, .030, .016, .012]]);
  });
  return { id: 'kenny', A, b, scale: .985, lift: .045, sho: sx + .01, weapon: null, legScale: 1.45, face: { skin, blush: '#d99278', lash: '#2a2018', brow: '#8a7450', eye: { col: '#4f7ab8', dark: '#1c2c4a', light: '#a8c8f0' }, iris: .70, mouth: 'flat' }, cloth: [] };
};
