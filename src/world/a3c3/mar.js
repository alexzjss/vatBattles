// C09, o mar do monstro: água escura e verde-azulada, e o que sobrou de um navio servindo de chão. Três pedaços amarrados
// (o convés de proa, o bordo tombado e o porão) formam a plataforma da luta; o norte fica aberto, para o monstro subir.
//   g.arena.monstro      onde ele emerge (V3, no nível da água)
//   g.arena.rugir(força) o mar encrespa e respinga, e vai acalmando
import { THREE, Stage, LOOK, motes, sky, encoberto, box, bit, cyl, bar, tube, turn, prep, V, rng, clamp, lerp, TAU, sea, boulder, barrel, crate, coil, rope, sail, rain, splashes, veu } from './comum.js';

const TABUA = ['#7a5c44', '#6a503c', '#86664a'], CONVES = ['#6c5a4a', '#5e4e42', '#766250'], PORAO = ['#5c4638', '#503e34', '#66503e'], CASCO = '#33261f', VIGA = '#3c2c22', FERRO = '#2c2c32', CORDA = '#8a7658';
const AGUA = -.95;
/** a beira da plataforma, pelo ângulo de chão (0 é o sul) */
export const beira = a => 11.6 + 1.3 * Math.sin(3 * a + .7) + .7 * Math.sin(7 * a + 2) + .35 * Math.sin(13 * a);
const dentro = (x, z, m = 0) => Math.hypot(x, z) < beira(Math.atan2(x, z)) - m;

/** as tábuas de um pedaço do convés: faixas na direção dir, só onde quem(x, z) deixa */
function tabuas(R, dir, cores, quem) {
  const g = [], c = Math.cos(dir), s = Math.sin(dir), W = .56;
  for (let u = -15; u < 15; u += W) {
    let a = null; const v1 = 15;
    for (let v = -v1; v <= v1 + .2; v += .2) {
      const x = c * u + s * v, z = -s * u + c * v, ok = v < v1 && dentro(x, z) && quem(x, z);
      if (ok && a === null) a = v;
      if ((!ok || v - a > 2.6 + R() * 2.4) && a !== null) { const l = v - a - .045, m = a + l / 2; if (l > .2) g.push(box(W - .045, .14, l, c * u + s * m, -.07 - R() * .012, -s * u + c * m, cores[R() * 3 | 0], 1, dir)); a = ok ? v : null; }
    }
  }
  return g;
}

export class MarMonstro extends Stage {
  get looks() { return [LOOK([.82, .98, .90], [.30, .46, .46], [.12, .26, .26], [.9, 1.4, 1.25], [.07, .17, .15])]; }
  get dust() { return '#6a8288'; }
  /** a luta passa para o dorso do monstro (combat/ato3/visitantes.js): o navio some e o limite é o dele; null volta */
  montar(limite) { this.dorso = limite; for (const o of this.navio) o.visible = !limite; this.shadowDirty = true; }
  clampIn(p, m = .6) { if (this.dorso) return this.dorso(p, m); const r = Math.hypot(p.x, p.z), l = beira(Math.atan2(p.x, p.z)) - m; if (r > l) { p.x *= l / r; p.z *= l / r; } return p; }
  inside(p, m = .5) { if (this.dorso) { const q = this.dorso(p.clone(), m); return q.x === p.x && q.z === p.z; } return dentro(p.x, p.z, m); }
  fit(A) { const p = A.pos, w = A.vel; if (A.st === 'blown' && p.x * w.x + p.z * w.z > 0 && !dentro(p.x, p.z, .6)) { this.clampIn(p); A.crash?.(); } this.clampIn(p); }
  build(scene) {
    const mat = this.begin(scene, 11); this.camR = 16; this.far = 30; const add = this.add, R = rng(311);
    this.skyM = encoberto(sky(scene, { top: [.014, .044, .046], low: [.10, .23, .20], cloud: [.18, .31, .27], shade: [.022, .072, .068], cover: .9, speed: 2.4 }));
    this.mar = sea(scene, { y: AGUA, amp: .78, deep: [.003, .026, .024], shallow: [.016, .112, .090], horizon: [.09, .22, .19], foam: .34, calm: [0, 0, 10, 10] });
    this.monstro = V(0, AGUA, -25);
    const antes = scene.children.length;
    // o casco por baixo da plataforma: a silhueta da beira descendo para dentro d'água
    { const P = [], n = 160; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, p = (a, k, y) => [Math.sin(a) * beira(a) * k, y, Math.cos(a) * beira(a) * k];
        const A = p(a0, 1.005, -.02), B = p(a1, 1.005, -.02), C = p(a0, .86, -2.2), D = p(a1, .86, -2.2); P.push(...A, ...C, ...B, ...B, ...C, ...D, 0, -.16, 0, ...p(a0, 1.0, -.16), ...p(a1, 1.0, -.16)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); add(new THREE.Mesh(prep(g, CASCO, 22), mat)); }
    // os três pedaços, cada um com as tábuas num rumo, e as vigas que os prendem
    const proa = (x, z) => z < -3 + x * .18, bordo = (x, z) => !proa(x, z) && x < -1.6 - z * .12, porao = (x, z) => !proa(x, z) && !bordo(x, z);
    add([...tabuas(R, Math.PI / 2 + .18, CONVES, proa), ...tabuas(R, -.55, TABUA, bordo), ...tabuas(R, .12, PORAO, porao)], false);
    { const g = []; const faixa = (ax, az, bx, bz) => { const n = 26; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t); if (!dentro(x, z, .1)) continue; const ry = Math.atan2(bx - ax, bz - az), l = Math.hypot(bx - ax, bz - az) / n; g.push(box(.34, .05, l + .02, x, -.012, z, VIGA, 1, ry)); if (i % 3 === 1) g.push(box(.62, .016, .16, x, .016, z, FERRO, 4, ry + (R() - .5) * .4)); } };
      faixa(-14, -5.5, 14, -.5); faixa(-1.25, -3.2, -3.0, 13);
      // o alçapão do porão, fechado, e argolas de ferro
      for (const e of [-1, 1]) { g.push(box(3.0, .018, .16, 3.4, .006, 3.2 + e * 1.3, VIGA, 1, .12), box(.16, .018, 2.6, 3.4 + e * 1.45, .006, 3.2, VIGA, 1, .12)); }
      for (const [x, z] of [[2.2, 4.0], [4.6, 2.4], [-5, -6], [6, -5.5], [-7, 3]]) g.push(bit(new THREE.TorusGeometry(.17, .03, 6, 14), FERRO, 4, x, .02, z, R() * 3, Math.PI / 2));
      add(g, false); }
    // a amurada quebrada: trechos em pé na beira, com balaústres faltando
    { const g = []; const n = 120; for (let i = 0; i < n; i++) { const a = i / n * TAU, da = Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))); if (da < .85) continue; /* o norte fica aberto */
        const s = Math.sin(a * 5 + 1.3) + Math.sin(a * 11); if (s < -.1) continue; const r = beira(a) + .06, x = Math.sin(a) * r, z = Math.cos(a) * r, h = s > .7 ? .95 : .35 + R() * .5;
        g.push(box(.16, h, .16, x, h / 2 - .1, z, VIGA, 22, a, (R() - .5) * .25)); if (s > .7) g.push(box(TAU * r / n + .05, .12, .22, x, .9, z, VIGA, 22, a)); g.push(box(TAU * r / n + .05, .22, .14, x, .02, z, CASCO, 22, a)); }
      this.ring(g, 20); }
    // as cavernas do casco (as costelas do navio), saindo da água dos dois lados
    { const g = []; for (const lado of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -7 + i * 3 + R(), x = lado * (beira(Math.atan2(lado * 12, z)) + 1.6 + i % 2 * .5), h = 2.2 + R() * 2.6 - (i < 2 ? .8 : 0);
          g.push(tube([V(x - lado * .4, -2.4, z), V(x + lado * .9, -.4, z + .1), V(x + lado * .9, h * .55, z + .2), V(x + lado * (.1 + R() * .5), h, z + .3)], t => .26 * (1 - t * .55), VIGA, 22, 14, 6)); }
      this.ring(g, 14); }
    // o mastro caído, com a vergas e a vela rasgada, atrás (sul-oeste) e um mastro atravessado na água
    { const g = [bar(V(-13.5, -1.6, 7), V(-9.6, 9.5, 12.4), .34, .2, VIGA, 22, 9), bar(V(-14.2, 6.2, 8.6), V(-8.4, 7.4, 12.6), .14, .14, VIGA, 22, 6), ...rope(V(-9.7, 9.2, 12.3), V(-6, .2, 11.6), .5, .025, CORDA), ...rope(V(-9.7, 9.2, 12.3), V(-12.8, .1, 2), .9, .025, CORDA)];
      add(g); add([sail(-11.3, 6.7, 10.7, 6.2, 4.6, { c: '#8c8272', torn: .55, seed: 7, ry: 2.55, belly: .8 })]);
      add([bar(V(9, -.8, 13), V(21, -.3, -4), .42, .3, VIGA, 22, 9), bar(V(14.5, -.5, 5), V(16.5, 2.2, 6.5), .16, .08, VIGA, 22, 6), bar(V(17, -.4, 1), V(15, 1.4, -1.5), .14, .06, VIGA, 22, 6)]); }
    // carga solta na beira, fora do caminho
    { const g = []; const em = (a, k) => { const r = beira(a) - k; return [Math.sin(a) * r, Math.cos(a) * r]; };
      for (const [a, s] of [[1.05, .85], [1.2, .6], [-1.5, .7], [.35, .75]]) { const [x, z] = em(a, .1); g.push(...crate(x, 0, z, s, R() * 6)); }
      for (const a of [-.45, -.62, 2.0, -2.2]) { const [x, z] = em(a, .15); g.push(...barrel(x, 0, z, .36, .82)); }
      for (const a of [.75, -1.15, 1.85]) { const [x, z] = em(a, .35); g.push(...coil(x, 0, z, .38)); }
      for (let i = 0; i < 46; i++) { const a = R() * TAU, [x, z] = em(a, .15 + R() * .7); g.push(box(.08 + R() * .1, .03, .4 + R() * .9, x, .02, z, TABUA[i % 3], 1, R() * 6)); }
      add(g); }
    this.navio = scene.children.slice(antes);
    // pedaços à deriva: sobem e descem com o mar
    { const sorte = rng(313), soltos = [];
      const jangada = () => { const g = []; for (let k = 0; k < 7; k++) g.push(box(.5, .14, 2.4 + sorte() * 2.2, -1.6 + k * .54, 0, (sorte() - .5) * .9, TABUA[k % 3], 1, (sorte() - .5) * .12)); g.push(box(3.9, .1, .22, 0, -.12, -.8, VIGA, 22), box(3.9, .1, .22, 0, -.12, .8, VIGA, 22)); return g; };
      const quilha = () => [tube([V(-4, -.6, 0), V(-1.5, 1.0, .1), V(1.5, 1.1, 0), V(4, -.5, -.1)], t => .9 * Math.sin(Math.PI * (t * .86 + .07)), CASCO, 22, 20, 9), tube([V(-4, -.4, 0), V(-1.5, 1.85, .1), V(1.5, 1.95, 0), V(4, -.3, -.1)], () => .12, VIGA, 22, 16, 5)];
      for (const [x, z, f, s] of [[-17, -6, jangada, 1], [18.5, 9, jangada, 1.2], [6, 20, jangada, .9], [-19, 13, quilha, 1], [22, -15, quilha, 1.3], [-25, -20, jangada, 1.5]]) { const m = add(f().reduce((a, b) => (a.push(b), a), [])); m.position.set(x, AGUA + .3, z); m.rotation.y = sorte() * TAU; m.scale.setScalar(s); soltos.push([m, x, z, sorte() * TAU]); }
      for (let i = 0; i < 26; i++) { const a = sorte() * TAU, r = 15 + sorte() * 14, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -15 && Math.abs(x) < 9) continue; const m = add(i % 4 ? [box(.3, .14, 1.2 + sorte() * 2, 0, 0, 0, TABUA[i % 3], 1)] : barrel(0, -.35, 0, .34, .8)); m.position.set(x, AGUA + .2, z); m.rotation.set((sorte() - .5) * .3, sorte() * TAU, (sorte() - .5) * .3); soltos.push([m, x, z, sorte() * TAU]); }
      this.movers.push(() => { const t = this.t; for (const [m, x, z, f] of soltos) { m.position.y = AGUA + .22 + Math.sin(t * 1.25 + x * .31 + z * .12) * .42 + Math.sin(t * 1.7 + z * .47) * .18; m.rotation.z = Math.sin(t * .9 + f) * .09; } }); }
    // rochas escuras ao longe e a névoa sobre a água
    add([[-46, -52, 7, 13], [38, -60, 9, 17], [56, 18, 8, 9], [-58, 22, 10, 12], [-14, -72, 12, 8], [20, 62, 9, 8]].map(([x, z, w, h], i) => boulder(x, AGUA - 1, z, w, h, w * .8, 41 + i, '#22322c')), false);
    veu(scene, { r: 46, h: 13, y: AGUA - .5, color: [.08, .19, .17], alpha: .72, speed: .03 });
    this.espuma = motes(scene, { n: 260, box: [13, 3.2, 8], y: AGUA, color: '#9ab8bc', size: .09, vel: [0, .7, 0], sway: .7, add: false, alpha: .5, seed: 9, at: [0, -25] });
    this.pingos = splashes(scene, 10, .02); this.pingos.k.value = .2;
    this.rainU = rain(scene, { n: 1500, alpha: .22, wind: [.42, .12], seed: 41 });
    this.movers.push(dt => { const f = this.furia = Math.max(0, (this.furia || 0) - dt * .35); this.mar.amp.value = .78 + f * .55; this.mar.foam.value = .34 + f * .3; this.espuma.k.value = .5 + f * .5; });
  }
  rugir(f = 1) { this.furia = clamp(f); }
  resetTower() { super.resetTower(); this.furia = 0; this.montar(null); }
}
