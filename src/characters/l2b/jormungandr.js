// 220, Jörmungandr, the serpent of the world: only the colossal head and the length of neck behind it, built in code, and the coils that
// go round the scenery. A Jormungandr is a Creature (hunts/creature.js): move rig.pos and rig.yaw, set `state` ('idle', 'rise', 'strike',
// 'die') and call update(dt). `depth` 0..1 sinks it under the ground. In a fight it reads the boss instead (attacking / dying).
// Colours are kept dull on purpose: it is as much scenery as foe, and it must not fight the powers for the eye.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Creature, S, snap, wind } from '../hunts/creature.js'; import { prep, celEnv, celChar, outlineChar } from '../../render/cel.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';

export const HIDE = { hide: '#2c4540', hide2: '#38554c', dark: '#152428', belly: '#8f8a66', belly2: '#726d50', fin: '#24393c', fin2: '#4a6a62', horn: '#b8b09a', tooth: '#e6e0cc', mouth: '#4a1c22', tongue: '#6e2a30', eye: '#d9a83a' };
/** a smooth tube through the points, its radius given at each one (or [side, up]) */
export function tube(color, pts, rad, m = 5, sides = 18, steps = 5) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), n = (pts.length - 1) * steps, P = [], I = []; let N = V(0, 1, 0);
  for (let i = 0; i <= n; i++) {
    const t = i / n, f = t * (pts.length - 1), e = Math.min(Math.floor(f), pts.length - 2), u = f - e, c = cu.getPoint(t), D = cu.getTangent(t), r = k => lerp([].concat(rad[e])[k] ?? [].concat(rad[e])[0], [].concat(rad[e + 1])[k] ?? [].concat(rad[e + 1])[0], u);
    N = N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() < 1e-4) N = V(0, 0, 1).addScaledVector(D, -D.z); N.normalize(); const B = N.clone().cross(D), a = r(0), b = r(1);
    for (let q = 0; q < sides; q++) { const w = q / sides * TAU, p = c.clone().addScaledVector(B, Math.cos(w) * a).addScaledVector(N, Math.sin(w) * b); P.push(p.x, p.y, p.z); }
  }
  for (let i = 0; i < n; i++) for (let q = 0; q < sides; q++) { const a = i * sides + q, b = i * sides + (q + 1) % sides; I.push(a, b, a + sides, b, b + sides, a + sides); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const out = g.toNonIndexed(); out.computeVertexNormals(); return prep(out, color, m);
}
/** a two-sided web: a fan of triangles from the first point */
function web(color, pts, m = 5) {
  const P = []; for (let i = 1; i < pts.length - 1; i++) for (const k of [0, i, i + 1, 0, i + 1, i]) P.push(...pts[k]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, color, m);
}
/** a flat scale lying on a round body of radius r, at angle a round it (0 on top) and z along it */
const scale = (color, r, a, z, w, l) => { const n = V(Math.sin(a), Math.cos(a), 0), g = new THREE.ConeGeometry(w, l, 4).toNonIndexed(); g.deleteAttribute('uv'); g.scale(1, 1, .26); g.applyMatrix4(new THREE.Matrix4().makeBasis(V(Math.cos(a), -Math.sin(a), 0), V(0, .12 * Math.cos(a), -1).normalize(), n)); g.translate(n.x * r * 1.01, n.y * r * 1.01, z); g.computeVertexNormals(); return prep(g, color, 5); };

/** neck: [pitch upwards in degrees, length, radius at its start, radius at its end], from the base to the skull */
const NECK = [[84, 3.4, 3.4, 3.1], [78, 3.2, 3.1, 2.8], [66, 3.0, 2.8, 2.55], [46, 2.8, 2.55, 2.3], [22, 2.6, 2.3, 2.1], [-2, 2.4, 2.1, 1.9], [-14, 2.2, 1.9, 1.75]];

/** the neck of the dead serpent: fallen over, the head on the ground */
const DEAD = [60, 40, 15, -10, -25, -20, -5];

export class Jormungandr extends Creature {
  constructor(size = 1) {
    super({ out: .05 }); const c = HIDE;
    Object.assign(this.u, { uGloss: { value: .12 }, uRimK: { value: .22 }, uRim2K: { value: .08 } }); this.mat = celChar(this.u); this.ink = outlineChar({ ...this.u, uOut: { value: .05 } });
    this.size = size; this.state = 'idle'; this.depth = 0; this.body.scale.setScalar(size); this.act = null;
    // the neck: each piece is a tube along +z of its own joint, with belly plates below, scales on the back and a torn fin along the spine
    this.neck = []; let p = this.body, at = [0, -.6, -3.2];
    NECK.forEach(([, len, r0, r1], i) => {
      const j = this.joint(p, ...at), list = [tube(i % 2 ? c.hide : c.hide2, [[0, 0, -.5], [0, 0, len * .5], [0, 0, len + .2]], [r0, (r0 + r1) / 2, r1])];
      for (let k = 0; k < 4; k++) { const z = len * (k + .5) / 4, r = lerp(r0, r1, (k + .5) / 4); list.push(S.ball(k % 2 ? c.belly : c.belly2, 1, 0, -r * .46, z, r * .80, r * .66, len * .17, 5, 18)); }
      for (let k = 0; k < 3; k++) { const z = len * (k + .7) / 3, r = lerp(r0, r1, (k + .7) / 3); for (let q = -5; q <= 5; q++) if (q) list.push(scale((q + k) % 2 ? c.dark : c.hide, r, q * .34 + (k % 2) * .17 * Math.sign(q), z, r * .20, r * .52)); }
      for (let k = 0; k < 2; k++) { const z = len * (k + .1) / 2, r = lerp(r0, r1, (k + .3) / 2), h = r * .72; list.push(web(k ? c.fin : c.fin2, [[0, r * .9, z], [0, r + h, z - .5], [0, r + h * .45, z + .5], [0, r + h * .78, z + .8], [0, r * .9, z + len * .5]]), S.cone(c.horn, [0, r * .9, z + .05], [0, r + h * 1.08, z - .55], .16)); }
      this.part(list, j); this.neck.push(j); p = j; at = [0, 0, len];
    });
    // the skull: broad and flat, a heavy brow over small amber eyes, a crown of swept horns, gill frills
    const H = this.head = this.joint(p, ...at);
    const sides = [-1, 1];
    this.part([
      tube(c.hide2, [[0, .1, -1.0], [0, .45, .9], [0, .25, 3.2], [0, -.05, 5.4], [0, -.25, 6.8]], [1.75, [2.55, 1.55], [1.85, 1.05], [1.25, .72], [.55, .35]]),
      tube(c.dark, [[0, 1.25, -.4], [0, 1.6, 1.0], [0, 1.15, 3.2], [0, .55, 5.6]], [.5, [1.1, .42], [.5, .30], .08], 5, 10),
      // the roof of the mouth
      tube(c.mouth, [[0, -.45, .2], [0, -.55, 3.0], [0, -.62, 6.0]], [[1.7, .35], [1.3, .28], [.45, .14]], 5, 12),
      ...sides.flatMap(s => [
        S.ball(c.dark, .55, s * 1.62, .82, 2.05, .9, .75, 1.35), S.ball(c.eye, .30, s * 1.93, .80, 2.25, .55, .75, 1.1, 7), S.ball('#140c06', .12, s * 2.08, .80, 2.33, .4, 2.0, .7, 0),
        tube(c.hide, [[s * 1.0, 1.35, 3.3], [s * 1.95, 1.30, 2.1], [s * 2.1, 1.15, .8]], [.10, .36, .16], 5, 8), // the brow
        S.ball(c.dark, .20, s * .52, .22, 6.55, 1, .7, 1.4, 0), // nostril
        ...[0, 1, 2].map(i => tube(c.horn, [[s * (1.0 + i * .45), 1.25 - i * .45, .4 - i * .2], [s * (1.55 + i * .7), 2.0 - i * .65, -1.5 - i * .1], [s * (1.7 + i * .95), 2.75 - i * .9, -3.3 + i * .35]], [.34 - i * .06, .20 - i * .03, .01], 5, 8)),
        web(c.fin, [[s * 2.2, .3, .6], [s * 3.7, 1.0, -1.2], [s * 3.2, .2, -.9], [s * 3.9, -.3, -1.6], [s * 3.0, -.6, -.8], [s * 3.2, -1.35, -1.3], [s * 2.0, -.9, .1]]),
        ...[[3.7, 1.0, -1.2], [3.9, -.3, -1.6], [3.2, -1.35, -1.3]].map(([x, y, z]) => S.rod(c.horn, [s * 2.1, .1, .4], [s * x, y, z], .12, .02)),
        ...Array.from({ length: 9 }, (_, i) => { const z = 1.6 + i * .58, x = lerp(1.95, .70, i / 8), big = i === 6 || i === 7; return S.cone(c.tooth, [s * x, -.55, z], [s * x * .96, -.55 - (big ? 1.15 : .48 + (i % 2) * .14), z + .10], big ? .17 : .11); }),
      ]),
      ...Array.from({ length: 7 }, (_, i) => S.cone(c.horn, [0, 1.75 - i * .14, .2 + i * .75], [0, 2.55 - i * .20, -.35 + i * .75], .20 - i * .018)),
      ...Array.from({ length: 34 }, (_, i) => { const row = i % 2 ? -1 : 1, k = Math.floor(i / 2), z = .4 + (k % 6) * .80, x = row * (.5 + Math.floor(k / 6) * .55); return S.ball(k % 3 ? c.hide : c.dark, 1, x, 1.55 - (k % 6) * .17 - Math.floor(k / 6) * .28, z, .30, .14, .46, 5, 8); }),
    ], H);
    const jaw = this.jaw = this.joint(H, 0, -.6, .2);
    this.part([
      tube(c.hide, [[0, -.35, -.6], [0, -.85, 1.6], [0, -.75, 3.8], [0, -.45, 6.1]], [[1.55, .75], [1.75, .65], [1.20, .48], [.40, .22]]),
      tube(c.belly2, [[0, -1.0, -.4], [0, -1.35, 1.8], [0, -1.05, 4.0]], [[.9, .42], [1.0, .34], [.45, .20]], 5, 10),
      tube(c.mouth, [[0, -.25, 0], [0, -.42, 2.6], [0, -.30, 5.4]], [[1.45, .22], [1.2, .20], [.35, .10]], 5, 12),
      tube(c.tongue, [[0, -.15, .4], [0, -.22, 2.6], [0, -.10, 4.6]], [[.45, .16], [.34, .12], [.20, .07]], 5, 8),
      ...sides.flatMap(s => [tube(c.tongue, [[s * .05, -.10, 4.5], [s * .28, -.02, 5.5], [s * .55, .06, 6.4]], [.14, .08, .01], 5, 6),
        ...Array.from({ length: 8 }, (_, i) => { const z = 1.7 + i * .60, x = lerp(1.60, .55, i / 7); return S.cone(c.tooth, [s * x, -.28, z], [s * x * .95, i === 6 ? .72 : .14 + (i % 2) * .12, z + .06], i === 6 ? .15 : .09); })]),
    ], jaw);
    this.point('head', H, 0, .5, 2.0); this.point('mouth', H, 0, -.6, 5.6); this.point('chest', this.neck[3], 0, 0, 1.4); this.point('eyeL', H, 2.1, .8, 2.3); this.point('eyeR', H, -2.1, .8, 2.3);
    this.cap('head', [0, 13 * size, 8 * size], [0, 12 * size, 12 * size], 2.2 * size); this.cap('chest', [0, 2 * size, -2 * size], [0, 9 * size, 3 * size], 2.6 * size);
    this.P = { lift: 0, reach: 0, jaw: .1, down: 0, sink: 0 }; this.animate(1);
  }
  animate(dt, B) {
    const P = this.P, t = this.t, st = B ? (B.st === 'attack' ? 'strike' : ['dying', 'exec', 'execDown', 'down', 'yield'].includes(B.st) ? 'die' : this.state) : this.state;
    if (st !== this.was) { this.was = st; this.t0 = t; }
    const at = B?.st === 'attack' ? B.at : t - this.t0, hit = 1.6;
    const W = { lift: 0, reach: 0, jaw: .10 + Math.max(0, Math.sin(t * .5)) * .10, down: 0, sink: this.depth };
    if (st === 'rise') Object.assign(W, { sink: 1 - smooth(0, 2.6, at), jaw: smooth(1.8, 2.6, at) * (1 - smooth(3.6, 4.4, at)), lift: smooth(1.8, 2.6, at) * (1 - smooth(3.6, 4.4, at)) });
    else if (st === 'strike') { const w = wind(at, hit, .9), k = snap(at, hit, .9); Object.assign(W, { lift: w, reach: k, jaw: at < hit + .15 ? smooth(hit - .9, hit - .2, at) : 1 - smooth(hit + .15, hit + .5, at) }); }
    else if (st === 'die') Object.assign(W, { down: 1, jaw: .55, lift: 0 });
    const q = 1 - Math.exp(-(st === 'strike' ? 14 : st === 'die' ? 1.6 : 5) * dt); for (const n in W) P[n] += (W[n] - P[n]) * (dt >= 1 ? 1 : q);
    const alive = 1 - P.down; let prev = 0;
    this.neck.forEach((j, i) => {
      const u = i / (NECK.length - 1), pitch = lerp(NECK[i][0], DEAD[i], P.down) + P.lift * lerp(14, -6, u) - P.reach * lerp(26, 46, Math.sin(u * Math.PI)) * (u > .15 ? 1 : .3) + Math.sin(t * .8 - i * .55) * 2.2 * alive;
      j.rotation.x = -(pitch - prev) * Math.PI / 180; prev = pitch; j.rotation.y = Math.sin(t * .45 - i * .5) * .045 * alive + P.down * .05;
    });
    this.head.rotation.x = -(-6 - prev - P.lift * 10 + P.reach * 4 - P.down * 4) * Math.PI / 180; this.head.rotation.y = Math.sin(t * .45 - 3.6) * .08 * alive; this.head.rotation.z = P.down * .35;
    this.jaw.rotation.x = P.jaw * .72;
    this.body.position.y = -P.sink * 19 * this.size + Math.sin(t * .8) * .18 * alive; this.body.position.z = P.reach * 2.5 * this.size;
  }
}

/** the coils round the scenery: loops of the body that rise from the ground or the sea and go under again.
 *  radius: how far from the centre, humps: how many rise above the ground, r: thickness, h: how high. Returns a mesh (scenery layer) */
export function coils({ radius = 70, humps = 5, r = 4, h = 13, seed = 2, from = 0, to = TAU } = {}) {
  const c = HIDE, list = [], n = 220; let s = seed * 137; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const at = t => { const a = lerp(from, to, t), w = Math.sin(t * humps * TAU), rr = radius * (1 + .07 * Math.sin(a * 3 + seed)); return V(Math.sin(a) * rr, (w > 0 ? w * h * (.75 + .25 * Math.sin(a * 2.3 + 1)) : w * r * 1.8) - r * .55, Math.cos(a) * rr); };
  const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n).toArray()), rad = pts.map((_, i) => r * (1 - .18 * Math.sin(i / n * Math.PI * 3) ** 2));
  list.push(tube(c.hide, pts, rad, 5, 14, 1));
  list.push(tube(c.belly2, pts.map(([x, y, z]) => [x * (1 - r * .42 / radius), y - r * .30, z * (1 - r * .42 / radius)]), rad.map(v => v * .72), 5, 10, 1));
  // the spine along the top of every hump
  for (let i = 1; i < n * 2; i++) { const p = at(i / (n * 2)); if (p.y < -r * .6) continue; const k = r * (.55 + R() * .3), q = at((i + 1.5) / (n * 2)).sub(p).normalize(); const top = V(0, 1, 0).addScaledVector(q, -q.y).normalize(), base = p.clone().addScaledVector(top, r * .9), tip = base.clone().addScaledVector(top, k).addScaledVector(q, -k * .7);
    list.push(S.cone(c.horn, base.toArray(), tip.toArray(), r * .09, 5, 5)); if (i % 2) list.push(web(c.fin, [base.toArray(), tip.toArray(), base.clone().addScaledVector(q, r * .9).toArray()])); }
  const g = mergeGeometries(list); g.computeVertexNormals(); g.setAttribute('aSN', g.attributes.normal.clone()); g.setAttribute('aFold', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4));
  const m = new THREE.Mesh(g, celEnv()); m.frustumCulled = false; m.layers.enable(1); return m;
}
