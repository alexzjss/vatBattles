// The stage behind the title, the options and the controls: a summit by day over a valley, with one of the three seen from behind.
// Every few seconds a light grows behind him, takes him over and leaves the next one in his place.
// A scene and camera of its own: the arenas and the fight are never touched.
import { enrich } from '../render/skyfx.js';
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M4, box, rock } from '../world/arena.js'; import { bit, cyl } from '../world/kit.js'; import { peaks } from '../world/vista.js';
import { celEnv, prep, G, NOISE, LIT_ADD, aimKey } from '../render/cel.js'; import { loadFighter, Fighter } from '../characters/fighter.js'; import { dress } from '../characters/roster.js';
import { NEUTRAL } from '../anim/pose.js'; import { MOODS } from '../world/moods.js'; import { V, rng, clamp, smooth, damp } from '../core/math.js';

const HEROES = ['shinkai', 'thomas', 'mikhail'];
/** seconds each one stays; the change: rise of the light, the swap at its height, the fall */
const STAY = 9, RISE = .75, FALL = 1.05;
/** standing at ease, both arms long: each his own way of holding his weight and his head */
export const CALM = {
  shinkai: { h: [0, .93, 0], hr: [0, -6, 0], s: [1, 4, 0], hd: [3, 12, 0], RF: [-.12, 0, -.02, -10, 0], LF: [.13, 0, .03, 12, 0] },
  thomas: { h: [0, .935, 0], hr: [0, 5, 0], s: [-1, -3, 0], hd: [-2, -11, 0], RF: [-.11, 0, .01, -8, 0], LF: [.12, 0, -.01, 10, 0] },
  mikhail: { h: [0, .925, 0], hr: [0, -4, 1], s: [2, 3, -1], hd: [-3, 8, 0], RF: [-.15, 0, -.02, -13, 0], LF: [.15, 0, .03, 12, 0] },
};
const SUN = V(.35, .5, -.8).normalize();

/** day sky: a strong blue overhead, pale at the horizon, heaped white cloud low down and the sun high on the right */
function sky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, uSun: { value: SUN } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime;uniform vec3 uSun;${NOISE}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 col=mix(vec3(.55,.76,.95),vec3(.16,.47,.88),smoothstep(0.,.17,y));col=mix(col,vec3(.03,.20,.62),smoothstep(.14,.55,y));
      vec2 q=vec2(atan(n.x,-n.z)*3.2+uTime*.008,y*13.);float big=fbm(q*vec2(.75,.55)+3.),fine=fbm(q*2.6+big*2.);float h=big*.75+fine*.35-smoothstep(.10,.34,y)*.22;
      float c=smoothstep(.56,.64,h)*smoothstep(.004,.03,y);vec3 white=mix(vec3(.60,.70,.90),vec3(.98,.97,.95),smoothstep(.60,.80,h+fine*.12));col=mix(col,white,c*.94);
      float wisp=smoothstep(.55,.8,fbm(vec2(q.x*.6-uTime*.004,y*34.)))*smoothstep(.12,.3,y);col=mix(col,vec3(.80,.88,.98),wisp*.35);
      float s=max(dot(n,uSun),0.);col+=vec3(.40,.34,.24)*pow(s,30.)*.5+vec3(1.,.93,.75)*smoothstep(.9992,.9996,s);gl_FragColor=vec4(col,1.);}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; scene.add(o);
}
/** tufts of dry grass that lean with the wind, where at() puts them */
function grass(scene, R, n, at) {
  const blade = new THREE.ConeGeometry(.012, 1, 3).translate(0, .5, 0), m = new THREE.ShaderMaterial({ uniforms: { uTime: G.uTime }, vertexShader: 'uniform float uTime;varying float h;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);h=position.y;float w=sin(uTime*1.7+p.x*1.3+p.z*.9)*.5+sin(uTime*3.1+p.x*4.)*.25;p.x+=(.16+w*.12)*h*h*.5;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.10,.16,.09),vec3(.55,.58,.28),h),1.);}' });
  const im = new THREE.InstancedMesh(blade, m, n * 7); let k = 0;
  for (let i = 0; i < n; i++) { const [x, y, z] = at(), s = .09 + R() * .2; for (let j = 0; j < 7; j++) im.setMatrixAt(k++, M4(x + (R() - .5) * .16, y - .01, z + (R() - .5) * .16, R() * 6, (R() - .5) * .7, (R() - .5) * .7, 1, s * (.6 + R() * .7), 1)); }
  im.frustumCulled = false; scene.add(im);
}
/** the valley far under the summit: fields, a river, a town of steep roofs round its clock tower, woods, and ranges behind */
function valley(scene, mat, add) {
  const R = rng(311), Y = -11;
  add(prep(new THREE.CircleGeometry(230, 64).toNonIndexed().rotateX(-Math.PI / 2).translate(0, Y - .05, 0), '#5f8a68', 2), false);
  { const g = []; for (let i = 0; i < 90; i++) { const a = (R() - .5) * 2.6, d = 45 + R() * 110; g.push(box(5 + R() * 11, .05, 4 + R() * 9, Math.sin(a) * d, Y + R() * .06, -Math.cos(a) * d, ['#7d9c5c', '#9aa563', '#557f62', '#b2a06a'][i % 4], 2, R() * 3)); } for (let i = 0; i < 26; i++) g.push(box(7, .1, 9, -48 + i * 4.2 + Math.sin(i * .7) * 3, Y + .08, -62 - i * 2.1 + Math.sin(i * .5) * 9, '#6fa8d8', 2, 1.0)); add(mergeGeometries(g), false); }
  { const g = [], house = (x, z, w, h, l, ry, wall, roof) => { g.push(box(w, h, l, x, Y + h / 2, z, wall, 2, ry), bit(new THREE.ConeGeometry(.72, 1, 4).rotateY(Math.PI / 4), roof, 2, x, Y + h + w * .36, z, ry, 0, 0, w * 1.12, w * .72, l * 1.12)); };
    for (let i = 0; i < 170; i++) { const a = (R() - .5) * 1.25, d = 62 + R() * R() * 55, x = Math.sin(a) * d + 4, z = -Math.cos(a) * d; if (Math.hypot(x - 14, z + 80) < 5) continue; house(x, z, 1.4 + R() * 1.6, 1.2 + R() * 2, 1.8 + R() * 2, R() * .5 - .25, ['#e6dcc4', '#d3c2a4', '#c9d0d8', '#e0c7b2'][i % 4], ['#a9543f', '#8a4a58', '#4f6a86', '#b06c3e'][(i * 7) % 4]); }
    g.push(box(3.4, 11, 3.4, 14, Y + 5.5, -80, '#d8ccb2', 2), box(4, .5, 4, 14, Y + 11.2, -80, '#9d8f78', 2), box(3, 2.6, 3, 14, Y + 12.7, -80, '#cdbfa2', 2), bit(new THREE.ConeGeometry(2.4, 4.4, 4).rotateY(Math.PI / 4), '#3f5670', 2, 14, Y + 16.2, -80), bit(new THREE.CylinderGeometry(1.15, 1.15, .2, 20).rotateX(Math.PI / 2), '#f2e6c2', 2, 14, Y + 9, -78.2), box(.14, .95, .1, 14, Y + 9.4, -78.05, '#2a2a34', 2), bit(new THREE.BoxGeometry(.14, .7, .1), '#2a2a34', 2, 14.24, Y + 9.18, -78.04, 0, 0, -.9));
    add(mergeGeometries(g), false); }
  { const tree = prep(new THREE.ConeGeometry(.7, 2.2, 6).toNonIndexed().translate(0, 1.1, 0), '#3f6a55', 2), im = new THREE.InstancedMesh(tree, mat, 700); for (let i = 0; i < 700; i++) { const a = (R() - .5) * 2.8, d = 50 + R() * 120, s = .5 + R() * .9, town = Math.abs(a) < .65 && d < 118; im.setMatrixAt(i, M4(Math.sin(a) * d, town ? Y - 5 : Y, -Math.cos(a) * d, R() * 6, 0, 0, s, s * (.8 + R() * .5), s)); } im.frustumCulled = false; scene.add(im); }
  for (const [seed, o] of [[71, { n: 22, d: 150, h: 13, c: '#5b7ba6', snow: '#5b7ba6', y: -12 }], [13, { n: 16, d: 190, h: 26, c: '#7c9cc8', snow: '#e8eef8', y: -13 }]]) add(mergeGeometries(peaks(seed, o)), false);
}
function summit(scene) {
  const mat = celEnv(), R = rng(907), add = (g, shade = true) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; if (shade) m.layers.enable(1); scene.add(m); return m; };
  // the narrow crown of rock he stands on, and the drop under it
  add(prep(new THREE.CircleGeometry(2.6, 14).toNonIndexed().rotateX(-Math.PI / 2), '#8b857a', 2));
  add(mergeGeometries([cyl(3.4, 2.6, 4, 0, -4.02, 0, '#66636a', 2, 9), cyl(7, 3.4, 9, .3, -13, -.3, '#525562', 2, 8)]));
  // crags that come up at the two sides of the view, with grass on them
  const crags = [[-2.9, -2.4, .62], [-3.7, -3.6, 1.05], [-2.1, -1.7, .28], [3.0, -3.2, .5], [4.1, -2.6, .86], [2.2, -1.6, .22], [-5.2, -5, 1.3], [5.6, -5.5, 1.5]];
  { const g = []; for (const [x, z, h] of crags) { g.push(cyl(.9 + h * .5, .45, h + 2.4, x, -2.4, z, '#6f6b70', 2, 6)); for (let i = 0; i < 5; i++) g.push(bit(rock(11 + i).clone(), '#7d7870', 2, x + (R() - .5) * 1.3, h - .12 - R() * .2, z + (R() - .5) * 1, R() * 6, R() * .5, R() * .5, .22 + R() * .24)); } add(mergeGeometries(g)); }
  { let i = 0; const G2 = rng(55); grass(scene, G2, 120, () => { const [x, z, h] = crags[i++ % crags.length]; return [x + (G2() - .5) * 1.1, h + .02, z + (G2() - .5) * .9]; }); }
  valley(scene, mat, add); sky(scene);
}
/** the light behind him: a soft disc with slow rays */
export function halo(scene) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { uTime: G.uTime, uK: { value: 0 }, uC: { value: new THREE.Color() } }, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float uTime,uK;uniform vec3 uC;${NOISE}
    void main(){float r=length(v)*2.,a=atan(v.y,v.x);float ray=vn(vec2(a*7.+uTime*.6,uTime*.3))*.6+vn(vec2(a*19.-uTime,2.))*.4;float core=exp(-r*r*14.),glow=exp(-r*r*3.2)*.55,rays=smoothstep(.45,.95,ray)*(1.-smoothstep(.2,1.,r))*.7;
      gl_FragColor=vec4(mix(uC,vec3(1.),core)*(core*2.6+glow+rays)*uK*(1.-smoothstep(.85,1.,r)),1.);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), m); o.frustumCulled = false; o.renderOrder = 5; o.visible = false; scene.add(o); return o;
}

export class Palco {
  constructor(game) { this.g = game; this.figs = {}; this.i = 0; this.t = 0; this.k = -1; this.clock = 0; this.side = 0; this.on = false; this.ready = false; this.cam = new THREE.PerspectiveCamera(34, 1, .1, 220); this.cam.layers.enableAll(); }
  /** builds the stage and the first figure, then the other two while the menu is already up */
  prepare() { return this.loading ||= this.load().catch(e => { console.error(e); this.failed = true; }); }
  async load() {
    this.scene = new THREE.Scene(); summit(this.scene); this.halo = halo(this.scene); enrich(this.scene);
    for (const id of HEROES) {
      const f = new Fighter(await loadFighter(id)); await dress(f, id); f.group.visible = false; this.scene.add(f.group); this.figs[id] = f; await this.g.compile(f.group, this.scene, this.cam);
      if (!this.ready) { await this.g.compile(this.scene, this.scene, this.cam); this.ready = true; }
    }
  }
  /** shown behind the title and the options and controls opened from the menu */
  wanted() { const g = this.g; return g.state === 'title' && ['title', 'options', 'controls'].includes(g.front.at) && !this.failed; }
  get hero() { return HEROES[this.i]; }
  /** whether the picture has to go on being redrawn where each one is costly */
  get busy() { return this.on && this.k >= 0; }
  enter() {
    const g = this.g; this.on = true; this.t = 0; this.k = -1; g.post.mood(MOODS.padrao); g.post.comp.uniforms.glow.value = MOODS.padrao.glow; g.shadows.dirty = true; this.side = g.front.at === 'title' ? 0 : 1; for (const [id, f] of Object.entries(this.figs)) dress(f, id); this.show(this.i);
  }
  leave() { const g = this.g; this.on = false; this.k = -1; g.look(); g.shadows.dirty = true; }
  show(i) {
    for (const [id, f] of Object.entries(this.figs)) f.group.visible = false;
    this.i = i; const f = this.figs[HEROES[i]]; if (!f) return; f.group.visible = true; f.rig.pos.set(0, 0, 0); for (const c of f.cloths) c.ready = false; for (let n = 0; n < 40; n++) this.pose(f, 1 / 60);
  }
  /** breathing, the weight passing from leg to leg, the point of the weapon never quite still */
  pose(f, dt) {
    const C = CALM[HEROES[this.i]], t = this.clock, br = Math.sin(t * 1.5), a = Math.sin(t * .37), late = Math.sin(t * 1.5 - .7);
    const P = { ...NEUTRAL, ...C, two: 0, hang: 1, h: [C.h[0] + a * .01, C.h[1] - br * .003, C.h[2]], hr: [C.hr[0], C.hr[1] + a * 1.2, C.hr[2] + a * 1.4], s: [C.s[0] + br * 1.4, C.s[1] - a * 1.2, C.s[2] - a * 1.2], hd: [C.hd[0] - late, C.hd[1] + Math.sin(t * .21) * 6, C.hd[2]] };
    f.rig.yaw = Math.PI + .28; f.rdt = dt; f.update(dt, P);
  }
  update(dt) {
    this.clock += dt; const want = this.halo; let k = 0;
    if (this.k >= 0) {
      const was = this.k; this.k += dt; if (was < RISE && this.k >= RISE) this.show((this.i + 1) % HEROES.length);
      k = this.k < RISE ? smooth(0, RISE, this.k) : 1 - smooth(RISE, RISE + FALL, this.k); if (this.k >= RISE + FALL) { this.k = -1; this.t = 0; }
    } else if ((this.t += dt) > STAY && this.figs[HEROES[(this.i + 1) % HEROES.length]]) this.k = 0;
    const f = this.figs[this.hero]; if (f) { if (!f.group.visible) this.show(this.i); this.pose(f, dt); }
    return k;
  }
  /** returns false while there is nothing of its own to show, and the arena is drawn instead */
  draw(dt) {
    if (!this.wanted()) { if (this.on) this.leave(); return false; }
    if (!this.ready) { this.prepare(); return false; }
    if (!this.on) this.enter();
    const g = this.g, c = this.cam, k = this.update(dt), soft = g.opt.flash ? 1 : .35, w = innerWidth / innerHeight;
    // by day: the arenas write their own light every frame, so this is written again after them
    G.uSunDir.value.copy(SUN); G.uSunCol.value.setRGB(1.12, 1.04, .92); G.uShade.value.setRGB(.56, .63, .86); G.uDeep.value.setRGB(.34, .40, .62); G.uRimCol.value.setRGB(1.3 + k * 3, 1.25 + k * 2.4, 1.15 + k * 1.6); G.uFogCol.value.setRGB(.55, .72, .92); G.uFog.value.set(40, 260, .72); G.uShift.value = 0; G.uWild.value = 0; G.uCrack.value = 0; G.uDial.value = 0; G.uPLp.value.forEach(v => v.set(0, -50, 0, 1));
    // on the title he stands in the middle, in the menu he moves over to the right third (on a narrow screen, not as far); seen from a little below, the horizon low and the sky over him
    this.side = damp(this.side, g.front.at === 'title' ? 0 : clamp((w - .8) / .9), 5, dt || .016);
    const sway = Math.sin(this.clock * .21) * .04, x = -.6 * this.side;
    c.aspect = w; c.fov = w < 1.2 ? 42 : 34; c.position.set(x * .55 + sway, .92, 2.4); c.lookAt(x, 1.27, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const h = this.halo; h.visible = k > .001; if (h.visible) { const f = this.figs[this.hero]; h.position.set(0, 1.25, -.55); h.quaternion.copy(c.quaternion); h.scale.setScalar(.55 + k * .75); h.material.uniforms.uK.value = k * soft * 1.5; h.material.uniforms.uC.value.set('#ffcf8a'); }
    const P = g.post, was = { ...P.fx }; for (const n in P.fx) P.fx[n] = 0; P.fx.flash = Math.pow(k, 3) * .92 * soft; P.flashCol.set('#fff3dc'); P.reach = 6;
    this.scene.updateMatrixWorld(); aimKey(c, dt || 1); g.shadows.update(this.scene, V(0, .8, 0), V(0, 0, -1)); P.render(this.scene, c); Object.assign(P.fx, was);
    return true;
  }
}
