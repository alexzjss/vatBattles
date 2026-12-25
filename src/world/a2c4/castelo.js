// C13, o Castelo Infinito: a mansão voadora vista de fora, com o caminho de escadas, e o salão lá dentro, cercado de
// salas soltas em todas as posições. As salas só se movem entre as etapas da luta: reconfigurar(etapa) faz a cena.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Stage, LOOK, motes, darkSky } from '../prologo/stage.js';
import { sky, deadTree } from '../ato1b/comum.js';
import { box, bit, cyl, cone, ball, bar, turn } from '../kit.js';
import { prep, lights } from '../../render/cel.js'; import { V, rng, clamp, smooth, TAU } from '../../core/math.js';
import { boulder, chain, sash, ground, band } from './comum.js';

const WOOD = '#6a4c38', WOOD2 = '#503828', PLANK = '#775840', WALL = '#8a7a70', TRIM = '#2a2126', STONE = '#55535f', IRON = '#26242c', SLATE = '#24242e', AMBER = '#8a5a2a';

/** uma sala aberta na frente (+z): piso, três paredes, forro, porta, janela e um móvel. Centrada na origem */
function chamber(R, w, h, d) {
  const g = [], y = -h / 2;
  g.push(box(w, .3, d, 0, y, 0, PLANK, 0), box(w, .3, d, 0, -y, 0, WOOD2, 2), box(w, h, .3, 0, 0, -d / 2, WALL, 2));
  for (const e of [-1, 1]) g.push(box(.3, h, d, e * w / 2, 0, 0, WALL, 2), box(.34, h + .2, .34, e * w / 2, 0, d / 2, TRIM, 2));
  g.push(box(w + .4, .3, .34, 0, -y, d / 2, TRIM, 2), box(w + .4, .34, .34, 0, y, d / 2, TRIM, 2));
  for (let x = -w / 2 + .6; x < w / 2; x += 1.1) g.push(box(.1, h * .34, .08, x, y + h * .18, -d / 2 + .2, WOOD, 0));
  g.push(box(w - .3, .12, .12, 0, y + h * .36, -d / 2 + .22, TRIM, 2));
  const door = R() < .5 ? -1 : 1;
  g.push(box(1.3, 2.3, .1, door * w * .24, y + 1.3, -d / 2 + .2, WOOD, 0), box(1.6, .16, .18, door * w * .24, y + 2.55, -d / 2 + .24, TRIM, 2), ball(.07, door * w * .24 - .42, y + 1.25, -d / 2 + .3, '#8a7a4a', 4, 6));
  g.push(...sash(-door * w * .22, y + h * .56, -d / 2 + .2, 1.3, 1.6, { frame: TRIM, lit: R() < .75 ? AMBER : null }));
  const k = R(), x = -door * w * .18, z = -d * .12;
  if (k < .35) { g.push(box(1.7, .12, 1.0, x, y + .95, z, WOOD, 0)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(box(.1, .8, .1, x + a * .72, y + .52, z + b * .38, WOOD2, 2)); }
  else if (k < .65) { g.push(box(1.6, 2.4, .5, -door * w * .36, y + 1.35, -d / 2 + .5, WOOD2, 0)); for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) g.push(box(.12, .44, .34, -door * w * .36 - .6 + j * .17, y + .7 + i * .66, -d / 2 + .72, ['#4a2a2c', '#2c3a44', '#4a442c', '#35283a'][(i + j) % 4], 2)); }
  else g.push(box(2.0, .4, 1.1, x, y + .42, z, WOOD2, 0), box(1.9, .26, 1.0, x, y + .72, z, '#6c6660', 2), box(.14, 1.1, 1.1, x - 1.0, y + .7, z, WOOD, 0));
  return g;
}
/** um lance de escada com corrimão, centrado, subindo para -z */
function flight(n = 14, w = 2.6, rise = .34, run = .5, stone = false) {
  const g = [], H = n * rise, L = n * run, c = stone ? STONE : PLANK, m = stone ? 2 : 0;
  for (let i = 0; i < n; i++) g.push(box(w, .14, run * 1.15, 0, -H / 2 + (i + .5) * rise, L / 2 - (i + .5) * run, c, m));
  for (const e of [-1, 1]) {
    g.push(bar(V(e * w / 2, -H / 2 - .1, L / 2), V(e * w / 2, H / 2 - .1, -L / 2), .14, .14, stone ? STONE : WOOD2, 2, 6), bar(V(e * w / 2, -H / 2 + 1.0, L / 2), V(e * w / 2, H / 2 + 1.0, -L / 2), .06, .06, IRON, 2, 5));
    for (let i = 0; i <= n; i += 2) g.push(cyl(.04, .04, 1.05, e * w / 2, -H / 2 + i * rise, L / 2 - i * run, IRON, 2, 5));
  }
  return g;
}
/** gaiola de elevador pendurada; a origem é o piso dela */
function cage() {
  const g = [box(3, .22, 3, 0, 0, 0, PLANK, 0), box(3.2, .16, 3.2, 0, 3.0, 0, IRON, 2)];
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(box(.14, 3, .14, a * 1.45, 1.5, b * 1.45, IRON, 2), bar(V(a * 1.45, 3.05, b * 1.45), V(0, 4.3, 0), .05, .05, IRON, 2, 5));
  for (let i = -2; i <= 2; i++) for (const e of [-1, 1]) g.push(box(.05, 1.1, .05, i * .55, .65, e * 1.45, IRON, 2), box(.05, 1.1, .05, e * 1.45, .65, i * .55, IRON, 2));
  for (const e of [-1, 1]) g.push(box(3, .08, .08, 0, 1.2, e * 1.45, IRON, 2), box(.08, .08, 3, e * 1.45, 1.2, 0, IRON, 2));
  g.push(...chain(V(0, 4.3, 0), V(0, 34, 0), .2));
  return g;
}

export class InfiniteHall extends Stage {
  get looks() { return [LOOK([1.35, 1.14, .96], [.56, .47, .62], [.32, .26, .44], [1.6, 1.2, .9], [.13, .10, .14]), LOOK([1.18, 1.12, 1.16], [.50, .48, .72], [.28, .27, .50], [1.2, 1.15, 1.45], [.09, .11, .18]), LOOK([1.30, .98, .92], [.58, .40, .56], [.32, .20, .38], [1.7, .9, .8], [.17, .08, .11])]; }
  get dust() { return '#8a7868'; }
  build(scene) {
    const mat = this.begin(scene, 15); this.camR = 19.5; this.far = 40; this.etapas = 3; const add = this.add, R = rng(131);
    darkSky(scene, '#0b0910');
    // o tablado: tábuas largas, bordadura de pedra e, por baixo, o madeirame
    { const g = []; const S = 19; for (let x = -S; x < S; x += .9) { const half = Math.sqrt(Math.max(0, S * S - (x + .45) ** 2)); let z = -half; while (z < half) { const l = Math.min(half - z, 3 + R() * 4); g.push(box(.86, .2, l - .04, x + .45, -.1, z + l / 2, ['#4e3a2c', '#56412f', '#48342a'][R() * 3 | 0], 0)); z += l; } }
      g.push(band(15.6, 16.1, TRIM, 2, .006), band(5.0, 5.2, '#2e211b', 2, .006));
      for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; g.push(box(2.55, .5, .8, Math.sin(a) * 19.1, -.2, Math.cos(a) * 19.1, STONE, 0, a)); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.push(box(.5, 5, .6, Math.sin(a) * 17.5, -2.8, Math.cos(a) * 17.5, WOOD2, 2, a), bar(V(Math.sin(a) * 17.5, -5.2, Math.cos(a) * 17.5), V(Math.sin(a) * 2, -10, Math.cos(a) * 2), .18, .18, WOOD2, 2, 5)); }
      add(g, false); }
    // balaustrada baixa na beira, quebrada em quatro lados, e lampiões
    { const g = [], wick = []; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; if (i % 18 < 4) continue; const x = Math.sin(a) * 17.9, z = Math.cos(a) * 17.9; g.push(box(.16, .9, .16, x, .45, z, WOOD, 0, a), box(1.6, .12, .2, x, .95, z, WOOD2, 2, a)); }
      for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, x = Math.sin(a) * 18.3, z = Math.cos(a) * 18.3; g.push(cyl(.09, .07, 2.2, x, 0, z, IRON, 2, 6), cyl(.22, .28, .1, x, 2.2, z, IRON, 2, 6), box(.26, .34, .26, x, 2.47, z, '#a86a2c', 7), cone(.3, .24, x, 2.64, z, IRON, 2, 4)); wick.push([x, z]); }
      add(g); }
    // as salas soltas e as escadas: cada uma com uma posição por etapa
    this.rooms = [];
    const module = (geo, i, of, ringR, ry0, loose) => {
      const m = new THREE.Mesh(mergeGeometries(geo), mat); m.frustumCulled = false; scene.add(m);
      const spots = [0, 1, 2].map(e => { const Q = rng(900 + i * 17 + e * 101), a = (i + e * 2.35 + (Q() - .5) * .55) / of * TAU, d = ringR + (Q() - .3) * 6 + (e === 1 ? 2 : 0), y = -9 + ((i * 7 + e * 5) % of) / of * 30 + (Q() - .5) * 3, roll = [0, 0, Math.PI / 2, -Math.PI / 2, Math.PI][(i + e * 2) % 5], tip = loose && (i + e) % 4 === 0 ? (Q() < .5 ? .5 : -.5) * Math.PI : 0;
        return { p: V(Math.sin(a) * d, y, Math.cos(a) * d), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, a + Math.PI + ry0 + (Q() - .5) * .5, roll, 'YXZ')) }; });
      this.rooms.push({ m, spots, from: { p: V(), q: new THREE.Quaternion() }, delay: (i % 7) * .22, bob: R() * TAU });
    };
    for (let i = 0; i < 22; i++) module(chamber(R, 7 + R() * 3, 4.8 + R(), 4 + R() * 1.5), i, 22, 28, 0, false);
    for (let i = 0; i < 16; i++) module(chamber(R, 5 + R() * 3, 4, 4), i + 30, 16, 42, 0, false);
    for (let i = 0; i < 14; i++) module(flight(12 + (i % 3) * 4), i + 60, 14, 25.5, Math.PI / 2, true);
    // a torre de escada em caracol, o marco do fundo
    { const g = []; const X = 0, Z = -38; g.push(cyl(1.5, 1.5, 64, X, -28, Z, STONE, 0, 12)); for (let i = 0; i < 130; i++) { const a = i * .34, y = -24 + i * .4; g.push(box(3.6, .22, 1.1, X + Math.cos(a) * 3.0, y, Z - Math.sin(a) * 3.0, i % 2 ? PLANK : WOOD, 0, a)); if (i % 3 === 0) g.push(cyl(.05, .05, 1.0, X + Math.cos(a) * 4.7, y, Z - Math.sin(a) * 4.7, IRON, 2, 5)); }
      for (let y = -18; y < 30; y += 9) g.push(cyl(2.1, 2.1, .6, X, y, Z, TRIM, 2, 12), box(.7, 1.3, .2, X, y + 3, Z + 1.55, AMBER, 7)); add(g, false); }
    // correntes paradas e os elevadores
    { const g = []; for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * TAU + R() * .2, d = 22 + R() * 3, x = Math.sin(a) * d, z = Math.cos(a) * d, y = -2 + R() * 10; g.push(...chain(V(x, 36, z), V(x + (R() - .5) * 2, y, z + (R() - .5) * 2), .22)); g.push(box(.5, .7, .5, x, y - .3, z, IRON, 2)); } add(g, false); }
    { const geo = mergeGeometries(cage()); this.lifts = [[-2.55, 22.5, 1], [-.75, 23, 5], [.9, 22.5, -2], [2.3, 23, 3]].map(([a, d, y], i) => { const m = new THREE.Mesh(geo, mat); m.position.set(Math.sin(a) * d, y, Math.cos(a) * d); m.rotation.y = a; m.frustumCulled = false; scene.add(m); return { m, y, p: i * 1.9 }; }); }
    motes(scene, { n: 320, box: [40, 16, 40], y: 0, color: '#c9a070', size: .03, vel: [.05, .12, 0], sway: .6, alpha: .5 });
    /** ponto para a câmera da cena em que as salas giram */
    this.vista = { pos: V(0, 7.5, 14), look: V(0, 4, -20), fov: 62 };
    this.etapa = 0; this.turning = null; this.place(0); this.movers.push(dt => this.live_(dt));
  }
  place(n) { for (const r of this.rooms) { r.m.position.copy(r.spots[n].p); r.m.quaternion.copy(r.spots[n].q); } }
  /** leva as salas para a disposição da etapa n (0, 1 ou 2). Devolve quantos segundos a cena leva; instant põe no lugar sem cena */
  reconfigurar(n, instant) {
    n = clamp(n | 0, 0, 2);
    if (instant) { this.etapa = n; this.turning = null; this.place(n); this.shadowDirty = true; return 0; }
    if (n === this.etapa && !this.turning) return 0;
    this.etapa = n; for (const r of this.rooms) { r.from.p.copy(r.m.position); r.from.q.copy(r.m.quaternion); }
    this.turning = { t: 0, len: 4.2 }; return this.turning.len;
  }
  entered(n, instant) { this.reconfigurar(n, instant); }
  live_(dt) {
    const T = this.turning;
    if (T) {
      T.t += dt; const n = this.etapa, span = T.len - 1.4;
      for (const r of this.rooms) { const k = smooth(0, 1, clamp((T.t - r.delay) / span, 0, 1)); r.m.position.lerpVectors(r.from.p, r.spots[n].p, k); r.m.quaternion.slerpQuaternions(r.from.q, r.spots[n].q, k); }
      if (T.t >= T.len) this.turning = null;
    }
    for (const l of this.lifts) l.m.position.y = l.y + Math.sin(this.t * .23 + l.p) * 4;
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 16; L.pos.set(-9, 4, -9); L.col.setRGB(.5, .28, .12).multiplyScalar(.9 + .06 * Math.sin(this.t * 9) * Math.sin(this.t * 5.3));
  }
}

export class FlyingManor extends Stage {
  get looks() { return [LOOK([.66, .72, .88], [.34, .38, .55], [.19, .21, .36], [.95, 1.1, 1.45], [.20, .24, .34])]; }
  get dust() { return '#6c6a70'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 19; this.far = 33; const add = this.add, R = rng(137);
    this.skyM = sky(scene, { top: [.035, .05, .10], low: [.22, .27, .38], cloud: [.30, .35, .46], shade: [.07, .09, .15], cover: .85, speed: 2.4 });
    // o morro: terra batida, o caminho de lajes e pedras com musgo
    add(new THREE.Mesh(ground(90, '#3b4038', 9, -.01), mat), false);
    { const g = []; for (let z = 17; z > -15; z -= 1.35) for (const e of [-1, 0, 1]) g.push(box(1.25 + R() * .25, .05, 1.1, e * 1.45 + (R() - .5) * .25, .012, z + (R() - .5) * .25, ['#4a4a4a', '#424344', '#525050'][R() * 3 | 0], 2, (R() - .5) * .2));
      for (let i = 0; i < 190; i++) { const a = R() * TAU, d = 14.6 + R() * R() * 26, x = Math.sin(a) * d, z = Math.cos(a) * d, s = .35 + R() * R() * 2.2 * clamp((d - 15) / 8); if (Math.abs(x) < 3.4 && z < 0) continue; g.push(boulder(400 + i, x, s * .12, z, s, s * .6, s * .9, R() < .35 ? '#35422f' : '#45444c')); }
      for (const [x, z, h] of [[-19, -9, 9], [-22, 6, 8], [20, -12, 10], [23, 9, 7], [-15, -23, 8], [16, -25, 9], [-27, -20, 11], [28, -4, 9], [-9, 24, 7], [13, 22, 8]]) g.push(...deadTree(x, z, h, R, { c: '#2a2426' }));
      add(g); }
    // a mansão que voa: três corpos de telhado íngreme, torres em ponta e a escada de ferro em zigue-zague na fachada
    { const g = [], W = '#57535e', W2 = '#47444f', T = '#77727c';
      const roofAt = (x, y, z, w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - .4, 0); s.lineTo(0, h); s.lineTo(w / 2 + .4, 0); s.closePath(); const t = new THREE.ExtrudeGeometry(s, { depth: d + .5, bevelEnabled: false }).translate(0, 0, -(d + .5) / 2); t.computeVertexNormals(); return [bit(t, SLATE, 2, x, y, z), cyl(.07, .03, 1.6, x, y + h - .2, z + d / 2, IRON, 2, 5)]; };
      const wing = (x, y, z, w, h, d, rh) => { g.push(box(w, h, d, x, y + h / 2, z, W, 0), ...roofAt(x, y + h, z, w, rh, d)); for (let fy = y + 1.8; fy < y + h - 1; fy += 3) for (let fx = x - w / 2 + 1.1; fx < x + w / 2 - .7; fx += 2.1) g.push(...sash(fx, fy, z + d / 2 + .03, .85, 1.6, { frame: T, lit: R() < .28 ? '#b8782e' : null, arch: true })); g.push(box(w + .5, .3, d + .5, x, y + h, z, T, 2), box(w + .5, .4, d + .5, x, y + .1, z, T, 2), ...sash(x, y + h + rh * .34, z + d / 2 + .28, .8, 1.1, { frame: T, arch: true })); };
      wing(0, 0, 0, 9, 10, 8, 6); wing(-8, 0, -.8, 7, 7.5, 7, 4.2); wing(8, 0, -.8, 7, 8.5, 7, 4.6);
      for (const [x, h, r] of [[-12, 12, 1.6], [12, 13.5, 1.5], [-4.6, 15, 1.2], [4.6, 13, 1.0]]) { g.push(cyl(r, r, h, x, 0, 1.6, W2, 0, 8), cyl(r * 1.25, r * 1.25, .4, x, h, 1.6, T, 2, 8), cone(r * 1.3, r * 3.6, x, h + .4, 1.6, SLATE, 2, 8), cyl(.05, .02, 1.4, x, h + r * 3.6 + .2, 1.6, IRON, 2, 5)); for (let y = 4; y < h - 1; y += 3.2) g.push(box(.4, 1.1, .12, x, y, 1.6 + r, '#10141c', 2)); }
      g.push(box(2.0, 3.2, .3, 0, 1.6, 4.15, '#140f12', 2), box(2.6, .4, .5, 0, 3.4, 4.2, T, 2));
      for (const x of [-4.2, 4.4, -9.5]) g.push(box(.9, 3, .9, x, x === -9.5 ? 12 : 15, -1.5, W2, 0), box(1.1, .3, 1.1, x, x === -9.5 ? 13.6 : 16.6, -1.5, T, 2));
      // a escada de ferro
      for (let i = 0; i < 4; i++) { const y = .6 + i * 2.6, e = i % 2 ? -1 : 1; g.push(box(2.0, .1, 1.3, e * 6.2, y + 2.6, 3.5 + 1.0, IRON, 2), bar(V(e * -1 * -0 + (i % 2 ? 6.2 : 3.2), y, 4.7), V(i % 2 ? 3.2 : 6.2, y + 2.6, 4.7), .1, .1, IRON, 2, 5), bar(V(i % 2 ? 6.2 : 3.2, y + 1.0, 5.1), V(i % 2 ? 3.2 : 6.2, y + 3.6, 5.1), .05, .05, IRON, 2, 5)); for (let k = 0; k < 8; k++) { const x = (i % 2 ? 6.2 - k * .4 : 3.2 + k * .4); g.push(box(.42, .08, .8, x, y + k * .33, 4.7, IRON, 2)); } }
      // o chão arrancado que ela levou junto, e as correntes
      for (let i = 0; i < 46; i++) { const x = (R() - .5) * 25, z = (R() - .5) * 8, k = 1 - Math.abs(x) / 15, s = 1.2 + R() * 2.2 * k; g.push(boulder(700 + i, x, -.9 - R() * 4.5 * k, z, s * 1.2, s, s, i % 3 ? '#3a3638' : '#2f2b2e')); }
      for (let i = 0; i < 9; i++) { const x = -11 + i * 2.75 + R(), z = (R() - .5) * 6, l = 3 + R() * 5; g.push(...chain(V(x, -3 - R() * 2, z), V(x + (R() - .5), -5 - l, z + (R() - .5)), .24)); }
      const m = this.manor = new THREE.Mesh(mergeGeometries(g), mat); m.position.set(0, 6.6, -47); m.frustumCulled = false; scene.add(m); }
    // o caminho de degraus soltos que sobe até a porta
    { const g = []; for (let i = 0; i < 46; i++) { const k = i / 45, z = -15.2 - k * 27, y = .2 + Math.pow(k, 1.15) * 6.3, x = Math.sin(k * 7) * 2.2 * (1 - k); g.push(box(3.0 - k, .3, .75, x, y, z, STONE, 2, Math.sin(k * 9) * .12)); if (i % 4 === 2) g.push(boulder(50 + i, x, y - .7, z, 1.0, .55, .6, '#3a383e')); }
      for (const e of [-1, 1]) g.push(box(.7, 2.4, .7, e * 2.6, 1.2, -14.4, STONE, 0), box(.95, .3, .95, e * 2.6, 2.5, -14.4, STONE, 2), box(.3, .42, .3, e * 2.6, 2.9, -14.4, '#a86a2c', 7));
      add(g, false); }
    // serras no escuro ao longe
    { const g = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + R() * .1, d = 70 + R() * 18; g.push(boulder(800 + i, Math.sin(a) * d, -4, Math.cos(a) * d, 12 + R() * 8, 9 + R() * 12, 10, '#23262f', 25)); } add(g, false); }
    motes(scene, { n: 260, box: [34, 8, 34], y: 0, color: '#8a8f86', size: .05, vel: [1.6, .05, .4], sway: .8, add: false, leaf: true, alpha: .55 });
    this.movers.push(() => { this.manor.position.y = 6.6 + Math.sin(this.t * .45) * .45; this.manor.rotation.z = Math.sin(this.t * .31) * .008; });
  }
}
