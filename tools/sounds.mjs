// Builds sounds/ from free recordings (all CC0, from opengameart.org): picks them, trims the silence, levels them and
// writes mono mp3, plus src/audio/bank.js with the list. Needs ffmpeg and unzip; the .7z packs also need `pip install py7zr`.
// usage: node tools/sounds.mjs [folder for the downloads]
import { execFileSync } from 'child_process'; import { mkdirSync, readdirSync, rmSync, writeFileSync, existsSync, statSync } from 'fs'; import { join, basename } from 'path'; import { tmpdir } from 'os';
const SRC = process.argv[2] || join(tmpdir(), 'vat-sounds'), OUT = 'sounds';

// group: [pack, file name without extension (a list), options]. len: longest, in seconds. rev: backwards. loop: seamless.
const W = 'fantasy-weapons-and-apparel-sfx-library', T = 'fantasy-sound-effects-tinysized-sfx', R = '80-cc0-rpg-sfx', C = '80-cc0-creature-sfx', C2 = '80-cc0-creture-sfx-2', S1 = '100-cc0-sfx', S2 = '100-cc0-sfx-2',
  MW = '100-cc0-metal-and-wood-sfx', B = '75-cc0-breaking-falling-hit-sfx', SW = '20-sword-sound-effects-attacks-and-clashes', SH = 'swishes-sound-pack', BS = 'swish-bamboo-stick-weapon-swhoshes', I = '10-impactshield-blocks',
  P = 'punch', F = 'fantozzis-footsteps-grasssand-stone', BF = '25-cc0-bang-firework-sfx', WS = '40-cc0-water-splash-slime-sfx';
const n = (p, ...ids) => ids.map(i => p.replace('#', String(i).padStart(2, '0')));
export const GROUPS = {
  swish: [[BS, n('swosh-#', 2, 5, 12, 14, 19, 26)]],
  whoosh: [[BS, n('swosh-#', 3, 30, 29, 33, 38, 34)]],
  blade: [[SW, ['sword.2', 'sword.4', 'sword.6', 'sword.7', 'sword.3']]],
  clash: [[SW, ['sword_clash.1', 'sword_clash.2', 'sword_clash.5', 'sword_clash.7', 'sword_clash.9']]],
  clang: [[W, n('sword-knife-clash-#', 4, 7, 9, 11), { len: 2.4 }]],
  guard: [[I, ['impact.2', 'impact.6', 'impact.8', 'impact.10']]],
  punch: [[P, n('qubodupPunch#', 1, 2, 3, 4, 5)]],
  cut: [[R, n('blade_#', 1, 2, 3)]],
  knock: [[B, n('bfh1_hit_#', 3, 4, 7, 9, 10, 12)]],
  thud: [[B, n('bfh1_hit_#', 1, 2, 6)], [S1, ['slam_03', 'slam_07', 'slam_02']]],
  boom: [[BF, ['cannon_01', 'cannon_02', 'bang_02', 'bang_06', 'bang_10'], { len: 1.8 }]],
  blast: [['muffled-distant-explosion', ['NenadSimic%20-%20Muffled%20Distant%20Explosion'], { len: 4 }], ['chunky-explosion', ['Chunky%20Explosion'], { len: 4 }]],
  rock: [[B, n('bfh1_rock_breaking_#', 1, 2, 3)], [B, n('bfh1_rock_falling_#', 1, 3, 6)]],
  glass: [[B, n('bfh1_glass_breaking_#', 1, 2, 3, 4, 6)]],
  wood: [[MW, ['wood_breaking_01', 'wood_breaking_02', 'wood_slam_02', 'wood_hit_03']]],
  step: [[F, ['Fantozzi-StoneL1', 'Fantozzi-StoneL2', 'Fantozzi-StoneL3', 'Fantozzi-StoneR1', 'Fantozzi-StoneR2', 'Fantozzi-StoneR3']]],
  cloth: [['rpg-sound-pack', ['cloth', 'cloth-heavy', 'chainmail1']]],
  spark: [['electricity-game-sound-pack', ['groundhit', 'crackleelectricityloop']], [T, ['paralyzer-discharge-01', 'paralyzer-discharge-02'], { len: .8 }]],
  thunder: [[S2, ['sfx100v2_thunder_01'], { len: 5 }], ['rain-long-thunder', ['rain-thunder'], { from: 9, len: 5 }]],
  fire: [[R, n('spell_fire_#', 1, 2, 4, 5, 6, 7)]],
  water: [[WS, n('splash_#', 1, 2, 3, 4, 7, 11)]],
  flesh: [[WS, n('slime_#', 1, 4, 6, 9)]],
  roar: [['cc0-deep-monster-roar', ['monster_roar'], { len: 4.5 }], [C2, n('roar_#', 4, 5, 6)]],
  growl: [[C, ['monster_04', 'monster_07', 'troll_02', 'grunt_01']]],
  breath: [[C, ['breath']], [C2, ['breath_02']]],
  bell: [[S1, ['bell_01', 'bell_03']]],
  gong: [[S1, ['gong_01', 'gong_02']]],
  chime: [['rpg-sound-pack', ['metal-ringing']], [S1, ['bell_02']]],
  magic: [['magic-spell-sfx', ['magical_2', 'magical_3', 'magical_5', 'magical_7_0']]],
  unsheathe: [[W, ['seax-unsheathe-01', 'seax-unsheathe-02', 'seax-unsheathe-03', 'knife-unsheathe-02'], { len: 1 }]],
  swell: [[S1, ['gong_01'], { rev: 1 }], [BF, ['cannon_02'], { rev: 1, len: 1.6 }]],
  heart: [['heartbeat-sounds', ['heartbeat_slow_0'], { len: .9 }]],
  page: [[T, ['book-page-01', 'book-page-02'], { len: .5 }]],
  tap: [[MW, ['wood_hit_04', 'wood_hit_09', 'wood_hit_01']]],
  // one voice for each element (Audio.elem)
  volt: [[T, ['paralyzer-discharge-01', 'paralyzer-discharge-02'], { len: .45 }], ['electricity-game-sound-pack', ['crackleelectricityloop', 'snaploop'], { len: .6 }]],
  gust: [[BS, n('swosh-#', 28, 32, 41, 31)], ['wind', ['Wind3']]],
  hiss: [[T, ['compressed-air-spray-01', 'compressed-air-spray-02'], { len: .9 }]],
  bubble: [[WS, ['loop_bubbles_1', 'loop_bubbles_02'], { len: .9 }], [WS, n('bubble_#', 1, 3)]],
  flame: [['catching-fire', ['flame_0']], ['fire-crackling', ['fire-1'], { len: .9 }]],
  wind: [['wind1', ['wind1'], { from: 8, len: 14, loop: 1 }]],
  crackle: [['fire-crackling', ['fire-1'], { loop: 1 }]],
};

function fetchPack(p) {
  const dir = join(SRC, p); if (existsSync(dir) && readdirSync(dir).length) return dir; mkdirSync(dir, { recursive: true });
  const page = execFileSync('curl', ['-sSfL', `https://opengameart.org/content/${p}`]).toString();
  if (!/license-name'>CC0</.test(page)) throw Error(p + ': not CC0 any more');
  for (const [, url] of page.matchAll(/href="(https:\/\/opengameart\.org\/sites\/default\/files\/[^"]+\.(?:zip|7z|ogg|wav|mp3|flac))"/g)) {
    const f = join(dir, basename(url)); execFileSync('curl', ['-sSfL', '-o', f, url]);
    if (f.endsWith('.zip')) execFileSync('unzip', ['-qo', f, '-d', dir]); else if (f.endsWith('.7z')) execFileSync('python3', ['-I', '-m', 'py7zr', 'x', f, dir]);
  }
  return dir;
}
const RATE = 44100;
function find(dir, name) {
  const all = readdirSync(dir, { recursive: true }).map(String).filter(f => !f.includes('__MACOSX') && /\.(wav|ogg|mp3|flac)$/i.test(f) && basename(f).replace(/\.\w+$/, '') === name).sort((a, b) => b.endsWith('.flac') - a.endsWith('.flac'));
  if (!all.length) throw Error(`no ${name} in ${dir}`); return join(dir, all[0]);
}
function make(file, to, { len = 3, from = 0, rev, loop } = {}) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(from), '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  let x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2).slice(); let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  if (!loop) { let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < peak * .03) a++; while (b > a && Math.abs(x[b]) < peak * .008) b--; x = x.slice(Math.max(0, a - 40), b + 1); }
  x = x.slice(0, Math.round(len * RATE));
  if (loop) { const k = Math.min(RATE, x.length >> 2), y = x.slice(0, x.length - k); for (let i = 0; i < k; i++) { const t = i / k; y[i] = x[i] * Math.sin(t * Math.PI / 2) + x[y.length + i] * Math.cos(t * Math.PI / 2); } x = y; }
  else { const k = Math.min(x.length >> 1, Math.round(RATE * .06)); for (let i = 0; i < k; i++) x[x.length - 1 - i] *= i / k; }
  if (rev) x.reverse();
  // the same weight for every take of a group: its loudest 50 ms, without clipping
  peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v)); const w = Math.round(RATE * .05); let loud = 0; for (let i = 0; i < x.length; i += w >> 1) { let s = 0, m = 0; for (let j = i; j < Math.min(x.length, i + w); j++, m++) s += x[j] * x[j]; loud = Math.max(loud, Math.sqrt(s / w)); }
  const gain = Math.min(.9 / peak, (loop ? .09 : .27) / loud); for (let i = 0; i < x.length; i++) x[i] *= gain;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', loop || len > 3 ? '64k' : '96k', to], { input: Buffer.from(x.buffer) });
}

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT); const bank = {}, packs = new Set();
for (const [group, takes] of Object.entries(GROUPS)) {
  bank[group] = 0;
  for (const [pack, names, opt] of takes) { packs.add(pack); const dir = fetchPack(pack); for (const name of names) make(find(dir, name), `${OUT}/${group}_${bank[group]++}.mp3`, opt); }
}
writeFileSync('src/audio/bank.js', `// Written by tools/sounds.mjs: how many takes each group has in sounds/.\nexport const BANK = ${JSON.stringify(bank)};\n`);
writeFileSync(`${OUT}/CREDITS.md`, `# Gravações\n\nTodas em domínio público (CC0), de opengameart.org, cortadas e niveladas por \`tools/sounds.mjs\`.\n\n${[...packs].sort().map(p => `- https://opengameart.org/content/${p}`).join('\n')}\n`);
console.log(Object.values(bank).reduce((a, b) => a + b), 'files,', (readdirSync(OUT).reduce((s, f) => s + statSync(`${OUT}/${f}`).size, 0) / 1048576).toFixed(2), 'MB');
