// 326, o Monstro do Oceano: um colosso escamoso de uns 75 m, o dorso largo e chato onde se anda, e seis escamas de exaustão que soltam
// vapor e precisam ser quebradas antes de ele sentir os golpes. A origem é a linha d'água; o mar é do cenário.
// state: 'idle' 'swim' 'submerged' 'dying'; golpes em `act = { id, t }`: breach (surge, 3,5 s), bite (1,2 s), tail (o rabo desce, 1,8 s), buck (sacode o dorso, 1,2 a 2,2 s).
// Andar em cima: surface(x, z) devolve a altura no mundo do dorso ali (ou null fora dele). scales[i] = { pos(o), broken }; shatter(i) quebra. exposed = quantas já quebraram.
import * as THREE from 'three';
import { S, snap, wind } from '../hunts/creature.js'; import { Sculpted, HIDE as H } from './sculpt.js'; import { V, clamp, lerp, smooth, rng, TAU } from '../../core/math.js';

const C = { skin: '#1f3a40', skin2: '#172c34', top: '#10222a', belly: '#8c927c', fin: '#24484a', edge: '#5f8c84', horn: '#a9a58e', tooth: '#d8d2ba', gum: '#4c1f28', eye: '#e8c24a', scale: '#4a5f5a', scale2: '#73857a', glow: '#ff9a3c', flesh: '#8e2e2a', weed: '#2c4a2e', barn: '#9a9886' };
/** where the six vents sit on the back: x, z */
export const VENTS = [[-3.6, 9], [3.4, 5], [-2.6, -1], [3.8, -6], [-3.8, -12], [2.2, -17]];
/** a two-sided web on rays: a fan from the first point */
function web(color, pts) {
  const P = []; for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1, 0, i + 1, i]) P.push(...pts[k]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const n = P.length / 3, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('aColor', new THREE.BufferAttribute(a, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(n).fill(H), 1)); g.setAttribute('aSN', g.attributes.normal.clone()); return g;
}
/** a fin: rays from the root to the tips, skin scalloped between them */
const fin = (root, tips, r, color = C.fin) => { const out = []; for (let i = 0; i < tips.length - 1; i++) { const a = tips[i], b = tips[i + 1], mid = root.map((v, j) => lerp(v, (a[j] + b[j]) / 2, .80)); out.push(web(color, [root, a, mid, b])); } for (const t of tips) out.push(S.rod(C.horn, root, t, r, r * .12, H, 5)); return out; };

export class Leviathan extends Sculpted {
  constructor(size = 1) {
    super({ out: .03, gloss: .3, rim: .34 }); this.size = size; this.state = 'idle'; this.act = null;
    const bones = [['root', null, [0, 0, 0]], ['body', 'root', [0, 0, 0]], ['neck', 'body', [0, 1.0, 17]], ['head', 'neck', [0, 2.0, 25]], ['jaw', 'head', [0, -.2, 26]],
      ['t1', 'body', [0, 1.0, -20]], ['t2', 't1', [0, .6, -28]], ['t3', 't2', [0, .6, -35]], ['t4', 't3', [0, 1.4, -41]], ['fluke', 't4', [0, 3.2, -46]],
      ['finL', 'body', [7.6, -.5, 8]], ['finR', 'body', [-7.6, -.5, 8]]];
    const p = (b, a, to, r, r1, color = C.skin, o = {}) => ({ b, a, c: to, r, r1, color, ...o });
    const body = [
      // a wide, low hull; the top is planed flat into a deck
      p('body', [0, -.4, -12], [0, -.4, 9], 6.6, 7.2, C.skin, { s: [1.3, .82, 1] }), p('body', [0, -.2, 9], [0, .4, 16], 7.0, 5.0, C.skin, { s: [1.18, .86, 1] }), p('body', [0, .3, -21], [0, -.3, -12], 4.2, 6.4, C.skin, { s: [1.22, .84, 1] }),
      p('body', [0, -3, -14], [0, -3, 14], 4.6, 4.8, C.belly, { s: [1.2, .8, 1] }),
      { b: 'body', a: [0, 13.6, -18], c: [0, 13.6, 11], r: 8.9, cut: true, k: .8, s: [1.9, 1, 1] },
      p('neck', [0, .6, 14], [0, 1.6, 21], 4.8, 3.9), p('neck', [0, 1.6, 21], [0, 2.0, 25], 3.9, 3.6),
      // a blunt head with a heavy brow ridge
      p('head', [0, 2.2, 25], [0, 2.0, 28], 3.7, 3.4, C.skin, { s: [1.25, .9, 1] }), p('head', [0, 2.0, 28], [0, 1.3, 34.5], 3.0, 1.35, C.skin, { s: [1.35, .72, 1], k: 1 }),
      ...[-1, 1].flatMap(k => [p('head', [k * 2.3, 4.4, 30], [k * 3.6, 4.2, 25.5], .8, 1.3, C.skin2, { k: 1.2 }), p('head', [k * 3.3, 1.2, 24], [k * 2.4, .6, 29], 1.7, 1.1, C.skin, { k: 1.2 })]),
      // the tail: it thins and then climbs out of the water
      p('t1', [0, .8, -20], [0, .5, -28], 4.6, 2.9), p('t2', [0, .5, -28], [0, .5, -35], 2.9, 2.0, C.skin, { k: .9 }), p('t3', [0, .5, -35], [0, 1.4, -41], 2.0, 1.35, C.skin, { k: .7 }), p('t4', [0, 1.4, -41], [0, 3.4, -46], 1.35, .8, C.skin, { k: .5 }),
    ];
    const jaw = [p('jaw', [0, -.5, 25.5], [0, -1.0, 34], 2.7, 1.3, C.skin, { s: [1.35, .52, 1] }), p('jaw', [-2.4, -.2, 25], [2.4, -.2, 25], 1.5, 1.5), p('jaw', [0, -1.6, 24], [0, -1.6, 31], 1.7, 1.0, C.belly, { s: [1.3, .7, 1] })];
    const belly = new THREE.Color(C.belly), top = new THREE.Color(C.top), weed = new THREE.Color(C.weed);
    const noise = (x, y, z) => Math.sin(x * .9 + Math.sin(y * .7)) * Math.sin(y * .8 + Math.sin(z * 1.1)) * Math.sin(z * .7 + Math.sin(x * 1.0));
    const paint = (q, n, col) => {
      col.lerp(top, smooth(.5, .95, n.y) * .6); const under = smooth(.1, -.55, n.y) * smooth(2, -1, q.y); col.lerp(belly, under * .75);
      const a = noise(q.x, q.y, q.z); if (a > .2 && q.y > -.5) col.lerp(weed, smooth(.2, .45, a) * .7);
      if (under > .5 && (q.z * .8) % 1 < .12) col.lerp(top, .5); // throat grooves
    };
    // heavy overlapping scales on the flanks, flatter ones on the deck so feet can stand on them
    const armour = (q, n, R) => {
      if (n.y < -.35 || q.z > 30 || q.y < -3.5) return null; const deck = n.y > .8 && q.z > -20 && q.z < 13;
      if (VENTS.some(([x, z]) => n.y > .5 && Math.hypot(q.x - x, q.z - z) < 2.1)) return null;
      const small = q.z < -28 ? .5 : q.z > 22 ? .55 : 1; return { dir: V(0, q.y > 2 ? 0 : -.35, -1), len: (.9 + R() * .8) * small * (deck ? 1.15 : 1), w: (.36 + R() * .2) * small, lift: deck ? .035 : .17, color: R() < .3 ? C.skin2 : R() < .14 ? C.scale : undefined };
    };
    this.skin(bones, [{ parts: body, cell: .34, k: 1.9, paint }, { parts: jaw, cell: .22, paint }], { fur: [[0, armour, { every: 5 }]] });

    // where one can walk: the highest of the hull in each half metre
    const geo = this.geos[0], grid = this.grid = { x0: -10, z0: -21, step: .5, nx: 41, nz: 69 }, hi = new Float32Array(grid.nx * grid.nz).fill(-99), up = new Float32Array(grid.nx * grid.nz);
    for (let i = 0; i < geo.P.length / 3; i++) { const gx = Math.round((geo.P[i * 3] - grid.x0) / grid.step), gz = Math.round((geo.P[i * 3 + 2] - grid.z0) / grid.step), y = geo.P[i * 3 + 1];
      if (gx < 0 || gz < 0 || gx >= grid.nx || gz >= grid.nz) continue; const j = gx + grid.nx * gz; if (y > hi[j]) { hi[j] = y; up[j] = geo.N[i * 3 + 1]; } }
    for (let j = 0; j < hi.length; j++) if (up[j] < .7) hi[j] = -99; // too steep to stand on
    grid.h = hi;

    // head: eyes, teeth like stakes, barbels, a crest of spines with skin between
    const R = rng(8);
    for (const k of [-1, 1]) {
      this.on('head', [S.ball(C.top, .95, k * 4.05, 2.8, 28.6, .7, .8, 1.3, H, 12), S.ball(C.eye, .52, k * 4.55, 2.85, 28.8, .55, .8, 1.15, 7, 12), S.ball('#120c06', .2, k * 4.82, 2.85, 28.9, .4, 1.9, .6, H, 8),
        ...Array.from({ length: 11 }, (_, i) => { const z = 27.2 + i * .66, x = lerp(3.8, 1.6, i / 10), big = i === 8 || i === 3, y = lerp(.45, .2, i / 10); return S.cone(C.tooth, [k * x, y, z], [k * x * .97, y - (big ? 2.6 : 1.15 + (i % 2) * .5), z + .15], big ? .44 : .27, H, 6); }),
        S.rod(C.horn, [k * 2.6, 4.4, 28], [k * 4.6, 6.8, 24], .85, .52, H, 7), S.cone(C.horn, [k * 4.6, 6.8, 24], [k * 5.0, 9.0, 19.5], .52, H, 7), S.cone(C.horn, [k * 3.9, 1.6, 26.5], [k * 6.6, 1.2, 22.5], .5, H, 6), S.cone(C.horn, [k * 2.4, -.1, 32], [k * 4.2, -.4, 30], .34, H, 6),
        ...fin([k * 3.6, 3.4, 26], [[k * 6.6, 5.6, 23.5], [k * 7.0, 3.4, 22.6], [k * 6.2, 1.4, 23.2], [k * 4.6, .4, 24.4]], .22),
        S.rod(C.skin2, [k * 1.8, .6, 33], [k * 3.4, -1.0, 34.5], .34, .16, H, 6), S.rod(C.skin2, [k * 3.4, -1.0, 34.5], [k * 4.6, -3.0, 33.4], .16, .03, H, 6)]);
      this.on('jaw', Array.from({ length: 10 }, (_, i) => { const z = 27.4 + i * .68, x = lerp(3.0, 1.0, i / 9), big = i === 6 || i === 9; return S.cone(C.tooth, [k * x, -.35 - i * .05, z], [k * x * 1.02, -.35 - i * .05 + (big ? 2.4 : 1.05 + (i % 2) * .45), z + .1], big ? .42 : .25, H, 6); }));
      // the great paddles
      const fn = k > 0 ? 'finL' : 'finR';
      this.on(fn, [S.rod(C.skin, [k * 7.0, -.5, 8], [k * 10.5, -.9, 7], 1.5, .9, H, 8), ...fin([k * 8.6, -.6, 8], [[k * 15.5, .6, 10.5], [k * 17.5, .2, 6.0], [k * 16.0, -.6, 1.5], [k * 13.0, -1.0, -1.0], [k * 9.0, -1.2, 1.0]], .34)]);
      // old growth on the flanks
      this.on('body', Array.from({ length: 46 }, () => { const z = -18 + R() * 30, a = 1.18 + R() * .35, x = k * Math.sin(a) * 8.9, y = -.4 + Math.cos(a) * 5.6, r = .14 + R() * .22; return S.cone(R() < .5 ? C.barn : C.horn, [x * .97, y, z], [x * 1.01 + k * r * .7, y + r * .8, z], r, H, 6); }));
    }
    this.on('head', [S.rod(C.gum, [0, .2, 26], [0, .35, 32.5], 1.9, .8, H, 10)]); this.on('jaw', [S.rod(C.gum, [0, -.55, 25.5], [0, -.75, 32.5], 1.8, .7, H, 10)]);
    // spines: along the middle of the neck and the tail, never over the deck (only at its two ends)
    const spine = (bone, list) => this.on(bone, list.flatMap(([y, z, h]) => [S.cone(C.horn, [0, y - .4, z + .3], [0, y + h, z - h * .7], h * .13, H, 5), web(C.fin, [[0, y - .2, z + .2], [0, y + h * .9, z - h * .65], [0, y + h * .35, z - h * .8], [0, y - .2, z - h * .9]])]));
    spine('head', [[5.0, 27, 2.6], [5.2, 25, 3.0]]); spine('neck', [[5.6, 22, 3.0], [5.2, 19, 2.8], [5.2, 16, 2.4]]); spine('t1', [[4.6, -22, 2.8], [3.8, -25, 3.0]]); spine('t2', [[2.9, -29, 2.6], [2.3, -32, 2.3]]); spine('t3', [[2.1, -36, 2.0], [2.0, -39, 1.7]]);
    this.on('fluke', [...fin([0, 3.2, -45.6], [[0, 11.5, -52], [0, 8.0, -51], [0, 5.2, -49.5], [0, 3.6, -52.5], [0, .6, -51.5], [0, -1.6, -49]], .42), ...fin([0, 3.2, -45.6], [[5.5, 3.8, -51], [2.6, 3.4, -49]], .3), ...fin([0, 3.2, -45.6], [[-5.5, 3.8, -51], [-2.6, 3.4, -49]], .3)]);

    // the six vent scales: a broad cracked dome over a mouth of hot flesh; shattered, only the flesh and the stumps stay
    this.scales = VENTS.map(([x, z], i) => {
      const gx = Math.round((x - grid.x0) / grid.step), gz = Math.round((z - grid.z0) / grid.step), y = Math.max(3, hi[gx + grid.nx * gz]), at = this.joint(this.bones.body, x, y - .15, z), whole = this.joint(at), bits = this.joint(at);
      this.part([S.ball(C.flesh, 1.15, 0, 0, 0, 1, .22, 1.2, H, 14), S.ball(C.glow, .55, 0, .14, 0, 1, .25, 1.3, 7, 10)], bits);
      const petals = Array.from({ length: 6 }, (_, k) => k / 6 * TAU + i), outline = a => [Math.sin(a) * 1.75, Math.cos(a) * 2.0];
      this.part(petals.flatMap(a => { const [px, pz] = outline(a - .46), [qx, qz] = outline(a + .46), [mx, mz] = outline(a); return [web(C.scale, [[0, .95, 0], [px, .05, pz], [mx * 1.15, .22, mz * 1.15], [qx, .05, qz]]), web(C.scale2, [[0, .97, 0], [mx * .2, .90, mz * .2], [mx * 1.02, .34, mz * 1.02]]), S.rod(C.glow, [0, .93, 0], [px * .96, .12, pz * .96], .055, .03, 7, 4)]; }), whole);
      this.part(petals.map((a, k) => { const [mx, mz] = outline(a); return S.cone(C.scale2, [mx * .9, 0, mz * .9], [mx * (1.25 + (k % 2) * .25), .5 + (k % 3) * .2, mz * (1.25 + (k % 2) * .25)], .34, H, 4); }), bits); bits.visible = false;
      // the pieces that fly when it breaks
      const shards = petals.map((a, k) => { const j = this.joint(at, Math.sin(a) * .8, .5, Math.cos(a) * .9); const [px, pz] = outline(a - .46), [qx, qz] = outline(a + .46); this.part([web(C.scale, [[-Math.sin(a) * .8, .4, -Math.cos(a) * .9], [px - Math.sin(a) * .8, -.45, pz - Math.cos(a) * .9], [qx - Math.sin(a) * .8, -.45, qz - Math.cos(a) * .9]])], j); j.visible = false; return { j, v: V(Math.sin(a) * (3 + k % 3), 6 + (k % 2) * 2.5, Math.cos(a) * (3 + k % 2)), w: V(k % 3 - 1, k % 2, (k + 1) % 3 - 1).multiplyScalar(3), home: j.position.clone() }; });
      return { at, whole, bits, shards, broken: false, t: 0, pos: (o = V()) => at.getWorldPosition(o).add(V(0, .9 * this.size, 0)) };
    });
    this.steam = new Steam(this); this.group.add(this.steam.mesh);
    this.pin('head', 'head', 0, 2.6, 28); this.pin('mouth', 'head', 0, -.1, 33); this.pin('chest', 'body', 0, 3.5, 6); this.pin('neck', 'neck', 0, 4.5, 20); this.pin('eyeL', 'head', 4.9, 2.85, 28.9); this.pin('eyeR', 'head', -4.9, 2.85, 28.9); this.pin('tailTip', 'fluke', 0, 6, -50);
    this.body.scale.setScalar(size); const z = size; this.cap('head', [0, 1.5 * z, 24 * z], [0, 1 * z, 33 * z], 4 * z); this.cap('chest', [0, 0, -16 * z], [0, 0, 14 * z], 6 * z); this.cap('tail', [0, .5 * z, -22 * z], [0, 1 * z, -42 * z], 2.5 * z);
    this.P = {}; this.animate(1);
  }
  get exposed() { return this.scales.filter(s => s.broken).length; }
  shatter(i) { const s = this.scales[i]; if (s.broken) return false; s.broken = true; s.t = 0; s.whole.visible = false; s.bits.visible = true; for (const q of s.shards) { q.j.visible = true; q.j.position.copy(q.home); q.j.rotation.set(0, 0, 0); } this.flash('#ffd0a0', .35); return true; }
  /** height in the world of the back under (x, z), or null off it */
  surface(x, z) {
    this.bones.body.updateWorldMatrix(true, false); const m = this.bones.body.matrixWorld, q = V(x, 0, z).applyMatrix4(m.clone().invert()), g = this.grid;
    const gx = Math.round((q.x - g.x0) / g.step), gz = Math.round((q.z - g.z0) / g.step); if (gx < 0 || gz < 0 || gx >= g.nx || gz >= g.nz) return null;
    const y = g.h[gx + g.nx * gz]; return y < -90 ? null : V(q.x, y, q.z).applyMatrix4(m).y;
  }
  animate(dt, B) {
    const b = this.bones, P = this.P, t = this.t, act = this.act ?? (B?.st === 'attack' ? { id: B.aid, t: B.at } : null), st = B ? (['dying', 'exec', 'execDown', 'yield'].includes(B.st) ? 'dying' : this.state) : this.state;
    const W = { depth: st === 'submerged' ? 1 : 0, rise: 0, roll: 0, neck: 0, head: 0, jaw: .30 + Math.max(0, Math.sin(t * .6)) * .1, tail: 0, sweep: st === 'swim' ? 1 : .35, die: st === 'dying' ? 1 : 0 };
    if (act?.id === 'breach') { const u = act.t; W.depth = 1 - smooth(0, 1.4, u); W.rise = smooth(.6, 1.7, u) * (1 - smooth(2.3, 3.4, u)); W.neck = -W.rise * .35; W.jaw = .1 + W.rise * .8; }
    else if (act?.id === 'bite') { const w = wind(act.t, 1.2, .9), h = snap(act.t, 1.2, .8); W.neck = -w * .32 + h * .22; W.head = -w * .15 + h * .1; W.jaw = act.t < 1.2 ? .15 + w * .8 : .9 * (1 - smooth(1.16, 1.3, act.t)); }
    else if (act?.id === 'tail') { const w = wind(act.t, 1.8, 1.4), h = snap(act.t, 1.8, 1); W.tail = w * .9 - h * .35; }
    else if (act?.id === 'buck') { const k = smooth(.2, 1.1, act.t) * (1 - smooth(2, 2.6, act.t)); W.roll = Math.sin(act.t * 6.5) * .13 * k; }
    const q = dt >= 1 ? 1 : 1 - Math.exp(-(act ? 8 : st === 'dying' ? .9 : 2.5) * dt); for (const n in W) P[n] = (P[n] ?? W[n]) + (W[n] - (P[n] ?? W[n])) * q;
    const die = P.die, a = 1 - die;
    b.root.position.set(0, (-P.depth * 13 - die * 6 + P.rise * 2.5 + Math.sin(t * .5) * .35 * a) * 1, 0); b.body.rotation.set(-P.rise * .09 + Math.sin(t * .37) * .008 * a, 0, P.roll + Math.sin(t * .29) * .012 * a + die * .42);
    b.neck.rotation.set(P.neck + Math.sin(t * .5 - 1) * .025 * a + die * .12, Math.sin(t * .33) * .05 * a, 0); b.head.rotation.set(P.head + die * .14, Math.sin(t * .33 - .7) * .06 * a, 0); b.jaw.rotation.x = (P.jaw + die * .3) * .6;
    for (let i = 1; i <= 4; i++) b['t' + i].rotation.set(P.tail * (i < 3 ? .2 : .26) - die * .06, Math.sin(t * .9 - i * .8) * .07 * P.sweep * a, 0); b.fluke.rotation.set(P.tail * .15, Math.sin(t * .9 - 4) * .2 * P.sweep * a, 0);
    b.finL.rotation.set(Math.sin(t * .8) * .12 * a, 0, Math.sin(t * .8 - .8) * .16 * a - die * .3 + P.rise * .3); b.finR.rotation.set(Math.sin(t * .8) * .12 * a, 0, -(Math.sin(t * .8 - .8) * .16 * a - die * .3 + P.rise * .3));
    for (const s of this.scales || []) {
      if (!s.broken) { s.whole.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.1 + s.at.position.z)) * .035 * a); continue; }
      s.t += dt; for (const f of s.shards) { f.j.position.copy(f.home).addScaledVector(f.v, s.t); f.j.position.y -= 7 * s.t * s.t; f.j.rotation.set(f.w.x * s.t, f.w.y * s.t, f.w.z * s.t); if (s.t > 1.6) f.j.visible = false; }
    }
  }
  /** the vapour of the vents; call every frame it is drawn */
  fx(dt, camera) { this.group.updateMatrixWorld(true); this.steam.step(dt, camera); }
  dispose() { this.steam.dispose(); super.dispose(); }
}
/** soft grey puffs that breathe out of the whole scales, and dark ones out of the broken */
class Steam {
  constructor(who, n = 120) {
    this.who = who; this.R = rng(21); this.puffs = Array.from({ length: n }, (_, i) => ({ v: i % 6, p: V(), vel: V(), t: this.R() * 2.4, life: 1.4 + this.R() * 1.2 }));
    const A = new Float32Array(n * 18), S_ = new Float32Array(n * 18), U = new Float32Array(n * 12); for (let i = 0; i < n; i++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach((u, q) => U.set(u, (i * 6 + q) * 2));
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 18), 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('at', new THREE.BufferAttribute(A, 3)); g.setAttribute('s', new THREE.BufferAttribute(S_, 3));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: { uRight: { value: V(1, 0, 0) }, uUp: { value: V(0, 1, 0) } },
      vertexShader: 'attribute vec3 at;attribute vec3 s;varying vec2 v;varying vec2 a;uniform vec3 uRight,uUp;void main(){v=uv*2.-1.;a=s.yz;vec3 p=at+(uRight*v.x+uUp*v.y)*s.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: 'varying vec2 v;varying vec2 a;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float d=length(v),k=n(v*2.6+a.y*31.)*.65+n(v*6.+a.y*7.)*.35;float f=smoothstep(1.,.1,d+(k-.5)*1.2)*a.x;if(f<.01)discard;gl_FragColor=vec4(mix(vec3(.30,.34,.36),vec3(.72,.76,.78),smoothstep(-.5,.9,v.y+k-.5)),f);}' });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; this.mesh.matrixAutoUpdate = this.mesh.matrixWorldAutoUpdate = false; this.at = V();
  }
  step(dt, camera) {
    const R = this.R, A = this.geo.attributes.at, S_ = this.geo.attributes.s, who = this.who, k = who.size;
    this.mat.uniforms.uRight.value.setFromMatrixColumn(camera.matrixWorld, 0); this.mat.uniforms.uUp.value.setFromMatrixColumn(camera.matrixWorld, 1);
    this.puffs.forEach((m, i) => {
      m.t += dt; if (m.t >= m.life) { m.t %= m.life; m.born = false; }
      const vent = who.scales[m.v]; if (!m.born) { vent.pos(m.p); m.p.x += (R() - .5) * 1.6 * k; m.p.z += (R() - .5) * 1.6 * k; m.vel.set((R() - .5) * 1.2, 2.4 + R() * 2.2, (R() - .5) * 1.2).multiplyScalar(k); m.p.addScaledVector(m.vel, m.t); m.born = true; } else m.p.addScaledVector(m.vel, dt);
      const u = m.t / m.life, size = (.5 + u * 1.9) * k, alpha = who.P.die > .5 || who.P.depth > .5 ? 0 : Math.min(1, u * 5) * (1 - u) * (vent.broken ? .75 : .42);
      for (let q = 0; q < 6; q++) { A.setXYZ(i * 6 + q, m.p.x, m.p.y, m.p.z); S_.setXYZ(i * 6 + q, size, alpha, (i % 37) / 37); }
    });
    A.needsUpdate = S_.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
