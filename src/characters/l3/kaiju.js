// P01, a besta que a flauta Oceano Cinza ergue do chão: um réptil colossal e ereto, escamas cinza-ardósia, duas fileiras de placas
// em lasca nas costas. Antes do raio as placas acendem em azul, da cauda até a nuca: é o corpo dela, não um aviso de tela.
// Desenho próprio: focinho longo, dois chifres para trás, papada, pernas de ave e a cauda em clava. Uns 24 m de pé.
// state: 'idle' 'walk' 'dying' 'buried' (debaixo da terra); golpes em `act = { id, t }`: emerge (3,6 s), beam (carrega 2,2 s, o raio de 2,4 a 4,2 s),
// stomp (1,1 s), tail (1,3 s), claw (1 s). O raio: chame fx(dt, camera); this.aim (Vector3) diz para onde, this.beamK e this.hitPoint dizem o que ele faz.
import * as THREE from 'three';
import { S, snap, wind } from '../hunts/creature.js'; import { Sculpted, HIDE as H, sculpt, blades } from './sculpt.js'; import { Beam } from './beam.js'; import { V, clamp, lerp, smooth, rng, TAU } from '../../core/math.js';

const C = { skin: '#474e58', skin2: '#3a404a', dark: '#22262e', belly: '#6e7076', plate: '#2b313c', edge: '#5b6676', glow: '#1f8cff', hot: '#9fe4ff', eye: '#7fd8ff', tooth: '#cfc8b4', gum: '#3c1c22', claw: '#15161a', horn: '#77736a' };
const sides = [['L', 1], ['R', -1]];
/** a thin crystal shard standing on the back: base at the origin, leaning to -z */
function shard(h, w, color, thick = .07, m = H) {
  const pts = [[0, 0, w * .5], [0, h * .34, w * .30], [0, h * .55, w * .42], [0, h, -w * .50], [0, h * .52, -w * .30], [0, h * .40, -w * .62], [0, 0, -w * .5]], P = [], mid = [h * .0, h * .34, -w * .04];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (const s of [1, -1]) { const c = [s * thick * w, mid[1], mid[2]]; P.push(...(s > 0 ? [c, a, b] : [c, b, a]).flat()); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  const n = P.length / 3, col = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
  g.setAttribute('aColor', new THREE.BufferAttribute(a, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(n).fill(m), 1)); g.setAttribute('aSN', g.attributes.normal.clone()); return g;
}
export class Kaiju extends Sculpted {
  constructor(size = 6) {
    super({ out: .006, gloss: .16, rim: .3 }); this.size = size; this.state = 'idle'; this.act = null; this.aim = null;
    const bones = [['root', null, [0, 0, 0]], ['hips', 'root', [0, 1.70, -.30]], ['spine', 'hips', [0, 2.15, -.12]], ['chest', 'spine', [0, 2.70, .15]], ['neck1', 'chest', [0, 3.12, .40]], ['neck2', 'neck1', [0, 3.42, .62]], ['head', 'neck2', [0, 3.66, .86]], ['jaw', 'head', [0, 3.56, .98]],
      ['tail1', 'hips', [0, 1.52, -.72]], ['tail2', 'tail1', [0, 1.10, -1.22]], ['tail3', 'tail2', [0, .70, -1.75]], ['tail4', 'tail3', [0, .42, -2.35]], ['tail5', 'tail4', [0, .26, -2.95]], ['tail6', 'tail5', [0, .22, -3.50]]];
    for (const [s, k] of sides) bones.push(['up' + s, 'chest', [k * .66, 2.78, .28]], ['fo' + s, 'up' + s, [k * .90, 2.14, .24]], ['ha' + s, 'fo' + s, [k * .88, 1.70, .70]],
      ['th' + s, 'hips', [k * .44, 1.62, -.30]], ['sh' + s, 'th' + s, [k * .60, 1.02, .20]], ['hk' + s, 'sh' + s, [k * .60, .48, -.32]]);
    const p = (b, a, to, r, r1, color = C.skin, o = {}) => ({ b, a, c: to, r, r1, color, ...o });
    const body = [
      p('hips', [0, 1.66, -.42], [0, 1.78, -.18], .50, .50, C.skin, { s: [1.05, 1, 1] }), p('spine', [0, 1.80, -.20], [0, 2.40, .04], .46, .52), p('chest', [0, 2.45, .02], [0, 2.82, .20], .56, .50, C.skin, { s: [1.22, 1, .9] }),
      p('spine', [0, 1.72, .08], [0, 2.30, .28], .34, .34, C.belly), p('chest', [0, 2.35, .34], [0, 2.80, .46], .32, .26, C.belly),
      ...[-1, 1].map(k => p('chest', [k * .38, 2.92, .10], [k * .62, 2.80, .24], .28, .24)),
      p('neck1', [0, 2.90, .26], [0, 3.40, .60], .36, .26), p('neck1', [0, 2.82, .52], [0, 3.30, .78], .20, .14, C.belly), p('neck2', [0, 3.38, .58], [0, 3.66, .86], .26, .22),
      // the skull: heavy brow, long snout
      p('head', [0, 3.70, .88], [0, 3.71, 1.08], .235, .200), p('head', [0, 3.69, 1.10], [0, 3.605, 1.70], .130, .070, C.skin, { s: [1.15, .85, 1], k: .08 }),
      ...[-1, 1].flatMap(k => [p('head', [k * .09, 3.855, 1.20], [k * .21, 3.82, .94], .050, .080, C.skin2, { k: .07 }), p('head', [k * .16, 3.62, .96], [k * .085, 3.60, 1.22], .12, .06)]),
      ...sides.flatMap(([s, k]) => [
        p('up' + s, [k * .62, 2.82, .26], [k * .90, 2.14, .24], .235, .135), p('fo' + s, [k * .90, 2.14, .24], [k * .88, 1.72, .68], .160, .100, C.skin, { k: .09 }),
        p('ha' + s, [k * .88, 1.70, .70], [k * .87, 1.55, .84], .105, .125, C.skin2, { s: [1.1, .9, 1] }),
        ...[-1, 0, 1].map(i => p('ha' + s, [k * .87 + i * .09, 1.55, .86], [k * .87 + i * .15, 1.36, 1.00], .055, .032, C.skin2, { k: .03 })),
        p('th' + s, [k * .40, 1.66, -.34], [k * .60, 1.04, .14], .40, .22, C.skin, { s: [.8, 1, 1] }), p('sh' + s, [k * .60, 1.02, .20], [k * .60, .50, -.30], .225, .130, C.skin, { k: .11 }), p('hk' + s, [k * .60, .48, -.32], [k * .60, .16, -.04], .130, .145, C.skin2),
        ...[-1, 0, 1].map(i => p('hk' + s, [k * .60, .14, -.04], [k * .60 + i * .24, .075, .40 - Math.abs(i) * .1], .13, .07, C.skin2, { k: .08 })), p('hk' + s, [k * .60, .16, -.08], [k * .68, .07, -.34], .09, .05, C.skin2),
      ]),
      p('tail1', [0, 1.62, -.56], [0, 1.10, -1.22], .46, .34), p('tail2', [0, 1.10, -1.22], [0, .70, -1.75], .34, .245), p('tail3', [0, .70, -1.75], [0, .42, -2.35], .245, .180, C.skin, { k: .09 }), p('tail4', [0, .42, -2.35], [0, .26, -2.95], .180, .130, C.skin, { k: .07 }), p('tail5', [0, .26, -2.95], [0, .22, -3.50], .130, .105, C.skin, { k: .06 }), p('tail6', [0, .22, -3.50], [0, .24, -3.88], .17, .15, C.skin2, { k: .06 }),
    ];
    const jaw = [p('jaw', [0, 3.52, .94], [0, 3.42, 1.58], .120, .060, C.skin, { s: [1.15, .75, 1] }), p('jaw', [-.11, 3.55, .94], [.11, 3.55, .94], .11, .11), p('jaw', [0, 3.42, .92], [0, 3.36, 1.20], .10, .05, C.belly)];
    const dark = new THREE.Color(C.dark), belly = new THREE.Color(C.belly);
    const noise = (x, y, z) => Math.sin(x * 9 + Math.sin(y * 7)) * Math.sin(y * 8 + Math.sin(z * 11)) * Math.sin(z * 7 + Math.sin(x * 10));
    const paint = (q, n, col) => {
      col.lerp(dark, smooth(.1, .5, noise(q.x, q.y, q.z)) * .5 + smooth(.4, .95, n.y) * .25);
      // the throat and belly are banded in broad plates
      if (n.z > .35 && Math.abs(q.x) < .36 && q.y > 1.5 && q.y < 3.5 && q.z > .1) { col.lerp(belly, .55); if ((q.y * 7.2) % 1 < .16) col.lerp(dark, .7); }
    };
    const scutes = (q, n, R) => {
      if (n.z > .5 && Math.abs(q.x) < .36 && q.y > 1.5 && q.y < 3.5) return null; if (q.y > 3.45 && q.z > 1.15) return null; if (q.y < .22) return null;
      const big = clamp((q.y - .4) / 2.4, .25, 1); return { dir: V(0, -.75, -1), len: (.09 + R() * .09) * big + .03, w: (.030 + R() * .02) * big + .008, lift: .20, color: R() < .45 ? C.skin2 : R() < .2 ? C.edge : C.skin };
    };
    const built = this.skin(bones, [{ parts: body, cell: .033, k: .17, paint }, { parts: jaw, cell: .018, paint }], { fur: [[0, scutes, { every: 3 }]] });

    // energy under the scales: thin blue seams on the flanks and throat that only show while it charges
    const veins = blades(built.geos[0], (q, n, R) => {
      const flank = Math.abs(n.x) > .5 && q.y > 1.5 && q.y < 3.0 && q.z > -.8, throat = n.z > .4 && q.y > 2.6 && q.y < 3.5 && q.z > .4;
      if (!flank && !throat || Math.sin(q.y * 11 + q.z * 6) < .55) return null; return { dir: V(0, -.3, 1), len: .10 + R() * .08, w: .008, lift: .10, color: C.glow, m: 7 };
    }, { every: 5, seed: 40 });
    { const g = new THREE.BufferGeometry(), f = (nm, a, k) => g.setAttribute(nm, new THREE.BufferAttribute(a, k)); f('position', new Float32Array(veins.P), 3); f('normal', new Float32Array(veins.N), 3); f('aSN', new Float32Array(veins.N), 3); f('aColor', veins.C, 3); f('aMat', veins.M, 1); f('skinIndex', veins.S, 4); f('skinWeight', veins.W, 4); f('aFold', new Float32Array(veins.P.length / 3 * 4), 4); g.setIndex(veins.I);
      const o = this.veins = new THREE.SkinnedMesh(g, this.mat); o.frustumCulled = false; o.layers.enable(2); this.body.add(o); o.bind(this.skeleton, new THREE.Matrix4()); o.visible = false; }

    // the plates: two staggered rows down the back, from the nape to the middle of the tail; each has its own glowing heart
    this.plates = [];
    const R = rng(12), RIDGE = [['neck2', 3.62, .60, .34], ['neck1', 3.40, .34, .48], ['chest', 3.22, .06, .66], ['chest', 3.06, -.20, .88], ['chest', 2.78, -.38, 1.02], ['spine', 2.46, -.46, 1.08], ['spine', 2.14, -.58, .98], ['hips', 1.98, -.76, .84], ['tail1', 1.66, -.98, .68], ['tail1', 1.36, -1.26, .56], ['tail2', 1.08, -1.56, .46], ['tail3', .80, -1.92, .36], ['tail3', .62, -2.22, .30], ['tail4', .48, -2.60, .24]];
    RIDGE.forEach(([bone, y, z, h], i) => {
      for (const k of [-1, 1]) {
        const hh = h * (k > 0 ? 1 : .72) * (.85 + R() * .3), at = V(k * (.09 + h * .06), y - (k > 0 ? 0 : .05), z - (k > 0 ? 0 : .12)), rot = new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromEuler(new THREE.Euler(-.45 - (i > 7 ? .3 : 0), 0, -k * (.22 + R() * .08))), V(1, 1, 1));
        const r = this.rest[bone], hang = g => this.part([g.applyMatrix4(rot).translate(-r[0], -r[1], -r[2])], this.bones[bone]);
        hang(shard(hh, hh * .62, C.plate));
        const lit = [shard(hh * .80, hh * .36, C.glow, .34, 7), shard(hh * 1.04, hh * .10, C.hot, 1.15, 7)].map(g => { const j = this.joint(this.bones[bone]); this.part([g.applyMatrix4(rot).translate(-r[0], -r[1], -r[2])], j); j.visible = false; return j; }); this.plates.push({ lit, order: (RIDGE.length - 1 - i) / RIDGE.length });
      }
    });

    for (const [s, k] of sides) {
      this.on('head', [S.ball(C.dark, .058, k * .175, 3.752, 1.175, .8, .65, 1.2, H, 10), S.ball(C.eye, .032, k * .200, 3.752, 1.19, .6, .7, 1.1, 7, 10), S.ball(C.dark, .012, k * .218, 3.752, 1.198, .5, 1.8, .6, H, 6),
        S.rod(C.horn, [k * .14, 3.84, .94], [k * .26, 4.02, .66], .075, .048, H, 7), S.cone(C.horn, [k * .26, 4.02, .66], [k * .30, 4.08, .28], .048, H, 7), S.cone(C.horn, [k * .20, 3.66, .88], [k * .40, 3.62, .58], .045, H, 5),
        S.ball(C.dark, .030, k * .060, 3.665, 1.715, 1, .7, 1.2, H, 6),
        ...Array.from({ length: 8 }, (_, i) => { const z = 1.20 + i * .065, x = lerp(.135, .068, i / 7), big = i === 5 || i === 1; return S.cone(C.tooth, [k * x, 3.560 - i * .004, z], [k * x * 1.02, 3.560 - i * .004 - (big ? .10 : .05 + (i % 2) * .016), z + .008], big ? .022 : .015, H, 5); })]);
      this.on('jaw', Array.from({ length: 7 }, (_, i) => { const z = 1.17 + i * .062, x = lerp(.122, .052, i / 6); return S.cone(C.tooth, [k * x, 3.475 - i * .008, z], [k * x, 3.475 - i * .008 + (i === 5 ? .085 : .042), z], i === 5 ? .019 : .012, H, 5); }));
      this.on('ha' + s, [-1, 0, 1].map(i => S.cone(C.claw, [k * .87 + i * .15, 1.37, .995], [k * .87 + i * .18, 1.13, 1.00], .040, H, 6)));
      this.on('hk' + s, [...[-1, 0, 1].map(i => S.cone(C.claw, [k * .60 + i * .24, .08, .40 - Math.abs(i) * .1], [k * .60 + i * .29, .0, .60 - Math.abs(i) * .11], .060, H, 6)), S.cone(C.claw, [k * .68, .07, -.34], [k * .72, .0, -.48], .042, H, 5)]);
      this.on('up' + s, [S.cone(C.horn, [k * .98, 2.30, .16], [k * 1.22, 2.36, -.16], .06, H, 5), S.cone(C.horn, [k * .94, 2.48, .14], [k * 1.14, 2.58, -.12], .05, H, 5)]);
    }
    this.on('head', [S.rod(C.gum, [0, 3.55, 1.08], [0, 3.555, 1.62], .075, .042, H, 8)]); this.on('jaw', [S.rod(C.gum, [0, 3.475, 1.02], [0, 3.455, 1.55], .075, .032, H, 8)]);
    // the club of the tail
    this.on('tail6', [[0, .42, -3.70], [.20, .28, -3.78], [-.20, .28, -3.78], [.11, .30, -3.98], [-.11, .30, -3.98], [0, .24, -4.06]].map(([x, y, z]) => S.cone(C.horn, [x * .4, .24 + (y - .24) * .35, -3.74 + (z + 3.74) * .3], [x * 1.35, .24 + (y - .24) * 1.9, -3.74 + (z + 3.74) * 1.6], .06, H, 5)));
    this.pin('head', 'head', 0, 3.70, 1.10); this.pin('mouth', 'head', 0, 3.50, 1.64); this.pin('chest', 'chest', 0, 2.65, .55); this.pin('neck', 'neck2', 0, 3.45, .70); this.pin('hips', 'hips', 0, 1.70, -.30); this.pin('tailTip', 'tail6', 0, .24, -3.90);
    for (const [s, k] of sides) { this.pin('ha' + s, 'ha' + s, k * .87, 1.45, .95); this.pin('ft' + s, 'hk' + s, k * .60, .06, .20); }
    this.body.scale.setScalar(size);
    const z = size; this.cap('chest', [0, 1.7 * z, -.2 * z], [0, 2.8 * z, .2 * z], .55 * z); this.cap('head', [0, 3.7 * z, .9 * z], [0, 3.6 * z, 1.65 * z], .22 * z); this.cap('legL', [.5 * z, 1.5 * z, -.2 * z], [.6 * z, .2 * z, 0], .26 * z); this.cap('legR', [-.5 * z, 1.5 * z, -.2 * z], [-.6 * z, .2 * z, 0], .26 * z);
    this.beam = new Beam(); this.group.add(this.beam.group); this.beamK = 0; this.hitPoint = V(); this.P = {}; this.ph = 0; this.charge = 0; this.animate(1);
  }
  animate(dt, B) {
    const b = this.bones, P = this.P, t = this.t, act = this.act ?? (B?.st === 'attack' ? { id: B.aid, t: B.at } : null), st = B ? (['dying', 'exec', 'execDown', 'yield'].includes(B.st) ? 'dying' : this.state) : this.state;
    const W = { pitch: 0, neck: 0, head: 0, jaw: .08 + Math.max(0, Math.sin(t * 1.1)) * .08, stride: 0, rate: 0, die: 0, sink: st === 'buried' ? 1 : 0, twist: 0, tailSwing: 0, charge: 0, beam: 0, raise: 0, z: 0 };
    const arm = { L: { x: 0, z: .02, e: 0 }, R: { x: 0, z: .02, e: 0 } };
    if (st === 'walk') Object.assign(W, { stride: .42, rate: 1.9, pitch: .05 }); else if (st === 'dying') W.die = 1;
    if (act?.id === 'emerge') { const u = act.t; W.sink = 1 - smooth(.2, 2.6, u); W.jaw = .1 + smooth(2.3, 2.7, u) * (1 - smooth(3.3, 3.6, u)) * .85; W.neck = -smooth(2.2, 2.7, u) * (1 - smooth(3.2, 3.6, u)) * .5; for (const k in arm) arm[k] = { x: -smooth(1.6, 2.6, u) * (1 - smooth(3, 3.6, u)) * .8, z: .02 + .4 * smooth(2.2, 2.7, u) * (1 - smooth(3.2, 3.6, u)), e: -.2 }; }
    else if (act?.id === 'beam') {
      const u = act.t, wind_ = smooth(.2, 2.1, u) * (1 - smooth(2.15, 2.4, u)), fire = smooth(2.35, 2.5, u) * (1 - smooth(4.1, 4.4, u));
      W.charge = smooth(.1, 2.2, u) * (1 - smooth(4.2, 4.9, u)); W.beam = fire; W.neck = -wind_ * .55 + fire * .34; W.head = -wind_ * .2 + fire * .04; W.pitch = -wind_ * .14 + fire * .10; W.jaw = .1 + wind_ * .18 + fire * .9;
    } else if (act?.id === 'stomp') { const w = wind(act.t, 1.1, .9), h = snap(act.t, 1.1, .7); W.raise = w; W.pitch = -w * .08 + h * .16; W.jaw = .1 + h * .6; for (const k in arm) arm[k] = { x: -w * .5 + h * .3, z: .02 + w * .25, e: -w * .3 }; }
    else if (act?.id === 'tail') { const w = wind(act.t, 1.3, 1), k = smooth(1.05, 1.55, act.t) * (1 - smooth(1.9, 2.6, act.t)); W.twist = -w * .5 + k * .85; W.tailSwing = -w * .5 + k * 1.3; }
    else if (act?.id === 'claw') { const w = wind(act.t, 1, .8), h = snap(act.t, 1, .6); arm.L = { x: -w * 1.6 - h * .6, z: .02 + w * .35, e: -w * .9 }; W.twist = w * .3 - h * .4; W.pitch = h * .14; W.z = h * .25; }
    const q = dt >= 1 ? 1 : 1 - Math.exp(-(act ? 9 : st === 'dying' ? 1.2 : 4) * dt); for (const n in W) P[n] = n === 'rate' ? W[n] : (P[n] ?? W[n]) + (W[n] - (P[n] ?? W[n])) * q;
    for (const k in arm) { const o = P['a' + k] ||= { ...arm[k] }; for (const n in o) o[n] += (arm[k][n] - o[n]) * q; }
    this.ph += dt * P.rate; const die = P.die, br = Math.sin(t * .9) * .018 * (1 - die);
    b.root.position.set(die * .7, -P.sink * 4.6 - die * .35 + Math.abs(Math.sin(this.ph)) * .10 * P.stride, P.z); b.root.rotation.z = die * 1.35; b.root.position.y += die * .55;
    b.hips.position.y = 1.70 + br; b.hips.rotation.set(P.pitch * .5, P.twist * .4, Math.sin(this.ph) * .05 * P.stride);
    b.spine.rotation.set(P.pitch * .4 + br, P.twist * .4, 0); b.chest.rotation.set(P.pitch * .5 + br, P.twist * .45, -Math.sin(this.ph) * .04 * P.stride);
    b.neck1.rotation.set(P.neck * .45 - P.pitch * .3, Math.sin(t * .45) * .10 * (1 - die) * (1 - P.beam) - P.twist * .3, 0); b.neck2.rotation.set(P.neck * .35, Math.sin(t * .45 - .6) * .10 * (1 - die) * (1 - P.beam) - P.twist * .3, 0); b.head.rotation.set(P.head + P.neck * .1 - P.pitch * .4 + die * .15, Math.sin(t * .45 - 1.2) * .10 * (1 - die) * (1 - P.beam), Math.sin(t * .31) * .03 * (1 - die)); b.jaw.rotation.x = P.jaw * .55;
    for (let i = 1; i <= 6; i++) { const j = b['tail' + i]; j.rotation.set(die * .03 * i - P.pitch * (i === 1 ? .8 : 0), (Math.sin(t * .8 - i * .7) * .05 * (1 + P.stride) + P.tailSwing * (.16 + i * .05) - P.twist * (i === 1 ? .8 : 0)) * (1 - die), 0); }
    for (const [s, k] of sides) {
      const ph = this.ph + (k > 0 ? 0 : Math.PI), w = Math.sin(ph) * P.stride * .7, up = Math.max(0, Math.cos(ph)) * P.stride, a = P['a' + s], lift = k > 0 ? P.raise : 0;
      b['up' + s].rotation.set(a.x - w * .35 - die * .3, 0, k * (a.z + die * .2)); b['fo' + s].rotation.x = a.e - Math.sin(t * 1.2 + k) * .03; b['ha' + s].rotation.x = Math.sin(t * 1.5 + k * 2) * .06 * (1 - die);
      b['th' + s].rotation.set(-w - b.hips.rotation.x - lift * .9, -b.hips.rotation.y, -b.hips.rotation.z + k * die * .1); b['sh' + s].rotation.x = up * .7 + lift * .9; b['hk' + s].rotation.x = -up * .5 + w * .3 - lift * .3 + die * .3;
    }
    this.charge = P.charge; this.beamK = P.beam;
    // the light climbs the back from the tail; it flickers a little at the edge of the climb
    for (const pl of this.plates) { const on = this.charge * 1.15 - pl.order; pl.lit[0].visible = on > .02 && (on > .12 || Math.sin(t * 37 + pl.order * 50) > 0); pl.lit[1].visible = on > .12; }
    this.veins.visible = this.charge > .45 && (this.charge > .6 || Math.sin(t * 41) > 0);
  }
  /** the beam out of the mouth; this.aim (a point in the world) bends it, else it follows the snout down to the ground */
  fx(dt, camera) {
    const k = this.beamK; if (k < .02) { this.beam.group.visible = false; return; }
    this.group.updateMatrixWorld(true); const from = this.rig.world('mouth', V()), head = this.rig.world('head', V()), dir = this.aim ? this.aim.clone().sub(from).normalize() : from.clone().sub(head).normalize();
    const len = dir.y < -.02 ? Math.min(160, -from.y / dir.y) : 120; this.hitPoint.copy(from).addScaledVector(dir, len);
    // the group that holds the creature is turned and moved: the beam is laid in the world, so undo it
    const g = this.beam.group; g.matrixAutoUpdate = g.matrixWorldAutoUpdate = false; this.beam.set(from, dir, len, .055 * this.size * (1 + Math.sin(this.t * 55) * .08), k); g.updateMatrix(); g.matrixWorld.copy(g.matrix); for (const c of g.children) c.matrixWorld.multiplyMatrices(g.matrixWorld, (c.updateMatrix(), c.matrix));
  }
  dispose() { this.beam.dispose(); super.dispose(); }
}
