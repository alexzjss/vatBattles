// Demonstração: efeitos realistas no Raijin, em três estilos (cinema, semi, sombrio). Carregada só por tools/demo.mjs.
import * as THREE from 'three';
import { paint } from '../power.js'; import { LIT_ADD, lights } from '../../render/cel.js'; import { gpu, GRID, CELL, MAX } from './gpu.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a), C = h => new THREE.Color(h);
const NZ = `float hh(vec3 i){return fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.55);}float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.29+vn(p*4.3+3.)*.16;}`;
const STYLE = {
  cinema: { hg: .34, cg: 1.9, halo: C('#3f7dff'), core: C('#eef4ff'), alt: C('#ffb53a'), w: .017, gain: 1, branch: 4, dark: .72, warp: 1 },
  semi: { hg: .85, cg: 1.15, halo: C('#ff8600'), core: C('#ffd766'), alt: C('#3b8cff'), w: .026, gain: .85, branch: 3, dark: .5, warp: .8 },
  sombrio: { hg: .26, cg: 1.7, halo: C('#4466aa'), core: C('#cfe0ff'), alt: C('#8a6a3a'), w: .014, gain: .8, branch: 3, dark: .3, warp: 1.5 },
};

export async function real(g, nome) {
  const Y = STYLE[nome], scene = g.fx.scene, live = [], warps = [], src = [];
  const nada = () => ({ life: 0, t: 0, fn() { } }), chunks = g.fx.chunks.bind(g.fx); for (const k of ['risca', 'bolt', 'ring', 'sparks', 'puff', 'dustRing', 'speedLines', 'chunks', 'scar']) g.fx[k] = nada;
  g.player.trail.clear(); g.player.trail.update = () => { };
  const add = (m, life, fn, order = 14, wait = 0) => { m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); live.push({ m, t: -wait, life, fn }); return m; };
  const glow = (u, fs, extra = {}) => new THREE.ShaderMaterial({ ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'attribute float it;varying vec2 v;varying float i;void main(){v=uv;i=it;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;varying float i;' + fs, ...extra });

  // ---- lightning: a fractal path, a hair-thin white core inside a soft halo, branches that taper to nothing, redrawn thirty times a second ----
  const fractal = (a, b, amp, lv) => { let P = [a, b]; for (let l = 0; l < lv; l++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], L = p.distanceTo(q), m = p.clone().lerp(q, rand(.35, .65)); m.add(V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(L * amp)); if (m.y < .03) m.y = .03; Q.push(m, q); } P = Q; } return P; };
  const ribbon = (geo, lines) => {
    const P = [], U = [], I = [], X = [], cam = g.cam.position; let base = 0;
    for (const { pts, w, k, taper } of lines) { const n = pts.length; for (let j = 0; j < n; j++) { const t = j / (n - 1), d = pts[Math.min(n - 1, j + 1)].clone().sub(pts[Math.max(0, j - 1)]), s = d.cross(cam.clone().sub(pts[j])).normalize(), h = w * 9 * (taper ? 1 - t * .9 : .35 + .65 * Math.sin(Math.PI * (.08 + t * .84))) * rand(.8, 1.2); P.push(pts[j].x + s.x * h, pts[j].y + s.y * h, pts[j].z + s.z * h, pts[j].x - s.x * h, pts[j].y - s.y * h, pts[j].z - s.z * h); U.push(t, 1, t, -1); I.push(k, k); } for (let j = 0; j < n - 1; j++) { const a = base + j * 2; X.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } base += n * 2; }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('it', new THREE.Float32BufferAttribute(I, 1)); geo.setIndex(X);
  };
  const BOLT = 'uniform vec3 halo,core;uniform float k,hg,cg;void main(){float d=abs(v.y);vec3 c=halo*(exp(-d*6.)*hg+exp(-d*2.6)*.035)*(1.-smoothstep(.85,1.,d))+core*smoothstep(.16,.03,d)*cg;gl_FragColor=vec4(c*i*k,1.);}';
  const raio = (a, b, w, life, o = {}) => {
    const u = { halo: { value: o.halo || Y.halo }, core: { value: Y.core }, k: { value: 1 }, hg: { value: Y.hg }, cg: { value: Y.cg } }, m = new THREE.Mesh(new THREE.BufferGeometry(), glow(u, BOLT)); let last = -1, base = null;
    const build = () => { const L = a.distanceTo(b); if (!base || Math.random() < .35) base = fractal(a, b, o.amp ?? .16, 6); const main = base.map(p => p.clone().add(V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(.012 * L))); const lines = [{ pts: main, w, k: 1 }];
      for (let n = 0; n < (o.branch ?? Y.branch); n++) { const j = Math.floor(rand(2, main.length - 3)), p = main[j], d = main[j + 2].clone().sub(p).normalize().add(V(rand(-1, 1), rand(-.8, 1), rand(-1, 1)).multiplyScalar(.9)).normalize(), end = p.clone().addScaledVector(d, L * rand(.1, .32)); if (end.y < .03) end.y = .03; const br = fractal(p, end, .2, 4); lines.push({ pts: br, w: w * .5, k: .65, taper: 1 }); if (Math.random() < .5) { const q = br[6]; lines.push({ pts: fractal(q, q.clone().add(V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(L * .09)), .24, 3), w: w * .25, k: .45, taper: 1 }); } } ribbon(m.geometry, lines); };
    return add(m, life, (k, t) => { const f = Math.floor(t * 30); if (f !== last) { last = f; m.geometry.dispose(); m.geometry = new THREE.BufferGeometry(); build(); u.k.value = Y.gain * Math.pow(1 - k, .7) * (Math.random() < .2 ? rand(.2, .5) : rand(.75, 1.15)); } }, 15, o.wait);
  };

  // ---- light: on the floor, in the lens, and on the fighters ----
  const plane = new THREE.PlaneGeometry(1, 1); plane.setAttribute('it', new THREE.Float32BufferAttribute([1, 1, 1, 1], 1));
  const disco = (p, col, size, life, k = 1, wait = 0) => { const u = { c: { value: col }, k: { value: 0 } }, m = new THREE.Mesh(plane, glow(u, 'uniform vec3 c;uniform float k;void main(){float r=length(v-.5)*2.;gl_FragColor=vec4(c*k*pow(max(0.,1.-r),2.4),1.);}')); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .025, p.z); m.scale.setScalar(size); add(m, life, x => { u.k.value = k * .22 * Math.pow(1 - x, 1.5) * rand(.7, 1.1); }, 9, wait); };
  const clarao = (p, col, size, life, k = 2) => { const u = { c: { value: col }, k: { value: 0 } }, m = new THREE.Mesh(plane, glow(u, 'uniform vec3 c;uniform float k;void main(){vec2 q=(v-.5)*2.;float r=length(q),a=exp(-r*r*22.)*1.6+exp(-r*4.5)*.35+exp(-abs(q.y)*70.)*exp(-abs(q.x)*3.2)*.7;gl_FragColor=vec4(mix(c,vec3(1.),exp(-r*r*40.))*a*k*(1.-smoothstep(.8,1.,r)),1.);}', { depthTest: false })); m.position.copy(p); add(m, life, x => { u.k.value = k * .4 * Math.pow(1 - x, 2.6); m.quaternion.copy(g.cam.quaternion); m.scale.setScalar(size * (.6 + x * .6)); }, 18); };
  const luz = (p, col, i, d, r) => lights.flash(p, '#' + col.getHexString(), i * .22, d, r);
  /** a burnt line or patch, with embers that cool in its cracks */
  const queimado = (p, sx, sz, yaw, life = 4) => { const u = { k: { value: 0 }, hot: { value: 1 }, s: { value: rand(0, 40) } }, m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ ...paint, uniforms: u, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: NZ + 'varying vec2 v;varying vec3 w;uniform float k,hot,s;void main(){vec2 q=(v-.5)*2.;float n=fbm(w*3.+s),r=length(q)+(n-.5)*.9,a=smoothstep(1.,.35,r)*.85*k;if(a<.01)discard;float cr=smoothstep(.07,.0,abs(fbm(w*4.5+s)-.5))*smoothstep(.8,.2,r)*hot;gl_FragColor=vec4(vec3(.008,.006,.005)*a+vec3(1.3,.35,.05)*cr,a);}' })); m.rotation.set(-Math.PI / 2, 0, yaw); m.position.set(p.x, .018, p.z); m.scale.set(sx, sz, 1); add(m, life, x => { u.k.value = 1 - Math.max(0, x - .7) / .3; u.hot.value = Math.pow(Math.max(0, 1 - x * 2.2), 2); }, 7); };

  // ---- smoke as soft lit puffs (B and C) ----
  const lamp = { p: { value: V() }, c: { value: V() } };
  const fumo = (p, size, life, vel, col, dens = .8, wait = 0) => { const u = { t: { value: 0 }, k: { value: 0 }, s: { value: rand(0, 60) }, col: { value: C(col) }, lp: lamp.p, lc: lamp.c }, m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ ...paint, uniforms: u, vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: NZ + 'varying vec2 v;varying vec3 w;uniform float t,k,s;uniform vec3 col,lp,lc;void main(){vec2 q=(v-.5)*2.;vec3 x=vec3(q*1.7+s,t*.7);float n=fbm(x+fbm(x*1.6)*1.2),r=length(q)+(.55-n)*1.5,a=smoothstep(1.,.15,r)*smoothstep(1.,.75,length(q))*k;if(a<.01)discard;float top=fbm(x+vec3(-.18,.28,0.)+fbm(x*1.6)*1.2),sh=clamp(.6+(n-top)*3.2+q.y*.3,0.,1.3);vec3 c=col*(.45+sh)+lc*exp(-length(w-lp)*.8)*(.35+sh);gl_FragColor=vec4(c*a,a);}' })); const v = vel.clone(), at = p.clone(), rot = rand(0, 6.28); let prev = 0;
    add(m, life, (k, tt) => { const dt = tt - prev; prev = tt; at.addScaledVector(v, dt); v.multiplyScalar(Math.exp(-3 * dt)); v.y += dt * .5; u.t.value = tt; u.k.value = dens * Math.min(1, k * 9) * Math.pow(1 - k, 1.2); m.position.copy(at); m.quaternion.copy(g.cam.quaternion); m.rotateZ(rot); m.scale.setScalar(size * (.7 + Math.sqrt(k) * 1.1)); }, 10, wait); };

  // ---- sparks ----
  const sparkMat = () => new THREE.ShaderMaterial({ ...LIT_ADD, transparent: true, depthWrite: false, uniforms: {}, vertexShader: 'attribute vec4 ip,iv;varying float l;varying vec2 q;void main(){l=ip.w;q=position.xy*2.;if(ip.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 a=modelViewMatrix*vec4(ip.xyz,1.);vec3 v=(viewMatrix*vec4(iv.xyz,0.)).xyz;vec2 d=length(v.xy)>.01?normalize(v.xy):vec2(1.,0.);float s=.009;float L=s+length(v.xy)*.022;a.xy+=d*position.x*L*2.+vec2(-d.y,d.x)*position.y*s*2.;gl_Position=projectionMatrix*a;}', fragmentShader: 'varying float l;varying vec2 q;void main(){float a=(1.-q.y*q.y)*(1.-q.x*q.x);vec3 c=mix(vec3(1.1,.25,.02),vec3(3.2,1.7,.45),smoothstep(.1,.7,l));gl_FragColor=vec4(c*a*min(1.,l*3.),1.);}' });
  const N = MAX, sgeo = new THREE.InstancedBufferGeometry(); sgeo.index = plane.index; sgeo.setAttribute('position', plane.attributes.position); const data = new Float32Array(N * 8), ib = new THREE.InstancedInterleavedBuffer(data, 8); ib.setUsage(THREE.DynamicDrawUsage); sgeo.setAttribute('ip', new THREE.InterleavedBufferAttribute(ib, 4, 0)); sgeo.setAttribute('iv', new THREE.InterleavedBufferAttribute(ib, 4, 4)); sgeo.instanceCount = nome === 'cinema' ? N : 3000;
  const sparks = new THREE.Mesh(sgeo, sparkMat()); sparks.frustumCulled = false; sparks.renderOrder = 16; scene.add(sparks); let head = 0;

  // ---- cinema: WebGPU sparks and a smoke volume that is really integrated, lit and shadowed ----
  let G = null, smoke, dens, origin = [0, 0, 0];
  if (nome === 'cinema') {
    G = await gpu();
    dens = new THREE.Data3DTexture(new Uint8Array(GRID[0] * GRID[1] * GRID[2]), ...GRID); dens.format = THREE.RedFormat; dens.minFilter = dens.magFilter = THREE.LinearFilter; dens.unpackAlignment = 1; dens.needsUpdate = true;
    smoke = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ ...paint, side: THREE.BackSide, forceSinglePass: false, uniforms: { D: { value: dens }, lo: { value: V() }, sz: { value: V(...GRID).multiplyScalar(CELL) }, cam: { value: V() }, pv: { value: new THREE.Matrix4() }, lp: lamp.p, lc: lamp.c }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: 'precision highp sampler3D;uniform sampler3D D;uniform vec3 lo,sz,cam,lp,lc;uniform mat4 pv;varying vec3 w;' + NZ + `
      float d(vec3 p){vec3 q=(p-lo)/sz;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 0.;vec3 e=smoothstep(vec3(0.),vec3(.12,.001,.12),q)*smoothstep(vec3(1.),vec3(.88,.75,.88),q);float v=texture(D,q).r;if(v<.02)return 0.;return clamp(v*1.8-fbm(p*3.1)*.9,0.,1.)*e.x*e.y*e.z;}
      void main(){vec3 rd=normalize(w-cam),a=(lo-cam)/rd,b=(lo+sz-cam)/rd,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,.1)),t1=min(min(mx.x,mx.y),mx.z);if(t1<=t0)discard;
       float t=t0+hh(vec3(gl_FragCoord.xy,1.))*.1,al=0.,first=-1.;vec3 col=vec3(0.);for(int i=0;i<90;i++){if(t>t1||al>.96)break;vec3 p=cam+rd*t;float v=d(p);if(v>.01){float s=d(p+vec3(-.15,.34,.1))+d(p+vec3(-.3,.7,.2)),sun=exp(-s*2.4);vec3 c=vec3(.07,.075,.095)+vec3(.55,.50,.47)*sun+lc*exp(-length(p-lp)*.75)*exp(-d(p+normalize(lp-p)*.3)*3.);float k=1.-exp(-v*.11*24.);col+=(1.-al)*k*c;al+=(1.-al)*k;if(first<0.&&al>.15)first=t;}t+=.11;}
       if(al<.01)discard;gl_FragColor=vec4(col,al);vec4 k=pv*vec4(cam+rd*(first<0.?t1:first),1.);gl_FragDepth=clamp(k.z/k.w*.5+.5,0.,1.);}` }));
    smoke.frustumCulled = false; smoke.renderOrder = 8; scene.add(smoke);
  }
  const chispas = (p, n, sp, o = {}) => { const a = new Float32Array(n * 8); for (let i = 0; i < n; i++) { const d = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(sp * Math.pow(Math.random(), o.pow ?? .6)); if (o.up) d.y = Math.abs(d.y) * o.up; if (o.dir) d.addScaledVector(o.dir, rand(0, o.along || 0)); const q = o.to ? p.clone().lerp(o.to, Math.random()) : p; a.set([q.x + rand(-.1, .1), Math.max(.05, q.y + rand(-.1, .1)), q.z + rand(-.1, .1), rand(.2, o.life ?? 1), d.x, d.y, d.z, 0], i * 8); }
    if (G) G.burst(a); else for (let i = 0; i < n; i++) { data.set(a.subarray(i * 8, i * 8 + 8), head * 8); head = (head + 1) % 3000; } };
  const jato = (p, r, v, push, life) => G && src.push({ p: p.clone(), r, v: v.clone(), push, t: 0, life });

  // ---- the air bends, and the drawn look of the frame steps aside ----
  const post = g.post, rt = new THREE.WebGLRenderTarget(post.w, post.h, { type: THREE.HalfFloatType, depthBuffer: false });
  const warp = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, asp: { value: 1 }, time: { value: 0 }, S: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, K: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float asp,time;uniform vec4 S[8],K[8];void main(){vec2 o=vec2(0.);for(int i=0;i<8;i++){vec4 s=S[i],k=K[i];if(k.x<=0.)continue;vec2 d=(v-s.xy)*vec2(asp,1.);float r=length(d)/max(s.z,1e-4);vec2 n=d/max(length(d),1e-4)/vec2(asp,1.);if(k.y<.5){float x=(r-s.w)/.16;o-=n*exp(-x*x)*k.x*.03;}else{float m=smoothstep(1.,0.,r);o+=vec2(sin(v.y*120.+time*23.)+sin(v.y*63.-time*31.),cos(v.x*95.+time*19.))*m*k.x*.0016;}}gl_FragColor=texture2D(t,v+o);}' });
  const pass = post.pass.bind(post); post.pass = (m, out) => { if (m === post.comp) { warp.uniforms.t.value = post.rt.texture; warp.uniforms.asp.value = post.w / post.h; pass(warp, rt); post.comp.uniforms.tC.value = rt.texture; } pass(m, out); };
  let escuro = 0; const render = post.render.bind(post); post.render = (s, c, o) => { Object.assign(post.fx, { mundo: 0, speed: 0, impact: 0, seco: .6, flash: Math.min(post.fx.flash, .05), dark: escuro * Y.dark }); render(s, c, o); };
  const onda = (p, size, life, str = 1, wait = 0) => warps.push({ p: p.clone(), size, life, str: str * Y.warp, kind: 0, t: -wait });
  const calor = (p, size, life, str = 1) => warps.push({ p: p.clone(), size, life, str: str * Y.warp, kind: 1, t: 0 });

  // ---- the staging, on the art's own clock ----
  let S = 0, last = null, clk = 0, time = 0, path = null, flash = 0, after = 0; const at = V(), PARTS = ['shL', 'shR', 'foL', 'foR', 'haR', 'chest', 'hips', 'ftL', 'ftR'];
  const corpo = (P, n, w, life) => { for (let i = 0; i < n; i++) { const a = P.rig.world(PARTS[Math.floor(rand(0, 9))]), b = Math.random() < .25 ? V(a.x + rand(-.8, .8), .03, a.z + rand(-.8, .8)) : P.rig.world(PARTS[Math.floor(rand(0, 9))]).add(V(rand(-.3, .3), rand(-.3, .3), rand(-.3, .3))); raio(a, b, w, life, { branch: 1, amp: .2 }); } };
  const act = dt => {
    const P = g.player, B = g.boss, art = P.st === 'art' && P.artId === 'raijin', k = art ? P.t * P.artRate : 9, chest = P.pos.clone().setY(1.15);
    if (art && k < .22) {
      if (S === 0) { S = 1; if (G) origin = [(P.pos.x + B.pos.x) / 2 - GRID[0] * CELL / 2, -.02, (P.pos.z + B.pos.z) / 2 - GRID[2] * CELL / 2]; calor(P.pos.clone().setY(.3), 1.8, 1, 1); queimado(P.pos, 1.8, 1.8, 0); }
      if ((clk -= dt) < 0) { clk = nome === 'sombrio' ? .045 : .016; corpo(P, 1, Y.w * .4, rand(.05, .1)); disco(P.pos, Y.halo, 3.2, .1, .5); luz(chest, Y.halo, 5, .1, 3.5);
        if (Math.random() < .25) { const f = P.pos.clone().add(V(rand(-.6, .6), .1, rand(-.6, .6))); G ? jato(f, .3, V(rand(-1, 1), 1, rand(-1, 1)), 0, .08) : fumo(f, rand(.5, .9), .8, V(rand(-.6, .6), .4, rand(-.6, .6)), nome === 'semi' ? '#8a7466' : '#4a4038', .45); chispas(f, nome === 'sombrio' ? 2 : 6, 1.6, { up: 2, life: .6 }); } }
      return;
    }
    if (S === 1 && art) {
      S = 2; const d = P.toBoss(), D = P.pos.distanceTo(B.pos), from = P.pos.clone(), to = from.clone().addScaledVector(d, D + 2.4), s = V(-d.z, 0, d.x), yaw = Math.atan2(d.x, d.z); path = { from, to, d }; after = .5;
      const a = from.clone().setY(1.15), b = to.clone().setY(1.05), L = a.distanceTo(b); luz(a.clone().lerp(b, .5), Y.halo, 22, .35, 8); onda(a, 3.2, .4, .8);
      queimado(from.clone().lerp(to, .5), 1.1, L * 1.05, yaw); for (let i = 0; i < 5; i++) disco(from.clone().lerp(to, i / 4), Y.halo, 3.4, .5, .8);
      if (nome === 'sombrio') { raio(a, b, Y.w * 1.6, .28, { amp: .12 }); raio(a.clone().setY(.1), b.clone().setY(.1), Y.w, .4, { amp: .2 }); }
      else { raio(a, b, Y.w * 1.8, .42, { amp: .13 }); raio(a.clone().addScaledVector(s, .2).setY(.9), b.clone().addScaledVector(s, -.15), Y.w, .34, { amp: .2 }); raio(a.clone().setY(.35), b.clone().setY(.2), Y.w * .8, .5, { halo: Y.alt, amp: .18 }); if (nome === 'cinema') raio(a.clone().setY(1.7), b.clone().setY(1.6), Y.w * .7, .3, { amp: .22 }); }
      chispas(from.clone().setY(.15), nome === 'cinema' ? 500 : nome === 'semi' ? 140 : 45, 4, { to: to.clone().setY(.15), up: 1.8, dir: d, along: 3 });
      for (let i = 0; i < 7; i++) { const p = from.clone().lerp(to, (i + .5) / 7); if (G) jato(p.clone().addScaledVector(s, rand(-.3, .3)).setY(.2), rand(.4, .65), d.clone().multiplyScalar(1.8).setY(rand(1, 2.2)), 1.1, .22); else fumo(p.clone().setY(.35), rand(1, 1.6), 1.1, d.clone().multiplyScalar(1.5).add(V(rand(-1, 1), rand(.2, .8), rand(-1, 1))), nome === 'semi' ? '#8a7466' : '#453c36', nome === 'semi' ? .6 : .8, i * .012); }
      if (nome === 'sombrio') for (let i = 0; i < 5; i++) chunks(from.clone().lerp(to, i / 4).setY(.1), 4, 5);
    }
    if (S === 2 && art && k >= .341) {
      S = 3; after = 1.1; const c = B.pos.clone().setY(1.2 + B.alt), to = g.cam.position.clone().sub(c).normalize(), f = B.pos.clone().setY(0); at.copy(c); flash = 1;
      queimado(f, 4.2, 4.2, rand(0, 6)); luz(c, Y.core, 40, .3, 9); luz(c, Y.halo, 26, .8, 7); disco(f, Y.halo, 7, .5, .7); onda(c, 6, .5, 1.3); calor(c, 3.2, 1.1, 1);
      if (nome === 'sombrio') {
        clarao(c.clone().addScaledVector(to, .5), Y.halo, 3, .22, 1.3); raio(c.clone().add(V(rand(-1.5, 1.5), 9, rand(-1.5, 1.5))), c, Y.w * 2.2, .38, { amp: .11, branch: 8 });
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + rand(0, .5); raio(f.clone().setY(.08), f.clone().add(V(Math.cos(a) * rand(1.6, 3), .05, Math.sin(a) * rand(1.6, 3))), Y.w * .8, rand(.25, .5), { branch: 2 }); }
        chunks(f.clone().setY(.2), 34, 9); chispas(c, 110, 7, { life: 1.3, up: 1.4 });
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, d = V(Math.cos(a), 0, Math.sin(a)); fumo(f.clone().addScaledVector(d, .6).setY(.4), rand(1.3, 2.2), rand(1.2, 1.7), d.multiplyScalar(rand(3, 6)).setY(rand(.3, 1.4)), '#54483f', 1, rand(0, .07)); }
      } else {
        clarao(c.clone().addScaledVector(to, .6), Y.halo, nome === 'cinema' ? 7 : 5.5, .4, nome === 'cinema' ? 2.2 : 1.7);
        raio(c.clone().add(V(rand(-1, 1), 8, rand(-1, 1))), c, Y.w * 1.9, .4, { amp: .1 });
        const n = nome === 'cinema' ? 8 : 5; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rand(-.3, .3), floor = i % 2, e = c.clone().add(V(Math.cos(a) * rand(1.6, 3), floor ? -c.y + .05 : rand(-.6, 1.9), Math.sin(a) * rand(1.6, 3))); raio(c, e, Y.w * rand(.8, 1.4), rand(.25, .6), { halo: i % 4 === 3 ? Y.alt : Y.halo, branch: 3, wait: rand(0, .05) }); }
        chispas(c, nome === 'cinema' ? 1500 : 320, nome === 'cinema' ? 12 : 9, { life: 1.1, pow: .4 });
        for (let i = 0; i < (nome === 'cinema' ? 12 : 12); i++) { const a = i / 12 * 6.283, d = V(Math.cos(a), 0, Math.sin(a)); if (G) jato(f.clone().addScaledVector(d, .6).setY(.4), .75, d.clone().multiplyScalar(4.6).setY(1.6), 0, .34); else fumo(f.clone().addScaledVector(d, .5).setY(.5), rand(1.2, 2), rand(1, 1.5), d.multiplyScalar(rand(3, 5)).setY(rand(.5, 1.8)), '#8f786a', .7, rand(.02, .1)); }
        chunks(f.clone().setY(.2), 12, 7);
      }
    }
    // the charge leaves him crackling, and arcs run over the burnt floor for a while
    if (S >= 2 && after > 0) { after -= dt; if ((clk -= dt) < 0) { clk = nome === 'sombrio' ? .09 : .05; corpo(P, 1, Y.w * .3, .06); if (path && Math.random() < .6) { const p = path.from.clone().lerp(path.to, Math.random()).setY(.05); raio(p, p.clone().add(V(rand(-1, 1), rand(0, .3), rand(-1, 1))), Y.w * .3, .08, { branch: 1 }); } } } else if (!art && S) S = 0;
  };
  let seen = 0;
  return async () => {
    const P = g.player, dt = last === null ? 1 / 60 : Math.min(1 / 30, Math.max(0, P.time - last)); last = P.time; time += dt;
    act(dt); if (S) seen = 1.4; seen = Math.max(0, seen - dt); escuro += ((S && (S < 3 || after > .35) ? 1 : 0) - escuro) * Math.min(1, dt * 7); flash = Math.max(0, flash - dt * 1.8);
    lamp.p.value.copy(at); lamp.c.value.set(Y.halo.r, Y.halo.g, Y.halo.b).multiplyScalar(flash * flash * .7);
    for (let i = live.length; i--;) { const o = live[i]; o.t += dt; if (o.t < 0) continue; if (o.t >= o.life) { scene.remove(o.m); o.m.material.dispose(); if (o.m.geometry !== plane) o.m.geometry.dispose(); live.splice(i, 1); continue; } o.m.visible = true; o.fn(o.t / o.life, o.t); }
    for (let i = warps.length; i--;) if ((warps[i].t += dt) >= warps[i].life) warps.splice(i, 1);
    const U = warp.uniforms; U.time.value = time; const cam = g.cam; cam.updateMatrixWorld(); const th = Math.tan(cam.fov * Math.PI / 360); U.K.value.forEach(x => x.set(0, 0, 0, 0)); let n = 0; for (const w of warps) { if (w.t < 0 || n > 7) continue; const q = w.p.clone().project(cam); if (q.z > 1) continue; const k = w.t / w.life; U.S.value[n].set(q.x * .5 + .5, q.y * .5 + .5, w.size / (2 * th * w.p.distanceTo(cam.position)), w.kind ? 0 : 1 - Math.pow(1 - k, 2.5)); U.K.value[n].set(w.str * (w.kind ? Math.min(1, (1 - k) * 3) : 1 - k), w.kind, 0, 0); n++; }
    if (!dt) return;
    if (G) {
      for (let i = src.length; i--;) if ((src[i].t += dt) >= src[i].life) src.splice(i, 1);
      const r = await G.step(dt, time, [at.x, at.y, at.z, flash * 20], origin, src.map(s => [s.p.x, s.p.y, s.p.z, s.r, s.v.x, s.v.y, s.v.z, s.push]));
      data.set(r.parts); dens.image.data.set(r.dens); dens.needsUpdate = true;
      const u = smoke.material.uniforms; u.lo.value.fromArray(origin); smoke.position.fromArray(origin).addScaledVector(u.sz.value, .5); smoke.scale.copy(u.sz.value); u.cam.value.copy(cam.position); u.pv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    } else for (let i = 0; i < 3000; i++) { const o = i * 8; if (data[o + 3] <= 0) continue; data[o + 3] -= dt; const f = Math.exp(-1.7 * dt); data[o + 4] *= f; data[o + 5] = data[o + 5] * f - 7 * dt; data[o + 6] *= f; for (let j = 0; j < 3; j++) data[o + j] += data[o + 4 + j] * dt; if (data[o + 1] < .03) { data[o + 1] = .03; data[o + 5] = Math.abs(data[o + 5]) * .35; } }
    ib.needsUpdate = true;
  };
}
