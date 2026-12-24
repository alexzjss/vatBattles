// The realistic effects (style "semirrealista"): fractal lightning, light that falls on the floor, soft smoke and wind with volume. Nothing bends the picture.
// No ink line and no flat paint: a white-hot thread in a halo, smoke that is shaded and lit. Mixed into VFX.
import * as THREE from 'three';
import { LIT_ADD, lights } from '../render/cel.js'; import { paint } from './power.js'; import { V, rand } from '../core/math.js';
const MAXP = 800, C = c => c?.isColor ? c : new THREE.Color(c);
/** the colours of a bolt: what glows round it and what burns in the middle */
export const FAISCA = { ouro: { halo: '#ff8600', core: '#ffd766' }, raio: { halo: '#2f7bff', core: '#cfe6ff' } };
const NZ = `float hh(vec3 i){return fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.55);}float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm3(vec3 p){return vn3(p)*.55+vn3(p*2.1+7.)*.29+vn3(p*4.3+3.)*.16;}`;
const VW = 'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
const add = { ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true };
const BOLT = 'varying vec2 v;uniform vec3 halo,core;uniform float k;void main(){float d=abs(v.y);vec3 c=halo*(exp(-d*6.)*.85+exp(-d*2.6)*.035)*(1.-smoothstep(.85,1.,d))+core*smoothstep(.16,.03,d)*1.15;gl_FragColor=vec4(c*v.x*k,1.);}';
const GLOW = 'varying vec2 v;uniform vec3 c;uniform float k;void main(){float r=length(v-.5)*2.;gl_FragColor=vec4(c*k*pow(max(0.,1.-r),2.4),1.);}';
const FLARE = 'varying vec2 v;uniform vec3 c;uniform float k;void main(){vec2 q=(v-.5)*2.;float r=length(q),a=exp(-r*r*22.)*1.6+exp(-r*4.5)*.35+exp(-abs(q.y)*70.)*exp(-abs(q.x)*3.2)*.7;gl_FragColor=vec4(mix(c,vec3(1.),exp(-r*r*40.))*a*k*(1.-smoothstep(.8,1.,r)),1.);}';
const SMOKE = NZ + 'varying vec2 v;varying vec3 w;uniform float t,k,s;uniform vec3 col,lp,lc;void main(){vec2 q=(v-.5)*2.;vec3 x=vec3(q*1.7+s,t*.7);float n=fbm3(x+fbm3(x*1.6)*1.2),r=length(q)+(.55-n)*1.5,a=smoothstep(1.,.15,r)*smoothstep(1.,.75,length(q))*k;if(a<.01)discard;float top=fbm3(x+vec3(-.18,.28,0.)+fbm3(x*1.6)*1.2),sh=clamp(.6+(n-top)*3.2+q.y*.3,0.,1.3);vec3 c=col*(.45+sh)+lc*exp(-length(w-lp)*.8)*(.35+sh);gl_FragColor=vec4(c*a,a);}';
/** a wall of turning air: long torn streaks, thin where it faces the eye so what is inside stays in sight */
const WIND = NZ + `varying vec2 v;varying vec3 w,nr,ey;uniform float t,k,s,turn;uniform vec3 col,lite;
void main(){float a=v.x*6.28318+v.y*5.5-t*turn;vec2 cs=vec2(cos(a),sin(a));float n=fbm3(vec3(cs*2.6+s,v.y*3.2-t*2.4)),m=fbm3(vec3(cs*7.+s,v.y*13.-t*5.));
 float st=smoothstep(.46,.78,n*.72+m*.42),edge=smoothstep(0.,.09,v.y)*smoothstep(1.,.62,v.y),f=abs(dot(normalize(nr),normalize(ey))),al=st*edge*k*(.38+.55*(1.-f));if(al<.01)discard;
 vec3 c=mix(col,lite,smoothstep(.58,.8,m*.5+n*.55))*(.75+.4*v.y);gl_FragColor=vec4(c*al,al);}`;
const WVS = 'varying vec2 v;varying vec3 w,nr,ey;uniform float t,s;void main(){v=uv;vec3 p=position;float b=sin(p.y*7.-t*9.+s)*.07+sin(p.y*17.+t*13.)*.03;p.xz*=1.+b;p.x+=sin(p.y*3.4-t*4.+s)*.09*p.y;vec4 mv=modelViewMatrix*vec4(p,1.);nr=normalMatrix*normal;ey=-mv.xyz;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*mv;}';

function fractal(a, b, amp, lv) { let P = [a, b]; for (let l = 0; l < lv; l++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], L = p.distanceTo(q), m = p.clone().lerp(q, rand(.35, .65)); m.x += rand(-1, 1) * L * amp; m.y = Math.max(.03, m.y + rand(-1, 1) * L * amp); m.z += rand(-1, 1) * L * amp; Q.push(m, q); } P = Q; } return P; }

export const Real = {
  /** a mesh of one kind, reused */
  real_(kind, geo, mat, order) { const pool = (this.reais ||= {})[kind] ||= []; let m = pool.find(x => !x.visible && !x.held); if (!m) { m = new THREE.Mesh(geo(), mat()); m.frustumCulled = false; this.scene.add(m); pool.push(m); } m.visible = true; m.renderOrder = order; m.rotation.set(0, 0, 0); m.scale.setScalar(1); return m; },
  quad_() { return this.quadG ||= new THREE.PlaneGeometry(1, 1); },

  /** lightning from a to b: a main thread, branches that taper to nothing, redrawn thirty times a second. o: halo, core, branch, amp (how crooked), wait */
  relampago(a, b, w, life, o = {}) {
    const Q = o.perto && this.olhos; if (Q) { if (Math.random() < .5) return; const d = Q.d.clone().multiplyScalar(-1.5).addScaledVector(Q.s, -.7); a = a.clone().add(d); b = b.clone().add(d); } /* behind him while the lens is on his face */
    const m = this.real_('raio', () => { const g = new THREE.BufferGeometry(), X = new Uint16Array(MAXP * 6); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(MAXP * 4), 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(X, 1).setUsage(THREE.DynamicDrawUsage)); return g; },
      () => new THREE.ShaderMaterial({ ...add, uniforms: { halo: { value: new THREE.Color() }, core: { value: new THREE.Color() }, k: { value: 0 } }, vertexShader: VW, fragmentShader: BOLT }), 15);
    const u = m.material.uniforms; u.halo.value.set(o.halo || FAISCA.ouro.halo); u.core.value.set(o.core || FAISCA.ouro.core); m.visible = !o.wait;
    a = a.clone(); b = b.clone(); let last = -1, base = null; const nb = o.branch ?? (this.low ? 1 : 3), wait = o.wait || 0;
    const build = () => {
      const L = a.distanceTo(b); if (!base || Math.random() < .35) base = fractal(a, b, o.amp ?? .16, 6);
      const main = base.map(p => V(p.x + rand(-1, 1) * .012 * L, p.y + rand(-1, 1) * .012 * L, p.z + rand(-1, 1) * .012 * L)), lines = [{ pts: main, w, k: 1 }];
      for (let n = 0; n < nb; n++) { const j = Math.floor(rand(2, main.length - 3)), p = main[j], d = main[j + 2].clone().sub(p).normalize().add(V(rand(-1, 1), rand(-.8, 1), rand(-1, 1)).multiplyScalar(.9)).normalize(), end = p.clone().addScaledVector(d, L * rand(.1, .32)); end.y = Math.max(.03, end.y); const br = fractal(p, end, .2, 4); lines.push({ pts: br, w: w * .5, k: .65, taper: 1 }); if (Math.random() < .5) { const q = br[6]; lines.push({ pts: fractal(q, q.clone().add(V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(L * .09)), .24, 3), w: w * .25, k: .45, taper: 1 }); } }
      const g = m.geometry, P = g.attributes.position.array, U = g.attributes.uv.array, X = g.index.array, eye = this.cam.position, S = V(), D = V(); let v = 0, x = 0;
      for (const { pts, w, k, taper } of lines) { const n = pts.length; if (v + n * 2 > MAXP * 2) break; const at = v; for (let j = 0; j < n; j++) { const t = j / (n - 1), p = pts[j]; D.subVectors(pts[Math.min(n - 1, j + 1)], pts[Math.max(0, j - 1)]); S.subVectors(eye, p); S.crossVectors(D, S).normalize(); const h = w * 9 * (taper ? 1 - t * .9 : .35 + .65 * Math.sin(Math.PI * (.08 + t * .84))) * rand(.8, 1.2) * Math.min(1, Math.max(.16, (eye.distanceTo(p) - 1) / 8)); /* close to the lens a bolt stays a thread */ for (const s of [1, -1]) { P[v * 3] = p.x + S.x * h * s; P[v * 3 + 1] = p.y + S.y * h * s; P[v * 3 + 2] = p.z + S.z * h * s; U[v * 2] = k; U[v * 2 + 1] = s; v++; } } for (let j = 0; j < n - 1; j++) { const q = at + j * 2; X[x++] = q; X[x++] = q + 2; X[x++] = q + 1; X[x++] = q + 1; X[x++] = q + 2; X[x++] = q + 3; } }
      g.setDrawRange(0, x); g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.index.needsUpdate = true;
    };
    const h = this.run(m, life + wait, (k, m, u, t = 0) => { if (t < wait) { m.visible = false; u.k.value = 0; return; } m.visible = true; const f = Math.floor(t * 30); if (f === last) return; last = f; build(); u.k.value = Math.pow(1 - (t - wait) / life, .7) * (Math.random() < .2 ? rand(.2, .5) : rand(.75, 1.15)); }); h.ink = 1; return h;
  },

  /** the pool of light a great discharge leaves on the floor */
  chao(p, col, size, life, k = 1) { const m = this.real_('chao', () => this.quad_(), () => new THREE.ShaderMaterial({ ...add, uniforms: { c: { value: new THREE.Color() }, k: { value: 0 } }, vertexShader: VW, fragmentShader: GLOW }), 9); m.material.uniforms.c.value.set(col); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .025, p.z); m.scale.setScalar(size); this.run(m, life, (t, m, u) => { u.k.value = k * .2 * Math.pow(1 - t, 1.5) * rand(.7, 1.1); }); },
  /** the glare of it in the lens */
  brilho(p, col, size, life, k = 1.6) { const m = this.real_('brilho', () => this.quad_(), () => new THREE.ShaderMaterial({ ...add, depthTest: false, uniforms: { c: { value: new THREE.Color() }, k: { value: 0 } }, vertexShader: VW, fragmentShader: FLARE }), 18); m.material.uniforms.c.value.set(col); m.position.copy(p); this.run(m, life, (t, m, u) => { u.k.value = k * .4 * Math.pow(1 - t, 2.6); m.quaternion.copy(this.cam.quaternion); m.scale.setScalar(size * (.6 + t * .6)); }); },
  /** light thrown on the fighters and the arena */
  clareia(p, col, i, life, range) { lights.flash(p, col, i * .22, life, range); },

  /** a soft lit puff of dust or smoke. o: col, dens, wait, lit (a light it catches: { p, c }) */
  fumaca(p, size, life, vel, o = {}) {
    if (this.low && Math.random() < .5) return;
    const m = this.real_('fumaca', () => this.quad_(), () => new THREE.ShaderMaterial({ ...paint, uniforms: { t: { value: 0 }, k: { value: 0 }, s: { value: 0 }, col: { value: new THREE.Color() }, lp: { value: V() }, lc: { value: new THREE.Color(0, 0, 0) } }, vertexShader: VW, fragmentShader: SMOKE }), 10);
    const u = m.material.uniforms, wait = o.wait || 0, dens = o.dens ?? .7, v = vel.clone(), at = p.clone(), rot = rand(6.28); u.col.value.set(o.col || '#8a7466'); u.s.value = rand(60); u.k.value = 0; u.lp.value.copy(o.lit?.p || at); u.lc.value.set(0, 0, 0); if (o.lit) u.lc.value.set(o.lit.c);
    let prev = wait; this.run(m, life + wait, (_, m, u, tt = 0) => { if (tt < wait) { u.k.value = 0; return; } const dt = tt - prev, k = (tt - wait) / life; prev = tt; at.addScaledVector(v, dt); v.multiplyScalar(Math.exp(-3 * dt)); v.y += dt * .5; u.t.value = tt; u.k.value = dens * Math.min(1, k * 9) * Math.pow(Math.max(0, 1 - k), 1.2); u.lc.value.multiplyScalar(Math.exp(-3 * dt)); m.position.copy(at); m.quaternion.copy(this.cam.quaternion); m.rotateZ(rot); m.scale.setScalar(size * (.7 + Math.sqrt(Math.max(0, k)) * 1.1)); });
  },

  /** a whirlwind that lives as long as it is told: set(pos, scale, colours), end(). Three walls of streaked air */
  ventania(pal) {
    const geo = () => new THREE.CylinderGeometry(1, .26, 1, 48, 20, true).translate(0, .5, 0);
    const walls = (this.low ? [[1, 4.2, 9], [.6, 3.4, 13]] : [[1.15, 4.4, 8], [.78, 4, 12], [.44, 3.2, 17]]).map(([r, h, turn], i) => { const m = this.real_('vento', geo, () => new THREE.ShaderMaterial({ ...paint, uniforms: { t: { value: 0 }, k: { value: 0 }, s: { value: 0 }, turn: { value: 9 }, col: { value: new THREE.Color() }, lite: { value: new THREE.Color() } }, vertexShader: WVS, fragmentShader: WIND }), 11 + i); m.held = true; const u = m.material.uniforms; u.s.value = rand(40); u.turn.value = turn; return { m, r, h }; });
    const pos = V(); let s = .01, t = 0, gone = 0;
    const tint = P => { const a = C(P.a); for (const { m } of walls) { m.material.uniforms.col.value.set('#56707a').lerp(a, .42); m.material.uniforms.lite.value.set('#e4f2f2').lerp(a, .22); } };
    tint(pal);
    const draw = k => { for (const { m, r, h } of walls) { m.position.copy(pos).setY(.02); m.scale.set(r * s, h * s * .95, r * s); m.material.uniforms.t.value = t; m.material.uniforms.k.value = k; } };
    return {
      set: (p, scale, P, dt) => { pos.copy(p); s = scale; t += dt; if (P) tint(P); draw(Math.min(1, t * 4)); },
      end: () => { if (gone) return; gone = 1; const s0 = s; const o = this.run(walls[0].m, .4, k => { t += 1 / 60; s = s0 * (1 + k * .7); draw(1 - k); walls[0].m.visible = true; }, () => { for (const w of walls) { w.m.visible = false; w.m.held = false; } }); o.ink = 1; },
      drop: () => { for (const w of walls) { w.m.visible = false; w.m.held = false; } },
    };
  },
  warmReal(p, q) { this.relampago(p, q, .02, .1); this.chao(p, '#fff', .1, .1); this.brilho(p, '#fff', .1, .1); this.fumaca(p, .1, .1, V()); const w = this.ventania({ a: '#ffffff' }); w.set(p, .1, null, .1); w.drop(); },
};
