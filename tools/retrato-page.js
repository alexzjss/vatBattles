// The page behind tools/retrato.mjs (dev only): one model, standing at ease, lit as in the lab.
import * as THREE from 'three';
import { loadFighter, Fighter } from '../src/characters/fighter.js'; import { stanceOf } from '../src/anim/playerClips.js';
import { celEnv, prep, aimKey } from '../src/render/cel.js'; import { Shadows } from '../src/render/shadows.js'; import { Post } from '../src/render/post.js';
const q = new URLSearchParams(location.search), id = q.get('id'), mode = q.get('mode') || 'sheet', W = innerWidth, H = innerHeight;
const r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(q.has('bg') ? '#' + q.get('bg') : '#8a7a68');
if (!q.has('bg')) { const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); fl.layers.enable(1); sc.add(fl); }
const D = await loadFighter(id), EASE = { ...stanceOf(id, 'katana'), two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [0, 0, 0], hd: [2, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] };
const yaws = mode === 'splash' ? [-14] : mode === 'face' ? [-12] : [0, 40, 90, 180], sp = mode === 'head' ? .62 : 1.25;
const list = yaws.map((a, i) => { const f = new Fighter(D); f.rig.pos.set((i - (yaws.length - 1) / 2) * sp, 0, 0); f.rig.yaw = a * Math.PI / 180; sc.add(f.group); return f; });
const extra = id === 'dankiban' ? list.map(f => import('../src/characters/tentacles.js').then(m => new m.Tentacles(sc, f, mode === 'splash' ? { spread: .62, links: 11 } : {}))) : [];
const tent = await Promise.all(extra);
for (let k = 0; k < 150; k++) { list.forEach(f => f.update(1 / 60, EASE)); tent.forEach(t => t.step(1 / 60)); }
const head = list[0].rig.world('head', new THREE.Vector3()), top = head.y + .22 * list[0].rig.scale;
let cam;
if (mode === 'face') { cam = new THREE.PerspectiveCamera(14, 1, .1, 200); cam.position.set(head.x, head.y + .10, 2.3); cam.lookAt(head.x, head.y + .055, 0); }
else if (mode === 'head') { cam = new THREE.PerspectiveCamera(16, W / H, .1, 200); cam.position.set(0, head.y + .06, 6.2); cam.lookAt(0, head.y + .03, 0); }
else if (mode === 'splash') { cam = new THREE.PerspectiveCamera(20, W / H, .1, 200); const mid = (top - .1) / 2, d = (top + .55) / 2 / Math.tan(10 * Math.PI / 180); cam.position.set(0, mid + .2, d); cam.lookAt(0, mid, 0); }
else { cam = new THREE.PerspectiveCamera(24, W / H, .1, 200); cam.position.set(0, 1.25, 7.4); cam.lookAt(0, .98, 0); }
cam.updateMatrixWorld(); cam.layers.enableAll(); const sh = new Shadows(r); sh.update(sc, new THREE.Vector3()); aimKey(cam, 9);
const post = new Post(r, W, H); post.render(sc, cam);
const e = head.clone(); e.y += .05; e.project(cam); window.info = { eye: [(e.x + 1) / 2, (1 - e.y) / 2] }; window.ready = 1;
