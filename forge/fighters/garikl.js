import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, skull, hairFit, cap, HC, rolled } from '../kit/tailor.js';
import { hunter } from '../kit/hunter.js'; import { lay, strandlock, shell } from '../kit/hair.js';
import { dress } from '../kit/dress.js';
import { stud } from '../kit/l2a.js';
// Garikl (211), the ally met on the way to Vanagard: a broad man in a charcoal three-piece suit, white shirt, wine tie, a dark felt hat with a
// brown band, short black hair and a trimmed beard, a scar through one brow. He fights with the brace on his left forearm: leather and steel
// plates strapped over the sleeve. His own face; nothing of anyone's likeness.
export default () => {
  const A = avatar({ ...ADULT, build: .7, headK: .93, neckK: 1.24, wide: .056, jaw: [.010, 1.08], browS: .14, browY: -.006, browH: 2.2, slant: .08, lid: .72, eye: [1.04, .90], nose: [.006, .010] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#b89280', hair = '#1c1514', hair2 = '#3a2c28', white = '#e9e6e0', wine = '#6e1c28', C = { coat: '#2b2c33', edge: '#34353e', vest: '#24252c', legs: '#27282e', boot: '#17120f', sole: '#0a0807', lining: '#1c1a1f', button: '#14131a' };
  skull(b, A, hair, skin);
  const open = prof([.84, .050], [.98, .022], [1.08, .014], [1.16, .030], [1.28, .060], [1.38, .078], [1.5, .074]), suit = hunter(b, A, C, skin, { seed: 31, suit: 1, cuff: white, sleeve: 'long', hem: .855, open, collar: 'flat', gap: 34, lapel: { y0: 1.075, y1: 1.335, w: .088 }, buttons: 1, skirt: null }), { sheet, grid, on } = suit;
  both(s => sheet(grid(8, 6, (i, j) => { const a = lerp(150, 8, i) * DEG, R = lerp(.082, .100, j), k = smooth(.55, 1, i); return V(s * (Math.sin(a) * R + .020 * k * j), ny + .044 - .046 * j - .028 * smooth(.4, 1, i) - .046 * k * j, Math.cos(a) * R * .96 + .012 + .018 * k * j); }), white, { th: .006 }));
  sheet(grid(5, 6, (i, j) => { const w = lerp(.022, .016, i); return on(lerp(-w, w, j), 1.428 - .046 * i, .017 + .008 * Math.sin(Math.PI * j)); }), wine, { th: .012 });
  sheet(grid(16, 6, (i, j) => { const w = lerp(.015, .034, smooth(0, .75, i)) * (i > .93 ? (1 - i) * 14 + .05 : 1); return on(lerp(-w, w, j), 1.384 - .26 * i, .010 + .007 * Math.sin(Math.PI * j)); }), wine, { th: .007 });
  for (let i = 0; i < 9; i++) { const y = 1.37 - i * .027, p = on((i % 2 ? .010 : -.008), y, .020); b.geo(new THREE.SphereGeometry(.0042, 6, 4), 'chest', '#b8884a', 5, T(p.x, p.y, p.z)); }
  sheet(grid(2, 6, (i, j) => on(.122 - .050 * j, 1.296 - .006 * i + .012 * (1 - i) * abs(Math.sin(j * 6)), .010)), white, { th: .004 });
  // the brace: a leather sleeve over the left forearm, three steel lames on top, straps with buckles, a guard over the back of the hand
  { const s = 1, h = J.haL, e = abs(J.foL.x), steel = '#4e515a', steel2 = '#31333b', leather = '#4a2c1a', leather2 = '#2c1a10';
    rolled(b, 'fwL', e + .045, wx - .022, h, s, [[0, .056], [.1, .068], [.55, .063], [.9, .052], [1, .048]], leather, 28, 5);
    for (let i = 0; i < 3; i++) { const x0 = e + .065 + i * .058, r = .074 - i * .006; const g = new THREE.CylinderGeometry(r - .004, r, .066, 20, 1, true, -1.15, 2.3).rotateZ(-Math.PI / 2); b.geo(g, 'fwL', steel, 4, T(x0 + .030, h.y, h.z)); for (const x of [x0, x0 + .062]) b.geo(new THREE.TorusGeometry(r - .001, .0046, 5, 20, 2.3).rotateY(Math.PI / 2).rotateX(-1.15 - Math.PI / 2), 'fwL', steel2, 4, T(x, h.y, h.z)); for (const a of [-.95, .95]) stud(b, 'fwL', [x0 + .032, h.y + Math.cos(a) * r * .99, h.z + Math.sin(a) * r * .99], [0, Math.cos(a), Math.sin(a)], steel2, .006, .012); }
    for (const x of [e + .075, wx - .050]) { b.geo(new THREE.TorusGeometry(.069 - (x > e + .2 ? .013 : 0), .0075, 6, 28).rotateY(Math.PI / 2), 'fwL', leather2, 5, T(x, h.y, h.z)); b.geo(new THREE.BoxGeometry(.024, .010, .028), 'fwL', '#b59a5a', 4, T(x, h.y - .068 + (x > e + .2 ? .013 : 0), h.z)); }
    b.geo(new THREE.SphereGeometry(.040, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5), 'haL', steel, 4, T(h.x + .045, h.y + .012, h.z, 0, 0, 0, [1.25, .55, 1]));
  }
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.045, brow: .84, side: -.05, nape: -.60 });
    for (let i = 0; i < 22; i++) { const a = lerp(1.15, 5.13, i / 21), S = Math.sin(a), C_ = Math.cos(a); strandlock(b, hair, hair2, [V(S * .100, 1.735, C_ * .104), V(S * .124, 1.695, C_ * .128), V(S * .122, 1.645, C_ * .124), V(S * .108, 1.61 + .015 * (i % 2), C_ * .106 - .004)], .014, { th: .3, seg: 9 }); }
    for (const s of [1, -1]) strandlock(b, hair, hair2, [V(s * .100, 1.66, .060), V(s * .108, 1.62, .075), V(s * .100, 1.585, .080), V(s * .090, 1.56, .082)], .009, { th: .35, seg: 8 });
    // the trimmed beard and moustache
    for (const s of [1, -1]) strandlock(b, hair, hair2, [V(s * .002, 1.577, .135), V(s * .020, 1.576, .136), V(s * .036, 1.564, .132), V(s * .046, 1.545, .122)], .0055, { th: .45, seg: 9 });
    for (let i = 0; i < 25; i++) { const q = i / 24 * 2 - 1, x = q * .080, z = .126 - q * q * .064, y = 1.530 + q * q * .068; strandlock(b, hair, hair2, [V(x, y + .012, z - .022), V(x * 1.02, y - .008, z - .010), V(x * .98, y - .024, z - .014), V(x * .92, y - .034, z - .026)], .0105, { th: .45, seg: 7 }); }
    // the hat: a short brim snapped down in front, a tapered crown with a centre crease and two pinches
    const H = V(HC[0], 1.738, -.006), tilt = .10, put = (x, y, z) => { const c = Math.cos(tilt), q = Math.sin(tilt); return V(H.x + x, H.y + y * c - z * q, H.z + z * c + y * q); }, ring = (R, y, f = () => 0, N = 48) => Array.from({ length: N + 1 }, (_, k) => { const a = k / N * Math.PI * 2, sx_ = Math.sin(a), cz = Math.cos(a); return put(sx_ * R * .97, y + f(sx_, cz), cz * R * 1.08); });
    const curl = k => (sx_, cz) => k * (.018 * sx_ * sx_ - .018 * max(0, cz) ** 2 + .012 * max(0, -cz)), brim = [ring(.180, .000, curl(1)), ring(.168, -.001, curl(.75)), ring(.148, .000, curl(.35)), ring(.128, .008)];
    const dent = k => (sx_, cz) => -k * (.030 * Math.exp(-((sx_ / .40) ** 2)) + .018 * Math.exp(-(((abs(sx_) - .72) / .28) ** 2)) * max(0, cz)), crown = [ring(.127, .006), ring(.125, .032), ring(.119, .064), ring(.108, .092, dent(.25)), ring(.088, .106, dent(.8)), ring(.050, .106, dent(1)), ring(.001, .104, dent(1.1))];
    const skinIt = (rows, c, flip) => { const P = [], I = [], n = rows[0].length; rows.forEach(r => r.forEach(p => P.push(p.x, p.y, p.z))); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, q = a + n; flip ? I.push(a, q, a + 1, a + 1, q, q + 1) : I.push(a, a + 1, q, a + 1, q + 1, q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); b.geo(g, 'head', c, 5); };
    const under = brim.map(r => r.map(p => p.clone().add(V(0, -.006, 0)))), felt = '#1f1c22'; skinIt(brim, felt); skinIt(under, '#141216', 1); skinIt([under[0], brim[0]], felt); skinIt(crown, felt); skinIt([ring(.1290, .009), ring(.1268, .028), ring(.1250, .042)], '#5a3a26');
  });
  { const D = dress(b, A); for (let i = 0; i <= 12; i++) { const x = lerp(.01, .10, i / 12), y = 1.10 - .034 * Math.sin(i / 12 * Math.PI); b.geo(new THREE.SphereGeometry(.0048, 7, 5), 'spine', '#b8884a', 4, T(x, y, D.surf(x, y) + .048)); } }
  const scar = g => { g.save(); g.lineCap = 'round'; g.strokeStyle = '#8a4a3a'; g.globalAlpha = .9; g.lineWidth = 8; g.beginPath(); g.moveTo(668, 390); g.lineTo(640, 468); g.stroke(); g.beginPath(); g.moveTo(636, 610); g.lineTo(626, 648); g.stroke(); g.restore(); };
  // a wool suit: flat cloth, without the painted leather of the heroes' coats
  { const a = b.a; for (let i = 0; i < a.mat.length; i++) if (a.mat[i] >= 17 && a.mat[i] <= 20) a.mat[i] = 5; for (const s of b.sew) s.sim.mat = 5; }
  return { id: 'garikl', A, b, scale: 1.045, lift: .05, sho: sx + .01, legScale: 1.2, weapon: null, face: { skin, blush: '#a96a55', lash: '#120d0e', brow: '#1c1514', eye: { col: '#6e5030', dark: '#241408', light: '#c8a268' }, iris: .70, mouth: 'flat', marks: scar }, cloth: suit.cloth };
};
