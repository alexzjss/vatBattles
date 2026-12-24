// O Vale do Amanhecer. ValeAmanhecer: a plataforma de pedra no alto do penhasco, com o vale inteiro ao norte (-z).
// Pentagrama: a clareira no fundo do vale, com o pentagrama riscado no chão, ao cair da tarde. As duas servem de arena.
import { THREE, Stage, LOOK, motes, floor, box, bit, cyl, bar, tube, pools, rock, prep, G, V, rng, TAU, sky, ridge, tinge, deadTree, pine } from './comum.js';

const ROCK = ['#7d776e', '#8c857a', '#6d6a66', '#948c7e'], MOSS = ['#56603f', '#687048', '#454f38'], LEAF = ['#33463a', '#3f523c', '#2a3b35'];

/** uma pedra do kit, pintada e posta no lugar */
function stone(R, x, y, z, sx, sy, sz, c = ROCK[R() * 4 | 0], ry = R() * TAU, rz = (R() - .5) * .3) {
  const q = rock(1 + (R() * 9 | 0)).applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * .25, ry, rz)), V(sx, sy, sz)));
  const k = new THREE.Color(c), a = q.attributes.aColor; for (let i = 0; i < a.count; i++) a.setXYZ(i, k.r, k.g, k.b); return q;
}
const tufts = (g, x, y, z, R, c) => { for (let i = 0; i < 5; i++) g.push(bit(new THREE.ConeGeometry(.03, .18 + R() * .28, 3), c[i % c.length], 2, x + (R() - .5) * .45, y + .08, z + (R() - .5) * .45, R() * 6, (R() - .5) * .6, (R() - .5) * .6)); };

export class ValeAmanhecer extends Stage {
  get looks() { return [LOOK([.98, .93, .86], [.38, .40, .52], [.20, .21, .32], [1.25, 1.05, .85], [.54, .58, .66])]; }
  get dust() { return '#a89c8a'; }
  build(scene) {
    this.begin(scene, 10); const add = this.add, R = rng(81), g = [], near = [], far = [];
    // a plataforma: rocha quase plana, com manchas de terra e musgo; ao norte ela acaba no vazio
    const edge = a => { const north = Math.max(0, -Math.cos(a)); return 15.5 - north * 4.6 + Math.sin(a * 7) * .4 + Math.sin(a * 17 + 2) * .2; };
    // ao sul o chão sobe: a encosta por onde se chega
    const slope = (x, z) => Math.max(0, Math.hypot(x, z) - 12.5) * .36 * Math.max(0, Math.min(1, (Math.cos(Math.atan2(x, z)) + .2) * 1.6));
    { const P = [], n = 96, top = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = [Math.sin(a) * edge(a), 0, Math.cos(a) * edge(a)], q = [Math.sin(b) * edge(b), 0, Math.cos(b) * edge(b)]; top.push(0, 0, 0, ...p, ...q);
        const drop = (v, y, k) => [v[0] * k, y, v[2] * k]; for (const [y0, k0, y1, k1] of [[0, 1, -2.2, .93], [-2.2, .93, -9, 1.04], [-9, 1.04, -26, .86], [-26, .86, -36, 1.2]]) P.push(...drop(p, y0, k0), ...drop(p, y1, k1), ...drop(q, y0, k0), ...drop(q, y0, k0), ...drop(p, y1, k1), ...drop(q, y1, k1)); }
      const G_ = (Q, mat) => { const x = new THREE.BufferGeometry(); x.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); x.computeVertexNormals(); return prep(x, '#8a8478', mat); };
      add(new THREE.Mesh(G_(top, 9), this.mat), false);
      add(new THREE.Mesh(tinge(G_(P, 1), (x, y) => ROCK[Math.abs(Math.floor(y * .55 + Math.sin(x * .7) * 1.6)) % 4]), this.mat), false); }
    // lajes chatas e claras sobre a terra
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 11.5, x = Math.sin(a) * d, z = Math.cos(a) * d; g.push(stone(R, x, -.16 - R() * .04, z, 1 + R() * 2.4, .28, 1 + R() * 2, ROCK[R() < .5 ? 1 : 3])); }
    for (let i = 0; i < 260; i++) { const a = R() * TAU, d = 6 + R() * 8.5, x = Math.sin(a) * d, z = Math.cos(a) * d; if (d > edge(a) - .4) continue; tufts(g, x, 0, z, R, R() < .7 ? MOSS : ['#8a8456', '#77704a']); }
    // a beira: pedras baixas, para não cobrir a vista
    for (let i = 0; i < 90; i++) { const a = Math.PI + (R() - .5) * 3.4, d = edge(a) - .2 - R() * .7, s = .3 + R() * R() * .8; near.push(stone(R, Math.sin(a) * d, s * .1, Math.cos(a) * d, s, s * (.5 + R() * .4), s)); }
    // a laje que avança sobre o vazio, com o toco morto, à esquerda da vista
    { const bx = -13.2, bz = -7.6, ry = .95; for (const [dx, y, w, h, d] of [[0, -.3, 7.5, 1.0, 4.2], [-1.6, -1.2, 5, 1.1, 3.4], [-2.8, .5, 2.6, 1.0, 2.6]]) near.push(stone(R, bx + dx * Math.cos(ry), y, bz - dx * Math.sin(ry), w, h, d, ROCK[R() * 3 | 0], ry, .06));
      near.push(tube([V(bx - 2.6, .4, bz + 1.6), V(bx - 2.8, 2.2, bz + 1.7), V(bx - 2.4, 3.6, bz + 1.4)], t => .65 - t * .4, '#4a3c34', 2, 10, 8), ...deadTree(bx - 2.5, bz + 1.5, 4, R, { y: 2.4, c: '#564840', lean: .4 })); }
    // ao sul, a serra continua subindo: a encosta, blocos, mato e árvores retorcidas
    { const P = [], na = 40, nd = 10, at = (i, k) => { const a = (i / na - .5) * 4.2, d = 12.5 + k / nd * 22, x = Math.sin(a) * d, z = Math.cos(a) * d; return [x, slope(x, z) + (k && k < nd ? Math.sin(i * 2.3 + k * 1.7) * .25 : 0) - .02 - (k === nd ? 4 : 0), z]; };
      for (let i = 0; i < na; i++) for (let k = 0; k < nd; k++) { const a = at(i, k), b = at(i + 1, k), c = at(i, k + 1), e = at(i + 1, k + 1); P.push(...a, ...c, ...b, ...b, ...c, ...e); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); add(new THREE.Mesh(prep(q, '#6e685a', 9), this.mat), false); }
    for (let i = 0; i < 110; i++) { const a = (R() - .5) * 3.3, d = 13.5 + R() * 13, x = Math.sin(a) * d, z = Math.cos(a) * d, s = .5 + R() * R() * 2.4; near.push(stone(R, x, slope(x, z) + s * .05, z, s, s * (.5 + R() * .7), s)); if (R() < .6) tufts(near, x + s * .7, slope(x + s * .7, z), z, R, MOSS); }
    for (let i = 0; i < 46; i++) { const a = (R() - .5) * 3.2, d = 15.5 + R() * 15, x = Math.sin(a) * d, z = Math.cos(a) * d, y = slope(x, z); if (i % 3) near.push(...pine(x, z, 3 + R() * 4, R, { y, c: LEAF[i % 3] })); else near.push(...deadTree(x, z, 3 + R() * 3, R, { y, c: '#4a3f39', lean: .5 })); }
    // o fundo do vale: chão, mata, o lago, e as serras cada vez mais longe
    const green = ['#4c5a40', '#5a6248', '#414e3a'], cliff = (u, ny) => ny > .78 ? green[(u * 9 | 0) & 1] : u > .52 ? (Math.sin(u * 46) > .2 ? '#b8a890' : '#9e8e7a') : u > .3 ? '#827866' : '#5a604a';
    add(new THREE.Mesh(prep(floor(210, 0, 0, -36, 40), '#535c44', 9), this.mat), false);
    { const t = [], R2 = rng(5); for (let i = 0; i < 1100; i++) { const a = Math.PI + (R2() - .5) * 3.6, d = 20 + R2() * R2() * 90, x = Math.sin(a) * d, z = Math.cos(a) * d; if (x < -24 && x > -80 && z > -82 && z < -40) continue; const h = 2 + R2() * 3.5; t.push(bit(new THREE.ConeGeometry(h * .3, h, 6), green[i % 3], 2, x, -36 + h / 2, z)); } add(t, false); }
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).toNonIndexed().scale(28, 1, 20).translate(-52, -35.6, -62), '#8fa4b8', 2), this.mat), false);
    // a crista do outro lado do vale, com o paredão claro apanhando a luz
    far.push(ridge({ a0: Math.PI - .34, a1: Math.PI + 1.0, r: 50, w: 30, base: -36, h: 46, seed: 12, nx: 70, color: cliff }));
    // copas e agulhas de pedra que sobem de baixo, logo depois da beira: dão a altura do penhasco
    for (const [a, d, top, kind] of [[-.62, 17, 1.1, 0], [-.52, 20, -.4, 0], [-.70, 22, .3, 0], [.50, 19, -.2, 0], [.60, 16.5, .9, 0], [.72, 23, .2, 0], [.30, 26, -1.6, 0], [-.25, 30, -3.0, 0], [-.44, 25, .2, 1], [.86, 21, -.4, 1]]) { const x = Math.sin(Math.PI + a) * d, z = Math.cos(Math.PI + a) * d; if (kind) for (let k = 0; k < 12; k++) near.push(stone(R, x + (R() - .5) * .8, top - 1 - k * 2.3, z + (R() - .5) * .8, .7 + k * .55, 3.6, .7 + k * .5, ROCK[k % 4])); else near.push(...pine(x, z, 9, R, { y: top - 9, c: LEAF[(R() * 3) | 0] })); }
    far.push(ridge({ a0: Math.PI - 1.9, a1: Math.PI - .05, r: 88, w: 40, base: -36, h: 43, seed: 4, color: (u, ny) => ny > .75 ? '#4c5848' : u > .55 ? '#8a8276' : '#5c6458' }));
    far.push(ridge({ r: 125, w: 44, base: -36, h: 45, seed: 7, color: () => '#5e6a7c' }), ridge({ r: 172, w: 56, base: -36, h: 60, seed: 19, color: () => '#8490a6' }));
    add(g); add(far, false); this.ring(near);
    sky(scene, { top: [.40, .49, .63], low: [.80, .76, .72], cloud: [.86, .85, .85], shade: [.50, .53, .62], cover: .78, moon: null });
    motes(scene, { n: 90, box: [28, 8, 28], color: '#e8e2d0', size: .03, vel: [.5, .03, .1], sway: 1.4, alpha: .5 });
  }
}

export class Pentagrama extends Stage {
  get looks() { return [LOOK([.92, .72, .60], [.30, .28, .46], [.14, .13, .28], [1.5, .85, .60], [.26, .22, .34])]; }
  get dust() { return '#7a6654'; }
  build(scene) {
    this.begin(scene, 12); const add = this.add, R = rng(23), g = [], near = [], far = [];
    add(new THREE.Mesh(prep(floor(120, 0, 0, -.01), '#66584a', 9), this.mat), false);
    // o pentagrama: riscado fundo na terra, escuro, com pedras nas cinco pontas. Sem brilho
    const D = 8.4, tip = i => { const a = Math.PI + i / 5 * TAU; return V(Math.sin(a) * D, 0, Math.cos(a) * D); }, mark = [];
    const stroke = (a, b, w) => { const d = b.clone().sub(a), l = d.length(), m = a.clone().lerp(b, .5), ry = Math.atan2(d.x, d.z); for (let q = 0, n = Math.ceil(l / .7); q < n; q++) { const p = a.clone().lerp(b, (q + .5) / n), j = (R() - .5) * w * .7; mark.push(box(w * (1.9 + R()), .006, l / n * 1.15, p.x + j, .005 + R() * .002, p.z, '#4e3e34', 2, ry + (R() - .5) * .14), box(w * (.6 + R() * .6), .008, l / n * 1.12, p.x + j * .6, .011 + R() * .002, p.z, '#1c1418', 2, ry + (R() - .5) * .09)); } for (let i = 0; i < l * 8; i++) { const t = R(), p = a.clone().lerp(b, t); mark.push(box(.04 + R() * .14, .012, .05 + R() * .2, p.x + (R() - .5) * w * 4, .008, p.z + (R() - .5) * w * 4, R() < .5 ? '#20161a' : '#8a7c6c', 2, R() * 6)); } };
    for (let i = 0; i < 5; i++) stroke(tip(i), tip((i + 2) % 5), .11);
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, b = (i + 1.04) / 90 * TAU, r = D + .15; stroke(V(Math.sin(a) * r, 0, Math.cos(a) * r), V(Math.sin(b) * r, 0, Math.cos(b) * r), .07); }
    add(mark, false);
    for (let i = 0; i < 5; i++) { const p = tip(i).multiplyScalar(1.045); g.push(stone(R, p.x, .12, p.z, .7, .5, .55, ROCK[2])); for (let k = 0; k < 4; k++) g.push(stone(R, p.x + (R() - .5) * 1.1, .04, p.z + (R() - .5) * 1.1, .22, .18, .2)); }
    this.tips = [0, 1, 2, 3, 4].map(tip);
    for (let i = 0; i < 520; i++) { const a = R() * TAU, d = 9.6 + R() * R() * 8, x = Math.sin(a) * d, z = Math.cos(a) * d; tufts(g, x, 0, z, R, R() < .6 ? ['#6e6440', '#5a5438'] : MOSS); }
    // a mata em volta, os blocos caídos e os paredões do vale
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + R() * .06, d = 14 + R() * 7, x = Math.sin(a) * d, z = Math.cos(a) * d; if (i % 4 === 0) near.push(...deadTree(x, z, 4 + R() * 4, R, { c: '#3c322e' })); else near.push(...pine(x, z, 4 + R() * 5, R, { c: LEAF[i % 3] })); }
    for (let i = 0; i < 60; i++) { const a = R() * TAU, d = 12.6 + R() * 6, s = .4 + R() * R() * 1.8; near.push(stone(R, Math.sin(a) * d, s * .15, Math.cos(a) * d, s, s * .7, s)); }
    for (let i = 0; i < 260; i++) { const a = R() * TAU, d = 21 + R() * 26; far.push(...pine(Math.sin(a) * d, Math.cos(a) * d, 5 + R() * 6, R, { c: LEAF[i % 3] })); }
    far.push(ridge({ r: 62, w: 26, base: -3, h: 24, seed: 31, color: (u, ny) => ny > .66 ? '#3c473a' : u > .55 ? '#8a7668' : '#655a56' }), ridge({ r: 100, w: 30, base: -3, h: 40, seed: 8, color: () => '#55546c' }));
    add(g); add(far, false); this.ring(near);
    sky(scene, { top: [.14, .15, .30], low: [.86, .50, .36], cloud: [.78, .48, .42], shade: [.24, .20, .34], cover: .6 });
    motes(scene, { n: 160, box: [28, 6, 28], color: '#c9a878', size: .03, vel: [.3, .06, 0], sway: 1.2, alpha: .45 });
  }
}
