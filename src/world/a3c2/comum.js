// O que os cenários do Ato III, C05 a C08, têm em comum: peças da casa (reaproveitadas dos atos anteriores) e a luz que é só efeito.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
export { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
export { Room, sky } from '../ato1b/comum.js';
export { box, bit, cyl, ball, cone, bar, tube, turn, arch, pools, beam } from '../kit.js';
export { boulder, chain, ground, band, column, rain, splashes } from '../a2c4/comum.js';
export { prep, lights, G, LIT_ADD } from '../../render/cel.js';
export { V, rng, clamp, lerp, smooth, damp, TAU } from '../../core/math.js';

/** um setor chato no chão, entre os raios r0 e r1 e os ângulos a0 e a1 (ângulo de chão: atan2(x, z), 0 é o sul) */
export const setor = (r0, r1, a0, a1, y = 0, n = 10) => new THREE.RingGeometry(r0, r1, n, 1, a0 - Math.PI / 2, a1 - a0).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0);

/** luz pintada por cima de uma superfície (não é superfície: o teste de texturas a ignora). k.value: força */
export function halo(geo, color, k = 1, side = THREE.FrontSide) {
  const u = { k: { value: k }, c: { value: new THREE.Color(color) } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side, uniforms: u,
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(c*k,1.);}' }));
  m.renderOrder = 3; m.frustumCulled = false; return [m, u.k];
}
