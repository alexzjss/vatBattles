// A academia escondida atrás do bar (1.2): um galpão de tijolo, ringue baixo de lona no meio, sacos de pancada pendurados em volta,
// tesouras de madeira no teto e janelas altas. Os sacos balançam devagar; bater(x, z) faz balançar o mais próximo.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, cyl, ball, cone, bar, turn, pools, beam } from '../kit.js';
import { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
import { G, lights, prep } from '../../render/cel.js'; import { V, rng, TAU } from '../../core/math.js';

const WR = 13.2, H = 6.2, N = 12, BRICK = '#7a4e42', PLANK = ['#6a4e3a', '#5e442f', '#745640'], WOOD = '#3e2c20', IRON = '#24242c', LEATHER = ['#8a3a30', '#6a4a34', '#7a5a3a'], CANVAS = '#7e7262', ROPE = '#c8bca0';
/** meio lado do ringue */
export const RING = 7.6;
const at = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d, -a];

export class HiddenGym extends Stage {
  get looks() { return [LOOK([.94, .82, .64], [.33, .30, .40], [.17, .15, .24], [1.2, .98, .72], [.12, .10, .11])]; }
  get dust() { return '#8a7a66'; }
  build(scene) {
    this.begin(scene, 7.2); this.camR = 11.2; this.far = 12; const add = this.add, R = rng(311);
    // o assoalho e a lona do ringue, rente ao chão: ninguém tropeça
    { const g = [prep(floor(WR + 1, 0), '#4e3a2c', 2)]; for (let x = -WR; x < WR; x += .55) { let z = -WR; while (z < WR) { const l = 1.8 + R() * 3; if (Math.hypot(x, z + l / 2) < WR + .3) g.push(box(.53, .02, l - .03, x, -.006 + R() * .004, z + l / 2, PLANK[R() * 3 | 0], 2)); z += l; } }
      g.push(box(RING * 2, .02, RING * 2, 0, .006, 0, CANVAS, 5), box(RING * 2 - .7, .004, RING * 2 - .7, 0, .017, 0, '#766a5a', 5));
      for (const s of [-1, 1]) g.push(box(RING * 2 + .3, .07, .22, 0, .035, s * (RING + .06), WOOD, 2), box(.22, .07, RING * 2 + .3, s * (RING + .06), .035, 0, WOOD, 2));
      g.push(bit(new THREE.RingGeometry(1.7, 1.86, 48).rotateX(-Math.PI / 2), '#7a4a40', 5, 0, .022, 0)); for (let i = 0; i < 26; i++) { const a = R() * TAU, d = R() * RING; g.push(bit(new THREE.CircleGeometry(.1 + R() * .3, 9).rotateX(-Math.PI / 2), '#6a5e50', 5, Math.sin(a) * d, .021, Math.cos(a) * d, 0, 0, 0, 1, 1, .6)); } add(g, false); }
    // postes e cordas, baixos e finos
    { const g = []; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = sx * RING, z = sz * RING; g.push(cyl(.11, .09, 1.15, x, 0, z, IRON, 4, 9), cyl(.14, .14, .1, x, 1.15, z, sx * sz > 0 ? '#7a2c2c' : '#2c466e', 5, 9)); for (const y of [.45, .75, 1.05]) g.push(box(.2, .09, .2, x - sx * .07, y, z - sz * .07, sx * sz > 0 ? '#7a2c2c' : '#2c466e', 5, Math.PI / 4)); }
      for (const y of [.45, .75, 1.05]) for (const s of [-1, 1]) g.push(bar(V(-RING, y, s * RING), V(RING, y, s * RING), .018, .018, ROPE, 5, 5), bar(V(s * RING, y, -RING), V(s * RING, y, RING), .018, .018, ROPE, 5, 5)); add(g); }
    // as paredes de tijolo, os pilares e as janelas altas
    { const g = [], w = TAU * WR / N; for (let i = 0; i < N; i++) { const a = i / N * TAU, [x, z, ry] = at(a, WR + .4); g.push(box(w + .3, H, .6, x, H / 2, z, BRICK, 0, ry)); const [px, pz] = at(a + Math.PI / N, WR - .05); g.push(box(.5, H, .5, px, H / 2, pz, WOOD, 2, ry - Math.PI / N));
        const [wx, wz] = at(a, WR + .06); if (i % 2 === 0) { g.push(box(2.0, 1.25, .1, wx, 4.55, wz, '#5a6a88', 7, ry)); for (const o of [-.5, 0, .5]) { const [qx, qz] = at(a, WR - .02); g.push(box(.07, 1.3, .05, qx + Math.cos(a) * o, 4.55, qz + Math.sin(a) * o, WOOD, 2, ry)); } const [qx, qz] = at(a, WR - .04); g.push(box(2.2, .12, .2, qx, 3.88, qz, WOOD, 2, ry), box(2.2, .12, .1, qx, 5.22, qz, WOOD, 2, ry)); } }
      add(g, false); }
    // as tesouras do telhado e o teto
    { const g = [prep(new THREE.CircleGeometry(WR + 1, 36).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + 1.4, 0), '#2a2018', 2)]; for (let i = -2; i <= 2; i++) { const z = i * 5, half = Math.sqrt(Math.max(1, WR * WR - z * z)); g.push(box(half * 2, .24, .24, 0, H - .2, z, WOOD, 2), bar(V(-half, H - .2, z), V(0, H + 1.3, z), .11, .11, WOOD, 2, 5), bar(V(half, H - .2, z), V(0, H + 1.3, z), .11, .11, WOOD, 2, 5), bar(V(0, H - .2, z), V(0, H + 1.3, z), .09, .09, WOOD, 2, 5)); } add(g, false); }
    // bancos, halteres, baldes, cordas de pular, luvas e toalhas junto às paredes
    { const g = [], bench = () => [box(2.0, .1, .5, 0, .46, 0, '#6a4e3a', 2), box(.1, .46, .44, -.85, .23, 0, IRON, 4), box(.1, .46, .44, .85, .23, 0, IRON, 4), box(.6, .05, .55, -.35, .54, 0, '#c8c0ac', 5, .2), ball(.13, .45, .63, 0, LEATHER[0], 2, 9, 1, .85, 1.2), ball(.13, .68, .62, .08, LEATHER[0], 2, 9, 1, .85, 1.2)];
      const rack = () => { const l = [box(1.9, .08, .5, 0, .55, 0, IRON, 4), box(1.9, .08, .5, 0, .2, 0, IRON, 4), box(.08, .7, .5, -.95, .35, 0, IRON, 4), box(.08, .7, .5, .95, .35, 0, IRON, 4)]; for (let i = 0; i < 4; i++) for (const y of [.3, .66]) { const x = -.66 + i * .44; l.push(bar(V(x, y, -.18), V(x, y, .18), .025, .025, '#8a8a94', 4, 6)); for (const s of [-1, 1]) l.push(bit(new THREE.CylinderGeometry(.11 - i * .008, .11 - i * .008, .08, 12).rotateX(Math.PI / 2), IRON, 4, x, y, s * .2)); } return l; };
      for (const [a, f] of [[.4, bench], [1.3, rack], [2.3, bench], [-.55, rack], [-1.75, bench], [-2.6, rack]]) { const [x, z, ry] = at(a, 12.3); g.push(...turn(f(), x, z, ry)); }
      for (let i = 0; i < 6; i++) { const [x, z] = at(.9 + i * 1.02, 11.9); g.push(cyl(.17, .2, .34, x, 0, z, '#6a6e78', 4, 10)); }
      // a porta para o bar
      const [x, z, ry] = at(Math.PI, WR + .02); g.push(...turn([box(1.9, 2.8, .1, 0, 1.4, 0, '#0c0908', 2), box(.24, 2.9, .3, -1.05, 1.45, 0, WOOD, 2), box(.24, 2.9, .3, 1.05, 1.45, 0, WOOD, 2), box(2.4, .24, .34, 0, 2.95, 0, WOOD, 2)], x, z, ry)); add(g); }
    // os sacos de pancada: cada um num braço preso à parede
    { this.bags = []; const g = []; for (const [i, a] of [.0, .66, 1.57, 2.5, -2.5, -1.57, -.66].entries()) { const [x, z] = at(a, 10.2), [wx, wz] = at(a, WR); g.push(bar(V(wx, 4.5, wz), V(x, 4.5, z), .08, .08, WOOD, 2, 6), bar(V(wx, 3.3, wz), V((x + wx) / 2, 4.45, (z + wz) / 2), .05, .05, WOOD, 2, 6));
        const c = LEATHER[i % 3], len = 1.7 + (i % 3) * .2, top = -(4.5 - .55 - len), l = [bar(V(0, 0, 0), V(0, top + .02, 0), .016, .016, IRON, 4, 5), cyl(.44, .40, len, 0, top - len, 0, c, 2, 14), ball(.40, 0, top, 0, c, 2, 12, 1, .35, 1), ball(.43, 0, top - len, 0, c, 2, 12, 1, .35, 1)]; for (const k of [.2, .8]) l.push(cyl(.455, .455, .07, 0, top - len * k, 0, '#1c1614', 2, 14)); l.push(box(.3, .36, .02, 0, top - len * .5, .43, '#8a7a5a', 5));
        const m = new THREE.Mesh(mergeGeometries(l), this.mat); m.position.set(x, 4.5, z); m.layers.enable(1); scene.add(m); this.bags.push({ m, x, z, v: 0, s: R() * TAU }); } add(g); }
    // as três lâmpadas sobre o ringue
    { const g = []; for (const [x, z] of [[-3.4, 0], [3.4, 0], [0, -5.4]]) { g.push(bar(V(x, H + .6, z), V(x, 4.75, z), .018, .018, IRON, 4, 5), cyl(.5, .14, .3, x, 4.45, z, '#2e4a40', 4, 16), ball(.11, x, 4.45, z, '#ffe2a8', 7, 10)); scene.add(beam(V(x, 4.4, z), V(x, 0, z), .25, 2.3, [.060, .046, .026])); } add(g, false);
      this.pool = add(pools([[-3.4, 0, 3.6, [.045, .035, .02]], [3.4, 0, 3.6, [.045, .035, .02]], [0, -5.4, 3.0, [.045, .035, .02]], ...[.0, .66, 1.57, 2.5, -2.5, -1.57, -.66].map(a => { const [x, z] = at(a, 10.2); return [x, z, 1.4, [.12, .09, .05]]; })]), false); }
    darkSky(scene, '#0b0808'); this.dustU = motes(scene, { n: 90, box: [20, 5, 20], color: '#d8c8a8', size: .022, vel: [.04, -.03, .02], alpha: .35 });
    this.movers.push(dt => this.live_(dt)); this.live_(0);
  }
  /** um saco levou um golpe: balança o mais próximo de (x, z) */
  bater(x, z, force = 1) { let b = null, d = 1e9; for (const s of this.bags) { const k = Math.hypot(s.x - x, s.z - z); if (k < d) { d = k; b = s; } } if (b) b.v = Math.min(1.6, b.v + force); }
  live_(dt) {
    for (const b of this.bags) { b.v *= Math.exp(-dt * .7); const amp = .018 + b.v * .16, w = this.t * 2.1 + b.s; b.m.rotation.set(Math.sin(w) * amp, 0, Math.sin(w * .93 + 1) * amp * .7); }
    G.uFog.value.set(16, 48, .7);
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 13; L.pos.set(0, 3.8, -1); L.col.setRGB(.34, .26, .15);
  }
}
