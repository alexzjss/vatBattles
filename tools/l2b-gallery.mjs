// The captures of the gallery for the author: the cast of Leva 2 standing in arenas of the game, drawn by the game itself (front, side, back).
// usage: npx vite --port 5199 &  then  OUT=/some/folder/ node tools/play.mjs tools/l2b-gallery.mjs     (ONLY=id,id to redo some)
export default async ({ p, step, OUT }) => {
  const out = process.env.OUT || './', only = process.env.ONLY?.split(',');
  await p.addStyleTag({ content: '#ui{display:none!important}' });
  await p.evaluate(async () => { const g = __game; g.toSelect('duel'); await g.chooseBoss('cronos'); await g.choose('shinkai'); await g.begin(); });
  await step(400, true, `if(g.state==='fight')return 'stop'`);
  const SHOTS = [
    ['garras', 'harbour'], ['harry', 'courtyard'], ['asmodeus', 'hall'], ['jack', 'courtyard'], ['dean', 'hall'], ['brok', 'warcamp', 8.6], ['hermione', 'hall'], ['sindri', 'hall'], ['sindrianao', 'hall'], ['cavazul', 'hall'], ['jormungandr', 'warcamp'],
  ];
  for (const [id, arena, big = 1] of SHOTS) {
    if (only && !only.includes(id)) continue;
    const info = await p.evaluate(async ([id, arena, big]) => {
      const g = __game, THREE = await import('/node_modules/.vite/deps/three.js').catch(() => import('/node_modules/three/build/three.module.js')), B = await import('/src/characters/l2b/index.js'), J = await import('/src/characters/l2b/jormungandr.js'), { V } = await import('/src/core/math.js');
      g.setArena(arena); g.player.fig.group.visible = false; g.boss.fig.group.visible = false; window.__made?.forEach(o => g.scene.remove(o)); const made = window.__made = [];
      // whatever else the duel left in the scene goes out of sight
      for (const o of g.scene.children) if (o === g.fx?.group) o.visible = false;
      const figs = window.__figs = [];
      if (id === 'jormungandr') { const s = new J.Jormungandr(); s.rig.pos.set(0, 0, -6); s.rig.yaw = .55; g.scene.add(s.group); made.push(s.group); const c = J.coils({ radius: 62, humps: 6 }); g.scene.add(c); made.push(c); for (let i = 0; i < 90; i++) s.update(1 / 60); figs.push(s); }
      else for (const [i, yaw] of [0, Math.PI / 2, Math.PI].entries()) { const f = await B.l2bFighter(id); f.rig.pos.set((i - 1) * 1.25 * big, 0, 0); f.rig.yaw = yaw; g.scene.add(f.group); made.push(f.group); for (let k = 0; k < 90; k++) f.update(1 / 60, B.poseOf(id)); figs.push(f); }
      return 'ok';
    }, [id, arena, big]);
    const view = async (file, cam, look, fov) => { await p.evaluate(([c, l, f]) => { const g = __game; g.cam.fov = f; g.cam.position.set(...c); g.cam.lookAt(...l); g.cam.updateProjectionMatrix(); g.cam.updateMatrixWorld(); g.camPos?.copy(g.cam.position); g.arena.shadowDirty = true; for (let i = 0; i < 4; i++) g.draw(1 / 60); }, [cam, look, fov]); await p.screenshot({ path: out + file, type: 'jpeg', quality: 88 }); };
    if (id === 'jormungandr') { await view('jormungandr.jpg', [-10, 7, 40], [2, 8, -6], 42); await view('jormungandr-lado.jpg', [34, 10, 12], [0, 8, -4], 42); }
    else {
      const h = id === 'sindrianao' ? .68 : id === 'brok' ? 7.6 : .98, d = id === 'sindrianao' ? 4.2 : 4.9 * big;
      await view(id + '.jpg', [0, h + .35 * big, d], [0, h, 0], 34);
      const fy = id === 'sindrianao' ? 1.02 : id === 'brok' ? 13.9 : id === 'hermione' || id === 'sindri' ? 1.45 : 1.56;
      await view(id + '-rosto.jpg', [-1.25 * big + .45 * big, fy + .06 * big, 1.7 * big], [-1.25 * big, fy, 0], 30);
    }
    console.log(id, info);
  }
};
