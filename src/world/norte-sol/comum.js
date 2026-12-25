// O que os cenários do Ato I (1.2 e 1.3) têm em comum: o céu pintado, as chamas pequenas, telhados e geometrias vistas por dentro.
import * as THREE from 'three';
import { bit, cyl } from '../kit.js'; import { prep, G, NOISE, LIT_ADD } from '../../render/cel.js'; import { SKY } from '../../render/skyfx.js'; import { TEX } from '../../render/tex.js';

/** céu pintado em faixas: alto, horizonte, nuvens (cover 0..1) e, se moon.k > 0, uma lua. Devolve os uniforms, que podem ser mudados em cena */
export function sky(scene, { top, low, cloud, cover = .5, moon = [.6, .5, .9], moonK = 0, moonDir = [-.35, .42, -.85], speed = .008 }) {
  const C = a => ({ value: new THREE.Color(...a) });
  const u = { uTime: G.uTime, uCloudT: TEX.uCloudT, uStarsT: TEX.uStarsT, uMoonT: TEX.uMoonT, uTexOn: TEX.uTexOn, top: C(top), low: C(low), cloud: C(cloud), moon: C(moon), cover: { value: cover }, moonK: { value: moonK }, md: { value: new THREE.Vector3(...moonDir).normalize() }, speed: { value: speed } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime,cover,moonK,speed;uniform vec3 top,low,cloud,moon,md;${NOISE}${SKY}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 col=mix(low,top,smoothstep(0.,.6,y));
      vec2 q=n.xz/(y+.30);float a=fbm(q*1.3+vec2(uTime*speed,0.)),b=fbm(q*3.1-vec2(uTime*speed*1.7,0.)+a*2.),m=a*.68+b*.32;
      float t=.74-cover*.42;col=mix(col,cloud,smoothstep(t,t+.035,m)*.55+smoothstep(t+.10,t+.135,m)*.4);
      if(moonK>0.){float r=acos(clamp(dot(n,md),-1.,1.));col=mix(col,moon,smoothstep(.062,.058,r)*moonK*moonFace(n,md,.062));col+=moon*exp(-max(r-.06,0.)*11.)*.30*moonK;}
      col=mix(low,col,smoothstep(-.02,.09,n.y));gl_FragColor=vec4(skyDetail(col,n,uTime),1.);}` }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m); return u;
}

/** chamas pequenas (velas, lampiões, braseiros): pontos em [x, y, z, tamanho] com um halo que tremula. k.value: força */
export function flames(scene, list, color = [1.0, .56, .18]) {
  const p = new Float32Array(list.length * 3), s = new Float32Array(list.length); list.forEach(([x, y, z, r = 1], i) => { p.set([x, y, z], i * 3); s[i] = r; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const u = { uTime: G.uTime, k: { value: 1 }, c: { value: new THREE.Color(...color) } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: u,
    vertexShader: 'attribute float s;uniform float uTime;varying float f;void main(){vec4 m=viewMatrix*modelMatrix*vec4(position,1.);f=.82+.18*sin(uTime*11.+position.x*31.+position.z*17.)*sin(uTime*7.+position.z*5.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(620.*s/-m.z,3.,110.);}',
    fragmentShader: 'uniform vec3 c;uniform float k;varying float f;void main(){vec2 q=gl_PointCoord-.5;float h=length(q)*2.,core=length(q*vec2(2.6,1.35)+vec2(0.,.05))*2.;float a=max(0.,1.-h);gl_FragColor=vec4((c*a*a*.55+vec3(2.2,1.5,.7)*smoothstep(.55,.30,core))*k*f,1.);}' }));
  o.frustumCulled = false; o.renderOrder = 5; scene.add(o); return u;
}

/** uma vela em pé em (x, y, z); a chama entra em lights para flames() */
export const candle = (lights, x, y, z, h = .2, r = .035) => { lights.push([x, y + h + .06, z, .34 + h * .4]); return cyl(r * 1.15, r, h, x, y, z, '#cdbb92', 2, 7); };

/** telhado de duas águas: largura w, profundidade d, altura h; a cumeeira corre em z. Base em y */
export function gable(w, h, d, x, y, z, c, ry = 0, m = 2) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); g.computeVertexNormals(); return bit(g, c, m, x, y, z, ry);
}

/** a mesma geometria vista por dentro (cúpulas e abóbadas): vira os triângulos e as normais */
export function inward(geo, c, m = 2) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const n of ['position', 'uv']) { const a = g.attributes[n]; if (!a) continue; const s = a.itemSize, v = a.array; for (let i = 0; i < a.count; i += 3) for (let k = 0; k < s; k++) { const p = (i + 1) * s + k, q = (i + 2) * s + k, t = v[p]; v[p] = v[q]; v[q] = t; } }
  g.computeVertexNormals(); return prep(g, c, m);
}
