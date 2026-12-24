// John, the Ghost Rider: the fire on his skull and cuffs, and the way he sits a horse. The model (fighters/john) is bare bone;
// this lights it. The flames are soft, additive and drawn in the shader, rising in the world whatever the body does.
//   const fire = new Blaze(scene).on(fig); fire.step(dt, camera) every frame he is drawn; fire.off(); fire.dispose()
import * as THREE from 'three';
import { V, rng } from '../core/math.js'; import { G, LIT_ADD } from '../render/cel.js'; import { NEUTRAL } from '../anim/pose.js';

/** astride: pelvis on the saddle, legs out and down round the barrel, one hand on the reins. Start with rig.pos = seat - (0, .58, 0) and tune it on the horse */
export const RIDE = { ...NEUTRAL, two: 0, h: [0, .66, 0], hr: [0, 0, 0], s: [8, 0, 0], hd: [2, 0, 0], R: [-.27, .66, .20], L: [.05, .80, .36], Rp: [-.8, -.5, -.3], Lp: [.8, -.5, -.3], RF: [-.34, .06, .20, -14, 0], LF: [.34, .06, .20, 14, 0] };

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
const TONGUES = (() => {
  const R = rng(5), L = [];
  // round the crown and down the back of the skull; the face stays readable
  for (let i = 0; i < 30; i++) { const a = (70 + i / 29 * 220) * Math.PI / 180, r = .085 + R() * .035; L.push(['head', [Math.sin(a) * r, .07 + R() * .13, Math.cos(a) * r - .02], .022 + R() * .024, .11 + R() * .17]); }
  for (let i = 0; i < 12; i++) L.push(['head', [(R() - .5) * .18, .18 + R() * .07, -.05 - R() * .07], .026 + R() * .022, .20 + R() * .18]);
  for (let i = 0; i < 8; i++) L.push(['neck', [(R() - .5) * .14, .02 + R() * .05, -.07 - R() * .03], .028 + R() * .018, .13 + R() * .10]);
  for (const s of ['L', 'R']) for (let i = 0; i < 5; i++) L.push(['ha' + s, [(R() - .5) * .06, (R() - .5) * .04, (R() - .5) * .08], .016 + R() * .014, .07 + R() * .08]);
  return L;
})();

export class Blaze {
  constructor(scene) {
    const n = TONGUES.length, P = new Float32Array(n * 18), U = new Float32Array(n * 12), A = new Float32Array(n * 18), S = new Float32Array(n * 18), R = rng(9);
    TONGUES.forEach(([, , w, h], i) => { const e = R(); [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([u, v], q) => { U.set([u, v], (i * 6 + q) * 2); S.set([w, h, e], (i * 6 + q) * 3); }); });
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('at', new THREE.BufferAttribute(A, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 3));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: { uTime: G.uTime, k: { value: .85 }, uRight: { value: V(1, 0, 0) }, uUp: { value: V(0, 1, 0) } } });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false; scene.add(this.mesh); this.fig = null; this.p = V(); this.q = V();
  }
  on(fig) { this.fig = fig; return this; }
  off() { this.fig = null; this.mesh.visible = false; }
  /** k 0..1: how hard he burns */
  step(dt, camera, k = .85) {
    const fig = this.fig; if (!fig) return; const rig = fig.rig, A = this.geo.attributes.at; this.mesh.visible = fig.group.visible; this.mat.uniforms.k.value = k;
    this.mat.uniforms.uRight.value.setFromMatrixColumn(camera.matrixWorld, 0);
    TONGUES.forEach(([bone, o], i) => { const j = rig.J[bone]; rig.carry(bone, this.q.set(j.x + o[0], j.y + o[1], j.z + o[2]), this.p); for (let q = 0; q < 6; q++) A.setXYZ(i * 6 + q, this.p.x, this.p.y, this.p.z); });
    A.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
