import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, rolled, skinPart } from '../kit/tailor.js';
import { sheet, strips } from '../kit/l1.js';
import { panel } from '../kit/ato1.js';
import { surf, strip } from '../kit/prologobc.js';
import { noFace } from '../kit/prologo.js';
import { dress } from '../kit/dress.js';
import { deadSkull, spine, links, stud, tear, grime, bolt } from '../kit/l2a.js';
// Kenny, knight of Mephisto (205): the same build and the same cut of clothes as kenny.js, after the pact. The cobalt jacket is burnt to the colour
// of charcoal and its seams smoulder, the head is a cracked skull, iron spikes on the collar and shoulders, chains over chest and arm, the seal
// of the pact hanging at his throat. The fire is lit by characters/l2a/fire.js, the loose chain by characters/l2a/chain.js.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.0, headK: 1.0, wide: .028, neckK: 1.12 }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  noFace(A); A.fm.Mo = {};
  const blue = '#1e2740', blue2 = '#10141f', black = '#121116', pants = '#1b1a20', iron = '#57535c', iron2 = '#35323a', ember = '#ff6a18', red = '#8e1f1c', bone_ = '#c9b8a0', strap = '#2c2a30';
  spine(b, A, bone_, '#8a785c');
  b.mesh(body.clip((x, y) => min(y - .95, ny + .006 - y, wx - .05 - abs(x))).push(() => .006), { color: black, mat: 0 });
  const open = prof([1.08, .040], [1.25, .058], [1.42, .072]);
  const burnt = (x, y, z, c) => { const n = grime(x * 1.2, y * 1.2, z); return y < 1.13 + tear(x, z, .03) && abs(x) < sx + .02 ? c.set('#0a0809') : n > .74 ? c.set('#12101a') : abs(x) > sx + .02 && abs(y - J.upL.y - .030) < .010 && z > 0 ? c.set(red) : c; };
  b.mesh(body.clip((x, y, z) => min(y - 1.085 - tear(x, z, .018), wx - .060 - abs(x), abs(x) < .15 ? ny + .002 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(10).loop().push((x, y) => .026 + .008 * smooth(sx - .02, sx + .08, abs(x)) * smooth(ex + .1, ex - .05, abs(x)) + .010 * smooth(ex, ex + .15, abs(x))), { color: blue, inner: blue2, th: .009, mat: 5, colorFn: burnt });
  // embers still eating the hems
  for (const s of [1, -1]) { bolt(b, 'chest', ember, [[s * .052, 1.34, surf(A, .052, 1.34) + .042], [s * .070, 1.29, surf(A, .07, 1.29) + .042], [s * .054, 1.24, surf(A, .054, 1.24) + .042]], .0034); bolt(b, 'mid', ember, [[s * .10, 1.14, surf(A, .1, 1.14) + .042], [s * .076, 1.11, surf(A, .076, 1.11) + .042]], .0034); }
  collar(b, 'chest', blue, t => { const a = (180 - 146 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .098, ny - .028 - .030 * f ** 3, C * .092 + .010], [S * .108, ny + .060 - .048 * f ** 2, C * .100 + .020]]; }, 36, .009, 5);
  for (let i = -5; i <= 5; i++) { if (!i) continue; const t = i / 5.6, a = (180 - 146 * t) * DEG, S = Math.sin(a), C = Math.cos(a); stud(b, 'chest', [S * .104, ny + .040 - .045 * t * t, C * .097 + .018], [S, .55, C], iron, .0085, .052); }
  both((s, n) => { // a row of spikes on each shoulder, over a strip of leather
    const u = J['up' + n]; b.geo(new THREE.SphereGeometry(.080, 18, 8, 0, Math.PI * 2, 0, Math.PI * .42), 'up' + n, strap, 5, T(u.x + s * .012, u.y + .006, u.z, 0, 0, -s * .5, [1, .8, 1.1]));
    for (let i = 0; i < 5; i++) { const a = lerp(-.9, .9, i / 4); stud(b, 'up' + n, [u.x + s * (.030 + .006 * abs(a)), u.y + .062 - .022 * a * a, u.z + .070 * Math.sin(a)], [s * .55, 1, Math.sin(a) * .9], iron, .0100, .062 - .012 * abs(a)); }
    rolled(b, 'fw' + n, wx - .105, wx - .056, J['ha' + n], s, [[0, .040], [0, .058], [1, .052], [1, .034]], black);
    b.mesh(body.clip((x, y) => min(x * s - (wx - .050), y - 1)).push(() => .006), { color: '#141216', mat: 5 });
    for (let i = 0; i < 4; i++) { const h = J['ha' + n]; stud(b, 'ha' + n, [h.x + s * .055, h.y + .020, h.z - .030 + i * .022], [s * .5, 1, 0], iron, .0055, .024); }
  });
  // chains: across the chest and back, round the right forearm, one loop at the hip
  const by = y => y > 1.22 ? 'chest' : y > 1.08 ? 'mid' : y > 1.0 ? 'spine' : 'hips';
  links(b, by, [[-.150, 1.420, .098], [-.070, 1.320, .180], [.050, 1.215, .178], [.160, 1.095, .150], [.205, 1.030, .030], [.145, 1.085, -.150], [.020, 1.235, -.185], [-.110, 1.385, -.150], [-.168, 1.440, -.030], [-.150, 1.420, .098]], iron, .016);
  { const h = J.haR; links(b, 'fwR', Array.from({ length: 34 }, (_, i) => { const t = i / 33, a = t * 3.6 * 6.283; return [-lerp(wx - .20, wx - .07, t), h.y + Math.sin(a) * .058, h.z + Math.cos(a) * .058]; }), iron2, .0100); }
  for (let k = 0; k < 2; k++) links(b, 'hips', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 6.283; return [.225 + k * .010, .900 + Math.sin(a) * (.070 - k * .010), .050 + Math.cos(a) * .055 + k * .012]; }), k ? iron2 : iron, .011);
  // the seal of the pact at his throat: a black disc ringed with iron, the mark burning in it
  { const y = ny - .078, z = surf(A, 0, y) + .052; for (const s of [1, -1]) links(b, 'chest', [[s * .070, ny + .004, .070], [s * .040, ny - .040, z - .014], [0, y + .030, z]], iron2, .006);
    b.geo(new THREE.CylinderGeometry(.030, .030, .012, 8), 'chest', '#151218', 4, T(0, y, z, Math.PI / 2)); b.geo(new THREE.TorusGeometry(.030, .005, 6, 8), 'chest', iron, 4, T(0, y, z + .005));
    for (let i = 0; i < 5; i++) { const a = i * 2 / 5 * 6.283, c = (i + 1) * 2 / 5 * 6.283; bolt(b, 'chest', ember, [[Math.sin(a) * .022, y + Math.cos(a) * .022, z + .009], [Math.sin(c) * .022, y + Math.cos(c) * .022, z + .009]], .0032); } }
  b.mesh(trousers(A, { top: .99, bot: .30, k: prof([.30, .012], [.42, .022], [.62, .020], [.85, .020], [.95, .012], [1.0, .010]) }), { color: pants, inner: '#0c0b10', th: .005, sim: { grow: (x, y) => .008 + .020 * near(y, .40, .1), pin: (x, y) => max(smooth(.90, .95, y), smooth(.335, .315, y), .25), drop: .15 } });
  b.mesh(waist(A, .945, 1.005, .038), { color: strap, th: .012, mat: 5 }); b.geo(new THREE.BoxGeometry(.074, .052, .016), 'hips', iron, 4, T(0, .975, surf(A, 0, .975) + .052));
  for (let i = -3; i <= 3; i++) if (i) stud(b, 'hips', [i * .040, .975, surf(A, i * .040, .975) + .046], [i * .25, 0, 1], iron, .0075, .026);
  boots(b, A, { color: '#121116', sole: '#08070a', top: .34, off: .018, cuff: strap, strap: iron2 });
  { const D = dress(b, A); D.knee('#55525c', '#2a282e', { r: .040, fwd: .046 }); D.shin(null, red, { side: 'R', y0: .355, y1: .39, off: .026, at: [.5] }); }
  for (const s of [1, -1]) stud(b, 'shL', [J.shL.x, J.shL.y + s * .012, J.shL.z + .086], [0, s * .5, 1], iron, .0085, .045);
  hairFit(b, A.fm.k, () => deadSkull(b, { bone: bone_, dark: '#8a785c', crack: ember, lit: '#ffb040', jaw: .92, cracks: [[[[.004, 1.778, .062], [.022, 1.742, .092], [.006, 1.715, .108], [.028, 1.690, .114], [.020, 1.672, .120]], .0048], [[[.022, 1.742, .092], [.058, 1.722, .072], [.072, 1.692, .070]], .0036], [[[-.052, 1.752, .060], [-.060, 1.720, .086], [-.044, 1.696, .104]], .0042], [[[-.080, 1.660, .060], [-.064, 1.625, .082]], .0030]] }));
  return { id: 'kennyfogo', A, b, scale: .985, lift: .045, sho: sx + .01, weapon: null, legScale: 1.45, face: { skin: bone_, sheet: 1, eye: { col: '#ff8a2a', dark: '#5a1800', light: '#ffe0a0' } }, cloth: [panel('tailL', { a: 150, w: .13, y: 1.0, len: .34, r: .17, color: blue, inner: blue2, taper: -.3 }), panel('tailR', { a: -150, w: .13, y: 1.0, len: .42, r: .17, color: blue, inner: blue2, taper: -.4 })] };
};
