// O que os cenários do 2.6 (C13 a C15) têm em comum: chuva, rocha, correntes, janelas e o chão.
import * as THREE from 'three';
import { bit, box, cyl } from '../kit.js'; import { prep, G, LIT_ADD } from '../../render/cel.js'; import { V, rng, TAU } from '../../core/math.js';

/** chuva forte em volta de quem olha. k.value: força */
export function rain(scene, { n = 2600, color = [.46, .54, .68], alpha = .5, wind = [.18, .08], seed = 3 } = {}) {
  const R = rng(seed), P = [], A = [], I = [];
  for (let i = 0; i < n; i++) { const a = [R(), R(), R(), R()]; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x, y, 0); A.push(...a); } const b = i * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
  const u = { uTime: G.uTime, k: { value: alpha }, c: { value: new THREE.Color(...color) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, side: THREE.DoubleSide, uniforms: u,
    vertexShader: `attribute vec4 a;uniform float uTime;varying vec2 v;varying float f;void main(){v=position.xy;vec3 B=vec3(30.,18.,30.),q=a.xyz*B;vec3 d=normalize(vec3(${wind[0].toFixed(2)},-1.,${wind[1].toFixed(2)}));q+=d*uTime*(24.+a.w*10.);vec3 c=cameraPosition;q=mod(q-c+B*.5,B)-B*.5+c;vec3 s=normalize(cross(d,q-c));float D=length(q-c);vec3 p=q+s*position.x*(.005+D*.001)-d*position.y*(.6+a.w*.6);f=smoothstep(1.2,3.5,D)*(1.-smoothstep(11.,17.,D))*step(0.,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: 'varying vec2 v;varying float f;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c*(1.-abs(v.x))*sin(v.y*3.1416)*f*k,1.);}' }));
  m.frustumCulled = false; m.renderOrder = 16; scene.add(m); return u;
}

/** os pingos batendo no chão: um lençol de anéis que abrem, só dentro do raio r */
export function splashes(scene, r = 26, y = .03) {
  const u = { uTime: G.uTime, k: { value: 1 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2).translate(0, y, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: u,
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float uTime,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){float D=length(w-cameraPosition),a=0.;for(int i=0;i<2;i++){vec2 q=w.xz*(1.1+float(i)*.6)+float(i)*7.,c=floor(q);float t=fract(uTime*1.7+h(c));vec2 o=(vec2(h(c+3.1),h(c+9.4))-.5)*.35;a+=smoothstep(.045,0.,abs(length(fract(q)-.5-o)-t*.30))*(1.-t)*step(.4,h(c+floor(uTime*1.7+h(c))));}
      gl_FragColor=vec4(vec3(.30,.36,.48)*a*.4*k*smoothstep(24.,5.,D),1.);}` }));
  m.renderOrder = 2; m.frustumCulled = false; scene.add(m); return u;
}

/** rocha de faces quebradas: raios sx, sy, sz em volta de (x, y, z) */
export function boulder(seed, x, y, z, sx, sy, sz, c, m = 2, detail = 1) {
  const R = rng(seed), g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, moved = {};
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(), s = moved[k] ??= .72 + R() * .56; p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); }
  g.computeVertexNormals(); return bit(g, c, m, x, y, z, R() * TAU, 0, 0, sx, sy, sz);
}

/** corrente de a até b: elos alternados. r: tamanho do elo */
export function chain(a, b, r, c = '#2a2830') {
  const d = b.clone().sub(a), l = d.length(), n = Math.max(1, Math.round(l / (r * 2.4))), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), g = [];
  for (let i = 0; i < n; i++) { const t = new THREE.TorusGeometry(r, r * .26, 5, 10).scale(1, 1.55, 1).rotateY(i % 2 ? Math.PI / 2 : 0); t.applyQuaternion(q); const at = a.clone().lerp(b, (i + .5) / n); g.push(bit(t, c, 2, at.x, at.y, at.z)); }
  return g;
}

/** janela de guilhotina voltada para +z: moldura, travessas, vidro escuro ou tábuas. lit: cor do vidro aceso */
export function sash(x, y, z, w, h, { frame = '#8d877c', glass = '#10141c', board = 0, lit = null, arch = false, R = null } = {}) {
  const g = [box(w, h, .08, x, y, z, lit || glass, lit ? 7 : 2)];
  g.push(box(w + .2, .14, .2, x, y - h / 2 - .06, z + .06, frame, 2), box(w + .2, .14, .18, x, y + h / 2 + .06, z + .05, frame, 2));
  for (const e of [-1, 1]) g.push(box(.1, h, .14, x + e * (w / 2 + .03), y, z + .04, frame, 2));
  g.push(box(.05, h, .1, x, y, z + .05, frame, 2), box(w, .07, .1, x, y, z + .05, frame, 2), box(w, .04, .1, x, y + h * .25, z + .05, frame, 2), box(w, .04, .1, x, y - h * .25, z + .05, frame, 2));
  if (arch) { const t = new THREE.TorusGeometry(w / 2 + .1, .1, 6, 10, Math.PI).scale(1, .5, 1); g.push(bit(t, frame, 2, x, y + h / 2 + .1, z + .06)); }
  if (board) for (let i = 0; i < board; i++) { const k = R ? R() : .5; g.push(box(w * 1.15, .2, .06, x, y - h * .4 + (i + k * .6) * h * .8 / board, z + .14 + i * .004, i % 2 ? '#5a4a3c' : '#4c4038', 0, 0, (k - .5) * .5)); }
  return g;
}

/** um disco de chão liso */
export const ground = (r, c, m = 2, y = 0, n = 64) => prep(new THREE.CircleGeometry(r, n).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0), c, m);
/** um anel chato */
export const band = (r0, r1, c, m = 2, y = .01, n = 64) => prep(new THREE.RingGeometry(r0, r1, n).toNonIndexed().rotateX(-Math.PI / 2).translate(0, y, 0), c, m);
/** coluna com base e capitel */
export const column = (x, z, h, r, c, m = 0, y = 0) => [cyl(r * 1.35, r * 1.2, r * .9, x, y, z, c, m, 10), cyl(r, r * .86, h - r * 1.8, x, y + r * .9, z, c, m, 10), cyl(r * .9, r * 1.3, r * .9, x, y + h - r * .9, z, c, m, 10)];
