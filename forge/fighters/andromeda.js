import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, boots, hairFit, skull, skinPart, armF, trousers, near, rolled } from '../kit/tailor.js';
import { shell, strandlock, drape, flames } from '../kit/hair.js';
import { panel, looseSleeve, wound, strip, surf } from '../kit/prologobc.js';
// Andromeda (Prologue B): slight, pale, white hair loose to the shoulders, red eyes, a dark crescent worn in the hair.
// A black crossed tunic with tan laces on the shoulders, a long sand-coloured scarf, dark brown ribbons down the back, cropped wide trousers and wrapped shins.
export default () => {
  const A = avatar({ ...YOUNG, build: .28, headK: 1.05, wide: .006, neckK: .90, armL: 1.12, hand: .94, footK: .92, jaw: [.002, .93], browS: .10, browH: 1.6, slant: .14, eye: [1.20, 1.28], lid: .82,
    arm: prof([0, 1.04], [.3, .99], [.6, .98], [1, .92]), X: prof([1.0, .98], [1.15, .92], [1.32, 1.04], [1.5, .99]), Z: prof([1.0, 1.0], [1.14, .92], [1.32, 1.04], [1.5, 1.0]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f4d9cc', hair = '#e6e6ee', tip = '#fbfbff', shade = '#a9aabc', black = '#1b1a20', black2 = '#131217', tan = '#9c8666', sand = '#a89478', sand2 = '#807058', brown = '#4a3c30';
  skull(b, A, shade, skin, .070); b.mesh(skinPart(A, armF(wx - .06)), { color: skin, mat: 1 });
  // the tunic: crossed at the front, left over right, high black collar under it
  b.mesh(body.clip((x, y) => min(y - .95, ny + .020 - y, .075 - abs(x))).push(() => .006), { color: black2, mat: 0 });
  b.mesh(body.clip((x, y, z) => min(y - .935, wx - .075 - abs(x), abs(x) < .15 ? ny - .004 - y : 1, z > 0 && y > 1.20 ? abs(x - (y - 1.20) * .06) - (y - 1.20) * .26 : 1))._relax(8).loop().push((x, y) => .019 + .008 * smooth(1.10, .96, y) + .004 * smooth(sx, sx + .1, abs(x))), { color: black, inner: black2, th: .006 });
  for (const s of [1, -1]) { const at = (y, x) => V(x, y, surf(A, x, y) + .030); b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([at(1.45, s * .078), at(1.38, s * .050), at(1.30, s * .020), at(1.22, -s * .002), at(1.12, -s * .020)]), 30, .0095, 6), 'chest', s > 0 ? sand2 : '#2c2a32', 5); }
  looseSleeve(b, A, { color: black, inner: black2, from: 0, to: .42, r0: .062, r1: .088, drop: .07 });
  // tight under-sleeves to the wrist, a tan cuff
  both((s, n) => { rolled(b, 'fw' + n, wx - .14, wx - .05, J['ha' + n], s, [[0, .030], [0, .038], [1, .033], [1, .028]], black2); rolled(b, 'fw' + n, wx - .072, wx - .056, J['ha' + n], s, [[0, .034], [0, .040], [1, .039], [1, .033]], tan); });
  // the stitched laces over each shoulder
  both(s => { for (let i = 0; i < 6; i++) { const x = s * (sx - .005 + i * .024), y = J.upL.y + .072 - i * .004 + (i ? 0 : -.004); b.geo(new THREE.BoxGeometry(.016, .007, .030), i < 2 ? 'chest' : s > 0 ? 'upL' : 'upR', tan, 5, T(x, y, -.004, 0, s * .2, 0)); } });
  b.mesh(waist(A, .950, 1.035, .030), { color: brown, th: .010, mat: 5 }); b.mesh(waist(A, .986, .999, .044), { color: tan, th: .006, mat: 5 });
  b.mesh(trousers(A, { top: .99, bot: .30, k: prof([.30, .010], [.36, .040], [.45, .062], [.62, .050], [.80, .030], [.95, .014], [1.0, .010]) }), { color: black2, inner: '#0c0b10', th: .005, sim: { grow: (x, y) => .016 + .055 * near(y, .45, .18), pin: (x, y) => max(smooth(.90, .95, y), smooth(.335, .315, y), .10), drop: .3 } });
  b.mesh(body.clip((x, y) => min(.34 - y, y - .085, .3 - abs(x)))._relax(10).push((x, y) => .009 + .0025 * abs(Math.sin(y * 105 + abs(x) * 50))), { color: sand2, th: .004, mat: 6 });
  boots(b, A, { color: '#17161b', sole: '#3a3026', top: .11, off: .010, low: 1 });
  // the scarf: two turns round the neck, one long end down the front, one down the back
  wound(b, A, sand, sand2, { r: .074, thick: .030, turns: 2.1, y: .012, seed: 2.6 });
  const end = (name, x, z, len, w, k, dir) => ({ name, cols: 5, rows: 12, flat: 1, colorOut: sand, colorIn: sand2, grav: 8, wind: 1.1, body: 1.12, th: .007, bone: 'chest', rest: (u, v) => V(x + (u - .5) * w * (1 + .25 * v) + k * v, ny - .06 - len * v, z + dir * .040 * Math.sin(Math.PI * Math.min(1, v * 1.4))) });
  // the ribbons that trail from the hair down the back
  const ribbon = (name, x, k, len) => ({ name, cols: 3, rows: 14, flat: 1, colorOut: brown, colorIn: '#33291f', grav: 11, wind: 1.3, body: 1.2, th: .005, bone: 'head', rest: (u, v) => V(x + (u - .5) * .016 * (1 - .5 * v) + k * v * v + .02 * Math.sin(v * 7) * Math.sign(k), 1.66 - len * v, -.115 - .065 * Math.sin(Math.PI * Math.min(1, v * 1.6)) - .03 * v) });
  hairFit(b, A.fm.k, () => {
    shell(b, shade, { k: 1.06, brow: .64, side: 0, nape: -.68 }); shell(b, hair, { k: 1.085, brow: .72, side: .16, nape: -.44 });
    flames(b, hair, tip, [{ el: 58, az: [-180, 180], n: 12, L: .15, w: .048, rise: .22, dir: [0, -1, -.15] }, { el: 30, az: [78, 282], n: 12, L: .21, w: .044, rise: .18, dir: [0, -1, 0], curl: [0, -.2, 0] }, { el: 4, az: [96, 264], n: 11, L: .20, w: .040, rise: .26, dir: [0, -1, -.1], curl: [0, .25, -.2] }, { el: 80, az: [-130, 130], n: 7, L: .11, w: .046, rise: .55, dir: [.3, -.55, .3] }], { seed: 31 });
    drape(b, hair, tip, [[-66, 46, -.122, 1.585, .030, .02, -.006], [-40, 60, -.092, 1.610, .030, .03, .004], [-12, 72, -.044, 1.640, .030, .036, .014], [6, 76, .022, 1.600, .026, .044, -.016], [24, 68, .052, 1.668, .030, .030, -.008], [50, 58, .100, 1.622, .030, .026, .004], [70, 46, .128, 1.580, .030, .02, .006]]);
    for (const s of [1, -1]) strandlock(b, hair, tip, [V(s * .092, 1.735, .062), V(s * .128, 1.650, .060), V(s * .116, 1.540, .060), V(s * .128, 1.420, .084)], .026, { th: .3, seg: 20 });
    // the crescent: a thick blade of dark iron, horns up, over her left temple
    { const R = .046, pts = []; for (let i = 0; i <= 24; i++) { const a = (150 + i / 24 * 240) * DEG; pts.push(V(Math.cos(a) * R, Math.sin(a) * R, 0)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .0115, 8), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const k = Math.floor(i / 9) / 48, c = pts[0].clone(); const q = new THREE.CatmullRomCurve3(pts).getPointAt(Math.min(1, k)); c.set(P.getX(i), P.getY(i), P.getZ(i)).sub(q).multiplyScalar(.12 + .88 * Math.sin(Math.PI * Math.min(.96, Math.max(.04, k)))).add(q); P.setXYZ(i, c.x, c.y, c.z); }
      g.computeVertexNormals(); b.geo(g, 'head', '#3d3b46', 4, T(.078, 1.782, .098, -.28, .46, .35)); }
  });
  { const D = dress(b, A); D.pouch(brown, '#33291f', { x: -.15, w: .055, h: .070, y: .93, off: .075 }); }
  return { id: 'andromeda', A, b, scale: .952, lift: .03, sho: sx + .01, weapon: null, legScale: 1.4, face: { skin, blush: '#e0a29a', lash: '#c9c6d0', brow: '#b9bac8', eye: { col: '#e0342a', dark: '#6a0808', light: '#ff9a7a' }, iris: .80, mouth: 'flat' },
    cloth: [end('scarfF', -.070, .150, .52, .085, -.012, 1), end('scarfB', .055, -.135, .60, .095, .03, -1), ribbon('rib1', -.055, -.07, .46), ribbon('rib2', .060, .08, .40), panel('b', 180, { color: black, inner: black2, w: .20, len: .30, r: .140 }), panel('sl', 108, { color: black, inner: black2, w: .11, len: .27, r: .160 }), panel('sr', -108, { color: black, inner: black2, w: .11, len: .27, r: .160 })] };
};
