// Outfits: chosen on the equipment screen, carried into a duel, taken off again.  OUT=<dir>/ SHOTS=1 node tools/play.mjs tools/outfit.mjs
export default async ({ p, step, shot, S }) => {
  const pics = process.env.SHOTS, ok = (n, v) => { console.log((v ? 'ok   ' : 'FAIL ') + n); if (!v) process.exitCode = 1; }, ev = (f, a) => p.evaluate(f, a), pic = async n => { if (pics) { await p.waitForTimeout(1200); await step(2, false); await shot(`${S}o_${n}.png`); } };
  const open = async id => { await ev(async id => { const g = __game; g.toSelect(); await g.choose(id); g.setup.team = [id]; g.setup.foes = ['cronos']; g.front.who = 0; g.front.go('equip'); }, id); await step(20); };
  const choose = async name => { await ev(name => { if (document.querySelector('.fc.pick')) __game.front.back(); document.querySelector('#gear [data-tab="outfit"]').click(); document.querySelector('#gear [data-s="0"]').click(); const b = [...document.querySelectorAll('#gear [data-o]')].find(b => b.textContent.includes(name)); b.click(); if (b.isConnected) document.querySelector('#gear [data-eq]').click(); }, name); await p.waitForTimeout(900); await step(30); };
  const look = () => ev(() => { const f = __game.player.fig; return { tris: f.mesh.geometry.index.count / 3, cloths: f.cloths.length, soft: !!f.soft, rags: f.rags.visible, same: f.hull.geometry === f.mesh.geometry && f.ghosts.every(q => q.s.geometry === f.mesh.geometry) }; });
  for (const id of ['shinkai', 'thomas', 'mikhail']) {
    await open(id); const own = await look(); await pic(id + '_menu');
    await choose('Armadura'); const plate = await look(); ok(id + ': armour is on', plate.tris !== own.tris && !plate.cloths && !plate.soft && !plate.rags && plate.same); await pic(id + '_menu_plate');
    await ev(() => __game.begin()); await step(480, true, `if(g.state==='fight')return 'stop'`); await step(3); ok(id + ': and stays on in the fight', (await look()).tris === plate.tris); await pic(id + '_fight_plate');
    await ev(() => __game.input.fire('light')); await step(14); await pic(id + '_blow_plate'); await step(40); await ev(() => __game.input.fire('heavy')); await step(22); await pic(id + '_heavy_plate'); await step(60);
    await open(id); await choose('Natal'); const xmas = await look(); ok(id + ': Christmas clothes are on', xmas.tris !== own.tris && xmas.tris !== plate.tris && !xmas.cloths && !xmas.soft && !xmas.rags && xmas.same); await pic(id + '_menu_xmas');
    await ev(() => __game.begin()); await step(480, true, `if(g.state==='fight')return 'stop'`); await step(30); ok(id + ': and worn in the fight', (await look()).tris === xmas.tris); await pic(id + '_fight_xmas');
    await open(id); await choose('Vestes'); const garb = await look(); ok(id + ': hunter garb is on', garb.tris !== own.tris && garb.tris !== xmas.tris && !garb.cloths && !garb.soft && !garb.rags && garb.same); await pic(id + '_menu_hunter');
    await ev(() => __game.begin()); await step(480, true, `if(g.state==='fight')return 'stop'`); await step(30); ok(id + ': and worn in the fight', (await look()).tris === garb.tris); await pic(id + '_fight_hunter');
    for (const [name, file] of [['Original', 'original'], ['Akademia', 'akademia']]) {
      await open(id); await choose(name); const set = await look(); ok(id + ': ' + name + ' is on', set.tris !== own.tris && !set.cloths && !set.soft && !set.rags && set.same); await pic(id + '_menu_' + file);
      await ev(() => __game.begin()); await step(480, true, `if(g.state==='fight')return 'stop'`); await step(30); ok(id + ': and worn in the fight', (await look()).tris === set.tris); await pic(id + '_fight_' + file);
    }
    await open(id); await choose('Corpo'); const base = await look(); ok(id + ': base body', base.tris !== plate.tris && !base.cloths && base.same); await pic(id + '_menu_base');
    await choose('Traje de Caçador'); const back = await look(); ok(id + ': own clothes back, cloth and all', back.tris === own.tris && back.cloths === own.cloths && back.soft === own.soft && back.rags && back.same);
    await ev(() => __game.begin()); await step(480, true, `if(g.state==='fight')return 'stop'`); await step(30); await pic(id + '_fight_own');
    ok(id + ': choice is remembered', await ev(id => JSON.parse(localStorage.getItem('vat-gear'))[id].outfit === 'traje', id));
  }
};
