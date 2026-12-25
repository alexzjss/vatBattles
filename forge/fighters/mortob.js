import { THREE, Builder, prof, V, T, lerp, smooth, both, avatar, min, max, abs, waist, collar, skinPart, hairFit, trousers, near, DEG } from '../kit/tailor.js';
import { sheet, strips, hood, capelet } from '../kit/l1.js';
import { wrapShin, wrapArm } from '../kit/ato1.js';
import { dress } from '../kit/dress.js';
import { grime, tear, cord } from '../kit/l2a.js';
import { dead, hide, deadFace } from './morto.js';
// The living dead (201), third: far older than the others. A long rotted tunic of undyed wool, a hood with a short cape,
// a rope for a belt, rags wound round shins and one forearm.
export default () => {
  const A = dead({ adult: 1, wide: .040 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#7d8376', rot = '#5c6252', sore = '#6c5a5e', wool = '#6a5a40', wool2 = '#42372a', cape = '#3f4236', cape2 = '#282a22', rope = '#9a875c', rag = '#7c7462';
  b.mesh(body.clip((x, y) => y - .02)._relax(1), { color: skin, mat: 1, colorFn: hide(skin, rot, sore) });
  const dye = (x, y, z, c) => (grime(x * 1.1, y * 1.1, z * 1.4) > .30 ? c.set(wool2) : c);
  b.mesh(body.clip((x, y, z) => min(y - .93, ny - .006 - y, ex + .09 + tear(y, z, .06) - abs(x), -grime(x * .9, y * .9, z * .9) + .70))._relax(8).push((x, y) => .018 + .004 * Math.sin(y * 34 + x * 12)), { color: wool, inner: wool2, th: .006, colorFn: dye });
  for (const [a0, a1, seed] of [[-72, 72, 3], [108, 252, 8]]) sheet(b, (u, v) => { const a = lerp(a0, a1, u) * DEG, r = lerp(.160, .215, v); return [Math.sin(a) * r * 1.08, lerp(1.0, .50 + .09 * Math.sin(u * 17 + seed) + .05 * Math.sin(u * 43 + seed), v), Math.cos(a) * r * .92]; }, 22, 9, { color: wool, inner: wool2, bone: (x, y) => { const k = smooth(.98, .55, y) * .6, s = smooth(-.10, .10, x); return { hips: 1 - k, thL: k * s, thR: k * (1 - s) }; } });
  b.mesh(waist(A, .965, .990, .044), { color: rope, th: .012, mat: 0 }); b.mesh(waist(A, .992, 1.012, .040), { color: '#7e6d48', th: .010, mat: 0 });
  cord(b, 'hips', rope, [[.060, .985, .165], [.078, .86, .190], [.068, .72, .200]], .009); cord(b, 'hips', rope, [[.040, .985, .170], [.030, .88, .192], [.044, .80, .196]], .009);
  b.mesh(trousers(A, { top: .94, bot: .12, k: () => .010 }).clip((x, y, z) => y - .13 - tear(x, z, .04)), { color: '#3a362e', th: .004, mat: 0 });
  wrapShin(b, A, 'L', .08, .42, rag, .016); wrapShin(b, A, 'R', .06, .28, rag, .016); wrapArm(b, A, 'R', ex + .02, wx - .02, rag, .008);
  b.mesh(A.shoes.clip((x, y) => y - .012).push(() => .006), { color: '#3a2c20', mat: 5 });
  capelet(b, A, { color: cape, inner: cape2, drop: .20, rag: .045, out: .10 });
  hood(b, A, { color: cape, inner: '#14140f', r: .160, reach: .150 });
  return { id: 'mortob', A, b, scale: 1.0, lift: .04, sho: sx + .01, lod: 36000, weapon: null, legScale: 1.3, face: deadFace(skin, sore), cloth: [] };
};
