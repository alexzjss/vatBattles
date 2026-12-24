// Effects that belong to the creatures of Prologue A: a body that breaks like glass and turns to ash, the chain of flames, the dark smoke of a shape still forming,
// the green-and-black spheres of the Void wolf and the invisibility of Red Fury. Each writes alpha 0, so post.js draws no pen line on it.
import * as THREE from 'three'; import { ghostChar, charUniforms } from '../render/cel.js'; import { V, clamp, rand, smooth, TAU } from '../core/math.js';
const OUT = { transparent: false, side: THREE.DoubleSide };

/** Nightslasher's end: `fig` (a Fighter or a Creature, already posed) is hidden and its own triangles fly apart as shards of glass that fall and go to ash.
 *  The crack starts at `from` (world; his neck, where the lightning goes through). Call update(dt) each frame; dispose() when `done`. */
export class Shatter {
  constructor(fig, scene, { from, cell = .10, floor = 0 } = {}) {
    fig.group.updateMatrixWorld(true); from ||= fig.rig.world('neck', V()); const P = [], C = [], O = [], W = [], A = [], cells = new Map(), a = V(), tri = [V(), V(), V()];
    fig.group.traverse(o => {
      if (!o.isMesh || !o.visible || !o.parent?.visible || o.material.side === THREE.BackSide || o.material.transparent) return; const g = o.geometry, p = g.attributes.position, col = g.attributes.aColor, I = g.index, n = I ? I.count : p.count; o.updateWorldMatrix(true, false);
      for (let i = 0; i < n; i += 3) {
        const mid = V(); for (let k = 0; k < 3; k++) { const v = I ? I.getX(i + k) : i + k; tri[k].fromBufferAttribute(p, v); if (o.isSkinnedMesh) o.applyBoneTransform(v, tri[k]); tri[k].applyMatrix4(o.matrixWorld); mid.add(tri[k]); } mid.divideScalar(3);
        const key = [mid.x + Math.sin(mid.y * 31) * .03, mid.y + Math.sin(mid.z * 29) * .03, mid.z + Math.sin(mid.x * 37) * .03].map(q => Math.floor(q / cell)).join(); let c = cells.get(key);
        if (!c) { const out = V(mid.x - fig.rig.pos.x, (mid.y - 1) * .25, mid.z - fig.rig.pos.z).normalize(); c = { mid: mid.clone(), vel: out.multiplyScalar(rand(.6, 2.4)).add(V(rand(-.5, .5), rand(.2, 1.8), rand(-.5, .5))), axis: V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), seed: [mid.distanceTo(from) * .32, rand(3, 9) * (Math.random() < .5 ? -1 : 1), Math.random()] }; cells.set(key, c); }
        const v0 = I ? I.getX(i) : i, rgb = col ? [col.getX(v0), col.getY(v0), col.getZ(v0)] : [.1, .1, .14];
        for (let k = 0; k < 3; k++) { a.copy(tri[k]); P.push(a.x, a.y, a.z); C.push(...rgb); O.push(c.mid.x, c.mid.y, c.mid.z); W.push(c.vel.x, c.vel.y, c.vel.z); A.push(c.axis.x, c.axis.y, c.axis.z, ...c.seed); }
      }
    });
    const g = new THREE.BufferGeometry(), F = (n, d, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(d, s)); F('position', P, 3); F('aColor', C, 3); F('aMid', O, 3); F('aVel', W, 3);
    const B = new THREE.InterleavedBuffer(new Float32Array(A), 6); g.setAttribute('aAxis', new THREE.InterleavedBufferAttribute(B, 3, 0)); g.setAttribute('aSeed', new THREE.InterleavedBufferAttribute(B, 3, 3));
    this.u = { uT: { value: 0 }, uFloor: { value: floor } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      ...OUT, uniforms: this.u, vertexShader: `attribute vec3 aColor,aMid,aVel,aAxis,aSeed; uniform float uT,uFloor; varying vec3 vC,vW; varying float vT,vS;
      vec3 turn(vec3 v,vec3 k,float a){ return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a)); }
      void main(){ float t=max(0.,uT-aSeed.x); float fly=max(0.,t-.28); // cracked for a beat before it comes apart
        float g=5.5, land=(aVel.y+sqrt(max(0.,aVel.y*aVel.y+2.*g*max(0.,aMid.y-uFloor-.03))))/g, f=min(fly,land);
        vec3 c=aMid+aVel*f; c.y-=.5*g*f*f; float ash=smoothstep(.9,2.6,fly);
        float shrink=(t>0.?.93:1.)*(1.-smoothstep(1.6+aSeed.z,3.2+aSeed.z,fly));
        vec3 p=c+turn(position-aMid,aAxis,aSeed.y*f)*shrink; p.y=max(p.y,uFloor+.01);
        vC=aColor; vW=p; vT=t; vS=aSeed.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec3 vC,vW; varying float vT,vS;
      void main(){ vec3 n=normalize(cross(dFdx(vW),dFdy(vW))), v=normalize(cameraPosition-vW); float f=pow(1.-abs(dot(n,v)),2.), spark=step(.90,fract(dot(n,vec3(2.3,3.7,1.9))*2.+vS*7.+vT*1.6));
        float glass=smoothstep(0.,.12,vT)*(1.-smoothstep(1.0,2.2,vT));
        vec3 c=vC*(.55+.45*max(0.,dot(n,normalize(vec3(-.5,.7,.4)))))+vec3(.22,.36,.66)*f*glass+vec3(.9,1.1,1.7)*spark*glass;
        c=mix(c,vec3(.20,.19,.20)*(.7+.5*vS),smoothstep(1.2,2.4,vT)); gl_FragColor=vec4(c,0.); }`,
    }));
    this.mesh.frustumCulled = false; scene.add(this.mesh); fig.group.visible = false; this.fig = fig; this.t = 0; this.shards = cells.size;
  }
  update(dt) { this.u.uT.value = this.t += dt; }
  get done() { return this.t > 5.2; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

const flame = () => new THREE.ShaderMaterial({ ...OUT, uniforms: { uT: { value: 0 } }, vertexShader: `varying vec3 vP,vN,vW; void main(){ vec4 m=modelMatrix*instanceMatrix*vec4(position,1.); vP=position; vW=m.xyz; vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*m; }`,
  fragmentShader: `uniform float uT; varying vec3 vP,vN,vW; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))),1.5); float n=fract(sin(dot(floor(vW*22.+vec3(0.,-uT*14.,0.)),vec3(12.9,78.2,37.7)))*43758.5); vec3 c=mix(vec3(2.6,.35,.06),vec3(5.,2.4,.5),step(.55,n)); gl_FragColor=vec4(mix(c,vec3(1.,.06,.02),f*.8),0.); }` });
/** The chain of flames. set(from, to, k): k 0..1 is how far it has been paid out from the hand towards `to`. */
export class FlameChain {
  constructor(scene, links = 34) {
    this.n = links; this.mat = flame(); this.links = new THREE.InstancedMesh(new THREE.TorusGeometry(.052, .016, 6, 12).scale(1, 1.45, 1), this.mat, links); this.tongues = new THREE.InstancedMesh(new THREE.ConeGeometry(.032, .20, 5).translate(0, .10, 0), this.mat, links);
    for (const m of [this.links, this.tongues]) { m.frustumCulled = false; m.visible = false; scene.add(m); } this.t = 0;
  }
  set(from, to, k = 1) {
    const on = k > .01; this.links.visible = this.tongues.visible = on; if (!on) return; const d = V().subVectors(to, from), L = d.length(), sag = V(0, -.12 * L * (1 - k * .8), 0), at = u => V().copy(from).addScaledVector(d, u * k).addScaledVector(sag, Math.sin(u * Math.PI)).add(V(0, Math.sin(u * 13 - this.t * 22) * .09 * (1 - k * .6) * u, 0));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), up = V(0, 1, 0), count = Math.max(2, Math.min(this.n, Math.ceil(L * k / .11))); this.links.count = this.tongues.count = count;
    for (let i = 0; i < count; i++) { const u = i / (count - 1), p = at(u), T = at(Math.min(1, u + .02)).sub(at(Math.max(0, u - .02))).normalize(); q.setFromUnitVectors(up, T); r.setFromAxisAngle(T, i % 2 ? Math.PI / 2 : 0); m.compose(p, r.multiply(q), V(1, 1, 1)); this.links.setMatrixAt(i, m);
      q.setFromUnitVectors(up, V(Math.sin(i * 7 + this.t * 9) * .5, 1, Math.cos(i * 5 + this.t * 8) * .5).normalize()); const s = .5 + .8 * Math.abs(Math.sin(i * 2.7 + this.t * 17)); m.compose(p, q, V(s, s, s)); this.tongues.setMatrixAt(i, m); }
    this.links.instanceMatrix.needsUpdate = this.tongues.instanceMatrix.needsUpdate = true;
  }
  update(dt) { this.mat.uniforms.uT.value = this.t += dt; }
  dispose() { for (const m of [this.links, this.tongues]) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } this.mat.dispose(); }
}

/** the dark smoke that comes off the shape that is still forming. step(dt, at) with the figure's place; rate 0 lets it die */
export class Smoke {
  constructor(scene, n = 46, color = '#0b0c18') {
    const g = new THREE.InstancedBufferGeometry(); g.copy(new THREE.PlaneGeometry(1, 1)); this.A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('A', this.A); g.instanceCount = n;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { uC: { value: new THREE.Color(color) } },
      vertexShader: `attribute vec4 A; varying vec2 v; varying float a; void main(){ v=uv; float life=A.w; a=smoothstep(0.,.25,life)*smoothstep(1.,.5,life); vec4 m=viewMatrix*vec4(A.xyz,1.); m.xy+=position.xy*(.16+life*.34)*vec2(.7,1.3); gl_Position=projectionMatrix*m; }`,
      fragmentShader: `uniform vec3 uC; varying vec2 v; varying float a; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec2 p=v-.5; float d=length(p*vec2(1.,.8))+(h(floor(v*7.))-.5)*.16; float k=smoothstep(.5,.18,d)*a*.55; if(k<.01)discard; gl_FragColor=vec4(uC,k); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh); this.p = Array.from({ length: n }, (_, i) => ({ life: i / n, at: V(0, -9, 0), v: V() })); this.rate = 1;
  }
  step(dt, at) {
    this.p.forEach((s, i) => { s.life += dt * .7; if (s.life >= 1) { if (this.rate <= Math.random()) { s.life = 1; } else { s.life %= 1; const a = rand(TAU), r = rand(.1, .28); s.at.set(at.x + Math.cos(a) * r, at.y + rand(0, 1.75), at.z + Math.sin(a) * r * .6 - .08); s.v.set(rand(-.12, .12), rand(.25, .7), rand(-.12, .06)); } } s.at.addScaledVector(s.v, dt); this.A.array.set([s.at.x, s.at.y, s.at.z, s.life], i * 4); }); this.A.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

const orbMat = () => new THREE.ShaderMaterial({ ...OUT, side: THREE.FrontSide, uniforms: { uT: { value: 0 } }, vertexShader: `uniform float uT; varying vec3 vN,vW; void main(){ vec3 p=position*(1.+.22*sin(position.x*41.+uT*23.)*sin(position.y*37.-uT*19.)); vec4 m=modelMatrix*vec4(p,1.); vW=m.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*m; }`,
  fragmentShader: `varying vec3 vN,vW; void main(){ float f=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); vec3 c=mix(vec3(.004,.012,.006),vec3(.25,3.2,.75),smoothstep(.38,.62,f)); gl_FragColor=vec4(c,0.); }` });
/** The Void wolf's shot: one black-and-green sphere that splits into three, which follow. fire(from, to), then update(dt, target) each frame.
 *  `shots` holds the living spheres ({ pos, vel, r }) so that the battle can test them; kill(shot) takes one out. It only moves them: damage is the battle's. */
export class VoidOrbs {
  constructor(scene, { speed = 8, split = .32, turn = 3.2, life = 3.2, r = .16 } = {}) { Object.assign(this, { scene, speed, split, turn, life, r }); this.geo = new THREE.IcosahedronGeometry(1, 4); this.mat = orbMat(); this.shots = []; this.t = 0; }
  add(pos, vel, r, child) { const mesh = new THREE.Mesh(this.geo, this.mat); mesh.position.copy(pos); mesh.scale.setScalar(r); mesh.frustumCulled = false; this.scene.add(mesh); const s = { pos: mesh.position, vel, r, t: 0, child, mesh }; this.shots.push(s); return s; }
  fire(from, to) { return this.add(from, V().subVectors(to, from).normalize().multiplyScalar(this.speed), this.r * 1.35, false); }
  kill(s) { s.mesh.removeFromParent(); this.shots.splice(this.shots.indexOf(s), 1); }
  update(dt, target) {
    this.mat.uniforms.uT.value = this.t += dt;
    for (const s of [...this.shots]) {
      s.t += dt;
      if (!s.child && s.t >= this.split) { const fwd = s.vel.clone().normalize(), side = V(-fwd.z, 0, fwd.x).normalize(); for (const d of [side, V(0, 1, 0), side.clone().negate()]) this.add(s.pos, fwd.clone().addScaledVector(d, .8).normalize().multiplyScalar(this.speed), this.r, true); this.kill(s); continue; }
      if (s.child && target && s.t > .12 && s.t < 1.6) { const want = V().subVectors(target, s.pos).normalize().multiplyScalar(this.speed); s.vel.lerp(want, clamp(dt * this.turn)).setLength(this.speed); }
      s.pos.addScaledVector(s.vel, dt); s.mesh.rotation.x += dt * 7; s.mesh.rotation.y += dt * 5; if (s.t > this.life || s.pos.y < 0) this.kill(s);
    }
  }
  dispose() { for (const s of [...this.shots]) this.kill(s); this.geo.dispose(); this.mat.dispose(); }
}

/** Red Fury unseen: set(1) hides it, leaving a faint broken shimmer to read it by; set(0) brings it back. For a Fighter. Its after-images are Fighter.ghost(). */
export class Cloak {
  constructor(fig, color = '#5a2a30') {
    this.fig = fig; const u = charUniforms(); u.uFlashCol.value.set(color); this.u = u; const m = this.shim = new THREE.SkinnedMesh(fig.geo, ghostChar(u)); m.bind(fig.rig.skeleton, new THREE.Matrix4()); m.frustumCulled = false; m.visible = false; fig.group.add(m); this.on = false; this.t = 0;
  }
  set(on, dt = 0) {
    const f = this.fig; this.t += dt; if (on !== this.on) { this.on = on; for (const m of [f.mesh, f.hull]) m.visible = !on; this.shim.visible = on; if (on) { if (f.wm) f.wm.visible = f.wh.visible = false; } else f.steel(true); }
    if (on) this.u.uGhost.value = .07 + .05 * Math.max(0, Math.sin(this.t * 7)) + (Math.sin(this.t * 2.3) > .96 ? .35 : 0);
  }
  dispose() { this.set(false); this.shim.removeFromParent(); this.shim.material.dispose(); }
}
