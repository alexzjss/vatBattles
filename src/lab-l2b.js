// Dev-only viewer of the cast of Leva 2, Act II (they are not registered in the game).
// lab-l2b.html?items=who:pose:yaw:t,...   who: an id of L2B_FIGHTERS, or jormungandr
// pose: a key of L2B_POSES, or idle (the character's own). jormungandr: idle rise strike die, t in seconds.
// &draw=1 (Jack draws)  &hold=1 (Hermione holds the helm in front)  &crack=n (stones broken on Brok's helm)  &coils=1
// &d= distance  &y= height  &cx= side  &sp= spacing  &fov=  &bg=#hex (no floor)  &h=1 fit height per fighter. window.paint(hex) paints again, window.where(i) the head on screen
import * as THREE from 'three';
import { L2B_FIGHTERS, L2B_POSES, l2bFighter, poseOf } from './characters/l2b/index.js';
import { celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#8a7a68'); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 200);
if (!q.get('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const items = q.get('items').split(',').map(s => { const [who, cl = 'idle', yaw, t] = s.split(':'); return { who, cl, yaw: (+yaw || 0) * Math.PI / 180, t: +t || 0 }; });
const sp = +(q.get('sp') || 1.4), DT = 1 / 60;
for (const [i, it] of items.entries()) {
  const x = (i - (items.length - 1) / 2) * sp;
  if (L2B_FIGHTERS[it.who]) {
    const f = it.f = await l2bFighter(it.who); f.rig.pos.set(x, 0, 0); f.rig.yaw = it.yaw; if (q.has('unit')) f.rig.scale = +q.get('unit'); if (q.has('nosteel')) f.steel(false); sc.add(f.group); const P = it.cl === 'idle' ? poseOf(it.who) : L2B_POSES[it.cl];
    if (q.has('draw')) { f.blades?.draw(true); f.steel(true); } if (q.has('hold')) f.helm?.hold(true); for (let k = 0; k < +(q.get('crack') || 0); k++) f.stones?.crack(k);
    for (let k = 0; k < 90; k++) f.update(DT, q.has('hold') && f.helm ? L2B_POSES.offer : P);
  } else {
    const { Jormungandr, coils } = await import('./characters/l2b/jormungandr.js'); const f = it.f = new Jormungandr(); f.rig.pos.set(x, 0, 0); f.rig.yaw = it.yaw; sc.add(f.group); if (q.has('coils')) sc.add(coils()); cam.far = 600; cam.updateProjectionMatrix(); f.state = it.cl; for (let k = 0; k < Math.round((.2 + it.t) * 60); k++) f.update(DT);
  }
}
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + .3, D); cam.lookAt(cx, y, 0); const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H);
window.paint = bg => { if (bg) sc.background.set(bg); post.render(sc, cam); }; window.paint();
window.where = (i = 0) => { const f = items[i].f, k = f.rig.scale || 1, p = f.rig.world('head', V()); p.y += .06 * k; const a = p.clone().project(cam), b = p.clone().add(V(0, .17 * k, 0)).project(cam); return [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H, Math.abs(b.y - a.y) / 2 * H]; };
window.info = 'ok'; window.ready = 1;
