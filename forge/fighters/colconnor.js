import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, ADULT, min, max, abs, waist, collar, boots, hairFit, cap, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { lay, strandlock } from '../kit/hair.js';
// Connor, a street brawler (battle 20, the Coliseum): a shock of red hair, pale skin, a sleeveless moss-green top with its hood down, worn jeans, a broad belt, brown work boots, tape across the knuckles.
export default () => {
  const A = avatar({ ...YOUNG, build: .9, headK: .98, neckK: 1.2, wide: .040, jaw: [.004, .96], slant: .16, browS: .40, browH: 2.6, browY: -.004, eye: [1.04, 1.06], arm: prof([0, 1.30], [.22, 1.30], [.45, 1.08], [.57, 1.22], [.72, 1.14], [.88, .98], [1, .96]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#eec3a2', hair = '#b8401c', tip = '#e2702c', moss = '#4a5c38', deep = '#2a361e', jeans = '#4a5a76', boot = '#6a4428', leather = '#3a261c', tape = '#d8d0bc';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(sx + .01)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .955, sx + .030 - abs(x), abs(x) < .16 ? ny + .004 - y : 1))._relax(8).push((x, y) => .018 + .006 * smooth(1.1, .98, y)), { color: moss, inner: deep, th: .007, colorFn: (x, y, z, c) => abs(x) > sx + .010 || y < .985 ? c.set(deep) : z > 0 && abs(x) < .006 && y < 1.40 ? c.set('#c8c2b0') : c, sim: { grow: (x, y) => .018 + .020 * smooth(1.15, .98, y), pin: (x, y) => max(smooth(1.38, 1.44, y), .20), soft: (x, y) => .4 * smooth(1.15, .98, y), drop: .28 } });
  // the hood, lying on the shoulders
  collar(b, 'chest', moss, t => { const a = (180 - 165 * t) * DEG, S = Math.sin(a), C = Math.cos(a), back = smooth(.1, -.6, C); return [[S * .082, ny - .006, C * .078 + .004], [S * (.108 + .03 * back), ny + .030 - .12 * back, C * (.102 + .09 * back)]]; }, 34, .016, 0);
  b.mesh(trousers(A, { top: .985, bot: .105, k: prof([.10, .020], [.2, .024], [.5, .016], [.8, .016], [1.0, .010]) }), { color: jeans, inner: '#2a3448', th: .005, sim: { grow: (x, y) => .007 + .030 * near(y, .17, .08) + .008 * near(y, .52, .1), pin: (x, y) => max(smooth(.90, .95, y), .14), soft: (x, y) => .2 * smooth(.45, .18, y), drop: .2 } });
  b.mesh(waist(A, .945, .992, .030), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.070, .052, .014), 'hips', '#b8bcc8', 4, T(0, .970, .140));
  boots(b, A, { color: boot, sole: '#241812', top: .185, off: .016, cuff: leather });
  b.mesh(A.body.clip((x, y) => min(abs(x) - (wx - .02), wx + .035 - abs(x), y - 1.0)).push(() => .006), { color: tape, th: .004, mat: 0 });
  hairFit(b, A.fm.k, () => { cap(b, hair, 1.736); lay(b, hair, tip, [[62, 14, 56, .052, .62, .030], [86, 16, 58, .056, .66, .034], [112, 14, 54, .052, .56, .024], [136, 12, 46, .046, .46, .012], [38, 11, 46, .050, .66, .034], [20, 7, 36, .044, .60, .030]], { seed: 31, k: 1.10, brow: .52, side: -.42, tilt: 30, swirl: 22, sharp: 1.3 });
    // side whiskers
    both(s => strandlock(b, hair, tip, [V(s * .102, 1.700, .030), V(s * .112, 1.668, .040), V(s * .112, 1.636, .044), V(s * .104, 1.604, .046), V(s * .096, 1.584, .050)], .026, { th: .5, seg: 14 })); });
  // a street brawler: a strap bag at the back, a chain on the hip, one sweatband
  { const D = dress(b, A); D.strap('#3a261c', { dir: -1, off: .044, buckle: '#b8bcc8' }); D.roll('#6a4428', '#2a1c14', { y: 1.0, len: .20, r: .045 }); D.armband('#d8d0bc', { side: 'R', at: .62, h: .03 }); for (let i = 0; i <= 8; i++) { const x = -.06 - i * .014; b.geo(new THREE.TorusGeometry(.010, .0032, 6, 10), 'hips', '#b8bcc8', 4, T(x, .945 - .070 * Math.sin(i / 8 * Math.PI), D.surf(x, .93) + .05, 0, i % 2 ? 1.2 : 0, 0)); } }
  return { id: 'colconnor', A, b, scale: 1.0, lift: .03, sho: sx + .01, weapon: null, face: { skin, blush: '#e08a72', lash: '#4a1c0c', brow: '#8a2c10', eye: { col: '#4a7ab0', dark: '#16304a', light: '#b0d4f0' }, iris: .76, mouth: 'smirk' }, cloth: [] };
};
