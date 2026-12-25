// The Guardian of the Rivers (203): an elemental of water that grows very tall. It rises out of its own pool in a twisting column, broad in the
// shoulders, with a low angular head, two cold eyes and arms as long as serpents that end in breaking foam. The water is translucent, streaked
// along the flow and white at its crests; no ink line. A body built in code that answers to the names of a fighter (hunts/creature.js).
//   const r = new RiverGuardian(); scene.add(r.group); r.rig.pos, r.rig.yaw, r.update(dt)
//   r.grow = 0..1 (how tall: 0 a swell in the river, 1 nine metres)    r.state = 'idle' | 'submerge' | 'dying'    r.act = { id: 'sweepL' | 'sweepR' | 'slam' | 'spout', t }
import * as THREE from 'three';
import { Creature, attacking, wind, snap } from '../hunts/creature.js'; import { G } from '../../render/cel.js'; import { V, clamp, lerp, damp, smooth, rng, TAU } from '../../core/math.js';

const NOISE = `float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}`;
const VERT = `attribute vec3 flow;varying vec3 vN,vP,vF;uniform float uTime,uRough;${NOISE}
void main(){vec3 p=position;float k=n3(vec3(flow.x*7.-uTime*2.6,flow.y*2.2,flow.z*9.))-.5,m=n3(vec3(flow.x*19.-uTime*5.,flow.y*5.,flow.z*4.))-.5;
p+=normal*(k*.20+m*.09)*uRough*flow.z;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vF=flow;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `varying vec3 vN,vP,vF;uniform float uTime,uAlpha,uFlash;uniform vec3 uSunDir;${NOISE}
void main(){vec3 N=normalize(vN),V_=normalize(cameraPosition-vP);if(dot(N,V_)<0.)N=-N;float fr=pow(1.-max(dot(N,V_),0.),2.2);
float streak=n3(vec3(vF.x*4.-uTime*2.2,vF.y*11.,1.7))*.6+n3(vec3(vF.x*13.-uTime*4.4,vF.y*27.,4.2))*.4;
float l=max(dot(N,normalize(uSunDir+vec3(0.,.6,0.))),0.);
vec3 c=mix(vec3(.006,.026,.046),vec3(.040,.135,.195),smoothstep(.15,.85,l*.75+streak*.45));
c=mix(c,vec3(.24,.40,.48),fr*.65+smoothstep(.62,.80,streak)*.35);
float fine=n3(vP*7.5+vec3(0.,-uTime*3.,0.))*.35+n3(vP*19.+vec3(0.,-uTime*5.,0.))*.25+streak*.45;float foam=smoothstep(.50,.72,fine)*smoothstep(.10,.80,vF.z*.20+fr*.35+max(N.y,0.)*.85);
c=mix(c,vec3(.80,.90,.95),foam*.9);
vec3 H=normalize(V_+normalize(uSunDir+vec3(0.,.8,0.)));c+=vec3(.55,.75,.85)*smoothstep(.975,.99,max(dot(N,H),0.));
c=mix(c,vec3(1.),uFlash);float a=clamp(.66+fr*.34+foam*.3,0.,1.)*uAlpha;gl_FragColor=vec4(c,a);}`;
const water = (rough = 1) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  uniforms: { uTime: G.uTime, uSunDir: G.uSunDir, uRough: { value: rough }, uAlpha: { value: 1 }, uFlash: { value: 0 } } });

/** a tube that is re-shaped every frame: n rings of m points along a spline. radius(t) may be a number or [side, front] */
class Stream {
  constructor(mat, ctrl, n = 40, m = 16, seed = 0) {
    this.ctrl = ctrl; this.n = n; this.m = m; this.seed = seed; const P = new Float32Array((n + 1) * m * 3), N = new Float32Array(P.length), F = new Float32Array(P.length), I = [];
    for (let i = 0; i < n; i++) for (let q = 0; q < m; q++) { const a = i * m + q, b = i * m + (q + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('flow', new THREE.BufferAttribute(F, 3)); g.setIndex(I);
    this.curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal'); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }
  shape(radius, len = 1) {
    const { n, m, geo } = this, P = geo.attributes.position.array, N = geo.attributes.normal.array, F = geo.attributes.flow.array, T = V(), S = V(1, 0, 0), B = V(), c = V(), d = V(); this.curve.updateArcLengths();
    for (let i = 0; i <= n; i++) {
      const t = i / n; this.curve.getPoint(t, c); this.curve.getTangent(clamp(t, .002, .998), T); S.addScaledVector(T, -S.dot(T)); if (S.lengthSq() < 1e-5) S.set(0, 0, 1).addScaledVector(T, -T.z); S.normalize(); B.crossVectors(T, S); const r = radius(t), a = [].concat(r)[0], b = [].concat(r)[1] ?? a;
      for (let q = 0; q < m; q++) { const w = q / m * TAU, co = Math.cos(w), si = Math.sin(w), k = (i * m + q) * 3; d.copy(S).multiplyScalar(co * a).addScaledVector(B, si * b); P[k] = c.x + d.x; P[k + 1] = c.y + d.y; P[k + 2] = c.z + d.z; d.copy(S).multiplyScalar(co / Math.max(.02, a)).addScaledVector(B, si / Math.max(.02, b)).normalize(); N[k] = d.x; N[k + 1] = d.y; N[k + 2] = d.z; F[k] = t * len; F[k + 1] = w / TAU + this.seed; F[k + 2] = clamp(Math.min(a, b) * 2.2, .15, 1); }
    }
    for (const k of ['position', 'normal', 'flow']) geo.attributes[k].needsUpdate = true;
  }
}

export class RiverGuardian extends Creature {
  constructor({ height = 9 } = {}) {
    super(); this.size = height / 9; this.grow = 1; this.g = 1; this.state = null /* null: it reads the boss */; this.act = null; this.since = 0; this.was = ''; const R = this.R = rng(17);
    this.wat = water(1); this.thin = water(.45); this.body.scale.setScalar(this.size);
    const vec = n => Array.from({ length: n }, () => V()), add = (ctrl, n, m, seed, mat = this.wat) => { const s = new Stream(mat, ctrl, n, m, seed); this.body.add(s.mesh); return s; };
    this.column = add(vec(7), 48, 22, 0); this.swirlA = add(vec(9), 60, 8, .3, this.thin); this.swirlB = add(vec(9), 60, 8, .7, this.thin);
    this.torso = add(vec(5), 30, 24, .15); this.armL = add(vec(7), 64, 14, .4); this.armR = add(vec(7), 64, 14, .55); this.tendrils = [0, 1, 2, 3].map(i => add(vec(5), 30, 8, i * .21, this.thin));
    // the head: a low angular wedge of denser water with a crest thrown back, a brow and a jaw
    const H = this.hd = this.joint(this.body);
    const blob = (pos, s, detail = 1, rot = [0, 0, 0]) => { const g = new THREE.IcosahedronGeometry(1, detail).toNonIndexed(); g.scale(...s); g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); g.translate(...pos); g.computeVertexNormals(); const F = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < F.length; i += 3) { F[i] = g.attributes.position.array[i + 1]; F[i + 1] = g.attributes.position.array[i]; F[i + 2] = .25; } g.setAttribute('flow', new THREE.BufferAttribute(F, 3)); const a = new THREE.Mesh(g, this.thin); a.renderOrder = 3; H.add(a); };
    blob([0, 0, 0], [.52, .50, .58]); blob([0, -.10, .34], [.36, .27, .50], 1, [.20, 0, 0]); blob([0, -.34, .24], [.28, .15, .42], 1, [.30, 0, 0]);
    for (const s of [1, -1]) { blob([s * .26, .14, .36], [.30, .10, .22], 0, [.1, s * .35, s * .42]); blob([s * .34, .30, -.34], [.10, .12, .66], 0, [.55, s * .35, 0]); blob([s * .46, -.04, -.20], [.08, .09, .52], 0, [.25, s * .55, 0]); }
    blob([0, .42, -.36], [.11, .16, .82], 0, [.62, 0, 0]);
    this.eyes = [1, -1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); m.scale.set(.115, .040, .05); m.position.set(s * .21, .02, .66); m.rotation.set(0, s * .35, s * .36); m.renderOrder = 4; H.add(m); return m; });
    // spray and foam: points thrown off the crests
    const N = this.N = 900, pos = new Float32Array(N * 3), al = new Float32Array(N), sz = new Float32Array(N), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(al, 1)); g.setAttribute('s', new THREE.BufferAttribute(sz, 1));
    this.spray = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute float a,s;varying float o;void main(){o=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=s*900./-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,d)*o;if(a<.02)discard;gl_FragColor=vec4(.78,.89,.95,a);}' }));
    this.spray.frustumCulled = false; this.spray.renderOrder = 5; this.body.add(this.spray);
    this.drops = Array.from({ length: N }, () => ({ p: V(0, -9, 0), v: V(), t: 1, life: 0, s: 0 }));
    // the pool it stands in: rings of foam running outwards
    this.pool = new THREE.Mesh(new THREE.CircleGeometry(4.4, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: G.uTime, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float uTime,k;${NOISE}void main(){float r=length(v),a=atan(v.y,v.x);float n=n3(vec3(a*3.+r*1.4-uTime*1.6,r*2.6-uTime*.9,uTime*.4));float ring=smoothstep(.55,.80,n3(vec3(r*3.2-uTime*2.4,a*2.,3.))*.6+n*.55);float f=smoothstep(4.4,2.2,r);vec3 c=mix(vec3(.018,.080,.125),vec3(.66,.82,.90),ring*smoothstep(3.6,1.0,r));gl_FragColor=vec4(c,f*(.62+ring*.3)*k);}` }));
    this.pool.position.y = .03; this.pool.renderOrder = 1; this.body.add(this.pool);
    for (const n of ['head', 'mouth', 'chest', 'haL', 'haR']) this.point(n, this.body);
    this.anim = { lean: 0, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, spout: 0, dip: 0 };
  }
  /** override of the Creature's: everything is re-shaped from a handful of eased numbers */
  animate(dt, B) {
    const t = this.t, st = this.state ?? B?.st ?? 'idle', A = this.act ?? attacking(B), dead = st === 'dying' || st === 'die' || st === 'yield'; if (st !== this.was) { this.was = st; this.since = 0; } this.since += dt;
    const gone = dead ? smooth(0, 2.4, this.since) : st === 'submerge' ? smooth(0, 1.6, this.since) * .94 : 0;
    this.g = damp(this.g, clamp(this.grow, 0, 1) * (1 - gone), 4, dt); const g = lerp(.06, 1, this.g);
    const W = { lean: 0, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, spout: 0, dip: 0 };
    if (A) { const at = A.t;
      if (A.id === 'sweepL' || A.id === 'sweepR') { const s = A.id === 'sweepL' ? 1 : -1, back = wind(at, 1.2, .9), hit = snap(at, 1.2, .5), k = s > 0 ? ['lx', 'ly', 'lz'] : ['rx', 'ry', 'rz']; W[k[0]] = s * (1.6 * back - 3.6 * hit); W[k[1]] = 1.4 * back - 2.6 * hit; W[k[2]] = -1.6 * back + 3.4 * hit; W.lean = -.10 * back + .22 * hit; }
      else if (A.id === 'slam') { const up = wind(at, 1.55, 1.2), hit = snap(at, 1.55, .6); W.ly = W.ry = 4.2 * up - 2.6 * hit; W.lx = -1.4 * (up + hit); W.rx = 1.4 * (up + hit); W.lz = W.rz = -.6 * up + 3.2 * hit; W.lean = -.22 * up + .46 * hit; W.dip = .5 * hit; }
      else if (A.id === 'spout') { const up = wind(at, 1.4, 1.0), out = snap(at, 1.4, 1.0); W.spout = out; W.lean = -.25 * up + .25 * out; W.lx = .8 * up; W.rx = -.8 * up; } }
    if (st === 'broken' || st === 'kneel') { W.lean = .45; W.dip = 2.2; W.ly = W.ry = -2.4; }
    if (st === 'recoil' || st === 'stagger') W.lean = -.22;
    const P = this.anim, e = 1 - Math.exp(-(A ? 18 : 6) * dt); for (const k in W) P[k] += (W[k] - P[k]) * e;
    const H = 9 * g - P.dip * g, sway = Math.sin(t * .9), sw2 = Math.sin(t * 1.35 + 2), lean = P.lean, at = (v, x, y, z) => v.set(x, y, z);
    // the column: out of the pool, twisting, to the hips
    const C = this.column.ctrl; C.forEach((v, i) => { const u = i / (C.length - 1), tw = Math.sin(u * 4.6 - t * 1.3); at(v, tw * .55 * (1 - u) + sway * .18 * u, u * H * .50 - .1, Math.cos(u * 4.1 - t * 1.1) * .42 * (1 - u) + lean * u * u * 1.6); });
    this.column.shape(u => (lerp(1.55, .58, smooth(0, .42, u)) + .25 * smooth(.62, 1, u)) * (.45 + .55 * g), 2.2);
    for (const [s, ph] of [[this.swirlA, 0], [this.swirlB, Math.PI]]) { s.ctrl.forEach((v, i) => { const u = i / 8, a = u * 5.2 - t * 2.1 + ph, r = (lerp(2.2, .95, u) + .1 * sw2) * (.45 + .55 * g); at(v, Math.cos(a) * r, u * H * .60, Math.sin(a) * r + lean * u * u * 1.2); }); s.shape(u => [.20, .045].map(r => r * Math.sin(u * Math.PI) * Math.max(0, .35 + Math.sin(u * 13 - t * 3 + ph)) * g + .006), 2.6); }
    // the torso: hips to a broad back hunched forward
    const hip = C[6], T = this.torso.ctrl, ch = V(sway * .24, H * .74, hip.z + .15 + lean * 1.4);
    T[0].copy(hip).y -= .45 * g; T[1].set(sway * .2, H * .60, hip.z + lean * .5 - .02); T[2].copy(ch); T[3].set(sway * .25, ch.y + H * .085, ch.z - .08 + lean * .4); T[4].set(sway * .26, ch.y + H * .135, ch.z - .42 + lean * .5);
    const wide = .5 + .5 * g; this.torso.shape(u => { const k = u < .55 ? lerp(.62, 1.70, smooth(.05, .55, u)) : lerp(1.70, .14, smooth(.62, 1, u)); return [k * wide, k * .66 * wide]; }, 1.4);
    // the head, low between the shoulders, looking down at whoever is there
    const hp = V(sway * .28 + sw2 * .06, ch.y + H * .105, ch.z + .95 * wide + lean * .5); this.hd.position.copy(hp); this.hd.scale.setScalar(.70 + .72 * g); this.hd.rotation.set(.10 + lean * .5 + P.spout * .25 + Math.sin(t * .7) * .04, sway * .12, sw2 * .05);
    for (const m of this.eyes) m.material.opacity = (1 - smooth(0, .7, gone)) * clamp(this.g * 3);
    // the arms: long coils out of the shoulders, the ends curled and breaking
    for (const [arm, s, k] of [[this.armL, 1, ['lx', 'ly', 'lz']], [this.armR, -1, ['rx', 'ry', 'rz']]]) {
      const A_ = arm.ctrl, sh = V(s * 1.45 * wide, ch.y + H * .045, ch.z - .1), o = V(P[k[0]], P[k[1]], P[k[2]]).multiplyScalar(g), wob = i => Math.sin(t * 1.6 + i * 1.25 + (s > 0 ? 0 : 2.4)) * .30 * g, lift = s > 0 ? 0 : -.9;
      const rel = [[s * -.35, -.15, -.1], [s * .55, .05, 0], [s * 1.65, .40, -.15], [s * 2.75, -.25, .15], [s * 3.35, -1.65 + lift, .80], [s * 2.85, -2.55 + lift, 1.55], [s * 2.15, -2.05 + lift, 1.90]];
      A_.forEach((v, i) => { const q = i / 6, f = smooth(.1, .9, q); v.set(sh.x + rel[i][0] * g + wob(i) * q + o.x * f, Math.max(.25, sh.y + rel[i][1] * g + wob(i + 2) * q + o.y * f), sh.z + rel[i][2] * g + wob(i + 4) * q * .7 + o.z * f); });
      arm.shape(u => (lerp(.68, .20, smooth(0, .72, u)) + .20 * Math.exp(-(((u - .86) / .07) ** 2)) - .17 * smooth(.9, 1, u)) * wide, 3.4);
    }
    // loose tendrils off the back
    this.tendrils.forEach((s, i) => { const side = i % 2 ? 1 : -1, up = i < 2 ? 1 : 0; s.ctrl.forEach((v, q) => { const u = q / 4, w = Math.sin(t * 1.9 + i * 2.1 + q * 1.4) * .34 * u; at(v, sway * .2 + side * (.7 + u * (1.6 + i * .25)) * g + w, ch.y + (up ? .5 + u * 1.5 - u * u * 1.1 : -.2 - u * 1.6) * g, ch.z - .5 - u * (1.2 + .2 * i) * g + w); }); s.shape(u => .20 * (1 - u) * wide + .012, 1.8); });
    // points other code may want
    const put = (n, v) => this.points[n].position.copy(v); put('head', hp); put('chest', ch); put('mouth', V(hp.x, hp.y - .25, hp.z + .7)); put('haL', this.armL.ctrl[5]); put('haR', this.armR.ctrl[5]);
    const s = this.size; this.cap('body', [0, 0, 0], [ch.x * s, ch.y * s, ch.z * s], 1.3 * s * wide);
    this.wat.uniforms.uFlash.value = this.thin.uniforms.uFlash.value = this.u.uFlash.value * .7; this.wat.uniforms.uAlpha.value = this.thin.uniforms.uAlpha.value = 1 - smooth(.75, 1, gone) * .9; this.pool.material.uniforms.k.value = 1 - (dead ? smooth(1.8, 3.6, this.since) : 0); this.pool.scale.setScalar(.6 + .4 * g + (dead ? smooth(0, 3, this.since) * .5 : 0));
    this.splash(dt, P, gone, g);
  }
  splash(dt, P, gone, g) {
    const R = this.R, pos = this.spray.geometry.attributes.position, al = this.spray.geometry.attributes.a, sz = this.spray.geometry.attributes.s, busy = P.spout > .1;
    const from = [[this.armL, .80, 1, 130], [this.armR, .80, 1, 130], [this.armL, .08, .45, 110], [this.armR, .08, .45, 110], [this.column, .0, .18, 200], [this.torso, .5, .95, 140], [this.column, .3, 1, 80]], n3 = V(), total = from.reduce((a, f) => a + f[3], 0);
    this.drops.forEach((d, i) => {
      d.t += dt; if (d.t >= d.life) { let k = R() * total, f = from[0]; for (const q of from) { if ((k -= q[3]) <= 0) { f = q; break; } } f[0].curve.getPoint(clamp(lerp(f[1], f[2], R())), d.p); n3.set(R() - .5, R() - .5, R() - .5).normalize(); d.p.addScaledVector(n3, f[0] === this.torso ? 1.2 * g : f[0] === this.column ? (f[1] ? .6 : 1.6) : .42 * g);
        d.v.set(n3.x * 1.1, Math.abs(n3.y) * 2.6 + .3, n3.z * 1.1); d.life = .35 + R() * .8; d.t = R() * .15; d.s = .014 + R() * R() * .06;
        if (busy && i % 2) { d.p.copy(this.points.mouth.position); d.v.set((R() - .5) * 1.6, -1 - R() * 1.6, 9 + R() * 4); d.life = .7 + R() * .5; d.s = .05 + R() * .09; d.t = 0; }
        if (gone > .1 && i % 3 === 0) { d.v.multiplyScalar(2); d.s *= 1.6; } }
      d.v.y -= 7.5 * dt; d.p.addScaledVector(d.v, dt); const k = d.t / d.life; pos.setXYZ(i, d.p.x, Math.max(.02, d.p.y), d.p.z); al.setX(i, (1 - k) * .85 * Math.min(1, this.g * 4 + .25)); sz.setX(i, d.s * this.size);
    });
    pos.needsUpdate = al.needsUpdate = sz.needsUpdate = true;
  }
  dispose() { this.group.removeFromParent(); this.body.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.mat.dispose(); this.ink.dispose(); }
}
