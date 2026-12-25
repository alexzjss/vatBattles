// C03, a caverna das memórias: o grupo cai pelo rombo no teto e a água amortece a queda. Um laje de pedra para lutar, o lago
// fundo ao norte (grande o bastante para a besta da flauta se erguer dali) e um cristal para cada memória: azul, preto, vermelho,
// dourado, roxo e verde. Flores pálidas entre as pedras (o cheiro da narração).
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, darkSky, box, bit, cyl, ball, cone, bar, pools, beam, prep, G, NOISE, V, rng, clamp, TAU, boulder, glow, membro } from './comum.js';

/** o raio da laje, a beira do lago (z) e onde a besta se ergue */
export const LAJE = 11.6, BEIRA = -9.4, BESTA = [0, -2.6, -24];
/** os seis cristais: cor da pedra, da luz, e onde fica */
export const MEMORIAS = [
  { nome: 'azul', c: '#4a7ad8', l: [.02, .05, .14], at: [-12.6, -2.5] },
  { nome: 'preto', c: '#1a1620', l: [.04, .02, .07], at: [-10.4, 8.4] },
  { nome: 'vermelho', c: '#c23c30', l: [.13, .025, .02], at: [12.4, -3.6] },
  { nome: 'dourado', c: '#d0a844', l: [.11, .075, .018], at: [10.8, 8.0] },
  { nome: 'roxo', c: '#8a50c0', l: [.07, .03, .12], at: [-9.4, -13.5] },
  { nome: 'verde', c: '#3aa870', l: [.015, .10, .05], at: [9.6, -14.5] },
];

/** um cristal: prisma de seis faces com a ponta, inclinado */
function prisma(x, y, z, r, h, c, rx, rz, ry) {
  const a = bit(new THREE.CylinderGeometry(r, r * 1.15, h, 6).translate(0, h / 2, 0), c, 4, x, y, z, ry, rx, rz), b = bit(new THREE.ConeGeometry(r, r * 2.4, 6).translate(0, h + r * 1.2, 0), c, 4, x, y, z, ry, rx, rz);
  return [a, b];
}

export class CavernaMemorias extends Stage {
  get looks() { return [LOOK([1.04, 1.08, 1.22], [.55, .58, .78], [.28, .30, .48], [.70, .92, 1.45], [.05, .08, .14])]; }
  get dust() { return '#66708a'; }
  inside(p, m = .5) { return p.z > BEIRA + m && Math.hypot(p.x, p.z) < this.R - m; }
  clampIn(p, m = 0) { p.z = Math.max(p.z, BEIRA + m); return p; }
  fit(A) { this.clampIn(A.pos); }
  camIn(p) { const d = Math.hypot(p.x, p.z); if (d > 15) { p.x *= 15 / d; p.z *= 15 / d; } p.y = Math.min(p.y, 11); }
  build(scene) {
    this.begin(scene, LAJE); this.far = 20; const add = this.add, R = rng(233), g = [], mat = this.mat, top = [];
    darkSky(scene, '#04050a');
    // a laje: um disco cortado reto na beira do lago
    { const s = new THREE.Shape(), a = Math.asin(-BEIRA / 15); s.absarc(0, 0, 15, -Math.PI - a + Math.PI, Math.PI + a, false);
      const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80 * TAU, x = Math.sin(t) * 16.5, z = Math.cos(t) * 16.5; pts.push(new THREE.Vector2(x, -Math.max(z, BEIRA - Math.abs(Math.sin(x * .9)) * .5))); }
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 2.2, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -2.21, 0).toNonIndexed(); geo.computeVertexNormals(); add(new THREE.Mesh(prep(geo, '#55535c', 2), mat), false);
      add(new THREE.Mesh(prep(floor(10.6, 0), '#66626a', 9).translate(0, -.004, 0), mat), false); }
    // pedras da beira
    for (let i = 0; i < 34; i++) { const x = -15 + i * .9 + R() * .4; if (Math.abs(x) < 3 && i % 2) continue; const s = .25 + R() * .55; g.push(boulder(x, s * .05, BEIRA - .3 - R() * .5, s, s * .55, s * .8, 300 + i, '#45444e', 2)); }
    // as paredes: rochedos em duas fiadas, a de trás mais alta e mais escura
    const paredes = [];
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + R() * .08, lago = Math.cos(a) < -.55, d = lago ? 36 + R() * 3 : 19 + R() * 2, x = Math.sin(a) * d, z = Math.cos(a) * d, h = 7 + R() * 6;
      paredes.push(boulder(x, h * .1, z, 3.2 + R() * 2, h, 3.2 + R() * 2, 400 + i, i % 2 ? '#34364a' : '#2b2d3e', 2));
      paredes.push(boulder(x * 1.1, 11 + R() * 4, z * 1.1, 5 + R() * 2.5, 8 + R() * 4, 5 + R() * 2, 500 + i, '#222434', 2)); }
    for (const m of this.ring(paredes, 20).userData.meshes) m.layers.disable(1);
    // a margem das bandas, ligando a laje ao fundo do lago
    for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const z = BEIRA - 1 - i * 1.9, x = s * (15.5 + R() * 3 + (i > 6 ? 2 : 0)); g.push(boulder(x, -1.4, z, 2 + R() * 1.6, 2 + R() * 3, 1.8 + R(), 600 + i * 2 + s, '#2e303e', 2)); }
    // o teto: cúpula de rocha irregular com um rombo por onde o grupo caiu
    { const geo = new THREE.SphereGeometry(1, 56, 20, 0, TAU, 0, Math.PI / 2).toNonIndexed(), p = geo.attributes.position, P = [], v = V();
      for (let i = 0; i < p.count; i += 3) { const tri = [0, 1, 2].map(k => { v.fromBufferAttribute(p, i + k); const q = 1 + .09 * Math.sin(v.x * 13 + v.z * 7) * Math.sin(v.z * 11 - v.y * 9) + .05 * Math.sin(v.x * 31) * Math.sin(v.z * 29); return V(v.x * 42 * q, 4 + v.y * 22 * q, v.z * 42 * q - 6); });
        const c = tri[0].clone().add(tri[1]).add(tri[2]).divideScalar(3); if (Math.hypot(c.x - 3, c.z + 3) < 4.4 + Math.sin(Math.atan2(c.z + 3, c.x - 3) * 5) * .9) continue; for (const q of [tri[0], tri[2], tri[1]]) P.push(q.x, q.y, q.z); }
      const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.computeVertexNormals(); top.push(prep(h, '#242634', 24)); }
    for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 7 + Math.sqrt(R()) * 28, x = Math.sin(a) * d, z = Math.cos(a) * d - 3, y = 4 + Math.sqrt(Math.max(0, 1 - (x / 42) ** 2 - ((z + 6) / 42) ** 2)) * 22, L = 1 + R() * R() * 6; top.push(bit(new THREE.ConeGeometry(.2 + L * .1, L, 7), i % 3 ? '#2a2c3a' : '#353848', 24, x, y - L / 2 + .2, z, 0, Math.PI, 0)); }
    this.teto = add(top, false);
    scene.add(beam(V(3, 26, -3), V(2.2, -.5, -13), 2.4, 3.6, [.055, .075, .12]));
    // estalagmites pelo contorno
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 12.8 + R() * 4, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < BEIRA + .5) continue; const h = .5 + R() * R() * 2.6; g.push(cone(.22 + h * .12, h, x, -.05, z, i % 2 ? '#33364a' : '#2b2d3c', 24, 7)); }
    // os cristais, um conjunto de cada cor, com a luz no chão
    this.cristais = MEMORIAS.map((M, i) => {
      const [x, z] = M.at, list = [boulder(x, -.1, z, 1.5, .8, 1.3, 700 + i, '#22232e')], y = z < BEIRA ? -.6 : 0;
      if (z < BEIRA) list.push(boulder(x, -2, z, 2, 2.2, 1.8, 710 + i, '#22232e', 2));
      list.push(...prisma(x, y + .2, z, .5, 2.4 + R() * .7, M.c, (R() - .5) * .3, (R() - .5) * .3, R() * 3));
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R(), r = .5 + R() * .45; list.push(...prisma(x + Math.cos(a) * r, y + .15, z + Math.sin(a) * r, .15 + R() * .15, .6 + R() * 1.1, M.c, Math.sin(a) * .55, -Math.cos(a) * .55, R() * 3)); }
      add(list);
      const luz = glow([[x, z, 3.6, M.l]], y + .03); scene.add(luz); return luz; });
    // flores pálidas em touceiras
    for (let k = 0; k < 44; k++) { const a = R() * TAU, d = 11.2 + R() * 3.4, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < BEIRA + .3) continue;
      for (let i = 0; i < 5; i++) { const fx = x + (R() - .5) * .9, fz = z + (R() - .5) * .9, h = .12 + R() * .22; g.push(bar(V(fx, 0, fz), V(fx + (R() - .5) * .08, h, fz), .012, .008, '#3c5648', 9, 4), bit(new THREE.ConeGeometry(.1, .08, 6), i % 2 ? '#b8b4cc' : '#c8bcb0', 9, fx, h + .02, fz, 0, Math.PI, 0)); } }
    add(g);
    this.lago(scene);
    motes(scene, { n: 260, box: [30, 14, 30], color: '#90a8d8', size: .03, vel: [.04, .08, 0], sway: .8, alpha: .55 });
    motes(scene, { n: 80, box: [4, 24, 4], color: '#c0d0f0', size: .025, vel: [0, -.5, 0], sway: .4, alpha: .5, at: [2.6, -9], seed: 12 });
    this.aceso = -1;
    this.movers.push(() => { G.uFog.value.set(20, 80, .8); this.cristais.forEach((c, i) => c.scale.setScalar(1 + (i === this.aceso ? .22 : .025) * Math.sin(this.t * 1.7 + i * 1.3))); if (this.eye) this.teto.visible = this.eye.y < 12; });
  }
  /** acende um dos cristais (0 a 5, na ordem de MEMORIAS; -1 apaga): para a cena da memória de cada um */
  acender(i) { this.aceso = i; }
  /** o lago: água parada e escura, com o azul do fundo e a luz do rombo */
  lago(scene) {
    const u = { uTime: G.uTime, agita: { value: 0 } }; this.agua = u;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 52, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u,
      vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec3 w;uniform float uTime,agita;${NOISE}
      void main(){vec2 p=w.xz;float t=uTime*(.25+agita);
        float a=vn(p*.7+t),b=vn(p*1.6-t*1.3+4.);vec3 v=normalize(cameraPosition-w);float f=pow(1.-clamp(v.y,0.,1.),3.);
        vec3 col=mix(vec3(.004,.018,.045),vec3(.03,.11,.22),smoothstep(26.,3.,length(p-vec2(1.,-17.)))*(.7+.3*a));
        col=mix(col,vec3(.07,.11,.19),f*.7);col+=vec3(.16,.26,.40)*smoothstep(.07,0.,abs(a-b))*(.12+.55*smoothstep(8.,0.,length(p-vec2(2.4,-13.))));
        col+=vec3(.2,.3,.4)*agita*smoothstep(.6,.9,vn(p*2.2+t*3.))*smoothstep(12.,0.,length(p-vec2(0.,-24.)));
        gl_FragColor=vec4(col,1.);}` }));
    m.position.set(0, -.55, BEIRA - 26 + 1); scene.add(m);
  }
}
