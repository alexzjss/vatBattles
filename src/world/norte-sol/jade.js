// A Câmara de Jade do Castelo do Sol Primordial (1.3): câmara circular verde e dourada, estátuas em nichos, uma galeria de janelinhas
// acesas sob a cúpula e a luz que cai do alto. A aula de Aura e o mestre se passam aqui.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, cyl, ball, cone, bar, turn, pools, beam } from '../kit.js';
import { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
import { inward } from './comum.js'; import { G, lights, prep } from '../../render/cel.js'; import { V, rng, TAU } from '../../core/math.js';

const JADE = '#24605a', JADE2 = '#1c4c48', JADE3 = '#2e7268', GOLD = '#b8954a', GOLD2 = '#8a7038', STONE = '#8c8870', BRONZE = '#4a4a34', WHITE = '#c8c6b8', NICHE = '#0e201e';
const at = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d, -a];
const wx0 = (a, WR) => at(a, WR + .05);
/** anel chato no piso */
const hoop = (r0, r1, y, c, m = 2) => prep(new THREE.RingGeometry(r0, r1, 72).rotateX(-Math.PI / 2).toNonIndexed().translate(0, y, 0), c, m);
/** uma estátua encapada, sem rosto, sobre o plinto; arm: a pose */
function statue(k, c) {
  const g = [box(1.5, .5, 1.1, 0, .25, 0, STONE, 0), box(1.7, .12, 1.3, 0, .56, 0, GOLD, 4), cyl(.55, .26, 2.3, 0, .62, 0, c, 4, 10), cyl(.3, .36, .55, 0, 2.55, 0, c, 4, 10), ball(.22, 0, 3.32, 0, c, 4, 10, .9, 1.15, 1), cone(.32, .45, 0, 3.32, -.05, c, 4, 8)];
  for (const s of [-1, 1]) { const up = (k === 0 && s > 0) || k === 2; g.push(bar(V(s * .3, 2.95, 0), V(s * .58, up ? 3.3 : 2.45, .12), .12, .09, c, 4, 7), bar(V(s * .58, up ? 3.3 : 2.45, .12), V(s * (up ? .7 : .2), up ? 3.95 : 2.35, .42), .09, .06, c, 4, 7)); }
  if (k === 1) g.push(bar(V(0, .7, .45), V(0, 3.0, .45), .04, .04, GOLD2, 4, 6), cone(.1, .4, 0, 3.0, .45, GOLD2, 4, 4)); if (k === 2) g.push(ball(.22, 0, 4.15, .42, GOLD, 4, 12)); if (k === 3) g.push(cyl(.34, .16, .14, 0, 2.38, .45, GOLD2, 4, 12));
  return g;
}

export class JadeChamber extends Stage {
  get looks() { return [LOOK([1.0, .92, .68], [.30, .40, .42], [.14, .22, .26], [1.3, 1.15, .7], [.10, .17, .15])]; }
  get dust() { return '#a8a080'; }
  build(scene) {
    this.begin(scene, 12); this.camR = 14; this.far = 15; const add = this.add, R = rng(601), WR = 16.6, H = 8.2, N = 14;
    // o piso: o medalhão dourado no centro, os anéis, o espelho de jade em volta e o caminho ao sul
    { const g = [prep(floor(WR + .5, 0, 2), JADE, 2), hoop(0, 6.4, .003, '#8e7c4c'), hoop(0, 5.9, .004, '#9a8a5a'), hoop(5.2, 5.45, .006, '#6e3a30'), hoop(4.6, 4.75, .007, GOLD, 4), hoop(2.5, 2.62, .008, GOLD2, 4), hoop(0, 1.1, .009, '#8a764a'), hoop(1.1, 1.26, .010, GOLD, 4)];
      for (let i = 0; i < 48; i++) { const [x, z, ry] = at(i / 48 * TAU, 3.55); g.push(box(.05, .004, 1.9, x, .011, z, '#76663e', 2, ry)); const [qx, qz] = at((i + .5) / 48 * TAU, 4.98); if (i % 2) g.push(box(.3, .004, .16, qx, .012, qz, '#c0a868', 2, ry)); }
      for (let i = 0; i < 8; i++) { const [x, z, ry] = at((i + .5) / 8 * TAU, 1.85); g.push(box(.24, .004, .9, x, .012, z, GOLD2, 4, ry)); }
      for (const [r, c] of [[7.6, JADE2], [9.2, JADE3], [10.9, JADE2], [12.6, JADE3]]) g.push(hoop(r, r + .5, .004, c), hoop(r + .5, r + .58, .006, GOLD2, 4));
      g.push(box(2.4, .008, 10, 0, .014, 11.4, '#4a2e28', 2), box(.12, .009, 10, -1.28, .015, 11.4, GOLD, 4), box(.12, .009, 10, 1.28, .015, 11.4, GOLD, 4)); add(g, false); }
    // a parede: nichos com estátuas entre colunas
    { const g = [], w = TAU * WR / N; for (let i = 0; i < N; i++) { const a = i / N * TAU, [x, z, ry] = at(a, WR + .4); g.push(box(w + .2, H, .5, x, H / 2, z, JADE2, 0, ry));
        const [qx, qz] = at(a, WR + .08); g.push(box(2.3, 4.6, .12, qx, 2.9, qz, NICHE, 2, ry), bit(new THREE.CircleGeometry(1.15, 20, 0, Math.PI), NICHE, 2, at(a, WR + .01)[0], 5.2, at(a, WR + .01)[1], ry)); const [fx, fz] = at(a, WR - .02); g.push(bit(new THREE.TorusGeometry(1.2, .1, 6, 24, Math.PI), GOLD2, 4, fx, 5.2, fz, ry)); for (const s of [-1, 1]) g.push(box(.2, 4.6, .14, fx + Math.cos(a) * s * 1.2, 2.9, fz + Math.sin(a) * s * 1.2, GOLD2, 4, ry));
        const [sx, sz] = at(a, WR - .55); if (i !== 7) g.push(...turn(statue(i % 4, i === 3 ? WHITE : BRONZE), sx, sz, ry)); else g.push(...turn([box(2.0, 3.4, .1, 0, 1.7, -.3, '#3a2e20', 4), box(.08, 3.4, .12, 0, 1.7, -.24, GOLD, 4), ball(.09, -.22, 1.6, -.2, GOLD, 4, 8), ball(.09, .22, 1.6, -.2, GOLD, 4, 8)], sx, sz, ry));
        const [cx, cz] = at(a + Math.PI / N, WR - .55); g.push(cyl(.75, .66, .6, cx, 0, cz, STONE, 0, 12), cyl(.48, .42, H - 1.5, cx, .6, cz, JADE3, 2, 16), cyl(.52, .52, .16, cx, 1.1, cz, GOLD, 4, 16), cyl(.46, .46, .12, cx, H - 1.7, cz, GOLD, 4, 16), cyl(.5, .74, .6, cx, H - .9, cz, GOLD2, 4, 12)); }
      add(g, false); }
    // o entablamento com a grega, a galeria de janelinhas acesas e a cúpula
    { const g = [], M = 112; for (let i = 0; i < M; i++) { const a = i / M * TAU, [x, z, ry] = at(a, WR - .05), w = TAU * WR / M; g.push(box(w + .05, .34, .9, x, H - .1, z, GOLD2, 4, ry), box(w + .05, 1.0, .4, at(a, WR + .2)[0], H + .55, at(a, WR + .2)[1], STONE, 0, ry), box(w + .05, .18, .8, x, H + 1.12, z, GOLD, 4, ry));
        const [kx, kz] = at(a, WR - .03); if (i % 2 === 0) g.push(box(w * .8, .1, .05, kx, H + .85, kz, BRONZE, 4, ry), box(.1, .5, .05, kx, H + .6, kz, BRONZE, 4, ry), box(w * .5, .1, .05, kx, H + .4, kz, BRONZE, 4, ry));
        g.push(box(w + .05, 2.0, .4, at(a, WR + .4)[0], H + 2.2, at(a, WR + .4)[1], JADE2, 0, ry)); if (i % 2) { const [wx, wz] = at(a, WR + .17); g.push(box(.46, 1.0, .06, wx, H + 1.95, wz, '#e8d8a0', 7, ry), bit(new THREE.CircleGeometry(.23, 10, 0, Math.PI), '#e8d8a0', 7, at(a, WR + .15)[0], H + 2.45, at(a, WR + .15)[1], ry)); } else g.push(box(.2, 1.9, .3, wx0(a, WR)[0], H + 2.15, wx0(a, WR)[1], GOLD2, 4, ry));
        g.push(box(w + .05, .3, .9, x, H + 3.3, z, GOLD2, 4, ry)); }
      add(g, false); }
    { const dome = new THREE.SphereGeometry(WR + .2, 48, 14, 0, TAU, .22, Math.PI / 2 - .22).scale(1, 6.4 / (WR + .2), 1).translate(0, H + 3.3, 0); add([inward(dome, '#4a5a44', 2)], false); const g = [];
      const P = (a, k) => { const b = k * (Math.PI / 2 - .22), [x, z] = at(a, Math.cos(b) * (WR + .05)); return V(x, H + 3.3 + Math.sin(b) * 6.4, z); }; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; for (let k = 0; k < 8; k++) g.push(bar(P(a, k / 8), P(a, (k + 1) / 8), .12, .1, GOLD2, 4, 5)); }
      for (const k of [.3, .62, 1]) for (let i = 0; i < 64; i++) g.push(bar(P(i / 64 * TAU, k), P((i + 1) / 64 * TAU, k), .1, .1, GOLD2, 4, 5)); g.push(prep(new THREE.CircleGeometry(3.7, 32).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + 9.75, 0), '#f4ecc8', 7)); add(g, false); }
    // a mesa de pedra clara da aula, ao norte, com um livro aberto
    { const g = [box(2.9, .2, 1.2, 0, .1, -13.4, STONE, 0), box(2.4, .85, .85, 0, .62, -13.4, WHITE, 2), box(2.7, .14, 1.05, 0, 1.1, -13.4, WHITE, 2), box(.34, .05, .46, -.18, 1.2, -13.4, '#e0d8bc', 2, 0, .06), box(.34, .05, .46, .18, 1.2, -13.4, '#e0d8bc', 2, 0, -.06), box(.76, .04, .5, 0, 1.18, -13.4, '#2e4a30', 2)]; for (const s of [-1, 1]) g.push(box(.55, .8, .55, s * 2.2, .4, -13.2, WHITE, 2), box(.66, .1, .66, s * 2.2, .85, -13.2, GOLD, 4)); add(g); }
    // a luz do alto
    scene.add(beam(V(0, H + 9.6, 0), V(0, 0, -.5), 2.4, 4.6, [.050, .046, .028]), beam(V(1.2, H + 9.6, -1), V(2.4, 0, -2.5), .5, 1.3, [.045, .042, .026]));
    this.pool = add(pools([[0, 0, 5.4, [.045, .038, .018]]]), false);
    darkSky(scene, '#0a1614'); this.dustU = motes(scene, { n: 110, box: [12, 8, 12], color: '#fff0c0', size: .022, vel: [.03, -.05, 0], alpha: .4, at: [0, 0] });
    this.movers.push(() => this.live_()); this.live_();
  }
  live_() { G.uFog.value.set(22, 70, .6); const L = lights.pool[3]; L.life = L.max = 1; L.r = 15; L.pos.set(0, 7, 0); L.col.setRGB(.34, .30, .16); }
}
