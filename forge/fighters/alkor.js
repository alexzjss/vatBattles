import { dress } from '../kit/dress.js';
import { THREE, Builder, prof, V, lerp, DEG, smooth, T, both, avatar, YOUNG, min, max, abs, collar, boots, waist, hairFit, cap, skull, trousers, near } from '../kit/tailor.js';
import { flames, drape, shell } from '../kit/hair.js'; import { printer } from '../kit/suit.js';
// Prince Alkor: a boy with a crown to inherit and no patience. Black hair with a blue sheen spiked up at the back, pointed bangs down to the chin; dark clothes with silver edges, a high folded collar, a chain across the chest, a wine sash, a short mantle lined in wine, wraps on the shins. The crown is stamped on the plate of his headband.
export default () => {
  const A = avatar({ ...YOUNG, build: .75, wide: .034, neckK: 1.06, headK: 1.02, X: prof([1.0, 1.0], [1.14, 1.20], [1.32, 1.16], [1.5, 1.14]), Z: prof([1.0, 1.04], [1.15, 1.08], [1.32, .98], [1.5, 1.02]), jaw: [.004, .95], browS: .40, browY: -.008, browH: 2.3, slant: .13, eye: [1.10, 1.04] }), { J, body, sx, ex, wx, ny } = A, b = Object.assign(new Builder(), { on: A.body });
  const skin = '#efc9b0', hair = '#161826', tip = '#2b3354', deep = '#10121e', navy = '#232334', navyD = '#151522', navy2 = '#0f0f18', white = '#2a2a38', band = '#474458', silver = '#c3cad8', silverD = '#7c8498', wine = '#5c1730', gem = '#a81438';
  skull(b, A, deep, skin, .080);
  // bare skin: upper arms and knees
  b.mesh(body.clip((x, y) => min(abs(x) - sx - .02, y - 1.2, wx + .02 - abs(x))), { color: skin, mat: 1 });
  b.mesh(body.clip((x, y) => min(.66 - y, y - .10, .32 - abs(x))), { color: skin, mat: 1 });
  // forearm warmers with a navy band at the wrist
  b.mesh(body.clip((x, y) => min(abs(x) - ex - .045, y - 1.2, wx - .006 - abs(x))).push((x, y, z) => .007 + .0016 * (((abs(x) * 30) % 1 + 1) % 1)), { color: white, mat: 0 });
  both((s, n) => { b.mesh(body.clip((x, y) => min(s * x - wx + .050, wx - .010 - s * x, y - 1.2)).push(() => .012), { color: navyD, th: .004, mat: 5 }); });
  // shorts, loose, ending above the knee
  b.mesh(trousers(A, { top: 1.0, bot: .575, k: prof([.575, .022], [.66, .028], [.80, .026], [.92, .016], [1.0, .012]) }), { color: white, th: .006, sim: { grow: (x, y) => .010 + .016 * near(y, .62, .08), pin: (x, y) => max(smooth(.90, .96, y), .22), drop: .2 } });
  // shins: wraps under a navy band, low boots
  b.mesh(body.clip((x, y) => min(.435 - y, y - .14, .32 - abs(x))).push((x, y, z) => .008 + .003 * (((y * 30 + Math.atan2(z, abs(x) - .1) * .2) % 1 + 1) % 1)), { color: white, mat: 0 });
  boots(b, A, { color: navy, sole: '#0d1020', top: .17, off: .016 });
  b.mesh(body.clip((x, y) => min(.468 - y, y - .420, .32 - abs(x))).push(() => .018), { color: navy, th: .007, mat: 5 });
  b.mesh(body.clip((x, y) => min(.190 - y, y - .160, .32 - abs(x))).push(() => .024), { color: navyD, th: .006, mat: 5 });
  b.mesh(body.clip((x, y) => min(.600 - y, y - .578, .32 - abs(x))).push(() => .034), { color: silver, th: .004, mat: 4 }); b.mesh(body.clip((x, y) => min(.476 - y, y - .466, .32 - abs(x))).push(() => .024), { color: silver, th: .004, mat: 4 });
  both((s, n) => { b.mesh(body.clip((x, y) => min(s * x - wx + .056, wx - .048 - s * x, y - 1.2)).push(() => .015), { color: silver, th: .004, mat: 4 }); });
  // the tool pouch strapped to the right thigh
  b.mesh(body.clip((x, y) => min(.018 - abs(y - .715), -x - .02, x + .3)).push(() => .040), { color: navy2, th: .006, mat: 5 }); b.mesh(body.clip((x, y) => min(.014 - abs(y - .645), -x - .02, x + .3)).push(() => .040), { color: navy2, th: .006, mat: 5 });
  { const X = -(J.thR ? abs(J.thR.x) : .10) - .098; b.geo(new THREE.BoxGeometry(.034, .150, .070), 'thR', navy2, 5, T(X, .660, .004)); b.geo(new THREE.BoxGeometry(.038, .040, .074), 'thR', navyD, 5, T(X, .718, .004)); }
  // the shirt: short sleeves, straight and loose down to the hips
  b.mesh(body.clip((x, y, z) => min(y - .925, ex - .050 - abs(x), abs(x) < .15 ? ny + .012 - y : 1))._relax(20).push((x, y) => abs(x) > sx ? .016 + .014 * smooth(sx, ex - .05, abs(x)) : .022 + .030 * near(y, 1.08, .17)), { color: navy, th: .007, inner: navyD, sim: { grow: (x, y) => abs(x) > sx ? .012 : .006 + .020 * near(y, 1.02, .10), soft: x => .3 * smooth(sx + .03, sx + .10, abs(x)), pin: (x, y) => max(.45, smooth(ny - .05, ny, y)), drop: .2 } });
  // the collar: a thick tube folded round the neck, open a little at the throat
  collar(b, 'neck', navy, t => { const a = (180 - 176 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = max(0, C); return [[S * .114, ny - .030 - .014 * f, C * .106 + .008], [S * .122, ny + .074 - .028 * f, C * .114 + .016]]; }, 36, .016, 0);
  collar(b, 'neck', navyD, t => { const a = (180 - 176 * t) * DEG, S = Math.sin(a), C = Math.cos(a), f = max(0, C); return [[S * .1235, ny + .064 - .028 * f, C * .1155 + .016], [S * .128, ny + .084 - .028 * f, C * .120 + .016]]; }, 36, .009, 0);
  b.mesh(body.clip((x, y) => min(.022 - abs(y - .955), .3 - abs(x))).push(() => .046), { color: navyD, th: .006, mat: 0 });
  // what says prince: a silver-edged placket, two clasps and a chain across the chest, a wine sash with a stone in the buckle, a short mantle over the shoulders
  const P = printer(b, body, J), at = (x, y, o) => P.at('trunk', Math.sign(x) || 1, y, abs(x), o);
  for (const d of [-5, 5]) b.strip(Array.from({ length: 17 }, (_, i) => { const y = 1.385 - i * .024, p = at(d - 1.3, y, .052), q = at(d + 1.3, y, .052); return [[p.x, p.y, p.z], [q.x, q.y, q.z]]; }), P.w, silver, 4, .004);
  for (const a of [-27, 27]) { const q = at(a, 1.368, .060); b.geo(new THREE.CylinderGeometry(.022, .022, .010, 16), 'chest', silver, 4, T(q.x, q.y, q.z, Math.PI / 2, 0, -a * DEG)); b.geo(new THREE.OctahedronGeometry(.010), 'chest', gem, 7, T(q.x, q.y, q.z + .008)); }
  for (let i = 1; i < 12; i++) { const t = i / 12, a = lerp(-27, 27, t), y = 1.368 - .062 * Math.sin(t * Math.PI), q = at(a, y, .060); b.geo(new THREE.TorusGeometry(.0095, .003, 5, 10), 'chest', silver, 4, T(q.x, q.y, q.z, 0, a * DEG + (i % 2 ? 1.2 : 0), .4)); }
  b.mesh(waist(A, .962, 1.018, .056), { color: wine, th: .008, mat: 0 });
  { const q = at(0, .990, .066); b.geo(new THREE.OctahedronGeometry(.027), 'hips', silver, 4, T(q.x, q.y, q.z, 0, 0, 0, [1.15, 1.15, .45])); b.geo(new THREE.OctahedronGeometry(.012), 'hips', gem, 7, T(q.x, q.y, q.z + .012, 0, 0, 0, [1, 1, .6])); }
  hairFit(b, A.fm.k, () => {
    cap(b, hair, 1.75); shell(b, deep, { k: 1.06 });
    // the hair lies close at the sides and breaks into big sharp spikes behind, each one a lock of its own
    flames(b, hair, tip, [
      { el: -30, az: [125, 235], n: 5, L: .09, w: .034, rise: .35, dir: [0, -.8, -.5], fan: .3 }, { el: -4, az: [96, 264], n: 8, L: .12, w: .044, rise: .24, dir: [0, -.6, -.8], fan: .3 },
      { el: 22, az: [72, 288], n: 9, L: .13, w: .050, rise: .16, dir: [0, -.3, -1], fan: .12 }, { el: 48, az: [50, 310], n: 9, L: .13, w: .052, rise: .22, dir: [0, .1, -1], fan: .12 }, { el: 70, az: [0, 360], n: 9, L: .11, w: .052, rise: .28, dir: [0, .4, -1], fan: .3 }], { seed: 31 });
    for (const [x0, y0, z0, x, y, z, w] of [[0, 1.775, -.05, 0, 1.915, -.175, .060], [.05, 1.765, -.06, .115, 1.885, -.170, .054], [-.05, 1.765, -.06, -.115, 1.885, -.170, .054], [0, 1.735, -.085, 0, 1.810, -.290, .066], [.06, 1.720, -.075, .185, 1.790, -.215, .056], [-.06, 1.720, -.075, -.185, 1.790, -.215, .056], [.035, 1.675, -.090, .095, 1.680, -.275, .050], [-.035, 1.675, -.090, -.095, 1.680, -.275, .050], [.075, 1.685, -.045, .200, 1.690, -.130, .040], [-.075, 1.685, -.045, -.200, 1.690, -.130, .040]]) { const p = V(x0 * .7, y0 - .012, z0 * .7), e = V(x, y, z), m = p.clone().lerp(e, .5).add(V(0, .030, 0)); b.lock({ path: [p, p.clone().lerp(m, .6), m, e.clone().lerp(m, .45), e], w: w * 1.3, color: hair, tip, c: [0, 1.685, 0], th: .5, thTip: .4, seg: 16, belly: .35, root: .7, sharp: 1.15, puff: .4, st: Math.round((x + .3) * 30), clean: 1 }); }
    // two long pointed locks frame the face; short spikes fall over the band
    drape(b, hair, tip, [
      [80, 48, .140, 1.505, .040, .026, .014, -.004], [60, 54, .120, 1.545, .040, .026, .004, -.012], [44, 62, .086, 1.618, .028, .034, 0, -.010],
      [-80, 48, -.140, 1.505, .040, .026, -.014, .004], [-60, 54, -.120, 1.545, .040, .026, -.004, .012], [-44, 62, -.086, 1.618, .028, .034, 0, .010],
      [26, 68, .056, 1.668, .022, .040, .012, -.010], [-26, 68, -.056, 1.668, .022, .040, -.012, .010], [8, 72, .026, 1.690, .018, .044, .008, -.006]]);
    // the headband: navy cloth, a silver plate with a three-pointed crown
    const ring = (y, r, t) => { const a = t * Math.PI; return [Math.sin(a) * r, y, HZ + Math.cos(a) * r * 1.06]; };
    b.strip(Array.from({ length: 49 }, (_, i) => { const t = i / 24 - 1; return [ring(1.694, .1215, t), ring(1.728, .1205, t)]; }), 'head', navy, 0, .006);
    b.geo(new THREE.BoxGeometry(.092, .034, .008), 'head', silver, 4, T(0, 1.711, HZ + .134));
    b.geo(new THREE.BoxGeometry(.030, .007, .006), 'head', navyD, 0, T(0, 1.703, HZ + .139)); for (const [x, h] of [[-.011, .012], [0, .018], [.011, .012]]) b.geo(new THREE.ConeGeometry(.0055, h, 4), 'head', navyD, 0, T(x, 1.706 + h / 2, HZ + .139, 0, 0, 0, [1, 1, .4]));
    for (const s of [1, -1]) b.lock({ path: [V(s * .014, 1.712, HZ - .130), V(s * .040, 1.680, HZ - .165), V(s * .062, 1.625, HZ - .185), V(s * .070, 1.565, HZ - .190)], w: .018, color: navy, tip: navy, mat: 0, th: .2, seg: 12, belly: .6, root: .6, puff: 0 });
  });
  const mantle = { name: 'mantle', cols: 9, rows: 8, colorOut: wine, colorIn: navyD, trim: silver, th: .008, grav: 9, drag: .980, wind: .8, stiff: 1.35, body: 1.14, bone: 'chest', pleat: 4, amp: .008, rest: (u, v) => { const q = (u - .5) * 2, w = lerp(sx + .012, sx + .095, v); return V(q * w, 1.440 - .032 * q * q * (1 - v) - .46 * v + .06 * v * q * q, -.128 + .085 * q * q * (1 - v * .6) - .05 * v); } };
  // a prince: a signet brooch at the mantle and a gilt-edged bracer on the sword arm
  { const D = dress(b, A); D.badge('#2a1030', '#c8ccd8', { x: -.085, y: 1.395, r: .026, off: .040 }); D.bracer('#17151c', '#a9b1c4', { side: 'R', from: .42, to: .93, at: [.08, .92] }); }
  return { id: 'alkor', A, b, scale: .965, lift: .055, sho: sx + .01, legScale: 1.25, weapon: 'princeblade', face: { skin, lash: '#0c0d16', brow: '#101226', eye: { col: '#4a2430', dark: '#140810', light: '#96606c' }, iris: .86 }, cloth: [mantle] };
};
const HZ = .002;
