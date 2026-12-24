import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, cap, skull, skinPart, armF, trousers, near, legA, HC } from '../kit/tailor.js';
import { strandlock } from '../kit/hair.js';
// Kaiser: lean, brown skin, a curly mohawk swept back over shaved sides with a zig-zag cut, red eyes, a pale stud. Loose black t-shirt with red bars, black jogging trousers with a white-to-red side stripe, high-tops. No logos, no letters.
export default () => {
  const A = avatar({ ...YOUNG, build: .35, arm: prof([0, 1.14], [.22, 1.12], [.45, .94], [.57, 1.04], [.72, .98], [.88, .90], [1, .92]), jaw: [.012, .90], wide: .026, headK: .99, neckK: 1.04, browS: .46, browY: -.004, browH: 2.4, slant: .14, eye: [1.14, 1.10] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#a9694a', shaved = '#5b463f', hair = '#2a1a16', tip = '#3b251d', black = '#1d1c22', dark = '#131217', red = '#d4222c', white = '#ece9ee', rib = '#141319';
  skull(b, A, shaved, skin, .085); b.mesh(skinPart(A, armF(sx + .03)), { color: skin, mat: 1 });
  // t-shirt: wide, hanging past the belt, sleeves to the middle of the upper arm
  const sleeve = sx + .135, tee = body.clip((x, y) => min(y - .915, sleeve - abs(x), abs(x) < .15 ? ny + .004 - y : 1))._relax(10).push((x, y) => .014 + .020 * smooth(1.22, .96, y) + .010 * smooth(sx, sx + .10, abs(x)));
  b.mesh(tee, { color: black, inner: dark, th: .006, colorFn: (x, y, z, c) => (abs(abs(x) - sx + .020) < .0065 && y > 1.34 && z > 0) || (abs(abs(x) - sleeve + .030) < .010 && z > -.01) ? c.set(red) : c,
    sim: { grow: (x, y) => .016 + .034 * smooth(1.2, .95, y) + .012 * smooth(sx + .02, sx + .10, abs(x)), pin: (x, y) => max(smooth(1.36, 1.43, y) * (abs(x) < sx + .02), .14), soft: (x, y) => .55 * smooth(1.18, .95, y), drop: .35 } });
  collar(b, 'neck', rib, t => { const a = (180 - 180 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .068, ny - .022, C * .064 + .004], [S * .082, ny + .002 - .012 * (1 - f), C * .076 + .008]]; }, 30, .008, 5);
  // jogging trousers gathered at the ankle; the stripe zig-zags down the outside, white above the knee and red below
  const jog = trousers(A, { top: 1.0, bot: .150, k: prof([.15, .008], [.19, .040], [.30, .034], [.50, .030], [.70, .032], [.86, .030], [.95, .018], [1.0, .010]) });
  b.mesh(jog, { color: black, inner: dark, th: .005, colorFn: (x, y, z, c) => { const a = legA(x, z) - (y < .66 && y > .50 ? .42 * (1 - abs(y - .58) / .08) : 0), out = abs(x) > .09; if (!out || y > .93) return c; return abs(a - .12) < .20 ? c.set(y > .60 ? white : red) : abs(a + .24) < .085 ? c.set(y > .66 ? white : red) : c; },
    sim: { grow: (x, y) => .012 + .045 * near(y, .22, .10) + .018 * near(y, .52, .12), pin: (x, y) => max(smooth(.90, .96, y), smooth(.185, .165, y), .12), drop: .25 } });
  b.mesh(A.form.clip((x, y) => min(.172 - y, y - .10, .3 - abs(x)))._relax(10).push(() => .012), { color: rib, th: .006, mat: 5 }); b.mesh(waist(A, .975, 1.0, .018), { color: rib, th: .008, mat: 5 });
  // high-tops: white, black laces and ankle pad, a red band
  boots(b, A, { color: white, sole: '#f4f2f6', top: .15, off: .020, low: 1 });
  b.mesh(A.shoes.clip((x, y, z) => min(y - .040, .060 - y, z + .02)).push(() => .009), { color: red, th: .004, mat: 5 });
  both(s => { const x = s * .098; for (let i = 0; i < 4; i++) b.geo(new THREE.BoxGeometry(.050, .008, .012), s > 0 ? 'ftL' : 'ftR', dark, 5, T(x, .112 - i * .014, .062 + i * .022, .55)); b.geo(new THREE.BoxGeometry(.050, .040, .020), s > 0 ? 'ftL' : 'ftR', dark, 5, T(x, .150, .048, -.25)); });
  hairFit(b, A.fm.k, () => {
    cap(b, shaved, 1.768);
    const lk = (path, w, o) => strandlock(b, hair, tip, path, w, { th: .5, seg: 22, sharp: .85, puff: .6, ...o });
    // the mohawk: from the hairline to the nape, each row rising and then falling back in a crooked curl
    const rows = [[64, .085, .11], [76, .125, .14], [88, .150, .16], [100, .150, .18], [112, .140, .20], [125, .120, .20], [138, .100, .19], [151, .085, .17], [164, .070, .14], [177, .060, .11]];
    rows.forEach(([deg, up, back], i) => { const a = deg * DEG; for (const s of [-1.5, -.6, .4, 1.3]) { const x = s * .040 + ((i + (s > 0 ? 1 : 0)) % 2 ? .006 : -.006), r = .106, edge = abs(s) > 1 ? 1 : 0, p = V(x * (edge ? .95 : 1), HC[1] + Math.sin(a) * r, HC[2] + Math.cos(a) * r), n = V(x * 2.0, Math.sin(a), Math.cos(a)).normalize(), t = V(0, Math.cos(a), -Math.sin(a)); if (t.z > 0) t.z *= -1; const h = up * (edge ? .62 : 1) * (s === .4 ? 1.12 : 1), L = back * (edge ? .75 : 1), w = (i % 2 ? 1 : -1) * .024;
      lk([p, p.clone().addScaledVector(n, h * .55).addScaledVector(t, L * .10).add(V(w, 0, 0)), p.clone().addScaledVector(n, h * .80).addScaledVector(t, L * .45).add(V(-w, .016, 0)), p.clone().addScaledVector(n, h * .80).addScaledVector(t, L * .72).add(V(w * .8, -.012, 0)), p.clone().addScaledVector(n, h * 1.12).addScaledVector(t, L).add(V(w * 1.5, .008, 0))], edge ? .036 : .046); } });
    // the hooks over the brow
    for (const [x, h] of [[-.050, .060], [-.014, .100], [.026, .120], [.050, .075]]) lk([V(x * .8, 1.772, .070), V(x, 1.775 + h * .8, .086), V(x + .022, 1.772 + h * 1.2, .118), V(x - .004, 1.768 + h * 1.05, .158), V(x + .006, 1.738 + h * .66, .166)], .036);
    // the zig-zag shaved into his right side, and the stud in each ear
    const zz = [[.056, 1.706], [.018, 1.724], [.012, 1.690], [-.036, 1.710]];
    for (let i = 0; i < zz.length - 1; i++) { const [z0, y0] = zz[i], [z1, y1] = zz[i + 1], l = Math.hypot(z1 - z0, y1 - y0), x = -.1150; b.geo(new THREE.BoxGeometry(.004, .0085, l + .008), 'head', skin, 1, T(x, (y0 + y1) / 2, (z0 + z1) / 2, -Math.atan2(y1 - y0, z1 - z0))); }
    both(s => { b.geo(new THREE.CylinderGeometry(.0115, .0115, .010, 18), 'head', '#e8e6ee', 4, T(s * .112, 1.622, -.004, 0, 0, Math.PI / 2)); b.geo(new THREE.CylinderGeometry(.0050, .0050, .012, 12), 'head', '#8d8a96', 4, T(s * .113, 1.622, -.004, 0, 0, Math.PI / 2)); });
  });
  // street fighter: red wraps, a chain, a sweat band high on the arm
  { const D = dress(b, A); D.bracer('#c8202c', '#eeeae0', { from: .62, to: .96, at: [.9] }); D.pendant('#c8ccd8', '#c8ccd8', { shape: 'tag', y: 1.28, off: .022 }); D.armband('#17151c', { side: 'L', at: .5, trim: '#c8202c' }); }
  return { id: 'kaiser', A, b, scale: .985, lift: .06, sho: sx + .01, weapon: null, face: { skin, blush: '#9a4a3a', lash: '#140b0a', brow: '#1c0f0c', eye: { col: '#d8222a', dark: '#6a0a10', light: '#ff7a62', line: '#2a0406' }, iris: .78 }, cloth: [] };
};
