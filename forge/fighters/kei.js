import { dress } from '../kit/dress.js';
import { THREE, Builder, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, skull, trousers, near } from '../kit/tailor.js';
import { shell } from '../kit/hair.js';
import { hood, wrapArm, wrapShin, skirt, bangs } from '../kit/ato1.js';
// Kei (1.4): the fifth of the marked, with no picture: a deep hood, the lower face and the limbs in bandages, a short ragged tunic, an ochre sash. No weapon.
export default () => {
  const A = avatar({ ...YOUNG, build: .55, headK: 1.02, neckK: .98, wide: .012, slant: .10, browS: .08, eye: [1.14, 1.02], lid: .74 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#e4bfa4', hair = '#6c655c', sheen = '#948b7e', coal = '#34322f', coal2 = '#211f1e', band = '#c6bba2', band2 = '#a89c84', ochre = '#8e6a2e', dark = '#1d1b1c';
  skull(b, A, hair, skin);
  b.mesh(body.clip((x, y) => min(y - .93, ny + .008 - y, sx + .10 - abs(x)))._relax(8).push((x, y) => .018 + .006 * smooth(1.1, .95, y)), { color: coal, inner: coal2, th: .007, colorFn: (x, y, z, c) => z > 0 && y > 1.0 && abs(x - (y - 1.22) * .3) < .007 ? c.set(band2) : c });
  b.mesh(body.clip((x, y) => min(abs(x) - (sx + .09), wx - .15 - abs(x), y - 1.0)).push(() => .007), { color: coal2, th: .004 });
  for (const n of ['L', 'R']) { wrapArm(b, A, n, wx - .175, wx + .012, band, .008); b.mesh(body.clip((x, y) => min(x * (n === 'L' ? 1 : -1) - (wx + .004), y - 1.0)).push(() => .002), { color: skin, th: .001, mat: 1 }); wrapShin(b, A, n, .12, .42, band, .017); }
  b.mesh(trousers(A, { top: .99, bot: .34, k: y => .012 + .034 * smooth(.95, .62, y) * smooth(.36, .54, y) }), { color: coal2, th: .006, sim: { grow: (x, y) => .010 + .026 * near(y, .50, .12), pin: (x, y) => max(smooth(.90, .96, y), smooth(.385, .36, y), .14), drop: .22 } });
  boots(b, A, { color: dark, sole: '#0c0b0b', top: .14, off: .019, low: 1 });
  // the skirt of the tunic, torn into points
  skirt(b, { y0: .98, y1: .72, r0: .172, r1: .228, color: coal, inner: coal2, gap: .34, off: .006, wave: .012 });
  for (let i = 0; i < 16; i++) { const a = .45 + i * .358, g = new THREE.ConeGeometry(.026, .07 + (i % 3) * .022, 3); g.scale(1, 1, .18); g.rotateX(Math.PI); g.rotateY(a); b.geo(g, Math.sin(a) > 0 ? { hips: .5, thL: .5 } : { hips: .5, thR: .5 }, coal, 0, T(Math.sin(a) * .240, .69 - (i % 3) * .008, Math.cos(a) * .206)); }
  b.mesh(waist(A, .955, 1.035, .040), { color: ochre, th: .012 }); b.mesh(body.clip((x, y) => min(.016 - abs(y - .945 + x * .20), .3 - abs(x))).push(() => .044), { color: '#5a4020', th: .007, mat: 5 });
  // two bands crossed over the chest
  { const D = dress(b, A); D.strap(band2, { dir: 1, y: 1.23, w: .014, off: .032 }); D.strap(band2, { dir: -1, y: 1.20, w: .011, off: .036 }); D.pouch('#4a3c2a', '#6a5636', { x: -.14, w: .07, h: .075, off: .06 }); D.hang('keisash', .09, { z: .200, len: .28, w: .055, color: ochre, y: .97 }); }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.06, brow: .50, side: .04, nape: -.60 });
    bangs(b, hair, sheen, [[-.020, 1.775, -.086, 1.628, .028, .020, -.014], [.000, 1.780, -.030, 1.650, .024, .024, -.010], [.020, 1.775, .060, 1.640, .026, .022, .012]], .140);
    // bandages over nose and mouth: turns of cloth round the lower face and the back of the head
    for (let i = 0; i < 6; i++) { const y = 1.578 - i * .0185, g = new THREE.CylinderGeometry(1, 1, .022, 48, 1, true), P = g.attributes.position, w = .097 - i * .0068, zf = .142 - i * .005;
      for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), f = Math.pow(max(0, z), .6); P.setXYZ(k, x * (w + .004 * (i % 2)), y + P.getY(k) + (i % 2 ? .10 : -.06) * x * .09, z > 0 ? f * zf : z * .112); }
      g.computeVertexNormals(); const back = g.clone(); back.index.array.reverse(); back.computeVertexNormals(); b.geo(g.toNonIndexed(), 'head', i % 2 ? band2 : band, 0); }
    hood(b, coal, coal2, { rx: .150, ry: .166, rz: .176, front: .112, peak: .05, edge: '#4a453c' });
  });
  return { id: 'kei', A, b, scale: .945, lift: .03, sho: sx + .01, weapon: null, face: { skin, blush: '#c99484', lash: '#3a342c', brow: '#5a5348', eye: { col: '#b08838', dark: '#4a3408', light: '#ffe09a' }, iris: .88, sheet: 1 }, cloth: [] };
};
