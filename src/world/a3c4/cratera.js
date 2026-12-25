// C15, a cratera no topo do Monte da Sabedoria: a bacia de rocha e neve, o lago congelado, a rocha negra do meteoro rachada no
// meio dele, a espada de lâmina azul fincada e o vapor gelado. Entardecer rosado acima das nuvens. A luta é na neve firme da beira
// sul do lago, de frente para o meteoro.
//   g.arena.meteoro               onde o meteoro está (V3, no chão)
//   g.arena.espada(sim, instant)  a espada fincada aparece ou some (quando alguém a saca)
//   g.arena.ponta                 o punho da espada (V3), para quem vai sacar
//   g.arena.frio(k)               o Frio Extremo, 0 normal a 1 (mais vapor e neve)
import { THREE, mergeGeometries, Stage, LOOK, motes, floor, sky, ridge, snowfall, box, bit, cyl, ball, cone, bar, tube, boulder, mist, prep, lights, G, V, rng, clamp, TAU, espalhar, halos } from './comum.js';

const NEVE = '#bcc4e0', NEVE2 = '#a4aacc', ROCHA = '#4a424c', ROCHA2 = '#3a343e', NEGRA = '#2c2834', NEGRA2 = '#3c3648', AZUL = '#38d8ff';
export const METEORO = V(0, 0, -14.5);
const BORDA = 34;

/** a espada do meteoro: katana de punho branco com losangos azuis, guarda escura, lâmina de prata com o fio azul aceso.
 * A ponta em (0,0,0), o punho para +y. Devolve as peças */
function lamina() {
  const g = [], L = 1.5, curva = y => -.13 * Math.pow(y / L, 2);
  const faixa = (w, d, dx, c, mt, y0, y1) => { const n = 14; for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n, k = Math.min(1, ((a + b) / 2) / .28 + .2); g.push(box(w * k, b - a + .006, d, curva((a + b) / 2) + dx * k, (a + b) / 2, 0, c, mt, 0, -(curva(b) - curva(a)) / (b - a))); } };
  faixa(.085, .016, 0, '#cfd6e0', 4, 0, L); faixa(.032, .02, .048, AZUL, 7, 0, L);
  const x = curva(L); g.push(box(.07, .07, .03, x, L + .03, 0, '#d8dce6', 4), bit(new THREE.CylinderGeometry(.11, .11, .025, 16), '#26242c', 4, x - .005, L + .08, 0));
  g.push(box(.06, .42, .046, x - .012, L + .31, 0, '#dcdfe8', 5, 0, .02));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.push(bit(new THREE.OctahedronGeometry(.026), '#2a6ac0', 5, x - .012, L + .15 + i * .078, s * .025, 0, 0, 0, 1, 1.25, .3));
  g.push(box(.07, .05, .056, x - .016, L + .54, 0, '#d8dce6', 4));
  // veios azuis subindo da lâmina até a guarda
  for (const [a, b] of [[[0, L - .02], [-.025, L - .12]], [[-.025, L - .12], [.008, L - .2]], [[.008, L - .2], [-.012, L - .32]], [[-.025, L - .12], [-.03, L - .22]]]) g.push(bar(V(x + a[0], a[1], .012), V(x + b[0], b[1], .012), .006, .006, AZUL, 7, 4));
  return g;
}

export class CrateraMeteoro extends Stage {
  get looks() { return [LOOK([1.02, .86, .88], [.40, .42, .66], [.22, .22, .44], [1.35, .82, .90], [.34, .24, .36])]; }
  get dust() { return '#d0c8dc'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  build(scene) {
    const mat = this.begin(scene, 11.5); this.camR = 17; this.far = 36; const add = this.add, R = rng(367), g = [];
    this.meteoro = METEORO.clone();
    sky(scene, { top: [.10, .13, .30], low: [.86, .38, .34], cloud: [.98, .52, .44], shade: [.24, .17, .38], cover: .7, speed: .8 });
    // o piso: a neve firme onde se luta, o lago congelado em volta e a neve da bacia
    add(new THREE.Mesh(prep(floor(12.4, 0, 0, 0, 72), NEVE, 21), mat), false);
    { const u = { uTime: G.uTime, uFogCol: G.uFogCol, at: { value: new THREE.Vector2(METEORO.x, METEORO.z) } };
      const m = new THREE.Mesh(new THREE.RingGeometry(12.2, 27, 120, 1).rotateX(-Math.PI / 2).translate(0, -.012, -6), new THREE.ShaderMaterial({ uniforms: u,
        vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
        fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 uFogCol;uniform vec2 at;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec2 p=w.xz;vec3 v=normalize(cameraPosition-w);float f=pow(1.-clamp(v.y,0.,1.),3.),far=smoothstep(10.,40.,length(w-cameraPosition));
          vec3 col=mix(vec3(.040,.075,.15),vec3(.32,.22,.38),f*.85);col+=vec3(.05,.09,.14)*smoothstep(.45,.75,vn(p*.45));
          vec2 q=p*.55+vec2(vn(p*.9),vn(p*.9+7.))*.7;vec2 c=floor(q);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=c+vec2(i,j),o=n+vec2(h(n),h(n+5.3));float d=length(q-o);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}
          col+=vec3(.20,.26,.36)*smoothstep(.035,0.,d2-d1)*(1.-far);
          float r=length(p-at);col+=vec3(.02,.20,.32)*exp(-r*.34)*(.85+.15*sin(uTime*1.3));
          float neve=smoothstep(.52,.70,vn(p*.33+3.)*.7+vn(p*1.3)*.3+smoothstep(14.5,12.2,length(p))*.5+smoothstep(22.,27.,length(p-vec2(0.,-6.)))*.5);col=mix(col,vec3(.34,.34,.52),neve);
          col=mix(col,uFogCol,smoothstep(34.,110.,length(w-cameraPosition))*.8);gl_FragColor=vec4(col,1.);}` }));
      m.frustumCulled = false; scene.add(m); }
    add(new THREE.Mesh(prep(new THREE.RingGeometry(26.6, 46, 96, 3).rotateX(-Math.PI / 2).toNonIndexed().translate(0, -.004, -6), NEVE2, 21), mat), false);
    // a parede da cratera: rochedos com neve no alto, mais baixa ao sul (por onde se sobe)
    { const par = [];
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + R() * .06, sul = Math.cos(a) > .93; const d = BORDA + R() * 3, x = Math.sin(a) * d, z = Math.cos(a) * d - 6, h = sul ? 1.2 + R() : 4 + R() * 4.5 + Math.max(0, -Math.cos(a)) * 3.5;
        par.push(boulder(800 + i, x, h * .2, z, 3 + R() * 1.6, h, 3 + R() * 1.6, i % 2 ? ROCHA : ROCHA2, 24));
        par.push(boulder(830 + i, x * .985, h * .98 - .2, (z + 6) * .985 - 6, 2.0 + R(), .5 + R() * .4, 2.0 + R(), NEVE, 21));
        par.push(boulder(860 + i, Math.sin(a) * (d - 4), .1, Math.cos(a) * (d - 4) - 6, 1.6 + R() * 1.4, .9 + R(), 1.6 + R(), ROCHA2, 24)); }
      this.ring(par, 20); }
    // pedras e montes de neve na beira do ringue
    for (const [x, z] of espalhar(R, 40, 12.6, 20, 2.6, (x, z) => Math.hypot(x, z - METEORO.z) > 6.5)) { const s = .25 + R() * R() * 1.1; g.push(boulder(x * 41 | 0, x, .05, z, s, s * .65, s * .8, R() < .5 ? ROCHA : ROCHA2, 24), bit(new THREE.SphereGeometry(s * .7, 9, 5), NEVE, 21, x, s * .5, z, R() * 6, 0, 0, 1, .32, .85)); }
    this.ring(g, 18);
    // o meteoro: a rocha negra rachada ao meio, estilhaços em volta
    { const X = METEORO.x, Z = METEORO.z, m = [];
      m.push(boulder(11, X - 1.5, .7, Z, 1.7, 1.55, 1.8, NEGRA, 2, 1), boulder(12, X + 1.45, .55, Z - .15, 1.6, 1.3, 1.7, NEGRA2, 2, 1), boulder(13, X + .1, -.1, Z - .5, 2.6, .8, 2.1, NEGRA, 2, 1), boulder(14, X - 2.4, .1, Z + .9, .9, .7, .8, NEGRA2, 2), boulder(15, X + 2.6, 0, Z + 1.0, .8, .55, .9, NEGRA, 2));
      for (let i = 0; i < 22; i++) { const a = R() * TAU, d = 3 + R() * R() * 4.5, s = .1 + R() * .28; m.push(boulder(900 + i, X + Math.sin(a) * d, s * .3, Z + Math.cos(a) * d, s, s * (.6 + R()), s, i % 2 ? NEGRA : NEGRA2, 2)); }
      // as rachaduras acesas, correndo pela rocha e pelo gelo
      const veio = (pts, r) => m.push(tube(pts.map(p => V(X + p[0], p[1], Z + p[2])), t => r * .55 * (1 - t * .7), AZUL, 7, 24, 4));
      veio([[.0, .72, 1.45], [-.22, 1.1, 1.2], [.1, 1.45, .85], [-.12, 1.8, .2]], .05); veio([[.0, .72, 1.45], [.35, .5, 1.75], [.2, .15, 2.1]], .045); veio([[-1.5, 2.15, .5], [-1.9, 1.6, 1.3], [-1.6, .9, 1.75]], .03); veio([[1.2, 1.75, .6], [1.9, 1.2, 1.2], [1.7, .6, 1.6]], .028);
      for (const [a, l] of [[.3, 4.6], [-.8, 3.8], [1.5, 5.2], [-1.9, 4.2], [2.7, 4], [-2.8, 3.6]]) { const pts = []; for (let k = 0; k <= 5; k++) { const d = 1.9 + l * k / 5; pts.push([Math.sin(a + (R() - .5) * .22) * d, .008, Math.cos(a + (R() - .5) * .22) * d]); } veio(pts, .04); }
      add(m); }
    // a espada fincada no alto da fenda
    { const e = this.espadaM = new THREE.Group(), m = new THREE.Mesh(mergeGeometries(lamina()), mat); m.layers.enable(1); e.add(m); e.position.set(METEORO.x - .05, 1.3, METEORO.z + .35); e.rotation.set(.16, -.25, -.12); e.scale.setScalar(1.6); scene.add(e);
      e.updateMatrixWorld(); this.ponta = e.localToWorld(V(-.14, 1.85, 0)); this.clarao = halos(scene, [[METEORO.x, 2.1, METEORO.z + .5, 1.5], [METEORO.x, .8, METEORO.z + 1.5, 1.7]], [.02, .12, .18]); }
    // os picos lá fora e a borda do mundo
    add(new THREE.Mesh(mergeGeometries([ridge({ r: 72, w: 30, base: -4, h: 24, seed: 53, color: y => y > .5 ? '#b890a8' : '#4a3a62' }), ridge({ r: 118, w: 46, base: -4, h: 40, seed: 91, color: y => y > .45 ? '#d0a0ac' : '#6a5078' })]), mat), false);
    // o vapor gelado em volta do meteoro e a névoa rasteira do lago
    { const v = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, d = .8 + R() * 3.6; v.push([METEORO.x + Math.sin(a) * d, .2 + R() * .9, METEORO.z + Math.cos(a) * d, 1.6 + R() * 2.6]); } this.vapor = mist(scene, v, '#a8d8f0', .2);
      const n = []; for (const [x, z] of espalhar(R, 40, 15, 32, 3.4)) n.push([x, .25 + R() * .4, z, 5 + R() * 6]); this.nevoa = mist(scene, n, '#c0a8c4', .13); }
    this.sobe = motes(scene, { n: 70, box: [5, 6, 5], color: '#80d8ff', size: .04, vel: [0, .45, 0], sway: .5, alpha: .65, at: [METEORO.x, METEORO.z], seed: 19 });
    snowfall(scene, { n: 280, wind: 1.6, size: .035, color: '#f0e4f0', alpha: .55 });
    this.gelo_ = snowfall(scene, { n: 900, wind: 5.5, size: .05, color: '#e8ecf8', alpha: 0 });
    this.frio_ = 0; this.frioTo = 0;
    this.movers.push(dt => { this.frio_ += (this.frioTo - this.frio_) * Math.min(1, dt * 1.2); const f = this.frio_; G.uFog.value.set(20 - f * 10, 105 - f * 60, .9 + f * .07); this.gelo_.k.value = f * .8; this.vapor.k.value = .2 + f * .2; this.nevoa.k.value = .13 + f * .25;
      const p = .88 + .12 * Math.sin(this.t * 1.3); this.clarao.k.value = p; const L = lights.pool[3]; L.life = L.max = 1; L.r = 9; L.pos.set(METEORO.x, 2.2, METEORO.z + 1.8); L.col.setRGB(.05, .34, .55).multiplyScalar(p); });
  }
  espada(sim = true) { this.espadaM.visible = sim; this.clarao.n.value = sim ? 2 : 0; this.shadowDirty = true; }
  frio(k) { this.frioTo = clamp(k); }
  resetTower() { super.resetTower(); this.espada(true); this.frio(0); this.frio_ = 0; }
}
