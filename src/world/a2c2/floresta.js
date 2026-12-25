// C07, a floresta de Gunnyrld: mata alta e escura e, na clareira, dois túmulos lado a lado, o de Nicolas Flamel e o de
// "Trent M. Fernandez", sob uma luz branca e fria. É onde o Trovão Branco aparece a Mikhail. Norte é -z.
import { THREE, Stage, LOOK, motes, floor, box, bit, cyl, bar, prep, pools, beam, V, rng, TAU, sky, seixo, tufo, bosque, letras } from './comum.js';
import { pineS, bareS, bushS, rockS } from '../wild/trees.js';

const PEDRA = '#8a8c94', ESCURA = '#5a5c66', MUSGO = ['#3c4a34', '#46543a'], MATO = ['#3a4432', '#2e3a2c', '#4a503a'];
/** onde ficam os túmulos */
export const TUMULOS = { flamel: [-1.55, -8.6], trent: [1.55, -8.6] };

function tumulo([x, z], linhas) {
  const s = new THREE.Shape(), w = 1.9, h = 1.55; s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.quadraticCurveTo(-w * .4, h + .55, 0, h + .62); s.quadraticCurveTo(w * .4, h + .55, w / 2, h); s.lineTo(w / 2, 0); s.closePath();
  const p = new THREE.ExtrudeGeometry(s, { depth: .28, bevelEnabled: false, curveSegments: 10 }).toNonIndexed().translate(x, .16, z - .14); p.computeVertexNormals(); prep(p, PEDRA, 2);
  const g = [p, box(w + .3, .2, .6, x, .1, z, ESCURA, 1), box(w * .88, .12, 2.1, x, .06, z + 1.45, ESCURA, 1), box(w * .7, .1, 1.85, x, .16, z + 1.45, '#6e707a', 1)];
  linhas.forEach(([t, k], i) => g.push(...letras(t, x, 1.45 - i * .34, z + .15, k, '#1e2028')));
  return g;
}

export class FlorestaGunnyrld extends Stage {
  get looks() { return [LOOK([.82, .90, 1.05], [.30, .35, .50], [.16, .19, .30], [1.0, 1.2, 1.5], [.075, .095, .13])]; }
  get dust() { return '#5c6258'; }
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(311), g = [], longe = [];
    add(new THREE.Mesh(prep(floor(130, 0, 0, -.01), '#48483a', 9), this.mat), false);
    { const c = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, d = R() * 13, r = .3 + R() * 1.2; c.push(bit(new THREE.CircleGeometry(r, 17).rotateX(-Math.PI / 2), R() < .5 ? '#4c4e3c' : '#4a4638', 9, Math.sin(a) * d, .002 + R() * .006, Math.cos(a) * d)); }
      for (let i = 0; i < 420; i++) { const x = (R() - .5) * 28, z = (R() - .5) * 28; c.push(box(.1 + R() * .1, .008, .07 + R() * .07, x, .014, z, R() < .5 ? '#4a3c2a' : '#3a3a28', 2, R() * 6)); } add(c, false); }
    add([...tumulo(TUMULOS.flamel, [['NICOLAS', .24], ['FLAMEL', .24]]), ...tumulo(TUMULOS.trent, [['TRENT M.', .21], ['FERNANDEZ', .2]])]);
    this.tumulos = TUMULOS;
    // mato baixo na beira, samambaias e pedras
    for (let i = 0; i < 140; i++) { const x = (R() - .5) * 22, z = (R() - .5) * 22; if (Math.hypot(x, z) > 6 && Math.abs(x) > 3) tufo(g, x, z, R, .28, MATO); }
    for (let i = 0; i < 700; i++) { const a = R() * TAU, d = 12.4 + R() * R() * 18; tufo(longe, Math.sin(a) * d, Math.cos(a) * d, R, .9, MATO); }
    for (const x of [-3.2, -.2, .2, 3.2]) for (let i = 0; i < 8; i++) tufo(g, x * 1.02 + (R() - .5) * .4, -8.5 + R() * 2.4, R, .35, MUSGO);
    add(g); add(longe, false);
    { const l = []; for (let i = 0; i < 110; i++) { const a = R() * TAU, d = 12.8 + R() * 9; l.push([Math.sin(a) * d, Math.cos(a) * d, .5 + R() * .8, R() * TAU]); } bosque(scene, bushS(4, '#55664c', 'gold'), l, { shadow: false }); }
    { const rochas = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 13.4 + R() * 7; rochas.push([Math.sin(a) * d, Math.cos(a) * d, .4 + R() * .9, R() * TAU]); } const m = new THREE.InstancedMesh(rockS(8), this.mat, rochas.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); rochas.forEach(([x, z, s, a], i) => m.setMatrixAt(i, M.compose(V(x, s * .2, z), Q.setFromAxisAngle(V(0, 1, 0), a), V(s, s * .7, s)))); add(m); }
    // a mata alta: troncos logo atrás da clareira, e fechando ao longe
    { const perto = [[], []], meio = [[], []], fundo = [[], []];
      for (let i = 0; i < 70; i++) { const a = i / 70 * TAU + R() * .08, d = 15 + R() * 5; perto[i % 2].push([Math.sin(a) * d, Math.cos(a) * d, 1.25 + R() * .55, R() * TAU]); }
      for (let i = 0; i < 180; i++) { const a = R() * TAU, d = 21 + R() * 12; meio[i % 2].push([Math.sin(a) * d, Math.cos(a) * d, 1.4 + R() * .7, R() * TAU]); }
      for (let i = 0; i < 300; i++) { const a = R() * TAU, d = 33 + R() * 24; fundo[i % 2].push([Math.sin(a) * d, Math.cos(a) * d, 1.6 + R() * .9, R() * TAU]); }
      perto.forEach((l, i) => bosque(scene, pineS(17 + i * 4, false), l, { see: true })); meio.forEach((l, i) => bosque(scene, pineS(29 + i * 4, true), l, { shadow: false, tinta: [.22, .27, .26] })); fundo.forEach((l, i) => bosque(scene, pineS(41 + i * 4, true), l, { shadow: false, tinta: [.16, .2, .22] }));
      bosque(scene, bareS(33, false), [[-6.5, -12.8, 1.1, 1], [7, -12.4, 1.2, 4], [-12.8, 2, 1, 2], [12.6, -3, 1.1, 5]]); }
    // a luz branca e fria sobre os dois túmulos
    for (const [x, z] of Object.values(TUMULOS)) scene.add(beam(V(x * .5, 13, z - 3), V(x, 0, z + .8), .5, 1.5, [.052, .062, .082]));
    add(pools([[-1.55, -7.4, 1.5, [.05, .062, .09]], [1.55, -7.4, 1.5, [.05, .062, .09]]], .035), false);
    sky(scene, { top: [.02, .03, .07], low: [.07, .09, .14], cloud: [.14, .17, .24], shade: [.04, .05, .09], cover: .5, stars: .4 });
    motes(scene, { n: 110, box: [24, 6, 24], color: '#cfe0ff', size: .028, vel: [.08, .05, .02], sway: 1.2, alpha: .4 });
  }
}
