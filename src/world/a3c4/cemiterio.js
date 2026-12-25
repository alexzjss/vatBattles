// C13, o cemitério: névoa fechada, o portão sob um arco de pedra solta (ao sul), a alameda de estátuas, túmulos tortos, árvores
// secas e, ao norte, o caixão meio caído cercado por dezesseis velas, de onde Maximillian Snape sai.
//   g.arena.caixao               onde o caixão está (V3, no chão)
//   g.arena.tampa(sim, instant)  a tampa desliza para o lado (o interior fica vazio e escuro)
//   g.arena.velas(n)             quantas das 16 velas estão acesas (a ordem é a do anel)
//   g.arena.portao(sim, instant) as duas folhas do portão abrem (sim) ou fecham
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, sky, ridge, deadTree, box, bit, cyl, ball, cone, bar, tube, turn, arch, boulder, mist, prep, lights, G, V, rng, clamp, lerp, smooth, TAU, chamas, halos, espalhar } from './comum.js';

const PEDRA = '#6a6c70', PEDRA2 = '#595b61', MUSGO = '#46523e', TERRA = '#59564a', LAJE = '#55575c', FERRO = '#24252b', MADEIRA = '#66482f', MADEIRA2 = '#4a3424', CERA = '#c8c0a4';
/** o caixão e o raio em volta dele em que ninguém entra */
export const CAIXAO = V(0, 0, -9.6), RODA = 2.35;

/** um túmulo: 0 lápide redonda, 1 cruz, 2 lápide em ponta, 3 laje deitada com cabeceira, 4 obelisco. inclina com R */
function tumulo(R, x, z, tipo, ry) {
  const g = [], h = .8 + R() * .6, c = R() < .5 ? PEDRA : PEDRA2;
  if (tipo === 0) { const s = new THREE.Shape(); s.moveTo(-.36, 0); s.lineTo(-.36, h); s.absarc(0, h, .36, Math.PI, 0, true); s.lineTo(.36, 0); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: false, curveSegments: 8 }).toNonIndexed().translate(0, 0, -.08); e.computeVertexNormals(); g.push(prep(e, c, 2), box(.46, .06, .02, 0, h - .1, .09, PEDRA2, 2), box(.34, .05, .02, 0, h - .28, .09, PEDRA2, 2)); }
  else if (tipo === 1) g.push(box(.2, h + .5, .16, 0, (h + .5) / 2, 0, c, 2), box(.72, .18, .16, 0, h + .12, 0, c, 2), box(.5, .2, .4, 0, .1, 0, PEDRA2, 2));
  else if (tipo === 2) { g.push(box(.62, h, .15, 0, h / 2, 0, c, 2), bit(new THREE.CylinderGeometry(.36, .36, .15, 3), c, 2, 0, h + .17, 0, 0, Math.PI / 2, 0)); }
  else if (tipo === 3) g.push(box(.9, .22, 1.9, 0, .1, 1.0, c, 2), box(.72, .1, 1.7, 0, .25, 1.0, PEDRA2, 2), box(.66, h * .9, .16, 0, h * .45, 0, c, 2));
  else g.push(box(.62, .3, .62, 0, .15, 0, PEDRA2, 2), bit(new THREE.CylinderGeometry(.14, .24, h + 1.1, 4), c, 2, 0, .3 + (h + 1.1) / 2, 0, Math.PI / 4), cone(.2, .3, 0, h + 1.4, 0, c, 2, 4).rotateY(Math.PI / 4));
  if (R() < .6) g.push(bit(new THREE.SphereGeometry(.2 + R() * .2, 7, 4), MUSGO, 2, (R() - .5) * .5, .03, .12, R() * 6, 0, 0, 1, .35, 1));
  const M = new THREE.Matrix4().compose(V(x, -.04, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * .2, ry + (R() - .5) * .3, (R() - .5) * .16)), V(1, 1, 1));
  for (const q of g) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); } return g;
}

/** uma estátua de manto sobre pedestal alto, a cabeça baixa; vira-se para ry */
function estatua(x, z, ry) {
  const g = [box(1.1, .25, 1.1, 0, .12, 0, PEDRA2, 0), box(.82, 1.2, .82, 0, .84, 0, PEDRA, 0), box(1.02, .18, 1.02, 0, 1.52, 0, PEDRA2, 2)];
  g.push(cyl(.40, .22, 1.15, 0, 1.6, 0, '#70727a', 2, 9), ball(.27, 0, 2.66, 0, '#70727a', 2, 10, 1.1, 1, .8), ball(.17, 0, 2.98, .08, '#70727a', 2, 9), ball(.2, 0, 3.03, .02, PEDRA2, 2, 9, 1, .9, 1));
  for (const e of [-1, 1]) g.push(bar(V(e * .26, 2.72, 0), V(e * .3, 2.3, .14), .09, .07, '#70727a', 2, 7), bar(V(e * .3, 2.3, .14), V(e * .04, 2.42, .3), .07, .05, '#70727a', 2, 7));
  return turn(g, x, z, ry);
}

/** a grade de ferro entre dois pontos, com mourões */
function grade(a, b) {
  const g = [], d = b.clone().sub(a), l = d.length(), n = Math.round(l / .34), ry = Math.atan2(-d.z, d.x), m = a.clone().add(b).multiplyScalar(.5);
  for (const y of [.3, 1.35]) g.push(box(l, .06, .06, m.x, y, m.z, FERRO, 4, ry));
  for (let i = 0; i <= n; i++) { const p = a.clone().addScaledVector(d, i / n); g.push(cyl(.022, .022, 1.55, p.x, 0, p.z, FERRO, 4, 5), cone(.045, .14, p.x, 1.55, p.z, FERRO, 4, 4)); }
  g.push(box(.3, 1.9, .3, a.x, .95, a.z, PEDRA2, 0), ball(.18, a.x, 2.02, a.z, PEDRA, 2, 8));
  return g;
}

export class Cemiterio extends Stage {
  get looks() { return [LOOK([.90, .93, 1.02], [.42, .45, .55], [.23, .25, .34], [.86, .98, 1.28], [.15, .165, .20])]; }
  get dust() { return '#7a808c'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m && Math.hypot(p.x - CAIXAO.x, p.z - CAIXAO.z) > RODA + m * .5; }
  clampIn(p, m = .3) { const dx = p.x - CAIXAO.x, dz = p.z - CAIXAO.z, d = Math.hypot(dx, dz), r = RODA + m; if (d < r) { p.x = CAIXAO.x + (d ? dx / d : 0) * r; p.z = CAIXAO.z + (d ? dz / d : 1) * r; } return p; }
  fit(A) { this.clampIn(A.pos); }
  build(scene) {
    const mat = this.begin(scene, 12.5); this.camR = 17; this.far = 30; const add = this.add, R = rng(131), g = [];
    this.caixao = CAIXAO.clone();
    sky(scene, { top: [.055, .065, .09], low: [.21, .23, .28], cloud: [.31, .33, .39], shade: [.10, .11, .15], cover: .8, speed: .5, moon: { dir: [-.35, .34, -.87], size: .045, col: [.82, .86, .92], halo: [.14, .17, .24] } });
    // o chão: terra batida e úmida, e a alameda de lajes do portão até o caixão
    add(new THREE.Mesh(prep(floor(70, 0, 9, -.03, 72), TERRA, 9), mat), false);
    { const l = []; for (let j = 0; j < 30; j++) { const z = 13.6 - j * .72; if (z < CAIXAO.z + 2.6) break; let x = -2.1 + (j % 2) * .25; while (x < 2.0) { const w = .7 + R() * .5, b = Math.min(2.1, x + w); l.push(box(b - x - .07, .05, .66, (x + b) / 2 + (R() - .5) * .04, -.03 + R() * .006, z, R() < .35 ? '#4a4c52' : LAJE, 2, (R() - .5) * .02)); x = b; } }
      // poças rasas, que guardam a cor do céu
      for (const [x, z, r] of [[-4.2, 4, 1.3], [3.4, -2.4, .9], [1.2, 8.6, .7], [6.8, 5.5, 1.1]]) l.push(bit(new THREE.CircleGeometry(r, 16).rotateX(-Math.PI / 2), '#33363c', 4, x, .001, z, R() * 6, 0, 0, 1, 1, .55));
      add(l, false); }
    // túmulos: duas rodas em volta do ringue, deixando a alameda e o caixão livres
    { const livre = (x, z) => !(Math.abs(x) < 3 && z > 0) && Math.hypot(x - CAIXAO.x, z - CAIXAO.z) > 3.6;
      for (const [x, z] of espalhar(R, 120, 13.4, 24, 1.9, livre)) g.push(...tumulo(R, x, z, R() < .34 ? 0 : (R() * 5 | 0), Math.abs(x) > 3 ? (x > 0 ? -Math.PI / 2 : Math.PI / 2) : 0));
      // pedras soltas e tufos de mato
      for (const [x, z] of espalhar(R, 120, 10.5, 22, 1.2)) g.push(boulder(x * 100 | 0, x, .02, z, .08 + R() * .14, .07, .1 + R() * .12, PEDRA2));
      for (const [x, z] of espalhar(R, 150, 11, 26, .9)) for (let k = 0; k < 5; k++) g.push(cone(.028, .18 + R() * .26, x + (R() - .5) * .3, -.02, z + (R() - .5) * .3, k % 2 ? MUSGO : '#565446', 9, 3)); }
    this.ring(g, 20);
    { const m = [];
      for (const [x, z] of espalhar(R, 190, 3, 12.6, 1.0, (x, z) => Math.abs(x) > 2.4 && Math.hypot(x - CAIXAO.x, z - CAIXAO.z) > 2.8)) for (let k = 0; k < 4; k++) m.push(cone(.018, .05 + R() * .07, x + (R() - .5) * .25, -.035, z + (R() - .5) * .25, k % 2 ? '#5e6048' : '#6a6450', 9, 3));
      for (const [x, z] of espalhar(R, 240, 2.4, 20, .6, (x, z) => Math.abs(x) > 2.2)) m.push(bit(new THREE.CircleGeometry(.05 + R() * .05, 5).rotateX(-Math.PI / 2), R() < .5 ? '#5a4a38' : '#4a4434', 9, x, -.02 + R() * .006, z, R() * 6));
      add(m, false); }
    // as árvores secas, por trás dos túmulos
    { const t = []; for (const [x, z] of espalhar(R, 38, 17, 33, 4.2, (x, z) => !(Math.abs(x) < 4 && z > 0) && !(Math.abs(x) < 3 && z < 0))) t.push(...deadTree(x, z, 6 + R() * 5, R, { c: '#2c2826', lean: .3, depth: 4 })); this.ring(t, 14); }
    // a alameda de estátuas
    this.ring([...estatua(-13.4, 5.5, Math.PI / 2), ...estatua(13.4, 5.5, -Math.PI / 2), ...estatua(-13.4, -4.5, Math.PI / 2), ...estatua(13.4, -4.5, -Math.PI / 2), ...estatua(-6.5, -15.5, .35), ...estatua(6.5, -15.5, -.35)], 18);
    // o muro baixo com grade de ferro, e o arco de pedra solta com o portão, ao sul
    { const f = [], Z = 15, L = 26; f.push(...grade(V(-L, 0, Z), V(-14, 0, Z)), ...grade(V(-14, 0, Z), V(-2.9, 0, Z)), ...grade(V(2.9, 0, Z), V(14, 0, Z)), ...grade(V(14, 0, Z), V(L, 0, Z)));
      for (const s of [-1, 1]) f.push(...grade(V(s * L, 0, Z), V(s * L, 0, -2)), ...grade(V(s * L, 0, -2), V(s * L, 0, -22)));
      f.push(...grade(V(-L, 0, -22), V(-9, 0, -22)), ...grade(V(9, 0, -22), V(L, 0, -22)), ...grade(V(-9, 0, -22), V(9, 0, -22)));
      // o arco: pedras roliças empilhadas, pé a pé e em meia-volta
      const pedra = (x, y, s, i) => boulder(900 + i, x, y, Z + (R() - .5) * .3, s, s * .8, s * .85, ['#62656c', '#53565d', '#6e6c6a', '#494c54'][i % 4]);
      let i = 0; for (const s of [-1, 1]) for (let y = .2; y < 3.3; y += .34) for (let k = 0; k < 4; k++) f.push(pedra(s * (2.25 + k * .34 + (R() - .5) * .14), y + (R() - .5) * .1, .2 + R() * .08, i++));
      for (let a = 0; a <= 1.001; a += 1 / 24) for (let k = 0; k < 4; k++) { const t = a * Math.PI, r = 2.25 + k * .33; f.push(pedra(-Math.cos(t) * r + (R() - .5) * .12, 3.3 + Math.sin(t) * r * .82 + (R() - .5) * .1, .2 + R() * .08, i++)); }
      this.ring(f, 22); }
    this.folhas = [-1, 1].map(e => { const f = [], w = 2.05, cx = -e * w / 2; for (let k = 0; k <= 8; k++) { const x = cx - w / 2 + k * w / 8, h = 2.5 + Math.sin((e < 0 ? k / 8 : 1 - k / 8) * Math.PI / 2) * .9; f.push(cyl(.028, .028, h, x, .08, 0, FERRO, 4, 6), cone(.06, .18, x, h + .08, 0, FERRO, 4, 4)); }
      for (const y of [.3, 1.2, 2.4]) f.push(box(w, .09, .07, cx, y, 0, FERRO, 4)); f.push(bit(new THREE.TorusGeometry(.26, .025, 5, 18), FERRO, 4, cx, 1.8, 0));
      const m = new THREE.Mesh(mergeGeometries(f), mat); m.position.set(e * 2.1, 0, 15); m.layers.enable(1); scene.add(m); return { m, e }; });
    // o caixão meio caído: o pé apoiado no degrau quebrado, a cabeça na terra, tombado de lado
    { const forma = new THREE.Shape([[-.3, -1.15], [.3, -1.15], [.55, .42], [.33, 1.15], [-.33, 1.15], [-.55, .42]].map(([x, y]) => new THREE.Vector2(x, y)));
      const casca = (d, k, c, mt) => { const e = new THREE.ExtrudeGeometry(forma, { depth: d, bevelEnabled: false }).rotateX(-Math.PI / 2).scale(k, 1, k).toNonIndexed(); e.computeVertexNormals(); return prep(e, c, mt); };
      const corpo = [casca(.08, 1, MADEIRA, 0)]; // o fundo
      const pts = forma.getPoints(); for (let i = 0; i < 6; i++) { const a = pts[i], b = pts[(i + 1) % 6], dx = b.x - a.x, dz = -(b.y - a.y), l = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx); corpo.push(box(l + .03, .46, .07, (a.x + b.x) / 2, .3, -(a.y + b.y) / 2, i % 2 ? MADEIRA : MADEIRA2, 0, ry)); corpo.push(box(l + .05, .06, .1, (a.x + b.x) / 2, .52, -(a.y + b.y) / 2, FERRO, 4, ry)); }
      corpo.push(casca(.02, .9, '#141012', 2).translate(0, .085, 0)); for (const s of [-1, 1]) for (const z of [-.5, .5]) corpo.push(bit(new THREE.TorusGeometry(.09, .018, 5, 12), '#5a5248', 4, s * .52, .3, z, Math.PI / 2));
      const tampa = [casca(.11, 1.06, MADEIRA, 0), casca(.06, .82, MADEIRA2, 0).translate(0, .11, 0), box(.09, .04, 1.3, 0, .185, -.05, '#77695a', 4), box(.55, .04, .09, 0, .186, -.45, '#77695a', 4)];
      const base = this.cx = new THREE.Group(); base.position.set(CAIXAO.x, .42, CAIXAO.z); base.rotation.set(.22, .12, .13, 'YXZ'); base.scale.setScalar(1.1);
      const mk = l => { const m = new THREE.Mesh(mergeGeometries(l), mat); m.layers.enable(1); return m; };
      base.add(mk(corpo)); this.tampaM = mk(tampa); this.tampaM.position.y = .55; base.add(this.tampaM); scene.add(base);
      // o degrau quebrado e a terra revirada
      const p = [box(1.7, .34, .9, CAIXAO.x - .1, .12, CAIXAO.z - 1.05, PEDRA2, 0, .12), box(.9, .22, .7, CAIXAO.x + .9, .05, CAIXAO.z - .9, PEDRA, 2, -.5)];
      for (let i = 0; i < 26; i++) { const a = R() * TAU, d = .5 + R() * .9; p.push(boulder(600 + i, CAIXAO.x + Math.sin(a) * d * .8, .02, CAIXAO.z + Math.cos(a) * d * 1.3, .1 + R() * .16, .09 + R() * .08, .1 + R() * .16, i % 3 ? '#62584a' : '#6e6452', 9)); }
      add(p); }
    // as dezesseis velas em roda
    { const v = [], at = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = CAIXAO.x + Math.sin(a) * 2.0, z = CAIXAO.z + Math.cos(a) * 2.0, h = .22 + (i * 7 % 5) * .055;
        v.push(cyl(.062, .054, h, x, 0, z, CERA, 2, 8), cyl(.11, .085, .025, x, 0, z, '#8e8a78', 2, 9), cyl(.006, .006, .04, x, h, z, '#1a1410', 2, 4), bar(V(x + .055, h, z), V(x + .062, h * .45, z), .016, .008, CERA, 2, 4));
        at.push([x, h + .03, z, .17]); }
      add(v); this.fogos = chamas(scene, at); this.luzes = halos(scene, at.map(([x, y, z]) => [x, y + .07, z, .42]), [.20, .11, .035]); }
    // um anel de luz quente no chão, debaixo das velas
    { const u = { k: { value: 1 } }, m = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){float r=length(v)*7.2;gl_FragColor=vec4(vec3(.040,.022,.008)*k*exp(-(r-1.9)*(r-1.9)*1.6),1.);}' }));
      m.position.set(CAIXAO.x, .012, CAIXAO.z); m.renderOrder = 2; scene.add(m); this.chao = u.k; }
    // o fundo: serras baixas e a névoa
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 66, w: 24, base: -2, h: 13, seed: 71, color: () => '#262a32' }), ridge({ r: 94, w: 30, base: -2, h: 24, seed: 29, color: () => '#383d48' })]), mat), false);
    { const n = []; for (const [x, z] of espalhar(R, 70, 13, 36, 3)) n.push([x, .5 + R() * 1.1, z, 6 + R() * 8]); mist(scene, n, '#90949e', .17); const b = []; for (const [x, z] of espalhar(R, 26, 5, 14, 3)) b.push([x, .12, z, 4 + R() * 3]); mist(scene, b, '#90949e', .11); }
    motes(scene, { n: 90, box: [28, 6, 28], color: '#aab4cc', size: .025, vel: [.18, .02, .05], sway: .6, alpha: .35 });
    this.aberta = 0; this.abertaTo = 0; this.portaoK = 1; this.portaoTo = 1; this.acesas = 16;
    this.movers.push(dt => this.viver(dt));
  }
  viver(dt) {
    G.uFog.value.set(12, 58, .93);
    const anda = (k, to, s) => clamp(k + Math.sign(to - k) * Math.min(Math.abs(to - k), dt / s));
    const a = anda(this.aberta, this.abertaTo, 1.4), p = anda(this.portaoK, this.portaoTo, 2.4); if (a !== this.aberta || p !== this.portaoK) this.shadowDirty = true; this.aberta = a; this.portaoK = p;
    const k = smooth(0, 1, a); this.tampaM.position.set(k * .82, .55 - k * .3, k * .12); this.tampaM.rotation.set(0, k * .24, -k * .9);
    for (const { m, e } of this.folhas) m.rotation.y = -e * smooth(0, 1, p) * 1.25;
    const n = this.acesas; this.fogos.n.value = this.luzes.n.value = n; this.chao.value = n / 16;
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 8; L.pos.set(CAIXAO.x, 1.1, CAIXAO.z + .4); L.col.setRGB(.24, .14, .05).multiplyScalar(n / 16 * (.92 + .08 * Math.sin(this.t * 9) * Math.sin(this.t * 4.3)));
  }
  tampa(sim = true, instant) { this.abertaTo = +sim; if (instant) this.aberta = +sim; this.shadowDirty = true; }
  portao(sim = true, instant) { this.portaoTo = +sim; if (instant) this.portaoK = +sim; this.shadowDirty = true; }
  velas(n = 16) { this.acesas = clamp(n, 0, 16); }
  resetTower() { super.resetTower(); this.tampa(false, true); this.portao(true, true); this.velas(16); }
}
