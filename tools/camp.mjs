// The camp's screen (ui/camp.js), walked with the keys as a player would.  OUT=<dir>/ node tools/play.mjs tools/camp.mjs   (SHOTS=1 takes pictures)
export default async ({ p, step, shot, S }) => {
  const ok = (n, v) => { console.log((v ? 'ok   ' : 'FAIL ') + n); if (!v) process.exitCode = 1; }, ev = (f, a) => p.evaluate(f, a);
  const pic = async n => { if (!process.env.SHOTS) return; await step(10); await p.waitForTimeout(900); await step(2, false); await shot(`${S}c_${n}.png`); };
  const key = async c => { await p.keyboard.down(c); await step(3); await p.keyboard.up(c); await step(3); };
  const click = async q => { await ev(q => { const b = document.querySelector(q); if (!b) throw Error('no ' + q); b.click(); }, q); await step(6); };
  const sec = n => ev(n => { [...document.querySelectorAll('#wm .cp-sec')].find(b => b.textContent === n).click(); }, n).then(() => step(8));
  const at = () => ev(() => ({ at: __game.task.panel.at, front: __game.front.at, state: __game.state, screen: document.querySelector('.scr.on')?.id }));
  await ev(async () => { const J = await import('/src/combat/wild/jump.js'), Sv = await import('/src/combat/wild/save.js'); Sv.wipe(); const s = Sv.load(); window.SV = s;
    Object.assign(s, { souls: 1840, pts: 3, mats: { steel: 9, bone: 4, frost: 2, horn: 1, amber: 1 }, recipes: ['oleo', 'frasco'], notes: ['start'], relics: ['Brasa violeta'], camps: ['start', 'farm'], begun: 1 }); Sv.save(); await J.jump(__game, '1', 'shinkai'); });
  await step(300, true, "if(g.state==='fight'&&!g.cine)return 'stop'"); await step(120);
  await ev(() => __game.task.rest('start')); await step(10); ok('resting opens the fire', (await at()).at === 'rest'); await pic('rest');
  await key('ArrowDown'); await key('ArrowRight'); await key('ArrowUp'); ok('the arrows walk the page', await ev(() => !!document.querySelector('#wm button.f')));
  await sec('Ferraria'); ok('the tab opens the forge', (await at()).at === 'forge'); await pic('forge');
  const before = await ev(() => [SV.plus.katana || 0, SV.souls]); await key('Enter'); ok('confirm forges the next grade', await ev(b => SV.plus.katana === b[0] + 1 && SV.souls < b[1], before)); await pic('forged');
  await key('KeyQ'); ok('Q turns to what is used once', await ev(() => !!document.querySelector('.cp-cat.use.on'))); await key('Enter'); ok('confirm makes one', await ev(() => (SV.use.frasco || 0) === 1)); await pic('use');
  await sec('Personagens'); ok('the sheet opens', (await at()).screen === 'equip'); await pic('sheet'); await key('Escape'); await step(10); ok('and comes back to the camp', (await at()).screen === 'wild');
  await key('Escape'); ok('back goes to the fire', (await at()).at === 'rest');
  await click('.cp-hero:nth-child(2)'); ok('a hero card opens that hero', await ev(() => document.querySelector('.fhd').textContent.includes('Thomas'))); await key('Escape'); await step(10);
  await ev(() => document.querySelectorAll('.cp-hour')[2].click()); await step(6); ok('the hour goes by', await ev(() => __game.arena.time > .84));
  await sec('Mochila'); await pic('pack'); await key('KeyQ'); await pic('pack_gear'); ok('the pack turns', await ev(() => !!document.querySelector('.cp-tiles button')));
  await sec('Mapa'); await pic('map'); ok('the chart is drawn', await ev(() => !!document.querySelector('#wild .under .tacmap canvas')));
  await sec('Fogueira'); await key('Escape'); ok('getting up returns to the land', (await at()).state === 'fight'); await pic('land');
  await ev(() => __game.task.panel.open('map')); await step(8); ok('the map alone has no tabs', await ev(() => !document.querySelector('.cp-sec'))); await key('Escape'); ok('and closes', (await at()).state === 'fight');
  await ev(() => __game.task.panel.open('shop')); await step(8); await pic('shop'); ok('the keeper still sells', await ev(() => document.querySelectorAll('#wm button').length > 3)); await key('Escape');
  await ev(() => __game.task.rest('farm')); await step(10); await sec('Ferraria'); await key('KeyQ'); await ev(() => { const b = document.querySelector('.cp-cell.next'); b.click(); }); await step(6); await pic('farm');
  await sec('Mapa'); await ev(() => [...document.querySelectorAll('.cp-camp')].find(b => b.textContent.includes('Montanha')).click()); await step(400, true, "if(g.state==='fight'&&!g.cine)return 'stop'"); await step(120); ok('travel from the chart', await ev(() => SV.camp === 'start' && __game.state === 'fight'));
  if (process.env.SHOTS) { await p.setViewportSize({ width: 390, height: 844 }); await ev(() => __game.task.rest('start')); await step(10); await pic('narrow_rest'); await sec('Ferraria'); await pic('narrow_forge'); await p.setViewportSize({ width: 844, height: 390 }); await step(6); await pic('low_forge'); await sec('Fogueira'); await pic('low_rest'); }
};
