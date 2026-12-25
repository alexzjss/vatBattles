// Dev-only viewer of the scene cast of Leva 1 (they are not registered in the game).
// lab-l1.html?items=who:pose:yaw:t,...   who: an id of L1_FIGHTERS, or voador dragaofogo dragaogelo
// pose: a key of L1_POSES, or idle (the character's own). creatures: idle fly walk breath die; t in seconds.
// &turn=degrees turns the head (turnHead). &d= distance  &y= height  &cx= side  &sp= spacing  &fov=  &bg=#hex (no floor)  window.paint(hex) paints again, window.where(i) the head on screen
import * as THREE from 'three';
import { L1_FIGHTERS, L1_POSES, l1Fighter, poseOf, turnHead } from './characters/l1/index.js';
import { celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#8a7a68'); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 200);
if (!q.get('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const items = q.get('items').split(',').map(s => { const [who, cl = 'idle', yaw, t] = s.split(':'); return { who, cl, yaw: (+yaw || 0) * Math.PI / 180, t: +t || 0 }; });
const sp = +(q.get('sp') || 1.4), DT = 1 / 60;
for (const [i, it] of items.entries()) {
  const x = (i - (items.length - 1) / 2) * sp;
  if (L1_FIGHTERS[it.who]) { const f = it.f = await l1Fighter(it.who); f.rig.pos.set(x, 0, 0); f.rig.yaw = it.yaw; sc.add(f.group); const P = it.cl === 'idle' ? poseOf(it.who) : L1_POSES[it.cl]; for (let k = 0; k < 90; k++) f.update(DT, P); if (q.has('turn')) turnHead(f, +q.get('turn') * Math.PI / 180); }
  else { const { l1Creature } = await import('./characters/l1/wyverns.js'); const f = it.f = l1Creature(it.who); f.rig.pos.set(x, 0, 0); f.rig.yaw = it.yaw; sc.add(f.group); f.state = it.cl; for (let k = 0; k < Math.round((1.2 + it.t) * 60); k++) f.update(DT); }
}
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + .3, D); cam.lookAt(cx, y, 0); const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H);
window.paint = bg => { if (bg) sc.background.set(bg); post.render(sc, cam); }; window.paint();
window.where = (i = 0) => { const p = items[i].f.rig.world('head', V()); p.y += .06; const a = p.clone().project(cam), b = p.clone().add(V(0, .17, 0)).project(cam); return [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H, Math.abs(b.y - a.y) / 2 * H]; };
window.info = 'ok'; window.ready = 1;
