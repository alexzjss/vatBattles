// C12, a funerária da Freya, a casa onde ela nasceu: duas arenas.
//   funerariaSalao  o salão dos caixões, a escadaria, a galeria acesa lá em cima com a porta do selo
//                   g.arena.poleiros: quatro lugares para os corvos (V3)
//   funerariaAndar  o terceiro andar, todo aceso, e a porta trancada
//                   g.arena.selo(k)   0..1: o selo acende     g.arena.abrir(k)  0..1: as folhas se abrem
import { THREE, mergeGeometries, Room, LOOK, motes, sky, encoberto, darkSky, box, bit, cyl, ball, cone, bar, tube, turn, arch, prep, V, rng, clamp, damp, TAU, flames, flicker, glow, halo, traco } from './comum.js';

const PAREDE = '#3c4642', PAREDE2 = '#4a3c42', MADEIRA = '#4a3128', ESCURA = '#2c1e1a', CLARA = '#6c4a36', SOALHO = ['#54403a', '#4a3834', '#5e4840'], OURO = '#8a6a34', FERRO = '#24222a', TAPETE = '#4c1c22', PANO = '#8a847a', CERA = '#d8d0bc';

/** o selo, a tinta: um círculo que não fecha, um triângulo de ponta para baixo e um traço que desce atravessando os dois. r: raio */
function selo(r, z = 0) {
  const R = rng(5), j = () => (R() - .5) * r * .03, out = [];
  out.push(traco(Array.from({ length: 40 }, (_, i) => { const a = 1.9 - i / 39 * 5.75; return [Math.cos(a) * r + j(), Math.sin(a) * r + j(), r * (.17 - .12 * i / 39) * (i < 2 ? .5 : 1)]; }), z));
  const tri = [[-.98, .50], [.98, .50], [0, -1.18]]; for (let i = 0; i < 3; i++) { const [ax, ay] = tri[i], [bx, by] = tri[(i + 1) % 3]; out.push(traco(Array.from({ length: 7 }, (_, k) => [(ax + (bx - ax) * k / 6) * r + j(), (ay + (by - ay) * k / 6) * r + j(), r * (.05 + .06 * Math.sin(Math.PI * (k + .6) / 7.2))]), z + .002)); }
  out.push(traco([[0, r * 1.25, r * .03], [r * .02, r * .6, r * .13], [-r * .01, -r * .4, r * .09], [0, -r * 1.42, r * .012]], z + .004));
  out.push(traco([[-r * .34, r * .02, r * .03], [0, r * .06, r * .09], [r * .36, -r * .01, r * .02]], z + .006));
  return mergeGeometries(out);
}
/** um quadro na parede (face +z): paisagem ou o vulto de alguém, sem rosto */
function quadro(R, x, y, z, w, h) {
  const g = [box(w + .18, h + .18, .07, x, y, z, OURO, 4), box(w + .04, h + .04, .085, x, y, z, ESCURA, 2), box(w, h, .09, x, y, z + .004, '#2e3230', 21)];
  if (h > w) g.push(bit(new THREE.CircleGeometry(w * .17, 14), '#8a7a6a', 2, x, y + h * .15, z + .056, 0, 0, 0, .85, 1.15, 1), bit(new THREE.CircleGeometry(w * .42, 3, Math.PI / 2), ['#1a1216', '#3a1c20', '#1c2430'][R() * 3 | 0], 2, x, y - h * .22, z + .057, 0, 0, 0, 1, h / w * .72, 1));
  else { g.push(box(w, h * .42, .01, x, y - h * .29, z + .055, '#1c241e', 2), bit(new THREE.CircleGeometry(h * .11, 12), '#9a9484', 2, x + w * (R() - .5) * .6, y + h * .22, z + .056)); for (let i = 0; i < 4; i++) g.push(bit(new THREE.ConeGeometry(w * .06, h * (.3 + R() * .25), 4), '#141c18', 2, x + (R() - .5) * w * .8, y - h * .05, z + .05, 0, 0, 0, 1, 1, .15)); }
  return g;
}
/** um caixão fechado ou aberto, deitado ao longo de z, o fundo em y */
function caixao(x, y, z, ry = 0, aberto = false, madeira = MADEIRA) {
  const P = [[-.26, -1.05], [.26, -1.05], [.46, -.45], [.24, 1.05], [-.24, 1.05], [-.46, -.45]], s = new THREE.Shape(); P.forEach(([a, b], i) => i ? s.lineTo(a, -b) : s.moveTo(a, -b));
  const placa = (h, k, c, mt, px, py, rz = 0) => { const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).toNonIndexed().rotateX(-Math.PI / 2).scale(k, 1, k); g.rotateZ(rz); g.translate(px, py, 0); g.computeVertexNormals(); return prep(g, c, mt); };
  const g = [placa(.42, 1, madeira, 1, 0, 0)];
  if (aberto) { g.push(placa(.02, .86, '#7a6a66', 5, 0, .415), placa(.09, 1.04, CLARA, 1, -.78, .05, .95)); }
  else g.push(placa(.09, 1.05, CLARA, 1, 0, .42), placa(.04, .6, madeira, 1, 0, .51), box(.07, .02, .6, 0, .56, -.1, OURO, 4), box(.3, .02, .07, 0, .56, -.25, OURO, 4));
  for (const e of [-1, 1]) for (const k of [-.55, .25]) g.push(box(.04, .08, .26, e * (.42 - Math.abs(k + .3) * .1), .24, k, OURO, 4));
  return turn(g, x, z, ry, y);
}
/** um cavalete de dois pés */
const cavalete = (x, z, ry, h = .55) => turn([box(.9, .08, .14, 0, h, -.6, ESCURA, 2), box(.9, .08, .14, 0, h, .6, ESCURA, 2), ...[-.6, .6].flatMap(k => [-1, 1].map(e => box(.08, h, .08, e * .34, h / 2, k, ESCURA, 2, 0, e * .16)))], x, z, ry);
/** castiçal de pé com três velas; devolve [peças, chamas] */
function castical(x, y, z, h = 1.3) {
  const g = [cyl(.19, .1, .1, x, y, z, FERRO, 4, 10), cyl(.035, .03, h, x, y + .06, z, FERRO, 4, 7), box(.52, .035, .035, x, y + h, z, FERRO, 4)], f = [];
  for (const [dx, dy] of [[-.25, 0], [0, .09], [.25, 0]]) { g.push(cyl(.06, .05, .025, x + dx, y + h + dy, z, FERRO, 4, 8), cyl(.028, .028, .17, x + dx, y + h + dy + .02, z, CERA, 2, 6)); f.push([x + dx, y + h + dy + .24, z, .2]); }
  return [g, f];
}
/** balaustrada de a até b (no plano), na altura do piso y */
function balaustre(ax, az, bx, bz, y0, y1 = y0) {
  const l = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(l / .34)), g = [bar(V(ax, y0 + .95, az), V(bx, y1 + .95, bz), .065, .065, CLARA, 1, 6)];
  for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, y = y0 + (y1 - y0) * t, z = az + (bz - az) * t, p = i === 0 || i === n;
    g.push(cyl(p ? .1 : .035, p ? .1 : .05, p ? 1.1 : .92, x, y, z, MADEIRA, 1, 8)); if (p) g.push(ball(.11, x, y + 1.18, z, CLARA, 1, 8)); else g.push(ball(.062, x, y + .42, z, MADEIRA, 1, 6)); }
  return g;
}
/** as folhas da porta do selo, num grupo próprio (podem abrir). x, y, z: o meio da soleira */
function portaSelada(A, pai, x, y, z, w = 2.2, h = 3.0) {
  const folhas = [-1, 1].map(e => { const g = [box(w / 2 - .02, h, .1, -e * w / 4, h / 2, 0, MADEIRA, 1)]; for (const [yy, hh] of [[h * .24, h * .32], [h * .68, h * .46]]) g.push(box(w / 2 - .28, hh, .04, -e * w / 4, yy, .05, ESCURA, 2)); for (const yy of [.3, h - .3]) g.push(box(w / 2 - .12, .09, .05, -e * w / 4, yy, .075, FERRO, 4));
    const m = new THREE.Mesh(mergeGeometries(g), A.mat), p = new THREE.Group(); p.add(m); p.position.set(x + e * w / 2, y, z); pai.add(p); return [p, e]; });
  // o selo: metade em cada folha, para abrir junto
  const s = selo(w * .29, .13), pos = s.attributes.position, tintas = [];
  for (const [p, e] of folhas) { const lado = []; for (let i = 0; i < pos.count; i += 3) { const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3; if ((cx < 0 ? -1 : 1) !== e) continue; for (let k = 0; k < 3; k++) lado.push(pos.getX(i + k) - e * w / 2, pos.getY(i + k) + h * .56, pos.getZ(i + k)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lado, 3)); g.computeVertexNormals(); p.add(new THREE.Mesh(prep(g, '#94382c', 5), A.mat));
    const [m, k] = halo(g.clone().translate(0, 0, .006), '#c07a28', 0); p.add(m); m.visible = false; tintas.push([m, k]); }
  return { folhas, tintas };
}

/** o brilho do selo; apagado, nem é desenhado */
const acender = (porta, k = 0) => { for (const [m, u] of porta.tintas) { u.value = k; m.visible = k > 0; } };

export class FunerariaSalao extends Room {
  get size() { return { x: 10, z: 10, h: 8.4 }; }
  get looks() { return [LOOK([1.02, .86, .68], [.34, .34, .46], [.18, .17, .28], [.8, 1.0, 1.6], [.10, .09, .14])]; }
  get dust() { return '#6e625a'; }
  get blocks() { return [[1.5, -8.2, 8.5, 1.8], [-8.9, -2.5, 1.1, 1.4], [-8.9, 3.4, 1.1, 1.4], [8.9, -2.5, 1.1, 1.4], [8.9, 3.4, 1.1, 1.4]]; }
  get tall() { return [0, 10.5, -5.9]; }
  build(scene) {
    const mat = this.begin(scene, 10); this.camR = 12; this.far = 26; const add = this.add, R = rng(353), { x: X, z: Z, h: H } = this.size, fogo = [], M = 4.3;
    darkSky(scene, '#07060a');
    // o soalho e a passadeira gasta no meio
    { const g = [box(X * 2 + .4, .2, Z * 2 + .4, 0, -.15, 0, ESCURA, 2)]; for (let x = -X + .2; x < X; x += .4) { let z = -Z; while (z < Z - .05) { const l = Math.min(Z - z, 1.8 + R() * 3); g.push(box(.375, .06, l - .025, x, -.032, z + l / 2, SOALHO[R() * 3 | 0], 1)); z += l; } } add(g, false);
      const t = [box(6.2, .012, 8.6, 0, .002, .6, TAPETE, 5), ...[-1, 1].flatMap(e => [box(.14, .014, 8.2, e * 2.85, .004, .6, '#7a5c34', 5), box(5.84, .014, .14, 0, .004, .6 + e * 4.05, '#7a5c34', 5)])]; add(t, false); }
    // as paredes
    this.walls((lado, W) => {
      const g = [], lit = [];
      g.push(box(W, H, .16, 0, H / 2, -.14, PAREDE, 21), box(W, 1.2, .1, 0, .6, -.02, MADEIRA, 1), box(W, .12, .18, 0, 1.24, .0, CLARA, 1), box(W, .24, .14, 0, .12, .02, ESCURA, 2), box(W, .34, .3, 0, H - .17, .02, ESCURA, 2), box(W, .16, .2, 0, M - .12, -.02, ESCURA, 2));
      for (let x = -W / 2 + .9; x < W / 2; x += 1.6) g.push(box(.09, .95, .03, x, .64, .04, ESCURA, 2)); for (let x = -W / 2 + .5; x < W / 2; x += 1.1) g.push(box(.07, H - 1.6, .02, x, 1.3 + (H - 1.6) / 2, -.05, '#323a38', 21));
      if (lado === 0) {
        for (const [x, y, w, h] of [[-8.3, 2.7, 1.0, 1.35], [8.2, 2.8, 1.5, 1.05], [-7.4, 6.2, 1.5, 1.05], [-4.6, 6.4, .95, 1.3], [4.6, 6.4, .95, 1.3], [7.4, 6.2, 1.5, 1.05]]) g.push(...quadro(R, x, y, .04, w, h));
      } else if (lado === 1) { // sul: a porta da rua e duas janelas altas
        for (const e of [-1, 1]) g.push(box(1.1, 3.1, .12, e * .57, 1.55, .02, MADEIRA, 1), box(.7, 1.0, .04, e * .57, 2.3, .09, ESCURA, 2), box(.7, 1.0, .04, e * .57, .9, .09, ESCURA, 2), ball(.06, e * .12, 1.45, .13, OURO, 4, 8));
        g.push(arch(2.3, 3.2, .22, 0, 0, .02, 0, ESCURA, 1, .22));
        for (const e of [-1, 1]) janela(g, lit, e * 5.6);
        g.push(...quadro(R, -8.4, 2.7, .04, .95, 1.3), ...quadro(R, 8.4, 2.7, .04, .95, 1.3), ...quadro(R, 0, 6.0, .04, 2.0, 1.3));
      } else {
        for (const x of [-4.4, 1.2]) janela(g, lit, x);
        for (const [x, y, w, h] of [[-7.6, 2.8, 1.45, 1.0], [-1.6, 2.7, .95, 1.3], [4.4, 2.9, .9, 1.2], [7.6, 2.6, 1.3, .95], [-6, 6.1, .95, 1.3], [4.6, 6.0, 1.5, 1.0]]) g.push(...quadro(R, x, y, .04, w, h));
      }
      return [g, lit.length ? lit : null];
    });
    function janela(g, lit, x) { lit.push(box(1.5, 2.9, .03, x, 3.0, -.02, '#46587a', 7)); g.push(arch(1.5, 2.9, .2, x, 1.55, .03, 0, ESCURA, 1, .16)); for (const dx of [-.5, 0, .5]) g.push(box(.045, 3.3, .06, x + dx, 3.2, .02, ESCURA, 2)); for (let i = 0; i < 6; i++) g.push(box(1.5, .045, .06, x, 1.7 + i * .55, .02, ESCURA, 2)); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) g.push(cyl(.14 - i * .012, .15 - i * .012, 4.2, x + e * (.92 + i * .11), .5, .14 + (i % 2) * .06, '#3a1820', 5, 8)); g.push(box(2.9, .1, .1, x, 4.85, .2, OURO, 4)); }
    // a galeria ao norte, a escada que sobe até ela, e a porta do selo lá em cima
    { const g = [], zg = -Z + 2.0;
      g.push(box(X * 2, .26, 2.0, 0, M - .13, -Z + 1.0, MADEIRA, 1), box(X * 2, .2, .2, 0, M - .34, zg - .1, ESCURA, 2));
      for (const x of [-9.6, -5.6, -1.2, 9.6]) g.push(cyl(.17, .15, M - .26, x, 0, zg - .16, MADEIRA, 1, 10), cyl(.26, .2, .2, x, 0, zg - .16, ESCURA, 2, 10), box(.56, .2, .4, x, M - .36, zg - .16, CLARA, 1));
      g.push(...balaustre(-X + .1, zg - .12, -4.4, zg - .12, M), ...balaustre(-2.4, zg - .12, X - .1, zg - .12, M));
      // os degraus: sobem de leste para oeste, encostados na galeria
      const x0 = 9.0, x1 = -2.4, n = 24, z1 = zg + .0, lg = 1.6;
      for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, y = M * (i + 1) / n; g.push(box(Math.abs(xb - xa) + .05, .07, lg, (xa + xb) / 2, y - .03, z1 + lg / 2, CLARA, 1), box(.04, M / n, lg - .06, xa, y - M / n / 2 - .03, z1 + lg / 2, MADEIRA, 1), box(Math.abs(xb - xa), y - .06, .1, (xa + xb) / 2, (y - .06) / 2, z1 + lg - .06, i % 2 ? MADEIRA : '#42291f', 1), box(Math.abs(xb - xa) + .06, .012, .8, (xa + xb) / 2, y + .01, z1 + lg / 2, TAPETE, 5)); }
      g.push(box(2.0, .26, lg, x1 - 1.0, M - .13, z1 + lg / 2, MADEIRA, 1), ...balaustre(x0, z1 + lg - .06, x1, z1 + lg - .06, .25, M), ...balaustre(x1, z1 + lg - .06, x1 - 1.95, z1 + lg - .06, M), box(.2, M - .26, .2, x1 - 1.9, (M - .26) / 2, z1 + lg - .1, MADEIRA, 1));
      // o vão da porta, lá em cima
      g.push(arch(2.2, 2.6, .34, 0, M, -Z + .1, 0, ESCURA, 1, .28), box(2.2, 3.6, .04, 0, M + 1.8, -Z + .01, '#0c0a0c', 2));
      add(g);
      this.porta = portaSelada(this, scene, 0, M, -Z + .14, 2.2, 2.62);
      for (const x of [-2.2, 2.2, -6.4, 6.4]) { const [a, f] = castical(x, M, -Z + .7, 1.2); add(a); fogo.push(...f); } }
    // os caixões nos cavaletes, encostados nas paredes, e um em pé
    { const g = []; for (const [x, z, ry, ab] of [[-8.9, -2.5, .03, false], [-8.9, 3.4, -.05, true], [8.9, -2.5, -.04, true], [8.9, 3.4, .02, false]]) g.push(...cavalete(x, z, ry), ...caixao(x, .59, z, x < 0 ? ry : ry, ab));
      for (const [x, z, a] of [[-9.55, 7.4, .16], [9.55, -5.6, -.16]]) { const q = caixao(0, 0, 0, 0, false, '#3c2a24'), m = new THREE.Matrix4().makeRotationY(x < 0 ? Math.PI / 2 : -Math.PI / 2).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - .12)); for (const v of q) v.applyMatrix4(m).translate(x, 1.05, z); g.push(...q); }
      add(g);
      // o balde, o esfregão e os panos da faxina
      add([cyl(.2, .25, .34, -7.6, 0, 4.6, '#5a5a62', 4, 12), bar(V(-7.4, .02, 5.2), V(-7.75, 1.5, 4.5), .024, .024, CLARA, 1, 6), box(.34, .1, .22, -7.4, .06, 5.22, PANO, 5, .5), box(.5, .06, .34, -7.7, .03, 2.0, PANO, 5, .3)]); }
    for (const [x, z] of [[-8.4, .5], [8.4, .5], [-8.4, 6.4], [8.4, 6.4], [-8.4, -5.4]]) { const [a, f] = castical(x, 0, z, 1.35); add(a); fogo.push(...f); }
    // o lustre
    { const g = [cyl(.02, .02, H - 6.4, 0, 6.4, .4, FERRO, 4, 5), ball(.14, 0, 6.3, .4, FERRO, 4, 8), bit(new THREE.TorusGeometry(1.1, .045, 6, 36), FERRO, 4, 0, 6.05, .4, 0, Math.PI / 2)]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a) * 1.1, z = .4 + Math.cos(a) * 1.1; g.push(bar(V(0, 6.3, .4), V(x, 6.05, z), .016, .016, FERRO, 4, 4), cyl(.05, .04, .03, x, 6.05, z, FERRO, 4, 8), cyl(.025, .025, .15, x, 6.08, z, CERA, 2, 6)); fogo.push([x, 6.3, z, .18]); } add(g, false); }
    // o forro
    { const g = [box(X * 2 + .4, .1, Z * 2 + .4, 0, H + .12, 0, '#1c1416', 2)]; for (let z = -7.5; z <= 7.5; z += 3) g.push(box(X * 2, .24, .22, 0, H - .06, z, ESCURA, 2)); this.lid = new THREE.Mesh(mergeGeometries(g), mat); scene.add(this.lid); }
    this.poleiros = [V(-4.4, M + 1.19, -Z + 1.88), V(-2.4, M + 1.19, -Z + 1.88), V(9.0, 1.45, -Z + 3.54), V(-9.55, 2.2, 7.4)];
    flames(scene, fogo).k.value = .85;
    scene.add(glow([[-8.4, .5, 3.2, [.20, .11, .03]], [8.4, .5, 3.2, [.20, .11, .03]], [-8.4, 6.4, 3.2, [.20, .11, .03]], [8.4, 6.4, 3.2, [.20, .11, .03]], [-8.4, -5.4, 3, [.20, .11, .03]], [0, .4, 5, [.09, .055, .02]], [-5, 5, 2.6, [.02, .05, .11]], [6, -3, 2.6, [.02, .05, .11]]], .008));
    motes(scene, { n: 130, box: [18, 6, 18], color: '#b09a7a', size: .02, vel: [.04, .05, .02], sway: .4, alpha: .4, seed: 17 });
    flicker(this, [0, 5.6, .4], [.34, .22, .11], 15);
    this.movers.push(dt => { acender(this.porta, this.aceso); for (const [p, e] of this.porta.folhas) p.rotation.y = e * (this.aberta || 0) * 1.4; });
  }
  selo(k = 1) { this.aceso = clamp(k); }
  abrir(k = 1) { this.aberta = clamp(k); this.shadowDirty = true; }
  resetTower() { super.resetTower(); this.aceso = this.aberta = 0; }
}

export class FunerariaAndar extends Room {
  get size() { return { x: 8.2, z: 9.4, h: 5.4 }; }
  get looks() { return [LOOK([1.10, .92, .68], [.46, .36, .42], [.28, .20, .26], [1.6, 1.1, .6], [.18, .12, .10])]; }
  get dust() { return '#8a745c'; }
  get blocks() { return [[5.9, 6.3, 2.0, 2.9], [-7.6, -7.2, .7, .7]]; }
  build(scene) {
    const mat = this.begin(scene, 8.2); this.camR = 11; this.far = 23; const add = this.add, R = rng(359), { x: X, z: Z, h: H } = this.size, fogo = [];
    darkSky(scene, '#07060a');
    { const g = [box(X * 2 + .4, .2, Z * 2 + .4, 0, -.15, 0, ESCURA, 2)]; for (let z = -Z + .2; z < Z; z += .4) { let x = -X; while (x < X - .05) { const l = Math.min(X - x, 1.8 + R() * 3); g.push(box(l - .025, .06, .375, x + l / 2, -.032, z, SOALHO[R() * 3 | 0], 1)); x += l; } } add(g, false);
      add([box(2.6, .012, 15, 0, .002, -1.2, TAPETE, 5), ...[-1, 1].map(e => box(.12, .014, 15, e * 1.12, .004, -1.2, '#7a5c34', 5))], false); }
    this.walls((lado, W) => {
      const g = [], lit = [];
      g.push(box(W, H, .16, 0, H / 2, -.14, PAREDE2, 21), box(W, 1.15, .1, 0, .58, -.02, MADEIRA, 1), box(W, .12, .18, 0, 1.2, .0, CLARA, 1), box(W, .22, .14, 0, .11, .02, ESCURA, 2), box(W, .3, .3, 0, H - .15, .02, ESCURA, 2));
      for (let x = -W / 2 + .5; x < W / 2; x += 1.0) g.push(box(.06, H - 1.6, .02, x, 1.3 + (H - 1.6) / 2, -.05, '#40323a', 21), box(.07, .9, .03, x + .4, .62, .04, ESCURA, 2));
      const arandela = x => { g.push(box(.14, .34, .05, x, 2.7, -.02, OURO, 4), bar(V(x, 2.62, .0), V(x, 2.68, .24), .025, .025, OURO, 4, 6), cyl(.08, .06, .04, x, 2.68, .25, OURO, 4, 8), cyl(.03, .03, .16, x, 2.72, .25, CERA, 2, 6)); lit.push(ball(.035, x, 2.96, .25, '#f0b860', 7, 6, 1, 1.8, 1)); };
      if (lado === 0) { // a parede da porta
        g.push(arch(2.9, 2.75, .34, 0, 0, .06, 0, ESCURA, 1, .34), box(2.9, 4.3, .03, 0, 2.15, -.04, '#0c0a0c', 2));
        for (const e of [-1, 1]) g.push(box(.3, 3.0, .34, e * 1.86, 1.5, .1, MADEIRA, 1), box(.44, .22, .44, e * 1.86, 3.1, .1, CLARA, 1), ...quadro(R, e * 4.2, 2.55, .04, 1.1, 1.5), ...quadro(R, e * 6.8, 2.8, .04, 1.3, .9));
        for (const x of [-2.7, 2.7, -5.5, 5.5]) arandela(x);
      } else if (lado === 1) {
        lit.push(box(1.5, 2.2, .03, -2.4, 2.8, -.02, '#46587a', 7)); g.push(arch(1.5, 2.2, .2, -2.4, 1.7, .03, 0, ESCURA, 1, .16), box(.05, 2.9, .06, -2.4, 3.1, .02, ESCURA, 2)); for (let i = 0; i < 4; i++) g.push(box(1.5, .05, .06, -2.4, 1.85 + i * .6, .02, ESCURA, 2));
        g.push(...quadro(R, 2.6, 2.6, .04, 1.6, 1.1), ...quadro(R, -5.8, 2.6, .04, 1.0, 1.4)); for (const x of [0, -4.2, 4.6]) arandela(x);
      } else {
        for (const [x, w, h] of [[-6.4, 1.0, 1.35], [-3.2, 1.55, 1.1], [0, 1.1, 1.55], [3.2, 1.55, 1.1], [6.4, 1.0, 1.35]]) g.push(...quadro(R, x, 2.6 + R() * .2, .04, w, h));
        for (const x of [-4.8, -1.6, 1.6, 4.8]) arandela(x);
      }
      return [g, lit.length ? lit : null];
    });
    this.porta = portaSelada(this, this.sides[0].group, 0, 0, .12, 2.9, 3.6);
    // o relógio de pé, a caminho das cinco, num canto
    { const g = [box(.8, 2.4, .5, -7.6, 1.2, -7.2, MADEIRA, 1), box(1.0, .2, .66, -7.6, .1, -7.2, ESCURA, 2), box(.96, .7, .62, -7.6, 2.7, -7.2, ESCURA, 1), cone(.62, .4, -7.6, 3.05, -7.2, MADEIRA, 1, 4)];
      const m = [bit(new THREE.CircleGeometry(.27, 24), '#c8bc9c', 2, 0, 0, 0), bit(new THREE.TorusGeometry(.29, .025, 6, 28), OURO, 4, 0, 0, 0)]; const pont = (h, l, w) => { const a = h / 12 * TAU; return box(w, l, .01, Math.sin(a) * l / 2, Math.cos(a) * l / 2, .012, '#1a1416', 2, 0, -a); }; m.push(pont(4.8, .15, .035), pont(10, .23, .022));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.push(box(.014, .04, .008, Math.sin(a) * .23, Math.cos(a) * .23, .006, '#3a2c20', 2, 0, -a)); }
      add(g); add(turn(m, -7.29, -6.89, .72, 2.7)); }
    // o alto da escada: o poço com a balaustrada em volta
    { const cx = 5.9, cz = 6.3, w = 1.9, d = 2.8, g = [box(w * 2 - .2, .02, d * 2 - .2, cx, .004, cz, '#060405', 2)];
      for (let i = 0; i < 6; i++) g.push(box(w * 1.6, .03, .42, cx, .02, cz - d + .5 + i * .52, i < 2 ? CLARA : i < 4 ? '#3c2820' : '#1c120e', 1));
      g.push(...balaustre(cx - w, cz - d + .9, cx - w, cz + d, 0), ...balaustre(cx - w, cz + d, cx + w, cz + d, 0)); add(g); }
    for (const [x, z] of [[-2.6, -8.6], [2.6, -8.6], [-7.3, -2], [7.3, -2], [-7.3, 4], [7.3, 1.6], [-4, 8.5]]) { const [a, f] = castical(x, 0, z, 1.3); add(a); fogo.push(...f); }
    { const g = []; for (const x of [-7.6, 7.6]) g.push(box(.55, .85, 1.3, x, .42, -5, MADEIRA, 1), box(.66, .08, 1.45, x, .89, -5, CLARA, 1), cyl(.1, .16, .34, x, .93, -5, '#2c4a46', 2, 10), ...[0, 1, 2, 3, 4].map(i => ball(.07, x + Math.sin(i * 2.4) * .11, 1.38 + (i % 2) * .09, -5 + Math.cos(i * 2.4) * .11, '#6a2430', 5, 7))); add(g); }
    { const g = [box(X * 2 + .4, .1, Z * 2 + .4, 0, H + .12, 0, '#241a1a', 2)]; for (let z = -7; z <= 7; z += 2.8) g.push(box(X * 2, .22, .2, 0, H - .05, z, ESCURA, 2)); this.lid = new THREE.Mesh(mergeGeometries(g), mat); scene.add(this.lid); }
    flames(scene, fogo).k.value = .85;
    scene.add(glow([[-2.6, -8.6, 3, [.26, .15, .04]], [2.6, -8.6, 3, [.26, .15, .04]], [-7.3, -2, 3, [.22, .12, .03]], [7.3, -2, 3, [.22, .12, .03]], [-7.3, 4, 3, [.22, .12, .03]], [7.3, 1.6, 3, [.22, .12, .03]], [-4, 8.5, 3, [.22, .12, .03]], [0, -1, 5, [.10, .06, .02]]], .012));
    motes(scene, { n: 110, box: [15, 4, 17], color: '#d0b080', size: .018, vel: [.03, .05, .02], sway: .4, alpha: .45, seed: 19 });
    flicker(this, [0, 3.6, -6], [.36, .23, .10], 14);
    this.movers.push(() => { acender(this.porta, this.aceso); for (const [p, e] of this.porta.folhas) p.rotation.y = e * (this.aberta || 0) * 1.4; });
  }
  selo(k = 1) { this.aceso = clamp(k); }
  abrir(k = 1) { this.aberta = clamp(k); this.shadowDirty = true; }
  resetTower() { super.resetTower(); this.aceso = this.aberta = 0; }
}
