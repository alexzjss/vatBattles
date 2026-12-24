// Dev-only viewer and portrait studio of the Act I cast (chapters 1.4 and 1.5); none of them is registered in the game.
// lab-elenco.html?items=who:pose:yaw,...   pose: ease (standing, arms let down: the default) | guard | ride | T | any clip of his weapon with @seconds, e.g. l1@.15
// &d= distance &y= height &cx= side &sp= spacing &fov=   &bg=#rrggbb (no floor)   &fire=0 puts John out
import * as THREE from 'three';
import { loadFighter, Fighter } from './characters/fighter.js'; import { playerClips, stanceOf } from './anim/playerClips.js'; import { sample, NEUTRAL } from './anim/pose.js';
import { Blaze } from './characters/john.js'; import { RIDE } from './anim/trovaoClips.js'; import { ATO1_BODIES } from './characters/ato1/index.js'; import { HorseFire } from './vfx/ato1Fx.js'; import { G, celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer({ preserveDrawingBuffer: true }); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#8a7a68'); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 200);
const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); if (!q.get('bg')) sc.add(fl);
const items = q.get('items').split(',').map(s => { const [who, pose = 'ease', yaw] = s.split(':'); return { who, pose, yaw: (+yaw || 0) * Math.PI / 180 }; });
const sp = +(q.get('sp') || 1.3), fires = [];
// the camera is placed before the figures: the horse's flames face it
cam.position.set(+(q.get('cx') || 0), +(q.get('y') || 1) + +(q.get('up') ?? .3), +(q.get('d') || 6)); cam.lookAt(+(q.get('cx') || 0), +(q.get('y') || 1), 0); cam.updateMatrixWorld();
/** standing still: straight, both arms hanging long (the same pose the game settles into) */
const ease = S => ({ ...S, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [S.s[0] * .15, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] });
for (const [i, it] of items.entries()) {
  const f = it.f = new Fighter(await loadFighter(it.who)), mv = (await (await fetch(`fighters/${it.who}/fighter.json`)).json()).moves;
  f.rig.pos.set((i - (items.length - 1) / 2) * sp, 0, 0); f.rig.yaw = it.yaw; sc.add(f.group);
  const S = stanceOf(it.who, mv); let p;
  if (it.pose === 'ease') p = ease(S); else if (it.pose === 'guard') p = S; else if (it.pose === 'ride') p = RIDE; else if (it.pose === 'T') p = { ...NEUTRAL, R: [-.75, 1.42, 0], L: [.75, 1.42, 0] };
  else { const [cl, t] = it.pose.split('@'); p = sample(playerClips(mv, it.who)[cl], +t || 0); }
  let horse = null; if (it.pose === 'ride') { // on his own mount: the saddle point carries him
    horse = ATO1_BODIES.horse(); sc.add(horse.group); horse.rig.yaw = it.yaw; horse.state = 'idle'; horse.rig.pos.set(f.rig.pos.x, 0, 0); const flames = new HorseFire(sc, horse); for (let k = 0; k < 90; k++) { horse.update(1 / 60); flames.update(1 / 60, cam); }
    f.rig.pos.copy(horse.at('seat')); f.rig.pos.y -= .80 * f.rig.scale;
  }
  for (let k = 0; k < 90; k++) f.update(1 / 60, p);
  if (it.who === 'john' && q.get('fire') !== '0') fires.push(new Blaze(sc).on(f));
}
G.uTime.value = 1.37;
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + +(q.get('up') ?? .3), D); cam.lookAt(cx, y, 0);
const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H);
const draw = () => { fires.forEach(x => { if (items[0].f.group.visible) x.step(0, cam); }); post.render(sc, cam); };
draw();
/** the same instant on another background: the two together give the cut-out its transparency (tools/a1art.mjs) */
window.paint = bg => { sc.background = new THREE.Color(bg); draw(); return r.domElement.toDataURL('image/png'); };
/** where a point of the head lands on the screen, in pixels: to frame the eyes and the face */
window.headAt = () => items.map(it => { const at = V(); it.f.rig.world('head', at); at.y += .14 * it.f.rig.scale; const a = at.clone().project(cam), top = at.clone(); top.y += .14; top.project(cam); return { x: (a.x + 1) / 2 * W, y: (1 - a.y) / 2 * H, r: (a.y - top.y) / -2 * H }; });
/** the empty set, for the difference that gives the cut-out its transparency */
window.bare = on => { items.forEach(it => { it.f.group.visible = !on; }); fires.forEach(x => { x.mesh.visible = !on; }); sh.update(sc, V(cx, 0, 0)); };
window.info = items.length; window.ready = 1;
