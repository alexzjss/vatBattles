// The forest taken by tentacles of blood (Gadreel): dead trees strangled by them, living ones around the clearing, veins that carry something to the middle of it, and the smell of sulfur.
// Bloodwood: the arena. Lash: one of its tentacles coming out of the trees at somebody (combat/gadreel.js drives it). ROOTS: where the big ones grow.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, lerp, clamp, damp, TAU } from '../core/math.js'; import { M4, rock } from './arena.js'; import { bar, tube } from './kit.js';
export const WOOD_R = 14;
/** the eight thick ones that stand at the edge of the clearing: the lashes come out of these */
export const ROOTS = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return V(Math.sin(a) * 16.6, 0, Math.cos(a) * 16.6); });
const BARK = ['#4a3f42', '#3d3438', '#564844'], FLESH = '#6e0b18', FLESH2 = '#4a0712';
/** the colours of the living ones, shared by the scenery and the lashes: three flat tones, a wet glint and pale rings */
const SKIN = /* glsl */`vec3 skin(float l,float t,float glow){vec3 c=mix(vec3(.055,.002,.016),vec3(.21,.006,.028),step(-.10,l));c=mix(c,vec3(.45,.016,.045),step(.45,l));c=mix(c,vec3(1.05,.45,.40),step(.950,l)*step(.14,fract(t*5.)));c*=1.-.55*step(.78,fract(t*11.));return c+vec3(.55,.02,.06)*glow*step(.86,fract(t*3.-uTime*.55));}
vec3 haze(vec3 c,float d){return mix(c,uFogCol,clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.)*uFog.z);}`;
const LIVE = () => ({ uTime: G.uTime, uFogCol: G.uFogCol, uFog: G.uFog, uGlow: { value: 0 }, uRise: { value: 1 } });
/** trees: a bare trunk, a few broken branches and, on two of the three kinds, a tentacle wound round it */
function tree(seed, wound) {
  const R = rng(seed), g = [], h = 9 + R() * 4, lean = V((R() - .5) * 1.4, 0, (R() - .5) * 1.4), at = y => V(lean.x * y / h, y, lean.z * y / h), rad = y => lerp(.34, .07, y / h);
  const bark = BARK[seed % 3]; for (let i = 0; i < 5; i++) { const y = i / 5 * h, Y = (i + 1) / 5 * h; g.push(bar(at(y), at(Y), rad(y), rad(Y), bark, 1, 8)); }
  for (let i = 0; i < 4; i++) { const y = h * (.45 + i * .13), a = R() * TAU, l = 1.2 + R() * 1.6, p = at(y), m = p.clone().add(V(Math.sin(a) * l * .6, l * .35, Math.cos(a) * l * .6)), e = m.clone().add(V(Math.sin(a + .5) * l * .5, l * (R() - .2), Math.cos(a + .5) * l * .5)); g.push(bar(p, m, .10, .06, bark, 1, 5), bar(m, e, .06, .012, bark, 1, 5)); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + R(), l = .8 + R() * .5; g.push(bar(at(.5), V(Math.sin(a) * l, -.05, Math.cos(a) * l), .17, .04, bark, 1, 5)); }
  if (wound) { const turns = 2.2 + R() * 1.5, top = h * (.55 + R() * .3), a0 = R() * TAU, pts = Array.from({ length: 24 }, (_, i) => { const u = i / 23, y = u * top, a = a0 + u * turns * TAU, r = rad(y) + .10 * (1 - u) + .03; return at(y).add(V(Math.sin(a) * r, 0, Math.cos(a) * r)); }); g.push(tube(pts, t => .17 * (1 - t) + .02, FLESH, 5, 70, 7)); }
  return mergeGeometries(g);
}
/** a tentacle of the scenery, standing on y from 0 to 1 (its height and girth come from the instance); it sways in the shader */
function livingMat() {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: LIVE(), vertexShader: `uniform float uTime,uRise;varying float t,l,vd;void main(){t=position.y;vec3 P=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float s=P.x*.7+P.z*1.3,H=length(instanceMatrix[1].xyz);
    float r=1.-pow(t,1.3)*.93;vec3 p=vec3(position.x*r,position.y,position.z*r);vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);
    float k=t*t;w.x+=(sin(uTime*.9+s+t*4.)*.16+sin(t*6.5-uTime*1.7+s*2.)*.07)*H*k;w.z+=(cos(uTime*.7+s*1.7+t*3.5)*.16+cos(t*7.-uTime*1.3+s)*.07)*H*k;w.y*=uRise;
    l=dot(normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(position.x,.2,position.z)),normalize(vec3(-.5,.6,.6)));vec4 m=viewMatrix*w;vd=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float uTime,uGlow;uniform vec3 uFogCol,uFog;varying float t,l,vd;${SKIN}void main(){gl_FragColor=vec4(haze(skin(l,t,uGlow),vd),1.);}` });
}
const stalk = () => new THREE.CylinderGeometry(1, 1, 1, 9, 30, true).translate(0, .5, 0);
/** one tentacle drawn between two points and remade every frame. set(from, tip, bow, thick, gold) */
export class Lash {
  constructor(scene) {
    this.N = 34; this.K = 8; const n = (this.N + 1) * (this.K + 1), g = new THREE.BufferGeometry(), I = []; this.P = new Float32Array(n * 3); this.Nr = new Float32Array(n * 3); const T = new Float32Array(n);
    for (let i = 0; i <= this.N; i++) for (let k = 0; k <= this.K; k++) T[i * (this.K + 1) + k] = i / this.N; for (let i = 0; i < this.N; i++) for (let k = 0; k < this.K; k++) { const a = i * (this.K + 1) + k, b = a + this.K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.Nr, 3)); g.setAttribute('at', new THREE.BufferAttribute(T, 1)); g.setIndex(I);
    this.u = { ...LIVE(), gold: { value: 0 } }; this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'attribute float at;varying float t,l,vd;void main(){t=at;l=dot(normalize(mat3(modelMatrix)*normal),normalize(vec3(-.5,.6,.6)));vec4 m=viewMatrix*modelMatrix*vec4(position,1.);vd=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: `uniform float uTime,uGlow,gold;uniform vec3 uFogCol,uFog;varying float t,l,vd;${SKIN}void main(){vec3 c=haze(skin(l,t,uGlow),vd);c=mix(c,vec3(2.6,1.7,.55),gold*smoothstep(.72,.95,t));gl_FragColor=vec4(c,1.);}` })); this.m.frustumCulled = false; scene.add(this.m);
  }
  set(from, tip, bow, thick, gold = 0, wave = 0) {
    this.m.visible = true; this.u.gold.value = gold; const d = tip.clone().sub(from).normalize(), flank = V(-d.z, 0, d.x).normalize(), mid = from.clone().lerp(tip, .45).addScaledVector(flank, bow * .9); mid.y += bow; const C = new THREE.QuadraticBezierCurve3(from, mid, tip), side = V(), up = V();
    for (let i = 0; i <= this.N; i++) { const u = i / this.N, p = C.getPoint(u), t = C.getTangent(u); side.crossVectors(t, V(0, 1, 0)); if (side.lengthSq() < 1e-4) side.copy(flank); side.normalize(); up.crossVectors(side, t).normalize(); { const w = Math.sin(u * 11 - G.uTime.value * 11) * wave * Math.sin(u * Math.PI); p.addScaledVector(flank, w); p.y += w * .5; } const r = thick * (1 - u * .86) * (1 + .1 * Math.sin(u * 30));
      for (let k = 0; k <= this.K; k++) { const a = k / this.K * TAU, c = Math.cos(a), s = Math.sin(a), j = (i * (this.K + 1) + k) * 3, nx = side.x * c + up.x * s, ny = side.y * c + up.y * s, nz = side.z * c + up.z * s; this.P[j] = p.x + nx * r; this.P[j + 1] = p.y + ny * r; this.P[j + 2] = p.z + nz * r; this.Nr[j] = nx; this.Nr[j + 1] = ny; this.Nr[j + 2] = nz; } }
    const g = this.m.geometry; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  end() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}
/** a heart of roots that has come up out of the clearing to feed him: a lit core, tentacles closing over it and a vein to his chest (combat/gadreel.js says when it grows and when it dies) */
export class Knot {
  constructor(scene, p) {
    this.p = p.clone().setY(0); this.arms = Array.from({ length: 5 }, () => new Lash(scene)); this.vein = new Lash(scene); this.vein.u.uGlow.value = 1; this.t = 0; this.shake = 0;
    this.core = new THREE.Mesh(prep(new THREE.IcosahedronGeometry(.46, 1).toNonIndexed(), '#ff3040', 7), celEnv()); this.core.position.set(p.x, .95, p.z); scene.add(this.core);
  }
  update(dt, chest, left) {
    const t = this.t += dt, k = clamp(t / .7), p = this.p, beat = 1 + .12 * Math.sin(t * 7) ** 8, j = this.shake > 0 ? (this.shake -= dt, Math.random() * .16 - .08) : 0;
    this.core.position.set(p.x + j, .95 * k, p.z - j); this.core.scale.setScalar(k * beat * (.55 + left * .15)); this.core.rotation.y = t * .8;
    this.arms.forEach((L, i) => { const a = i / 5 * TAU + t * .15, from = V(p.x + Math.sin(a) * .85, -.1, p.z + Math.cos(a) * .85), tip = V(p.x + Math.sin(a + 2.1) * .22 + j, (1.35 + .12 * Math.sin(t * 2 + i)) * k, p.z + Math.cos(a + 2.1) * .22); L.set(from, tip, .55 * k, .24 * k, 0, .04); });
    this.vein.set(this.core.position, this.core.position.clone().lerp(chest, k), 1.6, .14, 0, .22);
  }
  end() { this.arms.forEach(L => L.end()); this.vein.end(); this.core.removeFromParent(); this.core.geometry.dispose(); this.core.material.dispose(); }
}
export class Bloodwood {
  constructor(scene) { this.scene = scene; this.R = WOOD_R; this.bare = 1; /* no ring of broken walls: the trees close it */ this.build(scene); }
  build(scene) {
    const mat = this.mat = celEnv(), R = rng(1919), add = (m, sh = true) => { if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(95, 60).toNonIndexed().rotateX(-Math.PI / 2), '#4c3734', 9), mat));
    // the wood: none in the clearing, thinner far away
    const sets = [[], [], []], spots = []; let n = 0; const plant = (a, d, s) => { const x = Math.sin(a) * d, z = Math.cos(a) * d; if (d < 17.2 || spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.9) || ROOTS.some(q => Math.hypot(q.x - x, q.z - z) < 2.4)) return; spots.push([x, z]); sets[n++ % 3].push(M4(x, 0, z, R() * TAU, (R() - .5) * .08, (R() - .5) * .08, s, .8 + R() * .5, s)); };
    for (let i = 0; i < 90; i++) plant(i / 90 * TAU + R() * .1, 17.4 + R() * 4, .8 + R() * .5); for (let i = 0; i < 520; i++) plant(R() * TAU, 20 + Math.pow(R(), .9) * 36, .9 + R() * 1.0);
    sets.forEach((s, i) => { const m = add(new THREE.InstancedMesh(tree(i + 5, i !== 1), mat, s.length)); s.forEach((o, k) => m.setMatrixAt(k, o)); });
    // the living ones: the eight big ones and a thicket of smaller ones among the trunks. They do not cast shadows: they move
    const live = this.live = livingMat(), big = ROOTS.map(p => ({ p, h: 5.4 + R() * 2.4, r: .52 + R() * .12 })), small = []; for (let i = 0; i < 150; i++) { const a = R() * TAU, d = 15.4 + Math.pow(R(), 1.4) * 17; small.push({ p: V(Math.sin(a) * d, 0, Math.cos(a) * d), h: .9 + R() * R() * 4.2 + (d - 15) * .06, r: .08 + R() * .2 }); }
    for (const q of big) for (let i = 0; i < 4; i++) { const a = R() * TAU; small.push({ p: q.p.clone().add(V(Math.sin(a) * (.6 + R()), 0, Math.cos(a) * (.6 + R()))), h: 1 + R() * 2.2, r: .12 + R() * .14 }); }
    const all = [...big, ...small], im = new THREE.InstancedMesh(stalk(), live, all.length); all.forEach((o, i) => im.setMatrixAt(i, M4(o.p.x, -.1, o.p.z, R() * TAU, 0, 0, o.r, o.h, o.r))); add(im, false);
    // roots that crawl out of the wood towards the clearing, and stones
    { const g = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + R() * .15, w = R() * .5 - .25, d1 = 13.2 + R() * 2.2, pts = Array.from({ length: 6 }, (_, k) => { const u = k / 5, d = lerp(18.5 + R() * 3, d1, u), b = a + w * u + Math.sin(u * 7 + i) * .05; return V(Math.sin(b) * d, .16 * (1 - u) + Math.abs(Math.sin(u * 8 + i)) * .14 * (1 - u), Math.cos(b) * d); }); g.push(tube(pts, t => .30 * (1 - t) + .03, i % 2 ? FLESH : FLESH2, 5, 30, 6)); } add(new THREE.Mesh(mergeGeometries(g), mat)); }
    { const rocks = [rock(11), rock(12)]; for (const r of rocks) { const o = []; for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 14.8 + R() * 14, s = .12 + R() * R() * .8; o.push(M4(Math.sin(a) * d, s * .2, Math.cos(a) * d, R() * 6, R() * .6, R() * .6, s * 1.3, s, s)); } const m = add(new THREE.InstancedMesh(r, mat, o.length)); o.forEach((x, i) => m.setMatrixAt(i, x)); } }
    { const g = []; for (let i = 0; i < 420; i++) { const a = R() * TAU, d = 9 + Math.pow(R(), .6) * 26, x = Math.sin(a) * d, z = Math.cos(a) * d, c = R() < .6 ? '#5a4a34' : '#6a5430'; for (let k = 0; k < 3; k++) g.push(prep(new THREE.ConeGeometry(.02, .18 + R() * .3, 3).toNonIndexed().applyMatrix4(M4(x + (R() - .5) * .2, .1, z + (R() - .5) * .2, R() * 6, (R() - .5) * .8, (R() - .5) * .8)), c, 2)); } add(new THREE.Mesh(mergeGeometries(g), mat), false); }
    this.veins(R); this.pools(R); this.sky(); this.fumes(R); this.motes(R); this.phase = 0; this.t = 0; this.k = 0;
  }
  /** thin red lines on the floor that run from the trees to the middle; a pulse travels along them */
  veins(R) {
    const P = [], U = []; const ribbon = (pts, w, seed) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a).normalize(), s = V(-d.z, 0, d.x), u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1), w0 = w * (1 - u0 * .85), w1 = w * (1 - u1 * .85); const q = [[a, s, w0, u0, -1], [b, s, w1, u1, -1], [b, s, w1, u1, 1], [a, s, w0, u0, -1], [b, s, w1, u1, 1], [a, s, w0, u0, 1]]; for (const [p, n, ww, u, e] of q) { P.push(p.x + n.x * ww * e, .02, p.z + n.z * ww * e); U.push(u, e, seed); } } };
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + R() * .2, pts = []; let b = a; for (let k = 0; k <= 16; k++) { const d = lerp(17, 2.5 + R() * .3 + (i % 3) * 2.4, k / 16); b += (R() - .5) * .16; pts.push(V(Math.sin(b) * d, 0, Math.cos(b) * d)); } ribbon(pts, .10 + R() * .07, R() * 9); const j = 5 + (R() * 7 | 0), br = [pts[j]]; let c = b + (R() < .5 ? -1 : 1) * .6, p = pts[j]; for (let k = 0; k < 5; k++) { c += (R() - .5) * .5; p = p.clone().add(V(-Math.sin(c) * .7, 0, -Math.cos(c) * .7)); br.push(p); } ribbon(br, .05, R() * 9); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(U, 3));
    this.vm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, k: { value: 0 }, calm: { value: 0 } }, vertexShader: 'attribute vec3 a;varying vec3 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform float uTime,k,calm;void main(){float e=smoothstep(1.,.65,abs(v.y));float p=pow(max(0.,sin(v.x*14.-uTime*(2.2+k*1.3)+v.z)),10.);vec3 c=mix(vec3(.17,.004,.02),vec3(1.5+k,.05,.08),p*(.35+.3*k));gl_FragColor=vec4(c,e*(.88-.25*v.x)*(1.-calm));}' }); const m = new THREE.Mesh(g, this.vm); m.renderOrder = 1; this.scene.add(m);
  }
  pools(R) {
    const g = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, d = i < 7 ? 5 + R() * 8 : 14 + R() * 12, r = i < 7 ? .5 + R() * .8 : .8 + R() * 2.2; g.push(new THREE.CircleGeometry(r, 18).rotateX(-Math.PI / 2).translate(Math.sin(a) * d, .012 + i * .0002, Math.cos(a) * d)); }
    const m = new THREE.Mesh(mergeGeometries(g), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime }, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec2 v;varying vec3 w;uniform float uTime;${NOISE}void main(){vec2 p=(v-.5)*2.;float e=length(p)+(fbm(w.xz*1.7)-.5)*.75;float al=step(e,.8);if(al<.5)discard;vec3 c=mix(vec3(.12,.003,.016),vec3(.22,.008,.03),step(.55,fbm(w.xz*.9+uTime*.05)));c=mix(c,vec3(.75,.24,.16),step(.74,vn(w.xz*vec2(1.3,4.)+uTime*.12))*step(e,.55));c=mix(c,vec3(.04,.0,.008),step(.72,e));gl_FragColor=vec4(c,.93);}` })); m.renderOrder = 1; this.scene.add(m);
  }
  sky() {
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: 0 }, calm: { value: 0 } }, vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}`,
      fragmentShader: `varying vec3 d;uniform float uTime,k,calm;${NOISE}
      void main(){ vec3 n=normalize(d); float y=n.y,p1=clamp(k,0.,1.),p2=clamp(k-1.,0.,1.); vec2 q=n.xz/(max(y,0.)+.3); float c=fbm(q*1.5+vec2(uTime*.014,uTime*.006)); float m=c*.6+fbm(q*3.6-vec2(uTime*.022,0.)+c*2.)*.4;
        vec3 low=mix(mix(vec3(.27,.19,.05),vec3(.30,.09,.04),p1),vec3(.40,.03,.05),p2),high=mix(mix(vec3(.040,.022,.045),vec3(.055,.012,.030),p1),vec3(.070,.004,.014),p2);
        vec3 col=mix(low,high,smoothstep(-.02,.42,floor((y+.05*c)*16.)/16.)); float band=smoothstep(.44,.46,m)*.5+smoothstep(.57,.59,m)*.5; col=mix(col,low*.34+high,band*smoothstep(.0,.2,y)*.85);
        vec3 e=normalize(vec3(-.34,.40,-.85)); float r=acos(clamp(dot(n,e),-1.,1.)); col+=exp(-max(r-.13,0.)*7.)*vec3(.55,.05,.04); float mo=smoothstep(.134,.130,r); col=mix(col,vec3(1.15,.20,.12)*(.7+.3*step(.5,fbm(q*14.)))*(1.-band*.45),mo); vec3 dawn=mix(vec3(.80,.72,.62),vec3(.20,.30,.50),smoothstep(-.02,.45,floor((y+.05*c)*16.)/16.)); dawn=mix(dawn,vec3(.95,.90,.85),band*smoothstep(.0,.2,y)*.7); col=mix(col,dawn,calm); gl_FragColor=vec4(col,1.); }` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m);
  }
  /** yellow fumes that lie on the ground and drift: the sulfur */
  fumes(R) {
    const n = 64, q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 4), b = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const an = R() * TAU, far = i < 46, d = far ? 15 + R() * 15 : 4 + R() * 9; a.set([Math.sin(an) * d, far ? .5 + R() * 2.2 : .25, Math.cos(an) * d, far ? 4 + R() * 6 : 2.5 + R() * 3], i * 4); b.set([R() * 100, far ? .34 : .13], i * 2); } g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 2));
    this.fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, col: { value: new THREE.Color(.40, .31, .08) } }, vertexShader: `attribute vec4 a;attribute vec2 b;varying vec2 v,vb;varying float vd;uniform float uTime;void main(){v=uv;vb=b;vec3 c=a.xyz;c.x+=sin(uTime*.09+b.x)*3.;c.z+=cos(uTime*.06+b.x)*2.5;vec4 m=viewMatrix*vec4(c,1.);vd=-m.z;m.xy+=position.xy*a.w*vec2(1.8,.55);gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 v,vb;varying float vd;uniform float uTime;uniform vec3 col;${NOISE}void main(){vec2 p=v-.5;float n=fbm(p*3.+vb.x+vec2(uTime*.06,-uTime*.04));float d=smoothstep(.5,.1,length(p)+(.5-n)*.5);float s=smoothstep(.22,.30,d)*.55+smoothstep(.55,.64,d)*.45;gl_FragColor=vec4(col*(.7+n*.7),s*vb.y*smoothstep(4.,10.,vd));}` }); const m = new THREE.Mesh(g, this.fm); m.frustumCulled = false; m.renderOrder = 4; this.scene.add(m);
  }
  /** sparks of sulfur and flecks of red that rise slowly */
  motes(R) {
    const n = 260, p = new Float32Array(n * 3), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s.set([R(), R()], i * 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 2));
    this.em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, uH: { value: 700 } }, vertexShader: `attribute vec2 s;uniform float uTime,uH;varying float vA,vR;void main(){float t=uTime*(.012+s.x*.022);vec3 p=vec3(fract(position.x+sin(uTime*.3+s.y*9.)*.012)*40.-20.,fract(position.y+t)*7.,fract(position.z+cos(uTime*.25+s.x*7.)*.012)*40.-20.);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=(.03+s.y*.035)*uH/max(1.,-m.z);vA=sin(fract(position.y+t)*3.14159);vR=step(.62,s.y);}`, fragmentShader: `varying float vA,vR;void main(){float a=smoothstep(.5,.1,length(gl_PointCoord-.5));gl_FragColor=vec4(mix(vec3(.85,.66,.14),vec3(.80,.06,.08),vR)*vA*a,a);}` }); const m = new THREE.Points(g, this.em); m.frustumCulled = false; this.scene.add(m);
  }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { this.k = n; this.shadowDirty = true; return; } lights.flash(V(0, 6, 0), '#ff2438', 30, 1.2, 1.6); this.surge = 1; }
  resetTower() { this.surge = 0; this.calm = this.c = 0; }
  update(dt) {
    this.t += dt; const k = this.k = damp(this.k, this.target ?? 0, 1.2, dt), p1 = clamp(k), p2 = clamp(k - 1); G.uPhase.value = 0; G.uCrack.value = 0; this.surge = Math.max(0, (this.surge || 0) - dt * .5);
    const L = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2)));
    L(G.uSunCol, [.80, .70, .66], [.86, .56, .52], [.90, .44, .46]); L(G.uShade, [.30, .22, .30], [.32, .17, .24], [.34, .12, .20]); L(G.uDeep, [.15, .10, .18], [.17, .07, .13], [.18, .045, .10]); L(G.uRimCol, [1.5, .80, .36], [1.8, .52, .30], [2.0, .30, .30]); L(G.uFogCol, [.150, .108, .050], [.165, .062, .040], [.170, .025, .035]);
    const c = this.c = damp(this.c || 0, this.calm || 0, .9, dt); if (c > .001) { const t = (u, a) => u.value.setRGB(...[u.value.r, u.value.g, u.value.b].map((v, i) => lerp(v, a[i], c))); t(G.uSunCol, [1.02, .94, .84]); t(G.uShade, [.40, .40, .55]); t(G.uDeep, [.20, .20, .32]); t(G.uRimCol, [1.4, 1.2, .9]); t(G.uFogCol, [.42, .46, .56]); }
    this.skyM.uniforms.k.value = this.vm.uniforms.k.value = k; this.skyM.uniforms.calm.value = this.vm.uniforms.calm.value = c; this.fm.uniforms.col.value.setRGB(lerp(lerp(.40, .42, p2), .62, c), lerp(lerp(lerp(.31, .18, p1), .08, p2), .66, c), lerp(lerp(.08, .07, p2), .76, c));
    this.live.uniforms.uGlow.value = (k * .35 + this.surge) * (1 - c); this.live.uniforms.uRise.value = (1 + k * .14 + this.surge * .12) * (1 - c * .96);
  }
}
