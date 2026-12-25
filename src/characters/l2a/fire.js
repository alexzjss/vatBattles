// Fire on a forged fighter: soft tongues tied to bones, drawn additive in the shader and rising in the world whatever the body does
// (the same drawing as John's, characters/john.js, with the places given by whoever burns).
//   const f = new Flames(scene, SKULL_FIRE).on(fig); f.step(dt, camera) every frame he is drawn; f.off(); f.dispose()
import * as THREE from 'three';
import { V, rng } from '../../core/math.js'; import { G, LIT_ADD } from '../../render/cel.js';

const VERT = 'attribute vec3 at;attribute vec3 s;varying vec2 v;varying float e;uniform vec3 uRight,uUp;uniform float uTime;void main(){v=uv;e=s.z;float sw=sin(uTime*2.3+s.z*23.)*.012*uv.y;vec3 p=at+uRight*((uv.x*2.-1.)*s.x+sw)+uUp*((uv.y-.18)*s.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const FRAG = `varying vec2 v;varying float e;uniform float uTime,k;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float t=uTime*(1.5+e*.4)+e*31.;float x=v.x*2.-1.,y=v.y;
float a=n(vec2(x*2.1+e*17.,y*3.0-t*1.6))*.65+n(vec2(x*4.7+e*5.,y*7.0-t*3.1))*.35;
float bend=(a-.5)*1.5*y;float w=smoothstep(0.,.20,y)*(1.-pow(y,1.25));
float f=w-abs(x+bend)*.92+(a-.52)*1.1*(.35+y);f=smoothstep(0.,.55,f);
if(f<.004)discard;vec3 c=mix(vec3(.34,.02,.008),vec3(.92,.22,.02),smoothstep(.14,.58,f));c=mix(c,vec3(1.05,.66,.22),smoothstep(.72,1.0,f)*(1.-y));
float torn=smoothstep(.20,.52,a+(1.-y)*.45);gl_FragColor=vec4(c,f*k*torn*(1.-.35*y));}`;

/** tongues: [bone, rest offset from that joint, half width, height] */
const ring = (n, f, seed) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => f(i, R, i / Math.max(1, n - 1))); };
/** a skull alight: round the crown and down the back, the face left readable */
const skull = [
  ...ring(30, (i, R, t) => { const a = (70 + t * 220) * Math.PI / 180, r = .085 + R() * .035; return ['head', [Math.sin(a) * r, .07 + R() * .13, Math.cos(a) * r - .02], .022 + R() * .024, .11 + R() * .17]; }, 5),
  ...ring(12, (i, R) => ['head', [(R() - .5) * .18, .18 + R() * .07, -.05 - R() * .07], .026 + R() * .022, .20 + R() * .18], 6),
  ...ring(8, (i, R) => ['neck', [(R() - .5) * .14, .02 + R() * .05, -.07 - R() * .03], .028 + R() * .018, .13 + R() * .10], 7),
];
/** Kenny: the skull, the spiked shoulders and both fists */
export const SKULL_FIRE = [...skull, ...['L', 'R'].flatMap((s, k) => [
  ...ring(6, (i, R) => ['up' + s, [(k ? -1 : 1) * (.02 + R() * .07), .07 + R() * .03, (R() - .5) * .13], .016 + R() * .012, .07 + R() * .08], 8 + k),
  ...ring(5, (i, R) => ['ha' + s, [(R() - .5) * .06, (R() - .5) * .04, (R() - .5) * .08], .016 + R() * .014, .07 + R() * .08], 11 + k)])];
/** the knight: out of the slit and the neck of the helm, the elbows, the knees */
export const JOINT_FIRE = [
  ...ring(6, (i, R, t) => ['head', [(t - .5) * .12, .135 + R() * .006, .146], .010, .040 + R() * .030], 21),
  ...ring(16, (i, R, t) => { const a = t * 6.283; return ['neck', [Math.sin(a) * .115, .035 + R() * .02, Math.cos(a) * .115], .022 + R() * .016, .10 + R() * .10]; }, 22),
  ...['L', 'R'].flatMap((s, k) => [
    ...ring(5, (i, R) => ['fo' + s, [(R() - .5) * .05, (R() - .5) * .04, -.055 - R() * .02], .016 + R() * .012, .07 + R() * .08], 23 + k),
    ...ring(5, (i, R) => ['sh' + s, [(R() - .5) * .10, .02 + R() * .03, .095 + (R() - .5) * .03], .016 + R() * .012, .07 + R() * .08], 25 + k)]),
];

export class Flames {
  constructor(scene, tongues, { seed = 9, k = .85 } = {}) {
    this.tongues = tongues; this.k = k; const n = tongues.length, P = new Float32Array(n * 18), U = new Float32Array(n * 12), A = new Float32Array(n * 18), S = new Float32Array(n * 18), R = rng(seed);
    tongues.forEach(([, , w, h], i) => { const e = R(); [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([u, v], q) => { U.set([u, v], (i * 6 + q) * 2); S.set([w, h, e], (i * 6 + q) * 3); }); });
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('at', new THREE.BufferAttribute(A, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 3));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: { uTime: G.uTime, k: { value: k }, uRight: { value: V(1, 0, 0) }, uUp: { value: V(0, 1, 0) } } });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false; scene.add(this.mesh); this.fig = null; this.p = V(); this.q = V();
  }
  on(fig) { this.fig = fig; return this; }
  off() { this.fig = null; this.mesh.visible = false; }
  /** k 0..1: how hard it burns */
  step(dt, camera, k = this.k) {
    const fig = this.fig; if (!fig) return; const rig = fig.rig, A = this.geo.attributes.at; this.mesh.visible = fig.group.visible; this.mat.uniforms.k.value = k;
    this.mat.uniforms.uRight.value.setFromMatrixColumn(camera.matrixWorld, 0);
    this.tongues.forEach(([bone, o], i) => { const j = rig.J[bone]; rig.carry(bone, this.q.set(j.x + o[0], j.y + o[1], j.z + o[2]), this.p); for (let q = 0; q < 6; q++) A.setXYZ(i * 6 + q, this.p.x, this.p.y, this.p.z); });
    A.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
