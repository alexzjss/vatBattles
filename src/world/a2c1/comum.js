// O que os cenários de 2.1 e da viagem têm em comum: a névoa rasteira, os obstáculos do ringue e os troncos.
import { THREE, Stage, G, NOISE, V, rng, TAU, tube } from '../ato1b/comum.js';

/** névoa deitada sobre o chão: lençóis que derivam devagar. list: [x, y, z, largura] */
export function mist(scene, list, color = '#aab0b4', alpha = .3) {
  const n = list.length, q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.instanceCount = n;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4));
  const u = { uTime: G.uTime, c: { value: new THREE.Color(color) }, k: { value: alpha } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'attribute vec4 a;uniform float uTime;varying vec2 v;varying float s,d;void main(){v=uv;s=fract(a.x*.137+a.z*.291)*40.;vec3 c=a.xyz;c.x+=sin(uTime*.06+s)*2.4;c.z+=cos(uTime*.045+s)*1.6;vec4 m=viewMatrix*vec4(c,1.);d=-m.z;m.xy+=position.xy*a.w*vec2(1.,.34);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec2 v;varying float s,d;uniform float uTime,k;uniform vec3 c;${NOISE}void main(){vec2 p=v-.5;float n=fbm(p*vec2(4.,2.)+s+vec2(uTime*.035,0.));float a=smoothstep(.5,.06,length(p)+(.5-n)*.35);gl_FragColor=vec4(c*(.86+n*.28),a*k*smoothstep(3.,10.,d));}` }));
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return u;
}

/** um ringue redondo com coisas em que não se entra: stops = [[x, z, raio]] */
export class Ringue extends Stage {
  clampIn(p, m = .6) {
    for (const [x, z, r] of this.stops || []) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), min = r + m * .6; if (d < min) { const k = d > .001 ? min / d : 0; p.x = x + (k ? dx * k : min); p.z = z + dz * k; } }
    return p;
  }
  /** a IA pergunta junto com clampIn: o ponto está no ringue, a m metros da borda e fora do que há nele? */
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m && !(this.stops || []).some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r + m * .6); }
  fit(A) { this.clampIn(A.pos); }
}

/** um tronco alto, de casca, com as raízes abertas ao pé */
export function trunk(x, z, h, r, R, { y = 0, c = '#4a4034', roots = 5 } = {}) {
  const lx = (R() - .5) * h * .08, lz = (R() - .5) * h * .08;
  const g = [tube([V(x, y - .4, z), V(x + lx * .3, y + h * .4, z + lz * .3), V(x + lx, y + h, z + lz)], t => r * (1 - t * .55 + (t < .08 ? (.08 - t) * 9 : 0)), c, 22, 8, 8)];
  for (let i = 0; i < roots; i++) { const a = (i + R() * .6) / roots * TAU, l = r * (2 + R() * 1.6); g.push(tube([V(x, y + r * 1.4, z), V(x + Math.sin(a) * l * .6, y + r * .25, z + Math.cos(a) * l * .6), V(x + Math.sin(a) * l, y - .25, z + Math.cos(a) * l)], t => r * (.42 - .34 * t), c, 22, 6, 5)); }
  return g;
}
export { rng };
