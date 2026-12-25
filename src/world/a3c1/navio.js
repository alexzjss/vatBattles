// C02, o navio pirata voador do Jack Ward: o ponto de encontro do grupo. Galeão de madeira escura, velas remendadas, convés largo;
// voa sobre um mar de nuvens ao entardecer. O convés fica parado: quem corre é o céu. À ré, o tombadilho com o leme; no meio,
// a mesa das cartas onde o capitão reúne o grupo.
import { THREE, mergeGeometries, Stage, LOOK, motes, box, bit, cyl, ball, cone, bar, pools, prep, G, V, rng, clamp, damp, TAU, sky, barrel, crate, coil, rope, sail, glow, por, pano, nuvens, boulder } from './comum.js';

/** meia largura e meio comprimento do convés livre */
export const CONVES = { x: 6.6, z: 10.6 };
/** onde fica quem conversa: o Jack ao pé da mesa e o grupo em meia-lua */
export const REUNIAO = { capitao: [0, 0, 10.2], grupo: [[-2.2, 0, 8.4], [0, 0, 7.6], [2.2, 0, 8.4]] };
const DECK = ['#4a382e', '#544034', '#40302a'], HULL = '#2a1e1c', RAIL = '#38261f', IRON = '#202026', ROPE = '#6a5a46', CLOTH = '#a89a80', PATCH = ['#7e6e5a', '#8c5a44', '#5c6066', '#b0a48c'];
/** meia largura do casco em z: cheio no meio, fecha na proa (-z) */
const half = z => z < -11 ? 7.6 * Math.max(.05, 1 - ((-11 - z) / 14) ** 1.7) : z > 13 ? 7.6 - (z - 13) * .2 : 7.6;

/** vela com remendos costurados por cima */
function remendada(x, y, z, w, h, seed, torn = .1) {
  const R = rng(seed), belly = w * .2, g = [sail(x, y, z, w, h, { c: CLOTH, torn, seed, belly })];
  for (let i = 0; i < 5; i++) {
    const u = (R() - .5) * .7, t = .12 + R() * .65, pw = .1 + R() * .14, ph = .1 + R() * .14, c = PATCH[R() * 4 | 0];
    const at = (du, dt) => { const a = u + du, b = t + dt, ww = w + (w * 1.12 - w) * b, m = belly * Math.sin(Math.PI * Math.min(.94, b * .92 + .04)) * (1 - 3.2 * a * a * .8); return [x + a * ww, y - h * b, z + m]; };
    for (const k of [-.07, .07]) { const q = (du, dt) => { const p = at(du, dt); p[2] += k; return p; };
      g.push(pano([[q(0, 0), q(0, ph), q(pw, 0)], [q(pw, 0), q(0, ph), q(pw, ph)]], c, 5));
      for (const [m, n] of [[q(0, 0), q(pw, 0)], [q(0, ph), q(pw, ph)], [q(0, 0), q(0, ph)], [q(pw, 0), q(pw, ph)]]) g.push(bar(V(...m), V(...n), .02, .02, '#2a1e18', 5, 4)); }
  }
  return g;
}

export class NavioVoador extends Stage {
  get looks() { return [LOOK([1.22, .98, .76], [.55, .48, .62], [.30, .26, .42], [1.6, 1.0, .66], [.34, .24, .26])]; }
  get dust() { return '#a89484'; }
  inside(p, m = .5) { return Math.abs(p.x) < CONVES.x - m && Math.abs(p.z) < CONVES.z - m; }
  clampIn(p, m = .2) { p.x = clamp(p.x, -CONVES.x + m, CONVES.x - m); p.z = clamp(p.z, -CONVES.z + m, CONVES.z - m); return p; }
  fit(A) { const p = A.pos, w = A.vel; if (A.st === 'blown' && p.x * w.x > 0 && Math.abs(p.x) > CONVES.x) { this.clampIn(p); A.crash?.(); } this.clampIn(p); }
  camIn(p) { p.x = clamp(p.x, -7.1, 7.1); p.z = clamp(p.z, -15, 12.4); }
  build(scene) {
    this.begin(scene, 12); this.far = 16; const add = this.add, R = rng(905), g = [], mat = this.mat;
    for (let x = -7.3; x < 7.3; x += .42) { let z = -23 + R() * 3; while (z < 18) { const l = 2.6 + R() * 2.6, zc = z + l / 2; z += l; if (Math.abs(x + .21) > half(zc) - .3) continue; g.push(box(.40, .12, l - .03, x + .21, -.062 + R() * .004, zc, DECK[R() * 3 | 0], 1)); } }
    // o casco fundo e a amurada
    const zs = []; for (let z = -24.6; z <= 18.01; z += 1.42) zs.push(z);
    const ring = (s, z) => [[s * half(z), 0, z], [s * half(z) * 1.06, -1.4, z], [s * half(z) * .86, -3.6, z], [s * half(z) * .3, -5.8, z * .9], [0, -6.3, z * .86]];
    { const P = []; for (let i = 0; i < zs.length - 1; i++) for (const s of [-1, 1]) { const A = ring(s, zs[i]), B = ring(s, zs[i + 1]); for (let q = 0; q < 4; q++) { const t = [A[q], B[q], A[q + 1], A[q + 1], B[q], B[q + 1]]; if (s > 0) t.reverse(); for (const v of t) P.push(...v); } } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.computeVertexNormals(); g.push(prep(h, HULL, 1)); }
    for (let i = 0; i < zs.length - 1; i++) for (const s of [-1, 1]) {
      const a = V(s * half(zs[i]), 0, zs[i]), b = V(s * half(zs[i + 1]), 0, zs[i + 1]), up = y => V(0, y, 0);
      for (const [y, r, c] of [[1.12, .12, RAIL], [.14, .13, HULL], [-1.4, .12, '#4a3028'], [-3.4, .1, '#4a3028'], [.58, .045, RAIL]]) { const k = y < -3 ? .88 : y < -1 ? 1.06 : 1; g.push(bar(V(a.x * k, y, a.z), V(b.x * k, y, b.z), r, r, c, 1, 6)); }
      for (let k = 0; k < 4; k++) { const p = a.clone().lerp(b, k / 4); g.push(cyl(.065, .055, 1.1, p.x, 0, p.z, RAIL, 1, 6)); }
      g.push(box(.06, .46, a.distanceTo(b) + .02, (a.x + b.x) / 2, .23, (a.z + b.z) / 2, DECK[2], 1, Math.atan2(b.x - a.x, b.z - a.z)));
      if (i % 3 === 1 && zs[i] > -16 && zs[i] < 12) g.push(box(.1, .6, .7, s * half(zs[i]) * 1.07, -1.1, zs[i], IRON, 4), bit(new THREE.CylinderGeometry(.14, .17, .9, 8).rotateZ(Math.PI / 2), IRON, 4, s * (half(zs[i]) * 1.07 + .4), -1.1, zs[i]));
    }
    g.push(box(half(18) * 2, 1.2, .2, 0, .6, 18, HULL, 1), box(half(18) * 2, 5.2, .3, 0, -2.6, 18.1, HULL, 1));
    g.push(bar(V(0, .8, -22.5), V(0, 4.6, -31.5), .26, .09, RAIL, 1, 8));
    // o tombadilho: parede com porta e janelas acesas, duas escadas, o leme
    { const Z = 13.2; g.push(box(14.4, 2.5, .25, 0, 1.25, Z, '#402c24', 1), box(14.6, .16, 5.2, 0, 2.58, Z + 2.6, DECK[1], 1), box(1.4, 2.0, .1, 0, 1.0, Z - .16, '#281a16', 1), ball(.05, .45, 1.0, Z - .24, '#8a7040', 4, 6));
      for (const x of [-3.6, -2.0, 2.0, 3.6]) { g.push(box(.9, .66, .08, x, 1.55, Z - .15, '#a46c38', 7)); for (const k of [-.15, .15]) g.push(box(.05, .7, .06, x + k, 1.55, Z - .2, HULL, 1)); g.push(box(1.05, .1, .2, x, 1.16, Z - .17, RAIL, 1)); }
      g.push(box(10, .12, .14, 0, 3.72, Z + .05, RAIL, 1)); for (let x = -4.9; x <= 4.91; x += .62) g.push(cyl(.05, .04, 1.05, x, 2.66, Z + .05, RAIL, 1, 6));
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) g.push(box(1.4, .16, .34, s * 6.1, .16 + i * .33, Z - 2.5 + i * .31, DECK[0], 1));
      const w = V(0, 3.75, Z + 2.8); g.push(cyl(.14, .12, 1.1, 0, 2.66, Z + 3.0, RAIL, 1, 8), bit(new THREE.TorusGeometry(.66, .055, 6, 24), RAIL, 1, w.x, w.y, w.z)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(bar(w, w.clone().add(V(Math.cos(a) * .86, Math.sin(a) * .86, 0)), .035, .035, RAIL, 1, 5)); } }
    // a mesa das cartas: tampo sobre dois barris, o mapa aberto, a bússola e uma lanterna
    { const z = 11.7; g.push(...barrel(-.8, 0, z, .3, .8), ...barrel(.8, 0, z, .3, .8), box(2.4, .09, 1.1, 0, .86, z, DECK[1], 1), box(1.5, .012, .8, -.15, .912, z, '#b4a484', 5, .06), cyl(.11, .11, .05, .85, .9, z - .2, '#7a6234', 4, 12), box(.18, .28, .18, -.95, 1.05, z + .2, '#c88c44', 7));
      for (const [a, b, c, d] of [[-.7, -.2, -.2, .15], [-.2, .15, .3, -.1], [.3, -.1, .45, .25]]) g.push(box(Math.hypot(c - a, d - b), .006, .02, (a + c) / 2 - .15, .92, z + (b + d) / 2, '#6a2a20', 5, -Math.atan2(d - b, c - a))); }
    // carga amarrada rente à amurada
    for (const [x, z] of [[-6.95, -7.8], [6.95, -3.4], [-6.95, 3.8], [6.95, 6.8]]) g.push(...barrel(x, 0, z, .34, .85), ...barrel(x, 0, z + .75, .3, .75), ...coil(x, 0, z - .9, .32));
    for (const [x, z] of [[-6.2, -12.2], [5.7, -12.5], [-4.6, -14.4], [3.6, -15]]) g.push(...crate(x, 0, z, .95, R()), ...crate(x + .1, .97, z, .6, R() * 3));
    for (let i = -4; i <= 4; i++) g.push(box(.07, .02, 2.6, i * .3, .004, -4.5, '#281a14', 1), box(2.6, .02, .07, 0, .006, -4.5 + i * .3, '#281a14', 1));
    add(g);
    // mastros, vergas, velas remendadas, cordame e as duas velas-asa dos lados, que seguram o navio no ar
    { const m = [], masts = [[-13.4, 23, [[9, 11], [15, 8.6], [20, 6]]], [15.6, 25, [[11, 11.5], [17.4, 8.6]]]];
      for (const [z, H, yards] of masts) {
        m.push(cyl(.44, .16, H, 0, 0, z, RAIL, 1, 12)); for (let y = .9; y < 3; y += .9) m.push(bit(new THREE.TorusGeometry(.45 - y * .01, .04, 6, 16).rotateX(Math.PI / 2), IRON, 4, 0, y, z));
        yards.forEach(([y, w], i) => { m.push(bar(V(-w / 2, y, z), V(w / 2, y, z), .12, .12, RAIL, 1, 8)); const low = i ? yards[i - 1][0] + .5 : 5; m.push(...remendada(0, y - .1, z - .1, w * .94, y - low, 7 + i + (z | 0))); for (const s of [-1, 1]) m.push(...rope(V(s * w / 2, y, z), V(s * half(z + 1.5), 1.15, z + 1.5), .25), ...rope(V(s * w / 2, y, z), V(0, y + 3.2, z), .1)); });
        for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.push(bar(V(s * half(z), 1.15, z - 1.6 + k * .8), V(0, H * .62, z), .03, .03, ROPE, 5, 4));
        m.push(pano([[[0, H + 1.6, z], [0, H + .4, z], [2.6, H + .9, z + .5]]], '#3a1c18', 5));
      }
      m.push(...rope(V(0, 21, -13.4), V(0, 4.5, -31), .6, .03), ...rope(V(0, 23, 15.6), V(0, 19, -13.4), 1.6, .03));
      for (const s of [-1, 1]) for (const [z, L, k] of [[-6, 11, 1], [6.5, 8.5, .75]]) {
        const root = V(s * half(z) * 1.04, -1.6, z), tips = [[L * .9, 4.2 * k, -2.4], [L, .6, 1.2], [L * .7, -2.8 * k, 4.6 * k]].map(([x, y, dz]) => root.clone().add(V(s * x, y, dz)));
        for (const t of tips) m.push(bar(root, t, .16, .05, RAIL, 1, 7));
        for (let i = 0; i < 2; i++) { const a = tips[i], b = tips[i + 1], mid = a.clone().lerp(b, .5).lerp(root, .16); m.push(pano([[root.toArray(), a.toArray(), mid.toArray()], [root.toArray(), mid.toArray(), b.toArray()]], i ? PATCH[0] : CLOTH, 5)); }
        m.push(...rope(tips[0], V(s * half(z), 1.12, z + 1), .2));
      }
      add(m); }
    this.lamps = [];
    for (const [x, y, z] of [[-5, 3.2, 12.8], [5, 3.2, 12.8], [0, 3.4, -13]]) { const grp = new THREE.Group(); grp.position.set(x, y, z); const q = [bar(V(0, 0, 0), V(0, -.35, 0), .012, .012, IRON, 4, 4), box(.26, .34, .26, 0, -.54, 0, '#c88c44', 7), box(.32, .05, .32, 0, -.33, 0, IRON, 4), box(.32, .05, .32, 0, -.73, 0, IRON, 4)]; for (const a of [-1, 1]) for (const b of [-1, 1]) q.push(box(.025, .4, .025, a * .14, -.54, b * .14, IRON, 4)); grp.add(new THREE.Mesh(mergeGeometries(q), mat)); scene.add(grp); this.lamps.push(grp); }
    scene.add(glow([[-5, 12.2, 2.4, [.11, .06, .02]], [5, 12.2, 2.4, [.11, .06, .02]], [-.9, 11.6, 1.6, [.09, .05, .018]]]));
    nuvens(scene, { y: -22, speed: 5 });
    // picos que passam devagar lá embaixo
    this.picos = [];
    for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, m = new THREE.Mesh(boulder(0, 0, 0, 5 + R() * 5, 30 + R() * 14, 5 + R() * 5, 70 + i, '#3c3444', 25), mat); m.position.set(s * (40 + R() * 45), -44, -150 + i * 45); scene.add(m); this.picos.push(m); }
    sky(scene, { top: [.055, .075, .17], low: [.56, .30, .19], cloud: [.62, .42, .36], shade: [.12, .10, .18], cover: .5, stars: .12, speed: 6, moon: { dir: [-.75, .16, -.65], size: .045, col: [1.3, .86, .5], halo: [.42, .2, .08] } });
    motes(scene, { n: 90, box: [34, 12, 34], color: '#c8b8b0', size: .05, vel: [.3, 0, 9], sway: .4, add: false, alpha: .3 });
    this.movers.push(dt => { G.uFog.value.set(24, 150, .7); this.lamps.forEach((l, i) => { l.rotation.x = .12 + Math.sin(this.t * 1.1 + i * 2) * .1; l.rotation.z = Math.sin(this.t * .8 + i) * .08; });
      for (const m of this.picos) { m.position.z += dt * 5; if (m.position.z > 160) m.position.z -= 320; } });
  }
}
