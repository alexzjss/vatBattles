import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, T, lerp, avatar, YOUNG, smooth, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart, bladeGeo, pieceGeo, WEAPONS } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
// Musashi Museigen: pale unkempt hair, a dark mark over his left eye, a high collar, no memory. His sword has no scabbard: long, black-spined, with an amber edge and thorns.
WEAPONS.museigen = () => ({ y0: .16, y1: 1.14, geo: pieceGeo([
  [bladeGeo(.05, 1.14, .020, .11, .12, .8), '#1b161a', 5], [bladeGeo(.07, 1.12, .009, .11, .12, 1), '#ffab2e', 7, T(0, 0, .0135, 0, 0, 0, [1.25, 1, 1])],
  ...[.12, .17, .23, .31, .46, .63, .82, .98].map((y, i) => { const u = (y - .05) / 1.09; return [new THREE.ConeGeometry(.0065, .075 - i * .005, 4), '#1b161a', 5, T(0, y, -.11 * u * u - .030, -2.35)]; }),
  [new THREE.TorusGeometry(.040, .010, 6, 18), '#1b161a', 5, T(0, .055, 0, 0, Math.PI / 2, 0, [1, .8, 1])], [new THREE.SphereGeometry(.014, 10, 8), '#ffd060', 7, T(0, .055, 0)], ...[-1, 1].map(s => [new THREE.ConeGeometry(.010, .08, 4), '#1b161a', 5, T(0, .095, s * .050, s * .45)]),
  [new THREE.CylinderGeometry(.0165, .0150, .30, 8), '#161014', 0, T(0, -.10, 0, 0, 0, 0, [1, 1, 1.25])], ...[0, 1, 2, 3, 4, 5].map(i => [new THREE.TorusGeometry(.0170, .0032, 5, 8), '#c96a1c', 0, T(0, -.22 + i * .048, 0, Math.PI / 2 + .35)]), [new THREE.ConeGeometry(.018, .06, 5), '#1b161a', 5, T(0, -.278, 0, Math.PI)]]) });
/** the dark wound over his left eye: a ragged stain with two cracks down the cheek */
const mark = g => { let sd = 9; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#3b1f2a'; g.globalAlpha = .78; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, R = 1 + (r() - .5) * .5; g[i ? 'lineTo' : 'moveTo'](668 + Math.cos(a) * 128 * R, 548 + Math.sin(a) * 100 * R); } g.closePath(); g.moveTo(730, 556); g.ellipse(668, 556, 66, 40, 0, 0, 6.2832, true); g.fill('evenodd');
  g.strokeStyle = '#1e0f18'; g.globalAlpha = .9; for (const [w, p] of [[9, [[650, 610], [672, 660], [654, 700], [668, 752]]], [6, [[716, 600], [742, 646], [736, 690]]], [6, [[690, 470], [724, 420], [716, 380]]]]) { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); } g.restore(); };
export default () => {
  const A = avatar({ ...YOUNG, build: .7, headK: 1.0, wide: .024, slant: .10, browS: .12, eye: [1.12, 1.02], lid: .70 }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#f0d2bd', hair = '#d9d2c2', sheen = '#f4efe2', root = '#a89e8c', coat = '#2c3140', inner = '#171a24', legs = '#24232c', boot = '#1c181c';
  skull(b, A, root, skin); b.mesh(skinPart(A, armF(wx - .06)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(y - .90, wx - .040 - abs(x), abs(x) < .15 ? ny + .004 - y : 1))._relax(8).push((x, y) => .018 + .010 * smooth(1.10, .93, y)), { color: coat, inner, th: .007, mat: 0, sim: { grow: (x, y) => .012 + .030 * smooth(1.1, .9, y), pin: (x, y) => max(smooth(1.37, 1.43, y) * (abs(x) < sx + .03), .30, smooth(wx - .08, wx - .05, abs(x))), soft: (x, y) => .35 * smooth(1.1, .92, y), drop: .28 } });
  collar(b, 'neck', coat, t => { const a = (180 - 158 * t) * Math.PI / 180, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .082, ny - .030, C * .078 + .008], [S * (.092 + .012 * f), ny + .070 - .022 * f * f, C * .090 + .012]]; }, 34, .008, 0);
  b.mesh(trousers(A, { top: .975, bot: .25, k: prof([.25, .014], [.34, .030], [.55, .028], [.8, .020], [1.0, .010]) }), { color: legs, th: .005, sim: { grow: (x, y) => .010 + .035 * near(y, .42, .12), pin: (x, y) => max(smooth(.89, .94, y), smooth(.285, .265, y), .12), drop: .25 } });
  b.mesh(waist(A, .945, .995, .040), { color: '#6a5a48', th: .012, mat: 5 }); boots(b, A, { color: boot, sole: '#0b090b', top: .32, off: .014, cuff: '#2c262a' });
  hairFit(b, A.fm.k, () => {
    shell(b, root, { k: 1.07, side: -.05 });
    flames(b, hair, sheen, [
      { el: -20, az: [100, 260], n: 8, L: .13, w: .042, rise: .30, dir: [0, -.9, -.2], curl: [0, .4, -.3] },
      { el: 6, az: [74, 286], n: 11, L: .16, w: .048, rise: .55, dir: [.1, -.6, -.4], curl: [0, .6, -.1] },
      { el: 34, az: [54, 306], n: 11, L: .16, w: .050, rise: .65, dir: [.3, -.3, -.3], curl: [0, .5, 0] },
      { el: 60, az: [-150, 150], n: 11, L: .15, w: .050, rise: .65, dir: [.4, -.1, -.1], curl: [0, -.3, .2], fan: 1.3 },
      { el: 82, az: [-130, 130], n: 6, L: .13, w: .046, rise: .75, dir: [.4, .2, -.2], curl: [0, -.2, -.1], fan: 1.2 },
    ], { seed: 47 });
    drape(b, hair, sheen, [[-84, 36, -.130, 1.570, .030, .022, 0, .020], [84, 36, .132, 1.575, .030, .022, 0, -.020], [-56, 50, -.102, 1.628, .034, .034, -.01, .020], [-28, 60, -.064, 1.644, .036, .046, .02, .016], [0, 64, -.030, 1.664, .038, .050, .02, .014], [26, 62, .030, 1.670, .034, .048, .03, .014], [52, 52, .100, 1.640, .034, .034, .01, -.020]]);
  });
  // no memory, only what he kept: wrapped forearms, a bead string, a rope belt with a small gourd
  { const D = dress(b, A); D.bracer('#b8b0a0', '#4a3a30', { side: 'R', from: .30, to: .95, at: [.15, .5, .85] }); D.belt('#8a6a3a', { y: .99, h: .022, off: .050 }); D.belt('#8a6a3a', { y: .955, h: .022, off: .052 }); D.pouch('#a8742c', '#5a3a1c', { x: .13, w: .055, h: .09, y: .89 }); D.pendant('#2a2018', '#d8902c', { shape: 'tooth', y: 1.28 }); D.shin(null, '#8a7a5a', { y0: .14, y1: .30, off: .016, at: [.2, .8] }); }
  return { id: 'musashi', A, b, scale: .95, lift: .03, sho: sx + .01, weapon: 'museigen', face: { skin, blush: '#dca08c', lash: '#4a4038', brow: '#8d8272', eye: { col: '#b98a3a', dark: '#5a3a12', light: '#ffe0a0' }, iris: .85, sheet: 1, mouthW: 48, marks: mark }, cloth: [] };
};
