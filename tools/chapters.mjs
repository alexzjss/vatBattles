// The icons of the story screen: each playable chapter's main opponent on the ground it is fought on, taken from the game itself.
// Writes campaign/icons/<chapter>.webp. usage: npx vite --port 5199 && W=640 H=360 node tools/play.mjs tools/chapters.mjs   (ONLY=door,sol for some)
import { writeFileSync, mkdirSync } from 'fs'; import { createRequire } from 'module';
const { createCanvas, loadImage } = createRequire(import.meta.url)('@napi-rs/canvas');
/** who the chapter is really about, where its first opponent is not the one */
const MAIN = { hades: 'guardian', estrela: 'crono', infinito: 'brok', serraria: 'renegado', one: 'one', prison: 'x09', castle: 'agouro', eclipse: 'hooded', hour: 'headmaster', appelkai: 'marksman', shadow: 'blackring', kansas: 'reaper', frontier: 'sirius', natureza: 'azazel', yggdrasil: 'cavazul', cinzeiro: 'trovao2', regime: 'policiac', visitantes: 'vinganca', visitantes2: 'azazelcova', sabedoria: 'lobomonte' };
/** framings by hand: how much closer than the measure says */
const NEAR = { beast: .6, snow: .45, cell: .85, sabedoria: 1.3 }, SIDE = { beast: .42 };
/** a body too tall for its closed room: made smaller for the picture, so the camera stays inside */
const SIZE = { deuses: .5 };
export default async ({ p }) => {
  mkdirSync('campaign/icons', { recursive: true });
  const all = await p.evaluate(async () => (await import('/src/story/chapters.js')).CAPITULOS.filter(c => c.foe || c.abre).map(c => c.id));
  const only = process.env.ONLY?.split(',');
  for (const id of all.filter(i => !only || only.includes(i))) {
    const who = await p.evaluate(async ([id, MAIN, NEAR, SIDE, SIZE]) => {
      const g = __game, { Stage } = await import('/src/story/stage.js'), { CAPITULOS } = await import('/src/story/chapters.js'), { rivalOf } = await import('/src/ui/front.js'), { BOSSES } = await import('/src/combat/bosses.js'), { arenaOf } = await import('/src/story/scene.js');
      const c = CAPITULOS.find(c => c.id === id), boss = MAIN[id] || rivalOf(c), arena = c.abre ? arenaOf(c) : BOSSES[boss]?.arena || arenaOf(c);
      document.querySelector('#ui').style.opacity = 0;
      const s = new Stage(g); g.telling = { stage: s, act: () => { } }; await s.prepare(arena, [boss]); s.ready = true; if (SIZE[id]) (await s.actor(boss)).f.group.scale.setScalar(SIZE[id]); s.poster(boss, NEAR[id], SIDE[id]); g.draw(.016); await new Promise(r => setTimeout(r, 1200)); g.draw(.016); g.__stage = s;
      return boss + ' @ ' + arena;
    }, [id, MAIN, NEAR, SIDE, SIZE]);
    const png = await p.screenshot();
    await p.evaluate(() => { __game.__stage.close(); __game.telling = null; });
    const img = await loadImage(png), cv = createCanvas(img.width, img.height); cv.getContext('2d').drawImage(img, 0, 0);
    writeFileSync(`campaign/icons/${id}.webp`, await cv.encode('webp', 84));
    console.log(id, who);
  }
};
