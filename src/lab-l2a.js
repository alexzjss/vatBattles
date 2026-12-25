// Dev-only viewer of the Act II cast of Leva 2 (not registered in the game).
// lab-l2a.html?items=who:pose:yaw:t:x:z,...   who: an id of L2A_FIGHTERS or of L2A_CREATURES
// pose: a key of L2A_POSES, or idle (his own). Creatures: a state (idle walk still dying submerge) or an attack (slam charge sweepL sweepR spout open); t in seconds.
// &d= distance &y= height &cx= side &sp= spacing &fov= &bg=#hex (no floor) &dark=1 &fx=0 (model only). window.paint(hex) paints again, window.where(i) the head on screen
import * as THREE from 'three';
import { L2A_FIGHTERS, L2A_CREATURES, L2A_POSES, l2aFighter, poseOf, dressL2a } from './characters/l2a/index.js';
import { G, celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || (q.has('dark') ? '#3a3440' : '#8a7a68')); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 200);
if (!q.get('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), q.has('dark') ? '#4a4250' : '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const items = q.get('items').split(',').map(s => { const [who, cl = 'idle', yaw, t, x, z] = s.split(':'); return { who, cl, yaw: (+yaw || 0) * Math.PI / 180, t: +t || 0, x: x === undefined || x === '' ? undefined : +x, z: +z || 0 }; });
const sp = +(q.get('sp') || 1.4), DT = 1 / 60, ACTS = ['slam', 'charge', 'sweepL', 'sweepR', 'spout'];
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + .3, D); cam.lookAt(cx, y, 0); cam.updateMatrixWorld();
let time = 0;
for (const [i, it] of items.entries()) {
  const x = it.x ?? (i - (items.length - 1) / 2) * sp;
  if (L2A_FIGHTERS[it.who]) { const f = it.f = await l2aFighter(it.who); f.rig.pos.set(x, 0, it.z); f.rig.yaw = it.yaw; sc.add(f.group); const P = it.cl === 'idle' ? poseOf(it.who) : L2A_POSES[it.cl]; const fx = q.get('fx') === '0' ? null : dressL2a(it.who, f, sc); for (let k = 0; k < 130; k++) { f.update(DT, P); fx?.step(DT, cam); } }
  else { const f = it.f = L2A_CREATURES[it.who](it.who === 'ouroboros' ? { flat: it.cl === 'flat' } : undefined); f.rig.pos.set(x, 0, it.z); f.rig.yaw = it.yaw; sc.add(f.group);
    const act = ACTS.includes(it.cl); if (it.cl === 'open') f.open = 1; f.state = act || ['idle', 'open', 'flat'].includes(it.cl) ? 'idle' : it.cl;
    const n = Math.round((act || it.cl === 'dying' || it.cl === 'submerge' ? 1.5 : 1.5 + it.t) * 60); if (it.cl === 'dying' || it.cl === 'submerge') f.state = 'idle';
    for (let k = 0; k < n; k++) { G.uTime.value = time += DT; f.update(DT); }
    if (act) for (let k = 0; k <= Math.round(it.t * 60); k++) { f.act = { id: it.cl, t: k * DT }; G.uTime.value = time += DT; f.update(DT); }
    if (it.cl === 'dying' || it.cl === 'submerge') { f.state = it.cl; for (let k = 0; k < Math.round(it.t * 60); k++) { G.uTime.value = time += DT; f.update(DT); } } }
}
const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H);
window.paint = bg => { if (bg) sc.background.set(bg); post.render(sc, cam); }; window.paint();
window.where = (i = 0) => { const p = items[i].f.rig.world('head', V()); p.y += .06; const a = p.clone().project(cam), b = p.clone().add(V(0, .17, 0)).project(cam); return [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H, Math.abs(b.y - a.y) / 2 * H]; };
window.info = 'ok'; window.ready = 1;
