import { THREE, Builder, prof, V, T, lerp, DEG, smooth, both, avatar, ADULT, min, max, abs, waist, collar, boots, hairFit, trousers, skull, armF, skinPart } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js';
import { sheet, sleeves, strips, claws, horns } from '../kit/l1.js';
import { dress } from '../kit/dress.js';
// The nameless Supreme, servant of the king of hell: very tall and lean, ash skin, black hair slicked back, two short horns, black eyes with red.
// A long coat of black and old blood, a fan of stiff collar behind a neck that is far too long, ringed where it turns (src/characters/l1: turnHead).
export default () => {
  const A = avatar({ ...ADULT, build: .60, headK: .88, wide: .040, neckK: .86, armL: 1.22, hand: 1.18, slant: .18, browS: .34, browY: -.004, eye: [1.16, .86], lid: .60, jaw: [.022, .82], X: prof([1.0, .94], [1.15, .96], [1.32, 1.22], [1.5, 1.12]), leg: prof([0, 1.14], [.3, 1.10], [.5, .96], [.68, 1.08], [1, .96]) }), { J, body, sx, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#a29aa6', hair = '#0e0c12', sheen = '#3a3048', coat = '#1b151b', blood = '#6a0f1c', blood2 = '#46080f', gold = '#8a7448', claw = '#1a1014';
  skull(b, A, hair, skin); b.mesh(skinPart(A, armF(wx - .12)), { color: skin, mat: 1 });
  // the rings of the neck: where the head comes round
  for (let i = 0; i < 4; i++) b.geo(new THREE.TorusGeometry(.043 - (i === 1 || i === 2 ? .002 : 0), .0036, 5, 30), 'neck', i % 2 ? '#6a2430' : '#3a2028', 1, T(0, ny + .012 + i * .017, .004, Math.PI / 2 + .06));
  claws(b, A, claw, .06, .007);
  // bare chest down to the sash, between the two edges of the coat
  b.mesh(body.clip((x, y, z) => min(y - .96, ny - .004 - y, z, .14 - abs(x))).push(() => .002), { color: skin, mat: 1 });
  for (let i = 0; i < 3; i++) b.geo(new THREE.BoxGeometry(.004, .070, .004), 'chest', blood, 1, T((i - 1) * .022, 1.30 - abs(i - 1) * .02, .128, 0, 0, (i - 1) * .35));
  const open = y => .030 + .085 * smooth(1.02, 1.40, y);
  b.mesh(body.clip((x, y, z) => min(y - .96, wx - .10 - abs(x), abs(x) < .15 ? ny + .002 - y : 1, z > 0 && abs(x) < .2 ? abs(x) - open(y) : 1))._relax(8).push(() => .018), { color: coat, inner: blood2, th: .007 });
  both(s => sheet(b, (u, v) => { const y = lerp(ny - .03, .99, v), x = s * (open(y) + lerp(.002, .030, u)); return [x, y, .122 + .014 * Math.sin(v * 2.9) - .012 * u - .018 * (1 - smooth(1.28, 1.44, y) * 0) * smooth(1.30, 1.45, y)]; }, 3, 16, { color: blood, bone: (x, y) => y > 1.2 ? 'chest' : y > 1.08 ? 'mid' : 'spine', th: .004 }));
  sleeves(b, A, { color: coat, inner: blood, r0: .070, r1: .105, hang: .11, to: wx - .10, trim: blood });
  // the fan of the collar, standing behind the head
  sheet(b, (u, v) => { const a = lerp(62, 298, u) * DEG, S = Math.sin(a), C = Math.cos(a), top = .10 + .16 * Math.pow(Math.max(0, -C), 1.4) - (v === 1 && Math.round(u * 24) % 4 === 2 ? .045 : 0); return [S * lerp(.085, .150 + .05 * abs(S), v), ny - .05 + top * v, C * lerp(.078, .14, v) - .010]; }, 24, 6, { color: coat, inner: blood, bone: 'chest', th: .008 });
  b.mesh(trousers(A, { top: .975, bot: .16, k: prof([.16, .020], [.30, .050], [.55, .042], [.8, .026], [1.0, .010]) }), { color: '#141016', th: .005, sim: { grow: (x, y) => .012 + .030 * smooth(.8, .35, y), pin: (x, y) => max(smooth(.89, .94, y), smooth(.19, .17, y), .16), drop: .2 } });
  boots(b, A, { color: '#100c10', sole: '#08060a', top: .22, off: .014, cuff: blood2 });
  b.mesh(waist(A, .955, 1.055, .040), { color: blood, th: .012, mat: 0 }); b.mesh(waist(A, .995, 1.012, .054), { color: gold, th: .006, mat: 4 });
  // the coat's tails, long, to the ankle
  const tail = (name, x, z, w, ry) => ({ name, cols: 7, rows: 13, colorOut: blood, colorIn: coat, trim: blood, trimHem: 1, th: .007, grav: 8, drag: .984, wind: .9, stiff: 1.0, body: 1.16, bone: 'hips', pleat: 4, amp: .018, rest: (u, v) => { const q = (u - .5) * w * (1 + .5 * v); return V(x + q * Math.cos(ry), 1.00 - .86 * v + .07 * v * v * ((u * 4 % 1) > .5 ? 1 : 0), z - .10 * v + q * Math.sin(ry)); } });
  hairFit(b, A.fm.k, () => {
    shell(b, hair, { k: 1.055, brow: .66 });
    flames(b, hair, sheen, [
      { el: -14, az: [105, 255], n: 7, L: .13, w: .040, rise: .12, dir: [0, -.9, -.3], curl: [0, .2, -.3] },
      { el: 20, az: [80, 280], n: 10, L: .16, w: .046, rise: .14, dir: [0, -.35, -1], curl: [0, .2, -.2] },
      { el: 48, az: [54, 306], n: 10, L: .17, w: .048, rise: .18, dir: [0, -.05, -1], curl: [0, .1, -.1] },
      { el: 72, az: [-60, 60], n: 6, L: .17, w: .044, rise: .24, dir: [0, .1, -1], curl: [0, -.2, 0], fan: .4 },
    ], { seed: 13 });
    drape(b, hair, sheen, [[-24, 58, -.085, 1.640, .014, .038, -.03, .010]]);
  });
  horns(b, A, '#2a2028', '#8a7a70', { x: .052, y: 1.742, z: .082, len: .085, w: .016, bend: [.035, .045, -.075] });
  { const D = dress(b, A); D.pendant(gold, '#c01024', { shape: 'drop', y: 1.30, off: .016 }); D.bracer(blood2, gold, { from: .55, to: .80, off: .016, at: [.1, .9] }); }
  return { id: 'supremo', A, b, scale: 1.12, lift: .05, sho: sx + .01, weapon: null, face: { skin, blush: '#8a6a7a', lash: '#08040a', brow: '#14101a', sclera: '#140a10', scleraShade: '#08040a', eye: { col: '#e8142c', dark: '#60040e', light: '#ff8a6a', line: '#300008' }, iris: .62, mouthW: 56, sheet: 1, inkCol: '#4a1a28', marks: (g, ln) => { g.save(); g.lineCap = 'round'; g.globalAlpha = .85; for (const s of [1, -1]) { const X = x => 512 + s * x; g.strokeStyle = '#4a1020'; g.lineWidth = 9; g.beginPath(); g.moveTo(X(150), 628); g.quadraticCurveTo(X(168), 700, X(150), 790); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(X(186), 618); g.lineTo(X(206), 690); g.stroke(); } g.restore(); } }, cloth: [tail('tailBack', 0, -.175, .30, 0), tail('tailL', .185, -.060, .16, 1.25), tail('tailR', -.185, -.060, .16, -1.25)] };
};
