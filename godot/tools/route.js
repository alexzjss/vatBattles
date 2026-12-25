// O trajeto do teste, igual nos dois lados: parado, andando, correndo em volta e um golpe. Só o Mikhail, sem HUD, sem os outros dois e sem o que a Godot ainda não desenha (partículas, fumaça, bichos, brilhos).
export const FPS = 30;
const PARTS = [['parado', 3, 0], ['andando', 5, 1.8], ['correndo', 5, 5.5], ['golpe', 2, 0]];
const C = { x: 0, z: -18, r: 9 };
/** o primeiro lugar, perto do pedido, em que o círculo e a câmera não atravessam nada */
function clearing(A) {
  const free = (x, z) => { for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; for (const r of [C.r, C.r + 2.5, C.r + 5, C.r - 3]) { const px = x + r * Math.cos(a), pz = z + r * Math.sin(a); if (A.track.inside(px, pz, A.track.height(px, pz), 1.2)) return false; } if (Math.abs(A.track.height(x + C.r * Math.cos(a), z + C.r * Math.sin(a)) - A.track.height(x, z)) > 2) return false; } return true; };
  for (let d = 0; d < 160; d += 6) for (let i = 0; i < Math.max(1, d); i += 3) { const a = i / Math.max(1, d) * Math.PI * 2, x = C.x + d * Math.cos(a), z = C.z + d * Math.sin(a); if (free(x, z)) { C.x = x; C.z = z; return true; } }
  return false;
}
/** o que da cena entra no teste: o desenho do jogo (cel.js), o capim e o céu */
const KEEP = m => { const v = m.vertexShader || ''; return v.includes('skinning_pars_vertex') || v.includes('attribute vec4 r;attribute vec2 w;') || v.includes('attribute float y;attribute vec4 r;') || v.startsWith('varying vec3 d;void main(){d=position;'); };

export async function setup(g) {
  const J = await import('/src/combat/wild/jump.js'), { V } = await import('/src/core/math.js');
  await J.jump(g, 'farm', 'mikhail', true);
  const t = g.task; t.shotT = 0; t.lines_ = []; t.later_ = []; g.cine = false; g.hud.cine(false); g.hud.talk(); t.guard = () => {}; t.dusk = () => {}; t.battle = 0;
  t.place('land', V(C.x, 0, C.z), 0); g.frame(1 / 60); clearing(g.arena); t.place('land', V(C.x + C.r, 0, C.z), 0); t.A.time = t.S.time = .42; t.A.sky_ = t.sky = 'fair'; t.skyT = 999;
  for (let i = 0; i < 120; i++) g.frame(1 / 60);
  const hero = g.player.fig;
  const an = g.player.an, clips = g.player.clips; an.natural = true; an.stop(0);
  const strike = Object.entries(clips).find(([k]) => /^l1$|^light1$|^a1$|^l$/.test(k))?.[1] || Object.values(clips).find(c => c && c.dur < 1.2 && !c.loop);
  const h0 = g.arena.track.h; // altura do chão sob o herói no momento da foto da cena
  g.scene.traverse(o => { if (!o.isMesh) return; let p = o, mine = false; while (p) { if (p === hero.group) mine = true; p = p.parent; } if (!mine && (!KEEP(o.material) || isFighter(o))) o.visible = false; });
  for (const m of [hero.wm, hero.wh, ...(hero.bm || []), ...(hero.sm || [])]) if (m) m.userData.hero = 1;
  return { g, hero, an, strike, h0, V, center: [C.x, C.z] };
  function isFighter(o) { return o.material.vertexShader.includes('skinning_pars_vertex') && o.material.defines?.CHAR; }
}
export const LENGTH = PARTS.reduce((s, p) => s + p[1], 0) * FPS;
/** o estado no quadro n (os quadros vêm em ordem) */
export function frame(R, n) {
  const dt = 1 / FPS; let t = n * dt, k = 0, dist = 0; while (k < PARTS.length - 1 && t >= PARTS[k][1]) { dist += PARTS[k][1] * PARTS[k][2]; t -= PARTS[k][1]; k++; }
  const [name, , sp] = PARTS[k]; dist += t * sp;
  const a = dist / C.r, x = C.x + C.r * Math.cos(a), z = C.z + C.r * Math.sin(a), yaw = Math.atan2(-Math.sin(a), Math.cos(a));
  const A = R.g.arena, h = A.track.height(x, z), y = h - R.h0;
  if (name === 'golpe' && !R.hit) { R.an.play(R.strike, {}); R.hit = true; }
  const pose = R.an.update(dt, 0, sp, 9);
  R.hero.rig.pos.set(x, y, z); R.hero.rig.yaw = yaw; R.hero.update(dt, pose); R.hero.group.visible = true; R.hero.group.updateMatrixWorld(true);
  const back = 5.6; const cam = R.g.cam; const from = [x - Math.sin(yaw) * back, y + 2.3, z - Math.cos(yaw) * back], to = [x, y + 1.15, z];
  cam.position.set(...from); cam.lookAt(...to); cam.fov = 45; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return { name, pos: [x, y, z], from, to };
}
