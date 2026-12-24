// O campo de neve (1.3): planície branca, nevasca e visão curta. Arena larga, para o Elemental de Neve de 25 m caber.
// Fases: 0 a nevasca; 1 ela aperta (a luta muda de fase sozinha).
import * as THREE from 'three';
import { box, bit, cone, ball, rock } from '../kit.js';
import { Stage, LOOK, motes, floor } from '../prologo/stage.js';
import { sky } from './comum.js'; import { G, prep, NOISE } from '../../render/cel.js'; import { V, rng, damp, lerp, TAU } from '../../core/math.js';

const SNOW = '#d4deea', SHADOW = '#b4c2d8', CRAG = '#4a4e5e';

export class SnowField extends Stage {
  get looks() { return [LOOK([.82, .86, .98], [.46, .53, .74], [.30, .36, .56], [1.1, 1.25, 1.55], [.66, .72, .82]), LOOK([.66, .72, .92], [.38, .45, .68], [.24, .30, .50], [1.0, 1.3, 1.7], [.54, .60, .74])]; }
  get dust() { return '#e4ecf6'; }
  build(scene) {
    this.begin(scene, 18); this.camR = 22; this.far = 40; const add = this.add, R = rng(701);
    { const g = [prep(floor(160, 0), '#aebcd2', 2)]; for (let i = 0; i < 220; i++) { const a = R() * TAU, d = Math.pow(R(), .7) * 40; g.push(bit(new THREE.CircleGeometry(.5 + R() * 2.2, 11).rotateX(-Math.PI / 2), R() < .5 ? '#bcc9de' : '#9aaac6', 2, Math.sin(a) * d, .004 + i * 1e-5, Math.cos(a) * d, .5, 0, 0, 1, 1, .34)); } add(g, false); }
    // montes de neve e pedras meio enterradas, fora do ringue
    { const g = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 24 + R() * 34, r = 1.5 + R() * 3.5; g.push(ball(r, Math.sin(a) * d, -r * .08, Math.cos(a) * d, i % 3 ? SNOW : SHADOW, 2, 12, 1.8, .2 + R() * .12, .8)); }
      for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 23 + R() * 22, x = Math.sin(a) * d, z = Math.cos(a) * d, s = .8 + R() * 2.2; g.push(bit(new THREE.IcosahedronGeometry(1, 0), CRAG, 1, x, s * .25, z, R() * 6, R() - .5, R() - .5, s, s * .8, s * .9), ball(s * .8, x, s * .72, z, SNOW, 2, 8, 1.1, .3, 1)); } add(g); }
    // as cortinas de neve no vento: o horizonte some e a vista fica curta
    { this.walls_ = []; for (const [r, alpha, h, v] of [[27, .30, 11, 1.0], [36, .50, 15, .7], [47, .80, 20, .45], [60, 1.0, 34, .3]]) { const u = { uTime: G.uTime, k: { value: alpha } }; const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true).translate(0, h / 2 - .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: u, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float uTime,k;${NOISE}void main(){float a=atan(w.x,w.z)*${(r * .16).toFixed(1)};float n=fbm(vec2(a-uTime*${v.toFixed(2)},w.y*.28+a*.12));float top=smoothstep(${h.toFixed(1)},${(h * .25).toFixed(1)},w.y);float o=k*top*(.72+.6*smoothstep(.35,.65,n));if(o<.01)discard;gl_FragColor=vec4(mix(vec3(.62,.68,.80),vec3(.70,.75,.85),n),min(o,1.));}` })); q.renderOrder = 3; q.frustumCulled = false; scene.add(q); this.walls_.push([u, alpha]); } }
    this.skyU = sky(scene, { top: [.46, .52, .66], low: [.64, .70, .82], cloud: [.72, .77, .87], cover: .8, speed: .09 });
    this.flakes = [motes(scene, { n: 1500, box: [30, 9, 30], color: '#ffffff', size: .06, vel: [5.2, -1.1, 1.3], sway: .35, add: false, alpha: .7 }), motes(scene, { n: 500, box: [18, 6, 18], color: '#eef4ff', size: .11, vel: [7.5, -.9, 2.0], sway: .5, add: false, alpha: .5, seed: 11 })];
    // neve soprada rente ao chão
    { this.drift = { uTime: G.uTime, k: { value: 1 } }; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.drift, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float uTime,k;${NOISE}void main(){vec2 p=vec2(w.x*.97+w.z*.24,w.z*.97-w.x*.24);float n=fbm(vec2(p.x*.16-uTime*1.1,p.y*.85)+w.y*7.);float a=smoothstep(.50,.66,n)*k*(.24-w.y*.3)*smoothstep(70.,30.,length(w.xz));if(a<.008)discard;gl_FragColor=vec4(.90,.93,.98,a);}` });
      for (const y of [.06, .22, .5]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(150, 150).rotateX(-Math.PI / 2).translate(0, y, 0), m); q.renderOrder = 4; scene.add(q); } }
    this.gale = 0; this.movers.push(dt => this.live_(dt)); this.live_(0);
  }
  entered(n, instant) { if (instant) { this.gale = n; this.live_(0); } }
  live_(dt) {
    const k = this.gale = damp(this.gale, this.target, 1.5, dt), gust = .5 + .5 * Math.sin(this.t * .37) * Math.sin(this.t * .91);
    G.uFog.value.set(lerp(11, 8, k), lerp(52, 36, k) - gust * 5, lerp(.95, .98, k));
    this.flakes[0].k.value = lerp(.7, .95, k); this.flakes[1].k.value = lerp(.35, .7, k) + gust * .15; this.drift.k.value = lerp(.85, 1.3, k); for (const [u, a] of this.walls_) u.k.value = Math.min(1, a * lerp(1, 1.6, k) * (.9 + gust * .2));
  }
}
