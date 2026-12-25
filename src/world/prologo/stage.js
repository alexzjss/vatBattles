// O que os cenários do Prólogo A têm em comum: uma Arena sem o pátio, as cores de cada estado, o céu visto por baixo da cúpula,
// partículas, peixes e a passagem para preto e branco. Cada cenário dá build() (ou lay(), se for estrada) e look: uma lista de estados.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Arena } from '../arena.js'; import { celEnv, G, NOISE } from '../../render/cel.js'; import { V, rng, damp, clamp, lerp, TAU } from '../../core/math.js';

/** um estado de luz: sol, sombra, fundo, contraluz e névoa, em rgb */
export const LOOK = (sun, shade, deep, rim, fog) => ({ sun, shade, deep, rim, fog });
const KEYS = [['uSunCol', 'sun'], ['uShade', 'shade'], ['uDeep', 'deep'], ['uRimCol', 'rim'], ['uFogCol', 'fog']];

export class Stage extends Arena {
  /** um estado por fase; o primeiro é o normal */
  get looks() { return [LOOK([1.02, .94, .82], [.36, .36, .52], [.18, .18, .32], [1.4, 1.1, .8], [.3, .45, .55])]; }
  /** começa uma arena vazia. R: raio em que se luta */
  begin(scene, R = 13) {
    Object.assign(this, { R, far: R + 16, bare: 1, rub: [], tw: [], posts: [], debris: [], floatK: 0, t: 0, phase: 0, target: 0, k: 0, movers: [] });
    const mat = this.mat = celEnv();
    this.add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (m.isInstancedMesh) m.frustumCulled = false; if (sh) m.layers.enable(1); scene.add(m); return m; };
    return mat;
  }
  wall() { return false; }
  /** o que fica em volta do ringue, em n gomos: some o gomo que a câmera tiver pela frente. Devolve o grupo */
  ring(list, n = 18) {
    const bins = Array.from({ length: n }, () => []), c = new THREE.Vector3();
    for (const q of list) { q.computeBoundingBox(); q.boundingBox.getCenter(c); bins[Math.floor((Math.atan2(c.x, c.z) + Math.PI) / TAU * n) % n].push(q); }
    const group = new THREE.Group(), parts = bins.flatMap((b, i) => { if (!b.length) return []; const m = new THREE.Mesh(mergeGeometries(b), this.mat); m.layers.enable(1); group.add(m); return [[(i + .5) / n * TAU - Math.PI, m]]; });
    this.scene.add(group);
    this.movers.push(() => { const e = this.eye; const out = e && Math.hypot(e.x, e.z) > this.R - .5 && e.y < 7, at = out ? Math.atan2(e.x, e.z) : 0; for (const [a, m] of parts) { const v = !(out && Math.abs(Math.atan2(Math.sin(a - at), Math.cos(a - at))) < .75); if (v !== m.visible) { m.visible = v; this.shadowDirty = true; } } });
    group.userData.meshes = parts.map(p => p[1]); return group;
  }
  setPhase(n, instant) { n = clamp(n, 0, this.looks.length - 1); this.phase = this.target = n; if (instant) { this.k = n; this.shadowDirty = true; } this.entered(n, instant); }
  /** chamado quando a fase muda */
  entered() { }
  resetTower() { this.setPhase(0, true); }
  /** as cores entre os dois estados em volta de k */
  light(dt) {
    const L = this.looks, k = this.k = damp(this.k || 0, this.target || 0, 2, dt), i = Math.min(L.length - 1, Math.floor(k)), j = Math.min(L.length - 1, i + 1), f = k - i;
    for (const [u, n] of KEYS) G[u].value.setRGB(...[0, 1, 2].map(c => lerp(L[i][n][c], L[j][n][c], f))); G.uPhase.value = 0; G.uCrack.value = 0;
  }
  update(dt) { this.t += dt; this.light(dt); for (const f of this.movers || []) f(dt); }
  /** as brasas do pátio não são usadas: quem anda por uma estrada (walk) espera em this.em um vertexShader */
  embers() { this.em = { vertexShader: '', uniforms: { uH: { value: 0 } } }; }
}

/** o céu de dentro da cúpula: o mar por trás do vidro, a luz que vem da superfície e a armação da cúpula. dim.value: 1 claro, 0 escuro */
export function seaSky(scene, { top = [.30, .70, .80], deep = [.015, .09, .17], frame = 1 } = {}) {
  const u = { uTime: G.uTime, top: { value: new THREE.Color(...top) }, deep: { value: new THREE.Color(...deep) }, frame: { value: frame }, grey: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime,frame,grey;uniform vec3 top,deep;${NOISE}
    void main(){vec3 n=normalize(d);float y=clamp(n.y,0.,1.),a=atan(n.x,n.z);
      vec3 col=mix(deep,top,floor(pow(y,.7)*9.+fbm(n.xz*4.+uTime*.03)*.9)/9.);
      vec2 s=n.xz/(n.y+.35)*5.;float w=vn(s+vec2(uTime*.22,0.))+vn(s*1.9-vec2(0.,uTime*.31));col+=vec3(.35,.6,.6)*smoothstep(.1,.0,abs(w-1.))*smoothstep(.45,.95,y);
      col+=top*.22*step(.62,vn(vec2(a*11.+sin(uTime*.1),uTime*.12)))*smoothstep(.12,.45,y)*smoothstep(.95,.5,y);
      float mer=abs(fract(a*16./6.28318)-.5),par=abs(fract(asin(y)*7./1.5708)-.5);
      float bar=max(smoothstep(.5-.012/max(.2,1.-y),.5,mer)*step(y,.93),smoothstep(.482,.5,par)*step(.02,y));
      col=mix(col,mix(deep*1.6,vec3(.55,.80,.85),.28+.5*pow(y,2.)),bar*frame*.75);
      col=mix(col,vec3(dot(col,vec3(.3,.55,.15)))*.9,grey);gl_FragColor=vec4(col,1.);}` }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m); return u;
}

/** céu de uma cor só, para dentro de casa ou de tronco */
export function darkSky(scene, c = '#07060a') { const m = new THREE.Mesh(new THREE.SphereGeometry(50, 12, 8), new THREE.ShaderMaterial({ userData: { interior: 1 }, side: THREE.BackSide, depthWrite: false, uniforms: { c: { value: new THREE.Color(c) } }, vertexShader: 'void main(){vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' })); m.frustumCulled = false; m.renderOrder = -10; scene.add(m); return m; }

/** partículas em volta de quem olha (ou presas em at: [x, z]). vel: metros por segundo (y negativo cai); sway: balanço; size em metros; leaf: losango que gira */
export function motes(scene, { n = 300, box = [40, 14, 40], y = 0, color = '#ffffff', size = .06, vel = [0, .2, 0], sway = .5, add = true, leaf = false, alpha = 1, seed = 5, at = null } = {}) {
  const R = rng(seed), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s[i] = R(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const u = { uTime: G.uTime, k: { value: alpha }, c: { value: new THREE.Color(color) } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: u,
    vertexShader: `attribute float s;uniform float uTime;varying float r,h;void main(){vec3 b=vec3(${box.map(v => v.toFixed(1))}),v=vec3(${vel.map(x => x.toFixed(3))});
      vec3 q=position*b+v*uTime*(.6+.8*s)+vec3(sin(uTime*.7+s*40.),cos(uTime*.9+s*23.)*.4,cos(uTime*.6+s*31.))*${sway.toFixed(3)};
      q.y=mod(q.y,b.y)+${y.toFixed(2)};${at ? `q.xz=vec2(${at.map(v => v.toFixed(2))})+(position.xz-.5)*b.xz+vec2(sin(uTime+s*50.),cos(uTime*1.3+s*17.))*.6;` : 'q.xz=cameraPosition.xz+mod(q.xz-cameraPosition.xz+b.xz*.5,b.xz)-b.xz*.5;'}
      vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;r=s*40.+uTime*(1.+s*2.);h=s;gl_PointSize=clamp(${(size * 800).toFixed(1)}*(.6+.8*s)/-m.z,1.,26.);}`,
    fragmentShader: `uniform vec3 c;uniform float k;varying float r,h;void main(){vec2 q=gl_PointCoord-.5;${leaf ? 'float a=cos(r),b=sin(r);q=mat2(a,-b,b,a)*q;if(abs(q.x)*2.2+abs(q.y)>.5)discard;gl_FragColor=vec4(c*(.6+.6*h),k);' : 'float d=length(q)*2.;if(d>1.)discard;gl_FragColor=vec4(c,k*(smoothstep(1.,.2,d))*(.6+.4*sin(r*1.7)));'}}` }));
  o.frustumCulled = false; o.renderOrder = 4; scene.add(o); return u;
}

/** peixes lá fora, do outro lado do vidro: cardumes em círculo. Devolve a função que os move */
export function fish(A, scene, { n = 46, r = [30, 46], y = [9, 30], color = '#14465c' } = {}) {
  const body = new THREE.ConeGeometry(.28, 1.5, 5).rotateZ(-Math.PI / 2).toNonIndexed(), tail = new THREE.ConeGeometry(.34, .5, 3).rotateZ(Math.PI / 2).scale(1, 1, .25).translate(-.95, 0, 0).toNonIndexed();
  const g = mergeGeometries([body, tail]), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(color) }), n), R = rng(27), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const list = Array.from({ length: n }, (_, i) => { const school = i % 5; return { a: school * 1.3 + R() * .5, r: lerp(r[0], r[1], (school + R() * .4) / 5.4), y: lerp(y[0], y[1], ((school * 3) % 5 + R() * .5) / 5.5), v: (school % 2 ? -1 : 1) * (.035 + school * .006), s: .5 + R() * .9 + (school === 4 ? 1.2 : 0), p: R() * TAU }; });
  m.frustumCulled = false; scene.add(m);
  const move = () => { const t = A.t; list.forEach((f, i) => { const a = f.a + t * f.v; E.set(0, a + (f.v > 0 ? 0 : Math.PI) + Math.sin(t * 5 + f.p) * .12, 0); Q.setFromEuler(E); M.compose(V(Math.sin(a) * f.r, f.y + Math.sin(t * .6 + f.p) * .7, Math.cos(a) * f.r), Q, V(f.s, f.s, f.s)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; };
  move(); return move;
}

/** a luz ondulada do mar no chão: um lençol aditivo. k.value: força */
export function ripples(scene, geo, color = [.055, .12, .15], scale = 1) {
  const u = { uTime: G.uTime, k: { value: 1 }, c: { value: new THREE.Color(...color) } };
  const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 p=viewMatrix*q;d=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 w;varying float d;uniform float uTime,k;uniform vec3 c;${NOISE}void main(){vec2 p=w.xz*${scale.toFixed(2)};float a=vn(p*.9+vec2(uTime*.35,uTime*.1)),b=vn(p*1.3-vec2(uTime*.12,uTime*.4));float l=smoothstep(.09,.0,abs(a-b));gl_FragColor=vec4(c*k*l*smoothstep(46.,14.,d),1.);}` }));
  o.renderOrder = 2; o.frustumCulled = false; scene.add(o); return u;
}

/** prepara malhas para perder a cor: devolve f(k), 0 como foram pintadas, 1 em preto e branco */
export function greyer(meshes) {
  const sets = meshes.map(m => { const a = m.geometry.attributes.aColor; return { a, c: Float32Array.from(a.array) }; });
  return k => { for (const { a, c } of sets) { const o = a.array, s = a.itemSize; for (let i = 0; i < a.count * s; i += s) { const l = c[i] * .3 + c[i + 1] * .55 + c[i + 2] * .15; for (let j = 0; j < 3; j++) o[i + j] = lerp(c[i + j], l, k); } a.needsUpdate = true; } };
}

/** um disco ou anel de chão */
export const floor = (r, c, m = 8, y = 0, n = 56) => new THREE.CircleGeometry(r, n).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0);
