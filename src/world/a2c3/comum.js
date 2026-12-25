// O que os cenários do Ato II (2.4 e 2.5) têm em comum: o mar, a folhagem recortada das fotos, chuva, rochas e velas.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
import { box, bit, cyl, ball, cone, bar, tube, pools, beam, turn, M4 } from '../kit.js';
import { sky, ridge, roof, tinge, Room } from '../ato1b/comum.js'; import { flames, candle } from '../norte-sol/comum.js';
import { prep, lights, celTree, G, NOISE, LIT_ADD } from '../../render/cel.js'; import { CARD } from '../../render/tex.js'; import { V, rng, clamp, damp, lerp, TAU } from '../../core/math.js';
export { THREE, mergeGeometries, Stage, LOOK, motes, floor, darkSky, box, bit, cyl, ball, cone, bar, tube, pools, beam, turn, M4, sky, ridge, roof, tinge, Room, flames, candle, prep, lights, G, NOISE, LIT_ADD, V, rng, clamp, damp, lerp, TAU };

/** o mar: ondas de verdade no vértice, escuro no fundo, o céu refletido de raspão e espuma nas cristas. y: nível; amp: altura das ondas; hole(x, z): onde a água não sobe (casco, cais) */
export function sea(scene, { y = -1.6, amp = .35, deep = [.012, .045, .055], shallow = [.05, .16, .16], horizon = [.35, .42, .48], foam = .5, size = 420, n = 210, calm = [0, 0, 0, 0] } = {}) {
  const C = a => ({ value: new THREE.Color(...a) });
  const u = { uTime: G.uTime, deep: C(deep), shallow: C(shallow), horizon: C(horizon), amp: { value: amp }, foam: { value: foam }, calm: { value: new THREE.Vector4(...calm) }, flash: { value: 0 } };
  const geo = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2);
  // a malha é fina perto do meio e aberta longe
  { const p = geo.attributes.position, h = size / 2; for (let i = 0; i < p.count; i++) for (const k of ['X', 'Z']) { const v = p['get' + k](i) / h; p['set' + k](i, Math.sign(v) * Math.pow(Math.abs(v), 1.7) * h); } }
  const WAVE = `uniform float uTime,amp;uniform vec4 calm;
    float wave(vec2 p){float t=uTime;return sin(p.x*.31+p.y*.12+t*1.25)*.46+sin(p.y*.47-p.x*.09+t*1.7)*.30+sin((p.x+p.y)*.93+t*2.4)*.14+sin((p.x*1.7-p.y*2.1)+t*3.1)*.07;}
    float still(vec2 p){vec2 q=max(abs(p-calm.xy)-calm.zw,0.);return calm.z>0.?mix(.12,1.,smoothstep(0.,9.,length(q))):1.;}`;
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: `varying vec3 w;varying float h;${WAVE}void main(){vec4 q=modelMatrix*vec4(position,1.);h=wave(q.xz)*still(q.xz);q.y+=h*amp;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `varying vec3 w;varying float h;uniform vec3 deep,shallow,horizon;uniform float foam,flash;${WAVE}${NOISE}
    void main(){vec2 p=w.xz;float e=.35,a=amp*still(p);
      vec2 r=vec2(vn(p*1.6+uTime*.9)-vn(p*1.6-uTime*.7),vn(p*1.9-uTime*.8+5.)-vn(p*1.9+uTime*.6+5.));
      vec3 N=normalize(vec3(-(wave(p+vec2(e,0.))-wave(p-vec2(e,0.)))*a/(2.*e)-r.x*.22,1.,-(wave(p+vec2(0.,e))-wave(p-vec2(0.,e)))*a/(2.*e)-r.y*.22));
      vec3 v=normalize(cameraPosition-w);float f=.02+.98*pow(1.-clamp(dot(N,v),0.,1.),5.);
      vec3 col=mix(deep,shallow,clamp(h*.6+.45,0.,1.));col=mix(col,horizon*1.05,clamp(f,0.,.85));
      float c=smoothstep(.45,.85,h+(fbm(p*.9+uTime*.25)-.5)*.9)*smoothstep(.38,.62,fbm(p*2.3-uTime*.4));
      col=mix(col,vec3(.55,.62,.64)*(.7+.3*horizon),c*foam);
      col+=flash*vec3(.3,.36,.5)*(.25+f);
      col=mix(col,horizon,smoothstep(45.,190.,length(w-cameraPosition)));gl_FragColor=vec4(col,1.);}` }));
  m.position.y = y; m.frustumCulled = false; scene.add(m); return u;
}

/** chuva em riscos, em volta de quem olha */
export function rain(scene, { n = 1400, wind = [3.5, 1], len = .7, alpha = .32 } = {}) {
  const R = rng(91), p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const q = [R(), R(), R()]; p.set([...q, ...q], i * 6); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const o = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: alpha } },
    vertexShader: `attribute float e;uniform float uTime;varying float a;void main(){vec3 b=vec3(34.,18.,34.),v=vec3(${wind[0].toFixed(2)},-17.,${wind[1].toFixed(2)});
      vec3 q=position*b+v*uTime;q.y=mod(q.y,b.y);q.xz=cameraPosition.xz+mod(q.xz-cameraPosition.xz+b.xz*.5,b.xz)-b.xz*.5;q+=normalize(v)*e*${len.toFixed(2)};a=e;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: 'uniform float k;varying float a;void main(){gl_FragColor=vec4(.62,.70,.80,k*(.35+.65*a));}' }));
  o.frustumCulled = false; o.renderOrder = 6; scene.add(o); return o;
}

/** uma pedra grande de faces quebradas, achatada por baixo */
export function boulder(x, y, z, sx, sy, sz, seed, c = '#565359', m = 24) {
  const R = rng(seed), g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, o = [R() * 9, R() * 9, R() * 9], v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const k = 1 + .30 * Math.sin(v.x * 2.3 + o[0]) * Math.sin(v.y * 2.7 + o[1]) * Math.sin(v.z * 2.1 + o[2]) + .14 * Math.sin(v.x * 5 + o[1]) * Math.sin(v.y * 6 + o[2]) * Math.sin(v.z * 5.5 + o[0]) + .06 * Math.sin(v.x * 12) * Math.sin(v.z * 11 + v.y * 9); v.multiplyScalar(k); p.setXYZ(i, v.x * sx, Math.max(v.y, -.35) * sy, v.z * sz); }
  g.translate(x, y, z); g.computeVertexNormals(); return prep(g, c, m);
}

/** folhagem das fotos: acumula troncos (casca) e cartões de folhas; done() dá uma malha só */
export function foliage() {
  const P = [], N = [], K = [], M = [], U = [], BARE = [-1, -1], C = new THREE.Color();
  const tri = (pts, n, c, m, uv) => pts.forEach((p, i) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); K.push(c.r, c.g, c.b); M.push(m); U.push(...uv[i]); });
  /** um quadrado de folhas: centro e dois meios lados */
  const card = (p, x, y, n, tint, region = 'green') => { const r = CARD[region], q = [p.clone().sub(x).sub(y), p.clone().add(x).sub(y), p.clone().add(x).add(y), p.clone().sub(x).add(y)], u = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]; C.set(tint); for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) tri([q[i], q[j], q[k]], n, C, 23, [u[i], u[j], u[k]]); };
  /** tronco ou cipó de a até b */
  const limb = (a, b, r0, r1, c = '#5a4a3c', sides = 6) => { const d = b.clone().sub(a).normalize(), x = V(d.y, -d.x, 0); if (x.lengthSq() < .01) x.set(0, -d.z, d.y); x.normalize(); const z = d.clone().cross(x); C.set(c); const ring = (q, r, i) => { const t = i / sides * TAU, n = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(z, Math.sin(t)); return [q.clone().addScaledVector(n, r), n]; }; for (let i = 0; i < sides; i++) { const [p, n] = ring(a, r0, i), [q, o] = ring(a, r0, i + 1), [s, u] = ring(b, r1, i), [t, v] = ring(b, r1, i + 1); tri([p, q, s], n.clone().add(o).normalize(), C, 22, [BARE, BARE, BARE]); tri([q, t, s], o.clone().add(u).normalize(), C, 22, [BARE, BARE, BARE]); } };
  const dir = R => V(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize();
  /** um tufo redondo de folhas */
  const clump = (c, r, R, { n = 26, tint = '#b8ccb0', size = r * .42, region = 'green' } = {}) => { const base = new THREE.Color(tint); for (let i = 0; i < n; i++) { const v = dir(R).multiplyScalar(r * (.35 + R() * .75)); v.y *= .65; const p = c.clone().add(v), s = size * (.75 + R() * .5), x = dir(R).multiplyScalar(s), y = x.clone().cross(dir(R)).normalize().multiplyScalar(s); card(p, x, y, v.clone().add(V(0, r * .5, 0)).normalize(), base.clone().multiplyScalar(clamp(.7 + v.y / r * .5 + (R() - .5) * .2, .3, 1.2)), region); } };
  /** árvore de mata: tronco torto, galhos e copa fechada */
  const tree = (x, z, h, R, { y = 0, tint = '#9db89a', trunk = '#4a3c30', far = false } = {}) => {
    const a = V(x, y - .3, z), mid = V(x + (R() - .5) * h * .16, y + h * .5, z + (R() - .5) * h * .16), top = V(x + (R() - .5) * h * .22, y + h * .86, z + (R() - .5) * h * .22);
    limb(a, mid, h * .045, h * .03, trunk, far ? 4 : 7); limb(mid, top, h * .03, h * .012, trunk, far ? 3 : 5);
    for (let i = 0; i < (far ? 3 : 6); i++) { const e = top.clone().add(V((R() - .5) * h * .55, (R() - .35) * h * .28, (R() - .5) * h * .55)); if (!far) limb(mid.clone().lerp(top, R() * .8), e, h * .013, h * .004, trunk, 4); clump(e, h * .17, R, { n: far ? 9 : 24, size: h * (far ? .11 : .075), tint }); }
  };
  /** palmeira: estipe curvo e palmas caídas */
  const palm = (x, z, h, R, { y = 0, tint = '#86a874', lean = null } = {}) => {
    const l = lean ?? R() * TAU, pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(V(x + Math.sin(l) * t * t * h * .34, y - .2 + t * h, z + Math.cos(l) * t * t * h * .34)); }
    for (let i = 0; i < 6; i++) limb(pts[i], pts[i + 1], .22 - i * .018, .20 - i * .018, i % 2 ? '#6a5844' : '#5a4a3a', 7);
    const top = pts[6], r = CARD.pine;
    for (let j = 0; j < 11; j++) { const a = j / 11 * TAU + R() * .4, L = h * (.34 + R() * .14), d = V(Math.sin(a), 0, Math.cos(a)), side = V(d.z, 0, -d.x), lift = .25 + R() * .5, base = new THREE.Color(tint).multiplyScalar(.75 + R() * .4);
      const at = (s, w) => top.clone().addScaledVector(d, L * s).addScaledVector(side, w * L * .24 * Math.sin(Math.PI * (s * .85 + .1))).add(V(0, L * (lift * s - .85 * s * s) - Math.abs(w) * L * .07, 0));
      const uv = (s, w) => [lerp(r[0], r[2], s), lerp(r[1], r[3], (w + 1) / 2)];
      for (let q = 0; q < 5; q++) for (const w of [-1, 1]) { const s0 = q / 5, s1 = (q + 1) / 5, A = at(s0, 0), B = at(s1, 0), E = at(s1, w), F = at(s0, w), n = V(0, 1, 0).addScaledVector(d, s0 * .7).addScaledVector(side, w * .3).normalize(); tri([A, B, E], n, base, 23, [uv(s0, 0), uv(s1, 0), uv(s1, w)]); tri([A, E, F], n, base, 23, [uv(s0, 0), uv(s1, w), uv(s0, w)]); } }
    for (let i = 0; i < 4; i++) clump(top.clone().add(V((R() - .5) * .4, -.25, (R() - .5) * .4)), .35, R, { n: 4, tint: '#8a7a40', size: .2 });
  };
  /** um tufo de capim alto */
  const tuft = (x, z, s, R, { y = 0, tint = '#b0c090' } = {}) => { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + R(), sx = V(Math.cos(a) * s * .5, 0, Math.sin(a) * s * .5); card(V(x, y + s * .45, z), sx, V(0, s * .5, 0), V(-sx.z, s * .8, sx.x).normalize(), new THREE.Color(tint).multiplyScalar(.7 + R() * .4), 'tuft'); } };
  const done = (scene, sh = true) => { const g = new THREE.BufferGeometry(), a = (n, v, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, s)); a('position', P, 3); a('normal', N, 3); a('aSN', N, 3); a('aColor', K, 3); a('aMat', M, 1); a('uv', U, 2); const m = new THREE.Mesh(g, celTree(false)); if (sh) m.layers.enable(1); m.frustumCulled = false; scene.add(m); return m; };
  return { card, limb, clump, tree, palm, tuft, done };
}

/** pipa de tábuas com aros */
export const barrel = (x, y, z, r = .42, h = .95, wood = '#5a4232') => [cyl(r * .84, r, h / 2, x, y, z, wood, 1, 14), cyl(r, r * .84, h / 2, x, y + h / 2, z, wood, 1, 14), ...[.1, .34, .66, .9].map(k => cyl(r * (k > .2 && k < .8 ? 1.02 : .93), r * (k > .2 && k < .8 ? 1.02 : .93), .05, x, y + h * k, z, '#26252a', 4, 14)), cyl(r * .78, r * .78, .02, x, y + h - .005, z, '#3f2e24', 1, 14)];
/** caixote de ripas */
export const crate = (x, y, z, s, ry = 0, wood = '#6a5038') => { const g = [box(s, s, s, 0, s / 2, 0, wood, 1)]; for (const k of [-1, 1]) for (const j of [-1, 1]) g.push(box(.08, s * 1.02, .08, k * s / 2, s / 2, j * s / 2, '#4a382a', 1)); for (const h of [.06, s - .06]) { g.push(box(s * 1.04, .09, .05, 0, h, s / 2, '#4a382a', 1), box(s * 1.04, .09, .05, 0, h, -s / 2, '#4a382a', 1), box(.05, .09, s * 1.04, s / 2, h, 0, '#4a382a', 1), box(.05, .09, s * 1.04, -s / 2, h, 0, '#4a382a', 1)); } for (const k of [-1, 1]) g.push(box(.08, s * 1.3, .04, 0, s / 2, k * (s / 2 + .01), '#54402e', 1, 0, .78)); return turn(g, x, z, ry, y); };
/** um rolo de corda no chão */
export const coil = (x, y, z, r = .4) => [0, 1, 2, 3].map(i => bit(new THREE.TorusGeometry(r - i * .05, .045, 6, 20).rotateX(Math.PI / 2), '#8a7658', 5, x, y + .05 + i * .075, z, i * .7));
/** uma corda ou cabo frouxo de a até b */
export const rope = (a, b, sag = .3, r = .025, c = '#5a4c3c', n = 8) => { const g = []; let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = a.clone().lerp(b, t); q.y -= Math.sin(Math.PI * t) * sag; g.push(bar(p, q, r, r, c, 5, 4)); p = q; } return g; };
/** uma vela de navio presa em cima (w) e embaixo (w2), enfunada para +z; torn: rasgos na barra */
export function sail(x, y, z, w, h, { w2 = w * 1.12, belly = w * .22, c = '#7c201c', torn = 0, seed = 3, ry = 0 } = {}) {
  const R = rng(seed), nx = 14, ny = 10, cut = Array.from({ length: nx + 1 }, () => R() * torn), P = [], at = (i, j) => { const u = i / nx - .5, t = j / ny, ww = lerp(w, w2, t), k = j === ny ? 1 - cut[i] : 1; return [u * ww, -h * t * k + Math.sin(u * 9 + seed) * .03 * w * t * .2, belly * Math.sin(Math.PI * Math.min(.94, t * .92 + .04)) * (1 - 3.2 * u * u * .8) + Math.sin(u * 31 + t * 5) * .025]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = at(i, j), b = at(i + 1, j), cc = at(i, j + 1), d = at(i + 1, j + 1); P.push(...a, ...cc, ...b, ...b, ...cc, ...d, ...a, ...b, ...cc, ...b, ...d, ...cc); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.applyMatrix4(M4(x, y, z, ry));
  const out = prep(g, c, 5), col = out.attributes.aColor, p = out.attributes.position, base = new THREE.Color(c);
  for (let i = 0; i < col.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 4.1) * Math.sin(p.getY(i) * 2.3 + seed) - .12 * (Math.abs(Math.sin(p.getY(i) * 2.6)) > .96 ? 1 : 0); col.setXYZ(i, base.r * k, base.g * k, base.b * k); }
  return out;
}

/** luz no chão sem borda: [x, z, raio, [r, g, b]] */
export function glow(list, y = .014) {
  const L = list.map(([x, z, r, c]) => { const g = new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2).translate(x, y, z); g.setAttribute('c', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3)); return g; });
  const o = new THREE.Mesh(mergeGeometries(L), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, vertexShader: 'attribute vec3 c;varying vec2 v;varying vec3 q;void main(){q=c;v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;varying vec3 q;${NOISE}void main(){float r=length(v)*2.+(vn(v*9.)-.5)*.08;float a=max(0.,1.-r);gl_FragColor=vec4(q*a*a*(3.-2.*a)*.85,1.);}` })); o.renderOrder = 2; o.frustumCulled = false; return o;
}
