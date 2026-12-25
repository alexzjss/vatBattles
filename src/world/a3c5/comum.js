// O que os cenários do Ato III, C17 a C20, têm em comum: peças da casa (reaproveitadas dos atos anteriores), o fogo e a pedra em ponta.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { G, LIT_ADD, NOISE } from '../../render/cel.js'; import { bit } from '../kit.js'; import { TAU } from '../../core/math.js';
export { THREE, mergeGeometries, G, LIT_ADD, NOISE };
export { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
export { Room, sky } from '../ato1b/comum.js';
export { box, bit, cyl, ball, cone, bar, tube, turn, arch, pools, beam } from '../kit.js';
export { boulder, chain, ground, band, column } from '../a2c4/comum.js';
export { halo, setor } from '../a3c2/comum.js';
export { prep, lights } from '../../render/cel.js';
export { V, rng, clamp, lerp, smooth, damp, TAU } from '../../core/math.js';

/** uma ponta de pedra de faces chapadas, torta, plantada em (x, y, z). Com rx = PI, pende do teto */
export function ponta(R, x, y, z, r, h, c, rx = 0, rz = 0, mt = 24) {
  const g = new THREE.CylinderGeometry(r * (.08 + R() * .2), r, h, 5 + (R() * 3 | 0), 3).toNonIndexed(), p = g.attributes.position, m = {};
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`, d = m[k] ??= [(R() - .5) * r * .5, (R() - .5) * h * .06, (R() - .5) * r * .5]; p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]); }
  g.translate(0, h / 2, 0); g.computeVertexNormals(); return bit(g, c, mt, x, y, z, R() * TAU, rx, rz);
}

/** fogo translúcido: cortinas que se viram para a câmera em volta do eixo de pé. list: [x, y da base, z, largura, altura]. k.value: força */
export function fogo(scene, list, { cor = [1.0, .36, .07], miolo = [1.25, .86, .40], k = 1 } = {}) {
  const P = [], C = [], U = [], I = [];
  list.forEach(([x, y, z, w, h], n) => { for (let c = 0; c < 3; c++) { const b = P.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push((u - .5) * w * (1 - c * .18), v * h * (1 - c * .22), c * .06); C.push(x + (c - 1) * w * .14, y, z); U.push(u, v, n * 7.3 + c * 2.1); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('c0', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I);
  const u = { uTime: G.uTime, k: { value: k }, a: { value: new THREE.Color(...cor) }, b: { value: new THREE.Color(...miolo) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: u,
    vertexShader: 'attribute vec3 c0,q;varying vec3 v;void main(){v=q;vec3 t=cameraPosition-c0;vec3 s=normalize(vec3(t.z,0.,-t.x)+1e-4),f=normalize(vec3(t.x,0.,t.z)+1e-4);vec3 p=c0+s*position.x+vec3(0.,position.y,0.)+f*position.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec3 v;uniform float uTime,k;uniform vec3 a,b;${NOISE}
    void main(){float x=v.x-.5,y=v.y,s=v.z;float n=fbm(vec2(x*4.+s,y*3.-uTime*2.2)),m=vn(vec2(x*9.-s,y*7.-uTime*4.1));
      x+=(n-.5)*.42*y+sin(uTime*2.+s+y*4.)*.05*y;
      float w=.44*(1.-y*y*.9)*smoothstep(0.,.10,y);float e=smoothstep(w,w*.25,abs(x));
      float t=e*smoothstep(.0,.55,n*.9+m*.35+(.45-y)*.8)*(1.-smoothstep(.75,1.,y));
      vec3 col=mix(a,b,smoothstep(.45,.95,t*(1.-y)));gl_FragColor=vec4(col*k,t*.72);}` }));
  m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return u;
}

/** uma claridade redonda e macia no chão (é luz, não é superfície). k.value: força */
export function clarao(scene, x, z, r, cor, y = .014) {
  const u = { k: { value: 1 }, c: { value: new THREE.Color(cor) } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2).translate(x, y, z), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, ...LIT_ADD, uniforms: u,
    vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float k;void main(){float r=length(v)*2.;gl_FragColor=vec4(c*k*pow(max(1.-r,0.),1.4),1.);}' }));
  m.renderOrder = 2; m.frustumCulled = false; scene.add(m); return u.k;
}
