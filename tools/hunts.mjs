// Looks at The Hunts headlessly. HUNT=camp|hudson|... HERO=thomas OUT=/tmp/x/ node tools/play.mjs tools/hunts.mjs
export default async ({ p, step, shot, S }) => {
  const hunt = process.env.HUNT || 'camp', hero = process.env.HERO || 'shinkai';
  await p.evaluate(async ([h, hero]) => { const J = await import('/src/combat/hunts/jump.js'); await J.jump(window.__game, h, hero.split(',')); }, [hunt, hero]);
  const script = process.env.SCRIPT ? (await import(process.cwd() + '/' + process.env.SCRIPT)).default : null; if (script) return script({ p, step, shot, S, hunt, hero });
  await step(60); await shot(`${S}${hunt}_1.png`); await step(400); await shot(`${S}${hunt}_2.png`);
};
