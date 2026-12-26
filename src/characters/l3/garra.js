// The creature of the Claws of Hades (311): a body of shadow that rises out of the ground and ends in one great black hand with long hooked claws.
// Purple veins light the flesh, black smoke boils where it leaves the floor and violet flecks lift off it. A body built in code (hunts/creature.js).
//   const g = new GarraHades(); scene.add(g.group); g.rig.pos, g.rig.yaw, g.update(dt)
//   g.state = null (reads the boss) | 'idle' | 'dying'    g.act = { id: 'grab' | 'slam' | 'sweep', t }   blows land at GARRA_HITS[id] seconds
import { Creature, S, attacking, wind, snap } from '../hunts/creature.js'; import { Unmaking } from '../l2a/smoke.js'; import { Aura } from './aura.js';
import { V, smooth, rng, lerp } from '../../core/math.js';

export const GARRA_HITS = { grab: 1.0, slam: 1.3, sweep: 1.1 };
export const GARRA_DUR = { grab: 2.2, slam: 2.6, sweep: 2.4 };
const FLESH = '#070509', FLESH2 = '#0c0912', CLAW = '#150f1c', VEIN = '#a14bff', TIP = '#d6a8ff';

export class GarraHades extends Creature {
  constructor({ size = 1 } = {}) {
    super({ out: .016 }); this.t = 0; this.state = null; this.act = null; this.since = 0; this.was = ''; this.body.scale.setScalar(size); this.size = size; const R = rng(31);
    const vein = (parent, pts, r = .016) => this.part(pts.slice(1).map((p, i) => S.rod(VEIN, pts[i], p, r * (1 - i * .18), r * (.8 - i * .18), 7, 5)), parent);
    // the trunk of shadow: a swelling mound, two hunched shoulders of it, then the forearm
    this.mound = this.joint(this.body);
    this.part([S.ball(FLESH, .80, 0, .02, -.05, 1, .55, .9), S.ball(FLESH2, .42, .48, .34, -.20, 1, .9, .9), S.ball(FLESH2, .36, -.50, .28, -.10, 1, .85, .9), S.ball(FLESH, .46, 0, .42, -.12, 1, 1.1, .9),
      ...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283 + R() * .3, r = .72 + R() * .25; return S.rod(FLESH, [Math.sin(a) * .35, .14, Math.cos(a) * .3], [Math.sin(a) * r * 1.25, .015, Math.cos(a) * r * 1.15], .15, .006, 5, 6); })], this.mound);
    const base = this.base = this.joint(this.body, 0, .42, -.10);
    this.part([S.rod(FLESH, [0, -.3, 0], [0, .55, .02], .50, .34, 5, 16), S.rod(FLESH, [0, .5, .02], [0, 1.30, 0], .34, .24, 5, 16), S.ball(FLESH, .25, 0, 1.30, 0, 1, 1, 1),
      S.cone(FLESH2, [.22, .72, -.14], [.60, 1.12, -.40], .10), S.cone(FLESH2, [-.20, .95, -.14], [-.46, 1.42, -.42], .085), S.cone(FLESH2, [.05, 1.20, -.18], [.10, 1.62, -.52], .08)], base);
    vein(base, [[.20, .02, .38], [.28, .42, .28], [.10, .80, .29], [.18, 1.18, .19]], .022); vein(base, [[-.26, .10, .35], [-.12, .50, .34], [-.24, .92, .19], [-.08, 1.30, .235]], .018); vein(base, [[.04, .16, -.44], [-.14, .60, -.33], [.02, 1.00, -.28]], .018);
    const elbow = this.elbow = this.joint(base, 0, 1.30, 0);
    this.part([S.rod(FLESH, [0, 0, 0], [0, .55, .01], .25, .20, 5, 14), S.rod(FLESH, [0, .52, .01], [0, 1.12, 0], .20, .135, 5, 14), S.cone(FLESH2, [0, .06, -.18], [0, .34, -.62], .10)], elbow);
    vein(elbow, [[.10, .02, .225], [.02, .38, .215], [.11, .70, .165], [.03, 1.08, .14]], .017); vein(elbow, [[-.15, .10, .18], [-.19, .48, .09], [-.08, .86, .14]], .013);
    const wrist = this.wrist = this.joint(elbow, 0, 1.12, 0);
    this.part([S.ball(FLESH, .14, 0, 0, 0), S.rod(FLESH, [0, 0, 0], [0, .34, 0], .135, .24, 5, 12), S.ball(FLESH, .31, 0, .46, 0, 1.12, 1.15, .42), S.ball(FLESH2, .15, .20, .24, .045, 1, 1.4, .6),
      S.rod(CLAW, [-.20, .02, 0], [-.135, -.02, 0], .02, .02), S.cone(CLAW, [-.10, .08, -.10], [-.20, -.10, -.34], .055)], wrist);
    vein(wrist, [[0, .02, .14], [.05, .24, .175], [-.06, .42, .145], [-.16, .66, .115]], .013); vein(wrist, [[.02, .24, .17], [.12, .46, .14], [.19, .68, .11]], .010); vein(wrist, [[0, .02, -.14], [-.04, .30, -.17], [.06, .60, -.125]], .013);
    // five fingers: [x, y, lean, spread, three lengths, thickness]
    this.fingers = [[.31, .30, .15, -.95, [.36, .30], .112], [.245, .68, .0, -.30, [.46, .40, .34], .096], [.085, .76, 0, -.08, [.50, .44, .36], .098], [-.085, .74, 0, .10, [.47, .41, .34], .093], [-.235, .64, 0, .32, [.38, .32, .28], .082]].map(([x, y, , spread, lens, r], n) => {
      let parent = this.joint(wrist, x, y, .01); parent.rotation.z = spread; const chain = [];
      lens.forEach((L, i) => { const j = i ? this.joint(parent, 0, lens[i - 1], 0) : this.joint(parent), r0 = r * (1 - i * .17), r1 = r * (1 - (i + 1) * .17);
        this.part([S.ball(FLESH, r0 * 1.12, 0, 0, 0, 1, 1, 1, 5, 10), S.rod(FLESH, [0, 0, 0], [0, L, 0], r0, r1, 5, 10)], j); if (n > 0 && i < 2) vein(j, [[0, .02, r0 * .92], [r0 * .25, L * .5, (r0 + r1) * .48], [0, L * .96, r1 * .92]], .0065); chain.push(j); parent = j; });
      // the claw: long, hooked towards the palm, lit at the very point
      const L = lens.at(-1), c = this.joint(parent, 0, L, 0), rr = r * (1 - lens.length * .17), k = .62 + r * 4; this.part([S.rod(CLAW, [0, -.02, 0], [0, .16 * k, .025 * k], rr * 1.05, rr * .80, 4, 8), S.rod(CLAW, [0, .16 * k, .025 * k], [0, .30 * k, .095 * k], rr * .80, rr * .45, 4, 8), S.rod(CLAW, [0, .30 * k, .095 * k], [0, .39 * k, .20 * k], rr * .45, rr * .14, 4, 8), S.rod(TIP, [0, .385 * k, .19 * k], [0, .43 * k, .265 * k], rr * .15, .002, 7, 6)], c);
      return { chain, thumb: n === 0, phase: n * 1.3 };
    });
    this.point('head', wrist, 0, .55, 0); this.point('mouth', wrist, 0, .50, .25); this.point('chest', base, 0, .9, 0); this.point('haR', wrist, 0, .9, .15); this.point('haL', wrist, .2, .6, .15);
    for (const [n, p, y] of [['s0', this.mound, .05], ['s1', base, .25], ['s2', base, .75], ['s3', base, 1.25], ['s4', elbow, .6]]) this.point(n, p, 0, y, 0);
    for (const [n, x, z] of [['rl', .8, .1], ['rr', -.8, .1], ['rb', 0, -.75], ['rf', 0, .7]]) this.point(n, this.body, x, .05, z);
    // black smoke where it leaves the floor, and violet flecks coming off it
    const self = this, proxy = { group: this.group, rig: { scale: size, pos: V(), world: (n, o) => self.at(n, o) } };
    this.smoke = new Unmaking(this.group, { n: 300, seed: 8 }).on(proxy);
    const seeds = [['rl', 'rf', 4, .34], ['rr', 'rf', 4, .34], ['rl', 'rb', 3, .36], ['rr', 'rb', 3, .36], ['s0', 's1', 6, .56], ['s1', 's2', 5, .42], ['s2', 's3', 2, .24], ['s3', 's4', 1, .14]], bag = seeds.flatMap(s => Array(s[2]).fill(s));
    this.smoke.puffs.forEach((m, i) => m.s = bag[Math.floor(i / this.smoke.n * bag.length)]);
    this.smoke.mesh.onBeforeRender = (r, sc, cam) => { this.smoke.mat.uniforms.uRight.value.setFromMatrixColumn(cam.matrixWorld, 0); this.smoke.mat.uniforms.uUp.value.setFromMatrixColumn(cam.matrixWorld, 1); };
    this.flecks = new Aura(this.group, { n: 26, color: '#a85cff', seed: 3, radius: .95 }).on({ group: this.group, rig: { pos: V(), scale: 1.9 * size } });
    this.base_ = { matrixWorld: this.group.matrixWorld }; /* not `still`: a Boss writes that name on whatever it wears */ this.P = { lean: 0, twist: 0, flex: 0, curl: .25, rise: 0 };
  }
  animate(dt, B) {
    const t = this.t, st = this.state ?? B?.st ?? 'idle', A = this.act ?? attacking(B), dead = st === 'dying' || st === 'die' || st === 'yield'; if (st !== this.was) { this.was = st; this.since = 0; } this.since += dt;
    const W = { lean: 0, twist: 0, flex: 0, curl: .25, rise: 0 };
    if (A) { const at = A.t, h = GARRA_HITS[A.id] ?? 1, back = wind(at, h, h * .9), hit = snap(at, h, .7);
      if (A.id === 'grab') { W.lean = -.55 * back + 1.55 * hit; W.flex = -.35 * back + .45 * hit; W.curl = .25 - .35 * back + .80 * hit; W.rise = .15 * back; }
      else if (A.id === 'slam') { W.lean = -.60 * back + 2.08 * hit; W.flex = -.45 * back + .35 * hit; W.curl = .25 - .35 * back - .15 * hit; W.rise = .35 * back - .10 * hit; }
      else if (A.id === 'sweep') { const on = smooth(h - .9, h - .2, at) * (1 - smooth(h + .5, h + 1.1, at)), across = smooth(h - .18, h + .18, at); W.twist = lerp(1.5, -1.5, across) * on; W.lean = 1.45 * on; W.flex = .2 * on; W.curl = .25 + .2 * hit; } }
    if (st === 'broken' || st === 'kneel') { W.lean = 1.5; W.flex = .4; W.curl = .6; } if (st === 'recoil' || st === 'stagger') W.lean = -.35;
    const P = this.P, e = 1 - Math.exp(-(A ? 40 : 5) * dt); for (const k in W) P[k] += (W[k] - P[k]) * e;
    const gone = dead ? smooth(0, 2.4, this.since) : 0, br = Math.sin(t * 1.3), sw = Math.sin(t * .7);
    this.base.position.y = .42 + P.rise - gone * 3.6; this.base.rotation.set(P.lean * .50 - .10 + br * .02, P.twist, sw * .06);
    this.elbow.rotation.set(P.lean * .42 + .34 + br * .04 + gone * .6, P.twist * .15, -sw * .09); this.wrist.rotation.set(P.lean * .30 + P.flex - .22 - br * .05, -.20 + sw * .10 - P.twist * .2, sw * .05);
    this.mound.scale.set(1 + br * .025, (1 + br * .06) * (1 - gone * .85), 1 + br * .025);
    for (const f of this.fingers) { const w = Math.sin(t * 1.7 + f.phase) * .09, c = P.curl + w + gone * .9; f.chain.forEach((j, i) => { j.rotation.x = c * (i ? .75 : .45) - (i === 0 && c < .1 ? .1 : 0); }); if (f.thumb) f.chain[0].rotation.set(c * .7, 0, -c * .25); }
    this.group.updateMatrixWorld(true);
    this.cap('body', [0, 0, 0], [0, 2.6 * this.size, P.lean * this.size], .6 * this.size);
    this.smoke.k = 1 - gone * gone; this.smoke.step(dt, this.base_); this.flecks.k = 1 - gone; this.flecks.step(dt);
  }
  dispose() { this.smoke.dispose(); this.flecks.dispose(); this.group.removeFromParent(); this.body.traverse(o => o.geometry?.dispose()); this.mat.dispose(); this.ink.dispose(); }
}
