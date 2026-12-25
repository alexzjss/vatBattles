// C08, a torre do sino, na cidade do regime: alta e estreita, o sino à vista, vigas saindo dos lados para os lançadores de fio.
// Duas arenas, a mesma torre: ao pé dela (torreSino) e no campanário, junto do sino (torreSinoAlto).
//   torreSino       g.arena.ganchos: as pontas das vigas, de baixo para cima (V3), onde o fio prende
//   as duas         g.arena.tocar(força)  o sino balança e vai parando
import { THREE, mergeGeometries, Stage, LOOK, motes, sky, box, bit, cyl, ball, cone, bar, tube, turn, arch, prep, lights, V, rng, clamp, TAU, boulder, ground, rain, splashes, halo } from './comum.js';

const PEDRA = '#605e62', PEDRA2 = '#525056', CUNHA = '#726e6c', ESCURO = '#0e0d12', VIGA = '#47382f', FERRO = '#2e2d34', BRONZE = '#6a5634', TELHA = '#2e3440', CASA = '#46444c', CASA2 = '#3c3b45', LUZ = '#8a6a34';
const céu = { top: [.028, .036, .052], low: [.11, .125, .15], cloud: [.14, .155, .19], shade: [.045, .052, .075], cover: .92, speed: 1.6 };

/** o céu de chuva: nuvens fotografadas, sem as estrelas nem a Via Láctea, que o céu escuro traria */
const SEM_ESTRELAS = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); SEM_ESTRELAS.needsUpdate = true;
function tempo(scene) { const m = sky(scene, céu); m.material.uniforms.uStarsT = { value: SEM_ESTRELAS }; return m; }

/** o sino: bronze escurecido, pendurado pela coroa (o ponto 0 é o eixo). r: raio da boca */
function sino(r) {
  const h = r * 1.75, perfil = [[.02, 0], [.42, 0], [.56, -.12], [.6, -.45], [.68, -.72], [.82, -.88], [1.0, -.96], [1.02, -1.0], [.9, -1.0], [.62, -.86], [.02, -.7]].map(([x, y]) => new THREE.Vector2(x * r, y * h - .3));
  const g = [bit(new THREE.LatheGeometry(perfil, 20), BRONZE, 4, 0, 0, 0)];
  for (const [rr, y] of [[.6, -.16], [.68, -.68], [.93, -.93]]) g.push(bit(new THREE.TorusGeometry(rr * r, r * .03, 5, 28), '#57482c', 4, 0, y * h - .3, 0, 0, Math.PI / 2));
  g.push(bit(new THREE.TorusGeometry(r * .18, r * .06, 6, 14), FERRO, 4, 0, -.18, 0), cyl(r * .05, r * .05, h * .8, 0, -h * .8 - .3, 0, FERRO, 4, 6), ball(r * .13, 0, -h * .85 - .3, 0, FERRO, 4, 8));
  return g;
}
/** um sino pendurado numa trave: balança quando tocam */
function badalo(A, x, y, z, r) {
  const m = new THREE.Mesh(mergeGeometries(sino(r)), A.mat); const pivo = new THREE.Group(); pivo.add(m); pivo.position.set(x, y, z); m.layers.enable(1); A.scene.add(pivo);
  A.balanco = 0; A.movers.push(dt => { A.balanco = Math.max(0, A.balanco - dt * .16); pivo.rotation.z = Math.sin(A.t * 2.4) * (.012 + A.balanco * .5); if (A.balanco > 0) A.shadowDirty = true; });
}

/** uma viga de madeira que sai da parede em +x (lado 1) ou -x, com mão-francesa, ferragem e a argola na ponta */
function viga(lado, x0, y, z, l) {
  const g = [], x1 = x0 + lado * l;
  g.push(box(l + .5, .3, .34, x0 + lado * (l / 2 - .25), y, z, VIGA, 0), bar(V(x0, y - 1.15, z), V(x0 + lado * l * .62, y - .14, z), .1, .1, VIGA, 2, 6));
  g.push(box(.2, .36, .4, x1 - lado * .1, y, z, FERRO, 4), box(.24, .44, .44, x0 + lado * .08, y, z, FERRO, 4), bit(new THREE.TorusGeometry(.14, .03, 6, 14), '#8a8478', 4, x1, y - .3, z));
  return g;
}

/** o fuste da torre: quatro faces de pedra em andares, com frestas e cornijas, de y = 0 até h; w é o lado na base */
function fuste(R, w, h, andares) {
  const g = [], ah = h / andares;
  for (let i = 0; i < andares; i++) {
    const s = w * (1 - i * .035), y = i * ah;
    g.push(box(s, ah + .02, s, 0, y + ah / 2, 0, i % 2 ? PEDRA2 : PEDRA, 0));
    g.push(box(s + .5, .3, s + .5, 0, y + ah - .06, 0, CUNHA, 2));
    for (const e of [-1, 1]) for (const f of [-1, 1]) for (let k = 0; k < ah / .5 - 1; k++) g.push(box(k % 2 ? .62 : .42, .46, k % 2 ? .42 : .62, e * s / 2, y + .28 + k * .5, f * s / 2, CUNHA, 0));
    if (i) for (let k = 0; k < 4; k++) { const p = [box(.34, 1.5, .1, 0, y + ah * .5, s / 2 + .01, ESCURO, 2), box(.62, .16, .26, 0, y + ah * .5 - .82, s / 2 + .06, CUNHA, 2), box(.62, .2, .24, 0, y + ah * .5 + .84, s / 2 + .05, CUNHA, 2)]; g.push(...turn(p, 0, 0, k * Math.PI / 2)); }
  }
  return g;
}

/** uma casa da praça, de frente para +z: corpo, telhado de duas águas, janelas (algumas acesas) e porta */
function casa(R, w, h, d) {
  const g = [], luz = [];
  g.push(box(w, h, d, 0, h / 2, -d / 2, R() < .5 ? CASA : CASA2, 0), box(w + .3, .24, .4, 0, h, .06, CUNHA, 2), box(w + .1, .5, .12, 0, .25, .05, PEDRA2, 2));
  const len = Math.hypot(d / 2 + .3, d * .3), a = Math.atan2(d * .3, d / 2 + .3);
  for (const e of [-1, 1]) g.push(box(w + .5, .16, len, 0, h + d * .15, -d / 2 + e * (d / 4 + .12), TELHA, 2, 0, 0, e * a));
  if (R() < .7) g.push(box(.5, 1.4, .5, (R() - .5) * w * .6, h + d * .3, -d * .6, CASA2, 0));
  const nx = Math.max(2, Math.floor(w / 1.9));
  for (let i = 0; i < nx; i++) for (let y = 3.2; y < h - 1; y += 2.3) { const x = -w / 2 + (i + .5) * w / nx, on = R() < .09; (on ? luz : g).push(box(.8, 1.15, .05, x, y, .02, on ? LUZ : ESCURO, on ? 7 : 2)); g.push(box(1.04, .12, .2, x, y - .66, .08, CUNHA, 2), box(.06, 1.15, .06, x, y, .07, CASA2, 2), box(.8, .06, .06, x, y, .07, CASA2, 2)); }
  g.push(box(1.2, 2.2, .1, (R() - .5) * (w - 2), 1.1, .05, '#2c2422', 0));
  return [...g, ...luz];
}

export class TorreSino extends Stage {
  get looks() { return [LOOK([.80, .86, .98], [.40, .46, .60], [.22, .27, .40], [1.0, 1.15, 1.45], [.13, .15, .19])]; }
  get dust() { return '#6a6c74'; }
  build(scene) {
    const mat = this.begin(scene, 13); this.camR = 17; this.far = 32; const add = this.add, R = rng(229);
    this.skyM = tempo(scene);
    // o calçamento da praça
    add(new THREE.Mesh(ground(120, '#3e3d42', 2, -.02, 72), mat), false);
    { const g = []; for (let k = 0; k < 17; k++) { const r = 1.2 + k * 1.15, n = Math.round(TAU * r / 1.7); for (let i = 0; i < n; i++) { const a = (i + R() * .3) / n * TAU; g.push(box(TAU * r / n - .07, .04, 1.08, Math.sin(a) * r, -.025 + R() * .006, Math.cos(a) * r, R() < .4 ? '#4c4a50' : '#56545a', 2, a)); } }
      for (const [x, z, r] of [[-6, 3, 1.6], [5, -5, 1.2], [8, 6, 2], [-3, -9, 1.4], [2, 9, .9]]) g.push(bit(new THREE.CircleGeometry(r, 14).rotateX(-Math.PI / 2), '#343a48', 4, x, .002, z, R() * 6, 0, 0, 1, 1, .5)); add(g, false); }
    this.pingos = splashes(scene, 20); this.pingos.k.value = .45;
    // a torre, ao norte
    const Z = -18.5, W = 5.6, H = 26; this.torre = V(0, 0, Z);
    { const g = fuste(R, W, H, 5);
      // o embasamento e a porta
      g.push(box(W + 1.6, 1.0, W + 1.6, 0, .5, 0, PEDRA2, 0), box(W + 1.0, .5, W + 1.0, 0, 1.25, 0, CUNHA, 2));
      g.push(arch(2.0, 2.4, .7, 0, 0, W / 2 + .95, 0, CUNHA, 0, .5), box(2.0, 3.3, .2, 0, 1.65, W / 2 + .8, '#3a2a22', 0)); for (const y of [.7, 2.1]) g.push(box(1.9, .12, .05, 0, y, W / 2 + .93, FERRO, 4)); g.push(box(.06, 3.2, .02, 0, 1.65, W / 2 + .92, '#141010', 2));
      // o campanário aberto: quatro pilares, arcos, a trave do sino e a agulha do telhado
      const s = W * (1 - 4 * .035), y0 = H;
      g.push(box(s + .9, .4, s + .9, 0, y0 + .1, 0, CUNHA, 2));
      for (const e of [-1, 1]) for (const f of [-1, 1]) g.push(box(.85, 4.6, .85, e * (s / 2 - .4), y0 + 2.6, f * (s / 2 - .4), PEDRA, 0), box(.5, 1.5, .5, e * (s / 2 + .1), y0 + 6.2, f * (s / 2 + .1), PEDRA2, 0), cone(.42, 1.5, e * (s / 2 + .1), y0 + 6.9, f * (s / 2 + .1), TELHA, 2, 4));
      for (let k = 0; k < 4; k++) g.push(...turn([arch(s - 1.8, 2.6, .5, 0, y0 + .3, s / 2 - .4, 0, CUNHA, 0, .5)], 0, 0, k * Math.PI / 2), ...turn([box(s - 1.7, .14, .14, 0, y0 + 1.2, s / 2 - .4, FERRO, 4)], 0, 0, k * Math.PI / 2));
      g.push(box(s + .5, .9, s + .5, 0, y0 + 5.2, 0, PEDRA, 0), box(s + 1.0, .3, s + 1.0, 0, y0 + 5.75, 0, CUNHA, 2), box(s - .6, .34, .34, 0, y0 + 4.2, 0, VIGA, 0));
      g.push(bit(new THREE.ConeGeometry(s * .78, 8, 4), TELHA, 2, 0, y0 + 9.9, 0, Math.PI / 4), cyl(.09, .05, 2.6, 0, y0 + 13.6, 0, FERRO, 4, 6), ball(.26, 0, y0 + 14.2, 0, FERRO, 4, 8));
      // as vigas, alternadas, subindo a torre
      this.ganchos = [];
      for (let i = 0; i < 8; i++) { const lado = i % 2 ? 1 : -1, y = 4.6 + i * 2.75, an = Math.min(4, Math.floor(y / (H / 5))), x0 = lado * W * (1 - an * .035) / 2, l = 2.0 + (i % 3) * .45, z = (i % 3 - 1) * .7 + .5; g.push(...viga(lado, x0, y, z, l)); this.ganchos.push(V(x0 + lado * l, y - .3, Z + z)); }
      g.push(...turn(viga(1, W / 2, 11.5, 0, 2.2), 0, 0, -Math.PI / 2), ...turn(viga(1, W / 2, 19, 0, 1.8), 0, 0, -Math.PI / 2));
      add(turn(g, 0, Z)); }
    this.ganchos.sort((a, b) => a.y - b.y);
    badalo(this, 0, H + 4.15, Z, 1.65);
    { const [m, k] = halo(new THREE.PlaneGeometry(3.0, 3.6), '#4a3818', 1, THREE.DoubleSide); m.position.set(0, H + 2.5, Z - 1.7); scene.add(m); this.velaK = k; }
    // as casas em volta da praça
    { const g = []; let i = 0; for (let a = .12; a < TAU - .12;) { const w = 5 + R() * 4, r = 24 + R() * 3, da = (w + .4) / r; const am = a + da / 2; a += da; if (Math.abs(Math.atan2(Math.sin(am - Math.PI), Math.cos(am - Math.PI))) < .3) continue; g.push(...turn(casa(R, w, 5.5 + R() * 4.5, 5), Math.sin(am) * r, Math.cos(am) * r, am + Math.PI)); i++; }
      this.ring(g, 20);
      const longe = []; for (let k = 0; k < 40; k++) { const a = k / 40 * TAU + R() * .1, r = 38 + R() * 16, h = 6 + R() * 10; longe.push(box(5 + R() * 4, h, 5, Math.sin(a) * r, h / 2, Math.cos(a) * r, '#262830', 2, a), cone(3.6, 2 + R() * 3, Math.sin(a) * r, h, Math.cos(a) * r, '#1e2028', 2, 4)); } add(longe, false); }
    // lampiões apagados e dois acesos junto da porta da torre
    { const g = []; for (const [x, z, on] of [[-4.6, -14.6, 1], [4.6, -14.6, 1], [-15.5, -3, 0], [15.5, -3, 0], [-10, 12, 0], [10, 12, 0]]) g.push(cyl(.22, .14, .5, x, 0, z, FERRO, 4, 8), cyl(.07, .05, 3.4, x, .4, z, FERRO, 4, 7), cyl(.12, .26, .14, x, 3.75, z, FERRO, 4, 8), ball(.2, x, 4.1, z, on ? '#a87a34' : '#1c1c24', on ? 7 : 2, 8), cone(.3, .26, x, 4.25, z, FERRO, 4, 8)); add(g); }
    this.rainU = rain(scene, { n: 1800, alpha: .3, wind: [.22, .06], seed: 33 });
    this.movers.push(() => { const L = lights.pool[3]; L.life = L.max = 1; L.r = 9; L.pos.set(-4.4, 4, -14); L.col.setRGB(.34, .22, .08).multiplyScalar(.92 + .08 * Math.sin(this.t * 8)); });
  }
  tocar(f = 1) { this.balanco = clamp(f); }
  resetTower() { super.resetTower(); this.balanco = 0; }
}

/** metade do lado do campanário */
const M = 7;
export class TorreSinoAlto extends Stage {
  get looks() { return [LOOK([.82, .88, 1.0], [.40, .46, .62], [.22, .28, .42], [1.05, 1.2, 1.5], [.12, .14, .18])]; }
  get dust() { return '#6a6c74'; }
  clampIn(p, m = .6) { p.x = clamp(p.x, -M + m, M - m); p.z = clamp(p.z, -M + m, M - m); return p; }
  inside(p, m = .5) { return Math.abs(p.x) < M - m && Math.abs(p.z) < M - m; }
  fit(A) { const p = A.pos, w = A.vel; if (A.st === 'blown' && (p.x * w.x > 0 && Math.abs(p.x) > M - .6 || p.z * w.z > 0 && Math.abs(p.z) > M - .6)) { this.clampIn(p); A.crash?.(); } this.clampIn(p); }
  build(scene) {
    const mat = this.begin(scene, M); this.camR = 12; this.far = 26; const add = this.add, R = rng(233);
    this.skyM = tempo(scene);
    // o piso de tábuas sobre a pedra, e o alçapão da escada
    { const g = [box(M * 2 + 1.2, 1.0, M * 2 + 1.2, 0, -.56, 0, PEDRA2, 0)]; for (let x = -M + .25; x < M; x += .5) { let z = -M; while (z < M) { const l = 2.5 + R() * 3, b = Math.min(M, z + l); g.push(box(.475, .06, b - z - .03, x, -.032, (z + b) / 2, R() < .4 ? '#52433a' : '#5c4c40', 0)); z = b; } }
      g.push(box(1.7, .02, 1.7, -3.6, .006, 3.6, '#332a26', 0), bit(new THREE.TorusGeometry(.16, .03, 6, 14), FERRO, 4, -3.6, .03, 4.2, 0, Math.PI / 2)); for (const e of [-1, 1]) g.push(box(1.76, .03, .12, -3.6, .012, 3.6 + e * .6, FERRO, 4));
      add(g, false); }
    // a mureta baixa e os quatro pilares, com os arcos por cima
    { const g = []; for (let k = 0; k < 4; k++) { const p = [];
        p.push(box(M * 2 + 1.2, .3, .7, 0, .15, M + .35, CUNHA, 2)); for (let x = -M + .9; x <= M - .9; x += .72) p.push(box(.26, .6, .26, x, .6, M + .38, PEDRA, 0)); p.push(box(M * 2, .18, .46, 0, .99, M + .38, CUNHA, 2));
        p.push(box(1.3, 7.4, 1.3, M + .5, 3.7, M + .5, PEDRA, 0), box(1.6, .45, 1.6, M + .5, 7.3, M + .5, CUNHA, 2), box(1.55, .5, 1.55, M + .5, .25, M + .5, CUNHA, 2));
        // o arco de vão inteiro: aduelas de pilar a pilar
        for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; p.push(box(1.45, .55, .7, -Math.cos(a) * (M - .1), 7.3 + Math.sin(a) * 2.6, M + .5, i % 2 ? CUNHA : PEDRA2, 0, 0, Math.atan2(Math.cos(a) * 2.6, Math.sin(a) * (M - .1)))); }
        p.push(box(M * 2 + 2.4, .7, 1.0, 0, 10.4, M + .5, PEDRA, 0));
        g.push(...turn(p, 0, 0, k * Math.PI / 2)); }
      this.ring(g, 16); }
    // as traves do telhado e a do sino, bem acima de quem luta
    { const g = [box(M * 2 + 1, .55, .6, 0, 9.5, 0, VIGA, 0), box(.5, .5, M * 2 + 1, -2.6, 10.0, 0, VIGA, 0), box(.5, .5, M * 2 + 1, 2.6, 10.0, 0, VIGA, 0)];
      for (const e of [-1, 1]) g.push(bar(V(e * M, 7.4, 0), V(e * (M - 2.2), 9.4, 0), .16, .16, VIGA, 2, 6), box(.16, .66, .68, e * 1.6, 9.5, 0, FERRO, 4));
      g.push(bit(new THREE.ConeGeometry(M * 1.5, 6, 4, 1, true), TELHA, 2, 0, 13.8, 0, Math.PI / 4)); add(g, false); }
    badalo(this, 0, 9.2, 0, 2.0);
    // a corda do sino, num canto
    add([cyl(.035, .035, 8.4, 3.9, .9, -3.9, '#8a7456', 2, 6), cyl(.08, .06, .7, 3.9, 1.2, -3.9, '#6a3430', 2, 8), bar(V(3.9, 9.3, -3.9), V(1.2, 9.5, 0), .035, .035, '#8a7456', 2, 5)]);
    // o fuste da torre por baixo e a cidade lá embaixo
    { const g = turn(fuste(R, M * 2 - .6, 18, 3), 0, 0, 0, -19.2);
      for (let k = 0; k < 4; k++) g.push(...turn(viga(1, M + .3, -1.6 - k * .4, (k - 1.5) * 2, 2.6), 0, 0, k * Math.PI / 2)); add(g, false); }
    { const c = [], Y = -19; c.push(prep(new THREE.CircleGeometry(200, 48).toNonIndexed().rotateX(-Math.PI / 2).translate(0, Y, 0), '#24252c', 2));
      for (let i = 0; i < 420; i++) { const a = R() * TAU, r = 14 + Math.sqrt(R()) * 110, x = Math.sin(a) * r, z = Math.cos(a) * r, h = 4 + R() * 7, w = 4 + R() * 5, ry = Math.round(a / .4) * .4; c.push(box(w, h, w * .8, x, Y + h / 2, z, R() < .5 ? '#5c5a66' : '#4a4a58', 2, ry), bit(new THREE.ConeGeometry(w * .66, w * .4, 4), R() < .5 ? TELHA : '#262a34', 2, x, Y + h + w * .2, z, ry + Math.PI / 4));
          if (R() < .45) c.push(box(.9, 1.2, .08, x - Math.sin(a) * (w * .41 + .03), Y + h * .6, z - Math.cos(a) * (w * .41 + .03), LUZ, 7, a)); }
      add(c, false); }
    this.pingos = splashes(scene, M, .02); this.pingos.k.value = .4;
    this.rainU = rain(scene, { n: 1500, alpha: .24, wind: [.3, .1], seed: 35 });
    this.movers.push(() => { const L = lights.pool[3]; L.life = L.max = 1; L.r = 9; L.pos.set(-5, 2.6, -5); L.col.setRGB(.30, .20, .08).multiplyScalar(.9 + .1 * Math.sin(this.t * 9)); });
    // a lanterna do sineiro, num canto
    add([cyl(.16, .2, .12, -5.9, 0, -5.9, FERRO, 4, 8), cyl(.12, .12, .34, -5.9, .12, -5.9, '#a87a34', 7, 8), cone(.22, .2, -5.9, .46, -5.9, FERRO, 4, 8)]);
  }
  tocar(f = 1) { this.balanco = clamp(f); }
  resetTower() { super.resetTower(); this.balanco = 0; }
}
