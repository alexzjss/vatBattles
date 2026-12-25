// O que os cenários do Ato III, C13 a C16, têm em comum: peças da casa (reaproveitadas dos atos anteriores), pinheiros com neve,
// chamas, halos de luz e a água que corre.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
import { Room, sky, ridge, tinge, deadTree, flicker, snowfall } from '../ato1b/comum.js';
import { box, bit, cyl, ball, cone, bar, tube, turn, arch, beam } from '../kit.js';
import { boulder, chain, ground, band, column } from '../a2c4/comum.js';
import { mist } from '../a2c1/comum.js';
import { pineS } from '../wild/trees.js';
import { prep, lights, G, LIT_ADD, NOISE, celTree } from '../../render/cel.js';
import { V, rng, clamp, lerp, smooth, TAU } from '../../core/math.js';
export { THREE, mergeGeometries, Stage, LOOK, motes, floor, darkSky, Room, sky, ridge, tinge, deadTree, flicker, snowfall, box, bit, cyl, ball, cone, bar, tube, turn, arch, beam, boulder, chain, ground, band, column, mist, prep, lights, G, NOISE, V, rng, clamp, lerp, smooth, TAU };

/** pinheiros fotografados, em instâncias: spots = [[x, z, escala, y]]. snow: azulados de neve */
export function pinheiros(scene, spots, { seed = 41, snow = true, tom = '#8a9ab0' } = {}) {
  const mat = celTree(false), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = V(0, 1, 0), k = new THREE.Color(tom);
  return [0, 1, 2].map(i => {
    const geo = pineS(seed + i, false, snow), a = geo.attributes.aColor, uv = geo.attributes.uv; for (let j = 0; j < a.count; j++) if (uv.getX(j) >= 0) a.setXYZ(j, a.getX(j) * k.r, a.getY(j) * k.g, a.getZ(j) * k.b);
    const list = spots.filter((_, j) => j % 3 === i), m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, z, s = 1, y = 0], j) => m.setMatrixAt(j, M.compose(V(x, y, z), Q.setFromAxisAngle(U, x * 3.1 + z * 1.7), V(s, s, s)))); m.frustumCulled = false; scene.add(m); return m;
  });
}

/** n pontos num anel entre r0 e r1, afastados de pelo menos gap entre si; livre(x, z) diz onde pode */
export function espalhar(R, n, r0, r1, gap, livre = () => true) {
  const out = []; for (let i = 0; i < n * 8 && out.length < n; i++) { const a = R() * TAU, d = Math.sqrt(lerp(r0 * r0, r1 * r1, R())), x = Math.sin(a) * d, z = Math.cos(a) * d; if (livre(x, z) && !out.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < gap * gap)) out.push([x, z]); } return out;
}

/** chamas pequenas (vela, tocha, lareira): at = [[x, y, z, altura]]. u.n: quantas estão acesas; u.k: força */
export function chamas(scene, at, color = [1.0, .52, .16]) {
  const geos = at.map(([x, y, z, h = .12], i) => { const g = new THREE.SphereGeometry(h * .28, 7, 8).toNonIndexed(), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const t = p.getY(j) / (h * .28) * .5 + .5; p.setXYZ(j, p.getX(j) * (1 - t * .75), t * h, p.getZ(j) * (1 - t * .75)); }
    const n = p.count, c = new Float32Array(n * 4); for (let j = 0; j < n; j++) c.set([x, y, z, i], j * 4); g.setAttribute('c', new THREE.BufferAttribute(c, 4)); return g; });
  const u = { uTime: G.uTime, k: { value: 1 }, n: { value: at.length }, col: { value: new THREE.Color(...color) } };
  const m = new THREE.Mesh(mergeGeometries(geos), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, ...LIT_ADD, uniforms: u,
    vertexShader: 'attribute vec4 c;uniform float uTime,n;varying float t;varying vec3 nn,vv;void main(){t=uv.y;float s=c.w*7.3;vec3 p=position;float h=p.y;p.x+=sin(uTime*9.+s)*h*.16+sin(uTime*23.+s*3.)*h*.07;p.z+=cos(uTime*8.+s*2.)*h*.14;p.y*=1.+.18*sin(uTime*13.+s);p*=step(c.w+.5,n);vec4 m=modelViewMatrix*vec4(p+c.xyz,1.);nn=normalize(normalMatrix*normal);vv=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform vec3 col;uniform float k;varying float t;varying vec3 nn,vv;void main(){float f=abs(dot(normalize(nn),normalize(vv)));gl_FragColor=vec4(mix(col,vec3(1.,.9,.66),smoothstep(.55,.95,f))*k*smoothstep(.0,.6,f),1.);}' }));
  m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return u;
}

/** clarões redondos em volta de uma luz, sempre de frente para a câmera: at = [[x, y, z, raio]] */
export function halos(scene, at, color = [.20, .11, .035]) {
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.instanceCount = at.length;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(at.flat()), 4));
  const u = { uTime: G.uTime, k: { value: 1 }, n: { value: at.length }, col: { value: new THREE.Color(...color) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, ...LIT_ADD, uniforms: u,
    vertexShader: 'attribute vec4 a;uniform float uTime,n;varying vec2 v;varying float s;void main(){v=uv-.5;s=.9+.1*sin(uTime*8.+a.x*5.+a.z*3.);vec4 m=viewMatrix*vec4(a.xyz,1.);m.xy+=position.xy*a.w*2.*step(float(gl_InstanceID)+.5,n);m.z+=.25;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform vec3 col;uniform float k;varying vec2 v;varying float s;void main(){float r=length(v)*2.;float a=pow(clamp(1.-r,0.,1.),2.);gl_FragColor=vec4(col*a*s*k,1.);}' }));
  m.frustumCulled = false; m.renderOrder = 7; scene.add(m); return u;
}

/** água escura que corre (fluxo em m/s) ou fica parada, com o céu refletido e gelo nas beiras. geo já no lugar */
export function agua(scene, geo, { fundo = [.006, .018, .030], ceu = [.09, .13, .22], brilho = [.40, .50, .66], luz = [0, -1], fluxo = [0, 0], beira = -1e4, longe = [30, 110] } = {}) {
  const C = a => ({ value: new THREE.Color(...a) }), u = { uTime: G.uTime, uFogCol: G.uFogCol, lo: C(fundo), hi: C(ceu), gl: C(brilho), dir: { value: new THREE.Vector2(...luz).normalize() }, flow: { value: new THREE.Vector2(...fluxo) } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 lo,hi,gl,uFogCol;uniform vec2 dir,flow;${NOISE}
    float h(vec2 p){vec2 q=p-flow*uTime;return vn(q*vec2(.6,1.)+uTime*.12)*.6+vn(q*1.9-uTime*.23+4.)*.3+vn(q*5.+uTime*.4)*.1;}
    void main(){vec2 p=w.xz;float e=.15,c=h(p),far=smoothstep(8.,60.,length(w-cameraPosition));vec3 n=normalize(vec3((c-h(p+vec2(e,0.)))*(1.2-far),1.,(c-h(p+vec2(0.,e)))*(1.2-far)));
      vec3 v=normalize(cameraPosition-w),r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),3.);
      vec3 col=mix(lo,hi,clamp(.08+f*.85,0.,1.));col+=hi*.5*smoothstep(.62,.72,c)*(1.-far);
      vec2 d=normalize(r.xz+1e-4);col+=gl*smoothstep(.985,.999,dot(d,dir))*smoothstep(.55,.66,vn(p*vec2(1.3,3.)-flow*uTime*2.+uTime*.5))*.8;
      float ice=smoothstep(.9,0.,${beira.toFixed(1)}-p.y+(vn(p*1.7)-.5)*1.1);col=mix(col,vec3(.30,.38,.50),ice*.75);
      col=mix(col,uFogCol*.9,smoothstep(${longe[0].toFixed(1)},${longe[1].toFixed(1)},length(w-cameraPosition)));gl_FragColor=vec4(col,1.);}` }));
  m.frustumCulled = false; scene.add(m); return u;
}
