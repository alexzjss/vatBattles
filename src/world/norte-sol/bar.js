// O bar de Oren Winchester e Barone (1.2): porão de pedra à luz de velas, abóbada baixa, mesas e bancos com peles, o balcão ao norte,
// a porta de ferro ao sul e, atrás da estante a oeste, a passagem para a academia. passagem(on, instant) afasta a estante.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, cyl, ball, cone, bar, turn, pools, M4 } from '../kit.js';
import { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
import { flames, candle, inward } from './comum.js'; import { prep as prep0, G, lights } from '../../render/cel.js'; import { V, rng, damp, TAU } from '../../core/math.js';

const WR = 10.8, H = 3.6, ROCK = ['#8a6e56', '#7a6050', '#94785c'], WOOD = '#4a3126', WOOD2 = '#5e3f2c', IRON = '#1c1a1e', FUR = ['#8a7058', '#6e5844', '#a08a6e'], BOTTLE = ['#2e4a30', '#4a2a14', '#30384a', '#5a3a1a'];
/** ângulos a partir do norte, no sentido do leste */
const at = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d, -a];

/** mesa redonda baixa com velas e canecas */
const table = (L, R) => { const g = [cyl(.62, .62, .08, 0, .7, 0, WOOD2, 2, 14), cyl(.12, .09, .7, 0, 0, 0, WOOD, 2, 8), cyl(.36, .36, .06, 0, 0, 0, WOOD, 2, 10)]; for (let i = 0; i < 3; i++) g.push(candle(L.list, ...L.at(-.2 + i * .2, .78, (R() - .5) * .3), .1 + R() * .16)); for (let i = 0; i < 2; i++) { const x = (i ? .34 : -.38), z = .18 - i * .3; g.push(cyl(.07, .07, .16, x, .78, z, '#6a5a4a', 4, 9), bit(new THREE.TorusGeometry(.05, .014, 5, 10), '#6a5a4a', 4, x + .09, .86, z)); } return g; };
/** banco comprido com uma pele por cima */
const bench = R => { const g = [box(1.7, .1, .55, 0, .42, 0, WOOD2, 2), box(.12, .42, .5, -.72, .21, 0, WOOD, 2), box(.12, .42, .5, .72, .21, 0, WOOD, 2)], c = FUR[R() * 3 | 0]; g.push(box(1.35, .07, .62, (R() - .5) * .2, .5, 0, c, 5, (R() - .5) * .1), box(1.2, .28, .05, 0, .36, .32, c, 5, 0, (R() - .5) * .08)); for (let i = 0; i < 16; i++) g.push(cone(.07, .14, -.66 + i * .088, .12 + R() * .06, .33, c, 5, 4)); return g; };
const barrel = (r = .45, h = 1.0) => [cyl(r * .86, r, h / 2, 0, 0, 0, WOOD2, 2, 14), cyl(r, r * .86, h / 2, 0, h / 2, 0, WOOD2, 2, 14), ...[.12, .5, .88].map(k => cyl(r * (k === .5 ? 1.02 : .95), r * (k === .5 ? 1.02 : .95), .06, 0, h * k - .03, 0, IRON, 4, 14))];
/** estante de garrafas de frente para +z */
function shelves(R, w) { const g = [box(w, 2.7, .12, 0, 1.35, -.2, WOOD, 2), box(.12, 2.7, .45, -w / 2, 1.35, 0, WOOD2, 2), box(.12, 2.7, .45, w / 2, 1.35, 0, WOOD2, 2)]; for (const y of [.6, 1.25, 1.9, 2.55]) { g.push(box(w, .07, .45, 0, y, 0, WOOD2, 2)); if (y > 2.4) continue; for (let x = -w / 2 + .2; x < w / 2 - .15; x += .19) if (R() < .72) { const h = .22 + R() * .16, c = BOTTLE[R() * 4 | 0]; g.push(cyl(.06, .06, h, x, y + .04, .05, c, 4, 7), cyl(.022, .022, .09, x, y + .04 + h, .05, c, 4, 6)); } } return g; }

export class CandleBar extends Stage {
  get looks() { return [LOOK([1.12, .86, .60], [.54, .36, .32], [.30, .18, .18], [1.45, .92, .5], [.13, .08, .06])]; }
  get dust() { return '#8a7058'; }
  build(scene) {
    this.begin(scene, 7.6); this.camR = 9.4; this.far = 10; const add = this.add, R = rng(207), list = [];
    // o chão de lajes e o tapete gasto
    { const g = [prep0(floor(WR + .6, 0), '#5c4a3e', 2)]; for (let x = -WR; x < WR; x += 1.15) for (let z = -WR; z < WR; z += 1.15) { if (Math.hypot(x, z) > WR) continue; g.push(box(1.08, .03, 1.08, x + (R() - .5) * .04, -.008 + R() * .006, z + (R() - .5) * .04, ['#6a5648', '#5e4c40', '#725e4e'][R() * 3 | 0], 0, (R() - .5) * .03)); } add(g, false); }
    // as paredes de pedra bruta e a abóbada
    { const g = [], n = 34; for (let i = 0; i < n; i++) { const a = i / n * TAU, [x, z, ry] = at(a, WR + .45); g.push(box(TAU * WR / n + .25, H + .4, .8, x, H / 2, z, ROCK[i % 3], 1, ry)); for (let k = 0; k < 9; k++) { const [px, pz] = at(a + (R() - .5) * .16, WR + .02 + R() * .12); g.push(bit(new THREE.IcosahedronGeometry(.18 + R() * .26, 0), ROCK[R() * 3 | 0], 1, px + px / (WR + .1) * .14, .15 + R() * H, pz + pz / (WR + .1) * .14, -a, 0, R() * 6, 1, .75, .45)); } }
      this.add(g, false); }
    { const dome = new THREE.SphereGeometry(WR + .3, 40, 12, 0, TAU, 0, Math.PI / 2).scale(1, 2.7 / (WR + .3), 1).translate(0, H - .1, 0); add([inward(dome, '#6c5442', 1)], false);
      const g = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; const P = k => { const b = k * Math.PI / 2, d = Math.cos(b) * (WR + .1), [x, z] = at(a, d); return V(x, H - .2 + Math.sin(b) * 2.7, z); }; for (let k = 0; k < 8; k++) g.push(bar(P(k / 8), P((k + 1) / 8), .16, .16, '#4e3c30', 1, 6)); const [x, z] = at(a, WR - .1); g.push(cyl(.26, .2, H - .1, x, 0, z, '#5a4638', 1, 8)); } add(g, false); }
    // o balcão ao norte, com as garrafas, os barris e os canecos
    { const g = [box(5.4, 1.05, .7, 0, .52, -8.9, WOOD, 2), box(5.7, .1, .95, 0, 1.1, -8.85, WOOD2, 2)]; for (let x = -2.4; x <= 2.41; x += .8) g.push(box(.62, .72, .05, x, .55, -8.52, WOOD2, 2));
      for (const x of [-1.9, 1.9]) g.push(...turn(shelves(R, 1.7), x, -10.25)); g.push(...turn(shelves(R, 1.7), 0, -10.3)); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) g.push(...turn(barrel(), s * (3.6 + i * .2), -9 + i * 1.0));
      for (let i = 0; i < 7; i++) g.push(cyl(.075, .075, .17, -2.3 + i * .36 + R() * .1, 1.15, -8.75 + (R() - .5) * .3, '#6a5a4a', 4, 9)); for (const x of [-2.5, -.9, 2.3]) g.push(candle(list, x, 1.15, -8.8, .24)); add(g); }
    // mesas, bancos e barris em volta
    { const g = []; for (const a of [.82, 1.25, 2.02, 2.5, -2.45, -2.0, -.85]) { const [x, z, ry] = at(a, 9.05), L = { list, at: (dx, y, dz) => [x + dx, y, z + dz] }; const t = table({ list: [], at: (dx, y, dz) => [dx, y, dz] }, R); g.push(...turn(t, x, z, ry)); for (let i = 0; i < 3; i++) list.push([x + (-.2 + i * .2) * Math.cos(ry), 1.02 + i % 2 * .06, z - (-.2 + i * .2) * Math.sin(ry), .42]); const [bx, bz] = at(a, 10.05); g.push(...turn(bench(R), bx, bz, ry)); if (R() < .5) { const [cx, cz] = at(a + .16, 9.9); g.push(...turn(barrel(.34, .8), cx, cz)); } }
      add(g); }
    // a porta de ferro, por dentro, ao sul
    { const g = [box(2.3, 2.9, .3, 0, 1.45, 10.55, '#4e3c30', 1), box(1.6, 2.55, .12, 0, 1.28, 10.36, IRON, 4)]; for (const y of [.4, 1.3, 2.2]) { g.push(box(1.52, .12, .05, 0, y, 10.28, '#2a282e', 4)); for (let i = 0; i < 7; i++) g.push(ball(.028, -.62 + i * .207, y, 10.25, '#5a5660', 4, 6)); } g.push(box(.52, .17, .04, 0, 1.82, 10.28, '#08080a', 2), box(.56, .03, .06, 0, 1.92, 10.27, '#4a4652', 4), box(.56, .03, .06, 0, 1.72, 10.27, '#4a4652', 4)); for (const s of [-1, 1]) g.push(box(.14, .06, .14, s * 1.35, 1.9, 10.3, IRON, 4), candle(list, s * 1.35, 1.93, 10.28, .2)); add(g); }
    // a oeste, o vão para a academia e a estante que o esconde
    { const [x, z, ry] = at(-Math.PI / 2, 10.35); add(turn([box(2.2, 2.75, .1, 0, 1.37, -.1, '#0a0708', 2), box(1.5, 2.2, .02, .1, 1.1, -.04, '#2a1a0c', 7), box(.3, 2.9, .4, -1.2, 1.45, 0, '#4e3c30', 1), box(.3, 2.9, .4, 1.2, 1.45, 0, '#4e3c30', 1), box(2.7, .3, .45, 0, 2.95, 0, '#4e3c30', 1)], x, z, ry), false);
      const m = this.shelf = new THREE.Mesh(mergeGeometries(turn(shelves(rng(9), 2.2), x + .32, z, ry)), this.mat); m.layers.enable(1); scene.add(m); this.shelfAlong = V(0, 0, -1); }
    // os lustres de ferro com velas
    { const g = []; for (const [x, z] of [[-4.0, -3.0], [4.0, -3.0], [0, 4.6]]) { const y = 4.0; g.push(bit(new THREE.TorusGeometry(.85, .045, 6, 24).rotateX(Math.PI / 2), IRON, 4, x, y, z), bit(new THREE.TorusGeometry(.45, .035, 6, 18).rotateX(Math.PI / 2), IRON, 4, x, y + .45, z)); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.push(bar(V(x + Math.sin(a) * .85, y, z + Math.cos(a) * .85), V(x, y + 1.0, z), .018, .018, IRON, 4, 5)); } g.push(bar(V(x, y + 1.0, z), V(x, 6.4, z), .022, .022, IRON, 4, 5)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(candle(list, x + Math.sin(a) * .85, y + .03, z + Math.cos(a) * .85, .16, .03)); } } add(g, false); }
    // velas soltas e feixes de ervas nas paredes
    { const g = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .11, [x, z, ry] = at(a, WR - .22); if (Math.abs(Math.abs(a) - 0) < .5 || Math.abs(a - Math.PI) < .3 || Math.abs(a - 1.5 * Math.PI) < .3) continue; g.push(box(.3, .07, .24, x, 1.9, z, WOOD, 2, ry), candle(list, x, 1.93, z, .16 + R() * .14)); const [hx, hz] = at(a + .2, WR - .15); for (let k = 0; k < 4; k++) g.push(cone(.09, .5, hx + (R() - .5) * .25, 2.55, hz + (R() - .5) * .25, k % 2 ? '#4a5434' : '#6a5a34', 5, 5)); } add(g, false); }
    { const g = []; for (const a of [.45, 1.0, 1.85, 2.3, -2.25, -1.1, -.45]) { const [x, z, ry] = at(a, WR - .3); g.push(...turn([box(1.5, .07, .34, 0, 2.3, 0, WOOD2, 2), box(.07, .22, .26, -.6, 2.15, -.03, WOOD, 2), box(.07, .22, .26, .6, 2.15, -.03, WOOD, 2), ...[-.55, -.3, -.02, .24, .5].flatMap((bx, i) => i % 2 ? [cyl(.13, .1, .2, bx, 2.34, 0, '#8a5c3a', 4, 10)] : [cyl(.07, .07, .26, bx, 2.34, 0, BOTTLE[i % 4], 4, 7), cyl(.025, .025, .1, bx, 2.6, 0, BOTTLE[i % 4], 4, 6)])], x, z, ry)); const [fx, fz] = at(a + .12, WR - .25); g.push(box(.9, 1.1, .05, fx, 1.5, fz, FUR[1], 5, ry - .12)); } add(g, false); }
    this.flame = flames(scene, list);
    this.pool = add(pools([[0, -8.0, 3.8, [.24, .14, .05]], [-4.0, -3.0, 3.4, [.14, .085, .035]], [4.0, -3.0, 3.4, [.14, .085, .035]], [0, 4.6, 3.6, [.14, .085, .035]], ...[.82, 1.25, 2.02, 2.5, -2.45, -2.0, -.85].map(a => { const [x, z] = at(a, 9.05); return [x, z, 1.9, [.26, .14, .045]]; })]), false);
    darkSky(scene, '#090605'); this.dustU = motes(scene, { n: 70, box: [18, 4, 18], color: '#e8b070', size: .025, vel: [.05, .03, 0], alpha: .3 });
    this.vao = this.vaoTo = 0; this.movers.push(dt => this.live_(dt)); this.live_(0);
  }
  /** afasta a estante e mostra o vão para a academia */
  passagem(on = true, instant = false) { this.vaoTo = on ? 1 : 0; if (instant) { this.vao = this.vaoTo; this.live_(0); } }
  resetTower() { super.resetTower(); this.passagem(false, true); }
  live_(dt) {
    const k = this.vao = damp(this.vao, this.vaoTo, 2.4, dt); this.shelf.position.set(.28 * Math.min(1, k * 4), 0, -2.3 * k);
    G.uFog.value.set(14, 44, .8);
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 14; L.pos.set(0, 3.2, -1); L.col.setRGB(.66, .38, .16).multiplyScalar(.96 + .03 * Math.sin(this.t * 13) * Math.sin(this.t * 7.3));
  }
}
