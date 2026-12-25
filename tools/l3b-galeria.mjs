// Front, side and back (and a few blows) of the big creatures of Act III, from the game's own renderer (lab-l3b.html), for the author's approval.
// usage: npx vite --port 5199 &  then  node tools/l3b-galeria.mjs <out folder> [name ...]
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs'; import { createCanvas, loadImage } from '@napi-rs/canvas';
const { chromium } = createRequire(import.meta.url)('playwright');
const P = (s, w = 1600, h = 760) => ({ s, w, h });
const tri = (id, sp, o) => `items=${id}:idle:0:0:${-sp},${id}:idle:90:0:0,${id}:idle:180:0:${sp}${o}`, sky = '&dark=1&bg=%235c5a66';
export const SHOTS = {
  'lobojoseph': P(tri('lobojoseph', 1.55, '&d=7.4&y=.7&man=-2.8&dark=1')), 'lobojoseph-gestos': P('items=lobojoseph:sniff:75,lobojoseph:lie:60,lobojoseph:howl:90,lobojoseph:bite:80:0.55,lobojoseph:run:90:0.2&sp=2&d=11&y=.6'),
  'lobomonte': P(tri('lobomonte', 2.5, '&d=12&y=1&man=-4.5&dark=1')), 'lobomonte-golpes': P('items=lobomonte:howl:90,lobomonte:bite:60:0.5,lobomonte:pounce:80:0.75&sp=3.4&d=15&y=1.1&dark=1'),
  'cadaver': P(tri('cadaver', 1.8, `&d=10&y=1.4&man=-3.4${sky}`)), 'cadaver-surge': P('items=cadaver:corpse:20:0:-7.8,cadaver:emerge:25:1.3:-2.6,cadaver:emerge:25:2:2.6,cadaver:emerge:25:2.9:7.8&d=21&y=1.1&dark=1&cy=4.5', 1800, 700),
  'cadaver-golpes': P('items=cadaver:claw:55:0.62:-4,cadaver:slam:60:0.65:-1.3,cadaver:slam:60:0.95:1.4,cadaver:howl:40:1:4,cadaver:dying:70:1:7.5&d=19&y=1.4&dark=1&cy=1.5'),
  'cerbero': P(tri('cerbero', 6.8, '&d=21&y=2&fov=40&man=-10.8&dark=1'), 1700, 700), 'cerbero-perto': P('items=cerbero:idle:35&d=13&y=2.4&dark=1', 1300, 900),
  'cerbero-golpes': P('items=cerbero:flames:70:1.7:-4,cerbero:stomp:80:0.75:5&d=22&y=2.4&fov=40&dark=1'),
  'bestaflauta': P(tri('bestaflauta', 25, `&d=115&y=12&man=-37&far=130${sky}`), 1700, 750), 'bestaflauta-perto': P('items=bestaflauta:idle:35&d=62&y=13&cy=-4&dark=1&far=80', 1300, 950),
  'bestaflauta-raio': P('items=bestaflauta:beam:65:3.2:-6&d=95&y=10&cx=12&dark=1&far=130', 1600, 850), 'bestaflauta-carga': P('items=bestaflauta:beam:90:0.9:-20,bestaflauta:beam:90:1.5:2,bestaflauta:stomp:60:0.9:26&d=115&y=11&dark=1&far=130&bg=%231c1a26', 1700, 750),
  'monstrooceano': P('items=monstrooceano:idle:50&d=110&y=2&cy=28&dark=1&far=180&sea=1', 1600, 900), 'monstrooceano-frente': P('items=monstrooceano:idle:0&d=85&y=4&cy=8&dark=1&far=140&sea=1'), 'monstrooceano-lado': P('items=monstrooceano:idle:90&d=145&y=2&cy=6&dark=1&far=200'), 'monstrooceano-costas': P('items=monstrooceano:idle:180&d=95&y=4&cy=18&dark=1&far=160&sea=1'),
  'monstrooceano-dorso': P('items=monstrooceano:idle:200&d=55&y=6&cy=12&dark=1&far=120&sea=1&break=3&man=1&my=6&mz=6', 1600, 900), 'monstrooceano-surge': P('items=monstrooceano:breach:70:1.7&d=120&y=6&cy=18&dark=1&far=180&sea=1'),
  'elementais': P('items=ventarok:idle:0:0:-19,elementaltrevas:idle:0:0:0,elementaltempestade:idle:0:1:19&d=74&y=8&cy=-3&dark=1&far=120&bg=%23646a74&man=-8', 1800, 800),
  'ventarok': P(tri('ventarok', 19, '&d=80&y=8&cy=-3&dark=1&far=120&bg=%23646a74'), 1800, 750), 'ventarok-rosto': P('items=ventarok:idle:0&d=15&y=12.2&cy=-.6&dark=1&far=80&bg=%23222830', 1000, 800),
  'elementaltrevas': P(tri('elementaltrevas', 19, '&d=80&y=8&cy=-3&dark=1&far=120&bg=%23646a74'), 1800, 750), 'elementaltempestade': P(tri('elementaltempestade', 19, '&d=80&y=8&cy=-3&dark=1&far=120&bg=%23646a74'), 1800, 750),
  'elementais-golpes': P('items=ventarok:punch:35:0.95:-20,elementaltrevas:slam:50:1.35:0,elementaltempestade:bolt:20:1.45:20&d=85&y=8&cy=-3&dark=1&far=120&bg=%233a3c46', 1800, 750),
};
const [, , out = '/tmp/l3b', ...only] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of only.length ? only : Object.keys(SHOTS)) {
  const { s, w, h } = SHOTS[name], p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log(name, e.stack.slice(0, 700)));
  await p.goto(`http://localhost:5199/lab-l3b.html?${s}`); const ok = await p.waitForFunction('window.ready', null, { timeout: 150000 }).then(() => 1, () => 0);
  if (ok) { const img = await loadImage(await p.screenshot()), cv = createCanvas(w, h); cv.getContext('2d').drawImage(img, 0, 0); writeFileSync(`${out}/${name}.webp`, await cv.encode('webp', 88)); console.log(name); } else console.log(name, 'timeout');
  await p.close();
}
await b.close();
