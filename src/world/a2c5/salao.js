// O salão dourado do Ômega: rotunda de colunas negras cintadas de ouro, arcos pontudos, raízes brancas subindo pelas paredes
// e a cúpula aberta em luz. Arena do Cavaleiro de armadura azul: o ouro fica apagado para o azul aparecer.
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, box, bit, cyl, ball, bar, tube, pools, beam, prep, V, rng, TAU, flicker, darkSky, aro, runa, por } from './comum.js';

const WALL = '#82684a', NICHE = '#2e2026', COL = '#3c3036', GOLD = '#c89c48', GOLD2 = '#a07c36', ROOT = '#cfc6b4', FLOOR = '#585258', SLAB = '#625a60';
export const RAIO = { luta: 13.2, parede: 16 };

/** um arco pontudo de tubo: vão w, altura do arranque h */
function arco(w, h, z, r, c) { const a = w / 2, pts = s => [V(s * a, 0, z), V(s * a, h * .6, z), V(s * a, h, z), V(s * a * .82, h + w * .27, z), V(s * a * .45, h + w * .46, z), V(0, h + w * .6, z)]; return [-1, 1].map(s => tube(pts(s), () => r, c, 4, 28, 7)); }
/** um vão da rotunda, com a face em z = 0 olhando para +z: [sólidos, o que brilha] */
function vao(i, w, R) {
  const g = [], lit = [], H = 7.6, porta = i % 3 === 0;
  g.push(box(w + .2, H, .6, 0, H / 2, -.45, WALL, 1));
  g.push(box(w * .62, 4.4, .08, 0, 2.2, -.12, NICHE, 2), ...arco(w * .64, 4.0, -.02, .17, GOLD), ...arco(w * .78, 4.1, -.08, .09, GOLD2));
  // o miolo do vão: porta dupla ou janela alta acesa
  if (porta) { for (const s of [-1, 1]) { g.push(box(w * .28, 4.0, .1, s * w * .145, 2.0, -.06, '#32241e', 2)); for (const y of [.8, 2.0, 3.2]) g.push(box(w * .24, .09, .05, s * w * .145, y, .02, GOLD2, 4)); g.push(bit(new THREE.TorusGeometry(.14, .03, 5, 12), GOLD, 4, s * .2, 1.7, .05)); } }
  else { { const s = new THREE.Shape(), a = w * .12; s.moveTo(-a, 1.4); s.lineTo(-a, 3.4); s.quadraticCurveTo(-a, 4.2, 0, 4.6); s.quadraticCurveTo(a, 4.2, a, 3.4); s.lineTo(a, 1.4); s.closePath(); lit.push(prep(new THREE.ShapeGeometry(s).toNonIndexed().translate(0, 0, -.05), '#5c4222', 7)); } for (const x of [-1, 0, 1]) g.push(box(.06, 2.7, .08, x * w * .11, 2.7, -.02, COL, 4)); for (const y of [1.4, 2.3, 3.2]) g.push(box(w * .24, .06, .08, 0, y, -.02, COL, 4)); g.push(box(w * .3, .2, .3, 0, 1.3, .06, GOLD2, 4)); }
  // a coluna negra à esquerda do vão, com base e cintas douradas
  const x = -w / 2; g.push(cyl(.62, .52, H, x, 0, .22, COL, 4, 14), cyl(.82, .74, .5, x, 0, .22, GOLD2, 4, 14), cyl(.7, .66, .22, x, 1.5, .22, GOLD, 4, 14), cyl(.6, .6, .12, x, 1.9, .22, GOLD2, 4, 14), cyl(.62, .66, .2, x, 5.4, .22, GOLD, 4, 14), cyl(.56, .8, .55, x, H - .55, .22, GOLD2, 4, 14));
  // as raízes brancas que sobem da coluna e se abrem sobre o arco
  for (const s of [-1, 1]) { const b = s < 0 ? w / 2 : -w / 2; g.push(tube([V(b - s * w, .2, .42), V(b - s * w * .98, 3.0, .56), V(b - s * w * .9, 4.8, .34), V(b - s * w * .72, 6.2, .22), V(b - s * w * .55, 7.2, .24)], t => .36 * (1 - t * .78), ROOT, 22, 30, 7)); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = s * w * (.46 - k * .05), y0 = 4.0 + k * .9; g.push(tube([V(x0, y0, .1), V(x0 - s * (.5 + R() * .6), y0 + .7 + R() * .5, .06), V(x0 - s * (1.1 + R() * .8), y0 + 1.0 + R() * .8, .02)], t => .14 * (1 - t * .82), ROOT, 22, 12, 5)); }
  // a cimalha
  g.push(box(w + .3, .36, .9, 0, H + .18, -.1, GOLD2, 4), box(w + .3, .18, 1.1, 0, H + .5, -.05, GOLD, 4));
  for (let k = -3; k <= 3; k++) g.push(...runa(R, k * w * .12, H - .5, -.12, .42, GOLD));
  return [g, lit];
}

export class SalaoOmega extends Stage {
  get looks() { return [LOOK([1.25, 1.02, .66], [.66, .50, .42], [.46, .32, .28], [1.5, 1.15, .65], [.36, .25, .15])]; }
  get dust() { return '#9a8462'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  camIn(p) { const r = Math.hypot(p.x, p.z), l = RAIO.parede - 1.1; if (r > l) { p.x *= l / r; p.z *= l / r; } p.y = Math.min(p.y, 8.6); }
  build(scene) {
    this.begin(scene, RAIO.luta); this.far = 16; const add = this.add, R = rng(283), g = [], lit = [], N = 12, D = RAIO.parede, W = 2 * D * Math.tan(Math.PI / N);
    add(new THREE.Mesh(prep(floor(30, 0, 0, -.04), '#1c181c', 2), this.mat), false);
    // o piso: lajes escuras em gomos e o desenho de ouro, chato e apagado
    for (const [r0, r1, n] of [[0, 3.4, 8], [3.4, 8.4, 16], [8.4, 12.4, 24], [12.4, 16.4, 32]]) for (let i = 0; i < n; i++) g.push(aro(r0, r1 - .025, -.012 + (i % 2) * .002, i % 2 ? FLOOR : SLAB, 1, 6, i / n * TAU, TAU / n - .004));
    for (const [r, t] of [[3.4, .11], [8.4, .14], [12.4, .1]]) g.push(aro(r - t / 2, r + t / 2, -.002, '#80662e'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, p = (a, r) => V(Math.sin(a) * r, -.004, Math.cos(a) * r); for (const s of [-1, 1]) g.push(bar(p(a, 8.4), p(a + s * TAU / 16, 3.4), .025, .025, GOLD2, 4, 5)); g.push(bar(p(a, 8.4), p(a, 12.4), .025, .025, GOLD2, 4, 5)); }
    const parede = [];
    for (let i = 0; i < N; i++) { const a = i / N * TAU, [s, l] = vao(i, W, R); por(s, Math.sin(a) * D, 0, Math.cos(a) * D, a + Math.PI); parede.push(mergeGeometries(s)); if (l.length) { por(l, Math.sin(a) * D, 0, Math.cos(a) * D, a + Math.PI); lit.push(...l); } }
    this.ring(parede, N);
    // a cúpula: aros dourados, nervuras de raiz e a abertura de onde vem a luz
    for (const [r, y, t] of [[D - .2, 8.3, .3], [11, 11.8, .22], [6, 14, .34]]) g.push(bit(new THREE.TorusGeometry(r, t, 6, 64).rotateX(Math.PI / 2), GOLD, 4, 0, y, 0));
    for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, p = (r, y) => V(Math.sin(a) * r, y, Math.cos(a) * r); g.push(tube([p(D, 8), p(14, 10.2), p(11, 11.7), p(6, 14)], t => .3 * (1 - t * .5), ROOT, 22, 24, 7)); }
    { const dome = new THREE.CylinderGeometry(6, D + .4, 6, 48, 2, true).toNonIndexed().translate(0, 11, 0); dome.scale(-1, 1, 1); dome.computeVertexNormals(); const top = add(new THREE.Mesh(prep(dome, '#5a4434', 2), this.mat), false); this.movers.push(() => { top.visible = !this.eye || this.eye.y < 9; }); }
    lit.push(aro(0, 5.9, 14.1, '#c89a52', 7).rotateX(Math.PI).translate(0, 28.2, 0));
    // correntes com aros pendendo da cúpula, fora do alcance da luta
    for (let i = 0; i < 22; i++) { const a = R() * TAU, r = 7 + R() * 8, x = Math.sin(a) * r, z = Math.cos(a) * r, y = 5.8 + R() * 2.4; g.push(bar(V(x, 14, z), V(x, y, z), .018, .018, GOLD2, 4, 4), bit(new THREE.TorusGeometry(.2, .04, 5, 14), GOLD2, 4, x, y - .2, z, R() * 3)); }
    // braseiros entre as colunas
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU, x = Math.sin(a) * 14.6, z = Math.cos(a) * 14.6; g.push(cyl(.3, .1, .2, x, 0, z, GOLD2, 4, 10), cyl(.07, .07, 1.0, x, .1, z, COL, 4, 8), cyl(.14, .36, .3, x, 1.1, z, GOLD2, 4, 10)); lit.push(bit(new THREE.ConeGeometry(.22, .46, 7), '#c8752a', 7, x, 1.6, z)); add(pools([[x, z, 1.8, [.085, .045, .012]]], .02), false); }
    add(g); add(lit, false);
    darkSky(scene, '#2a1c10');
    scene.add(beam(V(0, 13.8, -2), V(0, 0, -3), 2.4, 4.8, [.035, .026, .012]));
    flicker(this, [0, 2.4, -12], [.75, .46, .18], 16, .9);
    motes(scene, { n: 220, box: [26, 10, 26], color: '#e8c478', size: .022, vel: [.04, .09, .02], sway: .8, alpha: .5 });
  }
}
