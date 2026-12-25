import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, rolled, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { shell, strandlock } from '../kit/hair.js';
import { skirt } from '../kit/ato1.js';
import { dress } from '../kit/dress.js';
import { age } from '../kit/l2a.js';
import { surf, book, boneAt } from '../kit/l3d.js';
// 314, the police of The One's regime, around 1913: one base, three men. A long dark greatcoat, a black vest with the regime's mark (a red
// ring struck through by one upright bar: made up for this game), a peaked kepi and a wooden truncheon. a: the watchman with a moustache;
// b: the young one of the shield line; c: the sergeant, heavier, shoulder cape, red armband, scarf.
WEAPONS.cassetete = () => ({ y0: .10, y1: .50, geo: pieceGeo([[new THREE.CylinderGeometry(.024, .020, .46, 14), '#4a2e1e', 5, T(0, .24, 0)], [new THREE.SphereGeometry(.024, 14, 8), '#4a2e1e', 5, T(0, .47, 0)], [new THREE.CylinderGeometry(.0165, .0165, .17, 12), '#241812', 0, T(0, -.07, 0)], ...[-.13, -.09, -.05, -.01].map(y => [new THREE.TorusGeometry(.0170, .0030, 5, 12), '#0e0a08', 5, T(0, y, 0, Math.PI / 2)]), [new THREE.CylinderGeometry(.028, .028, .012, 14), '#6a6458', 4, T(0, .024, 0)], [new THREE.TorusGeometry(.030, .0042, 5, 16, 4.6), '#241812', 5, T(0, -.19, 0)]]) });
const V3 = {
  a: { id: 'policia', coat: '#343a52', coat2: '#1e2132', skin: '#c99c82', hair: '#2a1c16', scale: 1.02, build: .75, eye: '#4a4a3a', stache: 1 },
  b: { id: 'policiab', coat: '#3a4058', coat2: '#222638', skin: '#dcae8e', hair: '#7a5630', scale: .985, build: .45, eye: '#4a6a7a', young: 1 },
  c: { id: 'policiac', coat: '#2e2c40', coat2: '#1b1a28', skin: '#b88a70', hair: '#3a3634', scale: 1.055, build: 1.15, eye: '#3a2a1c', sarge: 1 },
};
export function police(k) {
  const o = V3[k];
  const A = avatar({ ...ADULT, build: o.build * .35, muscle: null, arm: prof([0, 1.10], [.24, 1.04], [.45, .94], [.57, 1.02], [.72, .98], [.88, .94], [1, .98]), X: prof([1.0, 1.0], [1.15, 1.02], [1.32, 1.16], [1.5, 1.08]), headK: .92, neckK: o.sarge ? 1.36 : 1.16, wide: o.sarge ? .062 : .044, jaw: [.008, o.young ? .98 : 1.08], browS: .15, browY: -.006, slant: .08, lid: .70, eye: [1.02, .88], nose: [.006, .008] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const C = o.coat, C2 = o.coat2, brass = '#b89a56', leather = '#1b1618', red = '#a01c22', black = '#101016';
  skull(b, A, o.hair, o.skin, .086);
  b.mesh(body.clip((x, y) => min(y - .95, ny + .004 - y, wx - .075 - abs(x))).push(() => .006), { color: C2, mat: 0 });
  b.mesh(body.clip((x, y) => min(y - .96, ny - .008 - y, wx - .060 - abs(x)))._relax(8).push((x, y) => .026 + .008 * smooth(sx - .02, sx + .1, abs(x))), { color: C, inner: C2, th: .008, mat: 0 });
  // the black vest with the mark
  b.mesh(body.clip((x, y, z) => min(y - 1.03, ny - .045 - y, sx - .020 - abs(x), .17 - abs(x), z > 0 ? 1 : 1))._relax(8).push(() => .042), { color: black, inner: black, th: .007, mat: 5 });
  { const y = 1.285, x = .066, z = surf(A, x, y) + .054; b.geo(new THREE.TorusGeometry(.034, .0075, 6, 24), 'chest', red, 0, T(x, y, z, 0, .22, 0)); b.geo(new THREE.BoxGeometry(.014, .092, .008), 'chest', red, 0, T(x, y, z + .006, 0, .22, 0)); }
  collar(b, 'neck', C, t => { const a = (180 - 162 * t) * DEG, S = Math.sin(a), Cc = Math.cos(a); return [[S * .082, ny - .024, Cc * .078 + .006], [S * .078, ny + .040, Cc * .074 + .010]]; }, 32, .010, 0);
  both((s, n) => { rolled(b, 'fw' + n, wx - .120, wx - .062, J['ha' + n], s, [[0, .040], [0, .060], [1, .058], [1, .040]], C2, 24, 0); b.mesh(body.clip((x, y) => min(x * s - (wx - .055), y - 1)).push(() => .006), { color: leather, mat: 5 }); b.geo(new THREE.SphereGeometry(.009, 8, 6), 'fw' + n, brass, 4, T(s * (wx - .090), J['ha' + n].y, J['ha' + n].z + .062)); });
  const D = dress(b, A);
  for (const x of [-.045, -.0]) D.studs(brass, { x: x - .025, y0: 1.07, y1: 1.36, n: 5, r: .0085, off: .052 });
  b.mesh(waist(A, .955, 1.010, .056), { color: leather, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.070, .052, .016), 'hips', brass, 4, T(0, .983, surf(A, 0, .983) + .074));
  D.strap(leather, { dir: -1, y: 1.20, off: .050, w: .016 }); D.pouch(leather, '#0e0b0c', { x: .15, w: .07, off: .085 });
  // the skirt of the greatcoat, down to the calf, split in front
  skirt(b, { y0: .99, y1: .42, r0: .200, r1: .285, color: C, inner: C2, gap: .34, off: .010, mat: 0 });
  b.mesh(trousers(A, { top: .98, bot: .36, k: prof([.36, .008], [.6, .016], [1.0, .008]) }), { color: C2, th: .004 });
  boots(b, A, { color: leather, sole: '#08070a', top: .44, off: .014, cuff: '#282022' });
  if (o.sarge) {
    b.mesh(body.clip((x, y) => min(y - 1.345, ny - .004 - y, sx + .15 - abs(x)))._relax(10).push((x, y) => .060 + .016 * smooth(1.42, 1.345, y)), { color: C2, inner: black, th: .008 });
    D.armband(red, { side: 'L', at: .72, h: .060, off: .046, trim: '#d8c8a8' });
    collar(b, 'neck', red, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), Cc = Math.cos(a); return [[S * .072, ny - .006, Cc * .070 + .008], [S * .064, ny + .030, Cc * .062 + .006]]; }, 30, .012, 0);
    for (const s of [1, -1]) b.geo(new THREE.BoxGeometry(.11, .016, .060), 'chest', brass, 4, T(s * (sx - .01), J.upL.y + .098, -.004, 0, 0, -s * .30));
  }
  hairFit(b, A.fm.k, () => {
    shell(b, o.hair, { k: 1.035, brow: .86, side: -.08, nape: -.62 });
    for (let i = 0; i < 24; i++) { const a = lerp(1.2, 5.08, i / 23), S = Math.sin(a), Cc = Math.cos(a); strandlock(b, o.hair, o.hair, [V(S * .108, 1.718, Cc * .110), V(S * .124, 1.686, Cc * .128), V(S * .121, 1.646, Cc * .123), V(S * .110, 1.614 + (o.young ? -.012 : .006) * (i % 2), Cc * .108 - .004)], .013, { th: .3, seg: 9 }); }
    if (o.stache) for (const s of [1, -1]) strandlock(b, o.hair, o.hair, [V(s * .002, 1.578, .134), V(s * .024, 1.580, .136), V(s * .044, 1.566, .130), V(s * .058, 1.574, .118)], .0075, { th: .5, seg: 10 });
    if (o.sarge) for (let i = 0; i < 17; i++) { const q = i / 16 * 2 - 1, x = q * .078, z = .124 - q * q * .062, y = 1.528 + q * q * .068; strandlock(b, o.hair, o.hair, [V(x, y + .010, z - .022), V(x, y - .010, z - .010), V(x * .97, y - .026, z - .014), V(x * .90, y - .038, z - .026)], .0105, { th: .45, seg: 7 }); }
    // the kepi: a short straight crown, a flat top leaning forward, a black peak, a red band and the mark
    const tilt = .08, put = (x, y, z) => V(x, 1.762 + y * Math.cos(tilt) - z * Math.sin(tilt), -.012 + z * Math.cos(tilt) + y * Math.sin(tilt));
    const at = (g, p, c, m = 0, rx = 0, s) => { const q = put(...p); b.geo(g, 'head', c, m, T(q.x, q.y, q.z, tilt + rx, 0, 0, s || 1)); };
    at(new THREE.CylinderGeometry(.118, .128, .070, 36, 1, true).toNonIndexed(), [0, .008, 0], C, 0, 0, [1, 1, 1.08]);
    at(new THREE.CylinderGeometry(o.sarge ? .140 : .128, .118, .030, 36).toNonIndexed(), [0, .058, 0], C, 0, .10, [1, 1, 1.08]);
    at(new THREE.CylinderGeometry(.1305, .1305, .026, 36, 1, true).toNonIndexed(), [0, -.012, 0], o.sarge ? red : black, 0, 0, [1, 1, 1.08]);
    at(new THREE.CylinderGeometry(.152, .152, .007, 28, 1, false, -1.05, 2.1).toNonIndexed(), [0, -.028, .018], black, 4, .30, [1, 1, 1.12]);
    at(new THREE.TorusGeometry(.019, .0048, 6, 20), [0, .022, .140], red); at(new THREE.BoxGeometry(.008, .052, .006), [0, .022, .144], red);
  });
  return { id: o.id, A, b, scale: o.scale, lift: .04, sho: sx + .01, weapon: 'cassetete', legScale: 1.4, face: { skin: o.skin, blush: '#a96a55', lash: '#181010', brow: o.hair, eye: { col: o.eye, dark: '#1a140c', light: '#c8c0a8' }, iris: .72, mouth: 'flat', ...(o.sarge ? { marks: age('#6e3a2a', .6) } : {}) }, cloth: [] };
}
export default () => police('a');
