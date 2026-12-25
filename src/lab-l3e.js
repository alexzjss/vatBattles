// Dev-only viewer of the Act III cast of l3-e (not registered in the game).
// lab-l3e.html?items=who:yaw,...  who: an id of L3E_FIGHTERS. &d= distance &y= height &cx= side &sp= spacing &fov= &bg=#hex (no floor). window.paint(hex), window.where(i)
import * as THREE from 'three';
import { L3E_FIGHTERS, l3eFighter, poseOf } from './characters/l3/montanha.js';
import { celEnv, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight; const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.get('bg') || '#8a7a68'); const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 200);
if (!q.get('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const items = q.get('items').split(',').map(s => { const [who, yaw] = s.split(':'); return { who, yaw: (+yaw || 0) * Math.PI / 180 }; }), sp = +(q.get('sp') || 1.3);
for (const [i, it] of items.entries()) { const f = it.f = await l3eFighter(it.who); f.rig.pos.set((i - (items.length - 1) / 2) * sp, 0, 0); f.rig.yaw = it.yaw; sc.add(f.group); if (f.face) f.face.blinkT = 99; for (let k = 0; k < 150; k++) f.update(1 / 60, poseOf(it.who)); }
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, y + .3, D); cam.lookAt(cx, y, 0); const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); cam.updateMatrixWorld(); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H);
window.paint = bg => { if (bg) sc.background.set(bg); post.render(sc, cam); }; window.paint();
window.where = (i = 0) => { const f = items[i].f, k = f.rig.scale || 1, p = f.rig.world('head', V()); p.y += .06 * k; const a = p.clone().project(cam), b = p.clone().add(V(0, .17 * k, 0)).project(cam); return [(a.x + 1) / 2 * W, (1 - a.y) / 2 * H, Math.abs(b.y - a.y) / 2 * H]; };
window.info = 'ok'; window.ready = 1;
