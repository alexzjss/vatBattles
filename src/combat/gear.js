// What a hero can carry into a duel: three skills, one ultimate, one main weapon and up to three accessories. The same slots and buttons for everyone.
// The cards come from skillset.js. way: one of the specials that belong to the hero (arts.js).
// A weapon brings its style with it: moves names an entry of MOVES (tuning.js) and a set of clips (anim/playerClips.js); prop is its body (characters/props.js), or none for the one in his model.
// Items: name, cost (aura), text (one line for the menu); the icon is the drawing of the same key in ui/items. Numbers of each effect sit here too.
import { cleared } from '../campaign.js'; import { SKILLS, FORMS, ICE } from './skillset.js'; import { HEROES, MOVES } from './tuning.js';
const way = (way, name, text) => ({ kind: 'skills', name, cost: 35, way, text });
export const ITEMS = {
  ...Object.fromEntries(Object.entries(SKILLS).map(([k, S]) => [k, { kind: 'skills', name: S.name, cost: S.cost, time: S.dist ? 0 : S.time, cool: S.once || k === 'absorve' || S.gun ? 0 : S.cool, quick: S.quick, aimed: !!S.ray, text: S.note + '.' }])),
  hound: { kind: 'skills', name: 'Passo do Cão-de-Caça', cost: 25, quick: 1, text: 'Vire sombra, atravesse qualquer golpe, até os vermelhos, e saia atrás dele; para trás, você recua. A sombra que fica morde. Atravessar um golpe abre a riposta.', bite: 42, far: 9 },
  dandelion: { kind: 'skills', name: 'Dente-de-Leão', cost: 40, text: 'Vento na arma ou nos punhos por 12 s: golpes e passos mais rápidos e mais fortes. Cada golpe planta uma semente; aperte de novo, ou espere acabar, e todas estouram.', seeds: 12, burst: 9, time: 12, rate: 1.15, dmg: 1.2, run: 1.15 },
  windblade: { kind: 'skills', name: 'Lâmina de Vento', cost: 25, text: 'Lance uma meia-lua de vento que persegue o chefe, faz a volta e retorna: corta na ida e na volta.', dmg: 62, post: 6, speed: 27 },
  wakaze: { kind: 'ult', name: 'Wakaze', cost: 100, text: 'Junte uma esfera de vento na palma e invista. Se acertar, nada fica de pé. Se ele escapar, metade da aura se perde. Golpeie no brilho para um final mais forte.', start: 50, form: .55, rush: 1.25, speed: 23, slip: [.2, .3, .4] },
  // the same charge and scene as Wakaze. cold: seconds the boss stays frozen
  wakazeG: { kind: 'ult', name: 'Wakaze: Estilo Criogênico', cost: 100, pal: ICE, cold: 12, text: 'O Wakaze feito de gelo: junte, invista e crave nele. Um pouco menos de dano, mas ele sai congelado por 12 s. Se escapar, metade da aura se perde.', start: 50, form: .55, rush: 1.25, speed: 23, slip: [.2, .3, .4] },
  thousand: { kind: 'ult', name: 'Mil Trovões', cost: 100, text: 'Uma tempestade de cortes rápidos demais para ver, fechada por um raio. Golpeie no brilho para um final mais forte.' },
  doentio: { kind: 'ult', name: 'Soco Doentio', cost: 100, text: 'Todo o veneno do corpo num só punho: ele entra e estoura do outro lado. Feche a mão no brilho para um final mais forte.' },
  aurora: { kind: 'weapon', moves: 'katana', name: 'Aurora', text: 'A katana dourada de Kaizer. Leve, longa e rápida: a luz corre pelo fio.', trail: { a: '#ffc64a', b: '#8a4006', hot: '#fff6d6', style: 1 } },
  solcruz: { kind: 'ult', name: 'Cruz do Sol Nascente', cost: 100, text: 'O sol nasce atrás de Kaizer. Dois cortes, um de cima a baixo e outro de lado a lado, fecham uma cruz de luz. Golpeie no brilho para um final mais forte.' },
  katana: { kind: 'weapon', moves: 'katana', name: 'Katana', text: 'A lâmina dele, rápida e leve.' },
  drill: { kind: 'weapon', moves: 'drill', name: 'Perfuradora de Montanhas', prop: 'drill', tune: { post: 1.3 }, text: 'Uma lança em forma de broca, vestida na mão e no antebraço. Lenta, pesada e com o maior alcance de todos.' },
  hatchet: { kind: 'weapon', moves: 'hatchet', name: 'Machadinha de Combate', prop: 'hatchet', text: 'Golpes curtos, ganchos e bota. Precisa estar perto; quebra a guarda mais rápido que qualquer lâmina.' },
  rapier: { kind: 'weapon', moves: 'rapier', name: 'Rapieira', prop: 'rapier', tune: { post: .85 }, text: 'Uma mão, de perfil: estocadas rápidas e longas, fechadas por um corte de sabre.' },
  karate: { kind: 'weapon', moves: 'karate', name: 'Mãos Nuas', prop: 'bare', tune: { post: .85 }, text: 'Sem arma. Karatê: a sequência mais rápida que existe, com punhos e chutes longos.' },
  brawl: { kind: 'weapon', moves: 'brawl', name: 'Mãos Nuas', prop: 'bare', tune: { post: 1.25 }, text: 'Sem arma. Briga de rua: costelas, cotovelos, joelhos e testa. Pesa na guarda.' },
  sambo: { kind: 'weapon', moves: 'sambo', name: 'Mãos Nuas', prop: 'bare', tune: { post: 1.1 }, text: 'Sem arma. Sambo e boxe: mãos rápidas, uma direita forte e arremessos que doem mais.' },
  // Ato III, 3.2a: the Retalhadora after Mikhail's trial in the white space (ato3/nuvem.js). The same sword, its blade black-green; Kumoze is the name of its strikes
  kazerehai: { kind: 'weapon', found: 1, chapter: 'nuvem', moves: 'katana', name: 'Kazerehai', prop: 'kazerehai', text: 'A Retalhadora depois da prova do espaço branco: a lâmina ficou preto-esverdeada, com uma linha de luz na borda. Seus golpes se chamam Kumoze.', tune: { range: 3.45, stop: 1.9, light: [14, 14, 17, 29], post: .95 }, trail: { a: '#5fe8b0', b: '#0c3020', hot: '#eafff4', style: 2 } },
  // the Lance of Creation (chapter 1.5): one style, two forms. trail: what the blade paints; live: what lives on it (vfx/ato1Fx.js, LanceAura)
  lancara: { kind: 'weapon', found: 1, chapter: 'pecado', moves: 'lance', name: 'Lança da Criação: Ra', prop: 'lancara', live: 'ra', aura: '#ffb030', text: 'A lança nascida da fênix, na forma dourada. Longa, nas duas mãos: estocadas e arcos amplos.', trail: { a: '#ffb42a', b: '#8a3a04', hot: '#fff2c4', style: 1 } },
  lancaserp: { kind: 'weapon', found: 1, chapter: 'pecado', moves: 'lance', name: 'Lança da Criação: Serpente', prop: 'lancaserp', live: 'serpent', aura: '#3dff8a', text: 'A lança nascida da fênix, com a serpente verde enrolada na lâmina. Longa, nas duas mãos: estocadas e arcos amplos.', trail: { a: '#3dff8a', b: '#064a24', hot: '#e4ffee', style: 3 } },
  rubra: { kind: 'weapon', moves: 'sword', name: 'Espada Rubra', text: 'Uma espada média com lâmina de rubi vermelho-sangue.', prop: 'rubra', tune: { light: [16, 16, 20, 33], post: 1.1 }, trail: { a: '#ff2f4e', b: '#7a0418', hot: '#ffd9d2', style: 2 } },
  maul: { kind: 'weapon', moves: 'maul', name: 'Marreta', prop: 'maul', text: 'Uma marreta nas duas mãos. Muito lenta e pesada: bate muito mais forte que qualquer lâmina e esmaga a guarda.', tune: { rate: .68, slow: .64, light: [26, 26, 31, 51] } },
  cacadora: { kind: 'weapon', moves: 'katana', name: 'Katana Caçadora', prop: 'cacadora', text: 'Uma velha katana de caça, enferrujada sobre o metal dourado. Um pouco mais lenta que uma lâmina sã, e corta mais fundo.', tune: { rate: 1.08, light: [16, 16, 20, 33], post: 1.1 }, trail: { a: '#e8b84a', b: '#7a3a10', hot: '#fff0c4', style: 2 } },
  // a great sword swung as the maul is, with a glow of its own
  saqueadora: { kind: 'weapon', moves: 'maul', name: 'Espada Saqueadora', prop: 'saqueadora', aura: '#46d672', text: 'Uma espada grande envolta em energia verde, nas duas mãos. Lenta e pesada, de longo alcance, esmaga a guarda.', tune: { rate: .74, slow: .72, range: 3.5, stop: 2.0, light: [25, 25, 31, 50], post: 1.4 }, trail: { a: '#5cff9a', b: '#0c5a30', hot: '#e8ffe8', style: 2 } },
  // tools: an accessory with a prop is drawn to aim; walk = how fast he steps meanwhile
  hook: { kind: 'acc', name: 'Corda com Gancho', text: 'Mire e dispare: o gancho prende onde a mira está e puxa Mikhail até lá, no chão ou junto do chefe.', prop: 'hook', cool: 2.5, walk: 3.4, range: 17, speed: 27 },
  picareta: { kind: 'acc', name: 'Picareta', text: 'Mire e arremesse. Ela fica onde cair: passe por cima para recuperá-la antes de arremessar de novo.', prop: 'picareta', cool: 0, walk: 3.2, speed: 30, dmg: 85, head: 140, post: 16, reach: 1.15 },
  // Botas de Ferro (found in the Well): not drawn to hit anything. Taken in hand like a tool, confirming shuts or opens the latch; shut, he is heavy (combat/kit.js)
  botas: { kind: 'acc', found: 1, name: 'Botas de Ferro', text: 'Puxe como uma ferramenta e confirme para fechar a trava. Pesado, ele anda devagar, não salta e vai ao fundo. Confirme de novo para soltar.', prop: 'bare', cool: .5, walk: 3 },
  // Carretel de Cobre (found in the Engine House): confirming drives a stake where he stands; the wire goes from stake to stake, three of them
  carretel: { kind: 'acc', found: 1, name: 'Carretel de Cobre', text: 'Puxe como uma ferramenta e confirme para cravar uma estaca onde está: o fio vai de uma à outra, até três. Confirme sobre uma estaca para recolher. O cobre não atravessa pedra.', prop: 'bare', cool: .4, walk: 3.4 },
  // two swords that fight as the katana does; tune: what each changes in its numbers
  retalhadora: { kind: 'weapon', moves: 'katana', name: 'Retalhadora de Nuvens', prop: 'retalhadora', text: 'Uma katana do vento, com nuvens no fio e um dragão na guarda. Alcança mais que uma lâmina comum e corta um pouco mais leve.', tune: { range: 3.45, stop: 1.9, light: [14, 14, 17, 29], post: .95 }, trail: { a: '#7ff2e4', b: '#12706c', hot: '#eafffb', style: 2 } },
  starcutter: { kind: 'weapon', moves: 'katana', name: 'Starcutter', prop: 'starcutter', text: 'Uma lâmina de energia azul num punho negro. A espada mais rápida que existe, com golpes um pouco mais leves.', tune: { rate: 1.26, light: [13, 13, 16, 28], post: .85 }, trail: { a: '#4aa8ff', b: '#0a2c8a', hot: '#ffffff', style: 2 } },
  // worn on the left forearm. guard: seconds before impact that still block, chip: damage that gets through a block, window: width of the perfect parry
  escudo: { kind: 'acc', name: 'Escudo de Metal', worn: 'buckler', text: 'Um escudo redondo de aço no braço esquerdo. Aparar fica mais fácil, o bloqueio dura mais e passa muito menos dano.', guard: .46, chip: .12, window: 1.2 },
  // Teia de Aura: a hook of electric aura. A foe off his balance comes to the hero; a steady one, the hero goes to him
  teia: { kind: 'acc', name: 'Teia de Aura', text: 'Mire e dispare um fio grudento de aura elétrica. Um inimigo no ar ou cambaleando é puxado até você; um pesado, ou o chão, puxa você até ele.', prop: 'bare', cool: 3.5, walk: 3.4, range: 17, speed: 30, shock: 16 },
  // Pedra de Sal: a circle poured at his feet. While the foe stands in it: rate, his speed; weak, what his blows are worth; hurt and post, what he takes
  sal: { kind: 'acc', name: 'Pedra de Sal', text: 'Ajoelhe e faça um círculo de sal onde está. Por 14 s o inimigo dentro dele fica mais lento, bate 30% mais fraco, leva 20% mais dano e quebra antes. Atraia-o.', prop: 'bare', cool: 20, walk: 3.4, r: 4, time: 14, at: .4, end: .66, rate: .8, weak: .7, hurt: 1.2, post: 1.5 },
  // Lampião Azul (open world): see combat/wild/lamp.js
  // made at any fire and used once (combat/wild/brew.js): taken in hand like the tools, never equipped
  frasco: { kind: 'use', brew: 1, name: 'Frasco de Geada', prop: 'frostflask', aim: 'aimThrow', cool: 0, walk: 3.4, at: .4, end: .66 },
  oleo: { kind: 'use', brew: 1, name: 'Óleo de Cova', prop: 'oilflask', aim: 'aimThrow', cool: 0, walk: 3.4, at: .4, end: .66 },
  isca: { kind: 'use', brew: 1, name: 'Isca de Chifre', prop: 'hornlure', aim: 'aimThrow', cool: 0, walk: 3.4, at: .4, end: .66 },
  lampiao: { kind: 'acc', found: 1, name: 'Lampião Azul', text: 'Aceso no cinto de Thomas. Dentro da luz, o lugar aparece como era antes. Use para pousar no chão; de perto, para recolher.', prop: 'lantern', cool: 0, walk: 3.4, at: .4, end: .66 },
  trio: { kind: 'ult', name: 'Ataque de Trio', cost: 100, with: ['shinkai', 'thomas', 'mikhail'], text: 'Os três caem sobre um alvo por três lados e terminam juntos. Exige a equipe inteira de pé.' },
  // what he wears: wear names a file of fighters/<id>/gear (characters/outfit.js), none for the clothes of his model
  traje: { kind: 'outfit', name: 'Traje de Caçador', icon: 'mantle', text: 'O casaco e as botas dele.' },
  original: { kind: 'outfit', name: 'Traje Original', icon: 'kimono', wear: 'original', text: 'Mikhail de haori branco, com o kanji do vento nas costas. Shinkai de camisa branca sobre a blusa longa preta. Thomas em roupas reais pretas.' },
  akademia: { kind: 'outfit', name: 'Uniforme da Akademia', icon: 'tie', wear: 'akademia', text: 'A veste da escola do castelo: em roxo no Mikhail, em dourado no Shinkai, metade de cada no Thomas.' },
  armadura: { kind: 'outfit', name: 'Armadura Gótica', icon: 'armor', wear: 'plate', text: 'Armadura completa ao estilo alemão, sem o elmo. Muda o visual, não o jeito de lutar.' },
  // Ato III, 3.2: won at the Cinzeiro of the Heralds
  primeva: { kind: 'outfit', found: 1, chapter: 'cinzeiro', name: 'Armadura de Pedra Primeva', icon: 'primeva', wear: 'primeva', text: 'Placas de pedra de meteoro refinada. Roxo no Mikhail, laranja no Shinkai, metade de cada no Thomas. Muda o visual, não o jeito de lutar.' },
  natal: { kind: 'outfit', name: 'Traje de Natal', icon: 'santa', wear: 'xmas', text: 'Vestidos para o Natal: Mikhail de Papai Noel, Thomas de duende, Shinkai de suéter de tricô e galhada.' },
  vestes: { kind: 'outfit', name: 'Vestes de Caçador', icon: 'tricorne', wear: 'hunter', text: 'Um casacão gasto com capa nos ombros, um tricórnio e um pano no rosto. Igual para os três.' },
  corpo: { kind: 'outfit', name: 'Corpo Base', icon: 'body', wear: 'base', text: 'Sem roupa nem armadura, só o short de compressão. Para ver o corpo que veste o equipamento.' },
  // found or forged in the open world only (found: 1): nobody can pick them anywhere else
  osso: { kind: 'weapon', found: 1, moves: 'sword', name: 'Espada de Osso', prop: 'osso', text: 'Uma mandíbula e uma espinha, afiadas por alguém com tempo de sobra. Corta fundo.', tune: { rate: 1.0, light: [19, 19, 24, 38], range: 3.3, post: 1.2 }, trail: { a: '#f1e6c8', b: '#6a4a2a', hot: '#ffffff', style: 2 } },
  geada: { kind: 'weapon', found: 1, moves: 'rapier', name: 'Lança de Geada', prop: 'geada', text: 'Forjada em torno de um coração de gelo da Cidade Soterrada. Uma estocada longa e rápida que corta gelando.', tune: { rate: 1.18, light: [16, 16, 19, 33], range: 3.7, post: .9 }, trail: { a: '#9be8ff', b: '#1d4f9a', hot: '#ffffff', style: 2 } },
  chifre: { kind: 'weapon', found: 1, moves: 'hatchet', name: 'Machado de Chifre', prop: 'chifre', text: 'Dois chifres de demônio presos a um cabo de ferro, ainda quentes. Nada quebra uma guarda mais rápido.', tune: { light: [21, 21, 26, 42], post: 1.55 }, trail: { a: '#ff6a2a', b: '#6a1006', hot: '#ffe6b0', style: 2 } },
  noite: { kind: 'weapon', found: 1, moves: 'katana', name: 'Noite de Satã', prop: 'noite', aura: '#a04cff', text: 'A lâmina negra do samurai no céu púrpura. Ela não quebrou quando ele quebrou.', tune: { rate: 1.16, light: [17, 17, 21, 35], range: 3.3, post: 1.05 }, trail: { a: '#b45cff', b: '#2a0a5a', hot: '#f4e4ff', style: 2 } },
  // the three guns. recoil: kick (speed he is thrown back with; drag: how fast that dies), climb (the muzzle jumps), after (seconds before he can move again). impact: shake, stop (the freeze on a hit; head), push
  // Mikhail's: the longest rest, and one hard shot that loses nothing with distance
  rifle: { kind: 'acc', name: 'Rifle de Caça', text: 'Segure para mirar por cima do ombro e atire. Um tiro pesado, com a mesma força a qualquer distância; na cabeça quase dobra. Demora a recarregar.', prop: 'rifle', cool: 13, dmg: 105, head: 185, post: [24, 40], kick: 9, drag: 8, climb: .085, after: .66, shake: .6, stop: [.13, .2], push: 9, fire: 'rifleShot', walk: 2.3 },
  // Thomas's: pellets in a cone. Full damage up to close, a third of it at the end of reach
  escopeta: { kind: 'acc', name: 'Escopeta', text: 'Dois canos serrados. De perto derruba qualquer guarda; de longe os chumbos se espalham e quase não ferem. O coice joga Thomas para trás.', prop: 'escopeta', cool: 7, pellets: 9, dmg: 17, head: 23, post: [34, 52], near: 3.5, full: 10, reach: 13, spread: .055, fat: .15, kick: 17, drag: 7, climb: .19, after: .82, shake: .85, stop: [.06, .2], push: 14, fire: 'shotgunShot', walk: 2.3 },
  // Shinkai's: one hand, back at once
  pistola: { kind: 'acc', name: 'Pistola', text: 'Nas duas mãos. Tiro leve que volta a ficar pronto quase na hora, para não deixar o inimigo em paz.', prop: 'pistola', cool: 1.6, dmg: 14, head: 25, post: [4, 8], kick: 3, drag: 11, climb: .03, after: .34, shake: .24, stop: [.045, .08], push: 3.5, walk: 3.6, aim: 'aimPistol', fire: 'pistolShot' },
};
// Ato II, 2.7: a forja do Sindri. Melhora de verdade e fica salva. dmg, post: o que cresce nos golpes; aura, trail, fire: o que se vê na arma
export const SINDRI = {
  lancara: { dmg: 1.18, post: 1.1, aura: '#d81830', fire: '#d81830', trail: { a: '#ff2a3c', b: '#6a040c', hot: '#ffd4c8', style: 2 } },
  lancaserp: { dmg: 1.18, post: 1.1, aura: '#d81830', fire: '#d81830', trail: { a: '#ff2a3c', b: '#6a040c', hot: '#ffd4c8', style: 2 } },
  katana: { dmg: 1.18, post: 1.1, aura: '#2f7cff', trail: { a: '#4a9cff', b: '#0a2c8a', hot: '#e8f4ff', style: 2 } },
};
const SINDRI_KEY = 'vat-sindri';
let forjado = null;
export const forjar = () => { forjado = true; try { localStorage.setItem(SINDRI_KEY, '1'); } catch { } };
/** what the forge of Sindri has made of this weapon, or null */
export const forged = k => { if (forjado === null) { try { forjado = !!localStorage.getItem(SINDRI_KEY); } catch { forjado = false; } } return forjado && SINDRI[k] || null; };
// every item is drawn under its own key; outfits keep the flat mark they name
for (const [k, I] of Object.entries(ITEMS)) if (I.kind !== 'outfit') I.icon = k;
/** The open world (combat/wild) lays its own things over this: attr(id, attr) returns the hero's attributes with what he has learned there, has(item) says whether a found or forged weapon is his, gear is its own set of loadouts, kept by save() instead of in 'vat-gear', forge(item) is what the forge has added to a weapon and open(id) how many skill places the hero has opened. Outside that mode all of it is empty. */
export const BOON = { relic: null, attr: null, has: null, gear: null, save: null, forge: null, open: null };
/** together, awakening and Dente-de-Leão never go past these */
export const CAP = { rate: 1.28, dmg: 1.4 };
export const ROOM = { skills: 3, acc: 3 };
export const GEAR = {
  kaizerluz: { items: ['alvorada', 'feixesol', 'graca', 'solcruz', 'aurora', 'traje'], start: { skills: ['alvorada', 'feixesol', 'graca'], ult: 'solcruz', weapon: 'aurora', acc: [null, null, null] } },
  shinkai: { items: ['indra', 'manto', 'passo', 'cintila', 'absorve', 'disparo', 'tsukuyomi', 'raijin', 'raijinS', 'thousand', 'trio', 'traje', 'primeva', 'original', 'akademia', 'natal', 'vestes', 'armadura', 'corpo', 'rifle', 'pistola', 'carretel', 'katana', 'osso', 'geada', 'chifre', 'noite', 'drill', 'rapier', 'karate'], start: { skills: ['indra', 'manto', 'passo'], ult: 'thousand', weapon: 'katana', acc: ['pistola', null, null] } },
  thomas: { items: ['chute', 'incons', 'esquivaD', 'suplex', 'clareza', 'shukoudan', 'socoaura', 'rastro', 'veneno', 'derreter', 'dual', 'brothers', 'tsukuyomi', 'doentio', 'trio', 'traje', 'primeva', 'original', 'akademia', 'natal', 'vestes', 'armadura', 'corpo', 'escopeta', 'teia', 'sal', 'lampiao', 'lancara', 'lancaserp', 'hatchet', 'osso', 'geada', 'chifre', 'noite', 'cacadora', 'saqueadora', 'rapier', 'brawl'], start: { skills: ['chute', 'incons', 'esquivaD'], ult: 'doentio', weapon: 'hatchet', acc: ['escopeta', null, null] } },
  mikhail: { items: ['hound', 'dandelion', 'windblade', 'corrente', 'tentaculo', 'wakazeG', 'canhao', 'canhaoG', 'dente', 'spin', 'cinetico', 'genjutsu', 'ventania', 'dual', 'brothers', 'tsukuyomi', 'wakaze', 'trio', 'traje', 'primeva', 'original', 'akademia', 'natal', 'vestes', 'armadura', 'corpo', 'rubra', 'osso', 'geada', 'chifre', 'noite', 'maul', 'rapier', 'retalhadora', 'starcutter', 'sambo', 'rifle', 'hook', 'picareta', 'escudo', 'botas', 'kazerehai'], start: { skills: ['hound', 'dandelion', 'windblade'], ult: 'wakaze', weapon: 'rubra', acc: ['rifle', null, null] } },
};
/** the skill his form puts in slot i while it lasts */
export const lent = (id, i) => FORMS[HEROES[id].form]?.slots?.[i] || null;
export const choices = (id, kind) => GEAR[id].items.filter(k => ITEMS[k].kind === kind && (!ITEMS[k].found || BOON.has?.(k) || ITEMS[k].chapter && (cleared().includes(ITEMS[k].chapter) || forged(k))));
const KEY = 'vat-gear', memo = {}; let saved = null;
const stored = () => { if (BOON.gear) return BOON.gear; if (!saved) { saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { } } return saved; };
/** the hero's current choice, or null when he has no menu. Anything unknown or repeated in storage is dropped. */
export function loadout(id) {
  const G = GEAR[id]; if (!G) return null; if (memo[id] && memo[id].of === BOON.gear) return memo[id].L; const s = stored()[id] || G.start, own = (k, kind) => choices(id, kind).includes(k) ? k : null;
  const row = kind => { const seen = new Set(), src = Array.isArray(s[kind]) ? s[kind] : G.start[kind]; return Array.from({ length: ROOM[kind] }, (_, i) => { const k = own(src[i], kind); if (!k || seen.has(k)) return null; seen.add(k); return k; }); };
  const L = { skills: row('skills'), ult: own(s.ult, 'ult') || G.start.ult, weapon: own(s.weapon, 'weapon') || G.start.weapon, outfit: own(s.outfit, 'outfit') || 'traje', acc: row('acc') }; memo[id] = { L, of: BOON.gear }; return L;
}
/** put an item in a slot; one that already sits elsewhere trades places */
export function equip(id, kind, i, item) {
  const L = loadout(id); if (ROOM[kind]) { const a = L[kind], from = item ? a.indexOf(item) : -1; if (from >= 0) a[from] = a[i]; a[i] = item; } else if (item) L[kind] = item;
  if (BOON.gear) { BOON.gear[id] = L; BOON.save?.(); return L; }
  try { localStorage.setItem(KEY, JSON.stringify({ ...stored(), [id]: L })); } catch { } saved = { ...stored(), [id]: L }; return L;
}
/** the hero as he fights now: his own numbers under those of the weapon he carries. empty: it was taken from him, and only his hands are left (castle.js). lend: a weapon the story puts in his hand for one fight (ato1/pecado.js) */
export function fightingAs(id, empty, lend) { const H = HEROES[id], trait = empty ? choices(id, 'weapon').find(k => ITEMS[k].prop === 'bare') : lend || loadout(id)?.weapon, W = ITEMS[trait], mv = W?.moves || H.moves; const F = { ...H, ...MOVES[mv], ...H.tune, ...W?.tune, moves: mv, trait }, U = forged(trait); if (U) { F.light = F.light.map(v => Math.round(v * U.dmg)); F.heavy = [Math.round(F.heavy[0] * U.dmg), F.heavy[1], F.heavy[2]]; F.post = (F.post || 1) * U.post; } const A = BOON.attr ? BOON.attr(id, H.attr) : H.attr; return { ...F, attr: A, rate: F.rate * A.speed, range: F.range * A.reach, stop: F.stop * A.reach }; }
