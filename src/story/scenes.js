// The short scenes before and after each chapter of the story. A line with no `quem` is narration; `quem` is a fighter id (fighters/) or a loose name without a portrait. Every line states only what the story has already established.
const n = texto => ({ texto });
const f = (quem, texto) => ({ quem, texto });

export const CENAS = {
  // Prólogo A: the opening (the star and the bell) is played by the chapter itself (prologoStar.js), so there is no `antes`
  'pro-shinkai': {
    depois: [
      n('O vulto de manto vermelho some tão depressa quanto veio. Ficam Musashi Museigen, sem memória, e uma katana igual à de Shinkai.'),
      n('O Yaksha das Chamas, guardião do abismo flamejante, explica o que era a criatura, entrega um mapa e uma senha e se lança na ravina.'),
      n('Lilian, a Yaksha das Borboletas, aparece com chá e portais. Depois, os corvos passam a guiar e a marcar os garotos.'),
      n('Na cozinha de Caim há gás, luta e uma explosão. Então o filhote de dragão acorda, rompe a cúpula e voa para o sudeste.'),
      f('shinkai', 'O Ekklai não volta. Mas a gente vai atrás desse dragão.'),
    ],
  },
  door: {
    antes: [
      n('O Sino de Sete Além badala só para jovens de certa idade. Mikhail, Shinkai e Thomas ouviram.'),
      n('Os Onis agora atacam em padrão: cercam em triângulo, roubam algo precioso e somem.'),
      n('Para detê-los, os Yakshas reviveram o Esquadrão de Caçadores. O trio treina num bunker subterrâneo.'),
      n('Treino encerrado, armas na mão. Mas alguém deixou a porta aberta.'),
      f('thomas', 'Quem foi o último a passar por ali?'),
    ],
    depois: [
      n('O Ômega recua, mas os Onis continuam à solta.'),
      f('shinkai', 'Se aquilo entrou aqui, nenhum lugar é seguro.'),
      f('mikhail', 'Então a gente não fica esperando.'),
      n('Montados nos dragões de fogo e de gelo, os caçadores partem para uma cidade a nordeste.'),
    ],
  },
  norte: {
    antes: [
      n('Com o bunker para trás, o esquadrão monta nos dragões e voa para uma cidade a nordeste.'),
      n('Lá embaixo, quatro gangues de cores brigam pelas ruas.'),
      n('O abrigo fica atrás de uma porta preta de ferro, que só se abre com a senha: sete batidas, depois duas.'),
      f('mikhail', 'Sem matar ninguém. Eles são gente.'),
    ],
    depois: [
      n('No Templo do Ar, os caçadores ficam diante da Rainha Yamanaka e de Seraphine.'),
      n('Lá fora, a guerra entre duas nações tem hora marcada: 76 horas.'),
      n('O próximo caminho leva ao Castelo do Sol Primordial.'),
    ],
  },
  // 1.3 Castelo do Sol Primordial. `aula` é dita dentro da Câmara de Jade (combat/ato1/sol.js): plano é a câmera, faz é o que acontece em cena
  sol: {
    antes: [
      n('Da Cidade do Norte, Azrael e Newt levaram o grupo ao Templo do Ar, diante da Rainha Yamanaka e de Seraphine, a Yaksha do Gelo.'),
      n('Dali, o caminho sobe até o Castelo do Sol Primordial.'),
      n('No alto, na Câmara de Jade, um homem de cabelos brancos, manto azul e rapier espera por eles.'),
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
      n('O Elemental de Neve tinha vinte e cinco metros e ainda era um filhote.'),
      n('Na planície, o lobo de neve Fubuki adotou Mikhail.'),
      f('mikhail', 'Então você vem com a gente.'),
      n('Pouco depois, um sinal falso atrai o grupo ao Vale do Amanhecer.'),
    ],
  },
  // 1.4: o que se passa no meio (o lobo, o pentagrama, a ferraria) é em cena, na própria luta (combat/ato1/vale.js)
  vale: {
    antes: [
      n('Um sinal falso atrai o grupo ao Vale do Amanhecer.'),
      n('Foi ali que o Yaksha do Sol cresceu, e ali os demônios não entram.'),
      f('shinkai', 'Se não entra demônio, quem foi que mandou o sinal?'),
    ],
    depois: [
      n('O grupo atravessa a noite dos Cento e Um Mistérios.'),
      n('Akira leva todos ao Distrito do Pecado.'),
    ],
  },
  // Ato I, 1.5
  pecado: {
    antes: [
      n('Akira leva o grupo até o Distrito do Pecado.'),
      n('Um descendente de Salazar, o Antigo, fez um ritual, e o povo invocou a besta da morte, Fukutha.'),
      n('A cidade encheu de Onis recém-nascidos.'),
      f('thomas', 'Então é por aqui que a gente começa. Abram caminho.'),
    ],
    depois: [
      n('Na forja, o Trovão Branco solta Mikhail. A Lança da Criação agora é de Thomas.'),
      f('shinkai', 'Mikhail está de volta. Agora, o Kenny.'),
      n('O rastro de Kenny leva o grupo até uma estátua que abre com "abre-te sésamo".'),
    ],
  },
  ouroboros: {
    antes: [
      n('Desde o bunker, o esquadrão perdeu companheiros, cruzou uma vila de mortos e chegou a San Venganza.'),
      n('Lá descobriram os cinco Selos do Diabo e um contrato que vale seis milhões de almas.'),
      n('A Mão do Destino ativou um ritual. Agora há uma torre no céu, com um círculo de invocação.'),
      n('No centro dele: o revólver Colt, o corpo de Kenny e o livro esmeralda de Thomas.'),
      n('O demônio Ômega e Salazar chamam por Ouroboros. Não deixem o ritual terminar.'),
    ],
    depois: [
      n('Azrael tira todos da torre num clarão. No refúgio, o ferimento dele não fecha.'),
      f('azrael', 'Me prometa que vai alcançar a...'),
      n('Ele morre antes de terminar a frase.'),
      n('Lilian revela o nome de quem o matou: Azazel, o Trovão Superior dos Demônios.'),
      n('Os Yakshas declaram guerra aos demônios.'),
      n('O livro de Salazar guarda a próxima pista: Midgard.'),
    ],
  },
  babel: {
    antes: [
      n('Desde a guerra declarada, o grupo foi a Midgard, naufragou na travessia e caçou um assassino em Whitechapel.'),
      n('Vieram depois o Castelo Infinito, um gigante de gelo, as raízes da Yggdrasil e o Templo de Tyr.'),
      n('Numa igreja em ruínas, um corredor dourado leva a uma torre que alcançou o céu.'),
      n('No topo espera o Trovão Branco, aquele que já tomou o corpo de Mikhail, montado num dragão celeste.'),
      f('mikhail', 'É ele. Desta vez eu quero uma resposta.'),
    ],
    depois: [
      f('trovao', 'Não existem lados, apenas objetivos.'),
      f('shinkai', 'Falou bonito. Continuo sem gostar dele.'),
      n('A Cidade Dourada fica em silêncio no alto da torre.'),
      n('O próximo caminho desce. No mundo de baixo, o Rio Styx espera.'),
    ],
  },
  hades: {
    antes: [
      n('Depois da Torre de Babel, a estrada desceu até um rio negro. Quem toca a água do Styx, morre.'),
      n('O barqueiro cobrou um lampião pela travessia e anotou uma dívida que vence em 28.105 dias.'),
      n('A caverna cheira a sangue e enxofre. No fundo, um gigante está preso por quatro correntes.'),
      n('Nos braços dele estão as Garras de Hades. Para levá-las, é preciso puxar as correntes.'),
    ],
    depois: [
      n('As correntes arrancam os braços do gigante, e a alma dele passa para as Garras.'),
      f('thomas', 'Funcionou. Só não sei se gostei de como funcionou.'),
      n('O rio segue e desemboca no Cinzeiro dos Arautos, um campo de cinzas sob a lua vermelha.'),
    ],
  },
  estrela: {
    antes: [
      n('No Cinzeiro, o grupo ganhou armaduras de Pedra Primeva e um navio pirata voador.'),
      n('No Templo dos Deuses, cada um recebeu uma cor, e Azrael, que todos choraram, voltou.'),
      n('O templo apontou para a Cidade da Estrela Cadente: seis torres coloridas sob um céu rachado.'),
      n('Com as Garras de Hades e as torres, há uma chance de sair deste reino. Cronos está no caminho.'),
    ],
    depois: [
      n('Ninguém saiu vencedor desta noite. Kenny foi lançado no Tártaro.'),
      f('mikhail', 'A gente volta por ele.'),
      n('Na fuga, o navio é abatido.'),
      n('O grupo acorda num país sob um regime, onde um homem chamado The One manda em tudo.'),
    ],
  },
  one: {
    antes: [
      n('Na Nação da Água, a polícia confiscou as espadas. O grupo passou pela prisão e recuperou as armas.'),
      n('Fizeram aliados, treinaram no dojo do velho Yamaji e viram o demônio Azazel de perto.'),
      n('Então The One atacou a funerária de Freya, onde o grupo treinava.'),
      n('Depois do treino no Monte da Sabedoria, eles voltam para enfrentá-lo.'),
      n('Ele usa capa de herói. E a rua está cheia de civis.'),
    ],
    depois: [
      n('The One morre ao amanhecer.'),
      f('thomas', 'Uma cidade inteira de joelhos por causa de um homem.'),
      n('O navio de Jack Ward recolhe o grupo e aponta para o Continente do Vento.'),
    ],
  },
  dragons: {
    antes: [
      n('No Vento, o grupo se espalhou. Uma praga de loucura desceu de um olho no céu.'),
      n('Passaram pelo Purgatório, pelo norte gelado e por provações que cada um enfrentou sozinho.'),
      n('Na montanha, Mikhail soube que Trent é seu irmão de sangue.'),
      n('O plano: esperar por ele na Torre do Relógio. Trent chega à meia-noite, e traz um dragão.'),
      f('mikhail', 'Se é meu irmão, sou eu que preciso olhar na cara dele.'),
    ],
    depois: [
      n('A máscara se quebra e mostra um homem sorrindo. Trent está morto.'),
      n('Na mão fica um cristal vermelho. A vitória cobrou caro.'),
      f('mikhail', '...Irmão.'),
      n('Samuel Zaherus leva o grupo ao Castelo Maquiavel.'),
    ],
  },
  kansas: {
    antes: [
      n('No castelo, o grupo decifrou uma biblioteca labirinto e salvou de um incêndio o bebê Alice.'),
      n('Um sósia de Thomas ofereceu um sítio no Kansas em troca de um exorcismo. O contrato foi assinado.'),
      n('A lenda fala da Besta do Kansas: um açougueiro, três filhos e cordeiros mortos um a um.'),
      n('A casa tem três andares, janelas cobertas e sal no chão. Alguém lá dentro está esperando.'),
    ],
    depois: [
      n('A casa vem abaixo.'),
      f('thomas', 'Era a história que ouvi em Battoran. A casa existe.'),
      n('Ben Raymond leva o grupo para treinar as Cinco Vontades Nobres.'),
    ],
  },
  prison: {
    antes: [
      n('Depois do treino, um tornado levou o grupo a Oz. Um desejo os trouxe de volta a um 1913 diferente.'),
      n('Nele ninguém fala em demônios, e Trent está vivo e do lado deles.'),
      n('Vieram ainda uma mina de prata e uma viagem a 1909, quando o trio voltou a ser criança.'),
      n('Agora os três acordam presos num antigo templo transformado em prisão.'),
      f('shinkai', 'Sete voltas para baixo. Claro que a saída não ia ser fácil.'),
    ],
    depois: [
      n('Os registros da prisão contam que Sato e Trent estiveram presos ali, tratados à base de seringa.'),
      f('mikhail', 'Fizeram alguma coisa com eles aqui.'),
      n('A saída dá numa cidade portuária. E alguma coisa enorme está chegando.'),
    ],
  },
  beast: {
    antes: [
      n('Recém-saídos da prisão subterrânea, os caçadores encontram a cidade portuária sob chuva.'),
      n('O porto está cheio de soldados e civis. A Besta vem aí.'),
      n('Ela cresce com o sofrimento. O plano é uma emboscada, com isca e correntes.'),
      f('thomas', 'Quanto mais gente sofrer, mais forte ela fica. Então ninguém fica para trás.'),
    ],
    depois: [
      n('A Besta era Martie, o neto de Zephyr, o menino da cadeira de rodas.'),
      n('O trio enterra o garoto nos destroços da casa.'),
      f('shinkai', 'Vou para o continente do metal.'),
      n('No horizonte, sobe uma fumaça.'),
    ],
  },
  castle: {
    antes: [
      n('Depois de Martie, o trio voltou os olhos para a família real e para o príncipe Alkor.'),
      n('No Encriptorium, o bibliotecário Belthasar ajudou a traçar um plano, e Bruce entrou como aliado.'),
      n('Agora o trio está sob o Castelo Maquiavel, numa masmorra cercada pela Guarda Real.'),
      n('Lá em cima, um salão com domo e uma cripta. Alkor já está preparando alguma coisa.'),
    ],
    depois: [
      n('Alkor queria a energia deles para invocar algo maior.'),
      n('Para cortar o vínculo, Kaiser matou Alice. Depois entrou no portal, para nunca mais voltar.'),
      f('thomas', 'Ganhar não devia ter esse gosto.'),
      n('No cemitério da vila, três cruzes: Alice, Martie e Kaiser.'),
      n('Em seguida vem um vislumbre: o mundo três anos à frente, como um tempo que se repete.'),
    ],
  },
  eclipse: {
    antes: [
      n('Mikhail e Thomas acordam carregando Kaiser ferido, sem lembrança dos últimos três anos.'),
      n('Vento, Água e Metal estão em guerra. Há neve, praga e um céu contaminado.'),
      n('Touha e o Feiticeiro chamam os dois de a Premonição.'),
      n('Faltam sete dias para o eclipse total. Até lá, o acampamento precisa aguentar.'),
    ],
    depois: [
      n('O acampamento foi destruído. O Feiticeiro e Touha se sacrificaram, e a brecha se abriu.'),
      f('thomas', 'Os relógios daqui pararam entre as sete e as oito da noite.'),
      n('O vislumbre se desfaz. O que vem depois são sete meses de coma no castelo de Dante.'),
      n('Quando acordam de vez, o navio de Jack Ward os leva à Nação do Metal.'),
    ],
  },
  hour: {
    antes: [
      n('Na Nação do Metal, o trio virou aluno da Akademia, um castelo escola cercado por um rio.'),
      n('Entre aulas, um colega sumiu, surgiu uma Pedra estranha numa fábrica e chegou o Relatório 18.'),
      n('No quadragésimo dia, eles se infiltram na sala do diretor.'),
      n('Há uma linha de sal no chão. Azazel está aqui, e não veio sozinho.'),
    ],
    depois: [
      n('A máquina cai, e então a Akademia explode.'),
      n('Nos escombros, o trio encontra um livro de couro escuro: a Chave de Salomão.'),
      n('É um guia de criaturas, passado de líder a líder da Antiga Ordem.'),
      f('mikhail', 'Ele veio por nós. A escola só estava no caminho.'),
      n('Entre os reparos, o governo de Sirius decreta a Lei Marcial.'),
      n('E um aviso chega: haverá um atentado em Appel-Kai.'),
    ],
  },
  appelkai: {
    antes: [
      n('A Akademia está em obras, e o governo de Sirius decretou a Lei Marcial.'),
      n('Em Appel-Kai, a cidade se enfeita para um desfile. O aviso diz que vão atentar contra o Duque.'),
      f('duque', 'Tenho que passar na frente de toda essa gente?'),
      n('Quem vai atirar não age por vontade própria: tem os olhos negros de quem é controlado.'),
      f('shinkai', 'Olho nos telhados. Um tiro basta.'),
    ],
    depois: [
      n('No dia seguinte, os jornais de Appel-Kai só falam de uma coisa.'),
      { quem: 'Jornal de Appel-Kai', texto: 'DUQUE ESCAPA DE ATENTADO E DESAPARECE. O menino sobreviveu ao tiro no desfile. Depois da luta na torre, ninguém mais o viu.' },
      f('mikhail', 'A gente segurou aquele tiro. Então para onde ele foi?'),
      n('Dante e o padre Matias recrutam o trio para caçar na América.'),
      n('O lobo Fubuki fica para trás. O navio de Jack Ward segue para Nova York.'),
    ],
  },
  hudson: {
    antes: [
      n('Sirius está tomando os estados americanos um a um. Os caçadores trabalham caso a caso.'),
      n('Primeira parada: Nova York, um porto sujo com uma Torre do Relógio como base.'),
      n('Rio acima, uma fábrica mói cristais escuros. Os peixes aparecem mortos.'),
      n('De dia se investiga. De noite se caça.'),
    ],
    depois: [
      n('Caçado: o Wendigo queimou, a fábrica caiu e o miasma acabou. A Serpente do Hudson vive.'),
      f('mikhail', 'Às vezes o monstro é só quem está sendo envenenado.'),
      n('Próxima parada: Pensilvânia.'),
    ],
  },
  mine: {
    antes: [
      n('A caçada americana chega à Pensilvânia: floresta Hemlock, uma vila de mineiros e uma taverna.'),
      n('Sobre a mina, uma tempestade gira em espiral. Lá embaixo, algo chora.'),
      n('A criatura no céu é o Thunderbird, e balas não a afetam.'),
      f('thomas', 'Antes de atirar em tudo, vamos descobrir o que ela quer.'),
    ],
    depois: [
      n('Caçado: o ovo está salvo e a tristeza da vila passou.'),
      n('O Thunderbird vai embora irritado. Ele não esquece.'),
      n('Próxima parada: Ohio.'),
    ],
  },
  swamp: {
    antes: [
      n('Em Loveland, Ohio, o rio Little Miami vira um pântano cheio de palafitas.'),
      n('O Caso 247 tem registros desde 1755: um homem sapo que leva gente embora.'),
      n('Há casulos cheios de girinos e uma água que conduz eletricidade.'),
      f('shinkai', 'Raio em pântano. Cuidado para não fritar a gente junto.'),
    ],
    depois: [
      n('Caçado: quem foi levado volta para casa. O rio fica coalhado de peixes mortos.'),
      n('Na lama, uma pegada grande demais para ser de sapo.'),
      n('Próxima parada: Illinois.'),
    ],
  },
  piasa: {
    antes: [
      n('Em Illinois há uma torre de vigia vazia, num penhasco sobre a água.'),
      n('Na rocha, uma pintura antiga: escamas, chifres de cervo, um rosto quase humano e uma cauda longa.'),
      n('É o Piasa Bird. E ele não ficou só na pintura.'),
      f('mikhail', 'Quem pintou isso viu de perto.'),
    ],
    depois: [
      n('Caçado: o Piasa caiu e a floresta continua de pé.'),
      n('Mas uma fenda se abre por ali.'),
      n('Próxima parada: Wisconsin, e de lá para Minnesota.'),
    ],
  },
  snow: {
    antes: [
      n('De Wisconsin a Minnesota, há geada fora de época e torres congeladas.'),
      n('Numa cabana velha mora um lenhador. Na porta há um totem de ossos, e cavaleiros do Shogun rondam a região.'),
      n('O que caça aqui é um Wendigo Primordial, mais velho e mais duro que o de Nova York.'),
      f('thomas', 'O selo do frio antes. Depois, o peito.'),
    ],
    depois: [
      n('Caçado: o clima volta ao normal.'),
      n('O velho da cabana não foi salvo a tempo.'),
      f('mikhail', 'O inverno acabou tarde demais para ele.'),
      n('Próxima parada: Dakota do Norte.'),
    ],
  },
  storm: {
    antes: [
      n('Uma tempestade negra cobre uma vila na Dakota do Norte.'),
      n('A ave no meio dela tem os olhos vermelhos e derruba torres com raios. O Thunderbird foi corrompido.'),
      n('Um Thunderbird dourado aparece para ajudar.'),
      f('mikhail', 'No olho. Antes que não sobre vila nenhuma.'),
    ],
    depois: [
      n('Caçado: a tempestade passa e a ave dourada voa livre.'),
      f('thomas', 'Seis casos fechados. E quem mandou nessa terra continua lá em cima.'),
      n('Os estados caem nas mãos de Sirius. Falta subir até onde ele está: a Fronteira.'),
    ],
  },
  frontier: {
    antes: [
      n('As caçadas levaram o trio até a Fronteira, uma serra de rochas cortantes chamada Montanha dos Gritos.'),
      n('Na entrada está Rhadamanthus, um dos três juízes de Hades. Perto dele, a Aura perde metade da força.'),
      n('Além da ponte, um castelo flutuante. Na sala do trono está Sirius, autor da Lei Marcial.'),
      f('shinkai', 'Uma noite para acabar com isso.'),
    ],
    depois: [
      n('Sirius não morre. Derrotado, ele chora uma lágrima negra e é redimido.'),
      n('Três meses passam. Chega uma carta com o selo do Thunderbird.'),
      n('Thomas parte para a Nação da Natureza. Mikhail e Shinkai seguem para a Nação da Água.'),
    ],
  },
  cell: {
    antes: [
      n('Na Nação da Água, Mikhail e Shinkai procuram Azrael, que mandou uma carta.'),
      n('Sob uma árvore solitária ficou enterrado um menino: Parker Museigen.'),
      n('Numa cela subterrânea, por baixo de um alçapão, alguma coisa chora em desespero.'),
      f('mikhail', 'Isso não parece raiva. Parece dor.'),
    ],
    depois: [
      n('O choro para.'),
      f('shinkai', 'Vamos sair daqui antes que comece de novo.'),
      n('Adiante há uma floresta tomada por tentáculos de sangue, e alguém conhecido dentro dela.'),
    ],
  },
  gadreel: {
    antes: [
      n('Depois da cela, a trilha entra numa floresta tomada por tentáculos de sangue.'),
      n('No meio dela está Gadreel, o garoto loiro, anjo caído, que já foi companheiro de luta.'),
      n('Ele cheira a enxofre, carrega uma espada dada por Azazel e está com um fragmento de meteoro vermelho que levou da funerária.'),
      f('shinkai', 'Gadreel. Larga isso e vem com a gente.'),
    ],
    depois: [
      n('Gadreel some entre as árvores e leva o fragmento de meteoro vermelho.'),
      n('A pedra repeliu a mão de Shinkai e ressoou com o sabre dele, que brilhou em azul.'),
      f('mikhail', 'Ele era um dos nossos.'),
      n('Num coliseu antigo, Touha e o velho Yamaji esperam para treinar a dupla.'),
    ],
  },
  coliseum: {
    antes: [
      n('Touha e o velho Yamaji treinaram a dupla no Coliseu Velho: ímãs opostos, mas alinhados.'),
      n('O fragmento que Gadreel levou da funerária é o prêmio do último torneio que Azrael venceu.'),
      f('Velho Yamaji', 'Cinco dias para recuperar. Ou Azrael mata vocês.'),
      n('O caminho é o torneio: cinco arenas, uma juíza e Maximillian Snape abrindo os combates.'),
      f('mikhail', 'Um de cada vez, então.'),
    ],
    depois: [
      n('A Corte Azul prende Azrael. Não vai segurar para sempre.'),
      f('shinkai', 'Ele falou sério sobre esperar a gente.'),
      n('O caminho seguinte leva a um mundo vermelho.'),
    ],
  },
  giant: {
    antes: [
      n('Depois do torneio, a dupla pisa num mundo vermelho: deserto, um coliseu em ruínas e uma ponte com música.'),
      n('No caminho há uma lança em chamas, a do Empalador do Abismo.'),
      n('Quem domina este lugar é um colosso de armadura, sem ponto fraco.'),
      f('mikhail', 'Toda armadura tem uma abertura. Se não tiver, a gente faz.'),
    ],
    depois: [
      n('O colosso tomba. Só um ataque no rosto resolveu, e custou um elemento inteiro.'),
      f('shinkai', 'Caro. Mas a gente está de pé.'),
      n('Alguém esteve observando a dupla desde o torneio.'),
    ],
  },
  shadow: {
    antes: [
      n('Desde o torneio, alguém assiste de longe: Mamon.'),
      f('mamon', 'Fizeram um bom trabalho, rapazes.'),
      n('Ele tem um braço de lâmina vermelha, comanda árvores e raízes e some no escuro.'),
      n('E atrás dele há um inimigo de armadura negra e sabre vermelho, que ataca pelas costas.'),
    ],
    depois: [
      n('Azrael é apunhalado pelas costas e morre.'),
      n('Sob a armadura do Inimigo Sombrio não havia gente, só engrenagem.'),
      n('Dele sobra um anel de metal negro, gravado com uma palavra: Black.'),
      n('Longe dali, na Nação da Natureza, Thomas tem os próprios problemas.'),
    ],
  },
  natureza: {
    antes: [
      n('Thomas chegou à Nação da Natureza, sua terra, arruinada por um cataclismo.'),
      n('A barreira da costa leste cede apenas a ele. Dante acompanha à distância, por um comunicador.'),
      n('A Doença se prende ao corpo de Thomas, e Azazel apareceu com uma proposta.'),
      f('azazel', 'Você é uma criação falha... pode servir como chave.'),
      f('thomas', 'Primeiro eu vejo o que sobrou da minha casa.'),
    ],
  },
};
