// Capítulo 2.7 (Yggdrasil e o Templo de Týr) jogado por um robô, do começo ao fim, com fotos de cada etapa.
// usage: npx vite --port 5199 && OUT=pasta/ node tools/play.mjs tools/a2-27.mjs     LOSE=1 perde cada luta uma vez e tenta de novo. HERO=thomas. FROM=Fuga começa numa etapa
import { BOT } from './bot.mjs';
export default async ({ p, step, shot, S }) => {
  const hero = process.env.HERO || 'mikhail', lose = !!process.env.LOSE, from = process.env.FROM;
  await p.evaluate(async hero => { localStorage.clear(); const g = __game; g.front.play('yggdrasil', true); await g.choose(hero); await g.begin(); }, hero);
  if (from) await p.evaluate(async from => { const g = __game, M = await import('/src/combat/ato2/yggdrasil.js'); const legs = { Salao: ['cavazul', 'salaoOmega'], Templo: ['yggCena', 'temploTyr'], Forja: ['yggCena', 'forjaSindri'], Fuga: ['yggCena', 'fugaJormungandr'], Visao: ['yggCena', 'visaoSvartalfheim'] }[from]; for (let i = 0; i < 600 && g.starting; i++) await new Promise(r => setTimeout(r, 50)); g.shift({ boss: legs[0], arena: legs[1], task: M[from], retry: 'De novo' }); }, from);
  // o robô: anda para um ponto do chão (virado para onde a câmera olha)
  const DRIVE = `const P=g.player,I=g.input,T=g.task;if(g.state==='end')return 'stop';if(!T||g.over)return;const go=(x,z)=>{const a=Math.atan2(x-P.pos.x,z-P.pos.z)-g.camYaw;I.virtual={x:-Math.sin(a),y:Math.cos(a)};};
    if(T.constructor.name==='Raizes'){I.virtual={x:0,y:0};if(T.trap>0){if(i%12===0)I.fire('light');return;}const r=T.roots.find(r=>r.t<1.1&&Math.hypot(r.x-P.pos.x,r.z-P.pos.z)<1.5);if(r){go(P.pos.x+(P.pos.x>r.x?3:-3),P.pos.z+(P.pos.z>r.z?2:-2));if(r.t>.6&&i%20===0)I.fire('dodge');return;}if(Math.hypot(2.4-P.pos.x,-9-P.pos.z)>.7)go(2.4,-9);return;}
    if(T.constructor.name==='Fuga'){const B=T.bite;let x=g.arena.track.mid(P.pos.z-4),z=P.pos.z-5;if(B&&Math.abs(P.pos.z-B.z)<5&&B.t<1.6){if(P.pos.z-B.z<-1)z=P.pos.z-5;else if(P.pos.z>B.z+BITE){z=B.z+BITE+.3;x=P.pos.x;}else x=B.x+(P.pos.x>B.x?3:-3);if(B.t>1.3&&Math.hypot(P.pos.x-B.x,P.pos.z-B.z)<2.9&&i%6===0)I.fire('dodge');}const s=T.spines.filter(s=>s.z<P.pos.z+.6&&P.pos.z-s.z<3.5);if(s.length){const zz=s[0].z,w=g.arena.track.half(zz),m=g.arena.track.mid(zz);let best=m,bd=-1;for(let q=m-w+.4;q<m+w-.3;q+=.2){const d=Math.min(...s.map(o=>Math.abs(o.x-q)));if(d>bd){bd=d;best=q;}}x=best;z=zz-1.2;}go(x,z);return;}
    I.virtual={x:0,y:0};`.replaceAll('BITE', '3.2');
  const seen = new Set(), lost = new Set(); let name = '', tries = 0, t0 = Date.now();
  const snap = async tag => { await shot(`${S}${tag}.png`); };
  while (Date.now() - t0 < +(process.env.LIMIT || 900) * 1000) {
    const q = await p.evaluate(() => { const g = __game, T = g.task; return { st: g.state, task: T?.constructor.name || '', starting: g.starting, over: g.over, i: T?.i, t: T?.t || 0, et: T?.et || 0, k: T?.k, hp: Math.round(g.player.hp), bhp: Math.round(g.boss.hp), ph: g.boss.phase, bst: g.boss.st, inn: !!T?.in_, bite: T?.bite?.t, trap: T?.trap > 0, hero: g.player.id }; });
    if (q.starting) { await p.waitForTimeout(200); continue; }
    if (q.task !== name) { name = q.task; console.log('etapa', name, JSON.stringify(q)); }
    if (q.st === 'end') {
      const end = await p.evaluate(() => [...document.querySelectorAll('#end h2, #end h3, #end p, #em button, #end .title, #end b')].map(e => e.textContent).join(' | '));
      console.log('fim:', q.over, end.slice(0, 500)); await step(90); await p.waitForTimeout(900); await snap(`fim-${q.over}-${tries}`);
      if (q.over === 'lose' || q.over === 'dead') { tries++; const b = await p.evaluate(() => { const L = [...document.querySelectorAll('#em button')], x = L.find(b => /Tentar de novo a partir|Voltar|Rever/.test(b.textContent)) || L.find(b => /Tentar de novo/.test(b.textContent)); x?.click(); return x?.textContent; }); console.log('  tentando de novo:', b); await p.waitForTimeout(1500); await step(5); if (tries > 8) break; continue; }
      break;
    }
    // uma foto por momento de cada etapa
    const shots = { Raizes: [['entrada', q.t > 2.5], ['placa', q.k > .3], ['raiz', q.trap], ['gira', q.over === 'exit' && q.et > 2]], Salao: [['chegada', q.inn && q.t > 4.5], ['perto', q.inn && q.t > 8], ['luta', !q.inn && q.t > 6 && !q.over], ['fase2', q.ph === 1 && q.bst !== 'phase'], ['caiu', q.over === 'exit']], Templo: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ['fala' + i, q.i === i && q.t > 0]), Forja: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ['fala' + i, q.i === i && q.t > 0]), Fuga: [['partida', q.t > 1], ['bote', q.bite > 1.2], ['meio', q.k > .5], ['fim', q.over === 'exit' && q.et > 1]], Visao: [0, 1, 2, 3].map(i => ['fala' + i, q.i === i]) }[q.task] || [];
    for (const [tag, when] of shots) { const key = q.task + '-' + tag; if (when && !seen.has(key)) { seen.add(key); if (tag.startsWith('fala')) await step(75); await snap(key); } }
    if (q.st === 'intro' || q.st === 'pause') { await step(30); continue; }
    // perder uma vez em cada etapa em que se pode morrer
    if (lose && !q.over && ['Raizes', 'Salao', 'Fuga'].includes(q.task) && !q.inn && q.t > 4 && !lost.has(q.task)) { lost.add(q.task); await p.evaluate(() => { const g = __game; g.setup.team = [g.player.id]; g.down = []; g.player.hp = 0; g.player.set('dead', 'die'); g.onDeath(); }); await step(300); continue; }
    if (q.task === 'Salao' && !q.inn && !q.over) await step(100, true, BOT.replaceAll('SKILL', process.env.SKILL || '.03').replace('PACE', 9));
    else await step(q.task === 'Fuga' ? 24 : 60, true, DRIVE);
  }
  console.log(await p.evaluate(async () => { const G = await import('/src/combat/gear.js'), C = await import('/src/campaign.js'); return JSON.stringify({ forja: localStorage.getItem('vat-sindri'), vencidos: C.cleared(), katana: G.fightingAs('shinkai').light, lanca: G.forged('lancara') ? 'forjada' : 'não', escolhas: G.choices('thomas', 'weapon').filter(k => k.startsWith('lanc')) }); }), 'tempo', ((Date.now() - t0) / 1000).toFixed(0), 's');
};
