// The short scenes before and after each chapter of the story. A line with no `quem` is narration; `quem` is a fighter id (fighters/) or a loose name without a portrait. Every line states only what the story has already established.
/** com: who is on stage from this line on, 'left | right' (see scene.js); onde: another arena */
const n = (texto, com, onde) => ({ texto, com, onde });
const f = (quem, texto, com, onde) => ({ quem, texto, com, onde });

export const CENAS = {
  // before the Prologues: the training in the white field
  tutorial: {
    antes: [
      n('Noite de lua cheia. O vento deita o capim branco para o mesmo lado.', 'kaizerluz | orion'),
      f('orion', 'Você veio. Achei que fosse deixar para amanhã.', 'kaizerluz | orion'),
      f('kaizerluz', 'Amanhã você teria outra desculpa para perder.', 'kaizerluz | orion'),
      f('orion', 'Então saque. Devagar, desde o primeiro corte.', 'kaizerluz | orion'),
    ],
  },
  // Prólogo A: the opening (the star and the bell) is played by the chapter itself (prologoStar.js), so there is no `antes`
  'pro-shinkai': {
    depois: [
      n('O vulto de manto vermelho some tão depressa quanto veio. Ficam Musashi Museigen, sem memória, e uma katana igual à de Shinkai.', 'shinkai | redcloak musashi'),
      n('O Yaksha das Chamas, guardião do abismo flamejante, explica o que era a criatura, entrega um mapa e uma senha e se lança na ravina.', 'shinkai | kaizer'),
      n('Lilian, a Yaksha das Borboletas, aparece com chá e portais. Depois, os corvos passam a guiar e a marcar os garotos.', 'shinkai | lilian'),
      n('Na cozinha de Caim há gás, luta e uma explosão. Então o filhote de dragão acorda, rompe a cúpula e voa para o sudeste.', 'shinkai | caim ekklai'),
      f('shinkai', 'O Ekklai não volta. Mas a gente vai atrás desse dragão.', 'shinkai |'),
    ],
  },
  door: {
    antes: [
      n('O Sino de Sete Além badala só para jovens de certa idade. Mikhail, Shinkai e Thomas ouviram.', 'shinkai thomas mikhail |'),
      n('Os Onis agora atacam em padrão: cercam em triângulo, roubam algo precioso e somem.'),
      n('Para detê-los, os Yakshas reviveram o Esquadrão de Caçadores. O trio treina num bunker subterrâneo.'),
      n('Treino encerrado, armas na mão. Mas alguém deixou a porta aberta.', 'shinkai thomas mikhail |'),
      f('thomas', 'Quem foi o último a passar por ali?'),
    ],
    depois: [
      n('O Ômega recua, mas os Onis continuam à solta.', 'shinkai thomas mikhail | omega'),
      f('shinkai', 'Se aquilo entrou aqui, nenhum lugar é seguro.', 'shinkai thomas mikhail |'),
      f('mikhail', 'Então a gente não fica esperando.'),
      n('Montados nos dragões de fogo e de gelo, os caçadores partem para uma cidade a nordeste.'),
    ],
  },
  norte: {
    antes: [
      n('Com o bunker para trás, o esquadrão monta nos dragões e voa para uma cidade a nordeste.', 'shinkai thomas mikhail |'),
      n('Lá embaixo, quatro gangues de cores brigam pelas ruas.', 'shinkai thomas mikhail | gangred gangblue ganggreen'),
      n('O abrigo fica atrás de uma porta preta de ferro, que só se abre com a senha: sete batidas, depois duas.', 'shinkai thomas mikhail |'),
      f('mikhail', 'Sem matar ninguém. Eles são gente.'),
    ],
    depois: [
      n('No Templo do Ar, os caçadores ficam diante da Rainha Yamanaka e de Seraphine.', 'shinkai thomas mikhail | yamanaka seraphine'),
      n('Lá fora, a guerra entre duas nações tem hora marcada: 76 horas.', 'shinkai thomas mikhail |'),
      n('O próximo caminho leva ao Castelo do Sol Primordial.'),
    ],
  },
  // 1.3 Castelo do Sol Primordial. `aula` é dita dentro da Câmara de Jade (combat/ato1/sol.js): plano é a câmera, faz é o que acontece em cena
  sol: {
    antes: [
      n('Da Cidade do Norte, Azrael e Newt levaram o grupo ao Templo do Ar, diante da Rainha Yamanaka e de Seraphine, a Yaksha do Gelo.', 'shinkai thomas mikhail | azrael newt'),
      n('Dali, o caminho sobe até o Castelo do Sol Primordial.', 'shinkai thomas mikhail |'),
      n('No alto, na Câmara de Jade, um homem de cabelos brancos, manto azul e rapier espera por eles.', 'shinkai thomas mikhail | alfa'),
    ],
    aula: [
      { quem: 'alfa', plano: 'mestre', texto: 'Sou o Alfa e o Ômega, o último Mestre da Lua. Este corpo já foi tomado por um demônio.' },
      { quem: 'alfa', plano: 'alunos', texto: 'Primeira lição. A Aura é a energia branca: tudo flui dela. Há também a energia negra.' },
      { quem: 'alfa', plano: 'mestre', texto: 'A alquimia transmuta, mas a troca é sempre equivalente. Nada sai de graça.' },
      { quem: 'alfa', plano: 'alunos', texto: 'Quem força a Aura além do que aguenta entra em sobrecarga.' },
      { quem: 'alfa', plano: 'mestre', texto: 'E a Pedra Filosofal só se faz com sacrifício humano.' },
      { quem: 'alfa', plano: 'livro', texto: 'Este livro é O Poder Dourado. Fala de um ser de armadura dourada e rubi que caiu num lago.' },
      { quem: 'alfa', plano: 'amuletos', faz: 'amuletos', texto: 'Tomem: amuletos de experiência.' },
      { quem: 'alfa', plano: 'mestre', texto: 'Há um sexto sentido, o Nirvana. Aprendam a ouvi-lo.' },
      { quem: 'alfa', plano: 'teseu', faz: 'some', texto: 'E a Arte de Teseu: estar ali… e já estar aqui.' },
      { quem: 'alfa', plano: 'lenda', faz: 'volta', texto: 'Agora, os Yakshas. O primeiro foi o Dobrador de Sangue.' },
      { quem: 'alfa', plano: 'mestre', texto: 'Aos dezesseis anos, Kaizer criou a primeira Shizenjutsu. O irmão dele, Bakura, virou o demônio Mazoru.' },
      { quem: 'alfa', plano: 'lenda', texto: 'E o Conquistador do Sol matou os treze demônios daquela geração.' },
      { quem: 'alfa', plano: 'descida', texto: 'Chega de sala de aula. A planície nevada espera vocês.' },
    ],
    depois: [
      n('O Elemental de Neve tinha vinte e cinco metros e ainda era um filhote.', 'shinkai thomas mikhail |'),
      n('Na planície, o lobo de neve Fubuki adotou Mikhail.', 'mikhail thomas shinkai |'),
      f('mikhail', 'Então você vem com a gente.'),
      n('Pouco depois, um sinal falso atrai o grupo ao Vale do Amanhecer.'),
    ],
  },
  // 1.4: o que se passa no meio (o lobo, o pentagrama, a ferraria) é em cena, na própria luta (combat/ato1/vale.js)
  vale: {
    antes: [
      n('Um sinal falso atrai o grupo ao Vale do Amanhecer.', 'shinkai thomas mikhail |'),
      n('Foi ali que o Yaksha do Sol cresceu, e ali os demônios não entram.'),
      f('shinkai', 'Se não entra demônio, quem foi que mandou o sinal?', 'shinkai thomas mikhail |'),
    ],
    depois: [
      n('O grupo atravessa a noite dos Cento e Um Mistérios.', 'shinkai thomas mikhail |'),
      n('Akira leva todos ao Distrito do Pecado.', 'shinkai thomas mikhail | akira'),
    ],
  },
  // Ato I, 1.5
  pecado: {
    antes: [
      n('Akira leva o grupo até o Distrito do Pecado.', 'thomas shinkai | akira'),
      n('Um descendente de Salazar, o Antigo, fez um ritual, e o povo invocou a besta da morte, Fukutha.', 'thomas shinkai | oni'),
      n('A cidade encheu de Onis recém-nascidos.'),
      f('thomas', 'Então é por aqui que a gente começa. Abram caminho.'),
    ],
    depois: [
      n('Na forja, o Trovão Branco solta Mikhail. A Lança da Criação agora é de Thomas.', 'thomas shinkai mikhail | trovao'),
      f('shinkai', 'Mikhail está de volta. Agora, o Kenny.', 'shinkai thomas mikhail |'),
      n('O rastro de Kenny leva o grupo até uma estátua que abre com "abre-te sésamo".', 'shinkai thomas mikhail |'),
    ],
  },
  // 2.1: a viagem a San Venganza é a cena de depois (decisão do Ato II)
  serraria: {
    antes: [
      n('O rastro de Kenny leva o grupo até uma estátua. Ela se abre com um "abre-te sésamo".', 'shinkai thomas mikhail | akashi kamui'),
      n('Do outro lado há uma vila abandonada: casas sem telhado, um poço seco e neblina baixa.'),
      f('shinkai', 'Vila vazia e porta rangendo. Não gostei.'),
      n('No fim da rua há uma serraria parada. Antes dela, os mortos estão de pé.', 'shinkai thomas mikhail | morto mortoa mortob'),
      f('mikhail', 'Juntos. Ninguém se afasta.', 'shinkai thomas mikhail | akashi kamui'),
    ],
    depois: [
      n('O Renegado das Sombras se desfaz, e a serraria fica quieta.', 'shinkai thomas mikhail |', 'serraria'),
      n('Lá fora, Akashi Kodama e Kamui ainda seguram a rua.', 'akashi kamui |', 'vilaFantasma'),
      n('Um homem de chapéu branco os espera na neblina.', 'akashi kamui | azazel'),
      n('Quando o grupo chega, é tarde: ele matou os dois.', 'shinkai thomas mikhail | azazel'),
      f('thomas', 'A gente entrou junto. Era para sair junto.'),
      n('San Venganza fica a 1.700 quilômetros. Não há o que esperar.', 'shinkai thomas mikhail |'),
      n('São dias de estrada e noites em acampamento, com pouca conversa em volta do fogo.'),
      f('mikhail', 'Um dia de cada vez. A gente chega lá.'),
    ],
  },
  // Ato II, 2.6: o que se passa no meio (o catalisador, o Castelo, o sanatório, Brok) é em cena, na própria luta (combat/ato2/infinito.js)
  infinito: {
    antes: [
      n('Em Whitechapel, depois da caçada a Jack, Harry leva o grupo até a casa dele.', 'shinkai thomas mikhail | harry andromeda kenny'),
      n('Dali, há um caminho para o Castelo Infinito, o reino dos Onis.'),
      f('shinkai', 'Um reino inteiro de Onis. Então vamos.', 'shinkai thomas mikhail | harry andromeda kenny'),
    ],
    depois: [
      n('Brok tombou no Domínio de Arquimedes.', 'shinkai thomas mikhail | andromeda kenny dean', 'casebre'),
      n('O casebre fica para trás, coberto de cinzas.'),
      n('O caminho agora leva às raízes da árvore do mundo, a Yggdrasil.'),
    ],
  },
  // Ato II, 2.2: o miolo do capítulo (estrada, cemitério, templo, floresta) é dito dentro da própria batalha (combat/ato2/venganza.js)
  venganza: {
    antes: [
      n('Foram 1.700 km de jornada até San Venganza, depois da vila dos mortos e da serraria.', 'shinkai thomas mikhail |'),
      n('No caminho há um rio que some na mata densa, e uma estrada do outro lado.', 'shinkai thomas mikhail | suna'),
      f('suna', 'Não gosto desse rio. A água está se mexendo contra o vento.', 'shinkai thomas mikhail | suna'),
    ],
    depois: [
      n('Suna ficou no rio. Fubuki segue com o grupo.', 'shinkai thomas mikhail |'),
      n('Em San Venganza, Kenny virou cavaleiro de Mephisto, e os cinco Selos do Diabo formam um pentagrama.'),
      n('No templo, a Mão do Destino despertou. O ritual começa.'),
    ],
  },
  ouroboros: {
    antes: [
      n('Desde o bunker, o esquadrão perdeu companheiros, cruzou uma vila de mortos e chegou a San Venganza.', 'shinkai thomas mikhail |'),
      n('Lá descobriram os cinco Selos do Diabo e um contrato que vale seis milhões de almas.'),
      n('A Mão do Destino ativou um ritual. Agora há uma torre no céu, com um círculo de invocação.'),
      n('No centro dele: o revólver Colt, o corpo de Kenny e o livro esmeralda de Thomas.', 'shinkai thomas mikhail | omega salazar'),
      n('O demônio Ômega e Salazar chamam por Ouroboros. Não deixem o ritual terminar.'),
    ],
    depois: [
      n('O esquadrão se despede de Azrael no refúgio. A guerra contra os demônios começou.', 'shinkai thomas mikhail | dominik lilian', 'bunker'),
      n('O livro de Salazar guarda a próxima pista: Midgard.', 'shinkai thomas mikhail |'),
      f('thomas', 'Então é para lá que a gente vai.'),
    ],
  },
  // Ato III, 3.3. A roleta, o Akira e o Azrael acontecem dentro da própria batalha (combat/ato3/deuses.js)
  deuses: {
    antes: [
      n('No Cinzeiro dos Arautos, as pedras primevas viraram armaduras, e cada um assumiu uma cor.', 'shinkai thomas mikhail |', 'cinzeiroArautos'),
      n('Agora o navio de Jack Ward voa até o Templo dos Deuses.', 'shinkai thomas mikhail | jackward', 'navioVoador'),
      n('Lá dentro, seis estátuas de dragão em volta de um salão.', 'shinkai thomas mikhail |', 'temploDeuses'),
    ],
    depois: [
      n('O Templo dos Deuses ficou para trás, em ruínas.', 'shinkai thomas mikhail | azrael', 'navioVoador'),
      n('O navio segue para onde os dragões apontaram: a Cidade da Estrela Cadente.'),
    ],
  },
  // Ato II, 2.7
  yggdrasil: {
    antes: [
      n('Do Castelo Infinito ao sanatório e ao gigante de gelo, o caminho acaba sobre o vazio.', 'shinkai thomas mikhail |'),
      n('O que parecia galho é raiz: a árvore do mundo, larga como uma estrada.'),
      f('shinkai', 'Se isso é a raiz, não quero nem ver o tronco.'),
      f('mikhail', 'Anda. Alguma coisa aqui embaixo está se mexendo.'),
    ],
    depois: [
      n('A serpente fica para trás, e a visão de Svartalfheim se apaga.', 'shinkai thomas mikhail |', 'temploTyr'),
      f('thomas', 'A lança está diferente. Dá pra sentir o calor daqui.'),
      n('Numa igreja em ruínas, um corredor dourado se abre.'),
      f('shinkai', 'E pra onde isso leva?'),
      n('Para uma torre que alcançou o céu: Babel.'),
    ],
  },
  // 2.5 Whitechapel. O resto do capítulo é dito dentro da batalha (combat/ato2/whitechapel.js)
  whitechapel: {
    antes: [
      n('O navio ficou na tempestade. O grupo acorda agarrado em tábuas, numa praia de lua rosada, com um cheiro que ninguém conhece.', 'shinkai thomas mikhail | kenny', 'praiaNaufragio'),
      n('Adiante há uma cidade de becos, névoa e lampiões: Whitechapel.', 'shinkai thomas mikhail | kenny', 'whitechapel'),
      f('harry', 'Sou Harry, caçador daqui. De dia se investiga, à noite se caça.', 'shinkai thomas mikhail | harry kenny', 'casaHarry'),
      f('asmodeus', 'Há um assassino solto nestes becos. Chamam de Jack.', 'shinkai thomas mikhail | asmodeus harry'),
      f('mikhail', 'Essa voz... parece a do Dominik.'),
      f('kenny', 'Então a caçada é nossa. Vou junto.', 'shinkai thomas mikhail | kenny asmodeus harry'),
      f('harry', 'Vão. O sino bate à meia-noite.'),
    ],
  },
  // Ato II, 2.4
  vanagard: {
    antes: [
      n('A pista do livro de Salazar leva o grupo a Midgard, uma ilha.', 'shinkai thomas mikhail |'),
      n('No alto do porto fica Vanagard, uma academia gigante.'),
      n('Aqui o esquadrão ganha um aliado: Garikl.', 'shinkai thomas mikhail | garikl'),
      n('No cais, um samurai de armadura, com garras nas mãos, barra o caminho.', 'shinkai thomas mikhail | garras'),
      f('mikhail', 'Ele não vai sair da frente. Então a gente passa por ele.'),
    ],
    depois: [
      n('O samurai ficou no cais de Vanagard.', 'shinkai thomas mikhail |'),
      n('Os vinte mil quilômetros de mar acabaram em naufrágio.'),
    ],
  },
  babel: {
    antes: [
      n('Desde a guerra declarada, o grupo foi a Midgard, naufragou na travessia e caçou um assassino em Whitechapel.', 'shinkai thomas mikhail |'),
      n('Vieram depois o Castelo Infinito, um gigante de gelo, as raízes da Yggdrasil e o Templo de Tyr.'),
      n('Numa igreja em ruínas, um corredor dourado leva a uma torre que alcançou o céu.'),
      n('No topo espera o Trovão Branco, aquele que já tomou o corpo de Mikhail, montado num dragão celeste.', 'shinkai thomas mikhail | trovao'),
      f('mikhail', 'É ele. Desta vez eu quero uma resposta.'),
    ],
    depois: [
      f('trovao', 'Não existem lados, apenas objetivos.', 'shinkai thomas mikhail | trovao'),
      f('shinkai', 'Falou bonito. Continuo sem gostar dele.'),
      n('A Cidade Dourada fica em silêncio no alto da torre.', 'shinkai thomas mikhail |'),
      n('O próximo caminho desce. No mundo de baixo, o Rio Styx espera.'),
    ],
  },
  hades: {
    antes: [
      n('Depois da Torre de Babel, a estrada desceu até um rio negro. Quem toca a água do Styx, morre.', 'shinkai thomas mikhail |'),
      n('Na descida, uma armadura negra de olhos vermelhos espera. É Satan.', 'shinkai thomas mikhail | satan'),
      f('mikhail', 'Satan. Se veio lutar, então venha.'),
      n('Satan não ergue a mão. Por enquanto, só observa.'),
      n('A caverna cheira a sangue e enxofre. Do escuro vem uma voz.', 'shinkai thomas mikhail |'),
      f('ira', 'Vocês vieram pelas minhas garras.', 'shinkai thomas mikhail | ira'),
      n('É o Pecado da Ira, o mais forte dos pecados. Cada golpe que leva o deixa mais furioso.'),
    ],
    depois: [
      n('A alma do gigante passou para as Garras, e a dívida com o barqueiro ficou anotada.', 'shinkai thomas mikhail |'),
      f('thomas', 'Funcionou. Só não sei se gostei de como funcionou.'),
      n('O rio segue e desemboca no Cinzeiro dos Arautos, um campo de cinzas sob a lua vermelha.'),
    ],
  },
  estrela: {
    antes: [
      n('No Cinzeiro, o grupo ganhou armaduras e um navio pirata voador. No Templo dos Deuses, Azrael, que todos choraram, voltou.', 'shinkai thomas mikhail | azrael'),
      n('O templo apontou para a Cidade da Estrela Cadente: seis torres apagadas sob um céu rachado, e o palácio das Armaduras Celestes no alto.', 'shinkai thomas mikhail |'),
      f('azrael', 'As duas Garras de Hades acendem as torres. Uma fica comigo, a outra com o Gadreel.', 'shinkai thomas mikhail | azrael gadreelaliado'),
      f('gadreelaliado', 'Segurem o que aparecer. A gente precisa de tempo para erguer.', 'shinkai thomas mikhail | azrael gadreelaliado'),
      f('mikhail', 'Então uma torre de cada vez.', 'shinkai thomas mikhail | azrael gadreelaliado'),
    ],
    depois: [
      n('Com as Armaduras Celestes, o grupo alcança a ruptura no céu. Ninguém saiu vencedor desta noite.', 'shinkai thomas mikhail |'),
      n('Kenny não sai com eles: é lançado no Tártaro.', 'shinkai thomas mikhail | kenny'),
      f('mikhail', 'A gente volta por ele.', 'shinkai thomas mikhail |'),
      n('Na fuga, o navio é abatido.'),
      n('O grupo acorda num país sob um regime, onde um homem chamado The One manda em tudo.'),
    ],
  },
  // Ato III, 3.7
  sabedoria: {
    antes: [
      n('Depois da luta no cemitério, Sakura propõe treinar longe da cidade.', 'mikhail thomas | sakura', 'cabanaNeve'),
      n('Com Tom, Tsukasa e Michael Vance, o caminho sobe até o Monte da Sabedoria.', 'mikhail thomas kaiser | tom tsukasa michael'),
      f('tom', 'Vou ensinar a Cólera. A força vem do músculo ferido.'),
      f('thomas', 'Então quanto pior eu estiver, mais forte eu bato?'),
      f('tom', 'Se continuar em pé para bater.'),
      n('Perto dali, uma cabana sem nenhuma luz. Dentro, cheiro de enxofre e ferro.', 'mikhail thomas |'),
    ],
    depois: [
      n('O frio ficou no monte. O olho da torre, não se sabe.', 'mikhail thomas |', 'lagoSentinela'),
      f('mikhail', 'Voltamos para a cidade. Temos contas com o The One.'),
    ],
  },
  regime: {
    antes: [
      n('O navio foi abatido. O grupo acorda na Nação da Água, num país onde um homem chamado The One manda em tudo.', 'shinkai thomas mikhail |'),
      n('Aqui ninguém anda armado. Até os preços da praça foram “melhorados pelo The One”.'),
      f('thomas', 'Três espadas num lugar desses. Vai chamar atenção.'),
    ],
    depois: [
      n('O selo da praça leva a uma sala alagada.', 'shinkai thomas mikhail |'),
      n('E Alice puxa o grupo por ele.', 'shinkai thomas mikhail | alice'),
    ],
  },
  cinzeiro: {
    antes: [
      n('O Styx desemboca num lugar coberto de cinzas. Tudo começou pela fênix.', 'shinkai thomas mikhail |'),
      n('Há marcas no chão, uma cachoeira entre dois cavaleiros dourados e estátuas das bestas.'),
      f('shinkai', 'Que lugar é esse?'),
      f('thomas', 'Um cinzeiro. Grande demais.'),
    ],
    depois: [
      n('A pedra verde continua vibrando na mão de Thomas.', 'shinkai thomas mikhail |', 'navioVoador'),
      n('O navio do Jack Ward levanta voo das cinzas.', 'shinkai thomas mikhail | jackward mona alice'),
      n('O próximo destino é o Templo dos Deuses.'),
    ],
  },
  // Ato III, 3.6 (combat/ato3/visitantes.js)
  visitantes: {
    antes: [
      n('Um selo no chão levou a uma sala alagada, e Alice puxou o grupo por ele.', 'shinkai thomas mikhail | alice', 'torreSino'),
      n('Na cidade do regime, a torre do sino continua de pé sobre a praça.', 'shinkai thomas mikhail |'),
      f('thomas', 'Mal saímos de uma cela e a cidade já parece outra.'),
      f('mikhail', 'Outra, não. Só está esperando alguma coisa.'),
    ],
    depois: [
      n('No dojo, o grupo aprende o Punho do Dragão com o velho Yamaji.', 'shinkai thomas mikhail | yamaji', 'dojoTatame'),
      n('Dali o caminho segue para a funerária da Freya.', 'shinkai thomas mikhail |'),
      f('shinkai', 'Funerária. Só falta nos mandarem varrer caixão.'),
    ],
  },
  visitantes2: {
    antes: [
      n('Na funerária da Freya há quatro corvos que falam e um fantasma que não gosta de visitas.', 'mikhail thomas | freya', 'funerariaSalao'),
      n('Freya ofereceu abrigo e treino em troca de serviço.', 'mikhail thomas shinkai | freya'),
      n('Desta vez Shinkai não sai com os outros dois: tem algo errado com ele.', 'mikhail thomas | shinkai'),
    ],
    depois: [
      n('Harry e Dean se foram, e Alice sumiu. Gadreel caiu na funerária.', 'mikhail thomas |', 'cemiterioVelas'),
      n('Sakura propõe treinar longe dali.', 'mikhail thomas | sakura'),
      n('O grupo parte com Tom, Tsukasa e Michael Vance para o Monte da Sabedoria.', 'mikhail thomas | tom tsukasa michael'),
    ],
  },
  one: {
    antes: [
      n('Na Nação da Água, a polícia confiscou as espadas. O grupo passou pela prisão e recuperou as armas.', 'shinkai thomas mikhail |'),
      n('Fizeram aliados, treinaram no dojo do velho Yamaji e viram o demônio Azazel de perto.'),
      n('Então The One atacou a funerária de Freya, onde o grupo treinava.', 'shinkai thomas mikhail | azazel'),
      n('Depois do treino no Monte da Sabedoria, eles voltam para enfrentá-lo.', 'shinkai thomas mikhail |', 'restaurante'),
      n('No restaurante, não estão sozinhos: Kaiser, Adella e Gadreel.', 'shinkai thomas mikhail | kaiser andromeda gadreelaliado'),
      n('O Templário Miguel, Gabriel e o Caçador de armadura.', 'shinkai thomas mikhail | miguel gabriel hunter'),
      n('Alice, Harry e Dean.', 'shinkai thomas mikhail | alice harry dean'),
      n('Azrael e Sakura.', 'shinkai thomas mikhail | azrael sakura'),
      n('A luta segue para a rua. Ele usa capa de herói, e a rua está cheia de civis.', 'shinkai thomas mikhail | one', 'ruaRestaurante'),
    ],
    depois: [
      n('The One morre ao amanhecer.', 'shinkai thomas mikhail |'),
      f('thomas', 'Uma cidade inteira de joelhos por causa de um homem.'),
      n('O navio de Jack Ward recolhe o grupo e aponta para o Continente do Vento.', 'shinkai thomas mikhail | jackward'),
    ],
  },
  dragons: {
    antes: [
      n('No Vento, o grupo se espalhou. Uma praga de loucura desceu de um olho no céu.', 'shinkai thomas mikhail |'),
      n('Passaram pelo Purgatório, pelo norte gelado e por provações que cada um enfrentou sozinho.'),
      n('Na montanha, Mikhail soube que Trent é seu irmão de sangue.', 'shinkai thomas mikhail |'),
      n('O plano: esperar por ele na Torre do Relógio. Trent chega à meia-noite, e traz um dragão.', 'shinkai thomas mikhail | trent'),
      f('mikhail', 'Se é meu irmão, sou eu que preciso olhar na cara dele.'),
    ],
    depois: [
      n('A máscara se quebra e mostra um homem sorrindo. Trent está morto.', 'shinkai thomas mikhail | trent'),
      n('Na mão fica um cristal vermelho. A vitória cobrou caro.'),
      f('mikhail', '...Irmão.'),
      n('Samuel Zaherus leva o grupo ao Castelo Maquiavel.', 'shinkai thomas mikhail |'),
    ],
  },
  kansas: {
    antes: [
      n('No castelo, o grupo decifrou uma biblioteca labirinto e salvou de um incêndio o bebê Alice.', 'shinkai thomas mikhail |'),
      n('Um sósia de Thomas ofereceu um sítio no Kansas em troca de um exorcismo. O contrato foi assinado.'),
      n('A lenda fala da Besta do Kansas: um açougueiro, três filhos e cordeiros mortos um a um.'),
      n('A casa tem três andares, janelas cobertas e sal no chão. Alguém lá dentro está esperando.', 'shinkai thomas mikhail |'),
    ],
    depois: [
      n('A casa vem abaixo.', 'shinkai thomas mikhail |'),
      f('thomas', 'Era a história que ouvi em Battoran. A casa existe.'),
      n('Ben Raymond leva o grupo para treinar as Cinco Vontades Nobres.', 'shinkai thomas mikhail |'),
    ],
  },
  prison: {
    antes: [
      n('Depois do treino, um tornado levou o grupo a Oz. Um desejo os trouxe de volta a um 1913 diferente.', 'shinkai thomas mikhail |'),
      n('Nele ninguém fala em demônios, e Trent está vivo e do lado deles.'),
      n('Vieram ainda uma mina de prata e uma viagem a 1909, quando o trio voltou a ser criança.'),
      n('Agora os três acordam presos num antigo templo transformado em prisão.'),
      f('shinkai', 'Sete voltas para baixo. Claro que a saída não ia ser fácil.'),
    ],
    depois: [
      n('Os registros da prisão contam que Sato e Trent estiveram presos ali, tratados à base de seringa.', 'shinkai thomas mikhail |'),
      f('mikhail', 'Fizeram alguma coisa com eles aqui.'),
      n('A saída dá numa cidade portuária. E alguma coisa enorme está chegando.', 'shinkai thomas mikhail |'),
    ],
  },
  beast: {
    antes: [
      n('Recém-saídos da prisão subterrânea, os caçadores encontram a cidade portuária sob chuva.', 'shinkai thomas mikhail |'),
      n('O porto está cheio de soldados e civis. A Besta vem aí.'),
      n('Ela cresce com o sofrimento. O plano é uma emboscada, com isca e correntes.', 'shinkai thomas mikhail | beast'),
      f('thomas', 'Quanto mais gente sofrer, mais forte ela fica. Então ninguém fica para trás.'),
    ],
    depois: [
      n('A Besta era Martie, o neto de Zephyr, o menino da cadeira de rodas.', 'shinkai thomas mikhail | martie'),
      n('O trio enterra o garoto nos destroços da casa.'),
      f('shinkai', 'Vou para o continente do metal.', 'shinkai thomas mikhail |'),
      n('No horizonte, sobe uma fumaça.'),
    ],
  },
  castle: {
    antes: [
      n('Depois de Martie, o trio voltou os olhos para a família real e para o príncipe Alkor.', 'shinkai thomas mikhail |'),
      n('No Encriptorium, o bibliotecário Belthasar ajudou a traçar um plano, e Bruce entrou como aliado.'),
      n('Agora o trio está sob o Castelo Maquiavel, numa masmorra cercada pela Guarda Real.', 'shinkai thomas mikhail | royal royal'),
      n('Lá em cima, um salão com domo e uma cripta. Alkor já está preparando alguma coisa.', 'shinkai thomas mikhail | alkor'),
    ],
    depois: [
      n('Alkor queria a energia deles para invocar algo maior.', 'shinkai thomas mikhail | alkor'),
      n('Para cortar o vínculo, Kaiser matou Alice. Depois entrou no portal, para nunca mais voltar.', 'shinkai thomas mikhail | kaiser alice'),
      f('thomas', 'Ganhar não devia ter esse gosto.', 'shinkai thomas mikhail |'),
      n('No cemitério da vila, três cruzes: Alice, Martie e Kaiser.'),
      n('Em seguida vem um vislumbre: o mundo três anos à frente, como um tempo que se repete.'),
    ],
  },
  eclipse: {
    antes: [
      n('Mikhail e Thomas acordam carregando Kaiser ferido, sem lembrança dos últimos três anos.', 'mikhail thomas kaiser |'),
      n('Vento, Água e Metal estão em guerra. Há neve, praga e um céu contaminado.'),
      n('Touha e o Feiticeiro chamam os dois de a Premonição.', 'mikhail thomas | touha feiticeiro'),
      n('Faltam sete dias para o eclipse total. Até lá, o acampamento precisa aguentar.', 'mikhail thomas |'),
    ],
    depois: [
      n('O acampamento foi destruído. O Feiticeiro e Touha se sacrificaram, e a brecha se abriu.', 'mikhail thomas |'),
      f('thomas', 'Os relógios daqui pararam entre as sete e as oito da noite.'),
      n('O vislumbre se desfaz. O que vem depois são sete meses de coma no castelo de Dante.'),
      n('Quando acordam de vez, o navio de Jack Ward os leva à Nação do Metal.'),
    ],
  },
  hour: {
    antes: [
      n('Na Nação do Metal, o trio virou aluno da Akademia, um castelo escola cercado por um rio.', 'shinkai thomas mikhail |'),
      n('Entre aulas, um colega sumiu, surgiu uma Pedra estranha numa fábrica e chegou o Relatório 18.'),
      n('No quadragésimo dia, eles se infiltram na sala do diretor.'),
      n('Há uma linha de sal no chão. Azazel está aqui, e não veio sozinho.', 'shinkai thomas mikhail | azazel'),
    ],
    depois: [
      n('A máquina cai, e então a Akademia explode.', 'shinkai thomas mikhail |'),
      n('Nos escombros, o trio encontra um livro de couro escuro: a Chave de Salomão.'),
      n('É um guia de criaturas, passado de líder a líder da Antiga Ordem.'),
      f('mikhail', 'Ele veio por nós. A escola só estava no caminho.'),
      n('Entre os reparos, o governo de Sirius decreta a Lei Marcial.'),
      n('E um aviso chega: haverá um atentado em Appel-Kai.'),
    ],
  },
  appelkai: {
    antes: [
      n('A Akademia está em obras, e o governo de Sirius decretou a Lei Marcial.', 'shinkai thomas mikhail |'),
      n('Em Appel-Kai, a cidade se enfeita para um desfile. O aviso diz que vão atentar contra o Duque.'),
      f('duque', 'Tenho que passar na frente de toda essa gente?', 'shinkai thomas mikhail | duque'),
      n('Quem vai atirar não age por vontade própria: tem os olhos negros de quem é controlado.', 'shinkai thomas mikhail | marksman'),
      f('shinkai', 'Olho nos telhados. Um tiro basta.', 'shinkai thomas mikhail |'),
    ],
    depois: [
      n('No dia seguinte, os jornais de Appel-Kai só falam de uma coisa.', 'shinkai thomas mikhail |'),
      { quem: 'Jornal de Appel-Kai', texto: 'DUQUE ESCAPA DE ATENTADO E DESAPARECE. O menino sobreviveu ao tiro no desfile. Depois da luta na torre, ninguém mais o viu.' },
      f('mikhail', 'A gente segurou aquele tiro. Então para onde ele foi?'),
      n('Dante e o padre Matias recrutam o trio para caçar na América.', 'shinkai thomas mikhail |'),
      n('O lobo Fubuki fica para trás. O navio de Jack Ward segue para Nova York.'),
    ],
  },
  hudson: {
    antes: [
      n('Sirius está tomando os estados americanos um a um. Os caçadores trabalham caso a caso.', 'shinkai thomas mikhail |'),
      n('Primeira parada: Nova York, um porto sujo com uma Torre do Relógio como base.'),
      n('Rio acima, uma fábrica mói cristais escuros. Os peixes aparecem mortos.'),
      n('De dia se investiga. De noite se caça.'),
    ],
    depois: [
      n('Caçado: o Wendigo queimou, a fábrica caiu e o miasma acabou. A Serpente do Hudson vive.', 'shinkai thomas mikhail |'),
      f('mikhail', 'Às vezes o monstro é só quem está sendo envenenado.'),
      n('Próxima parada: Pensilvânia.'),
    ],
  },
  mine: {
    antes: [
      n('A caçada americana chega à Pensilvânia: floresta Hemlock, uma vila de mineiros e uma taverna.', 'shinkai thomas mikhail |'),
      n('Sobre a mina, uma tempestade gira em espiral. Lá embaixo, algo chora.'),
      n('A criatura no céu é o Thunderbird, e balas não a afetam.'),
      f('thomas', 'Antes de atirar em tudo, vamos descobrir o que ela quer.'),
    ],
    depois: [
      n('Caçado: o ovo está salvo e a tristeza da vila passou.', 'shinkai thomas mikhail |'),
      n('O Thunderbird vai embora irritado. Ele não esquece.'),
      n('Próxima parada: Ohio.'),
    ],
  },
  swamp: {
    antes: [
      n('Em Loveland, Ohio, o rio Little Miami vira um pântano cheio de palafitas.', 'shinkai thomas mikhail |'),
      n('O Caso 247 tem registros desde 1755: um homem sapo que leva gente embora.', 'shinkai thomas mikhail | frogman'),
      n('Há casulos cheios de girinos e uma água que conduz eletricidade.'),
      f('shinkai', 'Raio em pântano. Cuidado para não fritar a gente junto.'),
    ],
    depois: [
      n('Caçado: quem foi levado volta para casa. O rio fica coalhado de peixes mortos.', 'shinkai thomas mikhail |'),
      n('Na lama, uma pegada grande demais para ser de sapo.'),
      n('Próxima parada: Illinois.'),
    ],
  },
  piasa: {
    antes: [
      n('Em Illinois há uma torre de vigia vazia, num penhasco sobre a água.', 'shinkai thomas mikhail |'),
      n('Na rocha, uma pintura antiga: escamas, chifres de cervo, um rosto quase humano e uma cauda longa.'),
      n('É o Piasa Bird. E ele não ficou só na pintura.'),
      f('mikhail', 'Quem pintou isso viu de perto.'),
    ],
    depois: [
      n('Caçado: o Piasa caiu e a floresta continua de pé.', 'shinkai thomas mikhail |'),
      n('Mas uma fenda se abre por ali.'),
      n('Próxima parada: Wisconsin, e de lá para Minnesota.'),
    ],
  },
  snow: {
    antes: [
      n('De Wisconsin a Minnesota, há geada fora de época e torres congeladas.', 'shinkai thomas mikhail |'),
      n('Numa cabana velha mora um lenhador. Na porta há um totem de ossos, e cavaleiros do Shogun rondam a região.', 'shinkai thomas mikhail | lenhador'),
      n('O que caça aqui é um Wendigo Primordial, mais velho e mais duro que o de Nova York.', 'shinkai thomas mikhail |'),
      f('thomas', 'O selo do frio antes. Depois, o peito.'),
    ],
    depois: [
      n('Caçado: o clima volta ao normal.', 'shinkai thomas mikhail |'),
      n('O velho da cabana não foi salvo a tempo.', 'shinkai thomas mikhail | lenhador'),
      f('mikhail', 'O inverno acabou tarde demais para ele.'),
      n('Próxima parada: Dakota do Norte.', 'shinkai thomas mikhail |'),
    ],
  },
  storm: {
    antes: [
      n('Uma tempestade negra cobre uma vila na Dakota do Norte.', 'shinkai thomas mikhail |'),
      n('A ave no meio dela tem os olhos vermelhos e derruba torres com raios. O Thunderbird foi corrompido.'),
      n('Um Thunderbird dourado aparece para ajudar.'),
      f('mikhail', 'No olho. Antes que não sobre vila nenhuma.'),
    ],
    depois: [
      n('Caçado: a tempestade passa e a ave dourada voa livre.', 'shinkai thomas mikhail |'),
      f('thomas', 'Seis casos fechados. E quem mandou nessa terra continua lá em cima.'),
      n('Os estados caem nas mãos de Sirius. Falta subir até onde ele está: a Fronteira.'),
    ],
  },
  frontier: {
    antes: [
      n('As caçadas levaram o trio até a Fronteira, uma serra de rochas cortantes chamada Montanha dos Gritos.', 'shinkai thomas mikhail |'),
      n('Na entrada está Rhadamanthus, um dos três juízes de Hades. Perto dele, a Aura perde metade da força.', 'shinkai thomas mikhail | rhadamanthus'),
      n('Além da ponte, um castelo flutuante. Na sala do trono está Sirius, autor da Lei Marcial.', 'shinkai thomas mikhail | sirius'),
      f('shinkai', 'Uma noite para acabar com isso.', 'shinkai thomas mikhail |'),
    ],
    depois: [
      n('Sirius não morre. Derrotado, ele chora uma lágrima negra e é redimido.', 'shinkai thomas mikhail | siriusfree'),
      n('Três meses passam. Chega uma carta com o selo do Thunderbird.', 'shinkai thomas mikhail |'),
      n('Thomas parte para a Nação da Natureza. Mikhail e Shinkai seguem para a Nação da Água.'),
    ],
  },
  cell: {
    antes: [
      n('Na Nação da Água, Mikhail e Shinkai procuram Azrael, que mandou uma carta.', 'shinkai mikhail |'),
      n('Sob uma árvore solitária ficou enterrado um menino: Parker Museigen.'),
      n('Numa cela subterrânea, por baixo de um alçapão, alguma coisa chora em desespero.', 'shinkai mikhail | cell'),
      f('mikhail', 'Isso não parece raiva. Parece dor.'),
    ],
    depois: [
      n('O choro para.', 'shinkai mikhail |'),
      f('shinkai', 'Vamos sair daqui antes que comece de novo.'),
      n('Adiante há uma floresta tomada por tentáculos de sangue, e alguém conhecido dentro dela.'),
    ],
  },
  gadreel: {
    antes: [
      n('Depois da cela, a trilha entra numa floresta tomada por tentáculos de sangue.', 'shinkai mikhail |'),
      n('No meio dela está Gadreel, o garoto loiro, anjo caído, que já foi companheiro de luta.', 'shinkai mikhail | gadreel'),
      n('Ele cheira a enxofre, carrega uma espada dada por Azazel e está com um fragmento de meteoro vermelho que levou da funerária.'),
      f('shinkai', 'Gadreel. Larga isso e vem com a gente.'),
    ],
    depois: [
      n('Gadreel some entre as árvores e leva o fragmento de meteoro vermelho.', 'shinkai mikhail | gadreel'),
      n('A pedra repeliu a mão de Shinkai e ressoou com o sabre dele, que brilhou em azul.', 'shinkai mikhail |'),
      f('mikhail', 'Ele era um dos nossos.'),
      n('Num coliseu antigo, Touha e o velho Yamaji esperam para treinar a dupla.'),
    ],
  },
  coliseum: {
    antes: [
      n('Touha e o velho Yamaji treinaram a dupla no Coliseu Velho: ímãs opostos, mas alinhados.', 'shinkai mikhail | touha'),
      n('O fragmento que Gadreel levou da funerária é o prêmio do último torneio que Azrael venceu.'),
      f('Velho Yamaji', 'Cinco dias para recuperar. Ou Azrael mata vocês.'),
      n('O caminho é o torneio: cinco arenas, uma juíza e Maximillian Snape abrindo os combates.', 'shinkai mikhail |'),
      f('mikhail', 'Um de cada vez, então.'),
    ],
    depois: [
      n('A Corte Azul prende Azrael. Não vai segurar para sempre.', 'shinkai mikhail | azrael'),
      f('shinkai', 'Ele falou sério sobre esperar a gente.'),
      n('O caminho seguinte leva a um mundo vermelho.', 'shinkai mikhail |'),
    ],
  },
  giant: {
    antes: [
      n('Depois do torneio, a dupla pisa num mundo vermelho: deserto, um coliseu em ruínas e uma ponte com música.', 'shinkai mikhail |'),
      n('No caminho há uma lança em chamas, a do Empalador do Abismo.'),
      n('Quem domina este lugar é um colosso de armadura, sem ponto fraco.', 'shinkai mikhail | redgiant'),
      f('mikhail', 'Toda armadura tem uma abertura. Se não tiver, a gente faz.'),
    ],
    depois: [
      n('O colosso tomba. Só um ataque no rosto resolveu, e custou um elemento inteiro.', 'shinkai mikhail | redgiant'),
      f('shinkai', 'Caro. Mas a gente está de pé.', 'shinkai mikhail |'),
      n('Alguém esteve observando a dupla desde o torneio.'),
    ],
  },
  shadow: {
    antes: [
      n('Desde o torneio, alguém assiste de longe: Mamon.', 'shinkai mikhail | mamon'),
      f('mamon', 'Fizeram um bom trabalho, rapazes.'),
      n('Ele tem um braço de lâmina vermelha, comanda árvores e raízes e some no escuro.'),
      n('E atrás dele há um inimigo de armadura negra e sabre vermelho, que ataca pelas costas.', 'shinkai mikhail | mamon blackring'),
    ],
    depois: [
      n('Azrael é apunhalado pelas costas e morre.', 'shinkai mikhail | azrael blackring'),
      n('Sob a armadura do Inimigo Sombrio não havia gente, só engrenagem.', 'shinkai mikhail | blackring'),
      n('Dele sobra um anel de metal negro, gravado com uma palavra: Black.'),
      n('Longe dali, na Nação da Natureza, Thomas tem os próprios problemas.', 'shinkai mikhail |'),
    ],
  },
  natureza: {
    antes: [
      n('Thomas chegou à Nação da Natureza, sua terra, arruinada por um cataclismo.', 'thomas |'),
      n('A barreira da costa leste cede apenas a ele. Dante acompanha à distância, por um comunicador.'),
      n('A Doença se prende ao corpo de Thomas, e Azazel apareceu com uma proposta.'),
      f('azazel', 'Você é uma criação falha... pode servir como chave.', 'thomas | azazel'),
      f('thomas', 'Primeiro eu vejo o que sobrou da minha casa.', 'thomas |'),
    ],
  },
  // Ato III, 3.2a: o interlúdio solo "Nuvem" (combat/ato3/nuvem.js). Só narração: a bíblia não traz falas
  nuvem: {
    antes: [
      n('Um espaço branco, sem horizonte. Há poucas árvores ao longe, e nenhuma sombra.', 'mikhail |', 'espacoBranco'),
      n('Um homem de preto e branco, sem cor nenhuma, avança com a lâmina.', 'mikhail | kenjiropb'),
      n('Ele quer a cabeça de Mikhail. Não há tempo para pensar.', 'mikhail | kenjiropb'),
    ],
    depois: [
      n('O homem cai no branco e se desfaz como fumaça.', 'mikhail |'),
      n('A espada de Mikhail ficou preto-esverdeada, com uma linha de luz na borda.', 'mikhail |'),
      n('A técnica que a levou até ali se chama Kumoze: a Marca da Nuvem.', 'mikhail |'),
    ],
  },
  // Ato III, 3.2b: o interlúdio solo "Uma só entidade" (combat/ato3/uniao.js). Só narração
  uniao: {
    antes: [
      n('No cinzeiro, entre as cinzas, o Trovão Branco espera de pé. Ele se separou de Mikhail.', 'mikhail | trovao2', 'cinzeiroArautos'),
      n('A proposta é a mesma de sempre: ser um só, em vez de dois.', 'mikhail | trovao2'),
    ],
    depois: [
      n('Mikhail decide. O Trovão Branco se junta a ele, e as cinzas param de subir.', 'mikhail |'),
    ],
  },
  // Ato III, 3.6a: o interlúdio solo "O sexto maculado" (combat/ato3/sexto.js). Só narração
  sexto: {
    antes: [
      n('Shinkai acorda, coberto de terra, dentro de uma caixa de madeira enterrada no deserto.', 'shinkai |', 'desertoCaixao'),
      n('Ele força as tábuas. A areia entra pelas frestas, e ele sai para a luz.', 'shinkai |'),
      n('Há um homem de pele morena e cabelo branco espetado, de olhos âmbar, esperando por ele.', 'shinkai | marik'),
      n('Marik não o chama de Shinkai. Chama de Six.', 'shinkai | marik'),
    ],
    depois: [
      n('Marik cai na areia. Shinkai fica de pé, com as correntes ainda nos braços.', 'shinkai |'),
      n('Além da areia, o caminho leva a um domínio de Ômega.', 'shinkai |'),
    ],
  },
  // Ato III, 3.7a: o interlúdio solo "Trovão dourado" (combat/ato3/dourado.js). Só narração
  dourado: {
    antes: [
      n('Na cratera do meteoro, o trovão de Thomas abre uma fila de gente que ele sente conhecer.', 'thomas |', 'crateraMeteoro'),
      n('Uma das figuras diz: "Seja a luz". Um espadachim de espada vermelha, como sangue, aparece.', 'thomas | espadachim'),
      n('Ele encosta a lâmina no próprio peito. Thomas não tem tempo de pensar.', 'thomas | espadachim'),
    ],
    depois: [
      n('O espadachim se desfaz, e a lança de Thomas se enche de chamas douradas.', 'thomas |'),
      n('A Lança da Criação se despedaça, e se funde a ele. Raios dourados correm pelo seu corpo.', 'thomas |'),
    ],
  },
  // Ato III, 3.8a: o interlúdio solo "Hayasaka" (combat/ato3/hayasaka.js). Só narração
  hayasaka: {
    antes: [
      n('Uma voz que não é de ninguém mostra um futuro: Shinkai como Rei dos Demônios, com o sangue de Mikhail nas mãos.', 'shinkai |', 'torreOlho'),
      n('Hayasaka, a antiga noiva de Shinkai, está diante dele. É uma princesa demônio, criada por Lilith.', 'shinkai | hayasaka'),
      n('A torre gira em volta deles, com o olho no alto. "Eu estou te vendo", diz a voz.', 'shinkai | hayasaka'),
    ],
    depois: [
      n('Hayasaka se desfaz em fumaça, e a voz se cala.', 'shinkai |'),
      n('Shinkai fica sozinho na torre, com o futuro ainda na cabeça.', 'shinkai |'),
    ],
  },
};
