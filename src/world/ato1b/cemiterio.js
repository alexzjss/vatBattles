// O cemitério falso, cópia do cemitério Flamel: os caminhos de terra formam um pentagrama. Noite, lua cheia, árvores secas,
// cruzes de madeira tortas, lápides escuras, capim morto e a capela ao fundo. Feito para defesa por ondas: o meio é livre e
// há cinco entradas, uma em cada ponta do pentagrama.
import { THREE, Stage, LOOK, motes, floor, box, bit, cyl, cone, bar, pools, rock, prep, V, rng, TAU, sky, ridge, deadTree, pine } from './comum.js';

const WOOD = ['#8a8074', '#75695e', '#99907e'], SLAB = ['#4a4a54', '#3a3a46', '#5a5860'], GRASS = ['#8c8260', '#6e664c', '#a09470'], EARTH = '#6a5e50';
/** a ponta i do pentagrama, a d metros do centro (a primeira ao norte, -z) */
const tip = (i, d) => { const a = Math.PI + i / 5 * TAU; return V(Math.sin(a) * d, 0, Math.cos(a) * d); };
/** por onde cada onda entra: dentro da arena (entrada) e de onde vem, no escuro (origem) */
export const ENTRADAS = [0, 1, 2, 3, 4].map(i => ({ entrada: tip(i, 12.4), origem: tip(i, 19) }));

/** cruz de tábuas, torta */
function cross(x, z, h, R, ry = (R() - .5) * .5) {
  const c = WOOD[R() * 3 | 0], rz = (R() - .5) * .22, q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((R() - .5) * .12, ry, rz)).setPosition(x, 0, z);
  return [box(h * .11, h, h * .08, 0, h / 2, 0, c, 2), box(h * .62, h * .11, h * .085, 0, h * .7, 0, c, 2, 0, (R() - .5) * .14), box(h * .13, h * .04, h * .1, 0, h * 1.0, 0, c, 2, .1, .2)].map(g => g.applyMatrix4(q));
}
/** lápide de pedra, redonda ou reta */
function slab(x, z, R, ry = (R() - .5) * .4) {
  const w = .45 + R() * .3, h = .6 + R() * .6, c = SLAB[R() * 3 | 0], s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); if (R() < .6) s.absarc(0, h, w / 2, Math.PI, 0, true); else { s.lineTo(0, h + w * .3); s.lineTo(w / 2, h); } s.lineTo(w / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .13, bevelEnabled: false, curveSegments: 8 }).toNonIndexed(); g.computeVertexNormals(); prep(g, c, 1);
  const q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((R() - .5) * .25, ry, (R() - .5) * .18)).setPosition(x, 0, z); g.applyMatrix4(q); g.attributes.aSN.copyArray(g.attributes.normal.array);
  return [g, box(w * 1.3, .12, .4, x, .05, z, c, 1, ry)];
}
const grass = (g, x, z, R, k = 1) => { for (let i = 0; i < 9; i++) { const h = (.2 + R() * .55) * k; g.push(bit(new THREE.ConeGeometry(.022, h, 3), GRASS[i % 3], 2, x + (R() - .5) * .6, h * .42, z + (R() - .5) * .6, R() * 6, (R() - .5) * .7, (R() - .5) * .7)); } };

export class CemiterioFalso extends Stage {
  get looks() { return [LOOK([.62, .70, .88], [.24, .28, .44], [.11, .13, .24], [.90, 1.15, 1.55], [.13, .17, .27])]; }
  get dust() { return '#6e6a66'; }
  build(scene) {
    this.begin(scene, 14); const add = this.add, R = rng(101), g = [], near = [], far = [], path = [];
    this.entradas = ENTRADAS;
    add(new THREE.Mesh(prep(floor(120, 0, 0, -.01), '#585448', 9), this.mat), false);
    // os caminhos: as cinco linhas da estrela, de ponta a ponta
    const segs = [0, 1, 2, 3, 4].map(i => [tip(i, 20), tip((i + 2) % 5, 20)]);
    segs.forEach(([a, b], i) => { const d = b.clone().sub(a), l = d.length(), m = a.clone().lerp(b, .5), ry = Math.atan2(d.x, d.z); for (let q = 0, n = Math.ceil(l / .9); q < n; q++) { const p = a.clone().lerp(b, (q + .5) / n); path.push(box(1.15 + R() * .6, .006, l / n * 1.3, p.x + (R() - .5) * .3, .002 + i * .0011 + R() * .001, p.z + (R() - .5) * .2, EARTH, 9, ry + (R() - .5) * .16)); } for (let k = 0; k < l * 4; k++) { const p = a.clone().lerp(b, R()), s = .04 + R() * .12; path.push(box(s, .02, s * 1.3, p.x + (R() - .5) * 2.2, .012, p.z + (R() - .5) * 2.2, R() < .5 ? '#6a6458' : '#322c28', 2, R() * 6)); } });
    add(path, false);
    /** distância até o caminho mais próximo, para nada nascer no meio dele */
    const off = (x, z) => Math.min(...segs.map(([a, b]) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a.x - dx * t, z - a.z - dz * t); }));
    // covas na beira da arena, ao longo dos caminhos, em duas fileiras
    for (let ring = 0; ring < 3; ring++) { const r = 14.9 + ring * 2.3, n = 30 + ring * 8; for (let i = 0; i < n; i++) { const a = (i + R() * .5) / n * TAU, x = Math.sin(a) * (r + (R() - .5)), z = Math.cos(a) * (r + (R() - .5)); if (off(x, z) < 1.4) continue; const head = a + Math.PI; (R() < .5 ? near : far).push(...(R() < .5 ? cross(x, z, .9 + R() * .9, R, head + (R() - .5) * .4) : slab(x, z, R, head + (R() - .5) * .3))); if (R() < .55) far.push(box(.8, .16, 1.7, x + Math.sin(head) * 1.05, .02, z + Math.cos(head) * 1.05, EARTH, 9, head)); } }
    // o grande cruzeiro de tronco velho, ao norte
    { const x = -3.4, z = -17.6; near.push(bar(V(x, -.3, z), V(x + .1, 3.4, z), .34, .26, '#9a907e', 2, 8), bar(V(x - 1.55, 2.35, z + .05), V(x + 1.65, 2.5, z), .2, .18, '#aaa08c', 2, 7), bit(new THREE.DodecahedronGeometry(.3), '#948a78', 2, x + .1, 3.5, z, 0, 0, 0, 1, 1.4, 1)); for (let i = 0; i < 14; i++) near.push(bit(rock(i + 3), SLAB[i % 3], 1, x + (R() - .5) * 1.8, .1, z + (R() - .5) * 1.4, R() * 6, 0, 0, .4 + R() * .4)); }
    // capim morto: ralo dentro, alto fora
    for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 4 + R() * 8, x = Math.sin(a) * d, z = Math.cos(a) * d; if (off(x, z) > 1.2) grass(g, x, z, R, .35); }
    for (let i = 0; i < 900; i++) { const a = R() * TAU, d = 13.2 + R() * R() * 16, x = Math.sin(a) * d, z = Math.cos(a) * d; if (off(x, z) > 1.1) grass(i % 3 ? g : far, x, z, R, 1); }
    for (let i = 0; i < 160; i++) g.push(box(.14 + R() * .1, .008, .1 + R() * .08, (R() - .5) * 26, .02, (R() - .5) * 26, R() < .5 ? '#6a4a32' : '#4a3628', 2, R() * 6));
    // árvores secas em volta, mais juntas ao longe
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + R() * .2, d = 19 + R() * 5, x = Math.sin(a) * d, z = Math.cos(a) * d; if (off(x, z) > 1.6) near.push(...deadTree(x, z, 7 + R() * 5, R, { depth: 4 })); }
    for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 27 + R() * 16; far.push(...deadTree(Math.sin(a) * d, Math.cos(a) * d, 7 + R() * 7, R, { c: '#282430' })); }
    for (let i = 0; i < 170; i++) { const a = R() * TAU, d = 40 + R() * 22; far.push(...pine(Math.sin(a) * d, Math.cos(a) * d, 7 + R() * 8, R, { c: '#161e2a', trunk: '#141018' })); }
    far.push(ridge({ r: 90, w: 30, base: -3, h: 17, seed: 41, color: () => '#1a2032' }));
    // a capela com a torrezinha, lá atrás
    { const x = 13, z = -38, W = '#62687a', T = '#222430'; far.push(box(6, 4, 8, x, 2, z, W, 2), bit(new THREE.CylinderGeometry(.01, 4.4, 2.6, 4), T, 2, x, 5.3, z, Math.PI / 4, 0, 0, 1, 1, 1.3), box(2.2, 6.6, 2.2, x - 3.6, 3.3, z + 3, W, 2), bit(new THREE.ConeGeometry(1.7, 2.8, 4), T, 2, x - 3.6, 8, z + 3, Math.PI / 4), box(.09, .9, .09, x - 3.6, 9.8, z + 3, T, 2), box(.5, .09, .09, x - 3.6, 9.9, z + 3, T, 2), box(.7, 1.3, .1, x - 3.6, 5.2, z + 4.12, '#14141c', 2), box(1.2, 2.2, .1, x, 1.1, z + 4.02, '#1a1218', 2)); for (const s of [-1.8, 1.8]) far.push(box(.8, 1.4, .1, x + s, 2.2, z + 4.02, '#171a26', 2)); }
    add(g); add(far, false); this.ring(near);
    // o luar no chão, discreto
    add(pools([[0, -2, 11, [.020, .028, .055]]], .03), false);
    sky(scene, { top: [.035, .055, .13], low: [.17, .23, .36], cloud: [.30, .36, .52], shade: [.07, .09, .19], cover: .42, moon: { dir: [-.22, .34, -1], size: .085, col: [.90, .93, .96], halo: [.16, .22, .34] }, stars: .7 });
    motes(scene, { n: 130, box: [30, 5, 30], color: '#9fb4d8', size: .035, vel: [.22, .02, .06], sway: 1.6, alpha: .35 });
  }
}
