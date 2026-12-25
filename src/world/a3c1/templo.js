// C04, o Templo dos Deuses: salão redondo a céu aberto no alto, seis dragões de pedra sentados em pedestais, cada um com os olhos
// (e a gema do pedestal) na cor do elemento. O miolo é liso e largo: cabe o trio e um elemental gigante.
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, beam, prep, G, V, rng, clamp, TAU, sky, ridge, boulder, glow, flicker, por, oval, membro, pano, nuvens } from './comum.js';

/** raio do salão */
export const SALAO = 16.5;
/** os seis: as cores das seis torres da Estrela Cadente, com a luz de cada um. a: onde fica (graus; 180 é o norte) */
export const DRAGOES = [
  { nome: 'verde', olho: '#3ad070', l: [.02, .12, .05], a: 150 }, { nome: 'azul', olho: '#3a8cff', l: [.02, .06, .16], a: 210 },
  { nome: 'vermelho', olho: '#ff3a22', l: [.16, .03, .015], a: 270 }, { nome: 'branco', olho: '#f0f4ff', l: [.10, .11, .13], a: 330 },
  { nome: 'roxo', olho: '#b050ff', l: [.09, .03, .15], a: 30 }, { nome: 'dourado', olho: '#ffb828', l: [.15, .09, .015], a: 90 },
];
const STONE = '#8c857a', DARK = '#5e5850', PALE = '#aaa294', SCALE = '#7a746c', BELLY = '#989082', WING = '#56504c';

/** um dragão sentado, olhando para +z, da base (y = 0) até uns 5,6 m */
function dragao(olho) {
  const g = [], fire = [], c = SCALE;
  g.push(oval(0, .95, -.55, .95, .85, 1.0, c), oval(0, 1.75, .05, .78, 1.15, .72, c, 2, .42), oval(0, 1.68, .45, .52, .95, .42, BELLY, 2, .42));
  for (let i = 0; i < 6; i++) g.push(box(.62 - i * .045, .09, .16, 0, 1.05 + i * .27, .72 + i * .075 - (i > 4 ? .08 : 0), PALE, 2, 0, 0, .32));
  for (const s of [-1, 1]) {
    // as patas: a de trás dobrada, a da frente firme na beira
    g.push(...membro([[s * .72, 1.15, -.55, .42], [s * 1.02, .75, .2, .27], [s * .9, .2, -.1, .18], [s * .95, .12, .5, .16]], c));
    g.push(...membro([[s * .55, 2.1, .4, .26], [s * .72, 1.2, .72, .17], [s * .68, .18, 1.05, .13]], c));
    for (const [px, pz] of [[s * .68, 1.12], [s * .95, .55]]) { g.push(oval(px, .12, pz, .22, .13, .24, c)); for (const k of [-1, 0, 1]) g.push(...membro([[px + k * .12, .14, pz + .12, .065], [px + k * .18, .1, pz + .36, .05], [px + k * .2, -.02, pz + .46, .008]], DARK, 2, 5)); }
    // as asas: três ossos em leque com o couro entre eles
    const om = [s * .5, 2.5, -.3], cot = [s * 1.6, 4.0, -.85], pulso = [s * 2.35, 5.0, -.7], dedos = [[s * 3.5, 4.3, -.95], [s * 3.3, 2.9, -1.15], [s * 2.5, 1.8, -1.2]], base = [s * .7, 1.5, -.95];
    g.push(...membro([[...om, .2], [...cot, .13], [...pulso, .09]], DARK, 2, 8), cone(.07, .35, pulso[0], pulso[1], pulso[2], PALE, 2, 5));
    for (const d of dedos) g.push(...membro([[...pulso, .075], [(pulso[0] + d[0]) / 2 + s * .18, (pulso[1] + d[1]) / 2 + .12, (pulso[2] + d[2]) / 2, .05], [...d, .012]], DARK, 2, 6));
    const fan = [...dedos, base], P = [];
    for (let i = 0; i < fan.length - 1; i++) { const a = fan[i], b = fan[i + 1], m = a.map((v, k) => (v + b[k]) / 2 + (pulso[k] - (v + b[k]) / 2) * .22); P.push([pulso, a, m], [pulso, m, b]); }
    P.push([pulso, base, om], [pulso, om, cot]); g.push(pano(P, WING, 2));
  }
  // o pescoço em S, a cabeça baixa sobre quem chega
  g.push(...membro([[0, 2.45, .35, .5], [0, 3.35, .45, .33], [0, 4.1, .25, .27], [0, 4.7, .55, .24], [0, 4.82, .95, .22]], c, 2, 12));
  for (let i = 0; i < 6; i++) g.push(box(.36 - i * .02, .07, .12, 0, 2.95 + i * .3, [.86, .8, .68, .56, .66, .8][i], PALE, 2, 0, 0, [.1, -.15, -.3, .1, .5, .7][i]));
  g.push(oval(0, 4.86, 1.05, .34, .3, .4, c), ...membro([[0, 4.86, 1.2, .26], [0, 4.76, 1.66, .15], [0, 4.7, 1.96, .1]], c), oval(0, 4.73, 1.95, .14, .1, .13, DARK), ...membro([[0, 4.6, 1.05, .2], [0, 4.42, 1.6, .11], [0, 4.36, 1.88, .06]], BELLY));
  for (const s of [-1, 1]) {
    g.push(...membro([[s * .2, 5.05, .92, .12], [s * .4, 5.4, .45, .08], [s * .52, 5.56, -.12, .012]], PALE, 2, 7), ...membro([[s * .3, 4.85, .85, .07], [s * .56, 4.96, .4, .008]], PALE, 2, 6), box(.2, .09, .36, s * .22, 5.05, 1.18, DARK, 2, s * .25, 0, .2));
    for (let i = 0; i < 4; i++) g.push(cone(.03, .14, s * (.13 - i * .008), 4.52 - i * .012, 1.3 + i * .16, PALE, 2, 4));
    fire.push(oval(s * .27, 4.95, 1.27, .085, .06, .09, olho, 7), oval(s * .09, 4.79, 2.04, .025, .025, .03, '#0c0a0a', 2));
  }
  // a espinha e a cauda que dá a volta na frente dos pés
  for (const [y, z, h] of [[4.95, .6, .26], [4.5, .02, .32], [3.95, -.05, .36], [3.35, .05, .4], [2.75, -.42, .42], [2.1, -.85, .4], [1.55, -1.3, .34]]) g.push(bit(new THREE.ConeGeometry(.1, h, 4), PALE, 2, 0, y, z, 0, -.75, 0));
  const cauda = [[0, .8, -1.35, .42], [1.05, .3, -1.3, .28], [1.5, .2, -.1, .22], [1.35, .18, .95, .17], [.45, .16, 1.42, .11], [-.35, .2, 1.5, .02]];
  g.push(...membro(cauda, c), cone(.14, .42, -.4, .14, 1.5, PALE, 2, 4));
  return [g, fire];
}

export class TemploDeuses extends Stage {
  get looks() { return [LOOK([1.0, .90, .76], [.34, .33, .46], [.17, .16, .28], [1.3, 1.0, .72], [.22, .20, .25])]; }
  get dust() { return '#948c80'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  camIn(p) { const d = Math.hypot(p.x, p.z), m = SALAO - .9; if (d > m) { p.x *= m / d; p.z *= m / d; } }
  build(scene) {
    this.begin(scene, 12.5); this.far = 22; const add = this.add, R = rng(97), g = [], mat = this.mat;
    add(new THREE.Mesh(prep(floor(SALAO + 1.5, 0), '#4c4842', 2).translate(0, -.06, 0), mat), false);
    // o piso: anéis de lajes lavradas em volta de um disco liso
    g.push(prep(floor(2.6, 0, 0, 0), '#776f66', 9).translate(0, -.008, 0));
    for (let ring = 0; ring < 7; ring++) { const r0 = 2.65 + ring * 2, r1 = r0 + 1.96, n = Math.round((r0 + 1) * 2.4);
      for (let i = 0; i < n; i++) { const a0 = (i + (ring % 2) * .5) / n * TAU, a1 = a0 + TAU / n - .012, c = ring === 4 ? '#5e5850' : ['#776f66', '#7e766c', '#706960'][R() * 3 | 0];
        g.push(prep(new THREE.RingGeometry(r0, r1 - .04, 6, 1, a0, a1 - a0).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.012 + R() * .006, 0), c, 9)); } }
    // cada dragão no seu pedestal, o caminho da cor dele apontando o centro
    this.olhos = []; const luzes = [];
    for (const D of DRAGOES) {
      const a = D.a * Math.PI / 180, x = Math.sin(a) * (SALAO - 1.2), z = Math.cos(a) * (SALAO - 1.2), ry = a + Math.PI;
      const [st, fire] = dragao(D.olho);
      const ped = [box(4.2, .4, 4.0, 0, .2, 0, DARK, 0), box(3.6, 1.5, 3.4, 0, 1.15, 0, STONE, 0), box(4.0, .32, 3.8, 0, 2.06, 0, PALE, 0)];
      const gema = [bit(new THREE.OctahedronGeometry(.34), D.olho, 4, 0, 1.15, 1.8, 0, 0, 0, 1, 1, .5)];
      const bloco = [...ped, ...gema, ...por(st, 0, 2.22, 0), ...por(fire, 0, 2.22, 0)];
      const grupo = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(por(bloco, x, 0, z, ry)), mat); m.layers.enable(1); grupo.add(m); scene.add(grupo); luzes.push({ a, grupo });
      const luz = glow([[x * .74, z * .74, 3.2, D.l]], .012); scene.add(luz); this.olhos.push(luz);
      { const veio = '#' + new THREE.Color(D.olho).lerp(new THREE.Color('#6a645c'), .6).getHexString(); g.push(box(.09, .006, 8.6, Math.sin(a) * 7.3, -.001, Math.cos(a) * 7.3, veio, 9, a)); }
    }
    // o que ficar entre a câmera e a sala some
    const some = (list) => this.movers.push(() => { const e = this.eye, fora = e && Math.hypot(e.x, e.z) > this.R - .5, at = fora ? Math.atan2(e.x, e.z) : 0; for (const q of list) { const v = !(fora && Math.abs(Math.atan2(Math.sin(q.a - at), Math.cos(q.a - at))) < .62); if (v !== q.grupo.visible) { q.grupo.visible = v; this.shadowDirty = true; } } });
    some(luzes);
    // a parede entre os dragões, com duas colunas cada vão; atrás de cada dragão, um nicho alto com arco quebrado
    const muro = [];
    for (let i = 0; i < 6; i++) {
      const mid = (i * 60) * Math.PI / 180; // os vãos entre os dragões
      for (let k = -4; k <= 4; k++) { const a = mid + k * .072, r = SALAO + 1.3, h = Math.abs(k) < 2 && i === 3 ? 0 : 3.2 + (R() < .2 ? -1.1 - R() : 0);
        if (h) muro.push(box(1.36, h, .9, Math.sin(a) * r, h / 2, Math.cos(a) * r, k % 2 ? '#736c62' : '#7b7469', 0, a), box(1.4, .28, 1.1, Math.sin(a) * r, h + .14, Math.cos(a) * r, PALE, 0, a)); }
      for (const k of [-1, 1]) { const a = mid + k * .2, r = SALAO + .5, x = Math.sin(a) * r, z = Math.cos(a) * r, H = R() < .3 ? 4 + R() * 3 : 10.5;
        muro.push(cyl(.85, .8, .6, x, 0, z, DARK, 0, 12), cyl(.62, .52, H, x, .6, z, STONE, 0, 14)); for (let y = 2.4; y < H; y += 2.2) muro.push(cyl(.66, .66, .12, x, y, z, DARK, 0, 14));
        if (H > 10) muro.push(cyl(.56, .9, .5, x, 11.1, z, PALE, 0, 12), box(1.9, .42, 1.9, x, 11.8, z, PALE, 0, a)); else muro.push(boulder(x + R() * 1.4 - .7, .3, z + R() * 1.4 - .7, .9, .7, .8, 800 + i, '#6a645c')); }
    }
    this.ring(muro, 18);
    // a arquitrave que ainda está de pé, alta, no lado norte
    for (const i of [2, 4]) { const mid = i * 60 * Math.PI / 180; for (let k = -2; k <= 2; k++) { const a = mid + k * .082; g.push(box(1.45, .9, 1.3, Math.sin(a) * (SALAO + .5), 12.45, Math.cos(a) * (SALAO + .5), PALE, 0, a)); } }
    // braseiros nos vãos
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.sin(a) * 14.2, z = Math.cos(a) * 14.2; g.push(cyl(.5, .35, .2, x, 0, z, DARK, 0, 8), cyl(.14, .14, 1.0, x, .2, z, '#2a2628', 4, 8), cyl(.22, .48, .34, x, 1.2, z, '#2a2628', 4, 10), ball(.24, x, 1.56, z, '#c8682a', 7, 8, 1.1, .6, 1.1)); scene.add(glow([[x, z, 2.4, [.09, .045, .012]]], .016)); }
    flicker(this, [0, 4, -12], [1.0, .6, .26], 9, .45);
    add(g);
    // por fora: o templo está no alto de um pico, sobre as nuvens
    add(new THREE.Mesh(prep(new THREE.CylinderGeometry(SALAO + 3, SALAO - 4, 22, 24, 1, true).toNonIndexed().translate(0, -11.2, 0), '#3e3a3a', 24), mat), false);
    nuvens(scene, { y: -20, speed: 1.4, low: [.09, .09, .14], high: [.36, .32, .34], horizon: [.34, .24, .22] });
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 120, w: 40, base: -30, h: 46, seed: 21, color: y => y > .72 ? '#8a7c78' : '#342e3e', mat: 25 })]), mat), false);
    sky(scene, { top: [.045, .055, .14], low: [.40, .22, .16], cloud: [.42, .28, .28], shade: [.07, .06, .12], cover: .55, stars: .5, speed: 1.6 });
    motes(scene, { n: 220, box: [30, 12, 30], color: '#e8cc9a', size: .028, vel: [.06, .1, 0], sway: .9, alpha: .55 });
    this.movers.push(() => { G.uFog.value.set(24, 130, .75); this.olhos.forEach((l, i) => l.scale.setScalar(1 + .03 * Math.sin(this.t * 1.4 + i))); });
  }
}
