import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, ADULT, min, max, abs, skull, hairFit, cap } from '../kit/tailor.js';
import { hunter } from '../kit/hunter.js'; import { flames, drape, shell } from '../kit/hair.js';
// Sirius: a young man, golden hair swept up like a flame, a deep blue suit with a white shirt and a black tie, white gloves. No weapon: he burns what he looks at.
// fallen: the same man once he is redeemed (fighters/siriusfree, only seen at the end of the battle). The gold has gone out of his hair, and one black tear runs down his cheek.
export const sirius = fallen => {
  const A = avatar({ ...ADULT, build: .80, headK: .93, neckK: 1.12, wide: .044, armL: 1.14, jaw: [.010, .94], browS: .40, browY: -.002, browH: 2.0, slant: .10, eye: [1.18, 1.14], X: prof([1.0, 1.02], [1.15, 1.08], [1.32, 1.30], [1.5, 1.14]) }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#f0c9aa', white = '#f4f2ee', blue = '#1a367a', ink = '#0d1020', gold = '#e6b453';
  const hair = fallen ? '#1a1722' : '#e2ab38', tip = fallen ? '#35313f' : '#ffe18a', deep = fallen ? '#0e0c14' : '#a86f1a';
  const C = { coat: blue, edge: '#24499a', vest: '#112254', legs: '#172f68', boot: '#10131f', sole: '#07070a', lining: '#0e1f4a', button: gold };
  skull(b, A, deep, skin, .078);
  const open = prof([.84, .034], [.98, .012], [1.08, .012], [1.16, .032], [1.28, .062], [1.38, .080], [1.5, .076]), suit = hunter(b, A, C, skin, { seed: 9, suit: 1, cuff: white, sleeve: 'long', hem: .860, open, collar: 'flat', gap: 36, lapel: { y0: 1.075, y1: 1.355, w: .082 }, buttons: 0, skirt: null }), { on, sheet, grid } = suit;
  both(s => sheet(grid(8, 6, (i, j) => { const a = lerp(150, 8, i) * DEG, R = lerp(.080, .096, j), k = smooth(.55, 1, i); return V(s * (Math.sin(a) * R + .026 * k * j), ny + .040 - .048 * j - .028 * smooth(.4, 1, i) - .055 * k * j, Math.cos(a) * R * .96 + .010 + .018 * k * j); }), white, { th: .006 }));
  sheet(grid(5, 6, (i, j) => { const w = lerp(.019, .014, i); return on(lerp(-w, w, j), 1.430 - .044 * i, .018 + .008 * Math.sin(Math.PI * j)); }), ink, { th: .012 });
  sheet(grid(16, 6, (i, j) => { const w = lerp(.013, .034, smooth(0, .75, i)); return on(lerp(-w, w, j), 1.388 - .26 * i, .010 + .007 * Math.sin(Math.PI * j)); }), ink, { th: .007 });
  // gold: a clip on the tie, a bar on the breast pocket, two buttons
  b.geo(new THREE.BoxGeometry(.050, .010, .008), 'chest', gold, 4, T(0, 1.265, on(0, 1.265, .026).z));
  sheet(grid(2, 6, (i, j) => on(.058 + .052 * j, 1.300 + .006 * j - .012 * i, .011)), white, { th: .004 });
  for (const y of [1.015, .945]) suit.button(on(.022, y, .012), suit.fwd(.02), .0092);
  both(s => b.mesh(body.clip((x, y) => min(s * x - (wx - .030), y - 1.2)).push(() => .0045), { color: white, th: .004, mat: 5 }));
  hairFit(b, A.fm.k, () => {
    cap(b, deep, 1.748); shell(b, deep, { k: 1.05 });
    const up = [0, 1, -.45], back = [0, .55, -.85];
    flames(b, hair, tip, [
      { el: -24, az: [120, 240], n: 5, L: .09, w: .032, rise: .25, dir: [0, -.8, -.4], curl: [0, .3, -.2] },
      { el: 2, az: [86, 274], n: 8, L: .12, w: .038, rise: .5, dir: back, curl: [0, .3, -.1] },
      { el: 26, az: [62, 298], n: 9, L: .16, w: .044, rise: .75, dir: back, curl: [0, .45, 0], fan: 1.3 },
      { el: 48, az: [30, 330], n: 9, L: .19, w: .046, rise: .9, dir: up, curl: [0, .35, -.1], fan: 1.5 },
      { el: 72, az: [-90, 90], n: 6, L: .22, w: .046, rise: 1, dir: up, curl: [0, .3, -.3], fan: 1.0 },
    ], { seed: 23 });
    drape(b, hair, tip, [[-78, 42, -.130, 1.612, .022, .012], [-52, 56, -.094, 1.652, .028, .018, 0, -.006], [-22, 68, -.048, 1.676, .030, .024, -.012, .006], [14, 70, .018, 1.668, .032, .03, .012, .01], [44, 58, .080, 1.660, .028, .02, .008, .008], [76, 42, .128, 1.612, .022, .012]]);
  });
  const face = { skin, blush: fallen ? '#d9a48c' : '#e09c84', lash: '#1a1216', brow: fallen ? '#1b1722' : '#a8721c', eye: fallen ? { col: '#5b6c86', dark: '#1b2436', light: '#b8c6dc', line: '#0a0e18' } : { col: '#e0a020', dark: '#7a3a08', light: '#ffe28a', line: '#3a1a04' }, iris: .78, hatch: fallen ? 1 : 0 };
  // the tear: black as ink, from the corner of the eye down to the jaw
  if (fallen) face.marks = g => { g.globalAlpha = 1; g.fillStyle = '#08060c'; g.beginPath(); g.moveTo(668, 516); g.quadraticCurveTo(690, 520, 688, 556); g.quadraticCurveTo(680, 640, 692, 720); g.quadraticCurveTo(702, 748, 682, 756); g.quadraticCurveTo(660, 752, 668, 722); g.quadraticCurveTo(674, 640, 664, 556); g.closePath(); g.fill(); };
  return { id: fallen ? 'siriusfree' : 'sirius', A, b, scale: 1.03, lift: .075, sho: sx + .01, weapon: null, face, cloth: suit.cloth, folds: suit.folds };
};
export default () => sirius(0);
