import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Allan Vance, a boxer (battle 20, the Coliseum): dark brown skin, hair cropped close, a black vest cut high, long blue shorts with a white band over black tights, white tape from the knuckles up the forearm, laced high boots.
export default () => {
  const A = avatar({ ...ADULT, build: 1.14, headK: .95, wide: .044, jaw: [.006, .99], slant: .04, browS: .28, browH: 2.4, browY: -.003, eye: [1.02, 1.0] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#7a4a32', hair = '#1a1210', black = '#1b1c24', blue = '#2456a8', deep = '#132e5e', white = '#ebe7de', boot = '#16141a';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx - .10)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .97, ny + .004 - y, (y > 1.30 ? sx - .055 - (y - 1.30) * .22 : sx - .015) - abs(x))).push(() => .006), { color: black, th: .005, colorFn: (x, y, z, c) => y > 1.33 && abs(abs(x) - (sx - .058 - (y - 1.30) * .22)) < .008 ? c.set(white) : c });
  b.mesh(trousers(A, { top: 1.0, bot: .50, k: prof([.50, .040], [.62, .034], [.80, .028], [.90, .016], [1.0, .012]) }), { color: blue, inner: deep, th: .006, colorFn: (x, y, z, c) => abs(x) > .135 && abs(z) < .022 && y < .93 ? c.set(white) : y < .522 ? c.set(white) : c, sim: { grow: (x, y) => .014 + .020 * near(y, .56, .12), pin: (x, y) => max(smooth(.90, .96, y), .10), drop: .2 } });
  b.mesh(waist(A, .985, 1.04, .024), { color: white, th: .010, mat: 5 });
  b.mesh(body.clip((x, y) => min(.56 - y, y - .10, .3 - abs(x))).push(() => .004), { color: black, th: .003, mat: 0 });
  b.mesh(A.body.clip((x, y) => min(abs(x) - (wx - .17), wx + .03 - abs(x), y - 1.0)).push(() => .006), { color: white, th: .004, mat: 0, colorFn: (x, y, z, c) => ((abs(x) * 48 - Math.atan2(y - J.haL.y, z) * .9) % 1 + 1) % 1 < .13 ? c.set('#b8b2a6') : c });
  boots(b, A, { color: boot, sole: white, top: .27, off: .012 }); both(s => { for (let i = 0; i < 4; i++) b.geo(new THREE.BoxGeometry(.046, .007, .008), s > 0 ? 'shL' : 'shR', white, 5, T(s * .095, .13 + i * .032, .066)); });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.718); lay(b, hair, '#3a2a22', [[52, 20, 24, .030, .02, -.012], [76, 22, 24, .032, .02, -.012], [102, 22, 22, .032, .02, -.014], [128, 18, 20, .030, .02, -.014], [28, 14, 18, .028, .03, -.008]], { seed: 2, k: 1.02, brow: .68, side: -.35 }); });
  // taped champion: a corner towel's worth of grit — dog tag, a cloth tied on the arm, laces
  { const D = dress(b, A); D.pendant('#2a2a30', '#b8bcc8', { shape: 'tag', y: 1.33 }); D.armband('#2456a8', { side: 'R', at: .5, trim: '#ebe7de' }); D.shin(null, '#ebe7de', { y0: .50, y1: .545, off: .030, at: [.5] }); }
  return { id: 'colallan', A, b, scale: 1.02, lift: .04, sho: sx + .01, weapon: null, face: { skin, blush: '#5a3020', lash: '#0c0807', brow: hair, eye: { col: '#4a2a14', dark: '#1a0c06', light: '#b07a4a' }, iris: .80 }, cloth: [] };
};
