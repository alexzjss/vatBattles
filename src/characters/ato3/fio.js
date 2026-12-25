// The strand itself, between a hand and what it bit. 'metal': Harry's dark wire, which hangs, whips and comes taut.
// 'aura': Thomas's web, a translucent thread of electric aura with a bright core and two fine strays wound round it. No ink line, nothing bends the picture.
import * as THREE from 'three'; import { LIT_ADD } from '../../render/cel.js'; import { V, clamp, damp } from '../../core/math.js';

const N = 48;
const strip = () => { const P = new Float32Array((N + 1) * 2 * 3), A = new Float32Array((N + 1) * 2 * 2), idx = []; for (let i = 0; i <= N; i++) for (let s = 0; s < 2; s++) A.set([i / N, s * 2 - 1], (i * 2 + s) * 2); for (let i = 0; i < N; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('A', new THREE.BufferAttribute(A, 2)); g.setIndex(idx); return g; };
const VS = `attribute vec2 A;uniform vec3 a,b;uniform float uT,slack,w,go,jit,twist,phase;varying float u,s;
float h(float x){return fract(sin(x*91.7)*437.5);}
vec3 path(float x){vec3 d=b-a,p=a+d*x*go;vec3 f=normalize(d),r=normalize(cross(f,vec3(0.,1.,.001))),n=cross(r,f);float e=sin(x*3.14159);
p.y-=slack*e*length(d)*.10;p+=(n*sin(x*34.-uT*42.)+r*cos(x*27.-uT*36.))*slack*e*.09;
float k=floor(x*22.),m=fract(x*22.),t=floor(uT*24.);p+=(r*(mix(h(k+t+phase),h(k+1.+t+phase),m)-.5)+n*(mix(h(k*3.+t),h(k*3.+3.+t),m)-.5))*jit*e;
float a_=x*length(d)*9.-uT*11.+phase;p+=(r*cos(a_)+n*sin(a_))*twist*e;return p;}
void main(){u=A.x;s=A.y;vec3 p=path(u),t=path(min(1.,u+.01))-path(max(0.,u-.01)),side=normalize(cross(t,cameraPosition-p));gl_Position=projectionMatrix*viewMatrix*vec4(p+side*w*s,1.);}`;
export class Fio {
  constructor(scene, kind = 'metal', wide = 1) {
    this.kind = kind; this.speed = 6.5; /* how much of the way it covers in a second */ this.k = 0; this.slack = 1; this.u = { a: { value: V() }, b: { value: V() }, uT: { value: 0 }, slack: { value: 1 }, go: { value: 0 }, alpha: { value: 0 } };
    const aura = kind === 'aura', make = (w, jit, twist, phase, fs, extra) => { const m = new THREE.Mesh(strip(), new THREE.ShaderMaterial({ uniforms: { ...this.u, w: { value: w * wide }, jit: { value: jit }, twist: { value: twist }, phase: { value: phase } }, vertexShader: VS, fragmentShader: fs, side: THREE.DoubleSide, ...extra })); m.frustumCulled = false; m.renderOrder = 13; scene.add(m); return m; };
    const add = { ...LIT_ADD, transparent: true, depthWrite: false, forceSinglePass: true };
    const glow = (core, halo) => `uniform float alpha,uT,go;varying float u,s;void main(){float r=abs(s),pulse=pow(fract(u*2.2-uT*3.),6.);vec3 c=${halo}*exp(-r*3.2)*(.9+pulse)+${core}*smoothstep(.34,.04,r)*(1.1+pulse);gl_FragColor=vec4(c*alpha,1.);}`;
    this.m = aura ? [make(.028, .026, 0, 0, glow('vec3(.62,.78,.95)', 'vec3(.06,.26,.75)'), add), make(.007, .05, .034, 2, glow('vec3(.34,.56,.85)', 'vec3(.05,.17,.55)'), add), make(.006, .06, .052, 5.1, glow('vec3(.28,.46,.75)', 'vec3(.04,.12,.46)'), add)]
      : [make(.0105, 0, 0, 0, 'uniform float alpha,uT;varying float u,s;void main(){vec3 c=mix(vec3(.07,.075,.09),vec3(.66,.70,.80),smoothstep(.55,.05,abs(s+.25)));c+=vec3(.5,.04,.05)*pow(fract(u*1.5-uT*2.5),10.);gl_FragColor=vec4(c,1.);}', {})];
  }
  /** from the nozzle to the bite; on: 1 thrown, 0 taken back. taut: 1 once it has bitten and carries weight */
  update(dt, from, to, on = 1, taut = 0) {
    this.u.uT.value += dt; this.k = clamp(this.k + dt * (on ? this.speed : -4.5)); this.slack = damp(this.slack, this.k < 1 || !taut ? (this.k < 1 ? 1 : .28) : 0, 14, dt);
    this.u.a.value.copy(from); this.u.b.value.copy(to); this.u.go.value = this.k; this.u.slack.value = this.slack; this.u.alpha.value = this.k > 0 ? 1 : 0;
    for (const m of this.m) m.visible = this.k > 0;
  }
  dispose() { for (const m of this.m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
}
