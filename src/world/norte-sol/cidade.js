// Cidade do Norte (1.2): a cidade-fortaleza ao pé do monte. Luta num cruzamento das quatro gangues; cada quarteirão leva a cor de uma
// (vermelho, azul, verde, amarelo). Ao norte, a muralha e as casas subindo o monte. A porta de ferro preta com visor é a do bar de Oren.
// porta: visor(on, instant) abre a portinhola; abrir(on, instant) abre a porta. tempestade(on, instant): o céu vermelho com lua roxa (cena 5).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, cyl, ball, cone, bar, turn, pools, M4 } from '../kit.js';
import { Stage, LOOK, motes, floor } from '../prologo/stage.js';
import { sky, flames, gable } from './comum.js'; import { prep as prep0, G, lights } from '../../render/cel.js'; import { V, rng, damp, lerp, TAU } from '../../core/math.js';

/** as quatro cores de gangue, por quarteirão: nordeste, sudeste, sudoeste, noroeste */
export const GANGS = ['#8e2f30', '#2f4f7e', '#3f6a41', '#a8802c'];
const gangOf = (x, z) => GANGS[x >= 0 ? (z < 0 ? 0 : 1) : (z >= 0 ? 2 : 3)];
const WALLS = ['#a89a84', '#98897a', '#b0a088', '#8d8078'], ROOF = ['#7a4438', '#6c3c34', '#84503c', '#5e4844'], WOOD = '#4a362c', STONE = '#7e756c', IRON = '#14141a', DARK = '#2a2630';
/** a porta: onde fica (ângulo a partir do norte) e a que distância do centro */
export const DOOR = { angle: .62, dist: 16.6 };

/** uma casa virada para +z, de frente em z = 0: térreo de pedra, andar de cima com traves, telhado e janelas; mark: a cor da gangue */
function house(R, w, floors, mark, door = true) {
  const d = 4.2, wall = WALLS[R() * 4 | 0], roof = ROOF[R() * 4 | 0], g = [box(w, 2.6, d, 0, 1.3, -d / 2, STONE, 0)];
  const h = 2.6 + floors * 2.3; g.push(box(w + .3, h - 2.6, d + .3, 0, (h + 2.6) / 2, -d / 2 + .15, wall, 2), box(w + .45, .16, d + .45, 0, 2.62, -d / 2 + .2, WOOD, 2));
  for (let f = 0; f < floors; f++) { const y = 2.6 + f * 2.3; g.push(box(w + .34, .14, .08, 0, y + 2.24, .31, WOOD, 2)); for (let x = -w / 2; x <= w / 2 + .01; x += w / 3) g.push(box(.13, 2.3, .08, x, y + 1.15, .31, WOOD, 2));
    for (let i = 0; i < 3; i++) { const x = -w / 3 + i * w / 3, lit = R() < .12; g.push(box(.78, 1.0, .06, x, y + 1.15, .33, lit ? '#e8b070' : DARK, lit ? 7 : 2), box(.06, 1.0, .08, x, y + 1.15, .34, WOOD, 2), box(.92, .1, .2, x, y + .6, .36, WOOD, 2)); } }
  g.push(gable(w + .9, 1.6 + R() * .9, d + 1.0, 0, h, -d / 2 + .15, roof, Math.PI / 2 * (R() < .4 ? 0 : 1)));
  if (R() < .6) g.push(box(.5, 1.6, .5, w * .3, h + 1.2, -d * .7, STONE, 0));
  if (door) { const x = (R() < .5 ? -1 : 1) * w * .22; g.push(box(1.05, 2.05, .08, x, 1.02, .04, WOOD, 2), box(1.3, .16, .16, x, 2.12, .08, '#60564e', 0)); g.push(box(.7, .8, .06, -x, 1.5, .04, DARK, 2), box(.85, .1, .18, -x, 1.05, .09, '#60564e', 0)); }
  if (mark) { // o pano da gangue pendurado numa vara, e a marca pintada na parede
    const x = (R() - .5) * (w - 1.6); g.push(bar(V(x - .6, 3.55, .35), V(x + .6, 3.55, .65), .035, .035, WOOD, 2, 5), box(.95, 1.25, .03, x, 2.9, .52, mark, 5, 0, (R() - .5) * .06), cone(.28, .42, x - .18, 1.9, .52, mark, 5, 3), cone(.2, .34, x + .25, 1.98, .52, mark, 5, 3));
    for (let i = 0; i < 3; i++) g.push(box(.09, .75, .02, -w * .42 + i * .2, 1.55 + R() * .1, .02, mark, 2, 0, -.5));
  }
  return g;
}
/** tralha de rua: barris, caixotes, um cano e um taco encostados */
function clutter(R, mark) {
  const g = []; for (let i = 0; i < 2; i++) { const x = -.7 + i * .72 + R() * .1; g.push(cyl(.32, .32, .9, x, 0, 0, '#5c4434', 2, 11), cyl(.335, .335, .06, x, .18, 0, IRON, 4, 11), cyl(.335, .335, .06, x, .66, 0, IRON, 4, 11)); }
  g.push(box(.7, .6, .6, .9, .3, .1, '#6e5640', 2, R() - .5), box(.5, .45, .45, .95, .83, .1, '#62503c', 2, R()), bar(V(-1.35, .02, .25), V(-1.15, 1.35, -.05), .035, .035, '#6a6e78', 4, 6), bar(V(1.45, .02, .3), V(1.3, .95, 0), .028, .06, '#7a5c3c', 2, 7), box(.34, .06, .34, -.7, .93, 0, mark, 5, .4));
  return g;
}

export class NorthCity extends Stage {
  get looks() { return [LOOK([1.08, .94, .76], [.40, .38, .52], [.22, .21, .34], [1.35, 1.1, .8], [.56, .55, .62])]; }
  get dust() { return '#8a7c6e'; }
  build(scene) {
    this.begin(scene, 13.5); this.camR = 15.6; this.far = 30; const add = this.add, R = rng(131);
    // o calçamento e as quatro ruas
    { const g = [prep0(floor(150, 0), '#7a7068', 8)]; for (let i = 0; i < 260; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 16; g.push(box(.3 + R() * .8, .012, .25 + R() * .55, Math.sin(a) * d, .004 + R() * .003, Math.cos(a) * d, ['#857a70', '#6e655e', '#7f766e'][R() * 3 | 0], 2, R() * 6)); }
      // sarjetas que marcam o cruzamento
      for (const s of [-1, 1]) for (const [a, b] of [[4.2, 60], [-60, -4.2]]) { g.push(box(.22, .04, b - a, s * 4.2, .02, (a + b) / 2, '#5c544e', 0), box(b - a, .04, .22, (a + b) / 2, .02, s * 4.2, '#5c544e', 0)); }
      add(g, false); }
    // o primeiro anel de casas, entre as quatro ruas; a da porta é feita à parte
    { const g = []; for (let q = 0; q < 4; q++) for (const [off, dist] of [[.50, 18.6], [.78, 17.8], [1.07, 18.6]]) { const a = q * Math.PI / 2 + off; if (Math.abs(a - DOOR.angle) < .2 || (q === 0 && off === .50)) continue; const x = Math.sin(a) * dist, z = -Math.cos(a) * dist, ry = Math.atan2(-x, -z), mark = gangOf(x, z); g.push(...turn(house(R, 4.4 + R() * .5, 1 + (R() < .45), mark), x, z, ry)); const cd = dist - 1.5, ca = a + .09; g.push(...turn(clutter(R, mark), Math.sin(ca) * cd, -Math.cos(ca) * cd, ry)); }
      // as casas que seguem pelas ruas
      for (let q = 0; q < 4; q++) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const along = 21 + i * 4.8, side = 6.2 + R() * .8, ang = q * Math.PI / 2, f = V(Math.sin(ang), 0, -Math.cos(ang)), l = V(-f.z, 0, f.x); if (q === 0 && i > 3) continue; const x = f.x * along + l.x * s * side, z = f.z * along + l.z * s * side; g.push(...turn(house(R, 4.3, 1 + (R() < .5), R() < .4 ? gangOf(x, z) : null, false), x, z, Math.atan2(-l.x * s, -l.z * s))); }
      // o segundo anel, mais alto, só telhados e paredes
      for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 27 + R() * 24, x = Math.sin(a) * d, z = -Math.cos(a) * d; if (Math.abs(x) < 9.5 || Math.abs(z) < 9.5) continue; const w = 3.5 + R() * 3, h = 4 + R() * 5; g.push(box(w, h, w * .8, x, h / 2, z, WALLS[R() * 4 | 0], 2, a), gable(w + .6, 1.4 + R() * 1.4, w * .8 + .6, x, h, z, ROOF[R() * 4 | 0], a)); for (let k = 0; k < 3; k++) g.push(box(.6, .8, .05, x - Math.sin(a) * (w * .41) + Math.cos(a) * (k - 1) * w * .28, h * .66, z + Math.cos(a) * (w * .41) + Math.sin(a) * (k - 1) * w * .28, DARK, 2, a)); }
      this.ring(g); }
    // varais de bandeirolas das quatro cores atravessando as ruas
    { const g = []; for (let q = 0; q < 4; q++) for (const along of [19.5, 26]) { const a = q * Math.PI / 2, f = V(Math.sin(a), 0, -Math.cos(a)), l = V(-f.z, 0, f.x), P = k => f.clone().multiplyScalar(along).addScaledVector(l, -6 + 12 * k).setY(5.4 - Math.sin(k * Math.PI) * .7); for (let i = 0; i < 14; i++) { const p = P(i / 14), n = P((i + 1) / 14); g.push(bar(p, n, .02, .02, DARK, 2, 4)); if (i) g.push(box(.34, .42, .02, p.x, p.y - .24, p.z, gangOf(p.x, p.z), 5, -a)); } } add(g, false); }
    this.door_(R); this.fortress_(R); this.mountain_(R);
    // lampiões nas quatro esquinas
    { const g = [], L = []; for (const [sx, sz] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) for (const [x, z] of [[4.9, 13.9], [13.9, 4.9]]) { const px = sx * x, pz = sz * z; g.push(cyl(.16, .12, .4, px, 0, pz, IRON, 4, 8), cyl(.055, .045, 2.9, px, 0, pz, IRON, 4, 7), box(.3, .42, .3, px, 3.1, pz, '#e8b068', 7), cone(.3, .24, px, 3.3, pz, IRON, 4, 4)); L.push([px, 3.1, pz, .9]); } add(g); this.lampioes = flames(scene, L, [.7, .42, .16]); }
    this.skyU = sky(scene, { top: [.30, .44, .68], low: [.76, .70, .66], cloud: [.93, .86, .80], cover: .55, moon: [.62, .34, .95] });
    this.dustU = motes(scene, { n: 110, box: [30, 7, 30], color: '#d8c8b0', size: .03, vel: [.35, .04, .1], alpha: .35 });
    this.rubro = this.rubroTo = 0; this.visorK = this.visorTo = 0; this.leafK = this.leafTo = 0; this.movers.push(dt => this.live_(dt)); this.live_(0);
  }
  /** a porta de ferro preta com visor, na fachada de pedra */
  door_(R) {
    const { angle: a, dist } = DOOR, x = Math.sin(a) * dist, z = -Math.cos(a) * dist, ry = -a, mark = '#4a4440';
    const g = [box(2.3, 5.2, 4, -2.35, 2.6, -2, STONE, 0), box(2.3, 5.2, 4, 2.35, 2.6, -2, STONE, 0), box(2.4, 2.3, 4, 0, 4.05, -2, STONE, 0), box(2.4, 2.9, 3, 0, 1.45, -2.9, '#0c0a0c', 2), box(7.4, .3, 4.5, 0, 5.3, -2, '#60564e', 0), gable(7.8, 2.2, 5, 0, 5.45, -2, ROOF[1], 0),
      box(.3, 3.0, .35, -1.05, 1.5, .08, '#60564e', 0), box(.3, 3.0, .35, 1.05, 1.5, .08, '#60564e', 0), box(2.5, .36, .4, 0, 3.02, .1, '#60564e', 0), box(2.6, .14, 1.0, 0, .07, .4, '#60564e', 0),
      box(1.0, 1.1, .06, -2.4, 3.5, .03, DARK, 2), box(1.0, 1.1, .06, 2.4, 3.5, .03, DARK, 2), box(1.2, .12, .22, -2.4, 2.9, .08, WOOD, 2), box(1.2, .12, .22, 2.4, 2.9, .08, WOOD, 2),
      bar(V(1.55, 2.9, .05), V(1.55, 2.9, .5), .03, .03, IRON, 4, 5), box(.26, .36, .26, 1.55, 2.62, .5, '#e8b068', 7), cone(.26, .2, 1.55, 2.8, .5, IRON, 4, 4), ...turn(clutter(R, mark), -2.7, .55)];
    this.add(turn(g, x, z, ry)); const L = []; const p = V(1.55, 2.62, .5).applyMatrix4(M4(x, 0, z, ry)); L.push([p.x, p.y, p.z, 1.1]); flames(this.scene, L);
    // a folha da porta gira na dobradiça da esquerda; o visor desliza para o lado
    const hinge = new THREE.Group(); hinge.position.copy(V(-.9, 0, .02).applyMatrix4(M4(x, 0, z, ry))); hinge.rotation.y = ry; this.scene.add(hinge);
    const slot = (y, h) => box(1.8, h, .14, .9, y, 0, IRON, 4);
    const leaf = [slot(.89, 1.78), slot(2.44, 1.0), box(.65, .16, .14, .325, 1.86, 0, IRON, 4), box(.65, .16, .14, 1.475, 1.86, 0, IRON, 4)];
    for (const y of [.35, 1.35, 2.55]) { leaf.push(box(1.74, .14, .05, .9, y, .09, '#22222a', 4)); for (let i = 0; i < 8; i++) leaf.push(ball(.03, .16 + i * .21, y, .12, '#5a5a66', 4, 6)); }
    for (const k of [-.28, 0, .28]) leaf.push(box(.025, .17, .03, .9 + k * .8, 1.86, .075, '#3a3a44', 4));
    leaf.push(box(.54, .03, .06, .9, 1.95, .07, '#4a4a56', 4), box(.54, .03, .06, .9, 1.77, .07, '#4a4a56', 4), bit(new THREE.TorusGeometry(.11, .022, 6, 14), '#5a5a66', 4, 1.5, 1.2, .12));
    const door = new THREE.Mesh(mergeGeometries(leaf), this.mat); door.layers.enable(1); hinge.add(door); this.hinge = hinge; this.hingeY = ry;
    this.slide = new THREE.Mesh(box(.54, .18, .04, .9, 1.86, -.04, '#1c1c24', 4), this.mat); hinge.add(this.slide);
    this.glow_ = new THREE.Mesh(box(.5, .16, .02, .9, 1.86, -.12, '#c8884a', 7), this.mat); hinge.add(this.glow_);
    this.doorAt = V(0, 0, 1.2).applyMatrix4(M4(x, 0, z, ry));
  }
  /** a muralha e o portão ao norte */
  fortress_(R) {
    const g = [], z = -45, C = '#8e8070', D = '#74685e';
    for (const s of [-1, 1]) { g.push(box(46, 10, 3, s * 28, 5, z, C, 0), box(46, .5, 3.6, s * 28, 10.2, z, D, 0)); for (let i = 0; i < 24; i++) g.push(box(1.0, .9, .5, s * (6 + i * 1.9), 10.9, z + 1.4, C, 0));
      for (const x of [6, 22, 40]) { g.push(cyl(2.5, 2.3, 15, s * x, 0, z + .5, C, 0, 10), cyl(2.8, 2.8, .7, s * x, 15, z + .5, D, 0, 10), cone(3.0, 3.8, s * x, 15.6, z + .5, ROOF[0], 2, 10)); for (let k = 0; k < 3; k++) g.push(box(.35, .9, .1, s * x + (k - 1) * 1.1, 12.4, z + 2.85 - Math.abs(k - 1) * .3, DARK, 2)); } }
    g.push(box(9, 5.4, 3, 0, 10.3, z, C, 0), bit(new THREE.TorusGeometry(3.6, .45, 6, 20, Math.PI), D, 0, 0, 4.0, z + 1.6), box(9.6, .6, 3.6, 0, 13.2, z, D, 0), gable(10, 3.0, 3.6, 0, 13.5, z, ROOF[1], Math.PI / 2));
    this.add(g, false);
  }
  /** o monte: a rocha e a cidade que sobe por ele em patamares */
  mountain_(R) {
    const g = [], CX = 0, CZ = -128, BASE = 66, H = 70, rad = y => BASE * Math.pow(Math.max(0, 1 - y / H), 1.25) + 3;
    const cone_ = new THREE.CylinderGeometry(3, rad(0), H, 40, 16, true).toNonIndexed(), p = cone_.attributes.position, key = new Map();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + H / 2, z = p.getZ(i), a = Math.atan2(x, z), k = `${a.toFixed(2)},${y.toFixed(1)}`; if (!key.has(k)) key.set(k, 1 + (R() - .5) * .14); const r = Math.abs(a - Math.PI) < .001 || Math.abs(a + Math.PI) < .001 ? rad(y) : rad(y) * key.get(k); p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r); }
    cone_.computeVertexNormals(); g.push(prep0(cone_.translate(CX, 0, CZ), '#6c6868', 1), cone(4, 9, CX, H - 1, CZ, '#5e5a5e', 1, 7), cone(7, 16, CX + 22, 34, CZ + 2, '#636064', 1, 6));
    for (let i = 0; i < 620; i++) { const y = Math.pow(R(), 1.5) * 44 + 1, a = (R() - .5) * 2.6, r = rad(y) + .3, x = CX + Math.sin(a) * r, z = CZ + Math.cos(a) * r, w = 1.4 + R() * 1.8, h = 1.2 + R() * 2.2; g.push(box(w, h, w, x, y + h / 2 - .4, z, ['#b4a48e', '#a4947e', '#bcae98', '#97897c'][R() * 4 | 0], 2, a), gable(w + .3, .7 + R() * .8, w + .3, x, y + h - .4, z, ROOF[R() * 4 | 0], a)); }
    for (const y of [9, 20, 31, 42]) for (let i = 0; i < 40; i++) { const a = (i / 39 - .5) * 2.8, r = rad(y) + 1.4, a2 = ((i + 1) / 39 - .5) * 2.8, x = CX + Math.sin(a) * r, z = CZ + Math.cos(a) * r; g.push(box(Math.abs(a2 - a) * r * 1.05, 1.4, .8, x, y, z, '#85786a', 0, a)); if (i % 7 === 0) g.push(cyl(1.0, .9, 3.6, x, y - .8, z, '#8e8070', 0, 8), cone(1.3, 1.8, x, y + 2.7, z, ROOF[0], 2, 8)); }
    // os ombros do monte, para ele não ser um cone só
    for (const [dx, dz, r, h] of [[-52, 10, 34, 36], [46, -4, 30, 44], [-30, -14, 24, 50]]) g.push(cone(r, h, CX + dx, -2, CZ + dz, '#716c6c', 1, 9), cone(r * .25, h * .25, CX + dx, h * .75 - 1.6, CZ + dz, '#625e62', 1, 9));
    this.add(g, false);
  }
  /** abre a portinhola do visor */
  visor(on = true, instant = false) { this.visorTo = on ? 1 : 0; if (instant) { this.visorK = this.visorTo; this.live_(0); } }
  /** abre a porta */
  abrir(on = true, instant = false) { this.leafTo = on ? 1 : 0; if (instant) { this.leafK = this.leafTo; this.live_(0); } }
  /** o céu vira tempestade vermelha com lua roxa */
  tempestade(on = true, instant = false) { this.rubroTo = on ? 1 : 0; if (instant) { this.rubro = this.rubroTo; this.live_(0); } }
  resetTower() { super.resetTower(); this.visor(false, true); this.abrir(false, true); this.tempestade(false, true); }
  live_(dt) {
    this.visorK = damp(this.visorK, this.visorTo, 9, dt); this.leafK = damp(this.leafK, this.leafTo, 3, dt); this.rubro = damp(this.rubro, this.rubroTo, 1.2, dt);
    this.slide.position.x = this.visorK * .52; this.glow_.visible = this.visorK > .05 || this.leafK > .05;
    const h = this.hingeY + this.leafK * -1.7; if (Math.abs(h - this.hinge.rotation.y) > 1e-3) { this.hinge.rotation.y = h; this.shadowDirty = true; }
    const k = this.rubro, U = this.skyU, mix = (c, a, b) => c.setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
    mix(U.top.value, [.30, .44, .68], [.09, .02, .07]); mix(U.low.value, [.76, .70, .66], [.46, .10, .10]); mix(U.cloud.value, [.93, .86, .80], [.62, .14, .13]); U.cover.value = lerp(.55, .85, k); U.speed.value = lerp(.008, .05, k); U.moonK.value = k;
    if (k > .001) { const m = (u, a, b) => u.value.setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); m(G.uSunCol, [1.08, .94, .76], [.80, .42, .52]); m(G.uShade, [.40, .38, .52], [.30, .14, .30]); m(G.uDeep, [.22, .21, .34], [.14, .05, .18]); m(G.uRimCol, [1.35, 1.1, .8], [1.5, .5, 1.4]); m(G.uFogCol, [.56, .55, .62], [.34, .08, .12]); }
    G.uFog.value.set(28, 230, .80);
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 5 + this.leafK * 2; L.pos.copy(this.doorAt).setY(2.2); L.col.setRGB(.55, .32, .14).multiplyScalar(.7 + this.leafK * .5);
  }
}
