// The AIs' studio (dev only, never built into the game): composes contact sheets of models and weapons in one go.
// Driven by oficina/ia.mjs through window.folha(spec) -> { png, info }. Panels share one renderer; each is copied to a 2D sheet.
import * as THREE from 'three';
import { loadFighter, Fighter } from './characters/fighter.js'; import { NEUTRAL, sample } from './anim/pose.js'; import { stanceOf, playerClips } from './anim/playerClips.js';
import { ITEMS, GEAR } from './combat/gear.js'; import { PROPS, prop } from './characters/props.js'; import { icon } from './ui/icons.js';
import { G, celEnv, celChar, outlineChar, charUniforms, prep, aimKey } from './render/cel.js'; import { Shadows } from './render/shadows.js'; import { Post } from './render/post.js'; import { loadSkins, TEX } from './render/tex.js'; import { TUNE } from './combat/tuning.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), MAT_NAMES = { 0: 'pano', 1: 'pele', 2: 'pele tatuada', 3: 'cabelo', 4: 'metal', 5: 'couro', 7: 'brilho próprio', 8: 'rosto', 9: 'íris', 10: 'forro', 11: 'pano costurado', 12: 'calça costurada', 16: 'pano justo' };
let R, post, shadows, size = '', moves = {};
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .05, 100);
const floor = new THREE.Mesh(prep(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), '#8d8078', 8), celEnv()); floor.layers.enable(1);

function setup(w, h) {
  if (!R) { R = new THREE.WebGLRenderer(); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; shadows = new Shadows(R); }
  if (size !== w + 'x' + h) { R.setSize(w, h); post = new Post(R, w, h); size = w + 'x' + h; }
}
async function movesOf(id) { return moves[id] ||= await fetch(`fighters/${id}/fighter.json`).then(r => r.json()).then(j => j.moves).catch(() => 'katana'); }

/** 'solto' (arms long), 'A' (arms out, to read the clothes), 'guarda' (fighting stance) or 'clip:seconds' */
function poseOf(id, mv, pose) {
  const S = stanceOf(id, mv) || NEUTRAL;
  if (pose === 'guarda') return S;
  if (pose === 'A') return { ...NEUTRAL, R: [-.6, .9, .05], L: [.6, .9, .05], RF: [-.2, 0, 0, -10, 0], LF: [.2, 0, 0, 10, 0], h: [0, .94, 0] };
  if (pose && pose !== 'solto') { const [clip, t] = pose.split(':'), C = playerClips(mv, id); if (!C[clip]) throw Error(`clip "${clip}" não existe; há: ${Object.keys(C).join(' ')}`); return sample(C[clip], +t || 0); }
  return { ...S, two: 0, hang: 1, h: [0, .93, 0], hr: [0, 0, 0], s: [0, 0, 0], hd: [0, 0, 0], RF: [-.12, 0, -.01, -10, 0], LF: [.12, 0, .02, 10, 0] };
}

async function fighterOf(it) {
  const D = await loadFighter(it.id, it.url), c = new Fighter(D), mv = ITEMS[it.arma]?.moves || await movesOf(it.id);
  const arm = it.arma || GEAR[it.id]?.start.weapon; if (it.arma && !c.wm) throw Error(it.id + ' não tem arma na mão no modelo'); if (arm && c.wm && (ITEMS[arm] || PROPS[arm])) c.arm(ITEMS[arm] ? ITEMS[arm].prop : arm);
  if (it.semArma && c.wm) c.steel(false);
  c.rig.yaw = (it.yaw || 0) * Math.PI / 180; const p = poseOf(it.id, mv, it.pose); for (let k = 0; k < 90; k++) c.update(1 / 60, p); return c;
}

/** camera distance for a window `tall` metres high, centred on `at` */
function aim(at, tall, w, h, fov = 24, lift = .04) { const d = Math.max(tall, (tall * .62) * h / w) / 2 / Math.tan(fov * Math.PI / 360); cam.fov = fov; cam.aspect = w / h; cam.position.copy(at).add(V(0, d * lift, d)); cam.lookAt(at); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const height = c => c.rig.world('head', V()).y + .30;
function frame(c, foco, w, h) {
  const b = n => c.rig.world(n, V()), head = b('head');
  if (foco === 'rosto') return aim(head.add(V(0, .075, 0)), .36, w, h, 18, 0);
  if (foco === 'busto') return aim(head.add(V(0, -.10, 0)), .74, w, h);
  if (foco === 'torso') return aim(b('chest').add(V(0, -.08, 0)), .80, w, h);
  if (foco === 'quadril') return aim(b('hips'), .70, w, h);
  if (foco === 'pernas') return aim(V(0, .46, 0), 1.0, w, h);
  if (foco === 'pes') return aim(b('ftL').add(b('ftR')).multiplyScalar(.5).add(V(0, .05, 0)), .46, w, h, 24, .35);
  if (foco === 'maos' || foco === 'mao') return aim(b('haR'), .34, w, h, 20, .1);
  const H = height(c); aim(V(0, H / 2, 0), H * 1.16, w, h);
}

/** modes other than the game's look bypass the toon pass: clay (form only), wire (topology), silhouette (read at a distance) */
function plain(modo) {
  const meshes = [], hidden = [], swapped = [], extra = [];
  sc.traverse(o => { if (o.isMesh && o.visible && o !== floor) meshes.push(o); });
  const outline = m => { const s = m.material; return s.side === THREE.BackSide; };
  const mat = modo === 'silhueta' ? new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ color: 0xbdb6ac, roughness: .9, side: THREE.DoubleSide, flatShading: modo === 'facetas' });
  const wire = new THREE.MeshBasicMaterial({ color: 0x10202a, wireframe: true, transparent: true, opacity: .55 });
  for (const m of meshes) {
    if (outline(m)) { m.visible = false; hidden.push(m); continue; }
    swapped.push([m, m.material]); m.material = mat;
    if (modo === 'arame') { const t = m.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, wire) : new THREE.Mesh(m.geometry, wire); if (m.isSkinnedMesh) t.bind(m.skeleton, m.bindMatrix); t.matrixAutoUpdate = false; t.matrix = m.matrix; t.frustumCulled = false; m.parent.add(t); extra.push(t); }
  }
  const lights = [new THREE.HemisphereLight(0xffffff, 0x50443c, 1.7), new THREE.DirectionalLight(0xffffff, 1.9)]; lights[1].position.set(1.5, 2.5, 2); sc.add(...lights);
  const bg = sc.background; sc.background = new THREE.Color(modo === 'silhueta' ? '#f2efe8' : '#565350'); floor.visible = false;
  return { draw() { R.setRenderTarget(null); R.outputColorSpace = THREE.SRGBColorSpace; R.clear(); R.render(sc, cam); R.outputColorSpace = THREE.LinearSRGBColorSpace; },
    undo() { for (const m of hidden) m.visible = true; for (const [m, x] of swapped) m.material = x; for (const t of extra) t.removeFromParent(); sc.remove(...lights); sc.background = bg; floor.visible = true; } };
}

function shoot(modo, centre = V(0, 0, 0)) {
  cam.layers.enableAll();
  if (modo && modo !== 'cor') { const p = plain(modo); p.draw(); return p.undo; }
  shadows.update(sc, centre); aimKey(cam, 9); post.render(sc, cam); return () => { };
}

export function stats(c) {
  const out = { triangulos: {}, materiais: {} }, add = (name, g) => { if (!g?.attributes.position) return; out.triangulos[name] = (out.triangulos[name] || 0) + Math.round((g.index ? g.index.count : g.attributes.position.count) / 3); const m = g.attributes.aMat; if (m) for (let i = 0; i < m.count; i++) { const k = MAT_NAMES[m.getX(i)] || 'mat ' + m.getX(i); out.materiais[k] = (out.materiais[k] || 0) + 1; } };
  add('corpo', c.geo); add('rosto', c.face?.mesh.geometry); add('arma', c.wm?.geometry); for (const q of c.cloths) add('panos', q.mesh.geometry);
  out.total = Object.values(out.triangulos).reduce((a, b) => a + b, 0); out.pontosDeTecido = c.soft ? (c.D.x.soft?.S?.length || 0) : 0; out.altura = +height(c).toFixed(2);
  return out;
}

function sheet(cols, rows, w, h, titulo) {
  const top = titulo ? 34 : 0, cv = document.createElement('canvas'); cv.width = cols * w; cv.height = rows * h + top; const x = cv.getContext('2d'); x.fillStyle = '#15131a'; x.fillRect(0, 0, cv.width, cv.height);
  if (titulo) { x.fillStyle = '#f3e9da'; x.font = 'bold 19px sans-serif'; x.fillText(titulo, 10, 23); }
  return { cv, x, put(i, label, source = R.domElement) { const px = (i % cols) * w, py = top + Math.floor(i / cols) * h; x.drawImage(source, px, py, w, h); if (label) { x.font = 'bold 13px sans-serif'; const l = x.measureText(label).width; x.fillStyle = '#000c'; x.fillRect(px + 4, py + 4, l + 12, 20); x.fillStyle = '#fff'; x.fillText(label, px + 10, py + 19); } x.strokeStyle = '#000'; x.strokeRect(px, py, w, h); } };
}

/** fighters: every panel = { titulo, id, url?, pose, yaw, foco, modo, arma } */
async function models({ titulo, itens, cols = 4, w = 400, h = 560 }) {
  setup(w, h); sc.background = new THREE.Color('#8a7a68');
  const S = sheet(cols, Math.ceil(itens.length / cols), w, h, titulo), info = {};
  if (TUNE.look.photo > 0 && itens.some(i => ['shinkai', 'thomas', 'mikhail'].includes(i.id))) { loadSkins(); while (!TEX.uPOn.value) await new Promise(f => setTimeout(f, 50)); }
  for (let i = 0; i < itens.length; i++) {
    const it = itens[i], c = await fighterOf(it); sc.add(c.group); if (!it.foco || it.foco === 'corpo') sc.add(floor); frame(c, it.foco, w, h);
    const undo = shoot(it.modo); S.put(i, it.titulo); undo(); info[it.grupo || it.id] ||= stats(c); sc.remove(c.group, floor);
  }
  return { png: S.cv.toDataURL(), info };
}

/** a weapon on its own, from every side, and in the hand. url: a draft module exporting default () => ({ w, hold, geo }) */
async function weapon({ titulo, id, url, dono = 'shinkai', w = 400, h = 560 }) {
  setup(w, h); sc.background = new THREE.Color('#8a7a68');
  let key = ITEMS[id]?.prop || id; if (url) { PROPS._rascunho = (await import(/* @vite-ignore */ url)).default; key = '_rascunho'; }
  if (!PROPS[key]) throw Error(`"${id}" não tem corpo em props.js (há: ${Object.keys(PROPS).join(' ')})`);
  const a = prop(key), g = a.geo; if (!g.attributes.position) throw Error(id + ' é a arma que vem no modelo do lutador: use "ver"'); g.computeBoundingBox();
  const bb = g.boundingBox, mid = bb.getCenter(V()), len = bb.max.y - bb.min.y, wide = Math.max(bb.max.z - bb.min.z, bb.max.x - bb.min.x);
  const u = charUniforms(), pivot = new THREE.Group(), mesh = new THREE.Mesh(g, celChar(u)), ink = new THREE.Mesh(g, outlineChar({ ...u, uOut: { value: .0030 } })); mesh.layers.enable(2); pivot.add(mesh, ink); mesh.position.set(-mid.x, -mid.y, -mid.z); ink.position.copy(mesh.position);
  const S = sheet(4, 2, w, h, titulo);
  const views = [['lado', -90, 0, len * 1.1], ['gume', 0, 0, len * 1.1], ['três quartos', -45, 0, len * 1.1], ['verso', 90, 0, len * 1.1], ['punho e guarda', -60, -(mid.y - .02), Math.max(.36, wide * 1.3)], ['ponta', -70, bb.max.y - mid.y - .14, .34]];
  sc.add(pivot); for (let i = 0; i < views.length; i++) { const [name, yaw, y, tall] = views[i]; pivot.rotation.y = yaw * Math.PI / 180; pivot.updateMatrixWorld(true); aim(V(0, y, 0), tall, w, h, 18, 0); const undo = shoot('cor'); S.put(i, name); undo(); } sc.remove(pivot);
  const hands = await fighterOf({ id: dono, pose: 'guarda', yaw: 25, arma: url ? '_rascunho' : (ITEMS[id] ? id : key) }); sc.add(hands.group, floor); frame(hands, 'corpo', w, h); const undo = shoot('cor'); S.put(6, 'na mão de ' + dono); undo(); sc.remove(hands.group, floor);
  // the menu icon, large and at 32 px
  const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x = c2.getContext('2d'); x.fillStyle = '#221826'; x.fillRect(0, 0, w, h); const svg = ITEMS[id] ? icon(id) : '';
  if (svg && ITEMS[id]) { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" ')); await img.decode(); x.drawImage(img, w / 2 - 150, 80, 300, 300); x.drawImage(img, w / 2 - 16, 420, 32, 32); }
  else { x.fillStyle = '#f3e9da'; x.font = '16px sans-serif'; x.fillText('sem ícone ainda (ui/items)', 90, h / 2); }
  S.put(7, 'ícone (grande e 32 px)', c2);
  return { png: S.cv.toDataURL(), info: { comprimento: +len.toFixed(3), largura: +wide.toFixed(3), triangulos: g.attributes.position.count / 3, corte: a.w, solido: a.hold } };
}

window.folha = spec => spec.tipo === 'arma' ? weapon(spec) : models(spec);
window.ready = 1;
