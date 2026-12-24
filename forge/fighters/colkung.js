import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Kung Lee, kung fu (battle 20, the Coliseum): black hair drawn back into one long braid, a crimson jacket with a standing collar and gold frog fastenings, white turned cuffs, loose black trousers bound at the ankle, cloth shoes.
export default () => {
  const A = avatar({ ...YOUNG, build: .45, headK: .99, neckK: 1.04, wide: .014, jaw: [.014, .90], slant: .22, browS: .34, browH: 2.2, eye: [1.04, 1.02] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#dfae82', hair = '#141119', red = '#b0222e', deep = '#6a1018', white = '#eee9df', gold = '#e0ac3c', black = '#1e1b22';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, wx - .045 - abs(x), abs(x) < .15 ? ny + .002 - y : 1))._relax(8).push((x, y) => .016 + .006 * smooth(1.1, .96, y) + .008 * smooth(sx + .05, sx + .2, abs(x))), { color: red, inner: deep, th: .006, colorFn: (x, y, z, c) => abs(x) > wx - .105 ? c.set(white) : y < .962 ? c.set(gold) : z > 0 && abs(x - .012) < .006 && y < 1.44 ? c.set(gold) : c,
    sim: { grow: (x, y) => .014 + .020 * smooth(1.1, .93, y), pin: (x, y) => max(smooth(1.38, 1.44, y) * (abs(x) < sx + .03), .24, smooth(wx - .08, wx - .05, abs(x))), soft: (x, y) => .3 * smooth(1.1, .95, y), drop: .2 } });
  collar(b, 'neck', deep, t => { const a = (180 - 168 * t) * DEG, S = Math.sin(a), C = Math.cos(a); return [[S * .064, ny - .010, C * .062 + .004], [S * .068, ny + .036, C * .066 + .006]]; }, 30, .007, 0);
  for (let i = 0; i < 4; i++) { const y = 1.40 - i * .095; b.geo(new THREE.BoxGeometry(.066, .011, .008), i < 2 ? 'chest' : 'spine', gold, 4, T(.012, y, .150 - i * .006)); b.geo(new THREE.SphereGeometry(.011, 8, 6), i < 2 ? 'chest' : 'spine', gold, 4, T(.012, y, .158 - i * .006)); }
  b.mesh(trousers(A, { top: .99, bot: .130, k: prof([.13, .006], [.18, .040], [.30, .036], [.50, .030], [.70, .032], [.86, .028], [.95, .016], [1.0, .010]) }), { color: black, inner: '#121016', th: .005, sim: { grow: (x, y) => .012 + .045 * near(y, .21, .09) + .016 * near(y, .52, .14), pin: (x, y) => max(smooth(.90, .96, y), smooth(.165, .145, y), .12), drop: .25 } });
  b.mesh(A.form.clip((x, y) => min(.165 - y, y - .075, .3 - abs(x)))._relax(8).push(() => .012), { color: white, th: .006, mat: 5 });
  boots(b, A, { color: black, sole: '#e8e2d4', top: .085, off: .007, low: 1 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.742); lay(b, hair, '#2a2436', [[60, 14, 60, .040, .20, .000], [86, 16, 64, .042, .18, -.004], [112, 15, 58, .042, .16, -.010], [138, 12, 50, .038, .16, -.012], [36, 10, 44, .038, .24, .010]], { seed: 6, k: 1.05, brow: .62, side: -.5, tilt: 58, swirl: 4 }); });
  // the braid: down the back, thinner at every turn, a gold ring and a tassel at the end
  for (let i = 0; i < 14; i++) { const u = i / 13, y = 1.63 - u * .62, z = -.108 - .075 * smooth(0, .35, u) + .02 * smooth(.6, 1, u), r = .042 - u * .020; b.geo(new THREE.SphereGeometry(1, 12, 9).scale(r, r * 1.35, r * .82), u < .16 ? 'head' : u < .34 ? 'neck' : u < .7 ? 'chest' : 'spine', hair, 0, T((i % 2 ? .010 : -.010) * (1 - u), y, z, 0, 0, (i % 2 ? .5 : -.5))); }
  b.geo(new THREE.CylinderGeometry(.026, .026, .030, 12), 'spine', gold, 4, T(0, .975, -.165)); b.geo(new THREE.ConeGeometry(.028, .11, 10), 'spine', red, 5, T(0, .90, -.165, Math.PI));
  // kung fu: black cloth bracers bound in gold, a knotted waist sash with two ends
  { const D = dress(b, A); D.bracer('#1e1b22', '#e0ac3c', { from: .50, to: .90, at: [.1, .9] }); D.belt('#1e1b22', { y: .955, h: .05, off: .040 }); D.hang('sashA', -.10, { z: .13, len: .30, w: .065, color: '#1e1b22', y: .95 }); D.hang('sashB', -.055, { z: .14, len: .24, w: .06, color: '#1e1b22', y: .95 }); }
  return { id: 'colkung', A, b, scale: .99, lift: .04, sho: sx + .01, weapon: null, face: { skin, blush: '#c4805e', lash: '#100c10', brow: hair, eye: { col: '#3a2a22', dark: '#140c0a', light: '#a08070' }, iris: .80 }, cloth: [] };
};
