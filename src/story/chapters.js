// The story, in the order it happens: the only list of chapters (docs/HISTORIA.md). Ids are what is saved in the browser: never rename one.
// foe: key of BOSSES. from: where the battle is taken up, when not at its start: a leg for Game.shift() ({ boss, arena }) or one case of The Hunts ({ hunt: key of ROUTES }).
// abre: 'wild' opens the open world instead. With neither foe nor abre the chapter is announced but not written yet. local: atlas code(s) where it happens.
export const ATOS = [
  { id: 0, nome: 'Prólogos' }, { id: 1, nome: 'O Esquadrão de Caçadores' }, { id: 2, nome: 'Os Marcados e os Selos' }, { id: 3, nome: 'A Estrela Cadente e o Regime' },
  { id: 4, nome: 'Vento, Purgatório e Dragões' }, { id: 5, nome: 'Kansas e Oz' }, { id: 6, nome: 'A Besta e o Castelo Maquiavel' }, { id: 7, nome: 'A Akademia' },
  { id: 8, nome: 'Caçadas na América' }, { id: 9, nome: 'Torneio e Natureza' },
];
const hunt = (cod, id, key, nome, texto, local) => ({ id, ato: 8, cod, nome, texto, foe: 'hunts', from: { hunt: key }, art: 'campaign/hunts.webp', local });
export const CAPITULOS = [
  // before the Prologues: the tutorial. `tutorial` keeps it out of what the end of the story asks for
  { id: 'tutorial', ato: 0, cod: '0', nome: 'Treino ao luar', texto: 'Antes de tudo: num campo de flores brancas, Kaizer e Orion cruzam as lâminas.', foe: 'orion', heroes: ['kaizerluz'], tutorial: 1 },
  { id: 'pro-shinkai', ato: 0, cod: 'A', nome: 'A floresta sob a cúpula', texto: 'Shinkai ouve o Sino de Sete Além numa cidade no fundo do mar.', foe: 'nightslasher', heroes: ['shinkai'], art: 'campaign/prologo.webp', local: 'N-27' },
  { id: 'pro-mikhail', ato: 0, cod: 'B', nome: 'A cidade sem cor', texto: 'O sino leva Mikhail de Saint Mundus para a floresta.', local: 'N-23' },
  { id: 'pro-thomas', ato: 0, cod: 'C', nome: 'O descendente', texto: 'Na cidade subterrânea de Battoran, o elevador despenca com o sino.', local: 'N-24' },

  { id: 'door', ato: 1, cod: '1.1', nome: 'O Bunker', texto: 'A porta do bunker ficou aberta. Segurem o bunker.', foe: 'omega', local: 'N-35' },
  { id: 'norte', ato: 1, cod: '1.2', nome: 'Cidade do Norte', texto: 'Quatro gangues de cores e um bar com uma academia escondida.', foe: 'norte', local: 'N-28' },
  { id: 'sol', ato: 1, cod: '1.3', nome: 'Castelo do Sol Primordial', texto: 'No topo do castelo, um mestre de cabelos brancos.', foe: 'sol', art: 'campaign/sol.webp', local: 'N-25' },
  { id: 'vale', ato: 1, cod: '1.4', nome: 'Vale do Amanhecer', texto: 'Um cemitério falso e uma noite para atravessar até a meia-noite.', foe: 'vale', art: 'campaign/vale.webp', local: 'N-26' },
  { id: 'pecado', ato: 1, cod: '1.5', nome: 'Distrito do Pecado', texto: 'Uma cidade cheia de Onis recém-nascidos e uma mansão na neve.', foe: 'pecado', heroes: ['thomas', 'shinkai'], local: 'N-29' },

  { id: 'serraria', ato: 2, cod: '2.1', nome: 'Vila Fantasma e Serraria', texto: 'Uma vila abandonada e uma serraria parada.', foe: 'serraria', art: 'fighters/renegado/splash.webp', local: 'N-30' },
  { id: 'venganza', ato: 2, cod: '2.2', nome: 'San Venganza', texto: 'Uma cidade murada, um templo de enigmas e um contrato de seis milhões de almas.', foe: 'venganza', local: 'N-32' },
  { id: 'ouroboros', ato: 2, cod: '2.3', nome: 'O Ritual de Ouroboros', texto: 'Uma torre à deriva no céu da noite, e o Ômega chama alguma coisa.', foe: 'ritual', art: 'campaign/ouroboros.webp', local: 'N-35' },
  { id: 'vanagard', ato: 2, cod: '2.4', nome: 'Vanagard', texto: 'Uma pista do livro de Salazar leva a Midgard.', foe: 'garras' },
  { id: 'whitechapel', ato: 2, cod: '2.5', nome: 'Whitechapel', texto: 'Becos, névoa e um assassino chamado Jack.', foe: 'jack', local: ['T-01', 'T-02'] },
  { id: 'infinito', ato: 2, cod: '2.6', nome: 'Castelo Infinito', texto: 'O reino dos Onis e um sanatório abandonado.', foe: 'infinito', local: ['T-03', 'T-04'] },
  { id: 'yggdrasil', ato: 2, cod: '2.7', nome: 'Yggdrasil e o Templo de Týr', texto: 'As raízes da árvore do mundo como estradas.', foe: 'yggdrasil' },
  { id: 'babel', ato: 2, cod: '2.8', nome: 'Torre de Babel', texto: 'O Trovão Branco espera no alto da Torre de Babel.', foe: 'trovao' },

  { id: 'hades', ato: 3, cod: '3.1', nome: 'O Rio Styx', texto: 'Um gigante preso por quatro correntes à beira do rio.', foe: 'ira', art: 'fighters/guardian/splash.webp' },
  { id: 'cinzeiro', ato: 3, cod: '3.2', nome: 'Cinzeiro dos Arautos', texto: 'Um campo de cinzas e um navio pirata que voa.', foe: 'cinzeiro', heroes: ['thomas'] },
  { id: 'nuvem', ato: 3, cod: '3.2a', nome: 'Nuvem', texto: 'Num espaço sem cor, Mikhail enfrenta um Kenjiro em preto e branco.', foe: 'kenjiropb', heroes: ['mikhail'], local: 'N-06' },
  { id: 'uniao', ato: 3, cod: '3.2b', nome: 'Uma só entidade', texto: 'No cinzeiro, o Trovão Branco que se separou de Mikhail faz a mesma proposta.', foe: 'uniao', heroes: ['mikhail'], local: 'N-16' },
  { id: 'deuses', ato: 3, cod: '3.3', nome: 'Templo dos Deuses', texto: 'Seis estátuas de dragão e uma roleta de cores.', foe: 'deuses' },
  { id: 'estrela', ato: 3, cod: '3.4', nome: 'Cidade da Estrela Cadente', texto: 'Seis torres sob um céu rachado, as Garras de Hades e Cronos à espera.', foe: 'estrela' },
  { id: 'regime', ato: 3, cod: '3.5', nome: 'A cidade do The One', texto: 'Na Nação da Água, a polícia confisca as espadas.', foe: 'regime', heroes: ['mikhail'], local: ['A-04', 'A-05'] },
  { id: 'visitantes', ato: 3, cod: '3.6', nome: 'Os visitantes e a floresta Obscura', texto: 'Velhos aliados chegam na virada do ano, e o mar se levanta.', foe: 'visitantes', local: ['A-07', 'A-10', 'A-11'] },
  { id: 'visitantes2', ato: 3, cod: '3.6 II', nome: 'A funerária da Freya', texto: 'Caixões, um túmulo errado e alguém que ninguém consegue tocar.', foe: 'visitantes2', heroes: ['mikhail', 'thomas'], local: ['A-08', 'A-09'] },
  { id: 'sexto', ato: 3, cod: '3.6a', nome: 'O sexto maculado', texto: 'Enterrado no deserto, Shinkai acorda e encontra Marik.', foe: 'sexto', heroes: ['shinkai'], local: 'T-07' },
  { id: 'sabedoria', ato: 3, cod: '3.7', nome: 'Monte da Sabedoria', texto: 'Frio extremo, onde a Aura e os selos falham.', foe: 'sabedoria', heroes: ['mikhail', 'thomas'], art: 'fighters/lobomonte/splash.webp', local: ['A-12', 'A-13'] },
  { id: 'dourado', ato: 3, cod: '3.7a', nome: 'Trovão dourado', texto: 'Na cratera do meteoro, Thomas enfrenta a espada vermelha.', foe: 'dourado', heroes: ['thomas'], local: 'A-12' },
  { id: 'one', ato: 3, cod: '3.8', nome: 'The One', texto: 'Uma cidade sob um só dono e o herói de capa azul que o guarda.', foe: 'square', art: 'campaign/one.webp', local: 'A-04' },
  { id: 'hayasaka', ato: 3, cod: '3.8a', nome: 'Hayasaka', texto: 'Uma voz mostra um futuro, e a antiga noiva de Shinkai espera na torre do olho.', foe: 'hayasaka', heroes: ['shinkai'], local: 'A-04' },

  { id: 'alameda', ato: 4, cod: '4.1', nome: 'Continente do Vento', texto: 'Na Alameda dos Condenados, só se entra morto e só se sai vivo.', local: 'V-N18' },
  { id: 'loucura', ato: 4, cod: '4.2', nome: 'A Grande Loucura', texto: 'Um olho no céu e uma ilha de gelo com dois sóis.' },
  { id: 'purgatorio', ato: 4, cod: '4.3', nome: 'O Pântano do Purgatório', texto: 'A sala de espera do inferno.' },
  { id: 'narkaria', ato: 4, cod: '4.4', nome: 'Besta Gélida e Narkária', texto: 'O norte gelado e uma cidade perdida.', local: 'V-N16' },
  { id: 'montanha', ato: 4, cod: '4.5', nome: 'Montanha Nevada', texto: 'Cada um é testado sozinho.' },
  { id: 'relogio', ato: 4, cod: '4.6', nome: 'Torre do Relógio', texto: 'O relógio parou em 00:12.', local: 'V-N15' },
  { id: 'dragons', ato: 4, cod: '4.7', nome: 'A Batalha dos Dragões', texto: 'Neve, ruínas e dois dragões acima da cidade.', foe: 'trent', art: 'campaign/dragons.webp' },
  { id: 'biblioteca', ato: 4, cod: '4.8', nome: 'A Biblioteca e a Igreja de São Miguel', texto: 'Uma biblioteca-labirinto e uma casa em chamas.', local: 'V-K01' },

  { id: 'kansas', ato: 5, cod: '5.1', nome: 'A Casa de Kansas', texto: 'Três andares, janelas cobertas e sal no chão.', foe: 'kansas', art: 'campaign/azazel.webp', local: 'V-K05' },
  { id: 'aurakin', ato: 5, cod: '5.2', nome: 'Treinamento Aurakin', texto: 'As Cinco Nobres Vontades.', local: 'V-K17' },
  { id: 'oz', ato: 5, cod: '5.3', nome: 'Oz', texto: 'Uma estrada de tijolos amarelos e um desejo para cada um.' },
  { id: 'linha', ato: 5, cod: '5.4', nome: 'A linha alterada', texto: 'O mesmo mundo, onde ninguém mais fala em demônios.', local: 'V-K07' },
  { id: 'mina-prata', ato: 5, cod: '5.5', nome: 'A Mina de Prata', texto: 'Uma mina abandonada, uma forja e a Torre do Corvo.', local: ['V-Y07', 'V-Y08'] },
  { id: 'infancia', ato: 5, cod: '5.6', nome: '1909: a infância', texto: 'O trio volta a ser criança, ao lado de Vergil.', local: 'V-K18' },

  { id: 'prison', ato: 6, cod: '6.1', nome: 'A Prisão Subterrânea', texto: 'Sete voltas abaixo, sob um antigo templo.', foe: 'prison', art: 'campaign/prison.webp', local: 'V-Y10' },
  { id: 'beast', ato: 6, cod: '6.2', nome: 'A Besta de Kansas', texto: 'Ela se alimenta de sofrimento, e o porto está cheio de gente.', foe: 'beast', art: 'campaign/beast.webp', pos: '35% 75%', local: 'V-K02' },
  { id: 'encriptorium', ato: 6, cod: '6.3', nome: 'Kian e o Encriptorium', texto: 'Um arquivo de segredos numa cidade coberta de névoa.' },
  { id: 'castle', ato: 6, cod: '6.4', nome: 'Castelo Maquiavel', texto: 'Um príncipe, uma cripta e uma caveira gigante.', foe: 'castle', art: 'campaign/castle.webp', local: 'V-K01' },
  { id: 'eclipse', ato: 6, cod: '6.5', nome: 'A visão dos três anos', texto: 'Segurem o acampamento até o sol apagar.', foe: 'eclipse', heroes: ['mikhail', 'thomas'], art: 'campaign/eclipse.webp' },
  { id: 'coma', ato: 6, cod: '6.6', nome: 'O coma e a luz', texto: 'Uma criança sem nome numa igreja e uma estrela caindo.', local: ['V-N08', 'V-N12', 'V-N14'] },

  { id: 'trem', ato: 7, cod: '7.1', nome: 'O porto e o trem', texto: 'A caminho da Akademia, na Nação do Metal.', local: ['M-01', 'M-02'] },
  { id: 'aluno', ato: 7, cod: '7.2', nome: 'Vida de aluno', texto: 'Quatro casas, clubes e dois anos de matéria para compensar.', local: 'M-04' },
  { id: 'hour', ato: 7, cod: '7.3', nome: 'Infiltração, Azazel e Cronos', texto: 'A escola na colina foi tomada, e o tempo está acabando.', foe: 'akademia', art: 'campaign/akademia.webp', local: 'M-04' },
  { id: 'appelkai', ato: 7, cod: '7.4', nome: 'Reconstrução e Appel-Kai', texto: 'Um desfile, um telhado e um único tiro.', foe: 'procession', art: 'campaign/appelkai.webp', local: 'M-16' },

  hunt('8.1', 'hudson', 'hudson', 'Nova York', 'Uma floresta calada e um rio cheio de peixes mortos.', 'V-E01'),
  hunt('8.2', 'mine', 'mine', 'Mina de Hemlock', 'Uma tempestade que gira sobre si mesma.', 'V-E02'),
  hunt('8.3', 'swamp', 'swamp', 'Pântano do Frogman', 'Casas sobre palafitas e gente sumindo da cama.', 'V-E03'),
  hunt('8.4', 'piasa', 'piasa', 'Piasa', 'O que está pintado na rocha há muito tempo.', 'V-E04'),
  hunt('8.5', 'snow', 'snow', 'Wendigo Primordial', 'Neve num mês sem neve.', 'V-E05'),
  hunt('8.6', 'storm', 'storm', 'O Thunderbird corrompido', 'Uma ave escura de olhos vermelhos derruba as torres.', 'V-E06'),
  { id: 'frontier', ato: 8, cod: '8.7', nome: 'A Fronteira', texto: 'Rhadamanthus guarda a ponte. Sirius guarda o castelo.', foe: 'rhadamanthus', art: 'campaign/frontier.webp', local: 'V-F' },

  { id: 'parker', ato: 9, cod: '9.1', nome: 'Funerária Novgrad', texto: 'Um enterro sob uma árvore solitária.', local: 'A-08' },
  { id: 'cell', ato: 9, cod: '9.2', nome: 'A Besta da cela', texto: 'Alguma coisa chora embaixo do alçapão.', foe: 'cell' },
  { id: 'gadreel', ato: 9, cod: '9.3', nome: 'A floresta de Gadreel', texto: 'Um anjo caído numa floresta de sangue.', foe: 'gadreel', art: 'campaign/gadreel.webp' },
  { id: 'yamaji', ato: 9, cod: '9.4', nome: 'Treino no Coliseu Velho', texto: 'Cinco dias para recuperar o fragmento roubado.', local: 'A-15' },
  { id: 'coliseum', ato: 9, cod: '9.5', nome: 'Torneio do Coliseu', texto: 'Cinco arenas, um contra um. Só as mãos.', foe: 'colray', art: 'campaign/coliseum.webp', local: 'A-14' },
  { id: 'giant', ato: 9, cod: '9.6', nome: 'O Gigante Vermelho', texto: 'Um mundo vermelho e uma armadura sem ponto fraco.', foe: 'redgiant' },
  { id: 'shadow', ato: 9, cod: '9.7', nome: 'O Inimigo Sombrio', texto: 'Mamon, Azrael e quem está por trás deles.', foe: 'mamonfury' },
  { id: 'doenca', ato: 9, cod: '9.8', nome: 'A Doença e a proposta de Azazel', texto: 'Thomas carrega a Doença, e Azazel tem uma oferta.', local: 'V-E09' },
  { id: 'natureza', ato: 9, cod: '9.9', nome: 'Costa da Natureza', texto: 'A terra natal de Thomas, do litoral até a Forja.', abre: 'wild', local: Array.from({ length: 20 }, (_, i) => 'N-' + String(i + 1).padStart(2, '0')) },

];
