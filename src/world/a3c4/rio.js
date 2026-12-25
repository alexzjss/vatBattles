// C14, o rio abaixo: a floresta nevada em lua cheia, o rio que corre entre beiras de gelo, placas de gelo descendo, a floresta
// dos dois lados. A luta é na margem de cá; o rio fica ao norte.
//   g.arena.beira     o z da margem (o jogo para aí: não se entra na água)
//   g.arena.lua       a direção da lua (V3)
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, sky, ridge, snowfall, deadTree, box, bit, cyl, ball, cone, bar, tube, boulder, mist, prep, G, V, rng, clamp, TAU, pinheiros, espalhar, agua } from './comum.js';

const NEVE = '#b4c0d6', NEVE2 = '#98a6c0', PEDRA = '#525662', PEDRA2 = '#42454f', GELO = '#8cacc8', TRONCO = '#3a3230';
export const BEIRA = -8.4;
const OUTRA = -23, NIVEL = -.5, LUA = [-.3, .42, -.86];
/** o quanto a margem serpenteia em x */
const curva = x => Math.sin(x * .13) * 1.5 + Math.sin(x * .37 + 2) * .5;

/** um barranco de neve: o topo em y=0 e a face caindo para a água. de z0 (beira) para longe (dir -1 norte, 1 sul) */
function margem(dir, z0, fundo) {
  const N = 90, W = 150, P = [], at = i => { const x = -W / 2 + i * W / N; return [x, z0 + curva(x) * (z0 === BEIRA ? .35 : 1)]; };
  const tri = (...p) => p.forEach(q => P.push(...q));
  for (let i = 0; i < N; i++) { const [a, za] = at(i), [b, zb] = at(i + 1), A = [a, 0, za], B = [b, 0, zb], C = [a, 0, fundo], D = [b, 0, fundo], E = [a, -1.2, za + dir * -.25], F = [b, -1.2, zb + dir * -.25];
    if (dir > 0) { tri(A, C, B, B, C, D); tri(A, B, E, B, F, E); } else { tri(A, B, C, B, D, C); tri(A, E, B, B, E, F); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, NEVE, 21);
}

export class RioGelado extends Stage {
  get looks() { return [LOOK([.80, .90, 1.16], [.30, .38, .62], [.14, .20, .42], [.80, 1.05, 1.55], [.10, .15, .27])]; }
  get dust() { return '#dce6f6'; }
  get beira() { return BEIRA; }
  inside(p, m = .5) { return p.z > BEIRA + m && Math.hypot(p.x, p.z) < this.R - m; }
  clampIn(p, m = .3) { p.z = Math.max(p.z, BEIRA + m); return p; }
  fit(A) { this.clampIn(A.pos); }
  build(scene) {
    const mat = this.begin(scene, 12); this.camR = 18; this.far = 34; const add = this.add, R = rng(359), g = [];
    this.lua = V(...LUA).normalize();
    sky(scene, { top: [.022, .038, .10], low: [.11, .17, .32], cloud: [.20, .26, .42], shade: [.05, .08, .17], cover: .42, speed: .5, stars: .8, moon: { dir: LUA, size: .06, col: [.92, .95, 1.0], halo: [.20, .26, .40] } });
    add(new THREE.Mesh(margem(1, BEIRA - .6, 80), mat), false); add(new THREE.Mesh(margem(-1, OUTRA, -90), mat), false);
    add(new THREE.Mesh(prep(new THREE.PlaneGeometry(150, BEIRA - OUTRA + 6).rotateX(-Math.PI / 2).toNonIndexed().translate(0, -1.6, (BEIRA + OUTRA) / 2), '#141c28', 2), mat), false);
    agua(scene, new THREE.PlaneGeometry(150, BEIRA - OUTRA + 5).rotateX(-Math.PI / 2).translate(0, NIVEL, (BEIRA + OUTRA) / 2), { fundo: [.001, .007, .020], ceu: [.022, .052, .13], brilho: [.55, .68, .90], luz: [LUA[0], LUA[2]], fluxo: [2.1, 0], beira: BEIRA - 1.2, longe: [55, 140] });
    // pedras das duas beiras, com neve em cima, e as do meio do rio
    { const pedra = (x, z, s, y = NIVEL + .1) => { g.push(boulder(x * 77 + z * 13 | 0, x, y, z, s, s * .7, s * .85, R() < .5 ? PEDRA : PEDRA2)); g.push(bit(new THREE.SphereGeometry(s * .72, 9, 5), NEVE, 21, x, y + s * .48, z, R() * 6, 0, 0, 1, .36, .85)); };
      for (let i = 0; i < 90; i++) { const x = -40 + i * .9 + R() * .6; if (R() < .45) pedra(x, BEIRA - .75 + curva(x) * .35 - R() * .3, .2 + R() * R() * .7, -.2); pedra(x, OUTRA + curva(x) + R() * .5, .3 + R() * .8); }
      for (const [x, z, s] of [[-14, -13, 1.3], [-9.5, -18.5, .8], [7, -16, 1.1], [15, -12.5, .9], [21, -19, 1.6], [-24, -16, 1.8], [1.5, -20.5, .6]]) pedra(x, z, s);
      add(g, false); }
    // placas de gelo descendo o rio
    { const placas = []; for (let i = 0; i < 17; i++) { const s = .4 + R() * R() * 1.3, q = new THREE.CylinderGeometry(s, s * .92, .14, 6 + (i % 2)).toNonIndexed(); const m = new THREE.Mesh(mergeGeometries([prep(q, GELO, 4), prep(new THREE.CircleGeometry(s * .72, 7).rotateX(-Math.PI / 2).toNonIndexed().translate(.08, .075, .04), NEVE, 21)]), mat);
        m.userData = { x: -45 + i * 5.3 + R() * 3, z: BEIRA - 2.4 - R() * (BEIRA - OUTRA - 4.4), v: 1.1 + R() * 1.1, g: (R() - .5) * .3, f: R() * TAU }; m.frustumCulled = false; scene.add(m); placas.push(m); }
      this.movers.push(() => { for (const m of placas) { const u = m.userData, x = ((u.x + this.t * u.v + 45) % 90) - 45; m.position.set(x, NIVEL + .02 + Math.sin(this.t * 1.7 + u.f) * .025, u.z + Math.sin(this.t * .4 + u.f) * .3); m.rotation.y = u.f + this.t * u.g; } }); }
    // o tronco caído atravessado rio acima, e galhos presos nele
    { const t = [tube([V(-21, .2, BEIRA), V(-19, .55, -15), V(-20.5, .35, OUTRA - 1)], k => .55 * (1 - k * .35), TRONCO, 22, 24, 9), tube([V(-19.4, .5, -13.5), V(-17.6, 1.5, -14.4), V(-17, 2.3, -15.8)], k => .16 * (1 - k), TRONCO, 22, 10, 6), tube([V(-19.6, .8, -13), V(-19.2, 1.05, -15), V(-19.8, .8, -17)], () => .2, NEVE, 21, 14, 6)]; add(t); }
    // a margem de cá: capim congelado na beira, montes de neve e pedras em volta do ringue
    { const c = []; for (let i = 0; i < 240; i++) { const x = -24 + R() * 48, z = BEIRA - .35 + curva(x) * .35 + R() * .5; if (Math.abs(x) < 9 && R() < .7) continue; const h = .2 + R() * .35; c.push(bar(V(x, -.04, z), V(x + (R() - .5) * .3, h, z + (R() - .5) * .3), .009, .002, R() < .5 ? '#70745e' : '#5c5a50', 9, 3)); }
      for (const [x, z] of espalhar(R, 46, 12.8, 22, 2.4, (x, z) => z > BEIRA + 1.5)) c.push(bit(new THREE.SphereGeometry(.6 + R() * .8, 10, 6), R() < .5 ? NEVE : NEVE2, 21, x, -.2, z, R() * 6, 0, 0, 1, .34, .8));
      for (const [x, z] of espalhar(R, 14, 12.5, 18, 4, (x, z) => z > BEIRA + 1.5)) c.push(boulder(x * 31 | 0, x, .1, z, .5 + R() * .6, .5, .5 + R() * .4, PEDRA2), bit(new THREE.SphereGeometry(.4, 8, 5), NEVE, 21, x, .46, z, 0, 0, 0, 1.2, .35, 1));
      add(c, false); }
    // árvores secas junto da água
    { const t = []; for (const [x, z] of [[-13.5, -7.4], [14.5, -6.8], [-10, -24.5], [11, -25], [24, -7]]) t.push(...deadTree(x, z, 4.5 + R() * 3, R, { c: '#2c2626', lean: .4, depth: 4 })); add(t); }
    // a floresta: dos dois lados do rio
    pinheiros(scene, [...espalhar(R, 150, 16, 46, 3.3, (x, z) => z > BEIRA + 2).map(([x, z]) => [x, z, .75 + R() * .55]), ...espalhar(R, 190, 25, 58, 3.1, (x, z) => z < OUTRA - 3).map(([x, z]) => [x, z, .8 + R() * .6]), ...espalhar(R, 26, 14, 34, 3, (x, z) => z > BEIRA + 2 && Math.abs(x) > 14).map(([x, z]) => [x, z, .55 + R() * .3])], { seed: 61, tom: '#74808e' });
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 82, w: 30, base: -2, h: 22, seed: 41, color: y => y > .55 ? '#8c9cc0' : '#202c48' }), ridge({ r: 116, w: 40, base: -2, h: 42, seed: 97, color: y => y > .5 ? '#a4b4d6' : '#303e60' })]), mat), false);
    { const n = []; for (let i = 0; i < 14; i++) n.push([(R() - .5) * 80, NIVEL + .2 + R() * .6, BEIRA - 2 - R() * 13, 5 + R() * 7]); mist(scene, n, '#56689a', .11); const f = []; for (const [x, z] of espalhar(R, 26, 18, 40, 4)) f.push([x, .6 + R(), z, 7 + R() * 7]); mist(scene, f, '#5c6e9c', .16); }
    snowfall(scene, { n: 260, wind: .7, size: .035, alpha: .5 });
    this.movers.push(() => G.uFog.value.set(18, 90, .9));
  }
}
