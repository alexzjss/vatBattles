// C01, o Cinzeiro dos Arautos: planície de cinza sob a lua vermelha. Ao norte, a roda das bestas de pedra com a fênix no meio;
// a oeste, a grande cachoeira entre dois cavaleiros dourados. A luta é na cinza batida, diante da roda.
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, prep, G, V, rng, TAU, sky, ridge, deadTree, boulder, glow, por, oval, membro, pano, pena, asa } from './comum.js';
import { falls } from '../kit.js';

const STONE = '#6d6660', DARK = '#4c4744', PALE = '#8a827a', ASH = '#77716c', GOLD = '#9a7c42', GOLD2 = '#7e6436';
/** a cor da cinza de cada besta */
const COR = { leao: '#8a2c24', cisne: '#2e8c86', pinguim: '#5a6472', lobo: '#66408a', aguia: '#343c86', corvo: '#1c1a22' };
/** a roda: centro e raio */
export const RODA = { x: 0, z: -22, r: 8.6 };

/** pedestal de dois degraus com a pedra de cor na frente */
const pedestal = (c, h = 1.5) => [cyl(1.45, 1.35, .3, 0, 0, 0, DARK, 0, 8), cyl(1.18, 1.05, h - .5, 0, .3, 0, STONE, 0, 8), cyl(1.28, 1.34, .2, 0, h - .2, 0, PALE, 0, 8), box(.34, .34, .08, 0, h * .55, 1.08, c, 2, 0, Math.PI / 4)];

export const BESTAS = {
  leao() { const c = STONE, g = [oval(0, .62, -.45, .62, .6, .72, c), oval(0, 1.15, .05, .56, .82, .55, c, 2, .45)];
    for (const s of [-1, 1]) g.push(...membro([[s * .3, 1.2, .25, .22], [s * .34, .6, .55, .16], [s * .34, .1, .66, .15]], c), oval(s * .34, .1, .8, .19, .12, .26, c), ...membro([[s * .45, .7, -.5, .34], [s * .62, .35, -.15, .2], [s * .55, .1, .2, .15]], c), cone(.09, .2, s * .24, 2.38, .28, DARK, 2, 5));
    g.push(oval(0, 1.98, .36, .34, .36, .34, c), oval(0, 1.86, .66, .2, .17, .2, PALE), box(.14, .09, .1, 0, 1.94, .86, DARK, 2));
    for (let i = 0; i < 34; i++) { const a = i / 17 * TAU, q = i < 17 ? 0 : 1, r = .4 + q * .06; g.push(...membro([[Math.cos(a) * r * .8, 2.0 + Math.sin(a) * r * .8, .3 - q * .24, .15], [Math.cos(a) * r * 1.35, 1.92 + Math.sin(a) * r * 1.3, .12 - q * .34, .02]], q ? DARK : c, 2, 5)); }
    g.push(...membro([[0, .3, -1.05, .11], [.75, .12, -.85, .09], [.95, .1, .0, .07], [.75, .12, .45, .06]], c), oval(.72, .14, .55, .14, .11, .2, DARK));
    return g; },
  lobo() { const c = STONE, g = [oval(0, .55, -.45, .46, .5, .66, c), oval(0, 1.12, -.02, .42, .78, .42, c, 2, .38)];
    for (const s of [-1, 1]) g.push(...membro([[s * .24, 1.15, .18, .17], [s * .25, .55, .45, .1], [s * .25, .08, .55, .09]], c), oval(s * .25, .08, .66, .13, .09, .19, c), ...membro([[s * .34, .66, -.5, .27], [s * .5, .32, -.2, .14], [s * .42, .08, .12, .1]], c));
    // o pescoço erguido: uiva para a lua
    g.push(...membro([[0, 1.55, .15, .36], [0, 2.05, .35, .24], [0, 2.3, .45, .2]], c), oval(0, 2.34, .46, .21, .23, .24, c), ...membro([[0, 2.36, .55, .15], [0, 2.68, .82, .07], [0, 2.86, .94, .05]], c), ...membro([[0, 2.25, .62, .08], [0, 2.46, .92, .04]], DARK, 2, 6));
    for (const s of [-1, 1]) g.push(pano([[[s * .08, 2.46, .3], [s * .22, 2.4, .36], [s * .24, 2.5, -.02]], [[s * .08, 2.46, .3], [s * .24, 2.5, -.02], [s * .2, 2.36, .28]]], DARK));
    for (let i = 0; i < 11; i++) { const t = i / 10; g.push(cone(.1, .34, 0, 1.0 + t * 1.05, -.42 + t * .42, DARK, 2, 4)); }
    g.push(...membro([[0, .3, -1.0, .2], [-.7, .16, -.7, .22], [-.85, .14, .1, .13], [-.6, .12, .5, .03]], c));
    return g; },
  aguia() { const c = STONE, g = [oval(0, 1.05, 0, .42, .66, .45, c, 2, .35), oval(0, .5, -.25, .26, .5, .2, DARK, 2, .6)];
    for (const s of [-1, 1]) g.push(...membro([[s * .2, .65, .05, .17], [s * .24, .18, .16, .08]], c), ...[-1, 0, 1].flatMap(k => membro([[s * .24, .14, .16, .06], [s * .24 + k * .14, .03, .46, .02]], DARK, 2, 5)), ...asa(s, [.3, 1.5, 0], [.95, 2.1, -.2], [1.35, 2.85, -.3], c, DARK, { n: 10, len: 1.25 }));
    for (let i = -2; i <= 2; i++) g.push(pena([i * .1, .6, -.3], [i * .3, .05, -.9], .13, i % 2 ? c : DARK));
    g.push(...membro([[0, 1.55, .15, .24], [0, 1.95, .3, .17]], PALE), oval(0, 2.02, .34, .19, .19, .23, PALE), ...membro([[0, 2.04, .5, .11], [0, 2.0, .72, .07], [0, 1.84, .76, .015]], DARK, 2, 6));
    return g; },
  cisne() { const c = PALE, g = [oval(0, .55, -.2, .55, .46, .9, c)];
    g.push(...membro([[0, .65, .45, .28], [0, 1.15, .85, .15], [0, 1.75, .66, .11], [0, 2.3, .5, .1], [0, 2.52, .7, .1]], c), oval(0, 2.52, .74, .14, .14, .2, c), ...membro([[0, 2.52, .9, .08], [0, 2.34, 1.12, .02]], DARK, 2, 6));
    for (const s of [-1, 1]) g.push(...asa(s, [.4, .85, .15], [.75, 1.5, -.35], [.85, 2.0, -.85], c, STONE, { n: 9, len: .95 }));
    for (let i = -2; i <= 2; i++) g.push(pena([i * .12, .7, -.9], [i * .2, 1.2 - Math.abs(i) * .1, -1.45], .13, i % 2 ? c : STONE));
    return g; },
  pinguim() { const c = STONE, g = [...membro([[0, .45, 0, .5], [0, .9, 0, .56], [0, 1.55, .02, .38], [0, 1.95, .06, .27]], c, 2, 16), oval(0, 2.08, .1, .28, .27, .28, c), oval(0, 1.05, .24, .4, .78, .36, PALE)];
    g.push(...membro([[0, 2.06, .32, .1], [0, 2.0, .68, .015]], DARK, 2, 6));
    for (const s of [-1, 1]) g.push(...membro([[s * .42, 1.55, 0, .13], [s * .66, 1.1, -.02, .09], [s * .74, .62, -.06, .02]], DARK), oval(s * .24, .08, .36, .2, .08, .3, DARK));
    return g; },
  corvo() { const c = DARK, g = [oval(0, .9, -.05, .4, .52, .62, c, 2, -.45), ...membro([[0, 1.1, .25, .3], [0, 1.5, .55, .19]], c), oval(0, 1.58, .62, .22, .21, .26, c), ...membro([[0, 1.6, .8, .12], [0, 1.52, 1.1, .06], [0, 1.4, 1.22, .012]], PALE, 2, 6)];
    for (const s of [-1, 1]) { g.push(...membro([[s * .16, .6, 0, .12], [s * .2, .08, .14, .07]], c), ...[-1, 0, 1].flatMap(k => membro([[s * .2, .1, .14, .05], [s * .2 + k * .12, .03, .42, .015]], c, 2, 5)));
      for (let i = 0; i < 6; i++) g.push(pena([s * (.34 + i * .012), 1.25 - i * .09, .28 - i * .1], [s * (.3 - i * .02), .75 - i * .08, -.7 - i * .09], .14, i % 2 ? STONE : c)); }
    for (let i = -2; i <= 2; i++) g.push(pena([i * .07, .6, -.45], [i * .16, .12, -1.25], .11, i % 2 ? STONE : c));
    return g; },
};
/** a fênix: asas abertas para o alto, pescoço erguido, a cauda em três línguas que descem pelo pedestal. Devolve [pedra, brasa] */
function fenix() {
  const c = '#76615a', c2 = '#594845', g = [], fire = [];
  g.push(oval(0, 2.2, 0, .6, 1.0, .6, c, 2, .25), ...membro([[0, .8, -.1, .5], [0, 1.6, -.05, .34]], c2));
  g.push(...membro([[0, 2.8, .25, .36], [0, 3.5, .5, .19], [0, 4.1, .34, .15], [0, 4.45, .56, .17]], c), oval(0, 4.48, .62, .2, .2, .28, c), ...membro([[0, 4.5, .84, .12], [0, 4.4, 1.14, .05], [0, 4.22, 1.18, .01]], c2, 2, 6));
  for (let i = -2; i <= 2; i++) g.push(...membro([[i * .08, 4.62, .5, .06], [i * .28, 5.2 - Math.abs(i) * .12, .05, .045], [i * .45, 5.45 - Math.abs(i) * .25, -.55, .01]], c2, 2, 5));
  for (const s of [-1, 1]) { g.push(...asa(s, [.45, 2.75, 0], [2.3, 4.0, -.25], [3.3, 6.1, -.4], c, c2, { n: 16, len: 2.5 }));
    fire.push(oval(s * .21, 4.54, .76, .045, .04, .045, '#c8501e', 7), ...membro([[s * .5, 2.85, .2, .035], [s * 1.5, 3.55, .06, .028], [s * 2.3, 4.05, -.1, .02], [s * 2.85, 5.1, -.22, .01]], '#8a2e14', 7, 5)); }
  for (const [x, k] of [[0, 1], [-1, .8], [1, .8]]) { g.push(...membro([[x * .25, 1.6, -.4, .2], [x * .8, 1.1, .5 * k, .16], [x * 1.2, .3, 1.0, .11], [x * 1.9, -.9, 1.35, .04]], c2));
    for (let i = 0; i < 5; i++) { const t = i / 5; g.push(pena([x * (.5 + t * 1.2), 1.3 - t * 1.7, .3 + t], [x * (.9 + t * 1.3) + (i % 2 ? .4 : -.4), .5 - t * 1.8, .5 + t], .16, c)); }
    fire.push(...membro([[x * .3, 1.62, -.22, .03], [x * .85, 1.2, .68 * k, .025], [x * 1.22, .36, 1.12, .015]], '#8a2e14', 7, 5)); }
  for (let i = 0; i < 7; i++) fire.push(oval((i % 2 ? .16 : -.16) * (1 - i * .05), 1.7 + i * .22, .56 - Math.abs(i - 2) * .02, .035, .09, .02, '#a43a16', 7, 0, i % 2 ? .6 : -.6));
  return [g, fire];
}
/** um cavaleiro dourado de pé, a lança com a ponta para cima: uns 9 m */
function cavaleiro(s) {
  const g = [box(3.2, 1.4, 2.6, 0, .7, 0, STONE, 0), box(2.7, .4, 2.2, 0, 1.6, 0, PALE, 0)];
  for (const k of [-1, 1]) g.push(...membro([[k * .5, 2.0, 0, .34], [k * .48, 3.2, .1, .42], [k * .42, 4.4, 0, .46]], GOLD), oval(k * .5, 1.98, .3, .42, .24, .6, GOLD2), oval(k * .5, 3.25, .34, .3, .36, .24, GOLD2), ...membro([[k * 1.15, 6.7, 0, .34], [k * 1.45, 5.6, .2, .25], [k === s ? k * 1.55 : k * .5, k === s ? 5.3 : 5.1, .85, .22]], GOLD), oval(k * 1.12, 6.8, 0, .66, .46, .66, GOLD2, 2, 0, -k * .35), oval(k * 1.25, 7.05, 0, .42, .26, .42, GOLD, 2, 0, -k * .35));
  g.push(cyl(1.15, .82, 1.4, 0, 3.5, 0, GOLD2, 2, 10), oval(0, 5.0, 0, .8, .75, .55, GOLD2), oval(0, 6.15, .05, 1.05, 1.0, .7, GOLD), box(.14, 1.9, .14, 0, 5.8, .72, GOLD2, 2), cyl(.36, .3, .4, 0, 7.0, 0, GOLD2), oval(0, 7.7, 0, .5, .62, .54, GOLD), box(.62, .09, .1, 0, 7.72, .52, '#1a1410', 2), box(.09, .4, .1, 0, 7.5, .53, '#1a1410', 2), ...membro([[0, 8.25, .1, .12], [0, 8.75, -.3, .2], [0, 8.4, -1.0, .02]], '#6a2a20'));
  g.push(pano([[[-1.0, 6.7, -.55], [1.0, 6.7, -.55], [1.4, 2.0, -.95]], [[-1.0, 6.7, -.55], [1.4, 2.0, -.95], [-1.4, 2.0, -.95]]], '#4e3c30', 5));
  const X = s * 1.55; g.push(bar(V(X, 1.8, .9), V(X, 9.6, .9), .09, .08, GOLD2, 2, 8), cone(.26, 1.2, X, 9.6, .9, GOLD, 4, 4), box(.9, .12, .14, X, 9.55, .9, GOLD2, 2));
  return g;
}

export class Cinzeiro extends Stage {
  get looks() { return [LOOK([1.0, .80, .76], [.34, .31, .42], [.16, .13, .22], [1.5, .66, .52], [.17, .10, .11])]; }
  get dust() { return '#8d8580'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  build(scene) {
    this.begin(scene, 11.5); this.far = 30; const add = this.add, R = rng(613), g = [], far = [], mat = this.mat;
    // o chão de cinza; o miolo é plano e liso
    add(new THREE.Mesh(prep(floor(150, 0), ASH, 9).translate(0, -.012, 0), mat), false);
    // o anel de marcas no chão da luta, riscado na cinza
    const aro = (r0, r1, x, z, c, a0 = 0, al = TAU) => prep(new THREE.RingGeometry(r0, r1, 80, 1, a0, al).toNonIndexed().rotateX(-Math.PI / 2).translate(x, .002, z), c, 9);
    g.push(aro(9.9, 10.05, 0, 0, '#55504d'), aro(3.0, 3.08, 0, 0, '#5d5855', .4, 4.6));
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + R() * .1, r = 9.2 + R() * .3; g.push(box(.07 + R() * .05, .006, .4 + R() * .5, Math.sin(a) * r, .001, Math.cos(a) * r, '#4e4946', 9, a + (R() - .5))); }
    // a roda das bestas: seis pedestais em volta da fênix, a boca da roda virada para a luta
    const { x: cx, z: cz, r } = RODA;
    g.push(aro(r - .3, r, cx, cz, '#4e4946'), aro(3.6, 3.75, cx, cz, '#4e4946'));
    ['leao', 'cisne', 'pinguim', 'lobo', 'aguia', 'corvo'].forEach((k, i) => {
      const a = [38, 92, 146, -146, -92, -38][i] * Math.PI / 180, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, face = Math.atan2(-Math.sin(a), -Math.cos(a));
      // as duas da frente olham para quem chega; as outras, para a fênix
      const ry = Math.abs(a) < 1 ? Math.atan2(-x, 6 - z) : face;
      g.push(...por([...pedestal(COR[k]), ...por(BESTAS[k](), 0, 1.5, 0, 0, 1.12)], x, 0, z, ry));
      for (let j = 4; j < 8; j++) g.push(box(.5, .05, .24, cx + Math.sin(a) * j, .012, cz + Math.cos(a) * j, COR[k], 9, a));
    });
    { const [st, fire] = fenix(); g.push(...por([cyl(2.7, 2.5, .4, 0, 0, 0, DARK, 0, 12), cyl(1.9, 1.6, 1.1, 0, .4, 0, STONE, 0, 12), cyl(1.8, 1.95, .26, 0, 1.5, 0, PALE, 0, 12), ...por(st, 0, 1.2, 0), ...por(fire, 0, 1.2, 0)], cx, 0, cz)); }
    scene.add(glow([[cx, cz + 1.4, 5, [.13, .04, .012]]]));
    this.brasa = glow([[cx, cz, 3.4, [.20, .06, .015]]], .03); scene.add(this.brasa);
    // cacos, pedras e ossos secos de mato em volta
    for (let i = 0; i < 70; i++) { const a = R() * TAU, d = 13 + R() * 22, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - cx, z - cz) < r + 2 || x < -20 && z > -16 && z < 8) continue; const s = .2 + R() * R() * 1.4; g.push(boulder(x, s * .1, z, s, s * .6, s * (.7 + R() * .6), i + 5, i % 3 ? '#57524f' : '#433e3d', 2)); }
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 16 + R() * 20, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - cx, z - cz) < r + 3 || x < -20 && z > -18 && z < 10) continue; g.push(...deadTree(x, z, 1.6 + R() * 2.6, R, { c: '#2a2426', lean: .4 })); }
    // dunas baixas de cinza
    for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 15 + R() * 40, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.hypot(x - cx, z - cz) < r + 4 || x < -18 && z > -20 && z < 12) continue; far.push(oval(x, -.3, z, 2 + R() * 5, .5 + R() * .7, 1.5 + R() * 3, ASH, 9, 0, 0, R() * 6)); }
    // a oeste: o paredão, a queda d'água e os dois cavaleiros dourados
    for (let i = 0; i < 22; i++) { const z = -32 + i * 2.5, gap = Math.abs(z + 6) < 3.6; const h = gap ? 9 : 11 + R() * 6; far.push(boulder(-36 - R() * 2 - (gap ? 2.4 : 0), h * .25, z, 3.4, h, 2.6 + R(), 40 + i, i % 2 ? '#46403f' : '#383334')); }
    for (const s of [-1, 1]) g.push(...por(cavaleiro(-s), -30, 0, -6 + s * 6.6, Math.PI / 2));
    scene.add(falls([[-33.4, 12.2, -6, 4.4, 12.2, Math.PI / 2]], [.085, .07, .10], [.035, .03, .055], 1.1));
    far.push(prep(new THREE.CircleGeometry(5.5, 24).toNonIndexed().rotateX(-Math.PI / 2).translate(-31.4, .02, -6), '#2a242a', 4));
    motes(scene, { n: 160, box: [8, 3, 9], color: '#8a7e82', size: .2, vel: [.2, .5, 0], sway: 1.2, alpha: .22, at: [-31.5, -6], seed: 8 });
    add(g); add(far, false);
    // serras baixas ao longe
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 95, w: 30, base: -4, h: 13, seed: 4, color: y => y > .6 ? '#3b2d32' : '#292127' }), ridge({ r: 130, w: 34, base: -4, h: 22, seed: 11, color: () => '#33222a', mat: 25 })]), mat), false);
    // a lua vermelha, baixa, à direita da fênix
    sky(scene, { top: [.020, .012, .022], low: [.20, .055, .050], cloud: [.17, .075, .080], shade: [.030, .016, .024], cover: .55, stars: .35, speed: .6,
      moon: { dir: [.34, .17, -1], size: .075, col: [1.05, .20, .12], halo: [.34, .045, .025] } });
    motes(scene, { n: 520, box: [34, 14, 34], color: '#b0a8a4', size: .035, vel: [.22, -.32, .06], sway: .9, add: false, alpha: .7 });
    motes(scene, { n: 60, box: [30, 9, 30], color: '#d8602a', size: .03, vel: [.1, .28, 0], sway: 1.1, alpha: .7, seed: 19 });
    this.movers.push(() => { this.brasa.material.opacity = 1; G.uFog.value.set(18, 110, .85); });
  }
}
