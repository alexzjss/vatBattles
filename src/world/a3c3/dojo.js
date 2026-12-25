// C11, o dojo do Velho Yamaji, na véspera de Natal de 1912: duas arenas.
//   dojoTatame   o salão do grande tatame, portas corridas abertas para o pátio nevado e a janela de onde se vê o treino
//                g.arena.janela: o ponto do lado de fora da janela
//   dojoPatio    o pátio na neve, o dojo ao norte, o muro com o portão, lanternas de pedra
import { THREE, mergeGeometries, Stage, Room, LOOK, motes, sky, encoberto, box, bit, cyl, ball, cone, bar, tube, turn, prep, V, rng, clamp, TAU, roof, pine, ridge, ground, snowfall, flames, flicker, glow, traco } from './comum.js';

const MADEIRA = '#5a3e2c', ESCURA = '#3c2a20', CLARA = '#8a6644', REBOCO = '#80786a', PAPEL = '#b8a888', NEVE = '#9aa6b8', PEDRA = '#6a6a70', VERDE = '#22382a', FITA = '#7a1c1c', LUZ = '#c08a3c';
const CEU = { top: [.020, .032, .070], low: [.12, .16, .26], cloud: [.17, .20, .30], shade: [.045, .060, .11], cover: .7, speed: .5, stars: .35 };

/** uma grade de papel (shoji) de l x h, face +z, pé em y; on: acesa por trás */
function shoji(x, y, z, l, h, on = 0) {
  const g = [box(l - .08, h - .08, .03, x, y + h / 2, z, on ? LUZ : PAPEL, on ? 7 : 9)];
  for (let i = 0; i <= 3; i++) g.push(box(.035, h, .05, x - l / 2 + i * l / 3, y + h / 2, z + .03, ESCURA, 2));
  for (let i = 0; i <= 5; i++) g.push(box(l, .035, .05, x, y + i * h / 5, z + .03, ESCURA, 2));
  g.push(box(l, .34, .07, x, y + .17, z + .02, MADEIRA, 0), box(l + .04, .1, .08, x, y + h, z + .02, ESCURA, 2));
  return g;
}
/** um laço vermelho de duas pontas */
const laco = (x, y, z, s = 1) => [ball(.06 * s, x, y, z, FITA, 5, 8), ...[-1, 1].flatMap(e => [bit(new THREE.ConeGeometry(.09 * s, .24 * s, 4).rotateZ(e * Math.PI / 2), FITA, 5, x + e * .13 * s, y + .02 * s, z, 0, 0, 0, 1, 1, .4), box(.07 * s, .34 * s, .02, x + e * .07 * s, y - .22 * s, z, FITA, 5, 0, e * .25)])];
/** um punhado de agulhas de pinheiro: a matéria das guirlandas */
const ramo = (R, x, y, z, s = 1) => bit(new THREE.IcosahedronGeometry(.13 * s, 0), R() < .5 ? VERDE : '#2c4632', 2, x, y, z, R() * 6, R() * 6, R() * 6, 1.2, .8, 1);
/** uma guirlanda frouxa de a até b, com laços nas pontas */
function guirlanda(R, a, b, sag = .35) { const g = [], n = Math.round(a.distanceTo(b) / .14); for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag; g.push(ramo(R, p.x + (R() - .5) * .06, p.y + (R() - .5) * .06, p.z + (R() - .5) * .05, .75 + R() * .4)); if (i % 5 === 2) g.push(ball(.035, p.x, p.y - .05, p.z + .1, FITA, 5, 6)); } return [...g, ...laco(a.x, a.y, a.z + .1), ...laco(b.x, b.y, b.z + .1)]; }
/** a coroa de porta */
function coroa(R, x, y, z, r = .42) { const g = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; g.push(ramo(R, x + Math.sin(a) * r + (R() - .5) * .07, y + Math.cos(a) * r + (R() - .5) * .07, z + (R() - .5) * .05, .9)); if (i % 7 === 3) g.push(ball(.04, x + Math.sin(a) * r, y + Math.cos(a) * r, z + .13, FITA, 5, 6)); } return [...g, ...laco(x, y - r, z + .12, 1.3)]; }
/** um pinheirinho num vaso, com velas pequenas; devolve [peças, chamas] */
function pinheirinho(R, x, z, h = 1.7) {
  const g = [cyl(.22, .28, .34, x, 0, z, '#46302a', 2, 10), cyl(.05, .04, h * .5, x, .3, z, ESCURA, 22, 6)], f = [];
  for (let i = 0; i < 4; i++) { const r = .52 - i * .11, y = .5 + i * h * .2; g.push(cone(r, h * .3, x, y, z, i % 2 ? '#2c4632' : VERDE, 2, 9)); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + i * 1.1, p = [x + Math.sin(a) * r * .85, y + .06, z + Math.cos(a) * r * .85]; g.push(cyl(.014, .014, .09, p[0], p[1], p[2], '#d8d0bc', 2, 5)); f.push([p[0], p[1] + .12, p[2], .16]); if (k === 1) g.push(ball(.04, p[0], p[1] - .06, p[2], FITA, 5, 6)); } }
  return [g, f];
}
/** lanterna de pedra com neve no chapéu */
const toro = (x, z, on = 1) => [cyl(.42, .34, .22, x, 0, z, PEDRA, 2, 6), cyl(.16, .14, .8, x, .2, z, PEDRA, 0, 6), cyl(.3, .36, .14, x, 1.0, z, PEDRA, 2, 6), box(.4, .36, .4, x, 1.32, z, on ? LUZ : '#1c1c22', on ? 7 : 2), ...[-1, 1].flatMap(e => [-1, 1].map(f => box(.09, .4, .09, x + e * .21, 1.32, z + f * .21, PEDRA, 2))), cone(.56, .34, x, 1.52, z, PEDRA, 2, 6), cone(.44, .2, x, 1.74, z, NEVE, 21, 6), ball(.09, x, 1.98, z, NEVE, 21, 6)];

export class DojoTatame extends Room {
  get size() { return { x: 9.6, z: 9.6, h: 5.6 }; }
  get looks() { return [LOOK([1.08, .95, .76], [.52, .46, .54], [.32, .27, .36], [.8, 1.0, 1.5], [.14, .14, .20])]; }
  get dust() { return '#8a7a62'; }
  get blocks() { return [[-8.6, -8.6, .8, .8], [8.9, 7.2, .5, 1.6]]; }
  build(scene) {
    const mat = this.begin(scene, 9.6); this.camR = 11.5; this.far = 24; const add = this.add, R = rng(337), { x: X, z: Z, h: H } = this.size;
    this.skyM = encoberto(sky(scene, CEU));
    // o tatame: esteiras de 1,9 x 0,95 em fiadas trocadas, debrum de pano escuro
    { const g = [box(X * 2 + .4, .2, Z * 2 + .4, 0, -.13, 0, ESCURA, 2)];
      for (let i = 0; i < Math.round(X); i++) for (let k = 0; k < Math.round(Z); k++) { const cx = -X + (i + .5) * X * 2 / Math.round(X), cz = -Z + (k + .5) * Z * 2 / Math.round(Z), w = X * 2 / Math.round(X), d = Z * 2 / Math.round(Z), deita = (i + k) % 2;
          for (const e of [-1, 1]) { const tom = R() < .5 ? '#5c5a44' : '#585640';
            if (deita) { g.push(box(w - .03, .04, d / 2 - .02, cx, -.022, cz + e * d / 4, tom, 2)); for (const q of [-1, 1]) g.push(box(w - .03, .006, .055, cx, -.001, cz + e * d / 4 + q * (d / 4 - .04), '#38362c', 5)); }
            else { g.push(box(w / 2 - .02, .04, d - .03, cx + e * w / 4, -.022, cz, tom, 2)); for (const q of [-1, 1]) g.push(box(.045, .006, d - .03, cx + e * w / 4 + q * (w / 4 - .04), -.001, cz, '#38362c', 5)); } } }
      add(g, false); }
    const fogo = [];
    this.walls((lado, W) => {
      const g = [], lit = [];
      const pilar = x => g.push(box(.3, H, .3, x, H / 2, .02, ESCURA, 2));
      const travessas = () => { g.push(box(W, .24, .34, 0, 3.15, .04, MADEIRA, 0), box(W, .34, .36, 0, H - .17, .04, ESCURA, 2), box(W, .2, .14, 0, .1, .06, ESCURA, 2)); };
      const parede = (x0, x1, y0 = 0, y1 = H) => g.push(box(x1 - x0, y1 - y0, .16, (x0 + x1) / 2, (y0 + y1) / 2, -.12, REBOCO, 21));
      const lambri = (x0, x1) => g.push(box(x1 - x0, 1.05, .08, (x0 + x1) / 2, .52, .0, MADEIRA, 0), box(x1 - x0, .1, .14, (x0 + x1) / 2, 1.08, .02, CLARA, 0));
      if (lado === 0) { // norte: as portas corridas abertas para o pátio
        parede(-X, -4.8); parede(4.8, X); parede(-4.8, 4.8, 3.15, H); lambri(-X, -4.8); lambri(4.8, X);
        for (const e of [-1, 1]) g.push(...shoji(e * 4.1, 0, .06, 1.5, 3.02), ...shoji(e * 3.55, 0, -.06, 1.5, 3.02));
        g.push(box(9.6, .08, .3, 0, .0, -.05, CLARA, 2), ...guirlanda(R, V(-4.6, 3.02, .28), V(0, 3.02, .28), .42), ...guirlanda(R, V(0, 3.02, .28), V(4.6, 3.02, .28), .42));
        for (const x of [-9.4, -4.8, 4.8, 9.4]) pilar(x);
      } else if (lado === 3) { // leste: a janela de grade, por onde se vê o tatame
        const jz = 1.6; parede(-Z, -jz - 1.7); parede(-jz + 1.7, Z); parede(-jz - 1.7, -jz + 1.7, 0, 1.25); parede(-jz - 1.7, -jz + 1.7, 2.95, H);
        lambri(-Z, -jz - 1.75); lambri(-jz + 1.75, Z);
        for (let i = 0; i <= 4; i++) g.push(box(i % 4 ? .06 : .14, 1.7, .09, -jz - 1.7 + i * .85, 2.1, -.04, ESCURA, 2)); g.push(box(3.55, .05, .08, -jz, 2.55, -.04, ESCURA, 2)); for (const y of [1.25, 2.95]) g.push(box(3.65, .14, .22, -jz, y, -.02, ESCURA, 2));
        g.push(...guirlanda(R, V(-jz - 1.9, 3.55, .28), V(-jz + 1.9, 3.55, .28), .22));
        for (const x of [-9.4, -4.8, 4.8, 9.4]) pilar(x);
      } else if (lado === 2) { // oeste: o nicho do rolo pintado e as espadas de treino
        parede(-Z, Z); lambri(-Z, Z); for (const x of [-9.4, -4.8, -1.7, 1.7, 4.8, 9.4]) pilar(x);
        g.push(box(3.1, .32, .5, 0, .16, .2, ESCURA, 0), box(1.3, 2.5, .05, 0, 2.55, -.02, PAPEL, 21), box(1.45, .09, .09, 0, 3.82, .02, ESCURA, 2), box(1.45, .09, .09, 0, 1.3, .02, ESCURA, 2));
        // um círculo de um traço só, a tinta
        g.push(prep(traco(Array.from({ length: 30 }, (_, i) => { const a = 2.2 - i / 29 * 5.7; return [Math.cos(a) * .42, 2.7 + Math.sin(a) * .42, .15 * (1 - i / 36)]; }), .02), '#1a1618', 5));
        for (const s of [-1, 1]) { for (const y of [1.55, 2.0, 2.45]) g.push(box(2.2, .1, .14, s * 6.9, y, .1, ESCURA, 2)); for (let i = 0; i < 6; i++) { const x = s * 6.9 - .85 + i * .34; g.push(bar(V(x, 1.35, .22), V(x + .06, 2.75, .2), .028, .025, '#7a5638', 0, 6), box(.1, .03, .06, x + .015, 1.72, .23, ESCURA, 2)); } }
      } else { // sul: a porta de entrada, com a coroa
        parede(-X, X); lambri(-X, -1.7); lambri(1.7, X); for (const x of [-9.4, -4.8, -1.7, 1.7, 4.8, 9.4]) pilar(x);
        for (const e of [-1, 1]) g.push(box(1.55, 3.0, .1, e * .8, 1.5, .0, MADEIRA, 0), box(.09, .3, .06, e * .14, 1.4, .08, '#2a2a30', 4));
        g.push(...coroa(R, -.8, 2.25, .14));
        for (const s of [-1, 1]) g.push(...shoji(s * 6.9, 1.15, -.02, 1.9, 1.7, 0));
      }
      travessas();
      // as lanternas de papel penduradas nos pilares
      for (const x of [-4.8, 4.8]) { g.push(box(.06, .06, .5, x, 3.85, .34, ESCURA, 2), cyl(.012, .012, .26, x, 3.56, .56, ESCURA, 2, 4)); lit.push(cyl(.2, .2, .48, x, 3.08, .56, LUZ, 7, 10)); g.push(cyl(.22, .22, .05, x, 3.54, .56, ESCURA, 2, 10), cyl(.22, .22, .05, x, 3.05, .56, ESCURA, 2, 10)); }
      return [g, lit.length ? lit : null];
    });
    // o forro de vigas: some quando a câmera sobe acima dele
    { const g = [box(X * 2 + .4, .1, Z * 2 + .4, 0, H + .12, 0, '#2a1e18', 2)]; for (let z = -8; z <= 8; z += 3.2) g.push(box(X * 2, .3, .26, 0, H - .1, z, ESCURA, 2)); g.push(box(.3, .34, Z * 2, 0, H - .28, 0, MADEIRA, 0)); this.lid = new THREE.Mesh(mergeGeometries(g), mat); scene.add(this.lid); }
    { const [a, f] = pinheirinho(R, -8.6, -8.6, 1.9); add(a); fogo.push(...f); add([box(.6, .4, .6, -7.6, .2, -9.0, '#6a2a2a', 5, .3), box(.62, .08, .14, -7.6, .41, -9.0, '#c0a060', 5, .3), box(.42, .26, .42, -8.9, .13, -7.6, '#2c4a3a', 5, -.4)]); }
    // o banco do mestre, com o bule
    add([box(.7, .4, 2.6, 9.0, .2, 7.2, MADEIRA, 0), box(.82, .07, 2.75, 9.0, .42, 7.2, CLARA, 0), ball(.17, 9.0, .6, 6.6, '#2c2a2e', 4, 10, 1, .8, 1), cyl(.02, .02, .2, 9.0, .66, 6.45, '#2c2a2e', 4, 5), cyl(.07, .08, .09, 9.0, .45, 7.1, '#b8b0a4', 2, 8), cyl(.07, .08, .09, 9.0, .45, 7.45, '#b8b0a4', 2, 8)]);
    // lá fora: o pátio nevado, o muro, pinheiros e lanternas de pedra
    this.janela = V(X + .8, 1.9, -1.6);
    { const g = [box(5.6, .9, 6.4, 13.2, .36, -1.6, ESCURA, 0)]; for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) g.push(box(1.7, .05, .94, 11.4 + i * 1.78, .83, -4.12 + k * 1.01, (i + k) % 2 ? '#5c5a44' : '#55533e', 2));
      for (const z of [-4.9, 1.7]) g.push(box(.22, 3.4, .22, 15.9, 1.7, z, ESCURA, 2)); g.push(box(.26, .26, 7, 15.9, 3.4, -1.6, MADEIRA, 0), box(.16, 2.6, 6.6, 16.2, 1.5, -1.6, REBOCO, 9), ...turn([...shoji(-2, .86, 0, 1.8, 2.2, 1), ...shoji(2, .86, 0, 1.8, 2.2, 1)], 16.05, -1.6, -Math.PI / 2));
      add(g); }
    { const g = [ground(90, NEVE, 21, -.09, 56)];
      for (const [x, z, l, ry] of [[0, -26, 44, 0], [24, -2, 52, Math.PI / 2], [-24, -2, 52, Math.PI / 2]]) g.push(box(l, 2.6, .5, x, 1.3, z, REBOCO, 9, ry), box(l + .2, .2, .9, x, 2.7, z, '#2b303c', 2, ry), box(l + .1, .14, .8, x, 2.86, z, NEVE, 21, ry));
      for (const [x, z, h] of [[-9, -20, 6], [-13, -16, 4.5], [8, -22, 7], [13, -17, 5], [18, -6, 6], [19, 8, 5], [-18, 4, 6]]) g.push(...pine(x, z, h, R, { snow: NEVE }));
      g.push(...toro(-4, -14), ...toro(4.4, -15.5), ...toro(14.5, 2.5), ...toro(-3, -22, 0));
      for (let i = 0; i < 20; i++) g.push(box(1.1, .06, .9, (R() - .5) * .8, -.07, -10.6 - i * .75, PEDRA, 2, (R() - .5) * .3));
      add(g, false); }
    add([ridge({ r: 70, w: 26, base: -4, h: 20, seed: 9, color: (y, ny) => y > .55 && ny > .5 ? '#8c98ac' : '#2c3446', mat: 25 })], false);
    scene.add(glow([[-4, -14, 3, [.34, .20, .06]], [4.4, -15.5, 3, [.34, .20, .06]], [14.5, 2.5, 3.2, [.34, .20, .06]]], -.06));
    motes(scene, { n: 260, box: [18, 7, 9], color: '#dfe6f4', size: .045, vel: [.15, -.7, .1], sway: .5, add: false, alpha: .7, at: [0, -15] });
    motes(scene, { n: 140, box: [6, 7, 14], color: '#dfe6f4', size: .045, vel: [.1, -.7, .1], sway: .4, add: false, alpha: .7, at: [13.4, -1.6] });
    scene.add(glow([[-4.8, -9, 3, [.10, .060, .02]], [4.8, -9, 3, [.10, .060, .02]], [-9, 4.8, 3, [.10, .060, .02]], [-8.6, -8.6, 2.4, [.14, .08, .02]]], .006));
    flames(scene, fogo).k.value = .7;
    // as velas e lanternas: não há neve dentro, a que cai fica do lado de fora
    flicker(this, [0, 3.6, -1], [.34, .23, .12], 16);
  }
}

export class DojoPatio extends Stage {
  get looks() { return [LOOK([.86, .90, 1.06], [.40, .46, .68], [.22, .26, .46], [1.6, 1.05, .6], [.16, .20, .32])]; }
  get dust() { return '#c6d0e0'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 16.5; this.far = 32; const add = this.add, R = rng(347);
    this.skyM = encoberto(sky(scene, CEU));
    add(new THREE.Mesh(ground(110, NEVE, 21, 0, 72), mat), false);
    const fogo = [];
    // o dojo, ao norte: a varanda alta, as colunas, as portas de papel acesas e o telhado de duas alturas
    { const g = [], Z = -19;
      g.push(box(20, .8, 7, 0, .4, Z - 1.5, ESCURA, 0), box(20.6, .16, 7.6, 0, .86, Z - 1.5, CLARA, 0)); for (let i = 0; i < 3; i++) g.push(box(5 - i * .1, .27, .5, 0, .13 + i * .27, Z + 3.3 - i * .5, PEDRA, 0), box(5 - i * .1, .03, .46, 0, .28 + i * .27, Z + 3.3 - i * .5, NEVE, 21));
      for (const x of [-9.6, -6, -2.6, 2.6, 6, 9.6]) g.push(cyl(.18, .16, 3.5, x, .9, Z + 1.6, ESCURA, 2, 10), box(.5, .2, .5, x, 4.45, Z + 1.6, MADEIRA, 0));
      g.push(box(18, 3.7, .3, 0, 2.75, Z - 2.0, REBOCO, 9), box(20, .34, .34, 0, 4.6, Z + 1.6, MADEIRA, 0));
      for (const x of [-7.8, -4.3, 4.3, 7.8]) g.push(...shoji(x, .95, Z - 1.82, 2.8, 2.9, 1));
      for (const e of [-1, 1]) g.push(box(2.0, 3.0, .12, e * 1.02, 2.45, Z - 1.8, MADEIRA, 0), box(.1, .34, .08, e * .2, 2.3, Z - 1.72, '#2a2a30', 4));
      g.push(...coroa(R, 0, 3.35, Z - 1.6, .5), ...guirlanda(R, V(-6, 4.42, Z + 1.85), V(-2.6, 4.42, Z + 1.85)), ...guirlanda(R, V(-2.6, 4.42, Z + 1.85), V(2.6, 4.42, Z + 1.85), .5), ...guirlanda(R, V(2.6, 4.42, Z + 1.85), V(6, 4.42, Z + 1.85)));
      g.push(...roof(0, 4.75, Z - 1, 23, 9.5, 2.2, { snow: NEVE, ridge: 16 }), box(12, 1.6, 3.4, 0, 7.2, Z - 1.6, REBOCO, 9), ...[-4, -1.35, 1.35, 4].flatMap(x => shoji(x, 6.6, Z + .15, 2.0, 1.2, 1)), ...roof(0, 8.0, Z - 1.6, 15, 6.4, 2.6, { snow: NEVE, ridge: 9 }));
      // a tábua do nome, sem letreiro: um traço de pincel
      g.push(box(3.4, .85, .12, 0, 5.15, Z + 3.7, ESCURA, 2), prep(traco([[-1.2, 5.05, .06], [-.6, 5.22, .2], [.2, 5.12, .16], [.8, 5.2, .12], [1.25, 5.1, .03]], Z + 3.77), '#c8a868', 5));
      add(g); }
    // as alas dos dois lados
    { for (const e of [-1, 1]) { const g = [box(5, 3.4, 12, e * 19, 1.7, -14, REBOCO, 9), box(5.2, .5, 12.2, e * 19, .25, -14, ESCURA, 0), ...roof(e * 19, 3.5, -14, 7, 14, 2.0, { snow: NEVE, ridge: 0 })]; for (let z = -18.5; z <= -9; z += 3.1) g.push(...turn(shoji(0, .8, 0, 2.2, 2.1, z > -14 ? 1 : 0), e * 16.45, z, -e * Math.PI / 2)); add(g); } }
    // o muro com telha e neve, e o portão ao sul
    { const g = []; const muro = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2), ry = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, d = l / n + .02; g.push(box(.5, 2.1, d, x, 1.25, z, REBOCO, 9, ry), box(.62, .5, d, x, .25, z, PEDRA, 0, ry), box(1.1, .2, d, x, 2.4, z, '#2b303c', 2, ry), box(.8, .18, d, x, 2.57, z, NEVE, 21, ry)); if (i % 2 === 0) g.push(box(.62, 2.3, .26, x, 1.15, z, ESCURA, 2, ry)); } };
      muro(-19, -8, -19, 19); muro(19, -8, 19, 19); muro(-19, 19, -3.6, 19); muro(3.6, 19, 19, 19);
      for (const e of [-1, 1]) g.push(box(.55, 4.2, .55, e * 3.1, 2.1, 19, ESCURA, 2), box(.8, .3, .8, e * 3.1, .15, 19, PEDRA, 0), box(2.7, 3.2, .18, e * 1.45, 1.6, 19, MADEIRA, 0));
      g.push(box(8, .4, .6, 0, 4.1, 19, MADEIRA, 0), ...roof(0, 4.4, 19, 9, 3.2, 1.3, { snow: NEVE, ridge: 6 }), ...turn([...coroa(R, 0, 0, 0, .46)], 0, 18.82, Math.PI, 2.3));
      this.ring(g, 18); }
    // lanternas de pedra, postes de treino e o pinheirinho na varanda
    { const g = []; for (const [x, z] of [[-4.2, -14], [4.2, -14], [-14.6, -3], [14.6, -3], [-9, 15], [9, 15]]) g.push(...toro(x, z));
      for (const [x, z] of [[-14.2, 7], [-15.4, 8.6], [-13.8, 10.2]]) g.push(cyl(.16, .14, 1.7, x, 0, z, MADEIRA, 22, 8), cyl(.19, .19, .5, x, 1.0, z, '#8a7a56', 5, 8), cyl(.17, .15, .08, x, 1.7, z, NEVE, 21, 8));
      add(g); }
    { const [a, f] = pinheirinho(R, 0, 0, 1.8); for (const q of a) q.translate(-4.1, .94, -18.6); add(a); fogo.push(...f.map(([x, y, z, r]) => [x - 4.1, y + .94, z - 18.6, r])); }
    // pinheiros e montanhas além do muro
    { const g = []; for (let i = 0; i < 70; i++) { const a = R() * TAU, r = 24 + R() * 16, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -14 && Math.abs(x) < 15) continue; g.push(...pine(x, z, 4.5 + R() * 5, R, { snow: NEVE })); } this.ring(g, 20); }
    add([ridge({ r: 74, w: 28, base: -5, h: 24, seed: 11, color: (y, ny) => y > .5 && ny > .5 ? '#8c98ac' : '#2c3446', mat: 25 })], false);
    scene.add(glow([[-4.2, -14, 3.4, [.36, .21, .06]], [4.2, -14, 3.4, [.36, .21, .06]], [-14.6, -3, 3.4, [.36, .21, .06]], [14.6, -3, 3.4, [.36, .21, .06]], [-9, 15, 3.4, [.36, .21, .06]], [9, 15, 3.4, [.36, .21, .06]], [-6, -15.4, 3, [.24, .14, .04]], [6, -15.4, 3, [.24, .14, .04]]]));
    flames(scene, fogo).k.value = .7;
    snowfall(scene, { n: 900, wind: .25, alpha: .75 });
    flicker(this, [0, 3, -16], [.34, .22, .10], 13);
  }
}
