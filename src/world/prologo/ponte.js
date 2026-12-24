// A ponte de corda sobre o abismo de folhas vermelhas: toras como degraus, cordas claras, subindo entre paredões com musgo e quedas d'água.
// bridge(0) a ponte sumiu; bridge(1) está inteira. A alquimia a ergue tora a tora. Quem faz a cena segura o herói enquanto ela não está lá.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { walk, START, END, Trail } from '../walk.js'; import { box, bit, cyl, ball, bar, tube, falls, M4 } from '../kit.js'; import { prep } from '../../render/cel.js'; import { V, rng, damp, clamp, lerp, smooth, TAU } from '../../core/math.js';
import { Stage, LOOK, seaSky, motes, fish, floor } from './stage.js';

const LOG = ['#4a3330', '#3c2a2b', '#57403a'], ROPE = '#d8d0c0', TRUNK = '#3a2529', RED = ['#8e1f2a', '#a52a30', '#6c1622', '#bd4033'], ROCK = ['#6b6a70', '#575964', '#7a776c'], MOSS = ['#4e6138', '#3d5034'];
const H = 11, rise = z => H * smooth(0, 1, clamp((START - 8 - z) / (START - END - 16))), mid = z => 1.6 * Math.sin(z * .048) * smooth(50, 36, z) * smooth(-44, -30, z), DZ = .62, HALF = 1.45;

/** um tufo: um miolo escuro e muitas folhas soltas em volta */
const LEAF = new THREE.OctahedronGeometry(1, 0).toNonIndexed().scale(1, .12, .55);
export const tuft = (x, y, z, s, R, list = RED) => { const g = [bit(new THREE.IcosahedronGeometry(s * .34, 0), list[2], 2, x, y, z, R() * 6, R(), R(), 1, .6, 1)]; for (let i = 0; i < 70; i++) { const a = R() * TAU, b = Math.acos(R() * 2 - 1), d = s * (.65 + R() * .6), k = .24 + R() * .22; g.push(bit(LEAF.clone(), list[R() * list.length | 0], 2, x + Math.sin(b) * Math.cos(a) * d * 1.25, y + Math.cos(b) * d * .7, z + Math.sin(b) * Math.sin(a) * d * 1.25, R() * 6, (R() - .5) * 1.4, (R() - .5) * 1.4, k)); } return g; };

export class RopeBridge extends walk(Stage) {
  get seed() { return 23; }
  get looks() { return [LOOK([.95, .68, .62], [.30, .18, .30], [.13, .07, .15], [1.5, .55, .42], [.13, .055, .075])]; }
  get dust() { return '#6c3a38'; }
  trail() { return { mid, rise, half: () => HALF }; }
  things() { this.accent = '#ff8a70'; this.view = V(0, H, -30); return []; }
  lay(add, R, T) {
    const g = [], far = [], M = this.mat;
    // as toras: uma instância cada, para a ponte poder sumir e voltar
    const N = Math.ceil((START - END + 6) / DZ), log = new THREE.CylinderGeometry(.2, .2, HALF * 2 + .7, 8).rotateZ(Math.PI / 2).toNonIndexed(), sets = [[], [], []];
    for (let i = 0; i < N; i++) { const z = START + 4 - i * DZ; sets[i % 3].push({ i, z, p: V(T.mid(z), rise(z) - .2, z), ry: T.yaw(z) - Math.PI + (R() - .5) * .08, rz: (R() - .5) * .05, k: .92 + R() * .16 }); }
    this.logs = sets.map((s, k) => { const m = add(new THREE.InstancedMesh(prep(log.clone(), LOG[k], 2), M, s.length), false); m.userData.s = s; return m; }); this.count = N;
    // cordas e postes: uma peça por trecho de 5 m, que aparece junto com as toras dele
    this.spans = [];
    for (let a = START + 4; a > END - 2; a -= 5) {
      const q = [], b = a - 5, at = (z, s, h) => V(T.mid(z) + s * (HALF + .28), rise(z) + h, z);
      for (const s of [-1, 1]) { q.push(bar(at(a, s, -.25), at(a, s, 1.05), .13, .11, LOG[1], 2, 7)); const sag = h => [0, .25, .5, .75, 1].map(t => at(lerp(a, b, t), s, h - .14 * Math.sin(t * Math.PI))); q.push(tube(sag(1.0), () => .045, ROPE, 2, 10, 5), tube(sag(.55), () => .025, ROPE, 2, 10, 4), tube([at(a, s, -.3), at((a + b) / 2, s, -.38), at(b, s, -.3)], () => .12, LOG[0], 2, 6, 6)); for (const t of [.33, .66]) q.push(bar(at(lerp(a, b, t), s, -.3), at(lerp(a, b, t), s, .9), .018, .018, ROPE, 2, 4)); }
      this.spans.push({ i: (START + 4 - a) / DZ, m: add(new THREE.Mesh(mergeGeometries(q), M), false) });
    }
    // as duas margens: rocha firme onde a ponte começa e termina
    for (const [z0, dir] of [[START + 4.5, 1], [END - 1.5, -1]]) { const y = rise(z0); g.push(box(12, 1.2, 9, 0, y - .65, z0 + dir * 4.4, ROCK[0], 1), box(10, 14, 8, 0, y - 8, z0 + dir * 4.8, ROCK[1], 1), box(12.4, .3, 9.2, 0, y - .1, z0 + dir * 4.4, MOSS[1], 9)); for (const s of [-1, 1]) g.push(bar(V(s * 2.2, y, z0), V(s * 2.2, y + 3.4, z0), .3, .22, TRUNK, 2, 8), ...tuft(s * 2.6, y + 3.8, z0, 1.3, R)); }
    // paredões do abismo, com prateleiras de musgo e cipós
    const rockG = new THREE.DodecahedronGeometry(1, 0);
    for (const s of [-1, 1]) for (let z = START + 24; z > END - 34; z -= 4.2) for (let k = 0; k < 4; k++) {
      const x = s * (15 + R() * 6 + (k === 3 ? 6 : 0)), y = -26 + k * 12 + R() * 6, w = 4 + R() * 4; (k > 1 ? g : far).push(bit(rockG.clone(), ROCK[R() * 3 | 0], 1, x, y, z + R() * 3, R() * 6, R() * .4, R() * .4, w, w * (1.1 + R()), w * .8));
      if (R() < .5) g.push(bit(rockG.clone(), MOSS[R() * 2 | 0], 2, x - s * w * .25, y + w * 1.25, z, R() * 6, 0, 0, w * .75, w * .22, w * .6)); if (R() < .35) { const top = y + w * .9, px = x - s * w * .85; g.push(bar(V(px, top, z), V(px + (R() - .5), top - 3 - R() * 6, z), .08, .02, MOSS[1], 2, 5)); }
      if (R() < .5) g.push(...tuft(x - s * w * .7, y + w * (.9 + R() * .5), z + R() * 2, 1.3 + R() * 1.4, R));
    }
    // a mata vermelha que se fecha por cima e dos lados, presa em galhos que saem da rocha
    for (const s of [-1, 1]) for (let z = START + 6; z > END - 12; z -= 2.1) {
      const y = rise(clamp(z, END, START)), x = s * (6.5 + R() * 4), top = y + 1 + R() * 6; far.push(bar(V(s * 19, y - 5 + R() * 3, z + R() * 2), V(x, top, z), .4, .1, TRUNK, 2, 6)); g.push(...tuft(x, top + .4, z, 1.3 + R() * 1.1, R));
      if (R() < .7) g.push(...tuft(s * (4.6 + R() * 3), y - 1.5 - R() * 3, z + 1.5, .8 + R() * .8, R));
      g.push(...tuft(s * (9 + R() * 4), y + (R() - .3) * 9, z + R() * 2, 2 + R(), R));
      if (R() < .35) { const h = y + 7 + R() * 3; g.push(...tuft(s * (1.5 + R() * 3), h, z, 1.2 + R(), R)); }
    }
    // lá embaixo, o leito de folhas
    for (let i = 0; i < 620; i++) g.push(bit(new THREE.IcosahedronGeometry(1, 0), RED[R() * 4 | 0], 2, (R() - .5) * 38, -21 - R() * 5, START + 20 - R() * 150, R() * 6, 0, 0, 2 + R() * 2.6, .5 + R() * .7, 2 + R() * 2.6));
    far.push(prep(floor(150, 0, 0, -30), '#3a0f18', 2));
    add(g); add(far, false);
    add(falls([[-15.5, 14, 6, 2.2, 36, Math.PI / 2], [15.5, 20, -26, 3, 44, -Math.PI / 2], [-16, 22, -58, 2.6, 46, Math.PI / 2]], [.55, .62, .70], [.16, .20, .30], .8), false);
    this.skyU = seaSky(this.scene, { top: [.16, .30, .42], deep: [.035, .03, .07], frame: .6 }); this.swim = fish(this, this.scene, { n: 24, y: [26, 44], color: '#0e1826' });
    this.leaves = motes(this.scene, { n: 320, box: [30, 16, 30], y: -2, color: '#c22d32', size: .13, vel: [.25, -.7, .1], sway: .9, add: false, leaf: true });
    const sparks = motes(this.scene, { n: 160, box: [6, 4, 14], color: '#ffd66a', size: .05, vel: [0, 1.4, 0], sway: .15, alpha: 0 });
    this.span1 = 1; this.span0 = 1; this.shown = -1; this.movers = [dt => { this.swim(); this.span0 = damp(this.span0, this.span1, 1.6, dt); if (Math.abs(this.span0 - this.span1) < .002) this.span0 = this.span1; if (this.span0 !== this.shown) this.build_(this.span0); sparks.k.value = clamp(Math.abs(this.span1 - this.span0) * 6); }];
    this.build_(1);
  }
  /** desenha a ponte erguida até a fração k */
  build_(k) {
    this.shown = k; const upto = k * this.count, M = new THREE.Matrix4();
    for (const m of this.logs) { m.userData.s.forEach((o, i) => { const f = clamp(upto - o.i); M.copy(M4(o.p.x, o.p.y - (1 - f) * 2.5, o.p.z, o.ry, (1 - f) * 2, o.rz, f * o.k, f, f)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; }
    for (const s of this.spans) s.m.visible = upto > s.i + 2;
  }
  /** 0 sumida, 1 inteira */
  bridge(k, instant = false) { this.span1 = clamp(k); if (instant) { this.span0 = this.span1; this.build_(this.span0); } }
  resetTower() { super.resetTower(); this.bridge(1, true); }
}
