// Cronos, last hour: once in the fight he turns the clock back and takes again the health he lost in the last few seconds. A heavy blow while the hands run backwards stops them, and nothing comes back.
// CRONOS: methods laid over a Boss (bosses.js: own). rewind: the attack, in the format of attacks.js. Numbers: TUNE.rewind.
import { LIT_ADD } from '../render/cel.js';
import * as THREE from 'three'; import { V, clamp, rand, smooth, yawDir, TAU } from '../core/math.js'; import { TUNE } from './tuning.js'; import { lights } from '../vfx/vfx.js';
const T = () => TUNE.rewind, up = B => Object.getPrototypeOf(B), GOLD = '#ffd890';
/** the face of a clock on the floor, its hands running the wrong way */
function face(g, pal) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { a: { value: new THREE.Color(pal.a) }, k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform vec3 a;uniform float k,t;float hand(vec2 p,float an,float l,float w){vec2 d=vec2(sin(an),cos(an));float s=dot(p,d);return step(0.,s)*step(s,l)*smoothstep(w,w*.4,abs(p.x*d.y-p.y*d.x)*(1.+s));}
void main(){vec2 p=(v-.5)*2.;float r=length(p),an=atan(p.x,p.y);float c=smoothstep(.022,.006,abs(r-.93))+smoothstep(.012,.003,abs(r-.70))*.6;float q=abs(fract(an/6.2832*12.+.5)-.5)*r;c+=step(.76,r)*step(r,.89)*smoothstep(.05,.03,q);q=abs(fract(an/6.2832*60.+.5)-.5)*r;c+=step(.85,r)*step(r,.89)*smoothstep(.10,.05,q)*.6;c+=hand(p,-t*1.0,.52,.030)+hand(p,-t*12.,.80,.018);float w=mod(an+t*12.,6.2832);c+=(1.-w/6.2832)*.22*step(r,.93);gl_FragColor=vec4(a*2.*c*k,1.);}` }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 3; g.scene.add(m); return m;
}
const turn = (B, g) => {
  const f = g.fx, m = face(g, B.pal), A = B.atk, trail = [...B.past].reverse(), t0 = B.at; let gone = 0, e = 0, tick = 0; g.hud.call('He is turning back the hour. Strike him hard!', GOLD); g.audio.tell(1); g.audio.tone(900, 180, 2.4, .16, 'triangle', { a: .1, wet: .8 }); g.audio.noise(2.4, .3, 2600, 300, { Q: 1, a: 1.6, wet: .5 }); B.fig.u.uFace.value = 1;
  g.addHaz({ friendly: 1, step: dt => {
    const on = B.atk === A && B.st === 'attack' && !g.over, u = clamp((B.at - t0) / (T().end - t0)); if (!on || u >= 1) gone += dt; m.position.set(B.pos.x, .08, B.pos.z); m.material.uniforms.k.value = Math.min(1, u * 6 + (gone ? 1 : 0)) * Math.max(0, 1 - gone * 4); m.material.uniforms.t.value += dt * (1.2 + 2.4 * u) * (gone ? 0 : 1); if (gone) return gone < .25;
    // where he has been in those seconds gives him back what he left there
    if ((e += dt) > .02 && trail.length) { e = 0; const q = trail[Math.min(trail.length - 1, Math.floor(u * trail.length))].p.clone().add(V(rand(-.4, .4), rand(.3, 1.7), rand(-.4, .4))), c = B.rig.world('chest'); f.add.emit({ p: q, v: c.sub(q).multiplyScalar(2.2), life: .45, s: .11, s1: .03, c: Math.random() < .5 ? B.pal.a : GOLD, pow: 2 }); }
    if ((tick += dt) > .24 - .14 * u) { tick = 0; g.audio.tone(1700, 1650, .04, .10, 'square', { wet: .5 }); f.ring(B.pal.a, B.pos, 5.4, .4, .5, { w: .1 }); } lights.flash(B.pos.clone().setY(1.4), B.pal.a, 3 + 5 * u, .1, 1.4); g.shake(dt * u); return true;
  }, end: () => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } });
};
export const REWIND = { hits: [], cues: [[.35, turn]], range: [0, 30], w: [0, 0, 0] };
export const CRONOS = {
  reset(p) { this.past = []; this.pastT = 0; this.turned = 0; this.regained = 0; up(this).reset.call(this, p); },
  step(dt) {
    const g = this.g, N = T(); if (this.phase === this.final && !this.turned && !this.lasted && !g.over && !g.cine) { if ((this.pastT -= dt) <= 0) { this.pastT = .1; this.past.push({ hp: this.hp, p: this.pos.clone() }); if (this.past.length > N.back * 10) this.past.shift(); } if (this.st === 'idle' && this.hp < N.at * this.maxHp && this.past[0]?.hp - this.hp > N.least) { this.turned = 1; this.owed = Math.min(N.most, this.past[0].hp - this.hp); this.regained = 0; this.start('rewind'); } }
    up(this).step.call(this, dt);
    if (this.st === 'attack' && this.aid === 'rewind' && !g.over) { this.vel.set(0, 0, 0); const k = this.owed * smooth(.5, N.end, this.at); if (this.at < N.end) { this.hp = Math.min(this.maxHp, this.hp + k - this.regained); this.regained = k; } else if (this.regained >= 0) { this.regained = -1; const p = this.rig.world('chest'); g.hud.call('The hour is his again', this.pal.a); g.audio.bell(); g.audio.boom(.8); g.shake(.4); g.fx.burst(p, this.pal, 2); g.fx.ring(this.pal.a, this.pos, .5, 9, .5, { w: .2 }); g.impact(.7, this.pal.hot, p); } }
  },
  damage(d, post, o) { const on = this.st === 'attack' && this.aid === 'rewind' && this.at > .35 && this.at < T().end; up(this).damage.call(this, d, post, o); if (on && o?.heavy && this.st === 'attack') this.stopped(); },
  /** the hands stop, and what had already come back is lost again */
  stopped() { const g = this.g, f = g.fx, p = this.rig.world('chest'); this.hp = Math.max(1, this.hp - Math.max(0, this.regained)); this.regained = -1; this.atk = null; this.set('recoil', 'recoil'); this.vel.copy(yawDir(this.yaw)).multiplyScalar(-6); this.posture = Math.min(99, this.posture + T().posture); this.fig.u.uFace.value = 2; for (let i = 0; i < 12; i++) f.sparks(this.pos.clone().add(V(Math.sin(i / 12 * TAU) * 3.4, .1, Math.cos(i / 12 * TAU) * 3.4)), GOLD, 4, 6, { dir: V(0, 1, 0) }); f.glass(p, { ...this.pal, a: GOLD, style: 4 }, 30, 10); g.audio.glass(1.3); g.audio.break_(); g.hitstop(.12); g.slow(.4, .3); g.shake(.5); g.impact(.8, GOLD, p); g.hud.call('The clock stops', GOLD); },
};
