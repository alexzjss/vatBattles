// How a stage looks, by its hour and weather. Each arena already lights itself; this is what is laid over its scenery only,
// under one rule: the backdrop never competes with the blows and the powers. Fighters and energy are not touched by it.
import { TUNE } from '../combat/tuning.js';
const L = TUNE.look;
export const MOODS = {
  /** any stage without a mood of its own: its colours, a step quieter than the fight */
  padrao: { sat: .88, expo: .91, tint: [.98, .99, 1.02], bloom: .65, gloss: L.gloss, rim: L.rim, line: L.line, glow: L.glow },
  /** overcast ruin: drained and dim, no shine on anything */
  sombrio: { sat: .52, expo: .70, tint: [.94, .95, 1.03], bloom: .30, gloss: .35, rim: .8, line: 1.25, glow: .95, dust: '#6c6766' },
};
/** arena id -> mood */
const OF = { courtyard: 'sombrio' };
export const moodOf = id => MOODS[OF[id] || 'padrao'];
// Ato I, 1.2 e 1.3 (world/norte-sol/): hora e clima de cada cenário
Object.assign(MOODS, {
  /** fim de tarde encoberto nas ruas da cidade-fortaleza */
  tardeNorte: { sat: .74, expo: .86, tint: [1.02, .98, .97], bloom: .5, gloss: .7, rim: .9, line: 1.05, glow: 1, dust: '#8a7c6e' },
  /** noite de porão, só velas */
  velas: { sat: .80, expo: .98, tint: [1.05, .97, .90], bloom: .55, gloss: .6, rim: .95, line: 1.05, glow: 1 },
  /** galpão fechado sob lâmpadas */
  galpao: { sat: .72, expo: .84, tint: [1.0, .98, .97], bloom: .45, gloss: .6, rim: .95, line: 1.1, glow: 1 },
  /** dia frio de montanha: claro, mas contido para a neve não estourar */
  diaDeNeve: { sat: .72, expo: .80, tint: [.95, .98, 1.05], bloom: .35, gloss: .6, rim: .85, line: 1.15, glow: 1, dust: '#e4ecf6' },
  /** salão de pedra com luz branca de inverno */
  salaoFrio: { sat: .72, expo: .84, tint: [.97, .99, 1.04], bloom: .45, gloss: .7, rim: .95, line: 1.05, glow: 1 },
  /** a câmara verde e dourada, luz do alto */
  jade: { sat: .78, expo: .82, tint: [1.0, 1.0, .95], bloom: .45, gloss: .8, rim: .95, line: 1.05, glow: 1 },
  /** nevasca: quase sem cor */
  nevasca: { sat: .55, expo: .76, tint: [.94, .97, 1.06], bloom: .3, gloss: .4, rim: .8, line: 1.25, glow: .95, dust: '#e4ecf6' },
});
Object.assign(OF, { cidadeNorte: 'tardeNorte', barVelas: 'velas', academia: 'galpao', temploAr: 'diaDeNeve', temploTrono: 'salaoFrio', camaraJade: 'jade', campoNeve: 'nevasca' });
// Ato I, 1.4 e 1.5 (world/ato1b): a hora e o clima de cada cenário
const P = MOODS.padrao;
Object.assign(MOODS, {
  alvorada: { ...P, sat: .74, expo: .84, tint: [.99, .99, 1.02], bloom: .40, gloss: .5 },
  ocaso: { ...P, sat: .74, expo: .90, tint: [1.02, .97, .99], bloom: .40, gloss: .45 },
  luar: { ...P, sat: .62, expo: .84, tint: [.93, .97, 1.06], bloom: .42, gloss: .4, line: 1.15, dust: '#5e5c5e' },
  brasa: { ...P, sat: .80, expo: .94, tint: [1.03, .98, .95], bloom: .45 },
  nevada: { ...P, sat: .62, expo: .80, tint: [.95, .98, 1.05], bloom: .30, gloss: .4, dust: '#b4bccc' },
  alvura: { ...P, sat: .60, expo: .74, tint: [.96, .98, 1.04], bloom: .25, gloss: .4, dust: '#c2cada' },
});
Object.assign(OF, { valeAmanhecer: 'alvorada', pentagrama: 'ocaso', cemiterioFalso: 'luar', ferraria: 'brasa', forjaYae: 'brasa', bibliotecaYae: 'brasa', distritoPecado: 'nevada', mansaoYae: 'alvura', campo: 'luar' });
// Ato II, 2.2 e 2.3 (world/a2c2/): hora e clima de cada cenário
Object.assign(MOODS, {
  /** fim de tarde encoberto diante do muro */
  muroSeco: { ...P, sat: .66, expo: .82, tint: [1.02, .98, .95], bloom: .35, gloss: .45, rim: .9, line: 1.1, dust: '#8a7c62' },
  /** dia sem sol, cinza e fumaça */
  cinzas: { ...P, sat: .50, expo: .80, tint: [.99, .98, .99], bloom: .28, gloss: .35, rim: .8, line: 1.2, dust: '#9a948c' },
  /** sala de pedra com a luz das janelas */
  templo: { ...P, sat: .74, expo: .86, tint: [1.02, .98, .93], bloom: .42, gloss: .5, line: 1.1 },
  /** noite na mata, luz branca e fria */
  mataFria: { ...P, sat: .58, expo: .86, tint: [.93, .98, 1.07], bloom: .40, gloss: .4, line: 1.15 },
  /** salão quente de lampiões */
  abrigo: { ...P, sat: .80, expo: 1.02, tint: [1.04, .98, .91], bloom: .42, gloss: .55 },
});
Object.assign(OF, { sanVenganza: 'muroSeco', cemiterioVenganza: 'cinzas', temploEnigmas: 'templo', florestaGunnyrld: 'mataFria', bunker: 'abrigo' });
// Ato II, 2.1 e a viagem (world/a2c1/): C01 a C04
Object.assign(MOODS, {
  /** fim de tarde encoberto numa vila morta: quase sem cor */
  vilaMorta: { ...P, sat: .56, expo: .80, tint: [.96, .98, 1.02], bloom: .30, gloss: .4, rim: .85, line: 1.2, dust: '#77706a' },
  /** galpão fechado, a luz só pelas frestas */
  serrariaBruma: { ...P, sat: .70, expo: .98, tint: [1.01, .99, .96], bloom: .40, gloss: .5, line: 1.15 },
  /** rio sob a mata fechada */
  rioMata: { ...P, sat: .68, expo: .86, tint: [.95, 1.01, .99], bloom: .40, gloss: .55 },
  /** manhã limpa sobre as flores: cor presente, mas um passo atrás dos golpes */
  estradaClara: { ...P, sat: .80, expo: .86, tint: [1.01, .99, .96], bloom: .45, gloss: .65 },
});
Object.assign(OF, { vilaFantasma: 'vilaMorta', serraria: 'serrariaBruma', travessiaRio: 'rioMata', estradaLadrilhos: 'estradaClara' });
// Ato II, 2.6 (world/a2c4/): C13 a C15
Object.assign(MOODS, {
  /** lampiões no escuro sem fim */
  semFim: { ...P, sat: .74, expo: 1.02, tint: [1.03, .98, .95], bloom: .45, gloss: .5, line: 1.1 },
  /** noite de tempestade parada no ar */
  temporal: { ...P, sat: .60, expo: .90, tint: [.94, .97, 1.05], bloom: .40, gloss: .4, line: 1.15, dust: '#6c6a70' },
  /** chuva forte de dia: quase sem cor */
  aguaceiro: { ...P, sat: .52, expo: .80, tint: [.95, .98, 1.04], bloom: .28, gloss: .5, rim: .85, line: 1.2, dust: '#77787c' },
  /** pátio à noite, chuva e nesgas de luar */
  chuvaDeLua: { ...P, sat: .46, expo: .90, tint: [.93, .97, 1.07], bloom: .40, gloss: .55, line: 1.15, dust: '#6e7078' },
  /** corredor de hospital fechado */
  ala: { ...P, sat: .56, expo: .90, tint: [.96, 1.0, 1.02], bloom: .35, gloss: .4, line: 1.15 },
  /** o domínio: penumbra fria e o vermelho dos cristais */
  tundra: { ...P, sat: .66, expo: .94, tint: [1.0, .98, 1.02], bloom: .42, gloss: .45, line: 1.15, dust: '#8d8a9c' },
  /** cinza caindo num dia morto */
  cinzas: { ...P, sat: .42, expo: .80, tint: [1.02, .99, .98], bloom: .25, gloss: .35, rim: .85, line: 1.2, dust: '#9a9694' },
});
Object.assign(OF, { infinito: 'semFim', infinitoMansao: 'temporal', waverly: 'aguaceiro', waverlyPatio: 'chuvaDeLua', waverlyAla: 'ala', arquimedes: 'tundra', casebre: 'cinzas' });
// Ato II, 2.7 (world/a2c5/): a hora e o clima de cada cenário
Object.assign(MOODS, {
  /** sob a árvore do mundo: penumbra verde, o dourado vem do alto */
  raizes: { ...P, sat: .70, expo: .88, tint: [.99, 1.01, .97], bloom: .38, gloss: .45, dust: '#9a9478' },
  /** salão dourado, apagado para os golpes e o azul aparecerem */
  ouroVelho: { ...P, sat: .74, expo: .90, tint: [1.02, .98, .94], bloom: .40, gloss: .7 },
  /** dia encoberto sobre o abismo */
  encoberto: { ...P, sat: .62, expo: .82, tint: [.97, .99, 1.03], bloom: .30, gloss: .45, line: 1.15, dust: '#a8a49c' },
  /** oficina fechada, à luz do fogo azul */
  fogoAzul: { ...P, sat: .70, expo: .94, tint: [.99, .99, 1.02], bloom: .48, gloss: .6 },
  /** tempestade sobre o mar */
  marDeChumbo: { ...P, sat: .60, expo: .84, tint: [.95, .99, 1.04], bloom: .30, gloss: .5, line: 1.15, dust: '#8a948e' },
  /** visão: tudo lavado, como num sonho */
  sonho: { ...P, sat: .46, expo: .94, tint: [1.02, .98, 1.0], bloom: .8, gloss: .35, rim: .7, line: .8 },
});
Object.assign(OF, { raizesYggdrasil: 'raizes', salaoOmega: 'ouroVelho', temploTyr: 'encoberto', forjaSindri: 'fogoAzul', fugaJormungandr: 'marDeChumbo', visaoSvartalfheim: 'sonho' });
// Ato II, 2.4 e 2.5 (world/a2c3): a hora e o clima de cada cenário
Object.assign(MOODS, {
  /** manhã clara de vento no porto */
  manhaPorto: { ...MOODS.padrao, sat: .80, expo: .88, tint: [1.01, 1.0, .99], bloom: .40, gloss: .6, dust: '#a8a096' },
  /** tempestade em alto-mar: quase sem cor, só o vermelho das velas resiste */
  tempestadeMar: { ...MOODS.padrao, sat: .68, expo: .90, tint: [.94, .98, 1.05], bloom: .35, gloss: .7, line: 1.15, dust: '#8a98a8' },
  /** anoitecer enevoado sob a lua rosada */
  luaRosada: { ...MOODS.padrao, sat: .76, expo: .92, tint: [1.02, .96, 1.01], bloom: .45, gloss: .5, line: 1.1, dust: '#9a8a74' },
  /** meia-noite de névoa e lampiões a gás */
  nevoaGas: { ...MOODS.padrao, sat: .66, expo: 1.04, tint: [.99, .98, 1.01], bloom: .48, gloss: .55, line: 1.15, dust: '#6e6a66' },
  /** dentro de casa, lampião e velas */
  velasHarry: { ...MOODS.padrao, sat: .74, expo: 1.02, tint: [1.03, .99, .94], bloom: .5, gloss: .55, line: 1.05, dust: '#8a745c' },
});
Object.assign(OF, { vanagardPorto: 'manhaPorto', navioTempestade: 'tempestadeMar', praiaNaufragio: 'luaRosada', whitechapel: 'nevoaGas', casaHarry: 'velasHarry', poraoHarry: 'velasHarry' });
// Ato III, C01 a C04 (world/a3c1/): a hora e o clima de cada cenário
Object.assign(MOODS, {
  /** noite sem fim de cinza sob a lua vermelha */
  luaDeCinza: { ...MOODS.padrao, sat: .64, expo: .96, tint: [1.03, .97, .98], bloom: .40, gloss: .4, line: 1.15, dust: '#8d8580' },
  /** entardecer acima das nuvens */
  acimaDasNuvens: { ...MOODS.padrao, sat: .76, expo: .96, tint: [1.02, .98, .97], bloom: .45, gloss: .55 },
});
Object.assign(MOODS, {
  /** fundo de caverna: azul frio, a cor vem dos cristais */
  cavernaFria: { ...MOODS.padrao, sat: .72, expo: 1.0, tint: [.96, .98, 1.05], bloom: .42, gloss: .5, line: 1.15, dust: '#66708a' },
  /** crepúsculo num salão aberto no alto do mundo */
  crepusculoAlto: { ...MOODS.padrao, sat: .72, expo: .90, tint: [1.02, .98, .96], bloom: .42, gloss: .5, line: 1.1, dust: '#948c80' },
});
Object.assign(OF, { cinzeiroArautos: 'luaDeCinza', navioVoador: 'acimaDasNuvens', cavernaMemorias: 'cavernaFria', temploDeuses: 'crepusculoAlto' });
// Ato III, C05 a C08 (world/a3c2/)
Object.assign(MOODS, {
  /** salão fechado do templo, à luz dos braseiros */
  roletaTemplo: { ...P, sat: .78, expo: .94, tint: [1.02, .98, .95], bloom: .45, gloss: .55, line: 1.1, dust: '#8a8276' },
});
Object.assign(MOODS, {
  /** sete andares abaixo: úmido, quase sem cor, uma lâmpada quente */
  subsolo: { ...P, sat: .60, expo: .98, tint: [.98, .99, 1.01], bloom: .45, gloss: .65, line: 1.15, dust: '#6e6c66' },
});
Object.assign(MOODS, {
  /** caverna de gelo: azul frio, contida para o branco não estourar */
  geloFundo: { ...P, sat: .60, expo: .76, tint: [.95, .99, 1.05], bloom: .35, gloss: .8, rim: .85, line: 1.15, dust: '#b8c8d8' },
});
Object.assign(MOODS, {
  /** noite de chuva sobre a cidade do regime: quase sem cor */
  sinoNaChuva: { ...P, sat: .52, expo: .92, tint: [.95, .98, 1.05], bloom: .38, gloss: .6, rim: .9, line: 1.2, dust: '#6a6c74' },
});
Object.assign(OF, { salaRoleta: 'roletaTemplo', celaSetimo: 'subsolo', prisaoGelo: 'geloFundo', torreSino: 'sinoNaChuva', torreSinoAlto: 'sinoNaChuva' });
// Ato III, C13 a C16 (world/a3c4/)
Object.assign(MOODS, {
  /** tarde fechada de frio extremo: quase sem cor */
  cabanaFria: { ...MOODS.padrao, sat: .56, expo: .80, tint: [.95, .98, 1.06], bloom: .30, gloss: .45, rim: .85, line: 1.2, dust: '#e4ecf6' },
  /** dentro da cabana: o fogo quente contra o azul da janela */
  lareira: { ...MOODS.padrao, sat: .70, expo: 1.08, tint: [1.02, .98, .96], bloom: .48, gloss: .55, line: 1.12, dust: '#8a7860' },
  /** lua cheia sobre o rio e a neve */
  luaNoRio: { ...MOODS.padrao, sat: .62, expo: .94, tint: [.96, .98, 1.05], bloom: .42, gloss: .65, line: 1.15, dust: '#dce6f6' },
  /** entardecer rosado no alto do monte, contido para a neve não estourar */
  cumeRosado: { ...MOODS.padrao, sat: .68, expo: .78, tint: [1.01, .97, 1.02], bloom: .38, gloss: .55, rim: .9, line: 1.15, dust: '#d0c8dc' },
  /** antes do amanhecer no lago */
  lagoCedo: { ...MOODS.padrao, sat: .62, expo: .83, tint: [.99, .98, 1.02], bloom: .40, gloss: .65, line: 1.15, dust: '#c8d0dc' },
  /** caverna sombria: quase sem cor, só a luz do centro */
  cavernaSombria: { ...MOODS.padrao, sat: .58, expo: 1.02, tint: [.97, .99, 1.04], bloom: .45, gloss: .5, line: 1.2, dust: '#6a7080' },
  /** meia-noite de névoa no cemitério: quase sem cor, só as velas quentes */
  nevoaCova: { ...MOODS.padrao, sat: .52, expo: .98, tint: [.96, .98, 1.05], bloom: .45, gloss: .5, line: 1.15, dust: '#7a808c' },
});
Object.assign(OF, { cemiterioVelas: 'nevoaCova', cabanaNeve: 'cabanaFria', cabanaDentro: 'lareira', rioGelado: 'luaNoRio', crateraMeteoro: 'cumeRosado', lagoSentinela: 'lagoCedo', cavernaNucleo: 'cavernaSombria' });
// Ato III, C09 a C12 (world/a3c3/)
Object.assign(MOODS, {
  /** tempestade verde-escura sobre o mar aberto */
  marDoMonstro: { ...P, sat: .66, expo: .94, tint: [.93, 1.02, .99], bloom: .38, gloss: .7, rim: .9, line: 1.15, dust: '#6a8288' },
  /** manhã branca de névoa e primeira neve */
  neveNoPoco: { ...P, sat: .42, expo: .80, tint: [.96, .99, 1.04], bloom: .30, gloss: .4, rim: .8, line: 1.2, dust: '#c6ced6' },
  /** noite assombrada, a lua vermelha; o vermelho fica contido para o fogo dos golpes aparecer */
  luaDeSangue: { ...P, sat: .74, expo: .88, tint: [1.03, .96, .96], bloom: .35, gloss: .4, line: 1.2, dust: '#4a2a2c' },
  /** véspera de Natal: salão de madeira à luz de lanternas, a noite azul lá fora */
  tatameNatal: { ...P, sat: .76, expo: 1.0, tint: [1.02, .99, .96], bloom: .45, gloss: .5, line: 1.1, dust: '#8a7a62' },
  /** anoitecer na neve, janelas quentes */
  natalNoPatio: { ...P, sat: .66, expo: .72, tint: [.96, .98, 1.05], bloom: .42, gloss: .6, rim: .9, line: 1.15, dust: '#c6d0e0' },
  /** casa velha à noite: velas e o luar frio das janelas */
  casaFuneraria: { ...P, sat: .68, expo: 1.14, tint: [1.02, .98, .97], bloom: .48, gloss: .5, line: 1.12, dust: '#6e625a' },
  /** o andar aceso */
  andarDasVelas: { ...P, sat: .74, expo: 1.02, tint: [1.04, .99, .93], bloom: .50, gloss: .55, line: 1.08, dust: '#8a745c' },
});
Object.assign(OF, { marMonstro: 'marDoMonstro', pocoAssombrado: 'neveNoPoco', florestaObscura: 'luaDeSangue', dojoTatame: 'tatameNatal', dojoPatio: 'natalNoPatio', funerariaSalao: 'casaFuneraria', funerariaAndar: 'andarDasVelas' });
// Ato III, C17 a C20 (world/a3c5/): a hora e o clima de cada cenário
Object.assign(MOODS, {
  /** gruta sem dia: pedra azulada contra o fogo dos tronos */
  tronosEmChamas: { ...P, sat: .68, expo: .96, tint: [1.0, .98, 1.02], bloom: .45, gloss: .55, line: 1.15, dust: '#8a8c98' },
});
Object.assign(MOODS, {
  /** noite fechada sobre o lago: quase sem cor, só o azul do olho */
  noiteDoOlho: { ...P, sat: .70, expo: .88, tint: [.96, .99, 1.04], bloom: .50, gloss: .6, rim: .95, line: 1.2, dust: '#8a94a4' },
});
Object.assign(MOODS, {
  /** salão baixo à luz de velas */
  velasDoSalao: { ...P, sat: .74, expo: 1.14, tint: [1.03, .99, .94], bloom: .48, gloss: .55, line: 1.1, dust: '#9a8268' },
});
Object.assign(OF, { salaoTronos: 'tronosEmChamas', torreOlho: 'noiteDoOlho', restaurante: 'velasDoSalao' });
Object.assign(MOODS, {
  /** a rua do regime, da noite ao amanhecer */
  ruaDoRegime: { ...P, sat: .66, expo: .98, tint: [1.0, .99, 1.01], bloom: .45, gloss: .6, line: 1.15, dust: '#8a8078' },
});
Object.assign(OF, { ruaRestaurante: 'ruaDoRegime' });
Object.assign(MOODS, {
  /** o nada branco: cenário sem cor nenhuma (os lutadores guardam a deles) e sem clarão */
  semCor: { ...P, sat: 0, expo: .94, tint: [1, 1, 1], bloom: .12, gloss: .4, rim: .5, line: 1.25, dust: '#c8cacc' },
});
Object.assign(OF, { espacoBranco: 'semCor' });
Object.assign(MOODS, {
  /** o escuro esverdeado de dentro da cabeça */
  prisaoDaMente: { ...P, sat: .62, expo: 1.3, tint: [.99, 1.02, .95], bloom: .40, gloss: .5, line: 1.2, dust: '#6a7058' },
});
Object.assign(OF, { prisaoMental: 'prisaoDaMente' });
Object.assign(MOODS, {
  /** fim de tarde no deserto, sem estourar a areia */
  tardeDoCaixao: { ...P, sat: .64, expo: .88, tint: [1.02, .99, .96], bloom: .40, gloss: .45, line: 1.1, dust: '#c8a070' },
});
Object.assign(OF, { desertoCaixao: 'tardeDoCaixao' });
