// The ground the hunts stand on. A Wild is an Arena made of a sky, a light and a list of painted pieces: put() collects them, flush() turns them into one mesh.
// light: the colours of the air at the start of a fight and in its worst moment: { sun, shade, deep, rim, fog, top, low, cloud, far: [from, to, strength] }.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena, M4, box, rock } from '../arena.js'; import { celEnv, prep, G, NOISE } from '../../render/cel.js'; import { V, rng, lerp, clamp, damp, TAU } from '../../core/math.js';
export { M4, box, rock, prep, THREE, V, rng, TAU, G, NOISE, celEnv };
const flat = g => g.index ? g.toNonIndexed() : g;
export const piece = (geo, c, m, x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) => prep(flat(geo).applyMatrix4(M4(x, y, z, ry, rx, rz, sx, sy, sz)), c, m);
export const cyl = (c, r0, r1, h, x, y, z, m = 2, n = 10, rx = 0, rz = 0) => piece(new THREE.CylinderGeometry(r1, r0, h, n), c, m, x, y + h / 2, z, 0, rx, rz);
export const ball = (c, r, x, y, z, m = 2, sx = 1, sy = 1, sz = 1, n = 10) => piece(new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), c, m, x, y, z, 0, 0, 0, sx, sy, sz);
export const cone = (c, r, h, x, y, z, m = 2, n = 7, rx = 0, rz = 0) => piece(new THREE.ConeGeometry(r, h, n), c, m, x, y + h / 2, z, 0, rx, rz);
export const bar = (c, a, b, r0, r1 = r0, m = 2, n = 7) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); return prep(new THREE.CylinderGeometry(r1, r0, l, n).toNonIndexed().applyMatrix4(new THREE.Matrix4().compose(A.lerp(B, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))), c, m); };
export const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
export class Wild extends Arena {
  build(scene) { this.parts = []; this.mat = celEnv(); this.bare = 1; this.R = 15; this.camR = 18; this.phase = this.target = 0; this.t = 0; this.live_ = []; this.make(scene); this.flush(); }
  put(...g) { this.parts.push(...g); }
  /** what has been put so far becomes one mesh; parent: a group of its own, for things that move or vanish */
  flush(parent = this.scene, ink = true) { if (!this.parts.length) return null; const m = new THREE.Mesh(mergeGeometries(this.parts), this.mat); m.frustumCulled = false; if (ink) m.layers.enable(1); parent.add(m); this.parts = []; return m; }
  /** a group built on its own: fill it with put() inside f */
  grouped(f, ink = true) { const hold = this.parts, g = new THREE.Group(); this.parts = []; f(g); this.flush(g, ink); this.parts = hold; this.scene.add(g); return g; }
  floor(c, m = 0, r = 90, y = -.012) { this.put(piece(new THREE.CircleGeometry(r, 64), c, m, 0, y, 0, 0, -Math.PI / 2)); }
  /** a flat patch lying on the ground */
  patch(c, x, z, rx, rz = rx, m = 0, y = .004, ry = 0, n = 24) { this.put(piece(new THREE.CircleGeometry(1, n).rotateX(-Math.PI / 2), c, m, x, y, z, ry, 0, 0, rx, 1, rz)); }
  rocks(R, n, c, at, m = 1) { for (let i = 0; i < n; i++) { const p = at(i); if (!p) continue; const g = rock(1 + i % 5).clone(); const k = g.attributes.aColor, col = new THREE.Color(c); for (let q = 0; q < k.count; q++) k.setXYZ(q, col.r, col.g, col.b); g.applyMatrix4(M4(p[0], p[1], p[2], R() * 6, R() * .5, R() * .5, p[3] * (.8 + R() * .6), p[3] * (p[4] ?? 1), p[3])); this.parts.push(g); } }
  sky(light) {
    this.light = light; const U = this.skyU = { uTime: G.uTime, top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, cover: { value: .5 }, flash: { value: 0 }, swirl: { value: 0 } };
    const m = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
      fragmentShader: `varying vec3 d;uniform float uTime,cover,flash,swirl;uniform vec3 top,low,cloud;${NOISE}
      void main(){ vec3 n=normalize(d);float y=max(n.y,0.);vec2 q=n.xz/(y+.3);if(swirl>0.){float r=length(q),a=swirl*(uTime*.35+2.4/(r+.45));q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;} float m=fbm(q*1.7+vec2(uTime*.02,0.))*.68+fbm(q*4.2+vec2(0.,uTime*.03))*.32;vec3 col=mix(low,top,smoothstep(0.,.55,y));float c=smoothstep(1.-cover,1.-cover+.03,m),c2=smoothstep(1.1-cover,1.13-cover,m);col=mix(col,cloud,c*.8);col=mix(col,cloud*1.35,c2*.7);col+=flash*vec3(.8,.75,1.)*(.25+c);gl_FragColor=vec4(col,1.);}` }));
    m.frustumCulled = false; m.renderOrder = -10; this.scene.add(m); this.tint(0);
  }
  /** k 0..1 between the two moods */
  tint(k) {
    const [a, b = a] = this.light, mix = (u, x, y) => u.value.setRGB(lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)), U = this.skyU;
    for (const [n, u] of [['top', U.top], ['low', U.low], ['cloud', U.cloud]]) mix(u, a[n], b[n]); U.cover.value = lerp(a.cover ?? .5, b.cover ?? a.cover ?? .5, k);
    if (!this.live) return; mix(G.uSunCol, a.sun, b.sun); mix(G.uShade, a.shade, b.shade); mix(G.uDeep, a.deep, b.deep); mix(G.uRimCol, a.rim, b.rim); mix(G.uFogCol, a.fog, b.fog); G.uFog.value.set(...a.far);
  }
  thunder(k = 1) { if (this.skyU) this.skyU.flash.value = Math.max(this.skyU.flash.value, k); }
  resetTower() { }
  setPhase(n, instant) { this.phase = this.target = n; this.shadowDirty = true; G.uCrack.value = 0; if (instant) { this.mood = clamp(n / 2); G.uPhase.value = 0; this.live = 1; this.tint(this.mood); } }
  update(dt) { this.t += dt; this.live = 1; this.mood = damp(this.mood ?? 0, clamp((this.target ?? 0) / 2), 1.2, dt); G.uCrack.value = 0; G.uPhase.value = 0; this.tint(this.mood); if (this.skyU) this.skyU.flash.value = damp(this.skyU.flash.value, 0, 8, dt); for (const f of this.live_) f(dt, this.t); }
  /** called every frame the arena is drawn */
  every(f) { this.live_.push(f); }
  /** drops of rain or flakes of snow round the middle: n, colour, how fast they fall, how long, how thick, drift */
  fall(n, color, speed, len, w, drift = [0, 0], box = [44, 16, 44]) {
    const P = [], A = [], R = rng(n); for (let i = 0; i < n; i++) { const a = [R(), R(), R(), R()]; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { P.push(x, y, 0); A.push(...a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); const u = { uTime: G.uTime, c: { value: new THREE.Color(...color) }, k: { value: 1 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `attribute vec4 a;uniform float uTime;varying vec2 v;void main(){v=position.xy;vec3 B=vec3(${box.map(q => q.toFixed(1)).join(',')});float t=fract(uTime*${speed.toFixed(3)}*(.8+a.w*.4)/B.y+a.y);vec3 c=vec3(a.x-.5,0.,a.z-.5)*B;c.y=B.y*(1.-t);c.x+=${drift[0].toFixed(2)}*t*B.y+sin(uTime*1.7+a.w*30.)*${(w * 2).toFixed(3)};c.z+=${drift[1].toFixed(2)}*t*B.y;vec4 m=viewMatrix*vec4(c,1.);m.x+=position.x*${w.toFixed(3)};m.y+=position.y*${len.toFixed(3)};gl_Position=projectionMatrix*m;}`, fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(c,(1.-abs(v.x))*k*.75);}' })); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); return u;
  }
}
