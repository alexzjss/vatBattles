// The way to the coliseum (chapter `giant`): across the red desert, over a bridge that plays by itself, and up a hill where somebody was left on a lance. The coliseum waits below.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { walk, along, deck, START, END } from '../walk.js'; import { RedColiseum, coliseum, ground, dune, relic, SAND2, STONE, DARK, PALE, BONE, IRON, GILT } from '../redwaste.js'; import { lance, burn, LANCE } from '../lance.js';
import { box, bit, cyl, ball, cone, bar, pools, stones } from '../kit.js'; import { M4 } from '../arena.js'; import { lights } from '../../vfx/vfx.js'; import { V, clamp, lerp, smooth, rand, TAU } from '../../core/math.js';
/** the bridge over the chasm runs between these, the top of the hill, and where the coliseum stands */
const SPAN = 13, TOP = 8, RING = { z: -108, r: 32 };
const climb = z => TOP * smooth(-15, -40, z);
const meander = z => 3.6 * Math.sin((z - 14) * .075) * smooth(SPAN, SPAN + 9, Math.abs(z));
/** the gates of the bridge, and what rings in each: the notes it gives, low to high */
const GATES = [10, 0, -10];
const NOTES = [220, 261.6, 293.7, 329.6, 349.2, 440, 523.3, 587.3, 659.3];
/** a slow tune, as indices into NOTES; -1 is a breath */
const TUNE_ = [5, 3, 1, 3, 4, -1, 3, 1, 0, -1, 5, 6, 5, 3, 4, 3, 1, -1, 2, 1, 0, -1, -1, -1];
/** the one on the lance: an old armoured body, twice a man, head fallen back. Built round the hole in his chest */
function impaled() {
  const g = [], A = '#46302c', B = '#5e4038', C = '#2a1c1c', limb = (a, b, r0, r1, c = A) => g.push(bar(V(...a), V(...b), r0, r1, c, 4, 7));
  g.push(ball(.55, 0, 0, 0, A, 4, 10, 1, 1.25, .7), ball(.4, 0, -.65, .05, C, 2, 8, 1, .9, .75), ball(.45, 0, -1.05, .02, B, 4, 8, 1.05, .6, .8));
  for (let i = 0; i < 5; i++) g.push(box(.2, .7 - (i % 2) * .15, .06, (i - 2) * .2, -1.5, .3, B, 4, 0, (i - 2) * .06));
  g.push(ball(.28, 0, .82, -.28, B, 4, 9, 1, 1.05, 1), box(.34, .09, .1, 0, .82, -.02, C, 2), cone(.09, .55, -.25, .98, -.3, B, 4, 5), cone(.09, .3, .25, .98, -.3, B, 4, 5));
  for (const s of [-1, 1]) { g.push(ball(.33, s * .66, .36, 0, B, 4, 9, 1.15, .8, 1)); limb([s * .7, .3, 0], [s * .95, -.55, .12], .17, .13); limb([s * .95, -.55, .12], [s * .9, -1.45, .35], .13, .09); g.push(ball(.11, s * .89, -1.56, .37, BONE, 2, 6));
    limb([s * .25, -1.15, 0], [s * .34, -2.15, .25], .22, .15); limb([s * .34, -2.15, .25], [s * .3, -3.15, .05], .15, .09, B); g.push(box(.22, .14, .42, s * .3, -3.2, .15, C, 2)); }
  // what is left of his cloak
  for (let i = 0; i < 6; i++) g.push(box(.3, 1.7 + (i % 3) * .5, .03, (i - 2.5) * .24, -.75 - (i % 3) * .25, -.48 - (i % 2) * .05, i % 2 ? '#5a1a20' : '#40121a', 2, 0, (i - 2.5) * .05, .12));
  return g;
}
export class RedWay extends walk(RedColiseum) {
  get seed() { return 121; }
  trail() { return { mid: meander, rise: climb, half: z => Math.abs(z) < SPAN + 1 ? 2.5 : z < -36 ? 3.2 : 3.4, nooks: [[38, 1, 3.0, 9], [24, -1, 3.2, 9], [-24, 1, 3.0, 9], [-43, 1, 2.6, 10]], solids: [[meander(-44) + 5.2, -44, 1.6], [meander(38) + 5.7, 38, .5], [meander(-24) + 5.4, -24, 1.1]] }; }
  things(T) { this.accent = '#ffb070'; return [
    { at: [T.edge(38, 1) - 1.3, 38], h: 1.9, name: 'A field of blades', text: 'Swords and spears, standing where they were dropped. All of them are bent the same way, as if one stroke had gone through the lot.', hint: 'His sword reaches very far. Parry the gold, or roll in towards him, never away.' },
    { at: [T.edge(24, -1) + 1.6, 24], h: 1.5, name: 'A footprint', text: 'Longer than a man lying down, and pressed so deep the sand at the bottom has turned to glass.', hint: 'When he lifts his foot, be out of the red ring before it comes down.' },
    { at: [T.edge(-24, 1) - 1.6, -24], h: 2.0, name: 'A shield folded in half', text: 'Good iron, two fingers thick. Whoever held it is still under it.', hint: 'When he leaves the ground, watch where the shadow goes, and dodge the wave when it reaches you.' },
    { at: [T.edge(-43, 1) - 1.6, -43], h: 2.4, name: 'The one on the lance', text: 'He came up here alone, long ago. The lance through him is still burning, and the sand under it has not cooled.', hint: 'Nothing gets through that armour. Only the face, and only with everything you have.' }]; }
  lay(add, R, T) {
    this.dust = '#c8705a'; const Y = T.rise, g = [...deck(T, { a: START + 6, b: SPAN, c: z => Math.round(z * 1.7) % 5 ? '#9a5244' : '#8c473c', m: 2, h: .5, over: .2 }), ...deck(T, { a: -SPAN, b: END - 4, c: z => Math.round(z * 1.7) % 5 ? '#8e4a40' : '#803e38', m: 2, h: 1.2, over: .3 })];
    const lump = (x, y, z, r, c, sy = 1) => g.push(bit(new THREE.IcosahedronGeometry(r, 0), c, 2, x, y, z, R() * 6, R() * .6, R() * .6, 1, sy, 1));
    // the sand: level with the road beside it, dunes further off, gone under the bridge, and down again behind the hill
    add(ground(this.mat, -95, 95, -150, 95, (x, z) => { const dx = Math.abs(x - meander(clamp(z, END, START))), top = climb(z) * (z < -48 ? smooth(-70, -48, z) : 1), away = smooth(4.5, 20, dx);
      let y = lerp(top - .06, top * (1 - smooth(9, 34, dx)) + dune(x, z) * .9, away); if (Math.hypot(x, z - RING.z) < RING.r + 8) y = -.06;
      const k = smooth(SPAN + .6, SPAN - .6, Math.abs(z)); return lerp(y, -26 - Math.sin(x * .3) * 2, k); }, 130, 220), false);
    // the walls of the chasm
    for (const s of [-1, 1]) for (let x = -80; x <= 80; x += 3.2) { if (Math.abs(x) < 4) continue; lump(x + R(), -3 - R() * 3, s * (SPAN + .8 + R()), 2 + R() * 1.6, R() < .5 ? '#6a2624' : '#541e20', 1.6); lump(x + R() * 2, -12 - R() * 6, s * (SPAN - .3), 3 + R() * 2, '#3c1418', 1.8); }
    // the bridge: stone, broken parapets, piers into the dark
    for (let z = SPAN - .8; z > -SPAN; z -= 1.6) for (const s of [-1, 1]) { const x = s * 2.85; g.push(box(.7, .5, 1.62, x, -.3, z, DARK, 0)); if (R() < .72) g.push(box(.36, .5 + R() * .12, 1.3, x, .24, z, STONE, 0), box(.5, .12, 1.45, x, .56, z, PALE, 0)); else if (R() < .6) g.push(box(.36, .2, .5, x, .1, z + R() * .5, STONE, 0, R())); }
    for (const z of [8, -5]) for (const s of [-1, 1]) g.push(box(1.1, 27, 1.8, s * 2.0, -14, z, DARK, 0));
    for (let z = SPAN - 2; z > -SPAN; z -= 4.4) g.push(bit(new THREE.TorusGeometry(2.2, .3, 4, 14, Math.PI), DARK, 0, 0, -2.5, z, Math.PI / 2));
    // the three gates: posts, a beam, bronze hung in a row, and strings down to the rail
    this.chimes = [];
    GATES.forEach((z, k) => { for (const s of [-1, 1]) { g.push(box(.55, 5.4, .55, s * 3.1, 2.7, z, STONE, 0), box(.75, .25, .75, s * 3.1, 5.5, z, PALE, 0), cone(.28, .8, s * 3.1, 5.6, z, GILT, 4, 4));
        for (let i = 1; i < 6; i++) g.push(bar(V(s * 3.05, 5.3, z), V(s * 2.9, .65, z + (k % 2 ? -1 : 1) * i * .7), .012, .012, BONE, 2, 4)); }
      g.push(box(6.8, .32, .36, 0, 4.9, z, DARK, 0), box(6.8, .08, .42, 0, 5.1, z, GILT, 4));
      for (let i = 0; i < 9; i++) { const l = 1.15 - i * .07 - (k % 2) * .08, q = new THREE.Mesh(mergeGeometries([cyl(.008, .008, .35, 0, -.35, 0, IRON, 2, 4), cyl(.075, .075, l, 0, -.35 - l, 0, GILT, 4, 8)]), this.mat); q.position.set((i - 4) * .55, 4.75, z); this.scene.add(q); this.chimes.push({ m: q, gate: k, i, swing: 0 }); } });
    // the field of blades
    { const x = T.edge(38, 1) + .2; for (let i = 0; i < 22; i++) g.push(...relic(x + (R() - .3) * 4, 0, 38 + (R() - .5) * 6, .8 + R() * .6, -.55 + (R() - .5) * .25, 1.2)); }
    // the footprint: a rim of pushed sand round a dark glazed hollow
    { const x = T.edge(24, -1) + .5, z = 24; g.push(cyl(1.1, 1.1, .05, x, .02, z, '#3a1a1e', 2, 20), cyl(.9, .9, .05, x + .1, .02, z - 1.6, '#3a1a1e', 2, 18), box(1.9, .05, 1.6, x + .05, .045, z - .8, '#3a1a1e', 2)); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; lump(x + Math.sin(a) * 1.35, .03, z - .8 + Math.cos(a) * 2.2, .2 + R() * .18, SAND2, .6); } }
    // the folded shield
    { const x = T.edge(-24, 1) - .5, z = -24, y = Y(z); g.push(cyl(1.25, 1.25, .16, 0, 0, 0, IRON, 4, 14).applyMatrix4(M4(x, y + .75, z, -.5, 0, 1.0)), cyl(1.25, 1.25, .16, 0, 0, 0, '#4a3438', 4, 14).applyMatrix4(M4(x + .7, y + .7, z + .1, -.5, 0, -.75)), ball(.3, x + .35, y + 1.05, z, GILT, 4, 8, 1, .6, 1)); for (const k of [0, 1, 2]) g.push(ball(.09, x - .9 - k * .2, y + .08, z + .7 - k * .12, BONE, 2, 6, 1.6, .7, 1)); }
    // skulls and ribs along the way
    for (const [z, s] of [[46, -1], [31, 1], [17, -1], [-18, -1], [-33, 1]]) { const x = T.edge(z, s, .6), y = Y(z); g.push(ball(.22, x, y + .15, z, BONE, 2, 8), ball(.07, x - s * .15, y + .19, z + .1, '#2a1418', 2, 6)); for (let i = 0; i < 4; i++) g.push(bit(new THREE.TorusGeometry(.4 - i * .04, .035, 4, 10, Math.PI), BONE, 2, x + s * .5, y, z - .4 - i * .25)); }
    // low broken columns by the desert road, and banner poles going up the hill
    for (const [z, s, h] of [[52, 1, 2.6], [50, -1, 1.2], [44, -1, 3.4], [31, -1, 2.0], [17, 1, 3.0]]) { const x = T.edge(z, s, 1.3); g.push(cyl(.55, .5, h, x, 0, z, STONE, 0, 9), box(1.4, .3, 1.4, x, .15, z, DARK, 0), box(.9, .5, .9, x + s * .8, .2, z + .9, PALE, 0, R(), .4)); }
    for (const [z, s] of [[-17, -1], [-23, -1], [-29, -1], [-35, -1], [-30, 1], [-36, 1]]) { const x = T.edge(z, s, .5), y = Y(z); g.push(cyl(.07, .05, 3.6, x, y - .2, z, IRON, 4, 6), box(.9, .06, .06, x, y + 3.3, z, IRON, 4)); for (let i = 0; i < 3; i++) g.push(box(.26, 1.1 + R() * .9, .02, x + (i - 1) * .28, y + 2.7 - R() * .3, z, i % 2 ? '#8a1c22' : '#64141c', 2, 0, (R() - .5) * .2)); }
    // rocks that hold the hill up
    along(T, 1, 1.6, 3.2, (x, z, r, l, i, y) => { if (z > -16 || Math.abs(z + 43) < 6) return; lump(x + 1.6 + R(), y - .4, z, 1.2 + R(), i % 2 ? '#6a2a28' : '#582224', 1.3); }, -16, END - 4);
    along(T, -1, 1.4, 3.0, (x, z, r, l, i, y) => { if (z > -16) return; lump(x - 1.6 - R(), y - .6, z, 1.3 + R(), i % 2 ? '#6a2a28' : '#582224', 1.4); lump(x - 4 - R(), y - 3, z + R(), 2 + R(), '#4a1c20', 1.5); }, -16, END - 4);
    add(g);
    // the one on the lance, on his mound at the top of the hill
    { const x = meander(-44) + 5.2, z = -44, y = TOP, h = [];
      for (let i = 0; i < 16; i++) { const a = R() * TAU, d = R() * 1.5; h.push(bit(new THREE.IcosahedronGeometry(.45 + R() * .5, 0), i % 2 ? '#4a2024' : '#5a2a2a', 2, x + Math.sin(a) * d, y + .1 + (1.5 - d) * .35, z + Math.cos(a) * d, R() * 6, R(), R())); }
      // the lance comes up out of the mound leaning towards the road and goes in at his back: the point and a good length of it stand out of his chest
      const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(.62, -.42, 0, 'YXZ')), up = V(0, 1, 0).applyQuaternion(lean), at = V(x, y + 3.9, z), foot = at.clone().addScaledVector(up, -4.1);
      const M = new THREE.Matrix4().compose(foot, lean, V(1.05, 1.05, 1.05)); h.push(...lance().map(q => q.applyMatrix4(M)));
      const B = new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, -.42, .1, 'YXZ')), V(1.2, 1.2, 1.2)); h.push(...impaled().map(q => q.applyMatrix4(B)));
      h.push(bit(new THREE.TorusGeometry(.17, .09, 5, 12), '#8a0a12', 2, 0, 0, 0).applyMatrix4(new THREE.Matrix4().compose(at.clone().addScaledVector(up, .5), lean.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))), V(1.2, 1.2, 1.2))));
      add(h); this.lanceAt = k => foot.clone().addScaledVector(up, LANCE * 1.05 * k); this.body = at;
      add(pools([[x, z, 4.2, [.55, .16, .03]]], y + .06), false); }
    // the coliseum below, and dunes of ruins round it
    { const c = coliseum(0, RING.z, RING.r, 5, a => a < .34 || a > TAU - .34); add(c, false); }
    { const far = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 62 + R() * 45, x = Math.sin(a) * d, z = Math.cos(a) * d - 20; if (Math.abs(x) < 34 && (z < -60 || z > 0)) continue; /* never between the eye and the road or the coliseum */ const h = 4 + R() * 12; far.push(box(1.4 + R() * 2, h, 1.4 + R() * 2, x, h / 2 - 1, z, i % 2 ? DARK : '#4a2a2e', 2, R() * 3, (R() - .5) * .3)); } add(far, false); }
    add(pools([[0, RING.z, 20, [.14, .04, .02]]], .05), false);
    for (const m of stones(R, 150, DARK, this.mat, i => { const s = i % 2 ? 1 : -1, z = START - R() * 100; return Math.abs(z) < SPAN + 1 ? null : [T.edge(z, s, .1 + R() * 1.4), Y(z) + .03, z, .05 + R() * R() * .28]; })) add(m);
    this.haze(.8);
  }
  fresh() { this.said = 0; this.beat = 0; this.wait = 0; this.gate = -1; this.near = 0; }
  /** the bridge playing to whoever is near: a tune that goes on by itself, louder half way over, and a chord from every gate he passes under */
  music(g, dt, z) {
    const A = g.audio, k = smooth(SPAN + 16, SPAN - 7, Math.abs(z)); this.near = k;
    if (k > .02 && (this.wait -= dt) <= 0) { this.wait = .46; const n = TUNE_[this.beat++ % TUNE_.length]; if (n >= 0) { const f = NOTES[n]; A.tone(f, f * .998, 2.2, .15 * k, 'sine', { out: A.mus, wet: .9, a: .006 }); A.tone(f * 2, f * 1.996, 1.1, .045 * k, 'triangle', { out: A.mus, wet: .9 }); if (this.beat % 8 === 1) A.tone(f / 4, f / 4, 3.4, .12 * k, 'sine', { out: A.mus, wet: .6, a: .5 }); const c = this.chimes[((this.beat >> 3) % 3) * 9 + n]; if (c) c.swing = 1; } }
    GATES.forEach((q, i) => { if (z < q && this.gate < i) { this.gate = i; [0, 2, 4, 7].forEach((n, j) => A.tone(NOTES[(n + i) % NOTES.length], NOTES[(n + i) % NOTES.length], 2.6, .1, 'triangle', { out: A.mus, wet: 1, at: j * .11 })); this.chimes.filter(c => c.gate === i).forEach(c => c.swing = 1.4); g.fx.puff(V(0, .1, q), '#c8705a', 5, .6, 2, .5); } });
  }
  /** every step of the walk */
  tick(g, dt, z) {
    this.music(g, dt, z); const at = k => this.lanceAt(k).add(V(0, this.scene.position.y, 0)); /* the scenery slides down as he climbs */ if ((this.fire = (this.fire || 0) - dt) <= 0) { this.fire = .035; burn(g.fx, at, z < -12 ? 4 : 1, z < -12 ? 2.1 : 1.3); }
    if (z < -20 && (this.flick = (this.flick || 0) - dt) <= 0) { this.flick = rand(.18, .34); const p = at(.86); lights.flash(p, '#ff7a1e', 9, .4, rand(1.0, 1.5)); if (Math.random() < .2) g.audio.noise(.3, .05 * smooth(-12, -40, z), 1400, 500, { Q: .8 }); }
  }
  live(dt) { for (const c of this.chimes) { c.swing = Math.max(0, c.swing - dt * .45); c.m.rotation.x = Math.sin(this.t * 1.3 + c.i + c.gate * 2) * .03 + Math.sin(this.t * 6 + c.i) * c.swing * .22; } }
}
