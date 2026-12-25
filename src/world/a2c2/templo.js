// C06, o templo dos enigmas: sala escavada na rocha, o piso em tabuleiro de 8 x 8 com sete casas marcadas por
// símbolos de uma roda, quatro janelas que jogam a luz na estátua do rei Gran. M. Arthur e a porta arrombada ao sul.
import { THREE, Room, LOOK, motes, floor, box, bit, cyl, bar, tube, pools, beam, prep, rock, V, rng, TAU, flicker, letras, seixo } from './comum.js';
import { darkSky } from '../prologo/stage.js';

/** o tabuleiro: casa (col, fil) de 0 a 7; a coluna 0 é a do oeste (-x), a fileira 0 é a do norte (-z, a da estátua) */
export const TABULEIRO = { n: 8, lado: 2.2 };
export const casa = (col, fil) => ({ col, fil, x: (col - 3.5) * TABULEIRO.lado, z: (fil - 3.5) * TABULEIRO.lado, lado: TABULEIRO.lado });
/** a casa em que um ponto do chão cai, ou null na borda de pedra */
export const casaDe = (x, z) => { const c = Math.floor(x / TABULEIRO.lado + 4), f = Math.floor(z / TABULEIRO.lado + 4); return c >= 0 && c < 8 && f >= 0 && f < 8 ? casa(c, f) : null; };
/** as sete casas marcadas */
export const CASAS = [[1, 1, 'circulo'], [5, 1, 'triangulo'], [3, 2, 'quadrado'], [6, 3, 'losango'], [1, 4, 'ondas'], [4, 5, 'cruz'], [2, 6, 'olho']].map(([c, f, s]) => ({ ...casa(c, f), simbolo: s }));

const ROCHA = ['#7a5e48', '#6c5240', '#8a6c50'], PEDRA = '#8e765a', CLARA = '#8a7a66', ESCURA = '#4a3e38', OURO = '#b8934c', BRONZE = '#7a6038';

/** um dos sete símbolos, deitado no chão, centrado em (x, z), com raio r */
function simbolo(nome, x, z, r, c, y, m = 4) {
  const g = [], L = (a, b, d, e) => g.push(box(Math.hypot(d - a, e - b) * r + .07, .012, .07, x + (a + d) / 2 * r, y, z + (b + e) / 2 * r, c, m, -Math.atan2(e - b, d - a)));
  const poli = (n, k = 1, a0 = -Math.PI / 2) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, b = a0 + (i + 1) / n * TAU; L(Math.cos(a) * k, Math.sin(a) * k, Math.cos(b) * k, Math.sin(b) * k); } };
  if (nome === 'circulo') poli(16); else if (nome === 'triangulo') poli(3); else if (nome === 'quadrado') poli(4, 1, Math.PI / 4); else if (nome === 'losango') { poli(4); poli(4, .45); }
  else if (nome === 'ondas') for (const o of [-.45, .1, .65]) for (let i = 0; i < 4; i++) L(-.9 + i * .45, o - (i % 2) * .35, -.45 + i * .45, o - ((i + 1) % 2) * .35);
  else if (nome === 'cruz') { L(0, -1, 0, 1); L(-.7, -.4, .7, -.4); L(-.45, .45, .45, .45); }
  else { for (let i = 0; i < 8; i++) { const a = -1 + i / 4, b = a + .25; L(a, -.55 * (1 - a * a), b, -.55 * (1 - b * b)); L(a, .55 * (1 - a * a), b, .55 * (1 - b * b)); } poli(8, .26); }
  return g;
}

/** o rei de bronze: coroado, barbado, de capa, a espada com a ponta no chão e o elmo debaixo do braço. Olha para +z */
function rei() {
  const g = [], B = BRONZE, E = '#5a4630', C = '#94763f', V_ = (x, y, z) => V(x, y, z);
  for (const s of [-1, 1]) g.push(bar(V_(s * .22, 0, .05), V_(s * .2, 1.05, 0), .15, .17, B, 4, 9), box(.26, .16, .46, s * .23, .08, .14, E, 4), bit(new THREE.SphereGeometry(.14, 8, 6), C, 4, s * .2, .62, .1));
  // túnica, tronco, cinto
  g.push(cyl(.52, .34, 1.0, 0, .72, 0, '#6a4432', 4, 14), cyl(.33, .44, .72, 0, 1.72, 0, '#6a4432', 4, 14), cyl(.37, .37, .12, 0, 1.68, 0, C, 4, 14), bit(new THREE.TorusGeometry(.14, .025, 4, 4), C, 4, 0, 2.12, .41, 0, 0, Math.PI / 4));
  // a capa: aberta na frente, caindo até o chão
  g.push(bit(new THREE.CylinderGeometry(.5, .95, 2.3, 18, 1, true, Math.PI * .45, Math.PI * 1.1), E, 4, 0, 1.25, -.08), bit(new THREE.CylinderGeometry(.47, .9, 2.3, 18, 1, true, Math.PI * .45, Math.PI * 1.1).scale(-1, 1, 1), E, 4, 0, 1.25, -.08));
  for (const s of [-1, 1]) g.push(bit(new THREE.SphereGeometry(.24, 10, 7, 0, TAU, 0, Math.PI * .6), C, 4, s * .5, 2.3, 0, 0, 0, -s * .5), bit(new THREE.SphereGeometry(.2, 10, 7, 0, TAU, 0, Math.PI * .55), B, 4, s * .55, 2.18, 0, 0, 0, -s * .7));
  // o braço direito (à esquerda de quem olha) segura o punho da espada; o esquerdo abraça o elmo
  g.push(bar(V_(-.52, 2.25, 0), V_(-.68, 1.78, .08), .12, .11, B, 4, 8), bar(V_(-.68, 1.78, .08), V_(-.5, 1.62, .48), .11, .09, B, 4, 8), bit(new THREE.SphereGeometry(.11, 8, 6), C, 4, -.48, 1.62, .52));
  g.push(box(.11, 1.55, .04, -.48, .8, .56, '#9a8a64', 4), box(.5, .09, .1, -.48, 1.54, .55, C, 4), cyl(.045, .045, .34, -.48, 1.58, .54, E, 4, 8), bit(new THREE.SphereGeometry(.085, 8, 6), C, 4, -.48, 1.97, .54));
  g.push(bar(V_(.52, 2.25, 0), V_(.74, 1.78, .06), .12, .11, B, 4, 8), bar(V_(.74, 1.78, .06), V_(.38, 1.72, .46), .11, .09, B, 4, 8), cyl(.23, .23, .42, .52, 1.74, .34, C, 4, 12), bit(new THREE.SphereGeometry(.23, 12, 6, 0, TAU, 0, Math.PI / 2), C, 4, .52, 2.16, .34), box(.3, .04, .02, .52, 2.02, .575, '#1c140e', 2), box(.04, .26, .02, .52, 1.9, .575, '#1c140e', 2));
  // cabeça, cabelo, barba e coroa
  g.push(cyl(.13, .13, .2, 0, 2.4, 0, B, 4, 8), bit(new THREE.SphereGeometry(.22, 14, 10), C, 4, 0, 2.74, .02, 0, 0, 0, .9, 1.08, .95), bit(new THREE.SphereGeometry(.27, 12, 8), E, 4, 0, 2.7, -.08, 0, 0, 0, 1, 1.2, .85), bit(new THREE.ConeGeometry(.15, .42, 8), E, 4, 0, 2.48, .17, 0, Math.PI - .25), box(.3, .035, .04, 0, 2.8, .22, E, 4), box(.05, .12, .06, 0, 2.73, .23, B, 4));
  for (const s of [-1, 1]) g.push(bar(V_(s * .2, 2.82, -.04), V_(s * .34, 2.3, .06), .09, .05, E, 4, 7));
  g.push(cyl(.22, .24, .13, 0, 2.93, 0, C, 4, 14)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(bit(new THREE.ConeGeometry(.05, .2, 4), C, 4, Math.sin(a) * .22, 3.14, Math.cos(a) * .22)); }
  return g;
}

export class TemploEnigmas extends Room {
  get size() { return { x: 10.6, z: 10.6, h: 8 }; }
  get blocks() { return [[0, -10, 1.6, .9]]; }
  get tall() { return [0, 1.8, -8.6]; }
  get looks() { return [LOOK([.98, .86, .68], [.40, .33, .38], [.22, .19, .26], [1.3, 1.0, .72], [.20, .15, .12])]; }
  get dust() { return '#9a8266'; }
  build(scene) {
    this.begin(scene, 12.5); this.far = 30; const add = this.add, R = rng(206), g = [], mat = this.mat, { x: X, z: Z, h: H } = this.size, L = TABULEIRO.lado;
    this.casas = CASAS; this.casa = casa; this.casaDe = casaDe;
    add(new THREE.Mesh(prep(floor(60, 0, 0, -.06), '#3a2e26', 2), mat), false);
    // a borda de lajes e o tabuleiro
    g.push(box(X * 2, .05, X - 4 * L, 0, -.04, -(X + 4 * L) / 2, '#62503f', 2), box(X * 2, .05, X - 4 * L, 0, -.04, (X + 4 * L) / 2, '#62503f', 2), box(X - 4 * L, .05, 8 * L, -(X + 4 * L) / 2, -.04, 0, '#62503f', 2), box(X - 4 * L, .05, 8 * L, (X + 4 * L) / 2, -.04, 0, '#62503f', 2));
    for (let c = 0; c < 8; c++) for (let f = 0; f < 8; f++) { const q = casa(c, f); g.push(box(L - .035, .05, L - .035, q.x, -.02, q.z, (c + f) % 2 ? ESCURA : CLARA, 2)); }
    for (const s of [-1, 1]) g.push(box(8 * L + .34, .06, .14, 0, -.012, s * (4 * L + .1), OURO, 4), box(.14, .06, 8 * L + .06, s * (4 * L + .1), -.012, 0, OURO, 4));
    for (const q of CASAS) { for (const s of [-1, 1]) g.push(box(L - .3, .008, .06, q.x, .009, q.z + s * (L / 2 - .2), OURO, 4), box(.06, .008, L - .3, q.x + s * (L / 2 - .2), .009, q.z, OURO, 4)); g.push(...simbolo(q.simbolo, q.x, q.z, .55, OURO, .011)); }
    // o grande símbolo que surge no chão: escondido até revelar(true)
    { const s = [], anel = (r, n = 90) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU; s.push(box(TAU * r / n + .02, .008, .08, Math.sin(a) * r, .02, Math.cos(a) * r, '#ffc870', 7, a)); } };
      for (const r of [2.2, 4.6, 6.2, 8.4]) anel(r); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; s.push(box(.07, .008, 2.2, Math.sin(a) * 7.3, .022, Math.cos(a) * 7.3, '#ffc870', 7, a)); }
      CASAS.forEach((q, i) => { const a = i / 7 * TAU + Math.PI, b = a + 3 / 7 * TAU; s.push(...simbolo(q.simbolo, Math.sin(a) * 5.4, Math.cos(a) * 5.4, .55, '#ffc870', .024, 7)); const p = V(Math.sin(a) * 4.5, 0, Math.cos(a) * 4.5), w = V(Math.sin(b) * 4.5, 0, Math.cos(b) * 4.5), d = w.clone().sub(p); s.push(box(.06, .008, d.length(), (p.x + w.x) / 2, .018, (p.z + w.z) / 2, '#d8a45c', 7, Math.atan2(d.x, d.z))); });
      this.marca = add(s, false); this.marca.visible = false; this.revelar = on => { this.marca.visible = on; }; }
    // o teto de rocha
    { const q = [prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + .05, 0), '#3e3028', 24)]; for (const k of [-6.5, 0, 6.5]) q.push(box(X * 2, .5, .8, 0, H - .2, k, ROCHA[1], 1), box(.8, .5, Z * 2, k, H - .22, 0, ROCHA[0], 1)); this.lid = add(q, false); }
    this.walls((side, w) => {
      const a = [prep(new THREE.PlaneGeometry(w, H).toNonIndexed().translate(0, H / 2, -.6), ROCHA[0], 24)], lit = [];
      // a rocha crua por cima, a alvenaria lavrada embaixo
      for (let i = 0; i < 46; i++) { const x = (R() - .5) * w, y = 4.6 + R() * (H - 4.6), s = .45 + R() * .8; if ((side > 1 && Math.abs(Math.abs(x) - 4) < 1.7) || (side === 0 && Math.abs(x) < 2.6)) continue; const q = rock(3 + (R() * 7 | 0)).applyMatrix4(new THREE.Matrix4().compose(V(x, y, -.45), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)), V(s, s * .75, s * .42))); const k = new THREE.Color(ROCHA[R() * 3 | 0]), col = q.attributes.aColor; for (let v = 0; v < col.count; v++) col.setXYZ(v, k.r, k.g, k.b); q.attributes.aMat.array.fill(24); a.push(q); }
      a.push(box(w, .45, .5, 0, .22, .05, ROCHA[1], 1), box(w, .35, .55, 0, 4.35, .05, PEDRA, 1));
      for (let x = -w / 2 + .5; x <= w / 2; x += (w - 1) / 6) { if (side === 1 && Math.abs(x) < 2.6) continue; a.push(box(.8, 4.3, .5, x, 2.15, .1, PEDRA, 1), box(1.05, .3, .65, x, 4.05, .14, '#9c8262', 1), box(1.0, .5, .62, x, .6, .12, '#9c8262', 1)); }
      for (let i = 0; i < 6; i++) { const x = -w / 2 + .5 + (i + .5) * (w - 1) / 6; if (side === 1 && Math.abs(x) < 3) continue; a.push(box(w / 7.2, 3.9, .14, x, 2.15, -.2, i % 2 ? '#705844' : '#77604a', 1), box(.9, 2.2, .08, x, 1.9, -.1, '#4a382a', 2), box(1.15, .22, .3, x, 3.12, -.02, PEDRA, 1)); }
      if (side > 1) for (const x of [-4, 4]) { // duas janelas de cada lado: o dia entra por elas
        lit.push(box(1.5, 2.0, .04, x, 6.0, -.12, '#ffe6b0', 7)); a.push(box(2.1, .3, .6, x, 4.85, .05, PEDRA, 1), box(2.1, .34, .6, x, 7.15, .05, PEDRA, 1)); for (const s of [-1, 1]) a.push(box(.3, 2.3, .6, x + s * .9, 6.0, .05, PEDRA, 1)); a.push(box(.08, 2.0, .1, x, 6.0, -.04, ESCURA, 1), box(1.5, .08, .1, x, 6.0, -.04, ESCURA, 1)); }
      if (side === 0) { a.push(box(4.6, 5.8, .3, 0, 2.9, -.25, '#4e3c30', 1)); for (let i = 0; i <= 12; i++) { const t = Math.PI * i / 12; a.push(box(.66, .5, .5, -Math.cos(t) * 2.3, 4.7 + Math.sin(t) * 1.9, .05, i % 2 ? PEDRA : '#9c8262', 1, 0, Math.PI / 2 - t)); } for (const s of [-1, 1]) a.push(cyl(.3, .26, 4.5, s * 2.3, .2, .15, '#9c8262', 1, 12), box(.8, .3, .8, s * 2.3, 4.7, .15, PEDRA, 1)); }
      if (side === 1) { // a porta arrombada: o vão claro da saída, um batente caído para dentro e o outro pendurado
        lit.push(box(3.0, 4.0, .04, 0, 2.0, -.35, '#c8b490', 7));
        for (const s of [-1, 1]) a.push(box(.55, 4.3, .8, s * 1.75, 2.15, .05, '#9c8262', 1)); a.push(box(4.6, .6, .8, 0, 4.35, .05, PEDRA, 1));
        a.push(box(1.35, 3.8, .16, -1.0, 1.9, .45, '#4a3020', 2, .7, .08), box(1.4, .18, 3.6, 1.1, .12, 1.9, '#4a3020', 2, -.35)); for (const y of [.9, 2.9]) a.push(box(1.4, .12, .2, -1.0, y, .46, '#2a2426', 4, .7, .08));
        for (let i = 0; i < 9; i++) a.push(box(.1 + R() * .15, .08, .4 + R() * .7, (R() - .5) * 4, .06, 1 + R() * 1.6, '#4a3020', 2, R() * 6)); }
      return [a, lit];
    });
    // a estátua do rei, sobre o pedestal, ao norte
    { const q = [box(3.2, .25, 1.8, 0, .12, 0, '#6a5440', 1), box(2.7, .75, 1.45, 0, .62, 0, PEDRA, 1), box(2.95, .2, 1.6, 0, 1.08, 0, '#9c8262', 1), box(1.9, .36, .08, 0, .62, .75, '#4a3a2a', 2), ...letras('GRAN M. ARTHUR', 0, .62, .8, .17, '#d8bc84', 4)];
      const r = rei(), M = new THREE.Matrix4().makeScale(1.35, 1.35, 1.35).setPosition(0, 1.18, -.05); for (const k of r) k.applyMatrix4(M); q.push(...r);
      const T = new THREE.Matrix4().makeTranslation(0, 0, -9.9); for (const k of q) { k.applyMatrix4(T); k.attributes.aSN.copyArray(k.attributes.normal.array); } add(q); this.estatua = V(0, 3, -9.9); }
    // braseiros nos cantos
    const lit = []; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * 9.8, z = sz * 9.8; g.push(cyl(.3, .18, .9, x, 0, z, ESCURA, 1, 10), cyl(.22, .5, .35, x, .9, z, '#3a2e2a', 4, 12)); for (let i = 0; i < 6; i++) lit.push(bit(new THREE.ConeGeometry(.09, .3 + R() * .3, 5), i % 2 ? '#e06a20' : '#ffb040', 7, x + (R() - .5) * .45, 1.35, z + (R() - .5) * .45)); }
    for (let i = 0; i < 50; i++) { const s = R() < .5 ? -1 : 1, t = (R() - .5) * 19, u = s * (9.6 + R() * .8); g.push(seixo(R, R() < .5 ? t : u, R() < .5 ? u : t, .06 + R() * .12, ROCHA[R() * 3 | 0])); }
    add(g); add(lit, false);
    darkSky(scene, '#120c0a');
    // as quatro janelas convergem na estátua
    for (const s of [-1, 1]) for (const z of [-4, 4]) scene.add(beam(V(s * 10.3, 6.0, z), V(s * .3, 2.8, -9.7), .55, .75, [.055, .042, .022]));
    add(pools([[0, -8.6, 2.6, [.10, .075, .036]]], .03), false);
    flicker(this, [0, 3.6, -7.2], [.85, .66, .40], 8, 1);
    motes(scene, { n: 220, box: [18, 7, 18], color: '#e8cc96', size: .024, vel: [.02, -.04, .01], sway: .6, alpha: .45 });
  }
}
