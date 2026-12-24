import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, lerp, DEG, smooth, T, avatar, YOUNG, min, max, abs, waist, collar, boots, hairFit, trousers, near, skull, armF, skinPart } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
// Martie: the boy inside the Beast of Kansas. An original face, a red top with a white polo collar, grey trousers, brown shoes and a great deal of dark hair (the last scene turns it yellow at run time: combat/within.js).
export default () => {
  const A = avatar({ ...YOUNG, build: .42, headK: 1.16, neckK: .9, armL: 1.06, hand: .94, footK: .9, wide: .012, slant: .0, browS: .02, browY: .006, eye: [1.20, 1.38], jaw: [-.006, 1.05] }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body }), skin = '#ecc3a2', hair = '#17131a', sheen = '#2e2a3c', red = '#b0262c', white = '#e9e4da', grey = '#6d6c74', boot = '#5a3620';
  skull(b, A, hair, skin, .092); b.mesh(skinPart(A, armF(wx - .045)), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y, z) => min(y - .935, ny - .004 - y + (abs(x) > .1 ? .06 : 0), wx - .030 - abs(x))).push((x, y) => .016 + .008 * smooth(1.12, .96, y)), { color: red, inner: '#5c1418', th: .006, mat: 0, sim: { grow: (x, y) => .014 + .022 * smooth(1.1, .92, y), pin: (x, y) => max(smooth(1.37, 1.43, y) * (abs(x) < sx + .03), .28, smooth(wx - .07, wx - .04, abs(x))), soft: (x, y) => .4 * smooth(1.1, .93, y), drop: .25 } });
  collar(b, 'chest', white, t => { const a = (180 - 160 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = abs(t); return [[S * .066, ny - .006 - .020 * f ** 3, C * .064 + .008], [S * .108, ny - .004 - .052 * f ** 2, C * .100 + .022]]; }, 30, .007, 0);
  for (const y of [ny - .055, ny - .092]) { const g = new THREE.SphereGeometry(.0085, 8, 6); b.geo(g, 'chest', white, 5, T(0, y, .128)); }
  b.mesh(trousers(A, { top: .975, bot: .085, k: prof([.08, .022], [.2, .022], [.5, .022], [.8, .020], [1.0, .010]) }), { color: grey, th: .005, sim: { grow: (x, y) => .006 + .02 * near(y, .14, .08), pin: (x, y) => max(smooth(.89, .94, y), .18), soft: (x, y) => .2 * smooth(.45, .15, y), drop: .15 } });
  b.mesh(waist(A, .935, .975, .030), { color: '#3b2a22', th: .010, mat: 5 }); boots(b, A, { color: boot, sole: '#241610', top: .14, off: .011, low: 1 });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.07 });
    flames(b, hair, sheen, [
      { el: -18, az: [100, 260], n: 7, L: .12, w: .048, rise: .25, dir: [0, -.9, -.2], curl: [0, .5, -.2] },
      { el: 8, az: [76, 284], n: 10, L: .15, w: .056, rise: .55, dir: [0, -.6, -.3], curl: [0, .8, 0] },
      { el: 34, az: [54, 306], n: 10, L: .16, w: .060, rise: .75, dir: [0, -.2, -.3], curl: [0, .7, .1] },
      { el: 58, az: [-150, 150], n: 10, L: .16, w: .060, rise: .8, dir: [0, .2, -.2], curl: [0, -.2, .2], fan: 1.3 },
      { el: 80, az: [-130, 130], n: 6, L: .14, w: .058, rise: .85, dir: [0, .4, -.4], curl: [0, -.1, -.2], fan: 1.2 },
    ], { seed: 21 });
    drape(b, hair, sheen, [[-84, 36, -.130, 1.590, .034, .025, 0, .012], [84, 36, .130, 1.590, .034, .025, 0, -.012], [-58, 50, -.102, 1.640, .040, .035, 0, .014], [58, 50, .100, 1.645, .040, .035, 0, -.014], [-30, 60, -.060, 1.664, .046, .045, -.01, .016], [4, 64, -.012, 1.668, .048, .05, .02, .016], [32, 60, .056, 1.662, .044, .045, .02, .015]]);
  });
  // a boy: a bracelet, a satchel strap, a key on a string
  { const D = dress(b, A); D.strap('#5a4434', { dir: -1, off: .030 }); D.pouch('#6a4a34', '#4a3022', { x: -.15, w: .09, y: .92, off: .06 }); D.pendant('#3a2c26', '#c9a24a', { shape: 'ring', y: 1.30, r: .018 }); D.beads('#c8202c', '#eeeae0', { side: 'R', size: .007, r: .030, n: 16 }); }
  return { id: 'martie', A, b, scale: .80, lift: 0, sho: sx + .01, weapon: null, face: { skin, blush: '#dc9a86', lash: '#1a1016', brow: '#241c24', eye: { col: '#4b3326', dark: '#1e120c', light: '#9a7456' }, iris: 1.0 }, cloth: [] };
};
