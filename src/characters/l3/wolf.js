// P07, o lobo branco de Joseph, e 333, o Lobisomem do Monte (a fera que uiva). Um mesmo corpo de lobo, dois portes.
// state: 'idle' 'walk' 'run' 'sniff' 'lie' 'howl' 'dying' ; golpes em `act = { id, t }`: bite (acerta em .55 s), pounce (.8 s), howl.
import * as THREE from 'three';
import { S, snap, wind } from '../hunts/creature.js'; import { Sculpted, HIDE as H } from './sculpt.js'; import { V, clamp, lerp, smooth, damp, TAU } from '../../core/math.js';

export const WOLVES = {
  joseph: { coat: '#aeb1b9', top: '#bcbfc6', belly: '#d2d3d8', dark: '#8d8f98', muzzle: '#cbc9cc', nose: '#4e383c', eye: '#8fd4f0', lid: '#17131a', claw: '#5a5560', inner: '#b9a2a4', tooth: '#efe9da', gum: '#7a3a42', size: 1, shag: 1 },
  mount: { coat: '#24222b', top: '#141219', belly: '#3a3640', dark: '#0e0c12', muzzle: '#201d25', nose: '#08070a', eye: '#e8b43c', lid: '#050406', claw: '#0d0b10', inner: '#2e2229', tooth: '#d9cfb4', gum: '#4a1c22', size: 1.55, shag: 1.5 },
};
const L = 'L', sides = [['L', 1], ['R', -1]];
export class Wolf extends Sculpted {
  constructor(kind = 'joseph', size) {
    super({ out: .0055, gloss: .08, rim: kind === 'mount' ? .34 : .2 }); const c = this.c = WOLVES[kind], g = c.shag; this.kind = kind; this.size = size ?? c.size; this.state = 'idle'; this.act = null;
    const bones = [['root', null, [0, 0, 0]], ['hips', 'root', [0, .76, -.44]], ['spine', 'hips', [0, .79, -.10]], ['chest', 'spine', [0, .80, .28]], ['neck', 'chest', [0, .90, .48]], ['head', 'neck', [0, 1.08, .70]], ['jaw', 'head', [0, 1.04, .80]],
      ['tail1', 'hips', [0, .80, -.64]], ['tail2', 'tail1', [0, .70, -.86]], ['tail3', 'tail2', [0, .56, -1.02]]];
    for (const [s, k] of sides) bones.push(['sh' + s, 'chest', [k * .15, .74, .32]], ['el' + s, 'sh' + s, [k * .17, .45, .26]], ['wr' + s, 'el' + s, [k * .17, .16, .31]],
      ['th' + s, 'hips', [k * .14, .72, -.48]], ['kn' + s, 'th' + s, [k * .19, .46, -.30]], ['hk' + s, 'kn' + s, [k * .17, .24, -.58]]);
    const p = (b, a, to, r, r1, color = c.coat, o = {}) => ({ b, a, c: to, r, r1, color, ...o });
    const body = [
      // ribcage deep and narrow, a tucked waist, strong haunches
      p('chest', [0, .72, .18], [0, .76, .36], .235, .215, c.coat, { s: [.82, 1.08, 1] }), p('spine', [0, .76, -.14], [0, .74, .14], .150, .205, c.coat, { s: [.85, 1, 1] }), p('hips', [0, .76, -.50], [0, .76, -.22], .175, .140, c.coat, { s: [.9, 1, 1] }),
      p('chest', [0, .68, .40], [0, .80, .46], .150, .140, c.belly), p('neck', [0, .82, .42], [0, 1.05, .68], .160, .105, c.coat, { s: [.9, 1, 1] }),
      // skull, cheeks, brow, muzzle
      p('head', [0, 1.10, .70], [0, 1.11, .80], .122, .108), p('head', [0, 1.10, .82], [0, 1.055, 1.04], .072, .044, c.muzzle, { k: .05 }),
      ...sides.flatMap(([s, k]) => [p('head', [k * .065, 1.07, .76], [k * .045, 1.05, .88], .066, .034, c.muzzle), p('head', [k * .032, 1.155, .86], [k * .080, 1.140, .78], .024, .034, c.coat, { k: .045 }),
        // fore leg
        p('sh' + s, [k * .12, .80, .30], [k * .17, .46, .27], .115, .058), p('el' + s, [k * .17, .45, .26], [k * .17, .17, .31], .060, .040, c.coat, { k: .04 }), p('wr' + s, [k * .17, .17, .31], [k * .17, .07, .36], .043, .045, c.coat, { k: .03 }), p('wr' + s, [k * .17, .045, .36], [k * .17, .045, .42], .050, .042, c.coat, { k: .03, s: [1.1, .8, 1] }),
        // hind leg
        p('th' + s, [k * .11, .73, -.46], [k * .18, .50, -.33], .135, .078, c.coat, { s: [.75, 1, 1] }), p('kn' + s, [k * .19, .46, -.30], [k * .17, .25, -.57], .070, .040, c.coat, { k: .045 }), p('hk' + s, [k * .17, .24, -.58], [k * .17, .08, -.51], .042, .040, c.coat, { k: .03 }), p('hk' + s, [k * .17, .045, -.51], [k * .17, .045, -.44], .050, .042, c.coat, { k: .03, s: [1.1, .8, 1] })]),
      p('tail1', [0, .80, -.60], [0, .70, -.86], .070, .100), p('tail2', [0, .70, -.86], [0, .56, -1.02], .100, .085), p('tail3', [0, .56, -1.02], [0, .34, -1.12], .085, .018, c.top),
    ];
    const jaw = [p('jaw', [0, 1.035, .80], [0, .995, 1.00], .048, .024, c.muzzle, { s: [1.05, .8, 1] }), p('jaw', [0, 1.02, .76], [0, 1.01, .84], .060, .045, c.coat)];
    const paint = (q, n, col) => {
      const under = smooth(.1, -.7, n.y) * (q.y > .5 ? 1 : .35), back = smooth(.45, .95, n.y) * smooth(.75, .9, q.y);
      col.lerp(new THREE.Color(c.belly), under * .8).lerp(new THREE.Color(c.top), back * .7);
      if (q.y < .09) col.lerp(new THREE.Color(c.dark), .25);
    };
    const flow = V(0, -.35, -1), down = V(0, -1, -.25);
    const coat = (q, n, R) => {
      if (q.y < .2) return null; const face = q.z > .78 && q.y > .95; if (face) return null;
      const ruff = smooth(.30, .50, q.z) * smooth(1.16, .95, q.y), mane = smooth(.2, .5, q.z) * smooth(.75, 1, q.y) * smooth(.8, .6, q.z), tail = q.z < -.7 ? 1 : 0, leg = q.y < .52 ? 1 : 0;
      const len = (leg ? .035 : .070 + ruff * .09 + mane * .06 + tail * .09) * (.7 + R() * .6) * lerp(1, g, leg ? 0 : 1);
      return { dir: tail ? V(0, -.5, -1) : leg ? down : ruff > .5 ? V(n.x * .3, -1, -.3) : flow, len, w: len * .17, lift: tail || ruff ? .22 : .10 };
    };
    this.skin(bones, [{ parts: body, cell: .0165, k: .075, paint }, { parts: jaw, cell: .009, paint }], { fur: [[0, coat, { every: kind === 'mount' ? 4 : 3 }]] });
    // face
    for (const [, k] of sides) {
      this.on('head', [S.ball(c.lid, .033, k * .066, 1.120, .880, .8, .6, 1.2, H, 10), S.ball(c.eye, .022, k * .078, 1.119, .896, .65, .72, .95, 7, 10), S.ball(c.lid, .009, k * .090, 1.119, .905, .5, 1.3, .7, H, 8), S.rod(c.lid, [k * .095, 1.115, .880], [k * .048, 1.082, .945], .010, .004, H, 5),
        // ear: a cup, dark or pink inside
        S.cone(c.coat, [k * .072, 1.18, .72], [k * .128, 1.34, .69], .052, H, 7), S.cone(c.inner, [k * .074, 1.19, .742], [k * .118, 1.30, .715], .030, H, 6),
        S.cone(c.tooth, [k * .026, 1.030, .995], [k * .028, .980, 1.000], .0095, H, 6), ...[0, 1, 2].map(i => S.cone(c.tooth, [k * (.036 - i * .001), 1.034, .965 - i * .035], [k * .037, 1.012, .965 - i * .035], .006, H, 4))]);
      this.on('jaw', [S.cone(c.tooth, [k * .019, 1.000, .975], [k * .021, 1.040, .975], .008, H, 6), ...[0, 1, 2].map(i => S.cone(c.tooth, [k * .030, 1.010, .940 - i * .035], [k * .031, 1.030, .940 - i * .035], .005, H, 4))]);
    }
    this.on('head', [S.ball(c.nose, .027, 0, 1.070, 1.072, 1.15, .85, .8, H, 12), S.rod(c.gum, [0, 1.020, .86], [0, 1.022, 1.02], .026, .014, H, 8)]);
    this.on('jaw', [S.rod(c.gum, [0, 1.020, .84], [0, 1.012, .97], .022, .012, H, 8)]);
    for (const [s, k] of sides) for (const [bone, z] of [['wr', .455], ['hk', -.405]]) this.on(bone + s, [-1.5, -.5, .5, 1.5].map(i => S.cone(c.claw, [k * .17 + i * .024, .045, z - .02 - Math.abs(i) * .008], [k * .17 + i * .03, .006, z + .035 - Math.abs(i) * .008], .010, 5, 5)));
    this.pin('head', 'head', 0, 1.11, .80); this.pin('mouth', 'head', 0, 1.03, 1.06); this.pin('chest', 'chest', 0, .78, .32); this.pin('neck', 'neck', 0, .98, .62); this.pin('hips', 'hips', 0, .78, -.42);
    for (const [s, k] of sides) { this.pin('ha' + s, 'wr' + s, k * .17, .05, .40); this.pin('ft' + s, 'hk' + s, k * .17, .05, -.47); }
    this.body.scale.setScalar(this.size); const z = this.size; this.cap('chest', [0, .76 * z, -.45 * z], [0, .80 * z, .42 * z], .24 * z); this.cap('head', [0, 1.10 * z, .72 * z], [0, 1.06 * z, 1.05 * z], .13 * z);
    this.P = {}; this.ph = 0; this.animate(1);
  }
  animate(dt, B) {
    const b = this.bones, P = this.P, t = this.t, act = this.act ?? (B?.st === 'attack' ? { id: B.aid, t: B.at } : null), st = B ? (['dying', 'exec', 'execDown', 'yield'].includes(B.st) ? 'dying' : this.state) : this.state;
    const W = { crouch: 0, neck: 0, head: 0, jaw: .06 + Math.max(0, Math.sin(t * 2.4)) * .03, pitch: 0, roll: 0, lie: 0, die: 0, stride: 0, rate: 0, tail: 0, leap: 0, z: 0 };
    if (st === 'walk') Object.assign(W, { stride: .42, rate: 6, neck: .18, tail: .1 }); else if (st === 'run') Object.assign(W, { stride: .85, rate: 11, neck: .35, head: -.1, tail: .55 });
    else if (st === 'sniff') Object.assign(W, { neck: 1.45 + Math.sin(t * 9) * .03, head: -.55, crouch: .05, pitch: .16, tail: -.05 }); else if (st === 'lie') Object.assign(W, { lie: 1, head: .05, neck: .08 }); else if (st === 'howl') Object.assign(W, { neck: -.55, head: -.75, jaw: .55, crouch: .02 });
    else if (st === 'dying') Object.assign(W, { die: 1, jaw: .3 });
    if (act?.id === 'howl') { const k = smooth(0, .7, act.t) * (1 - smooth(2.2, 2.8, act.t)); Object.assign(W, { neck: -.6 * k, head: -.85 * k, jaw: .6 * k + .06 }); }
    else if (act?.id === 'bite') { const w = wind(act.t, .55, .45), k = snap(act.t, .55, .4); Object.assign(W, { neck: .2 - w * .45 + k * .55, head: -w * .2 + k * .1, jaw: act.t < .55 ? w * .8 : .8 * (1 - smooth(.52, .6, act.t)), z: k * .32 - w * .08, crouch: w * .06, pitch: k * .08 }); }
    else if (act?.id === 'pounce') { const w = wind(act.t, .5, .45), k = smooth(.45, .65, act.t) * (1 - smooth(.95, 1.25, act.t)); Object.assign(W, { crouch: w * .17, leap: Math.sin(clamp((act.t - .45) / .6) * Math.PI) * .7, z: smooth(.45, 1, act.t) * 1.4, pitch: -w * .06 - k * .18, neck: k * .25, jaw: k * .7 }); }
    const q = dt >= 1 ? 1 : 1 - Math.exp(-(act ? 16 : st === 'dying' ? 3 : 6) * dt); for (const n in W) P[n] = n === 'rate' ? W[n] : (P[n] ?? W[n]) + (W[n] - (P[n] ?? W[n])) * q;
    this.ph += dt * P.rate; const br = Math.sin(t * 2.1) * .006 * (1 - P.die), lie = P.lie, die = P.die;
    b.root.position.set(0, P.leap - lie * .50 - die * .02, P.z); b.root.rotation.z = die * 1.48; b.root.position.x = die * .55; b.root.position.y += die * .22;
    b.hips.position.y = .76 - P.crouch + br; b.hips.rotation.set(P.pitch, 0, 0); b.spine.rotation.set(Math.sin(t * 2.1) * .012 + lie * .02, 0, 0); b.chest.rotation.set(-P.pitch * .3, 0, 0);
    b.neck.rotation.set(P.neck * .75, Math.sin(t * .7) * .09 * (1 - die) * (1 - P.stride), 0); b.head.rotation.set(P.head * .8 - P.neck * .18 + die * .2, Math.sin(t * .7 - .7) * .12 * (1 - die) * (1 - P.stride), Math.sin(t * .43) * .03 * (1 - die)); b.jaw.rotation.x = P.jaw * .55;
    b.tail1.rotation.set(P.tail * 1.1 - lie * .2, Math.sin(t * 1.5) * .12 * (1 - die) + lie * .7, 0); b.tail2.rotation.set(P.tail * .2, Math.sin(t * 1.5 - .8) * .14 * (1 - die) + lie * .6, 0); b.tail3.rotation.set(P.tail * .1 + lie * .3, Math.sin(t * 1.5 - 1.6) * .16 * (1 - die) + lie * .5, 0);
    for (const [s, k] of sides) for (const front of [1, 0]) {
      // lateral-sequence gait when walking, a gallop (fore pair, hind pair) when running
      const run = smooth(.5, .8, P.stride), ph = this.ph + (k > 0 ? 0 : lerp(Math.PI, .7, run)) + (front ? lerp(Math.PI * .5, 0, run) : lerp(0, 2.7, run)), w = Math.sin(ph) * P.stride * .8, up = Math.max(0, Math.cos(ph)) * P.stride;
      if (front) { // lying down the fore legs stretch forward along the ground, the elbows back
        b['sh' + s].rotation.x = -w - P.pitch - lie * -.55 + P.leap * -.9 * P.z / 1.4 + die * k * .15; b['el' + s].rotation.x = up * .9 - lie * 2.02 - die * .2; b['wr' + s].rotation.x = up * .8 + lie * .05 + die * .5;
        b['sh' + s].position.y = -.06 + P.crouch * .25;
      } else {
        b['th' + s].rotation.x = -w - P.pitch - P.crouch * 2.4 - lie * 1.05 + P.leap * .7 + die * .25; b['kn' + s].rotation.x = up * .5 + P.crouch * 4.2 + lie * 1.45 - P.leap * .3; b['hk' + s].rotation.x = -up * .3 - P.crouch * 2.0 - lie * 1.55 + P.leap * .2 + die * .4; b['th' + s].rotation.z = -k * lie * .28;
      }
    }
  }
}
