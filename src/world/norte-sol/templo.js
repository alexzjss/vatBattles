// O Templo do Ar (fim do 1.2 e começo do 1.3): a torre na neve, de torreões cor de pedra e telhados verde-escuros, por fora (TempleTerrace,
// um terraço de neve de frente para ela, acima das nuvens) e o salão do trono (TempleThrone), com o trono vazio ao norte.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, bit, cyl, ball, cone, bar, turn, pools, beam, rock } from '../kit.js';
import { Stage, LOOK, motes, floor, darkSky } from '../prologo/stage.js';
import { sky, flames, inward, gable } from './comum.js'; import { G, lights, prep, NOISE } from '../../render/cel.js'; import { V, rng, TAU } from '../../core/math.js';

const WALL = '#b3a68c', WALL2 = '#9c9078', ROOF = '#2f5248', GOLD = '#b8974e', DARK = '#2c2a34', SNOW = '#dfe6ee', CRAG = '#4e4644';
const at = (a, d) => [Math.sin(a) * d, -Math.cos(a) * d, -a];

/** um torreão: corpo redondo, beiral dourado, telhado verde em sino e a ponta */
function turret(x, y, z, r, h, R) {
  const g = [cyl(r, r * .92, h, x, y, z, WALL, 2, 14), cyl(r * 1.08, r * 1.08, r * .25, x, y + h - r * .25, z, WALL2, 2, 14), cyl(r * 1.5, r * 1.42, r * .14, x, y + h, z, GOLD, 4, 10), cyl(r * 1.4, r * .55, r * .95, x, y + h + r * .12, z, ROOF, 2, 10), cone(r * .58, r * 1.5, x, y + h + r * 1.05, z, ROOF, 2, 10), cyl(r * .07, .02, r * .7, x, y + h + r * 2.5, z, GOLD, 4, 6)];
  for (let k = 0; k < 3; k++) { const a = (R() - .5) * 2, yy = y + h * (.35 + R() * .45); g.push(box(r * .2, r * .6, .08, x + Math.sin(a) * r * .98, yy, z + Math.cos(a) * r * .98, DARK, 2, a)); }
  return g;
}
/** um penhasco: cilindro irregular escuro com a neve assentada em cima e em faixas */
function crag(R, x, z, r0, r1, y0, y1, sides = 16) {
  const geo = new THREE.CylinderGeometry(r1, r0, y1 - y0, sides, 7).toNonIndexed(), p = geo.attributes.position, J = new Map();
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if (!J.has(k)) J.set(k, [1 + (R() - .5) * .34, (R() - .5) * (y1 - y0) * .06]); const [s, dy] = J.get(k), top = Math.abs(p.getY(i) - (y1 - y0) / 2) < .01; p.setXYZ(i, p.getX(i) * s, p.getY(i) + (top ? 0 : dy), p.getZ(i) * s); }
  geo.computeVertexNormals(); const g = [prep(geo.translate(x, (y0 + y1) / 2, z), CRAG, 1), cyl(r1 * 1.1, r1 * .9, (y1 - y0) * .045 - .01, x, y1 - (y1 - y0) * .045, z, SNOW, 2, sides)];
  for (let i = 0; i < sides * 3; i++) { const k = R(), a = R() * TAU, r = r0 + (r1 - r0) * k; g.push(bit(new THREE.IcosahedronGeometry(1, 0), SNOW, 2, x + Math.sin(a) * r, y0 + (y1 - y0) * k, z + Math.cos(a) * r, a, 0, 0, r * .17, r * .06 + R() * .4, r * .09)); }
  return g;
}
/** a torre inteira sobre o esporão, centrada em (x, z), com a base dos muros em y */
export function temple(R, x, y, z) {
  const g = [];
  // os patamares: muros em volta, cada um mais alto e mais estreito
  for (const [r, h, yy] of [[10.5, 4, 0], [7.6, 5.5, 3.5], [5.0, 5.5, 8], [3.0, 6, 12.5]]) { g.push(cyl(r, r * .96, h, x, y + yy, z, WALL2, 0, 14), cyl(r + .35, r + .35, .45, x, y + yy + h, z, ROOF, 2, 14), cyl(r + .2, r + .2, .4, x, y + yy + h - .5, z, SNOW, 2, 14)); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.push(box(.35, .9, .1, x + Math.sin(a) * r * .98, y + yy + h * .55, z + Math.cos(a) * r * .98, DARK, 2, a)); } }
  // os torreões em volta de cada patamar
  for (const [n, d, yy, r, h, off] of [[9, 10.4, 0, 1.25, 7, .2], [7, 7.5, 4, 1.35, 9, .6], [6, 5.0, 8, 1.15, 10, .1], [4, 3.0, 13, 1.0, 10, .8]]) for (let i = 0; i < n; i++) { const a = off + i / n * TAU + (R() - .5) * .3, hh = h * (.75 + R() * .45); g.push(...turret(x + Math.sin(a) * d, y + yy - .5, z + Math.cos(a) * d, r * (.85 + R() * .3), hh, R)); }
  // a torre mestra
  g.push(cyl(2.0, 1.55, 24, x, y + 12, z, WALL, 2, 16), ...turret(x, y + 35, z, 1.75, 4, R));
  // duas alas com telhado de duas águas
  for (const [dx, yy, dz, w] of [[5.6, 8.5, 4.2, 4.6], [-4.0, 13.5, 2.6, 3.6]]) g.push(box(w, 3.2, w * .8, x + dx, y + yy + 1.6, z + dz, WALL, 2), gable(w + .9, 1.8, w * .8 + .9, x + dx, y + yy + 3.2, z + dz, ROOF, Math.PI / 2), ...[-1, 0, 1].map(k => box(.4, 1.0, .08, x + dx + k * w * .28, y + yy + 1.7, z + dz + w * .41, DARK, 2)));
  return g;
}

export class TempleTerrace extends Stage {
  get looks() { return [LOOK([1.04, 1.0, .94], [.46, .52, .72], [.27, .31, .48], [1.2, 1.25, 1.45], [.66, .74, .86])]; }
  get dust() { return '#e4ecf6'; }
  build(scene) {
    this.begin(scene, 12.5); this.camR = 14.6; this.far = 28; const add = this.add, R = rng(401);
    // o terraço: neve batida sobre lajes, com um caminho de pedra para o norte
    { const g = [prep(floor(15.6, 0), '#a2aec4', 2)]; for (let z = -15; z < 15; z += 1.05) for (const x of [-1.6, -.53, .53, 1.6]) g.push(box(1.0, .012, .98, x + (R() - .5) * .08, .003, z, R() < .5 ? '#80808a' : '#8e929e', 2, (R() - .5) * .05));
      for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 2.4 + R() * 12.6; g.push(bit(new THREE.CircleGeometry(.3 + R() * 1.0, 9).rotateX(-Math.PI / 2), R() < .5 ? '#b6c2d6' : '#909eb8', 2, Math.sin(a) * d, .012 + i * 1e-5, Math.cos(a) * d, R() * 6, 0, 0, 1, 1, .6)); } add(g, false); }
    // o parapeito baixo, com a neve em cima, e pilaretes; aberto ao norte, de onde se vê a torre
    { const g = [], n = 44; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, [x, z, ry] = at(a, 15.2); if (Math.cos(a) > .93) continue; g.push(box(TAU * 15.2 / n + .05, .7, .55, x, .35, z, WALL2, 0, ry), box(TAU * 15.2 / n + .1, .16, .72, x, .78, z, SNOW, 2, ry)); if (i % 4 === 0) g.push(box(.7, 1.25, .7, x, .62, z, WALL, 0, ry), cone(.55, .5, x, 1.25, z, ROOF, 2, 4)); }
      for (let i = 0; i < 70; i++) { const a = R() * TAU, [x, z] = at(a, 14.3 + R() * .5); g.push(ball(.25 + R() * .45, x, 0, z, SNOW, 2, 8, 1.4, .4, 1)); } add(g); }
    // duas lanternas de pedra e a escada que desce para a ponte de neve
    { const g = []; for (const s of [-1, 1]) g.push(box(.9, .4, .9, s * 3.4, .2, -14.6, WALL2, 0), cyl(.2, .16, 1.3, s * 3.4, .4, -14.6, WALL, 0, 8), box(.7, .55, .7, s * 3.4, 1.98, -14.6, '#e8b870', 7), box(.95, .14, .95, s * 3.4, 1.64, -14.6, WALL2, 0), cone(.8, .6, s * 3.4, 2.25, -14.6, ROOF, 2, 4)); add(g); this.lampioes = flames(scene, [[-3.4, 1.98, -14.25, 1.1], [3.4, 1.98, -14.25, 1.1]], [.7, .42, .16]); }
    // a rocha do terraço, o esporão da torre e a torre
    add(crag(R, 0, 0, 9, 15.6, -34, -.06, 22), false);
    add([...crag(R, 0, -54, 28, 11.5, -34, 2, 20), ...crag(R, -16, -46, 9, 3, -34, -6, 10), ...crag(R, 19, -58, 10, 3, -34, -2, 10)], false);
    add(temple(R, 0, 1.5, -54), false);
    // picos distantes
    { const g = []; for (const [a, d, h, r] of [[-1.15, 140, 46, 36], [.95, 160, 58, 44], [1.9, 130, 34, 30], [-2.3, 150, 40, 34], [2.8, 170, 44, 40], [-.45, 190, 50, 44]]) { const [x, z] = at(a, d); g.push(cone(r, h, x, -30, z, '#6e7894', 1, 7), cone(r * .5, h * .5, x, -30 + h * .5 + .5, z, SNOW, 2, 7)); } add(g, false); }
    // o mar de nuvens lá embaixo
    { const u = { uTime: G.uTime }; const m = new THREE.Mesh(new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float uTime;${NOISE}void main(){vec2 p=w.xz*.028+vec2(uTime*.012,0.);float n=fbm(p)*.7+fbm(p*2.7-uTime*.01)*.3;vec3 c=mix(vec3(.56,.64,.80),vec3(.86,.89,.95),smoothstep(.40,.44,n)*.6+smoothstep(.56,.60,n)*.4);c=mix(c,vec3(.72,.78,.89),smoothstep(70.,240.,length(w.xz)));gl_FragColor=vec4(c,1.);}` })); m.position.y = -21; m.frustumCulled = false; scene.add(m); }
    sky(scene, { top: [.26, .44, .76], low: [.72, .80, .92], cloud: [.92, .93, .97], cover: .62 });
    this.snowU = motes(scene, { n: 420, box: [34, 12, 34], color: '#ffffff', size: .04, vel: [.55, -.5, .15], add: false, alpha: .75 });
    this.movers.push(() => { G.uFog.value.set(34, 260, .72); }); G.uFog.value.set(34, 260, .72);
  }
}

export class TempleThrone extends Stage {
  get looks() { return [LOOK([.90, .90, .92], [.34, .36, .50], [.18, .19, .30], [1.1, 1.2, 1.4], [.20, .23, .28])]; }
  get dust() { return '#b8b0a0'; }
  build(scene) {
    this.begin(scene, 11.8); this.camR = 14; this.far = 15; const add = this.add, R = rng(503), WR = 16.2, H = 9.5, N = 16;
    // o piso de pedra polida com o caminho verde até o trono
    { const g = [prep(floor(WR + .5, 0, 2), '#948a78', 2)]; for (let i = 0; i < 6; i++) g.push(prep(new THREE.RingGeometry(2.0 + i * 2.2, 2.09 + i * 2.2, 64).rotateX(-Math.PI / 2).toNonIndexed().translate(0, .004, 0), i % 2 ? '#7c7262' : '#6e6456', 2)); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, [x, z] = at(a, 7.7); g.push(box(.05, .005, 12.6, x, .005, z, '#7c7262', 2, -a)); }
      g.push(box(3.0, .008, 23, 0, .010, -1.4, '#26443c', 5), box(.14, .009, 23, -1.6, .011, -1.4, GOLD, 4), box(.14, .009, 23, 1.6, .011, -1.4, GOLD, 4)); add(g, false); }
    // a parede redonda, as janelas altas e estreitas, as colunas e os pendões
    { const g = [], w = TAU * WR / N; this.shafts_ = [];
      for (let i = 0; i < N; i++) { const a = i / N * TAU, [x, z, ry] = at(a, WR + .35); g.push(box(w + .2, H, .5, x, H / 2, z, WALL, 0, ry)); const [qx, qz] = at(a, WR + .06);
        g.push(box(w + .2, .9, .2, qx, .45, qz, WALL2, 0, ry), box(w + .2, .4, .3, qx, H - 1.2, qz, ROOF, 2, ry), box(w + .2, .12, .34, qx, H - .95, qz, GOLD, 4, ry));
        if (i % 2 === 1) { g.push(box(1.3, 5.0, .06, qx, 4.2, qz, '#b8c8e0', 7, ry), bit(new THREE.CircleGeometry(.65, 14, 0, Math.PI), '#b8c8e0', 7, at(a, WR + .02)[0], 6.7, at(a, WR + .02)[1], ry)); const [bx, bz] = at(a, WR - .02); g.push(box(.1, 5.6, .06, bx, 4.3, bz, WALL2, 2, ry), box(1.4, .08, .06, bx, 3.4, bz, WALL2, 2, ry), box(1.4, .08, .06, bx, 5.2, bz, WALL2, 2, ry), box(1.7, .18, .4, bx, 1.6, bz, WALL2, 2, ry)); }
        else if (i) { const [bx, bz] = at(a, WR - .08); g.push(box(1.7, 4.6, .05, bx, 4.7, bz, ROOF, 5, ry), box(1.9, .12, .12, bx, 7.05, bz, GOLD, 4, ry), box(.1, 4.6, .06, bx, 4.7, bz, GOLD, 4, ry), cone(.62, .9, bx, 1.5, bz, ROOF, 5, 3)); const [cx, cz] = at(a, WR - .12); g.push(bit(new THREE.TorusGeometry(.42, .05, 6, 20), GOLD, 4, cx, 5.2, cz, ry)); }
        const [cx, cz] = at(a + Math.PI / N, WR - .75); g.push(cyl(.7, .62, .45, cx, 0, cz, WALL2, 0, 12), cyl(.44, .38, H - 1.6, cx, .45, cz, '#c4b89e', 2, 14), cyl(.5, .68, .5, cx, H - 1.15, cz, WALL2, 0, 12), cyl(.47, .47, .14, cx, 1.0, cz, GOLD, 4, 14)); }
      add(g, false); }
    { const dome = new THREE.SphereGeometry(WR + .3, 40, 12, 0, TAU, 0, Math.PI / 2).scale(1, 5 / (WR + .3), 1).translate(0, H - .1, 0); add([inward(dome, '#6a645a', 2)], false); const g = []; for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU; const P = k => { const b = k * Math.PI / 2, [x, z] = at(a, Math.cos(b) * (WR + .1)); return V(x, H - .2 + Math.sin(b) * 5, z); }; for (let k = 0; k < 8; k++) g.push(bar(P(k / 8), P((k + 1) / 8), .14, .14, ROOF, 2, 5)); } add(g, false); }
    // o estrado, o trono vazio e o grande pendão atrás dele
    { const g = []; for (let i = 0; i < 3; i++) g.push(box(7.2 - i * 1.3, .26, 4.0 - i * .9, 0, .13 + i * .26, -13.6 - i * .35, i % 2 ? WALL : WALL2, 0)); g.push(box(1.5, .7, 1.1, 0, 1.13, -14.5, '#c4b89e', 2), box(1.4, .16, 1.0, 0, 1.55, -14.45, '#26443c', 5), box(1.5, 2.6, .25, 0, 2.6, -15.0, '#c4b89e', 2), box(1.0, 1.8, .06, 0, 2.6, -14.85, '#26443c', 5), cone(.95, .8, 0, 3.9, -15.0, ROOF, 2, 4), cyl(.05, .02, .6, 0, 4.7, -15.0, GOLD, 4, 6));
      const seat = g.splice(3); for (const q of seat) q.translate(0, -.78, 14.6).scale(1.4, 1.4, 1.2).translate(0, .78, -14.3); g.push(...seat);
      for (const s of [-1, 1]) g.push(box(.2, .55, 1.0, s * .72, 1.85, -14.45, '#c4b89e', 2), box(.24, .1, 1.06, s * .72, 2.16, -14.45, GOLD, 4), ball(.11, s * .72, 2.2, -13.98, GOLD, 4, 8), box(.14, 3.3, .14, s * .82, 2.4, -15.0, GOLD, 4));
      this.add(g); g.length = 0; g.push(box(4.2, 5.8, .08, 0, 4.4, -15.75, ROOF, 5), box(4.5, .16, .2, 0, 7.35, -15.7, GOLD, 4), bit(new THREE.TorusGeometry(1.15, .09, 8, 36), GOLD, 4, 0, 5.5, -15.68), bit(new THREE.TorusGeometry(.7, .06, 8, 28, Math.PI * 1.5), GOLD, 4, 0, 5.5, -15.68, 0, 0, .7)); add(g); }
    // braseiros dos lados do caminho, junto ao estrado e à entrada
    { const g = [], L = []; for (const s of [-1, 1]) for (const [x, z] of [[4.4, -12.6], [12.6, -3.6], [12.2, 5.8], [3.6, 12.8]]) { const px = s * x; g.push(cyl(.3, .12, .2, px, 0, z, DARK, 4, 8), cyl(.07, .07, 1.0, px, .2, z, DARK, 4, 7), cyl(.14, .36, .32, px, 1.15, z, GOLD, 4, 10), ball(.22, px, 1.45, z, '#ffb060', 7, 8, 1, .5, 1)); L.push([px, 1.65, z, 1.1]); } add(g); this.lampioes = flames(scene, L); this.pool = add(pools(L.map(([x, , z]) => [x, z, 1.5, [.10, .06, .02]])), false); }
    for (const i of [3, 5, 11, 13]) { const a = i / N * TAU, [x, z] = at(a, WR - .4), [tx, tz] = at(a, 8.5); scene.add(beam(V(x, 6.2, z), V(tx, 0, tz), .5, 1.6, [.045, .055, .075])); }
    darkSky(scene, '#14161c'); this.dustU = motes(scene, { n: 80, box: [22, 6, 22], color: '#d8e0f0', size: .022, vel: [.04, -.03, 0], alpha: .3 });
    this.movers.push(() => this.live_()); this.live_();
  }
  live_() { G.uFog.value.set(20, 60, .65); const L = lights.pool[3]; L.life = L.max = 1; L.r = 12; L.pos.set(0, 3.5, -11); L.col.setRGB(.20, .22, .28); }
}
