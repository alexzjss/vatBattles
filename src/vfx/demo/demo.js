// Demonstração no Raijin: 1 folhas desenhadas, 2 malhas 3D, 3 distorção do ar, 5 simulação em WebGPU. Carregada só por tools/demo.mjs.
import * as THREE from 'three';
import { paint } from '../power.js'; import { folhas } from './folhas.js'; import { gpu, GRID, CELL, MAX } from './gpu.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a);

export async function demo(g, comGpu) {
  const scene = g.fx.scene, T = folhas(), live = [], warps = [], src = [];
  // the effects in use today step aside, so that only the new ones are seen (the painted world and the weapon's trail stay)
  const nada = () => ({ life: 0, t: 0, fn() { } }); for (const k of ['risca', 'bolt', 'ring', 'sparks']) g.fx[k] = nada;

  // ---- 1: drawn sheets ----
  const quad = new THREE.PlaneGeometry(1, 1);
  const folha = (tex, p, size, life, o = {}) => {
    const m = new THREE.Mesh(quad, new THREE.ShaderMaterial({ ...paint, uniforms: { tx: { value: T[tex] }, f: { value: 0 }, gain: { value: o.gain ?? 1.15 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D tx;uniform float f,gain;void main(){vec2 c=vec2(mod(f,4.),1.-floor(f/4.));vec4 t=texture2D(tx,(v*.996+.002+c)/vec2(4.,2.));if(t.a<.02)discard;gl_FragColor=vec4(t.rgb*gain,t.a);}' }));
    m.position.copy(p); m.renderOrder = o.order ?? 14; m.frustumCulled = false; scene.add(m);
    live.push({ m, t: -(o.wait || 0), life, fn: k => { m.material.uniforms.f.value = Math.min(7, Math.floor((o.loop ? (k * o.loop) % 1 : k) * 8)); m.quaternion.copy(g.cam.quaternion); m.rotateZ(o.rot ?? 0); m.scale.setScalar(size * (o.grow ? 1 + k * o.grow : 1)); } });
  };

  // ---- 2: meshes with volume, two or three flat tones and an ink hull ----
  const toon = (cols, hull = 0) => new THREE.ShaderMaterial({ transparent: true, depthWrite: !hull, side: hull ? THREE.BackSide : THREE.FrontSide, blending: paint.blending, blendSrc: paint.blendSrc, blendDst: paint.blendDst, blendSrcAlpha: paint.blendSrcAlpha, blendDstAlpha: paint.blendDstAlpha,
    uniforms: { a: { value: new THREE.Color(cols[0]) }, b: { value: new THREE.Color(cols[1]) }, c: { value: new THREE.Color(cols[2]) }, k: { value: 0 }, fat: { value: hull } },
    vertexShader: 'uniform float fat;varying vec3 n,e;varying vec3 q;void main(){vec3 p=position+normal*fat;q=p;vec4 mv=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;e=-mv.xyz;gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 a,b,c;uniform float k,fat;varying vec3 n,e,q;void main(){float h=fract(sin(dot(floor(q*7.),vec3(12.9,78.2,37.7)))*43758.5);if(h<smoothstep(.55,1.,k))discard;if(fat>0.){gl_FragColor=vec4(.012,.006,.004,1.);return;}float f=abs(dot(normalize(n),normalize(e)));vec3 col=mix(a,b,step(.45,f));col=mix(col,c,step(.82,f));gl_FragColor=vec4(col,1.);}' });
  const OURO = ['#a8530a', '#ffc62e', '#fff6c8'], AZUL = ['#12308f', '#4aa0ff', '#e8f6ff'];
  /** a tapered blade along a path of points: a diamond in section */
  const tira = (pts, w, flat = .45) => {
    const n = pts.length, P = [], idx = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1), d = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), s = V().crossVectors(d, Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), u = V().crossVectors(s, d), h = w * Math.pow(Math.sin(Math.PI * (.04 + t * .92)), .8) * (i % 2 ? 1.3 : .75); for (const [a, b] of [[1, 0], [0, flat], [-1, 0], [0, -flat]]) P.push(...pts[i].clone().addScaledVector(s, a * h).addScaledVector(u, b * h).toArray()); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(idx); q.computeVertexNormals(); return q;
  };
  const malha = (geo, cols, life, fn, outline = .028, wait = 0) => {
    const m = new THREE.Mesh(geo, toon(cols)), h = new THREE.Mesh(geo, toon(cols, outline)); m.add(h); m.renderOrder = 12; h.renderOrder = 11; m.frustumCulled = h.frustumCulled = false; m.visible = !wait; scene.add(m);
    const o = { m, t: -wait, life, fn: k => { m.material.uniforms.k.value = h.material.uniforms.k.value = k; fn?.(k, m); } }; live.push(o); return o;
  };
  const zig = (a, b, n, j) => Array.from({ length: n + 1 }, (_, i) => { const p = a.clone().lerp(b, i / n); if (i && i < n) p.add(V(rand(-j, j), rand(-j, j), rand(-j, j))); return p; });
  /** a bolt that is redrawn twelve times a second */
  const relampago = (a, b, w, life, cols = OURO, j = .28, n = 9) => { let last = -1; const o = malha(tira(zig(a, b, n, j), w), cols, life, (k, m) => { const f = Math.floor(o.t * 12); if (f === last) return; last = f; const q = tira(zig(a, b, n, j * (1 + k)), w * (1 - k * .6)); m.geometry.dispose(); m.geometry = m.children[0].geometry = q; }); };
  const lamina = (c, r, a0, a1, y, tilt, w) => tira(Array.from({ length: 22 }, (_, i) => { const a = a0 + (a1 - a0) * i / 21; return c.clone().add(V(Math.cos(a) * r, y + Math.sin(a) * r * tilt, Math.sin(a) * r)); }), w, .18);

  // ---- 3: the air bends ----
  const post = g.post, rt = new THREE.WebGLRenderTarget(post.w, post.h, { type: THREE.HalfFloatType, depthBuffer: false });
  const warp = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, asp: { value: post.w / post.h }, time: { value: 0 }, S: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, K: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D t;uniform float asp,time;uniform vec4 S[8],K[8];
    void main(){vec2 o=vec2(0.);float line=0.;for(int i=0;i<8;i++){vec4 s=S[i],k=K[i];if(k.x<=0.)continue;vec2 d=(v-s.xy)*vec2(asp,1.);float r=length(d)/max(s.z,1e-4);vec2 n=d/max(length(d),1e-4)/vec2(asp,1.);
      if(k.y<.5){float x=(r-s.w)/.16;float w=exp(-x*x);o-=n*w*k.x*.03;line+=w*k.x;}else{float m=smoothstep(1.,0.,r);o+=vec2(sin(v.y*120.+time*23.)+sin(v.y*63.-time*31.),cos(v.x*95.+time*19.))*m*k.x*.0016;}}
      vec4 c=texture2D(t,v+o);if(line>.01){c.r=mix(c.r,texture2D(t,v+o*1.05).r,.6);c.b=mix(c.b,texture2D(t,v+o*.95).b,.6);}gl_FragColor=c;}` });
  const pass = post.pass.bind(post); post.pass = (m, out) => { if (m === post.comp) { warp.uniforms.t.value = post.rt.texture; warp.uniforms.asp.value = post.w / post.h; pass(warp, rt); post.comp.uniforms.tC.value = rt.texture; } pass(m, out); };
  const onda = (p, size, life, str = 1, wait = 0) => warps.push({ p: p.clone(), size, life, str, kind: 0, t: -wait });
  const calor = (p, size, life, str = 1) => warps.push({ p: p.clone(), size, life, str, kind: 1, t: 0 });

  // ---- 5: particles and smoke from WebGPU ----
  let G = null, sparks, smoke, dens, origin = [0, 0, 0], vortex = [0, 0, 0, 0];
  if (comGpu) {
    G = await gpu();
    const geo = new THREE.InstancedBufferGeometry(); geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(MAX * 8), 8); ib.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('ip', new THREE.InterleavedBufferAttribute(ib, 4, 0)); geo.setAttribute('iv', new THREE.InterleavedBufferAttribute(ib, 4, 4)); geo.instanceCount = MAX;
    sparks = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...paint, depthTest: true, uniforms: {}, vertexShader: `attribute vec4 ip,iv;varying float l,kind;varying vec2 q;void main(){l=ip.w;kind=iv.w;q=position.xy*2.;if(ip.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 a=modelViewMatrix*vec4(ip.xyz,1.);vec3 v=(viewMatrix*vec4(iv.xyz,0.)).xyz;vec2 d=length(v.xy)>.01?normalize(v.xy):vec2(1.,0.);float s=(kind>.5?.035:.014)*min(1.,ip.w*3.);float L=s+length(v.xy)*(kind>.5?.004:.03);a.xy+=d*position.x*L*2.+vec2(-d.y,d.x)*position.y*s*2.;gl_Position=projectionMatrix*a;}`,
      fragmentShader: `varying float l,kind;varying vec2 q;void main(){float r=abs(q.x)+abs(q.y);if(r>1.)discard;if(kind>.5){gl_FragColor=vec4(r>.6?vec3(.01):vec3(.11,.08,.06),1.);return;}vec3 c=mix(vec3(.75,.16,.01),vec3(1.35,.6,.03),step(.25,l));c=mix(c,vec3(1.9,1.6,.7),step(.7,l));if(r>.72)c*=.25;gl_FragColor=vec4(c,1.);}` }));
    sparks.frustumCulled = false; sparks.renderOrder = 13; scene.add(sparks); sparks.userData.ib = ib;
    dens = new THREE.Data3DTexture(new Uint8Array(GRID[0] * GRID[1] * GRID[2]), ...GRID); dens.format = THREE.RedFormat; dens.minFilter = dens.magFilter = THREE.LinearFilter; dens.unpackAlignment = 1; dens.needsUpdate = true;
    const size = V(...GRID).multiplyScalar(CELL);
    smoke = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ ...paint, side: THREE.BackSide, forceSinglePass: false, uniforms: { D: { value: dens }, lo: { value: V() }, sz: { value: size }, cam: { value: V() }, pv: { value: new THREE.Matrix4() }, flash: { value: 0 }, at: { value: V() } },
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `precision highp sampler3D;uniform sampler3D D;uniform vec3 lo,sz,cam,at;uniform mat4 pv;uniform float flash;varying vec3 w;
      float hh(vec3 i){return fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.55);}float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float d(vec3 p){vec3 q=(p-lo)/sz;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 0.;vec3 e=smoothstep(vec3(0.),vec3(.1,.001,.1),q)*smoothstep(vec3(1.),vec3(.9,.8,.9),q);float v=texture(D,q).r;if(v<.02)return 0.;return v*(-.25+2.4*vn3(p*2.6-vec3(0.,p.x*0.,0.))+.35*vn3(p*7.))*e.x*e.y*e.z;}
      void main(){vec3 rd=normalize(w-cam),a=(lo-cam)/rd,b=(lo+sz-cam)/rd,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,.1)),t1=min(min(mx.x,mx.y),mx.z);if(t1<=t0)discard;
       float TH=.16,t=t0,peak=0.;bool hit=false;for(int i=0;i<110;i++){float v=d(cam+rd*t);peak=max(peak,v);if(v>TH){hit=true;break;}t+=.09;if(t>t1)break;}
       if(!hit)discard;float l=t-.09,h=t;for(int i=0;i<5;i++){float m=(l+h)*.5;if(d(cam+rd*m)>TH)h=m;else l=m;}vec3 p=cam+rd*h;const float e=.26;
       vec3 n=-normalize(vec3(d(p+vec3(e,0,0))-d(p-vec3(e,0,0)),d(p+vec3(0,e,0))-d(p-vec3(0,e,0)),d(p+vec3(0,0,e))-d(p-vec3(0,0,e)))+1e-5);
       float thick=0.;for(int i=1;i<=6;i++)thick+=d(p+rd*float(i)*.14);
       float lit=dot(n,normalize(vec3(-.4,.8,.3)))-d(p+vec3(-.2,.45,.15))*.9;vec3 c=vec3(.10,.08,.09);c=mix(c,vec3(.27,.22,.21),step(-.05,lit));c=mix(c,vec3(.58,.49,.42),step(.38,lit));
       float near=exp(-length(p-at)*.9)*flash;c=mix(c,vec3(1.25,.62,.08),step(.22,near*(.6+.6*dot(n,normalize(at-p)))));
       if(abs(dot(n,rd))<.22&&thick<.9)c=vec3(.008,.005,.006);
       float al=clamp(.82+thick*.2,0.,.97);gl_FragColor=vec4(c*al,al);vec4 k=pv*vec4(p,1.);gl_FragDepth=clamp(k.z/k.w*.5+.5,0.,1.);}` }));
    smoke.frustumCulled = false; smoke.renderOrder = 8; scene.add(smoke);
  }
  const jato = (p, r, v, push, life) => G && src.push({ p: p.clone(), r, v: v.clone(), push, t: 0, life });
  const chispas = (p, n, sp, o = {}) => { if (!G) return; const a = new Float32Array(n * 8); for (let i = 0; i < n; i++) { const d = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)); while (d.lengthSq() > 1) d.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)); d.normalize().multiplyScalar(sp * Math.pow(Math.random(), o.pow ?? .6)); if (o.up) d.y = Math.abs(d.y) * o.up; if (o.dir) d.addScaledVector(o.dir, rand(0, o.along || 0)); const q = o.to ? p.clone().lerp(o.to, Math.random()) : p; a.set([q.x + rand(-.1, .1), Math.max(.05, q.y + rand(-.1, .1)), q.z + rand(-.1, .1), rand(.25, o.life ?? 1), d.x, d.y, d.z, o.rock ? 1 : 0], i * 8); } G.burst(a); };

  // ---- the staging, on the art's own clock ----
  let S = 0, last = null, tick12 = 0, time = 0, path = null, flash = 0; const at = V();
  const update = dt => {
    time += dt; tick12 += dt; flash = Math.max(0, flash - dt * 1.6);
    for (let i = live.length; i--;) { const o = live[i]; o.t += dt; if (o.t < 0) { o.m.visible = false; continue; } o.m.visible = true; if (o.t >= o.life) { scene.remove(o.m); o.m.material.dispose(); live.splice(i, 1); continue; } o.fn(o.t / o.life); }
    for (let i = warps.length; i--;) if ((warps[i].t += dt) >= warps[i].life) warps.splice(i, 1);
    const U = warp.uniforms; U.time.value = time; const cam = g.cam; cam.updateMatrixWorld(); const th = Math.tan(cam.fov * Math.PI / 360);
    U.K.value.forEach(k => k.set(0, 0, 0, 0)); let n = 0; for (const w of warps) { if (w.t < 0 || n > 7) continue; const q = w.p.clone().project(cam); if (q.z > 1) continue; const k = w.t / w.life, dist = w.p.distanceTo(cam.position), r = w.size / (2 * th * dist); U.S.value[n].set(q.x * .5 + .5, q.y * .5 + .5, r, w.kind ? 0 : 1 - Math.pow(1 - k, 2.5)); U.K.value[n].set(w.str * (w.kind ? Math.min(1, (1 - k) * 3) : 1 - k), w.kind, 0, 0); n++; }
  };
  const act = () => {
    const P = g.player, B = g.boss; if (P.st !== 'art' || P.artId !== 'raijin') { S = 0; return; } const k = P.t * P.artRate, chest = P.pos.clone().setY(1.15);
    if (k < .22) {
      if (S === 0) { S = 1; calor(chest.clone().setY(.25), 1.6, 1.0, 1); if (G) origin = [(P.pos.x + B.pos.x) / 2 - GRID[0] * CELL / 2, -.02, (P.pos.z + B.pos.z) / 2 - GRID[2] * CELL / 2]; vortex = [P.pos.x, 0, P.pos.z, 26]; }
      if (tick12 > .012) { tick12 = 0; const a = rand(0, 6.28), back = g.cena?.d ? g.cena.d.clone().multiplyScalar(-.7).addScaledVector(g.cena.s, -.45) : V(); const q = chest.clone().add(back).add(V(Math.sin(a) * .65, rand(-.8, .7), Math.cos(a) * .65));
        folha('raio', q, rand(.8, 1.4), .09, { rot: rand(0, 6.28), order: 10 }); relampago(q, q.clone().add(V(rand(-.8, .8), rand(.2, 1.2), rand(-.8, .8))), .045, .1, Math.random() < .3 ? AZUL : OURO, .18, 5);
        const f = P.pos.clone().add(back).setY(.1); jato(f.add(V(Math.sin(a) * .5, 0, Math.cos(a) * .5)), .42, V(-Math.cos(a) * 1.8, 1.4, Math.sin(a) * 1.8), 0, .09); chispas(P.pos.clone().add(back).setY(.15), 8, 2.2, { up: 2.4, life: .8 }); }
      return;
    }
    if (S === 1) {
      S = 2; const d = P.toBoss(), D = P.pos.distanceTo(B.pos), from = P.pos.clone(), to = from.clone().addScaledVector(d, D + 2.4); path = { from, to, d }; vortex = [0, 0, 0, 0];
      const a = from.clone().setY(1.15), b = to.clone().setY(1.05), s = V(-d.z, 0, d.x);
      relampago(a, b, .2, .55, OURO, .34, 13); relampago(a.clone().addScaledVector(s, .35).setY(.6), b.clone().addScaledVector(s, -.3).setY(.5), .085, .5, AZUL, .3, 14); relampago(a.clone().addScaledVector(s, -.3).setY(1.7), b.clone().setY(1.5), .05, .4, OURO, .4, 12);
      onda(a, 3.6, .45, .9);
      for (let i = 0; i < 6; i++) { const p = from.clone().lerp(to, i / 6); if (!G) folha('fumaca', p.clone().addScaledVector(s, rand(-.7, .7)).setY(.4), rand(.9, 1.5), .75, { wait: i * .012, grow: .5, order: 9, gain: .9 }); folha('raio', p.clone().setY(rand(.8, 1.4)), 1.9, .3, { wait: i * .012, rot: rand(-.25, .25), loop: 2 }); }
      chispas(a, 380, 4.5, { to: b, up: 1.1, dir: d, along: 5 }); chispas(from.clone().setY(.1), 70, 6, { to: to.clone().setY(.1), up: 1, rock: 1, life: 1.4 });
      for (let i = 0; i < 6; i++) jato(from.clone().lerp(to, (i + .5) / 6).addScaledVector(s, rand(-.4, .4)).setY(.25), rand(.42, .68), d.clone().multiplyScalar(1.6).setY(rand(1.4, 2.8)), 1.4, .24);
    }
    if (S === 2 && k >= .341) {
      S = 3; const c = B.pos.clone().setY(1.2 + B.alt), to = g.cam.position.clone().sub(c).normalize(); at.copy(c); flash = 1; vortex = [c.x, c.y, c.z, 34];
      folha('impacto', c.clone().addScaledVector(to, .7), 2.7, .5, { grow: .35, order: 16 }); folha('impacto', c.clone().addScaledVector(to, -.9), 5.2, .5, { rot: .5, wait: .06, order: 9 });
      for (let i = 0; i < 9; i++) { const a = i * .7 + rand(0, .5); folha('raio', c.clone().add(V(Math.cos(a) * 1.5, rand(-.6, 1.4), Math.sin(a) * 1.5)), rand(1.4, 2.4), rand(.28, .5), { rot: a, loop: 2, wait: rand(0, .08) }); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + rand(-.1, .1), dir = V(Math.cos(a), 0, Math.sin(a)), r = rand(.8, 1.5), base = B.pos.clone().setY(0).addScaledVector(dir, r), tip = base.clone().addScaledVector(dir, rand(.35, .8)).setY(rand(.5, 1.5));
        malha(tira([base, base.clone().lerp(tip, .35), base.clone().lerp(tip, .7), tip], rand(.07, .15)), i % 4 ? OURO : AZUL, rand(.55, .85), (kk, m) => { m.position.set(dir.x * kk * .5, -Math.max(0, .12 - kk) * 8, dir.z * kk * .5); }, .025, rand(0, .05)); }
      for (const [r, y, tilt, spd, w, a0, cols] of [[1.5, 0, .45, 7, .2, 0, OURO], [2.1, .2, -.3, -5.5, .14, 2.1, OURO], [1.1, -.4, .2, 9, .1, 4, AZUL]]) { const c0 = V(); malha(lamina(c0, r, a0, a0 + 3.6, y, tilt, w), cols, .62, (kk, m) => { m.position.copy(c); m.rotation.y = spd * (1 - Math.pow(1 - kk, 2)) * .5; m.scale.setScalar(.55 + kk * .75); }); }
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + rand(0, .5); relampago(c, c.clone().add(V(Math.cos(a) * rand(1.8, 3), rand(-1, 2), Math.sin(a) * rand(1.8, 3))), .09, rand(.3, .55), i % 3 ? OURO : AZUL, .26, 8); }
      onda(c, 6.5, .55, 1.3); onda(c, 4.5, .5, .8, .13); calor(c, 3.5, 1.1, .8);
      chispas(c, 800, 12, { life: .9, pow: .35 }); chispas(B.pos.clone().setY(.15), 130, 7, { up: 1.6, rock: 1, life: 1.6 });
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, dir = V(Math.cos(a), .12, Math.sin(a)); jato(B.pos.clone().setY(.4).addScaledVector(dir, .6), .72, dir.clone().multiplyScalar(4.6).setY(1.3), 0, .3); }
      for (let i = 0; i < 7; i++) { const a = rand(0, 6.28); if (!G) folha('fumaca', B.pos.clone().add(V(Math.cos(a) * 1.7, rand(.2, .6), Math.sin(a) * 1.7)), rand(1.1, 2), rand(.7, 1), { grow: .6, wait: rand(.02, .1), order: 7, gain: .9 }); }
    }
  };
  /** once for every frame of the game, after it has moved */
  return async () => {
    const P = g.player, dt = last === null ? 1 / 60 : Math.min(1 / 30, Math.max(0, P.time - last)); last = P.time;
    act(); update(dt);
    if (!G || !dt) return;
    for (let i = src.length; i--;) if ((src[i].t += dt) >= src[i].life) src.splice(i, 1);
    const r = await G.step(dt, time, vortex, origin, src.map(s => [s.p.x, s.p.y, s.p.z, s.r, s.v.x, s.v.y, s.v.z, s.push]));
    const ib = sparks.userData.ib; ib.array.set(r.parts); ib.needsUpdate = true; dens.image.data.set(r.dens); dens.needsUpdate = true;
    const u = smoke.material.uniforms; u.lo.value.fromArray(origin); smoke.position.fromArray(origin).addScaledVector(u.sz.value, .5); smoke.scale.copy(u.sz.value); u.cam.value.copy(g.cam.position); u.pv.value.multiplyMatrices(g.cam.projectionMatrix, g.cam.matrixWorldInverse); u.flash.value = flash; u.at.value.copy(at);
  };
}
