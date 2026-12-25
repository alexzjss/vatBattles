// C14, a cabana na neve. Duas arenas, a mesma casa:
//   cabanaNeve    por fora: a casa de tábuas sem nenhuma luz, sozinha na clareira, o pinheiral atrás.
//                   g.arena.porta(sim, instant)   a porta da frente abre ou fecha
//                   g.arena.lenha(k)              0 sem luz nenhuma (como o grupo acha), 1 a lareira acesa lá dentro
//                   g.arena.soleira               o degrau da porta (V3)
//   cabanaDentro  por dentro: a lareira (a única defesa contra o frio), a porta que a criatura arromba, a pintura do anjo
//                 sobre o demônio, mesa, livros e a escada.
//                   g.arena.arrombar(instant)     a porta cai para dentro e a neve entra
//                   g.arena.consertar()           a porta volta
//                   g.arena.lareira(k)            força do fogo, 0 apagado a 1
//                   g.arena.entrada, g.arena.fogo os pontos da porta e da lareira (V3)
import { THREE, mergeGeometries, Stage, Room, LOOK, motes, floor, darkSky, sky, ridge, snowfall, box, bit, cyl, ball, cone, bar, tube, turn, boulder, mist, prep, lights, G, V, rng, clamp, lerp, smooth, TAU, pinheiros, espalhar, chamas, halos } from './comum.js';

const TABUA = '#54402f', TABUA2 = '#453427', TRAVE = '#32261d', NEVE = '#c2ccdc', NEVE2 = '#aab6cc', PEDRA = '#6c6a68', PEDRA2 = '#58575a', VIDRO = '#0c0f16', CAPIM = '#8e8064', FERRO = '#26252b';

/** tábuas deitadas enchendo uma parede de largura w e altura h, a face em z = 0; vaos = [[x, y, meia largura, meia altura]] ficam abertos */
function tabuado(R, w, h, vaos = [], x0 = 0, passo = .27) {
  const g = [];
  for (let y = passo / 2; y < h; y += passo) {
    let cortes = [[-w / 2, w / 2]];
    for (const [vx, vy, vw, vh] of vaos) if (Math.abs(y - vy) < vh + passo * .3) cortes = cortes.flatMap(([a, b]) => [[a, Math.min(b, vx - vw)], [Math.max(a, vx + vw), b]].filter(([p, q]) => q - p > .12));
    for (const [a, b] of cortes) g.push(box(b - a, passo - .025, .09 + R() * .02, x0 + (a + b) / 2, y, -.05, R() < .35 ? TABUA2 : TABUA, 0));
  }
  return g;
}
/** um telhado de duas águas com a cumeeira ao longo de z (empena para a frente), coberto de neve */
function telhado(x, y, z, w, d, h) {
  const g = [], a = w / 2 + .45, l = Math.hypot(a, h), an = Math.atan2(h, a);
  for (const e of [-1, 1]) { g.push(box(l, .14, d + .7, x + e * a / 2, y + h / 2, z, TRAVE, 2, 0, -e * an), box(l * .97, .16, d + .78, x + e * (a / 2 + Math.sin(an) * .13), y + h / 2 + Math.cos(an) * .13, z, NEVE, 21, 0, -e * an)); }
  g.push(box(.3, .22, d + .72, x, y + h + .16, z, NEVE, 21));
  return g;
}
/** o triângulo de tábuas da empena, a face em z */
function empena(R, x, y, z, w, h) { const g = []; for (let k = 0; k < h / .27 - 1; k++) { const t = (k * .27 + .14) / h; g.push(box(w * (1 - t) - .05, .245, .1, x, y + k * .27 + .14, z - .05, R() < .35 ? TABUA2 : TABUA, 0)); } return g; }
/** uma janela de quatro vidros, escura */
const janela = (x, y, z, w = .9, h = 1.2, vidro = VIDRO, mt = 4) => [box(w, h, .06, x, y, z - .1, vidro, mt), box(w + .2, .1, .18, x, y - h / 2 - .02, z + .02, TRAVE, 2), box(w + .26, .09, .2, x, y - h / 2 + .06, z + .06, NEVE, 21), box(w + .2, .12, .16, x, y + h / 2 + .03, z, TRAVE, 2), ...[-1, 0, 1].map(e => box(e ? .09 : .05, h, .08, x + e * w / 2, y, z - .02, TRAVE, 2)), box(w, .05, .08, x, y, z - .02, TRAVE, 2)];
/** tufos de capim seco furando a neve */
function capim(R, x, z, y = 0) { const g = []; for (let k = 0; k < 9; k++) { const a = R() * TAU, r = R() * .26, h = .18 + R() * .34; g.push(bar(V(x + Math.cos(a) * r, y - .03, z + Math.sin(a) * r), V(x + Math.cos(a) * (r + h * .4), y + h * (.6 + R() * .5), z + Math.sin(a) * (r + h * .4)), .008, .002, R() < .5 ? CAPIM : '#6e6450', 9, 3)); } return g; }

/** onde fica a frente da casa */
const FRENTE = -13.4, LARG = 8.4, FUNDO = 6, ALT = 5.2;

export class CabanaNeve extends Stage {
  get looks() { return [LOOK([.92, .97, 1.08], [.50, .56, .72], [.30, .35, .52], [.86, 1.0, 1.28], [.38, .43, .54])]; }
  get dust() { return '#e4ecf6'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  build(scene) {
    const mat = this.begin(scene, 11.5); this.camR = 17; this.far = 32; const add = this.add, R = rng(347), g = [];
    this.soleira = V(0, 0, FRENTE + .9);
    sky(scene, { top: [.17, .20, .28], low: [.50, .55, .66], cloud: [.58, .62, .72], shade: [.28, .32, .43], cover: .9, speed: .7 });
    add(new THREE.Mesh(prep(floor(90, 0, 9, -.02, 80), NEVE, 21), mat), false);
    // a casa: dois andares de tábuas, janelas escuras, empena com o telhado nevado e a chaminé
    { const F = FRENTE, casa = [], vaos = [[0, 1.15, .66, 1.18], [-2.6, 1.5, .5, .65], [2.6, 1.5, .5, .65], [-2.6, 3.8, .5, .65], [2.6, 3.8, .5, .65], [0, 3.8, .5, .65]];
      casa.push(...turn(tabuado(R, LARG, ALT, vaos), 0, F), ...turn(tabuado(R, FUNDO, ALT), LARG / 2, F - FUNDO / 2, Math.PI / 2), ...turn(tabuado(R, FUNDO, ALT), -LARG / 2, F - FUNDO / 2, -Math.PI / 2), ...turn(tabuado(R, LARG, ALT), 0, F - FUNDO, Math.PI));
      for (const [x, y] of [[-2.6, 1.5], [2.6, 1.5], [-2.6, 3.8], [2.6, 3.8], [0, 3.8]]) casa.push(...janela(x, y, F));
      for (const x of [-LARG / 2, LARG / 2]) for (const z of [F, F - FUNDO]) casa.push(box(.24, ALT, .24, x, ALT / 2, z, TRAVE, 0));
      casa.push(box(LARG + .2, .2, .16, 0, 2.66, F + .02, TRAVE, 0), box(LARG + .2, .18, .14, 0, ALT, F + .02, TRAVE, 0), box(LARG + .3, .34, FUNDO + .3, 0, .08, F - FUNDO / 2 - .12, PEDRA2, 2));
      casa.push(...empena(R, 0, ALT, F, LARG, 2.9), ...janela(0, ALT + 1.0, F + .03, .7, .7), ...turn(empena(R, 0, ALT, 0, LARG, 2.9), 0, F - FUNDO, Math.PI), ...telhado(0, ALT, F - FUNDO / 2, LARG, FUNDO, 2.9));
      // a chaminé de pedra
      for (let k = 0; k < 12; k++) casa.push(box(.95 + (k % 2) * .06, .3, .9, 2.3, 5.9 + k * .3, F - FUNDO * .62, k % 3 ? PEDRA : PEDRA2, 2)); casa.push(box(1.15, .14, 1.1, 2.3, 9.55, F - FUNDO * .62, PEDRA2, 2), box(1.0, .12, .95, 2.3, 9.68, F - FUNDO * .62, NEVE, 21));
      // o alpendre: degraus, cobertura curta e o monte de lenha
      casa.push(box(2.3, .16, .9, 0, .06, F + .55, TABUA2, 0), box(1.7, .1, .4, 0, .0, F + 1.15, PEDRA, 2), box(2.4, .1, 1.1, 0, 2.58, F + .5, TRAVE, 2, 0, 0, .18), box(2.45, .1, 1.1, 0, 2.68, F + .5, NEVE, 21, 0, 0, .18));
      for (const e of [-1, 1]) casa.push(box(.14, 2.5, .14, e * 1.05, 1.25, F + .95, TRAVE, 0));
      for (let k = 0; k < 16; k++) { const col = k % 6, row = k / 6 | 0; casa.push(bit(new THREE.CylinderGeometry(.14, .14, .8, 7), k % 2 ? '#6a4e36' : '#5a4230', 22, 2.0 + col * .29 + row * .14, .12 + row * .24, F + .5, 0, Math.PI / 2)); }
      casa.push(box(1.9, .09, .9, 2.75, .9, F + .5, NEVE, 21, 0, 0, .04));
      add(casa); }
    // por dentro, só o escuro atrás da porta
    add(new THREE.Mesh(prep(new THREE.PlaneGeometry(1.5, 2.4).toNonIndexed().translate(0, 1.2, FRENTE - .55), '#07080c', 2), mat), false);
    { const f = [box(1.24, 2.3, .09, .62, 1.16, 0, '#4a3626', 0)]; for (const y of [.4, 1.2, 2.0]) f.push(box(1.18, .12, .04, .62, y, .06, TRAVE, 0)); f.push(box(1.45, .1, .03, .62, .8, .07, TRAVE, 0, 0, .55), bit(new THREE.TorusGeometry(.09, .018, 5, 14), FERRO, 4, 1.05, 1.15, .1));
      this.folha = new THREE.Mesh(mergeGeometries(f), mat); this.folha.position.set(-.62, .1, FRENTE - .04); this.folha.layers.enable(1); scene.add(this.folha); }
    // a luz da lareira nas janelas de baixo, quando acesa
    { const u = { k: { value: 0 } }; this.quente = u.k; const m = new THREE.Mesh(mergeGeometries([-2.6, 2.6].map(x => new THREE.PlaneGeometry(.88, 1.18).translate(x, 1.5, FRENTE - .06))), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(vec3(.55,.28,.08)*k*(1.-.6*v.y),1.);}' })); m.renderOrder = 3; scene.add(m); }
    // capim seco pela clareira, baixo no miolo, alto na beira
    { const c = []; for (const [x, z] of espalhar(R, 70, 6, 11.5, 1.6)) { const l = capim(R, x, z); for (const q of l) q.scale(1, .5, 1); c.push(...l); } for (const [x, z] of espalhar(R, 520, 11.8, 26, .8, (x, z) => !(Math.abs(x) < 6 && z < -11 && z > -22))) c.push(...capim(R, x, z)); add(c, false); }
    // cerca caída, tocos e montes de neve
    for (const [x, z] of espalhar(R, 46, 12.6, 22, 2.6, (x, z) => !(Math.abs(x) < 6.5 && z < -9))) g.push(bit(new THREE.SphereGeometry(.7 + R() * .9, 10, 6), R() < .5 ? NEVE : NEVE2, 21, x, -.22, z, R() * 6, 0, 0, 1, .34, .8));
    for (const [x, z] of [[-9.5, 9], [10.5, 7.5], [-12.5, -3], [12.8, -6], [-7.6, -11.4]]) g.push(cyl(.34, .28, .55, x, -.05, z, '#4a3828', 22, 9), cyl(.29, .29, .07, x, .5, z, NEVE, 21, 9));
    for (let i = 0; i < 26; i++) { const x = -15 + i * 1.15, z = 13.4 + Math.sin(i * .7) * .5; if (Math.abs(x) < 2.2 || i % 9 === 4) continue; const t = (R() - .5) * .3; g.push(box(.14, 1.1, .14, x, .45, z, '#4c3c2e', 0, 0, t), box(.18, .08, .18, x - t * .5, 1.02, z, NEVE, 21)); if (i % 3) g.push(box(1.2, .09, .06, x + .57, .62, z, '#4c3c2e', 0, 0, (R() - .5) * .14)); }
    this.ring(g, 18);
    // o pinheiral fecha a clareira; atrás da casa é cerrado
    { const livre = (x, z) => !(Math.abs(x) < 7.5 && z < -9 && z > -21) && !(Math.abs(x) < 3 && z > 12);
      pinheiros(scene, [...espalhar(R, 190, 18, 46, 3.2, livre).map(([x, z]) => [x, z, .8 + R() * .55]), ...espalhar(R, 70, 9, 24, 2.4, (x, z) => z < -21).map(([x, z]) => [x * 1.5, z - 6, 1.1 + R() * .5])], { seed: 51, tom: '#7c8ca8' }); }
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 78, w: 30, base: -2, h: 24, seed: 83, color: y => y > .55 ? '#c4cede' : '#4e5a72' }), ridge({ r: 112, w: 40, base: -2, h: 46, seed: 17, color: y => y > .5 ? '#d2dcea' : '#66748e' })]), mat), false);
    { const n = []; for (const [x, z] of espalhar(R, 36, 17, 40, 4)) n.push([x, .5 + R(), z, 7 + R() * 7]); mist(scene, n, '#aab4c8', .2); }
    snowfall(scene, { n: 750, wind: 1.1, size: .045, alpha: .7 });
    this.aberta = 0; this.abertaTo = 0; this.fogo_ = 0;
    this.movers.push(dt => { G.uFog.value.set(16, 80, .9); const a = this.aberta + Math.sign(this.abertaTo - this.aberta) * Math.min(Math.abs(this.abertaTo - this.aberta), dt / 1.3); if (a !== this.aberta) this.shadowDirty = true; this.aberta = a; this.folha.rotation.y = smooth(0, 1, a) * 1.9;
      const k = this.fogo_ * (.88 + .12 * Math.sin(this.t * 9) * Math.sin(this.t * 4.1)); this.quente.value = k; const L = lights.pool[3]; L.life = L.max = 1; L.r = 8; L.pos.set(0, 1.6, FRENTE + 1.4); L.col.setRGB(.42, .22, .07).multiplyScalar(k); });
  }
  porta(sim = true, instant) { this.abertaTo = +sim; if (instant) this.aberta = +sim; this.shadowDirty = true; }
  lenha(k) { this.fogo_ = clamp(k); }
  resetTower() { super.resetTower(); this.porta(false, true); this.lenha(0); }
}

export class CabanaDentro extends Room {
  get looks() { return [LOOK([1.12, .98, .82], [.52, .53, .66], [.28, .31, .46], [.90, 1.04, 1.34], [.09, .10, .13])]; }
  get dust() { return '#8a7860'; }
  get size() { return { x: 6.8, z: 6.2, h: 4.2 }; }
  /** mesa, cama e escada: ninguém entra */
  get blocks() { return [[-5.4, -3.4, 1.0, 1.5], [5.6, -4.3, 1.2, 1.9], [5.5, 3.6, 1.1, 1.3]]; }
  build(scene) {
    const mat = this.begin(scene, 6); this.camR = 9; this.far = 22; const add = this.add, R = rng(353), { x: X, z: Z, h: H } = this.size;
    darkSky(scene, '#05060a'); this.fogo = V(-X + .9, .5, 1.2); this.entrada = V(0, 0, Z);
    // o assoalho
    { const g = [box(2 * X + 3, .1, 2 * Z + 5, 0, -.1, .8, '#161210', 2)]; for (let x = -X + .22; x < X; x += .44) { let z = -Z; while (z < Z) { const l = 1.8 + R() * 2.6, b = Math.min(Z, z + l); g.push(box(.42, .07, b - z - .025, x, -.037, (z + b) / 2, R() < .4 ? '#4e3e30' : '#5a4838', 0)); z = b; } } add(g, false); }
    this.lid = new THREE.Group(); { const g = [box(2 * X + .6, .16, 2 * Z + .6, 0, H + .1, 0, TABUA2, 0)]; for (const z of [-3.6, -.6, 2.4]) g.push(box(2 * X, .3, .3, 0, H - .14, z, TRAVE, 0)); this.lid.add(new THREE.Mesh(mergeGeometries(g), mat)); scene.add(this.lid); }
    this.walls((side, w) => {
      const g = [], lit = [], prumos = () => { for (let x = -w / 2 + .08; x <= w / 2; x += (w - .16) / 4) g.push(box(.18, H, .1, x, H / 2, .02, TRAVE, 0)); };
      if (side === 0) { // norte: a pintura, a estante, a janela
        g.push(...tabuado(R, w, H, [[3.7, 2.15, .6, .75]])); for (const x of [-w / 2 + .09, -2.1, 2.1, w / 2 - .09]) g.push(box(.18, H, .1, x, H / 2, .02, TRAVE, 0)); g.push(...janela(3.7, 2.15, .02, 1.1, 1.4));
        lit.push(box(1.02, 1.32, .02, 3.7, 2.15, -.06, '#54688c', 7));
        for (const e of [-1, 1]) g.push(box(.14, 2.6, .34, -3.9 + e * 1.0, 1.3, .17, TRAVE, 0));
        for (let k = 0; k < 5; k++) { g.push(box(2.0, .08, .32, -3.9, .5 + k * .5, .17, TABUA2, 0)); if (k < 4) { let x = -4.8; while (x < -3.05) { const lw = .07 + R() * .09, lh = .24 + R() * .18; if (R() < .82) g.push(box(lw - .012, lh, .22, x + lw / 2, .54 + k * .5 + lh / 2, .17, ['#5c3430', '#34443c', '#3a3654', '#7a6440', '#4a4040'][R() * 5 | 0], 2, 0, R() < .08 ? .25 : 0)); x += lw; } } }
        g.push(...quadro(0, 2.35, .08));
      } else if (side === 1) { // sul: a porta, duas janelas
        g.push(...tabuado(R, w, H, [[0, 1.2, .8, 1.25], [-4, 2.1, .55, .65], [4, 2.1, .55, .65]]));
        for (const e of [-1, 1]) g.push(...janela(e * 4, 2.1, .02, 1.0, 1.2), box(.2, 2.6, .24, e * .9, 1.3, .02, TRAVE, 0)); g.push(box(2.1, .22, .26, 0, 2.56, .02, TRAVE, 0));
        for (const e of [-1, 1]) lit.push(box(.92, 1.12, .02, e * 4, 2.1, -.06, '#465a80', 7));
        // lá fora: a neve ao luar, que só se vê quando a porta cai
        g.push(box(5, .1, 3, 0, -.06, -1.6, NEVE2, 21), box(5, 4, .1, 0, 2, -3.1, '#1a2234', 2)); for (const x of [-1.5, -.5, .9, 1.7]) g.push(cone(.55, 2.4 + R(), x, 0, -2.8, '#0e1620', 2, 7));
      } else if (side === 2) { // oeste: a lareira de pedra
        g.push(...tabuado(R, w, H, [[-1.2, .9, 1.5, 1.0]])); prumos();
        const cx = -1.2; // em z do mundo: +1.2
        for (let k = 0; k < 8; k++) { const y = .16 + k * .31; for (const e of [-1, 1]) if (y < 1.55) g.push(box(.62 - (k % 2) * .08, .29, .8, cx + e * 1.15, y, .4, k % 2 ? PEDRA : PEDRA2, 2)); if (y > 1.55 && y < 2.0) for (let i = -2; i <= 2; i++) g.push(box(.56, .29, .82, cx + i * .575, y, .4, (i + k) % 2 ? PEDRA : PEDRA2, 2)); if (y >= 2.0) for (let i = -1; i <= 1; i++) g.push(box(.52, .29, .6 - (k - 6) * .04, cx + i * .535, y, .3, (i + k) % 2 ? PEDRA : PEDRA2, 2)); }
        g.push(box(1.7, H - 2.5, .46, cx, (H + 2.5) / 2, .23, PEDRA2, 2), box(3.2, .14, 1.0, cx, 2.04, .45, TRAVE, 0), box(1.7, 1.5, .06, cx, .75, .04, '#0c0a09', 2), box(2.9, .1, 1.3, cx, .0, .75, PEDRA2, 2));
        for (const [x, r] of [[-.3, .3], [.25, -.25], [0, .05]]) g.push(bit(new THREE.CylinderGeometry(.1, .1, .95, 7), '#3a2a1e', 22, cx + x, .16 + Math.abs(x) * .1, .42, r, 0, Math.PI / 2));
        g.push(cyl(.13, .1, .3, cx - 1.1, 2.11, .5, '#7a6440', 4, 9), box(.5, .36, .16, cx + .9, 2.29, .42, '#4a3a2c', 0), cyl(.016, .016, 1.2, cx + 1.7, 0, .6, FERRO, 4, 5), cyl(.016, .016, 1.1, cx + 1.85, 0, .62, FERRO, 4, 5));
      } else { // leste: a janela e peles penduradas
        g.push(...tabuado(R, w, H, [[0, 2.1, .65, .7]])); prumos(); g.push(...janela(0, 2.1, .02, 1.2, 1.3)); lit.push(box(1.12, 1.22, .02, 0, 2.1, -.06, '#465a80', 7));
        for (const x of [-2.9, 2.6]) g.push(box(1.1, 1.5, .05, x, 2.1, .08, '#6a5842', 5, 0, (R() - .5) * .1), box(1.3, .06, .08, x, 2.9, .1, TRAVE, 2));
      }
      return [g, lit];
    });
    // o fogo
    { const at = []; for (let i = 0; i < 16; i++) at.push([-X + .42 + (R() - .5) * .36, .2 + R() * .08, 1.2 + (i / 15 - .5) * .95, .28 + R() * .34 * (1 - Math.abs(i / 15 - .5))]); this.lume = chamas(scene, at, [.95, .40, .07]); this.lumeH = halos(scene, [[-X + .9, .6, 1.2, 1.5]], [.22, .09, .02]); }
    // a porta: folha de tábuas com trave; arrombada, cai para dentro
    { const f = [box(1.6, 2.4, .12, 0, 1.2, 0, '#584232', 0)]; for (const y of [.45, 1.95]) f.push(box(1.5, .16, .05, 0, y, -.08, TRAVE, 0)); f.push(box(1.9, .14, .05, 0, 1.2, -.08, TRAVE, 0, 0, .75), box(.5, .09, .06, .5, 1.15, -.12, FERRO, 4), box(1.66, .12, .1, 0, 1.45, -.13, '#3a2c20', 0));
      this.portaM = new THREE.Mesh(mergeGeometries(f), mat); const p = this.pivo = new THREE.Group(); p.position.set(0, 0, Z - .02); p.add(this.portaM); this.portaM.layers.enable(1); this.portaM.frustumCulled = false; scene.add(p);
      const s = []; for (let i = 0; i < 16; i++) s.push(box(.06 + R() * .1, .03, .3 + R() * .6, (R() - .5) * 2.6, .02 + i * .001, Z - .4 - R() * 1.8, i % 2 ? '#584232' : TRAVE, 0, R() * 3)); this.lascas = add(s, false); this.lascas.visible = false; }
    // a mesa com livros e papéis, duas cadeiras
    { const g = [], cadeira = (x, z, ry) => turn([box(.5, .07, .5, 0, .5, 0, TABUA, 0), box(.5, .55, .06, 0, .84, -.23, TABUA, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(.06, .5, .06, a * .2, .25, b * .2, TRAVE, 0))], x, z, ry);
      g.push(box(1.5, .09, 2.5, -5.4, .86, -3.4, '#64503c', 0)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(box(.12, .84, .12, -5.4 + a * .62, .42, -3.4 + b * 1.1, TRAVE, 0));
      for (const [x, z, n] of [[-5.7, -4.1, 4], [-5.2, -2.7, 2]]) for (let k = 0; k < n; k++) g.push(box(.42, .08, .3, x + (R() - .5) * .05, .945 + k * .085, z, ['#5c3430', '#34443c', '#3a3654', '#7a6440'][k % 4], 2, (R() - .5) * .5));
      g.push(box(.5, .006, .36, -5.2, .91, -3.4, '#c8bc9c', 2, .2), box(.34, .006, .46, -5.55, .912, -3.3, '#bcae8c', 2, -.4), cyl(.04, .035, .2, -5.0, .9, -4.3, '#c8c0a4', 2, 8));
      g.push(...cadeira(-4.55, -2.9, -Math.PI / 2 + .3), ...cadeira(-4.3, -4.6, -Math.PI / 2 - .5));
      // a escada para o andar de cima, no canto nordeste
      for (let k = 0; k < 11; k++) { const y = .19 * (k + 1), z = -2.6 - k * .33; g.push(box(1.7, .1, .36, 5.9, y, z, TABUA, 0), box(1.6, y, .08, 5.9, y / 2, z - .12, TABUA2, 0)); if (k % 2 === 0) g.push(cyl(.03, .03, .9, 5.08, y, z, FERRO, 4, 5)); } g.push(bar(V(5.08, 1.1, -2.6), V(5.08, 3.0, -5.9), .045, .045, TRAVE, 0, 6));
      // a cama encostada no canto sudeste, um baú ao pé
      g.push(box(1.9, .42, 2.3, 5.6, .28, 3.8, TABUA2, 0), box(1.8, .22, 2.2, 5.6, .6, 3.8, '#6c6a62', 5), box(1.82, .08, 1.3, 5.6, .72, 3.3, '#5a3c34', 5), box(.9, .18, .45, 5.6, .76, 4.6, '#b4ac9c', 5), box(1.9, .9, .1, 5.6, .7, 4.95, TRAVE, 0), box(1.0, .5, .55, 5.5, .25, 2.3, '#4a3626', 0), box(1.04, .08, .59, 5.5, .54, 2.3, FERRO, 4));
      add(g); }
    motes(scene, { n: 70, box: [13, 4, 12], color: '#c8ccd8', size: .02, vel: [.02, -.08, .01], sway: .5, alpha: .4 });
    this.neve = motes(scene, { n: 260, box: [2.4, 2.8, 4.5], color: '#dfe6f4', size: .045, vel: [.1, -.5, -1.3], sway: .4, add: false, alpha: 0, at: [0, Z - 1.6], seed: 9 });
    this.fogoK = 1; this.caida = 0; this.caindo = 0;
    this.movers.push(dt => this.viver(dt));
  }
  viver(dt) {
    if (this.caindo && this.caida < 1) { this.caida = Math.min(1, this.caida + dt / .55); this.shadowDirty = true; }
    const q = this.caida * this.caida; this.pivo.rotation.x = -q * (Math.PI / 2 - .03); this.pivo.position.y = q * .07; this.pivo.position.z = this.size.z - .02 - q * .25; this.lascas.visible = this.caida > .6; this.neve.k.value = q * .8;
    const k = this.fogoK * (.86 + .09 * Math.sin(this.t * 11) * Math.sin(this.t * 6.7) + .05 * Math.sin(this.t * 23)); this.lume.k.value = this.fogoK > .02 ? .55 + .45 * this.fogoK : 0; this.lume.n.value = Math.round(16 * Math.min(1, this.fogoK * 1.3)); this.lumeH.k.value = k;
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 14; L.pos.set(-this.size.x + 2.2, 1.6, 1.2); L.col.setRGB(1.05, .55, .20).multiplyScalar(k);
  }
  arrombar(instant) { this.caindo = 1; if (instant) this.caida = 1; this.shadowDirty = true; }
  consertar() { this.caindo = 0; this.caida = 0; this.shadowDirty = true; }
  lareira(k) { this.fogoK = clamp(k); }
  resetTower() { super.resetTower(); this.consertar(); this.lareira(1); }
}

/** a pintura na parede: um anjo de asas abertas, em pé sobre um demônio caído. Figuras chatas, como tinta. 2.6 x 1.9 m */
function quadro(x, y, z) {
  const g = [box(2.6, 1.9, .06, 0, 0, 0, '#7a6438', 4), box(2.38, 1.68, .02, 0, 0, .035, '#3a3a4e', 2)];
  const forma = (pts, c, k = 0) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))); const e = new THREE.ShapeGeometry(s).toNonIndexed().translate(0, 0, .048 + k * .002); g.push(prep(e, c, 2)); };
  forma([[-1.19, .84], [1.19, .84], [1.19, -.2], [-1.19, -.2]], '#6c7488'); forma([[-1.19, -.2], [1.19, -.2], [1.19, -.84], [-1.19, -.84]], '#8a4a2a'); // o céu e o chão em brasa
  for (const s of [-1, 1]) forma([[s * .08, .34], [s * .42, .72], [s * 1.08, .8], [s * .86, .56], [s * 1.02, .5], [s * .72, .34], [s * .84, .24], [s * .5, .16], [s * .1, .08]], '#e6e0d0', 1); // as asas
  forma([[-.13, .34], [.13, .34], [.22, -.34], [-.22, -.34]], '#c8b478', 2); // a veste
  { const c = new THREE.CircleGeometry(.11, 14).toNonIndexed().translate(0, .48, .064); g.push(prep(c, '#c8a484', 2)); const h = new THREE.RingGeometry(.15, .18, 20).toNonIndexed().translate(0, .5, .054); g.push(prep(h, '#c8a040', 2)); }
  forma([[-.06, .22], [.0, .26], [.52, -.2], [.46, -.26]], '#e0c878', 3); // a lança
  forma([[-.98, -.82], [-.72, -.48], [-.34, -.42], [-.1, -.34], [.16, -.36], [.5, -.5], [.66, -.72], [.3, -.8]], '#1c0c0e', 3); // o demônio caído
  { const c = new THREE.CircleGeometry(.13, 12).toNonIndexed().translate(.62, -.52, .06); g.push(prep(c, '#1c0c0e', 2)); }
  for (const s of [-1, 1]) forma([[.62 + s * .06, -.43], [.62 + s * .24, -.3], [.62 + s * .13, -.47]], '#1c0c0e', 4); // os chifres
  forma([[-.5, -.44], [-.9, -.08], [-.62, -.14], [-.54, .02], [-.4, -.2], [-.24, -.38]], '#1c0c0e', 4); // a asa quebrada
  return turn(g, x, 0, 0, y).map(q => q.translate(0, 0, z));
}
