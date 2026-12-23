// A chain of iron links between two points: a rope of heavy beads that hangs, drags on the floor, lies against a body, and can be told where to go.
import * as THREE from 'three'; import { celEnv, prep, G } from '../render/cel.js'; import { V, clamp } from '../core/math.js';
const PITCH = .36, X = V(1, 0, 0), D = V(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), M = new THREE.Matrix4(), S = V(1, 1, 1), C = V(); let mat = null, geo = null;
const link = () => prep(new THREE.TorusGeometry(.125, .040, 6, 14).scale(1.62, 1, 1), '#4a4650', 2);
export class Chain {
  /** n: links. glow: colour of the light that runs through it when its word is awake */
  constructor(parent, n, glow = '#ffffff', size = 1) {
    this.n = n; this.size = size; this.pitch = PITCH * size; this.p = Array.from({ length: n + 1 }, () => V()); this.o = this.p.map(q => q.clone()); this.rest = this.pitch; this.lit = 0; this.ready = false; this.acc = 0; mat ||= celEnv(); geo ||= link();
    this.m = new THREE.InstancedMesh(geo, mat, n); this.m.layers.enable(2); this.g = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: G.uTime, c: { value: new THREE.Color(glow) }, k: { value: 0 }, n: { value: n } }, vertexShader: 'varying float f,i;uniform float n;void main(){i=float(gl_InstanceID)/n;vec4 w=modelMatrix*instanceMatrix*vec4(position+normal*.028,1.);vec3 v=normalize(cameraPosition-w.xyz);f=abs(dot(normalize(mat3(instanceMatrix)*normal),v));gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float f,i;uniform vec3 c;uniform float k,uTime;void main(){float p=pow(.5+.5*sin(i*22.-uTime*9.),6.);gl_FragColor=vec4((c*(.35+1.1*p)+vec3(.5)*p)*(.35+.65*f)*k,1.);}' }), n); this.g.instanceMatrix = this.m.instanceMatrix; this.g.renderOrder = 8;
    for (const q of [this.m, this.g]) { q.frustumCulled = false; parent.add(q); } this.g.visible = false;
  }
  set visible(v) { this.m.visible = v; this.g.visible = v && this.lit > .01; }
  /** a, b: ends (b may be absent: a loose end). length: metres of chain. body: { x, z, r, h } to lie against. pin: { i, p } holds one bead. pose(i, out) with sway 0..1 pulls the beads along a drawn path */
  step(dt, a, b, { length, body, pin, pose, sway = 0, floor = .06, g = 20 } = {}) {
    const P = this.p, O = this.o, n = this.n; if (length) this.rest = length / n; if (!this.ready) { this.ready = true; for (let i = 0; i <= n; i++) { b ? P[i].lerpVectors(a, b, i / n) : P[i].copy(a).add(V(0, -Math.min(a.y - floor, i * this.rest), Math.max(0, i * this.rest - a.y) * -.8)); O[i].copy(P[i]); } }
    this.acc = Math.min(this.acc + dt, .05); const h = 1 / 90; while (this.acc >= h) {
      this.acc -= h; for (let i = 1; i <= n; i++) { if (b && i === n) break; const p = P[i], o = O[i]; D.subVectors(p, o).multiplyScalar(p.y <= floor + .01 ? .80 : .985).clampLength(0, .9); o.copy(p); p.add(D); p.y -= g * h * h; }
      for (let it = 0; it < 14; it++) { P[0].copy(a); if (b) P[n].copy(b); if (pin) P[pin.i].copy(pin.p); for (let i = 0; i < n; i++) { const p = P[i], q = P[i + 1]; D.subVectors(q, p); const L = D.length() || 1e-6, e = (L - this.rest) / L; if (!b && !pin) { q.addScaledVector(D, -e * (i ? .62 : 1)); if (i) p.addScaledVector(D, e * .38); } else { const f = i === 0 || pin && pin.i === i, l = b && i === n - 1 || pin && pin.i === i + 1; if (f && l) continue; p.addScaledVector(D, f ? 0 : l ? e : e * .5); q.addScaledVector(D, l ? 0 : f ? -e : -e * .5); } } }
      for (let i = 1; i <= n; i++) { const p = P[i]; if (body && p.y < body.h) { const x = p.x - body.x, z = p.z - body.z, d = Math.hypot(x, z); const r = body.r * (i < 3 ? .5 : 1); if (d < r && d > 1e-3) { p.x = body.x + x / d * r; p.z = body.z + z / d * r; } } if (p.y < floor) p.y = floor; }
      if (pose && sway > 0) for (let i = 1; i <= n; i++) { pose(i / n, C); P[i].lerp(C, sway); if (P[i].y < floor) P[i].y = floor; }
    }
    this.draw();
  }
  draw() { const s = this.size; for (let i = 0; i < this.n; i++) { const p = this.p[i], q = this.p[i + 1]; D.subVectors(q, p); const L = D.length() || 1e-6; Q.setFromUnitVectors(X, D.divideScalar(L)); Q.multiply(R.setFromAxisAngle(X, i % 2 ? 1.5708 : 0)); C.addVectors(p, q).multiplyScalar(.5); S.set(s * clamp(L / this.pitch, .7, 1.5), s, s); this.m.setMatrixAt(i, M.compose(C, Q, S)); } this.m.instanceMatrix.needsUpdate = true; this.g.material.uniforms.k.value = this.lit; this.g.visible = this.m.visible && this.lit > .01; }
}
/** links along a fixed curve, for scenery */
export function hung(list, size, material) { const T = []; for (const [a, b, sag] of list) { const L = a.distanceTo(b) + sag * .8, n = Math.round(L / (PITCH * size)); for (let i = 0; i < n; i++) { const f = t => a.clone().lerp(b, t).add(V(0, -sag * 4 * t * (1 - t), 0)), p = f((i + .5) / n), d = f((i + 1) / n).sub(f(i / n)).normalize(); T.push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(X, d).multiply(new THREE.Quaternion().setFromAxisAngle(X, i % 2 ? 1.5708 : 0)), V(size, size, size))); } } const m = new THREE.InstancedMesh(geo ||= link(), material, T.length); T.forEach((q, i) => m.setMatrixAt(i, q)); m.frustumCulled = false; return m; }
