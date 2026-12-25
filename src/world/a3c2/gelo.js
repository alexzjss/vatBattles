// C07, a prisão de gelo e a biblioteca do fantasma: uma câmara escavada no gelo, com blocos enormes nas paredes, estantes
// congeladas, a estátua de armadura de gelo, a parede selada e o livro num atril. A luz que entra pela fenda do teto e passa
// de espelho em espelho é o enigma das cinco páginas: cada página achada acende um trecho.
//   g.arena.paginas            onde ficam as cinco páginas no chão: V3 x 5
//   g.arena.pagina(i, visivel) mostra ou esconde a página i
//   g.arena.luz(n, instant)    acende n trechos do caminho da luz (0 a 5); no quinto ela chega ao selo
//   g.arena.abrir(sim, instant) a parede selada desce (ou volta)
//   g.arena.livro              onde fica o atril com o livro
import { THREE, mergeGeometries, Stage, LOOK, motes, darkSky, box, bit, cyl, ball, cone, bar, turn, prep, lights, V, rng, clamp, smooth, TAU, boulder, ground, halo, beam } from './comum.js';

const GELO = '#758fa6', GELO2 = '#5d768f', GELO3 = '#90a8ba', FUNDO = '#3c4a5e', PISO = '#56687a', NEVE = '#aab8c6', MADEIRA = '#4a3d38', PEDRA = '#6a6e78', METAL = '#7c8a98';
const R0 = 13;

/** um bloco de gelo de faces chapadas: um prisma de topo enviesado, plantado em (x, y, z) */
function lasca(R, x, y, z, r, h, c, rx = 0, rz = 0) {
  const n = 5 + (R() * 2 | 0), g = new THREE.CylinderGeometry(r * (.45 + R() * .2), r, h, n, 1).toNonIndexed(), p = g.attributes.position;
  const t = [R() - .5, R() - .5];
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + (p.getX(i) * t[0] + p.getZ(i) * t[1]) * 1.6);
  g.translate(0, h / 2, 0); g.computeVertexNormals(); return bit(g, c, 21, x, y - .3, z, R() * TAU, rx, rz);
}
/** um sincelo pendurado em (x, y, z) */
const sincelo = (x, y, z, l, r, c = GELO3) => bit(new THREE.ConeGeometry(r, l, 5), c, 21, x, y - l / 2, z, 0, Math.PI);

/** uma estante cheia de livros, presa no gelo. Olha para +z, pés em 0 */
function estante(R, w = 2.6, h = 4.4) {
  const g = [];
  for (const e of [-1, 1]) g.push(box(.14, h, .62, e * w / 2, h / 2, 0, MADEIRA, 0));
  g.push(box(w, h, .07, 0, h / 2, -.3, '#35302f', 0), box(w + .3, .2, .72, 0, h + .1, 0, MADEIRA, 0), box(w + .3, .2, .72, 0, .1, 0, MADEIRA, 0));
  const cores = ['#5a3a3c', '#3a4658', '#4a5040', '#6a5a46', '#3c3848', '#70665a'];
  for (let y = .2; y < h - .7; y += .82) {
    g.push(box(w - .1, .08, .56, 0, y + .76, 0, MADEIRA, 0));
    let x = -w / 2 + .14;
    while (x < w / 2 - .2) { const lw = .07 + R() * .1, lh = .4 + R() * .24; if (R() < .1) { x += .2 + R() * .2; continue; } const caido = R() < .07; g.push(box(lw, lh, .34, x + lw / 2 + (caido ? .08 : 0), y + lh / 2 + .02, .02 + R() * .07, cores[R() * cores.length | 0], 2, 0, caido ? -.4 : 0)); x += lw + .012 + (caido ? .16 : 0); }
    // a geada em cima dos livros e os sincelos na beira da tábua
    g.push(box(w * (.3 + R() * .5), .035, .2, (R() - .5) * w * .4, y + .815, .22, NEVE, 21));
    for (let i = 0; i < 4; i++) if (R() < .7) g.push(sincelo((R() - .5) * (w - .3), y + .72, .28, .1 + R() * .28, .03));
  }
  g.push(box(w + .36, .12, .76, 0, h + .26, 0, NEVE, 21));
  return g;
}

/** a estátua: um cavaleiro de armadura coberta de gelo, as duas mãos na espada fincada. Olha para +z, pés em y */
function estatua(R, y) {
  const g = [], A = '#4a505c', E = '#363b46';
  for (const e of [-1, 1]) g.push(box(.42, .22, .66, e * .34, y + .11, .08, E, 21), bar(V(e * .34, y + .2, 0), V(e * .28, y + 1.15, 0), .19, .23, A, 4, 7), ball(.21, e * .29, y + 1.16, .04, E, 4, 7), bar(V(e * .28, y + 1.18, 0), V(e * .2, y + 2.05, 0), .22, .27, A, 4, 7));
  g.push(cyl(.46, .36, .34, 0, y + 1.95, 0, E, 4, 8), cyl(.34, .56, .92, 0, y + 2.26, 0, A, 4, 8), ball(.5, 0, y + 3.02, .02, A, 4, 8, 1.15, .7, .8));
  for (let i = -2; i <= 2; i++) g.push(box(.26, .72, .1, i * .2, y + 1.75, .36 - Math.abs(i) * .05, i & 1 ? E : A, 4, i * .2, 0, -.12));
  for (const e of [-1, 1]) g.push(ball(.34, e * .68, y + 3.08, 0, GELO3, 21, 7, 1.1, .85, 1), bit(new THREE.ConeGeometry(.16, .62, 4), GELO3, 21, e * .92, y + 3.36, 0, 0, 0, -e * .75), bar(V(e * .68, y + 2.98, 0), V(e * .6, y + 2.3, .22), .17, .14, A, 4, 6), bar(V(e * .6, y + 2.3, .22), V(e * .1, y + 2.28, .66), .14, .11, E, 4, 6), ball(.13, e * .1, y + 2.28, .68, E, 4, 6));
  // a espada, de ponta para baixo
  g.push(box(.62, .09, .12, 0, y + 2.14, .72, METAL, 4), box(.15, 1.95, .05, 0, y + 1.12, .72, METAL, 4), cyl(.045, .045, .34, 0, y + 2.18, .72, '#4a525e', 4, 6), ball(.09, 0, y + 2.56, .72, METAL, 4, 6));
  // o elmo fechado, com a crista de gelo
  g.push(cyl(.16, .14, .18, 0, y + 3.28, 0, E, 4, 8), ball(.29, 0, y + 3.66, .02, A, 4, 9, .95, 1.12, 1), box(.34, .06, .1, 0, y + 3.68, .28, '#0e141c', 2), box(.05, .3, .1, 0, y + 3.55, .29, '#0e141c', 2));
  for (let i = 0; i < 5; i++) g.push(bit(new THREE.ConeGeometry(.08, .38 - Math.abs(i - 2) * .06, 4), GELO3, 21, 0, y + 4.02 - Math.abs(i - 1.5) * .07, .16 - i * .11, 0, -.3 - i * .1));
  // o gelo que já a engole pela cintura
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; g.push(lasca(R, Math.sin(a) * .85, y, Math.cos(a) * .75, .2 + R() * .2, .5 + R() * (i % 3 ? .6 : 1.3), i % 2 ? GELO : GELO2, (R() - .5) * .3, (R() - .5) * .3)); }
  return g;
}

export class PrisaoGelo extends Stage {
  get looks() { return [LOOK([.82, .90, 1.0], [.36, .46, .62], [.17, .25, .42], [.95, 1.15, 1.45], [.10, .16, .25])]; }
  get dust() { return '#b8c8d8'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = 15.5; this.far = 30; const add = this.add, R = rng(227);
    darkSky(scene, '#070d18');
    // o chão de gelo: placas escuras, gretas e geada, tudo calmo
    add(new THREE.Mesh(ground(40, PISO, 21, -.012, 72), mat), false);
    { const g = [];
      for (let i = 0; i < 44; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 18, r = .8 + R() * 2.4; g.push(bit(new THREE.CircleGeometry(r, 6).rotateX(-Math.PI / 2), R() < .5 ? '#5e7184' : '#4f6172', 21, Math.sin(a) * d, -.006 + i * 8e-5, Math.cos(a) * d, R() * 6, 0, 0, 1, 1, .5 + R() * .4)); }
      for (let i = 0; i < 34; i++) { let x = (R() - .5) * 24, z = (R() - .5) * 24, a = R() * TAU; for (let k = 0; k < 4; k++) { a += (R() - .5) * 1.2; const l = .4 + R() * 1.1; g.push(box(.012 + (3 - k) * .006, .004, l, x + Math.sin(a) * l / 2, .001, z + Math.cos(a) * l / 2, '#8fa4b6', 21, a)); x += Math.sin(a) * l; z += Math.cos(a) * l; } }
      for (let i = 0; i < 90; i++) { const a = R() * TAU, d = R0 + .4 + R() * 3; g.push(bit(new THREE.CircleGeometry(.3 + R() * .9, 8).rotateX(-Math.PI / 2), NEVE, 21, Math.sin(a) * d, .004 + i * 4e-5, Math.cos(a) * d, R() * 6, 0, 0, 1, 1, .4 + R() * .4)); }
      add(g, false); }
    // as paredes: blocos enormes de gelo, em duas fileiras, e a parede escura atrás
    { const perto = [], longe = [];
      const vao = a => Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < .30; // a parede selada, ao norte
      for (let i = 0; i < 58; i++) { const a = i / 58 * TAU + R() * .05; if (vao(a)) continue; const d = R0 + 6.4 + R() * 1.6, s = Math.sin(a), c = Math.cos(a), inc = -(.05 + R() * .22);
        perto.push(lasca(R, s * d, 0, c * d, 1.1 + R() * .9, 3.4 + R() * 6.5, [GELO, GELO2, GELO3][R() * 3 | 0], c * inc, -s * inc));
        if (i % 2) perto.push(lasca(R, Math.sin(a + .05) * (d - 1.6), 0, Math.cos(a + .05) * (d - 1.6), .5 + R() * .7, .8 + R() * 2.2, i % 4 === 1 ? GELO3 : GELO, c * inc * 2, -s * inc * 2)); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + R() * .08, d = R0 + 11 + R() * 2; longe.push(boulder(3100 + i, Math.sin(a) * d, 4, Math.cos(a) * d, 2.8 + R(), 9 + R() * 5, 2.4, FUNDO, 24)); }
      this.perto = this.ring(perto, 20); add(longe, false);
      this.brilhoGelo(this.perto, '#163048'); }
    // os sincelos do teto, só em volta
    { const g = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, d = R0 + 3 + R() * 6, x = Math.sin(a) * d, z = Math.cos(a) * d; g.push(sincelo(x, 11 + R() * 2.5, z, 1 + R() * R() * 3.4, .16 + R() * .28)); }
      for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = R0 + 6.5; g.push(boulder(3200 + i, Math.sin(a) * d, 12.6 + R(), Math.cos(a) * d, 3, 1.3, 3, FUNDO, 24)); } add(g, false); }
    // as estantes, num arco de cada lado da parede selada, e pilhas de livros
    { const g = [];
      for (const e of [-1, 1]) [.52, .76, 1.0, 1.24].forEach((da, i) => { const a = Math.PI + e * da, d = R0 + 2.6; g.push(...turn(estante(R, 2.7, i % 2 ? 3.6 : 4.5), Math.sin(a) * d, Math.cos(a) * d, a + Math.PI + (R() - .5) * .14)); g.push(lasca(R, Math.sin(a + .12 * e) * (d + .5), 0, Math.cos(a + .12 * e) * (d + .5), .45 + R() * .4, 2 + R() * 3, GELO2)); });
      for (const [a, d] of [[2.55, 13.6], [3.7, 13.9], [2.0, 13.8], [4.35, 13.7]]) { const x = Math.sin(a) * d, z = Math.cos(a) * d; let y = 0; for (let i = 0; i < 3 + (R() * 4 | 0); i++) { const h = .08 + R() * .08; g.push(box(.45 + R() * .2, h, .32 + R() * .12, x + (R() - .5) * .1, y + h / 2, z, ['#5a3a3c', '#3a4658', '#6a5a46'][i % 3], 2, R() * .8)); y += h; } g.push(box(.3, .03, .25, x, y + .015, z, NEVE, 21)); }
      this.ring(g, 20); }
    // a estátua, a leste
    { const g = [cyl(1.5, 1.3, .35, 0, 0, 0, PEDRA, 0, 8), cyl(1.15, 1.05, .5, 0, .35, 0, PEDRA, 0, 8), ...estatua(R, .85)]; add(turn(g, R0 + .9, 1.5, -Math.PI / 2, 0, 1.15)); }
    // a parede selada, ao norte: o batente de pedra, a laje com o selo (que desce) e o nicho escuro atrás
    { const Z = -(R0 + 3.2), g = [];
      for (const e of [-1, 1]) g.push(box(1.1, 6.4, 1.2, e * 2.9, 3.2, Z, PEDRA, 0), box(1.4, .5, 1.5, e * 2.9, 6.6, Z, PEDRA, 0), lasca(R, e * 4.0, 0, Z + .4, 1.0, 5.5, GELO, 0, -e * .12), lasca(R, e * 4.9, 0, Z + 1.1, .8, 3.0, GELO3, 0, -e * .2));
      g.push(box(7.4, 1.1, 1.3, 0, 7.4, Z, PEDRA, 0), box(4.7, 6.2, .2, 0, 3.1, Z - .9, '#05080e', 2));
      for (let i = 0; i < 9; i++) g.push(sincelo(-2.6 + i * .65, 6.85, Z + .55, .3 + R() * .8, .09));
      for (let i = 0; i < 3; i++) g.push(box(6.6 - i * .5, .16, 1.0, 0, .08 + i * .001, Z + 1.3 + i * .0, '#5c6470', 2));
      add(g);
      const p = [box(4.7, 6.3, .5, 0, 3.15, 0, '#737a88', 0)];
      p.push(bit(new THREE.TorusGeometry(1.25, .09, 6, 40), METAL, 4, 0, 3.4, .3), bit(new THREE.TorusGeometry(.82, .06, 6, 32), METAL, 4, 0, 3.4, .3));
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; p.push(box(.09, .84, .06, -Math.sin(a) * .42, 3.4 + Math.cos(a) * .42, .28, METAL, 4, 0, a), box(.24, .24, .08, -Math.sin(a) * 1.04, 3.4 + Math.cos(a) * 1.04, .29, '#3a4250', 4, 0, a + Math.PI / 4)); }
      p.push(cyl(.2, .2, .001, 0, 3.4, .3, METAL, 4, 12), ball(.17, 0, 3.4, .28, '#3a4250', 4, 8, 1, 1, .6));
      for (let i = 0; i < 16; i++) p.push(sincelo((R() - .5) * 4.4, 1 + R() * 5, .3, .2 + R() * .6, .05));
      const m = this.porta = new THREE.Mesh(mergeGeometries(p), mat); m.position.set(0, 0, Z + .1); m.layers.enable(1); scene.add(m);
      const [s, k] = halo(mergeGeometries([new THREE.TorusGeometry(1.25, .05, 4, 40), new THREE.TorusGeometry(.82, .035, 4, 32), new THREE.CircleGeometry(.2, 12)]), '#2a5a7a', 0); s.position.set(0, 3.4, .42); m.add(s); this.selo = k; this.alvo = V(0, 3.4, Z + .6); }
    // o atril com o livro
    this.livro = V(-4.2, 0, -10.6);
    { const g = [cyl(.55, .48, .14, 0, 0, 0, PEDRA, 0, 8), cyl(.16, .13, .95, 0, .14, 0, PEDRA, 0, 8), box(1.0, .1, .72, 0, 1.18, 0, MADEIRA, 0, 0, 0, .42)];
      for (const e of [-1, 1]) { g.push(box(.44, .06, .6, e * .23, 1.27, 0, '#2c2840', 2, 0, -e * .06, .42), box(.39, .05, .54, e * .22, 1.315, 0, '#c8c2ae', 2, 0, -e * .1, .42)); for (let i = 0; i < 5; i++) g.push(box(.28, .006, .02, e * .22, 1.345 - (i - 2) * .033, (i - 2) * .075, '#4a4650', 2, 0, -e * .1, .42)); }
      add(turn(g, this.livro.x, this.livro.z, .5));
      const [b, k] = halo(new THREE.CircleGeometry(.9, 20).rotateX(-Math.PI / 2), '#0c1c2c', 1); b.position.set(this.livro.x, .012, this.livro.z); scene.add(b); }
    // as cinco páginas soltas no gelo
    this.paginas = [V(5.6, 0, -6.4), V(-8.2, 0, -1.8), V(-4.6, 0, 7.6), V(6.8, 0, 5.4), V(1.4, 0, -10.8)];
    this.folhas = this.paginas.map((p, i) => { const g = [box(.34, .012, .46, 0, .02, 0, '#cfc8b0', 2)]; for (let k = 0; k < 6; k++) g.push(box(.24 - (k % 3) * .03, .003, .018, 0, .029, -.15 + k * .058, '#4a4650', 2)); const m = new THREE.Mesh(mergeGeometries(g), mat); m.position.copy(p); m.rotation.y = i * 1.9 + .4; scene.add(m); return m; });
    // os quatro espelhos de gelo e o caminho da luz: fenda do teto, espelho 1 a 4, selo
    { const esp = [V(9.0, 2.4, -7.4), V(-9.6, 2.4, -5.2), V(-9.0, 2.4, 6.8), V(-6.8, 2.4, -11.6)], fenda = V(2.5, 12.5, 2.0), pts = [fenda, ...esp, this.alvo];
      const g = []; esp.forEach((p, i) => { const de = pts[i].clone().sub(p).normalize(), ate = pts[i + 2].clone().sub(p).normalize(), n = de.add(ate).normalize(), o = [cyl(.5, .4, .3, p.x, 0, p.z, PEDRA, 0, 7), cyl(.14, .1, p.y - .9, p.x, .3, p.z, PEDRA, 0, 6)];
        const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n), M = new THREE.Matrix4().compose(p, q, V(1, 1, 1));
        const moldura = [bit(new THREE.TorusGeometry(.72, .11, 5, 8), GELO3, 21, 0, 0, 0), bit(new THREE.CircleGeometry(.66, 8), '#b4c8d8', 4, 0, 0, .02), bit(new THREE.CircleGeometry(.66, 8).rotateY(Math.PI), GELO2, 21, 0, 0, -.03)];
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; moldura.push(bit(new THREE.ConeGeometry(.09, .3 + (k % 2) * .18, 4), GELO3, 21, -Math.sin(a) * .92, Math.cos(a) * .92, 0, 0, 0, a)); }
        for (const x of moldura) { x.applyMatrix4(M); x.attributes.aSN.copyArray(x.attributes.normal.array); }
        g.push(...o, ...moldura); }); add(g);
      this.espelhos = esp;
      this.raios = pts.slice(0, -1).map((a, i) => { const b = pts[i + 1], d = b.clone().sub(a), l = d.length(); const geo = mergeGeometries([new THREE.CylinderGeometry(.045, .045, l, 6, 1, true), new THREE.CylinderGeometry(.16, .16, l, 8, 1, true)].map(x => x.translate(0, l / 2, 0))); const [m, k] = halo(geo, '#153650', 0, THREE.DoubleSide); m.position.copy(a); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.y = .001; scene.add(m); return { m, k, b }; });
      // a claridade da fenda, fraca, sempre lá
      scene.add(beam(fenda, V(fenda.x, 3.2, fenda.z), .2, 1.3, [.035, .07, .11])); }
    motes(scene, { n: 500, box: [34, 12, 34], color: '#cfe0f4', size: .032, vel: [.1, -.24, .04], sway: .5, add: false, alpha: .6 });
    motes(scene, { n: 140, box: [28, 8, 28], color: '#8ab8e8', size: .045, vel: [0, .05, 0], sway: .3, alpha: .35, seed: 31 });
    this.n_ = 0; this.nTo = 0; this.porta_ = 0; this.portaTo = 0;
    this.movers.push(dt => this.viver(dt));
  }
  /** o frio que acende as quinas do gelo: a mesma malha, por cima, só onde a face foge do olhar */
  brilhoGelo(group, cor) {
    const m = new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(cor) } },
      polygonOffset: true, polygonOffsetFactor: -1, vertexShader: 'varying vec3 n,v;varying float y;void main(){y=(modelMatrix*vec4(position,1.)).y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying vec3 n,v;varying float y;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(c*(f*1.2+.25*smoothstep(4.,0.,y)),1.);}' });
    for (const s of group.userData.meshes) { const o = new THREE.Mesh(s.geometry, m); o.renderOrder = 2; s.add(o); }
  }
  viver(dt) {
    const anda = (k, to, v) => k + Math.sign(to - k) * Math.min(Math.abs(to - k), dt * v);
    this.n_ = anda(this.n_, this.nTo, 1.4);
    this.raios.forEach((r, i) => { const q = clamp(this.n_ - i); r.m.visible = q > .001; r.m.scale.y = Math.max(.001, q); r.k.value = q > 0 ? .8 + .2 * Math.sin(this.t * 3 + i) : 0; });
    this.selo.value = clamp(this.n_ - 4) * (.85 + .15 * Math.sin(this.t * 2));
    const p = anda(this.porta_, this.portaTo, .4); if (p !== this.porta_) this.shadowDirty = true; this.porta_ = p; this.porta.position.y = -smooth(0, 1, p) * 6.3;
    const L = lights.pool[3], i = Math.min(4, Math.floor(this.n_)); L.life = L.max = 1; L.r = 9; L.pos.copy(i ? this.espelhos[Math.min(3, i - 1)] : V(2.5, 3, 2)); L.col.setRGB(.10, .24, .36).multiplyScalar(.7 + Math.min(1, this.n_) * .6);
  }
  pagina(i, sim = true) { if (this.folhas[i]) this.folhas[i].visible = sim; }
  luz(n, instant) { this.nTo = clamp(Math.round(n), 0, 5); if (instant) this.n_ = this.nTo; }
  abrir(sim = true, instant) { this.portaTo = +sim; if (instant) this.porta_ = +sim; this.shadowDirty = true; }
  resetTower() { super.resetTower(); this.luz(0, true); this.abrir(false, true); for (let i = 0; i < 5; i++) this.pagina(i, true); }
}
