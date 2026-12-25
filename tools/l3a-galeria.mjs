// Front, side and back of every model of the first cast of Act III, from the game's own renderer (lab-l3a.html), for the author's approval.
// usage: npx vite --port 5199 &  then  node tools/l3a-galeria.mjs <out folder> [name ...]
import { mkdirSync } from 'fs'; import { execFileSync } from 'child_process';
const tri = (id, o = '', sp = 1.3) => `items=${id}:idle:0,${id}:idle:90,${id}:idle:180&sp=${sp}${o}`;
const P = (s, w = 1400, h = 900) => ({ s, w, h }), lit = '&bg=%23584c58';
export const SHOTS = {
  satan: P(tri('satan', '&d=7.2&y=1.1' + lit, 1.6)), ira: P(tri('ira', '&d=7.2&y=1.1' + lit, 1.6)), barqueiro: P(tri('barqueiro', '&d=6.6&y=1.05&dark=1')),
  'barqueiro-barco': P('items=barco:idle:65:0:0:0,barqueiro:idle:65:0:0:0:.15&d=8&y=1.1&dark=1', 1300, 900),
  trovao2: P(tri('trovao2', '&d=6&y=.95')), 'trovao2-e-o-primeiro': P('items=trovao:idle:0,trovao2:idle:0&sp=1.3&d=5.6&y=.95', 1100, 900),
  jackward: P(tri('jackward', '&d=6&y=.95')), mona: P(tri('mona', '&d=5.8&y=1&dark=1')), gadreelaliado: P(tri('gadreelaliado', '&d=5.6&y=.9')),
  garra: P('items=garra:idle:0:0:-4.2,garra:idle:45:0:0,garra:idle:90:0:4.2&d=16&y=1.9', 1500, 900),
  'garra-golpes': P('items=garra:grab:75:1.0:-6,garra:slam:75:1.3:0,garra:sweep:20:1.15:6,satan:idle:20:0:3:2.5&d=19&y=1.6', 1800, 700),
};
const [, , out = '/tmp/l3a', ...only] = process.argv; mkdirSync(out, { recursive: true });
for (const name of only.length ? only : Object.keys(SHOTS)) { const { s, w, h } = SHOTS[name]; execFileSync('node', ['tools/l3a-shot.mjs', `${out}/${name}.webp`, s, w, h], { stdio: 'inherit' }); console.log(name); }
