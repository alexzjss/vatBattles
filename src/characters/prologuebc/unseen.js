// The unseen thing that scratches the lift from outside (Prologue C). It is only given away twice: three claw marks that light up on the metal, and for half a second
// a thin pale edge round its body. The picture behind it is never bent (CLAUDE.md: no distortion). scratch(point, normal, roll) · reveal(seconds) · seen (0..1)
import * as THREE from 'three'; import { Creature, S, wind, snap } from '../hunts/creature.js'; import { leg, from, speed, state } from '../prologue/limbs.js'; import { V, clamp, lerp, smooth, TAU } from '../../core/math.js';
import { LIT_ADD } from '../../render/cel.js';
const veil = () => new THREE.ShaderMaterial({ ...LIT_ADD, transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec3 n,e,w;void main(){vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-m.xyz);gl_Position=projectionMatrix*viewMatrix*m;}',
  fragmentShader: 'uniform float k,t;varying vec3 n,e,w;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),3.2);float b=.72+.28*sin(w.y*38.-t*21.);vec3 c=vec3(.62,.74,.86)*f*b;gl_FragColor=vec4(c*k,1.);}' });
const mark = () => new THREE.ShaderMaterial({ ...LIT_ADD, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { k: { value: 0 }, draw: { value: 0 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float k,draw;varying vec2 v;float h(float x){return fract(sin(x*91.7)*437.5);}void main(){if(v.x>draw)discard;float d=abs(v.y-.5)*2.,tp=pow(max(0.,sin(v.x*3.1416)),.6),e=d/max(.001,tp*(.75+.25*h(floor(v.x*40.))));
    float core=smoothstep(.45,.05,e),halo=exp(-e*e*1.6)*.35;vec3 c=vec3(1.,.93,.78)*core*1.5+vec3(1.,.45,.12)*halo;gl_FragColor=vec4(c*k*tp,1.);}` });

/** three parallel claw marks, lit and then cooling. new ClawMarks(parent) · at(point, normal, roll, size) · step(dt) · dispose() */
export class ClawMarks {
  constructor(parent, life = 1.6) { Object.assign(this, { parent, life, list: [] }); this.geo = new THREE.PlaneGeometry(1, 1, 24, 1); const p = this.geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .9 * (p.getX(i)) ** 2); }
  at(point, normal = V(0, 0, 1), roll = -.9, size = .75) {
    const g = new THREE.Group(); g.position.copy(point); g.quaternion.setFromUnitVectors(V(0, 0, 1), normal.clone().normalize()); g.rotateZ(roll);
    const bars = [-1, 0, 1].map(i => { const m = new THREE.Mesh(this.geo, mark()); m.position.set(i * .03, i * .13 * size, .006); m.scale.set(size * (1 - Math.abs(i) * .18), size * .085, 1); m.frustumCulled = false; g.add(m); return m; });
    this.parent.add(g); this.list.push({ g, bars, t: 0 });
  }
  step(dt) {
    this.list = this.list.filter(m => { m.t += dt; const k = 1 - smooth(this.life * .35, this.life, m.t); m.bars.forEach((b, i) => { b.material.uniforms.draw.value = clamp((m.t - i * .035) / .12); b.material.uniforms.k.value = k; }); if (m.t < this.life) return true; m.g.removeFromParent(); m.bars.forEach(b => b.material.dispose()); return false; });
  }
  dispose() { for (const m of this.list) { m.g.removeFromParent(); m.bars.forEach(b => b.material.dispose()); } this.list = []; this.geo.dispose(); }
}

/** the body nobody sees: long, flat to the wall, four hooked limbs. Attack ids: 'scratch' (a claw raised and drawn across), 'drop' (it comes down on him) */
export class Unseen extends Creature {
  constructor() {
    super({ out: .001 });
    const T = this.tor = this.joint(this.body), grey = '#888c96';
    const shell = (list, parent) => { const m = this.part(list, parent); m.layers.disable(2); return m; };
    shell([S.ball(grey, .22, 0, 0, -.18, 1, .8, 1.3), S.rod(grey, [0, 0, -.2], [0, .03, .22], .14, .19), S.ball(grey, .24, 0, .04, .26, 1.1, .9, 1.1), ...[0, 1, 2, 3, 4].map(i => S.cone(grey, [0, .15 + .02 * i, -.3 + i * .14], [0, .34 + .02 * i, -.42 + i * .14], .035))], T);
    const H = this.head = this.joint(T, 0, .06, .50); shell([S.ball(grey, .13, 0, 0, 0, 1, .8, 1.3), S.cone(grey, [0, .0, .08], [0, -.03, .34], .085), ...[-1, 1].map(s => S.cone(grey, [s * .09, .06, -.02], [s * .22, .16, -.22], .04))], H);
    const limb = (l1, l2, r) => leg(this, l1, l2, (a, b) => { shell([S.rod(grey, [0, 0, 0], [0, -l1, 0], r * 1.3, r * .8), S.ball(grey, r, 0, -l1, 0)], a); shell([S.rod(grey, [0, 0, 0], [0, -l2, 0], r * .8, r * .4)], b); const f = this.joint(b, 0, -l2, 0); b.userData.hand = f; shell([-1, 0, 1].flatMap(i => [S.rod(grey, [0, 0, 0], [i * .07, -.05, .09], r * .4, r * .25), S.cone(grey, [i * .07, -.05, .09], [i * .09, -.14, .12], r * .28)]), f); });
    this.arms = [1, -1].map(s => ({ s, ...limb(.52, .56, .060) })); this.legs = [1, -1].map(s => ({ s, ...limb(.50, .54, .068) }));
    this.points.haL = this.arms[0].b.userData.hand; this.points.haR = this.arms[1].b.userData.hand; this.points.ftL = this.legs[0].b.userData.hand; this.points.ftR = this.legs[1].b.userData.hand;
    this.point('head', H); this.point('chest', T, 0, 0, .2); this.point('hips', T, 0, 0, -.25);
    this.cap('chest', [0, .75, -.2], [0, .80, .3], .26); this.cap('head', [0, .84, .55], [0, .84, .70], .13);
    // one shared veil over every part; the ink hull is put away, so nothing of it is ever drawn while unseen
    this.veil = veil(); const inks = []; this.body.traverse(o => { if (!o.isMesh) return; if (o.material === this.ink) inks.push(o); else { o.material = this.veil; o.renderOrder = 12; } }); inks.forEach(o => o.removeFromParent());
    this.seen = 0; this.hold = 0; this.ph = 0; this.P = { raise: 0, sweep: 0, high: 0 }; this.body.visible = false;
  }
  /** the edge of it shows for this long */
  reveal(s = .5) { this.hold = Math.max(this.hold, s); }
  flash(col, a = 1) { super.flash(col, a); this.reveal(.35); }
  animate(dt, B) {
    const t = this.t, v = speed(this, dt), s = state(B), k = clamp(v), W = { raise: 0, sweep: 0, high: 0 }; this.hold = Math.max(0, this.hold - dt);
    if (s.id === 'scratch') { const w = wind(s.t, .9, .6), x = snap(s.t, .9, .35); W.raise = Math.max(w, x); W.sweep = x - w * .5; if (s.t > .8 && s.t < 1.4) this.reveal(.1); }
    else if (s.id === 'drop') { W.high = wind(s.t, 1.1, .9) * 1.4; if (s.t > .9 && s.t < 1.4) this.reveal(.1); }
    else if (s.low || s.dead || s.hit) this.reveal(.1);
    const P = this.P, q = 1 - Math.exp(-14 * dt); for (const n in W) P[n] += (W[n] - P[n]) * q;
    this.seen += ((this.hold > 0 ? 1 : 0) - this.seen) * (1 - Math.exp(-(this.hold > 0 ? 28 : 9) * dt)); this.veil.uniforms.k.value = this.seen * .9; this.veil.uniforms.t.value = t; this.body.visible = this.seen > .02;
    this.ph += dt * v * 3; const c = this.ph, dead = s.dead ? smooth(0, 1, s.t) : 0;
    const T = this.tor; T.position.set(0, .72 + P.high - dead * .5 + Math.sin(t * 2) * .02, 0); T.rotation.set(-.08 + P.raise * -.25, Math.sin(c) * .12 * k, dead * 1.2);
    this.head.rotation.set(Math.sin(t * 1.4) * .15, Math.sin(t * .8) * .35, 0);
    for (const [set, hind] of [[this.arms, false], [this.legs, true]]) set.forEach((L, i) => {
      const ph = c + (i + (hind ? 1 : 0)) * Math.PI, hip = from(T, L.s * .18, 0, hind ? -.24 : .24), foot = V(L.s * (.72 - P.high * .2), .05 + Math.max(0, Math.sin(ph)) * .2 * k + P.high * .5, (hind ? -.55 : .68) - Math.cos(ph) * .25 * k);
      if (!hind && L.s > 0 && P.raise > .02) foot.lerp(V(.55 - P.sweep * .9, 1.25 - Math.max(0, P.sweep) * .5, .75), clamp(P.raise));
      L.reach(hip, foot, V(L.s * .6, 1, hind ? -.3 : .2)); L.b.userData.hand.quaternion.copy(L.b.quaternion).invert();
    });
  }
}
