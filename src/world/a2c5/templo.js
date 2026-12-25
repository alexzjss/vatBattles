// O Templo de Tyr: plataforma suspensa sobre o abismo de névoa, o portão selado ao norte, o desenho do selo nas folhas,
// a estátua gigante no caminho e a ponte ao sul. E a oficina anexa, onde o Sindri forja. Dia encoberto e frio.
import { THREE, mergeGeometries, Stage, Room, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, prep, rock, V, rng, TAU, sky, ridge, flicker, darkSky, aro, runa, por } from './comum.js';
import { tongues } from '../parlor.js';

const ST = '#6c6a68', ST2 = '#58565a', ST3 = '#7c786e', DARK = '#38343a', GOLD = '#8a723e', RED = '#5a3430', RUNE = '#a89258';
export const RAIO = 13.4;

/** o selo: octógono de pedra com traços em roda e quatro medalhões, de frente para +z, raio r */
export function selo(r, R) {
  const g = [bit(new THREE.CylinderGeometry(r, r, .18, 8).rotateX(Math.PI / 2).rotateZ(Math.PI / 8), DARK, 2), bit(new THREE.TorusGeometry(r, r * .045, 6, 8), GOLD, 4, 0, 0, .1, 0, 0, Math.PI / 8), bit(new THREE.TorusGeometry(r * .44, r * .035, 6, 40), GOLD, 4, 0, 0, .11), bit(new THREE.TorusGeometry(r * .32, r * .02, 6, 40), RUNE, 4, 0, 0, .11)];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, u = [Math.sin(a), Math.cos(a)]; for (let k = 0; k < 3; k++) { const d = r * (.55 + k * .1), split = (i >> k) & 1; for (const s of split ? [-1, 1] : [0]) g.push(box(r * (split ? .12 : .28), r * .05, .05, u[0] * d + u[1] * s * r * .085, u[1] * d - u[0] * s * r * .085, .12, RUNE, 4, 0, -a)); } }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, x = Math.sin(a) * r * 1.08, y = Math.cos(a) * r * 1.08; g.push(bit(new THREE.CylinderGeometry(r * .2, r * .2, .24, 18).rotateX(Math.PI / 2), ST2, 1, x, y, .1), bit(new THREE.TorusGeometry(r * .2, r * .028, 6, 24), GOLD, 4, x, y, .23)); for (let k = 0; k <= i; k++) g.push(...runa(R, x + (k - i / 2) * r * .07, y, .25, r * .17, RUNE, 4)); }
  // a fenda por onde as duas folhas se abrem
  g.push(box(r * .025, r * 1.8, .04, 0, 0, .13, '#141218', 2));
  return g;
}
/** o portão: fachada baixa e larga sob um telhado de duas águas muito aberto, de frente para +z */
export function portao(R) {
  const g = [], w = 17, h = 7;
  g.push(box(w, h, 2.4, 0, h / 2, -1.2, ST2, 1), box(w + 1.4, .5, 3.2, 0, .25, -1.0, DARK, 1));
  for (const s of [-1, 1]) {
    for (const x of [4.2, 6.2, 8.2]) g.push(box(.8, h + .2, .7, s * x, h / 2, .2, ST, 1), box(1.05, .36, .95, s * x, .7, .2, ST3, 1), box(1.05, .36, .95, s * x, h - .6, .2, GOLD, 4));
    for (const x of [5.2, 7.2]) for (let k = 0; k < 6; k++) g.push(...runa(R, s * x, 1.5 + k * .8, .04, .56, RUNE));
    // a água do telhado, com beirais e cumeeira
    const a = -s * .36, L = 11.4; g.push(box(L, .34, 4.4, s * 5.3, h + 2.2, -.6, RED, 2, 0, a), box(L, .2, .26, s * 5.3, h + 2.0, 1.66, GOLD, 4, 0, a), box(L, .14, .14, s * 5.25, h + 1.6, 1.58, DARK, 2, 0, a));
    for (let k = 0; k < 9; k++) { const u = -L / 2 + .7 + k * 1.25; g.push(box(.16, .12, 4.5, s * 5.3 + Math.cos(a) * u, h + 2.42 + Math.sin(a) * u, -.6, DARK, 2, 0, a)); }
    g.push(cone(.3, 1.3, s * 10.7, h + .1, 1.5, GOLD, 4, 5));
  }
  // o frontão atrás das águas
  { const s = new THREE.Shape(); s.moveTo(-8.5, 0); s.lineTo(0, 3.7); s.lineTo(8.5, 0); s.closePath(); const t = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false }).toNonIndexed().translate(0, h - .1, -.6); t.computeVertexNormals(); g.push(prep(t, ST, 1)); }
  g.push(cone(.5, 2.2, 0, h + 4.1, -.4, GOLD, 4, 4));
  // o vão e as duas folhas fechadas
  g.push(box(6.4, 6.3, .2, 0, 3.15, .08, '#2c2420', 2)); for (const s of [-1, 1]) { g.push(box(.5, 6.6, .6, s * 3.45, 3.3, .25, GOLD, 4)); for (const y of [.7, 5.6]) g.push(box(3.0, .16, .1, s * 1.55, y, .22, GOLD, 4)); }
  g.push(box(7.6, .55, .8, 0, 6.6, .25, GOLD, 4));
  g.push(...por(selo(2.25, R), 0, 3.15, .24));
  return g;
}
/** a estátua: um velho de pedra colossal, do peito para cima, barba e cabelo em mechas que escorrem pela rocha. De frente para +z, cabeça em y = 0 */
export function estatua(R) {
  const g = [], PELE = '#8a8c7e', PELO = '#74766a', OCO = '#1c1c1a';
  const lump = (r, x, y, z, sx, sy, sz, c = PELE, n = 16) => g.push(bit(new THREE.SphereGeometry(r, n, 11), c, 24, x, y, z, 0, 0, 0, sx, sy, sz));
  lump(2.5, 0, .9, -.6, 1, 1.2, .95); // o crânio
  lump(1.5, 0, -.5, .5, 1.25, 1.05, .9);
  for (const s of [-1, 1]) { g.push(tube([V(s * 2.0, 1.05, 1.05), V(s * 1.1, 1.3, 1.85), V(s * .22, .95, 2.0)], t => .26 + .14 * Math.sin(t * Math.PI), PELE, 24, 16, 9)); lump(.62, s * .9, .5, 1.45, 1.2, .8, .5, OCO, 12); lump(.3, s * .9, .46, 1.68, 1.25, .72, .6, PELE, 10); lump(.34, s * .9, .62, 1.7, 1.45, .34, .8, PELE, 10); lump(.8, s * 1.45, -.35, 1.1, .9, .75, .85); lump(.3, s * .34, -.55, 2.12, 1, .85, 1); }
  g.push(tube([V(0, 1.15, 1.95), V(0, .3, 2.25), V(0, -.45, 2.55)], t => .2 + .2 * t, PELE, 24, 12, 9)); // o nariz
  for (let k = 0; k < 3; k++) g.push(tube([V(-1.6, 1.85 + k * .42, 1.35 - k * .3), V(0, 2.02 + k * .45, 1.85 - k * .4), V(1.6, 1.85 + k * .42, 1.35 - k * .3)], () => .05, PELE, 24, 20, 6));
  lump(.62, 0, -1.5, 1.6, .9, 1.15, .6, OCO, 12); // a boca aberta
  g.push(tube([V(-.55, -2.15, 1.9), V(0, -2.3, 2.1), V(.55, -2.15, 1.9)], () => .2, PELE, 24, 12, 8));
  const mecha = (pts, r, c = PELO) => g.push(tube(pts.map(p => V(...p)), t => r * Math.sin(Math.PI * (.12 + t * .86)), c, 24, 30, 7));
  for (const s of [-1, 1]) {
    // bigode e barba
    for (let i = 0; i < 4; i++) mecha([[s * .15, -.85 - i * .05, 2.2 - i * .1], [s * (.9 + i * .25), -1.2 - i * .2, 2.0 - i * .2], [s * (1.0 + i * .45), -2.8 - i * .2, 1.7 - i * .25], [s * (1.5 + i * .7), -4.6 - i * .1, 1.2 - i * .3], [s * (1.3 + i * 1.0), -6.4 + i * .2, .9 - i * .3]], .36);
    for (let i = 0; i < 4; i++) mecha([[s * (.2 + i * .2), -2.2, 1.7 - i * .15], [s * (.5 + i * .3), -3.6, 1.8 - i * .2], [s * (.2 + i * .45), -5.2, 1.3], [s * (.5 + i * .55), -7.0, 1.2 - i * .2]], .34, i % 2 ? PELE : PELO);
    // o cabelo aberto para os lados, como se a água o levasse
    for (let i = 0; i < 9; i++) { const y = 2.6 - i * .6, w = 4.4 + R() * 1.8; mecha([[s * 1.4, y, .2 - i * .03], [s * 2.8, y + .35 - R() * .2, .1], [s * w * .82, y - .5 - R() * .5, -.4], [s * w, y - .2 - R(), -.9]], .3 + R() * .14); }
  }
  return g;
}

export class TemploTyr extends Stage {
  get looks() { return [LOOK([.84, .84, .88], [.34, .35, .46], [.19, .19, .29], [1.15, 1.05, .9], [.38, .39, .46])]; }
  get dust() { return '#a8a49c'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  camIn(p) { p.z = Math.max(p.z, -17); }
  build(scene) {
    this.begin(scene, RAIO); this.far = 24; const add = this.add, R = rng(293), g = [], far = [], P = RAIO + 1.6;
    // o tampo: lajes em roda, chatas, e dois sulcos gravados
    g.push(cyl(P, P, .5, 0, -.54, 0, DARK, 24, 64));
    for (const [r0, r1, n] of [[0, 2.6, 6], [2.6, 6.2, 14], [6.2, 10.2, 22], [10.2, P - .5, 30]]) for (let i = 0; i < n; i++) g.push(aro(r0 + .02, r1 - .02, -.014 + (i % 3) * .002, [ST, '#6a6868', '#6e6c6a'][(i * 7 + n) % 3], 1, 8, i / n * TAU, TAU / n - .006));
    g.push(aro(6.14, 6.26, -.006, GOLD), aro(10.14, 10.26, -.006, DARK, 2));
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = runa(R, 0, 0, 0, .5, RUNE); for (const k of q) k.rotateX(-Math.PI / 2).translate(0, -.022, 0); g.push(...por(q, Math.sin(a) * 6.55, 0, Math.cos(a) * 6.55, a)); }
    // a borda e o que há por baixo
    for (let i = 0; i < 56; i++) { const a = (i + .5) / 56 * TAU; const north = Math.cos(a) < -.7, south = Math.cos(a) > .93; if (!north && !south) g.push(...por([box(1.35, .36, .7, 0, .1, 0, ST2, 1), ...(i % 4 ? [] : [box(.7, 1.05, .7, 0, .52, 0, ST, 1), box(.9, .18, .9, 0, 1.12, 0, GOLD, 4)])], Math.sin(a) * (P - .35), 0, Math.cos(a) * (P - .35), a));
      g.push(...por([box(1.5, 1.6, .6, 0, -1.3, 0, ST2, 1), box(.5, 2.2, .9, 0, -1.6, .1, ST3, 1)], Math.sin(a) * (P - .5), 0, Math.cos(a) * (P - .5), a)); }
    far.push(cyl(5.5, P - 2, 7, 0, -9, 0, ST2, 1, 24), cyl(4.2, 5.5, 40, 0, -49, 0, DARK, 24, 16));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; far.push(bar(V(Math.sin(a) * (P - 1.4), -2.2, Math.cos(a) * (P - 1.4)), V(Math.sin(a) * 4.6, -18, Math.cos(a) * 4.6), .7, .9, ST, 1, 8)); }
    // o terraço do portão e os degraus
    g.push(box(21, 1.4, 8, 0, -.95, -18.2, ST2, 1)); g.push(box(9, .25, 1.0, 0, -.12, -14.4, ST3, 1), ...por(portao(R), 0, -.2, -19.6));
    for (const s of [-1, 1]) g.push(cyl(.9, .7, 3.4, s * 6.4, 0, -15.6, ST, 1, 8), cyl(.95, .95, .3, s * 6.4, 3.4, -15.6, GOLD, 4, 8), box(1.9, .6, 1.9, s * 6.4, .2, -15.6, DARK, 1));
    // a ponte ao sul: tabuleiro, guardas e pilares que somem na névoa
    for (let z = P - .4; z < 90; z += 4) { g.push(box(5.6, .5, 4.02, 0, -.3, z + 2, ST, 1)); for (const s of [-1, 1]) g.push(box(.5, .7, 4.02, s * 2.6, .2, z + 2, ST2, 1), box(.7, 1.2, .7, s * 2.6, .45, z + 1, ST3, 1)); if ((z | 0) % 12 < 4) far.push(box(3.4, 40, 2.2, 0, -20.5, z + 2, ST2, 1), box(4.4, 1.2, 3, 0, -1.2, z + 2, DARK, 1)); }
    far.push(...por([box(7, 16, 7, 0, -6, 0, ST2, 1), box(8.4, 1, 8.4, 0, 2.4, 0, GOLD, 4), cone(5.6, 6, 0, 2.8, 0, RED, 2, 4)], 0, 0, 98, Math.PI / 4));
    // a estátua no caminho, do lado, saindo da rocha
    { const s = estatua(R); por(s, -19, 7.4, -6, 1.15, 1.25); far.push(...s);
      const back = new THREE.DodecahedronGeometry(1, 2); far.push(bit(back, '#4a484c', 24, -25, 3, -8.5, .4, .2, 0, 7, 13, 8)); for (let i = 0; i < 26; i++) { const a = R() * TAU; far.push(bit(new THREE.DodecahedronGeometry(1 + R() * 2.4, 0), '#55525a', 24, -22 - R() * 6 + Math.sin(a) * 3, -8 + R() * 12 - 6, -7 + Math.cos(a) * 8, R() * 6, R() * 3, R(), 1, 1.5, 1)); } }
    // colunas quebradas soltas do outro lado, com runas
    for (const [x, z, h] of [[18, -6, 9], [21, 5, 5], [17, 13, 7], [-18, 11, 6]]) { far.push(cyl(1.3, 1.1, h + 24, x, -24, z, ST, 1, 8), cyl(1.6, 1.6, .5, x, h, z, ST3, 1, 8)); for (let k = 0; k < 5; k++) far.push(...por(runa(R, 0, 0, 0, .9, RUNE), x - Math.sign(x) * 1.2, h - 1.4 - k * 1.3, z, -Math.sign(x) * Math.PI / 2)); }
    // as montanhas em volta, longe
    far.push(ridge({ a0: 0, a1: TAU, r: 76, w: 30, base: -34, h: 46, seed: 71, mat: 25, color: (u, ny) => u > .62 && ny > .35 ? '#a0a6b8' : '#4a4e5e' }), ridge({ a0: 0, a1: TAU, r: 52, w: 20, base: -40, h: 26, seed: 73, mat: 25, color: () => '#3c3e4a' }));
    add(g); add(far, false);
    sky(scene, { top: [.30, .33, .44], low: [.56, .55, .58], cloud: [.70, .68, .66], shade: [.30, .31, .40], cover: .82, speed: .7 });
    motes(scene, { n: 90, box: [60, 8, 60], y: -20, color: '#b4b8c4', size: 1.1, vel: [.35, .03, .1], sway: 1.6, alpha: .10, seed: 11 });
    motes(scene, { n: 180, box: [30, 10, 30], color: '#e4e0d4', size: .022, vel: [.3, -.05, .05], sway: .7, alpha: .5 });
  }
}

const IRON = '#74727c', WOOD = '#4a3428', BLUE = '#5aa8e8';
export class ForjaSindri extends Room {
  get size() { return { x: 8, z: 7.5, h: 5.4 }; }
  get tall() { return [0, 3, -5.9]; }
  get blocks() { return [[0, -6.6, 2.7, .9], [-3.4, -3.6, .9, .5], [6.9, 1.2, .8, 1.9], [-6.9, 3.4, .8, 1.4]]; }
  get looks() { return [LOOK([.96, .90, .86], [.42, .38, .44], [.28, .25, .32], [.7, 1.05, 1.4], [.09, .09, .12])]; }
  get dust() { return '#6a7488'; }
  build(scene) {
    this.begin(scene, 10); this.far = 30; const add = this.add, R = rng(307), g = [], { x: X, z: Z, h: H } = this.size;
    add(new THREE.Mesh(prep(floor(40, 0, 0, -.06), '#141418', 2), this.mat), false);
    for (let z = -Z; z < Z - .05;) { const d = Math.min(Z - z, 1.2 + R() * .8); for (let x = -X; x < X - .05;) { const w = Math.min(X - x, 1.1 + R() * 1.1); g.push(box(w - .035, .06, d - .035, x + w / 2, -.038, z + d / 2, ['#54525a', '#4c4a54', '#5a5658'][R() * 3 | 0], 1)); x += w; } z += d; }
    { const q = [prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(Math.PI / 2).toNonIndexed().translate(0, H + .02, 0), '#24222a', 1)]; for (const x of [-5, 0, 5]) q.push(box(.5, .36, Z * 2, x, H - .18, 0, WOOD, 2)); this.lid = add(q, false); }
    this.walls((side, w) => {
      const a = [], l = []; for (let y = 0, r = 0; y < H; y += .9, r++) for (let x = -w / 2 - (r % 2) * .7; x < w / 2; x += 1.6) a.push(box(1.56, .86, .24 + R() * .06, x + .8, y + .45, -.14, ['#56545e', '#4c4a56', '#605c62'][R() * 3 | 0], 1));
      // a fiada de runas acesas
      for (let x = -w / 2 + .6; x < w / 2 - .4; x += .62) l.push(...runa(R, x, 3.55, .02, .34, '#3a6c9a', 7));
      a.push(box(w, .1, .14, 0, 3.86, .04, ST2, 1), box(w, .1, .14, 0, 3.24, .04, ST2, 1));
      for (const s of [-1, 1]) a.push(box(.6, H, .5, s * (w / 2 - .3), H / 2, .2, ST, 1));
      if (side === 0) { // a fornalha
        a.push(box(5.2, .5, 1.7, 0, .25, .75, ST2, 1), box(1.3, 2.4, 1.3, -1.9, 1.6, .6, ST, 1), box(1.3, 2.4, 1.3, 1.9, 1.6, .6, ST, 1), box(5.4, .5, 1.6, 0, 2.95, .65, ST3, 1), box(3.0, 2.2, 1.0, 0, 4.2, .4, ST2, 1), box(2.6, 2.3, .1, 0, 1.6, .08, '#0c1018', 2), box(3.4, .18, 1.2, 0, 3.3, .55, IRON, 4));
        for (let i = 0; i < 34; i++) l.push(bit(new THREE.DodecahedronGeometry(.1 + R() * .12, 0), i % 3 ? '#2c6cb4' : BLUE, 7, (R() - .5) * 2.2, .58 + R() * .14, .5 + R() * .9)); }
      else if (side === 3) { // o quadro de ferramentas
        a.push(box(5, .12, .16, 0, 2.6, .08, WOOD, 2)); for (let i = 0; i < 11; i++) { const x = -2.3 + i * .46, len = .6 + R() * .5; a.push(bar(V(x, 2.6, .18), V(x, 2.6 - len, .18), .035, .035, i % 3 ? WOOD : IRON, i % 3 ? 2 : 4, 6), i % 3 ? box(.3, .18, .16, x, 2.6 - len, .18, IRON, 4) : bit(new THREE.TorusGeometry(.11, .03, 5, 10, 4.4), IRON, 4, x, 2.5 - len, .18, 0, 0, -.6)); } }
      else if (side === 2) { // prateleira com lingotes
        for (const y of [1.0, 1.9]) { a.push(box(4.6, .1, .7, 0, y, .36, WOOD, 2)); for (let x = -2; x <= 2; x += .46) if (R() < .75) a.push(box(.36, .14, .5, x, y + .12, .36, R() < .3 ? GOLD : '#7a7c86', 4, R() * .2)); } for (const s of [-1, 1]) a.push(box(.16, 2.2, .7, s * 2.35, 1.1, .36, WOOD, 2)); }
      else { a.push(box(2.6, 3.0, .12, 0, 1.5, .03, '#2c2420', 2), box(3.0, .26, .3, 0, 3.05, .1, ST3, 1)); for (const s of [-1, 1]) a.push(box(.24, 3.0, .3, s * 1.42, 1.5, .1, ST3, 1)); }
      return [a, l];
    });
    // o fogo azul
    { const z = -Z + .85, f = tongues(Array.from({ length: 13 }, (_, i) => [(i - 6) * .17, .6, z + (R() - .5) * .4, (R() - .5) * .5, .07 + R() * .06, .35 + R() * .55, 0])); f.visible = true; f.material.uniforms.k.value = 1; f.material.fragmentShader = f.material.fragmentShader.replace(/\}\s*$/, 'gl_FragColor.rgb=gl_FragColor.bgr*vec3(.7,.9,1.);}'); scene.add(f);
      add(pools([[0, -Z + 3, 3.8, [.025, .08, .17]]], .02), false); flicker(this, [0, 1.4, -Z + 1.8], [.3, .7, 1.4], 12, 1); }
    // a bigorna grande, sobre o cepo
    { const q = [cyl(.5, .42, .55, 0, 0, 0, WOOD, 22, 12), box(.66, .14, .5, 0, .62, 0, IRON, 4), box(.34, .26, .3, 0, .8, 0, IRON, 4), box(1.15, .24, .46, .03, 1.04, 0, IRON, 4), bit(new THREE.ConeGeometry(.19, .62, 10).rotateZ(Math.PI / 2), IRON, 4, -.83, 1.05, 0), box(.2, .16, .42, .7, 1.08, 0, IRON, 4), bar(V(.05, 1.2, .1), V(.42, 1.19, -.14), .03, .03, WOOD, 2, 6), box(.14, .14, .26, .47, 1.22, -.17, ST2, 4, -.58)];
      g.push(...por(q, -3.4, 0, -3.6, .3)); }
    // tina de têmpera, mesa de bancada, mó e barris
    g.push(box(1.3, .7, 3.4, 6.9, .35, 1.2, WOOD, 2), box(1.1, .04, 3.2, 6.9, .68, 1.2, '#24384c', 4));
    g.push(box(1.4, .14, 2.6, -6.9, .9, 3.4, WOOD, 2)); for (const s of [-1, 1]) for (const t of [-1, 1]) g.push(box(.14, .86, .14, -6.9 + s * .55, .43, 3.4 + t * 1.15, WOOD, 2)); g.push(box(.1, .05, 1.3, -6.8, .99, 3.1, '#8a8e9a', 4), box(.3, .07, .08, -6.8, .99, 3.75, GOLD, 4));
    for (const [x, z] of [[6.9, 6.3], [6.2, 6.7], [-6.9, -6.3]]) g.push(cyl(.4, .4, .9, x, 0, z, WOOD, 2, 12), cyl(.42, .42, .07, x, .2, z, IRON, 4, 12), cyl(.42, .42, .07, x, .66, z, IRON, 4, 12));
    for (const x of [-2.2, 2.4]) { for (let y = H; y > 3.3; y -= .2) g.push(bit(new THREE.TorusGeometry(.09, .022, 5, 8), IRON, 4, x, y, -4.6, (y * 5 | 0) % 2 ? 0 : Math.PI / 2)); g.push(bit(new THREE.TorusGeometry(.16, .035, 5, 10, 4.6), IRON, 4, x, 3.15, -4.6, 0, 0, -.8)); }
    add(g);
    darkSky(scene, '#07080e');
    motes(scene, { n: 90, box: [6, 4, 5], color: '#8cc8ff', size: .025, vel: [.03, .5, 0], sway: .5, alpha: .7, at: [0, -5.6] });
  }
}
