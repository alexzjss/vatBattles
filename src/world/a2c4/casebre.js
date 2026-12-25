// C15, o casebre: uma cabana pequena de tábuas brancas coberta de cinzas até a janela, num descampado sem cor.
import * as THREE from 'three';
import { Stage, LOOK, motes } from '../prologo/stage.js';
import { sky, deadTree } from '../ato1b/comum.js';
import { box, bit, cyl, turn } from '../kit.js'; import { prep } from '../../render/cel.js';
import { V, rng, clamp, TAU } from '../../core/math.js';
import { boulder, sash, ground } from './comum.js';

const BOARD = '#d2c9ac', BOARD2 = '#b9b098', TRIM = '#8c8a88', ASH = '#6e6b6a', ASH2 = '#807c79', ASH3 = '#5a5756', ROOF = '#4a4648';

/** o monte de cinza em volta das paredes: sobe do chão até o peitoril, baixo na porta */
function drift(W, D) {
  const n = 96, P = [], rows = [[1.9, -.02], [1.15, .28], [.55, .72], [-.02, 1.12]];
  const at = (i, k) => {
    const u = (i % n) / n * 4, s = u | 0, f = u - s, x = [-W / 2 + f * W, W / 2, W / 2 - f * W, -W / 2][s], z = [D / 2, D / 2 - f * D, -D / 2, -D / 2 + f * D][s];
    const corner = Math.pow(Math.abs(f - .5) * 2, 6), nx = [0, 1, 0, -1][s] * (1 - corner) + Math.sign(x) * corner * .7, nz = [1, 0, -1, 0][s] * (1 - corner) + Math.sign(z) * corner * .7;
    const door = s === 0 ? clamp((Math.abs(x + 1.6) - .5) / .9, 0, 1) : 1, wave = 1 + .18 * Math.sin(i * .41) + .1 * Math.sin(i * 1.13), [out, y] = rows[k];
    return [x + nx * out * wave * (.45 + .55 * door), y * (.14 + .86 * door) * (.92 + .08 * wave), z + nz * out * wave * (.45 + .55 * door)];
  };
  for (let i = 0; i < n; i++) for (let k = 0; k < rows.length - 1; k++) { const a = at(i, k), b = at(i + 1, k), c = at(i, k + 1), e = at(i + 1, k + 1); P.push(...a, ...b, ...c, ...b, ...e, ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return prep(g, ASH2, 21);
}

export class AshHut extends Stage {
  get looks() { return [LOOK([.84, .80, .78], [.42, .41, .48], [.26, .25, .32], [1.1, 1.0, 1.0], [.36, .34, .35])]; }
  get dust() { return '#9a9694'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 19; this.far = 33; const add = this.add, R = rng(161);
    this.skyM = sky(scene, { top: [.16, .14, .16], low: [.45, .42, .42], cloud: [.54, .50, .49], shade: [.20, .18, .20], cover: .9, speed: .5 });
    add(new THREE.Mesh(ground(100, ASH, 9, -.008), mat), false);
    { const g = []; for (let i = 0; i < 90; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 30, r = .5 + R() * 2; g.push(bit(new THREE.CircleGeometry(r, 10).rotateX(-Math.PI / 2), R() < .5 ? '#757170' : '#67635f', 9, Math.sin(a) * d, .003 + i * 3e-5, Math.cos(a) * d, R() * 6, 0, 0, 1, 1, .3 + R() * .4)); }
      for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 14.5 + R() * 24, r = .8 + R() * 2.6; g.push(boulder(2200 + i, Math.sin(a) * d, -r * .06, Math.cos(a) * d, r * 1.5, r * .22, r, i % 2 ? ASH : ASH2, 9, 2)); }
      add(g, false); }
    // o casebre
    { const g = [], W = 6.4, D = 4.8, H = 3.3;
      g.push(box(W, H, D, 0, H / 2, 0, BOARD2, 0));
      for (const [len, off, ry] of [[W, D / 2, 0], [W, D / 2, Math.PI], [D, W / 2, Math.PI / 2], [D, W / 2, -Math.PI / 2]]) { const q = []; for (let y = .16, i = 0; y < H - .05; y += .27, i++) q.push(box(len + .06, .24, .07, (R() - .5) * .05, y, off + .03 + (i % 2) * .008, R() < .3 ? '#b4ab92' : BOARD, 0, 0, (R() - .5) * .012)); for (const e of [-1, 1]) q.push(box(.18, H, .12, e * len / 2, H / 2, off + .05, TRIM, 2)); g.push(...turn(q, 0, 0, ry)); }
      // empenas e telhado de duas águas, com cinza acumulada
      { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(0, 1.9); s.lineTo(W / 2, 0); s.closePath(); const t = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }).translate(0, 0, -D / 2); t.computeVertexNormals(); g.push(bit(t, BOARD2, 0, 0, H, 0)); }
      const len = Math.hypot(W / 2 + .5, 2.1), a = Math.atan2(2.1, W / 2 + .5);
      for (const e of [-1, 1]) { g.push(box(len, .14, D + .8, e * (W / 4 + .25), H + 1.02, 0, ROOF, 2, 0, -e * a)); for (let k = 0; k < 9; k++) g.push(box(.07, .06, D + .8, e * (.3 + k * .38), H + 2.1 - (.3 + k * .38) * Math.tan(a) + .1, 0, '#3a3638', 2, 0, -e * a)); g.push(box(len * (e < 0 ? .5 : .32), .12, D * .8, e * (e < 0 ? 2.45 : 2.75), H + (e < 0 ? .62 : .42), (R() - .5), ASH2, 9, 0, -e * a)); }
      g.push(box(.3, .18, D + .9, 0, H + 2.12, 0, ASH2, 9), box(.6, 1.4, .6, 1.8, H + 1.5, -1, '#6a6260', 0), box(.76, .16, .76, 1.8, H + 2.25, -1, TRIM, 2));
      g.push(box(1.15, 2.3, .1, -1.6, 1.15, D / 2 + .09, '#77736e', 0), box(1.4, .16, .18, -1.6, 2.38, D / 2 + .1, TRIM, 2), box(.08, .08, .08, -1.15, 1.45, D / 2 + .18, '#3a3638', 4));
      g.push(...sash(1.4, 1.75, D / 2 + .1, 1.4, 1.15, { frame: TRIM, glass: '#1a181c' }));
      // a cinza até a janela, amontoada contra as paredes
      g.push(drift(W, D));
      add(turn(g, .5, -18, -.14, 0, 1.25)); }
    // cerca quase enterrada e troncos queimados
    { const g = []; for (let i = 0; i < 26; i++) { const x = -20 + i * 1.6; if (Math.abs(x) < 5 || R() < .2) continue; g.push(box(.16, .7 + R() * .4, .14, x, .3, -15.5 + (R() - .5) * .3, '#5c5654', 2, 0, (R() - .5) * .3)); if (R() < .6) g.push(box(1.6, .09, .08, x + .8, .45, -15.5, '#5c5654', 2, 0, (R() - .5) * .14)); }
      for (const [x, z, h] of [[-13, -19, 6], [12, -23, 7], [-19, -6, 5.5], [20, -9, 6.5], [-17, 13, 5], [18, 12, 6], [-28, -24, 8], [29, -20, 7], [4, 25, 5], [-6, -31, 7]]) g.push(...deadTree(x, z, h, R, { c: '#2d2929' }));
      add(g); }
    { const g = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + R() * .1, d = 68 + R() * 18; g.push(boulder(2400 + i, Math.sin(a) * d, -3, Math.cos(a) * d, 13 + R() * 9, 5 + R() * 9, 10, '#4a4648', 25)); } add(g, false); }
    motes(scene, { n: 800, box: [34, 12, 34], color: '#c9c5c2', size: .055, vel: [.35, -.42, .1], sway: .9, add: false, leaf: true, alpha: .75 });
  }
}
