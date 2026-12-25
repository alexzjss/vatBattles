// C02. A serraria: um galpão comprido de tábuas, o trilho com o carrinho de toras, três serras circulares enferrujadas, pilhas de madeira
// que dão cobertura e frestas no telhado por onde a luz entra. As serras giram quando a luta aperta (fase 2) ou quando o jogo mandar.
import { THREE, mergeGeometries, LOOK, motes, floor, box, bit, cyl, bar, prep, V, rng, TAU, Room, G, NOISE } from '../ato1b/comum.js';
import { damp } from '../../core/math.js';
import { LIT_ADD } from '../../render/cel.js'; import { darkSky } from '../prologo/stage.js'; import { mist } from './comum.js';

const WOOD = ['#6b543c', '#5a4632', '#7a6044', '#64503a'], DARK = '#33281f', RUST = '#8c6450', IRON = '#6e6a68', CUT = '#b08c5e';
const X = 9.5, Z = 14.5, H = 6.4, RIDGE = 8.8, SLANT = 1.5;
/** onde a luz cai */
const FRESTAS = [{ x: -3.6, z: -8.2, hx: .65, hz: 1.9 }, { x: 3.0, z: -3.0, hx: .65, hz: 1.7 }, { x: -2.6, z: 3.2, hx: .7, hz: 2.0 }, { x: 3.4, z: 8.6, hx: .65, hz: 1.7 }, { x: -.6, z: -12.2, hx: .6, hz: 1.2 }];
const SERRAS = [{ x: -7.3, z: -3.5 }, { x: -7.3, z: 6.5 }, { x: 7.6, z: -8.5 }], R_SERRA = 1.15;
/** pilhas de madeira: [x, z, meia largura, meio comprimento] */
const PILHAS = [[-4.9, -10.6, 1.2, .55], [4.8, 2.4, .6, 1.25], [-5.4, 1.2, .6, 1.1], [-3.8, 10.4, 1.25, .55]];

/** a lâmina de uma serra circular, no plano yz, o eixo em x */
function blade() {
  const s = new THREE.Shape(), n = 34;
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = (i + .72) / n * TAU, p = [Math.cos(a) * R_SERRA, Math.sin(a) * R_SERRA], q = [Math.cos(b) * R_SERRA * .87, Math.sin(b) * R_SERRA * .87]; i ? s.lineTo(...p) : s.moveTo(...p); if (i < n) s.lineTo(...q); }
  const hole = new THREE.Path(); hole.absarc(0, 0, .09, 0, TAU, true); s.holes.push(hole);
  const disc = bit(new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: false }).translate(0, 0, -.022).rotateY(Math.PI / 2), '#766a62', 4);
  // manchas de ferrugem e riscos: dão para ver o disco girar
  const R = rng(9), parts = [disc, bit(new THREE.CylinderGeometry(.2, .2, .14, 12).rotateZ(Math.PI / 2), IRON, 4)];
  for (let i = 0; i < 16; i++) { const a = R() * TAU, d = .25 + R() * .65; parts.push(bit(new THREE.CircleGeometry(.07 + R() * .12, 7).rotateY(Math.PI / 2), R() < .6 ? '#7a4630' : '#b8aca2', 4, .026 * (i % 2 ? 1 : -1), Math.cos(a) * d, Math.sin(a) * d, i % 2 ? 0 : Math.PI)); }
  for (let i = 0; i < 4; i++) for (const s_ of [-1, 1]) parts.push(box(.008, .5, .03, s_ * .028, Math.cos(i * TAU / 4) * .62, Math.sin(i * TAU / 4) * .62, '#d0c6ba', 4, 0, 0, i * TAU / 4));
  return mergeGeometries(parts);
}

/** um retângulo de luz no chão e o véu que desce da fresta até ele */
function shafts(scene, list) {
  const P = [], U = [], K = [], quad = (a, b, c, d, k) => { for (const [p, u] of [[a, [0, 0]], [b, [1, 0]], [c, [1, 1]], [a, [0, 0]], [c, [1, 1]], [d, [0, 1]]]) { P.push(...p); U.push(...u); K.push(k); } };
  for (const { x, z, hx, hz } of list) {
    quad([x - hx, .03, z + hz], [x + hx, .03, z + hz], [x + hx, .03, z - hz], [x - hx, .03, z - hz], 0);
    const top = roofY(x + SLANT);
    quad([x, .03, z - hz], [x, .03, z + hz], [x + SLANT, top, z + hz], [x + SLANT, top, z - hz], 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 1));
  const u = { uTime: G.uTime, c: { value: new THREE.Color(.29, .27, .21) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LIT_ADD, uniforms: u,
    vertexShader: 'attribute float k;varying vec2 v;varying float t;varying vec3 w;void main(){v=uv;t=k;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;varying float t;varying vec3 w;uniform float uTime;uniform vec3 c;${NOISE}void main(){float a;
      if(t<.5){vec2 q=abs(v-.5)*2.;a=smoothstep(1.,.2,q.x+(vn(w.xz*3.)-.5)*.5)*smoothstep(1.,.5,q.y+(vn(w.xz*1.7)-.5)*.3)*(.45+.45*vn(w.xz*7.));}
      else{a=smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x)*(.16+.24*v.y)*(.65+.55*vn(vec2(w.z*3.,w.y*.7-uTime*.12)));}
      gl_FragColor=vec4(c*a,a);}` }));
  m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
}
const roofY = x => H + (RIDGE - H) * (1 - Math.min(Math.abs(x), X) / X);

export class Serraria extends Room {
  get looks() { const l = LOOK([1.10, 1.06, .96], [.62, .60, .66], [.40, .39, .46], [1.1, 1.0, .85], [.34, .36, .38]); return [l, l]; }
  get dust() { return '#9a8468'; }
  get size() { return { x: X, z: Z, h: H }; }
  get blocks() { return [...PILHAS, ...SERRAS.map(s => [s.x, s.z, .75, 1.35]), [6.9, 4.4, .9, 1.9]]; }
  build(scene) {
    this.begin(scene, 15); const add = this.add, R = rng(87), g = [];
    this.frestas = FRESTAS; this.lamina = SERRAS.map(s => ({ ...s, r: R_SERRA })); this.serrasLigadas = false;
    add(new THREE.Mesh(prep(floor(90, 0, 0, -.015), '#4c4236', 9), this.mat), false);
    add(new THREE.Mesh(prep(new THREE.PlaneGeometry(X * 2, Z * 2).rotateX(-Math.PI / 2).toNonIndexed(), '#705a42', 9), this.mat), false);
    // serragem espalhada e lascas
    for (let i = 0; i < 500; i++) { const s = SERRAS[i % 3], near = i < 260, x = near ? s.x + (R() - .5) * 3.6 : (R() - .5) * X * 1.9, z = near ? s.z + (R() - .5) * 3.6 : (R() - .5) * Z * 1.9; g.push(box(.03 + R() * .05, .012, .08 + R() * .16, x, .008 + R() * .006, z, near ? CUT : WOOD[i % 4], 2, R() * TAU)); }
    // o trilho e o carrinho de toras
    for (const dx of [-.55, .55]) g.push(box(.09, .09, Z * 2, 6.9 + dx, .08, 0, IRON, 4));
    for (let z = -Z + .4; z < Z; z += .9) g.push(box(1.7, .06, .24, 6.9, .03, z, DARK, 0));
    g.push(box(1.5, .16, 3.4, 6.9, .48, 4.4, IRON, 4));
    for (const dz of [-1.2, 1.2]) for (const dx of [-.55, .55]) g.push(bit(new THREE.CylinderGeometry(.26, .26, .12, 12).rotateZ(Math.PI / 2), RUST, 4, 6.9 + dx, .3, 4.4 + dz));
    const log = (x, y, z, r, l) => { g.push(bit(new THREE.CylinderGeometry(r, r * 1.05, l, 11, 1, true).rotateX(Math.PI / 2), '#54422f', 22, x, y, z)); for (const e of [-1, 1]) g.push(bit(new THREE.CircleGeometry(r * (e > 0 ? 1 : 1.05), 11), CUT, 2, x, y, z + e * l / 2, e > 0 ? 0 : Math.PI), bit(new THREE.RingGeometry(r * .45, r * .55, 11), '#8a6a44', 2, x, y, z + e * (l / 2 + .004), e > 0 ? 0 : Math.PI)); };
    log(6.5, .9, 4.4, .34, 3.3); log(7.25, .9, 4.3, .32, 3.4); log(6.9, 1.45, 4.5, .33, 3.1);
    for (let i = 0; i < 9; i++) log(8.7 - (i % 2) * .1, .34 + Math.floor(i / 3) * .6, -1.6 + (i % 3) * .1, .3, 3); // toras encostadas na parede
    // pilhas de tábuas: a cobertura
    for (const [x, z, hw, hd] of PILHAS) { const along = hd > hw; for (let j = 0; j < 9; j++) { const n = 4; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1; if (j === 8 && R() < .45) continue; if (j % 4 === 3) { if (i % 3) continue; g.push(box(along ? hw * 2 : .12, .07, along ? .12 : hd * 2, x + (along ? 0 : u * hw * .8), .075 + j * .16, z + (along ? u * hd * .8 : 0), DARK, 0)); continue; } g.push(box(along ? hw * 2 / n - .04 : hw * 2 - R() * .1, .13, along ? hd * 2 - R() * .15 : hd * 2 / n - .04, x + (along ? u * hw * (1 - 1 / n) : (R() - .5) * .08), .075 + j * .16, z + (along ? (R() - .5) * .08 : u * hd * (1 - 1 / n)), WOOD[R() * 4 | 0], 0)); } } }
    // as bancadas das serras
    for (const { x, z } of SERRAS) {
      for (const dz of [-1.25, 1.25]) for (const dx of [-.55, .55]) g.push(box(.14, .86, .14, x + dx, .43, z + dz, DARK, 0));
      for (const dx of [-.4, .4]) g.push(box(.55, .14, 2.8, x + dx, .93, z, WOOD[1], 0));
      g.push(box(.14, .14, 2.6, x - .5, .35, z, DARK, 0), box(.14, .14, 2.6, x + .5, .35, z, DARK, 0), bar(V(x - .7, .95, z), V(x + .7, .95, z), .06, .06, IRON, 4, 8));
      g.push(bit(new THREE.CylinderGeometry(.22, .22, .12, 12).rotateZ(Math.PI / 2), IRON, 4, x + .76, .95, z), bar(V(x + .8, .95, z), V(x + .9, .3, z + .9), .025, .025, DARK, 2, 4));
    }
    // postes, tesouras do telhado e correntes
    for (let z = -Z + 2; z < Z; z += 5) {
      for (const s of [-1, 1]) g.push(box(.3, H, .3, s * (X - .2), H / 2, z, DARK, 0), bar(V(s * (X - .3), H - 1.4, z), V(s * (X - 1.8), H - .05, z), .09, .09, DARK, 0, 5), bar(V(s * X, H, z), V(0, RIDGE, z), .11, .11, DARK, 0, 5));
      g.push(box(X * 2, .24, .2, 0, H, z, DARK, 0), box(.18, RIDGE - H, .18, 0, (H + RIDGE) / 2, z, DARK, 0));
    }
    for (const [x, z, l] of [[-1.8, -6, 1.8], [2.2, 4.5, 2.3], [5.2, -11, 1.4]]) for (let i = 0; i < l / .14; i++) g.push(bit(new THREE.TorusGeometry(.065, .018, 4, 8), IRON, 4, x, H - .15 - i * .12, z, i % 2 * 1.57));
    add(g);
    // as paredes: tábuas em pé com frestas; ao norte o portão aberto para a neblina
    this.walls((i, w) => {
      const p = [], step = .36;
      for (let u = -w / 2 + step / 2; u < w / 2; u += step) {
        const gate = i === 0 && Math.abs(u) < 2.2, thin = R() < .07 ? .55 : .93; // a tábua estreita é a fresta
        if (gate) { p.push(box(step * .93, H - 3.9, .14, u, (H + 3.9) / 2, -.1, WOOD[R() * 4 | 0], 0)); continue; }
        p.push(box(step * thin, H + .1, .14, u, H / 2, -.1, WOOD[R() * 4 | 0], 0));
      }
      for (const y of [.2, 2.4, 4.6]) p.push(box(w, .16, .1, 0, y, .02, DARK, 0));
      if (i === 0) for (const s of [-1, 1]) { p.push(box(.3, 4.1, .3, s * 2.35, 2.05, 0, DARK, 0)); for (let k = 0; k < 5; k++) p.push(box(.38, 3.8, .09, s * (2.7 + k * .4), 1.9, .12, WOOD[k % 4], 0)); p.push(box(2.1, .16, .06, s * 3.5, 2.9, .2, DARK, 0, 0, s * .5)); }
      if (i === 0) p.push(box(5, .3, .3, 0, 4.05, 0, DARK, 0));
      if (i > 1) for (let k = 0; k < 4; k++) { const u = -w / 2 + w * (k + .5) / 4; p.push(box(1.3, .1, .2, u, 2.9, .05, DARK, 0)); for (let j = 0; j < 3; j++) p.push(bit(new THREE.TorusGeometry(.2 + R() * .12, .025, 4, 12, Math.PI * (1 + R())), IRON, 4, u - .4 + j * .4, 2.55, .12, 0, 0, R() * 6)); }
      return [p];
    });
    // o telhado: tábuas ao comprido, abertas onde a luz entra
    const lid = []; for (const s of [-1, 1]) { const n = 26, pitch = Math.atan2(RIDGE - H, X); for (let i = 0; i < n; i++) { const x = s * (i + .5) / n * (X + .4), wpl = (X + .4) / n / Math.cos(pitch), y = H + (RIDGE - H) * (1 - Math.abs(x) / X) + .14;
      const holes = FRESTAS.filter(f => Math.abs(x - (f.x + SLANT)) < f.hx * .6).map(f => [f.z - f.hz, f.z + f.hz]).sort((a, b) => a[0] - b[0]);
      let from = -Z; for (const [a, b] of [...holes, [Z, Z]]) { if (a - from > .1) lid.push(box(wpl * .97, .08, a - from, x, y, (from + a) / 2, WOOD[(i * 7 + (s > 0 ? 1 : 0)) % 4], 0, 0, -s * pitch)); from = b; } } }
    for (const e of [-1, 1]) for (let x = -X + .2; x < X; x += .4) { const hh = roofY(x) - H; lid.push(box(.37, hh + .2, .12, x, H + hh / 2, e * (Z + .06), WOOD[Math.floor(Math.abs(x) * 7) % 4], 0)); }
    this.lid = add(lid);
    shafts(scene, FRESTAS);
    // as três lâminas
    const geo = blade(); this.blades = SERRAS.map(({ x, z }, i) => { const m = new THREE.Mesh(geo, this.mat); m.position.set(x, 1.0, z); m.rotation.x = i * .7; m.layers.enable(1); scene.add(m); return m; });
    this.spin = 0;
    const dust = SERRAS.map(({ x, z }, i) => motes(scene, { n: 70, box: [1.2, 1.3, 2.4], y: .9, color: '#d0a870', size: .03, vel: [.1, -.7, .9], sway: .7, add: false, alpha: 0, seed: 30 + i, at: [x, z] }));
    this.movers.push(dt => { this.spin = damp(this.spin, this.serrasLigadas ? 1 : 0, 1.4, dt); this.blades.forEach((b, i) => { b.rotation.x += dt * this.spin * (17 + i * 2); b.position.y = 1 + (this.spin > .5 ? Math.sin(this.t * 60 + i) * .006 : 0); }); for (const u of dust) u.k.value = this.spin * .85; if (this.spin > .02) this.shadowDirty = true; });
    darkSky(scene, '#4c5256');
    const fog = []; for (let i = 0; i < 30; i++) fog.push([(R() - .5) * X * 1.8, .3 + R() * .4, (R() - .5) * Z * 1.9, 3 + R() * 4]); for (let i = 0; i < 24; i++) fog.push([(R() - .5) * 14, .8 + R() * 2.4, -Z - 1 - R() * 9, 5 + R() * 6]);
    mist(scene, fog, '#8d9296', .2);
    motes(scene, { n: 160, box: [18, 6, 26], color: '#c8bca0', size: .018, vel: [.06, -.06, .03], sway: .8, alpha: .5 });
  }
  /** liga e desliga as serras */
  serras(on) { this.serrasLigadas = !!on; }
  naLuz(p) { return this.frestas.some(f => Math.abs(p.x - f.x) <= f.hx && Math.abs(p.z - f.z) <= f.hz); }
  entered(n, instant) { this.serras(n >= 1); if (instant) this.spin = n >= 1 ? 1 : 0; }
}
