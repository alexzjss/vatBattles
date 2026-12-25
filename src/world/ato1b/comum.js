// O que os cenários do Ato I (1.4 e 1.5) têm em comum: céus, telhados, árvores, montanhas e a sala fechada.
import { SKY } from '../../render/skyfx.js'; import { TEX } from '../../render/tex.js';
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Stage, LOOK, motes, floor } from '../prologo/stage.js';
import { box, bit, cyl, ball, cone, bar, tube, pools, beam, rock } from '../kit.js';
import { prep, lights, G, NOISE } from '../../render/cel.js'; import { V, rng, clamp, TAU } from '../../core/math.js';
export { THREE, mergeGeometries, Stage, LOOK, motes, floor, box, bit, cyl, ball, cone, bar, tube, pools, beam, rock, prep, lights, G, NOISE, V, rng, clamp, TAU };

/** céu pintado: zênite, horizonte, nuvens (cor clara e escura, quanto cobrem) e, se vier, a lua cheia: { dir, size, col, halo } */
export function sky(scene, { top, low, cloud, shade, cover = .5, moon = null, stars = 0, speed = 1 }) {
  const c = v => ({ value: new THREE.Color(...v) });
  const m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { uTime: G.uTime, uCloudT: TEX.uCloudT, uStarsT: TEX.uStarsT, uMoonT: TEX.uMoonT, uTexOn: TEX.uTexOn, top: c(top), low: c(low), cloud: c(cloud), shade: c(shade), cover: { value: cover }, mdir: { value: V(...(moon?.dir || [0, 1, 0])).normalize() }, msize: { value: moon?.size || 0 }, mcol: c(moon?.col || [0, 0, 0]), halo: c(moon?.halo || [0, 0, 0]), stars: { value: stars }, speed: { value: speed } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime,cover,msize,stars,speed;uniform vec3 top,low,cloud,shade,mdir,mcol,halo;${NOISE}${SKY}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 col=mix(low,top,smoothstep(0.,.55,y));
      vec2 q=n.xz/(y+.22);float t=uTime*.006*speed;float a=fbm(q*1.3+vec2(t,t*.4)),b=fbm(q*3.1-vec2(t*1.6,0.)+a*1.7);float k=a*.65+b*.35;
      float on=smoothstep(.66-cover*.4,.82-cover*.4,k)*smoothstep(.0,.12,y);
      if(stars>0.){vec2 s=vec2(atan(n.x,n.z)*120.,n.y*170.);vec2 i=floor(s),f=fract(s)-.5;col+=vec3(.8,.85,1.)*step(.985,h21(i))*smoothstep(.22,.08,length(f))*stars*(1.-on)*smoothstep(.04,.2,y);}
      if(msize>0.){float r=acos(clamp(dot(n,mdir),-1.,1.));vec3 u=normalize(cross(vec3(0,1,0),mdir)),v=cross(mdir,u);vec2 p=vec2(dot(n,u),dot(n,v))/msize;
        col+=halo*exp(-max(r-msize,0.)*7.);float disc=smoothstep(msize*1.01,msize*.99,r);float mar=smoothstep(.46,.62,fbm(p*2.4+3.))*.3+smoothstep(.55,.75,fbm(p*5.5))*.14;
        col=mix(col,mcol*mix(1.,moonFace(n,mdir,msize),.8)*(1.-mar*.5)*(1.-.18*smoothstep(.55,1.,length(p))),disc);on*=1.-.45*disc;}
      col=mix(col,mix(shade,cloud,smoothstep(.48,.66,b)),on);gl_FragColor=vec4(skyDetail(col,n,uTime),1.);}` }));
  m.frustumCulled = false; m.renderOrder = -10; scene.add(m); return m;
}

/** pinta um sólido por altura e inclinação: f(x, y, z, ny) devolve a cor */
export function tinge(g, f) { const p = g.attributes.position, n = g.attributes.normal, a = g.attributes.aColor, c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.set(f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i))); a.setXYZ(i, c.r, c.g, c.b); } return g; }
/** uma serra em arco: de a0 a a1 (0 é +z), crista a r metros, do pé base até base+h, com w de largura; cor(y01, ny) */
export function ridge({ a0 = 0, a1 = TAU, r = 80, w = 24, base = -10, h = 20, seed = 3, nx = 160, nz = 10, color, mat = 2 }) {
  const R = rng(seed), f = [[3, 1], [7, .55], [13, .3], [29, .14], [53, .06]].map(([k, w_]) => [R() * TAU, Math.round(k * (.8 + R() * .5)), w_]);
  const top = a => { let s = 0, t = 0; for (const [p, k, w_] of f) { const q = Math.abs(Math.sin(a * k * .5 + p)); s += (1 - q * q) * w_; t += w_; } return .42 + .58 * s / t; };
  const at = (i, k) => { const a = a0 + (a1 - a0) * i / nx, u = k / nz, edge = Math.sin(Math.PI * u), d = r + (u - .5) * w + (Math.sin(a * 23 + k * 2.1) + Math.sin(a * 61 + k * 5.3) * .4) * w * .045, end = a1 - a0 < TAU - .01 ? clamp(Math.min(i, nx - i) / (nx * .14)) : 1; return [Math.sin(a) * d, base + h * end * Math.pow(edge, 1.15) * top(a + u * .06) * (1 + .07 * Math.sin(i * .9 + k * 2.7)), Math.cos(a) * d]; };
  const P = []; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const a = at(i, k), b = at(i + 1, k), c = at(i, k + 1), e = at(i + 1, k + 1); P.push(...a, ...c, ...b, ...b, ...c, ...e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); prep(g, '#808080', mat);
  return tinge(g, (x, y, z, ny) => color((y - base) / h, ny));
}

/** árvore seca: tronco torto que se abre em galhos; h de altura */
export function deadTree(x, z, h, R, { y = 0, c = '#3a302e', lean = .12, depth = 3 } = {}) {
  const g = [], grow = (a, d, l, r, n) => { const b = a.clone().addScaledVector(d, l); g.push(bar(a, b, r, r * .62, c, 2, n > 1 ? 6 : 4)); if (!n) return; const k = n > 2 ? 3 : 2; for (let i = 0; i < k; i++) { const e = d.clone().add(V(R() - .5, R() * .5 - .12, R() - .5).multiplyScalar(1.5)).normalize(); grow(a.clone().lerp(b, i ? .55 + R() * .4 : 1), e, l * (.6 + R() * .22), r * (i ? .42 : .6), n - 1); } };
  grow(V(x, y - .2, z), V((R() - .5) * lean * 2, 1, (R() - .5) * lean * 2).normalize(), h * .42, h * .045, depth); return g;
}
/** uma saia de galhos: cone de beira rasgada e caída */
function skirt(r, h, turn, seed) {
  const g = new THREE.ConeGeometry(r, h, 13, 1, true).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) continue; const a = Math.round((Math.atan2(p.getX(i), p.getZ(i)) + TAU) % TAU / TAU * 13) % 13, q = Math.abs(Math.sin(a * 12.9 + seed * 7.7)), k = a % 2 ? .55 + q * .2 : .9 + q * .3; p.setXYZ(i, p.getX(i) * k, p.getY(i) - (a % 2 ? -h * .12 : h * .1 * q), p.getZ(i) * k); }
  g.rotateY(turn); g.computeVertexNormals(); return g;
}
/** pinheiro de galhos rasgados; snow: cor da neve por cima */
export function pine(x, z, h, R, { y = 0, c = '#24362f', trunk = '#33261f', snow = null } = {}) {
  const g = [bar(V(x, y - .2, z), V(x, y + h * .9, z), h * .026, h * .006, trunk, 2, 5)];
  const n = 6, lean = () => (R() - .5) * h * .035;
  for (let i = 0; i < n; i++) { const t = i / (n - 1), r = h * (.21 - .15 * t) * (.8 + R() * .4), q = h * (.2 - .06 * t), base = y + h * (.2 + .68 * t), ox = x + lean(), oz = z + lean(), turn = R() * 6, seed = R() * 9;
    g.push(bit(skirt(r, q, turn, seed), c, 2, ox, base + q / 2, oz)); if (snow && i % 2) g.push(bit(skirt(r * .72, q * .5, turn, seed), snow, 2, ox, base + q * .8, oz)); }
  return g;
}

/** telhado de quatro águas com as pontas erguidas, ripas e neve. w x d é o beiral, h a altura, ridge o comprimento da cumeeira (ao longo de x) */
export function roof(x, y, z, w, d, h, { c = '#2b303c', rib = '#3c4352', snow = null, ridge = Math.max(0, w - d * .8), lift = h * .2, ry = 0, ribs = .55 } = {}) {
  const a = w / 2, b = d / 2, r = ridge / 2, P = [], tri = (...p) => p.forEach(v => P.push(...v));
  const E = (u, side) => { const k = Math.pow(Math.abs(u), 4) * lift; return side === 0 ? [u * a, k, b] : side === 1 ? [a, k, -u * b] : side === 2 ? [-u * a, k, -b] : [-a, k, u * b]; };
  const T = (u, side) => side === 0 ? [u * r, h, 0] : side === 1 ? [r, h, 0] : side === 2 ? [-u * r, h, 0] : [-r, h, 0];
  // uma fiada do beiral à cumeeira, com a barriga para dentro, como telhado japonês
  const at = (u, side, t) => { const e = E(u, side), q = T(u, side), s = Math.pow(t, 1.35); return [e[0] + (q[0] - e[0]) * t, e[1] + (q[1] - e[1]) * s, e[2] + (q[2] - e[2]) * t]; };
  const n = 8, m = 4; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = i / n * 2 - 1, u1 = (i + 1) / n * 2 - 1, t0 = j / m, t1 = (j + 1) / m; tri(at(u0, s, t0), at(u1, s, t0), at(u1, s, t1), at(u0, s, t0), at(u1, s, t1), at(u0, s, t1)); }
  const under = []; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const u0 = i / n * 2 - 1, u1 = (i + 1) / n * 2 - 1; under.push(...E(u1, s), ...E(u0, s), 0, lift * .2, 0); }
  const geo = (Q, col, mat = 2) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.computeVertexNormals(); return prep(g, col, mat); };
  const out = [geo(P, c), geo(under, '#1c161a')];
  for (let s = 0; s < 4; s++) { const len = s % 2 ? d : w, k = Math.max(2, Math.round(len / ribs)); for (let i = 1; i < k; i++) { const u = i / k * 2 - 1; for (let j = 0; j < 3; j++) { const p = at(u, s, j / 3), q = at(u, s, (j + 1) / 3); out.push(bar(V(p[0], p[1] + .025, p[2]), V(q[0], q[1] + .025, q[2]), .045, .045, rib, 2, 4)); } } for (let i = 0; i < n; i++) out.push(bar(V(...E(i / n * 2 - 1, s)), V(...E((i + 1) / n * 2 - 1, s)), .085, .085, rib, 2, 5)); }
  for (const s of [0, 2]) for (const u of [-1, 1]) for (let j = 0; j < 3; j++) { const p = at(u, s, j / 3), q = at(u, s, (j + 1) / 3); out.push(bar(V(p[0], p[1] + .07, p[2]), V(q[0], q[1] + .07, q[2]), .11, .11, c, 2, 5)); }
  if (r > 0) out.push(bar(V(-r - .1, h + .08, 0), V(r + .1, h + .08, 0), .15, .15, rib, 2, 6));
  for (const e of [-1, 1]) out.push(bit(new THREE.ConeGeometry(.14, .5, 4), rib, 2, e * (r + .08), h + .35, 0, 0, 0, -e * .35));
  if (snow) { const S = []; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = i / n * 2 - 1, u1 = (i + 1) / n * 2 - 1, edge = u => .24 + .16 * Math.sin(u * 7.3 + s * 2) + .08 * Math.sin(u * 17 + s), t0 = edge(u0), t1 = edge(u1), L = (u, t) => { const p = at(u * .97, s, t); p[1] += .1; return p; }, v = (u, lo, k) => L(u, lo + (1 - lo) * k); S.push(...v(u0, t0, j / m), ...v(u1, t1, j / m), ...v(u1, t1, (j + 1) / m), ...v(u0, t0, j / m), ...v(u1, t1, (j + 1) / m), ...v(u0, t0, (j + 1) / m)); } out.push(geo(S, snow)); if (r > 0) out.push(bar(V(-r, h + .2, 0), V(r, h + .2, 0), .12, .12, snow, 2, 6)); }
  const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); for (const q of out) { q.applyMatrix4(M); q.attributes.aSN.copyArray(q.attributes.normal.array); }
  return out;
}

/** uma sala retangular para luta: fit() segura os lutadores, camIn() a câmera, e a parede que ficar entre o olho e a sala some */
export class Room extends Stage {
  /** metade da largura, do comprimento, e o pé-direito */
  get size() { return { x: 9, z: 8, h: 5 }; }
  /** móveis em que ninguém entra: [x, z, meia largura, meio comprimento] */
  get blocks() { return []; }
  clampIn(p, m = .7) {
    const { x, z } = this.size; p.x = clamp(p.x, -x + m, x - m); p.z = clamp(p.z, -z + m, z - m);
    for (const [bx, bz, w, d] of this.blocks) { const dx = p.x - bx, dz = p.z - bz, ox = w + .3 - Math.abs(dx), oz = d + .3 - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; /* sai pelo lado mais perto; encostado na parede, só dá para sair para dentro da sala */
      const out = (c, h, s, lim) => c + (Math.abs(c + s * (h + .3)) > lim ? -s : s) * (h + .3);
      if (ox < oz) p.x = out(bx, w, dx < 0 ? -1 : 1, x - m); else p.z = out(bz, d, dz < 0 ? -1 : 1, z - m); }
    return p;
  }
  /** o jogo pergunta junto com clampIn: o lugar está dentro da sala, a m metros da parede? */
  inside(p, m = .5) { const { x, z } = this.size; return Math.abs(p.x) < x - m && Math.abs(p.z) < z - m; }
  fit(A) { const { x, z } = this.size, p = A.pos, w = A.vel, m = .7; if (A.st === 'blown' && (p.x * w.x > 0 && Math.abs(p.x) > x - m || p.z * w.z > 0 && Math.abs(p.z) > z - m)) { this.clampIn(p, m); A.crash?.(); } this.clampIn(p, m); }
  camIn(p) { const { x, z, h } = this.size; p.x = clamp(p.x, -x + .35, x - .35); p.z = clamp(p.z, -z + .35, z - .35); p.y = Math.min(p.y, h - .5); if (this.tall && Math.abs(p.x - this.tall[0]) < this.tall[1]) p.z = Math.max(p.z, this.tall[2]); }
  /** o móvel alto encostado na parede do fundo, onde a câmera também não entra: [x, meia largura, até que z] */
  get tall() { return null; }
  /** make(lado, largura) devolve as peças de uma parede desenhada com a face em z = 0 olhando para +z. Lados: 0 norte, 1 sul, 2 oeste, 3 leste */
  walls(make) {
    const { x, z } = this.size, sides = [[0, 1, z, 0, x * 2], [0, -1, z, Math.PI, x * 2], [1, 0, x, Math.PI / 2, z * 2], [-1, 0, x, -Math.PI / 2, z * 2]];
    this.sides = sides.map(([nx, nz, d, ry, w], i) => { const [solid, lit] = make(i, w), group = new THREE.Group(); group.add(new THREE.Mesh(mergeGeometries(solid), this.mat)); if (lit?.length) group.add(new THREE.Mesh(mergeGeometries(lit), this.mat)); group.position.set(-nx * d, 0, -nz * d); group.rotation.y = ry; this.scene.add(group); return { nx, nz, d, group }; });
    this.movers.push(() => { const e = this.eye; for (const s of this.sides) s.group.visible = !e || e.x * s.nx + e.z * s.nz > -s.d + .05; if (this.lid) this.lid.visible = !e || e.y < this.size.h - .05; });
  }
}

/** luz de fogo que treme, na vaga 3 das luzes do jogo */
export function flicker(A, pos, col, r = 10, power = 1) { A.movers.push(() => { const L = lights.pool[3], t = A.t; L.life = L.max = 1; L.r = r; L.pos.set(...pos); L.col.setRGB(...col).multiplyScalar(power * (.86 + .09 * Math.sin(t * 11) * Math.sin(t * 6.7) + .05 * Math.sin(t * 23))); }); }
/** neve caindo em volta de quem olha */
export function snowfall(scene, { n = 700, color = '#dfe6f4', size = .05, wind = .5, alpha = .75 } = {}) { return motes(scene, { n, box: [30, 14, 30], color, size, vel: [wind, -1.1, .2], sway: .55, add: false, alpha }); }
