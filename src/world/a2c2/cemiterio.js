// C05, o cemitério de San Venganza: o próprio traçado é um pentagrama, para os demônios não entrarem. Rastros de cinza
// desenham as cinco linhas, a grama está queimada e os muros, quebrados. Dia sem sol, com fumaça. Norte é -z.
import { THREE, Stage, LOOK, motes, floor, box, bit, bar, cyl, prep, V, rng, TAU, sky, ridge, muroQuebrado, seixo, tufo, bosque } from './comum.js';
import { bareS } from '../wild/trees.js';

const LAPIDE = ['#77736e', '#66625f', '#858078'], CINZA = ['#7e786e', '#6e6860', '#8a847a'], QUEIMADO = ['#3a322a', '#443a30', '#322c26'], PALHA = ['#6c6044', '#564c38', '#7a6c4c'];
/** a ponta i do pentagrama, a d metros do centro (a primeira ao norte) */
const ponta = (i, d = 21) => { const a = Math.PI + i / 5 * TAU; return V(Math.sin(a) * d, 0, Math.cos(a) * d); };
export const PONTAS = [0, 1, 2, 3, 4].map(i => ponta(i));

function lapide(x, z, R, ry) {
  const w = .45 + R() * .3, h = .5 + R() * .6, c = LAPIDE[R() * 3 | 0], s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); if (R() < .5) s.absarc(0, h, w / 2, Math.PI, 0, true); else { s.lineTo(-w * .1, h + w * .2); s.lineTo(w / 2, h - w * .3); } s.lineTo(w / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .13, bevelEnabled: false, curveSegments: 8 }).toNonIndexed(); g.computeVertexNormals(); prep(g, c, 1);
  const q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((R() - .5) * .3, ry, (R() - .5) * .22)).setPosition(x, 0, z); g.applyMatrix4(q); g.attributes.aSN.copyArray(g.attributes.normal.array);
  return g;
}

export class CemiterioVenganza extends Stage {
  get looks() { return [LOOK([.92, .86, .80], [.36, .34, .40], [.19, .18, .24], [1.15, 1.0, .88], [.38, .36, .36])]; }
  get dust() { return '#9a948c'; }
  build(scene) {
    this.begin(scene, 13); const add = this.add, R = rng(67), g = [], chao = [], fora = [], longe = [];
    this.pontas = PONTAS;
    add(new THREE.Mesh(prep(floor(120, 0, 0, -.01), '#4e4638', 9), this.mat), false);
    // as cinco linhas da estrela, de ponta a ponta: faixa de terra queimada com o rastro de cinza no meio
    const linhas = [0, 1, 2, 3, 4].map(i => [ponta(i), ponta((i + 2) % 5)]);
    linhas.forEach(([a, b], i) => { const d = b.clone().sub(a), l = d.length(), ry = Math.atan2(d.x, d.z), n = Math.ceil(l / .7);
      for (let q = 0; q < n; q++) { const p = a.clone().lerp(b, (q + .5) / n); chao.push(box(1.1 + R() * .5, .006, l / n * 1.25, p.x + (R() - .5) * .2, .002 + i * .0011, p.z + (R() - .5) * .2, QUEIMADO[R() * 3 | 0], 9, ry + (R() - .5) * .2)); if (R() < .84) chao.push(box(.10 + R() * .26, .006, l / n * (.7 + R() * .5), p.x + (R() - .5) * .34, .012 + i * .0011, p.z + (R() - .5) * .34, CINZA[R() * 3 | 0], 9, ry + (R() - .5) * .24)); }
      for (let k = 0; k < l * 7; k++) { const p = a.clone().lerp(b, R()), s = .025 + R() * .07; chao.push(box(s, .014, s * 1.4, p.x + (R() - .5) * 1.1, .016, p.z + (R() - .5) * 1.1, CINZA[R() * 3 | 0], 2, R() * 6)); } });
    // manchas queimadas soltas
    for (let i = 0; i < 14; i++) { const x = (R() - .5) * 30, z = (R() - .5) * 30, r = .4 + R() * .9; for (let k = 0; k < 4; k++) chao.push(bit(new THREE.CircleGeometry(r * (.3 + R() * .4), 13).rotateX(-Math.PI / 2), QUEIMADO[R() * 3 | 0], 9, x + (R() - .5) * r, .004 + R() * .003, z + (R() - .5) * r)); }
    add(chao, false);
    const longeDaLinha = (x, z) => Math.min(...linhas.map(([a, b]) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); }));
    // os muros quebrados seguem as linhas do pentagrama, só fora do ringue
    for (const [a, b] of linhas) { const n = 14; for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + .92) / n), m = p.clone().add(q).multiplyScalar(.5); if (Math.hypot(m.x, m.z) < 14.6 || R() < .22) continue; fora.push(...muroQuebrado(p, q, 1.7, R)); } }
    // marco de pedra em cada ponta
    for (const p of PONTAS) { fora.push(box(1.1, .35, 1.1, p.x, .17, p.z, '#5c5854', 1), box(.6, 2.3, .6, p.x, 1.45, p.z, '#726c66', 1, Math.atan2(p.x, p.z)), bit(new THREE.ConeGeometry(.45, .55, 4), '#5c5854', 1, p.x, 2.86, p.z, Math.atan2(p.x, p.z) + Math.PI / 4)); }
    // covas
    for (let i = 0; i < 300; i++) { const a = R() * TAU, d = 14.4 + R() * R() * 10, x = Math.sin(a) * d, z = Math.cos(a) * d; if (longeDaLinha(x, z) < 1.2 || i > 150 && R() < .4) continue; fora.push(lapide(x, z, R, Math.atan2(-x, -z) + (R() - .5) * .4)); if (R() < .4) longe.push(box(.8, .14, 1.7, x * 1.07, .03, z * 1.07, '#544a3e', 9, Math.atan2(x, z))); }
    // grama queimada: só tocos onde se luta
    for (let i = 0; i < 220; i++) { const x = (R() - .5) * 26, z = (R() - .5) * 26; if (longeDaLinha(x, z) > 1) tufo(g, x, z, R, .2, i % 3 ? QUEIMADO : PALHA); }
    for (let i = 0; i < 800; i++) { const a = R() * TAU, d = 13.6 + R() * R() * 20, x = Math.sin(a) * d, z = Math.cos(a) * d; if (longeDaLinha(x, z) > .9) tufo(longe, x, z, R, .7, R() < .4 ? QUEIMADO : PALHA); }
    for (let i = 0; i < 120; i++) g.push(seixo(R, (R() - .5) * 28, (R() - .5) * 28, .03 + R() * .06, LAPIDE[i % 3]));
    // o que sobrou em volta: paredes altas e quebradas da cidade
    for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + R() * .1, d = 28 + R() * 12, x = Math.sin(a) * d, z = Math.cos(a) * d, t = a + Math.PI / 2 + (R() - .5); longe.push(...muroQuebrado(V(x, 0, z), V(x + Math.sin(t) * (3 + R() * 5), 0, z + Math.cos(t) * (3 + R() * 5)), 2.5 + R() * R() * 7, R, { c: ['#565058', '#4c4850', '#605a60'], t: .9 })); }
    add(g); add(longe, false); this.ring(fora);
    { const l = []; for (let i = 0; i < 34; i++) { const a = R() * TAU, d = 17 + R() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (longeDaLinha(x, z) > 1.4) l.push([x, z, .7 + R() * .7, R() * TAU]); } bosque(scene, bareS(5, false), l.filter((_, i) => i % 2)); bosque(scene, bareS(14, false), l.filter((_, i) => !(i % 2)));
      const d = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, q = 40 + R() * 24; d.push([Math.sin(a) * q, Math.cos(a) * q, 1 + R(), R() * TAU]); } bosque(scene, bareS(21, true), d, { shadow: false }); }
    add([ridge({ r: 92, w: 30, base: -3, h: 14, seed: 77, color: () => '#38343c' })], false);
    sky(scene, { top: [.24, .24, .30], low: [.55, .48, .44], cloud: [.52, .48, .48], shade: [.22, .21, .25], cover: .86, speed: 1.1 });
    // cinza no ar
    motes(scene, { n: 260, box: [32, 8, 32], color: '#c4beb6', size: .032, vel: [.28, -.12, .1], sway: 1.1, add: false, alpha: .7 });
  }
}
