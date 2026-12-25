// C18, o restaurante quase vazio: um salão baixo de reboco com arcos, lambris de madeira, mesas com velas pelos cantos, o
// balcão com a prateleira de garrafas ao norte, barris, uma roda de ferro pendurada e a porta da rua ao sul. O meio fica
// livre para a luta. As seis pessoas da cena são personagens: aqui só estão os lugares.
//   g.arena.lugares     onde as seis se sentam: [{ pos: V3, yaw }] (as quatro primeiras numa mesa só, as de manto)
//   g.arena.porta       o lado de dentro da porta da rua: V3
import { mergeGeometries, Room, LOOK, motes, darkSky, box, bit, cyl, ball, cone, turn, tube, pools, prep, lights, halo, THREE, V, rng, TAU } from './comum.js';

const REBOCO = '#8a745a', MADEIRA = '#54392a', MADEIRA2 = '#452f24', TABUA = '#5a4434', PEDRA = '#5c524a', FERRO = '#2c282a', CERA = '#d8c8a0', CHAMA = '#ffb85a';
const W = 10, D = 9, H = 5.4;

/** uma vela num pires; a chama é luz */
const vela = (x, y, z) => [cyl(.11, .13, .03, x, y, z, FERRO, 4, 8), cyl(.032, .032, .2, x, y + .02, z, CERA, 2, 6), bit(new THREE.ConeGeometry(.028, .1, 5), CHAMA, 7, x, y + .28, z)];
/** uma mesa comprida ao longo de x, com pratos, copos e uma vela. Pés em 0 */
function mesa(R, w = 2.0, d = 1.05) {
  const g = [box(w, .1, d, 0, .82, 0, TABUA, 0), box(w - .3, .09, .09, 0, .3, 0, MADEIRA2, 0), ...vela((R() - .5) * .4, .87, (R() - .5) * .2)];
  for (const e of [-1, 1]) g.push(box(.12, .78, d - .25, e * (w / 2 - .2), .39, 0, MADEIRA, 0));
  for (let i = 0; i < 3; i++) if (R() < .6) { const x = (R() - .5) * (w - .5), z = (R() - .5) * (d - .4); g.push(cyl(.06, .075, .17, x, .87, z, R() < .5 ? '#6a6660' : '#5a4030', R() < .5 ? 4 : 0, 8)); }
  return g;
}
const banco = w => [box(w, .09, .38, 0, .5, 0, MADEIRA, 0), box(.1, .46, .3, -w / 2 + .2, .23, 0, MADEIRA2, 0), box(.1, .46, .3, w / 2 - .2, .23, 0, MADEIRA2, 0)];
const cadeira = () => { const g = [box(.5, .07, .5, 0, .5, 0, MADEIRA, 0), box(.5, .18, .06, 0, 1.02, -.22, MADEIRA, 0)]; for (const x of [-.21, .21]) g.push(box(.06, .5, .06, x, .25, .21, MADEIRA2, 0), box(.06, 1.1, .06, x, .55, -.22, MADEIRA2, 0)); return g; };
const barril = (x, y, z, s = 1) => { const g = [cyl(.42 * s, .5 * s, .55 * s, x, y, z, MADEIRA, 0, 12), cyl(.5 * s, .42 * s, .55 * s, x, y + .55 * s, z, MADEIRA, 0, 12), cyl(.38 * s, .38 * s, .02, x, y + 1.1 * s, z, MADEIRA2, 0, 12)]; for (const [h, r] of [[.1, .445], [.55, .505], [.98, .445]]) g.push(cyl(r * s, r * s, .06, x, y + h * s - .03, z, FERRO, 4, 12)); return g; };

export class Restaurante extends Room {
  get looks() { return [LOOK([1.05, .86, .64], [.46, .36, .38], [.26, .19, .22], [1.35, .95, .55], [.12, .085, .07])]; }
  get dust() { return '#9a8268'; }
  get size() { return { x: W, z: D, h: H }; }
  get blocks() { return [[0, -7.6, 3.6, .65], [-8.1, -1.6, 1.1, 1.2], [-8.1, 3.6, 1.1, 1.2], [8.1, 3.6, 1.1, 1.2], [8.2, -2.2, .65, 1.2], [-7.8, -6.8, 1.2, 1.1], [6.2, 7.6, 1.2, 1.1], [-6.2, 7.6, 1.2, 1.1], [8.7, -7.8, 1.0, 1.0]]; }
  build(scene) {
    const mat = this.begin(scene, 10); this.camR = 11; const add = this.add, R = rng(441);
    darkSky(scene, '#0c0807');
    this.porta = V(0, 0, D - .8);
    // o piso de tábuas largas, calmo
    { const g = [prep(new THREE.PlaneGeometry(W * 2 + 2, D * 2 + 2).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.012, 0), '#2e2119', 0)];
      for (let x = -W; x < W - .01; x += .8) { let z = -D - R() * 2; while (z < D) { const l = 2.4 + R() * 2.6, a = Math.max(z, -D), b = Math.min(z + l, D); if (b > a) g.push(box(.77, .02, b - a - .025, x + .4, -.008, (a + b) / 2, ['#4e3a2c', '#54402f', '#48352a'][R() * 3 | 0], 0)); z += l; } }
      add(g, false); }
    // as paredes: lambri, reboco, pilastras e arcos cegos; cada lado com o que é seu
    this.walls((i, w) => {
      const g = [box(w, H, .4, 0, H / 2, -.2, REBOCO, 2)], lit = [];
      for (let x = -w / 2 + .3; x < w / 2 - .2; x += .55) g.push(box(.5, 1.25, .07, x, .66, .03, x * 7 % 2 > 0 ? MADEIRA : MADEIRA2, 0));
      g.push(box(w, .12, .16, 0, 1.34, .07, TABUA, 0), box(w, .2, .2, 0, .1, .09, MADEIRA2, 0), box(w, .26, .5, 0, H - .13, .2, MADEIRA2, 0));
      const n = Math.round(w / 5);
      for (let k = 0; k <= n; k++) { const x = -w / 2 + k * w / n; if (!i && Math.abs(x) < 3.8) continue; g.push(box(.5, 3.0, .4, x, 1.5, .18, PEDRA, 0), box(.66, .2, .52, x, 3.06, .2, PEDRA, 0)); }
      for (let k = 0; k < n; k++) { const x = -w / 2 + (k + .5) * w / n, rx = w / n / 2 - .25, a = new THREE.TorusGeometry(rx, .17, 6, 18, Math.PI).scale(1, 1.75 / rx, 1); g.push(bit(a, PEDRA, 0, x, 3.12, .06));
        // um candeeiro na parede, entre as pilastras
        if (i && (i > 1 || k !== n >> 1) || !i && Math.abs(x) > 4) { g.push(box(.08, .08, .3, x, 2.42, .16, FERRO, 4), cyl(.09, .14, .06, x, 2.4, .32, FERRO, 4, 8), ...vela(x, 2.45, .32)); lit.push([x, 2.75, .34]); }
      }
      if (i === 1) { // a porta da rua, com o vidro da noite
        g.push(box(1.9, 2.9, .12, 0, 1.45, .06, MADEIRA2, 0), box(1.6, 2.7, .1, 0, 1.37, .12, MADEIRA, 0), box(1.0, .95, .06, 0, 2.0, .17, '#1e2a40', 7), box(.06, .95, .05, 0, 2.0, .21, MADEIRA2, 0), box(1.0, .06, .05, 0, 2.0, .21, MADEIRA2, 0), ball(.07, .55, 1.3, .22, '#8a7448', 4, 8), box(2.3, .18, .3, 0, 3.0, .12, PEDRA, 0));
      }
      if (i > 1) for (const x of [-w / 4 + .4, w / 4 - .4]) { g.push(box(1.5, 1.3, .1, x, 2.15, .05, MADEIRA2, 0), box(1.3, 1.1, .08, x, 2.15, .09, '#18203a', 7)); for (const e of [-.33, .33]) g.push(box(.06, 1.1, .05, x + e, 2.15, .14, MADEIRA2, 0)); g.push(box(1.3, .06, .05, x, 2.15, .14, MADEIRA2, 0), box(1.7, .1, .26, x, 1.48, .1, TABUA, 0)); }
      const glow = lit.map(([x, y, z]) => prep(new THREE.SphereGeometry(.05, 6, 4).toNonIndexed().translate(x, y, z), CHAMA, 7));
      return [g, glow];
    });
    // as vigas e o teto
    { const g = [prep(new THREE.PlaneGeometry(W * 2 + .6, D * 2 + .6).toNonIndexed().rotateX(Math.PI / 2).translate(0, H, 0), '#4a3a2c', 0)];
      for (let z = -D + 2.2; z < D; z += 3.4) g.push(box(W * 2, .24, .32, 0, H - .13, z, MADEIRA2, 0)); for (const x of [-4.4, 4.4]) g.push(box(.3, .2, D * 2, x, H - .1, 0, MADEIRA2, 0));
      this.lid = add(g, false); }
    // o balcão e a prateleira, ao norte
    { const g = [box(7, 1.08, .9, 0, .54, -7.6, MADEIRA, 0), box(7.3, .14, 1.15, 0, 1.15, -7.55, TABUA, 0), box(7.1, .14, .2, 0, .2, -7.1, FERRO, 4)];
      for (let x = -3; x <= 3; x += 1.2) g.push(box(.9, .72, .06, x, .62, -7.12, MADEIRA2, 0));
      g.push(box(7.4, 2.9, .18, 0, 2.3, -D + .12, MADEIRA2, 0));
      for (const y of [1.55, 2.35, 3.15]) { g.push(box(7.2, .08, .42, 0, y, -D + .38, TABUA, 0)); let x = -3.4; while (x < 3.4) { const c = ['#2e4634', '#4a2a22', '#6a5430', '#26303e', '#7a6a52'][R() * 5 | 0], h = .26 + R() * .26, r = .065 + R() * .05; if (R() < .82) g.push(cyl(r, r, h * .68, x, y + .04, -D + .38, c, R() < .6 ? 4 : 2, 7), cyl(r * .36, r * .34, h * .32, x, y + .04 + h * .68, -D + .38, c, 4, 6)); x += r * 2 + .08 + R() * .1; } }
      for (const x of [-3.7, 3.7]) g.push(box(.2, 3.1, .55, x, 2.3, -D + .4, TABUA, 0));
      g.push(...vela(-2.6, 1.22, -7.5), ...vela(2.2, 1.22, -7.6), ...barril(-1.0, 1.22, -7.6, .36), cyl(.07, .09, .2, .5, 1.22, -7.4, '#6a6660', 4, 8), cyl(.07, .09, .2, .9, 1.22, -7.55, '#6a6660', 4, 8));
      add(g); }
    // as mesas nos cantos e junto das paredes: a dos quatro de manto a oeste, duas pessoas a leste
    this.lugares = [];
    { const g = [], por = (lista, x, z, ry = 0) => g.push(...turn(lista, x, z, ry));
      const banc = (x, z, ry) => { por(mesa(R, 2.3), x, z, ry); for (const e of [-1, 1]) por(banco(2.0), x + Math.sin(ry) * e * .85, z + Math.cos(ry) * e * .85, ry); };
      banc(-8.1, -1.6, Math.PI / 2); banc(-8.1, 3.6, Math.PI / 2); banc(8.1, 3.6, Math.PI / 2); banc(-7.8, -6.8, 0); banc(6.2, 7.6, 0); banc(-6.2, 7.6, 0);
      for (const [x, z] of [[-8.95, -2.15], [-8.95, -1.05], [-7.25, -2.15], [-7.25, -1.05]]) this.lugares.push({ pos: V(x, 0, z), yaw: x < -8.1 ? Math.PI / 2 : -Math.PI / 2 });
      for (const e of [-1, 1]) { por(mesa(R, 1.1, 1.0), 8.2, -2.2 + 0, 0); break; }
      for (const e of [-1, 1]) { por(cadeira(), 8.2, -2.2 + e * .9, e > 0 ? Math.PI : 0); this.lugares.push({ pos: V(8.2, 0, -2.2 + e * .9), yaw: e > 0 ? Math.PI : 0 }); }
      for (const [x, z, s] of [[9.2, -8.2, 1], [8.1, -8.4, .9], [9.1, -7.0, .85], [-5.2, -8.4, .9], [9.3, 8.3, 1]]) g.push(...barril(x, 0, z, s));
      g.push(...barril(9.0, .99, -8.1, .7));
      // réstias penduradas nas vigas, perto das paredes
      for (const [x, z] of [[-8.6, -4.4], [8.7, -4.8], [-8.8, 1.2], [8.8, 1.0], [-4, -8.3], [4, -8.3]]) { g.push(cyl(.012, .012, .9, x, H - 1.1, z, '#6a5a40', 2, 5)); for (let i = 0; i < 9; i++) g.push(ball(.07, x + (R() - .5) * .14, H - 1.15 - i * .07, z + (R() - .5) * .14, R() < .5 ? '#8a5a34' : '#9a8a62', 2, 6)); }
      this.ring(g, 16); }
    // a roda de ferro com velas, alta, no meio
    { const g = [bit(new THREE.TorusGeometry(1.5, .06, 6, 28), FERRO, 4, 0, 4.2, 0, 0, Math.PI / 2)];
      for (let i = 0; i < 4; i++) g.push(box(3.0, .05, .07, 0, 4.2, 0, MADEIRA2, 0, i * Math.PI / 4));
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(...vela(Math.sin(a) * 1.5, 4.24, Math.cos(a) * 1.5)); }
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.push(tube([V(Math.sin(a) * 1.45, 4.22, Math.cos(a) * 1.45), V(Math.sin(a) * .7, 4.8, Math.cos(a) * .7), V(0, H - .1, 0)], () => .018, FERRO, 4, 8, 4)); }
      add(g, false); }
    // as poças de luz das velas no chão, discretas
    scene.add(pools([[-8.1, -1.6, 2.0, [.05, .027, .008]], [-8.1, 3.6, 2.0, [.05, .027, .008]], [8.1, 3.6, 2.0, [.05, .027, .008]], [8.2, -2.2, 1.6, [.05, .027, .008]], [0, -6.4, 3.0, [.045, .024, .007]]]));
    motes(scene, { n: 110, box: [18, 5, 16], color: '#e8b878', size: .016, vel: [.03, .04, .02], sway: .4, alpha: .35 });
    this.movers.push(() => { const L = lights.pool[3], t = this.t; L.life = L.max = 1; L.r = 13; L.pos.set(0, 3.9, 0); L.col.setRGB(.62, .36, .13).multiplyScalar(.9 + .06 * Math.sin(t * 9) * Math.sin(t * 5.3)); });
  }
}
