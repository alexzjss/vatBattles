import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, smooth, avatar, YOUNG, skull, skinPart, armF, hairFit, rolled, trousers, boots, both, min, max, abs } from '../kit/tailor.js';
import { shell, drape, flames } from '../kit/hair.js'; import { printer } from '../kit/suit.js';
// Azrael (battle 22): the ally who dies for it. Short golden hair burnt to orange at the points, a black uniform with a white belt, wide trousers bound at the shin,
// and over everything a loose coat that is yellow at the shoulders and orange at the hem, scattered with small white stars.
export default () => {
  const A = avatar({ ...YOUNG, build: 1.05, jaw: [.004, .95], browS: .30, browY: -.006, browH: 2.0, slant: .08, eye: [1.22, 1.30] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f4c8a6', hair = '#f2c531', tip = '#e8661a', deep = '#b9820f', black = '#17161d', black2 = '#111017', white = '#eceaf2', gold = '#f6b926', ember = '#e4571a', band = '#f3d25a';
  const G = new THREE.Color(gold), E = new THREE.Color(ember), dye = (x, y, z, c) => c.copy(G).lerp(E, smooth(1.30, 1.04, y + .025 * Math.sin(x * 34 + z * 20)) * (abs(x) > sx ? .25 : 1) + (abs(x) > sx ? .75 * smooth(sx + .12, ex + .12, abs(x)) : 0));
  skull(b, A, deep, skin, .084); b.mesh(skinPart(A, armF(wx - .040)), { color: skin, mat: 1 });
  // the uniform
  b.mesh(body.clip((x, y) => min(y - .93, ny + .012 - y, wx - .030 - abs(x)))._relax(4).push(() => .010), { color: black, th: .006 });
  b.mesh(body.clip((x, y) => min(y - .955, 1.005 - y, .3 - abs(x))).push(() => .022), { color: white, th: .006 });
  for (const y of [1.40, 1.31, 1.22, 1.13, 1.05]) b.geo(new THREE.SphereGeometry(.008, 10, 8), y > 1.25 ? 'chest' : 'spine', '#d8b25a', 4, new THREE.Matrix4().makeTranslation(0, y, .128 + (y > 1.28 ? .008 : -.006)));
  b.mesh(trousers(A, { top: .985, bot: .34, k: y => .018 + .040 * smooth(.95, .55, y) * smooth(.34, .50, y) }), { color: black2, th: .006 });
  // shins bound in yellow with black points, and sandals
  const shin = body.clip((x, y) => min(.37 - y, y - .085, .3 - abs(x)))._relax(3).push(() => .012); b.mesh(shin, { color: band, th: .006 });
  { const { claw } = printer(b, shin, J); for (const s of [1, -1]) for (const a of [-40, 30, 100, 170, 240]) { claw('leg', s, [.34, a], [.25, a + 20], .012, black, { off: .004 }); claw('leg', s, [.20, a + 35], [.11, a + 15], .010, black, { off: .004 }); } }
  boots(b, A, { color: '#1b1a20', sole: '#d9cfc0', top: .09, off: .006 });
  // the coat: open down the front, short wide sleeves that widen towards the wrist
  const open = (x, y, z) => z < 0 ? 1 : abs(x) - .055 - .050 * smooth(1.42, 1.05, y);
  const coat = body.clip((x, y, z) => min(y - .98, ex + .15 + .03 * Math.sin(Math.atan2(z - J.foL.z, y - J.foL.y) * 2) - abs(x), ny - .006 - y + (abs(x) > sx ? .2 : 0), open(x, y, z)))._relax(9).push((x, y) => .030 + .050 * smooth(sx + .03, ex + .14, abs(x)));
  b.mesh(coat, { color: gold, colorFn: dye, th: .007, inner: '#f3e6c8', sim: { grow: (x, y) => abs(x) > sx ? .05 : .02, soft: x => .5 * smooth(sx + .04, ex + .10, abs(x)), pin: (x, y) => max(.34, smooth(ny - .08, ny, y)) } });
  // small four-pointed stars, never in rows
  { const { claw } = printer(b, coat, J), star = (ax, s, u, a, r, da) => { const o = { off: .006, ends: 1, n: 8 }; claw(ax, s, [u - r, a], [u + r, a], r * .22, white, o); claw(ax, s, [u, a - da], [u, a + da], r * .30, white, o); };
    for (const s of [1, -1]) { for (const [y, a, r] of [[1.36, 40, .022], [1.27, 75, .018], [1.17, 48, .024], [1.08, 84, .017], [1.38, 118, .019], [1.22, 138, .025], [1.07, 160, .020], [1.30, 168, .017]]) star('trunk', s, y, a, r, r * 330); for (const [u, a, r] of [[sx + .06, 20, .022], [sx + .15, 130, .019], [ex, 60, .024], [ex + .07, 200, .018], [ex + .05, 330, .020]]) star('arm', s, u, a, r, r * 620); } }
  // short layered hair, the fringe falling straight and uneven over the brow
  hairFit(b, A.fm.k, () => { shell(b, deep, { k: 1.075, brow: .66, side: .02, nape: -.58 }); shell(b, hair, { k: 1.095, brow: .74, side: .18, nape: -.36 });
    flames(b, hair, tip, [{ el: 62, az: [-180, 180], n: 11, L: .12, w: .048, rise: .25, dir: [0, -1, -.2] }, { el: 30, az: [70, 290], n: 11, L: .12, w: .044, rise: .2, dir: [0, -1, 0], curl: [0, -.3, 0] }, { el: 6, az: [106, 254], n: 8, L: .085, w: .036, rise: .3, dir: [0, -1, 0] }, { el: 78, az: [-120, 120], n: 7, L: .10, w: .046, rise: .5, dir: [.2, -.6, .5] }], { seed: 22 });
    drape(b, hair, tip, [[-64, 50, -.130, 1.640, .032, .02, -.008], [-34, 62, -.082, 1.690, .034, .026, 0], [-10, 70, -.038, 1.668, .032, .03, .006], [8, 68, .002, 1.694, .028, .03, -.004], [26, 66, .040, 1.664, .034, .03, -.006], [48, 58, .088, 1.688, .032, .024, 0], [68, 48, .132, 1.636, .030, .02, .008]]);
  });
  // the skirt of the coat: panels that swing
  const panel = (name, a, w, y, l, r) => { const S = Math.sin(a * Math.PI / 180), C = Math.cos(a * Math.PI / 180); return { name, bone: 'hips', cols: 4, rows: 8, flat: 1, colorOut: ember, colorIn: '#f3e6c8', grav: 7, wind: 1.1, body: 1.1, th: .006, legScale: 1.4, rest: (u, v) => { const k = (u - .5) * w * (1 + .25 * v); return V(S * (r + .06 * v) + C * k, y - l * v, C * (r + .06 * v) - S * k); } }; };
  // the ally who dies for it: a white star on a cord, a bound sword arm, a charm at the belt
  { const D = dress(b, A); D.pendant('#17151c', '#f2efe8', { y: 1.27, off: .030 }); D.bracer('#f2efe8', '#17151c', { side: 'R', from: .60, to: .95, at: [.2, .8] }); D.pouch('#f08a28', '#c05a10', { x: .12, w: .045, h: .07, y: .89, off: .07 }); }
  return { id: 'azrael', A, b, scale: 1.0, lift: .07, sho: sx + .01, legScale: 1.6, weapon: 'katana', face: { skin, lash: '#3a2208', brow: '#8a5a10', eye: { col: '#d98a1c', dark: '#5a3004', light: '#ffd878' }, iris: .76 }, cloth: [panel('b1', 180, .20, 1.02, .46, .150), panel('b2', 133, .15, 1.02, .44, .165), panel('b3', -133, .15, 1.02, .44, .165), panel('s1', 90, .15, 1.02, .40, .185), panel('s2', -90, .15, 1.02, .40, .185), panel('f1', 48, .09, 1.02, .36, .170), panel('f2', -48, .09, 1.02, .36, .170)] };
};
