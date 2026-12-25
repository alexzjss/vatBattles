// C03. A travessia: o rio que some na mata densa, doze pedras chatas onde se luta e, ao norte, o poço fundo de onde o Guardião se ergue.
// Na outra margem, a estrada. Dia fechado sob as copas.
import { THREE, mergeGeometries, LOOK, motes, floor, box, bit, tube, rock, prep, G, NOISE, V, rng, clamp, TAU, sky, ridge, tinge } from '../ato1b/comum.js';
import { celTree } from '../../render/cel.js'; import { pineS, bushS } from '../wild/trees.js'; import { Ringue, mist, trunk } from './comum.js';

const STONE = ['#6c6e66', '#767468', '#62665e', '#7e7a6c'], MOSS = ['#3c5230', '#4a6034', '#2e4428'];
const SOUTH = 15.5, NORTH = -31, LEVEL = -.28;
/** o poço do Guardião */
const POCO = V(0, 0, -19);

/** as doze pedras: células em volta de um ponto cada, dentro de um disco */
function cells(R) {
  const sites = [[0, 0]]; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .5; sites.push([Math.sin(a) * 4.6, Math.cos(a) * 4.6]); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .15; sites.push([Math.sin(a) * 9, Math.cos(a) * 9]); }
  for (const s of sites) { s[0] += (R() - .5) * .9; s[1] += (R() - .5) * .9; }
  return sites.map(([x, z]) => {
    let poly = Array.from({ length: 56 }, (_, i) => { const a = i / 56 * TAU, r = 11.6 + Math.sin(a * 5) * .35 + Math.sin(a * 13) * .18; return [Math.sin(a) * r, Math.cos(a) * r]; });
    for (const [u, w] of sites) { if (u === x && w === z) continue; const nx = u - x, nz = w - z, l = Math.hypot(nx, nz), lim = l / 2 - .2, side = p => ((p[0] - x) * nx + (p[1] - z) * nz) / l - lim, out = [];
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], fa = side(a), fb = side(b); if (fa <= 0) out.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } poly = out; }
    // os cantos gastos
    return poly.flatMap((a, i) => { const b = poly[(i + 1) % poly.length], p = poly[(i + poly.length - 1) % poly.length], cut = q => { const d = Math.hypot(q[0] - a[0], q[1] - a[1]), t = Math.min(.45, .55 / (d || 1)); return [a[0] + (q[0] - a[0]) * t, a[1] + (q[1] - a[1]) * t]; }; return [cut(p), cut(b)]; });
  });
}
const hash = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t; };
/** uma pedra: o topo chato em y=0 e o corpo que entra na água */
function slab(poly, color, R) {
  const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]), ring = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .7)); for (let k = 0; k < n; k++) { const t = k / n, j = .985 + R() * .022, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; ring.push([c[0] + (x - c[0]) * j, c[1] + (z - c[1]) * j]); } }
  const P = [], at = (p, k, y) => [c[0] + (p[0] - c[0]) * k, y, c[1] + (p[1] - c[1]) * k], wob = ring.map(() => R());
  for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length, p = ring[i], q = ring[j];
    for (let r = 0; r < 5; r++) { const k0 = r / 5 * .96, k1 = (r + 1) / 5 * .96; if (!r) P.push(c[0], 0, c[1], ...at(p, k1, 0), ...at(q, k1, 0)); else P.push(...at(p, k0, 0), ...at(p, k1, 0), ...at(q, k0, 0), ...at(q, k0, 0), ...at(p, k1, 0), ...at(q, k1, 0)); }
    const L = [[.96, 0, .96, 0], [1, -.09, 1, -.09], [1.02, -.55, 1.02, -.55], [.9, -1.7, .9, -1.7]];
    for (let s = 0; s < 3; s++) { const [k0, y0] = L[s], [k1, y1] = L[s + 1], w = s ? .035 : 0, a0 = at(p, k0 + (s ? wob[i] * w : 0), y0), a1 = at(p, k1 + wob[i] * w, y1), b0 = at(q, k0 + (s ? wob[j] * w : 0), y0), b1 = at(q, k1 + wob[j] * w, y1); P.push(...a0, ...a1, ...b0, ...b0, ...a1, ...b1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); prep(g, color, 24);
  // manchas de umidade no topo e musgo só para as beiradas de fora
  const base = new THREE.Color(color), moss = new THREE.Color('#47562f'), wet = new THREE.Color('#4a524c'), k = new THREE.Color(), a = g.attributes.aColor, q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), n = vnoise(x * .55, z * .55) * .65 + vnoise(x * 1.6 + 9, z * 1.6) * .35; const edge = Math.hypot(x, z) / 11.6; k.copy(base).lerp(wet, clamp((n - .45) * 2.2)).lerp(moss, clamp((edge - .72) * 2.2 + (.45 - n))); a.setXYZ(i, k.r, k.g, k.b); }
  return g;
}

/** a água: corre no sentido de x, escura, com o céu verde das copas em cima e espuma nas pedras */
function river(scene, stones) {
  const g = new THREE.PlaneGeometry(260, SOUTH - NORTH + 2).rotateX(-Math.PI / 2).translate(0, LEVEL, (SOUTH + NORTH) / 2);
  const u = { uTime: G.uTime, uFogCol: G.uFogCol, churn: { value: 0 }, stone: { value: stones.map(p => new THREE.Vector3(...p)) }, pool: { value: new THREE.Vector2(POCO.x, POCO.z) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u,
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float uTime,churn;uniform vec3 uFogCol,stone[${stones.length}];uniform vec2 pool;${NOISE}
    float h(vec2 p){return vn(vec2(p.x*.55-uTime*1.1,p.y*1.3))*.6+vn(vec2(p.x*1.6-uTime*2.3,p.y*2.9+5.))*.3+vn(p*6.-vec2(uTime*3.,0.))*.1;}
    void main(){vec2 p=w.xz;float e=.12,c=h(p);vec3 n=normalize(vec3((c-h(p+vec2(e,0.)))*1.3,1.,(c-h(p+vec2(0.,e)))*1.3));
      vec3 v=normalize(cameraPosition-w);vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),4.);
      float leaf=vn(r.xz/(abs(r.y)+.25)*3.+7.);vec3 sk=mix(vec3(.035,.075,.05),vec3(.38,.50,.46),smoothstep(.35,.8,leaf)*smoothstep(.05,.5,r.y));
      float dp=length(p-pool);vec3 deep=mix(vec3(.022,.075,.062),vec3(.006,.022,.030),smoothstep(9.,3.,dp));
      vec3 col=mix(deep,sk,clamp(.06+f*.9,0.,1.));col+=vec3(.10,.15,.13)*smoothstep(.66,.80,c)*.5;
      float d=99.;for(int i=0;i<${stones.length};i++){vec2 q=p-stone[i].xy;d=min(d,length(q)-stone[i].z);}
      float foam=smoothstep(.75,.0,d+(vn(p*3.-vec2(uTime*2.2,0.))-.5)*.9);
      foam=max(foam,smoothstep(.60,.75,vn(vec2(p.x*.7-uTime*2.,p.y*4.)))*smoothstep(3.,.3,d)*.5);
      foam=max(foam,smoothstep(1.2,.0,min(p.y-(${NORTH.toFixed(1)}),${SOUTH.toFixed(1)}-p.y)+(vn(p*2.+uTime)-.5))*.6);
      if(churn>0.){float a=atan(p.x-pool.x,p.y-pool.y);float ring=smoothstep(.7,.95,sin(dp*2.6-uTime*5.+vn(vec2(a*4.,uTime))*2.));float boil=smoothstep(.45,.75,vn(p*2.2+vec2(sin(uTime*2.),uTime*3.)));
        foam=max(foam,churn*smoothstep(10.,3.,dp)*max(ring,boil*smoothstep(7.,2.,dp)));}
      col=mix(col,vec3(.42,.53,.50),foam*.62);
      col=mix(col,uFogCol*.75,smoothstep(28.,100.,length(w-cameraPosition)));gl_FragColor=vec4(col,1.);}` }));
  m.frustumCulled = false; scene.add(m); return u;
}

export class TravessiaRio extends Ringue {
  get looks() { return [LOOK([.84, .92, .80], [.30, .40, .42], [.14, .21, .26], [.9, 1.15, .95], [.17, .28, .24])]; }
  get dust() { return '#aab8a8'; }
  build(scene) {
    this.begin(scene, 11); const add = this.add, R = rng(303), g = [], near = [], far = [];
    this.guardiao = { pos: POCO.clone().setY(LEVEL), altura: 9, fundo: -9.5 };
    const polys = cells(R);
    add(polys.map((p, i) => slab(p, STONE[i % 4], R)));
    const discs = polys.map(p => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return [c[0], c[1], p.reduce((a, q) => a + Math.hypot(q[0] - c[0], q[1] - c[1]), 0) / p.length * .96]; });
    // limo nas beiradas de fora e miudezas no topo, rentes
    for (const p of polys) for (let k = 0; k < 26; k++) { const a = p[R() * p.length | 0]; if (Math.hypot(...a) < 10.6 && R() < .7) continue; g.push(bit(new THREE.SphereGeometry(.08 + R() * .13, 6, 3), '#2c3a20', 2, a[0] * (.97 + R() * .02), -.04, a[1] * (.97 + R() * .02), R() * 6, 0, 0, 1, .22, 1)); }
    const rocks = [rock(11), rock(12), rock(13)], put = (list, x, y, z, sx, sy, sz, c = STONE[R() * 4 | 0]) => { const q = rocks[R() * 3 | 0].clone().applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * .4, R() * 6, (R() - .5) * .4)), V(sx, sy, sz))); const k = new THREE.Color(c), a = q.attributes.aColor, m = q.attributes.aMat; for (let i = 0; i < a.count; i++) { a.setXYZ(i, k.r, k.g, k.b); m.setX(i, 24); } list.push(q); };
    // pedras soltas no leito, longe do ringue, deixando livre o poço
    for (let i = 0; i < 90; i++) { const x = (R() - .5) * 90, z = NORTH + 2 + R() * (SOUTH - NORTH - 4); if (Math.hypot(x, z) < 13.5 || Math.hypot(x - POCO.x, z - POCO.z) < 7.5) continue; const s = .5 + R() * R() * 1.8; put(far, x, LEVEL - .05, z, s, s * .6, s); }
    // o fundo, para a água ter o que cobrir nas bordas
    add(new THREE.Mesh(prep(new THREE.PlaneGeometry(260, SOUTH - NORTH).rotateX(-Math.PI / 2).toNonIndexed().translate(0, -3, (SOUTH + NORTH) / 2), '#1c2a22', 9), this.mat), false);
    // as duas margens: barranco de terra, musgo e pedras na beira
    for (const [z0, dir] of [[SOUTH, 1], [NORTH, -1]]) {
      add(new THREE.Mesh(prep(new THREE.BoxGeometry(260, 3, 90).toNonIndexed().translate(0, -1.2, z0 + dir * 45.4), '#34402a', 9), this.mat), false);
      for (let i = 0; i < 150; i++) { const x = (R() - .5) * 96, s = .5 + R() * R() * 1.6; if (dir < 0 && Math.abs(x - 2) < 3.2) continue; put(far, x, R() * .2, z0 + dir * (.3 + R() * 1.6), s, s * (.5 + R() * .5), s * .8); if (R() < .5) far.push(bit(new THREE.SphereGeometry(s * .5, 7, 4), MOSS[R() * 3 | 0], 2, x, s * .3, z0 + dir * 1.2, R() * 6, 0, 0, 1, .35, 1)); }
    }
    // a estrada da outra margem, subindo para dentro da mata
    const mid = z => 2 + Math.sin((z - NORTH) * .09) * 4;
    for (let z = NORTH; z > NORTH - 46; z -= .9) g.push(box(4.2 - R() * .5, .06, 1.15, mid(z) + (R() - .5) * .2, .31 + R() * .012, z, '#6e5c44', 9, Math.atan2(mid(z - .9) - mid(z), -.9) + Math.PI));
    for (let i = 0; i < 26; i++) { const x = 2 + (R() - .5) * 5; put(g, x, .1 - i % 3 * .1, NORTH + .8 - R() * 1.4, .9 + R() * .6, .35, .8); }
    // troncos caídos e cobertos de musgo, atravessados sobre o rio longe dali
    for (const [x0, z0, x1, z1, y, r] of [[-31, SOUTH + 2, -22, NORTH - 2, 1.5, .75], [27, SOUTH + 1, 36, NORTH - 1, 2.6, .9]]) { far.push(tube([V(x0, .4, z0), V((x0 + x1) / 2, y, (z0 + z1) / 2), V(x1, .5, z1)], t => r * (1 - t * .35), '#3c3426', 22, 26, 9)); for (let i = 0; i < 44; i++) { const t = R(), q = V(x0, .4, z0).lerp(V(x1, .5, z1), t); far.push(bit(new THREE.SphereGeometry(r * (.4 + R() * .4), 6, 3), MOSS[i % 3], 2, q.x + (R() - .5) * .3, .4 + (y - .4) * Math.sin(Math.PI * t) * .98 + r * .7, q.z, R() * 6, 0, 0, 1, .28, 1)); } }
    // o galho enorme e escuro que pende sobre a margem de cá
    far.push(tube([V(-20, 11, SOUTH + 6), V(-13, 9.2, SOUTH - 2), V(-9, 10.4, SOUTH - 9)], t => .9 * (1 - t * .75), '#241f18', 22, 18, 8));
    // a mata: troncos altos com musgo ao pé, e as copas
    const spots = [], free = (x, z) => z < NORTH - 2.2 && Math.abs(x - mid(z)) > 4.2 || z > SOUTH + 3.5 || (Math.abs(x) > 34 && (z < NORTH - 1 || z > SOUTH + 1));
    for (let i = 0; i < 1500 && spots.length < 330; i++) { const x = (R() - .5) * 140, z = NORTH - 46 + R() * (SOUTH - NORTH + 84); if (!free(x, z) || Math.hypot(x, z) < 19 || spots.some(s => (s[0] - x) ** 2 + (s[1] - z) ** 2 < 9)) continue; spots.push([x, z]); }
    // o rio some: a mata fecha por cima da água nas duas pontas
    for (let i = 0; i < 90; i++) spots.push([(i % 2 ? 1 : -1) * (48 + R() * 26), NORTH + R() * (SOUTH - NORTH), 1]);
    spots.forEach(([x, z, wet], i) => { const d = Math.hypot(x, z), big = R(); if (d < 46 && !wet) far.push(...trunk(x, z, 10 + R() * 9, .28 + big * big * .75, R, { y: .3, c: i % 3 ? '#4a4032' : '#3a3428', roots: d < 30 ? 5 : 0 })); if (d < 32 && !wet) for (let k = 0; k < 4; k++) far.push(bit(new THREE.SphereGeometry(.4 + R() * .6, 7, 4), MOSS[R() * 3 | 0], 2, x + (R() - .5) * 1.8, .32, z + (R() - .5) * 1.8, R() * 6, 0, 0, 1, .35, 1)); });
    add(g); add(far, false);
    const leaves = celTree(false), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = V(0, 1, 0), inst = (geo, list) => { const m = new THREE.InstancedMesh(geo, leaves, list.length); list.forEach(([x, y, z, s], i) => m.setMatrixAt(i, M.compose(V(x, y, z), Q.setFromAxisAngle(U, x * 3.1 + z * 1.7), V(s, s, s)))); m.frustumCulled = false; scene.add(m); return m; };
    const canopy = [0, 1, 2].map(() => []); spots.forEach(([x, z, wet], i) => { if (wet || Math.hypot(x, z) > 25) canopy[i % 3].push([x + 1.4, wet ? -1 : 1.5 + R() * 3, z - 1, .9 + R() * .7]); else canopy[(i + 2) % 3].push([x - 1.2, 6 + R() * 5, z + .8, .7 + R() * .6]); if (!wet) canopy[(i + 1) % 3].push([x + (R() - .5) * 3, -1.5 + R() * 2, z - 2.5, .8 + R() * .8]); });
    const dim = (geo, c) => { const k = new THREE.Color(c), a = geo.attributes.aColor, uv = geo.attributes.uv; for (let i = 0; i < a.count; i++) if (uv.getX(i) >= 0) a.setXYZ(i, a.getX(i) * k.r, a.getY(i) * k.g, a.getZ(i) * k.b); return geo; };
    canopy.forEach((list, k) => inst(dim(pineS(71 + k, true), '#425c40'), list));
    const bushes = []; for (let i = 0; i < 700; i++) { const x = (R() - .5) * 110, z = R() < .5 ? SOUTH + 1.6 + R() * 22 : NORTH - 1.4 - R() * 26; if (Math.abs(x - mid(z)) < 3.4 && z < NORTH) continue; bushes.push([x, .25, z, .7 + R() * 1.3]); }
    inst(dim(bushS(5, '#8fb08a', 'green'), '#566c50'), bushes);
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 84, w: 30, base: -2, h: 30, seed: 61, color: () => '#203528' }), ridge({ r: 118, w: 40, base: -2, h: 48, seed: 23, color: () => '#35503f' })]), this.mat), false);
    this.water = river(scene, discs);
    const fog = []; for (let i = 0; i < 46; i++) fog.push([(R() - .5) * 80, .5 + R() * .8, NORTH + 3 - R() * 16, 7 + R() * 9]); for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 16 + R() * 20; fog.push([Math.sin(a) * d, .2, Math.cos(a) * d * .7, 4 + R() * 6]); }
    mist(scene, fog, '#7c968a', .2);
    sky(scene, { top: [.16, .26, .24], low: [.34, .48, .42], cloud: [.52, .64, .56], shade: [.14, .24, .22], cover: .85 });
    // os ventos fortes da travessia: folhas que passam deitadas
    motes(scene, { n: 110, box: [30, 7, 30], color: '#8a9a50', size: .09, vel: [7.5, -.3, .8], sway: 1.2, add: false, leaf: true, alpha: .8 });
    motes(scene, { n: 120, box: [26, 5, 26], color: '#c8dcc8', size: .024, vel: [3, -.1, .2], sway: .6, alpha: .4 });
  }
  /** a água ferve no poço (0 parada, 1 o Guardião subindo) */
  agua(k) { this.water.churn.value = clamp(k); }
  entered(n, instant) { if (this.water) this.agua(0); }
}
