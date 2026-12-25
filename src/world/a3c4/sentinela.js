// C16, o lago Sentinela. Duas arenas:
//   lagoSentinela    a margem, antes do amanhecer: o lago parado entre as montanhas, a ilha de rocha com a boca da caverna acesa
//                      ao longe.
//                      g.arena.ilha  o pé da boca da caverna na ilha (V3)
//   cavernaNucleo    a caverna grande e sombria, com o que parece uma tocha no centro, sobre um estrado de pedra, e que não é.
//                      g.arena.pedestal          onde o Núcleo Grisório fica (V3, o alto do estrado)
//                      g.arena.pousar(objeto)    põe o item ali (ex.: nucleo() de characters/ato3) e apaga a falsa tocha; null tira
//                      g.arena.chama(k)          força da falsa tocha, 0 a 1
//                      g.arena.tremer(k)         a caverna treme e solta poeira e lascas (para o desabamento), 0 a 1
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, darkSky, sky, ridge, snowfall, box, bit, cyl, ball, cone, bar, tube, boulder, mist, prep, lights, G, V, rng, clamp, TAU, pinheiros, espalhar, agua, chamas, halos } from './comum.js';

// ---------------------------------------------------------------------------------------------------------------- o lago
const NEVE = '#b8c0cc', NEVE2 = '#9ea8b8', ROCHA = '#4e525a', ROCHA2 = '#3c4048', ESCURO = '#090a0e';
const MARGEM = -8.6, NIVEL = -.55, ILHA = [3, -45];
const curva = x => Math.sin(x * .17 + 1) * .9 + Math.sin(x * .43) * .35;

export class LagoSentinela extends Stage {
  get looks() { return [LOOK([.86, .85, .94], [.36, .44, .60], [.19, .25, .40], [1.10, 1.0, 1.12], [.22, .28, .36])]; }
  get dust() { return '#c8d0dc'; }
  inside(p, m = .5) { return p.z > MARGEM + m && Math.hypot(p.x, p.z) < this.R - m; }
  clampIn(p, m = .3) { p.z = Math.max(p.z, MARGEM + m); return p; }
  fit(A) { this.clampIn(A.pos); }
  build(scene) {
    const mat = this.begin(scene, 12); this.camR = 18; this.far = 34; const add = this.add, R = rng(373), g = [];
    this.ilha = V(ILHA[0], NIVEL + .6, ILHA[1] + 11.5);
    sky(scene, { top: [.075, .12, .19], low: [.42, .44, .50], cloud: [.55, .50, .54], shade: [.16, .21, .30], cover: .5, speed: .4, stars: .35 });
    // a margem: neve até a água, o barranco baixo de pedra
    { const N = 96, W = 140, P = [], at = i => { const x = -W / 2 + i * W / N; return [x, MARGEM - .7 + curva(x)]; }, tri = (...p) => p.forEach(q => P.push(...q));
      for (let i = 0; i < N; i++) { const [a, za] = at(i), [b, zb] = at(i + 1); tri([a, 0, za], [a, 0, 80], [b, 0, zb], [b, 0, zb], [a, 0, 80], [b, 0, 80]); tri([a, 0, za], [b, 0, zb], [a, -1.3, za - .3], [b, 0, zb], [b, -1.3, zb - .3], [a, -1.3, za - .3]); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); add(new THREE.Mesh(prep(q, NEVE, 21), mat), false); }
    agua(scene, new THREE.PlaneGeometry(300, 200).rotateX(-Math.PI / 2).translate(0, NIVEL, MARGEM - 100), { fundo: [.004, .014, .022], ceu: [.12, .15, .22], brilho: [.70, .50, .46], luz: [.45, -.9], beira: MARGEM - 1.5, longe: [46, 190] });
    // pedras da beira e dentro d'água
    { const pedra = (x, z, s, y) => { g.push(boulder(x * 53 + z * 7 | 0, x, y, z, s, s * .7, s * .85, R() < .5 ? ROCHA : ROCHA2, 2), bit(new THREE.SphereGeometry(s * .68, 9, 5), NEVE, 21, x, y + s * .46, z, R() * 6, 0, 0, 1, .32, .85)); };
      for (let i = 0; i < 70; i++) { const x = -36 + i * 1.05 + R() * .7; if (R() < .5) pedra(x, MARGEM - .95 + curva(x) - R() * .4, .2 + R() * R() * .8, -.3); }
      for (const [x, z, s] of [[-13, -15, 1.6], [-16.5, -19, 2.6], [-12, -20.5, .9], [15, -13.5, 1.0], [19, -24, 2.2], [-7, -27, .7]]) pedra(x, z, s, NIVEL + .1);
      // os rochedos grandes que fecham a margem dos lados
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (15 + i * 1.6 + R() * 2), z = -6 + i * 3.2 + R() * 2, h = 1.4 + R() * 3.2; pedra(x + s * 1.5, z, h * .9, h * .2); }
      for (const [x, z] of espalhar(R, 40, 12.8, 22, 2.6, (x, z) => z > MARGEM + 1.5)) g.push(bit(new THREE.SphereGeometry(.6 + R() * .8, 10, 6), R() < .5 ? NEVE : NEVE2, 21, x, -.2, z, R() * 6, 0, 0, 1, .34, .8));
      for (const [x, z] of espalhar(R, 26, 12.4, 19, 2.4, (x, z) => z > MARGEM + 1.5)) g.push(boulder(x * 29 | 0, x, .05, z, .15 + R() * .45, .25, .2 + R() * .4, ROCHA2, 2));
      this.ring(g, 20); }
    // o cais de pedra quebrado, avançando na água
    { const c = []; for (let i = 0; i < 9; i++) { if (i === 6) continue; const z = MARGEM - 1.1 - i * .95; c.push(box(2.1 - (R() * .25), .24, .86, -5.6 + (R() - .5) * .14, -.14 - i * .012 - (i > 6 ? .12 : 0), z, i % 2 ? ROCHA : '#585c64', 2, (R() - .5) * .08)); for (const e of [-1, 1]) if (i % 2 === 0) c.push(cyl(.17, .15, 1.5, -5.6 + e * .92, -1.4, z, ROCHA2, 2, 8)); } add(c); }
    // a ilha: um cone de rocha com neve no alto e a boca da caverna virada para a margem
    { const [X, Z] = ILHA, il = [];
      il.push(boulder(21, X, -1.5, Z, 17, 3.6, 12, ROCHA2, 2, 2));
      for (const [dx, dy, dz, sx, sy, sz, s] of [[0, 4, -2, 9, 8, 7, 22], [-7, 1.5, 1, 6, 4.6, 5, 23], [8, 1, 0, 6, 4, 5, 24], [1.5, 9.5, -3, 5, 5.5, 4.5, 25], [-3, 6, 3, 4, 3.6, 3.5, 26], [13, -.2, 2, 3, 2.4, 3, 27], [-13, -.2, 2, 3.4, 2.6, 3, 28]]) il.push(boulder(s, X + dx, dy, Z + dz, sx, sy, sz, s % 2 ? ROCHA : '#474b53', 2, 1));
      il.push(boulder(31, X + 1.5, 14.0, Z - 3, 2.6, 1.5, 2.4, NEVE, 21), boulder(32, X - .5, 11.3, Z - 1.2, 4.2, 1.0, 3.2, NEVE2, 21), boulder(33, X - 7, 5.6, Z + 1, 3.4, .8, 2.8, NEVE2, 21), boulder(34, X + 8, 4.6, Z, 3.4, .7, 2.8, NEVE2, 21));
      // a boca: dois pilares de rocha, a verga e o escuro lá dentro
      const bz = Z + 10.6;
      for (const s of [-1, 1]) il.push(boulder(41 + s, X + s * 4.1, 2.6, bz - .6, 2.0, 3.8, 2.2, ROCHA, 2), boulder(45 + s, X + s * 3.0, .5, bz + .8, 1.2, 1.5, 1.4, ROCHA2, 2));
      il.push(boulder(49, X, 6.4, bz - .8, 4.6, 1.7, 2.4, ROCHA, 2), bit(new THREE.CircleGeometry(3.0, 20), ESCURO, 2, X, 2.4, bz - .1, 0, 0, 0, 1, 1.25, 1));
      add(il, false);
      // a luz lá no fundo, pequena: é o que se vê de longe
      chamas(scene, [[X, 1.0, bz + .15, .75]], [.9, .55, .2]); halos(scene, [[X, 1.5, bz + .2, 2.4]], [.20, .11, .04]); }
    // as montanhas em volta do lago e o pinheiral das beiras
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 100, w: 34, base: -4, h: 26, seed: 67, color: y => y > .5 ? '#b8bcc8' : '#343e52' }), ridge({ r: 146, w: 50, base: -4, h: 48, seed: 19, color: y => y > .45 ? '#ccc6d0' : '#4a5468' })]), mat), false);
    pinheiros(scene, [...espalhar(R, 150, 18, 48, 3.2, (x, z) => z > MARGEM + 1 && !(Math.abs(x) < 9 && z > 10 && z < 20)).map(([x, z]) => [x, z, .7 + R() * .55]), ...espalhar(R, 70, 26, 62, 3, (x, z) => z < MARGEM - 3 && Math.abs(x) > 30).map(([x, z]) => [x, z, .7 + R() * .5, NIVEL + .2])], { seed: 71, tom: '#6c7a86' });
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) add(new THREE.Mesh(boulder(300 + i * 2 + s, s * (31 + R() * 24), NIVEL - .6, -8 - i * 6, 7 + R() * 6, 1.8 + R(), 5 + R() * 3, ROCHA2, 2), mat), false);
    // névoa deitada no lago
    { const n = []; for (let i = 0; i < 40; i++) n.push([(R() - .5) * 90, NIVEL + .35 + R() * .5, MARGEM - 8 - R() * 30, 6 + R() * 8]); mist(scene, n, '#9aa6ba', .12); }
    snowfall(scene, { n: 220, wind: .5, size: .032, alpha: .5 });
    this.movers.push(() => G.uFog.value.set(24, 150, .86));
  }
}

// -------------------------------------------------------------------------------------------------------------- a caverna
const PAREDE = '#565c6a', PAREDE2 = '#40444f', CHAO = '#474a50', LASCA = '#4c515c';
/** o estrado no meio da caverna */
export const ESTRADO = V(0, 0, -7.5);
const RAIO = 1.45, ALTO = .46;

export class CavernaNucleo extends Stage {
  get looks() { return [LOOK([.82, .90, 1.06], [.40, .45, .60], [.20, .23, .36], [.72, .90, 1.22], [.04, .05, .08])]; }
  get dust() { return '#6a7080'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m && Math.hypot(p.x - ESTRADO.x, p.z - ESTRADO.z) > RAIO + m * .4; }
  clampIn(p, m = .3) { const dx = p.x - ESTRADO.x, dz = p.z - ESTRADO.z, d = Math.hypot(dx, dz), r = RAIO + m; if (d < r) { p.x = ESTRADO.x + (d ? dx / d : 0) * r; p.z = ESTRADO.z + (d ? dz / d : 1) * r; } return p; }
  fit(A) { this.clampIn(A.pos); }
  camIn(p) { const d = Math.hypot(p.x, p.z); if (d > 16) { p.x *= 16 / d; p.z *= 16 / d; } p.y = Math.min(p.y, 9.5); }
  build(scene) {
    const mat = this.begin(scene, 13.5); this.camR = 17; this.far = 34; const add = this.add, R = rng(379), g = [];
    this.pedestal = V(ESTRADO.x, ALTO, ESTRADO.z);
    darkSky(scene, '#030408');
    add(new THREE.Mesh(prep(floor(34, 0, 9, -.004, 72), CHAO, 9), mat), false);
    // o estrado: dois degraus de pedra talhada, rachados
    add([cyl(RAIO, RAIO - .06, .2, ESTRADO.x, -.02, ESTRADO.z, '#50535b', 2, 10), cyl(RAIO - .45, RAIO - .5, .28, ESTRADO.x, .18, ESTRADO.z, '#5a5d66', 2, 10)]);
    // as paredes: rochedos em duas fiadas, o teto perdido no escuro
    { const par = [];
      for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + R() * .07, d = 20 + R() * 2.4, x = Math.sin(a) * d, z = Math.cos(a) * d, h = 6 + R() * 5;
        par.push(boulder(1000 + i, x, h * .15, z, 2.8 + R() * 1.6, h, 2.8 + R() * 1.6, i % 2 ? PAREDE : PAREDE2, 2));
        par.push(boulder(1040 + i, x * 1.1, 10 + R() * 3, z * 1.1, 4.4 + R() * 2, 6 + R() * 3, 4.4 + R() * 2, PAREDE2, 2)); }
      for (const m of this.ring(par, 20).userData.meshes) m.layers.disable(1); }
    // a fenda ao fundo, por onde entra um resto de luz fria
    { const f = []; for (let k = 0; k < 5; k++) f.push(box(.35 + (k % 2) * .35, 2.4, .1, -5.5 + Math.sin(k * 2.3) * .5, 3 + k * 2.2, -18.2, '#3a5074', 7, 0, Math.sin(k * 1.7) * .25)); add(f, false); halos(scene, [[-5.5, 7.5, -17.6, 7]], [.035, .065, .12]).n.value = 1; }
    // estalagmites, estalactites e pedregulhos pelo contorno
    for (const [x, z] of espalhar(R, 70, 14.2, 19, 1.7)) { const h = .5 + R() * R() * 3.4; g.push(cone(.24 + h * .13, h, x, -.08, z, R() < .5 ? LASCA : PAREDE, 2, 7)); }
    for (const [x, z] of espalhar(R, 60, 14, 19.5, 1.8)) g.push(boulder(x * 61 | 0, x, .08, z, .25 + R() * .8, .2 + R() * .5, .25 + R() * .7, PAREDE, 2));
    this.ring(g, 20);
    { const t = []; for (const [x, z] of espalhar(R, 80, 3, 19, 2.6)) { const L = 1.2 + R() * R() * 5; t.push(bit(new THREE.ConeGeometry(.18 + L * .09, L, 7), R() < .5 ? PAREDE : PAREDE2, 2, x, 12.5 + R() * 2 - L / 2, z, 0, Math.PI, 0)); } this.teto = add(t, false); }
    // pedras pequenas e rentes no chão, fora do miolo
    { const c = []; for (const [x, z] of espalhar(R, 90, 7, 14, 1.3, (x, z) => Math.hypot(x, z - ESTRADO.z) > 2.4)) c.push(boulder(x * 17 + z | 0, x, -.01, z, .05 + R() * .11, .045, .06 + R() * .1, LASCA, 2)); add(c, false); }
    // a falsa tocha: uma luz pequena e quente que, de longe, parece fogo
    this.luzFalsa = new THREE.Group(); scene.add(this.luzFalsa);
    { const y = 1.2; this.fogo = chamas(scene, [[ESTRADO.x, y - .14, ESTRADO.z, .42], [ESTRADO.x + .05, y - .16, ESTRADO.z + .03, .24]]); this.clarao = halos(scene, [[ESTRADO.x, y, ESTRADO.z, 1.5]], [.20, .11, .04]);
      // o que segura a "tocha": uma haste fina de pedra
      const h = new THREE.Mesh(mergeGeometries([cyl(.09, .05, .62, 0, 0, 0, '#3a3d45', 2, 7), cyl(.05, .13, .1, 0, .62, 0, '#50535b', 2, 8)]), mat); h.position.set(ESTRADO.x, ALTO, ESTRADO.z); h.layers.enable(1); this.luzFalsa.add(h); }
    // as lascas que caem quando a caverna treme
    { const list = []; for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(boulder(2000 + i, 0, 0, 0, .1 + R() * .25, .1 + R() * .2, .1 + R() * .22, LASCA, 2), mat), a = R() * TAU, d = 4 + R() * 12; m.userData = { x: Math.sin(a) * d, z: Math.cos(a) * d, f: R(), v: .55 + R() * .5 }; m.visible = false; m.frustumCulled = false; scene.add(m); list.push(m); } this.lascas = list; }
    this.po = motes(scene, { n: 500, box: [30, 11, 30], color: '#8a8e98', size: .045, vel: [0, -2.4, 0], sway: .2, add: false, alpha: 0, seed: 23 });
    motes(scene, { n: 130, box: [30, 9, 30], color: '#8898c0', size: .022, vel: [.03, .05, 0], sway: .7, alpha: .45 });
    { const n = []; for (const [x, z] of espalhar(R, 30, 12, 19, 3.4)) n.push([x, .3 + R() * .5, z, 5 + R() * 5]); mist(scene, n, '#3a4664', .2); }
    this.forca = 1; this.item = null; this.treme = 0;
    this.movers.push(dt => this.viver(dt));
  }
  viver(dt) {
    G.uFog.value.set(16, 62, .92); this.peca?.update(dt);
    const k = this.item ? 0 : this.forca, f = .9 + .1 * Math.sin(this.t * 8.3) * Math.sin(this.t * 3.7); this.fogo.n.value = k > .02 ? 2 : 0; this.fogo.k.value = k; this.clarao.k.value = k * f;
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 12; L.pos.set(ESTRADO.x, 1.7, ESTRADO.z + .5); if (this.item) L.col.setRGB(.08, .36, .55); else L.col.setRGB(.62, .34, .11).multiplyScalar(k * f);
    const t = this.treme; this.po.k.value = t * .7; for (const m of this.lascas) { const u = m.userData, on = u.f < t; m.visible = on; if (!on) continue; const q = (this.t * u.v + u.f * 7) % 1.4; m.position.set(u.x, Math.max(.08, 11 - 12 * q * q), u.z); m.rotation.set(q * 5 + u.f * 6, q * 3, 0); }
    if (this.eye) this.teto.visible = this.eye.y < 10;
    this.scene.position.x = Math.sin(this.t * 47) * .03 * t; this.scene.position.y = Math.sin(this.t * 61) * .02 * t;
  }
  pousar(obj) {
    const o = obj?.group || obj || null; if (this.item) { this.scene.remove(this.item); this.peca?.dispose?.(); } this.item = o; this.peca = obj?.update ? obj : null;
    if (o) { o.position.set(ESTRADO.x, ALTO, ESTRADO.z); this.scene.add(o); obj.acordar?.(this.scene); } this.luzFalsa.visible = !o; this.shadowDirty = true;
  }
  chama(k) { this.forca = clamp(k); }
  tremer(k) { this.treme = clamp(k); }
  resetTower() { super.resetTower(); this.pousar(null); this.chama(1); this.tremer(0); this.scene.position.set(0, 0, 0); }
}
