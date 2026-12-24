// O Distrito do Pecado: a rua de casas japonesas sob a neve, placas verticais, o pinheiro torto no morro e a mata atrás.
// A rua corre em z; a luta fica entre as fachadas. Entardecer fechado, poucas janelas acesas.
import { THREE, Stage, LOOK, floor, box, bit, cyl, bar, tube, pools, prep, V, rng, clamp, TAU, sky, ridge, deadTree, pine, roof, snowfall } from './comum.js';

/** meia largura da rua livre, onde as fachadas começam, e meio comprimento */
export const RUA = { x: 6.4, casa: 8.2, z: 15 };
const WOOD = ['#4e3c3a', '#5e4640', '#705244', '#42363a'], PLASTER = '#8e8a84', SNOW = '#c6cede', PAPER = '#b8b0a0', LIT = '#e8a45a';

/** placa vertical com pinceladas (sem escrita de verdade) */
function sign(x, y, z, h, R, { c = '#c9c2b0', ink = '#1c1618' } = {}) {
  const g = [box(.12, h, .5, x, y, z, c, 2), box(.2, .08, .62, x, y + h / 2 + .05, z, WOOD[0], 2), box(.2, .06, .56, x, y - h / 2, z, WOOD[0], 2)];
  for (const s of [-1, 1]) for (let k = y + h / 2 - .24; k > y - h / 2 + .16; k -= .34) for (let i = 0; i < 4; i++) g.push(box(.012, .03 + R() * .03, .1 + R() * .2, x + s * .066, k + (R() - .5) * .2, z + (R() - .5) * .14, ink, 2, 0, 0, (R() - .5) * 1.6));
  return g;
}
/** uma casa de dois andares com a fachada em x = 0 olhando para -x; w de largura em z. Devolve [madeira, o que brilha] */
function house(w, R) {
  const g = [], lit = [], d = 4.6, h1 = 2.7, h2 = h1 + 1.9 + R() * .9, wood = WOOD[R() * 4 | 0], two = R() < .5 ? PLASTER : wood;
  g.push(box(d, h1, w, d / 2, h1 / 2, 0, wood, 2), box(d - .5, h2 - h1, w - .1, d / 2 + .25, (h1 + h2) / 2, 0, two, 2));
  g.push(box(1.5, .14, w - .1, -.05, .07, 0, '#5a5560', 1)); // o degrau de pedra
  for (const s of [-1, 1]) g.push(box(.2, h2, .2, -.04, h2 / 2, s * (w / 2 - .1), WOOD[0], 2));
  // térreo: porta de correr e grades
  const n = Math.max(2, Math.round(w / 1.25));
  for (let i = 0; i < n; i++) { const z = -w / 2 + (i + .5) * w / n, k = w / n - .18, on = R() < .16; (on ? lit : g).push(box(.05, 1.9, k, -.02, 1.15, z, on ? LIT : (R() < .4 ? PAPER : '#1a1418'), on ? 7 : 2)); for (let q = -k / 2; q <= k / 2 + .001; q += k / 6) g.push(box(.06, 1.95, .035, -.07, 1.15, z + q, WOOD[0], 2)); for (const y of [.55, 1.55]) g.push(box(.07, .05, k, -.08, y, z, WOOD[0], 2)); g.push(box(.16, h1 - .2, .13, -.04, h1 / 2, z - w / n / 2, WOOD[0], 2)); }
  // andar de cima: janelas com grade e o parapeito
  for (let i = 0; i < n - 1; i++) { const z = -w / 2 + (i + 1) * w / n, on = R() < .12; (on ? lit : g).push(box(.05, .9, w / n - .3, .48, h1 + 1.0, z, on ? LIT : '#161219', on ? 7 : 2)); for (let q = -2; q <= 2; q++) g.push(box(.07, .96, .035, .43, h1 + 1.0, z + q * (w / n - .3) / 5, WOOD[0], 2)); }
  g.push(box(.14, .09, w - .2, .1, h1 + .62, 0, WOOD[1], 2)); for (let z = -w / 2 + .3; z < w / 2 - .2; z += .32) g.push(box(.06, .42, .06, .1, h1 + .4, z, WOOD[1], 2));
  g.push(...roof(.25, h1 - .05, 0, w + .25, 2.5, .62, { snow: SNOW, ridge: w * .9, lift: .06, ry: Math.PI / 2, ribs: .34, c: '#262a34' }));
  g.push(...roof(d / 2 - .1, h2 - .05, 0, w + .4, d + 1.5, 1.35, { snow: SNOW, ridge: w * .86, lift: .14, ry: Math.PI / 2, ribs: .42 }));
  return [g, lit];
}
/** lanterna de rua, de madeira */
const lamp = (x, z) => [[box(.14, 1.9, .14, x, .95, z, WOOD[0], 2), box(.46, .07, .46, x, 1.9, z, WOOD[0], 2), bit(new THREE.ConeGeometry(.42, .3, 4), '#262a34', 2, x, 2.56, z, Math.PI / 4), bit(new THREE.ConeGeometry(.3, .16, 4), SNOW, 2, x, 2.68, z, Math.PI / 4)], [box(.32, .46, .32, x, 2.18, z, LIT, 7)]];

export class DistritoPecado extends Stage {
  get looks() { return [LOOK([.68, .72, .84], [.28, .30, .44], [.14, .15, .26], [.95, 1.0, 1.35], [.27, .31, .41])]; }
  get dust() { return '#b4bccc'; }
  inside(p, m = .5) { return Math.abs(p.x) < RUA.x - m && Math.abs(p.z) < RUA.z - m && Math.hypot(p.x, p.z) < this.R - m; }
  clampIn(p, m = 0) { p.x = clamp(p.x, -RUA.x + m, RUA.x - m); p.z = clamp(p.z, -RUA.z + m, RUA.z - m); return p; }
  fit(A) { const p = A.pos, w = A.vel; if (A.st === 'blown' && p.x * w.x > 0 && Math.abs(p.x) > RUA.x) { this.clampIn(p); A.crash?.(); } this.clampIn(p); }
  camIn(p) { p.x = clamp(p.x, -RUA.casa + .9, RUA.casa - .9); p.z = clamp(p.z, -RUA.z - 5, RUA.z + 5); }
  build(scene) {
    this.begin(scene, 13); this.far = 26; const add = this.add, R = rng(151), g = [], far = [], lit = [], mat = this.mat;
    add(new THREE.Mesh(prep(floor(130, 0, 0, -.02), '#aab3c6', 21), mat), false);
    // a rua batida: pedra escura aparecendo sob a neve, e os trilhos de passos
    for (const s of [-1, 1]) for (let z = -32; z < 30; z += .55) { const x = s * 1.15 + Math.sin(z * .21) * .5 + (R() - .5) * .18; g.push(bit(new THREE.CircleGeometry(.2 + R() * .14, 7).rotateX(-Math.PI / 2), '#8089a0', 2, x, -.014 + R() * .004, z, R() * 6, 0, 0, 1, 1, 1.6)); }
    for (let i = 0; i < 130; i++) g.push(bit(new THREE.CircleGeometry(.09 + R() * .08, 6).rotateX(-Math.PI / 2), '#868fa6', 2, (R() - .5) * 11, -.01 + R() * .004, (R() - .5) * 34, R() * 6, 0, 0, .7, 1, 1.5));
    // as casas dos dois lados; cada uma é um grupo, para sumir se a câmera passar para trás dela
    this.houses = [];
    for (const s of [-1, 1]) for (let z = -34; z < 30;) { const w = 3.6 + R() * 2.4, back = R() * .5, [a, b] = house(w - .25, R), grp = new THREE.Group(), zc = z + w / 2; z += w;
      const turn = q => { const M = new THREE.Matrix4().makeRotationY(s < 0 ? Math.PI : 0).setPosition(s * (RUA.casa + back), 0, zc); for (const k of q) { k.applyMatrix4(M); k.attributes.aSN.copyArray(k.attributes.normal.array); } return q; };
      turn(a); if (b.length) turn(b);
      if (R() < .7) a.push(...sign(s * (RUA.casa - .55), 2.1 + R() * 1.5, zc + (R() - .5) * (w - 1.2), 1.1 + R() * 1.0, R, { c: R() < .75 ? '#bcb6a6' : '#2a2024', ink: R() < .75 ? '#1c1618' : '#c9c2b0' }));
      for (const q of [a, b]) if (q.length) { const m = add(new THREE.Mesh(q.length > 1 ? mergeAll(q) : q[0], mat), q === a); grp.add(m); }
      scene.add(grp); this.houses.push({ grp, s, z: zc, w }); }
    this.movers.push(() => { const e = this.eye; for (const h of this.houses) { const v = !(e && e.x * h.s > RUA.casa - .6 && Math.abs(e.z - h.z) < h.w + 4); if (v !== h.grp.visible) { h.grp.visible = v; this.shadowDirty = true; } } });
    // lanternas, barris, lenha e montes de neve junto às casas
    for (const [x, z] of [[-7.1, -9], [7.1, -3], [-7.1, 5], [7.1, 11], [-7.1, 18], [7.1, -18]]) { const [a, b] = lamp(x, z); g.push(...a); lit.push(...b); add(pools([[x, z, 1.6, [.09, .045, .012]]], .02), false); }
    for (let i = 0; i < 46; i++) { const s = R() < .5 ? -1 : 1, z = (R() - .5) * 46, x = s * (6.85 + R() * .35); if (i % 3 === 0) { g.push(cyl(.3, .3, .66, x, 0, z, WOOD[2], 2, 10), cyl(.33, .33, .1, x, .66, z, SNOW, 2, 10)); } else g.push(bit(new THREE.SphereGeometry(.4 + R() * .4, 9, 6), SNOW, 21, x + s * .3, 0, z, R() * 6, 0, 0, 1, .36, 1.5)); }
    for (let i = 0; i < 30; i++) { const s = R() < .5 ? -1 : 1, z = (R() - .5) * 50; far.push(bar(V(s * (7.6), 0, z), V(s * 7.6, 3 + R() * 3.5, z), .05, .05, '#3a3a44', 2, 5)); }
    // o fim da rua, ao norte: mais telhados subindo e o morro com o pinheiro torto
    for (let i = 0; i < 26; i++) { const x = (R() - .5) * 46, z = -38 - R() * 14, h = 2.5 + R() * 2.5, y = (-z - 38) * .25; if (Math.abs(x) < 3 && z > -42) continue; far.push(box(4, h, 4, x, y + h / 2, z, WOOD[i % 4], 2), box(4.1, .14, .1, x, y + h * .55, z + 2.03, '#2a2024', 2)); for (let k = -2; k <= 2; k++) far.push(box(.12, h, .1, x + k * .98, y + h / 2, z + 2.03, '#2a2024', 2)); const on = R() < .3; for (const k of [-1, 1]) (on && k > 0 ? lit : far).push(box(.6, .5, .05, x + k * .5, y + h * .3, z + 2.05, on && k > 0 ? LIT : '#17121a', on && k > 0 ? 7 : 2)); far.push(...roof(x, y + h, z, 5.2, 5, 1.4, { snow: SNOW, ridge: 2.4, lift: .14, ribs: .7, ry: R() < .5 ? 0 : Math.PI / 2 })); }
    far.push(ridge({ a0: Math.PI - 1.2, a1: Math.PI + 1.2, r: 66, w: 30, base: -2, h: 26, seed: 61, color: (u, ny) => u > .25 && ny > .4 && u % .3 < .1 ? '#aab4c8' : u > .6 ? '#58525c' : '#2a3438' }));
    { const P = V(1, 8, -52), tw = (a, b, c, r) => far.push(tube([a, b, c], t => r * (1 - t * .6), '#8a5a40', 2, 16, 8));
      tw(P, V(2.4, 13, -52), V(-.5, 17, -51), 1.3); tw(V(1.9, 12, -52), V(6, 14.5, -51), V(9, 14, -51), .6); tw(V(1, 15, -51.5), V(-4, 16.5, -51), V(-8, 15.4, -50), .5); tw(V(0, 16.6, -51), V(2, 19.5, -51), V(5.5, 20.4, -51), .4); tw(V(2.2, 11, -52), V(-3, 12.6, -51), V(-6, 11.6, -50), .42);
      for (const [x, y, s] of [[9.3, 14.4, 2.4], [-8.4, 15.8, 2.6], [5.8, 20.8, 2.2], [-.8, 17.8, 1.8], [-6.2, 12, 1.8], [3, 16, 1.4], [6.5, 14.8, 1.5]]) for (let k = 0; k < 5; k++) { const q = [x + (R() - .5) * s * 1.6, y + (R() - .5) * .5, -50.6 + (R() - .5) * 1.5]; far.push(bit(new THREE.SphereGeometry(s * (.35 + R() * .3), 8, 6), '#2c4438', 2, ...q, 0, 0, 0, 1, .32, 1), bit(new THREE.SphereGeometry(s * .26, 8, 6), SNOW, 2, q[0], q[1] + s * .12, q[2], 0, 0, 0, 1.2, .2, 1)); } }
    for (let i = 0; i < 420; i++) { const a = Math.PI + (R() - .5) * 2.4, d = 55 + R() * 14, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 10 && d < 60) continue; const y = Math.max(0, d - 53) * 1.1 + R(); if (i % 3) far.push(...pine(x, z, 3.5 + R() * 3, R, { y, c: '#223030', snow: i % 2 ? '#8e9ab0' : null })); else far.push(...deadTree(x, z, 4 + R() * 3, R, { y, c: '#8c8a90', depth: 2 })); }
    // ao sul a rua segue, fechada pela mata
    far.push(ridge({ a0: -1.2, a1: 1.2, r: 62, w: 26, base: -2, h: 19, seed: 67, color: u => u > .55 ? '#515662' : '#27323a' }));
    add(g); add(far, false); add(lit, false);
    sky(scene, { top: [.30, .34, .45], low: [.56, .59, .68], cloud: [.66, .69, .78], shade: [.34, .37, .48], cover: .85, speed: .6 });
    snowfall(scene, { n: 650, wind: .25 });
  }
}

import { mergeGeometries as mergeAll } from './comum.js';
