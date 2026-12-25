// C20, o deserto do caixão (Shinkai): areia e dunas num fim de tarde alaranjado, uma serra pontuda e, muito longe, a
// silhueta de uma cidade de torres e cúpulas. Ao sul, a cova: um caixote de madeira enterrado, acorrentado.
//   g.arena.cova                onde fica o caixote: V3
//   g.arena.setPhase(0)         enterrado: a tampa fechada, coberta de areia
//   g.arena.setPhase(1)         arrombado: as tábuas para fora, o caixote aberto e a areia revolvida
//   g.arena.abrir(instant)      o mesmo que setPhase(1, instant)
import { THREE, mergeGeometries, Stage, LOOK, motes, sky, box, bit, cyl, ball, cone, ground, prep, chain, boulder, ponta, V, rng, clamp, smooth, lerp, TAU } from './comum.js';

const AREIA = '#a28a70', AREIA2 = '#988066', ROCHA = '#7a5648', SILHUETA = '#6a4a5a', SERRA = '#83565a', TABUA = '#7a5c40', TABUA2 = '#664a34', FERRO = '#4a4248';
const R0 = 16, COVA = V(0, 0, 7.5);

/** as dunas: chão que é chato onde se luta (e na cova) e sobe em ondas lá fora */
function dunas() {
  const g = new THREE.PlaneGeometry(260, 260, 130, 130).toNonIndexed().rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), k = smooth(R0 + 3, R0 + 26, d);
    const a = x * .83 + z * .55, b = x * -.4 + z * .92, h = (1 - Math.abs(Math.sin(a * .075 + Math.sin(b * .04) * 1.6))) ** 2 * 4.2 + Math.sin(b * .11 + a * .02) * .9;
    p.setY(i, -.012 + k * h * (1 - .7 * smooth(60, 120, d))); }
  g.computeVertexNormals(); return prep(g, AREIA, 9);
}
/** uma torre da cidade ao longe: fuste, anel e cúpula em ponta */
const torre = (x, z, h, r) => [cyl(r, r * .82, h, x, -1, z, SILHUETA, 25, 8), cyl(r * 1.25, r * 1.25, r * .5, x, h - 1.4, z, SILHUETA, 25, 8), ball(r, x, h - .7, z, SILHUETA, 25, 8, 1, 1.25, 1), cone(r * .4, r * 2.6, x, h + r * .3, z, SILHUETA, 25, 6)];

export class DesertoCaixao extends Stage {
  get looks() { const l = LOOK([1.20, .84, .60], [.50, .38, .52], [.28, .20, .36], [1.6, 1.0, .60], [.55, .30, .24]); return [l, l]; }
  get dust() { return '#c8a070'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = 19; this.far = 34; const add = this.add, R = rng(481);
    sky(scene, { top: [.14, .13, .28], low: [.92, .46, .24], cloud: [.95, .56, .42], shade: [.34, .18, .30], cover: .34, speed: .6, moon: { dir: [-.55, .10, -.83], size: .045, col: [1.35, .92, .55], halo: [.30, .14, .05] } });
    add(new THREE.Mesh(dunas(), mat), false);
    // as ondinhas do vento na areia: riscos baixos, quase da mesma cor
    { const g = []; for (let i = 0; i < 260; i++) { const a = R() * TAU, d = Math.sqrt(R()) * (R0 + 4), x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - COVA.x, z - COVA.z) < 2.4) continue; g.push(box(.7 + R() * 1.6, .008, .045 + R() * .05, x, -.006, z, AREIA2, 9, .55 + Math.sin(x * .2) * .25)); } add(g, false); }
    // rochas e ossos de árvore só na beira
    { const g = []; for (let i = 0; i < 24; i++) { const a = R() * TAU, d = R0 + 3 + R() * 9, t = .4 + R() * R() * 1.8; g.push(boulder(5000 + i, Math.sin(a) * d, t * .15, Math.cos(a) * d, t, t * .6, t * .8, ROCHA, 24)); } this.ring(g, 16); }
    // a serra pontuda, a nordeste, e outras baixas em volta
    { const g = []; g.push(ponta(R, 46, -3, -88, 26, 40, SERRA, 0, 0, 25), ponta(R, 66, -3, -74, 18, 25, SERRA, 0, 0, 25), ponta(R, 27, -3, -96, 17, 22, SERRA, 0, 0, 25));
      for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = 104 + R() * 14; g.push(ponta(R, Math.sin(a) * d, -4, Math.cos(a) * d, 14 + R() * 10, 6 + R() * 9, SERRA, 0, 0, 25)); } add(g, false); }
    // a cidade, muito longe, a noroeste
    { const g = [], cx = -30, cz = -82;
      for (let i = 0; i < 26; i++) { const x = cx + (R() - .5) * 34, z = cz + (R() - .5) * 8, h = 3 + R() * 6; g.push(box(2.5 + R() * 4, h, 3, x, h / 2 - 1, z, SILHUETA, 25)); if (R() < .4) g.push(ball(1 + R() * 1.4, x, h - 1, z, SILHUETA, 25, 9)); }
      g.push(...torre(cx - 13, cz + 2, 15, 1.5), ...torre(cx - 6, cz - 1, 10, 1.1), ...torre(cx + 3, cz + 1, 18, 1.8), ...torre(cx + 9, cz - 2, 12, 1.0), ...torre(cx + 15, cz + 2, 9, 1.2), ball(5, cx - 1, 7, cz, SILHUETA, 25, 14, 1, .9, 1));
      add(g, false); }
    this.cova = COVA.clone();
    this.caixao(mat, R);
    motes(scene, { n: 420, box: [30, 6, 30], color: '#e8b078', size: .026, vel: [2.4, -.05, .7], sway: .35, alpha: .4 });
  }
  /** o caixote: fundo e lados enterrados até a beira, e as duas formas da tampa */
  caixao(mat, R) {
    const { x, z } = COVA, L = 2.3, W = .95, g = [];
    // a borda do caixote aparece um palmo acima da areia
    for (const e of [-1, 1]) g.push(box(L, .34, .09, x, .09, z + e * W / 2, TABUA2, 0), box(.09, .34, W, x + e * L / 2, .09, z, TABUA2, 0));
    // a areia cavada em volta
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, rx = 1.75 + R() * .5, rz = 1.05 + R() * .45; g.push(bit(new THREE.SphereGeometry(1, 18, 6, 0, TAU, 0, Math.PI / 2), R() < .5 ? AREIA : AREIA2, 9, x + Math.sin(a) * rx, -.03, z + Math.cos(a) * rz, R() * 6, 0, 0, (.5 + R() * .35), .08 + R() * .12, .4 + R() * .3)); }
    this.add(g);
    // fechado: as tábuas no lugar, areia por cima e a corrente atravessada
    { const t = []; for (let i = 0; i < 5; i++) t.push(box(L + .04, .08, W / 5 - .015, x, .29 + (i % 2) * .006, z - W / 2 + (i + .5) * W / 5, i % 2 ? TABUA : TABUA2, 0));
      for (const e of [-.7, .7]) t.push(box(.12, .05, W + .12, x + e, .35, z, FERRO, 4));
      for (let i = 0; i < 16; i++) t.push(bit(new THREE.SphereGeometry(1, 7, 3, 0, TAU, 0, Math.PI / 2), R() < .5 ? AREIA : AREIA2, 9, x + (R() - .5) * L * .9, .335, z + (R() - .5) * W * .7, R() * 6, 0, 0, .14 + R() * .3, .025 + R() * .05, .1 + R() * .2));
      t.push(...chain(V(x - L / 2 - .5, .02, z - .5), V(x - .5, .4, z + .05), .07, FERRO), ...chain(V(x - .5, .4, z + .05), V(x + .7, .4, z - .2), .07, FERRO), ...chain(V(x + .7, .4, z - .2), V(x + L / 2 + .6, .02, z + .45), .07, FERRO));
      this.fechado = this.add(t); }
    // arrombado: o buraco escuro, tábuas partidas em pé e jogadas, a corrente largada
    { const a = [box(L - .1, .02, W - .1, x, .015, z, '#1c120c', 2)];
      for (let i = 0; i < 12; i++) a.push(bit(new THREE.SphereGeometry(1, 7, 3, 0, TAU, 0, Math.PI / 2), AREIA2, 9, x + (R() - .5) * (L - .5), .02, z + (R() - .5) * (W - .35), R() * 6, 0, 0, .12 + R() * .22, .04 + R() * .08, .1 + R() * .15));
      for (const [px, py, pz, l, ry, rz, rx] of [[-.9, .34, -.55, 1.0, .1, .5, -.7], [.35, .2, -.6, 1.4, -.12, -.2, -1.0], [1.7, .06, .5, 1.6, .7, 0, 0], [-1.9, .06, .35, 1.1, -.9, .05, 0], [.2, .05, 1.25, 1.9, .25, 0, 0], [.95, .42, .5, .8, 1.3, .9, .2]]) {
        a.push(box(l, .08, .17, x + px, py, z + pz, R() < .5 ? TABUA : TABUA2, 0, ry, rz, rx));
        a.push(bit(new THREE.ConeGeometry(.08, .28, 3), TABUA, 0, x + px + Math.cos(ry) * Math.cos(rz) * (l / 2 + .1), py + Math.sin(rz) * (l / 2 + .1), z + pz - Math.sin(ry) * Math.cos(rz) * (l / 2 + .1), ry, 0, rz - Math.PI / 2, 1, 1, .4)); }
      // as tábuas da tampa que ele forçou: duas levantadas na dobra, outras fincadas na areia
      for (const [px, pz, l, ry, sobe] of [[-.55, -.42, 1.15, 0, 1.05], [.6, .42, 1.0, Math.PI, .75], [-1.55, .7, 1.1, -.5, 1.3], [1.6, -.65, .9, 2.4, 1.2]]) { const c = Math.cos(sobe) * l / 2; a.push(box(l, .09, .19, x + px + Math.cos(ry) * c, .2 + Math.sin(sobe) * l / 2, z + pz - Math.sin(ry) * c, TABUA, 0, ry, sobe), box(.05, .1, .2, x + px + Math.cos(ry) * c, .2 + Math.sin(sobe) * l / 2, z + pz - Math.sin(ry) * c, FERRO, 4, ry, sobe)); }
      a.push(...chain(V(x - 1.4, .08, z - .9), V(x + .1, .06, z - 1.15), .07, FERRO), ...chain(V(x + .1, .06, z - 1.15), V(x + 1.5, .06, z - .7), .07, FERRO));
      this.arrombado = this.add(a); this.arrombado.visible = false; }
  }
  /** o raio de sempre, e o caixote não se atravessa */
  clampIn(p, m = .7) { const r = Math.hypot(p.x, p.z), L = R0 - m; if (r > L) { p.x *= L / r; p.z *= L / r; } const dx = (p.x - COVA.x) / 1.6, dz = (p.z - COVA.z) / 1.0, q = Math.hypot(dx, dz); if (q < 1) { if (q < 1e-3) p.z = COVA.z - 1.0; else { p.x = COVA.x + dx / q * 1.6; p.z = COVA.z + dz / q * 1.0; } } return p; }
  fit(A) { this.clampIn(A.pos, .5); }
  entered(n) { this.shadowDirty = true; this.fechado.visible = n < 1; this.arrombado.visible = n >= 1; }
  abrir(instant) { this.setPhase(1, instant); }
  resetTower() { this.setPhase(0, true); }
}
