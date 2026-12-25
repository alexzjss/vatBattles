// A visão de Svartalfheim, só de cena: caverna imensa sem céu, forjas e rios de metal em vários níveis, pontes de corrente.
// Tudo visto de longe, como num sonho: cores lavadas pelo clima (moods.js) e as bordas apagadas num véu claro (nada é distorcido).
import { THREE, Stage, LOOK, motes, box, bit, cyl, cone, bar, tube, pools, prep, G, NOISE, V, rng, clamp, TAU, darkSky } from './comum.js';

const ROCHA = '#453e48', ROCHA2 = '#342f39', PEDRA = '#6e6870', FERRO = '#38343c';

/** um rio (ou queda) de metal derretido pelos pontos dados, com w de largura */
function metal(scene, pts, w, v = 1) {
  const C = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n = 70, P = [], U = [], I = [], L = C.getLength();
  for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPointAt(t), d = C.getTangentAt(t), r = V(-d.z, 0, d.x); if (r.lengthSq() < .05) r.set(1, 0, 0); r.normalize(); for (const e of [-1, 1]) { P.push(p.x + r.x * e * w / 2, p.y, p.z + r.z * e * w / 2); U.push(e * .5 + .5, t * L); } if (i < n) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ userData: { effect: 1 }, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uFogCol: G.uFogCol, s: { value: v } }, vertexShader: 'varying vec2 v;varying float d;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 v;varying float d;uniform float uTime,s;uniform vec3 uFogCol;${NOISE}void main(){float n=fbm(vec2(v.x*3.,v.y*.3-uTime*s*.35)),e=min(v.x,1.-v.x);vec3 c=mix(vec3(.45,.11,.03),vec3(1.25,.62,.18),smoothstep(.38,.66,n));c=mix(vec3(.16,.05,.03),c,smoothstep(.0,.2,e+(n-.5)*.2));gl_FragColor=vec4(mix(c,uFogCol*1.3,smoothstep(20.,120.,d)*.55),1.);}` }));
  m.frustumCulled = false; scene.add(m); return m;
}
/** o véu do sonho: um quadro colado na tela, claro nas bordas, que respira devagar */
function veu(scene) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ userData: { effect: 1 }, transparent: true, depthTest: false, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: 1 } },
    vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform float uTime,k;${NOISE}void main(){float n=fbm(v*2.2+vec2(uTime*.04,-uTime*.03));float e=smoothstep(.78,1.45,length(v*vec2(.92,1.))+(n-.5)*.55);gl_FragColor=vec4(.34,.31,.33,e*.8*k);}` }));
  m.frustumCulled = false; m.renderOrder = 20; scene.add(m); return m;
}

export class VisaoSvartalfheim extends Stage {
  get looks() { return [LOOK([.95, .70, .55], [.42, .34, .46], [.28, .22, .34], [1.5, .8, .45], [.30, .22, .24])]; }
  get dust() { return '#8a7a78'; }
  inside(p, m = .5) { return Math.hypot(p.x, p.z) < this.R - m; }
  camIn() { }
  /** a câmera da cena: k de 0 a 1 percorre a caverna de longe. Devolve { pos, look, fov } */
  olhar(k) { const a = -.5 + k; return { pos: V(Math.sin(a) * 6, 6 - k * 2, -1 - k * 7), look: V(Math.sin(a) * 6, -6 + k * 2, -44), fov: 62 }; }
  build(scene) {
    this.begin(scene, 4); this.far = 40; const add = this.add, R = rng(331), g = [], far = [], lit = [];
    const bloco = (r, x, y, z, c = ROCHA, sx = 1, sy = 1, sz = 1) => far.push(bit(new THREE.DodecahedronGeometry(r, 0), c, 24, x, y, z, R() * 6, R() * .5, R() * .5, sx, sy, sz));
    // o beiral de pedra de onde se olha
    g.push(cyl(5, 4.4, 1.2, 0, -1.22, 0, PEDRA, 24, 14)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; bloco(1.4 + R(), Math.sin(a) * 4.6, -2.6, Math.cos(a) * 4.6, ROCHA2); }
    // a caverna: paredes e teto de rocha fechando tudo, sem céu
    for (let i = 0; i < 90; i++) { const a = R() * TAU, y = -28 + R() * 52, d = 62 + R() * 16; bloco(9 + R() * 8, Math.sin(a) * d, y, Math.cos(a) * d - 20, i % 2 ? ROCHA : ROCHA2, 1, 1.4, 1); }
    for (let i = 0; i < 60; i++) { const x = (R() - .5) * 130, z = 20 - R() * 110; bloco(8 + R() * 7, x, 34 + R() * 6, z, ROCHA2, 1.4, .6, 1.4); if (i % 2) far.push(bit(new THREE.ConeGeometry(1 + R() * 2.4, 6 + R() * 12, 7), ROCHA, 24, x, 29 - R() * 4, z, 0, Math.PI)); }
    // os terraços, cada um com as suas forjas
    for (const [x, y, z, r] of [[-20, -10, -30, 10], [18, -4, -40, 11], [-28, 4, -52, 9], [4, -18, -48, 13], [30, 9, -58, 9], [-6, 10, -70, 11], [30, -15, -24, 8], [-34, -16, -14, 9]]) {
      far.push(cyl(r * .55, r, 2.4, x, y - 2.4, z, PEDRA, 24, 12), cyl(r * .1, r * .55, 20, x, y - 22.4, z, ROCHA2, 24, 10));
      for (let k = 0; k < 3; k++) { const a = (k - 1) * 1.6 + R() * .5, fx = x + Math.sin(a) * r * .5, fz = z + Math.cos(a) * r * .3 - 1, w = 3 + R() * 1.6, h = 2.2 + R() * 1.4; far.push(box(w, h, 3, fx, y + h / 2, fz, FERRO, 1), bit(new THREE.ConeGeometry(w * .8, 1.4, 4), ROCHA2, 2, fx, y + h + .7, fz, Math.PI / 4), cyl(.5, .35, 2.6 + R() * 2, fx + w * .3, y + h, fz, FERRO, 4, 8)); lit.push(box(w * .42, h * .55, .1, fx, y + h * .32, fz + 1.53, '#e8782a', 7)); far.push(box(w * .56, .24, .3, fx, y + h * .64, fz + 1.6, PEDRA, 1)); }
      metal(scene, [[x - r * .5, y + .04, z + r * .3], [x, y + .04, z + r * .55], [x + r * .3, y + .04, z + r * .84], [x + r * .36, y - 7, z + r * 1.02], [x + r * .36, y - 20, z + r * 1.05]], 1.2, .8 + R() * .5);
      lit.push(bit(new THREE.SphereGeometry(.5, 8, 6), '#ffb050', 7, x, y + .4, z + r * .55)); }
    // os rios grandes no fundo
    metal(scene, [[-60, -26, -20], [-30, -27, -34], [-8, -27, -30], [10, -27, -44], [40, -26, -36], [62, -26, -48]], 7, .5);
    metal(scene, [[24, -27, -80], [8, -27, -62], [12, -27, -44]], 4, .7);
    for (let i = 0; i < 70; i++) bloco(3 + R() * 6, (R() - .5) * 120, -33, 6 - R() * 90, ROCHA2, 1.4, .8, 1.4);
    // as pontes de corrente entre os terraços
    for (const [a, b] of [[[-20, -10, -30], [18, -4, -40]], [[-28, 4, -52], [-6, 10, -70]], [[18, -4, -40], [30, 9, -58]], [[-34, -16, -14], [-20, -10, -30]], [[4, -18, -48], [30, -15, -24]]]) {
      const A = V(...a), B = V(...b), d = B.clone().sub(A), s = V(-d.z, 0, d.x).normalize(), n = Math.round(d.length() / .9), at = (t, h) => A.clone().lerp(B, t).add(V(0, h - Math.sin(Math.PI * t) * 3.2, 0));
      for (let i = 1; i < n; i++) { const t = i / n, p = at(t, 0); far.push(box(2.6, .18, .7, p.x, p.y, p.z, FERRO, 4, Math.atan2(d.x, d.z))); }
      for (const e of [-1, 1]) for (let i = 0; i < n; i++) { const p = at(i / n, 1.4).addScaledVector(s, e * 1.35), q = at((i + 1) / n, 1.4).addScaledVector(s, e * 1.35), m = p.clone().lerp(q, .5), t = q.clone().sub(p).normalize(); const l = new THREE.TorusGeometry(.46, .1, 4, 8).scale(1.25, i % 2 ? .75 : .2, i % 2 ? .2 : 1); if (!(i % 2)) l.scale(1, 1, .7); l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), t)).translate(m.x, m.y, m.z); far.push(prep(l.toNonIndexed(), FERRO, 4)); if (i % 4 === 0) far.push(bar(p, at(i / n, 0).addScaledVector(s, e * 1.25), .07, .07, FERRO, 4, 4)); } }
    // correntes que sobem para o escuro
    for (let i = 0; i < 16; i++) { const x = (R() - .5) * 60, z = -20 - R() * 45; for (let y = 34; y > 6 + R() * 12; y -= .95) far.push(bit(new THREE.TorusGeometry(.5, .11, 4, 8), FERRO, 4, x, y, z, (y / .95 | 0) % 2 ? 0 : Math.PI / 2, 0, 0, .75, 1.2, 1)); }
    add(g); add(far, false); add(lit, false);
    darkSky(scene, '#2c2128');
    motes(scene, { n: 260, box: [50, 30, 50], y: -20, color: '#ffb070', size: .09, vel: [.1, .7, 0], sway: 1.2, alpha: .6 });
    motes(scene, { n: 60, box: [70, 20, 60], y: -28, color: '#8a6660', size: 1.3, vel: [.3, .15, 0], sway: 1.8, add: false, alpha: .12, seed: 13 });
    veu(scene);
  }
}
