// 308 Ventarok, 309 o Elemental das Trevas e 310 o da Tempestade: um só esqueleto. Um gigante de uns 17 m feito de nuvem: o tronco
// nasce de um redemoinho, os braços abertos, o rosto severo no meio do turbilhão. O alvo são os olhos.
// Sem contorno de nanquim: é vento, pintado semirrealista como os poderes (CLAUDE.md), e sem distorcer a imagem.
// state: 'idle' 'dying' 'gone'; golpes em `act = { id, t }`: punch (.9 s), slam (1.3 s), gust (sopra de 1.2 a 2.8 s), bolt (o raio cai em 1.4 s; só o 310 tem faísca).
// eyes[i] = { pos(o), open: 0..1 }: feche um olho (open 0) quando ele for ferido. fx(dt, camera) a cada quadro.
import * as THREE from 'three';
import { S, snap, wind } from '../hunts/creature.js'; import { Sculpted } from './sculpt.js'; import { V, clamp, lerp, smooth, rng, TAU } from '../../core/math.js'; import { G, LIT_ADD } from '../../render/cel.js';

export const BREEDS = {
  ventarok: { lo: [.035, .046, .060], mid: [.150, .178, .205], hi: [.500, .530, .550], core: [.55, .70, .85], eye: '#dff6ff', glow: [.20, .55, 1.0], puff: [[.075, .095, .120], [.360, .390, .420]], rise: 1, inner: .0, bolts: 0 },
  trevas: { lo: [.006, .004, .010], mid: [.050, .036, .072], hi: [.190, .150, .260], core: [.30, .06, .55], eye: '#d46aff', glow: [.62, .18, 1.0], puff: [[.008, .006, .014], [.120, .090, .170]], rise: 1.7, inner: .35, bolts: 0 },
  tempestade: { lo: [.006, .009, .016], mid: [.030, .038, .056], hi: [.140, .170, .230], core: [.45, .65, 1.0], eye: '#fff3b0', glow: [1.0, .90, .50], puff: [[.010, .014, .024], [.095, .115, .160]], rise: .8, inner: 1.0, bolts: 7 },
};
const NOISE3 = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){return n3(p)*.55+n3(p*2.13)*.3+n3(p*4.7)*.15;}
/* coordinates that wind round the column as they climb */
vec3 swirl(vec3 p,vec3 c,float t,float rise){vec2 q=p.xz-c.xz;float a=p.y*.42-t*1.6*rise,s=sin(a),co=cos(a);return vec3(co*q.x-s*q.y,p.y-t*.9*rise,s*q.x+co*q.y);}`;
const VERT = `#include <common>
#include <skinning_pars_vertex>
attribute float aMat; attribute vec3 aColor; uniform float uTime,uRise,uWild; uniform vec3 uAt; varying vec3 vN,vW,vS; varying float vM,vK;
${NOISE3}
void main(){ vec3 transformed=position,objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.); vec3 n=normalize(mat3(modelMatrix)*objectNormal);
vS=swirl(w.xyz,uAt,uTime,uRise); vM=aMat; vK=aColor.r;
float amp=aMat<.5?1.:aMat<1.5?.14:aMat<2.5?1.35:.34; // trunk, face, whirlwind, hands
float d=(fbm(vS*.55)-.45)*1.7+(fbm(vS*1.7+9.)-.5)*.45; w.xyz+=n*d*amp*(1.+uWild*4.)+vec3(0.,uWild*fbm(vS*.3)*3.,0.);
vN=n; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `uniform float uTime,uInner,uWild,uFlash,uRise; uniform vec3 uLo,uMid,uHi,uCore,uAt,uSunDir; varying vec3 vN,vW,vS; varying float vM,vK;
${NOISE3}
void main(){ vec3 V_=normalize(cameraPosition-vW); float face=max(0.,dot(normalize(vN),V_)), f=step(.5,vM)*(1.-step(1.5,vM));
 // torn edges: where the skin of the cloud turns away it frays into holes
 float tear=fbm(vS*1.25+vec3(0.,0.,uTime*.3)); if(f<.5&&tear+face*1.25<.78+uWild*.9)discard; if(uWild>.01&&fbm(vS*.8)<uWild*.75)discard;
 // the shape of the surface as light sees it: the normal of the body, roughened by billows
 vec3 q=vS*(f>.5?2.2:.8); float e=.35, b0=fbm(q); vec3 g=vec3(fbm(q+vec3(e,0,0))-b0,fbm(q+vec3(0,e,0))-b0,fbm(q+vec3(0,0,e))-b0)/e;
 vec3 N=normalize(vN-g*(f>.5?.25:1.5)); float key=dot(N,normalize(vec3(-.45,.75,.5)))*.5+.5;
 float streak=fbm(vec3(vS.x*.5,vS.y*2.6,vS.z*.5));
 vec3 col=mix(uLo,uMid,smoothstep(.18,.55,key+(b0-.5)*.5)); col=mix(col,uHi,smoothstep(.56,.95,key+(streak-.5)*(f>.5?.15:.75)));
 col*=mix(.55,1.,smoothstep(0.,9.,vW.y-uAt.y))*(.55+.45*vK*2.);
 if(f>.5){ // the face keeps a hard light from above: brow, nose and lips throw their own shade
   float top=smoothstep(-.35,.75,N.y*.85+N.x*-.25+N.z*.15); col=mix(uLo*1.3,mix(uMid,uHi,smoothstep(.35,.95,top)),smoothstep(.12,.62,top))*(.12+vK*1.3); }
 col+=uHi*pow(1.-face,3.)*(f>.5?.05:.22);
 // what burns inside it
 float cell=n3(vS*.33+vec3(0.,0.,floor(uTime*9.)*7.31)), deep=smoothstep(.74,.9,cell)*step(.55,fract(floor(uTime*9.)*.618));
 col+=uCore*uInner*(deep*2.2*(.3+face)+smoothstep(.62,.8,fbm(vS*.9-uTime))*.20);
 col=mix(col,vec3(1.),uFlash*.5);
 gl_FragColor=vec4(col,1.); }`;

export class Elemental extends Sculpted {
  constructor(kind = 'ventarok', size = 1) {
    super(); const c = this.c = BREEDS[kind]; this.kind = kind; this.size = size; this.state = 'idle'; this.act = null;
    const bones = [['root', null, [0, 0, 0]], ['w1', 'root', [0, 1.6, 0]], ['w2', 'w1', [0, 4.0, 0]], ['w3', 'w2', [0, 6.2, 0]], ['waist', 'w3', [0, 7.8, 0]], ['chest', 'waist', [0, 9.8, 0]], ['neck', 'chest', [0, 11.6, .2]], ['head', 'neck', [0, 12.6, .7]], ['jaw', 'head', [0, 12.3, 1.2]]];
    for (const [s, k] of [['L', 1], ['R', -1]]) bones.push(['up' + s, 'chest', [k * 2.9, 11.0, 0]], ['fo' + s, 'up' + s, [k * 5.4, 9.6, .5]], ['ha' + s, 'fo' + s, [k * 7.6, 9.4, 1.6]]);
    // vertex colour only carries a tone (0.5 is the plain cloud; lighter on the face, darker in the hollows)
    const p = (b, a, to, r, r1, o = {}) => ({ b, a, c: to, r, r1, color: '#bcbcbc', m: 0, ...o }), face = (a, to, r, r1, o = {}) => p('head', a, to, r, r1, { m: 1, color: '#e2e2e2', k: .28, ...o });
    const arms = [['L', 1], ['R', -1]].flatMap(([s, k]) => [
      p('chest', [k * .9, 10.9, -.2], [k * 2.8, 11.1, -.1], 1.35, 1.25), p('up' + s, [k * 2.7, 11.1, -.1], [k * 5.4, 9.6, .5], 1.2, .72), p('fo' + s, [k * 5.4, 9.6, .5], [k * 7.5, 9.4, 1.55], .78, .5),
      p('ha' + s, [k * 7.7, 9.4, 1.65], [k * 8.35, 9.35, 1.95], .62, .72, { m: 3 }),
      ...[0, 1, 2, 3].map(i => p('ha' + s, [k * 8.55, 9.85 - i * .34, 1.95 + .1], [k * 8.35, 9.82 - i * .34, 2.50], .20, .19, { m: 3, k: .10 })), p('ha' + s, [k * 7.85, 9.95, 2.0], [k * 8.25, 9.9, 2.45], .23, .19, { m: 3, k: .14 }),
    ]);
    const column = [
      p('w1', [0, .2, 0], [0, 1.8, .1], .55, .75, { m: 2 }), p('w1', [0, 1.6, .1], [.35, 4.0, .15], .75, 1.05, { m: 2 }), p('w2', [.35, 4.0, .15], [-.3, 6.2, -.1], 1.05, 1.45, { m: 2 }), p('w3', [-.3, 6.2, -.1], [0, 8.0, -.1], 1.45, 1.8, { m: 2 }),
      p('waist', [0, 8.0, -.1], [0, 9.6, 0], 1.75, 2.0), p('chest', [0, 9.7, 0], [0, 10.7, .05], 2.15, 2.25, { s: [1.18, 1, .78] }), ...[-1, 1].map(k => p('chest', [k * .95, 10.6, .85], [k * .35, 10.5, 1.0], .85, .8)),
      p('neck', [0, 11.2, 0], [0, 12.4, .55], 1.15, .9), p('head', [0, 13.0, .1], [0, 13.6, -.3], 1.25, 1.2), // the mass behind the face
    ];
    const head = [
      face([0, 12.85, .85], [0, 13.05, 1.0], 1.0, .95), face([0, 12.2, 1.0], [0, 12.05, 1.45], .62, .36),
      face([0, 12.95, 1.95], [0, 12.55, 2.22], .14, .24, { k: .22 }), ...[-1, 1].flatMap(k => [face([k * .12, 13.18, 1.92], [k * .80, 13.34, 1.58], .22, .17, { k: .18 }), face([k * .72, 12.65, 1.55], [k * .35, 12.35, 1.8], .24, .16), face([k * .10, 12.30, 2.06], [k * .60, 12.02, 1.72], .12, .05, { k: .12, color: '#ffffff' })]),
      ...[-1, 1].map(k => ({ b: 'head', a: [k * .46, 12.93, 1.92], c: [k * .52, 12.95, 1.92], r: .25, cut: true, k: .12, color: '#2a2a2a', m: 1 })),
      ...[-1, 1].flatMap(k => [p('head', [k * .8, 13.35, 1.3], [k * 1.95, 13.9, .2], .34, .08, { m: 3, k: .18, color: '#e0e0e0' }), p('head', [k * .9, 12.9, .9], [k * 2.0, 12.7, -.3], .38, .08, { m: 3, k: .2 }), p('head', [k * .2, 12.34, 1.98], [k * 1.15, 11.75, 1.55], .20, .05, { m: 1, k: .08, color: '#ffffff' })]),
      p('head', [0, 13.6, 1.05], [0, 14.5, -.1], .55, .14, { m: 3, k: .3 }), ...[-1, 1].map(k => p('head', [k * .5, 13.55, 1.0], [k * 1.2, 14.35, -.2], .40, .08, { m: 3, k: .25 })),
      face([-.45, 11.98, 1.84], [.45, 11.98, 1.84], .10, .10, { k: .08, color: '#8a8a8a' }),
    ];
    const jaw = [p('jaw', [0, 11.9, 1.05], [0, 11.72, 1.78], .56, .30, { m: 1, color: '#d0d0d0', s: [1.3, .85, 1] }), p('jaw', [-.7, 12.2, .85], [.7, 12.2, .85], .40, .40, { m: 1, color: '#c8c8c8' }),
      // a long beard of cloud that runs down into the chest
      ...[-1, 0, 1].map(k => p('jaw', [k * .42, 11.72, 1.55 - Math.abs(k) * .25], [k * .75, 10.55 + Math.abs(k) * .35, 1.75 - Math.abs(k) * .1], .34, .06, { m: 3, k: .2, color: '#e8e8e8' }))];
    this.uni = { uTime: G.uTime, uSunDir: G.uSunDir, uRise: { value: c.rise }, uWild: { value: 0 }, uFlash: { value: 0 }, uInner: { value: c.inner }, uAt: { value: V() }, uLo: { value: V(...c.lo) }, uMid: { value: V(...c.mid) }, uHi: { value: V(...c.hi) }, uCore: { value: V(...c.core) } };
    this.cloud = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uni });
    this.skin(bones, [{ parts: [...column, ...arms], cell: .17, k: .8 }, { parts: head, cell: .075 }, { parts: jaw, cell: .075 }], { material: this.cloud, edge: null });
    this.hide.layers.disable(2); this.hide.layers.enable(1);

    // the eyes: a hard bright almond with a halo
    this.eyes = [1, -1].map(k => {
      const j = this.joint(this.bones.head, k * .49, .34, 1.14), ball = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 10).scale(1.35, .62, .8), new THREE.MeshBasicMaterial({ color: new THREE.Color(c.eye).multiplyScalar(1.7) })); ball.rotation.z = k * .22; j.add(ball);
      this.cap(k > 0 ? 'eyeL' : 'eyeR', [k * .49 * size, 12.94 * size, 1.84 * size], [k * .5 * size, 12.94 * size, 1.95 * size], .4 * size);
      return { j, open: 1, o: 1, pos: (o = V()) => j.getWorldPosition(o) };
    });
    this.halo = new Glows(2, c.glow); this.group.add(this.halo.mesh);
    this.puffs = new Puffs(this, c); this.group.add(this.puffs.mesh);
    if (c.bolts) { this.bolts = new Bolts(this, c.bolts); this.group.add(this.bolts.mesh); }
    this.pin('head', 'head', 0, 12.9, 1.6); this.pin('mouth', 'head', 0, 11.9, 2.1); this.pin('chest', 'chest', 0, 10.3, 1.5); this.pin('eyeL', 'head', .49, 12.94, 1.9); this.pin('eyeR', 'head', -.49, 12.94, 1.9);
    for (const [s, k] of [['L', 1], ['R', -1]]) this.pin('ha' + s, 'ha' + s, k * 8.3, 9.4, 2.0);
    this.body.scale.setScalar(size); this.cap('chest', [0, 7.8 * size, 0], [0, 11 * size, 0], 2.2 * size); this.cap('column', [0, .5 * size, 0], [0, 7.5 * size, 0], 1.1 * size);
    this.P = {}; this.animate(1);
  }
  animate(dt, B) {
    const b = this.bones, P = this.P, t = this.t, act = this.act ?? (B?.st === 'attack' ? { id: B.aid, t: B.at } : null), st = B ? (['dying', 'exec', 'execDown', 'yield'].includes(B.st) ? 'dying' : this.state) : this.state;
    const W = { wild: st === 'gone' ? 1 : st === 'dying' ? .85 : 0, lean: 0, twist: 0, jaw: .08 + Math.max(0, Math.sin(t * .8)) * .1, head: 0, rL: 0, rR: 0, yL: 0, yR: 0, eL: 0, eR: 0, z: 0 };
    if (act?.id === 'punch') { const w = wind(act.t, .9, .8), h = snap(act.t, .9, .6); W.twist = w * .5 - h * .45; W.yR = -w * .8 + h * 1.45; W.eR = w * .9 - h * .2; W.lean = h * .22; W.z = h * 1.6; W.jaw = .1 + h * .6; }
    else if (act?.id === 'slam') { const w = wind(act.t, 1.3, 1.1), h = snap(act.t, 1.3, .9); W.rL = W.rR = w * .95 - h * .75; W.yL = W.yR = h * .9; W.lean = -w * .16 + h * .38; W.head = -w * .15; W.z = h * 1.2; W.jaw = .1 + w * .5 + h * .4; }
    else if (act?.id === 'gust') { const w = wind(act.t, 1.2, 1), k = smooth(1.15, 1.35, act.t) * (1 - smooth(2.7, 3.1, act.t)); W.lean = -w * .2 + k * .26; W.head = -w * .2 + k * .08; W.yL = W.yR = -w * .5 + k * .35; W.rL = W.rR = w * .3; W.jaw = .1 + k * 1.1; }
    else if (act?.id === 'bolt') { const w = wind(act.t, 1.4, 1.2), h = snap(act.t, 1.4, .7); W.rL = w * 1.25 - h * .5; W.yL = h * .9; W.head = -w * .15 + h * .15; W.lean = h * .12; this.strike = act.t > 1.36 && act.t < 1.8; }
    if (act?.id !== 'bolt') this.strike = false;
    const q = dt >= 1 ? 1 : 1 - Math.exp(-(act ? 10 : st === 'dying' ? .7 : 3) * dt); for (const n in W) P[n] = (P[n] ?? W[n]) + (W[n] - (P[n] ?? W[n])) * q;
    const a = 1 - P.wild;
    b.root.position.set(0, Math.sin(t * .9) * .25 * a, P.z); b.w1.rotation.set(0, t * 2.2 * this.c.rise, Math.sin(t * 1.1) * .05); b.w2.rotation.set(Math.sin(t * .8) * .04, -t * 2.2 * this.c.rise + Math.sin(t * .6) * .2, Math.sin(t * 1.1 - 1) * .07);
    // the whirl spins on its own axis: what rides above it must not spin with it
    b.w2.rotation.y = -b.w1.rotation.y + Math.sin(t * .6) * .1; b.w3.rotation.set(P.lean * .5, 0, Math.sin(t * 1.1 - 2) * .05); b.waist.rotation.set(P.lean * .5, P.twist * .5, 0); b.chest.rotation.set(P.lean * .4 + Math.sin(t * .9) * .025, P.twist * .7, 0);
    b.neck.rotation.set(P.head - P.lean * .4, -P.twist * .6, 0); b.head.scale.setScalar(1.22); b.head.rotation.set(P.head * .5 - P.lean * .4, Math.sin(t * .4) * .14 * a - P.twist * .5, 0); b.jaw.rotation.x = P.jaw * .5;
    for (const [s, k] of [['L', 1], ['R', -1]]) { const sway = Math.sin(t * .9 + k) * .07 * a; b['up' + s].rotation.set(0, -k * P['y' + s], k * (P['r' + s] + sway)); b['fo' + s].rotation.set(0, -k * P['y' + s] * .35, k * P['e' + s] + k * sway); b['ha' + s].rotation.set(sway, 0, 0); }
    for (const e of this.eyes || []) { e.o = lerp(e.o, st === 'dying' || st === 'gone' ? 0 : e.open, Math.min(1, dt * 6)); e.j.scale.y = Math.max(.001, e.o * (Math.sin(t * .83) > .995 ? .15 : 1)); e.j.visible = e.o > .03; }
    if (this.uni) { this.uni.uWild.value = P.wild; this.uni.uAt.value.copy(this.rig.pos); this.uni.uFlash.value = this.u.uFlash.value; this.cloud.visible = st !== 'gone' || P.wild < .97; }
  }
  fx(dt, camera) {
    this.group.updateMatrixWorld(true); const a = 1 - (this.P.wild || 0), k = this.size;
    this.halo.step(camera, this.eyes.map(e => [e.pos(V()).add(V(0, 0, .0)), 1.0 * k, e.o * .55 * a]));
    this.puffs.step(dt, camera); this.bolts?.step(dt, camera, a, this.strike);
  }
  dispose() { this.puffs.dispose(); this.halo.dispose(); this.bolts?.dispose(); this.cloud.dispose(); this.eyes.forEach(e => e.j.children[0].material.dispose()); super.dispose(); }
}
/** a mesh that lives in the world, whatever group holds it */
const inWorld = m => { m.frustumCulled = false; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; return m; };
const quads = n => { const g = new THREE.BufferGeometry(), U = new Float32Array(n * 12); for (let i = 0; i < n; i++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach((u, q) => U.set(u, (i * 6 + q) * 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 18), 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('at', new THREE.BufferAttribute(new Float32Array(n * 18), 3)); g.setAttribute('s', new THREE.BufferAttribute(new Float32Array(n * 18), 3)); return g; };
const BILL = 'attribute vec3 at;attribute vec3 s;varying vec2 v;varying vec2 a;uniform vec3 uRight,uUp;void main(){v=uv*2.-1.;a=s.yz;float t=s.z*6.283;vec2 q=mat2(cos(t),-sin(t),sin(t),cos(t))*v*s.x;gl_Position=projectionMatrix*viewMatrix*vec4(at+uRight*q.x+uUp*q.y,1.);}';
class Sprites {
  constructor(n, frag, uniforms, blend, order) { this.geo = quads(n); this.mat = new THREE.ShaderMaterial({ vertexShader: BILL, fragmentShader: frag, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...blend, uniforms: { uRight: { value: V(1, 0, 0) }, uUp: { value: V(0, 1, 0) }, ...uniforms } }); this.mesh = inWorld(new THREE.Mesh(this.geo, this.mat)); this.mesh.renderOrder = order; }
  face(camera) { this.mat.uniforms.uRight.value.setFromMatrixColumn(camera.matrixWorld, 0); this.mat.uniforms.uUp.value.setFromMatrixColumn(camera.matrixWorld, 1); }
  put(i, p, size, alpha, seed) { const A = this.geo.attributes.at, S_ = this.geo.attributes.s; for (let q = 0; q < 6; q++) { A.setXYZ(i * 6 + q, p.x, p.y, p.z); S_.setXYZ(i * 6 + q, size, alpha, seed); } }
  send() { this.geo.attributes.at.needsUpdate = this.geo.attributes.s.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
class Glows extends Sprites {
  constructor(n, color) { super(n, 'varying vec2 v;varying vec2 a;uniform vec3 c;void main(){float d=length(v);float f=pow(max(0.,1.-d),2.6)*a.x;if(f<.004)discard;gl_FragColor=vec4(c,f);}', { c: { value: V(...color) } }, LIT_ADD, 5); this.n = n; }
  step(camera, list) { this.face(camera); const toCam = V(); list.forEach(([p, size, alpha], i) => { toCam.copy(camera.position).sub(p).normalize(); this.put(i, p.addScaledVector(toCam, .5), size, alpha, 0); }); this.send(); }
}
/** soft rags of cloud round the body and whole rings of them turning round the foot of the whirl */
class Puffs extends Sprites {
  constructor(who, c, n = 520) {
    super(n, `varying vec2 v;varying vec2 a;uniform vec3 lo,hi;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float d=length(v),k=n(v*2.2+a.y*31.)*.65+n(v*5.3+a.y*7.)*.35;float f=smoothstep(1.,.05,d+(k-.5)*1.35)*a.x;if(f<.008)discard;gl_FragColor=vec4(mix(lo,hi,smoothstep(-.7,.9,v.y+(k-.5)*1.6)),f);}`,
      { lo: { value: V(...c.puff[0]) }, hi: { value: V(...c.puff[1]) } }, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, 2);
    this.who = who; const R = rng(77), g = who.geos[0], count = g.P.length / 3;
    this.list = Array.from({ length: n }, (_, i) => {
      if (i < 330) { let v; do v = Math.floor(R() * count); while (g.P[v * 3 + 1] > 11.2 && g.P[v * 3 + 2] > -.2 && Math.abs(g.P[v * 3]) < 2.2 || Math.abs(g.P[v * 3]) > 7.2); // never over the face
        const bone = g.S[v * 4], name = who.skeleton.bones[bone].name, r = who.rest[name]; return { j: who.bones[name], off: V(g.P[v * 3] - r[0], g.P[v * 3 + 1] - r[1], g.P[v * 3 + 2] - r[2]), size: .45 + R() * .75, seed: R(), drift: R() * TAU }; }
      // the crown of turning cloud overhead and behind, and the dust at the foot
      const top = i < 450; return { ring: top ? 3.2 + R() * 4.6 : 1.0 + R() * 3.4, y: top ? 12.8 + R() * 2.6 - 0 : .2 + R() * R() * 2.6, a: R() * TAU, size: top ? .9 + R() * 1.3 : .5 + R() * .9, seed: R(), w: (top ? .35 : 1.5) * (.7 + R() * .6), top };
    });
    this.p = V();
  }
  step(dt, camera) {
    this.face(camera); const t = this.who.t, k = this.who.size, wild = this.who.P.wild || 0, gone = this.who.state === 'gone', rise = this.who.c.rise;
    this.list.forEach((m, i) => {
      let alpha, size = m.size;
      if (m.j) { this.p.copy(m.off).addScaledVector(V(Math.sin(t * 1.4 + m.drift), Math.sin(t * 1.1 + m.drift * 2), Math.cos(t * 1.3 + m.drift)), .25 + wild * 4); m.j.localToWorld(this.p); alpha = .26 * (1 - wild * .8); }
      else { const a = m.a + t * m.w * rise, r = m.ring * (1 + wild * 2); this.p.set(Math.sin(a) * r, m.y + Math.sin(t + m.seed * 9) * .2, Math.cos(a) * r * (m.top ? .62 : 1) - (m.top ? 2.2 : 0)).multiplyScalar(k).add(this.who.rig.pos); alpha = (m.top ? .30 : .40) * (1 - wild); }
      if (gone) alpha *= .2; this.put(i, this.p, size * k * (1 + wild), alpha, m.seed);
    });
    this.send();
  }
}
/** jagged light inside and around the storm; `strike` calls the big one down in front of it */
class Bolts {
  constructor(who, n) {
    this.who = who; this.n = n; this.R = rng(3); this.seg = 12; this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * this.seg * 36), 3)); this.geo.setAttribute('a', new THREE.BufferAttribute(new Float32Array((n + 1) * this.seg * 12), 1));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;void main(){float f=abs(v);if(v==0.&&false)discard;gl_FragColor=vec4(mix(vec3(1.6,1.75,1.9),vec3(.25,.45,1.1),smoothstep(.15,.7,f)),1.-smoothstep(.2,1.,f));}' });
    this.mesh = inWorld(new THREE.Mesh(this.geo, this.mat)); this.mesh.renderOrder = 6; this.clock = 0; this.paths = [];
  }
  path(a, b, spread, w) { const R = this.R, pts = Array.from({ length: this.seg + 1 }, (_, i) => { const u = i / this.seg, p = a.clone().lerp(b, u); if (i && i < this.seg) p.add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(spread)); return p; }); return { pts, w }; }
  step(dt, camera, alive, strike) {
    this.clock -= dt; const who = this.who, k = who.size;
    if (this.clock <= 0 || (strike && !this.was)) {
      this.clock = .09 + this.R() * .08; const R = this.R, at = (x, y, z) => V(x, y, z).multiplyScalar(k).add(who.rig.pos);
      this.paths = Array.from({ length: this.n }, () => { if (R() > .4) return null; const x = (R() - .5) * 9, y = 8 + R() * 6, a = at(x, y, 1.6 + R()); return this.path(a, a.clone().add(V((R() - .5) * 4, -1 - R() * 3, (R() - .5) * 1).multiplyScalar(k)), .9 * k, .06 * k); });
      this.paths.push(strike ? this.path(who.rig.world('haL', V()), who.rig.world('haL', V()).add(V(1.5 * k, 0, 5 * k)).setY(who.rig.pos.y), 1.8 * k, .28 * k) : null);
    }
    this.was = strike; const P = this.geo.attributes.position.array, A = this.geo.attributes.a.array; P.fill(0); A.fill(1); const side = V(), view = V(), d = V();
    this.paths.forEach((b, i) => { if (!b || alive < .5) return; for (let s = 0; s < this.seg; s++) { const p = b.pts[s], q = b.pts[s + 1]; view.copy(camera.position).sub(p); side.crossVectors(d.subVectors(q, p), view).normalize().multiplyScalar(b.w * (1 - s / this.seg * .6));
      const v = [[p, -1], [p, 1], [q, 1], [p, -1], [q, 1], [q, -1]], o = (i * this.seg + s) * 6; v.forEach(([pt, e], n) => { P.set([pt.x + side.x * e, pt.y + side.y * e, pt.z + side.z * e], (o + n) * 3); A[o + n] = e; }); } });
    this.geo.attributes.position.needsUpdate = this.geo.attributes.a.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
