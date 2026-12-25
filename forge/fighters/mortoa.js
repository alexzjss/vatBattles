import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, min, max, abs, waist, skinPart, hairFit, DEG } from '../kit/tailor.js';
import { strandlock, shell } from '../kit/hair.js';
import { sheet, strips } from '../kit/l1.js';
import { fem, skirt } from '../kit/ato1.js';
import { surf } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { grime, tear } from '../kit/l2a.js';
import { hide, deadFace } from './morto.js';
// The living dead (201), second: a woman in a long dress of an older fashion, the hem torn to points, the remains of a shawl, loose dead hair.
export default () => {
  const A = avatar({ ...fem(prof), build: .08, lid: .62, eye: [1.10, 1.0], arm: prof([0, .92], [.3, .82], [.6, .82], [1, .76]), leg: prof([0, .94], [.5, .82], [1, .74]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#8b8f82', rot = '#6e7060', sore = '#7d6470', dress_ = '#4f4652', dress2 = '#2e2832', apron = '#6a6252', shawl = '#5e3a34', shawl2 = '#38221e', hair = '#6c685e';
  b.mesh(body.clip((x, y) => y - .02)._relax(1), { color: skin, mat: 1, colorFn: hide(skin, rot, sore) });
  const dye = (x, y, z, c) => (grime(x * 1.3, y * 1.3, z) > .36 ? c.set(dress2) : c);
  b.mesh(body.clip((x, y, z) => min(y - .95, ny - .03 - y, x > 0 ? wx - .06 - x : ex - .02 + tear(y, z, .05) + x, -grime(x * .8, y * .8, z * .8) + .68))._relax(10).push(() => .010), { color: dress_, inner: dress2, th: .005, colorFn: dye });
  // the long skirt, in one surface to the calves, and its torn ends over it
  skirt(b, { y0: 1.0, y1: .40, r0: .135, r1: .245, color: dress_, inner: dress2, off: .004, wave: .012, colorFn: dye });
  strips(b, { color: dress_, inner: dress2, n: 13, r0: .225, r1: .265, y0: .44, y1: .16, seed: 9, wide: .5 });
  sheet(b, (u, v) => { const a = lerp(-38, 36, u) * DEG, r = lerp(.142, .252, Math.pow(v, .8)); return [Math.sin(a) * r * 1.08, .985 - (.46 + .07 * Math.sin(u * 19)) * v, Math.cos(a) * r * .93 + .004]; }, 12, 9, { color: apron, inner: '#5a5446', bone: (x, y) => { const k = smooth(1.0, .55, y) * .66, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; } });
  b.mesh(waist(A, .975, 1.020, .026), { color: dress2, th: .008, mat: 0 });
  // what is left of the shawl: over one shoulder, the point down the back
  sheet(b, (u, v) => { const a = lerp(1.5, 5.3, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.085, sx + .09, Math.pow(v, .75)), rz = lerp(.085, .160, Math.pow(v, .7)), point = max(0, -C) ** 3; return [S * rx, ny + .02 - .09 * v - (.12 + .24 * point) * v * v + (v === 1 ? .02 * Math.sin(u * 41) : 0), C * rz - .006]; }, 26, 7, { color: shawl, inner: shawl2, bone: x => { const k = smooth(sx - .03, sx + .08, abs(x)) * .6; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; } });
  b.mesh(A.shoes.clip((x, y) => y - .012).push(() => .005), { color: '#2a2024', mat: 5 });
  hairFit(b, A.fm.k, () => {
    shell(b, '#6a665e', { k: 1.06, brow: .70, side: -.2, nape: -.6 });
    for (let i = 0; i < 26; i++) { const q = i / 25, a = lerp(.95, 5.33, q), S = Math.sin(a), C = Math.cos(a), back = max(0, -C), end = 1.52 - .14 * back - .13 * ((i * 7) % 5) / 4; strandlock(b, hair, '#8e8a7e', [V(S * .050, 1.800, C * .050), V(S * .138, 1.735, C * .140), V(S * .140 + .022 * Math.sin(i * 5), 1.62, C * .150 - .010), V(S * .110 + .012 * Math.sin(i * 2), end, C * .150 - .020 * back)], .016 + .006 * ((i * 5) % 3) / 2, { th: .3, seg: 16 }); }
    for (const [x, x1, y] of [[-.030, -.094, 1.58], [.010, .050, 1.66], [.030, .100, 1.60], [-.010, -.050, 1.67]]) strandlock(b, hair, '#8e8a7e', [V(x * .4, 1.800, .040), V(x, 1.775, .120), V((x + x1) / 2, 1.70, .140), V(x1, y, .112)], .010, { th: .3, seg: 14 });
  });
  return { id: 'mortoa', A, b, scale: .935, lift: .03, sho: sx + .01, lod: 36000, weapon: null, face: deadFace(skin, sore, { lash: '#14100f' }), cloth: [] };
};
