// A mansão da Yae por fora, em Nilfheim: casarão-castelo sobre a base de pedra, três telhados com neve, escada à esquerda.
// A luta é no pátio nevado, diante da fachada (que olha para +z).
import { THREE, mergeGeometries, Stage, LOOK, floor, box, bit, cyl, bar, pools, rock, prep, V, rng, TAU, sky, ridge, deadTree, pine, roof, snowfall } from './comum.js';

const PLASTER = '#d4d0c8', WOOD = '#33262a', WOOD2 = '#46342f', TILE = '#2a2e3a', SNOW = '#cdd5e4', STONE = ['#4a4c58', '#5a5a64', '#3c3e4a', '#676670'];

/** a base de pedra: um tronco de pirâmide coberto de pedras redondas. w x d no pé, encolhe k no alto */
function base(x, z, w, d, h, k, R) {
  const g = [], W = w - k * 2, D = d - k * 2;
  g.push(bit(new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4), '#24242c', 2, x, h / 2, z, 0, 0, 0, W, h, D));
  const rocks = [rock(2), rock(4), rock(8)];
  const face = (len, depth, depthTop, ry) => { for (let y = .25, row = 0; y < h; y += .5, row++) { const t = y / h, L = len - 2 * k * t, off = (depth + (depthTop - depth) * t) / 2; for (let q = -L / 2 + (row % 2) * .25; q <= L / 2; q += .56 + R() * .18) { const s = .62 + R() * .25, m = rocks[R() * 3 | 0].clone().applyMatrix4(new THREE.Matrix4().compose(V(q, y + (R() - .5) * .1, off - .12), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * .3, R() * .4 - .2, R() * .5 - .25)), V(s, s * .8, .55))); const c = new THREE.Color(STONE[R() * 4 | 0]), a = m.attributes.aColor; for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b); m.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z)); m.attributes.aSN.copyArray(m.attributes.normal.array); g.push(m); if (row % 3 === 2 && R() < .5) g.push(bit(new THREE.SphereGeometry(.22, 6, 4), SNOW, 2, x + Math.sin(ry) * (off + .08) + Math.cos(ry) * q, y + .2, z + Math.cos(ry) * (off + .08) - Math.sin(ry) * q, ry, 0, 0, 1.2, .3, .6)); } } };
  face(w, d, D, 0); face(w, d, D, Math.PI); face(d, w, W, Math.PI / 2); face(d, w, W, -Math.PI / 2);
  g.push(box(W + .3, .24, D + .3, x, h + .1, z, '#5a5660', 1));
  return g;
}
/** um andar: reboco branco em cima, tábuas e janelas de grade embaixo */
function storey(x, y, z, w, d, h, R, { boards = .55, lit = null } = {}) {
  const g = [box(w, h, d, x, y + h / 2, z, PLASTER, 2)], b = h * boards;
  for (const [len, off, ry] of [[w, d / 2, 0], [w, d / 2, Math.PI], [d, w / 2, Math.PI / 2], [d, w / 2, -Math.PI / 2]]) {
    const q = [box(len + .1, b, .08, 0, y + b / 2, off + .02, WOOD2, 2), box(len + .16, .13, .14, 0, y + b, off + .05, WOOD, 2), box(len + .16, .16, .14, 0, y + .08, off + .05, WOOD, 2), box(len + .1, .12, .1, 0, y + h - .08, off + .03, WOOD, 2)];
    for (let u = -len / 2; u <= len / 2 + .01; u += len / Math.round(len / .42)) q.push(box(.06, b, .05, u, y + b / 2, off + .08, WOOD, 2));
    for (let u = -len / 2 + 1.2; u < len / 2 - .8; u += 2.3) { const on = lit && R() < .4; (on ? lit : q).push(box(.95, b * .52, .05, u, y + b * .62, off + .1, on ? '#d89a58' : '#120e14', on ? 7 : 2)); for (let k = -3; k <= 3; k++) q.push(box(.035, b * .56, .04, u + k * .14, y + b * .62, off + .14, WOOD, 2)); }
    for (const u of [-len / 2, len / 2]) q.push(box(.2, h, .2, u, y + h / 2, off, WOOD, 2));
    const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), on = lit && lit.splice(lit.findIndex(k => !k.userData.put), lit.length);
    for (const k of q) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } g.push(...q);
    if (on) for (const k of on) { if (!k.userData.put) { k.applyMatrix4(M); k.userData.put = 1; } lit.push(k); }
  }
  return g;
}
/** sacada com balaústres em volta de w x d, à altura y */
function rail(x, y, z, w, d) {
  const g = [box(w, .12, d, x, y, z, WOOD2, 2)];
  for (const [len, off, ry] of [[w, d / 2, 0], [w, d / 2, Math.PI], [d, w / 2, Math.PI / 2], [d, w / 2, -Math.PI / 2]]) { const q = [box(len, .09, .09, 0, y + .72, off - .06, WOOD, 2), box(len, .06, .06, 0, y + .42, off - .06, WOOD, 2)]; for (let u = -len / 2 + .06; u <= len / 2; u += .62) q.push(box(.08, .74, .08, u, y + .37, off - .06, WOOD, 2)); const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); for (const k of q) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } g.push(...q); }
  return g;
}
/** frontão: o triângulo branco sob um telhadinho de duas águas, de frente para +z */
function gable(x, y, z, w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath();
  const t = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).toNonIndexed().translate(x, y, z - d); t.computeVertexNormals(); const g = [prep(t, PLASTER, 2)];
  const len = Math.hypot(w / 2 + .4, h + .2), a = Math.atan2(h + .2, w / 2 + .4);
  for (const e of [-1, 1]) g.push(box(len, .14, d + .5, x + e * (w / 4 + .2), y + h / 2 + .14, z - d / 2 + .2, TILE, 2, 0, -e * a), box(len * .86, .08, d + .3, x + e * (w / 4 + .12), y + h / 2 + .28, z - d / 2 + .1, SNOW, 2, 0, -e * a), box(len, .2, .12, x + e * (w / 4 + .2), y + h / 2 + .02, z + .42, WOOD, 2, 0, -e * a));
  g.push(bit(new THREE.CircleGeometry(.2, 8), WOOD, 2, x, y + h * .66, z + .03), box(.1, h * .5, .06, x, y + h * .25, z + .04, WOOD, 2), box(w * .5, .1, .06, x, y + h * .2, z + .04, WOOD, 2));
  return g;
}

export class MansaoYae extends Stage {
  get looks() { return [LOOK([.84, .86, .96], [.34, .38, .55], [.18, .20, .34], [1.05, 1.1, 1.4], [.50, .56, .70])]; }
  get dust() { return '#c2cada'; }
  inside(p, m = .5) { return p.z > -12.5 + m && Math.hypot(p.x, p.z) < this.R - m; }
  clampIn(p, m = 0) { p.z = Math.max(p.z, -12.5 + m); return p; }
  fit(A) { this.clampIn(A.pos); }
  build(scene) {
    this.begin(scene, 13); this.far = 30; const add = this.add, R = rng(171), g = [], house = [], far = [], near = [], lit = [], mat = this.mat;
    add(new THREE.Mesh(prep(floor(130, 0, 0, -.02), '#b4bdd0', 21), mat), false);
    // a base, o andar de baixo e os telhados
    const Z = -21.5, H = 4.6;
    house.push(...base(1.5, Z, 17, 12, H, 1.3, R));
    house.push(...storey(1.5, H + .2, Z, 13.6, 8.6, 2.7, R, { lit }), ...roof(1.5, H + 2.85, Z, 16.6, 11.6, 2.0, { snow: SNOW, ridge: 8, lift: .5 }));
    house.push(...gable(-.8, H + 3.25, Z + 5.4, 5.2, 2.1, 3));
    house.push(...storey(1.8, H + 4.3, Z - .4, 8.2, 5.4, 2.0, R, { boards: .4, lit }), ...roof(1.8, H + 6.25, Z - .4, 10.8, 8, 1.3, { snow: SNOW, ridge: 5, lift: .38 }));
    house.push(...rail(1.8, H + 7.45, Z - .4, 7.6, 5.4), ...storey(1.8, H + 7.5, Z - .4, 5.6, 3.6, 2.0, R, { boards: .72, lit }), ...roof(1.8, H + 9.5, Z - .4, 8.4, 6.4, 2.2, { snow: SNOW, ridge: 3.4, lift: .45 }));
    for (const e of [-1, 1]) house.push(bit(new THREE.TorusGeometry(.42, .1, 6, 10, Math.PI * 1.2), '#22262f', 2, 1.8 + e * 1.75, H + 12.05, Z - .4, 0, 0, e > 0 ? -.3 : Math.PI + .3 - Math.PI * 1.2));
    // a ala baixa, à direita
    house.push(...base(12.6, Z + .6, 7.4, 9, 2.8, .7, R), ...storey(12.6, 3.0, Z + .6, 5.6, 6.6, 2.3, R, { lit }), ...roof(12.6, 5.25, Z + .6, 8.2, 8.8, 1.7, { snow: SNOW, ridge: 3, lift: .35, ry: Math.PI / 2 }));
    // a escada de pedra que sobe pela esquerda até a porta
    { const n = 17, x0 = -14.6, x1 = -6.4, z = Z + 6.7; for (let i = 0; i < n; i++) { const t = (i + 1) / n, x = x0 + (x1 - x0) * i / n, h = H * t + .2; house.push(box((x1 - x0) / n + .06, h, 2.2, x + .24, h / 2, z, STONE[i % 3], 1), box((x1 - x0) / n * .5, .06, 2.0, x + .24, h + .02, z - (R() - .5) * .1, SNOW, 2)); } for (const s of [-1.2, 1.2]) { house.push(bar(V(x0, 1.0, z + s), V(x1, H + 1.1, z + s), .09, .09, WOOD, 2, 6), bar(V(x0, 1.14, z + s), V(x1, H + 1.24, z + s), .07, .07, SNOW, 2, 5)); for (let i = 0; i <= 6; i++) { const t = i / 6, x = x0 + (x1 - x0) * t; house.push(box(.14, 1.05, .14, x, H * t + .6, z + s, WOOD, 2)); } } house.push(box(2.4, .2, 2.4, -5.4, H + .15, z, '#5a5660', 1), box(1.5, 2.1, .16, -3.9, H + 1.25, Z + 4.36, '#150f14', 2), box(1.9, .2, .3, -3.9, H + 2.4, Z + 4.4, WOOD, 2)); }
    add(house);
    // marcos de pedra, muretas, arbustos com neve e as árvores nuas
    for (const [x, z, h] of [[-4.6, -13.6, 2.1], [5.6, -13.8, 1.3], [12.8, -9.6, 1.0]]) near.push(box(.55, h, .45, x, h / 2, z, STONE[1], 1, .1), box(.7, .2, .6, x, h + .12, z, SNOW, 2, .1), box(.9, .25, .8, x, .1, z, STONE[2], 1));
    for (let i = 0; i < 26; i++) { const x = -5 + (i % 13) * 1.35 + (R() - .5), z = -14.3 - (i > 12 ? .7 : 0); if (x > -5 && x < 11) { const s = .4 + R() * .3; g.push(bit(new THREE.SphereGeometry(s, 9, 6), '#26382e', 2, x, s * .55, z, R() * 6, 0, 0, 1, .8, 1), bit(new THREE.SphereGeometry(s * .8, 9, 5), SNOW, 2, x, s * 1.02, z, 0, 0, 0, 1, .36, 1)); } }
    for (const [x, z, h, s] of [[-12, -7.5, 8.5, 3], [-16.5, 1, 7, 5], [15.5, -4, 7.5, 7], [17, 6, 6.5, 9], [-13.5, 10, 7, 11], [11, 15, 6, 13], [-5, 17.5, 6, 15], [18, -13, 8, 17]]) near.push(...deadTree(x, z, h, rng(s), { c: '#3a2e30', depth: 4, lean: .3 }), bit(new THREE.SphereGeometry(1, 10, 6), SNOW, 21, x, 0, z, 0, 0, 0, 1.3, .22, 1.3));
    for (let i = 0; i < 70; i++) { const a = -2.45 + i / 69 * 4.9, d = 16.5 + R() * 1.2, x = Math.sin(a) * d, z = Math.cos(a) * d, ry = a; near.push(box(1.7, .55 + R() * .25, .6, x, .3, z, STONE[i % 4], 1, ry), box(1.6, .14, .66, x, .7, z, SNOW, 2, ry)); }
    for (let i = 0; i < 50; i++) { const a = R() * TAU, d = 13.6 + R() * 2.4, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < -12) continue; near.push(bit(new THREE.SphereGeometry(.5 + R() * .6, 9, 6), SNOW, 21, x, 0, z, R() * 6, 0, 0, 1, .34, 1.3)); }
    for (let i = 0; i < 240; i++) { const a = R() * TAU, d = 24 + R() * 28, x = Math.sin(a) * d, z = Math.cos(a) * d; if (z < -10 && Math.abs(x) < 20 && z > -30) continue; if (i % 3) far.push(...pine(x, z, 4 + R() * 6, R, { c: '#2a3a40', snow: '#aeb9ce' })); else far.push(...deadTree(x, z, 5 + R() * 4, R, { c: '#4a4450', depth: 2 })); }
    const snowy = (u, ny) => ny > .55 && u > .2 ? '#c2cbdc' : u > .5 ? '#7a8298' : '#55607a';
    far.push(ridge({ r: 78, w: 32, base: -3, h: 24, seed: 71, color: snowy }), ridge({ r: 130, w: 40, base: -3, h: 46, seed: 77, color: () => '#8e9ab6' }));
    add(g); add(far, false); add(lit, false); this.ring(near);
    sky(scene, { top: [.46, .57, .74], low: [.82, .85, .90], cloud: [.92, .93, .96], shade: [.60, .66, .78], cover: .66, speed: .7 });
    snowfall(scene, { n: 260, size: .042, alpha: .6 });
  }
}
