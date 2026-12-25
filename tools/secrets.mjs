// Walks to every secret of the open world, and into every place under the land, and works it the way it is meant to be worked. Lists those that did not give way or could not be opened.
//   OUT=dir/ node tools/play.mjs tools/secrets.mjs      (with OUT set, one picture of each kind)
export default async function ({ p, step, shot, S }) {
  await p.evaluate(async () => { const J = await import('/src/combat/wild/jump.js'); await J.jump(__game, 'farm', 'shinkai', true); window.V = (await import('/src/core/math.js')).V; });
  await step(40);
  await p.evaluate(() => {
    const g = __game, t = g.task;
    window.calm = () => { t.shotT = 0; t.lines_ = []; t.later_ = []; g.cine = false; g.hud.cine(false); g.hud.talk(); g.hud.clue(); t.done_ = new Set(); t.pack.clear(); t.guard = () => {}; t.dusk = () => {}; t.battle = 0; };
    window.go = (s, t_ = .42, sky = 'fair') => { calm(); const off = s.kind === 'web' ? 2 : 4; t.place(s.Z.id, V(s.p.x, 0, s.p.z + off), Math.PI); t.A.time = t.S.time = t_; t.A.sky_ = t.sky = sky; t.skyT = 999; };
    window.act = (re, at) => { const l = s => typeof s.label === 'function' ? s.label() : s.label; t.spots_ = null; const P = at || g.player.pos; const L = t.spots().filter(s => new RegExp(re).test(l(s))).sort((a, b) => Math.hypot(a.at.x - P.x, a.at.z - P.z) - Math.hypot(b.at.x - P.x, b.at.z - P.z)); if (!L[0] || Math.hypot(L[0].at.x - P.x, L[0].at.z - P.z) > 24) return false; L[0].go(); return true; };
    window.thru = (tool, s, q, h) => { const y = g.arena.y(q.x, q.z) + h; t.touch(tool, V(q.x - 2, y, q.z), V(q.x + 2, y, q.z)); };
    window.as = id => { calm(); if (g.player.id !== id) { t.coolS = 0; t.swap(id, 1); } };
    t.S.flags.x_pa = t.S.flags.x_archote = 0;
    /* is there a way on foot from where one comes in to q? */
    window.way = (zone, a, q) => { const A = g.arena, S = .5, seen = new Set(), todo = [[Math.round(a.x / S), Math.round(a.z / S)]]; if (A.zone.id !== zone) return false; while (todo.length) { const [i, j] = todo.pop(); if (Math.hypot(i * S - q.x, j * S - q.z) < 2.4) return true; for (const [x, z] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const k = x + ',' + z; if (seen.has(k) || Math.abs(x) > 200 || Math.abs(z) > 500) continue; seen.add(k); const p = V(x * S, 0, z * S); A.tr.push(p, .4, 0); if (Math.hypot(p.x - x * S, p.z - z * S) < .05) todo.push([x, z]); } } return false; };
  });
  const sites = await p.evaluate(async () => { const { DUNGEONS } = await import('/src/world/wild/dungeons.js'), t = __game.task, out = t.secrets.list.map(s => [s.id, s.kind]); window.D = DUNGEONS; for (const id in DUNGEONS) { calm(); t.place(id, DUNGEONS[id].start.clone(), Math.PI); out.push(...t.secrets.zones[id].list.map(s => [s.id, s.kind])); const last = t.secrets.zones[id].list.find(s => s.kind === 'prize'); if (!last.has() && t.secrets.zones[id].list.some(s => s !== last && !s.has()) && way(id, DUNGEONS[id].start, last.p)) window.early = [...(window.early || []), id]; } return out; });
  const bad = [], seen = new Set(), only = process.env.ONLY?.split(','), [part, parts] = (process.env.PART || '0/1').split('/').map(Number); // PART=0/3, 1/3, 2/3: a third of the places each, to be run side by side; what lies under the land goes with the first
  const ev = (fn, a) => p.evaluate(fn, a);
  for (const [n, [id, kind]] of sites.entries()) try {
    if (n % parts !== part) continue;
    if (only && !only.includes(kind)) continue;
    await ev(([id, kind]) => { const s = __game.task.secrets.by[id]; if (kind === 'chain' || kind === 'tomb' || kind === 'ghostlever') as('thomas'); else if (kind === 'vanes' || kind === 'mill' || kind === 'sluice') as('mikhail'); else as('shinkai'); go(s, kind === 'night' || s.o.night ? .0 : kind === 'dial' ? .75 : .42, kind === 'rain' ? 'rain' : 'fair'); }, [id, kind]);
    await step(kind === 'rain' ? 400 : kind === 'night' || kind === 'dial' || kind === 'crow' ? 30 : 4);
    if (process.env.OUT && !seen.has(kind)) { seen.add(kind); await ev(id => { calm(); const s = __game.task.secrets.by[id]; __game.task.place(s.Z.id, V(s.p.x + 2, 0, s.p.z + 13), 3.3); }, id); await step(30); await shot(S + 'k_' + kind + '.png'); await ev(id => go(__game.task.secrets.by[id], __game.task.A.time, __game.task.sky), id); await step(3); }
    const why = await ev(([id, kind]) => {
      const t = __game.task, G = __game, sec = t.secrets, s = sec.by[id], k = s.k, F = t.S.flags, q = (x, z) => V(s.p.x + x, 0, s.p.z + z); calm();
      if (kind === 'mill') thru('vento', s, q(0, 3), 4);
      else if (kind === 'yard') act('tranca', q(0, 5));
      else if (kind === 'fires') { F.x_archote = 1; if (!act('Acender o archote', s.p)) return 'no brazier'; for (const [x, z] of [[-9, -4], [8, -7], [2, 10]]) { G.player.pos.set(s.p.x + x, 0, s.p.z + z); act('^Acender$', q(x, z)); } }
      else if (kind === 'stones') for (const v of s.o.song || [0, 3, 1, 4, 2]) k.voice(v);
      else if (kind === 'rock' || kind === 'pebble') thru('picareta', s, s.p, kind === 'rock' ? 1.4 : .6);
      else if (kind === 'chain') act('Corroer', s.p);
      else if (kind === 'sluice') { if (!t.S.items.includes('botas')) t.S.items.push('botas'); const K = G.player.kit; if (!K.acc.includes('botas')) K.acc[2] = 'botas'; G.player.pos.set(s.p.x - 5, 0, -159.6); if (!F.iron) G.player.latch(); for (let i = 0; i < 3; i++) s.k.step(1 / 60); F.iron = 0; }
      else if (kind === 'relay') { for (const [x, z] of [[-6, -142.8], [7, -150], [-6, -153.8]]) sec.stake(V(x, 0, z)); if (sec.wire.length !== 3) return 'stakes ' + sec.wire.length; s.k.go(); sec.unwire(); }
      else if (kind === 'mast') thru('raio', s, s.p, 1);
      else if (kind === 'eye') thru('rifle', s, q(-.55, 0), 4.8);
      else if (kind === 'salt') { thru('sal', s, s.p, 0); G.player.pos.set(s.p.x + 9, 0, s.p.z + 12); if (!act('Cavar', q(9, 12))) return 'no mound'; return F['x_' + id + '2'] ? '' : 'not dug'; }
      else if (kind === 'levers') for (const l of k.levers) k.pull(l);
      else if (kind === 'cache') { const n = s.o.note || id; if (!t.S.notes.includes(n)) t.S.notes.push(n); if (!act('Cavar', q(.6, 0))) return 'nowhere to dig'; }
      else if (kind === 'statues') for (const f of k.figures) for (let i = 0; i < 4 && f.k; i++) k.turnIt(f);
      else if (kind === 'vanes') for (const v of k.vanes) for (let i = 0; i < 4 && v.k; i++) { v.cd = 0; k.blow(v); }
      else if (kind === 'blocks') for (let i = 0; i < 12 && !s.has(); i++) { const b = k.block(), dx = k.plate.x - b.x, dz = k.plate.z - b.z, x = Math.abs(dx) > .5; G.player.pos.set(b.x - (x ? Math.sign(dx) * 1.8 : 0), 0, b.z - (x ? 0 : Math.sign(dz) * 1.8)); k.move(1); }
      else if (kind === 'tombs') for (let h = 0; h < 5; h++) k.tap(k.graves.find(f => f.h === h));
      else if (kind === 'bells') { for (const [x, z, h] of [[-9, 3, 4], [1, -9, 6], [10, 2, 5]]) thru('rifle', s, q(x + .62, z), h); }
      else if (kind === 'conductor') { for (const r of k.rods) r.up = 1; thru('raio', s, s.p, 1); }
      else if (kind === 'hang') thru('rifle', s, q(.5, 0), 3.7);
      else if (kind === 'race') { k.start(); return ''; }
      else if (kind === 'shed') thru(s.o.ghost ? 'sal' : 'picareta', s, q(0, 2.4), s.o.ghost ? 0 : 1.3);
      else if (kind === 'dig') act('Cavar', s.p);
      else if (kind === 'cairn') act('Desmontar', s.p);
      else if (kind === 'jar') thru('rifle', s, s.p, 3);
      else if (kind === 'crow') thru('rifle', s, s.p, s.o.h + .35);
      else if (kind === 'tomb') act('Arrancar', s.p);
      else if (kind === 'mouth') thru('picareta', s, s.p, 1.4);
      else if (kind === 'liftpower') thru('raio', s, s.p, 1);
      else if (kind === 'prize') act('Abrir o ba', s.p);
      else if (kind === 'ghostlever') { t.lamp.down = V(s.p.x, 0, s.p.z + 30); t.lamp.step(.02); if (s.k.pull()) return 'pulled with no lantern near'; G.player.pos.set(s.p.x + 1, 0, s.p.z); t.lamp.down = G.player.pos.clone(); t.lamp.step(.02); if (!s.k.pull()) return 'would not pull in the light'; }
      return '';
    }, [id, kind]);
    if (kind === 'light') for (let i = 0; i < 6; i++) { await ev(([id, i]) => { calm(); const k = __game.task.secrets.by[id].k, q = k.path[Math.min(i, 4)]; __game.player.pos.set(q.x, 0, q.z); __game.arena.tr.was = null; }, [id, i]); await step(90); }
    if (kind === 'ghostlever') { await step(60); const shut = await ev(id => { const s = __game.task.secrets.by[id], d = __game.arena.zone.doors.find(d => d.needs[0] === id); const open = d.bar.off; __game.player.pos.set(0, 0, s.o.gate - 2.5); __game.arena.tr.was = null; return !open; }, id); if (shut) bad.push([id, kind, 'gate stayed shut']); await step(20); }
    if (kind === 'dial') await step(10);
    await step(3);
    const state = await ev(([id, kind]) => { calm(); const s = __game.task.secrets.by[id]; if (kind === 'pit') return ''; if (kind === 'race') { if (!act('Abrir o ba', V(s.p.x, 0, s.p.z - 20))) return 'cage stayed shut'; return ''; } if (kind === 'prize') return s.has('c') ? '' : 'chest not opened'; if (!s.has() && kind !== 'web') return 'not solved'; if (s.box && !s.has('c')) { if (kind === 'web') s.open(); else if (!act('Abrir o ba', s.box.p)) return 'chest not offered'; } return ''; }, [id, kind]);
    await step(130); if (why || state) bad.push([id, kind, why || state]);
    if (why || state) console.log('FAIL', id, kind, why || state); if (n % 30 < parts) console.log(`... ${n + 1}/${sites.length}`);
  } catch (e) { console.log('FAIL', id, kind, e.message.split('\n')[0]); bad.push([id, kind, e.message.split('\n').slice(0, 4).join(' | ')]); await ev(() => calm()); }
  for (const id of await ev(() => window.early || [])) bad.push([id, 'zone', 'the last room is reached with the doors shut']);
  /* with everything solved the doors are open, all of it can be walked, and every way down leads down and back */
  if (!only && !part) for (const id of await ev(() => Object.keys(D))) { const why = await ev(id => { calm(); const t = __game.task, sec = t.secrets; t.place(id, D[id].start.clone(), Math.PI); /* the floor that is gone holds only in the lantern's light: here it is all lit */ const lit = t.lamp.lit; t.lamp.lit = () => true; for (const s of sec.zones[id].list) if (s.kind === 'pit') s.k.step(.02); t.lamp.lit = lit; return sec.zones[id].list.filter(s => s.kind !== 'pit' && !way(id, D[id].start, s.p)).map(s => s.id).concat(way(id, D[id].start, D[id].out) ? [] : ['the way out']).join(' '); }, id); if (why) bad.push([id, 'zone', 'no way to ' + why]); }
  if (!only && !part) for (const [zone, hero, label, at] of [['d_cata', 'thomas', '^Descer$', 'e_tomb'], ['d_ice', 'shinkai', 'Entrar na gruta', 'e_ice'], ['d_engine', 'shinkai', '^Descer$', 'lift'], ['d_bunker', 'shinkai', 'P.r a m', 'cut'], ['d_well', 'mikhail', 'Descer pela corda', 'well']]) {
    await ev(async ([hero, at]) => { calm(); as(hero); const t = __game.task, { SPOTS } = await import('/src/world/wild/regions.js'), { PLACE } = await import('/src/world/wild/land.js'); t.F_.cut = 1; const q = at === 'lift' ? SPOTS.lift : at === 'cut' ? SPOTS.cut : at === 'well' ? V(PLACE.farm.x + 9, 0, PLACE.farm.z - 1.4) : t.secrets.by[at].p; t.place('land', V(q.x, 0, q.z + 2), Math.PI); window.mark = V(q.x, 0, q.z); }, [hero, at]); await step(5);
    const went = await ev(label => { calm(); return act(label, mark); }, label); await step(150); const inz = await ev(() => __game.arena.zone.id); if (!went || inz !== zone) { bad.push([zone, 'entrance', went ? 'ended in ' + inz : 'not offered']); continue; }
    await ev(z => { calm(); __game.task.place(z, D[z].out.clone(), 0); }, zone); await step(5); await ev(() => { calm(); act('^Subir$'); }); await step(150); const back = await ev(() => __game.arena.zone.id); if (back !== 'land') bad.push([zone, 'entrance', 'no way back']);
  }
  console.log(`${sites.length} places; ${bad.length} failed`); for (const b of bad) console.log(' ', b.join(' '));
  console.log(await ev(() => { const S = __game.task.S; return JSON.stringify({ crows: S.flags.x_crows, pieces: S.flags.x_pieces, pts: S.pts, flasks: S.flasks, notes: S.notes }); }));
}
