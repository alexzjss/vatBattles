// The body that comes apart into smoke (202): dark puffs born on the legs, the hem and the arms, that swell, rise and thin out.
// It covers what is behind it (no light added) and clears the alpha like the game's smoke, so no pen line is drawn over it.
//   const s = new Unmaking(scene).on(fig); s.step(dt, camera); s.k = 0..1 how much of him is smoke; s.dispose()
import * as THREE from 'three';
import { V, rng, lerp } from '../../core/math.js'; import { G } from '../../render/cel.js';

const VERT = 'attribute vec3 at;attribute vec3 s;varying vec2 v;varying float a,e;uniform vec3 uRight,uUp;void main(){v=uv*2.-1.;a=s.y;e=s.z;float t=s.z*6.283;vec2 q=mat2(cos(t),-sin(t),sin(t),cos(t))*v*s.x;gl_Position=projectionMatrix*viewMatrix*vec4(at+uRight*q.x+uUp*q.y,1.);}';
const FRAG = `varying vec2 v;varying float a,e;uniform float uTime;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float d=length(v);float t=uTime*.7+e*40.;float k=n(v*2.3+vec2(e*19.,-t))*.65+n(v*5.1+vec2(-t,e*7.))*.35;
float f=smoothstep(1.,.15,d+(k-.5)*1.1)*a;if(f<.01)discard;
vec3 c=mix(vec3(.010,.006,.016),vec3(.075,.055,.12),smoothstep(.35,.9,k+v.y*.25));gl_FragColor=vec4(c,f);}`;

/** where the smoke is born: [from bone, to bone, share, size] */
const SEEDS = [['shL', 'ftL', 5, .15], ['shR', 'ftR', 5, .15], ['ftL', 'toL', 3, .18], ['ftR', 'toR', 3, .18], ['thL', 'shL', 2, .14], ['thR', 'shR', 2, .14], ['hips', 'hips', 2, .20], ['chest', 'mid', 1, .13], ['fwL', 'haL', 2, .08], ['fwR', 'haR', 2, .08]];

export class Unmaking {
  constructor(scene, { n = 190, seed = 4 } = {}) {
    this.n = n; this.k = 1; this.R = rng(seed); const A = new Float32Array(n * 18), S = new Float32Array(n * 18), U = new Float32Array(n * 12), P = new Float32Array(n * 18);
    for (let i = 0; i < n; i++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach((u, q) => U.set(u, (i * 6 + q) * 2));
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('at', new THREE.BufferAttribute(A, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 3));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: G.uTime, uRight: { value: V(1, 0, 0) }, uUp: { value: V(0, 1, 0) } } });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
    const total = SEEDS.reduce((a, s) => a + s[2], 0), bag = SEEDS.flatMap(s => Array(s[2]).fill(s));
    this.puffs = Array.from({ length: n }, (_, i) => ({ s: bag[Math.floor(i / n * total)], p: V(), vel: V(), t: 0, life: 0, e: this.R() })); this.q = V(); this.fig = null; this.warm = 0;
  }
  on(fig) { this.fig = fig; return this; }
  off() { this.fig = null; this.mesh.visible = false; }
  step(dt, camera) {
    const fig = this.fig; if (!fig) return; this.mesh.visible = fig.group.visible; const R = this.R, A = this.geo.attributes.at, S = this.geo.attributes.s, sc = fig.rig.scale;
    this.mat.uniforms.uRight.value.setFromMatrixColumn(camera.matrixWorld, 0); this.mat.uniforms.uUp.value.setFromMatrixColumn(camera.matrixWorld, 1);
    this.puffs.forEach((m, i) => {
      m.t += dt; if (m.t >= m.life) { const [a, b, , r] = m.s, u = R(); fig.rig.world(a, m.p).lerp(fig.rig.world(b, this.q), u); m.p.x += (R() - .5) * .14 * sc; m.p.z += (R() - .5) * .14 * sc; m.r = r * (.7 + R() * .6) * sc; m.vel.set((R() - .5) * .22, .10 + R() * .30, (R() - .5) * .22); m.life = .7 + R() * 1.1; m.t = this.warm ? 0 : R() * m.life; m.p.addScaledVector(m.vel, m.t); m.e = R(); }
      m.p.addScaledVector(m.vel, dt); if (m.p.y < .04) m.p.y = .04;
      const k = m.t / m.life, size = m.r * lerp(.55, 1.6, k), alpha = Math.min(1, k * 5) * (1 - k) * .92 * this.k;
      for (let q = 0; q < 6; q++) { A.setXYZ(i * 6 + q, m.p.x, m.p.y, m.p.z); S.setXYZ(i * 6 + q, size, alpha, m.e); }
    });
    this.warm = 1; A.needsUpdate = S.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
