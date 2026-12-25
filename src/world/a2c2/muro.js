// C05, San Venganza por fora: o grande muro no fim da mata fechada, o portão de ferro entreaberto e o campo de grama
// morta com pedras. Fim de tarde encoberto. Ao sul (+z), a mata de onde se chega; ao norte (-z), o muro.
import { THREE, Stage, LOOK, motes, floor, box, bit, cyl, bar, tube, prep, V, rng, TAU, sky, ridge, muroQuebrado, seixo, tufo, bosque } from './comum.js';
import { pineS, bareS } from '../wild/trees.js';

const PEDRA = ['#7a7066', '#6c645e', '#857a6c', '#746a62'], PALHA = ['#9a8a60', '#7e7050', '#ac9c70'], FERRO = '#26242a';
/** onde fica o muro, a largura do vão e a altura */
export const MURO = { z: -17.5, vao: 5.2, h: 9 };

/** uma folha do portão, da dobradiça (x = 0) até a ponta (x = w), de frente para +z */
function folha(w, h) {
  const g = [], r = (x0, y0, x1, y1, t = .035) => g.push(bar(V(x0, y0, 0), V(x1, y1, 0), t, t, FERRO, 4, 5));
  for (let i = 0; i <= 8; i++) { const x = i * w / 8; r(x, .1, x, h - (i % 8 ? .5 : 0), i % 8 ? .028 : .06); if (i % 8) g.push(bit(new THREE.ConeGeometry(.055, .2, 4), FERRO, 4, x, h - .42, 0)); }
  for (const y of [.3, 2.1, h - 1.6, h - .55]) r(0, y, w, y, .05);
  // volutas entre as duas travessas de cima e no meio
  const voluta = (cx, cy, s, dir) => { const p = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = dir * t * TAU * 1.6, q = s * (1 - t * .78); p.push(V(cx + Math.cos(a) * q * dir, cy + Math.sin(a) * q * dir, 0)); } g.push(tube(p, () => .022, FERRO, 4, 40, 4)); };
  for (let i = 0; i < 4; i++) { voluta((i + .5) * w / 4, h - 1.05, .3, i % 2 ? 1 : -1); voluta((i + .5) * w / 4, 2.55, .24, i % 2 ? -1 : 1); }
  g.push(bit(new THREE.TorusGeometry(.26, .04, 5, 18), FERRO, 4, w * .5, 3.9, 0));
  return g;
}

export class SanVenganza extends Stage {
  get looks() { return [LOOK([1.00, .90, .76], [.34, .34, .46], [.18, .18, .28], [1.25, 1.02, .80], [.42, .41, .43])]; }
  get dust() { return '#8a7c62'; }
  build(scene) {
    this.begin(scene, 14); const add = this.add, R = rng(52), g = [], near = [], far = [];
    add(new THREE.Mesh(prep(floor(130, 0, 0, -.01), '#6a5e44', 9), this.mat), false);
    // o caminho gasto que leva ao portão
    { const p = []; for (let z = 22; z > MURO.z - 8; z -= .8) p.push(box(2.6 + R() * 1.1, .006, 1.1, Math.sin(z * .11) * .5 + (R() - .5) * .3, .003 + R() * .002, z, '#766a54', 9, (R() - .5) * .3)); add(p, false); }
    // grama morta: rala e baixa onde se luta, alta nas beiras
    for (let i = 0; i < 520; i++) { const a = R() * TAU, d = 3 + Math.sqrt(R()) * 10.5, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) > 1.6) tufo(g, x, z, R, .28, PALHA); }
    for (let i = 0; i < 1100; i++) { const a = R() * TAU, d = 13.6 + R() * R() * 20, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z > MURO.z + .8 && Math.abs(x) > 1.6) tufo(far, x, z, R, .95, PALHA); }
    // pedras do campo, só fora do ringue, e cascalho miúdo dentro
    for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 14.6 + R() * 12, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z > MURO.z + 1 && Math.abs(x) > 2.4) near.push(seixo(R, x, z, .25 + R() * R() * 1.3, PEDRA[i % 4])); }
    for (let i = 0; i < 160; i++) g.push(seixo(R, (R() - .5) * 26, (R() - .5) * 26, .03 + R() * .05, PEDRA[i % 4]));
    add(g); add(far, false);
    // o muro: pano contínuo dos dois lados do vão, com contrafortes e ameias quebradas
    { const m = [], { z, vao, h } = MURO, half = vao / 2;
      for (const s of [-1, 1]) {
        for (let x = half; x < 46; x += 3) { const hh = h + Math.sin(x * .7 + s) * .5 - (R() < .14 ? 2 + R() * 2 : 0); m.push(box(3.04, hh, 1.6, s * (x + 1.5), hh / 2, z, PEDRA[R() * 4 | 0], 1)); for (let k = -1; k <= 1; k++) if (R() < .65) m.push(box(.55, .5 + R() * .3, 1.7, s * (x + 1.5) + k, hh + .25, z, PEDRA[R() * 4 | 0], 1)); }
        for (let x = half + 6; x < 44; x += 7.5) m.push(box(1.5, h * .7, 1.1, s * x, h * .35, z + 1.2, '#645c56', 1), box(1.7, .3, 1.35, s * x, h * .7 + .1, z + 1.25, '#857a6c', 1));
        // as torres do portão
        const tx = s * (half + 1.3); m.push(box(2.6, h + 2.6, 2.6, tx, (h + 2.6) / 2, z + .1, '#6c645e', 1), box(3.0, .4, 3.0, tx, h + 2.8, z + .1, '#857a6c', 1), box(3.1, .5, 3.1, tx, .25, z + .1, '#5c5450', 1), bit(new THREE.ConeGeometry(2.0, 2.6, 4), '#3a3436', 2, tx, h + 4.3, z + .1, Math.PI / 4), box(.32, 1.1, .1, tx, h - .6, z + 1.42, '#141216', 2));
      }
      // o arco sobre o vão
      for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, x = -Math.cos(a) * half, y = 6 + Math.sin(a) * 2.1; m.push(box(.72, .9, 1.7, x, y, z, i % 2 ? '#857a6c' : '#6c645e', 1, 0, Math.PI / 2 - a)); }
      m.push(box(vao, h - 8.4, 1.6, 0, 8.4 + (h - 8.4) / 2, z, '#746a62', 1));
      // o portão: uma folha quase fechada, a outra entreaberta para dentro
      for (const [s, ang] of [[-1, .12], [1, .62]]) { const q = folha(half - .08, 6.1), M = new THREE.Matrix4().makeRotationY(s < 0 ? ang : Math.PI - ang).setPosition(s * half, 0, z + .2); for (const k of q) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } m.push(...q); }
      add(m); }
    // do outro lado do muro: o campo segue, e os restos da cidade ao longe
    { const c = []; for (let i = 0; i < 40; i++) { const x = (R() - .5) * 46, z = -26 - R() * 24; if (Math.abs(x) < 2.5 && z > -34) continue; c.push(...muroQuebrado(V(x, 0, z), V(x + (R() - .5) * 6, 0, z + (R() - .5) * 5), 2 + R() * 5, R, { c: ['#4c4850', '#45414a', '#55505a'], t: .8 })); }
      for (const [x, z, h] of [[-9, -44, 13], [6, -52, 17], [16, -40, 10]]) { c.push(box(3.6, h, 3.6, x, h / 2, z, '#46424e', 1)); for (let i = 0; i < 5; i++) c.push(box(.8, .6 + R() * 1.8, .8, x + (i % 2 ? 1.4 : -1.4), h + .5, z + (i < 2 ? 1.4 : -1.4), '#46424e', 1)); c.push(box(.6, 1.2, .1, x, h * .7, z + 1.82, '#17141c', 2)); }
      for (let i = 0; i < 260; i++) tufo(c, (R() - .5) * 26, -19.5 - R() * 16, R, .8, PALHA);
      add(c, false); }
    // a mata fechada que ficou para trás, dos dois lados até o muro
    { const near_ = [[], []], far_ = [[], []];
      for (let i = 0; i < 120; i++) { const a = R() * TAU, d = 19 + R() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z > MURO.z + 2.5) near_[i % 2].push([x, z, .8 + R() * .5, R() * TAU]); }
      for (let i = 0; i < 330; i++) { const a = R() * TAU, d = 28 + R() * 26, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z > MURO.z + 2.5) far_[i % 2].push([x, z, 1 + R() * .7, R() * TAU]); }
      near_.forEach((l, i) => bosque(scene, pineS(3 + i * 7, false), l, { tinta: [.22, .24, .19] })); far_.forEach((l, i) => bosque(scene, pineS(11 + i * 5, true), l, { shadow: false, tinta: [.17, .19, .17] }));
      const secas = [[-16, -9, 1.1, 1], [17, -12, 1.2, 4], [-18.5, 3, .9, 2], [16, 8, 1, 5], [-11, -15.5, .7, 0]]; bosque(scene, bareS(9, false), secas); }
    add([ridge({ r: 90, w: 30, base: -3, h: 15, seed: 23, color: () => '#35323c' })], false);
    sky(scene, { top: [.20, .22, .32], low: [.62, .50, .42], cloud: [.60, .55, .54], shade: [.24, .23, .30], cover: .78, speed: .7 });
    motes(scene, { n: 140, box: [30, 6, 30], color: '#b8a678', size: .03, vel: [.5, .03, .1], sway: 1.2, add: false, alpha: .6 });
  }
}
