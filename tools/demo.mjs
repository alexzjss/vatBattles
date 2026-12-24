// Demonstração dos efeitos novos no Raijin (fora do jogo publicado). VAR=atual|a|b|cinema|semi|sombrio N=quadros OUT=pasta, com o vite na 5199.
export default async ({ p, step, S }) => {
  const VAR = process.env.VAR || 'a', N = +(process.env.N || 75), only = (process.env.ONLY || '').split(',').filter(Boolean).map(Number);
  await p.evaluate(async () => { __game.toSelect(); await __game.chooseBoss('cronos'); await __game.choose('shinkai'); }); await step(20);
  await p.evaluate(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const g = __game; g.setup.mode = 'duel'; g.setup.team = ['shinkai']; return g.begin(); }); await step(480, true, `if(g.state==='fight')return 'stop'`);
  await p.evaluate(async VAR => { const g = __game, P = g.player, B = g.boss; B.wait = 99; P.toMove(); P.pos.set(0, 0, 2.6); B.pos.set(0, 0, -1); P.yaw = g.camYaw = Math.PI; B.yaw = 0; P.energy = 100; g.input.flush(); P.kit = { ...P.kit, skills: [null, 'raijin', null] }; g.duel.cool.clash = 99;
    window.__tick = VAR === 'atual' ? async () => { } : VAR.length > 1 ? await (await import('/src/vfx/demo/real.js')).real(g, VAR) : await (await import('/src/vfx/demo/demo.js')).demo(g, VAR === 'b'); }, VAR);
  await step(30);
  for (let f = 0; f < N * 2; f++) {
    await step(1, true, f === 12 ? `g.input.fire('slot1')` : ''); await p.evaluate(() => window.__tick());
    const i = f >> 1; if (f % 2 && (!only.length || only.includes(i))) { await p.evaluate(() => __game.draw(0)); await p.screenshot({ path: `${S}${VAR}_${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
  }
};
