import { THREE, Builder, prof, V, rng, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, waist, boots, hairFit, skull, trousers, near, legA } from '../kit/tailor.js';
import { printer } from '../kit/suit.js'; import { shell } from '../kit/hair.js';
import { stubble, wraps } from '../kit/norte.js';
// Dankiban: a boxer of the academy, long dead, come back an Oni. A heavy bare torso gone the colour of ash, dark veins, a shaved head, eyes like coals. Torn bandages, ragged trunks over the knee,
// ring boots, and four iron plates bolted into his back: the chains that leave them are src/characters/tentacles.js.
export default () => {
  const A = avatar({ ...ADULT, build: 1.85, headK: .90, wide: .080, neckK: 1.52, armL: 1.12, hand: 1.24, footK: 1.08, jaw: [.008, 1.14], browS: .62, browY: -.014, browH: 2.0, slant: .24, eye: [1.04, .80], arm: prof([0, 1.70], [.24, 1.74], [.45, 1.36], [.57, 1.62], [.72, 1.44], [.88, 1.16], [1, 1.16]), leg: prof([0, 1.32], [.3, 1.30], [.5, 1.02], [.68, 1.22], [1, 1.0]), X: prof([1.0, 1.02], [1.15, 1.10], [1.32, 1.50], [1.5, 1.28]), Z: prof([1.0, 1.06], [1.15, 1.02], [1.32, 1.32], [1.5, 1.14]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#6f767c', stub = '#4a4446', vein = '#3c2a3a', wrap = '#cfc4ae', dirt = '#8c7e68', trunks = '#3a1d1e', hem = '#1c1012', boot = '#201a1c', iron = '#3c3942', rust = '#6a4a3a';
  skull(b, A, stub, skin, .075);
  // the bare trunk and arms; old wounds and dark veins crawl out from the plates
  b.mesh(body.clip((x, y) => min(y - .955, wx - .02 - abs(x), abs(x) < .12 ? ny + .01 - y : 1)), { color: skin, mat: 1 }); // the neck limit holds at the neck only: his shoulders rise above it
  const P = printer(b, body.compact(), J); // compact: the loose points of the mould are NaN and would blind the ray that lays the veins
  both(s => { const K = P.claw; K('trunk', s, [1.33, 150], [1.20, 66], .0046, vein, { off: .0022 }); K('trunk', s, [1.30, 140], [1.36, 70], .0036, vein, { off: .0022 }); K('trunk', s, [1.25, 160], [1.08, 112], .0042, vein, { off: .0022 }); K('trunk', s, [1.22, 104], [1.12, 58], .0030, vein, { off: .0022 }); K('arm', s, [sx + .02, 70], [sx + .14, 20], .0036, vein, { off: .0022 }); K('arm', s, [sx + .10, 40], [sx + .21, 95], .0026, vein, { off: .0022 }); });
  // bandages: round the ribs, one across the chest and over the left shoulder, the right upper arm; each with torn ends
  const cw = new THREE.Color(wrap), cd = new THREE.Color(dirt), weave = (p, q) => (x, y, z, c) => c.copy(((p(x, y, z) % 1) + 1) % 1 < .18 || Math.sin(x * 41 + z * 57 + y * 23) > .86 ? cd : cw);
  b.mesh(body.clip((x, y) => min(y - 1.05 - .012 * Math.sin(x * 40), 1.185 + .016 * Math.sin(x * 23 + 2) - y, .3 - abs(x))).loop().push(() => .0055), { color: wrap, th: .004, mat: 6, colorFn: weave((x, y) => y * 34 + x * 3) });
  b.mesh(body.clip((x, y) => min(.034 - abs((y - 1.305) - x * .95) * .72, ny - .002 - y, y - 1.15, .24 - abs(x))).loop().push(() => .0085), { color: wrap, th: .004, mat: 6, colorFn: weave((x, y) => (x * .95 + y) * 30) });
  b.mesh(body.clip((x, y) => min(-x - (sx + .075), sx + .165 + .008 * Math.sin(y * 90) - (-x), y - 1.2)).loop().push(() => .005), { color: wrap, th: .004, mat: 6, colorFn: weave(x => x * 46) });
  wraps(b, A, wrap, dirt, { from: .28, off: .006 });
  for (const [x, y, z, l, bone, rz] of [[-.10, 1.055, .128, .16, 'spine', .15], [.13, 1.06, -.10, .12, 'spine', -.2], [-.31, 1.37, .03, .11, 'upR', -.3], [.30, 1.24, .05, .09, 'foL', .2]]) b.geo(new THREE.BoxGeometry(.030, l, .004, 1, 4, 1).translate(0, -l / 2, 0), bone, wrap, 6, T(x, y, z, 0, 0, rz));
  // the four plates: a riveted iron ring with a stub of chain socket, and the flesh gone dark around each
  for (const [x, y, z, n] of [[.115, 1.375, -.150, 'chest'], [-.115, 1.375, -.150, 'chest'], [.095, 1.205, -.142, 'mid'], [-.095, 1.205, -.142, 'mid']]) {
    const back = T(x, y, z - .012, Math.PI / 2, 0, 0); b.geo(new THREE.CylinderGeometry(.052, .060, .030, 8), n, iron, 4, back.clone()); b.geo(new THREE.TorusGeometry(.064, .013, 6, 20), n, '#2a1c24', 5, T(x, y, z + .006)); b.geo(new THREE.TorusGeometry(.030, .013, 8, 18), n, rust, 4, T(x, y, z - .040)); b.geo(new THREE.CylinderGeometry(.020, .020, .012, 12), n, '#ff5a2a', 7, T(x, y, z - .030, Math.PI / 2));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.geo(new THREE.SphereGeometry(.0075, 8, 6), n, '#77747e', 4, T(x + Math.cos(a) * .044, y + Math.sin(a) * .044, z - .028)); }
  }
  // ragged trunks to over the knee, a wide old championship belt gone to rust
  b.mesh(trousers(A, { top: 1.0, bot: .50, k: prof([.50, .030], [.62, .032], [.80, .030], [.92, .018], [1.0, .012]) }).clip((x, y) => y - .535 - .035 * abs(Math.sin(legA(x, abs(x)) * 7 + x * 90))), { color: trunks, inner: hem, th: .005, sim: { grow: (x, y) => .014 + .030 * near(y, .62, .2), pin: (x, y) => max(smooth(.90, .96, y), .12), drop: .2 } });
  b.mesh(waist(A, .945, 1.015, .042), { color: '#241c1e', th: .012, mat: 5 }); b.geo(new THREE.CylinderGeometry(.062, .062, .016, 8), 'hips', rust, 4, T(0, .978, .162, Math.PI / 2, Math.PI / 8, 0, [1.3, 1, .85])); b.geo(new THREE.CylinderGeometry(.030, .030, .020, 8), 'hips', '#4a3a30', 4, T(0, .978, .166, Math.PI / 2));
  // shins wrapped, ring boots laced high
  b.mesh(body.clip((x, y) => min(.60 - y, y - .26, .3 - abs(x))).push(() => .001), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(.47 + .02 * Math.sin(x * 70) - y, y - .28)).loop().push(() => .006), { color: wrap, th: .003, mat: 6, colorFn: weave((x, y) => y * 30 + x * 6) });
  boots(b, A, { color: boot, sole: '#0b090a', top: .33, off: .014, cuff: '#3a1d1e' });
  both(s => { for (let i = 0; i < 5; i++) b.geo(new THREE.BoxGeometry(.046, .006, .010), s > 0 ? 'shL' : 'shR', wrap, 5, T(s * .098, .30 - i * .034, .050 - i * .0008, 0, 0, i % 2 ? .25 : -.25)); });
  hairFit(b, A.fm.k, () => { shell(b, stub, { k: 1.005, brow: .66, side: -.04, nape: -.62 }); });
  const marks = g => { stubble('#3a3036', { a: .5 })(g); g.save(); g.strokeStyle = vein; g.lineCap = 'round'; g.globalAlpha = .8; for (const s of [1, -1]) { const X = x => 512 + s * x; for (const [p, w] of [[[[150, 640], [196, 700], [186, 790], [224, 850]], 7], [[[196, 700], [250, 712], [280, 760]], 4], [[[214, 470], [262, 420], [262, 340]], 6], [[[262, 420], [306, 436], [330, 400]], 3]]) { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(X(x), y) : g.moveTo(X(x), y)); g.stroke(); } } g.restore(); };
  return { id: 'dankiban', A, b, scale: 1.10, lift: .07, sho: sx + .012, weapon: null, face: { skin, blush: '#6a5a66', lash: '#140c10', brow: '#2a2228', sclera: '#2a1a1e', scleraShade: '#140a0e', eye: { col: '#ff6a2a', dark: '#8a1408', light: '#ffd070', line: '#2a0404' }, iris: .58, hatch: 1, bags: 1, marks }, cloth: [] };
};
