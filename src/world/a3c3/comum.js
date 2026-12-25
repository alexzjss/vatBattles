// O que os cenários do Ato III, C09 a C12, têm em comum: peças da casa (reaproveitadas dos atos anteriores), a névoa e a neve.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
export { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
export { Room, sky, ridge, roof, pine, deadTree, flicker, snowfall } from '../ato1b/comum.js';
export { box, bit, cyl, ball, cone, bar, tube, turn, arch, pools, M4 } from '../kit.js';
export { sea, boulder, foliage, barrel, crate, coil, rope, sail, glow } from '../a2c3/comum.js';
export { rain, splashes, ground, band } from '../a2c4/comum.js';
export { flames } from '../norte-sol/comum.js';
export { halo } from '../a3c2/comum.js';
export { bareS } from '../wild/trees.js';
export { prep, celTree, lights, G, NOISE, LIT_ADD } from '../../render/cel.js';
export { V, rng, clamp, lerp, smooth, damp, TAU } from '../../core/math.js';
import { G, NOISE } from '../../render/cel.js';

/** o céu escuro sem as estrelas nem a Via Láctea, que ele traria */
const SEM_ESTRELAS = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); SEM_ESTRELAS.needsUpdate = true;
export const encoberto = m => { m.material.uniforms.uStarsT = { value: SEM_ESTRELAS }; return m; };

/** um véu de névoa em pé, em roda, a r metros: h de altura, alpha no pé. Devolve os uniformes (k.value: força) */
export function veu(scene, { r = 22, h = 7, y = -.5, color = [.6, .65, .7], alpha = .5, speed = .02 } = {}) {
  const u = { uTime: G.uTime, k: { value: alpha }, c: { value: new THREE.Color(...color) } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true).translate(0, y + h / 2, 0), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: u,
    vertexShader: 'varying vec3 w;varying float v;void main(){v=uv.y;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 w;varying float v;uniform float uTime,k;uniform vec3 c;${NOISE}void main(){float a=atan(w.x,w.z);float n=fbm(vec2(a*${(r / 3).toFixed(1)}+uTime*${speed.toFixed(3)}*9.,w.y*.45-uTime*${speed.toFixed(3)}));gl_FragColor=vec4(c*(.85+.3*n),k*pow(1.-v,1.3)*smoothstep(.15,.8,n+.25*(1.-v)));}` }));
  m.renderOrder = 3; m.frustumCulled = false; scene.add(m); return u;
}
/** névoa rasteira: um lençol a y do chão, mais fechado longe do meio (fora de r0) */
export function bruma(scene, { y = .35, r0 = 8, r1 = 40, color = [.6, .65, .7], alpha = .4 } = {}) {
  const u = { uTime: G.uTime, k: { value: alpha }, c: { value: new THREE.Color(...color) } };
  const m = new THREE.Mesh(new THREE.RingGeometry(r0 * .5, r1, 72, 8).rotateX(-Math.PI / 2).translate(0, y, 0), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float uTime,k;uniform vec3 c;${NOISE}void main(){float n=fbm(w.xz*.22+vec2(uTime*.05,uTime*.02)),m=vn(w.xz*.6-uTime*.08);float d=length(w.xz);float a=smoothstep(.38,.75,n*.75+m*.25)*smoothstep(${(r0 * .5).toFixed(1)},${(r0 * 1.6).toFixed(1)},d)*smoothstep(${r1.toFixed(1)},${(r1 * .6).toFixed(1)},d);gl_FragColor=vec4(c,k*a);}` }));
  m.renderOrder = 3; m.frustumCulled = false; scene.add(m); return u;
}
/** um traço de pincel no chão ou na parede (plano xy, olhando para +z): pontos [[x, y, largura], ...] */
export function traco(pts, z = 0) {
  const P = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0, w0] = pts[i], [x1, y1, w1] = pts[i + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
    const a = [x0 + nx * w0 / 2, y0 + ny * w0 / 2, z], b = [x0 - nx * w0 / 2, y0 - ny * w0 / 2, z], c = [x1 + nx * w1 / 2, y1 + ny * w1 / 2, z], d = [x1 - nx * w1 / 2, y1 - ny * w1 / 2, z]; P.push(...a, ...b, ...c, ...b, ...d, ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
