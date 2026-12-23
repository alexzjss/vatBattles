// What stands in the middle of the Ritual of Ouroboros: a serpent drawn on the floor that swallows its own tail as the ritual advances,
// a covered body and a revolver held in the air above it, and the column of light. Also the emerald book that follows Omega.
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box } from './arena.js'; import { celEnv, prep, G, NOISE, lights } from '../render/cel.js'; import { V, rng, clamp, damp, lerp, smooth, rand, yawDir, TAU } from '../core/math.js';
export const JADE = { a: '#2fe08a', b: '#0a5a3c', hot: '#eafff2', style: 1 };
const cyl = (r0, r1, l, m, c, mat = 4, n = 14) => prep(new THREE.CylinderGeometry(r1, r0, l, n).toNonIndexed().applyMatrix4(m), c, mat);
const VW = `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

/** a person wound in a sheet and bound with cords, head towards +z; loose strips hang from the cords */
function shroud() {
  const R = rng(17), NA = 26, NZ = 60, C = '#c6c9d8', bump = (z, c, w) => Math.exp(-(((z - c) / w) ** 2)), step = (a, b, z) => smooth(a, b, z);
  // half width, height above and below the axis, along the body: feet, shins, hips, chest, shoulders, neck, head
  const cap = z => Math.sqrt(clamp((1 - Math.abs(z)) / .07)), wide = z => cap(z) * (.115 + .03 * bump(z, -.40, .2) + .085 * bump(z, .0, .24) + .20 * bump(z, .47, .17) - .035 * bump(z, .72, .05) + .005 * bump(z, .87, .1)), up = z => cap(z) * (.085 + .15 * bump(z, -.95, .06) + .035 * bump(z, -.42, .1) + .02 * bump(z, .0, .2) + .075 * bump(z, .36, .2) - .015 * bump(z, .70, .05) + .06 * bump(z, .86, .09)), low = z => cap(z) * (.075 + .055 * bump(z, .0, .18) + .045 * bump(z, .45, .2) - .02 * bump(z, .70, .05) + .035 * bump(z, .87, .1));
  const at = (i, j) => { const a = i / NA * TAU, z = j / NZ * 2 - 1, f = 1 + .055 * Math.sin(a * 5 + z * 9) * Math.sin(z * 21 + a * 2) + .03 * Math.sin(z * 34 + a * 3), y = Math.sin(a); return V(Math.cos(a) * wide(z) * f, (y > 0 ? y * up(z) : y * low(z)) * f, z * 1.0); };
  const P = []; for (let i = 0; i < NA; i++) for (let j = 0; j < NZ; j++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) P.push(q[k].x, q[k].y, q[k].z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const n = g.attributes.normal, S = {}, key = i => [0, 1, 2].map(k => P[i * 3 + k].toFixed(4)).join(); for (let i = 0; i < n.count; i++) (S[key(i)] ||= V()).add(V().fromBufferAttribute(n, i)); for (let i = 0; i < n.count; i++) { const s = S[key(i)].clone().normalize(); n.setXYZ(i, s.x, s.y, s.z); }
  const out = [prep(g, C, 2)]; for (const z of [.34, -.20, -.76]) { for (let i = 0; i < 18; i++) { const p = q => { const a = q / 18 * TAU, y = Math.sin(a); return V(Math.cos(a) * (wide(z) + .012), y > 0 ? y * (up(z) + .012) : y * (low(z) + .012), z); }, A = p(i), B = p(i + 1), L = A.distanceTo(B); out.push(box(L * 1.15, .014, .030, (A.x + B.x) / 2, (A.y + B.y) / 2, z, '#1b5a40', 2, 0, Math.atan2(B.y - A.y, B.x - A.x))); }
  }
  return mergeGeometries(out);
}
/** single action revolver, muzzle towards +x */
function colt() {
  const S = '#59617a', D = '#2b303f', X = (x, y, rz = Math.PI / 2) => M4(x, y, 0, 0, 0, rz), g = [cyl(.0105, .0095, .19, X(.155, .012), S), cyl(.006, .006, .15, X(.135, -.008), D), box(.006, .012, .006, .243, .026, 0, D, 4), cyl(.026, .026, .055, X(.028, .002), S, 4, 12), box(.012, .058, .026, .062, 0, 0, D, 4), box(.10, .010, .022, .02, .032, 0, D, 4), box(.10, .010, .022, .02, -.029, 0, D, 4), box(.024, .062, .026, -.018, .002, 0, D, 4), box(.012, .036, .010, -.034, .042, 0, S, 4, 0, .55), box(.016, .007, .012, -.046, .060, 0, S, 4, 0, .3)];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.push(cyl(.0042, .0042, .04, M4(.034, .002 + Math.cos(a) * .025, Math.sin(a) * .025, 0, 0, Math.PI / 2), D, 4, 6)); } for (let i = 0; i < 6; i++) { const t = i / 5; g.push(box(.036 + t * .008, .028, .028 + t * .006, -.036 - t * t * .045, -.030 - t * .092, 0, i === 5 ? D : '#6a3b22', i === 5 ? 4 : 2, 0, -.25 - t * .35)); }
  g.push(prep(new THREE.TorusGeometry(.019, .0032, 5, 14).toNonIndexed().translate(.008, -.050, 0), D, 4), box(.004, .020, .006, .006, -.045, 0, S, 4)); return mergeGeometries(g);
}
/** ouroboros: k closes the ring, heat is how fast it is closing */
const RING = /* glsl */`varying vec2 v;uniform float uTime,k,heat,on;${NOISE}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){ vec2 p=(v-.5)*2.6; float r=length(p); if(r>1.28)discard; float f=fract(atan(p.x,p.y)/6.28318+1.); // 0 at the head, 1 at the tip of the tail
  float w=.018+.085*smoothstep(1.,.62,f)*smoothstep(-.02,.05,f), d=r-1.; float lit=step(f,k), edge=smoothstep(.02,.0,abs(f-k))*step(.004,k);
  float body=step(abs(d),w), rim=body*step(w-.016,abs(d)); vec2 sc=vec2(f*96.,d/w*2.2); sc.x+=.5*mod(floor(sc.y),2.); vec2 q=fract(sc)-.5; float scale=smoothstep(.34,.42,length(q*vec2(1.,1.15)+vec2(.18,0.)));
  vec3 dim=vec3(.02,.13,.10),hot=mix(vec3(.10,.95,.52),vec3(.75,2.2,1.1),heat*(.5+.5*sin(uTime*9.-f*40.)));
  float a=body*.94; vec3 c=mix(dim*(.6+.8*scale),hot*(.38+.85*scale),lit); c=mix(c,mix(vec3(.05,.34,.24),vec3(.9,2.2,1.3),lit),rim);
  vec2 h=(p-vec2(.055,1.))*vec2(1.,1.); float jaw=length(h*vec2(6.2,8.4)+vec2(0.,0.)),snout=length((h+vec2(.10,0.))*vec2(8.,12.)); float hd=min(jaw,snout); if(hd<1.){a=.98;c=mix(vec3(.05,.42,.26),vec3(.14,1.05,.55),step(.02,k))*(.75+.5*step(h.y,0.));if(hd>.84)c=vec3(.8,2.1,1.2);if(length(h-vec2(-.005,.048))<.019||length(h-vec2(-.005,-.048))<.019)c=vec3(3.,2.6,.3);}
  float ln=0.; ln+=smoothstep(.007,.003,abs(r-.845))+smoothstep(.005,.002,abs(r-.70))+smoothstep(.006,.002,abs(r-1.17)); // rings, star, glyphs
  for(int i=0;i<7;i++){ float A=float(i)/7.*6.28318+uTime*.03,B=float(i+3)/7.*6.28318+uTime*.03; ln+=smoothstep(.007,.003,seg(p,vec2(sin(A),cos(A))*.70,vec2(sin(B),cos(B))*.70)); }
  if(r>.715&&r<.83){ float g=fract(f+uTime*.004)*42.,id=floor(g); vec2 u=vec2(fract(g)*2.-1.,(r-.7725)/.05); float z=0.; for(int i=0;i<3;i++){ float s=id*3.+float(i); vec2 A=floor(vec2(h11(s),h11(s+31.))*3.)-1.,B=floor(vec2(h11(s+7.),h11(s+53.))*3.)-1.; z=max(z,smoothstep(.17,.09,seg(u,A*vec2(.6,.8),B*vec2(.6,.8)))); } ln+=z*step(.02,abs(1.)); }
  if(ln>.0&&a<.5){ c=hot*(.34+.5*k+.5*heat); a=clamp(ln,0.,1.)*.85; } c+=vec3(2.,4.,2.6)*edge*body; float glow=smoothstep(.95,.0,r)*(.05+.16*k+.14*heat); if(a<.01){c=vec3(.1,.9,.5);a=glow;}
  gl_FragColor=vec4(c,a*on); }`;
const COL = `varying vec2 v;uniform float uTime,on;${NOISE}void main(){float n=vn(vec2(v.x*26.,v.y*5.-uTime*3.2)),m=vn(vec2(v.x*60.,v.y*9.-uTime*7.));float a=pow(1.-v.y,1.5)*(.16+.55*smoothstep(.5,.7,n)+.5*step(.72,m));gl_FragColor=vec4(mix(vec3(.02,.42,.22),vec3(.5,1.9,1.),n)*a*on,1.);}`;
export class Rite {
  constructor(scene) {
    this.scene = scene; this.t = 0; const mat = celEnv(), plane = new THREE.PlaneGeometry(10.4, 10.4).rotateX(-Math.PI / 2).translate(0, .034, 0);
    this.ring = new THREE.Mesh(plane, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, k: { value: 0 }, heat: { value: 0 }, on: { value: 1 } }, vertexShader: VW, fragmentShader: RING })); this.ring.renderOrder = 1;
    this.body = new THREE.Mesh(shroud(), mat); this.gun = new THREE.Mesh(colt(), mat); this.body.scale.setScalar(1.15); this.gun.scale.setScalar(2.1);
    this.col = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3.6, 34, 40, 1, true).translate(0, 17, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: G.uTime, on: { value: 0 } }, vertexShader: VW, fragmentShader: COL })); this.col.renderOrder = 8; this.col.frustumCulled = false;
    for (const m of [this.ring, this.body, this.gun, this.col]) scene.add(m); this.reset();
  }
  reset() { this.want = 0; this.k = 0; this.heat = this.heatTo = 0; this.beam = this.beamTo = 0; this.rise = 0; this.body.visible = this.gun.visible = this.ring.visible = true; this.ring.material.uniforms.on.value = 1; this.jolt = 0; }
  /** k: how much of the ritual is done. heat 0..1: how fast it moves. beam 0..1: the column */
  show(k, heat, beam) { this.want = k; this.heatTo = heat; this.beamTo = beam; }
  get heart() { return this.body.position; }
  /** the covered body is gone: something else stands in the light */
  take() { this.body.visible = this.gun.visible = false; }
  update(dt) {
    this.t += dt; const U = this.ring.material.uniforms, t = this.t; this.k = damp(this.k, this.want, 7, dt); this.heat = damp(this.heat, this.heatTo, 5, dt); this.beam = damp(this.beam, this.beamTo, 3, dt); this.rise = damp(this.rise, this.k, 1.5, dt); this.jolt = damp(this.jolt, 0, 6, dt);
    U.k.value = this.k; U.heat.value = this.heat; this.col.material.uniforms.on.value = this.beam; this.col.visible = this.beam > .01; const sh = this.jolt * Math.sin(t * 60) * .12;
    // out of the way when the camera passes under them
    const e = this.eye, L = this.lift = damp(this.lift || 0, e ? smooth(4.6, 2.4, Math.hypot(e.x, e.z)) * 2.4 : 0, 5, dt);
    this.body.position.set(sh, L + 3.25 + this.rise * 1.1 + Math.sin(t * .9) * .09, 0); this.body.rotation.set(-.10 + Math.sin(t * .6) * .03, 1.15 + t * .06, sh + Math.sin(t * .74) * .04); this.gun.position.set(Math.sin(t * .5) * 1.5, L * 1.2 + 2.55 + this.rise * .8 + Math.sin(t * 1.4) * .1, Math.cos(t * .5) * 1.5); this.gun.rotation.set(0, t * .9, .25 + Math.sin(t) * .15);
  }
}

/** The emerald book. It keeps to Omega's left shoulder, opens to spit serpents and hangs over the circle while he chants. */
export class Tome {
  constructor(scene) {
    const mat = celEnv(), E = '#0f7a50', D = '#073d2a', S = '#aebccb', half = s => { const g = [box(.33, .46, .022, s * .172, 0, 0, E, 2), box(.29, .42, .052, s * .150, 0, .036, '#d9e8cf', 2), box(.04, .46, .026, s * .325, 0, 0, D, 2)]; for (const y of [-.2, .2]) g.push(box(.07, .07, .034, s * .305, y, -.002, S, 4)); for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) g.push(box(.036, .036, .012, s * (.07 + i * .038), -.17 + j * .056, -.012, D, 2, 0, .785));
      if (s > 0) { g.push(prep(new THREE.TorusGeometry(.09, .017, 7, 26, 5.7).toNonIndexed().translate(.17, 0, -.024), S, 4), box(.05, .036, .03, .26, .02, -.026, S, 4, 0, .5), box(.022, .022, .02, .17, 0, -.022, '#8dff4a', 7, 0, .785)); } else for (let j = 0; j < 7; j++) g.push(box(.20, .010, .004, -.15, .15 - j * .05, .064, '#2fe08a', 7)); return mergeGeometries(g); };
    this.o = new THREE.Group(); this.l = new THREE.Mesh(half(-1), mat); this.r = new THREE.Mesh(half(1), mat); this.o.add(this.l, this.r, new THREE.Mesh(prep(new THREE.CylinderGeometry(.03, .03, .46, 8).toNonIndexed().translate(0, 0, -.004), D, 2), mat)); this.o.scale.setScalar(1.05); scene.add(this.o); this.pos = V(); this.yaw = 0; this.reset();
  }
  reset() { this.fresh = true; this.open = 0; this.shots = []; this.t = 0; this.glow = 0; this.o.visible = false; }
  /** where it wants to be */
  spot(B, out = V()) { const f = yawDir(B.yaw); return B.atk?.channel || B.st === 'scene' ? out.copy(B.pos).addScaledVector(f, .30).setY(2.42 + B.alt) : out.copy(B.pos).addScaledVector(V(f.z, 0, -f.x), .95).addScaledVector(f, -.12).setY(1.72 + B.alt * .5); }
  mouth(o = V()) { return o.copy(this.pos).addScaledVector(yawDir(this.yaw), .3); }
  render(dt, B, seen) {
    this.o.visible = seen; if (!seen) { this.fresh = true; return; } this.t += dt; const p = this.spot(B); if (this.fresh || p.distanceTo(this.pos) > 9) { this.pos.copy(p); this.yaw = B.yaw; this.fresh = false; } else this.pos.lerp(p, 1 - Math.exp(-7 * dt)); this.yaw = damp(this.yaw, this.yaw + Math.atan2(Math.sin(B.yaw - this.yaw), Math.cos(B.yaw - this.yaw)), 9, dt);
    const want = this.glow > 0 || B.atk?.channel || B.st === 'scene' ? 1 : .25; this.glow = Math.max(0, this.glow - dt); this.open = damp(this.open, want, 11, dt); const a = lerp(1.42, .32, this.open); this.l.rotation.y = a; this.r.rotation.y = -a; this.o.position.copy(this.pos); this.o.position.y += Math.sin(this.t * 2.1) * .06; this.o.rotation.set(-.12, this.yaw, Math.sin(this.t * 1.3) * .07);
  }
}
