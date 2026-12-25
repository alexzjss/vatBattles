// A travessia (2.4 → 2.5): o convés de um navio de velas vermelhas no meio da tempestade. O mar sobe e desce em volta, a chuva vem
// de través e os relâmpagos clareiam as nuvens. O convés fica parado: quem se mexe é o mar.
import { THREE, mergeGeometries, Stage, LOOK, box, bit, cyl, ball, bar, sky, prep, lights, G, V, rng, clamp, damp, TAU, sea, rain, barrel, crate, coil, rope, sail } from './comum.js';

/** meia largura e meio comprimento do convés onde se luta */
export const CONVES = { x: 5.5, z: 10.4 };
const DECK = ['#5c4636', '#66503c', '#53402f'], HULL = '#3a2a22', RAIL = '#4a3428', IRON = '#232328', RED = '#86221c', ROPE = '#6a5a46';
/** meia largura do casco em z: cheio no meio, fecha na proa (-z) e um pouco na popa */
const half = z => z < -12 ? 6.6 * Math.max(.04, 1 - ((-12 - z) / 13) ** 1.7) : z > 14 ? 6.6 - (z - 14) * .22 : 6.6;

export class NavioTempestade extends Stage {
  get looks() { return [LOOK([.82, .90, 1.08], [.42, .50, .66], [.22, .26, .40], [1.0, 1.2, 1.5], [.10, .14, .19])]; }
  get dust() { return '#8a98a8'; }
  inside(p, m = .5) { return Math.abs(p.x) < CONVES.x - m && Math.abs(p.z) < CONVES.z - m; }
  clampIn(p, m = .2) { p.x = clamp(p.x, -CONVES.x + m, CONVES.x - m); p.z = clamp(p.z, -CONVES.z + m, CONVES.z - m); return p; }
  fit(A) { const p = A.pos, w = A.vel; if (A.st === 'blown' && p.x * w.x > 0 && Math.abs(p.x) > CONVES.x) { this.clampIn(p); A.crash?.(); } this.clampIn(p); }
  camIn(p) { p.x = clamp(p.x, -6.2, 6.2); p.z = clamp(p.z, -15, 11.6); }
  build(scene) {
    this.begin(scene, 11.8); this.far = 16; const add = this.add, R = rng(317), g = [], mat = this.mat;
    // o tabuado: tábuas compridas da proa à popa
    for (let x = -6.3; x < 6.3; x += .42) { let z = -23 + R() * 3; while (z < 19) { const l = 2.6 + R() * 2.6, zc = z + l / 2; z += l; if (Math.abs(x + .21) > half(zc) - .3) continue; g.push(box(.40, .12, l - .03, x + .21, -.062 + R() * .004, zc, DECK[R() * 3 | 0], 1)); } }
    // o casco e a amurada, gomo a gomo
    const zs = []; for (let z = -24.6; z <= 19.01; z += 1.45) zs.push(z);
    { const P = []; for (let i = 0; i < zs.length - 1; i++) for (const s of [-1, 1]) { const a = zs[i], b = zs[i + 1], ring = z => [[s * half(z), 0, z], [s * half(z) * 1.04, -1.1, z], [s * half(z) * .84, -2.8, z], [s * half(z) * .3, -4.4, z]]; const A = ring(a), B = ring(b); for (let q = 0; q < 3; q++) { const t = [A[q], B[q], A[q + 1], A[q + 1], B[q], B[q + 1]]; if (s > 0) t.reverse(); for (const v of t) P.push(...v); } } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.computeVertexNormals(); g.push(prep(h, HULL, 1)); }
    for (let i = 0; i < zs.length - 1; i++) for (const s of [-1, 1]) { const a = V(s * half(zs[i]), 0, zs[i]), b = V(s * half(zs[i + 1]), 0, zs[i + 1]), up = y => V(0, y, 0);
      for (const [y, r, c] of [[1.12, .11, RAIL], [.14, .12, HULL], [-1.1, .1, '#54302a'], [.56, .045, RAIL]]) g.push(bar(a.clone().add(up(y)), b.clone().add(up(y)), r, r, c, 1, 6));
      for (let k = 0; k < 4; k++) { const p = a.clone().lerp(b, k / 4); g.push(cyl(.06, .05, 1.1, p.x, 0, p.z, RAIL, 1, 6)); }
      g.push(box(.06, .46, a.distanceTo(b) + .02, (a.x + b.x) / 2, .23, (a.z + b.z) / 2, DECK[2], 1, Math.atan2(b.x - a.x, b.z - a.z))); }
    g.push(box(half(19) * 2, 1.2, .2, 0, .6, 19, HULL, 1), box(half(19) * 2, 4.4, .3, 0, -2.2, 19.1, HULL, 1));
    // o gurupés
    g.push(bar(V(0, .8, -22.5), V(0, 4.4, -31), .24, .09, RAIL, 1, 8));
    // o castelo de popa: o tombadilho, a escada, a porta e as janelas acesas
    { const Z = 13.6; g.push(box(12.6, 2.3, .25, 0, 1.15, Z, '#4e382a', 1), box(12.8, .16, 5.4, 0, 2.38, Z + 2.7, DECK[1], 1), box(1.25, 1.9, .1, 0, .95, Z - .16, '#32221a', 1), ball(.05, .4, .95, Z - .24, '#8a7040', 4, 6));
      for (const x of [-4.4, -2.5, 2.5, 4.4]) { g.push(box(.9, .62, .08, x, 1.45, Z - .15, '#b4783c', 7)); for (const k of [-.15, .15]) g.push(box(.05, .66, .06, x + k, 1.45, Z - .2, HULL, 1)); g.push(box(1.05, .1, .2, x, 1.08, Z - .17, RAIL, 1)); }
      g.push(box(12.8, .12, .14, 0, 3.5, Z + .05, RAIL, 1)); for (let x = -6.2; x <= 6.21; x += .62) g.push(cyl(.05, .04, 1.05, x, 2.46, Z + .05, RAIL, 1, 6));
      for (let i = 0; i < 7; i++) g.push(box(1.3, .16, .34, -5.4, .16 + i * .32, Z - 2.2 + i * .31, DECK[0], 1));
      // o leme
      const w = V(0, 3.45, Z + 3); g.push(cyl(.14, .12, 1.0, 0, 2.45, Z + 3.2, RAIL, 1, 8), bit(new THREE.TorusGeometry(.62, .055, 6, 24), RAIL, 1, w.x, w.y, w.z)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.push(bar(w, w.clone().add(V(Math.cos(a) * .82, Math.sin(a) * .82, 0)), .035, .035, RAIL, 1, 5)); } }
    // carga amarrada junto à amurada
    for (const [x, z] of [[-5.9, -7.5], [5.9, -3], [-5.9, 4.5], [5.9, 8.4]]) { g.push(...barrel(x * 1.0, 0, z, .34, .85), ...barrel(x, 0, z + .75, .3, .75), ...coil(x, 0, z - .9, .34)); }
    for (const [x, z] of [[-5.3, -12.4], [5.0, -12.6], [4.2, 12.6], [-3.3, -14.2]]) g.push(...crate(x, 0, z, .95, R()), ...crate(x + .1, .97, z, .6, R() * 3));
    // escotilha fechada com grade, rente ao chão
    for (let i = -4; i <= 4; i++) g.push(box(.07, .02, 2.6, i * .3, .004, -4.5, '#342418', 1), box(2.6, .02, .07, 0, .006, -4.5 + i * .3, '#342418', 1));
    add(g);
    // os mastros, as vergas, as velas vermelhas e o cordame
    { const m = [], masts = [[-13.6, 23, [[8.6, 10.5], [14.4, 8.4], [19.4, 6]]], [12.4, 26, [[9.4, 11.5], [16, 9], [21.6, 6.4]]]];
      for (const [z, H, yards] of masts) {
        m.push(cyl(.42, .16, H, 0, 0, z, RAIL, 1, 12)); for (let y = .9; y < 3; y += .9) m.push(bit(new THREE.TorusGeometry(.43 - y * .01, .04, 6, 16).rotateX(Math.PI / 2), IRON, 4, 0, y, z));
        yards.forEach(([y, w], i) => { m.push(bar(V(-w / 2, y, z), V(w / 2, y, z), .11, .11, RAIL, 1, 8)); const low = i ? yards[i - 1][0] + .5 : 4.6; m.push(sail(0, y - .1, z - .1, w * .94, y - low, { c: RED, torn: i === 1 ? .18 : .05, seed: 5 + i + z | 0, belly: -w * .2 })); for (const s of [-1, 1]) m.push(...rope(V(s * w / 2, y, z), V(s * half(z + 1.5), 1.15, z + 1.5), .25), ...rope(V(s * w / 2, y, z), V(0, y + 3.2, z), .1)); });
        for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) m.push(bar(V(s * half(z), 1.15, z - 1.6 + k * .8), V(0, H * .62, z), .03, .03, ROPE, 5, 4)); for (let y = 2.4; y < H * .55; y += .9) { const t = (y - 1.15) / (H * .62 - 1.15); m.push(bar(V(s * half(z) * (1 - t), y, z - 1.6 * (1 - t)), V(s * half(z) * (1 - t), y, z + .8 * (1 - t)), .018, .018, ROPE, 5, 4)); } }
        m.push(sail(0, H + 1.1, z, 1.8, .7, { w2: 1.2, c: '#701a16', ry: 1.4, belly: .1, seed: 9 }));
      }
      m.push(...rope(V(0, 21, -13.6), V(0, 4.3, -30.6), .6, .03), ...rope(V(0, 15, -13.6), V(0, 3.2, -28), .5, .03), ...rope(V(0, 24, 12.4), V(0, 18, -13.6), 1.4, .03), sail(0, 12, -22, 5.5, 8, { w2: .6, c: '#741e18', ry: Math.PI / 2, belly: .7, seed: 12 }));
      this.rig = add(m); }
    // lanternas penduradas que balançam
    this.lamps = [];
    for (const [x, y, z] of [[-4.2, 3.1, 13.2], [4.2, 3.1, 13.2], [0, 3.3, -13.1]]) { const grp = new THREE.Group(); grp.position.set(x, y, z); const q = [bar(V(0, 0, 0), V(0, -.35, 0), .012, .012, IRON, 4, 4), box(.26, .34, .26, 0, -.54, 0, '#d89a48', 7), box(.32, .05, .32, 0, -.33, 0, IRON, 4), box(.32, .05, .32, 0, -.73, 0, IRON, 4)]; for (const a of [-1, 1]) for (const b of [-1, 1]) q.push(box(.025, .4, .025, a * .14, -.54, b * .14, IRON, 4)); grp.add(new THREE.Mesh(mergeGeometries(q), mat)); scene.add(grp); this.lamps.push(grp); }
    this.seaU = sea(scene, { y: -3.4, amp: 1.9, deep: [.006, .028, .038], shallow: [.03, .12, .13], horizon: [.10, .14, .19], foam: .75, calm: [0, -2, 7.5, 22] });
    this.skyM = sky(scene, { top: [.035, .048, .075], low: [.17, .21, .26], cloud: [.25, .29, .35], shade: [.028, .036, .056], cover: .98, speed: 5 });
    this.skyM.material.uniforms.uStarsT = { value: new THREE.Texture() }; // céu fechado: sem estrelas nem via láctea
    rain(scene, { wind: [6.5, 1.5] });
    this.bolt = 3.5; this.flashK = 0;
    this.movers.push(dt => this.weather(dt));
  }
  /** um relâmpago agora (o jogo chama quando um raio cai) */
  thunder(k = 1) { this.flashK = Math.max(this.flashK, k); }
  weather(dt) {
    if ((this.bolt -= dt) <= 0) { this.bolt = 4 + Math.random() * 6; this.thunder(.6 + Math.random() * .4); lights.flash(V((Math.random() - .5) * 20, 12, -14), '#aac4ff', 40, .35, .9); }
    this.flashK = damp(this.flashK, 0, 7, dt); const f = this.flashK * (.7 + .3 * Math.sin(this.t * 60));
    this.seaU.flash.value = f;
    const U = this.skyM.material.uniforms; U.low.value.setRGB(.17 + f * .5, .21 + f * .56, .26 + f * .7); U.cloud.value.setRGB(.25 + f * .5, .29 + f * .56, .35 + f * .7);
    G.uFog.value.set(16, 85, .85);
    this.lamps.forEach((l, i) => { l.rotation.z = Math.sin(this.t * 1.3 + i * 2) * .28; l.rotation.x = Math.sin(this.t * .9 + i) * .14; });
  }
}
