// C18, a rua para onde a luta segue: de paralelepípedo, entre sobrados de 1912 com telhado, lojas fechadas e lampiões. A
// porta do restaurante fica ao sul, acesa. Os civis são gente da cena: aqui não há ninguém.
//   g.arena.setPhase(0)   noite
//   g.arena.setPhase(1)   o amanhecer (o The One morre ao amanhecer)
//   g.arena.porta         a porta do restaurante, pelo lado da rua: V3
import { mergeGeometries, Room, LOOK, motes, sky, box, bit, cyl, ball, cone, turn, pools, prep, lights, halo, THREE, V, rng, clamp, TAU } from './comum.js';

const PEDRA = '#6a625c', CALCADA = '#76706a', MADEIRA = '#4a362c', FERRO = '#26242a', TELHA = '#3a3438';
const PAREDES = ['#7a5a4c', '#8a7a64', '#5e6664', '#6e5a52', '#857262', '#565a68'];
const W = 9, D = 17;

/** um telhadinho de beiral, para fora da parede */
const beiral = (x, y, w, f = .9) => [box(w, .12, f, x, y, f / 2 - .1, TELHA, 0, 0, 0, .28), box(w, .1, .12, x, y - .18, f - .14, MADEIRA, 0)];
/** um sobrado de frente para +z, encostado em z = 0. aceso: quantas janelas têm luz */
function sobrado(R, x, w, c, { porta = true, toldo = null } = {}) {
  const h = 6.2 + R() * 3.4, g = [box(w - .1, h, .8, x, h / 2, -.5, c, 2), box(w, .5, .2, x, .25, -.02, PEDRA, 0), box(w - .1, .22, .3, x, 3.35, -.02, MADEIRA, 0), ...beiral(x, 3.62, w - .3), ...beiral(x, h + .05, w + .1, 1.0), box(w, .3, .9, x, h + .25, -.45, TELHA, 0)];
  for (const e of [-1, 1]) g.push(box(.2, h, .14, x + e * (w / 2 - .16), h / 2, -.06, MADEIRA, 0));
  // a loja: porta de correr e vitrine de ripas, fechadas
  if (porta) { const px = x - w * .22; g.push(box(1.35, 2.5, .08, px, 1.25, -.08, '#2a201c', 0), box(1.5, .14, .14, px, 2.57, -.04, MADEIRA, 0)); for (let i = -2; i <= 2; i++) g.push(box(.05, 2.45, .05, px + i * .27, 1.24, -.02, MADEIRA, 0));
    const vx = x + w * .2, vw = w * .42; g.push(box(vw, 1.7, .06, vx, 1.55, -.08, '#22262e', 2), box(vw + .2, .14, .26, vx, .66, -.02, MADEIRA, 0), box(vw + .2, .12, .14, vx, 2.46, -.04, MADEIRA, 0)); for (let k = 0; k <= 8; k++) g.push(box(.05, 1.7, .05, vx - vw / 2 + k * vw / 8, 1.55, -.02, MADEIRA, 0)); }
  if (toldo) g.push(box(w * .5, .06, 1.1, x + w * .2, 2.85, .4, toldo, 2, 0, 0, .34));
  // as janelas de cima
  const n = Math.max(2, Math.floor(w / 1.9));
  for (let y = 4.75; y < h - .7; y += 2.1) for (let k = 0; k < n; k++) { const jx = x - w / 2 + (k + .5) * w / n, acesa = R() < .12; g.push(box(1.0, 1.25, .06, jx, y, -.08, acesa ? '#a87838' : '#1c2230', acesa ? 7 : 2), box(1.16, .1, .22, jx, y - .68, -.03, MADEIRA, 0), box(1.16, .1, .14, jx, y + .68, -.05, MADEIRA, 0)); for (const e of [-.5, 0, .5]) g.push(box(.06, 1.3, .06, jx + e, y, -.03, MADEIRA, 0)); g.push(box(1.0, .05, .05, jx, y + .1, -.03, MADEIRA, 0)); }
  return g;
}
/** um lampião de ferro na calçada */
const lampiao = (x, z) => [cyl(.2, .14, .4, x, 0, z, FERRO, 4, 8), cyl(.07, .055, 3.3, x, .4, z, FERRO, 4, 7), box(.6, .05, .05, x, 3.45, z, FERRO, 4), box(.3, .42, .3, x, 3.95, z, '#c89048', 7), cone(.3, .26, x, 4.17, z, FERRO, 4, 4), box(.36, .05, .36, x, 3.72, z, FERRO, 4)];
export const caixote = (x, z, s, ry = 0) => turn([box(s, s, s, 0, s / 2, 0, '#5c4632', 0), box(s + .04, .07, s + .04, 0, s * .18, 0, MADEIRA, 0), box(s + .04, .07, s + .04, 0, s * .82, 0, MADEIRA, 0)], x, z, ry);
/** a carroça de mão parada */
export const carroca = () => { const g = [box(1.3, .12, 2.2, 0, .75, 0, '#5a4432', 0)]; for (const e of [-1, 1]) { g.push(box(.08, .45, 2.2, e * .62, 1.0, 0, MADEIRA, 0), bit(new THREE.TorusGeometry(.55, .06, 5, 18), MADEIRA, 0, e * .78, .6, -.2, Math.PI / 2)); for (let i = 0; i < 4; i++) g.push(box(.06, 1.05, .06, e * .78, .6, -.2, MADEIRA, 0, 0, 0, i * Math.PI / 4)); g.push(box(.08, .08, 1.3, e * .5, .66, 1.7, MADEIRA, 0, 0, 0, .28)); } return g; };

export class RuaRestaurante extends Room {
  get looks() { return [LOOK([.80, .82, .98], [.32, .36, .54], [.17, .19, .34], [1.35, 1.0, .65], [.085, .10, .17]), LOOK([1.18, .88, .66], [.46, .40, .54], [.24, .21, .36], [1.5, 1.05, .7], [.42, .30, .30])]; }
  get dust() { return '#8a8078'; }
  get size() { return { x: W, z: D, h: 30 }; }
  /** as calçadas com lampiões e caixotes ficam de fora */
  clampIn(p, m = .7) { super.clampIn(p, m); p.x = clamp(p.x, -6.9, 6.9); return p; }
  build(scene) {
    const mat = this.begin(scene, 12); this.camR = 16; this.far = 34; const add = this.add, R = rng(451);
    // os dois céus, um por cima do outro: o da noite some quando amanhece
    this.ceus = [sky(scene, { top: [.015, .022, .05], low: [.07, .09, .16], cloud: [.10, .12, .19], shade: [.02, .028, .055], cover: .5, stars: .5 }),
      sky(scene, { top: [.16, .22, .42], low: [.92, .50, .32], cloud: [1.0, .62, .48], shade: [.32, .24, .38], cover: .55 })];
    this.ceus[1].visible = false;
    this.porta = V(0, 0, D - .8);
    // o calçamento: fiadas de pedras arredondadas, a calçada dos lados e a sarjeta
    { const g = [prep(new THREE.PlaneGeometry(60, 70).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.03, 0), '#35322f', 2)];
      for (let z = -D - 6, k = 0; z < D + 1; z += .52, k++) for (let x = -6.6 + (k % 2) * .28; x < 6.6; x += .56) g.push(box(.52, .03, .48, x + (R() - .5) * .03, -.016 + R() * .004, z, ['#55504c', '#5c5651', '#4e4a47'][R() * 3 | 0], 2));
      for (const e of [-1, 1]) { for (let z = -D - 6; z < D + 1; z += 1.5) g.push(box(2.2, .06, 1.46, e * 7.95, -.001, z + .75, CALCADA, 2)); g.push(box(.3, .08, D * 2 + 8, e * 6.75, -.002, -3, PEDRA, 2)); }
      add(g, false); }
    // os dois lados e as duas pontas da rua
    const toldos = ['#6a2e30', null, '#2e4254', null, null];
    this.walls((i, w) => {
      const g = [];
      if (i === 1) { // o sul: o restaurante no meio, com a porta acesa e a placa sem letras
        g.push(...sobrado(R, -6.2, 5.6, PAREDES[0], {}), ...sobrado(R, 6.2, 5.6, PAREDES[2], {}));
        g.push(box(6.8, 8, .8, 0, 4, -.5, '#8a745a', 2), box(6.8, .5, .2, 0, .25, -.02, PEDRA, 0), ...beiral(0, 3.75, 6.6, 1.3), ...beiral(0, 8.05, 7, 1.0));
        g.push(box(2.0, 2.9, .06, 0, 1.45, -.09, '#c88a40', 7), box(2.3, .16, .2, 0, 3.0, -.02, MADEIRA, 0)); for (const e of [-1, 1]) g.push(box(.16, 3.0, .2, e * 1.08, 1.5, -.02, MADEIRA, 0), box(.55, 2.85, .1, e * .72, 1.43, .02, MADEIRA, 0), box(1.3, 1.15, .06, e * 2.35, 1.75, -.08, '#b07a38', 7), box(1.5, .12, .2, e * 2.35, 1.12, -.02, MADEIRA, 0), box(1.5, .12, .2, e * 2.35, 2.4, -.02, MADEIRA, 0), box(.06, 1.2, .05, e * 2.35, 1.75, -.02, MADEIRA, 0), box(.06, 1.2, .05, e * 2.35 - .4, 1.75, -.02, MADEIRA, 0), box(.06, 1.2, .05, e * 2.35 + .4, 1.75, -.02, MADEIRA, 0));
        // as tiras de pano na porta e duas lanternas de papel
        for (let k = -3; k <= 3; k++) g.push(box(.28, .55, .03, k * .3, 2.66, .1, '#2c3450', 2));
        for (const e of [-1, 1]) g.push(ball(.26, e * 1.65, 2.75, .45, '#c8602c', 7, 10, 1, 1.3, 1), cyl(.14, .14, .07, e * 1.65, 3.05, .45, FERRO, 4, 8), cyl(.14, .14, .07, e * 1.65, 2.36, .45, FERRO, 4, 8), box(.02, .5, .02, e * 1.65, 3.35, .45, FERRO, 4));
        g.push(box(3.2, .7, .1, 0, 4.45, .0, MADEIRA, 0), box(3.0, .52, .06, 0, 4.45, .07, '#8a6a44', 0));
        for (const x of [-2, 0, 2]) g.push(box(1.0, 1.3, .06, x, 6.2, -.08, '#1c2230', 2), box(1.16, .1, .22, x, 5.5, -.03, MADEIRA, 0), box(.06, 1.3, .06, x, 6.2, -.03, MADEIRA, 0));
      } else {
        let x = -w / 2 - .5, k = i; while (x < w / 2) { const lw = 4.6 + R() * 2.2; g.push(...sobrado(R, x + lw / 2, lw, PAREDES[k % PAREDES.length], { toldo: toldos[k % toldos.length] })); x += lw; k++; }
      }
      return [g, []];
    });
    // o que está encostado nas calçadas
    { const g = [];
      for (const [x, z] of [[-7.4, -10], [7.4, -3], [-7.4, 5], [7.4, 11]]) g.push(...lampiao(x, z));
      for (const [x, z, s, ry] of [[-8.2, -5, .8, .3], [-8.1, -4.1, .6, -.4], [8.3, -12, .9, .1], [8.2, 5.6, .7, .8], [-8.3, 12.5, .75, .2]]) g.push(...caixote(x, z, s, ry));
      for (const [x, z] of [[8.3, -10.8], [-8.3, 1.2]]) g.push(cyl(.4, .46, .9, x, 0, z, MADEIRA, 0, 10), cyl(.47, .47, .06, x, .2, z, FERRO, 4, 10), cyl(.43, .43, .06, x, .72, z, FERRO, 4, 10));
      g.push(...turn(carroca(), -8.0, -13.5, .12), ...turn(carroca(), 8.1, .8, Math.PI - .2));
      this.ring(g, 16); }
    // a cidade além: telhados e torres baixas em silhueta, sem torre do sino (ela é outro cenário)
    { const g = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + R() * .06, d = 34 + R() * 16, h = 7 + R() * 9, lw = 5 + R() * 6, x = Math.sin(a) * d, z = Math.cos(a) * d * 1.2; if (Math.abs(x) < 12 && Math.abs(z) < 22) continue; g.push(box(lw, h, lw * .7, x, h / 2, z, '#262a38', 2, a), bit(new THREE.ConeGeometry(lw * .82, 1.8 + R(), 4), '#1c1f2a', 0, x, h + .9, z, a + Math.PI / 4)); } add(g, false); }
    this.luzes = pools([[-7.4, -10, 3.2, [.08, .045, .013]], [7.4, -3, 3.2, [.08, .045, .013]], [-7.4, 5, 3.2, [.08, .045, .013]], [7.4, 11, 3.2, [.08, .045, .013]], [0, D - 2, 3.6, [.09, .048, .014]]]); scene.add(this.luzes);
    motes(scene, { n: 160, box: [22, 7, 34], color: '#c8b8a8', size: .018, vel: [.25, -.02, .05], sway: .5, alpha: .35 });
    this.movers.push(() => { const dia = clamp(this.k); this.ceus[1].visible = dia > .5; this.ceus[0].visible = dia <= .5; this.luzes.material.uniforms.k.value = 1 - dia * .8; const L = lights.pool[3]; L.life = L.max = 1; L.r = 10; L.pos.set(0, 2.6, D - 2); L.col.setRGB(.55, .30, .10).multiplyScalar(1 - dia * .6); });
  }
}
