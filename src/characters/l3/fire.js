// Fire tied to points of a creature (the same drawing as l2a/fire.js, which is tied to a fighter's rig).
//   const f = new Fire(tongues, G); tongues: [object3D, [x,y,z] in its space, half width, height]; scene.add(f.mesh); f.step(camera, k)
import * as THREE from 'three';
import { V, rng } from '../../core/math.js'; import { G, LIT_ADD } from '../../render/cel.js';
const VERT = 'attribute vec3 at;attribute vec3 s;varying vec2 v;varying float e;uniform vec3 uRight,uUp;uniform float uTime;void main(){v=uv;e=s.z;float sw=sin(uTime*2.3+s.z*23.)*.08*s.x*uv.y*4.;vec3 p=at+uRight*((uv.x*2.-1.)*s.x+sw)+uUp*((uv.y-.18)*s.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const FRAG = `varying vec2 v;varying float e;uniform float uTime,k;uniform vec3 uA,uB,uC;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float t=uTime*(1.5+e*.4)+e*31.;float x=v.x*2.-1.,y=v.y;
float a=n(vec2(x*2.1+e*17.,y*3.0-t*1.6))*.65+n(vec2(x*4.7+e*5.,y*7.0-t*3.1))*.35;
float bend=(a-.5)*1.5*y;float w=smoothstep(0.,.20,y)*(1.-pow(y,1.25));
float f=w-abs(x+bend)*.92+(a-.52)*1.1*(.35+y);f=smoothstep(0.,.55,f);
if(f<.004)discard;vec3 c=mix(uA,uB,smoothstep(.14,.58,f));c=mix(c,uC,smoothstep(.72,1.0,f)*(1.-y));
float torn=smoothstep(.20,.52,a+(1.-y)*.45);gl_FragColor=vec4(c,f*k*torn*(1.-.35*y));}`;
export class Fire {
  constructor(tongues, { seed = 9, k = .85, colors = [[.34, .02, .008], [.92, .22, .02], [1.05, .66, .22]] } = {}) {
    this.tongues = tongues; this.k = k; const n = tongues.length, P = new Float32Array(n * 18), U = new Float32Array(n * 12), A = new Float32Array(n * 18), S = new Float32Array(n * 18), R = rng(seed);
    this.sizes = tongues.map(() => R());
    tongues.forEach((_, i) => [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach((u, q) => U.set(u, (i * 6 + q) * 2)));
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('at', new THREE.BufferAttribute(A, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 3));
    const [a, b, c] = colors.map(v => ({ value: V(...v) }));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: { uTime: G.uTime, k: { value: k }, uRight: { value: V(1, 0, 0) }, uUp: { value: V(0, 1, 0) }, uA: a, uB: b, uC: c } });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.p = V();
  }
  /** scale: the size of the creature; k 0..1 how hard it burns */
  step(camera, scale = 1, k = this.k) {
    const A = this.geo.attributes.at, S = this.geo.attributes.s; this.mat.uniforms.k.value = k; this.mat.uniforms.uRight.value.setFromMatrixColumn(camera.matrixWorld, 0);
    this.tongues.forEach(([o, off, w, h], i) => { o.localToWorld(this.p.set(...off)); for (let q = 0; q < 6; q++) { A.setXYZ(i * 6 + q, this.p.x, this.p.y, this.p.z); S.setXYZ(i * 6 + q, w * scale, h * scale, this.sizes[i]); } });
    A.needsUpdate = S.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
