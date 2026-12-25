// C05, a sala da roleta de cores, no Templo dos Deuses: um salão redondo de pedra com um grande disco no piso.
// O disco dorme como pedra lavrada; quando surge, acende as cinco cores narradas e gira até a cor pedida parar na agulha do norte.
//   g.arena.mostrar(sim, instant)   surge (true) ou se retrai (false)
//   g.arena.girar(cor, dur = 4)     gira e para com a cor na agulha; cor: um de CORES; devolve a duração
//   g.arena.corEm(x, z)             a cor do gomo sob um ponto do chão (null fora do disco)
//   g.arena.destacar(cor | null)    acende mais só os gomos de uma cor
//   g.arena.setPhase(1)             o mesmo que mostrar(true)
import { THREE, mergeGeometries, Stage, LOOK, motes, darkSky, box, bit, cyl, cone, tube, turn, ground, band, column, prep, lights, V, rng, clamp, smooth, lerp, TAU, setor, halo } from './comum.js';

export const CORES = ['amarelo', 'azul', 'vermelho', 'branco', 'preto'];
const TINTA = { amarelo: '#6e5a2a', azul: '#243654', vermelho: '#562224', branco: '#807b70', preto: '#1f1d23' };
const LUZ = { amarelo: '#382a06', azul: '#0c1c3e', vermelho: '#340a0e', branco: '#24221e', preto: '#100820' };
const PEDRA = '#5f5a55', PEDRA2 = '#554f4c', PAREDE = '#645d58', OURO = '#7a6644', OURO2 = '#66543a';
const N = 10, A = TAU / N, RD = 8.8;

/** pinta a geometria e guarda a cor dormente (pedra) e a desperta, para passar de uma à outra */
const duas = (geo, acordada, dormente, mt = 2) => { const g = prep(geo, dormente, mt), c = new THREE.Color(acordada), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i); g.setAttribute('cor2', new THREE.BufferAttribute(a, 3)); g.setAttribute('cor1', g.attributes.aColor.clone()); return g; };

/** o disco: os dez gomos, os raios e anéis de ouro, os dentes da borda e a estrela de cinco agulhas */
function disco() {
  const g = [];
  for (let i = 0; i < N; i++) {
    const c = CORES[i % 5], a0 = i * A, m = a0 + A / 2;
    g.push(duas(setor(3.25, 7.7, a0, a0 + A, .006), TINTA[c], i % 2 ? PEDRA : PEDRA2));
    // o raio de ouro entre os gomos e um losango embutido em cada um
    g.push(duas(new THREE.BoxGeometry(.09, .02, 4.45).toNonIndexed().translate(0, .012, 5.47).rotateY(a0), OURO, '#5c564e', 4));
    g.push(duas(new THREE.BoxGeometry(.55, .016, .55).toNonIndexed().rotateY(Math.PI / 4).translate(0, .012, 6.6).rotateY(m), OURO2, '#57524c', 4));
    for (const e of [-1, 1]) g.push(duas(new THREE.BoxGeometry(.05, .016, 1.0).toNonIndexed().rotateY(e * .55).translate(e * .34, .012, 5.3).rotateY(m), OURO2, '#57524c', 4));
  }
  for (const [r, w, c] of [[2.95, .1, OURO], [3.2, .06, OURO2], [7.72, .12, OURO], [8.05, .05, OURO2], [RD - .12, .14, OURO]]) g.push(duas(setor(r - w / 2, r + w / 2, 0, TAU - 1e-4, .016, 96), c, '#59544d', 4));
  g.push(duas(setor(7.8, RD - .2, 0, TAU - 1e-4, .004, 96), '#4c443c', '#5e5952'), duas(setor(2.3, 3.25, 0, TAU - 1e-4, .005, 64), '#4c443c', '#5e5952'));
  // os dentes da borda e os botões
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; g.push(duas(new THREE.ConeGeometry(.13, .5, 3).toNonIndexed().rotateX(Math.PI / 2).scale(1, .2, 1).translate(0, .014, RD + .2).rotateY(a), OURO, '#56514a', 4)); g.push(duas(new THREE.CylinderGeometry(.09, .11, .03, 8).toNonIndexed().translate(0, .016, 8.4).rotateY(a + TAU / 80), OURO2, '#524d47', 4)); }
  // o miolo: cinco agulhas, cada uma na cor para onde aponta, sobre dois aros
  g.push(duas(setor(0, 2.3, 0, TAU - 1e-4, .004, 64), '#332e2c', '#635e58'));
  CORES.forEach((c, i) => {
    const a = i * A + A / 2;
    for (const e of [-1, 1]) g.push(duas(new THREE.ConeGeometry(.17, 2.5, 3).toNonIndexed().rotateX(Math.PI / 2).scale(1, .12, 1).translate(e * .001, .02, 1.6).rotateY(a + (e > 0 ? 0 : Math.PI)), e > 0 ? (c === 'preto' ? '#0e0c14' : TINTA[c]) : OURO2, '#4e4a45', 4));
    g.push(duas(setor(1.02, 1.16, a - .5, a + .5, .026), OURO, '#56514b', 4));
  });
  g.push(duas(setor(.5, .66, 0, TAU - 1e-4, .03, 40), OURO, '#56514b', 4), duas(new THREE.CylinderGeometry(.2, .26, .05, 12).toNonIndexed().translate(0, .025, 0), OURO, '#56514b', 4));
  return g;
}
/** os clarões dos gomos de uma cor */
const claroes = c => mergeGeometries([0, 5].map(k => { const i = CORES.indexOf(c) + k; return setor(3.4, 7.55, i * A + .05, (i + 1) * A - .05, .03); }));

export class SalaRoleta extends Stage {
  get looks() { return [LOOK([.96, .88, .74], [.42, .38, .46], [.24, .21, .32], [1.25, 1.05, .75], [.13, .11, .14]), LOOK([.92, .86, .80], [.40, .37, .50], [.22, .20, .34], [1.3, 1.1, .85], [.11, .10, .15])]; }
  get dust() { return '#8a8276'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 15.5; this.far = 29; const add = this.add, R = rng(211);
    darkSky(scene, '#08070c');
    // o piso: lajes em anéis por fora do disco
    add(new THREE.Mesh(ground(24, '#5c5650', 2, -.012, 96), mat), false);
    { const g = []; for (let k = 0; k < 5; k++) { const r0 = RD + .55 + k * 1.5, n = 30 + k * 6; for (let i = 0; i < n; i++) g.push(prep(setor(r0, r0 + 1.44, (i + (k % 2) * .5) / n * TAU + .004, (i + 1 + (k % 2) * .5) / n * TAU - .004, -.002, 3), R() < .5 ? '#6c665f' : '#635d57', 2)); }
      g.push(band(RD + .34, RD + .52, '#4a4440', 2, .002, 96)); add(g, false); }
    // a agulha fixa ao norte, que marca a cor sorteada
    { const g = [bit(new THREE.ConeGeometry(.42, 1.35, 3), OURO, 4, 0, .05, -(RD + .55), 0, Math.PI / 2, 0, 1, 1, .14), box(.9, .06, .24, 0, .03, -(RD + 1.35), OURO2, 4), cyl(.16, .2, .07, 0, 0, -(RD + 1.35), OURO, 4, 10)]; add(g, false); }
    // o disco
    { const m = this.disc = new THREE.Mesh(mergeGeometries(disco()), mat); m.frustumCulled = false; scene.add(m); }
    this.claro = {}; for (const c of CORES) { const [m, k] = halo(claroes(c), LUZ[c], 0); this.disc.add(m); this.claro[c] = k; }
    { const [m, k] = halo(mergeGeometries([setor(RD - .2, RD - .04, 0, TAU - 1e-4, .04, 96), setor(2.9, 3.0, 0, TAU - 1e-4, .04, 64)]), '#2e1e08', 0); this.disc.add(m); this.aroK = k; }
    // a parede: dezesseis panos com nicho em arco, meia coluna entre eles e a porta ao sul
    { const g = [], n = 16, RW = 17.6, H = 8.4;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, W = TAU * RW / n + .2, porta = i === 0, p = [];
        p.push(box(W, H, .6, 0, H / 2, -.3, PAREDE, 0), box(W, .35, .9, 0, .18, -.1, '#4c4642', 2), box(W, .4, .85, 0, 5.9, -.12, '#6e665e', 0), box(W, .5, 1.0, 0, H - .25, -.1, '#554f4a', 2));
        const w = porta ? 3.2 : 2.3, h = porta ? 3.4 : 2.5, y = porta ? 0 : 1.2;
        p.push(box(w, h, .08, 0, y + h / 2, .03, '#17141a', 2), bit(new THREE.CircleGeometry(w / 2, 14, 0, Math.PI), '#17141a', 2, 0, y + h, .08));
        p.push(bit(new THREE.TorusGeometry(w / 2 + .14, .16, 6, 16, Math.PI), '#7a7268', 0, 0, y + h, .08));
        for (const e of [-1, 1]) p.push(box(.3, h, .2, e * (w / 2 + .14), y + h / 2, .08, '#7a7268', 0));
        if (!porta) p.push(box(w + .6, .22, .5, 0, y - .1, .15, '#554f4a', 2));
        g.push(...turn(p, Math.sin(a) * RW, Math.cos(a) * RW, a + Math.PI));
        const b = a + TAU / n / 2; g.push(...column(Math.sin(b) * (RW - .75), Math.cos(b) * (RW - .75), H, .42, '#80786e', 0));
      }
      this.ring(g, 20); }
    // as nervuras que sobem até o óculo do teto
    { const g = []; for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, s = Math.sin(a), c = Math.cos(a); g.push(tube([V(s * 16.9, 8.2, c * 16.9), V(s * 14.5, 11.6, c * 14.5), V(s * 10, 13.9, c * 10), V(s * 4.6, 14.8, c * 4.6)], t => .38 - t * .14, '#57504c', 2, 20, 6)); }
      g.push(bit(new THREE.TorusGeometry(4.6, .34, 8, 40), '#6a625a', 0, 0, 14.8, 0, 0, Math.PI / 2), bit(new THREE.TorusGeometry(10, .2, 6, 48), '#57504c', 2, 0, 13.9, 0, 0, Math.PI / 2)); add(g, false); }
    // quatro braseiros baixos, encostados na parede
    { const g = []; this.fogos = []; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.sin(a) * 14.6, z = Math.cos(a) * 14.6;
        g.push(cyl(.5, .2, .24, x, 0, z, '#3a3236', 4, 8), cyl(.1, .1, .9, x, .2, z, '#3a3236', 4, 6), cyl(.3, .62, .42, x, 1.05, z, '#4a3e38', 4, 10), cyl(.5, .5, .08, x, 1.43, z, '#7a3a14', 7, 10));
        for (let k = 0; k < 5; k++) g.push(cone(.14 + R() * .08, .35 + R() * .4, x + (R() - .5) * .5, 1.45, z + (R() - .5) * .5, k % 2 ? '#8a3c10' : '#a8601c', 7, 5));
        this.fogos.push([x, z]); } add(g); }
    motes(scene, { n: 220, box: [30, 12, 30], color: '#d8b470', size: .03, vel: [.02, .16, .01], sway: .6, alpha: .45 });
    this.k_ = 0; this.to_ = 0; this.sel = null; this.spin = null; this.disc.rotation.y = 0; this.pintar(0);
    this.movers.push(dt => this.viver(dt));
  }
  pintar(k) { const a = this.disc.geometry.attributes, o = a.aColor.array, c1 = a.cor1.array, c2 = a.cor2.array; for (let i = 0; i < o.length; i++) o[i] = lerp(c1[i], c2[i], k); a.aColor.needsUpdate = true; this.feito = k; }
  viver(dt) {
    const k = this.k_ = clamp(this.k_ + Math.sign(this.to_ - this.k_) * dt / 1.6, 0, 1), q = smooth(0, 1, k);
    if (Math.abs(q - this.feito) > .004 || (q === 0 || q === 1) && q !== this.feito) this.pintar(q);
    const s = this.spin; if (s) { s.t += dt; const u = clamp(s.t / s.dur), e = 1 - (1 - u) ** 3; this.disc.rotation.y = lerp(s.de, s.ate, e); this.shadowDirty = true; if (u >= 1) { this.spin = null; this.destacar(s.cor); } }
    const pulso = .85 + .15 * Math.sin(this.t * 2.2);
    for (const c of CORES) this.claro[c].value = q * (this.spin ? .28 : this.sel === c ? .9 * pulso : this.sel ? .08 : .2);
    this.aroK.value = q * .8 * pulso;
    const L = lights.pool[3], [x, z] = this.fogos[2]; L.life = L.max = 1; L.r = 10; L.pos.set(x * .9, 1.9, z * .9); L.col.setRGB(.5, .24, .06).multiplyScalar(.85 + .15 * Math.sin(this.t * 9) * Math.sin(this.t * 5.3));
  }
  mostrar(sim, instant) { this.to_ = sim ? 1 : 0; if (!sim) { this.sel = null; this.spin = null; } if (instant) { this.k_ = this.to_; this.pintar(this.to_); } }
  destacar(cor) { this.sel = cor; }
  girar(cor, dur = 4) {
    const i = CORES.indexOf(cor); if (i < 0) return 0; this.mostrar(true); this.sel = null;
    const meio = (i + (Math.random() < .5 ? 0 : 5)) * A + A / 2, de = this.disc.rotation.y; let ate = Math.PI - meio; while (ate < de + TAU * 3) ate += TAU;
    this.spin = { t: 0, dur: Math.max(.1, dur), de, ate, cor }; return dur;
  }
  corEm(x, z) { const r = Math.hypot(x, z); if (r < 3.25 || r > 7.7) return null; const a = ((Math.atan2(x, z) - this.disc.rotation.y) % TAU + TAU) % TAU; return CORES[Math.floor(a / A) % 5]; }
  entered(n, instant) { this.mostrar(n > 0, instant); }
}
