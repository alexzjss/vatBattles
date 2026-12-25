// O bunker dos caçadores, refeito (C08, o refúgio onde Azrael morre): salão subterrâneo de azulejo, colunas de ferro,
// mezanino com guarda-corpo, a mesa do mapa, as jaulas dos dragões e a porta-cofre ao norte, deixada aberta.
// Toma o lugar do antigo na luta com o Ômega (1.1), no fim do ritual e nos duelos. Herda dele o cofre que fecha
// (vault) e as fases: o fogo negro de chama azul só sobe quando o Ômega o acende.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Bunker, cage, shutter } from '../bunker.js';
import { box, bit, cyl, bar, pools, prep, lights, G, V, rng, clamp, TAU, motes } from './comum.js';
import { damp, lerp } from '../../core/math.js';
import { celEnv } from '../../render/cel.js';
import { darkSky } from '../prologo/stage.js';

const N = 12, WR = 23.5, H = 12, ALT = 7.2, FUNDO = 2.4;
const AZULEJO = ['#b0a992', '#a49d88', '#b8b098'], ESCURO = '#2c3630', FRISO = '#6a4c30', CIMA = '#4a3a2c', FERRO = '#262428', LATAO = '#a8844a', MAD = '#4c3224', LUZ = '#ffd28a';
const lado = 2 * WR * Math.tan(Math.PI / N) + .1;
/** peças desenhadas na parede i: z = 0 é a face de dentro, +z para fora */
const naParede = (list, i) => { const M = new THREE.Matrix4().makeRotationY(i / N * TAU + Math.PI).multiply(new THREE.Matrix4().makeTranslation(0, 0, WR)); for (const k of list) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } return list; };

/** guarda-corpo de ferro com corrimão de madeira */
function guarda(g, a, b, h = 1.05) {
  const n = Math.max(2, Math.round(a.distanceTo(b) / .42)), up = V(0, h, 0);
  g.push(bar(a.clone().add(up), b.clone().add(up), .06, .06, MAD, 2, 6), bar(a.clone().add(V(0, .12, 0)), b.clone().add(V(0, .12, 0)), .03, .03, FERRO, 4, 5));
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n), k = i % 6 ? .022 : .05; g.push(bar(p, p.clone().add(up), k, k, FERRO, 4, 4)); if (i % 3 === 1) g.push(bit(new THREE.TorusGeometry(.13, .018, 4, 12), FERRO, 4, p.x, p.y + h * .55, p.z, Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2)); }
}

export class BunkerCacadores extends Bunker {
  build(scene) {
    const mat = this.mat = celEnv(), R = rng(808), add = (m, sh = true) => { if (Array.isArray(m)) m = new THREE.Mesh(mergeGeometries(m), mat); if (sh) m.layers.enable(1); scene.add(m); return m; };
    Object.assign(this, { R: 15, rub: [], posts: [], tw: [], debris: [], floatK: 0, phase: 0, target: 0, t: 0 });
    // o piso: lajes grandes e foscas, em anéis, calmo sob a luta
    add(new THREE.Mesh(prep(new THREE.CircleGeometry(60, 48).toNonIndexed().rotateX(-Math.PI / 2).translate(0, -.04, 0), '#2a2420', 2), mat), false);
    { const g = [], P = 1.9; for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) { const x = i * P, z = j * P; if (Math.hypot(x, z) > WR + .6) continue; g.push(box(P - .03, .04, P - .03, x, -.02, z, (i + j) % 2 ? '#534638' : '#5c4e3e', 2)); }
      for (const r of [6, 15.6]) for (let k = 0, n = Math.round(r * 8); k < n; k++) { const a = (k + .5) / n * TAU; g.push(box(TAU * r / n + .02, .008, .12, Math.sin(a) * r, .006, Math.cos(a) * r, '#3a3028', 2, a)); }
      add(g, false); }
    // as paredes
    const g = [], lit = [];
    for (let i = 0; i < N; i++) {
      const a = [], l = [];
      if (i === 0) { // o norte: o vão redondo da porta-cofre
        const s = new THREE.Shape(); s.moveTo(-lado / 2, 0); s.lineTo(-lado / 2, H); s.lineTo(lado / 2, H); s.lineTo(lado / 2, 0); s.closePath(); const h = new THREE.Path(); h.absarc(0, 4.1, 3.9, 0, TAU); s.holes.push(h);
        const p = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false, curveSegments: 28 }).toNonIndexed(); p.computeVertexNormals(); a.push(prep(p, AZULEJO[0], 1));
        a.push(bit(new THREE.TorusGeometry(4.15, .5, 8, 40), FERRO, 4, 0, 4.1, -.05)); for (let k = 0; k < 16; k++) { const q = k / 16 * TAU; a.push(bit(new THREE.SphereGeometry(.16, 8, 6), LATAO, 4, Math.sin(q) * 4.15, 4.1 + Math.cos(q) * 4.15, -.5)); }
        for (const x of [-5.4, 5.4]) { a.push(box(.3, .5, .14, x, 4.4, -.1, LATAO, 4)); l.push(bit(new THREE.SphereGeometry(.22, 10, 7), LUZ, 7, x, 4.85, -.28)); }
      } else {
        a.push(box(lado, H, 1.2, 0, H / 2, .6, CIMA, 2));
        // lambril de azulejo escuro, azulejo claro por cima até o mezanino
        a.push(box(lado, .3, .24, 0, .15, -.06, MAD, 2), box(lado, 2.3, .1, 0, 1.45, -.03, ESCURO, 2), box(lado, .18, .24, 0, 2.68, -.08, FRISO, 2), box(lado, ALT - 2.8, .08, 0, (ALT + 2.8) / 2, -.02, AZULEJO[i % 3], 1));
        for (let x = -lado / 2 + .4; x < lado / 2; x += .55) a.push(box(.035, 2.3, .04, x, 1.45, -.09, '#1a201c', 2));
        const porta = i === 3 || i === 6 || i === 9;
        if (porta) a.push(box(2.6, 4.0, .12, 0, 2.0, -.12, '#1c120e', 2), box(3.1, .35, .3, 0, 4.15, -.14, FRISO, 2), box(.26, 4.0, .3, -1.4, 2.0, -.14, FRISO, 2), box(.26, 4.0, .3, 1.4, 2.0, -.14, FRISO, 2), box(.12, .12, .14, .9, 2.0, -.24, LATAO, 4));
        for (const x of porta ? [-3.4, 3.4] : [-3, 3]) { a.push(box(.2, .45, .1, x, 4.0, -.1, LATAO, 4), bar(V(x, 4.0, -.1), V(x, 4.1, -.42), .035, .035, LATAO, 4, 5), cyl(.22, .14, .09, x, 4.1, -.42, LATAO, 4, 10)); l.push(bit(new THREE.SphereGeometry(.17, 10, 7), LUZ, 7, x, 4.36, -.42)); }
        // no andar de cima: estantes
        for (const x of [-3, 3]) { a.push(box(3.2, 2.9, .16, x, ALT + 1.6, -.02, '#241812', 2)); for (let s = 0; s < 4; s++) { a.push(box(3.2, .08, .34, x, ALT + .24 + s * .7, -.1, MAD, 2)); let q = x - 1.5; while (q < x + 1.4) { const w = .09 + R() * .12, h = .34 + R() * .22; a.push(box(w, h, .22, q + w / 2, ALT + .28 + h / 2 + s * .7, -.1, ['#6b3a34', '#42544e', '#7a6238', '#3e3a58', '#8a7a66'][R() * 5 | 0], 2)); q += w + .015; } } }
      }
      g.push(...naParede(a, i)); lit.push(...naParede(l, i));
    }
    // mezanino em volta (menos sobre a porta-cofre), com o guarda-corpo, e as colunas nos cantos
    { const q = [], quina = (i, r) => { const a = (i + .5) / N * TAU + Math.PI; return V(Math.sin(a) * r, ALT, Math.cos(a) * r); }, ri = (WR - FUNDO) / Math.cos(Math.PI / N), rm = WR - FUNDO / 2;
      for (let i = 1; i < N; i++) { const a = [box(2 * rm * Math.tan(Math.PI / N) + .1, .24, FUNDO, 0, ALT - .12, -FUNDO / 2, MAD, 2), box(2 * (WR - FUNDO) * Math.tan(Math.PI / N), .34, .16, 0, ALT - .34, -FUNDO, FERRO, 4)]; q.push(...naParede(a, i)); guarda(q, quina(i - 1, ri), quina(i, ri)); }
      for (let i = 0; i < N; i++) { const p = quina(i, ri - .1); q.push(cyl(.2, .17, H, p.x, 0, p.z, FERRO, 4, 12), cyl(.42, .28, .5, p.x, 0, p.z, FERRO, 4, 12), cyl(.2, .42, .45, p.x, ALT - .95, p.z, FERRO, 4, 12), cyl(.2, .36, .4, p.x, H - .4, p.z, FERRO, 4, 12)); }
      add(q); }
    // a escada de ferro e madeira, encostada no leste
    { const q = [], n = 24, x0 = 17.8, w = 2.2, z0 = 7.5, z1 = -4.5; for (let i = 0; i < n; i++) { const t = (i + 1) / n, z = z0 + (z1 - z0) * (i + .5) / n, y = ALT * t; q.push(box(w, .1, (z0 - z1) / n + .08, x0 + w / 2, y - .05, z, MAD, 2)); }
      for (const x of [x0, x0 + w]) { q.push(bar(V(x, -.1, z0), V(x, ALT - .2, z1), .11, .11, FERRO, 4, 6)); guarda(q, V(x, .15, z0), V(x, ALT, z1), 1); }
      q.push(box(3.6, .2, 2.4, x0 + 1.6, ALT - .1, z1 - 1.1, MAD, 2), cyl(.14, .14, ALT, x0 + .2, 0, z1 - 2, FERRO, 4, 10)); add(q); }
    // a mesa do mapa, a oeste, com cadeiras; o mapa aceso por dentro, baixo, para não disputar com os golpes
    { const x = -18, q = [], l = [], oct = (r, h, y, c, m) => bit(new THREE.CylinderGeometry(r, r, h, 8), c, m, x, y, 0, Math.PI / 8, 0, 0, .72, 1, 1.5);
      q.push(oct(2.3, .2, .98, MAD, 2), oct(2.0, .1, .84, FERRO, 4), cyl(.5, .4, .84, x, 0, -1.4, FERRO, 4, 8), cyl(.5, .4, .84, x, 0, 1.4, FERRO, 4, 8)); l.push(oct(2.05, .02, 1.09, '#a89466', 2));
      for (let i = 0; i < 24; i++) q.push(box(.14 + R() * .6, .008, .1 + R() * .35, x + (R() - .5) * 2.0, 1.105 + i * .0002, (R() - .5) * 4.6, i % 3 ? '#8a6c38' : '#6a7460', 2, R() * 6));
      for (const [dx, dz, a] of [[-2.2, -1.6, Math.PI / 2], [-2.2, 1.4, Math.PI / 2], [2.0, -1.2, -Math.PI / 2], [2.1, 1.8, -1.2], [0, -4.0, 0], [0, 4.1, Math.PI]]) { const c = [box(.66, .09, .66, 0, .56, 0, MAD, 2), box(.66, .8, .1, 0, 1.02, -.3, FERRO, 4), box(.5, .46, .04, 0, 1.08, -.24, '#4a2a24', 2)]; for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.push(box(.08, .56, .08, sx * .27, .28, sz * .27, FERRO, 4)); const M = new THREE.Matrix4().makeRotationY(a).setPosition(x + dx, 0, dz); for (const k of c) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } q.push(...c); }
      add([...q, ...l]); add(pools([[x, 0, 3.4, [.10, .075, .035]]], .03), false); }
    // as jaulas dos dragões e os caixotes do armazém
    add([...cage(-12.8, -14.2, .75, 3), ...cage(13.2, -13.8, -.75, 8)]);
    for (const [x, z, r] of [[-14, 12.6, .4], [-15.4, 11, 1], [-13, 14.4, .1], [15, 12, .3], [13.6, 13.6, 1.2]]) { const s = 1.1 + R() * .5; g.push(box(s, s * .8, s, x, s * .4, z, '#5b5a3c', 2, r), box(s * 1.04, .1, s * 1.04, x, s * .62, z, FERRO, 4, r)); }
    add(g); add(lit, false);
    // o corredor atrás da porta
    { const c = []; for (let i = 0; i < 4; i++) c.push(bit(new THREE.TorusGeometry(4.5, .5, 6, 32), ESCURO, 2, 0, 4.1, -WR - 4 - i * 5)); c.push(box(9, .3, 24, 0, .02, -WR - 13, '#3a322a', 2)); add(c); }
    // o teto, com as vigas e o lustre
    { const q = [prep(new THREE.RingGeometry(3.5, WR / Math.cos(Math.PI / N), N, 1, Math.PI / N).rotateX(Math.PI / 2).toNonIndexed().translate(0, H, 0), '#2e241c', 2)];
      for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU; q.push(box(.4, .6, WR - 3, Math.sin(a) * (WR + 3) / 2, H - .3, Math.cos(a) * (WR + 3) / 2, FERRO, 4, a)); }
      for (const r of [3.6, 12]) for (let i = 0; i < N; i++) { const a = i / N * TAU; q.push(box(2 * r * Math.tan(Math.PI / N) + .1, .4, .4, Math.sin(a) * r, H - .25, Math.cos(a) * r, FERRO, 4, a)); }
      q.push(cyl(.04, .04, H - 9.4, 0, 9.4, 0, FERRO, 4, 6), bit(new THREE.TorusGeometry(1.9, .07, 6, 36).rotateX(Math.PI / 2), LATAO, 4, 0, 9.4, 0));
      const l = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.sin(a) * 1.9, z = Math.cos(a) * 1.9; q.push(cyl(.09, .08, .34, x, 9.4, z, '#d8ccae', 2, 8), bar(V(0, 10.4, 0), V(x, 9.4, z), .02, .02, FERRO, 4, 4)); l.push(bit(new THREE.ConeGeometry(.07, .2, 6), LUZ, 7, x, 9.86, z)); }
      add(q, false); add(l, false); }
    darkSky(scene, '#0c0908');
    add(pools([[0, 0, 9, [.055, .038, .018]]], .025), false);
    this.pó = motes(scene, { n: 200, box: [30, 8, 30], color: '#f0cc96', size: .022, vel: [.02, .04, 0], sway: .7, alpha: .4 });
    // a porta-cofre aberta, na dobradiça; vault() usa as duas
    this.slab = add(new THREE.Mesh(shutter(), mat)); this.slab.position.set(-4.6, 4.1, -WR + .9); this.slab.rotation.y = 1.12;
    // o que o Ômega acende: o fogo negro e as fagulhas azuis
    this.fire(rng(41)); this.chamas = scene.children[scene.children.length - 1];
    const antes = scene.children.length; this.embers(); this.fagulhas = scene.children.slice(antes);
    this.acender(0);
    /** onde Azrael cai, diante da mesa do mapa */
    this.azrael = V(-14.4, 0, 0);
  }
  acender(k) { const on = k > .3; this.chamas.visible = on; for (const m of this.fagulhas) m.visible = on; }
  setPhase(n, instant) { this.phase = this.target = n; if (instant) { G.uPhase.value = n; G.uCrack.value = 0; this.acender(n); this.shadowDirty = true; } else lights.flash(V(0, 4, 0), '#4fb8ff', 40, 1.1, 2); }
  update(dt) {
    this.t += dt; const P = this.target ?? 0, k = G.uPhase.value = damp(G.uPhase.value, P, 1.3, dt); G.uCrack.value = 0; this.acender(k);
    const p1 = clamp(k), p2 = clamp(k - 1), L = (u, a, b, c) => u.value.setRGB(...[0, 1, 2].map(i => lerp(lerp(a[i], b[i], p1), c[i], p2)));
    L(G.uSunCol, [1.05, .88, .66], [.84, .92, 1.14], [.80, .96, 1.28]); L(G.uShade, [.44, .35, .34], [.28, .31, .50], [.20, .26, .52]); L(G.uDeep, [.24, .18, .20], [.12, .13, .27], [.08, .10, .27]); L(G.uRimCol, [1.3, .98, .66], [.45, .95, 1.9], [.35, 1.0, 2.5]); L(G.uFogCol, [.13, .10, .08], [.08, .12, .26], [.05, .10, .32]);
  }
}
