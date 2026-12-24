// As duas forjas. Ferraria (1.4): o barracão de pedra, a forja acesa e as lâminas penduradas, de noite.
// ForjaYae (1.5): a oficina da mansão, de madeira e reboco, com o forno baixo de barro e a neve nas janelas.
import { THREE, Room, LOOK, motes, floor, box, bit, cyl, bar, pools, prep, V, rng, flicker } from './comum.js';
import { darkSky as darkSky_ } from '../prologo/stage.js';
import { tongues } from '../parlor.js';

const IRON = '#2a2c34', STEEL = '#9aa0ae', WOOD = '#4c342a', WOOD2 = '#644536', EMBER = '#ff7a22', HOT = '#ffc25a';

/** uma lâmina sem punho ou com ele, pendurada pela ponta do punho em (x, y, z) */
function blade(x, y, z, len, R, { rz = 0, curved = R() < .6 } = {}) {
  const s = new THREE.Shape(), w = .035 + R() * .025, k = curved ? len * .09 : 0; s.moveTo(-w, 0); s.quadraticCurveTo(-w + k * .2, -len * .55, k, -len); s.quadraticCurveTo(w * 1.2 + k * .5, -len * .6, w, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false, curveSegments: 6 }).toNonIndexed().translate(0, -.26, -.007); g.computeVertexNormals(); prep(g, STEEL, 4);
  const out = [g, box(.16, .025, .06, 0, -.25, 0, IRON, 4), cyl(.022, .022, .24, 0, -.25, 0, WOOD, 2, 6), bar(V(0, -.02, 0), V(0, .12, 0), .006, .006, IRON, 2, 4)];
  const M = new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z); for (const q of out) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); } return out;
}
/** uma vara de parede a parede com lâminas e ferramentas */
const rail = (x0, x1, y, z, R, g) => { g.push(bar(V(x0, y, z), V(x1, y, z), .035, .035, IRON, 4, 6)); for (let x = x0 + .25; x < x1 - .1; x += .34 + R() * .25) g.push(...blade(x, y - .12, z, .55 + R() * .7, R)); };
const anvil = (x, z, ry) => { const g = [cyl(.34, .30, .55, 0, 0, 0, WOOD, 2, 10), box(.34, .12, .24, 0, .61, 0, IRON, 4), box(.18, .14, .16, 0, .73, 0, IRON, 4), box(.62, .16, .26, -.02, .87, 0, '#3a3e48', 4), bit(new THREE.ConeGeometry(.1, .34, 8), '#3a3e48', 4, .46, .87, 0, 0, 0, -Math.PI / 2), box(.05, .3, .05, -.1, 1.02, .02, WOOD2, 2, 0, 1.35), box(.16, .09, .09, .05, 1.0, .02, IRON, 4)]; return place(g, x, 0, z, ry); };
function place(list, x, y, z, ry = 0) { const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); for (const q of list) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); } return list; }
/** cocho de água de temperar */
const trough = (x, z, ry) => place([box(1.5, .5, .6, 0, .27, 0, WOOD, 2), box(1.34, .06, .46, 0, .52, 0, '#27405a', 4), box(.08, .56, .66, -.6, .28, 0, IRON, 4), box(.08, .56, .66, .6, .28, 0, IRON, 4)], x, 0, z, ry);
const bench = (x, z, ry, R) => { const g = [box(2.2, .1, .8, 0, .9, 0, WOOD2, 2)]; for (const s of [-1, 1]) for (const t of [-1, 1]) g.push(box(.1, .86, .1, s * .98, .43, t * .3, WOOD, 2)); for (let i = 0; i < 6; i++) g.push(box(.05 + R() * .3, .05, .04 + R() * .08, -.9 + i * .34, .975, (R() - .5) * .4, i % 2 ? IRON : STEEL, 4, (R() - .5))); return place(g, x, 0, z, ry); };

export class Ferraria extends Room {
  get size() { return { x: 8.5, z: 7.5, h: 5.2 }; }
  get tall() { return [0, 2.2, -5.3]; }
  get blocks() { return [[-.55, -6.6, 2.75, .9], [-3.6, -4.2, .5, .35], [5.2, -4.6, .5, .35], [3.75, -6.2, .8, .35], [-7.4, 1.6, .5, 1.1], [7.4, -2.6, .5, 1.1]]; }
  get looks() { return [LOOK([.90, .74, .62], [.40, .33, .44], [.24, .20, .31], [1.6, .9, .48], [.11, .09, .11])]; }
  get dust() { return '#6e625a'; }
  build(scene) {
    this.begin(scene, 10.5); this.far = 30; const add = this.add, R = rng(131), g = [], lit = [], { x: X, z: Z, h: H } = this.size, mat = this.mat;
    // o piso de pedra batida e o telhado de vigas
    add(new THREE.Mesh(prep(floor(60, 0, 0, -.02), '#4a443e', 9), mat), false);
    for (let i = 0; i < 90; i++) { const x = (R() - .5) * (X * 2 - .6), z = (R() - .5) * (Z * 2 - .6); g.push(box(.7 + R() * 1.1, .03, .6 + R() * .9, x, -.008 + R() * .004, z, ['#4e4842', '#4a443e', '#524c46'][i % 3], 1, (R() - .5) * .3)); }
    { const q = [prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + .02, 0), '#2a1e1a', 2)]; for (let i = -3; i <= 3; i++) q.push(box(.26, .3, Z * 2, i * 2.4, H - .15, 0, WOOD, 2)); for (const z of [-4, 0, 4]) q.push(box(X * 2, .34, .3, 0, H - .45, z, WOOD, 2)); this.lid = add(q, false); }
    // paredes de blocos; a do sul tem a porta larga, aberta para a noite
    this.walls((side, w) => {
      const a = [], glow = [], door = side === 1, win = side === 3, D = 2.0;
      for (let y = 0, row = 0; y < H; y += .52, row++) for (let x = -w / 2; x < w / 2 - .01;) { const l = Math.min(.7 + R() * .8, w / 2 - x), mid = x + l / 2; x += l; if (door && y < 3.6 && Math.abs(mid) < D) continue; if (win && y > 1.6 && y < 3.2 && Math.abs(Math.abs(mid) - 3.2) < .7) continue; a.push(box(l - .03, .49, .34 + R() * .08, mid, y + .26, -.18, ['#7a7470', '#6a6664', '#878078', '#5e5a5c'][R() * 4 | 0], 1)); }
      if (door) { a.push(box(D * 2 + 1.0, .5, .5, 0, 3.8, -.1, WOOD, 2)); for (const s of [-1, 1]) a.push(box(.3, 3.6, .5, s * (D + .1), 1.8, -.1, WOOD, 2), ...place([box(1.9, 3.4, .12, -s * .95, 1.7, 0, WOOD2, 2), box(1.9, .14, .16, -s * .95, .7, 0, IRON, 4), box(1.9, .14, .16, -s * .95, 2.6, 0, IRON, 4)], s * (D + .1), 0, .1, -s * 1.35)); a.push(box(D * 2, 3.6, .04, 0, 1.8, -2.4, '#0c1020', 2)); for (let i = 0; i < 7; i++) { const x = -D + i * .7 + R() * .3; a.push(bar(V(x, 0, -2.2), V(x + (R() - .5), 2 + R() * 1.6, -2.3), .07, .02, '#1a2236', 2, 4)); } }
      if (win) for (const x of [-3.2, 3.2]) { a.push(box(1.4, 1.6, .05, x, 2.4, -.4, '#1a2644', 2), box(1.7, .16, .3, x, 1.55, .02, WOOD, 2), box(1.7, .16, .3, x, 3.25, .02, WOOD, 2)); for (let i = -2; i <= 2; i++) a.push(box(.07, 1.6, .08, x + i * .28, 2.4, -.06, IRON, 4)); }
      if (side === 0) { rail(-7.6, -3.4, 3.4, .22, R, a); rail(3.4, 7.6, 3.4, .22, R, a); }
      if (side === 2) { rail(-6.4, -1.0, 3.5, .22, R, a); rail(.8, 6.2, 2.9, .22, R, a); for (let i = 0; i < 9; i++) a.push(bar(V(1.2 + i * .28, .02, .4), V(1.2 + i * .28 + (R() - .5) * .2, 1.6 + R() * .5, .05), .03, .02, i % 2 ? IRON : STEEL, 4, 5)); }
      if (side === 3) rail(-1.8, 1.8, 3.6, .2, R, a);
      return [a, glow];
    });
    // a forja no fundo: a mesa de brasa, a coifa e a chaminé
    { const z = -Z + .9; g.push(box(3.4, .95, 1.6, 0, .47, z, '#5a5254', 1), box(3.6, .12, 1.8, 0, .98, z, '#46404a', 1), box(2.0, .04, .9, 0, 1.05, z + .1, '#1c1416', 2), box(.8, .5, .05, -.9, .4, z + .81, '#141014', 2));
      for (let i = 0; i < 46; i++) lit.push(bit(new THREE.DodecahedronGeometry(.05 + R() * .08), i % 4 ? EMBER : HOT, 7, (R() - .5) * 1.8, 1.08 + R() * .06, z + .1 + (R() - .5) * .75, R() * 6, R() * 6));
      g.push(bit(new THREE.CylinderGeometry(.55, 1.9, 1.5, 4), '#4a4246', 1, 0, 3.0, z - .1, Math.PI / 4, 0, 0, 1, 1, .65), box(.8, 1.7, .6, 0, 4.4, z - .25, '#423a40', 1), box(.12, 2.4, .12, -1.6, 2.2, z - .6, IRON, 4), box(.12, 2.4, .12, 1.6, 2.2, z - .6, IRON, 4));
      // o fole
      g.push(...place([box(1.0, .18, .7, 0, .5, 0, WOOD2, 2), box(.9, .16, .62, 0, .74, 0, '#3a2620', 2), box(1.0, .1, .7, 0, .9, 0, WOOD2, 2), bar(V(.5, .7, 0), V(1.0, .9, 0), .08, .03, IRON, 4, 6), box(.1, .4, .6, -.3, .2, 0, WOOD, 2)], -2.5, 0, z + .1));
      const f = tongues(Array.from({ length: 9 }, (_, i) => [(i - 4) * .2, 1.06, z + .1 + (R() - .5) * .4, (R() - .5), .11 + R() * .07, .25 + R() * .35, 0])); f.visible = true; f.material.uniforms.k.value = 1; scene.add(f);
      add(pools([[0, z + 1.4, 4.2, [.20, .07, .015]]], .03), false); flicker(this, [0, 1.8, z + 1.0], [1.3, .50, .14], 12, 1.0); }
    g.push(...anvil(-3.6, -4.2, .4), ...anvil(5.2, -4.6, -.7), ...trough(3.75, -6.2, .1), ...bench(-7.4, 1.6, Math.PI / 2, R), ...bench(7.4, -2.6, -Math.PI / 2, R));
    // barris, lenha, carvão e lingotes nos cantos
    for (const [x, z] of [[-7.4, -5.8], [-6.5, -6.5], [7.5, 5.8]]) { g.push(cyl(.42, .42, 1.0, x, 0, z, WOOD2, 2, 12)); for (const y of [.18, .78]) g.push(cyl(.44, .44, .08, x, y, z, IRON, 4, 12)); }
    for (let i = 0; i < 70; i++) g.push(bit(new THREE.DodecahedronGeometry(.1 + R() * .14), '#16141a', 2, 6.9 + (R() - .5) * 1.6, .1 + R() * .3, -6.4 + (R() - .5) * 1.3, R() * 6, R() * 6));
    for (let i = 0; i < 14; i++) g.push(bit(new THREE.CylinderGeometry(.12, .12, 1.1, 7).rotateZ(Math.PI / 2), i % 2 ? WOOD : WOOD2, 2, -7.2 + (i % 3) * .06, .12 + Math.floor(i / 5) * .22, 5.4 + (i % 5) * .26));
    // lâminas penduradas das vigas, altas, pelas laterais: não atravessam a luta
    for (const x of [-6.6, 6.6]) for (const z of [-4, 0, 4]) { g.push(box(1.5, .06, .06, x, H - .85, z, IRON, 4)); for (let k = -2; k <= 2; k++) if (R() < .75) g.push(...blade(x + k * .28, H - 1.0, z, .45 + R() * .45, R)); }
    add(g); add(lit, false);
    darkSky_(scene, '#070a14');
    motes(scene, { n: 90, box: [6, 4, 3], color: '#ffa040', size: .03, vel: [.05, .7, 0], sway: .5, alpha: .8, at: [0, -5.6] });
  }
}

export class ForjaYae extends Room {
  get size() { return { x: 9, z: 8, h: 5.4 }; }
  get tall() { return [0, 3.0, -5.2]; }
  get blocks() { return [[0, -6.7, 4.2, 1.1], [-3.4, -4.4, .5, .35], [3.6, -3.9, .8, .35], [-8, -2.4, .5, 1.1], [8, 2.6, .5, 1.1]]; }
  get looks() { return [LOOK([.84, .72, .62], [.40, .35, .46], [.24, .21, .32], [1.4, .95, .62], [.12, .10, .13])]; }
  get dust() { return '#7a6a5a'; }
  build(scene) {
    this.begin(scene, 11); this.far = 30; const add = this.add, R = rng(137), g = [], lit = [], { x: X, z: Z, h: H } = this.size, mat = this.mat;
    add(new THREE.Mesh(prep(floor(60, 0, 0, -.04), '#1e1612', 2), mat), false);
    // o chão: terra batida no meio, soalho de madeira em volta
    add(new THREE.Mesh(prep(new THREE.PlaneGeometry(12, 10).rotateX(-Math.PI / 2).toNonIndexed().translate(0, -.005, 0), '#6a5648', 9), mat), false);
    for (let i = 0; i < 36; i++) { const x = -X + (i + .5) * .5; if (Math.abs(x) > 6) g.push(box(.47, .05, Z * 2, x, .0, 0, i % 2 ? '#6e4c38' : '#7a5640', 2)); else for (const s of [-1, 1]) g.push(box(.47, .05, 3, x, .0, s * 6.5, i % 2 ? '#6e4c38' : '#7a5640', 2)); }
    { const q = [prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + .02, 0), '#261a16', 2)]; for (let i = -4; i <= 4; i++) q.push(box(.18, .22, Z * 2, i * 1.9, H - .11, 0, WOOD, 2)); for (const z of [-4.5, 0, 4.5]) q.push(box(X * 2, .4, .34, 0, H - .42, z, '#3a2620', 2)); this.lid = add(q, false); }
    this.walls((side, w) => {
      const a = [], n = Math.round(w / 3);
      a.push(prep(new THREE.PlaneGeometry(w, H).toNonIndexed().translate(0, H / 2, -.12), '#a89a86', 2), box(w, 1.1, .1, 0, .55, -.05, WOOD, 2), box(w, .18, .2, 0, 1.15, 0, WOOD2, 2), box(w, .2, .2, 0, 3.5, 0, WOOD, 2));
      for (let i = 0; i <= n; i++) a.push(box(.28, H, .24, -w / 2 + i * w / n, H / 2, 0, '#3a2620', 2));
      // janelas de grade com a neve lá fora
      if (side === 2 || side === 3) for (let i = 1; i < n - 1; i++) { const x = -w / 2 + (i + .5) * w / n; a.push(box(2.0, 1.5, .03, x, 2.4, -.09, '#7486ac', 2), box(2.0, .35, .05, x, 1.8, -.07, '#c8d2e8', 2)); for (let k = -4; k <= 4; k++) a.push(box(.06, 1.5, .09, x + k * .23, 2.4, -.02, '#2e1e18', 2)); a.push(box(2.1, .06, .1, x, 2.4, 0, '#2e1e18', 2)); }
      if (side === 0) for (const x of [-6.2, 6.2]) { rail(x - 1.8, x + 1.8, 3.0, .24, R, a); a.push(box(3.6, .1, .4, x, 1.7, .2, WOOD2, 2)); for (let i = 0; i < 6; i++) a.push(...blade(x - 1.5 + i * .6, 2.05, .3, .9, R, { rz: Math.PI / 2, curved: true })); }
      // porta de correr ao sul
      if (side === 1) { a.push(box(3.6, 3.3, .1, 0, 1.65, .02, WOOD, 2)); for (const s of [-1, 1]) { a.push(box(1.7, 3.1, .06, s * .86, 1.6, .08, '#c8bca4', 2)); for (let k = -2; k <= 2; k++) a.push(box(.05, 3.1, .04, s * .86 + k * .34, 1.6, .12, WOOD, 2)); for (let y = .2; y < 3.1; y += .48) a.push(box(1.7, .05, .04, s * .86, y, .12, WOOD, 2)); } }
      return [a, []];
    });
    // o forno baixo de barro, comprido, ao fundo, com as bocas em brasa
    { const z = -Z + 1.3; g.push(box(4.4, .3, 1.9, 0, .15, z, '#4a4246', 1), bit(new THREE.CylinderGeometry(.9, 1.0, 3.8, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), '#8a6654', 2, 0, .3, z), box(3.7, .5, 1.0, 0, 1.0, z, '#7a5848', 2));
      for (const x of [-1.2, 0, 1.2]) { g.push(box(.62, .5, .12, x, .6, z + .9, '#2a1c1a', 2)); lit.push(box(.46, .32, .05, x, .56, z + .95, EMBER, 7)); for (let i = 0; i < 9; i++) lit.push(bit(new THREE.DodecahedronGeometry(.04 + R() * .05), HOT, 7, x + (R() - .5) * .36, .34 + R() * .06, z + 1.0 + R() * .15, R() * 6)); }
      g.push(box(1.0, H - 1.3, .7, 0, (H + 1.3) / 2, z - .5, '#6a524a', 2));
      // os foles de caixa dos dois lados
      for (const s of [-1, 1]) g.push(box(1.0, .7, .8, s * 2.9, .35, z, WOOD2, 2), box(1.04, .08, .84, s * 2.9, .72, z, IRON, 4), bar(V(s * 3.4, .45, z), V(s * 4.0, .6, z), .035, .035, WOOD, 2, 6), bit(new THREE.CylinderGeometry(.09, .09, .3, 8).rotateZ(Math.PI / 2), WOOD, 2, s * 4.05, .6, z));
      const f = tongues([-1.2, 0, 1.2].flatMap(x => [0, 1, 2].map(i => [x + (i - 1) * .13, .4, z + .98, 0, .08, .22 + R() * .15, 0]))); f.visible = true; f.material.uniforms.k.value = 1; scene.add(f);
      add(pools([[0, z + 1.8, 4.4, [.17, .065, .015]]], .04), false); flicker(this, [0, 1.3, z + 1.7], [1.2, .52, .18], 12, 1); }
    g.push(...anvil(-3.4, -4.4, -.3), ...trough(3.6, -3.9, -.25), ...bench(-8, -2.4, Math.PI / 2, R), ...bench(8, 2.6, -Math.PI / 2, R));
    // feixes de carvão, sacos e baldes nos cantos
    for (let i = 0; i < 9; i++) { const x = (i < 5 ? -8.1 : 8.1) + (R() - .5) * .5, z = (i < 5 ? 5.6 : -6.2) + (i % 5) * .45; g.push(bit(new THREE.SphereGeometry(.36, 8, 6), i % 2 ? '#8a7a5c' : '#6e6048', 2, x, .28, z, R() * 6, 0, 0, 1, .85, 1), cyl(.1, .14, .12, x, .52, z, '#4a3c2c', 2, 6)); }
    for (const [x, z] of [[2.6, -5.6], [-2.4, -5.4]]) g.push(cyl(.24, .28, .42, x, 0, z, WOOD, 2, 12), cyl(.29, .29, .05, x, .3, z, IRON, 4, 12), cyl(.24, .24, .02, x, .41, z, '#27405a', 4, 12));
    add(g); add(lit, false);
    darkSky_(scene, '#0a0a12');
    motes(scene, { n: 70, box: [8, 3, 3], color: '#ffa850', size: .028, vel: [.04, .5, 0], sway: .5, alpha: .7, at: [0, -5.6] });
  }
}
