// C14, o Sanatório Waverly Hills na chuva forte: a chegada pelo alto do morro, o pátio de dentro e um corredor das alas.
// A planta de referência dá o desenho: corpo comprido com as pontas em chanfro, pátio central com quatro salas de espera
// sextavadas nas diagonais do cruzamento e os quartos dos pacientes em volta.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Stage, LOOK, motes, darkSky } from '../prologo/stage.js';
import { sky, deadTree, Room } from '../ato1b/comum.js';
import { box, bit, cyl, cone, ball, bar, turn, pools } from '../kit.js';
import { prep, lights } from '../../render/cel.js'; import { V, rng, clamp, TAU } from '../../core/math.js';
import { rain, splashes, boulder, sash, ground, band } from './comum.js';

const BRICK = '#8a7266', BRICK2 = '#745f56', CUT = '#8e8a84', SLATE = '#2c303a', IRON = '#27272e', PLASTER = '#96958a', DADO = '#50635a', TILEF = '#6d7072';

/** telhado de duas águas ao longo de x */
function roofRun(w, h, d, x, y, z) {
  const s = new THREE.Shape(); s.moveTo(-d / 2 - .45, 0); s.lineTo(0, h); s.lineTo(d / 2 + .45, 0); s.closePath();
  const t = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2); t.computeVertexNormals();
  return [bit(t, SLATE, 2, x, y, z), box(w + .2, .16, .22, x, y + h, z, '#474c58', 2)];
}
/** fachada de dois andares com a face em z = 0 olhando +z, de largura w; d é a espessura do corpo atrás */
function facade(w, R, { d = 6, h = 8.4, step = 2.5, roof = true, lit = 0, skip = 0 } = {}) {
  const g = [box(w, h, d, 0, h / 2, -d / 2, BRICK, 0), box(w + .2, .6, d + .2, 0, .3, -d / 2, BRICK2, 0), box(w + .3, .22, d + .3, 0, h * .52, -d / 2, CUT, 2), box(w + .45, .3, d + .45, 0, h, -d / 2, CUT, 2)];
  const n = Math.max(1, Math.floor((w - .8) / step));
  for (let i = 0; i < n; i++) { const x = -(n - 1) * step / 2 + i * step; if (Math.abs(x) < skip) continue; for (const y of [2.45, 6.25]) { const broken = R(); g.push(...sash(x, y, .04, 1.25, 2.3, { frame: CUT, lit: R() < lit ? '#6a4a24' : null, board: broken < .3 ? 4 : 0, arch: true, R })); } }
  for (let i = 0; i <= n; i += 3) { const x = -n * step / 2 + i * step; g.push(cyl(.07, .07, h - .2, x, 0, .14, IRON, 2, 6)); }
  if (roof) g.push(...roofRun(w, 2.4, d, 0, h + .15, -d / 2));
  return g;
}

export class SanatoriumFront extends Stage {
  get looks() { return [LOOK([.74, .78, .86], [.40, .43, .55], [.24, .26, .38], [1.0, 1.1, 1.3], [.34, .37, .44])]; }
  get dust() { return '#77787c'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 19.5; this.far = 33; const add = this.add, R = rng(141);
    this.skyM = sky(scene, { top: [.20, .23, .30], low: [.42, .45, .52], cloud: [.50, .53, .60], shade: [.19, .21, .28], cover: .95, speed: 2 });
    add(new THREE.Mesh(ground(90, '#3f3d37', 9, -.012), mat), false);
    // o caminho de saibro que sobe até a porta, com as beiras de pedra e as poças
    { const g = [box(8.4, .02, 46, 0, -.003, 1, '#4a4644', 9)]; for (const e of [-1, 1]) for (let z = 22; z > -22; z -= 1.3) g.push(box(.34, .14, 1.18, e * 4.35, .06, z, '#66635f', 2, (R() - .5) * .08));
      for (let i = 0; i < 34; i++) { const x = (R() - .5) * 26, z = (R() - .5) * 30, r = .3 + R() * 1.1; g.push(bit(new THREE.CircleGeometry(r, 12).rotateX(-Math.PI / 2), '#43444a', 2, x, .009 + i * 2e-5, z, R() * 6, 0, 0, 1, 1, .45 + R() * .4)); }
      add(g, false); }
    // o prédio: duas alas compridas, as pontas em chanfro (a planta) e a torre do relógio sobre a porta
    { const Z = -24, g = [];
      for (const e of [-1, 1]) { g.push(...turn(facade(16, R, { lit: e < 0 ? .05 : 0 }), e * 12.4, Z, 0), ...turn(facade(7.5, R, { d: 5 }), e * 22.9, Z + 2.4, -e * .7), ...turn(facade(9, R, { d: 5 }), e * 28.4, Z + 9, -e * 1.35)); g.push(...turn(facade(5, R, { d: 6.8, step: 3 }), e * 8.4, Z + .9, 0)); }
      g.push(box(8.8, 9.2, 6, 0, 4.6, Z - 2.4, BRICK, 0), box(9.2, .32, 6.4, 0, 9.2, Z - 2.4, CUT, 2));
      // a torre
      g.push(box(5.2, 17, 5.2, 0, 8.5, Z - 1.6, BRICK, 0)); for (const y of [9.4, 13.2, 17]) g.push(box(5.7, .34, 5.7, 0, y, Z - 1.6, CUT, 2));
      for (const x of [-1.05, 0, 1.05]) g.push(...sash(x, 15.1, Z + 1.04, .7, 2.4, { frame: CUT, arch: true }));
      g.push(bit(new THREE.CircleGeometry(1.0, 24), '#b4ac96', 2, 0, 11.5, Z + 1.06), bit(new THREE.TorusGeometry(1.08, .11, 6, 24), CUT, 2, 0, 11.5, Z + 1.08), box(.09, .7, .05, 0, 11.82, Z + 1.12, IRON, 2), box(.5, .09, .05, .22, 11.5, Z + 1.13, IRON, 2));
      g.push(bit(new THREE.ConeGeometry(4.0, 3.4, 4), SLATE, 2, 0, 18.85, Z - 1.6, Math.PI / 4), cyl(.5, .4, 1.1, 0, 20, Z - 1.6, CUT, 2, 8), cone(.55, .8, 0, 21.1, Z - 1.6, SLATE, 2, 8), cyl(.04, .02, 1.6, 0, 21.8, Z - 1.6, IRON, 2, 5));
      // o pórtico
      g.push(box(5.6, 4.2, 1.6, 0, 2.1, Z + 1.6, BRICK2, 0), box(6.1, .36, 2.0, 0, 4.3, Z + 1.65, CUT, 2), box(2.2, 3.0, .14, 0, 1.5, Z + 2.44, '#14110f', 2), box(.95, 2.8, .1, -.52, 1.4, Z + 2.5, '#3a332c', 0), box(.95, 2.8, .1, .62, 1.4, Z + 2.66, '#3a332c', 0, -.6), bit(new THREE.TorusGeometry(1.25, .18, 6, 14, Math.PI), CUT, 2, 0, 3.0, Z + 2.5));
      for (const e of [-1, 1]) g.push(...sash(e * 2.0, 2.0, Z + 2.44, .6, 1.9, { frame: CUT, arch: true }), bit(new THREE.TorusGeometry(.6, .14, 6, 10, Math.PI * 1.4), CUT, 2, e * 1.1, 4.8, Z + 2.4, 0, 0, e < 0 ? 0 : -1.3));
      g.push(ball(.45, 0, 5.3, Z + 2.4, CUT, 2, 8));
      for (const [y, w, z] of [[.08, 5.2, 3.5], [.24, 4.4, 3.0]]) g.push(box(w, .17, .8, 0, y, Z + z, CUT, 2));
      add(g); }
    // árvores sem folha dos dois lados do caminho, postes apagados e uma placa caída
    { const g = []; for (const [x, z, h] of [[-9, -13, 11], [-12, -5, 12], [-15.5, -15, 10], [9.5, -14, 12], [13, -6, 11], [16, -16, 9], [-18, 4, 10], [18, 6, 11], [-14, 14, 9], [15, 15, 10], [-24, -6, 9], [25, -4, 9]]) g.push(...deadTree(x, z, h, R, { c: '#2b2625', depth: 4 }));
      for (const e of [-1, 1]) g.push(cyl(.08, .06, 3.2, e * 5.4, 0, -15.5, IRON, 2, 6), box(.34, .42, .34, e * 5.4, 3.4, -15.5, '#3a3a44', 2));
      g.push(box(2.0, 1.0, .1, 6.6, .55, -17, '#7a776c', 0, -.3, .12), box(.12, 1.0, .12, 6.0, .4, -17.1, IRON, 2));
      for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 15 + R() * 14, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < -18 || Math.abs(x) < 5) continue; const s = .2 + R() * .6; g.push(boulder(200 + i, x, s * .2, z, s, s * .55, s * .8, R() < .5 ? '#3c4436' : '#4a4848')); }
      add(g); }
    // o vale lá embaixo, na névoa: o morro cai atrás de quem chega
    { const g = []; for (let i = 0; i < 34; i++) { const a = -1.9 + i / 33 * 3.8 + R() * .05, d = 55 + R() * 20; g.push(boulder(900 + i, Math.sin(a) * d, -3, Math.cos(a) * d, 9 + R() * 6, 3 + R() * 5, 8, '#353c40', 25)); } add(g, false); }
    this.rainU = rain(scene, {}); splashes(scene, 24);
  }
}

/** sala de espera sextavada, de vidraça, com cadeiras */
function kiosk(R) {
  const g = [], r = 2.6;
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + TAU / 12, mx = Math.sin(a) * r * .866, mz = Math.cos(a) * r * .866, p = [box(.2, 3.0, .2, r / 2, 1.5, 0, CUT, 2)];
    if (i !== 2) { p.push(box(r, 1.0, .18, 0, .5, 0, BRICK2, 0), box(r, .12, .24, 0, 1.06, 0, CUT, 2), box(r, .12, .12, 0, 2.55, 0, IRON, 2)); for (let k = -2; k <= 2; k++) if (R() < .7) p.push(box(.06, 1.5 * (R() < .25 ? .4 : 1), .06, k * r / 5, 1.82, 0, IRON, 2)); }
    p.push(box(r + .15, .34, .3, 0, 3.05, 0, CUT, 2)); g.push(...turn(p, mx, mz, a));
    g.push(...turn([box(.55, .1, .5, 0, .5, 0, '#4c2c2a', 2), box(.55, .55, .1, 0, .82, -.24, '#4c2c2a', 2), box(.08, .46, .08, -.22, .24, 0, IRON, 2), box(.08, .46, .08, .22, .24, 0, IRON, 2)], Math.sin(a) * 1.5, Math.cos(a) * 1.5, a + Math.PI));
  }
  g.push(cone(r + .5, 1.5, 0, 3.2, 0, SLATE, 2, 6), cyl(.06, .03, .8, 0, 4.6, 0, IRON, 2, 5));
  return g;
}

export class SanatoriumCourt extends Stage {
  get looks() { return [LOOK([.62, .70, .92], [.34, .39, .58], [.20, .23, .40], [.9, 1.15, 1.6], [.13, .16, .25])]; }
  get dust() { return '#6e7078'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 18.5; this.far = 32; const add = this.add, R = rng(143);
    this.skyM = sky(scene, { top: [.03, .045, .10], low: [.15, .19, .30], cloud: [.30, .35, .48], shade: [.07, .09, .16], cover: .8, speed: 2.2, moon: { dir: [-.3, .55, -.78], size: .05, col: [.92, .95, 1.0], halo: [.10, .13, .20] } });
    // o piso: lajes, os dois caminhos em cruz da planta e um ralo no meio
    add(new THREE.Mesh(ground(70, '#565a60', 0, -.006), mat), false);
    { const g = []; for (const [w, d] of [[3.0, 44], [44, 3.0]]) g.push(box(w, .012, d, 0, 0, 0, '#64666a', 2)); for (const e of [-1, 1]) for (let q = -20; q <= 20; q += 1.4) g.push(box(.09, .016, .7, e * 1.6, .004, q, '#807a5e', 2), box(.7, .016, .09, q, .004, e * 1.6, '#807a5e', 2));
      g.push(band(.34, .42, '#3c3e46', 2, .012)); for (let i = -2; i <= 2; i++) g.push(box(.05, .014, .6, i * .13, .006, 0, '#3c3e46', 2));
      for (let i = 0; i < 22; i++) { const x = (R() - .5) * 30, z = (R() - .5) * 30, r = .3 + R(); g.push(bit(new THREE.CircleGeometry(r, 12).rotateX(-Math.PI / 2), '#4a505c', 2, x, .011 + i * 2e-5, z, R() * 6, 0, 0, 1, 1, .5 + R() * .4)); }
      add(g, false); }
    // as quatro salas de espera nas diagonais
    { const g = []; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.push(...turn(kiosk(R), x * 11.8, z * 11.8, Math.atan2(-x, -z) - TAU / 3)); add(g); }
    // as alas em volta: quartos de dois andares, cantos chanfrados e escadas de incêndio
    { const g = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const s = [...turn(facade(30, R, { d: 5, lit: .04 }), 0, -23, 0), ...turn(facade(11, R, { d: 4, h: 8.4 }), 18.6, -18.6, -Math.PI / 4)]; g.push(...turn(s, 0, 0, a)); }
      // camas de ferro largadas na chuva e macas
      for (const [x, z, ry] of [[-19, -6, 1.4], [19.5, 4, -1.7], [-6, 20, .3], [8, -20, 2.9], [-18, 11, 1.1], [17, -12, .6]]) { const bed = [box(1.0, .1, 2.0, 0, .55, 0, '#6a675e', 2), box(.9, .18, 1.7, 0, .68, .1, '#7d7a70', 2)]; for (const e of [-1, 1]) { bed.push(box(1.05, .08, .08, 0, e < 0 ? 1.15 : .9, e * 1.0, IRON, 4)); for (const s of [-1, 1]) bed.push(cyl(.035, .035, e < 0 ? 1.15 : .9, s * .5, 0, e * 1.0, IRON, 4, 6)); } g.push(...turn(bed, x, z, ry)); }
      add(g); }
    // o luar: as nuvens abrem em alguns pontos, que andam devagar (a fraqueza dos lobos espectrais)
    this.luar = [{ x: -5, z: -4, r: 3.0, p: 0 }, { x: 6, z: 3, r: 2.6, p: 2.2 }, { x: -2, z: 8, r: 2.2, p: 4.1 }];
    this.moonPools = this.luar.map(l => { const m = pools([[0, 0, l.r, [.055, .075, .12]]], .03); scene.add(m); return m; });
    this.movers.push(() => this.luar.forEach((l, i) => { l.x0 ??= l.x; l.z0 ??= l.z; l.x = l.x0 + Math.sin(this.t * .09 + l.p) * 3; l.z = l.z0 + Math.cos(this.t * .07 + l.p) * 3; this.moonPools[i].position.set(l.x, 0, l.z); this.moonPools[i].material.uniforms.k.value = .75 + .25 * Math.sin(this.t * .3 + l.p); }));
    this.rainU = rain(scene, { seed: 9 }); splashes(scene, 24);
  }
}

export class SanatoriumWard extends Room {
  get looks() { return [LOOK([.70, .76, .90], [.36, .41, .56], [.20, .23, .38], [1.0, 1.15, 1.5], [.10, .12, .18])]; }
  get dust() { return '#8a8c88'; }
  get size() { return { x: 4.6, z: 13, h: 4.6 }; }
  build(scene) {
    const mat = this.begin(scene, 9); this.camR = 14; this.far = 30; const add = this.add, R = rng(147);
    darkSky(scene, '#05060a');
    // o piso de ladrilho em duas cores, calmo, com a faixa do meio
    { const g = []; for (let x = -4; x <= 4; x++) for (let z = -12; z <= 12; z++) g.push(box(1.0, .1, 1.04, x * 1.02, -.05, z * 1.04, (x + z) & 1 ? TILEF : '#63676a', 2)); g.push(box(10, .06, 28, 0, -.08, 0, '#3a3c40', 2));
      for (const e of [-1, 1]) g.push(box(.14, .012, 26, e * 2.4, .004, 0, '#4f625c', 2)); add(g, false); }
    this.lid = new THREE.Group(); { const g = [box(10, .2, 27, 0, 4.7, 0, '#6a6e6a', 0)]; for (let z = -12; z <= 12; z += 3) g.push(box(9.4, .3, .36, 0, 4.5, z, '#55584f', 2)); for (const z of [-8, -1, 6]) g.push(cyl(.02, .02, .7, 0, 3.9, z, IRON, 4, 5), cone(.42, .28, 0, 3.72, z, '#3c4a44', 4, 12), ball(.1, 0, 3.72, z, '#6a5a3a', 7, 8)); this.lid.add(new THREE.Mesh(mergeGeometries(g), mat)); scene.add(this.lid); }
    this.walls((side, w) => {
      const g = [box(w, 4.6, .3, 0, 2.3, -.17, PLASTER, 0), box(w, 1.5, .06, 0, .75, .02, DADO, 0), box(w, .1, .1, 0, 1.53, .06, '#3b4a46', 2), box(w, .2, .1, 0, .1, .06, '#2e322f', 2)], lit = [];
      for (let i = 0; i < w * .5; i++) g.push(bit(new THREE.CircleGeometry(.05 + R() * .2, 9), R() < .5 ? '#77786e' : '#96968a', 0, (R() - .5) * (w - 1), 1.7 + R() * 2.7, .002 + i * 4e-5, 0, 0, R() * 6, 1.4, .7, 1));
      if (side === 2) for (let x = -w / 2 + 2.6; x < w / 2 - 1; x += 4.3) { // oeste: as janelas altas, com o luar e a chuva lá fora
        lit.push(box(1.8, 2.5, .03, x, 2.65, .02, '#1f2a3e', 7)); g.push(...sash(x, 2.65, .05, 1.8, 2.5, { frame: '#9a988c', glass: '#1a2436', arch: true }).slice(1)); g.push(box(.5, .9, .5, x + 2.15, .45, .3, '#50524c', 2)); }
      else if (side === 3) for (let x = -w / 2 + 2.6, i = 0; x < w / 2 - 1; x += 4.3, i++) { // leste: as portas dos quartos, algumas abertas
        const open = i % 3 === 1; g.push(box(1.7, 3.0, .12, x, 1.5, .04, '#2a2d2a', 2), box(1.4, 2.8, .06, x, 1.42, .1, open ? '#070809' : '#7a604c', open ? 2 : 0));
        if (open) g.push(box(.08, 2.75, 1.0, x - .74, 1.4, .58, '#7a604c', 0)); else g.push(box(.55, .55, .04, x, 2.15, .15, '#10141a', 2), ball(.07, x + .5, 1.3, .18, '#8a8470', 4, 6));
        g.push(box(.5, .3, .03, x + 1.15, 2.2, .06, '#a8a490', 2)); }
      else { // as pontas: porta de duas folhas
        for (const e of [-1, 1]) g.push(box(1.35, 3.1, .1, e * .72, 1.55, .06, '#6e5646', 0), box(.7, .8, .04, e * .72, 2.3, .13, '#10141a', 2), box(.08, .5, .08, e * .14, 1.35, .15, IRON, 4)); g.push(box(3.4, .3, .2, 0, 3.3, .08, '#3b4a46', 2)); }
      return [g, lit];
    });
    // o que ficou no corredor, encostado nas paredes
    { const g = [];
      const gurney = [box(.8, .12, 1.9, 0, .8, 0, '#8c8a82', 2), box(.7, .12, .5, 0, .93, -.66, '#a6a498', 2)]; for (const a of [-1, 1]) for (const b of [-1, 1]) gurney.push(cyl(.03, .03, .74, a * .34, .06, b * .84, IRON, 4, 6), bit(new THREE.TorusGeometry(.08, .03, 5, 10), IRON, 4, a * .34, .09, b * .84, Math.PI / 2));
      const chair = [box(.55, .08, .55, 0, .55, 0, '#3c3a36', 2), box(.55, .7, .08, 0, .95, -.3, '#3c3a36', 2)]; for (const e of [-1, 1]) chair.push(bit(new THREE.TorusGeometry(.34, .03, 6, 18), IRON, 4, e * .34, .37, -.05, Math.PI / 2), box(.06, .06, .5, e * .3, .78, 0, IRON, 4));
      g.push(...turn(gurney, -4.05, -7.5, .06), ...turn(chair, 3.95, -3.5, -1.2), ...turn(chair.map(q => q.clone()), -3.9, 6.5, 2.0));
      for (let i = 0; i < 60; i++) { const e = i % 2 ? 1 : -1; g.push(box(.1 + R() * .25, .015, .1 + R() * .3, e * (3.5 + R()), .012, (R() - .5) * 25, R() < .6 ? '#a7a392' : '#7b7f78', 2, R() * 6)); }
      add(g); }
    this.rainU = rain(scene, { n: 500, alpha: .0, seed: 21 });
    this.movers.push(() => { const L = lights.pool[3], f = Math.sin(this.t * 2.3) * Math.sin(this.t * 7.1); L.life = L.max = 1; L.r = 8; L.pos.set(0, 3.4, -1); L.col.setRGB(.34, .28, .16).multiplyScalar(f > .55 ? .25 : 1); });
  }
}
