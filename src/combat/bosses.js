// One entry per boss: how it moves, what it does and what ends the fight. Models, names and portraits live in fighters/<id>/.
import { AGOURO_ATTACKS, AGOURO, Omen } from './omen.js'; import { agouroClips, AGS } from '../anim/agouroClips.js'; import { ALKOR_ATTACKS, ALKOR, Crypt } from './alkor.js'; import { alkorClips, ALS } from '../anim/alkorClips.js'; import { PIKE_ATTACKS, TURNKEY_ATTACKS, TURNKEY, Ward, Turnkey } from './castle.js'; import { halberdClips, HS } from '../anim/halberdClips.js'; import { clawClips, CS_ } from '../anim/clawClips.js'; import { BRUCE_ATTACKS, BRUCE, Muster, Duelist } from './hall.js'; import { bruceClips, BRS } from '../anim/bruceClips.js'; import { DARK, DARK_ATTACKS, Summons } from './blackring.js'; const darkClips = { ...shadeClips, shroud: shadeClips.sink, beam: shadeClips.cleave, eclipse: shadeClips.night }; import { FURY, FURY_ATTACKS, Wildfire } from './gloam.js'; import { furyClips, FS } from '../anim/furyClips.js';
import { OUROBOROS } from './ato2/ouroboros.js';
import { TRICKSTER, TRICKSTER_ATTACKS, tricksterClips, Mischief } from './trickster.js'; import { STANCES as HSTANCES } from '../anim/playerClips.js'; import { CRONOS } from './hour.js'; import { BEAST_ATTACKS, BEAST } from './beast.js'; import { CELL_ATTACKS, CAGED, Cell, cellClips } from './cell.js'; import { cagedFigure } from '../characters/caged.js'; import { ALLIES, TURNED_ATTACKS, turnedClips, turnedFigure, SICK, Turned } from './turned.js'; import { HATCHET } from '../anim/weaponClips.js'; import { HEART, HEART_ATTACKS } from './within.js'; import { heartFigure } from '../characters/heart.js'; import { Harbour } from './suffering.js'; import { beastFigure } from '../characters/beast.js'; import { colossus } from './colossus.js'; import { ATTACKS } from './attacks.js'; import { OMEGA_ATTACKS } from './omega.js'; import { bossClips, BS } from '../anim/bossClips.js'; import { omegaClips, OS } from '../anim/omegaClips.js'; import { TROVAO_ATTACKS } from './trovao.js'; import { Flight, RIDER } from './slash.js'; import { trovaoClips, TS, RIDE, charlieMoves } from '../anim/trovaoClips.js'; import { reactClips } from '../anim/reactClips.js'; import { TUNE } from './tuning.js'; import { RITUAL_ATTACKS, Ritual } from './ritual.js'; import { AZAZEL_ATTACKS, Reaping } from './azazel.js'; import { ONE_ATTACKS, Reign } from './one.js'; import { ELENCO } from './ato3/one.js'; import { oneClips, OS1 } from '../anim/oneClips.js'; import { GUARD_ATTACKS, Square } from './square.js'; import { guardClips, GS } from '../anim/guardClips.js'; import { Approach } from './kansas.js'; import { REAPER_ATTACKS, LongTable } from './reaper.js'; import { reaperClips } from '../anim/reaperClips.js'; import { SHADE_ATTACKS, SHADE, Umbra } from './shade.js'; import { shadeClips, SH, SHB } from '../anim/shadeClips.js'; import { azazelClips, AS } from '../anim/azazelClips.js'; import { NEUTRAL, clip } from '../anim/pose.js'; import { K } from '../anim/forms.js'; import { GUARDIAN_ATTACKS, GUARDIAN, Binding } from './guardian.js'; import { guardianClips, GS as GUS } from '../anim/guardianClips.js'; import { CRONO_ATTACKS, Stardust } from './crono.js'; import { cronoClips } from '../anim/cronoClips.js'; import { MAMON_ATTACKS, MAMON, Contempt } from './mamon.js'; import { mamonClips, MS } from '../anim/mamonClips.js'; import { TRENT } from './trent.js'; import { WYRM } from './sky.js'; import { KEEP } from './keep.js'; import { Descend } from './prison.js'; import { X09, X09_ATTACKS, Unbound } from './x09.js'; import { HUNTS } from './hunts/index.js'; import { DEPTHS, DEPTHS_ATTACKS, Brink } from './depths.js'; import { gripClips } from '../anim/gripClips.js'; import { x09Clips, XS } from '../anim/x09Clips.js'; import { FRONTIER } from './frontier.js'; import { COLISEUM } from './coliseum.js';
import { RIME_ATTACKS, RIME, Pit } from './mine.js'; import { TROOP_ATTACKS, Camp } from './camp.js'; import { HOOD_ATTACKS, HOOD, Rift } from './rift.js'; import { hoodClips, HOS } from '../anim/hoodClips.js'; import { trooperClips, TRS } from '../anim/trooperClips.js'; import { rimeClips, RS } from '../anim/rimeClips.js';
import { REDGIANT } from './redgiant.js';
import { Judgement, ENGINE_ATTACKS } from './judgement.js'; import { cronoClips as engineClips } from '../anim/cronoClips.js'; import { HEADMASTER_ATTACKS, Tyranny } from './headmaster.js'; import { Assault } from './akademia.js'; import { PUPIL_ATTACKS, LANCER_ATTACKS, HOODED_ATTACKS } from './pupils.js'; import { scytheClips, SS, lanceClips, LS, nightClips, NS } from '../anim/pupilClips.js';
import { Parade } from './parade.js'; import { MARKSMAN_ATTACKS, Tower } from './tower.js'; import { marksmanClips, MS as MKS } from '../anim/marksmanClips.js';
import { GADREEL } from './gadreel.js'; import { WILD } from './wild/bosses.js';
import { PROLOGO_A } from './prologoA.js';
import { TUTORIAL } from './tutorial.js';
import { SOL } from './ato1/sol.js';
import { PECADO } from './ato1/pecado.js';
import { VALE } from './ato1/vale.js';
import { NORTE } from './ato1/norte.js';
import { YGGDRASIL } from './ato2/yggdrasil.js';
import { DEUSES } from './ato3/deuses.js';
import { WHITECHAPEL } from './ato2/whitechapel.js';
// Ato II, 2.4
import { VANAGARD } from './ato2/vanagard.js';
import { HADES } from './ato3/hades.js';
import { SERRARIA } from './ato2/serraria.js';
import { INFINITO } from './ato2/infinito.js';
// Ato II, 2.2 (combat/ato2/venganza.js)
import { VENGANZA } from './ato2/venganza.js';
// Ato III, 3.2 (combat/ato3/cinzeiro.js)
import { CINZEIRO } from './ato3/cinzeiro.js';
// Ato III, 3.4 (combat/ato3/estrela.js)
import { ESTRELA } from './ato3/estrela.js';
import { REGIME } from './ato3/regime.js';
// Ato III, 3.6 (combat/ato3/visitantes.js)
import { VISITANTES } from './ato3/visitantes.js';
// Ato III, 3.7 (combat/ato3/sabedoria.js)
import { SABEDORIA } from './ato3/sabedoria.js';
// Ato III, interlúdios solo (ato3/)
import { NUVEM } from './ato3/nuvem.js';
import { UNIAO } from './ato3/uniao.js';
import { SEXTO } from './ato3/sexto.js';
import { DOURADO } from './ato3/dourado.js';
import { HAYASAKA } from './ato3/hayasaka.js';
/** the dummy stands upright, arms a little away from the body */
const DS = { ...NEUTRAL, hr: [0, 0, 0], s: [0, 0, 0] };
export const BOSSES = {
  cronos: {
    own: CRONOS, attacks: ATTACKS, clips: bossClips, stance: BS, style: { freq: 1.35, stride: .4, lean: 10 }, tune: {}, opener: [[], ['leap', 'flurry'], ['dial', 'vanish']], special: 'dial', fallback: 'lunge', counter: ['kick2', 'slam', 'vanish'], aura: [1.5, .18, .75], warm: '#ffb08a', eye: 1.75, arena: 'courtyard',
    title: 'A Última Hora', vs: '#7a1f45', phases: [['Primeira hora', 'O Punho'], ['Segunda hora', 'A Onda de Choque'], ['Última hora', 'O Mostrador']], win: ['Fim da hora', 'Cronos cai. O pátio fica em silêncio.'], lose: ['O tempo acabou', ['Olhe o ombro dele: brilho dourado se apara, círculo vermelho se esquiva.', 'Esquive atravessando a onda de choque, não fugindo dela.', 'Passe pelos ponteiros com uma esquiva quando chegarem em você.']],
  },
  omega: {
    attacks: OMEGA_ATTACKS, clips: omegaClips, stance: OS, style: { freq: 1.25, stride: .36, lean: 7 }, tune: TUNE.omega, opener: [[], ['pyre', 'step'], ['mirror', 'flurry']], special: 'mirror', fallback: 'dash', counter: ['step', 'rifts', 'pyre'], aura: [.12, .55, 1.6], warm: '#bfe8ff', eye: 1.6, arena: 'bunker', blade: 1,
    title: 'A Porta Aberta', vs: '#10235e', phases: [['A porta ficou aberta', 'Omega'], ['Fogo negro', 'A Chama Azul'], ['Nada mais a segurar', 'Vidro Quebrado']], win: ['O bunker resistiu', 'Omega embainha a lâmina e sai pelas rachaduras. Ele não morreu. Você também não.'], lose: ['O bunker cai', ['Brilho dourado se apara. O último corte de uma sequência o deixa aberto.', 'O vidro no chão se parte logo depois de surgir. Esquive quando estourar.', 'Quando ele se ajoelhar no centro, olhe as linhas no chão e esquive atravessando.']],
  },
  trovao: {
    task: Flight, own: RIDER, attacks: TROVAO_ATTACKS, clips: trovaoClips, stance: TS, ride: RIDE, rideFrom: 1, spared: 1, beast: charlieMoves, style: { freq: 1.5, stride: .4, lean: 11 }, tune: TUNE.trovao, opener: [[], ['charge', 'breath']], special: 'judgement', fallback: 'storm', counter: ['step', 'talon', 'storm'], aura: [1.1, .85, .4], warm: '#ffe6a8', eye: 1.95, wide: 1.75, arena: 'babel', blade: 1, storm: 1,
    title: 'O Dragão do Céu', vs: '#6b4a12', phases: [['Torre de Babel', 'A Adaga do Dragão Branco'], ['Charlie atende ao chamado', 'Cavaleiro e Dragão']], win: ['A tempestade se desfaz', 'Trovão Branco abaixa a adaga. Charlie o leva para a Cidade Dourada.'], lose: ['A torre segue de pé', ['Sozinho ele fica perto. Apare os brilhos dourados da adaga e esquive do círculo vermelho quando ele saltar.', 'Montado em Charlie, garras e mordidas se aparam, a cauda não. Bata no dragão até ele cair, suba e lute com Trovão Branco nas costas dele.', 'Quando ele chamar os raios da sela, olhe as linhas no chão e esquive atravessando.']],
  },
  // part: a stretch of a battle with no boss of its own, never offered in a duel.
  // battle: fixed encounters with a mode of their own (MODES in ui/front.js), left out of the boss lists. fig: whose model, name and portrait it uses. task: goals beyond the health bar. tome: the book follows him. legs: the other arenas it moves on to, built before it starts. then: who else the battle brings, so they are loaded with it.
  // own: methods laid over Boss for this one. big: how much larger than a man its marks are drawn; it cannot be thrown, grabbed or clashed with. girth: metres added to every distance between it and the hero.
  ritual: {
    battle: 1, fig: 'omega', then: ['azazel'], legs: ['hall', 'descent', 'bunker'], task: Ritual, tome: 1, attacks: RITUAL_ATTACKS, clips: omegaClips, stance: OS, style: { freq: 1.25, stride: .36, lean: 7 }, tune: { ...TUNE.omega, ...TUNE.ritual }, opener: [[], ['serpents', 'step'], ['chant', 'flurry']], special: 'chant', fallback: 'dash', counter: ['step', 'rifts', 'pyre'], aura: [.12, .75, 1.2], warm: '#bfe8ff', eye: 1.6, arena: 'spire', blade: 1,
    title: 'Ritual de Ouroboros', vs: '#0b4a3a', phases: [['O círculo está traçado', 'Omega'], ['O livro responde', 'Serpente Esmeralda'], ['A serpente morde a cauda', 'Ouroboros']], win: ['', ''], lose: ['O ritual continua', ['Bater nele atrasa o ritual. Deixe-o em paz e o ritual avança.', 'As serpentes verdes podem ser aparadas: elas voltam contra ele.', 'Quando ele entoar no círculo, um golpe pesado quebra o cântico.']],
  },
  azazel: {
    battle: 1, name: 'Azazel', blood: 1, task: Reaping, attacks: AZAZEL_ATTACKS, clips: azazelClips, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, tune: TUNE.azazel, opener: [[], ['hunt', 'choke'], ['choir', 'mist']], special: 'choir', fallback: 'mist', counter: ['bloom', 'mist', 'choke'], aura: [.75, .04, .07], glow: .14, warm: '#ff8a7a', eye: 1.75, arena: 'hall',
    title: 'O Ceifador', vs: '#5a0a18', phases: [['Ele respondeu', 'Azazel'], ['O chão sangra', 'O Ouvinte'], ['Nem um som', 'O Coro']], win: ['', ''], lose: ['O ceifador é paciente', ['Quando ele escutar, fique parado. O sangue vai aonde há barulho.', 'A mão dele fecha quando o anel fecha. Esquive nessa hora, ou aperte sem parar para se soltar.', 'No coro, ande entre os espinhos e pare antes que os próximos subam.']],
  },
  /** training only: it takes every blow and never answers (still) */
  dummy: {
    still: 1, attacks: {}, clips: { ...bossClips, intro: clip(DS, [K(0, {}), K(1, {})]) }, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: { phaseHp: [6000], gap: [[1, 1]], rate: [1] }, opener: [[]], aura: [0, 0, 0], warm: '#ffe0b0', eye: 1.7, arena: 'courtyard',
    title: 'Poste de treino', vs: '#5a3d22', phases: [['Treino', 'Palha e madeira']], win: ['Fim do treino', ''], lose: ['Fim do treino', ['']],
  },
  guardian: {
    battle: 1, name: 'Guardião', focus: [.46, .38], own: GUARDIAN, big: 1.7, girth: 1.1, then: ['crono', 'mamon'], legs: ['starfall'], task: Binding, goal: 'Puxe as quatro correntes', attacks: GUARDIAN_ATTACKS, clips: guardianClips, stance: GUS, style: { freq: .74, stride: .46, lean: 6 }, tune: TUNE.guardian, opener: [[], ['storm'], ['tide', 'swipe'], ['gale', 'whip']], special: 'wrath', fallback: 'fissure', aura: [1.0, .16, .05], glow: .16, warm: '#ff9a6a', eye: 3.3, wide: 2.8, arena: 'styx',
    title: 'Preso no Estige', vs: '#5c1010', phases: [['Quatro correntes o prendem', 'O Guardião do Estige'], ['Ele aprendeu o trovão', 'Três Correntes'], ['O rio responde a ele', 'Duas Correntes'], ['O vento é dele', 'A Última Corrente']], win: ['', ''], lose: ['O rio leva você', ['Apare os golpes dele. Quando a postura quebrar, agarre uma corrente e puxe.', 'O raio cai onde você está. Não pare, e role para fora do último círculo.', 'Não fuja da onda. Esquive para dentro dela quando chegar.', 'Quando ele inspirar, corra para longe e guarde uma esquiva para o sopro.']],
  },
  crono: {
    battle: 1, fig: 'cronos', task: Stardust, goal: 'Faça-o recuar', attacks: CRONO_ATTACKS, clips: cronoClips, stance: BS, style: { freq: 1.25, stride: .4, lean: 9 }, tune: TUNE.crono, opener: [[], ['flame', 'folds'], ['six', 'siege']], special: 'six', fallback: 'fold', counter: ['away', 'glare', 'folds', 'away'], aura: [1.5, .18, .75], warm: '#ffb08a', eye: 1.75, arena: 'starfall',
    title: 'Antes da Última Hora', vs: '#6a1228', phases: [['A distância não significa nada', 'Cronos'], ['Ele escreve no ar', 'Os Selos'], ['A cidade responde a ele', 'As Seis Torres']], win: ['', ''], lose: ['Sem tempo', ['O punho surge ao seu lado, não onde ele está. Apare no anel dourado, e o último leva você até ele.', 'Bata forte enquanto ele escreve e a palavra se perde. Quando vier a palma, esquive para dentro da luz.', 'Cada torre acende antes de disparar. Saia da linha e depois apare o punho que vem.']],
  },
  mamon: {
    battle: 1, name: 'Mamon', focus: [.5, .2], own: MAMON, task: Contempt, goal: 'Faça-o levar você a sério', attacks: MAMON_ATTACKS, clips: mamonClips, stance: MS, style: { freq: 1.15, stride: .36, lean: 5 }, tune: TUNE.mamon, opener: [[], ['flick', 'net'], ['altar', 'behind']], special: 'altar', fallback: 'dash', counter: ['behind', 'taunt', 'behind', 'net'], aura: [1.5, .10, .12], warm: '#ff9a7a', eye: 1.8, arena: 'starfall',
    title: 'Aquele que Observava', vs: '#5a0610', phases: [['Um braço basta', 'Mamon'], ['Ele ergue a outra mão', 'Dois Dedos'], ['Ele está gostando disso', 'O Altar']], win: ['', ''], lose: ['Ele boceja', ['A lâmina é rápida, mas sempre termina num golpe largo. Apare o último e ele fica aberto.', 'Quando ele abre os braços, quer que você ataque. Não ataque. Espere os braços baixarem.', 'Os primeiros cortes cercam você, os dois seguintes cruzam no meio. Quando ele cravar a lâmina, nunca pare numa linha vermelha.']],
  },
};
// The One. Its first part has no boss: a squad of guards (squad.js) that share this entry. shield: the prop on their left arm.
Object.assign(BOSSES, {
  square: {
    battle: 1, part: 1, name: 'Guarda da Cidade', fig: 'guard', then: ['citizen', 'citizena', 'one', 'hunter', ...ELENCO.filter(id => id !== 'hunter')], task: Square, shield: 'shield', attacks: GUARD_ATTACKS, clips: guardClips, stance: GS, style: { freq: 1.5, stride: .38, lean: 9 }, tune: TUNE.square, opener: [[]], special: 'slam', fallback: 'swing', aura: [1.2, .15, .2], warm: '#ffb0a0', eye: 1.55, arena: 'city',
    title: 'The One', vs: '#7a1420', phases: [['Segure a praça', 'Guarda da Cidade']], win: ['', ''], lose: ['A praça é dele', ['Escudos azuis param ataques leves. Um golpe pesado os arranca, e aparar o último golpe de uma sequência também.']],
  },
  one: {
    battle: 1, name: 'The One', then: ['citizen', 'citizena', 'hunter', ...ELENCO.filter(id => id !== 'hunter')], task: Reign, attacks: ONE_ATTACKS, clips: oneClips, stance: OS1, style: { freq: 1.2, stride: .38, lean: 6 }, tune: TUNE.one, opener: [[], [], ['nova']], special: 'nova', fallback: 'lunge', counter: ['nova', 'grab', 'hammer'], aura: [1.4, .10, .12], warm: '#ffc0b0', eye: 1.75, arena: 'city',
    title: 'The One', vs: '#143a8a', phases: [['A cidade tem uma só voz', 'The One'], ['Os olhos dele ficam vermelhos', 'Acima da lei'], ['Ele não sabe perder', 'Céu Vermelho']], win: ['', ''], lose: ['A cidade se ajoelha', ['Aparar o último golpe de uma sequência o deixa aberto. Quando a mão dele vier de longe atrás do seu pescoço, esquive.', 'Apare o raio e ele volta para quem atirou. Ou fique de modo que o mergulho dele termine na estátua ou na torre.', 'Quando ele passar mergulhando, aperte Agarrar para pegá-lo pela capa. Três bons golpes lá em cima e ele desce com você.']],
  },
});
// The House in Kansas. Its first part has no boss either: the entry only lends a name and a figure that is never seen. cold: no VS screen.
Object.assign(BOSSES, {
  // Battle 22, first part: Mamon again, with both hands. The summit, and then the wood under it (combat/gloam.js)
  mamonfury: {
    battle: 1, name: 'Mamon', focus: [.44, .12], own: FURY, legs: ['blackwood', 'hexspire'], then: ['azrael', 'blackring', 'shinkai'], task: Wildfire, goal: 'Não deixe que ele leve você junto', attacks: FURY_ATTACKS, clips: furyClips, stance: FS, style: { freq: 1.35, stride: .40, lean: 9 }, tune: TUNE.mamonfury, opener: [[], ['roots', 'frenzy'], ['nova', 'rush']], special: 'pyre', fallback: 'rush', counter: ['answer', 'nova', 'answer', 'roots'], aura: [1.6, .45, .08], glow: .14, warm: '#ffb080', eye: 1.8, arena: 'summit',
    title: 'Nada a Perder', vs: '#6a1c04', phases: [['Sem lâmina, sem paciência', 'Mamon'], ['As raízes respondem a ele', 'O Bosque Negro'], ['Ele incendeia tudo', 'Incêndio']], win: ['Mamon cai', 'O fogo morre com ele, e o bosque se cala.'], lose: ['Não sobrou nada', ['O dourado se apara. Vermelho no chão quer dizer saia: esquive para fora.', 'Quando o fogo se juntar em volta dele, saia. Alcança mais longe que as garras.', 'Se as raízes pegarem você, aperte os botões de ataque até elas quebrarem.']],
  },
  // Battle 22, last part: the Dark Enemy on the roof of the Black Tower (combat/blackring.js), and the end of the game (combat/finale.js)
  blackring: {
    battle: 1, name: 'Inimigo Sombrio', focus: [.5, .12], own: DARK, blade: 1, dark: 1, then: ['shinkai'], task: Summons, goal: 'Não vire as costas', attacks: DARK_ATTACKS, clips: darkClips, stance: SH, style: { freq: 1.0, stride: .38, lean: 4 }, tune: TUNE.blackring, opener: [[], ['shroud', 'combo'], ['eclipse', 'flurry']], special: 'eclipse', fallback: 'lunge', counter: ['shroud', 'cleave', 'shroud'], aura: [1.3, .05, .09], glow: .14, warm: '#ff9a9a', eye: 1.95, arena: 'hexspire',
    title: 'O Inimigo Sombrio', vs: '#3a040c', phases: [['Ele está por trás de todos', 'Inimigo Sombrio'], ['Sob as placas', 'A Máquina'], ['Apagam-se as luzes', 'Eclipse']], win: ['Fim', ''], lose: ['Atrás de você', ['A respiração e o visor vermelho dizem onde ele está. Escute e vá ao encontro da lâmina.', 'O dourado se apara. Linhas e círculos vermelhos se esquivam.', 'No escuro, um brilho dourado atrás de você é um golpe vindo de lá.']],
  },
  kansas: {
    battle: 1, part: 1, cold: 1, name: 'A Casa', fig: 'azazel', then: ['reaper', 'shade', 'shinkai', 'thomas', 'mikhail', 'kaiser'], legs: ['parlor', 'blaze'], task: Approach, attacks: {}, clips: azazelClips, stance: AS, style: { freq: 1, stride: .32, lean: 4 }, tune: {}, opener: [[]], aura: [0, 0, 0], warm: '#ffb0a0', eye: 1.75, arena: 'woods',
    title: 'A Casa de Kansas', vs: '#1c2a44', phases: [['Kansas, muito depois da meia-noite', 'A Casa']], win: ['', ''], lose: ['A casa guarda o segredo', ['']],
  },
  reaper: {
    battle: 1, name: 'Azazel', fig: 'azazel', blood: 1, then: ['shinkai', 'thomas', 'mikhail', 'kaiser'], task: LongTable, attacks: REAPER_ATTACKS, clips: reaperClips, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, tune: TUNE.reaper, opener: [[], ['rows', 'choke'], ['feast', 'mist']], special: 'feast', fallback: 'mist', counter: ['bloom', 'mist', 'choke'], aura: [.75, .04, .07], glow: .14, warm: '#ff8a7a', eye: 1.75, arena: 'parlor',
    title: 'A Casa de Kansas', vs: '#5a0a18', phases: [['Ele guardou um lugar para você', 'Azazel'], ['A mesa se parte', 'O Anfitrião'], ['Agora não há nada entre vocês', 'O Ceifador']], win: ['', ''], lose: ['Uma cadeira para cada cordeiro', ['Fique sobre o sal quando o sangue subir: ele se quebra ali. Cada anel aguenta três vezes.', 'Quando ele escutar, fique parado. No escuro, dê alguns passos e pare: ele ataca onde ouviu você por último.', 'O botão de Agarrar arremessa cadeiras e lampiões, e vira a mesa comprida enquanto ele escuta. Nenhuma fileira sobe atrás dela.']],
  },
  shade: {
    battle: 1, name: 'Sombra do Mal', then: ['shinkai', 'thomas', 'mikhail', 'kaiser'], dark: 1, blade: 1, task: Umbra, own: SHADE, attacks: SHADE_ATTACKS, clips: shadeClips, stance: SH, style: { freq: 1.1, stride: .36, lean: 6 }, tune: TUNE.shade, opener: [[], ['sink', 'combo'], ['night', 'flurry']], special: 'night', fallback: 'lunge', counter: ['sink', 'sink', 'lunge'], aura: [1.2, .06, .10], glow: .16, warm: '#ff9a8a', eye: 1.9, arena: 'blaze',
    title: 'A Casa de Kansas', vs: '#3a0810', phases: [['Veste a armadura de ninguém', 'Sombra do Mal'], ['Ela corta, e depois a sombra dela corta', 'O Eco'], ['O teto quase se foi', 'Última Noite em Kansas']], win: ['', ''], lose: ['Ninguém saiu da casa', ['Habilidades morrem na barreira. Punhos, aço, arremessos e aparadas, não.', 'Todo último corte deixa um fantasma vermelho. Ele repete o golpe logo depois: apare duas vezes.', 'Lute perto das paredes em chamas. Quando o fogo a pega, não há ecos, e ela sente cada golpe.']],
  },
});
// The Beast in the Cell, battle 18: the Beast of Kansas, small, amber and shut in (cell.js). part: it only fits in its own cell. Its entrance, through the trapdoor, is its own camera (cell.js).
BOSSES.cell = {
  battle: 1, part: 1, then: ALLIES.map(id => 'sick_' + id), name: 'A Besta na Cela', art: 'caged', focus: [.36, .52], figure: cagedFigure, own: CAGED, task: Cell, goal: 'Acalme a besta', attacks: CELL_ATTACKS, clips: cellClips, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.cell, girth: .9, opener: [['swipe', 'lunge'], ['cry']], special: 'cry', fallback: 'lunge', aura: [.55, .36, .02], warm: '#ffe08a', eye: 1.3, arena: 'oubliette',
  title: 'A Besta na Cela', vs: '#3a2a06', phases: [['Ela não quer você aqui', 'A Besta na Cela'], ['A corrente cede', 'Desespero']], win: ['', ''], lose: ['Ninguém desce até aqui', ['O grito varre a cela inteira: esquive atravessando o anel, ou cale a boca dela com um golpe pesado antes que grite.', 'Brilho dourado se apara: garras e mandíbulas. A investida, o salto e as caudas, não.', 'Aperte qualquer ataque sem parar para sair do atordoamento.']],
};
// The second part of battle 18 (turned.js): whoever was waiting comes down sick. One entry per hero, with a figure of its own.
for (const id of ALLIES) { const name = id[0].toUpperCase() + id.slice(1); BOSSES['sick_' + id] = {
  battle: 1, part: 1, spared: 1, hero: id, name: `${name}, Doente`, art: id, figure: turnedFigure(id), own: SICK, blade: 1, task: Turned, goal: 'Traga-o de volta', attacks: TURNED_ATTACKS, clips: turnedClips, stance: HATCHET, style: { freq: 1.6, stride: .37, lean: 16 }, tune: TUNE.turned, opener: [['chops'], ['fist']], special: 'fist', fallback: 'chops', aura: [.08, .55, .04], glow: .12, warm: '#d8ffb0', eye: 1.55, arena: 'oubliette',
  title: 'A Besta na Cela', vs: '#10260a', phases: [['Há algo nele que não é ele', `${name}, Doente`], ['A febre o toma', 'Olho Verde']], win: ['', ''], lose: ['Ninguém desce até aqui', ['O machado se apara. O punho verde e a pancada no chão, não: saia da frente.', 'Quando a tosse o pega, ele fica escancarado.', 'Apare o último talho de uma sequência: ele fica aberto para a Riposta.']],
}; }
// The Beast of Kansas. figure: a body of its own instead of a fighter's (characters/beast.js). part: it only fits in its own harbour, so the duel lists leave it out. ult: the scene of the heroes' ultimate, for something this large.
BOSSES.beast = {
  battle: 1, part: 1, name: 'A Besta', then: ['citizen', 'citizena', 'heart', 'martie'], legs: ['within'], focus: [.36, .52], figure: beastFigure, ult: colossus, own: BEAST, big: 3, task: Harbour, goal: 'Expulse-a do porto', attacks: BEAST_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.beast, opener: [[], ['mist', 'hammer'], ['ray', 'pounce'], ['spears', 'ray']], special: 'ray', fallback: 'slam', aura: [1.6, .2, .1], warm: '#ffb07a', eye: 8, arena: 'harbour',
  title: 'A Besta de Kansas', vs: '#5a0c10', phases: [['Ela se alimenta do sofrimento', 'A Besta de Kansas'], ['Ela sentiu o seu cheiro', 'A Névoa que Ronda'], ['A torre caiu', 'Luz Vermelha'], ['Não sobrou nada de pé', 'O Céu de Sangue']], win: ['', ''], lose: ['O porto está perdido', ['Garras douradas se aparam. O que ela encosta no chão pode ser atingido: uma mão, a cabeça, uma cauda.', 'Quebre a guarda e o gancho passa pelas costas dela: golpeie a espinha, e esquive ou apare as caudas quando o anel fechar.', 'Ela aprende o golpe que você repete e cresce a cada pessoa que fere. Proteja quem ela tentar pegar.', 'A luz vermelha se move. Esquive através dela quando o anel fechar. A cabeça cai quando o fogo acaba.']],
};
// The Buried Prison. shade: its figure is drawn as a black shape, and art names the folder with its pictures, because nobody has seen him yet. Then Module T himself, turned.
Object.assign(BOSSES, {
  prison: {
    battle: 1, part: 1, cold: 1, name: 'O Prisioneiro', fig: 'cronos', art: 'prison', shade: 1, focus: [.49, .11], then: ['x09', 'depths'], legs: ['den', 'abyss'], task: Descend, attacks: {}, clips: bossClips, stance: BS, style: { freq: 1.2, stride: .36, lean: 8 }, tune: {}, opener: [[]], aura: [0, 0, 0], warm: '#cfe0ff', eye: 1.6, arena: 'prison',
    title: 'A Prisão Enterrada', vs: '#1d2436', phases: [['Sete voltas abaixo', 'A Prisão Enterrada']], win: ['', ''], lose: ['O escuro fica com você', ['Leia as paredes das celas antes de tocar nas alavancas. Quando dois olhos brilharem em dourado, apare.']],
  },
  eclipse: {
    battle: 1, name: 'O Congelado', fig: 'rimeguard', focus: [.5, .18], own: RIME, big: 1.25, girth: .7, then: ['camp', 'hooded', 'citizen', 'citizena', 'feiticeiro', 'touha', 'mikhail', 'thomas', 'kaiser'], legs: ['warcamp'], task: Pit, goal: 'Tire a porta dele do caminho', attacks: RIME_ATTACKS, clips: rimeClips, stance: RS, style: { freq: 1.0, stride: .40, lean: 5 }, tune: TUNE.rimeguard, opener: [[], ['quake', 'drive']], special: 'quake', fallback: 'crush', aura: [.10, .9, 1.5], warm: '#d8f4ff', eye: 2.1, wide: 1.5, arena: 'icemine',
    title: 'A Brecha do Eclipse', vs: '#1c5a8a', phases: [['Algo dorme no gelo', 'O Congelado'], ['O frio se levanta com ele', 'Geada']], win: ['', ''], lose: ['Congelado onde estava', ['A porta dele barra tudo pela frente. Apare o último golpe de uma sequência e o braço dele se abre.', 'Ele vira devagar. Passe por trás, e um golpe basta para abrir a guarda.', 'Quando ele se curva atrás da porta, vai correr. Saia da linha e deixe a rocha pará-lo.']],
  },
  camp: {
    battle: 1, part: 1, name: "Soldados do Arquiduque", fig: 'trooper', art: 'trooper', then: ['citizen', 'citizena', 'hooded', 'feiticeiro', 'touha', 'mikhail', 'thomas'], task: Camp, goal: 'Resista até o eclipse', attacks: TROOP_ATTACKS, clips: trooperClips, stance: TRS, style: { freq: 1.45, stride: .38, lean: 9 }, tune: TUNE.camp, opener: [[]], special: 'chop', fallback: 'sweep', aura: [.2, 1.0, 1.4], warm: '#d8f4ff', eye: 1.6, arena: 'warcamp',
    title: 'A Brecha do Eclipse', vs: '#2a5a78', phases: [['Resista até o eclipse', 'O Acampamento']], win: ['A torre ainda está de pé', ''], lose: ['O acampamento foi tomado', ['Fique perto de uma fogueira: o frio deixa você lento e depois morde. Uma glaive na neve planta um círculo de gelo, então saia dele.']],
  },
  hooded: {
    battle: 1, name: 'O Encapuzado', fig: 'hooded', focus: [.5, .18], own: HOOD, then: ['citizen', 'citizena', 'feiticeiro', 'touha', 'mikhail', 'thomas'], task: Rift, goal: 'Escute os relógios', attacks: HOOD_ATTACKS, clips: hoodClips, stance: HOS, style: { freq: 1.5, stride: .38, lean: 12 }, tune: TUNE.hooded, opener: [[], ['many'], ['slits']], special: 'still', fallback: 'cross', counter: ['heel', 'drop', 'many'], aura: [.16, .9, 1.3], glow: .10, warm: '#c8f0ff', eye: 1.6, arena: 'warcamp',
    title: 'A Brecha do Eclipse', vs: '#231a4a', phases: [['Ele veio buscar a hora', 'O Encapuzado'], ['Qual deles respira?', 'Quatro Capuzes'], ['Nada fica no chão', 'A Brecha Aberta']], win: ['', ''], lose: ['A sua hora é dele', ['Quando os relógios correrem, conte três tiques. No terceiro ele está atrás de você: apare ou saia do círculo.', 'Só o verdadeiro brilha em dourado. Quando ele fizer um refém, baixe a guarda e cuide das suas costas.', 'Corra da brecha quando ela puxar. Uma linha dourada mostra por onde ele vai sair: apare a última e ele é seu.']],
  },
  x09: {
    battle: 1, name: 'Módulo T', focus: [.39, .2], own: X09, big: 1.3, girth: .75, then: ['prison'], task: Unbound, goal: 'Leve a investida dele até as correntes', attacks: X09_ATTACKS, clips: x09Clips, stance: XS, style: { freq: 1.15, stride: .46, lean: 8 }, tune: TUNE.x09, opener: [[], ['roar', 'charge'], ['hunt']], special: 'hunt', fallback: 'charge', aura: [1.6, .10, .07], warm: '#ff9a80', eye: 2.3, wide: 1.7, arena: 'den',
    title: 'A Prisão Enterrada', vs: '#3a0f12', phases: [['Nada o prende agora', 'Módulo T'], ['Uma luz vermelha que não é dele', 'X09'], ['A besta quer sair', 'Fúria Emprestada']], win: ['', ''], lose: ['O fundo da prisão', ['Ele corre em linha reta. Fique de modo que uma corrente esteja no caminho: a linha fica dourada.', 'Quando ele rugir, saia dos círculos vermelhos e role através da onda.', 'Três investidas seguidas. Esquive para o lado, nunca para trás, e guarde uma corrente para a última.']],
  },
  /** the same Shadow as in Kansas (shade), with empty hands */
  depths: {
    battle: 1, name: 'Sombra do Mal', fig: 'shade', dark: 1, own: DEPTHS, task: Brink, goal: 'Fique longe da borda', attacks: DEPTHS_ATTACKS, clips: gripClips, stance: SHB, style: { freq: 1.3, stride: .40, lean: 9 }, tune: TUNE.depths, opener: [[], ['hammer', 'behind'], ['swarm', 'grasp']], special: 'swarm', fallback: 'behind', counter: ['reap', 'behind', 'grasp'], aura: [1.2, .06, .10], glow: .16, warm: '#ff9a8a', eye: 1.9, arena: 'abyss',
    title: 'A Prisão Enterrada', vs: '#2a0610', phases: [['Ela desceu antes de você', 'Sombra do Mal'], ['Menos chão para pisar', 'A Borda Aberta'], ['Está atrás de você', 'Três Sombras']], win: ['', ''], lose: ['Uma longa queda', ['O último golpe arremessa você: apare, ou mantenha o meio da plataforma às suas costas.', 'Quando ela pular, saia do círculo vermelho. Ela fica um instante curvada sobre os punhos: ataque aí.', 'Quando o anel fechar em você, esquive. Se ela pegar seu pescoço, aperte sem parar antes que a mão se abra.']],
  },
});
// Akademia (chapter `hour`). Its first part has no boss: three kinds of the possessed share the courtyard (akademia.js). akademia is the one with the scythe and gives the battle its name.
Object.assign(BOSSES, {
  akademia: {
    battle: 1, part: 1, name: 'Aluno Possuído', fig: 'pupil', then: ['lancer', 'cultist', 'headmaster', 'engine', 'shinkai', 'thomas', 'mikhail'], legs: ['study', 'stadium'], task: Assault, attacks: PUPIL_ATTACKS, clips: scytheClips, stance: SS, style: { freq: 1.45, stride: .38, lean: 12 }, tune: TUNE.akademia, opener: [[]], special: 'harvest', fallback: 'reap', aura: [.7, .1, 1.0], warm: '#e8c0ff', eye: 1.55, arena: 'akademia',
    title: 'Akademia', vs: '#3a1452', phases: [['A escola na colina', 'O pátio']], win: ['', ''], lose: ['A aula não acabou', ['A foice tem alcance largo: apare, ou recue para além da ponta. A lança só alcança em linha reta: saia para o lado. Círculos vermelhos não se aparam.']],
  },
  // second part: the same Azazel as in the tower and in Kansas, in the headmaster's room (headmaster.js). Only reached from the courtyard
  headmaster: {
    battle: 1, part: 1, name: 'Azazel', fig: 'azazel', blood: 1, task: Tyranny, attacks: HEADMASTER_ATTACKS, clips: { ...azazelClips, spikes: azazelClips.roots, pyre: azazelClips.hunt, hurl: azazelClips.hunt, deluge: { ...azazelClips.choir, dur: 3.4 } }, stance: AS, style: { freq: 1.0, stride: .32, lean: 4 }, tune: TUNE.headmaster, opener: [[], ['hurl', 'pyre'], ['deluge', 'pyre']], special: 'deluge', fallback: 'mist', counter: ['bloom', 'mist', 'hurl'], aura: [.75, .04, .07], glow: .14, warm: '#ff8a7a', eye: 1.75, arena: 'study',
    title: 'Akademia', vs: '#5a0a18', phases: [['A sala do diretor', 'Azazel'], ['Ele toma o que foi dado a você', 'Sem Dons'], ['O teto se foi', 'Chuva Vermelha']], win: ['', ''], lose: ['Fim da aula', ['Dentro da linha de sal, as mãos dele não alcançam você e o sangue se quebra nela. Não dura muito.', 'Quando ele tomar seus dons, acenda as cinco velas: fique junto de uma e aperte Agarrar. A estrela devolve tudo.', 'Um círculo que fecha sob os seus pés é uma mão: saia. A serpente de fogo pode ser aparada de volta nele.']],
  },
  // the end: Cronos half machine, in the stadium, with the gate and the towers (judgement.js). Only reached from the headmaster's room
  engine: {
    battle: 1, part: 1, name: 'Cronos', fig: 'engine', focus: [.5, .2], big: 1.6, girth: .9, task: Judgement, goal: 'Pare os três', attacks: ENGINE_ATTACKS, clips: { ...engineClips, cogs: engineClips.volley, grind: engineClips.slam, rain: engineClips.six }, stance: BS, style: { freq: .8, stride: .5, lean: 6 }, tune: TUNE.engine, opener: [['cogs'], ['grind', 'folds'], ['rain', 'siege']], special: 'rain', fallback: 'fold', counter: ['slam', 'folds', 'grind'], aura: [.9, .12, 1.2], glow: .1, warm: '#e8b0ff', eye: 4.0, wide: 2.2, arena: 'stadium',
    title: 'Akademia', vs: '#2c0c4a', phases: [['O estádio, sob o portão aberto', 'O Motor'], ['As rodas estão soltas', 'A Hora que Tritura'], ['Sem tempo', 'A Última Hora']], win: ['', ''], lose: ['O portão julga', ['Três coisas ao mesmo tempo: ele, o portão e as correntes. Golpeie uma haste acesa para esvaziar o portão antes que encha.', 'Cada torre que você abre para de alimentá-lo, devolve vida e o ataca sozinha.', 'Uma linha vermelha é uma roda prestes a passar: saia do lado. As engrenagens que ele atira podem ser aparadas de volta.']],
  },
  lancer: {
    battle: 1, part: 1, name: 'Lanceiro Possuído', fig: 'pupilb', attacks: LANCER_ATTACKS, clips: lanceClips, stance: LS, style: { freq: 1.45, stride: .38, lean: 10 }, tune: TUNE.lancer, opener: [[]], special: 'ram', fallback: 'thrust', aura: [.7, .1, 1.0], warm: '#e8c0ff', eye: 1.5, arena: 'akademia',
    title: 'Akademia', vs: '#3a1452', phases: [['A escola na colina', 'O pátio']], win: ['', ''], lose: ['A aula não acabou', ['A lança só alcança em linha reta: saia para o lado. Quando ela brilhar em vermelho na investida, esquive atravessando.']],
  },
  cultist: {
    battle: 1, part: 1, name: 'Encapuzado', fig: 'cultist', blade: 1, attacks: HOODED_ATTACKS, clips: nightClips, stance: NS, style: { freq: 1.2, stride: .34, lean: 6 }, tune: TUNE.cultist, opener: [[]], special: 'fang', fallback: 'strings', aura: [.1, 1.0, .5], warm: '#d8ffe8', eye: 1.75, arena: 'akademia',
    title: 'Akademia', vs: '#0c3a24', phases: [['A escola na colina', 'O pátio']], win: ['', ''], lose: ['A aula não acabou', ['A espada negra vem três vezes, a última pesada: apare. Quando for cravada no chão, saia do círculo.']],
  },
});
/** Castle Machiavelli: combat/castle.js. castle: the guards of the dungeons, claw: what they keep in the last cell */
Object.assign(BOSSES, {
  castle: {
    battle: 1, part: 1, name: 'Guarda do Castelo', fig: 'soldier', focus: [.5, .13], then: ['claw', 'muster', 'bruce', 'alkor', 'agouro'], extras: ['alice', 'alicef', 'kaiser'], legs: ['dome', 'crypt', 'gallery'], task: Ward, attacks: PIKE_ATTACKS, clips: halberdClips, stance: HS, style: { freq: 1.45, stride: .36, lean: 7 }, tune: TUNE.castle, opener: [[]], special: 'chop', fallback: 'thrust', aura: [.5, .45, .8], warm: '#e8e0ff', eye: 1.6, arena: 'dungeon',
    title: 'Castelo Machiavelli', vs: '#2a2440', phases: [['Sob o castelo, à noite', 'As Masmorras']], win: ['', ''], lose: ['O castelo fica com você', ['As alabardas alcançam longe e voltam devagar. Desvie a ponta, entre e fique colado.']],
  },
  muster: {
    battle: 1, part: 1, name: 'Soldado do Castelo', fig: 'soldier', focus: [.5, .13], task: Muster, attacks: PIKE_ATTACKS, clips: halberdClips, stance: HS, style: { freq: 1.45, stride: .36, lean: 7 }, tune: TUNE.muster, opener: [[]], special: 'chop', fallback: 'thrust', aura: [.5, .55, .9], warm: '#e8e8ff', eye: 1.6, arena: 'dome',
    title: 'Castelo Machiavelli', vs: '#1e2248', phases: [['Sob o vidro, à meia-noite', 'O Salão da Cúpula']], win: ['', ''], lose: ['O salão fica com você', ['Eles vêm pelos dois arcos abertos, nunca mais de três. Deixe os outros atrás daquele com quem você luta.']],
  },
  bruce: {
    battle: 1, name: 'Bruce', focus: [.5, .14], own: BRUCE, blade: 1, task: Duelist, attacks: BRUCE_ATTACKS, clips: bruceClips, stance: BRS, style: { freq: 1.75, stride: .42, lean: 10 }, tune: TUNE.bruce, opener: [['three', 'knives'], ['signal', 'twice']], special: 'signal', fallback: 'line', aura: [.6, .75, 1.3], warm: '#dfe8ff', eye: 1.55, arena: 'dome',
    title: 'Castelo Machiavelli', vs: '#1b2350', phases: [['A espada do príncipe', 'Bruce'], ['Dois dedos erguidos', 'O pátio responde']], win: ['Fumaça, e ninguém dentro', 'O lugar junto à porta ficou vazio.'], lose: ['Olhos frios', ['Quando a fumaça o esconder, pare e olhe: um brilho e uma nota clara mostram de onde ele vem. Apare ali.', 'Faca aparada volta para ele. No chão, saia das linhas vermelhas antes que as lanças cheguem.']],
  },
  agouro: {
    battle: 1, name: 'Príncipe Agouro', focus: [.5, .12], own: AGOURO, blade: 1, extras: ['alice', 'alicef', 'alkor', 'kaiser'], legs: ['crypt', 'gallery'], task: Omen, goal: 'Derrube a guarda de Alice', attacks: AGOURO_ATTACKS, clips: agouroClips, stance: AGS, style: { freq: 1.55, stride: .42, lean: 12 }, tune: TUNE.agouro, opener: [['wings', 'feathers'], ['storm', 'flock']], special: 'storm', fallback: 'wings', aura: [.7, .5, 1.3], warm: '#ece6ff', eye: 1.75, arena: 'crypt',
    title: 'Castelo Machiavelli', vs: '#1a1230', phases: [['Um presságio em preto e branco', 'Príncipe Agouro'], ['Ninguém às costas dele', 'Sem ela']], win: ['O presságio se cumpriu', 'Era sobre ele.'], lose: ['O fio resiste', ['Enquanto o fio existir, ele não cai. Derrube a guarda de Alice e, quando Kaiser chegar, segure o Agouro apertando quando cada anel fechar.', 'Quando ela erguer as mãos, esquive quando o anel fechar. Se ela pegar você, aperte qualquer coisa o mais rápido que puder.']],
  },
  alkor: {
    battle: 1, name: 'Alkor', focus: [.5, .14], own: ALKOR, blade: 1, task: Crypt, goal: 'Apague as quatro luzes', attacks: ALKOR_ATTACKS, clips: alkorClips, stance: ALS, style: { freq: 1.5, stride: .36, lean: 5 }, tune: TUNE.alkor, opener: [['bolts', 'stars'], ['rush', 'cuts']], special: 'drink', fallback: 'bolts', aura: [.9, .6, 1.4], warm: '#ece6ff', eye: 1.5, arena: 'crypt',
    title: 'Castelo Machiavelli', vs: '#22123a', phases: [['Um príncipe e o que ele alimenta', 'Alkor'], ['Ele para de fingir', 'A espada escondida']], win: ['O príncipe se cala', 'A caveira fechou a boca.'], lose: ['Bebeu você até o fim', ['Golpeie as quatro luzes: cada uma apagada tira um pouco da caveira, e as quatro juntas a esvaziam. Quando ela estiver cheia, corra para a parede.', 'Se o cetro cair, apare: a espada vem logo depois. Apagadas as luzes, a barra desce.']],
  },
  claw: {
    battle: 1, name: 'A Servante', focus: [.5, .2], own: TURNKEY, big: 1.15, girth: .35, task: Turnkey, goal: 'Não deixe que ela tome sua arma', attacks: TURNKEY_ATTACKS, clips: clawClips, stance: CS_, style: { freq: 1.2, stride: .44, lean: 8 }, tune: TUNE.claw, opener: [[], ['frenzy']], special: 'roar', fallback: 'pounce', aura: [1.0, .75, .15], warm: '#ffe6a0', eye: 1.9, wide: 1.4, arena: 'dungeon',
    title: 'Castelo Machiavelli', vs: '#3a3a18', phases: [['Ninguém tem a chave', 'A Servante'], ['Mãos nuas', 'Ela está com sua arma']], win: ['A última cela está vazia', 'Ela caiu de mãos vazias.'], lose: ['A última cela', ['Quando os braços dela se abrirem, saia do círculo vermelho: eles se fecham sobre a sua arma.', 'Sem arma, você ainda tem as mãos. Bata nela que ela solta.']],
  },
});
/** Battle of the Dragons: combat/trent.js */
BOSSES.trent = { name: 'Trent', ...TRENT }; BOSSES.wyrm = { name: 'O Dragão Negro', part: 1, ...WYRM }; BOSSES.fallen = { name: 'Trent', part: 1, ...KEEP }; // the second part, in the air: combat/sky.js; the last, in the ruins: combat/keep.js
/** combat/trickster.js. secret: only in Duel, and only once the whole campaign is beaten (ui/front.js) */
BOSSES.trickster = {
  secret: 1, name: 'O Trapaceiro', focus: [.55, .2], own: TRICKSTER, task: Mischief, spared: 1, then: ['shinkai', 'thomas', 'mikhail', 'omega', 'shade', 'trovao', 'guard', 'hunter', 'trent'], attacks: TRICKSTER_ATTACKS, clips: tricksterClips, stance: HSTANCES.sword, style: { freq: 2.1, stride: .42, lean: 16 }, tune: { phaseHp: [1900, 2200, 2600], gap: [[.45, .8], [.3, .6], [.18, .42]], rate: [1, 1.1, 1.2] }, opener: [[], [], []], aura: [.5, 1.3, 1.1], warm: '#d8fff4', eye: 1.6, arena: 'village',
  title: 'O Trapaceiro', vs: '#4a2386', phases: [['Adivinha quem!', 'O Trapaceiro'], ['Agora ficou bobo', 'Saco de Truques'], ['Regras são para os outros', 'Força de Desenho Animado']], win: ['Cai o pano', 'O Trapaceiro faz uma reverência e some numa nuvem de confete. Ele vai voltar. Sempre volta.'], lose: ['Pegadinha!', ['Ele troca de arma o tempo todo: leia o brilho, não o brinquedo. O dourado se apara, círculos vermelhos não.', 'Congelado? Aperte ataque sem parar para sair antes. Invertido? Confie nos pés, não nos dedões.', 'Olhe o chão: as cascas de banana ficam, e a bigorna cai onde está o círculo.']],
};
/** what is inside the Beast: combat/within.js. It is reached only from the capture, never chosen */
BOSSES.heart = {
  battle: 1, part: 1, name: 'O Coração', art: 'beast', focus: [.36, .52], figure: heartFigure, own: HEART, big: 1.6, attacks: HEART_ATTACKS, clips: {}, stance: DS, style: { freq: 1, stride: .3, lean: 2 }, tune: TUNE.within, opener: [['veins', 'lash']], special: 'pulse', fallback: 'lash', aura: [1.6, .2, .1], warm: '#ffb07a', eye: 3, arena: 'within',
  title: 'A Besta de Kansas', vs: '#3a0610', phases: [['Só morre por dentro', 'O Coração Dela']], win: ['', ''], lose: ['Ela fica com você', ['Corte as três raízes e golpeie o coração. Chicotadas douradas devolvidas cortam fundo.']],
};
/** The Hunts: combat/hunts/ */
Object.assign(BOSSES, HUNTS);
/** the open world: combat/wild/ */
Object.assign(BOSSES, WILD);
/** The Frontier: combat/frontier.js */
Object.assign(BOSSES, FRONTIER);
/** the Tournament of the Coliseum: combat/coliseum.js */
Object.assign(BOSSES, COLISEUM);
/** Gadreel: combat/gadreel.js */
Object.assign(BOSSES, GADREEL);
/** The Red Giant: combat/redgiant.js */
Object.assign(BOSSES, REDGIANT);
/** Prologue A: combat/prologoA.js */
Object.assign(BOSSES, PROLOGO_A);
/** Ato I, 1.3: combat/ato1/sol.js */
Object.assign(BOSSES, SOL);
/** Ato I, 1.5: combat/ato1/pecado.js */
Object.assign(BOSSES, PECADO);
// Ato I, 1.4: the whole chapter (ato1/vale.js)
Object.assign(BOSSES, VALE);
// Ato I, 1.2: a Cidade do Norte (ato1/norte.js)
Object.assign(BOSSES, NORTE);
// Ato II, 2.5: Whitechapel, o capítulo inteiro (ato2/whitechapel.js)
Object.assign(BOSSES, WHITECHAPEL);
// Ato II, 2.4
Object.assign(BOSSES, VANAGARD);
// Ato II, 2.1: a Vila Fantasma e a Serraria (ato2/serraria.js)
Object.assign(BOSSES, SERRARIA);

// Ato II, capítulo 2.6: o Castelo Infinito (ato2/infinito.js)
Object.assign(BOSSES, INFINITO);
// Ato II, 2.2: San Venganza (ato2/venganza.js)
Object.assign(BOSSES, VENGANZA);
// Antes dos Prólogos: o treino de Kaizer contra Orion (tutorial.js)
Object.assign(BOSSES, TUTORIAL(omegaClips, OS));
/** staggers, throws and falls are the same for every boss, but start and end in his own stance */
// Appel-Kai. Its first part has no boss: the men the marksman's master has taken out of the crowd (parade.js, squad.js) share this entry.
Object.assign(BOSSES, {
  procession: {
    battle: 1, part: 1, cold: 1, name: 'Os Possuídos', fig: 'thrall', focus: [.46, .25], legs: ['roofs', 'belfry'], then: ['duque', 'marksman', 'ilyan', 'citizen', 'citizena', 'shinkai', 'thomas', 'mikhail'], task: Parade, attacks: GUARD_ATTACKS, clips: guardClips, stance: GS, style: { freq: 1.5, stride: .38, lean: 9 }, tune: TUNE.parade, opener: [[]], special: 'slam', fallback: 'swing', aura: [.5, .2, 1.0], warm: '#ffd8b0', eye: 1.55, arena: 'kai',
    title: 'Appel-Kai', vs: '#14565c', phases: [['Appel-Kai', 'O Desfile']], win: ['', ''], lose: ['O desfile termina aqui', ['Fique no anel dourado entre o atirador e a carruagem, e apare quando ele fechar. Quem chegar andando até a carruagem para com qualquer golpe.']],
  },
  // the last part: the man himself. prop: what he is armed with, over the weapon of his model. own: he does not leave when he gives up, the task takes him from there
  marksman: {
    battle: 1, name: 'O Atirador', prop: 'rifle', then: ['ilyan'], own: { leave() { } }, task: Tower, goal: 'Liberte-o', attacks: MARKSMAN_ATTACKS, clips: marksmanClips, stance: MKS, style: { freq: 1.45, stride: .38, lean: 9 }, tune: TUNE.marksman, opener: [['shot'], ['shades', 'volley']], special: 'ricochet', fallback: 'lunge', counter: ['step', 'sweep', 'step'], aura: [.55, .15, 1.2], warm: '#d8c0ff', eye: 1.75, arena: 'belfry',
    title: 'Appel-Kai', vs: '#3a1a5a', phases: [['Sob o relógio', 'O Atirador'], ['Outra coisa olha pelos olhos dele', 'A Outra Mão']], win: ['', ''], lose: ['O relógio segue', ['Apare um tiro dourado e ele volta para o atirador. Um golpe pesado enquanto ele mira estraga o tiro.', 'Não pare quando as sombras se juntarem sob os seus pés, e fique fora das linhas quando o ar se encher de tiros.']],
  },
});
// Ato II, 2.7: Yggdrasil e o Templo de Týr (ato2/yggdrasil.js)
Object.assign(BOSSES, YGGDRASIL);
// Ato III, 3.3: o Templo dos Deuses, com o Ventarok e os dois elementais (ato3/deuses.js)
Object.assign(BOSSES, DEUSES);
Object.assign(BOSSES, CINZEIRO);
// Ato III, 3.4: a Cidade da Estrela Cadente (ato3/estrela.js)
Object.assign(BOSSES, ESTRELA);
// Ato III, capítulo 3.5: a cidade do The One (combat/ato3/regime.js)
Object.assign(BOSSES, REGIME);
// Ato III, 3.6: Os visitantes, em duas partes (ato3/visitantes.js)
Object.assign(BOSSES, VISITANTES);
// Ato II, 2.3: Salazar junto do Ômega no ritual, com o fim do capítulo (ato2/ouroboros.js)
Object.assign(BOSSES, OUROBOROS(BOSSES.ritual));
// Ato III, capítulo 3.1: o Pecado da Ira, antes do gigante preso
Object.assign(BOSSES, HADES);
// Ato III, capítulo 3.7: o Monte da Sabedoria (combat/ato3/sabedoria.js)
Object.assign(BOSSES, SABEDORIA);
// Ato III, 3.2a: Nuvem, Mikhail contra o Kenjiro em preto e branco (ato3/nuvem.js)
Object.assign(BOSSES, NUVEM);
// Ato III, 3.2b: Uma só entidade, Mikhail contra o Trovão Branco (ato3/uniao.js)
Object.assign(BOSSES, UNIAO);
// Ato III, 3.6a: O sexto maculado, Shinkai contra Marik no deserto (ato3/sexto.js)
Object.assign(BOSSES, SEXTO);
// Ato III, 3.7a: Trovão dourado, Thomas contra o Espadachim da espada vermelha (ato3/dourado.js)
Object.assign(BOSSES, DOURADO);
// Ato III, 3.8a: Hayasaka, Shinkai contra a princesa demônio na torre do olho (ato3/hayasaka.js)
Object.assign(BOSSES, HAYASAKA);
for (const k in BOSSES) { const B = BOSSES[k]; B.clips = { ...B.clips, ...reactClips(B.stance, !!B.stance.arm) }; }
