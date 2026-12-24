// Places where the picture itself bends: the last pass (render/post.js) reads the image a little off from where it should. World positions in, screen circles out.
import * as THREE from 'three'; import { V, clamp } from '../core/math.js';
const N = 4, Q = V();
export class Lenses {
  constructor() { this.l = []; this.u = Array.from({ length: N }, () => new THREE.Vector4(0, 0, .1, 0)); }
  /** p: a point that may keep moving. r: metres. k: strength, over 0 swells, under 0 pinches. fn(t 0..1) -> share of the strength */
  add(p, r, k, life, fn = t => Math.sin(t * Math.PI)) { const o = { p, r, k, life, t: 0, fn }; this.l.push(o); return o; }
  /** a ring of bent air running out to r metres */
  shock(p, r, k, life) { this.l.push({ p, r, k, life, t: 0, shock: 1 }); }
  update(dt) { this.l = this.l.filter(o => (o.t += dt) < o.life && !o.dead); }
  clear() { this.l.length = 0; }
  /** called once per picture */
  project(cam) { const h = Math.tan(cam.fov * Math.PI / 360); for (let i = 0; i < N; i++) { const o = this.l[this.l.length - 1 - i], u = this.u[i]; if (!o) { u.w = 0; continue; } Q.copy(o.p).applyMatrix4(cam.matrixWorldInverse); const z = -Q.z; if (z < .3) { u.w = 0; continue; } Q.copy(o.p).project(cam); const t = clamp(o.t / o.life), r = o.shock ? o.r * (.15 + .85 * (1 - (1 - t) ** 3)) : o.r; u.set(Q.x * .5 + .5, Q.y * .5 + .5, clamp(r / (z * h) * .5, .01, 1.2), o.shock ? 2 + o.k * (1 - t) : o.k * o.fn(t)); } return this.u; }
}
/** GLSL for the last pass: moves u */
export const LENS = `uniform vec4 lens[${N}];void bend(inout vec2 u,float asp,float t){for(int i=0;i<${N};i++){if(lens[i].w==0.)continue;vec2 e=(u-lens[i].xy)*vec2(asp,1.);float r=length(e)/lens[i].z;if(lens[i].w>1.5){float q=abs(r-.82)/.18;if(q<1.)u-=e/max(r*lens[i].z,.001)/vec2(asp,1.)*(1.-q*q)*(lens[i].w-2.)*lens[i].z*.35;continue;}if(r<1.){float q=1.-r;float s=q*q*(3.-2.*q);float a=lens[i].w*s*2.2;vec2 n=vec2(e.x*cos(a)-e.y*sin(a),e.x*sin(a)+e.y*cos(a));n*=1.-abs(lens[i].w)*s*(.45+.25*sin(r*22.-t*16.)*q);u=lens[i].xy+n/vec2(asp,1.);}}}`;
