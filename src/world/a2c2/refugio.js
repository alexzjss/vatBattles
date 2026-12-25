// C08, o refúgio onde Azrael morre: um salão quente, com a mesa grande, a escada e o mezanino de madeira.
import { THREE, Room, LOOK, motes, floor, box, bit, cyl, bar, pools, prep, V, rng, TAU, flicker } from './comum.js';
import { darkSky } from '../prologo/stage.js';

const MAD = '#5a3a28', MAD2 = '#744c34', ESC = '#2e201a', REBOCO = '#a8906c', LATAO = '#a8844a', FERRO = '#2a2426', LUZ = '#ffd28a';
/** o mezanino: altura do piso e quanto avança da parede */
const ALT = 3.5, FUNDO = 1.5;

/** guarda-corpo de ferro com corrimão de madeira, de a até b (pés em a.y e b.y) */
function guarda(g, a, b, h = 1) {
  const n = Math.max(2, Math.round(a.distanceTo(b) / .34)), up = V(0, h, 0);
  g.push(bar(a.clone().add(up), b.clone().add(up), .05, .05, MAD2, 2, 6), bar(a.clone().add(V(0, .12, 0)), b.clone().add(V(0, .12, 0)), .025, .025, FERRO, 4, 5));
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n), k = i % 6 ? .018 : .04; g.push(bar(p, p.clone().add(up), k, k, FERRO, 4, 5)); if (i % 3 === 1) g.push(bit(new THREE.TorusGeometry(.11, .014, 4, 12), FERRO, 4, p.x, p.y + h * .55, p.z, Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2)); }
}

export class Refugio extends Room {
  get size() { return { x: 9.4, z: 9, h: 7 }; }
  get blocks() { return [[0, -5.6, 2.5, 1.35], [8.4, -2.0, 1.0, 4.4]]; }
  get tall() { return null; }
  get looks() { return [LOOK([1.0, .82, .60], [.42, .32, .36], [.24, .18, .24], [1.4, .98, .62], [.14, .10, .09])]; }
  get dust() { return '#8a7258'; }
  build(scene) {
    this.begin(scene, 11); this.far = 30; const add = this.add, R = rng(808), g = [], lit = [], mat = this.mat, { x: X, z: Z, h: H } = this.size;
    add(new THREE.Mesh(prep(floor(60, 0, 0, -.06), '#1a120e', 2), mat), false);
    for (let i = 0; i < 40; i++) { let a = -Z; while (a < Z - .05) { const l = Math.min(Z - a, 1.8 + R() * 3); g.push(box(X * 2 / 40 - .016, .05, l - .016, -X + (i + .5) * X * 2 / 40, -.02, a + l / 2, ['#6c4a34', '#76533a', '#624230', '#70503a'][R() * 4 | 0], 2)); a += l; } }
    { const q = [prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + .02, 0), '#4a3628', 2)]; for (let i = -4; i <= 4; i++) q.push(box(.2, .24, Z * 2, i * 2.1, H - .12, 0, MAD, 2)); for (const z of [-4.5, 0, 4.5]) q.push(box(X * 2, .34, .3, 0, H - .38, z, ESC, 2)); this.lid = add(q, false); }
    this.walls((side, w) => {
      const a = [prep(new THREE.PlaneGeometry(w, H).toNonIndexed().translate(0, H / 2, -.02), REBOCO, 2)], l = [];
      // lambril escuro embaixo, friso e rodapé
      a.push(box(w, 1.7, .08, 0, .85, .02, ESC, 2), box(w, .1, .16, 0, 1.74, .06, MAD2, 2), box(w, .2, .14, 0, .1, .05, MAD, 2));
      for (let x = -w / 2 + .3; x < w / 2; x += .72) a.push(box(.5, 1.25, .05, x + .1, .9, .08, MAD, 2));
      // portas e arandelas
      const portas = side === 0 ? [-6, 6] : side === 1 ? [0] : [side === 2 ? -4 : 4.6];
      for (const x of portas) a.push(box(1.7, 2.9, .06, x, 1.45, .1, '#1c120e', 2), box(2.0, .2, .2, x, 2.98, .12, MAD2, 2), box(.16, 2.9, .2, x - .9, 1.45, .12, MAD2, 2), box(.16, 2.9, .2, x + .9, 1.45, .12, MAD2, 2), box(1.3, 1.1, .03, x, .85, .14, MAD, 2), box(1.3, 1.1, .03, x, 2.15, .14, MAD, 2), box(.07, .07, .1, x + .6, 1.45, .18, LATAO, 4));
      for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3.6) { if (portas.some(p => Math.abs(p - x) < 1.5)) continue; for (const y of [2.6, ALT + 2.1]) { a.push(box(.14, .3, .08, x, y - .06, .1, LATAO, 4), cyl(.16, .1, .06, x, y + .02, .3, LATAO, 4, 10), bar(V(x, y - .1, .1), V(x, y + .02, .3), .025, .025, LATAO, 4, 5)); l.push(bit(new THREE.SphereGeometry(.12, 10, 7), LUZ, 7, x, y + .18, .3)); } }
      // no andar de cima: estantes entre as arandelas
      for (let x = -w / 2 + 3.8; x < w / 2 - 2; x += 3.6) { a.push(box(1.9, 2.2, .14, x, ALT + 1.15, .05, ESC, 2)); for (let s = 0; s < 4; s++) { a.push(box(1.9, .06, .3, x, ALT + .12 + s * .52, .14, MAD2, 2)); let q = x - .9; while (q < x + .85) { const bw = .05 + R() * .08; a.push(box(bw, .26 + R() * .14, .2, q + bw / 2, ALT + .32 + s * .52, .14, ['#6b3a34', '#42544e', '#7a6238', '#3e3a58', '#8a7a66'][R() * 5 | 0], 2)); q += bw + .012; } } }
      return [a, l];
    });
    // o mezanino: norte e oeste (o leste é a escada), com colunas de ferro
    { const q = [], y = ALT;
      q.push(box(X * 2, .2, FUNDO, 0, y - .1, -Z + FUNDO / 2, MAD, 2), box(X * 2, .14, .12, 0, y - .24, -Z + FUNDO, MAD2, 2), box(FUNDO, .2, Z * 2 - FUNDO, -X + FUNDO / 2, y - .1, FUNDO / 2, MAD, 2), box(.12, .14, Z * 2 - FUNDO, -X + FUNDO, y - .24, FUNDO / 2, MAD2, 2));
      guarda(q, V(-X + FUNDO, y, -Z + FUNDO), V(X - 1.8, y, -Z + FUNDO)); guarda(q, V(-X + FUNDO, y, -Z + FUNDO), V(-X + FUNDO, y, Z - .1));
      for (const [x, z] of [[-X + FUNDO, -Z + FUNDO], [-3.4, -Z + FUNDO], [3.4, -Z + FUNDO], [-X + FUNDO, -1], [-X + FUNDO, 4.6]]) q.push(cyl(.11, .09, H, x, 0, z, FERRO, 4, 12), cyl(.2, .14, .3, x, 0, z, FERRO, 4, 12), cyl(.12, .2, .24, x, y - .5, z, FERRO, 4, 12));
      add(q); }
    // a escada encostada no leste, subindo do sul para o norte até o mezanino
    { const q = [], n = 16, z0 = 2.4, z1 = -Z + FUNDO, x0 = X - 1.8, w = 1.75; for (let i = 0; i < n; i++) { const t = (i + 1) / n, z = z0 + (z1 - z0) * (i + .5) / n, y = ALT * t; q.push(box(w, .09, (z0 - z1) / n + .08, x0 + w / 2, y - .045, z, MAD2, 2), box(w, ALT / n, .05, x0 + w / 2, y - ALT / n / 2, z + (z0 - z1) / n / 2, ESC, 2)); }
      for (const x of [x0 + .02, X - .05]) q.push(bar(V(x, -.05, z0 + .1), V(x, ALT - .15, z1), .09, .09, MAD, 2, 6)); guarda(q, V(x0, .12, z0), V(x0, ALT, z1), .95); q.push(cyl(.09, .09, 1.35, x0, 0, z0 + .12, MAD, 2, 8), bit(new THREE.SphereGeometry(.13, 8, 6), LATAO, 4, x0, 1.42, z0 + .12)); add(q); }
    // a mesa grande, ao fundo, com um mapa, papéis e cadeiras
    { const z = -5.6; g.push(box(4.6, .12, 2.2, 0, .9, z, MAD2, 2), box(4.8, .08, 2.4, 0, .83, z, ESC, 2)); for (const s of [-1, 1]) g.push(box(.3, .82, 1.7, s * 1.9, .41, z, MAD, 2), box(.42, .12, 1.9, s * 1.9, .06, z, ESC, 2)); g.push(box(3.4, .12, .2, 0, .34, z, ESC, 2));
      g.push(box(3.2, .012, 1.6, -.2, .966, z, '#c4a874', 2)); for (let i = 0; i < 26; i++) g.push(box(.1 + R() * .42, .006, .06 + R() * .22, -.2 + (R() - .5) * 2.6, .975 + i * .0001, z + (R() - .5) * 1.2, i % 3 ? '#8a7448' : '#6a6a5a', 2, R() * 6));
      for (const [x, dz, k] of [[1.8, .4, .2], [1.9, -.3, -.5], [-1.95, .1, 1.2]]) g.push(box(.42, .08, .56, x, 1.0, z + dz, '#3a2a28', 2, k));
      for (const [x, dz] of [[-2.0, -.75], [.9, .8]]) { g.push(cyl(.16, .18, .06, x, .96, z + dz, LATAO, 4, 12), cyl(.03, .03, .36, x, 1.0, z + dz, LATAO, 4, 8), cyl(.16, .08, .16, x, 1.3, z + dz, '#3a5a44', 4, 12)); lit.push(bit(new THREE.SphereGeometry(.06, 8, 6), LUZ, 7, x, 1.3, z + dz)); }
      const cadeira = (x, cz, ry) => { const q = [box(.56, .08, .56, 0, .5, 0, MAD2, 2), box(.56, .72, .08, 0, .92, -.25, MAD, 2), box(.4, .34, .03, 0, .98, -.2, '#4a2a24', 2)]; for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.push(box(.07, .5, .07, sx * .23, .25, sz * .23, ESC, 2)); const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, cz); for (const k of q) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } g.push(...q); };
      for (const x of [-1.5, 0, 1.5]) cadeira(x + (R() - .5) * .2, z - 1.45, (R() - .5) * .3); cadeira(-2.9, z, Math.PI / 2); cadeira(2.95, z + .2, -Math.PI / 2 + .4);
      add(pools([[0, z + .8, 3.6, [.12, .075, .03]]], .04), false); }
    // o lustre
    { const y = 5.2; g.push(cyl(.02, .02, H - y, 0, y, 0, FERRO, 4, 5), bit(new THREE.TorusGeometry(.8, .035, 5, 28).rotateX(Math.PI / 2), LATAO, 4, 0, y, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a) * .8, z = Math.cos(a) * .8; g.push(cyl(.045, .04, .18, x, y, z, '#d8ccae', 2, 8)); lit.push(bit(new THREE.ConeGeometry(.035, .11, 6), LUZ, 7, x, y + .24, z)); } add(pools([[0, .5, 5.5, [.06, .04, .018]]], .03), false); }
    // o tapete onde o salão fica livre
    for (const [w, d, y, c] of [[7, 8, .008, '#3a1c22'], [6.6, 7.6, .012, '#8a6a46'], [6.2, 7.2, .016, '#4a2228']]) g.push(box(w, .006, d, 0, y, 1.2, c, 2));
    add(g); add(lit, false);
    flicker(this, [0, 3.4, -3.4], [1.0, .62, .28], 12, 1);
    darkSky(scene, '#0e0a08');
    motes(scene, { n: 120, box: [16, 6, 16], color: '#f0cc96', size: .02, vel: [.02, .04, 0], sway: .6, alpha: .4 });
    /** onde Azrael cai, diante da mesa */
    this.azrael = V(0, 0, -3.4);
  }
}
