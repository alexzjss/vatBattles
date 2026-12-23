// Parts shared by the far backdrops (vista.js) and the ways into each battle (walk.js, roads/).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box, rock } from './arena.js'; import { prep, G, NOISE } from '../render/cel.js'; import { V, TAU } from '../core/math.js';
export { M4, box, rock };
const flat = g => g.index ? g.toNonIndexed() : g;
/** any geometry, painted and put in its place: colour, material, x, y, z, turn y, x, z, scale */
export const bit = (geo, c, m = 2, ...at) => prep(flat(geo).applyMatrix4(M4(...at)), c, m);
/** a column that stands on y */
export const cyl = (r0, r1, h, x, y, z, c, m = 2, n = 10) => prep(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
export const ball = (r, x, y, z, c, m = 2, n = 10, sx = 1, sy = 1, sz = 1) => prep(new THREE.SphereGeometry(r, n, Math.ceil(n * .7)).toNonIndexed().scale(sx, sy, sz).translate(x, y, z), c, m);
export const cone = (r, h, x, y, z, c, m = 2, n = 6) => prep(new THREE.ConeGeometry(r, h, n).toNonIndexed().translate(x, y + h / 2, z), c, m);
/** a round bar from a to b */
export function bar(a, b, r0, r1 = r0, c, m = 2, n = 7) { const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); return prep(new THREE.CylinderGeometry(r1, r0, l, n).toNonIndexed().applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, .5), q, V(1, 1, 1))), c, m); }
/** a hose along points; r(t) is its thickness */
export function tube(pts, r, c, m = 2, n = 60, k = 9) {
  const C = new THREE.CatmullRomCurve3(pts), F = C.computeFrenetFrames(n), P = [], ring = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = C.getPointAt(t), w = r(t); return Array.from({ length: k }, (_, q) => { const a = q / k * TAU; return p.clone().addScaledVector(F.normals[i], Math.cos(a) * w).addScaledVector(F.binormals[i], Math.sin(a) * w).toArray(); }); });
  for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) { const a = ring[i][q], b = ring[i][(q + 1) % k], e = ring[i + 1][q], f = ring[i + 1][(q + 1) % k]; P.push(...a, ...b, ...e, ...b, ...f, ...e); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, c, m);
}
/** turns and moves a whole list */
export const turn = (list, x, z, ry = 0, y = 0, s = 1) => { const m = M4(x, y, z, ry, 0, 0, s); for (const g of list) g.applyMatrix4(m); return list; };
/** a round arch, w wide inside, its straight part h high */
export function arch(w, h, d, x, y, z, ry, c, m = 0, thick = .7) { const s = new THREE.Shape(), a = w / 2 + thick; s.moveTo(-a, 0); s.lineTo(-a, h); s.absarc(0, h, a, Math.PI, 0, true); s.lineTo(a, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.absarc(0, h, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 }).toNonIndexed().translate(0, 0, -d / 2).applyMatrix4(M4(x, y, z, ry)); g.computeVertexNormals(); return prep(g, c, m); }
/** a flat ring sector, d thick, facing +z */
export function dial(r0, r1, d, a0, a1, c, m, ...at) { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 40 }).toNonIndexed().applyMatrix4(M4(...at)); g.computeVertexNormals(); return prep(g, c, m); }
export const mesh = (list, mat) => new THREE.Mesh(mergeGeometries(list), mat);
/** many loose stones: at(i) gives [x, y, z, size] or nothing */
export function stones(R, n, tint, mat, at) {
  const sets = [[], [], []]; for (let i = 0; i < n; i++) { const p = at(i); if (p) sets[i % 3].push(M4(p[0], p[1], p[2], R() * 6, R() * 6, R() * 6, p[3] * (.8 + R() * .7), p[3], p[3])); }
  return sets.map((s, i) => { const m = new THREE.InstancedMesh(rock(i + 91), mat, s.length), c = new THREE.Color(tint), k = m.geometry.attributes.aColor; for (let q = 0; q < k.count; q++) k.setXYZ(q, c.r, c.g, c.b); s.forEach((o, q) => m.setMatrixAt(q, o)); m.frustumCulled = false; return m; });
}
const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
/** pools of light painted on the floor in three flat steps: [x, z, radius, [r, g, b]] */
export function pools(list, y = .035) {
  const L = list.map(([x, z, r, c]) => { const g = new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2).translate(x, y, z), n = g.attributes.position.count; g.setAttribute('c', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => c).flat(), 3)); return g; });
  const o = new THREE.Mesh(mergeGeometries(L), new THREE.ShaderMaterial({ ...ADD, uniforms: { k: { value: 1 } }, vertexShader: 'attribute vec3 c;varying vec2 v;varying vec3 q;void main(){q=c;v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;varying vec3 q;uniform float k;void main(){float r=length(v)*2.;gl_FragColor=vec4(q*k*(smoothstep(1.,.96,r)*.30+smoothstep(.66,.62,r)*.32+smoothstep(.32,.28,r)*.25),1.);}' })); o.renderOrder = 2; o.frustumCulled = false; return o;
}
/** a cone of light from a to b, r wide at its end */
export function beam(a, b, r0, r1, c) {
  const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d.normalize()), m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l, 26, 1, true).translate(0, -l / 2, 0), new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(...c) }, k: { value: 1 } }, vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying float f;uniform vec3 c;uniform float k;void main(){float e=smoothstep(.0,.55,f);gl_FragColor=vec4(c*k*e*pow(v.y,1.2)*(.6+.4*step(.35,f)),1.);}' })); m.position.copy(a); m.quaternion.copy(q); m.renderOrder = 5; m.frustumCulled = false; return m;
}
/** something that pours: sheets [x, y at the top, z, width, height, turn] in two flat colours */
export function falls(list, a, b, v = 1) {
  const P = [], U = [], I = []; for (const [x, y, z, w, h, ry = 0] of list) { const n = 10, s = P.length / 3; for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const t = i / n, k = w / 2 * (1 + t * .35); P.push(x + Math.cos(ry) * e * k + Math.sin(ry) * Math.sin(t * 1.6) * w * .5, y - h * t, z - Math.sin(ry) * e * k + Math.cos(ry) * Math.sin(t * 1.6) * w * .5); U.push(e * .5 + .5, t * h); if (i < n && e < 0) { const q = s + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uFogCol: G.uFogCol, a: { value: new THREE.Color(...a) }, b: { value: new THREE.Color(...b) }, s: { value: v } }, vertexShader: 'varying vec2 v;varying float d;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec2 v;varying float d;uniform float uTime,s;uniform vec3 a,b,uFogCol;${NOISE}void main(){float n=vn(vec2(v.x*7.,v.y*.22-uTime*s)),m=vn(vec2(v.x*17.+3.,v.y*.5-uTime*s*1.7));float e=min(v.x,1.-v.x)+(n-.5)*.24;if(e<.03)discard;vec3 c=mix(b,a,smoothstep(.46,.49,n*.6+m*.4));c=mix(c,a*1.5,smoothstep(.70,.72,m));gl_FragColor=vec4(mix(c,uFogCol*1.2,smoothstep(30.,130.,d)*.6),1.);}` })); m.frustumCulled = false; return m;
}
/** a person, standing on y and facing ry (0 is +z). lean: into a run; up: arms over the head; down: on the knees */
export function person(x, y, z, ry, { c = '#8b86a0', skin = c, coat = c, lean = 0, up = 0, down = 0, run = 0, s = 1 } = {}) {
  const h = down ? .52 : .92, L = [], A = V(0, h, 0), N = V(0, h + .56, lean * .5); for (const e of [-1, 1]) { const k = run * e * .42; if (down) L.push(bar(V(e * .11, h, 0), V(e * .13, .08, .16), .10, .09, c, 2, 6), bar(V(e * .13, .08, .16), V(e * .13, .06, -.34), .09, .06, c, 2, 6)); else { const q = V(e * .12, .48, k * .8 + (run ? .10 : 0)); L.push(bar(V(e * .10, h, 0), q, .10, .08, c, 2, 6), bar(q, V(e * .12, .05 + (run && k < 0 ? .22 : 0), k * 1.5 - (run ? .12 : 0)), .08, .055, c, 2, 6)); } const S = V(e * .20, h + .52, lean * .46), E_ = up ? V(e * .30, h + .82, lean * .5 + .10) : V(e * .29, h + .26, lean * .3 - k * .5), H = up ? V(e * .14, h + 1.02, lean * .5 + .16) : V(e * .24, h + .10, lean * .3 + .18 - k * .7); L.push(bar(S, E_, .065, .055, coat, 2, 6), bar(E_, H, .055, .045, coat, 2, 6), ball(.055, H.x, H.y, H.z, skin, 2, 6)); }
  L.push(bar(A, N, .17, .23, coat, 2, 8), bar(V(0, h + .06, 0), V(0, h - (down ? .22 : .30), -.02), .17, .25, coat, 2, 8), ball(.125, 0, h + .78, lean * .62 + .02, skin, 2, 9, .9, 1.12, 1), ball(.135, 0, h + .82, lean * .62 - .02, c, 2, 8, .92, .95, 1)); return turn(L, x, z, ry, y, s);
}
/** a street lamp; its light falls at the foot */
export const lamp = (x, z, h = 4.4, c = '#2c2e38', on = '#ffc66e', y = 0) => [cyl(.20, .14, .5, x, y, z, c, 4, 8), cyl(.07, .05, h, x, y, z, c, 4, 7), cyl(.10, .26, .16, x, y + h, z, c, 4, 8), ball(.21, x, y + h + .32, z, on, on === '#3a3a44' ? 2 : 7, 8), cone(.30, .26, x, y + h + .46, z, c, 4, 8)];
/** a car, its nose to +z */
export function car(c = '#7c4a4a', roof = c) {
  const D = '#26242e', L = '#c9c4d2', g = [box(1.75, .55, 4.1, 0, .62, 0, c, 2), box(1.6, .16, 4.2, 0, .40, 0, D, 2), box(1.5, .55, 2.1, 0, 1.14, -.25, D, 2), box(1.46, .12, 1.9, 0, 1.44, -.25, roof, 2)]; for (const s of [-1, 1]) { for (const z of [-1.3, 1.3]) g.push(bit(new THREE.CylinderGeometry(.35, .35, .24, 12).rotateZ(Math.PI / 2), D, 2, s * .80, .35, z), bit(new THREE.CylinderGeometry(.17, .17, .26, 8).rotateZ(Math.PI / 2), L, 2, s * .81, .35, z)); g.push(box(.34, .20, .08, s * .60, .70, 2.06, '#f4ecd0', 2), box(.30, .16, .08, s * .62, .70, -2.06, '#b0303a', 2)); for (const z of [-1.25, .75]) g.push(box(.07, .52, .08, s * .73, 1.14, z, roof, 2, 0, 0, z > 0 ? -.35 : .25)); } g.push(box(1.1, .16, .06, 0, .66, 2.07, L, 2), box(1.7, .12, .10, 0, .46, 2.1, L, 2)); return g;
}
