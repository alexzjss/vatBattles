// Inside the Beast of Kansas: a floor of dark water, ribs as tall as houses standing round it, and no sky, only the slow glow of what burns in there.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena } from './arena.js'; import { celEnv, prep, G, NOISE } from '../render/cel.js'; import { V, rng, damp, TAU } from '../core/math.js';
export class Within extends Arena {
  build(scene) {
    this.R = 14.5; this.far = 22; this.bare = 1; const mat = this.mat = celEnv(), R = rng(55);
    this.floorM = new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, k: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w;uniform float uTime,k;${NOISE}void main(){float r=length(w.xz);vec2 q=w.xz*.16;float n=fbm(q+vec2(uTime*.03,-uTime*.02)),m=fbm(q*2.+n*1.5-uTime*.025);vec3 c=mix(vec3(.016,.005,.012),vec3(.052,.008,.016),smoothstep(.45,.62,m));
        float vein=smoothstep(.045,.0,abs(fbm(w.xz*.22+7.)-.5))*(.5+.5*sin(uTime*2.4-r*.55));c+=vec3(.9,.06,.04)*vein*(.35+k*.5);c+=vec3(.5,.05,.04)*smoothstep(.10,.0,abs(fract(r*.11-uTime*.16)-.5))*.10*(1.+k);gl_FragColor=vec4(c*(1.-smoothstep(20.,44.,r)*.8),1.);}` });
    scene.add(new THREE.Mesh(new THREE.CircleGeometry(70, 64).rotateX(-Math.PI / 2), this.floorM));
    const g = []; for (let i = 0; i < 11; i++) for (const s of [-1, 1]) { const z = -30 + i * 5.6, x = s * (18.5 + Math.sin(i * 1.3) * 1.6), h = 12 + R() * 4; const c = new THREE.QuadraticBezierCurve3(V(x, -1, z), V(x * 1.12, h * .9, z + (R() - .5) * 2), V(s * (3 + R() * 3), h + 3 + R() * 2, z + (R() - .5) * 2)); const t = new THREE.TubeGeometry(c, 20, .55 + R() * .35, 7); g.push(prep(t.toNonIndexed(), '#5a3238', 1)); }
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 24 + R() * 16, s = .6 + R() * 2.2; g.push(prep(new THREE.ConeGeometry(s * .5, s * (2 + R() * 3), 6).toNonIndexed().translate(Math.sin(a) * d, s, Math.cos(a) * d), '#2c141c', 1)); }
    for (const q of g) q.deleteAttribute('uv'); const ribs = new THREE.Mesh(mergeGeometries(g), mat); ribs.layers.enable(1); ribs.frustumCulled = false; scene.add(ribs);
    this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
      fragmentShader: `varying vec3 d;uniform float uTime,k;${NOISE}void main(){vec3 n=normalize(d);float y=n.y,a=n.x*2.1+n.z*1.3;float f=fbm(n.xz*2.6+vec2(y*3.,y*4.-uTime*.10)),h=fbm(n.zx*5.4+vec2(f*2.,y*8.+uTime*.06));vec3 c=mix(vec3(.012,.002,.008),vec3(.085,.010,.022),smoothstep(.42,.56,f));c+=vec3(.55,.05,.035)*smoothstep(.56,.62,h)*smoothstep(.55,.0,abs(y))*(.45+.3*sin(uTime*1.7+a*3.)+k*.4);c+=vec3(.10,.012,.02)*exp(-abs(y)*5.);gl_FragColor=vec4(c,1.);}` });
    this.skyM.userData.interior = 1; const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.skyM); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
    this.embers(); this.em.fragmentShader = this.em.fragmentShader.replace('vC*vA', 'vec3(1.6,.32,.16)*vA*.55'); this.phase = 0; this.t = 0; this.debris = []; this.tw = []; this.rub = []; this.floatK = 0;
  }
  resetTower() { this.k = 0; } setPhase(n) { this.phase = this.target = n; }
  update(dt) {
    this.t += dt; const set = (u, a) => u.value.setRGB(...a); G.uPhase.value = 0; G.uCrack.value = 0; set(G.uSunCol, [.72, .34, .34]); set(G.uShade, [.20, .085, .14]); set(G.uDeep, [.085, .030, .075]); set(G.uRimCol, [1.6, .5, .42]); set(G.uFogCol, [.050, .006, .016]); G.uFog.value.set(20, 66, .85);
    this.k = damp(this.k || 0, this.hot || 0, 2, dt); this.floorM.uniforms.k.value = this.skyM.uniforms.k.value = this.k;
  }
  leave() { G.uFog.value.set(18, 95, .85); }
}
