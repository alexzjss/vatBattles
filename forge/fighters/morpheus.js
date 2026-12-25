import { dress } from '../kit/dress.js';
import { THREE, Builder, V, T, lerp, smooth, both, avatar, YOUNG, min, max, abs, hairFit, skull, armF, skinPart } from '../kit/tailor.js';
import { flames, drape, shell, strandlock } from '../kit/hair.js';
import { squadUniform, surf, flat } from '../kit/prologo.js';
import { sheet } from '../kit/l1.js';
// Morpheus, the Yaksha of wind: black hair with teal streaks swept by a wind that only he has, amber eyes, the squad black with teal edges,
// a mantle pinned on the left shoulder only, and a pale mask with two slits and three strokes of wind. He wears it (morpheusm) or keeps it at the temple.
const TEAL = '#237d73', PALE = '#7ccabd', BONE = '#e8e4d8', CLOAK = '#1c3634';
/** the mask, made for this game: a smooth pale oval, two narrow level slits, three curling strokes. Centre at the origin, facing +z */
function mask(b, M) {
  const g = (q, c, m, t) => b.geo(q, 'head', c, m, t ? M.clone().multiply(t) : M.clone());
  const s = new THREE.SphereGeometry(1, 30, 24, Math.PI * .5 - 1.05, 2.1, .42, 2.3); s.scale(.092, .118, .075); g(s, BONE, 5);
  for (const k of [-1, 1]) g(new THREE.BoxGeometry(.038, .0075, .006), '#14201f', 0, T(k * .030, .012, .0735, 0, k * .36, k * .10));
  const stroke = (pts, r = .0036) => g(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, .0755 * Math.sqrt(max(.05, 1 - (x / .092) ** 2 - (y / .118) ** 2)) + .0015))), 20, r, 5), TEAL, 5);
  stroke([[-.050, .075], [-.012, .060], [.022, .072], [.040, .058], [.026, .048]]);
  stroke([[.070, .040], [.056, -.014], [.030, -.040], [.018, -.030], [.028, -.020]]);
  stroke([[-.076, .046], [-.056, .012], [-.060, -.026], [-.044, -.052]], .0028);
}
export const morpheus = masked => () => {
  const A = avatar({ ...YOUNG, build: .75, headK: .98, wide: .030, neckK: 1.06, slant: .16, browS: .26, eye: [1.08, 1.02], lid: .72, jaw: [.010, .90] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#ecc7ac', hair = '#16161c', sheen = '#2a3a44';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .08)), { color: skin, mat: 1 });
  squadUniform(b, A, { trim: TEAL, button: PALE });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.075 });
    flames(b, hair, sheen, [
      { el: -18, az: [105, 255], n: 7, L: .12, w: .042, rise: .3, dir: [.4, -.8, -.2], curl: [.3, .2, -.2] },
      { el: 12, az: [80, 280], n: 10, L: .15, w: .048, rise: .55, dir: [.7, -.3, -.6], curl: [.4, .3, 0] },
      { el: 42, az: [56, 304], n: 10, L: .17, w: .050, rise: .65, dir: [.8, -.1, -.5], curl: [.3, .2, 0] },
      { el: 68, az: [-150, 150], n: 10, L: .16, w: .048, rise: .6, dir: [.9, .1, -.3], curl: [.2, -.3, 0], fan: 1.0 },
    ], { seed: 29 });
    drape(b, hair, sheen, [[-70, 46, -.118, 1.590, .030, .024, 0, .018], [-40, 62, -.088, 1.652, .032, .046, .02, .022], [-6, 66, .010, 1.648, .030, .056, .04, .018], [34, 60, .086, 1.640, .030, .046, .02, -.014], [70, 46, .120, 1.565, .030, .024, 0, -.020]]);
    // the teal streaks: two at the fringe, one long one behind the right ear
    drape(b, TEAL, PALE, [[-22, 67, -.046, 1.648, .014, .064, .03, .022], [58, 56, .108, 1.612, .014, .038, .01, -.022]]);
    strandlock(b, TEAL, PALE, [V(-.092, 1.730, -.060), V(-.150, 1.660, -.085), V(-.150, 1.560, -.075), V(-.200, 1.490, -.090)], .020, { th: .3, seg: 18 });
    strandlock(b, hair, sheen, [V(-.070, 1.730, -.100), V(-.120, 1.640, -.160), V(-.130, 1.540, -.150), V(-.190, 1.450, -.170)], .028, { th: .35, seg: 18 });
    if (masked) mask(b, T(0, 1.626, .086, .04, 0, 0, 1.10));
    else mask(b, T(-.126, 1.700, .020, -.10, -1.30, -.18));
  });
  // the mantle's collar over the left shoulder, and the cord that crosses to the right hip
  sheet(b, (u, v) => { const a = lerp(-.35, 3.45, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.085, sx + .10, Math.pow(v, .8)), rz = lerp(.095, .178, Math.pow(v, .7)); return [rx * max(S, -.25), ny + .03 - .11 * v - .10 * v * v * (1 - .3 * abs(S)) + (v === 1 && Math.round(u * 24) % 3 === 0 ? -.035 : 0), C * rz - .008]; }, 24, 6, { color: CLOAK, inner: '#122322', bone: x => { const k = smooth(sx - .03, sx + .08, x) * .6; return { chest: 1 - k, upL: k }; } });
  const cape = { name: 'mantle', cols: 8, rows: 12, colorOut: CLOAK, colorIn: '#122322', trim: TEAL, trimHem: 1, th: .006, grav: 7.5, drag: .982, wind: 1.3, stiff: 1.0, body: 1.14, bone: 'chest', pleat: 5, amp: .022, rest: (u, v) => { const w = lerp(.13, .21, v); return V(.085 + (u - .5) * 2 * w, 1.37 - .02 * abs(u - .5) - .92 * v + .08 * v * v * u, -.150 - .09 * v); } };
  { const D = dress(b, A); D.badge('#2fae9e', BONE, { x: .105, y: 1.385, r: .026, off: .052 }); D.strap('#22201f', { dir: 1, y: 1.17, off: .038 }); D.bracer('#22303a', TEAL, { from: .45, to: .95, at: [.12, .5, .88] }); D.shin(null, TEAL, { y0: .14, y1: .34, off: .020, at: [.85] }); b.tails = [D.tail('ribbonR', -.16, { z: -.10, len: .44, w: .045, color: TEAL, inner: '#155049', y: .98 })]; }
  return { id: masked ? 'morpheusm' : 'morpheus', A, b, scale: .985, lift: .04, sho: sx + .01, weapon: null, face: { skin, blush: '#c89080', lash: '#0f1416', brow: '#141a20', eye: { col: '#f0a43a', dark: '#7a3c08', light: '#ffe9ac' }, iris: .74, mouthW: 40, sheet: 1 }, cloth: [cape, ...b.tails] };
};
export default morpheus(false);
