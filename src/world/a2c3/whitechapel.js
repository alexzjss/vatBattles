// Whitechapel (2.5): a rua comprida dos becos, à noite, com névoa e lampiões a gás. O sino toca à meia-noite: o relógio da torre marca
// essa hora. Há espaço para correr atrás do Jack (RUA.z) e dois becos sem saída para a investigação (BECOS).
import { THREE, mergeGeometries, Stage, LOOK, motes, box, bit, cyl, ball, cone, bar, tube, glow, turn, sky, roof, prep, G, V, rng, clamp, TAU, flames, barrel, crate, rope } from './comum.js';

/** meia largura e meio comprimento da rua livre, e onde ficam as fachadas */
export const RUA = { x: 5.6, z: 34, casa: 7.3 };
/** os becos: lado (-1 oeste, 1 leste), z do meio, meia largura e até onde vão */
export const BECOS = [{ s: -1, z: -13, w: 2.2, x: 16.5 }, { s: 1, z: 14, w: 2.2, x: 16.5 }];
const BRICK = ['#57494c', '#4c4447', '#5c5052', '#484448', '#54504e'], STONE = '#6a6660', DARK = '#2c2a2e', IRON = '#1a1a1f', SLATE = '#2a2e38', DOOR = ['#33241e', '#24302c', '#2e2024', '#22242c'], GLASS = '#161b24', LIT = '#8a6438', WOOD = '#3e2e24';

/** um prédio de tijolo com a frente em z = 0 olhando para +z; w de largura */
function house(w, R, { floors = 2 + (R() * 2 | 0), door = true } = {}) {
  const g = [], c = BRICK[R() * BRICK.length | 0], d = 3.4, fh = 2.45, h = 3.1 + floors * fh;
  g.push(box(w, h, d, 0, h / 2, -d / 2, c, 0), box(w + .06, .5, .12, 0, .25, .02, DARK, 0), box(w + .1, .2, .22, 0, 3.0, .04, STONE, 0), box(w + .16, .28, .34, 0, h - .1, .05, STONE, 0));
  // o térreo: porta com degrau e janela, ou a vitrine de um bar
  const dx = -w / 2 + .9 + R() * .3;
  if (door) { g.push(box(1.05, 2.15, .1, dx, 1.17, .02, DOOR[R() * 4 | 0], 1), box(1.35, .22, .26, dx, 2.36, .06, STONE, 0), box(1.3, .14, .42, dx, .07, .2, STONE, 0), ball(.04, dx + .34, 1.1, .1, '#8a7a50', 4, 6), box(.8, .36, .06, dx, 2.62, .03, R() < .35 ? LIT : GLASS, R() < .35 ? 7 : 2)); for (const s of [-1, 1]) g.push(box(.1, 2.3, .16, dx + s * .58, 1.15, .05, STONE, 0)); }
  const ww = w - (door ? 2.2 : .8), wx = door ? (dx + .9 + w / 2) / 2 : 0;
  if (ww > 1.2) { const on = R() < .25, W = Math.min(ww, 2.4); g.push(box(W, 1.35, .08, wx, 1.65, .02, on ? LIT : GLASS, on ? 7 : 2), box(W + .24, .16, .3, wx, .9, .08, STONE, 0), box(W + .24, .2, .2, wx, 2.42, .05, STONE, 0)); for (let k = -W / 2; k <= W / 2 + .01; k += W / 4) g.push(box(.05, 1.38, .1, wx + k, 1.65, .05, WOOD, 1)); g.push(box(W, .05, .1, wx, 1.9, .05, WOOD, 1)); }
  // os andares: janelas de guilhotina
  const n = Math.max(1, Math.floor(w / 1.7));
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n, y = 3.1 + f * fh + 1.2, on = R() < .09;
    g.push(box(.86, 1.45, .07, x, y, .015, on ? LIT : GLASS, on ? 7 : 2), box(1.06, .14, .24, x, y - .8, .07, STONE, 0), box(1.02, .2, .12, x, y + .82, .04, STONE, 0), box(.05, 1.45, .06, x, y, .06, '#4a443e', 1), box(.86, .07, .09, x, y, .06, '#4a443e', 1)); for (const s of [-1, 1]) g.push(box(.07, 1.45, .1, x + s * .45, y, .05, '#4a443e', 1)); }
  // cano, telhado e chaminés
  g.push(cyl(.06, .06, h - .2, w / 2 - .16, .1, .12, IRON, 4, 8), box(.2, .2, .2, w / 2 - .16, h - .2, .12, IRON, 4));
  g.push(...roof(0, h, -d / 2, w + .15, d + .5, 1.1 + R() * .6, { c: SLATE, rib: '#353a46', ridge: w * .9, lift: .02, ribs: .5 }));
  for (let i = 0; i < 1 + (R() < .5); i++) { const x = (R() - .5) * (w - 1), y = h + .5; g.push(box(.75, 1.3, .5, x, y + .65, -d / 2, c, 0), box(.85, .12, .6, x, y + 1.32, -d / 2, STONE, 0)); for (const s of [-.2, .2]) g.push(cyl(.11, .09, .35, x + s, y + 1.38, -d / 2, '#5a3a30', 2, 8)); }
  return g;
}
/** lampião a gás; a chama entra em list */
function gaslamp(x, z, list) { list.push([x, 3.42, z, 1.25]); const g = [cyl(.16, .11, .5, x, 0, z, IRON, 4, 10), cyl(.065, .045, 2.6, x, .45, z, IRON, 4, 8), bit(new THREE.TorusGeometry(.09, .025, 6, 12).rotateX(Math.PI / 2), IRON, 4, x, 2.5, z), box(.44, .035, .035, x, 3.0, z, IRON, 4), box(.2, .06, .2, x, 3.1, z, IRON, 4), bit(new THREE.ConeGeometry(.3, .22, 4), IRON, 4, x, 3.87, z, Math.PI / 4), ball(.05, x, 4.02, z, IRON, 4, 6)]; for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(box(.025, .66, .025, x + a * .155, 3.43, z + b * .155, IRON, 4, 0, -a * .06, b * .06)); return g; }
/** carroça parada, o eixo em z */
function cart() { const g = [box(1.3, .12, 2.3, 0, .86, 0, WOOD, 1)]; for (const s of [-1, 1]) { g.push(box(.08, .45, 2.3, s * .65, 1.14, 0, '#4a362a', 1), bit(new THREE.TorusGeometry(.62, .06, 6, 24).rotateY(Math.PI / 2), '#2e221c', 1, s * .78, .62, -.2), cyl(.1, .1, .14, s * .8, .55, -.2, IRON, 4, 8)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(bar(V(s * .78, .62, -.2), V(s * .78, .62 + Math.sin(a) * .6, -.2 + Math.cos(a) * .6), .025, .025, '#4a362a', 1, 5)); } g.push(bar(V(s * .45, .86, 1.1), V(s * .38, .06, 2.35), .05, .04, WOOD, 1, 6)); } g.push(box(1.3, .45, .08, 0, 1.14, -1.15, '#4a362a', 1)); return g; }
/** grade de ferro com pontas, ao longo de x */
const fence = (w, h = 1.9) => { const g = [box(w, .07, .07, 0, h * .85, 0, IRON, 4), box(w, .07, .07, 0, .25, 0, IRON, 4)]; for (let x = -w / 2; x <= w / 2 + .01; x += .2) g.push(cyl(.022, .022, h, x, 0, 0, IRON, 4, 5), cone(.05, .16, x, h, 0, IRON, 4, 4)); return g; };
/** tabuleta pendurada, sem letras */
const signboard = (x, y, z, s) => [box(1.3, .05, .05, x - s * .55, y + .4, z, IRON, 4), box(.9, .55, .08, x - s * .75, y, z, '#4a3a2a', 1), box(.72, .38, .1, x - s * .75, y, z, '#6a5a3e', 1), bar(V(x - s * .4, y + .4, z), V(x - s * .4, y + .25, z), .012, .012, IRON, 4, 4), bar(V(x - s * 1.1, y + .4, z), V(x - s * 1.1, y + .25, z), .012, .012, IRON, 4, 4)];

export class Whitechapel extends Stage {
  get looks() { return [LOOK([.92, .92, 1.04], [.46, .47, .62], [.25, .25, .36], [1.5, 1.15, .82], [.19, .195, .23])]; }
  get dust() { return '#6e6a66'; }
  /** dentro da rua ou de um dos becos, a m metros das paredes */
  inside(p, m = .5) { if (Math.abs(p.x) < RUA.x - m && Math.abs(p.z) < RUA.z - m) return true; return BECOS.some(b => p.x * b.s > RUA.x - m - 1 && p.x * b.s < b.x - m && Math.abs(p.z - b.z) < b.w - m); }
  clampIn(p, m = .35) {
    if (this.inside(p, m)) return p; let best = null, d = 1e9;
    const box_ = (x0, x1, z0, z1) => { const x = clamp(p.x, x0 + m, x1 - m), z = clamp(p.z, z0 + m, z1 - m), q = (x - p.x) ** 2 + (z - p.z) ** 2; if (q < d) { d = q; best = [x, z]; } };
    box_(-RUA.x, RUA.x, -RUA.z, RUA.z); for (const b of BECOS) box_(b.s > 0 ? 0 : -b.x, b.s > 0 ? b.x : 0, b.z - b.w, b.z + b.w);
    p.x = best[0]; p.z = best[1]; return p;
  }
  fit(A) { const x = A.pos.x, w = A.vel; this.clampIn(A.pos); if (A.st === 'blown' && x !== A.pos.x && x * w.x > 0) A.crash?.(); }
  camIn(p) { if (Math.abs(p.x) <= 6.7 && Math.abs(p.z) <= RUA.z + 3) return; if (BECOS.some(b => p.x * b.s > 0 && p.x * b.s < b.x - .3 && Math.abs(p.z - b.z) < b.w - .25)) return; const b = BECOS.find(b => p.x * b.s > 6.7 && Math.abs(p.z - b.z) < b.w + .8); if (b) { p.z = clamp(p.z, b.z - b.w + .25, b.z + b.w - .25); p.x = clamp(p.x, -b.x + .3, b.x - .3); } p.x = b ? p.x : clamp(p.x, -6.7, 6.7); p.z = clamp(p.z, -RUA.z - 3, RUA.z + 3); }
  build(scene) {
    this.begin(scene, 36); this.far = 40; const add = this.add, R = rng(437), g = [], far = [], fire = [], light = [], mat = this.mat;
    // o calçamento molhado, as calçadas e a sarjeta
    add(new THREE.Mesh(prep(new THREE.PlaneGeometry(60, 120).rotateX(-Math.PI / 2).toNonIndexed(), '#5a565a', 8), mat), false);
    for (const s of [-1, 1]) for (let z = -48; z < 48; z += 1.3) { if (BECOS.some(b => b.s === s && Math.abs(z + .65 - b.z) < b.w + .3)) continue; g.push(box(1.45, .1, 1.27, s * 6.58, -.012, z + .65, ['#66625e', '#5c5956', '#6c6862'][R() * 3 | 0], 0), box(.16, .12, 1.27, s * 5.84, -.02, z + .65, DARK, 0)); }
    // as fachadas dos dois lados, deixando as bocas dos becos
    for (const s of [-1, 1]) { const b = BECOS.find(b => b.s === s);
      const run = (z0, z1) => { let z = z0; while (z < z1 - .1) { let w = 3.8 + R() * 2.6; if (z1 - z - w < 3.2) w = z1 - z; g.push(...turn(house(w - .04, R, { floors: 2 + (R() * 2 | 0) }), s * RUA.casa, z + w / 2, -s * Math.PI / 2)); if (R() < .3) g.push(...signboard(s * RUA.casa, 3.35, z + w / 2, s)); z += w; } };
      run(-44, b.z - b.w); run(b.z + b.w, 44);
      // o beco: paredes dos lados, a parede do fundo, a grade e o entulho
      for (const e of [-1, 1]) { const z = b.z + e * b.w, q = []; for (let x = RUA.casa + 3.5; x < b.x + .1; x += 4.6) { const h = 6.6 + R() * 2.5, k = BRICK[R() * 5 | 0]; q.push(box(4.7, h, .5, s * (x + .2), h / 2, z + e * .25, k, 0), box(4.8, .2, .65, s * (x + .2), h, z + e * .25, STONE, 0)); for (const y of [4, 6]) if (R() < .5) { const on = R() < .2; q.push(box(.8, 1.1, .07, s * (x + R() - .5), y, z - e * .02, on ? LIT : GLASS, on ? 7 : 2), box(1.0, .12, .2, s * (x), y - .62, z - e * .06, STONE, 0)); } } g.push(...q); }
      g.push(box(.5, 9, b.w * 2 + 1, s * (b.x + .7), 4.5, b.z, BRICK[1], 0), box(.1, 2.3, 1.1, s * (b.x + .42), 1.15, b.z - .8, DOOR[0], 1), ...turn(fence(b.w * 2 - .2, 2.0), s * (b.x - .15), b.z, Math.PI / 2));
      g.push(...barrel(s * (b.x - .8), 0, b.z - b.w + .5), ...crate(s * (b.x - 2), 0, b.z + b.w - .5, .75, R()), ...crate(s * (b.x - 2.05), .76, b.z + b.w - .5, .5, R()), ...barrel(s * 9, 0, b.z + b.w - .45, .34, .8));
      g.push(...gaslamp(s * 12.6, b.z + b.w - .35, fire)); light.push([s * 12.4, b.z + .6, 4.0, [.24, .145, .05]]);
      for (let i = 0; i < 4; i++) { const x = s * (8.6 + i * 2), y = 4.6 + R() * 1.6; g.push(...rope(V(x, y, b.z - b.w), V(x + .3, y - .2, b.z + b.w), .25, .012)); for (let k = -1; k <= 1; k += 1) if (R() < .75) g.push(box(.04, .6 + R() * .4, .45 + R() * .2, x + .1, y - .65, b.z + k * .9, ['#8a857c', '#6a6e78', '#7a6660'][R() * 3 | 0], 5)); } }
    // lampiões ao longo da rua, alternados
    for (let i = 0, z = -31; z <= 32; z += 7.9, i++) { const s = i % 2 ? 1 : -1; g.push(...gaslamp(s * 5.98, z, fire)); light.push([s * 5.3, z, 5.0, [.26, .16, .058]], [s * 6.9, z, 2.0, [.14, .085, .03]]); }
    // o que ficou na rua, encostado aos lados
    g.push(...turn(cart(), -6.15, 6, .04), ...turn(cart(), 6.2, -24, Math.PI - .05));
    for (const [x, z] of [[6.25, 3], [-6.3, -5], [6.3, 25], [-6.25, 27], [6.2, -6], [-6.3, -27]]) { g.push(...barrel(x, 0, z, .34, .82), ...(R() < .6 ? crate(x + .05, 0, z + .95, .6, R()) : barrel(x, 0, z + .75, .3, .7))); }
    // poças, lixo e papéis
    for (let i = 0; i < 150; i++) { const x = (R() - .5) * 11, z = (R() - .5) * 66; g.push(box(.07 + R() * .12, .006, .05 + R() * .08, x, .004, z, ['#7a7468', '#3a2e22', '#5a5448'][i % 3], 2, R() * 6)); }
    // a passagem de tijolo que cruza a rua lá em cima
    { const z = -23, s = new THREE.Shape(); s.moveTo(-7.4, 4.2); s.quadraticCurveTo(0, 7.2, 7.4, 4.2); s.lineTo(7.4, 8.4); s.lineTo(-7.4, 8.4); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false, curveSegments: 16 }).toNonIndexed().translate(0, 0, z - 1.2); q.computeVertexNormals(); g.push(prep(q, BRICK[2], 0), box(14.9, .25, 2.7, 0, 8.45, z, STONE, 0)); for (const x of [-4, 0, 4]) g.push(box(.8, 1.0, .08, x, 7.3, z + 1.22, x ? GLASS : LIT, x ? 2 : 7), box(1.0, .12, .2, x, 6.74, z + 1.25, STONE, 0)); }
    add(g);
    // os fins da rua: a rua vira, há mais prédios, e ao norte a torre do relógio
    for (const s of [-1, 1]) { let x = -15; while (x < 15) { const w = 4 + R() * 3; far.push(...turn(house(w, R, { floors: 2 + (R() * 2 | 0) }), x + w / 2, s * (45 + R() * 1.5), s > 0 ? Math.PI : 0)); x += w; } }
    for (let i = 0; i < 90; i++) { const x = (R() < .5 ? -1 : 1) * (15 + R() * 34), z = (R() - .5) * 120, h = 7 + R() * 9, w = 4 + R() * 4; if (BECOS.some(b => Math.abs(x) < b.x + 4 && x * b.s > 0 && Math.abs(z - b.z) < b.w + w)) continue; far.push(box(w, h, w, x, h / 2, z, BRICK[i % 5], 0), ...roof(x, h, z, w + .4, w + .4, 1.5, { c: SLATE, rib: '#353a46', ribs: 1.2, ridge: w * .5 })); for (let k = 0; k < 3; k++) if (R() < .2) far.push(box(.6, .9, .1, x - Math.sign(x) * (w / 2 + .02), 3 + k * 2.2, z + (R() - .5) * w * .6, LIT, 7, Math.PI / 2)); far.push(box(.6, 1.6, .5, x + (R() - .5) * w * .5, h + 1.2, z, BRICK[2], 0)); }
    { const x = -4, z = -64, tower = [box(6.4, 24, 6.4, x, 12, z, '#4a4648', 0), box(7.2, .7, 7.2, x, 24, z, STONE, 0), box(6, 7, 6, x, 27.8, z, '#524e50', 0), box(7, .6, 7, x, 31.5, z, STONE, 0), bit(new THREE.ConeGeometry(4.6, 9, 4), SLATE, 0, x, 36.3, z, Math.PI / 4), cyl(.12, .04, 3, x, 40.8, z, IRON, 4, 6)];
      for (const a of [-1, 1]) for (const b of [-1, 1]) tower.push(box(.9, 32, .9, x + a * 3.2, 16, z + b * 3.2, STONE, 0), bit(new THREE.ConeGeometry(.6, 2.4, 4), SLATE, 0, x + a * 3.2, 33.2, z + b * 3.2, Math.PI / 4));
      for (let y = 5; y < 22; y += 4.5) for (const k of [-1.4, 1.4]) tower.push(box(.9, 2.6, .12, x + k, y, z + 3.23, GLASS, 2));
      // o mostrador aceso: meia-noite
      tower.push(bit(new THREE.TorusGeometry(2.3, .18, 8, 32), STONE, 0, x, 27.9, z + 3.1), bit(new THREE.CircleGeometry(2.2, 32), '#8a7850', 7, x, 27.9, z + 3.12)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tower.push(box(.12, i % 3 ? .3 : .5, .06, x + Math.sin(a) * 1.8, 27.9 + Math.cos(a) * 1.8, z + 3.16, IRON, 2, 0, -a)); } tower.push(box(.2, 1.3, .08, x, 28.5, z + 3.2, IRON, 2), box(.11, 1.8, .08, x, 28.75, z + 3.24, IRON, 2), ball(.18, x, 27.9, z + 3.2, IRON, 2, 8));
      far.push(...tower); }
    add(far, false);
    this.flame = flames(scene, fire, [1.0, .62, .24]);
    add(glow(light, .014), false);
    const ceu = sky(scene, { top: [.035, .040, .065], low: [.20, .20, .23], cloud: [.24, .23, .27], shade: [.07, .075, .11], cover: .7, speed: .8, moon: { dir: [.18, .46, -.87], size: .05, col: [.86, .86, .82], halo: [.14, .14, .16] } });
    ceu.material.uniforms.uStarsT = { value: new THREE.Texture() }; // a névoa esconde as estrelas
    // a névoa que se arrasta na rua e a luz que ela pega junto aos lampiões
    motes(scene, { n: 220, box: [30, 2.4, 46], color: '#8a8c94', size: 2.6, vel: [.22, 0, .08], sway: .7, add: false, alpha: .055 });
    motes(scene, { n: 90, box: [14, 5, 24], color: '#c8b490', size: .022, vel: [.04, -.05, 0], alpha: .4 });
    this.movers.push(() => G.uFog.value.set(7, 62, .9));
  }
  /** onde ficam as pontas da corrida e o fundo de cada beco, para quem montar a investigação e a perseguição */
  get pontos() { return { corrida: [V(0, 0, RUA.z - 2), V(0, 0, -RUA.z + 2)], becos: BECOS.map(b => V(b.s * (b.x - 1.6), 0, b.z)) }; }
}
