// A casa do Harry (2.5), esconderijo dos caçadores: em cima, a sala de madeira com mesas; embaixo do alçapão, o porão de pedra com velas.
import { THREE, mergeGeometries, Room, LOOK, motes, floor, darkSky, box, bit, cyl, ball, cone, bar, turn, glow, prep, lights, G, V, rng, damp, TAU, flames, candle, barrel, crate, coil, rope } from './comum.js';

const PLANK = ['#5a4e40', '#66594a', '#4e4438'], BEAM = '#32281f', IRON = '#1c1a1e', STONE = ['#6e655c', '#625a54', '#7a7066'], FUR = ['#7a6450', '#5e4c3c', '#8c7860'], PAPER = '#9a8c6c', BOTTLE = ['#2a402c', '#44280f', '#262e40'];

/** mesa de tábuas com velas, canecas e papéis */
function table(w, d, L, R, { x = 0, z = 0 } = {}) {
  const g = []; for (let i = 0; i < 3; i++) g.push(box(w, .08, d / 3 - .015, x, .78, z + (i - 1) * d / 3, PLANK[i], 1));
  for (const a of [-1, 1]) { for (const b of [-1, 1]) g.push(box(.11, .76, .11, x + a * (w / 2 - .12), .38, z + b * (d / 2 - .1), BEAM, 1)); g.push(box(.08, .1, d - .2, x + a * (w / 2 - .12), .22, z, BEAM, 1)); } g.push(box(w - .3, .09, .08, x, .22, z, BEAM, 1));
  g.push(candle(L, x - w * .3, .82, z + (R() - .5) * d * .4, .2), candle(L, x + w * .34, .82, z - d * .2, .12));
  for (let i = 0; i < 3; i++) g.push(cyl(.065, .06, .15, x + (R() - .5) * w * .7, .82, z + (R() - .5) * d * .6, '#6a5c4c', 4, 9));
  g.push(box(.46, .008, .34, x + w * .05, .824, z + d * .08, PAPER, 2, R()), box(.3, .006, .24, x - w * .12, .826, z - d * .12, PAPER, 2, R() * 3), cyl(.05, .035, .24, x + w * .18, .82, z + d * .2, BOTTLE[R() * 3 | 0], 4, 8));
  return g;
}
const bench = (x, z, l, ry = 0, fur) => turn([box(l, .09, .42, 0, .46, 0, PLANK[1], 1), box(.1, .44, .38, -l / 2 + .15, .22, 0, BEAM, 1), box(.1, .44, .38, l / 2 - .15, .22, 0, BEAM, 1), ...(fur ? [box(l * .72, .07, .5, .1, .54, 0, fur, 5, .06), box(l * .5, .24, .07, .1, .4, .25, fur, 5)] : [])], x, z, ry);
function shelves(w, R) { const g = [box(w, 2.4, .08, 0, 1.2, .04, BEAM, 1), box(.1, 2.4, .42, -w / 2, 1.2, .2, PLANK[2], 1), box(.1, 2.4, .42, w / 2, 1.2, .2, PLANK[2], 1)]; for (const y of [.45, 1.1, 1.75, 2.4]) { g.push(box(w, .06, .42, 0, y, .2, PLANK[1], 1)); for (let x = -w / 2 + .2; x < w / 2 - .15 && y < 2.3; x += .16 + R() * .2) { const k = R(); if (k < .5) g.push(cyl(.06, .055, .2 + R() * .12, x, y + .03, .2, BOTTLE[R() * 3 | 0], 4, 8), cyl(.025, .02, .09, x, y + .25, .2, '#5a4c3c', 4, 6)); else if (k < .8) g.push(box(.09, .3 + R() * .1, .24, x, y + .2, .2, ['#4a2a20', '#2c3a2c', '#3a3040', '#5a4a30'][R() * 4 | 0], 2, 0, R() < .15 ? .3 : 0)); else g.push(ball(.11, x, y + .13, .2, '#6a5444', 2, 8)); } } return g; }

class Casa extends Room {
  get dust() { return '#8a745c'; }
  /** a luz quente que treme no meio da sala */
  warm(pos, col, r) { this.movers.push(() => { G.uFog.value.set(16, 50, .7); const L = lights.pool[3]; L.life = L.max = 1; L.r = r; L.pos.set(...pos); L.col.setRGB(...col).multiplyScalar(.95 + .04 * Math.sin(this.t * 13) * Math.sin(this.t * 7.3)); }); }
}

/** a sala de madeira */
export class CasaHarry extends Casa {
  get looks() { return [LOOK([1.22, 1.0, .76], [.70, .56, .48], [.40, .30, .28], [1.45, 1.0, .64], [.10, .075, .056])]; }
  get size() { return { x: 7.6, z: 7.2, h: 4.3 }; }
  get blocks() { return [...[[-5.6, -3.9], [5.6, -3.9], [-5.6, 2.8], [5.6, 2.8]].map(([x, z]) => [x, z, .95, 1.22]), [0, -6.4, 1.4, .5], [-4.0, -6.7, 1.3, .5], ...(this.openTo ? [[5.9, -6.1, .75, .75]] : [])]; }
  build(scene) {
    this.begin(scene, 8.6); this.camR = 10.5; this.far = 10.5; const add = this.add, R = rng(503), fire = [], mat = this.mat, { x: X, z: Z, h: H } = this.size;
    // o assoalho
    { const g = [prep(floor(14, '#20150f', 2, -.09), '#20150f', 2)]; for (let x = -X; x < X - .01; x += .38) { let z = -Z - R() * 2; while (z < Z) { const l = 1.8 + R() * 2.2, a = Math.max(z, -Z), b = Math.min(z + l, Z); z += l; if (b - a < .1) continue; g.push(box(.36, .08, b - a - .02, x + .19, -.042 + R() * .004, (a + b) / 2, PLANK[R() * 3 | 0], 1)); } } add(g, false); }
    // as paredes: tábuas em pé sobre um rodapé de pedra, com montantes
    const lit = [[], [], [], []];
    this.walls((side, w) => {
      const g = []; for (let x = -w / 2; x < w / 2; x += .42) g.push(box(.4, H - .6, .1, x + .21, .6 + (H - .6) / 2, -.07, PLANK[R() * 3 | 0], 1));
      for (let x = -w / 2; x < w / 2; x += .7) for (let k = 0; k < 2; k++) g.push(box(.68, .29, .2, x + .35 + (k ? .18 : 0), .15 + k * .3, -.06, STONE[R() * 3 | 0], 0));
      for (let x = -w / 2; x <= w / 2 + .01; x += w / 4) g.push(box(.2, H, .2, x, H / 2, .02, BEAM, 1)); g.push(box(w, .2, .24, 0, 2.9, .02, BEAM, 1), box(w, .25, .26, 0, H - .12, .02, BEAM, 1));
      // janelas tapadas com tábuas
      for (const x of side === 0 ? [-3.6, 3.6] : side === 2 ? [2.4] : []) { g.push(box(1.3, 1.2, .06, x, 1.9, .0, '#1c2432', 2), box(1.5, .1, .2, x, 1.24, .06, BEAM, 1), box(1.5, .12, .14, x, 2.56, .05, BEAM, 1)); for (const s of [-1, 1]) g.push(box(.1, 1.3, .12, x + s * .7, 1.9, .05, BEAM, 1)); for (const [y, r] of [[1.6, .09], [2.1, -.12]]) g.push(box(1.5, .2, .05, x, y, .1, PLANK[2], 1, 0, r)); }
      if (side === 0) { g.push(...turn(shelves(2.4, R), 0, .0, 0)); g.push(box(2.6, .9, .7, -1.3 + 1.3, .45, .75, PLANK[2], 1), box(2.8, .08, .85, 0, .94, .78, PLANK[1], 1), candle(fire.length ? [] : [], -.9, .98, .7, .18)); }
      if (side === 1) { g.push(box(1.4, 2.4, .12, 0, 1.2, .04, '#2c1c14', 1), box(.14, 2.5, .2, -.78, 1.25, .06, BEAM, 1), box(.14, 2.5, .2, .78, 1.25, .06, BEAM, 1), box(1.7, .16, .22, 0, 2.52, .06, BEAM, 1), ball(.05, .5, 1.15, .14, '#8a7040', 4, 6)); for (const y of [.5, 1.8]) g.push(box(1.3, .08, .04, -.03, y, .11, IRON, 4)); g.push(box(1.6, .08, .12, -4.2, 1.9, .06, BEAM, 1)); for (let i = 0; i < 4; i++) g.push(box(.55, .9 + R() * .3, .14, -4.8 + i * .42, 1.35, .14, ['#2a2628', '#3a2e26', '#23282e'][i % 3], 5, 0, (R() - .5) * .1)); }
      if (side === 3) g.push(...turn(shelves(2.0, R), -3.2, 0, 0), ...turn(shelves(2.0, R), 3.4, 0, 0));
      if (side === 2) { g.push(box(3.0, .08, .7, -2.4, .9, .5, PLANK[1], 1), box(.1, .9, .6, -3.8, .45, .5, BEAM, 1), box(.1, .9, .6, -1.0, .45, .5, BEAM, 1), box(1.8, 1.1, .04, -2.4, 1.9, .04, PAPER, 2)); for (let i = 0; i < 6; i++) g.push(box(.3, .24, .01, -3.0 + R() * 1.3, 1.6 + R() * .6, .07, '#b4a688', 2, 0, (R() - .5) * .4)); for (let i = 0; i < 4; i++) g.push(box(.32, .06, .2, -3.5 + i * .65, .97, .5, IRON, 4, R()), cyl(.04, .04, .2, -3.3 + i * .65, .94, .45, BOTTLE[i % 3], 4, 8)); }
      return [g];
    });
    // o teto: vigas e tábuas
    { const g = []; for (let x = -X; x < X; x += .9) g.push(box(.92, .08, Z * 2 + .4, x + .45, H + .06, 0, PLANK[2], 1)); for (let z = -Z + 1.2; z < Z; z += 2.4) g.push(box(X * 2 + .4, .24, .24, 0, H - .1, z, BEAM, 1)); this.lid = add(g, false); }
    // as mesas, encostadas para os lados, e os bancos
    { const g = []; for (const [x, z] of [[-5.6, -3.9], [5.6, -3.9], [-5.6, 2.8], [5.6, 2.8]]) { g.push(...table(1.9, 1.15, fire, R, { x, z }), ...bench(x, z - .98, 1.7), ...bench(x, z + .98, 1.7)); }
      g.push(...barrel(-6.9, 0, 6.3), ...barrel(-6.1, 0, 6.6, .34, .8), ...crate(6.7, 0, 6.3, .9, .3), ...crate(6.7, .92, 6.3, .55, 1), ...coil(5.6, 0, 6.6, .3), ...crate(-6.8, 0, -6.4, .8, .2)); add(g); }
    // o lampião pendurado
    { const g = [bar(V(0, H - .1, -1), V(0, H - .9, -1), .012, .012, IRON, 4, 4), box(.17, .24, .17, 0, H - 1.1, -1, '#a87838', 7), box(.3, .05, .3, 0, H - .95, -1, IRON, 4), bit(new THREE.ConeGeometry(.22, .16, 4), IRON, 4, 0, H - .85, -1, Math.PI / 4), box(.28, .05, .28, 0, H - 1.25, -1, IRON, 4)]; for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(box(.022, .3, .022, a * .11, H - 1.1, -1 + b * .11, IRON, 4)); add(g, false); fire.push([0, H - 1.1, -1, 1.0]); }
    // o alçapão que desce ao porão, num canto
    { const x = 5.9, z = -6.1; add([box(1.3, .02, 1.3, x, .004, z, '#06040a', 2)], false); for (const s of [-1, 1]) add([box(1.5, .05, .1, x, .02, z + s * .7, BEAM, 1), box(.1, .05, 1.5, x + s * .7, .02, z, BEAM, 1)], false);
      const lidG = []; for (let i = 0; i < 4; i++) lidG.push(box(.3, .06, 1.28, -.48 + i * .32, .035, .65, PLANK[i % 3], 1)); lidG.push(box(1.28, .03, .1, 0, .08, .25, IRON, 4), box(1.28, .03, .1, 0, .08, 1.05, IRON, 4), bit(new THREE.TorusGeometry(.11, .022, 6, 14).rotateX(Math.PI / 2), IRON, 4, 0, .09, 1.15));
      this.hatch = new THREE.Mesh(mergeGeometries(lidG), mat); this.hatch.position.set(x, 0, z - .65); this.hatch.layers.enable(1); scene.add(this.hatch); }
    this.flame = flames(scene, fire);
    add(glow([[0, -1, 5.6, [.13, .085, .036]], [-5.6, -3.9, 2.8, [.16, .095, .034]], [5.6, -3.9, 2.8, [.16, .095, .034]], [-5.6, 2.8, 2.8, [.16, .095, .034]], [5.6, 2.8, 2.8, [.16, .095, .034]]], .012), false);
    darkSky(scene, '#070504'); motes(scene, { n: 80, box: [14, 4, 14], color: '#e0a870', size: .022, vel: [.04, .02, 0], alpha: .3 });
    this.open = this.openTo = 0; this.movers.push(dt => { this.open = damp(this.open, this.openTo, 4, dt); this.hatch.rotation.x = -this.open * 1.95; });
    this.warm([0, 3.0, -1], [.82, .56, .28], 14);
  }
  /** abre (ou fecha) o alçapão */
  alcapao(on = true, instant = false) { this.openTo = on ? 1 : 0; if (instant) { this.open = this.openTo; this.hatch.rotation.x = -this.open * 1.95; } }
  resetTower() { super.resetTower(); this.alcapao(false, true); }
}

/** o porão de pedra */
export class PoraoHarry extends Casa {
  get looks() { return [LOOK([1.05, .80, .54], [.52, .35, .28], [.28, .17, .15], [1.45, .9, .5], [.11, .07, .045])]; }
  get size() { return { x: 8.2, z: 8.2, h: 4.2 }; }
  get blocks() { return [...[-4.2, 1.2].flatMap(z => [[-6.2, z], [6.2, z]]).map(([x, z]) => z < 0 ? [x, z + .45, .8, 1.0] : [x + Math.sign(-x) * -.45, z, 1.0, .8]), [-3.6, 6.85, .8, 1.0], [3.6, 6.85, .8, 1.0], [-1.8, -7.6, .85, .45], [1.9, -7.8, 1.3, .35]]; }
  build(scene) {
    this.begin(scene, 9.4); this.camR = 11.5; this.far = 11.5; const add = this.add, R = rng(521), fire = [], mat = this.mat, { x: X, z: Z, h: H } = this.size;
    // o chão de lajes
    { const g = [prep(floor(15, '#2a211c', 2, -.06), '#2a211c', 2)]; for (let x = -X; x < X - .01; x += 1.17) for (let z = -Z; z < Z - .01; z += 1.17) g.push(box(1.12, .06, 1.12, x + .585 + (R() - .5) * .04, -.033 + R() * .006, z + .585 + (R() - .5) * .04, STONE[R() * 3 | 0], 0)); add(g, false); }
    // as paredes de pedra bruta com nichos em arco cheios de velas
    this.walls((side, w) => {
      const g = [box(w + .2, H + .4, .3, 0, H / 2, -.25, STONE[1], 0)];
      for (let y = 0; y < 2.6; y += .42) for (let x = -w / 2 + ((y / .42 | 0) % 2) * .3; x < w / 2; x += .66 + R() * .2) g.push(box(.55 + R() * .2, .36, .18 + R() * .1, x, y + .2, -.08, STONE[R() * 3 | 0], 2, (R() - .5) * .06));
      for (const x of [-w / 4, w / 4]) { g.push(box(1.1, 1.0, .05, x, 1.6, .06, '#241a16', 2), box(1.35, .12, .4, x, 1.08, .14, STONE[2], 0)); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; g.push(box(.3, .2, .3, x + Math.cos(a) * .64, 2.1 + Math.sin(a) * .5, .08, STONE[i % 3], 2, 0, a - Math.PI / 2)); } for (let i = 0; i < 4; i++) { const k = x - .38 + i * .25 + R() * .05; g.push(candle([], k, 1.14, .2, .12 + R() * .22)); } }
      for (const x of [-w / 2 + .4, 0, w / 2 - .4]) g.push(box(.55, H, .34, x, H / 2, .02, STONE[0], 0), box(.75, .22, .5, x, 2.75, .05, STONE[2], 0));
      if (side === 0) g.push(...turn(shelves(2.6, R), 1.9, .12, 0), box(1.6, .1, .6, -1.8, .92, .45, PLANK[1], 1), box(.1, .9, .5, -2.5, .46, .45, BEAM, 1), box(.1, .9, .5, -1.1, .46, .45, BEAM, 1));
      if (side === 1) for (let i = 0; i < 10; i++) g.push(box(1.3, .24, .34, 0, .12 + i * .34, .2 + (9 - i) * .02, STONE[i % 3], 0), box(.08, .9, .08, .7, .7 + i * .34, .42, IRON, 4));
      // velas dos nichos: as chamas giram com a parede
      return [g];
    });
    // as chamas dos nichos, no mundo
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const k of [-1, 1]) { const d = (nx ? X : Z) - .2; for (let i = 0; i < 2; i++) { const off = k * (nx ? Z : X) / 2 - .25 + i * .5; fire.push(nx ? [-nx * d, 1.5, off, .34] : [off, 1.5, -nz * d, .34]); } }
    // a abóbada baixa: arcos de pedra e o forro
    { const g = []; for (const z of [-5.4, -1.8, 1.8, 5.4]) { let p = null; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI, q = V(-Math.cos(a) * X, 2.8 + Math.sin(a) * 1.35, z); if (p) { const d = q.clone().sub(p); g.push(box(d.length() + .08, .34, .6, (p.x + q.x) / 2, (p.y + q.y) / 2, z, STONE[i % 3], 2, 0, Math.atan2(d.y, d.x))); } p = q; } }
      for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * Math.PI, ax = -Math.cos(a) * X, ay = 3.0 + Math.sin(a) * 1.35, t = Math.atan2(Math.cos(a) * 1.35, Math.sin(a) * X); g.push(box(Math.hypot(Math.sin(a) * X, Math.cos(a) * 1.35) * Math.PI / 16 + .1, .14, Z * 2 + .3, ax, ay + .04, 0, STONE[i % 2], 2, 0, t)); }
      this.lid = add(g, false); }
    // mesas baixas com velas e bancos com peles, em volta
    { const g = []; for (const [x, z, r] of [[-6.2, -4.2, 0], [6.2, -4.2, 0], [-6.2, 1.2, Math.PI / 2], [6.2, 1.2, Math.PI / 2], [-3.6, 6.4, 0], [3.6, 6.4, 0]]) { g.push(...turn(table(1.5, .9, [], R), x, z, r)); const c = Math.cos(r), s = Math.sin(r); for (const [dx, y, dz] of [[-.45, 1.04, 0], [.51, .96, -.18]]) fire.push([x + dx * c + dz * s, y + .03, z - dx * s + dz * c, .42]); g.push(...bench(x + s * .95, z + c * .95, 1.5, r, FUR[R() * 3 | 0])); }
      g.push(...barrel(-7.5, 0, -7.4, .48, 1.05), ...barrel(-6.5, 0, -7.6, .4, .9), ...barrel(7.5, 0, -7.4, .48, 1.05), ...barrel(7.4, 0, 6.6, .4, .9), ...crate(-7.4, 0, 7.2, .9, .3), ...crate(-7.4, .92, 7.2, .6, 1.1)); add(g); }
    // o lustre de ferro e os molhos de ervas
    { const g = [], y = 3.35; g.push(bit(new THREE.TorusGeometry(.8, .045, 6, 24).rotateX(Math.PI / 2), IRON, 4, 0, y, 0)); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.push(bar(V(Math.sin(a) * .8, y, Math.cos(a) * .8), V(0, 4.15, 0), .014, .014, IRON, 4, 4)); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(candle(fire, Math.sin(a) * .8, y + .03, Math.cos(a) * .8, .14, .028)); }
      for (let i = 0; i < 18; i++) { const x = (R() - .5) * 13, z = [-5.4, -1.8, 1.8, 5.4][i % 4], top = 2.75 + Math.sin(Math.acos(-x / X)) * 1.3; g.push(bar(V(x, top, z), V(x, top - .25, z), .008, .008, '#8a7658', 5, 3), cone(.11, .38, x, top - .62, z, ['#6a6038', '#5a4a2e', '#4e5434'][i % 3], 5, 6)); } add(g, false); }
    this.flame = flames(scene, fire);
    add(glow([[0, 0, 4.0, [.15, .09, .032]], [-6.2, -4.2, 2.2, [.15, .085, .03]], [6.2, -4.2, 2.2, [.15, .085, .03]], [-6.2, 1.2, 2.2, [.15, .085, .03]], [6.2, 1.2, 2.2, [.15, .085, .03]], [-3.6, 6.4, 2.2, [.15, .085, .03]], [3.6, 6.4, 2.2, [.15, .085, .03]]], .008), false);
    darkSky(scene, '#070403'); motes(scene, { n: 80, box: [15, 4, 15], color: '#e8b070', size: .022, vel: [.05, .03, 0], alpha: .3 });
    this.warm([0, 3.1, 0], [.64, .37, .15], 15);
  }
}
