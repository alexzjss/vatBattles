// 333, a criatura que sai do cadáver do lobo: alta, humanoide, podre. Magra de se contar os ossos, braços até abaixo dos joelhos,
// garras, a juba negra do bicho ainda nas costas e farrapos de pele pendurados. 2,7 m de pé, curvada.
// state: 'corpse' (só a carcaça do lobo, sem nada dela) 'idle' 'walk' 'dying'; golpes em `act = { id, t }`:
// emerge (rompe a carcaça e se ergue, 3,4 s), claw (.6 e .95 s), slam (as duas mãos, .9 s), howl (o grito, .4 a 2 s).
import * as THREE from 'three';
import { S, snap, wind } from '../hunts/creature.js'; import { Sculpted, HIDE as H } from './sculpt.js'; import { Wolf } from './wolf.js'; import { V, clamp, lerp, smooth, rng, TAU } from '../../core/math.js';

const C = { skin: '#77786a', skin2: '#5d5f55', rot: '#4a3b38', raw: '#5e2a28', dark: '#26231f', bone: '#c2b99c', claw: '#1c1712', fur: '#15121a', eye: '#c6e26a', tooth: '#d5c99c', hole: '#120a0a' };
const sides = [['L', 1], ['R', -1]];
export class Rotten extends Sculpted {
  constructor(size = 1) {
    super({ out: .006, gloss: .22, rim: .26 }); this.size = size; this.state = 'idle'; this.act = null;
    const bones = [['root', null, [0, 0, 0]], ['hips', 'root', [0, 1.32, -.08]], ['spine', 'hips', [0, 1.60, -.10]], ['chest', 'spine', [0, 1.92, .02]], ['neck', 'chest', [0, 2.14, .18]], ['head', 'neck', [0, 2.26, .38]], ['jaw', 'head', [0, 2.22, .46]]];
    for (const [s, k] of sides) bones.push(['up' + s, 'chest', [k * .30, 2.04, .04]], ['fo' + s, 'up' + s, [k * .48, 1.52, -.04]], ['ha' + s, 'fo' + s, [k * .55, 1.00, .10]],
      ['th' + s, 'hips', [k * .14, 1.28, -.08]], ['sh' + s, 'th' + s, [k * .19, .76, .12]], ['ft' + s, 'sh' + s, [k * .20, .28, -.14]]);
    const p = (b, a, to, r, r1, color = C.skin, o = {}) => ({ b, a, c: to, r, r1, color, ...o }), R = rng(17);
    const parts = [
      // a hollow belly under a wide, bony cage
      p('hips', [0, 1.34, -.08], [0, 1.24, -.06], .13, .10, C.skin2, { s: [1.15, 1, .8] }), p('spine', [0, 1.36, -.10], [0, 1.74, -.10], .072, .085, C.skin2),
      p('chest', [0, 1.80, -.04], [0, 2.02, .02], .165, .175, C.skin, { s: [1.35, 1, .82] }), p('chest', [0, 2.04, -.08], [0, 2.14, .10], .15, .08, C.skin2),
      ...sides.flatMap(([, k]) => [p('chest', [k * .10, 1.95, .14], [k * .25, 2.05, .06], .062, .08), p('chest', [k * .06, 2.08, -.10], [k * .28, 2.08, 0], .07, .085)]),
      // the ribs stand out, and the backbone
      ...sides.flatMap(([, k]) => [0, 1, 2, 3, 4].flatMap(i => { const y = 1.95 - i * .075, w = .225 - Math.abs(i - 1) * .016; return [p('chest', [0, y + .02, -.175], [k * w, y - .01, -.04], .022, .024, C.skin, { k: .02 }), p('chest', [k * w, y - .01, -.04], [k * .05, y - .075, .135], .024, .014, C.skin, { k: .02 })]; })),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => p(i < 3 ? 'spine' : i < 7 ? 'chest' : 'neck', [0, 1.45 + i * .095, -.19 - (i > 3 ? .02 : 0) + (i > 5 ? (i - 5) * .09 : 0)], [0, 1.47 + i * .095, -.20 + (i > 5 ? (i - 5) * .09 : 0)], .034, .03, C.bone, { k: .03 })),
      p('neck', [0, 2.08, .08], [0, 2.26, .36], .085, .062, C.skin2),
      // a long skull, half beast half man: deep sockets, no lips, a broken muzzle
      p('head', [0, 2.31, .40], [0, 2.31, .47], .108, .100), p('head', [0, 2.27, .50], [0, 2.215, .70], .062, .036, C.skin2, { k: .03 }),
      ...sides.flatMap(([, k]) => [p('head', [k * .070, 2.25, .46], [k * .048, 2.23, .56], .040, .022), p('head', [k * .020, 2.345, .545], [k * .088, 2.335, .46], .020, .030, C.skin, { k: .025 })]),
      ...sides.map(([, k]) => ({ b: 'head', a: [k * .052, 2.297, .565], c: [k * .052, 2.297, .565], r: .033, cut: true, k: .015, color: C.hole })),
      // wounds torn into the flank and the shoulder
      { b: 'chest', a: [.25, 1.80, .08], c: [.21, 1.70, .14], r: .070, cut: true, k: .025, color: C.raw }, { b: 'spine', a: [-.07, 1.55, .0], c: [-.05, 1.48, .0], r: .060, cut: true, k: .02, color: C.raw }, { b: 'chest', a: [-.33, 2.13, -.08], c: [-.33, 2.13, -.08], r: .065, cut: true, k: .02, color: C.raw },
      ...sides.flatMap(([s, k]) => [
        // arms: long, knotted at the joints, the forearm heavier than the upper arm
        p('up' + s, [k * .28, 2.04, .02], [k * .34, 1.96, .0], .092, .072), p('up' + s, [k * .33, 1.98, .02], [k * .48, 1.52, -.04], .062, .040), p('up' + s, [k * .48, 1.53, -.05], [k * .48, 1.50, -.06], .058, .05, C.skin2, { k: .03 }),
        p('fo' + s, [k * .48, 1.52, -.04], [k * .52, 1.28, .03], .048, .068), p('fo' + s, [k * .52, 1.28, .03], [k * .55, 1.00, .10], .068, .032),
        p('ha' + s, [k * .55, 1.00, .10], [k * .56, .89, .13], .040, .052, C.skin2, { s: [.75, 1, 1.15], k: .03 }),
        ...[0, 1, 2, 3].flatMap(i => { const z = .045 + i * .058, x = k * (.565 - (i === 0 || i === 3 ? .012 : 0)); return [p('ha' + s, [x, .91, z + .02], [x + k * .012, .76, z + .03], .019, .016, C.skin2, { k: .018 }), p('ha' + s, [x + k * .012, .76, z + .03], [x - k * .008, .66, z + .06], .016, .010, C.dark, { k: .012 })]; }),
        p('ha' + s, [k * .53, .97, .15], [k * .46, .85, .23], .022, .012, C.skin2, { k: .02 }),
        // legs bent like the beast's
        p('th' + s, [k * .13, 1.30, -.08], [k * .19, .76, .12], .098, .048), p('sh' + s, [k * .19, .78, .12], [k * .19, .73, .12], .057, .05, C.skin2, { k: .03 }), p('sh' + s, [k * .19, .76, .12], [k * .20, .52, -.02], .052, .056), p('sh' + s, [k * .20, .52, -.02], [k * .20, .28, -.14], .056, .030),
        p('ft' + s, [k * .20, .29, -.14], [k * .20, .08, .02], .034, .040, C.skin2), ...[-1, 0, 1].map(i => p('ft' + s, [k * .20, .06, .02], [k * .20 + i * .09, .035, .22 - Math.abs(i) * .04], .040, .020, C.dark, { k: .025 })),
      ]),
    ];
    const jaw = [p('jaw', [0, 2.21, .46], [0, 2.15, .66], .045, .022, C.skin2, { s: [1.15, .75, 1] }), p('jaw', [-.055, 2.23, .45], [.055, 2.23, .45], .038, .038)];
    const noise = (x, y, z) => Math.sin(x * 21 + Math.sin(y * 17)) * Math.sin(y * 19 + Math.sin(z * 23)) * Math.sin(z * 18 + Math.sin(x * 25));
    const rotC = new THREE.Color(C.rot), rawC = new THREE.Color(C.raw), darkC = new THREE.Color(C.dark);
    const paint = (q, n, col) => { if (q.y > 2.0 && q.z > .44) col.lerp(darkC, .2); const a = noise(q.x, q.y, q.z), b = noise(q.z * 2.3, q.x * 2.3, q.y * 2.3); if (a > .12) col.lerp(rotC, smooth(.12, .3, a) * .85); if (b > .46) col.lerp(rawC, .7); if (q.y < .9 && Math.abs(q.x) > .4) col.lerp(darkC, smooth(.95, .7, q.y)); };
    // the beast's mane, matted, and strips of hide that hang from the arms and hips
    const mane = (q, n, r) => {
      const back = n.z < -.25 && q.y > 1.78 && Math.abs(q.x) < .34, crown = q.y > 2.34 && q.z < .5, nape = q.z < .30 && q.y > 2.08 && Math.abs(q.x) < .18;
      if (!back && !crown && !nape) return null; return { dir: V(n.x * .4, -1, -.35), len: (crown ? .16 : .20) * (.5 + r() * .9), w: .020, lift: .35, color: r() < .25 ? '#2a2228' : C.fur };
    };
    const rags = (q, n, r) => {
      const fore = Math.abs(q.x) > .40 && q.y > 1.1 && q.y < 1.55 && n.z < .1, hip = q.y > 1.16 && q.y < 1.34 && Math.abs(q.x) < .24;
      if (!fore && !hip || r() > .22) return null; return { dir: V(0, -1, 0), len: (hip ? .42 : .24) * (.4 + r() * .8), w: hip ? .040 : .022, lift: .06, color: r() < .5 ? C.rot : C.fur };
    };
    this.skin(bones, [{ parts, cell: .0145, k: .05, paint }, { parts: jaw, cell: .009, paint }], { fur: [[0, mane, { every: 2 }], [0, rags, { every: 3, seed: 9 }]] });
    for (const [s, k] of sides) {
      this.on('head', [S.ball(C.eye, .013, k * .048, 2.297, .552, 1, 1, 1, 7, 8), ...[0, 1, 2, 3, 4].map(i => S.cone(C.tooth, [k * (.020 + i * .008), 2.212 + i * .004, .695 - i * .040], [k * (.022 + i * .009), 2.165 + (i % 2) * .016 + (i === 0 ? -.02 : 0), .70 - i * .040], i < 2 ? .009 : .007, H, 5))]);
      this.on('jaw', [...[0, 1, 2, 3].map(i => S.cone(C.tooth, [k * (.014 + i * .009), 2.165 + i * .006, .655 - i * .040], [k * (.015 + i * .01), 2.208 + (i === 0 ? .022 : 0), .66 - i * .040], i ? .006 : .009, H, 5))]);
      this.on('ha' + s, [0, 1, 2, 3].map(i => { const z = .045 + i * .058, x = k * (.557 - (i === 0 || i === 3 ? .012 : 0)); return S.cone(C.claw, [x, .665, z + .058], [x - k * .045, .545, z + .10], .013, H, 5); }));
      this.on('ha' + s, [S.cone(C.claw, [k * .462, .855, .228], [k * .42, .77, .27], .013, H, 5)]);
      this.on('ft' + s, [-1, 0, 1].map(i => S.cone(C.claw, [k * .20 + i * .09, .038, .215 - Math.abs(i) * .04], [k * .20 + i * .11, .0, .31 - Math.abs(i) * .04], .018, H, 5)));
      // the two horns of bone that broke through where the ears were
      this.on('head', [S.cone(C.bone, [k * .075, 2.39, .40], [k * .16, 2.56, .24], .026, H, 6)]);
    }
    this.on('jaw', [S.rod(C.raw, [0, 2.19, .46], [0, 2.16, .62], .022, .010, H, 6)]);
    this.pin('head', 'head', 0, 2.31, .45); this.pin('mouth', 'head', 0, 2.19, .68); this.pin('chest', 'chest', 0, 1.90, .10); this.pin('neck', 'neck', 0, 2.18, .24); this.pin('hips', 'hips', 0, 1.30, -.06);
    for (const [s, k] of sides) { this.pin('ha' + s, 'ha' + s, k * .56, .78, .15); this.pin('ft' + s, 'ft' + s, k * .20, .05, .12); }
    this.body.scale.setScalar(size);
    // the carcass it comes out of: the great wolf, lying dead
    const w = this.carcass = new Wolf('mount'); w.state = 'dying'; for (let i = 0; i < 150; i++) w.update(1 / 60); this.group.add(w.group); w.group.position.set(0, 0, -.15); w.group.rotation.y = 1.45; w.group.visible = false;
    this.figure = this.body.children.slice(); this.cap('chest', [0, 1.35 * size, -.08 * size], [0, 2.0 * size, .05 * size], .24 * size); this.cap('head', [0, 2.3 * size, .40 * size], [0, 2.22 * size, .68 * size], .12 * size);
    this.P = {}; this.ph = 0; this.animate(1);
  }
  animate(dt, B) {
    const b = this.bones, P = this.P, t = this.t, act = this.act ?? (B?.st === 'attack' ? { id: B.aid, t: B.at } : null), st = B ? (['dying', 'exec', 'execDown', 'yield'].includes(B.st) ? 'dying' : this.state) : this.state;
    const W = { hunch: .14, neck: 0, jaw: .14 + Math.max(0, Math.sin(t * 1.9)) * .1, stride: 0, rate: 0, die: 0, curl: 0, armX: 0, armZ: .06, elbow: -.18, wrist: 0, twist: 0, z: 0 };
    const arm = { L: {}, R: {} };
    if (st === 'walk') Object.assign(W, { stride: .46, rate: 3.6, hunch: .24 }); else if (st === 'dying') W.die = 1;
    let out = 1, carcass = st === 'corpse';
    if (st === 'corpse') out = 0;
    if (act?.id === 'emerge') {
      // it stirs inside the dead beast, a hand, then the back, then all of it unfolds
      const u = act.t; carcass = true; out = smooth(.6, 2.4, u); W.curl = 1 - smooth(1.2, 3, u); W.jaw = .14 + .6 * smooth(2.4, 2.8, u) * (1 - smooth(3.1, 3.4, u)); W.armZ = .06 + .5 * smooth(2.5, 2.9, u) * (1 - smooth(3.1, 3.4, u));
    } else if (act?.id === 'claw') {
      for (const [i, [s, k]] of sides.entries()) { const hit = [.6, .95][i], w = wind(act.t, hit, .5), h = snap(act.t, hit, .4); arm[s] = { x: -w * .9 - h * 1.5, z: w * .9 - h * .45, e: -w * 1.1 - h * .2 }; W.twist += (w - h) * .28 * -k; W.z += h * .12; }
      W.hunch = .28;
    } else if (act?.id === 'slam') { const w = wind(act.t, .9, .75), h = snap(act.t, .9, .7); for (const [s] of sides) arm[s] = { x: -w * 2.7 - h * .75, z: w * .22, e: -w * .5 - h * .1 }; W.hunch = .14 - w * .3 + h * .62; W.jaw += w * .4; }
    else if (act?.id === 'howl') { const k = smooth(0, .45, act.t) * (1 - smooth(1.9, 2.4, act.t)); W.hunch = .14 - k * .46; W.neck = -k * 1.15; W.jaw = .14 + k * .75; for (const [s] of sides) arm[s] = { x: k * .35, z: k * .95, e: -k * .5 }; }
    const q = dt >= 1 ? 1 : 1 - Math.exp(-(act ? 14 : st === 'dying' ? 2.6 : 6) * dt); for (const n in W) P[n] = n === 'rate' ? W[n] : (P[n] ?? W[n]) + (W[n] - (P[n] ?? W[n])) * q;
    for (const [s] of sides) { const a = { x: 0, z: P.armZ, e: P.elbow, ...(act && arm[s]) }; const o = P['a' + s] ||= { ...a }; for (const n in a) o[n] += (a[n] - o[n]) * q; }
    this.ph += dt * P.rate; const die = P.die, curl = P.curl, br = Math.sin(t * 1.6) * .012 * (1 - die), twitch = (Math.sin(t * 13) > .97 ? .09 : 0) * (1 - die);
    this.carcass.group.visible = carcass; this.carcass.group.scale.y = 1 - .35 * out; for (const o of this.figure) o.visible = out > .01; this.hide && this.body.traverse(o => { if (o.isSkinnedMesh) o.visible = out > .01; });
    const bob = Math.abs(Math.sin(this.ph)) * .05 * P.stride;
    b.root.position.set(0, -(1 - out) * 1.35 - die * .06 + bob, P.z - die * .2); b.root.rotation.x = die * 1.42;
    b.root.position.y += die * .22; b.hips.position.y = 1.32 - curl * .45 + br - Math.max(0, P.hunch - .4) * .3; b.hips.rotation.set(curl * .25, P.twist * .35, 0);
    b.spine.rotation.set(P.hunch * .45 + curl * .75, P.twist * .5, Math.sin(t * .9) * .03 * (1 - die)); b.chest.rotation.set(P.hunch * .55 + curl * .8 + br, P.twist, 0);
    b.neck.rotation.set(-P.hunch * .45 + P.neck * .5 + curl * .5 + twitch, Math.sin(t * .6) * .18 * (1 - die) * (1 - curl), 0); b.head.rotation.set(-P.hunch * .35 + P.neck * .6 + curl * .4 - die * .4, Math.sin(t * .6 - .5) * .2 * (1 - die), Math.sin(t * .47) * .12 + twitch * 2 + die * .5); b.jaw.rotation.x = P.jaw * .7;
    for (const [s, k] of sides) {
      const ph = this.ph + (k > 0 ? 0 : Math.PI), w = Math.sin(ph) * P.stride * .75, up = Math.max(0, Math.cos(ph)) * P.stride, a = P['a' + s];
      b['up' + s].rotation.set(a.x - curl * 1.3 + w * .6 - P.hunch * .9 * (act?.id === 'slam' ? 0 : 1) - die * .2, 0, k * (a.z - curl * .1 + die * .25)); b['fo' + s].rotation.set(a.e - curl * 1.6 - die * .2 - up * .3, 0, 0); b['ha' + s].rotation.set(-curl * .5 + twitch * k, 0, k * die * .3);
      const stoop = curl * 1.0 + Math.max(0, P.hunch - .4) * .9;
      b['th' + s].rotation.set(-w - b.hips.rotation.x - stoop + die * .1 * k, 0, k * die * .12); b['sh' + s].rotation.x = up * .9 + stoop * 1.9; b['ft' + s].rotation.x = -up * .4 - stoop * .9 + die * .6;
    }
  }
  fx(dt, camera) { }
  dispose() { this.carcass.dispose(); super.dispose(); }
}
