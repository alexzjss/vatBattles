// Where a hero is looked at: the character sheet (ui/equip.js) and the hero's side of the character screen.
// A scene and camera of its own, as the main menu has (palco.js): the hero in the middle of a night of nebulae in his own colour.
// He stands at ease, plays a small gesture now and then, and shows what is being looked at (the weapon, a skill, an outfit).
import * as THREE from 'three';
import { TEX } from '../render/tex.js'; import { G, NOISE, LIT_ADD, aimKey } from '../render/cel.js'; import { loadFighter, Fighter } from '../characters/fighter.js'; import { dress } from '../characters/roster.js';
import { NEUTRAL, Animator, clip } from '../anim/pose.js'; import { playerClips } from '../anim/playerClips.js'; import { MOODS } from '../world/moods.js'; import { ITEMS, loadout, fightingAs } from '../combat/gear.js'; import { PAL } from '../vfx/vfx.js'; import { V, smooth, damp } from '../core/math.js'; import { halo } from './palco.js';

/* ---- poses ---- */
const STAND = { ...NEUTRAL, arm: 1, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [0, 0, 0], hd: [0, 0, 0], R: [-.3, .86, .05], w: [-.2, -.75, .6], L: [.27, .84, .02], RF: [-.11, 0, 0, -10, 0], LF: [.12, 0, .02, 11, 0] };
const OWN = { // each his own way of holding his weight
  shinkai: { hr: [0, -6, 0], s: [1, 4, 0], hd: [2, 8, 0] },
  thomas: { hr: [0, 5, 0], s: [-1, -3, 0], hd: [-2, -8, 0], RF: [-.14, 0, .01, -12, 0], LF: [.14, 0, -.01, 13, 0] },
  mikhail: { h: [0, .925, 0], hr: [0, -4, 1], s: [2, 3, -1], hd: [-3, 6, 0], RF: [-.15, 0, -.02, -13, 0], LF: [.14, 0, .03, 12, 0] },
};
const still = who => ({ ...STAND, ...OWN[who] });
/** there and back: into the pose, held, then down to rest */
const act = (S, pose, hold = 1.6, rise = .7) => clip(S, [{ t: 0 }, { t: rise, hang: 0, ...pose }, { t: rise + hold }, { t: rise * 2 + hold, ...S }], { blend: .15 });
const GESTURE = {
  /* a hand to the chin, the other on the hip */ think: { L: [.07, 1.40, .20], Lp: [.9, -.6, .2], R: [-.23, .98, -.02], Rp: [-1, -.1, -.4], hd: [9, -6, 5], w: [-.3, -.8, -.4] },
  /* both arms to the sky */ stretch: { R: [-.34, 1.92, -.04], L: [.34, 1.92, -.04], Rp: [-1, 0, -.3], Lp: [1, 0, -.3], s: [-12, 0, 0], hd: [-18, 0, 0], w: [-.2, .2, -1] },
  /* the eyes up and away */ sky: { hang: 1, hd: [-20, 26, 0], s: [-4, 8, 0], hr: [0, 6, 0] },
  /* the neck one way and the other */ neck: { hang: 1, hd: [4, 6, 18], s: [0, 0, -4] },
  /* fist into palm */ fist: { R: [-.06, 1.20, .30], L: [.07, 1.20, .31], Rp: [-1, -.4, 0], Lp: [1, -.4, 0], hd: [8, 0, 0], s: [8, 0, 0], w: [0, -.6, .8] },
  /* arms folded */ fold: { R: [.10, 1.17, .22], L: [-.11, 1.22, .19], Rp: [-1, -.5, .2], Lp: [1, -.5, .2], hd: [-4, -10, 0], w: [.9, -.2, .2] },
  /* the blade before the eyes */ blade: { R: [-.14, 1.16, .40], w: [.85, .5, .15], hd: [16, -8, 0], s: [4, 6, 0] },
};
/** what each does while he waits, in turn; 'pick' is the flourish of his own weapon (playerClips.js) */
const IDLE = { shinkai: ['pick', 'neck', 'blade', 'sky'], thomas: ['fist', 'stretch', 'pick', 'fold'], mikhail: ['think', 'stretch', 'pick', 'sky'] };
/** held while a page is open: the weapon shown, by the way it is carried */
const SHOW = {
  maul: { R: [-.30, 1.16, .34], w: [-.03, -1, .08], hd: [0, 10, 0], s: [0, -6, 0] }, // a great weight stands on the floor beside him
  lance: { R: [-.44, 1.05, .22], w: [-.06, 1, .06], hd: [0, 12, 0], s: [0, -6, 0] },
  karate: { R: [-.16, 1.20, .34], L: [.14, 1.28, .38], s: [4, 16, 0], hd: [4, -10, 0] },
  any: { R: [-.45, 1.03, .34], w: [-.50, .70, .50], hd: [4, 16, 0], s: [0, -10, 0] },
};
const CAST = { R: [-.18, 1.30, .52], Rp: [-1, -.6, 0], w: [-.4, .7, .5], L: [.28, 1.0, -.08], s: [0, 16, 0], hd: [4, -12, 0] };
const AIM = { R: [-.20, 1.22, .48], w: [0, 0, 1], L: [.10, 1.14, .38], s: [0, -14, 0], hd: [0, 12, 0] };

/* ---- the night ---- */
function night(scene, uni) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTime: uni.uTime, uDeep: uni.uDeep, uGlow: uni.uGlow, uCloudT: TEX.uCloudT, uStarsT: TEX.uStarsT, uTexOn: TEX.uTexOn },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',
    fragmentShader: `varying vec3 d;uniform float uTime,uTexOn;uniform vec3 uDeep,uGlow;uniform sampler2D uCloudT,uStarsT;${NOISE}
    float star(vec2 q,float k){vec2 c=floor(q),f=fract(q)-.5;float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);vec2 o=vec2(fract(h*13.7),fract(h*71.3))-.5;float r=length(f-o*.7);return step(k,h)*smoothstep(.11,.0,r)*(.55+.45*sin(uTime*(1.+h*3.)+h*40.));}
    void main(){vec3 n=normalize(d);vec2 q=vec2(atan(n.x,-n.z),n.y);
      float a=fbm(q*vec2(1.9,3.1)+vec2(uTime*.006,0.)),b=fbm(q*vec2(4.3,6.)-vec2(uTime*.01,a)+a*1.7),c=fbm(q*11.+b*2.);
      vec3 col=mix(uDeep*.05,uDeep*.30,smoothstep(.5,-.45,n.y+(a-.5)*.5))+vec3(.004,.005,.012);
      float neb=smoothstep(.46,.82,a*.55+b*.45);col=mix(col,uGlow*.26,neb*neb*.9);col+=uGlow*smoothstep(.60,.88,b)*smoothstep(.45,.8,c)*.22;
      col*=1.-smoothstep(.42,.68,fbm(q*vec2(2.6,5.)+7.))*.55; // lanes of dark dust
      if(uTexOn>.5){vec2 s=vec2(q.x*.42+q.y*.22+.31,.34+q.y*.62-q.x*.10);vec3 milk=textureLod(uStarsT,s,0.).rgb;col+=milk*mix(vec3(1.),uGlow,.45)*1.1;col*=.82+.36*textureLod(uCloudT,vec2(q.x*.3+uTime*.002,.5+q.y*.5),0.).g;}
      float s=star(q*70.,.94)*.7+star(q*38.+3.,.965)+star(q*17.+9.,.988)*1.8;col+=s*mix(uGlow,vec3(1.),.65);
      vec2 g=vec2(q.x,q.y+.02)*vec2(2.1,1.5);col+=uGlow*exp(-dot(g,g)*2.2)*.09; // the light he stands against
      col+=uGlow*exp(-pow((n.y+.34)*7.,2.))*(.04+.07*b); // mist about his feet
      gl_FragColor=vec4(col,1.);}` });
  m.userData.photo = 1; const o = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; scene.add(o);
}
/** the floor he stands on: only his shadow and a brushed ring in his colour */
function ground(scene, uni) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...LIT_ADD, uniforms: { uGlow: uni.uGlow, uTime: uni.uTime }, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform vec3 uGlow;uniform float uTime;${NOISE}
    void main(){float r=length(v)*2.,a=atan(v.y,v.x);float dry=vn(vec2(a*14.,r*40.));float ring=smoothstep(.035,.008,abs(r-.62-vn(vec2(a*3.+uTime*.1,1.))*.02))*smoothstep(.2,.7,dry)*(.5+.5*sin(a*2.+uTime*.25));
      gl_FragColor=vec4(uGlow*(ring*.5+exp(-r*r*9.)*.16),1.);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), m); o.position.y = .002; o.frustumCulled = false; scene.add(o);
}
const TINT = new THREE.Color(), LIGHT = ['uSunDir', 'uSunCol', 'uShade', 'uDeep', 'uRimCol', 'uFogCol', 'uFog'], FLAT = ['uShift', 'uWild', 'uCrack', 'uDial'];

export class Galaxia {
  constructor(g) {
    this.g = g; this.figs = {}; this.on = false; this.id = null; this.trying = null; this.page = 'attr'; this.clock = 0; this.turn = 0; this.glow = 0; this.flash = 0; this.wait = 0; this.i = 0;
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 120); this.cam.layers.enableAll(); this.saved = {};
    this.uni = { uTime: { value: 0 }, uDeep: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() } };
    // turned by dragging on the empty part of the picture
    addEventListener('pointerdown', e => { if (this.on && !e.target.closest?.('button,.fside,.fdet,.flist,.fgrid,#chars .col,.df,#tips')) this.drag = e.clientX; });
    addEventListener('pointermove', e => { if (this.drag !== undefined) { this.turn += (e.clientX - this.drag) * .012; this.drag = e.clientX; this.touched = 1; } });
    addEventListener('pointerup', () => { this.drag = undefined; }); addEventListener('pointercancel', () => { this.drag = undefined; });
  }
  /** the character sheet, and our side of the character screen */
  /** the forge of the open world shows whoever would carry what is looked at, at the left (ui/camp.js) */
  get atForge() { const g = this.g; return g.state === 'pause' && !g.front.over && !!g.task?.panel?.preview; }
  wanted() { const g = this.g, F = g.front; return !this.failed && (this.atForge || F.at === 'equip' && (g.state === 'select' || F.over) || F.at === 'chars' && g.state === 'select' && !F.side && !g.starting); }
  get busy() { return this.on && this.flash > 0; }
  get key() { return [this.on, this.id, this.page, JSON.stringify(this.trying), !!this.figs[this.id]?.f, this.turn.toFixed(1)].join(); }
  build() {
    if (this.scene) return; this.scene = new THREE.Scene(); night(this.scene, this.uni); ground(this.scene, this.uni); this.halo = halo(this.scene);
  }
  /** builds a hero's figure the first time he is looked at; until then the night is empty */
  fig(id) {
    let F = this.figs[id]; if (F) return F; F = this.figs[id] = {};
    loadFighter(id).then(async D => { const f = new Fighter(D); this.put(f, id); f.group.visible = false; this.scene.add(f.group); await this.g.compile(f.group, this.scene, this.cam); F.f = f; F.an = new Animator(still(id), {}); F.an.weight = true; if (this.id === id) this.enterHero(id); }).catch(e => { console.error(e); delete this.figs[id]; });
    return F;
  }
  /** which hero and what of him is being looked at. page: a tab of the sheet or 'pick' (the character screen) */
  show(id, page = this.page) {
    this.build(); const other = id !== this.id, turned = page !== this.page; this.id = id; this.page = page; if (other) { this.trying = null; this.flash = this.on ? 1 : 0; this.turn = 0; }
    this.fig(id); if (other || turned) this.enterHero(id);
  }
  /** an item looked at, on him before it is chosen. null: what he wears */
  try(kind, i, item) { this.trying = kind && item !== undefined ? { kind, i, item } : null; this.pose(); }
  enterHero(id) {
    const F = this.figs[id]; if (!F?.f) return; this.wait = 5; this.i = 0; F.an.stop(.01); this.pose(); if (this.page === 'chars') this.play('pick');
  }
  /** what he wears, with what is being tried over it */
  put(f, id) {
    const L = loadout(id); if (!L) return; const T = this.trying, W = { ...L, acc: [...L.acc] };
    if (T && (T.kind === 'weapon' || T.kind === 'outfit') && T.item) W[T.kind] = T.item;
    if (T && T.kind === 'acc') W.acc[T.i] = T.item;
    const key = JSON.stringify([W.weapon, W.outfit, W.acc]); if (f.dressed !== key) { f.dressed = key; dress(f, id, W); }
    f.wield(T?.kind === 'acc' && ITEMS[T.item]?.prop && T.item !== 'botas' ? 1 : 0);
  }
  /** the drawing of the hero's weapon, to know how it is held */
  moves(id) { const W = this.trying?.kind === 'weapon' && ITEMS[this.trying.item]; return W?.moves || fightingAs(id).moves; }
  play(name) {
    const F = this.figs[this.id]; if (!F?.f) return; const S = still(this.id), c = name === 'pick' ? playerClips(this.moves(this.id), this.id).pick : act(S, GESTURE[name]); F.an.play(c, { blend: .25 });
  }
  /** the pose a page holds */
  pose() {
    const F = this.figs[this.id]; if (!F?.f) return; this.put(F.f, this.id); const S = still(this.id), T = this.trying; let held = null;
    if (T?.kind === 'acc' && T.item && ITEMS[T.item]?.prop && T.item !== 'botas') held = AIM;
    else if (this.page === 'weapon') held = SHOW[this.moves(this.id)] || SHOW.any;
    if (held) F.an.play(clip(S, [{ t: 0 }, { t: .5, hang: 0, ...held }]), { blend: .25 }); else if (F.an.clip?.held) F.an.stop(.4);
    if (held) F.an.clip.held = true;
  }
  /** a skill looked at or chosen: the gesture of casting, and his colour running over him */
  cast() { const F = this.figs[this.id]; if (!F?.f) return; this.glow = 1; F.an.play(act(still(this.id), CAST, .9, .35), { blend: .12 }); this.wait = 6; }
  update(dt) {
    this.clock += dt; const F = this.figs[this.id], f = F?.f; for (const [k, o] of Object.entries(this.figs)) if (o.f) o.f.group.visible = k === this.id;
    if (!f) return; const an = F.an;
    if (an.clip && !an.clip.held && an.done) an.stop(.35);
    if (!an.clip && (this.page === 'weapon' || this.trying?.kind === 'acc')) this.pose(); // back to showing it after a gesture
    else if ((!an.clip || an.clip.held && this.page !== 'weapon') && (this.wait -= dt) <= 0) { const L = IDLE[this.id] || ['neck']; this.play(L[this.i++ % L.length]); this.wait = 6 + (this.i % 3); }
    this.turn += this.g.input.look.x * dt * 2.6; if (!this.drag && !this.touched) this.turn = damp(this.turn, 0, .6, dt); this.touched = 0;
    f.rig.pos.set(0, 0, 0); f.rig.yaw = (this.page === 'chars' ? -.22 : .18) + this.turn; f.rdt = dt; f.update(dt, an.update(dt));
    this.glow = Math.max(0, this.glow - dt * .7); f.power(PAL[this.id].a, this.glow * .8);
  }
  leave() { if (!this.on) return; this.on = false; this.trying = null; this.g.look(); this.g.shadows.dirty = true; }
  /** returns false when there is nothing of its own to show, and whatever else is drawn */
  draw(dt) {
    if (!this.wanted()) { this.leave(); return false; }
    const g = this.g, id = this.id; if (!id) return false;
    if (!this.on) { this.on = true; g.shadows.dirty = true; for (const o of Object.values(this.figs)) if (o.f) o.f.dressed = null; this.enterHero(id); }
    const pal = PAL[id], U = this.uni, soft = g.opt.flash ? 1 : .35; U.uTime.value += dt; U.uGlow.value.set(pal.b).lerp(TINT.set(pal.a), .45).lerp(TINT.setRGB(.11, .12, .20), .38); U.uDeep.value.set(pal.b).lerp(TINT.setRGB(.05, .06, .14), .45).multiplyScalar(.6); // his colour, held down: the night stays behind him
    // the light of this night, written over whatever the arena had and given back after the picture
    const was = this.saved; for (const k of LIGHT) (was[k] ||= G[k].value.clone()).copy(G[k].value); for (const k of FLAT) was[k] = G[k].value; const pl = G.uPLp.value.map(v => v.clone()), mood = !this.moody;
    g.post.mood(MOODS.padrao); g.post.comp.uniforms.glow.value = MOODS.padrao.glow;
    G.uSunDir.value.set(-.45, .62, .66).normalize(); G.uSunCol.value.setRGB(1.1, 1.04, .98); G.uShade.value.setRGB(.60, .62, .80); G.uDeep.value.setRGB(.38, .40, .58); G.uRimCol.value.set(pal.a).multiplyScalar(1.15); G.uFog.value.set(40, 200, 0); for (const k of FLAT) G[k].value = 0; G.uPLp.value.forEach(v => v.set(0, -50, 0, 1));
    this.update(dt);
    // on the sheet he stands in the middle, a little left of it (the words are wider than the tabs); on the character screen on the right third
    const c = this.cam, w = innerWidth / innerHeight, tall = w < .8, chars = g.front.at === 'chars';
    const left = this.atForge, x = tall ? 0 : left ? .37 * 2.44 * w : chars ? -.78 * Math.min(1, w - .8) : this.page === 'pick' ? 0 : .07, sway = Math.sin(this.clock * .25) * .035;
    c.aspect = w; c.fov = tall ? 40 : w < 1.2 ? 36 : 30; const d = tall ? 5.4 : left ? 4.9 : 4.55, y = tall ? .55 : .94; c.position.set(x + sway, 1.12, d); c.lookAt(x, y, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const h = this.halo; this.flash = Math.max(0, this.flash - dt * 1.8); const k = smooth(0, 1, this.flash); h.visible = k > .01; if (h.visible) { h.position.set(0, 1.1, -.5); h.quaternion.copy(c.quaternion); h.scale.setScalar(.6 + (1 - k) * .5); h.material.uniforms.uK.value = k * soft * .5; h.material.uniforms.uC.value.set(pal.a); }
    const P = g.post, fx = { ...P.fx }; for (const n in P.fx) P.fx[n] = 0; P.reach = 6;
    this.scene.updateMatrixWorld(); aimKey(c, dt || 1); g.shadows.update(this.scene, V(0, .8, 0), V(0, 0, -1)); P.render(this.scene, c); Object.assign(P.fx, fx);
    for (const k of LIGHT) G[k].value.copy(was[k]); for (const k of FLAT) G[k].value = was[k]; G.uPLp.value.forEach((v, i) => v.copy(pl[i]));
    return true;
  }
}
