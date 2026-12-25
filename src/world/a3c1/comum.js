// O que os cenários do 3.2 e 3.3 (C01 a C04) têm em comum: peças de estátua (penas, asas de couro, cascos) e o mar de nuvem.
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, beam, rock, prep, lights, G, NOISE, V, rng, clamp, TAU, sky, ridge, deadTree, flicker } from '../ato1b/comum.js';
import { damp } from '../../core/math.js';
import { darkSky } from '../prologo/stage.js';
import { boulder, rope, sail, barrel, crate, coil, glow } from '../a2c3/comum.js';
export { THREE, mergeGeometries, Stage, LOOK, motes, floor, darkSky, box, bit, cyl, ball, cone, bar, tube, pools, beam, rock, prep, lights, G, NOISE, V, rng, clamp, damp, TAU, sky, ridge, deadTree, flicker, boulder, rope, sail, barrel, crate, coil, glow };

/** leva uma lista de peças a um lugar (gira em y, escala); as normais de traço vão junto */
export function por(list, x, y, z, ry = 0, s = 1) { const M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s)); for (const q of list) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); } return list; }
/** um volume oval, inclinado */
export const oval = (x, y, z, sx, sy, sz, c, m = 2, rx = 0, rz = 0, ry = 0) => bit(new THREE.SphereGeometry(1, 16, 11), c, m, x, y, z, ry, rx, rz, sx, sy, sz);
/** um membro que afina, com as pontas fechadas: pts é uma lista de [x, y, z, raio] */
export function membro(pts, c, m = 2, k = 10) {
  const P = pts.map(p => V(p[0], p[1], p[2])), n = P.length - 1, r = t => { const f = t * n, i = Math.min(n - 1, f | 0); return pts[i][3] + (pts[i + 1][3] - pts[i][3]) * (f - i); };
  const g = [tube(P, r, c, m, n * 8, k)]; for (const p of [pts[0], pts[n]]) if (p[3] > .02) g.push(ball(p[3] * .99, p[0], p[1], p[2], c, m, k)); return g;
}
/** triângulos dos dois lados */
export function pano(tris, c, m = 2) {
  const P = []; for (const [a, b, d] of tris) P.push(...a, ...b, ...d, ...a, ...d, ...b);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, m);
}
/** uma pena de pedra, chata e pontuda, de a até b */
export function pena(a, b, w, c, m = 2) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), n = V(-d.y, d.x, 0).normalize().multiplyScalar(w), mid = A.clone().lerp(B, .55), f = V(0, 0, w * .28);
  const p = v => v.toArray(), l = p(mid.clone().add(n)), r = p(mid.clone().sub(n)), o = p(mid.clone().add(f)), q = p(mid.clone().sub(f));
  return pano([[a, l, o], [a, o, r], [l, b, o], [o, b, r], [a, q, l], [a, r, q], [l, q, b], [q, r, b]], c, m);
}
/** asa de ave: o osso de cima em três pontos e as penas penduradas. s: lado (-1 ou 1) */
export function asa(s, om, cot, pon, c, c2, { n = 9, len = 1.4, m = 2 } = {}) {
  const P = [om, cot, pon].map(p => [p[0] * s, p[1], p[2]]), g = membro([[...P[0], .2], [...P[1], .14], [...P[2], .06]], c, m, 8);
  const at = t => { const i = t < .5 ? 0 : 1, f = t * 2 - i; return P[i].map((v, k) => v + (P[i + 1][k] - v) * f); };
  for (let i = 0; i < n; i++) { const t = i / (n - 1), a = at(t), L = len * (.55 + .7 * t), out = s * (t * t * .9 + .05);
    g.push(pena(a, [a[0] + out * L, a[1] - L * (1 - .45 * t * t), a[2] - .12 - .1 * t], .14 + .03 * L, i % 2 ? c : c2, m));
    if (i < n - 1) g.push(pena([a[0], a[1], a[2] + .07], [a[0] + out * L * .4, a[1] - L * .48, a[2] - .02], .13, i % 2 ? c2 : c, m)); }
  return g;
}
/** um mar de nuvem (ou névoa) lá embaixo, que corre: speed em metros por segundo no eixo z */
export function nuvens(scene, { y = -16, low = [.10, .11, .16], high = [.42, .36, .36], horizon = [.30, .24, .26], speed = 3, size = 500 } = {}) {
  const C = a => ({ value: new THREE.Color(...a) }), u = { uTime: G.uTime, lo: C(low), hi: C(high), hz: C(horizon), speed: { value: speed } };
  const geo = new THREE.PlaneGeometry(size, size, 120, 120).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: `varying vec3 w;varying float h;uniform float uTime,speed;${NOISE}void main(){vec4 q=modelMatrix*vec4(position,1.);vec2 p=vec2(q.x,q.z-uTime*speed);h=fbm(p*.045);q.y+=(h-.5)*9.;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;varying float h;uniform float uTime,speed;uniform vec3 lo,hi,hz;${NOISE}
    void main(){vec2 p=vec2(w.x,w.z-uTime*speed);float a=fbm(p*.11+h*2.),b=fbm(p*.31-a);float k=smoothstep(.36,.74,h*.55+a*.3+b*.15);
      vec3 col=mix(lo,hi,k);col=mix(col,hz,smoothstep(70.,220.,length(w-cameraPosition)));gl_FragColor=vec4(col,1.);}` }));
  m.position.y = y; m.frustumCulled = false; scene.add(m); return u;
}
