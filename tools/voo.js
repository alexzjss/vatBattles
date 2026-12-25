// the flight over the Nation of Nature, live, in the browser: voo.html (npm run voo). Records itself and offers the file at the end.
import { VIEW } from '../src/world/wild/outer.js';
import { ground, KEEP } from '../src/world/wild/land.js';
import { G } from '../src/render/cel.js';
import { CatmullRomCurve3, Vector3 } from 'three';
import { jump } from '../src/combat/wild/jump.js';
import { wipe, load } from '../src/combat/wild/save.js';

const W = [[4700, 1700], [3900, 1400], [2900, 600], [2700, -900], [1830, -2120], [900, -2900], [-115, -3550], [-1300, -3450], [-2515, -3265], [-3050, -2000], [-2860, -635], [-1700, 960], [-700, 500], [0, -140], [0, 420], [-300, 1300], [-1300, 2560], [-1200, 3600], [-1145, 4510], [0, 4300], [970, 3940], [1950, 2200], [2900, 1700], [3500, 1500], [3950, 1420]];
const say = document.createElement('div'); say.style.cssText = 'position:fixed;left:16px;bottom:14px;z-index:99999;font:16px sans-serif;color:#fff;text-shadow:0 1px 4px #000';
const tell = t => { say.innerHTML = t; };

const wait = () => new Promise(r => { const t = setInterval(() => { if (window.ready) { clearInterval(t); r(); } }, 200); });
await wait();
document.body.append(say); tell('Montando o mundo…');
const st = document.createElement('style'); st.textContent = '#ui,#ui *{display:none!important}'; document.head.append(st);
const g = window.__game;
// the game's own saved journey is not touched: whatever it writes is put back when the page is left
const all = { ...localStorage }; addEventListener('pagehide', () => { localStorage.clear(); Object.entries(all).forEach(([k, v]) => localStorage.setItem(k, v)); });
wipe(); load().begun = 1; await jump(g, '1', 'shinkai');
const draw = g.draw.bind(g), tick = dt => { g.draw = () => { }; g.frame(dt); g.draw = draw; };
for (let i = 0; i < 600; i++) { tick(1 / 60); if (i % 30 === 0) await new Promise(requestAnimationFrame); }

// the line of the flight, one point every 4 m; slower over the places
const C = new CatmullRomCurve3(W.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal'), len = C.getLength(), S = [];
for (let s = 0; s <= len; s += 4) { const v = C.getPointAt(s / len); S.push([v.x, v.z]); }
const path = []; for (let s = 0; s < S.length - 1;) { path.push(s); const [x, z] = S[Math.floor(s)], near = Math.min(...W.slice(2, -2).map(([a, b]) => Math.hypot(a - x, b - z))); s += 3.7 + 4.9 * Math.min(1, Math.max(0, (near - 120) / 600)); }
tell('Lendo o relevo…'); await new Promise(requestAnimationFrame);
const top = S.map(([x, z]) => { let h = 12.6; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) h = Math.max(h, ground(x + a * 45, z + b * 45)); return h; });
const near = (L, i, r, step) => { const out = []; for (let j = Math.max(0, i - r); j < Math.min(L.length, i + r); j += step) out.push(L[j]); return out; };
const hi = top.map((_, i) => Math.max(...near(top, i, 110, 5))), alt = hi.map((_, i) => { const n = near(hi, i, 90, 6); return n.reduce((a, b) => a + b, 0) / n.length; });
const at = (L, i) => { const a = Math.max(0, Math.min(L.length - 1, i)), k = Math.floor(a), f = a - k, p = L[k], q = L[Math.min(L.length - 1, k + 1)]; return Array.isArray(p) ? [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f] : p + (q - p) * f; };

VIEW.near = 700; VIEW.far = 2900; VIEW.place = 1700; KEEP.pieces = 900;
const place = (x, z, time) => { const A = g.arena; A.time = time; g.task.sky = 'fair'; g.task.skyT = 200; g.player.pos.set(x, 0, z); g.player.rig.pos?.set(x, 0, z); g.player.hp = g.player.maxHp || 100; };
const hide = () => { g.scene.traverse(o => { if (o.isSkinnedMesh) o.visible = false; }); for (const q of [g.player, g.boss]) { const r = q?.rig?.root || q?.rig?.group; if (r) r.visible = false; } };
function view(u, dt) { // u: where along the path, in points of 4 m
  const [x, z] = at(S, u), time = .38 + .30 * u / S.length; place(x, z, time); tick(dt); place(x, z, time); hide();
  const A = g.arena, ahead = at(S, u + 55), back = at(S, u - 12);
  g.cam.far = 9000; g.cam.fov = 62; g.cam.updateProjectionMatrix(); g.cam.position.set(back[0], at(alt, u) - A.tr.h + 62, back[1]); g.cam.lookAt(ahead[0], at(alt, u + 55) - A.tr.h - 22, ahead[1]); g.cam.updateMatrixWorld();
  G.uFog.value.set(700, 2750, 1); draw(dt);
}
tell('Carregando o começo do voo…');
{ const [x, z] = at(S, 0); for (let k = 0; k < 200; k++) { place(x, z, .38); tick(1 / 30); g.arena.outer.update(x, z, true); if (k % 4 === 0) await new Promise(requestAnimationFrame); if (k > 30 && !g.arena.outer.pending) break; } view(0, 1 / 60); }

const SECS = path.length / 20, canvas = g.renderer.domElement;
function fly() {
  const chunks = [], type = ['video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t));
  const rec = type && new MediaRecorder(canvas.captureStream(60), { mimeType: type, videoBitsPerSecond: 16e6 });
  if (rec) { rec.ondataavailable = e => chunks.push(e.data); rec.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })); a.download = 'sobrevoo.webm'; a.textContent = 'Baixar o vídeo (sobrevoo.webm)'; a.style.cssText = 'color:#9df;font-size:20px'; tell('Fim. Enter repete o voo. '); say.append(a); }; rec.start(1000); }
  let last = performance.now(), t = 0; say.style.display = 'none';
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; // a slow picture never skips ground
    const i = Math.min(path.length - 1, t * 20), u = at(path, i); view(u, dt);
    if (t < SECS) return requestAnimationFrame(loop);
    say.style.display = ''; rec?.stop(); addEventListener('keydown', e => e.key === 'Enter' && fly(), { once: true });
  };
  requestAnimationFrame(loop);
}
window.flight = { secs: SECS, view, path };
tell(`Pronto. Voo de ${Math.round(SECS)} s. <b>Aperte Enter</b> (ou clique) para começar; o vídeo é gravado junto.`);
const go = () => { removeEventListener('keydown', key); removeEventListener('pointerdown', go); fly(); }, key = e => e.key === 'Enter' && go();
addEventListener('keydown', key); addEventListener('pointerdown', go);
