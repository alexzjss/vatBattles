// C17, a torre do olho: a gruta desabou e do meio da ilha, no Lago Sentinela, subiu um pilar de pedregulhos empilhados e
// torcidos. No alto paira um olho de energia azul, deitado, de pupila redonda, entre anéis que giram. É um olho que vigia:
// a pupila procura quem está na ilha. Nada de torre lavrada, pontas em meia-lua ou olho de fogo.
//   g.arena.olho                onde fica o olho: V3
//   g.arena.abrir(k, instant)   quanto o olho está aberto: 0 só a fenda, 1 aberto (o normal)
//   g.arena.olhar(v | null)     o ponto que a pupila procura; null volta a seguir a câmera
import { THREE, mergeGeometries, G, LIT_ADD, NOISE, Stage, LOOK, motes, sky, box, bit, ground, prep, lights, boulder, chain, ponta, halo, V, rng, clamp, smooth, TAU } from './comum.js';

const ROCHA = '#59616c', ROCHA2 = '#474e59', PILAR = '#646d7a', PISO = '#4d535c', MARGEM = '#20262e';
const R0 = 14, OLHO = V(0, 23, -40);

/** o olho: um plano de frente para quem olha, pintado em coordenadas de -1 a 1 */
function desenho(u) {
  return new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthWrite: false, ...LIT_ADD, uniforms: u,
    vertexShader: 'varying vec2 v;void main(){v=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*vec2(11.,7.);gl_Position=projectionMatrix*c;}',
    fragmentShader: `varying vec2 v;uniform float uTime,aberto;uniform vec2 mira;${NOISE}
    void main(){vec2 p=v;float n=fbm(p*5.+vec2(uTime*.4,-uTime*.25)),r=length(p);
      // as pálpebras: a amêndoa que se abre
      float alt=.10+.46*aberto;float lid=alt*(1.-pow(abs(p.x)/.82,2.));float d=lid-abs(p.y+(n-.5)*.05);
      float dentro=smoothstep(-.015,.03,d)*step(abs(p.x),.82),borda=exp(-abs(d)*38.)*step(abs(p.x),.86);
      // a íris redonda, em anéis, e a pupila que procura
      vec2 q=p-mira*vec2(.22,.10)*aberto;float ri=length(q),an=atan(q.y,q.x);
      float fios=vn(vec2(an*9.+uTime*.3,ri*7.-uTime*.9)),iris=(1.-smoothstep(.36,.42,ri))*smoothstep(.18,.23,ri);
      float aneis=exp(-abs(ri-.40)*60.)+exp(-abs(ri-.25)*80.)*.6;
      float pup=1.-smoothstep(.17,.20,ri);
      vec3 col=vec3(.04,.12,.22)*dentro+vec3(.04,.24,.44)*iris*(.3+fios)*dentro+vec3(.30,.56,.72)*(aneis*dentro+borda*(.55+n*.6));
      col*=1.-pup*dentro*.99;col+=vec3(.6,.75,.9)*exp(-length(q-vec2(.05,.055))*45.)*dentro*aberto;
      // os fiapos de energia que escapam das quinas e o clarão em volta
      float fio=smoothstep(.55,.8,vn(vec2(p.x*7.-sign(p.x)*uTime*2.,p.y*22.+n*4.)))*exp(-abs(p.y)*9.)*smoothstep(.72,.9,abs(p.x))*(1.-smoothstep(.85,1.,abs(p.x)));
      col+=vec3(.25,.6,.9)*fio+vec3(.03,.10,.18)*exp(-r*r*3.5);
      gl_FragColor=vec4(col*(1.-smoothstep(.85,1.,r)),1.);}` });
}

export class TorreOlho extends Stage {
  get looks() { return [LOOK([.70, .80, .98], [.30, .36, .54], [.16, .19, .34], [.55, 1.05, 1.45], [.11, .15, .21])]; }
  get dust() { return '#8a94a4'; }
  build(scene) {
    const mat = this.begin(scene, R0); this.camR = 16; this.far = 30; const add = this.add, R = rng(431);
    sky(scene, { top: [.055, .072, .115], low: [.075, .11, .165], cloud: [.095, .125, .18], shade: [.022, .030, .052], cover: .7, speed: 2.4, stars: 0 });
    // o chão da ilha: rocha rachada, escura
    add(new THREE.Mesh(ground(R0 + 4, PISO, 2, -.01, 64), mat), false);
    { const g = [];
      for (let i = 0; i < 70; i++) { const a = R() * TAU, d = Math.sqrt(R()) * (R0 + 2), r = .7 + R() * 1.9; g.push(bit(new THREE.CircleGeometry(r, 5 + (R() * 3 | 0)).rotateX(-Math.PI / 2), R() < .5 ? '#535a63' : '#484e57', 2, Math.sin(a) * d, -.006 + i * 6e-5, Math.cos(a) * d, R() * 6, 0, 0, 1, 1, .5 + R() * .4)); }
      for (let i = 0; i < 26; i++) { let x = (R() - .5) * 24, z = (R() - .5) * 24, a = R() * TAU; for (let k = 0; k < 5; k++) { a += (R() - .5) * 1.3; const l = .35 + R() * .9; g.push(box(.01 + (4 - k) * .008, .004, l, x + Math.sin(a) * l / 2, .001, z + Math.cos(a) * l / 2, '#161a21', 2, a)); x += Math.sin(a) * l; z += Math.cos(a) * l; } }
      add(g, false); }
    // os destroços da gruta: blocos e pontas tombados na beira, e os três tronos partidos ao sul
    { const g = [];
      for (let i = 0; i < 74; i++) { const a = i / 74 * TAU + R() * .07, d = R0 + 2.4 + R() * 2.6, t = .5 + R() * R() * 1.7; g.push(boulder(4300 + i, Math.sin(a) * d, t * .25, Math.cos(a) * d, t, t * (.5 + R() * .5), t * (.7 + R() * .5), R() < .5 ? ROCHA : ROCHA2, 24)); if (i % 5 === 2) g.push(ponta(R, Math.sin(a) * (d + 1), -.3, Math.cos(a) * (d + 1), .6 + R() * .6, 2 + R() * 3.4, ROCHA2, (R() - .5) * .9, (R() - .5) * .9)); }
      for (const [a, deit] of [[-.55, 1.25], [.1, .45], [.7, -1.1]]) { const x = Math.sin(a) * (R0 + 1.6), z = Math.cos(a) * (R0 + 1.6); g.push(box(1.7, .8, 1.3, x, .4, z, '#3a3c46', 0, a, .12), box(1.9, 3.4, .34, x + .3, 1.2 - Math.abs(deit) * .3, z + .7, '#3a3c46', 0, a, deit)); }
      this.ring(g, 18); }
    // a margem que desce até a água
    add(new THREE.Mesh(prep(new THREE.CylinderGeometry(R0 + 4, R0 + 9, 3.2, 48, 1, true).toNonIndexed().translate(0, -1.62, 0), ROCHA2, 24), mat), false);
    { const g = []; for (let i = 0; i < 60; i++) { const a = R() * TAU, d = R0 + 5 + R() * 3.5; g.push(boulder(4400 + i, Math.sin(a) * d, -1.6 - R(), Math.cos(a) * d, 1 + R(), .8 + R(), 1 + R(), MARGEM, 24)); } add(g, false); }
    this.agua(scene);
    // as montanhas do outro lado do lago
    { const g = []; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + R() * .06, d = 82 + R() * 14, h = 9 + R() * R() * 20; g.push(ponta(R, Math.sin(a) * d, -5, Math.cos(a) * d, 8 + R() * 8, h, '#2a3242', 0, 0, 25)); } add(g, false); }
    // o pilar: pedregulhos empilhados, cada andar um pouco torcido, afinando e voltando a abrir
    { const g = [], X = OLHO.x, Z = OLHO.z, H = 17;
      for (let j = 0; j < 17; j++) { const t = j / 16, y = -2 + t * H, r = 5.6 - 3.6 * smooth(0, .75, t) + 1.2 * smooth(.82, 1, t), tor = j * .55, cx = X + Math.sin(j * .8) * .7, cz = Z + Math.cos(j * 1.1) * .5;
        g.push(boulder(4500 + j, cx, y, cz, r, 1.25, r * .92, j % 3 ? PILAR : ROCHA2, 24));
        const n = t < .5 ? 4 : 3; for (let i = 0; i < n; i++) { const a = tor + i / n * TAU; g.push(boulder(4600 + j * 5 + i, cx + Math.sin(a) * r * .86, y + (R() - .5), cz + Math.cos(a) * r * .86, r * .42, .8 + R() * .7, r * .42, R() < .5 ? PILAR : ROCHA, 24)); } }
      // o topo aberto em cinco dedos de rocha, baixos e desiguais, que não encostam no olho
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .5; g.push(ponta(R, X + Math.sin(a) * 2.2, H - 3, Z + Math.cos(a) * 2.2, .85 + R() * .4, 3.4 + R() * 1.8, PILAR, Math.cos(a) * .34, -Math.sin(a) * .34)); }
      // raízes de rocha que o prendem à ilha
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, d = 6.5 + R() * 2; g.push(ponta(R, X + Math.sin(a) * d, -2.4, Z + Math.cos(a) * d, 1.4 + R(), 4 + R() * 5, ROCHA, -Math.cos(a) * .4, Math.sin(a) * .4)); }
      add(g, false); }
    // pedras soltas que orbitam o alto do pilar
    this.soltas = Array.from({ length: 14 }, (_, i) => { const t = .25 + R() * .55, m = new THREE.Mesh(boulder(4700 + i, 0, 0, 0, t, t * .7, t, ROCHA, 24), mat); scene.add(m); return { m, a: i / 14 * TAU, r: 5 + R() * 5, y: 13 + R() * 11, v: .04 + R() * .05 }; });
    // o olho e os anéis
    this.olho = OLHO.clone();
    { const u = this.u = { uTime: G.uTime, aberto: { value: 1 }, mira: { value: new THREE.Vector2() } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), desenho(u));
      m.position.copy(OLHO); m.renderOrder = 6; m.frustumCulled = false; scene.add(m); }
    this.aneis = [[10.4, .10, 1.25, .35], [12.2, .06, -.9, -.5]].map(([r, e, rx, ry]) => { const [m, k] = halo(new THREE.TorusGeometry(r, e, 5, 90), '#123c5c', 1); m.position.copy(OLHO); m.rotation.set(rx, ry, 0); scene.add(m); return m; });
    scene.add(this.feixe(V(OLHO.x, 15.5, OLHO.z), OLHO));
    // chuva fina de centelhas azuis e névoa baixa sobre a água
    motes(scene, { n: 260, box: [44, 26, 44], color: '#7ec8ee', size: .05, vel: [0, .5, 0], sway: .8, alpha: .45, seed: 51 });
    motes(scene, { n: 200, box: [34, 9, 34], color: '#b8c4d4', size: .03, vel: [.5, -.05, .1], sway: .5, alpha: .35, seed: 7 });
    this.k_ = 1; this.to_ = 1; this.ponto = null;
    this.movers.push(dt => this.viver(dt));
  }
  /** a energia que sobe do topo do pilar até o olho */
  feixe(a, b) {
    const [m, k] = halo(new THREE.CylinderGeometry(.5, .9, b.y - a.y - 2.6, 12, 1, true).translate(0, (b.y - a.y - 2.6) / 2, 0), '#0a2438', 1, THREE.DoubleSide); m.position.copy(a); this.kFeixe = k; return m;
  }
  agua(scene) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(150, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime, uFogCol: G.uFogCol },
      vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w;uniform float uTime;uniform vec3 uFogCol;${NOISE}
      void main(){vec2 p=w.xz;float a=fbm(p*.22+vec2(uTime*.18,uTime*.07)),b=vn(p*1.1-vec2(uTime*.3,uTime*.5));
        float d=length(w-cameraPosition);vec3 col=mix(vec3(.010,.018,.032),vec3(.030,.052,.080),smoothstep(.35,.75,a));
        // o reflexo do olho, esticado na água
        vec2 q=p-vec2(0.,-38.);float ref=exp(-abs(q.x+(b-.5)*3.)*.16)*smoothstep(0.,30.,q.y)*(1.-smoothstep(30.,70.,q.y));
        col+=vec3(.05,.22,.34)*ref*smoothstep(.45,.85,b*.6+a*.5);
        col+=vec3(.05,.08,.11)*smoothstep(.72,.8,b)*smoothstep(.45,.7,a);
        col=mix(col,uFogCol*.85,smoothstep(34.,110.,d));
        vec3 cor=col;gl_FragColor=vec4(cor,1.);}` }));
    m.position.y = -2.2; m.frustumCulled = false; scene.add(m);
  }
  viver(dt) {
    const d = this.to_ - this.k_; this.k_ += Math.sign(d) * Math.min(Math.abs(d), dt * .7);
    const k = smooth(0, 1, this.k_); this.u.aberto.value = k * (1 - .9 * Math.max(0, Math.sin(this.t * .37) - .985) / .015 * (this.k_ > .9 ? 1 : 0));
    const p = this.ponto || this.eye || V(0, 2, 0), dx = p.x - OLHO.x, dy = p.y - 2, m = this.u.mira.value;
    m.x += (clamp(dx / 16, -1, 1) - m.x) * Math.min(1, dt * 2.2); m.y += (clamp(dy / 12 - .6, -1, 1) - m.y) * Math.min(1, dt * 2.2);
    this.aneis[0].rotation.z += dt * .22; this.aneis[1].rotation.z -= dt * .15; this.aneis.forEach(a => a.material.uniforms.k.value = .25 + .75 * k);
    this.kFeixe.value = .3 + .7 * k + .1 * Math.sin(this.t * 9);
    for (const s of this.soltas) { const a = s.a + this.t * s.v; s.m.position.set(OLHO.x + Math.sin(a) * s.r, s.y + Math.sin(this.t * .6 + s.a * 3) * .5, OLHO.z + Math.cos(a) * s.r); s.m.rotation.set(a * 2, a, 0); }
    const L = lights.pool[3]; L.life = L.max = 1; L.r = 40; L.pos.set(0, 16, -20); L.col.setRGB(.10, .34, .52).multiplyScalar(.3 + .7 * k);
  }
  abrir(k = 1, instant) { this.to_ = clamp(k); if (instant) this.k_ = this.to_; }
  olhar(v = null) { this.ponto = v; }
  resetTower() { super.resetTower(); if (this.u) { this.abrir(1, true); this.olhar(); } }
}
