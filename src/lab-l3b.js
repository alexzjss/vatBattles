// Dev-only viewer of the big creatures of Act III (not registered in the game).
// lab-l3b.html?items=id:state:yaw:t:x:z,...  state: a state of the creature, or an attack id (see ACTS); t in seconds.
// &d= distance &y= height &cx= &cy= camera height over y &sp= spacing &fov= &bg=#hex (no floor) &dark=1 &sea=1 (a water line) &break=n (scales of the sea monster already shattered) &far=n (haze starts at n metres) &man=x &my= &mz= (a man of 1.75 m for scale)
// window.paint(hex) paints again, window.where(i) the head on screen
import * as THREE from 'three';
import { L3_GRANDES } from './characters/l3/grandes.js';
import { G, celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js'; import { loadFighter, Fighter } from './characters/fighter.js'; import { L2A_POSES } from './anim/l2aPoses.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || (q.has('dark') ? '#2c2a36' : '#8a8076')); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 600);
if (q.has('sea')) { const sea = new THREE.Mesh(prep(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), '#22404e', 14), celEnv()); sea.layers.enable(1); sc.add(sea); } // a flat stand-in for the water: the sea is the arena's
if (!q.get('bg') && !q.has('sea')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), q.has('dark') ? '#383644' : '#7d756c', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const items = q.get('items').split(',').map(s => { const [who, cl = 'idle', yaw, t, x, z] = s.split(':'); return { who, cl, yaw: (+yaw || 0) * Math.PI / 180, t: +t || 0, x: x === undefined || x === '' ? undefined : +x, z: +z || 0 }; });
const sp = +(q.get('sp') || 2), DT = 1 / 60, ACTS = ['bite', 'pounce', 'howlA', 'claw', 'slam', 'beam', 'flames', 'stomp', 'tail', 'punch', 'gust', 'breach', 'emerge', 'bolt'];
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + +(q.get('cy') ?? .3), D); cam.lookAt(cx, y, 0); cam.updateMatrixWorld();
if (q.has('far')) G.uFog.value.set(+q.get('far'), +q.get('far') * 4, .6); // colossi are framed from far off: push the haze back with the camera
let time = 0; const tick = () => G.uTime.value = time += DT;
for (const [i, it] of items.entries()) {
  const x = it.x ?? (i - (items.length - 1) / 2) * sp, f = it.f = L3_GRANDES[it.who](); f.rig.pos.set(x, 0, it.z); f.rig.yaw = it.yaw; sc.add(f.group);
  const act = ACTS.includes(it.cl); f.state = act ? 'idle' : it.cl; for (let n = 0; n < +(q.get('break') || 0); n++) f.shatter?.(n);
  if (act) { for (let k = 0; k < 90; k++) { tick(); f.update(DT); } for (let k = 0; k <= Math.round(it.t * 60); k++) { f.act = { id: it.cl === 'howlA' ? 'howl' : it.cl, t: k * DT }; tick(); f.update(DT); f.fx?.(DT, cam); } }
  else for (let k = 0; k < Math.round((2.2 + it.t) * 60); k++) { tick(); f.update(DT); f.fx?.(DT, cam); }
}
if (q.has('man')) { const m = new Fighter(await loadFighter('garikl')); m.rig.pos.set(+q.get('man') || 0, +(q.get('my') || 0), +(q.get('mz') || 0)); m.rig.yaw = +(q.get('myaw') || 0) * Math.PI / 180; sc.add(m.group); for (let k = 0; k < 90; k++) m.update(DT, L2A_POSES.ease); }
const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H);
window.paint = bg => { if (bg) sc.background.set(bg); post.render(sc, cam); }; window.paint();
window.where = (i = 0) => { const p = items[i].f.rig.world('head', V()), s = items[i].f.size || 1; const a = p.clone().project(cam), b = p.clone().add(V(0, .17 * s, 0)).project(cam); return [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H, Math.abs(b.y - a.y) / 2 * H]; };
window.info = 'ok'; window.ready = 1;
