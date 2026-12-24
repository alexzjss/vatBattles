// A biblioteca da mansão: estantes até o teto, a lareira acesa, o códice aberto no atril e uma janela alta com a neve.
import { THREE, Room, LOOK, motes, floor, box, bit, cyl, bar, pools, beam, prep, V, rng, flicker } from './comum.js';
import { darkSky } from '../prologo/stage.js'; import { tongues } from '../parlor.js';

const WOOD = '#4a3028', WOOD2 = '#62402f', DARK = '#2a1c1a', BOOKS = ['#6b3a34', '#42544e', '#7a6238', '#3e3a58', '#8a7a66', '#5a2f3a', '#2f4258', '#6e5a48'], PAGE = '#d8ccae', GOLD = '#b08a4c';

/** uma estante de x0 a x1 até a altura h */
function shelves(g, x0, x1, h, R) {
  const w = x1 - x0, cx = (x0 + x1) / 2, n = Math.max(1, Math.round(w / 2.1)), bay = w / n;
  g.push(box(w, h, .06, cx, h / 2, .03, DARK, 2), box(w + .1, .22, .52, cx, h - .11, .28, WOOD2, 2), box(w, .3, .5, cx, .15, .27, WOOD, 2));
  for (let i = 0; i <= n; i++) g.push(box(.14, h, .5, x0 + i * bay, h / 2, .27, WOOD, 2));
  for (let y = .3; y < h - .6; y += .66) {
    g.push(box(w, .07, .46, cx, y + .035, .25, WOOD2, 2));
    for (let i = 0; i < n; i++) { let q = x0 + i * bay + .1; const end = x0 + (i + 1) * bay - .1; while (q < end - .08) { const bw = .05 + R() * .08, bh = .36 + R() * .18; if (R() < .07) { q += .18; continue; } g.push(box(bw, bh, .24 + R() * .1, q + bw / 2, y + .07 + bh / 2, .24, BOOKS[R() * 8 | 0], 2, 0, R() < .07 ? .22 : 0)); if (R() < .3) g.push(box(bw + .004, .03, .02, q + bw / 2, y + .07 + bh * .78, .42, GOLD, 4)); q += bw + .008; } }
  }
}

export class BibliotecaYae extends Room {
  get size() { return { x: 9, z: 8.5, h: 6.4 }; }
  get tall() { return [0, 2.6, -7.3]; }
  get blocks() { return [[0, -7.9, 2.5, .8], [-3.5, -6.1, .55, .45], [-7.3, 1.5, .6, 1.35], [5.6, -7.4, .5, .7], [-8, -3.35, .7, .4]]; }
  get looks() { return [LOOK([.95, .80, .68], [.46, .38, .50], [.30, .25, .38], [1.45, .95, .58], [.12, .09, .12])]; }
  get dust() { return '#8a7662'; }
  build(scene) {
    this.begin(scene, 11); this.far = 30; const add = this.add, R = rng(191), g = [], lit = [], { x: X, z: Z, h: H } = this.size, mat = this.mat;
    add(new THREE.Mesh(prep(floor(60, 0, 0, -.05), '#1a1210', 2), mat), false);
    for (let i = 0; i < 36; i++) { let a = -Z; while (a < Z - .05) { const l = Math.min(Z - a, 1.6 + R() * 3); g.push(box(X * 2 / 36 - .02, .05, l - .02, -X + (i + .5) * X * 2 / 36, -.01, a + l / 2, ['#6a4636', '#76503c', '#5c3e32', '#6e4a38'][R() * 4 | 0], 2)); a += l; } }
    // o tapete
    for (const [w, l, y, c] of [[9, 10, .018, '#3a1c28'], [8.6, 9.6, .022, '#8a6a46'], [8.2, 9.2, .026, '#522632'], [3.2, 3.6, .030, '#8a6a46'], [2.8, 3.2, .034, '#3a1c28']]) g.push(box(w, .006, l, 0, y, .4, c, 2));
    { const q = [prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + .02, 0), '#2a1c18', 2)]; for (let i = -4; i <= 4; i++) q.push(box(.22, .26, Z * 2, i * 1.95, H - .13, 0, WOOD, 2)); for (const z of [-5, 0, 5]) q.push(box(X * 2, .34, .3, 0, H - .4, z, DARK, 2)); this.lid = add(q, false); }
    this.walls((side, w) => {
      const a = [prep(new THREE.PlaneGeometry(w, H).toNonIndexed().translate(0, H / 2, -.02), DARK, 2)];
      if (side === 0) { shelves(a, -w / 2, -2.4, H - .3, R); shelves(a, 2.4, w / 2, H - .3, R);
        // a lareira no meio da parede do fundo
        a.push(box(4.4, 2.3, .7, 0, 1.15, .35, '#6a5e62', 1), box(2.3, 1.55, .12, 0, .78, .68, '#0e0a0c', 2), box(4.9, .2, .95, 0, 2.38, .46, WOOD2, 2), box(3.4, H - 2.4, .42, 0, (H + 2.4) / 2, .21, '#5a5054', 1), box(3.0, .16, .5, 0, .06, 1.0, '#4a4248', 1), box(1.5, 1.8, .08, 0, 4.0, .46, GOLD, 4), box(1.3, 1.6, .06, 0, 4.0, .51, '#2c2a34', 2));
        for (const [x, h] of [[-1.8, .36], [-1.5, .22], [1.7, .3]]) a.push(cyl(.05, .045, h, x, 2.48, .5, '#d8d0c0', 2, 8));
        for (let i = 0; i < 6; i++) a.push(bit(new THREE.CylinderGeometry(.08, .08, 1.1, 7).rotateZ(Math.PI / 2 + (i - 2.5) * .1), '#2c201e', 2, (i - 2.5) * .12, .18 + (i % 2) * .1, .86, (i - 3) * .12)); }
      else if (side === 3) { shelves(a, -w / 2, -1.6, H - .3, R); shelves(a, 1.6, w / 2, H - .3, R);
        // a janela alta, com a neve e a noite azulada
        a.push(box(2.8, 4.6, .05, 0, 3.2, .04, '#52648e', 2), box(2.8, .8, .07, 0, 1.3, .05, '#aebcda', 2), box(3.2, .24, .5, 0, .86, .2, WOOD2, 2), box(3.1, .9, .2, 0, .45, .08, WOOD, 2)); for (const x of [-1.45, -.48, .48, 1.45]) a.push(box(.11, 4.7, .14, x, 3.2, .1, DARK, 2)); for (let y = 1.8; y < 5.6; y += .9) a.push(box(2.9, .07, .1, 0, y, .1, DARK, 2)); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) a.push(box(.2, 4.8 - k * .2, .12, s * (1.55 + k * .17), 3.2, .5 - k * .06, k % 2 ? '#5a2834' : '#48202c', 2)); a.push(box(3.6, .5, .24, 0, H - .7, .4, '#48202c', 2)); }
      else shelves(a, -w / 2, w / 2, H - .3, R);
      return [a, []];
    });
    // o fogo
    { const z = -Z + .82, f = tongues(Array.from({ length: 11 }, (_, i) => [(i - 5) * .14, .14, z + (R() - .5) * .1, (R() - .5) * .6, .09 + R() * .07, .35 + R() * .55, 0])); f.visible = true; f.material.uniforms.k.value = 1; scene.add(f);
      for (let i = 0; i < 20; i++) lit.push(box(.08 + R() * .12, .05, .08, (R() - .5) * 1.5, .12 + R() * .06, z + (R() - .5) * .2, i % 3 ? '#c8461c' : '#ffa040', 7, R()));
      add(pools([[0, z + 1.6, 4, [.17, .07, .018]]], .05), false); flicker(this, [0, 1.3, z + 1.0], [1.25, .56, .2], 12, 1); }
    // o códice no atril, ao lado da lareira, virado para a sala
    { const q = [cyl(.36, .42, .1, 0, 0, 0, DARK, 2, 10), cyl(.09, .07, 1.0, 0, .08, 0, WOOD2, 2, 8), box(1.05, .07, .72, 0, 1.14, 0, WOOD, 2, 0, 0, .42), box(1.05, .09, .06, 0, 1.0, .34, WOOD2, 2, 0, 0, .42)];
      for (const s of [-1, 1]) { q.push(box(.45, .075, .58, s * .23, 1.2, 0, PAGE, 2, 0, -s * .07, .42), box(.49, .03, .62, s * .245, 1.165, -.005, '#3a1e24', 2, 0, -s * .07, .42)); for (let i = 0; i < 9; i++) { const t = -.22 + i * .052; q.push(box(.3 - (i % 3) * .05, .004, .014, s * .23, 1.245 - t * .41, t * .91, '#3a2c28', 2, 0, -s * .07, .42)); } }
      q.push(box(.03, .01, .4, .02, 1.14, .34, '#8a2434', 2, 0, 0, .9));
      const M = new THREE.Matrix4().makeRotationY(.45).setPosition(-3.5, 0, -6.1); for (const k of q) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } g.push(...q); this.codice = V(-3.5, 1.2, -6.1);
      add(pools([[-3.5, -6.1, 1.3, [.08, .055, .025]]], .05), false); }
    // mesa de leitura, escadas e pilhas de livros pelas beiras
    { g.push(box(1.1, .1, 2.6, -7.3, .85, 1.5, WOOD2, 2)); for (const s of [-1, 1]) for (const t of [-1, 1]) g.push(box(.12, .82, .12, -7.3 + s * .45, .41, 1.5 + t * 1.15, WOOD, 2));
      g.push(cyl(.14, .16, .05, -7.3, .9, 2.4, GOLD, 4, 10), cyl(.04, .04, .34, -7.3, .93, 2.4, '#d8d0c0', 2, 8)); lit.push(bit(new THREE.ConeGeometry(.04, .14, 6), '#ffd070', 7, -7.3, 1.34, 2.4)); }
    for (const [x0, z0, x1, z1] of [[5.4, -6.9, 5.9, -7.95], [-8.45, -3.6, -7.5, -3.1]]) { const a = V(x0, 0, z0), b = V(x1, H - 1.4, z1), s = V(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(.32); for (const e of [-1, 1]) g.push(bar(a.clone().addScaledVector(s, e), b.clone().addScaledVector(s, e), .05, .05, WOOD2, 2, 6)); for (let t = .08; t < .96; t += .09) g.push(bar(a.clone().lerp(b, t).addScaledVector(s, 1), a.clone().lerp(b, t).addScaledVector(s, -1), .032, .032, WOOD, 2, 5)); }
    for (let i = 0; i < 16; i++) { const side = i % 4, x = [-7.9, 7.9, (R() < .5 ? -1 : 1) * (4 + R() * 3.5), 7.8][side], z = [(R() - .5) * 12, -2 - R() * 4, 7.6, 3 + R() * 4][side]; let y = .02; for (let k = 0, n = 2 + R() * 6; k < n; k++) { const h = .07 + R() * .06; g.push(box(.4 + R() * .14, h, .3 + R() * .1, x + (R() - .5) * .08, y + h / 2, z + (R() - .5) * .08, BOOKS[R() * 8 | 0], 2, R() * .7), box(.36, h * .6, .02, x, y + h / 2, z + .17, PAGE, 2)); y += h; } }
    add(g); add(lit, false);
    darkSky(scene, '#0a0810');
    scene.add(beam(V(8.7, 4.8, 0), V(4.2, 0, 1), .7, 1.7, [.035, .05, .09]));
    motes(scene, { n: 160, box: [14, 5, 13], color: '#e8c89a', size: .022, vel: [.03, .05, 0], sway: .7, alpha: .5 });
  }
}
