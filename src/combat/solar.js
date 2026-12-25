// Kaizer of the dawn (the tutorial): three skills and the light of his sun. SOLAR holds the cards (same format as skillset.js, which takes
// them in); Solar is mixed into Player. The ultimate itself is staged in ultimates.js, with the sun and the cross of light made here.
import * as THREE from 'three';
import { V, rand, yawDir, clamp } from '../core/math.js';
import { lights } from '../vfx/vfx.js';
import { LIT_ADD } from '../render/cel.js';

export const LUZ = { hero: 1, a: '#ffc64a', b: '#c4461a', hot: '#fff7dc', style: 1 };

/** where the light ran: a burning line on the air, with its glow on the floor */
const streak = (f, a, b) => { f.relampago(a, b, .05, .32, { amp: .02, branch: 0, halo: '#ff9a20', core: '#fff6d0' }); f.relampago(a.clone().setY(a.y - .35), b.clone().setY(b.y - .3), .022, .24, { amp: .03, branch: 0, halo: '#ff5a10', core: '#ffd27a' }); f.chao(a.clone().lerp(b, .5), '#ff9a30', 4, .4, 1); };

/** 1: he is gone and already behind the cut */
const dashStart = (P, g, B, f) => { const d = P.toBoss(); P.from = P.pos.clone(); g.fov(8); g.audio.swing(1); g.audio.elem(P.el, 'dash'); f.speedLines(P.chest(), d, LUZ.a, 18); f.dustRing(P.pos, 1.8); f.embers(P.chest(), LUZ, 14, .8); };
const dashEnd = (P, g, B, f) => { const q = P.pos.clone(); streak(f, P.from.clone().setY(1.1), q.setY(1.05)); P.fig.flash(LUZ.hot, .35, 10); const c = B.pos.clone().setY(1.2 + B.alt); f.arc(LUZ, c, P.yaw, .55, 2.9, .26, 1); f.arc(LUZ, c.clone(), P.yaw, -.55, 2.5, .24, -1); f.brilho(c, LUZ.a, 2.2, .22, 1.2); lights.flash(c, LUZ.a, 14, .35, 4); g.shake(.2); };

/** 2: a crescent of sunlight that crosses the field and cuts whatever stands in it */
const feixe = (P, g, B, f) => {
  const d = yawDir(P.yaw), p = P.pos.clone().addScaledVector(d, 1.1).setY(1.15); let t = 0, hit = 0, em = 0;
  f.brilho(p, LUZ.a, 2.4, .25, 1.4); f.ring(LUZ.a, p, .2, 2.2, .28, { up: true, face: d, w: .2 }); lights.flash(p, LUZ.a, 16, .4, 5); g.audio.wave(); g.audio.elem(P.el, 'heavy'); g.shake(.25);
  g.addHaz({ friendly: 1, step: dt => {
    t += dt; p.addScaledVector(d, 21 * dt); const yaw = Math.atan2(d.x, d.z);
    if ((em += dt) > .03) { em = 0; f.arc(LUZ, p.clone().addScaledVector(d, -1.2), yaw, 1.45, 1.55, .16, 1); f.arc({ ...LUZ, a: '#ff7a18' }, p.clone().addScaledVector(d, -1.55), yaw, 1.45, 1.35, .12, -1); f.embers(p, LUZ, 3, .3); f.chao(p, '#ff9a30', 3, .2, .8); f.brilho(p, LUZ.a, 1.3, .12, .9); }
    const b = g.boss; if (!hit && b.hittable && Math.hypot(b.pos.x - p.x, b.pos.z - p.z) < 1.15 + b.girth) { hit = 1; const q = b.hitPoint(P.pos); P.sting(SOLAR.feixesol.ray_dmg, SOLAR.feixesol.ray_post, { heavy: 1, hs: .1 }); b.react('break', d, { push: 3 }); f.brilho(q, LUZ.hot, 3.4, .3, 1.5); f.sparks(q, LUZ.a, 30, 11, { life: .45 }); f.clareia(q, LUZ.a, 26, .4, 7); }
    return t < .75 && Math.hypot(p.x, p.z) < g.arenaR + 3;
  } });
};

export const SOLAR = {
  alvorada: { name: 'Passo da Alvorada', cost: 30, cool: 4, note: 'Atravesse o espaço num instante e corte duas vezes, antes que ele levante a arma',
    art: { special: 1, clip: 'twinCut', ink: 1, cena: { vai: .1, bate: .505, fim: .74, far: 10 }, reach: 0, cancel: .86, inv: [.14, .56], rushIn: [.08, .32, 30, 1.7], ev: [[.08, dashStart], [.34, dashEnd]], hits: [{ t: .38, dmg: 70, post: 10, react: 'light', range: 3.8, hs: .06 }, { t: .52, dmg: 130, post: 20, react: 'break', heavy: 1, range: 4, hs: .14 }] } },
  feixesol: { name: 'Lâmina Solar', cost: 35, cool: 6, note: 'Uma meia-lua de luz atravessa o campo: alcança de longe e abre a guarda', ray_dmg: 170, ray_post: 22,
    art: { special: 1, clip: 'gale', ink: 1, cena: { vai: .26, bate: .345, fim: .66, far: 18, solta: 1 }, reach: 0, cancel: .74, hits: [], ev: [[.34, feixe]] } },
  graca: { name: 'Graça do Sol', cost: 40, time: 14, cool: 16, clip: 'conjure', at: .36, end: .7, dmg: 1.3, post: 1.25, reach: .45, note: 'A lâmina e o corpo acendem com a luz do sol por 14 s: mais dano, mais alcance, a guarda cede mais e cada golpe queima de luz' },
};

/** mixed into Player */
export const Solar = {
  cast_graca() {
    const g = this.g, f = g.fx, p = this.pos.clone().setY(0), c = this.chest();
    f.pillar(p, LUZ, 1.05, 9, .7); f.ring('#ffffff', p, .3, 4.2, .45, { w: .16 }); f.ring(LUZ.a, p, .3, 5.6, .6, { w: .1 }); f.dustRing(p, 2.8); f.embers(c, LUZ, 40, 1.1); f.brilho(c, LUZ.a, 4.2, .4, 1.5); this.fig.flash(LUZ.hot, .6, 6); lights.flash(c, LUZ.a, 22, .7, 8); g.audio.bell(); g.audio.boom(.7); g.shake(.3); g.impact(.6, LUZ.hot, c);
  },
  /** what the grace looks like while it lasts: motes off the blade, a warm light round him */
  solarRender() {
    if (!this.on('graca')) return; const f = this.g.fx, m = this.rig.weapon.m, w = this.fig.w, a = V(0, rand(w.y0, w.y1), 0).applyMatrix4(m);
    f.add.emit({ p: a.add(V(rand(-.05, .05), rand(-.05, .05), rand(-.05, .05))), v: V(rand(-.3, .3), rand(.4, 1.2), rand(-.3, .3)), life: rand(.3, .6), s: rand(.035, .06), s1: .005, c: Math.random() < .5 ? LUZ.hot : LUZ.a, pow: 2.2, d: 1 });
    if (Math.random() < .5) f.brilho(V(0, (w.y0 + w.y1) * .55, 0).applyMatrix4(m), LUZ.a, .55, .14, .8);
    if (Math.random() < .25) lights.flash(this.chest(), LUZ.a, 3.5, .18, 2.5);
    if (Math.random() < .12) f.embers(this.chest(), LUZ, 1, .5);
  },
};

const VERT = 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const board = (scene, frag, uniforms, order) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms, vertexShader: VERT, fragmentShader: frag }));
  m.frustumCulled = false; m.renderOrder = order; m.userData.effect = 1; m.visible = false; scene.add(m); return m;
};
/** the sun that rises behind him: a white heart, a warm limb, long rays that turn slowly */
export function sun(scene) {
  const u = { k: { value: 0 }, t: { value: 0 } };
  const m = board(scene, `varying vec2 v;uniform float k,t;void main(){float r=length(v),a=atan(v.y,v.x);
    float disc=1.-smoothstep(.245,.26,r);float limb=smoothstep(.12,.25,r)*disc;
    float rays=pow(max(0.,.5+.5*sin(a*14.+t*.55)),7.)*.65+pow(max(0.,.5+.5*sin(a*9.-t*.8+1.7)),12.)*.5;
    float halo=exp(-max(r-.25,0.)*5.5)*.65+exp(-r*2.2)*.25;
    vec3 c=mix(vec3(1.,.95,.78),vec3(1.,.62,.18),limb)*disc*1.15;
    c+=vec3(1.,.55,.12)*halo*(1.-disc*.7);c+=vec3(1.,.66,.22)*rays*smoothstep(.27,.4,r)*(1.-smoothstep(.45,1.,r))*.8;
    float a_=k*(1.-smoothstep(.85,1.,r));gl_FragColor=vec4(c*a_,a_);}`, u, 4);
  return {
    /** pos: where it stands; size: metres from its middle to the edge of its light; k: 0..1 how much of it is there */
    set(pos, size, k, cam, time) { m.visible = k > .01; if (!m.visible) return; m.position.copy(pos); m.scale.setScalar(size); m.quaternion.copy(cam.quaternion); u.k.value = k; u.t.value = time; },
    end() { scene.remove(m); m.geometry.dispose(); m.material.dispose(); },
  };
}
/** one stroke of the cross: a tapered blade of light, drawn across the screen. angle: in the plane of the lens */
export function blade(scene, angle) {
  const u = { k: { value: 0 }, grow: { value: 0 } };
  const m = board(scene, `varying vec2 v;uniform float k,grow;void main(){float x=v.x,y=v.y;float tip=max(0.,1.-x*x);
    float cut=step(x,grow*2.-1.);float w=pow(tip,1.4);float core=1.-smoothstep(.0,.07*w+.004,abs(y));float glow=exp(-abs(y)/(.16*w+.01))*w;
    vec3 c=vec3(1.,.97,.86)*core*1.6+vec3(1.,.62,.16)*glow*.9;float a_=clamp(core+glow*.7,0.,1.)*k*cut;gl_FragColor=vec4(c*k*cut,a_);}`, u, 12);
  m.material.depthTest = false;
  return {
    set(pos, length, width, grow, k, cam) { m.visible = k > .01 && grow > .001; if (!m.visible) return; m.position.copy(pos); m.quaternion.copy(cam.quaternion); m.rotateZ(angle); m.scale.set(length, width, 1); u.k.value = k; u.grow.value = clamp(grow); },
    end() { scene.remove(m); m.geometry.dispose(); m.material.dispose(); },
  };
}
