import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled } from '../kit/tailor.js';
import { shell, flames, drape } from '../kit/hair.js';
import { skirt } from '../kit/ato1.js';
import { sheet } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
import { glasses, surf } from '../kit/l3d.js';
// 312, Parker as a child (about seven): tousled light brown hair, round glasses, a dark blue cape too big for him over a washed shirt,
// short trousers with braces, long socks and worn boots. An original face.
export default () => {
  const A = avatar({ ...YOUNG, build: .30, headK: 1.24, neckK: .84, armL: 1.02, hand: .90, footK: .88, wide: .004, slant: -.02, browS: -.06, browY: .008, eye: [1.20, 1.36], jaw: [-.012, 1.06] }), { J, sx, wx, ny, body } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#e8bd9e', hair = '#7c5a44', sheen = '#b08c6c', cape = '#1d2a4c', cape2 = '#10182e', shirt = '#c9c0ac', short = '#3c342e', sock = '#59555a', boot = '#3a2a20';
  skull(b, A, hair, skin, .092); b.mesh(skinPart(A, armF(wx - .05)), { color: skin, mat: 1 });
  b.mesh(skinPart(A, (x, y) => min(y - .30, .72 - y, .3 - abs(x))), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .93, ny - .004 - y, wx - .055 - abs(x))).push((x, y) => .014 + .008 * smooth(1.10, .96, y)), { color: shirt, inner: '#8d8676', th: .005 });
  b.mesh(trousers(A, { top: .975, bot: .56, k: prof([.56, .030], [.75, .024], [1.0, .010]) }), { color: short, th: .006 });
  b.mesh(body.clip((x, y) => min(.44 - y, y - .09)).push(() => .008), { color: sock, th: .004, mat: 0 });
  b.mesh(body.clip((x, y) => min(.445 - y, y - .415)).push(() => .014), { color: '#47434a', th: .004, mat: 0 });
  boots(b, A, { color: boot, sole: '#1c130d', top: .17, off: .012, cuff: '#4a3628' });
  b.mesh(waist(A, .945, .985, .026), { color: '#2a211c', th: .008, mat: 5 });
  const D = dress(b, A);
  for (const s of [1, -1]) b.mesh(body.clip((x, y) => min(.014 - abs(x - s * .070), y - .96, ny - .010 - y)).push(() => .022), { color: '#5a3e2c', th: .005, mat: 5 });
  D.studs('#8a7a58', { y0: 1.06, y1: 1.30, n: 4, r: .006, off: .018 });
  // the cape: long behind, between the arms, and a short mantle over the shoulders
  sheet(b, (u, v) => { const a = lerp(1.85, 4.43, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.090, sx + .030 + .075 * v, smooth(0, .3, v)), rz = lerp(.100, .155 + .085 * v, smooth(0, .25, v)), fold = 1 + .09 * Math.sin(u * 30) * v; return [rx * S * fold, ny + .012 - .10 * smooth(0, .3, v) * S * S - (.68 + .06 * -C) * v, C * rz * fold - .030 - .020 * v]; }, 30, 14, { color: cape, inner: cape2, th: .007, bone: (x, y) => (y < .86 ? { hips: .6, [x > 0 ? 'thL' : 'thR']: .4 } : y < 1.05 ? { spine: .5, hips: .5 } : { chest: 1 }) });
  sheet(b, (u, v) => { const a = lerp(.55, 5.73, u), S = Math.sin(a), C = Math.cos(a), rx = lerp(.090, sx + .105, smooth(0, .75, v)), rz = lerp(.100, .185, smooth(0, .5, v)); return [rx * S, ny + .040 - .19 * Math.pow(v, 1.6) - .030 * v * abs(C), C * rz - .006]; }, 40, 7, { color: cape, inner: cape2, th: .007, bone: x => { const k = smooth(sx - .05, sx + .06, abs(x)) * .65; return { chest: 1 - k, [x > 0 ? 'upL' : 'upR']: k }; } });
  collar(b, 'chest', cape, t => { const a = (180 - 165 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .078, ny - .045 - .03 * f, C * .074 + .012], [S * .104, ny + .026 - .045 * f * f, C * .098 + .014]]; }, 34, .016, 0);
  b.geo(new THREE.CylinderGeometry(.017, .017, .010, 16), 'chest', '#b9954a', 4, T(.028, ny - .075, surf(A, .03, ny - .075) + .040, Math.PI / 2));
  hairFit(b, A.fm.k, () => {
    shell(b, '#4a3428', { k: 1.065, brow: .70 });
    flames(b, hair, sheen, [
      { el: -14, az: [105, 255], n: 8, L: .085, w: .036, rise: .30, dir: [0, -.9, -.2], curl: [0, .4, -.1] },
      { el: 14, az: [82, 278], n: 11, L: .11, w: .042, rise: .60, dir: [0, -.4, -.4], curl: [0, .5, 0] },
      { el: 42, az: [58, 302], n: 11, L: .12, w: .044, rise: .70, dir: [.2, -.1, -.4], curl: [0, .5, -.1] },
      { el: 70, az: [-160, 160], n: 11, L: .11, w: .042, rise: .72, dir: [-.3, .3, -.2], curl: [0, -.2, -.1], fan: 1.2 },
    ], { seed: 41 });
    drape(b, hair, sheen, [[-70, 46, -.116, 1.622, .032, .028, -.008, -.012], [-38, 58, -.072, 1.660, .038, .040, .014, -.010], [-8, 62, -.020, 1.652, .040, .044, -.018, .014], [24, 60, .040, 1.668, .036, .040, .022, .012], [56, 52, .100, 1.640, .034, .030, .008, .014]]);
    glasses(b, { r: .024, x: .041, y: 1.598, z: .144, color: '#a89a80', tube: .0013 });
  });
  return { id: 'parker', A, b, scale: .72, lift: 0, sho: sx + .01, weapon: null, legScale: 1.1, face: { skin, blush: '#dc9a86', lash: '#3a261a', brow: '#6a4a34', eye: { col: '#5f86a8', dark: '#1c2e44', light: '#bcd6ea' }, iris: 1.02 }, cloth: [] };
};
