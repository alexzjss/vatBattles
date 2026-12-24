// Dev-only viewer for the creatures and the lance of Act I (the hand-drawn pages of lab-pa.js, for these). Not in the build.
//   lab-a1.html?items=who:pose:t:yaw,...&d=&y=&cx=&cy=&bg=&fx=
//   who: fubuki, wolf, snow, horse, lancara, lancaserp   pose: idle, walk, run, sit, broken, hurt, die, or an attack id (t: seconds)
import * as THREE from 'three';
import { celEnv, prep, aimKey, G, celChar, outlineChar, charUniforms } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { V } from './core/math.js'; import { VFX } from './vfx/vfx.js';
import { ATO1_BODIES } from './characters/ato1/index.js'; import { prop } from './characters/props.js'; import * as Fx from './vfx/ato1Fx.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight, r = new THREE.WebGLRenderer(); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; document.body.append(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#' + (q.get('bg') || '6e7686'));
const cam = new THREE.PerspectiveCamera(+(q.get('fov') || 30), W / H, .1, 600);
const fl = new THREE.Mesh(prep(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), '#' + (q.get('floor') || '7d7a82'), 5), celEnv()); fl.layers.enable(1); if (!q.get('nofloor')) sc.add(fl);
if (q.get('cold')) { G.uSunCol.value.set(.80, .86, .98); G.uShade.value.set(.34, .40, .58); G.uDeep.value.set(.14, .18, .34); G.uRimCol.value.set(.75, .95, 1.35); G.uFogCol.value.set(.30, .36, .48); G.uFog.value.set(60, 320, .5); } // the light of the snow field
const vfx = new VFX(sc); vfx.cam = cam;
const DT = 1 / 60, items = q.get('items').split(',').map((s, i, all) => { const [who, pose = 'idle', t = 0, yaw = 0] = s.split(':'); return { who, pose, t: +t, yaw: +yaw * Math.PI / 180, x: (i - (all.length - 1) / 2) * +(q.get('sp') || 2) }; });
const t0 = performance.now(), fx = [];
for (const it of items) {
  if (it.who.startsWith('lanca')) {
    const P = prop(it.who), u = charUniforms(), g = new THREE.Group(), a = new THREE.Mesh(P.geo, celChar(u)), b = new THREE.Mesh(P.geo, outlineChar({ ...u, uOut: { value: .0045 } })); a.layers.enable(2); g.add(a, b); g.position.set(it.x, .75, 0); g.rotation.y = it.yaw; sc.add(g); g.updateMatrixWorld(true);
    if (q.get('fx') !== 'no') { const A = new Fx.LanceAura(sc, it.who === 'lancara' ? 'ra' : 'serpent'); A.update(it.t || 1.3, g.matrixWorld); fx.push(A); }
    continue;
  }
  const f = ATO1_BODIES[it.who](); sc.add(f.group); it.f = f; f.rig.yaw = it.yaw;
  const P = it.pose, moving = P === 'walk' || P === 'run', speed = (P === 'run' ? f.spec.gait.run * 1.1 : f.spec.gait.walk) * f.size, atk = !moving && !['idle', 'sit', 'broken', 'hurt', 'die', 'rear'].includes(P);
  f.state = { broken: 'broken', hurt: 'recoil', die: 'dying', sit: 'sit', rear: 'rear' }[P] || 'idle';
  const flames = it.who === 'horse' ? new Fx.HorseFire(sc, f) : null; if (flames) fx.push(flames);
  const n = Math.round((moving ? 2 + it.t : atk ? .6 + it.t : P === 'idle' ? 1 : P === 'die' || P === 'rear' ? it.t || 2 : 2.5 + it.t) * 60), dir = V(Math.sin(it.yaw), 0, Math.cos(it.yaw));
  for (let k = 0; k <= n; k++) {
    const at = (k - n) * DT; f.rig.pos.set(it.x, 0, 0); if (moving) f.rig.pos.addScaledVector(dir, speed * at);
    if (atk) { const x = it.t + at; f.act = x > 0 ? { id: P, t: x } : null; }
    f.update(DT); flames?.update(DT, cam);
  }
}
window.loadMs = performance.now() - t0;
const D = +(q.get('d') || 6), y = +(q.get('y') || 1), cx = +(q.get('cx') || 0); cam.position.set(cx, +(q.get('cy') || y + .3), D); cam.lookAt(cx, y, 0); cam.updateMatrixWorld();
const A = items[0].f, kind = q.get('fx'), ft = +(q.get('ft') || .8);
if (kind === 'shield') { const s = new Fx.HexShield(sc, { size: A.size }); for (let k = 0; k < ft * 60; k++) s.update(DT, A.rig.pos, A.rig.yaw); if (q.get('hit')) { s.hit(A.rig.world('head')); for (let k = 0; k < 6; k++) s.update(DT, A.rig.pos, A.rig.yaw); } if (q.get('shatter')) { s.shatter(); for (let k = 0; k < 24; k++) s.update(DT, A.rig.pos, A.rig.yaw); } fx.push(s); }
if (kind === 'stomp' || kind === 'avalanche') { const s = new Fx.SnowBurst(vfx); const at = A.rig.world('haL', V()).setY(0); if (kind === 'stomp') s.stomp(at, A.size * .5); else s.avalanche(at, V(Math.sin(A.rig.yaw), 0, Math.cos(A.rig.yaw)), { length: A.size * 8, width: A.size * 2.4 }); for (let k = 0; k < ft * 60; k++) { s.update(DT); vfx.update(DT); } fx.push(s); }
const sh = new Shadows(r); sh.update(sc, V(cx, 0, 0)); aimKey(cam, 9); cam.layers.enableAll(); const post = new Post(r, W, H); post.render(sc, cam);
window.info = items.map(i => i.f ? i.f.meshes[0].geometry.attributes.position.count : 0); window.ready = 1;
