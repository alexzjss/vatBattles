# Vínculos Além do Tempo

Duelos 3D contra chefes, no navegador, com visual de anime (cel shading e contorno de nanquim). O combate é baseado em tempo: leia o golpe, apare no instante certo e devolva.

## Rodar

```bash
npm install
```

```bash
npm run dev
```

A página de desenvolvimento é `play.html`. É preciso WebGL 2. `npm run build` gera `dist/index.html` e copia para `index.html` na raiz, que é o que o GitHub Pages publica. Não edite `index.html` à mão. Os modelos ficam em `fighters/` e são baixados pela página (e guardados no navegador de quem joga: `sw.js` só baixa de novo o arquivo cujo conteúdo mudou, segundo `assets.json`, gerado pelo build), então o jogo precisa de um servidor: abrir o arquivo com dois cliques não funciona.

## Oficina

`npm run ia` cria e fotografa armas, skills, cenários e personagens em rascunho, forja modelos e roda os testes. Guia para quem programa com IA: [docs/IA.md](docs/IA.md).

## Controles

| Ação | Xbox | PlayStation | Teclado e mouse |
|---|---|---|---|
| Mover / câmera | LS / RS | LS / RS | WASD / mouse |
| Golpe leve | X | □ | Botão esquerdo ou J |
| Golpe pesado, executar (segure: 3 níveis) | Y | △ | E ou K |
| Parry | B ou LB | ○ ou L1 | Botão direito ou L |
| Esquiva; duas vezes, avanço (gastam estamina) | A | ✕ | F |
| Pular | L3 | L3 | Espaço |
| Correr mais rápido, segurando | segure A | segure ✕ | Shift |
| Skills equipadas 1, 2 e 3 | segure RB + X, Y ou B | segure R1 + □, △ ou ○ | 1, 2, 3 |
| Mirar com o rifle, a corda ou a picareta, só Mikhail (segure ou toque); golpe leve usa, golpe pesado troca | LB | L1 | Z |
| Agarrão | RT | R2 | G |
| Carregar aura (segure) | LT | L2 | R |
| Supremo (aura cheia e Zênite: segure carregar) | Direcional ▼ | ▼ | V |
| Transformação de Shinkai e Mikhail (vida baixa ou aura cheia) | Direcional ▲ | ▲ | T |
| Parceiros (toque) e troca de herói (segure) | Direcional ◀ ▶ | ◀ ▶ | C e X |
| Travar mira | R3 | R3 | Tab |
| Pausa | Menu | Options | Esc ou P |

Os heróis correm por padrão e viram para onde andam, mesmo com a mira travada; parados, voltam a encarar o oponente. O aviso de interação das trilhas também aceita clique ou toque.

Estes são os padrões. Em **Controls**, no menu principal ou na pausa, dá para trocar qualquer botão do teclado, do mouse e do controle. Se o botão já tinha dono, os dois trocam de lugar e a tela avisa. A escolha fica salva no navegador, os nomes mudam também durante a luta, e **Restore defaults** desfaz tudo. Esc sempre pausa.

Brilho **dourado** pode ser aparado. Círculo **vermelho** só pode ser esquivado. Aparar o golpe final de uma sequência abre a riposta; encher a barra de postura abre a execução.

### Toque (celular e tablet)

Os controles aparecem sozinhos em telas de toque e somem se um controle, teclado ou mouse for usado. Jogue com o aparelho deitado.

| Gesto | Ação |
|---|---|
| Arrastar na metade esquerda | Mover (o joystick nasce onde o dedo toca) |
| Arrastar em qualquer outro espaço livre | Girar a câmera |
| Light, Heavy, Parry, Dodge | Ações de combate; segure Heavy para carregar |
| Jump; segurar Dodge (só no mundo aberto) | Pular; correr mais rápido |
| Charge (segure), Grab | Carregar aura e agarrar |
| Ícones de skill e rifle (só Mikhail) | Usam as skills equipadas. Arraste o dedo a partir do rifle para mover a mira e toque em Light para atirar |
| Ultimate, Transform, Partner 1 e 2 | Supremo, transformação (Shinkai e Mikhail) e parceiros |
| Lock, Pause | Travar mira e pausar |

## Barras de vida

Chefes têm a barra no topo, no estilo soulsborne: nome sobre ela e a postura por baixo. As fases não são contadas na tela. Inimigos comuns (os esquadrões e as criaturas do mundo aberto) têm uma barra pequena sobre a cabeça, e o topo fica só com o objetivo. Ver `src/ui/boss.css` e `src/ui/foes.js`; uma tarefa com `elite` usa a barra de chefe (o portão da Frontier).

## Tom da interface

- **Entrada do chefe:** a câmera se aproxima devagar, com o nome e, abaixo, o nome da batalha (`C.epithet` troca essa segunda linha).
- **Fim da luta:** "Presa abatida", "Você morreu" ou "Você falhou" numa faixa escura, com um sino grave.
- **Sem gritos de combate:** `hud.call` não escreve nada. O que é preciso saber para vencer uma luta usa `hud.hint` (uma linha pequena); o que falta para uma ação (aura, estamina, recarga, parceiro) brilha, com `hud.lack`.

## Modos

| Menu | Modo | Heróis | Chefes |
|---|---|---|---|
| Campaign | Capítulos, na ordem | até 3 | o do capítulo |
| Duel | Duel | 1 | 1, qualquer um do jogo (inclusive os das batalhas), no cenário que escolher |
| Campaign | Ritual of Ouroboros | até 3 | Ômega no topo de uma torre no céu, contra o relógio, Azazel dentro dela e uma fuga pela escada |
| Campaign | Claws of Hades | até 3 | O Guardião acorrentado do rio Styx, Cronos na Cidade da Estrela Cadente e Mamon, que desce da fenda do céu |
| Campaign | Battle of the Dragons | até 3 | Trent na ponte, de noite; depois no céu, sobre os dragões; e nas ruínas, com Cronos por trás dele |
| Campaign | The House in Kansas | até 3 | Floresta, dezoito estacas, Azazel na mesa longa e a Sombra do Mal na casa em chamas |
| Campaign | The One | até 3 | Oito guardas da cidade com seis civis para proteger, depois o próprio The One, no chão e no ar, até o Cataclismo |
| Campaign | The Buried Prison | até 3 | Descida de sete voltas pela prisão, Módulo T no fundo e a Sombra do Mal numa plataforma sobre o abismo |
| Campaign | The Beast of Kansas | até 3 | A Besta gigante no porto, o sofrimento, a queda da cidade, a coluna, e o que há dentro dela |
| Campaign | Appel-Kai | até 3 | A escolta no desfile, a perseguição pelos telhados e o atirador sob o relógio da prefeitura |
| Campaign | Castle Machiavelli | até 3 | Guardas e a Turnkey nas masmorras, soldados e Bruce no salão do domo, Alkor na cripta, Príncipe Agouro com Alice, e a fuga do castelo que cai |
| Campaign | Breach of the Eclipse | até 3 | The Icebound numa mina gelada, três ondas de soldados num acampamento enquanto o Sol some, e The Hooded One, que sai da brecha |
| Campaign | The Hunts | até 3 | Um acampamento com o mural de casos e seis caçadas: o Hudson, a mina, o pântano, o Piasa, o inverno e a tempestade |
| Campaign | The Frontier | até 3 | Rhadamanthus colossal na ponte, o Guarda Real e o Carrasco no portão, Sirius na sala do trono |
| Campaign | Gadreel | até 3 | O anjo caído na floresta dos tentáculos de sangue, as raízes que o curam e o fim do presente de Azazel |
| Campaign | The Beast in the Cell | até 3 | A Besta contida, amarela, numa cela apertada sob um alçapão, e depois o aliado que desce doente (batalha 18) |
| Campaign | The Red Giant | até 3 | Deserto, ponte e colina; o Gigante Vermelho no coliseu, e a lança em chamas atirada no rosto |
| Campaign | The Dark Enemy | até 3 | Mamon no cume e na floresta em chamas, com Azrael como aliado; no alto da Torre Negra, o Inimigo Sombrio, a Forma Dourada do Shinkai e o encerramento do jogo: créditos com os criadores dos três, "The End?", o mundo em chamas visto de cima (`src/ui/epilogue.js`, `src/world/worldmap.js`). Depois disso o Trickster aparece no Duel e o menu ganha **The Ending** |
| Open World | Mundo aberto | os três juntos | Uma terra inteira para andar: a fazenda Snape, o Castelo Salazar, a cidade na neve, a cidade murada e a Árvore no centro. Chefes Satã e Mamon (ver [Open World](#open-world)) |
| Training | Treino | 1, não cai | o boneco, que nunca revida |

A campanha tem os capítulos The Last Hour (Cronos), The Open Door (Omega), The Sky Dragon (White Thunder) e The Ouroboros Ritual, ainda por escrever. Cada um abre quando o anterior é vencido. Os capítulos estão em `src/campaign.js`.

O caminho é título, menu, capítulo (só na campanha), personagens, cenário (só no Duel), equipamentos, luta. Os capítulos formam uma trilha no pé da tela, com a arte do capítulo em foco ao fundo. Q ou RB/R1 troca o herói na tela de equipamentos. Como mexer: [docs/MENU.md](docs/MENU.md).

## Equipamento visual

Na linha **Outfit** da tela de equipamentos cada herói troca entre o traje de sempre, uma armadura gótica e o corpo base. Ver [docs/EQUIPMENT.md](docs/EQUIPMENT.md).

## Arte

Cada lutador tem `splash.webp` (recorte usado no menu, na seleção, na tela VS e nos cortes) e `face.webp` (close para cartas e HUD). As artes vêm de imagens de terceiros; a de Cronos é assinada por Ranshiiki e a de White Thunder por @jr_pulse.

## Combate

**Troca de herói.** Um toque em C/X chama o parceiro para um golpe; segurar por um instante passa o controle para ele. Cada um guarda a própria vida, aura, stamina e recargas, a Zênite zera, e há 6 s até a próxima troca. Se quem luta cai, o próximo assume como antes. Vale onde há equipe; não há troca durante cenas, supremos, golpes recebidos ou quando a batalha tira os parceiros.

**Os três em campo.** Como no mundo aberto, os dois que não são controlados lutam ao lado em todas as lutas (Duelo e Treino incluídos: as vagas vazias da equipe são preenchidas). Os botões de parceiro (C e X) trocam na hora quem se controla, quem cai dá lugar a outro, e o caído se levanta com o golpe pesado perto dele. Os chefes também miram nos parceiros (como nas grandes lutas do mundo aberto), e o golpe dado num parceiro pega quem mais estiver no alcance. Golpes com roteiro próprio, agarrões, chefes alados e grupos de soldados continuam indo só em quem é controlado. Ficam de fora o Torneio do Coliseu (um contra um) e os trechos de caminhada, perseguição, fuga, voo e prisão.

**Frasco.** Quatro doses por batalha (H, ou View no controle): devolve metade da vida de quem bebe e 30% da dos parceiros em pé. Enche de novo ao recomeçar. **Não há cura automática:** parry perfeito, troca de fase, onda vencida e passagem de uma luta para outra não devolvem vida. Continuam as curas que são escolha do jogador (arma de osso, frasco, acampamento).

**Zênite.** A aura enche sozinha ao atacar e aparar, mas o supremo pede mais: com a aura cheia, segure carregar até encher a barra branca por cima (1,5 s). Ela escoa em 10 s; usado o supremo, zera. Transformação e skills não precisam dela.

| Sequência | Efeito |
|---|---|
| Leve, pesado | Quebra a guarda |
| Leve, leve, pesado | Lança para o alto. Leve em seguida abre o combo aéreo (4 golpes, o último crava no chão) |
| Leve, leve, lado + pesado | Rasteira |
| Leve x3, pesado | Arremessa. Esquiva quando o anel aparecer persegue e rebate, até 3 vezes |
| Leve x3, trás + pesado | Tempestade de cortes |
| Leve x4, pesado | Final próprio do herói: Shinkai atravessa o chefe e o raio cai depois, Mikhail corta três vezes e solta um tornado, Thomas racha o chão e abre um gêiser de ácido |
| Correndo, saindo da esquiva ou para trás + leve | Golpe próprio de cada situação |

### Um chefe que aprende

Repetir demais o mesmo golpe (a sequência leve inteira conta como um) faz o chefe reconhecê-lo: ele bloqueia ou dá um passo para o lado e responde na hora. Quanto mais avançada a luta, menos repetições ele deixa passar. Trocar de golpe faz ele esquecer, e cada golpe diferente entre os quatro últimos causa um pouco mais de dano. Montado no Charlie, o Trovão Branco não lê nada: os golpes caem no dragão, que não apara.

### O último fôlego

Quando a barra de um chefe chegaria ao fim, ele aguenta de pé, diz uma última frase e dá tudo em um ataque só dele, uma vez por luta. Durante o ataque ele não pode ser ferido: dourado se apara, vermelho se esquiva. Quem sobrevive o encontra de guarda aberta, e o próximo golpe encerra. Sair sem levar nada dá a mesma aura de uma aparada perfeita. Se um parceiro assume no meio, o ataque recomeça para ele.

| Chefe | Golpe | O que fazer |
| --- | --- | --- |
| Cronos | The Twelfth Stroke | Os ponteiros varrem o pátio cada vez mais rápido; a última badalada é um soco, apare |
| Omega | Black Sun | O sol negro empurra para fora; chegue perto dele antes que caia |
| White Thunder | Judgement of Babel | Não pare de andar, depois fique entre as linhas |
| Omega, no ritual | The Serpent Closes | Os anéis fecham de fora para dentro; esquive através deles |
| Azazel, em Akademia | The Last Harvest | Cada anel de sangue tem uma abertura, marcada em branco |
| Azazel | The Last Harvest | Cada anel de sangue tem uma abertura, marcada em branco |
| Azazel, em Kansas | Nobody Leaves the Table | Fileira por fileira, ache a abertura; depois a luz apaga e ele vem por trás |
| The One | Red Sky | Corra do olhar, saia de baixo quando ele cair |
| Shadow of Evil | Six Shadows | Seis cortes, um de cada lado; apare |
| The Guardian | Every Chain at Once | Uma onda de cada poste, depois os dois punhos |
| Cronos, em Hades | No Distance | Apare os punhos dourados, saia do chão vermelho |
| Mamon | With Both Hands | Fique entre as linhas; apare o corte final |
| Mamon, no cume | Burn With Me | Saia do chão vermelho, atravesse a parede de fogo esquivando e apare o fim |
| Dark Enemy | Always Behind You | Apare os cortes pelas costas e saia do círculo |

### Recomeçar da fase

Ao perder, a tela final oferece continuar da fase em que a luta acabou, sem a abertura e com a vida cheia. Vale para todos os chefes, inclusive no meio de uma sequência de oponentes.

### Skills e equipamentos

**Transformação.** Shinkai vira Forma Dourada e Mikhail, Forma Prateada, cada um com sua cena: olhos, energia juntando, estouro e pose. O chefe espera, e um botão de ataque pula direto para o estouro. Thomas não tem transformação.

Em **Settings**, `Impact camera` desliga os cortes laterais de câmera e `Impact flashes` suaviza os quadros de impacto.

**Atributos.** Cinco, de 1 a 5; Thomas soma 15 pontos, Shinkai 19 e Mikhail 21 (`attr` em `fighters/<id>/fighter.json`). Valem por cima de qualquer arma, e são as barras da tela de seleção. O 3 não muda nada; cada ponto acima ou abaixo muda o combate (`attrOf`, em `src/combat/tuning.js`).

| Atributo | Cada ponto | Thomas | Shinkai | Mikhail |
|---|---|---|---|---|
| Força (Strength) | 8% de dano de perto e de quebra de postura | 5 | 4 | 4 |
| Vigor | 10% de vida máxima | 5 | 4 | 4 |
| Agilidade (Agility) | 5% nos golpes e no parry perfeito, 6% na corrida, 8% no custo da esquiva | 2 | 5 | 4 |
| Alcance (Range) | 12% de dano à distância, 4% de alcance da arma | 1 | 3 | 5 |
| Controle (Control) | 15% na duração de gelo, poças, Campo de Dente-de-Leão e sal; 7% de aura; 10% na recarga das ferramentas | 2 | 3 | 4 |

Supremos e o golpe do parceiro não mudam com Força nem Alcance.

Os três heróis usam os mesmos botões. Cada um leva 3 skills (1, 2 e 3 no teclado; RB/R1 + golpe leve, golpe forte ou parry no controle), 1 supremo (V ou ▼), 1 arma e até 3 acessórios. Tudo é escolhido na tela **Equipment**, antes da luta, e fica salvo.

O golpe, o alcance e a velocidade vêm da arma; o elemento é sempre o do herói.

| Arma | Quem usa | Luta |
|---|---|---|
| Katana | Shinkai | Rápida e leve |
| Perfuradora de Montanhas | Shinkai | Broca no antebraço: lenta, pesada, o maior alcance de todos |
| Machadinha de Combate | Thomas | Golpes curtos, ganchos e bota. Precisa estar perto; é a lâmina que mais quebra a postura |
| Katana Caçadora | Thomas | Katana antiga e enferrujada, de metal dourado: um pouco mais lenta que a katana, corta mais fundo |
| Espada Saqueadora | Thomas | Espada grande envolta em energia verde, nas duas mãos: lenta, pesada, longo alcance |
| Espada Rubra | Mikhail | Espada média, equilibrada |
| Marreta | Mikhail | Duas mãos: ataques muito lentos e pesados, muito mais dano e quebra de postura |
| Rapieira | Os três | Uma mão, de perfil: estocadas longas fechadas por um corte |
| Retalhadora de Nuvens | Mikhail | Katana de vento: luta como a katana, com mais alcance |
| Starcutter | Mikhail | Sabre de energia: a espada mais rápida, golpes um pouco mais leves |
| Mãos Nuas | Os três | Shinkai: karatê, o mais rápido. Thomas: briga com cotovelo, joelho e cabeça. Mikhail: sambo e boxe, com arremessos mais fortes |

**Atributos da arma.** Cinco barras de 0 a 100: Damage (golpe leve), Speed, Reach, Guard break e Charged (golpe pesado). Elas são lidas dos mesmos números que a luta usa (`weaponStats`, em `src/combat/weapons.js`). Aparecem na escolha de personagem e em Equipment; destacar outra arma compara com a equipada, ganho em verde e perda em vermelho. A tela Equipment é uma só: abre pelo menu principal, antes da luta, pela pausa (**View equipment**, só consulta) e na fogueira do Open World. A forja mostra também o que o próximo nível acrescenta.

**Traço.** Cada arma tem um, que vale só para golpes da arma ou do corpo (não para skills, supremos, tiros nem para o parceiro controlado pelo jogo).

| Arma | Traço | Efeito |
|---|---|---|
| Katana | Iaijutsu | Primeiro golpe até 3 s depois de um parry ou esquiva perfeitos: +40% |
| Perfuradora de Montanhas | Grinding | Cada golpe da sequência: +6% de quebra de postura, até 48% |
| Machadinha de Combate | Cull | +30% contra chefe com menos de 30% de vida |
| Katana Caçadora | Rust Bite | Golpe pesado deixa uma ferida: 30 de dano em 3 s |
| Espada Saqueadora | Plunder | Golpe pesado devolve 8 de aura a mais |
| Espada Rubra | Ruby Edge | Cada nível do golpe carregado: +12% |
| Marreta | Earthbreaker | Golpe carregado quebra o dobro de postura |
| Rapieira | Point | +25% no último terço do alcance |
| Retalhadora de Nuvens | Tailwind | +25% até 1,5 s depois de esquivar |
| Starcutter | Overdrive | +20% com 80 de aura ou mais |
| Mãos Nuas (Shinkai) | Flow | 40% mais aura por golpe |
| Mãos Nuas (Thomas) | No Rules | +35% com a postura do chefe quebrada |
| Mãos Nuas (Mikhail) | Thrower | Arremessos 35% mais fortes |
| Espada de Osso | Marrow | Cada golpe cura 0,8% da vida |
| Lança de Geada | Frostbite | Golpe pesado gela o chefe por 3 s: ele demora mais entre os ataques |
| Machado de Chifre | Gore | +50% de quebra de postura contra chefe no meio de um ataque |
| Noite de Satã | Last Night | +25% com menos de metade da vida |

A Corda com Gancho e a Picareta são acessórios do Mikhail, o Rifle de Caça é do Mikhail e do Shinkai, e a Teia de Aura e a Pedra de Sal são do Thomas. Mira com Z ou LB/L1; com mais de um equipado, o golpe pesado (E, Y ou △) troca entre eles enquanto mira. No Open World a mira procura o inimigo mais perto de onde a câmera aponta, ou fica reta à frente.

| Acessório | Efeito |
|---|---|
| Rifle de Caça | Um tiro, depois recarrega. Na cabeça quase dobra o dano |
| Corda com Gancho | Puxa Mikhail até o ponto da mira: o chão ou perto do chefe. Volta em 2,5 s |
| Picareta | Arremessada, fica no chão onde cair. Passe por cima para pegá-la e poder arremessar de novo (no Open World, se cair longe, volta sozinha depois de alguns segundos) |
| Teia de Aura | Fio de aura elétrica. Chefe no ar ou cambaleando é puxado até Thomas; firme, ou no chão, é Thomas quem vai. Volta em 3,5 s |
| Pedra de Sal | Thomas se ajoelha e faz um círculo de sal onde está (botão de mira). Por 14 s o chefe dentro dele fica 20% mais lento, bate 30% mais fraco, leva 20% mais dano e tem a postura quebrada mais cedo. Volta em 20 s |

O **Escudo de Metal** é um acessório só do Mikhail: vai no antebraço esquerdo, alarga o parry perfeito, bloqueia por mais tempo e deixa passar muito menos dano. Não segura golpes vermelhos.

**Cartas do trio**

| Carta | Quem usa | Efeito |
|---|---|---|
| Mundo do Tsukuyomi (skill, 60) | Os três | Uma vez por luta, 24 s no Reino das Trevas: o chefe fica 20% mais lento, leva 30% mais dano e quebra mais cedo, a aura enche sozinha, ele deixa rastro, a barreira dele cai, golpes vermelhos podem ser aparados, os relógios do ritual e do eclipse param e as ferramentas voltam à mão |
| Ataque de Trio (supremo) | Os três | Só com a equipe completa: os três atacam de três lados e terminam juntos |

Lâmina da Irmandade e Soco da Dualidade são de Thomas e Mikhail.

**Shinkai** (começa com as três primeiras)

| Skill | Aura | Efeito |
|---|---|---|
| Lâmina de Indra | 40 | 16 s com uma lâmina elétrica: mais dano e alcance, e cada golpe pesado chama um raio do céu |
| Manto da Tempestade | 35 | 14 s de corrida e golpes mais rápidos, esquiva mais barata. Cada esquiva deixa um duplo elétrico que estoura se o chefe chegar perto |
| Passo Trovejante | 18 | Some e reaparece na direção escolhida, intocável. Atravessar o chefe o corta |
| Cintilação | 25 | 12 s de reflexos: a esquiva protege por mais tempo. Desviar no último instante ou aparar com perfeição responde com um raio e soma 1,5 s |
| Absorver Carga | 0 | Um parry que, se for perfeito, guarda a carga, até 3. Cada uma dá +35% ao próximo especial. Com 3, aperte de novo para a **Descarga**: tudo explode em volta dele |
| Disparo Elétrico | 40 | Só com o Rifle de Caça equipado. Mire e aperte golpe leve: tiro muito forte, com a corrente saltando dentro do chefe. Sair sem atirar devolve a aura |
| Raijin | 35 | 10 s de raios amarelos: tudo fica mais rápido, e ele atravessa o chefe num corte carregado. Aperte de novo, uma vez, para saltar de parede em parede e cortá-lo quatro vezes |
| Raijin Superior | 60 | Salta, faz a curva no ar e mergulha na nuca do alvo, com explosão no impacto. Volta em 9 s |

Na **Forma Dourada** (despertar), a skill 1 vira Caça-Relâmpago (35) e a 2 vira Azrael (55). Caça-Relâmpago é um feixe mirável, carregado nas duas mãos; Azrael é uma lâmina de aura dourada em seis cortes rápidos, e apertar golpe leve soma até 4 antes do último.

**Thomas** (começa com as três primeiras)

| Skill | Aura | Efeito |
|---|---|---|
| Chute Doentio | 32 | Chute brutal, 12% mais forte por estágio de Doença, que passa a doença para o chefe por 6 s. Soma 1 de Doença |
| Inconsciência | 45 | 12 s de golpes bem mais fortes, e apanhar não o interrompe |
| Esquiva Doentia | 12 | Salto muito rápido que deixa uma poça ácida e infecta o chefe se passar por ele. Soma 1 de Doença |
| Suplex | 28 | Agarra e crava no chão. Golpe leve na queda emenda outro, até 3. Cada um soma 1 de Doença |
| Clareza | 30 | 12 s: parry mais fácil, contragolpe mais forte e desvia sozinho do primeiro golpe. Um parry perfeito renova esse desvio |
| Soco da Dualidade | 55 | Só com Thomas e Mikhail na equipe: os dois socam juntos. Golpe leve no instante do soco: +50% de dano |
| Lâmina da Irmandade | 45 | O mesmo par, com as armas: dois cortes cruzados e um final. Golpe leve no último: +40% |
| Shukoudan | 40 | Junta a Aura na ponta do dedo, segura o pulso e firma a base. Segure para carregar, mire e solte: um único disparo, com recuo |
| Soco de Aura | 30 | Aura no punho: o golpe explode através do chefe e o lança. Volta em 5 s |
| Rastro Venenoso | 32 | Um corte com névoa verde que atravessa a criatura, envenena e a desnorteia |
| Veias Verdes | 30 | 16 s com as veias acesas: todo golpe envenena e bate 15% mais forte, mas a cada quatro golpes a Doença sobe um estágio |
| Abraço Corrosivo | 40 | Agarrão: as duas mãos despejam energia até o metal derreter, e termina numa explosão com poça. Soma 1 de Doença |

A **Doença** vai até 5 estágios. Cada um tira 0,18 de vida por segundo e um estágio passa a cada 8 s sem usar essas skills. Ela nunca deixa a vida abaixo de 5.

**Mikhail** (começa com as três primeiras)

| Skill | Aura | Efeito |
|---|---|---|
| Passo do Cão-de-Caça | 25 | Vira sombra, atravessa qualquer golpe e sai atrás do chefe; para trás, recua. A sombra que fica morde o chefe. Atravessar um golpe abre a riposta |
| Dente-de-Leão | 40 | Vento na arma ou nos punhos por 12 s: mais rápido e mais forte. Cada golpe planta uma semente; aperte de novo, ou espere acabar, e todas estouram |
| Lâmina de Vento | 25 | Lâmina atirada que persegue o chefe e volta: corta na ida e na volta |
| Corrente de Vento | 28 | Um giro que solta um redemoinho. O direcional guia o redemoinho e quem ele carrega |
| Tentáculo de Vento | 30 | Três chicotadas de vento a até 6 m; a última puxa o chefe para perto |
| Canhão de Aura | 35 | Feixe mirável de aura. Quanto mais carregado, mais longo, grosso e forte |
| Canhão de Aura Gélido | 60 | Salta e, do ar, dispara um feixe mirável que congela. O gelo que ele deixa no chão estoura no fim |
| Campo de Dente-de-Leão | 40 | 12 s de um campo de vento: dentro dele o chefe bate mais fraco e voa mais alto. Aperte de novo para fechá-lo: puxa o chefe ao centro e o lança |
| Spin | 28 | Salta girando com a lâmina envolta em vento e corta o que vier na direção dele. Direcional à frente: giro vertical por cima da cabeça, saindo nas costas. Sem direcional: giro no abdômen, com uma adaga |
| Tornado Cinético | 55 | Um tornado que caça o chefe. Absorve outros elementos (raio de Shinkai, veneno de Thomas, fogo ou tempestade do próprio chefe) e vira um tornado elemental, mais forte. Volta em 10 s |
| Genjutsu | 20 + fôlego | Um toque que paralisa, atordoa ou apaga, e deixa os parceiros prontos. O chefe pode resistir e o esforço às vezes recai sobre Mikhail. Aperte de novo para empurrar o indefeso para o grupo |
| Salto de Ventania | 14 | Salto muito longo, na direção do movimento, ou muito alto, parado. Passa por cima de ondas e vãos, e emenda no Passo do Cão-de-Caça ou no Wakaze |
| Wakaze (supremo) | 100 | Esfera de vento e investida. Se o chefe escapar, metade da aura volta |
| Wakaze: Estilo Criogênico (supremo) | 100 | O mesmo Wakaze, feito de gelo: um pouco menos de dano, e o chefe sai congelado por 12 s. Escolha um dos dois em Equipment |

Na **Forma Prateada** (despertar), a skill 1 vira Alice (50) e a 2 vira Soco de Tornado (20).

- **Alice** só pode ser usada uma vez por combate. O vento refaz a ordem dos turnos: o chefe perde o golpe que preparava e demora 2 s a mais para agir (gigantes e montados terminam o golpe antes), e os parceiros ficam prontos na hora. Por 12 s, um em cada dois golpes que acertariam Mikhail erra, a começar pelo primeiro, e o vento corta o chefe de volta. Nesse tempo, chamar um parceiro troca os dois de lugar, Mikhail sai atrás do chefe, e a espera entre chamadas cai de 16 s para 4 s. Sem equipe, só a troca fica de fora.
- **Soco de Tornado** é uma investida girando que termina num soco: o tornado carrega o chefe pela arena e o fere mais três vezes onde parar. Volta em 6 s.

**Feixes miráveis** (Shukoudan, Caça-Relâmpago, Canhão de Aura e Canhão de Aura Gélido): segure o botão para carregar e solte para disparar. A mira acompanha o chefe sozinha; o mouse, o analógico direito ou, no toque, arrastar o próprio botão a movem. Com o feixe aceso, os lados do movimento também o varrem, e ele vira devagar. Esquiva ou parry antes do disparo cancelam e devolvem a aura.

**Supremos:** quando aparecer "Now", aperte golpe leve, pesado ou supremo para um final mais forte. Apertar pouco antes da hora perde a chance.

**Congelado** dura 7 s: o chefe anda e ataca mais devagar. Os números estão em `src/combat/skillset.js`.

A barra de **aura** paga skills, supremo e despertar. A luta começa com 20 de 100, e ela só volta de quatro jeitos: segurando o botão de carregar (17 por segundo, parado e levando 35% mais dano), acertando golpes comuns (1 no leve, 3 no pesado), com tiros do rifle (3) ou com um parry perfeito (8). Skills, supremos, esquivas e o despertar não devolvem nada.

A barra amarela é a **estamina**: a esquiva gasta 40 de 100 e o avanço gasta 20. Ela volta 0,75 s depois do último uso; um parry perfeito devolve 16. Só os primeiros 0,14 s da esquiva são invencíveis (um pouco mais no Easy, um pouco menos no Hard), e a câmera lenta só vem se o golpe chegar nos primeiros 0,08 s. Esquivas seguidas protegem 25% menos e gastam 25% mais cada uma, até você ficar 1 s sem esquivar ou desviar de um golpe de verdade.

Golpes leves não interrompem o chefe: ele firma o pé e continua agindo. O último corte de uma sequência o desequilibra, no máximo uma vez a cada 4 s. Um pesado sem carga também só o desequilibra de tempos em tempos (3,2 s); carregado, tem o efeito completo.

Os itens e seus números estão em `src/combat/gear.js`, e o que cada um faz em `src/combat/kit.js`.

Fim de golpe pode ser cancelado com esquiva, especial ou parry por 15 de aura. Lançar só funciona com a postura do chefe abalada. Um combo longo demais faz o chefe escapar com uma explosão, e por 3 s quase nada o desequilibra. Quem se levanta encostado na parede sai para o meio da arena e contra-ataca, e um segundo arremesso na parede em menos de 8 s não o atordoa. Os números estão em `src/combat/arts.js` (`RULES`) e `src/combat/tuning.js`.

## Como os chefes pensam

Entre um ataque e outro, o chefe observa e responde, com um pequeno atraso de reação. Carregar aura, mirar, preparar skill, errar um golpe ou ficar longe demais chama um ataque escolhido para aquilo. Segurar um pesado pode fazê-lo sair de lado. Quando desvia um golpe que já leu, ele pode emendar um contra-ataque próprio. Ele também se adapta: contra quem apara muito, usa mais golpes vermelhos e à distância; contra quem esquiva muito, sequências longas, golpes que perseguem, e golpes segurados por um instante ou fintas para pegar a esquiva cedo demais. O brilho do aviso nunca mente: ele só aparece quando o golpe vem mesmo.

| Chefe | Estratégia |
|---|---|
| Cronos | Cola em você e contra-ataca |
| Ômega | Espera fora do seu alcance e entra quando você erra |
| Trovão Branco | Nunca larga; montado, ataca e passa |
| Azazel | Segura você na distância do chicote e fecha o chão |
| Guardião | Preso, pune quem fica parado |
| Cronos jovem | Foge de perto e escreve de longe |
| Mamon | Provoca, espera o golpe e aparece atrás |
| The One | Anda para cima e agarra |
| Sombra do Mal | Alcance e emboscada |

Tudo isso está em `src/combat/mind.js` (`MINDS`).

## Estilos de luta dos chefes

| Chefe | Base | Onde |
|---|---|---|
| Cronos | Caratê: kizami, gyaku e oi-zuki com o punho puxado ao quadril, mawashi, mae e ushiro-geri, uraken girando | `src/anim/bossClips.js` |
| Ômega | Iaijutsu: saque que já corta, cortes de uma mão com a outra na bainha, corte vertical de duas mãos, chiburi e noto | `src/anim/omegaClips.js` |
| Trovão Branco | Kali filipino, cinco ângulos com a mão livre em guarda e passo em triângulo; montado, sabre de cavalaria | `src/anim/trovaoClips.js` |

Uma técnica é uma *form* (`src/anim/forms.js`): preparo, impacto, fim. `string()` monta a sequência com cada impacto no instante exato da tabela de ataques.

## Corpos sólidos

Cada personagem é medido na própria malha (`src/characters/body.js`) e vira 12 volumes, mais a arma. O esqueleto resolve braços, mãos, pernas, pés e arma contra eles. A bainha de Ômega (`sheath.js`) é um corpo rígido preso à faixa. `contact.js` impede que dois lutadores ocupem o mesmo espaço, dragão incluído. `node tools/joints.mjs` audita todos os clipes.

### The One

**Parte 1, a praça.** Oito guardas, no máximo três ao mesmo tempo, e só um ataca por vez.

- Aponte o direcional para um guarda para mirar nele. O marcador vermelho mostra o alvo, e um golpe largo também acerta quem está ao lado.
- O escudo azul segura golpes leves. Um golpe pesado o arranca, e aparar o último golpe da sequência também.
- De tempos em tempos um guarda vai atrás de um civil, e a barra Civilians fica vermelha. Qualquer golpe nele salva o civil.
- Cada guarda derrubado solta um civil, que corre para o restaurante. Cada perda baixa a nota; perder todos é derrota.

**Parte 2, o The One.** No chão ele soca, investe, explode em energia vermelha e agarra pela garganta (esquive quando o anel fechar; se ele pegar, aperte os botões sem parar). A partir de 76% de vida os olhos ficam vermelhos e ele voa. Lá em cima as lâminas não o alcançam, e há três formas de derrubá-lo:

- **Apare o raio dos olhos**, que volta nele. Se ele mirar um civil, fique ao lado dele para receber o raio no lugar.
- **Guie o mergulho para um monumento.** A faixa no chão segue você e fica dourada quando termina na estátua ou na torre do sino. Esquive, e ele bate sozinho, com a guarda quebrada.
- **Agarre a capa.** Aperte agarrar quando ele passar no mergulho. Ele sobe com o herói pendurado, e os dois trocam golpes no céu: aperte o botão certo quando cada anel fechar. Três acertos em quatro, contando o último, e ele é jogado na praça; com menos, a capa escapa da mão.

**O Caçador** chega no primeiro voo. O botão do segundo parceiro passa a ser dele até o fim da batalha, a cada 20 s: no ar, ele laça o The One e o puxa para o chão; no chão, abre a guarda com a armadura e injeta uma seringa que o deixa lento e o impede de voar por 10 s.

**O olho.** A 25% de vida ele ergue o herói pela garganta. Aperte o golpe pesado quando o anel fechar para perfurar o olho esquerdo. Errar custa vida, e ele tenta de novo. Com um olho só, ele fica mais rápido, mas parte dos raios sai torta.

**Cataclismo.** Com a vida no fim ele cai de joelhos, e o supremo chama a equipe. Thomas o prende, e Kaiser (fogo), Mikhail (vento) e Shinkai (raio) atacam em sequência, um botão para cada. Dois acertos em três acabam a luta; com menos, ele se levanta com um pouco de vida.

Quem perde recomeça da parte em que caiu.

### Battle of the Dragons

**Parte 1, a ponte.** Trent é o Trovão Branco de capacete negro, e a respiração do capacete dita a luta. A barra Breath mostra o ar que ele tem.

- **Respiração longa**: a barra fica vermelha e sobe, e o próximo golpe é o corte pesado. Um golpe pesado nessa hora corta a respiração e o deixa tonto. Também dá para aparar o corte.
- **Três cortes**: o último abre a riposta se for aparado. Da segunda fase em diante, ele solta uma flecha.
- **Flechas de energia**: ficam no ar, brilham em dourado e saem uma a uma. Aparada, a flecha volta nele. Na última fase elas cercam o herói.
- **Círculos vermelhos**: flechas que caem do céu, ou o sabre cravado no chão. Só esquivando.

A 30% de vida ele invoca o Dragão Negro, e o herói chama Charlie, o Dragão Branco.

**Parte 2, no céu.** O herói monta Charlie e Trent luta de cima do Dragão Negro.

| Botão | No ar |
|---|---|
| Mover | Voa para os lados, para cima e para baixo |
| Leve (segure) | Raios de Charlie |
| Pesado (segure e solte) | Sopro carregado |
| Esquiva | Giro no eixo, gasta estamina |
| Parry | Apara mordida, bolas de fogo e flechas; o que foi aparado volta |
| Supremo (energia cheia) | Sopro conjunto do herói e de Charlie |

- **Mordida**: ele se ergue e brilha. Aparada, abre a guarda: o golpe leve ou pesado leva o herói até ele, com a própria arma.
- **Sopro em cone**: a barra Fire enche enquanto ele puxa o ar. Um sopro carregado nessa hora o interrompe. Depois, voe para longe do fogo ou gire através dele.
- **Rasante**: ele some, e uma linha vermelha cruza o herói. Gire quando o anel fechar e ele passa direto, aberto.
- **Flechas** de Trent na segunda fase, **colunas de raios** na terceira.

No fim da barra, acerte o golpe pesado quando o anel fechar. Errar devolve um pouco de vida a ele. Quem perde no céu recomeça do céu.

**De volta às ruínas.** Trent luta com uma defesa emprestada por Cronos, que ajuda do alto de uma torre e não pode ser atingido.

- **Defesa**: enquanto a barra `Defence` está de pé, ele quase não sente os golpes e nada o derruba. Golpes, parries e a respiração quebrada a desgastam.
- **Os quatro juntos**: com a barra no fim, o botão do supremo chama os outros três heróis. É um anel para cada um, com o botão dele: Kaiser pesado, Mikhail leve, Thomas esquiva, Shinkai parry. Acertando os quatro, a defesa quebra e Trent fica aberto por 15 s. Errando um, a barra volta a 45%.
- **Rachaduras**: linhas vermelhas correm pelo chão e depois se abrem.
- **Vultos** (segunda fase em diante): saem da neve e agarram. Um golpe desfaz cada um, e o parry também. Preso, aperte sem parar antes do corte de Trent.
- **Onda de luz** (terceira fase): sai da torre. Passe por ela com a esquiva, ou a tela fica branca por um instante.

No fim o elmo se parte. Quem perde nas ruínas perde um braço na cena de derrota. Quem perde pode recomeçar da última parte ou da fase em que caiu.

### The House in Kansas

**Parte 1, a chegada.** Uma caminhada curta à noite, sem luta: só mover, olhar em volta, pular, esquivar e examinar três coisas no caminho. A porta de metal bate com o vento até o herói chegar, e fecha sozinha atrás dele.

**Parte 2, a mesa longa.** Azazel espera sentado, com dezoito cadeiras em volta.

- **A mesa** separa os dois. Uma esquiva passa por cima dela. A 76% de vida ela se parte, e a 48% não sobra nada no meio da sala.
- **O sal** segura o sangue: dentro de um dos quatro círculos, os tentáculos e o estrangulamento não pegam. Cada círculo aguenta três vezes.
- **As cadeiras** que ele atira podem ser aparadas e voltam nele.
- **A casa também é sua.** O botão de agarrar joga a cadeira mais próxima ou um dos quatro lampiões do chão, que deixa óleo queimando embaixo dele. Enquanto ele escuta, perto da mesa, o mesmo botão a vira de lado: nenhum tentáculo passa por ela, até ceder depois de cinco pancadas.
- **O som** guia as fileiras de tentáculos e o cerco: quando ele escuta, fique parado.
- **O lampião se apaga** de tempos em tempos. Os passos dele aparecem como anéis no chão, e ele golpeia onde ouviu você por último. Dê alguns passos e pare, para ele errar, ou apare quando os olhos se abrirem. Andar demais faz uma tábua ranger.
- **O braço.** A 22% ele agarra um herói pela garganta. Thomas segura o fio de sangue, e vento, trovão e fogo atacam o braço esticado, um botão para cada. Dois acertos em três acabam a luta.

**Parte 3, a Sombra do Mal.** A sombra do próprio herói se levanta, vestida de armadura.

- **A barreira** anula fogo, vento e raio: skills de elemento, supremo e rifle não funcionam. Valem golpes, agarrão, contragolpe, parceiros e as skills do corpo (Chute Doentio, Suplex, Clareza, Inconsciência, Cintilação e os passos de defesa).
- **A mancha** no chão é ela. Quando para, o sabre sobe: apare.
- **O eco**, a partir de 72% de vida: um vulto vermelho repete o último corte pouco depois. Apare duas vezes.
- **O teto** cai em pedaços, com um círculo de aviso, e encostar nas paredes queima.
- **O fogo** também a queima. Leve a luta para perto de uma parede em chamas: por 9 s os cortes dela não deixam eco e ela sofre 30% mais dano.

Ela não morre: a armadura se desfaz e não há ninguém dentro.

### Akademia

Batalha 13. É o capítulo `hour` (The Last Hour) da campanha e também o modo `akademia` em `MODES`. O Cronos antigo, do pátio, continua no Duel.

**A subida.** Do rio até o portão da escola, com quatro pistas.

**O pátio.** Três ondas, no máximo três inimigos em pé e um atacando por vez. Alunos possuídos com foice (alcance largo), lanceiras (linha reta: saia de lado) e encapuzados de espada negra, que saem das quatro estátuas de serpente. Cada onda vencida vira ponto de retorno.

**A sala do diretor.** Azazel, a mesma figura do Ritual e de Kansas, numa barra só; a luta acaba a 15%.

- **Linha de sal:** enquanto ela está inteira ele não passa por cima, e o sangue quebra nela cinco vezes.
- **Golpes novos:** a serpente de fogo (aparada, volta nele), a mão que sai do chão e arremessa (saia do círculo) e a chuva de sangue.
- **A 70% os selos falham:** ele toma os dons (nenhuma skill, supremo, transformação ou parceiro) e apaga as cinco velas da estrela. Agarrar perto de uma vela a acende; com as cinco, tudo volta e a guarda dele quebra.
- **A 42% o telhado já se foi:** duas serpentes de uma vez e a chuva.
- **O fim** mostra os três perigos (as torres com alunos, o portal e o Cronos) e leva ao estádio.

**O estádio.** Os três perigos ao mesmo tempo, num campo só. O chefe é o Cronos meio máquina (`forge/fighters/engine.js`): cabeça, sorriso, olhos de relógio e punho direito são dele; o braço esquerdo, o coração, o pé esquerdo e a roda nas costas são engrenagem.

- **Cronos:** os socos que dobram o espaço, engrenagens atiradas (aparadas, voltam nele), uma roda que atravessa o campo pela linha vermelha e uma chuva de engrenagens. Três fases numa barra; a luta acaba a 8%.
- **O portal** enche o tempo todo. Acertar um para-raios aceso tira 40% da carga. Cheio, ele solta o Juízo: raios no campo inteiro, e Cronos recupera vida por cada torre ainda presa.
- **As torres:** quebre a corrente na base. Cada torre aberta devolve a aura, e os alunos passam a golpear o Cronos sozinhos.
- **O canhão de aura:** no fim da barra os três heróis disparam juntos, com um anel para cada um. Dois acertos bastam; com menos, ele se levanta com 16% e a luta continua.

### Gadreel

Pequeno e muito rápido, com a adaga que Azazel lhe deu e energia sombria. Os tentáculos da floresta brotam sob os pés, prendem, fecham em gaiola e chicoteiam das árvores; o chicote aparado fere o próprio Gadreel. A partir da segunda fase, três raízes surgem na clareira e o curam: corte as três para interromper a cura e quebrar a guarda dele. Ele não cai enquanto houver uma viva.

### Appel-Kai

Batalha 14, o capítulo `appelkai` da campanha, em três partes mais uma caminhada (`FOE=procession` no robô, `FROM=roofs` começa nos telhados e `FROM=tower` no confronto). A cidade de Velmara, a regente Ysolde, Ilyan e o brasão dos três arcos são inventados.

**Antes.** A avenida na manhã do desfile, com quatro pistas.

**O desfile.** A regente segue num carro aberto até a prefeitura e o herói a escolta; a barra Regent é a vida dela.

- **Tiros dos telhados:** um anel dourado marca o ponto entre o atirador e o carro. Fique nele e apare quando o anel fechar: a bala volta. O primeiro é um tiro de aviso.
- **Possuídos:** homens de olhos negros saem da multidão e o carro para. São derrubados, não mortos. Quem vai até o carro é parado por qualquer golpe.
- **O tiro negro:** na escada da prefeitura, segure a linha e acerte dois de três anéis, um botão para cada.

**Os telhados.** O atirador foge e o herói vai atrás; a barra Marksman diz a distância, e quem fica longe demais o perde.

- **Vãos e muretas:** pulo (ou esquiva) na beirada salta para a casa seguinte; na mureta, passa por cima. Cair custa vida e volta para a beirada.
- **Tiros correndo:** o dourado se apara e o faz tropeçar; do vermelho se sai. Perto demais, ele some em fumaça negra e reaparece adiante.
- **O terraço:** possuídos seguram a passagem enquanto ele atira da casa da frente.
- **O grande salto:** um anel, pulo, até a prefeitura.

**Sob o relógio.** O atirador luta de perto com o rifle: coronhadas e baioneta (douradas), giro baixo (vermelho), tiros que se aparam e voltam nele (um golpe pesado enquanto mira estraga o tiro). Na segunda fase vêm as sombras sob os pés e a sala cheia de linhas. Ele não morre: sem forças, três anéis arrancam dele a mão que o segura, e Ilyan volta a si.

Há retorno no meio da avenida, depois do terraço, no alto da torre e na segunda fase. Os cenários são `src/world/kai.js` (a rua corre por baixo do carro), `roofs.js`, `belfry.js` e `roads/festival.js`; as partes são `src/combat/parade.js`, `chase.js` e `tower.js`; os números estão em `TUNE.parade`, `chase`, `marksman` e `tower`. O atirador também aparece no Duel.

## O Trickster (oponente secreto)

No Duel há uma carta sem rosto, "???". Ela é revelada quando todos os capítulos da Campanha que têm adversário foram vencidos, e junto com ela o cenário dele, a pequena vila. Ele fica fora do Team Battle e do Boss Rush.

- Salta o tempo todo, inclusive por cima de você e para longe quando você ataca.
- A cada um ou dois ataques tira outra arma do nada: as dos heróis e dos outros personagens, todas as de `props.js` e o martelo de brinquedo dele. Ouro se apara, círculo vermelho se esquiva; algumas armas são arremessadas, atiram ou puxam você.
- Entre os golpes, brinca: teleporta você, troca de lugar, congela (aperte ataque para soltar mais cedo) e dá um "boop", inverte os controles, encolhe você, joga cascas de banana e derruba uma bigorna.

Há um código secreto: na tela de título ou no menu principal, cima, cima, baixo, baixo, esquerda, direita, esquerda, direita, B, A (setas e letras no teclado; direcional ou analógico e botões B e A no controle). Vale até a página ser recarregada.

Para testar sem jogar a campanha, no console do navegador:

```js
localStorage.setItem('vat-campaign', JSON.stringify(['door','ouroboros','babel','hades','one','dragons','kansas','prison','beast','hour']))
```

Comportamento em `src/combat/trickster.js`, modelo em `forge/fighters/trickster.js`, cenário em `src/world/village.js`.

## Caminhadas

Na campanha e nos modos de história, cada batalha começa a pé: um trecho de um a dois minutos sem luta, até a arena. Há três ou quatro objetos para examinar com o botão de golpe leve, marcados por um losango que gira. Cada um conta uma coisa do lugar e dá uma pista sobre o chefe. As pistas achadas ficam na tela de pausa. Segurar o botão de carregar aura pula direto para a luta. No capítulo 7, só a primeira parte (a ponte) tem caminhada: o céu e as ruínas continuam direto da luta. Duelo, Batalha em Equipe, Boss Rush e Treino não têm caminhada, e quem perde recomeça na luta.

| Antes de | Caminho | O que se vê |
|---|---|---|
| Cronos (antigo; fora da campanha desde a batalha 13) | The Street That Stopped | Uma rua parada no tempo: chuva, escombros e um carro presos no ar |
| Ômega | The Access Tunnel | O túnel na montanha, o dormitório, o arsenal saqueado e as jaulas vazias |
| White Thunder | The Nest of Charlie | A escadaria por fora da torre, o ninho e a sombra do dragão passando |
| Ritual of Ouroboros | The Broken Bridges | Ilhas flutuantes, pontes quebradas e runas que acendem a cada passo |
| Guardian | The Ferryman's Quay | A caverna das almas na pedra, as moedas e o barco vazio |
| Cronos jovem | The Avenue | A avenida em ruínas, com a fenda abrindo no céu |
| The One | The Streets With Eyes | Becos vigiados, alto-falantes e janelas que se apagam quando você chega |
| Trent | The Mountain Trail | A subida da montanha na neve, um acampamento abandonado, a cidade lá embaixo e o dragão negro passando |
| A Prisão Enterrada | The Temple Road | A descida em espiral por dentro do templo antigo, a corrente gigante no meio do poço e a luz que fica para trás |
| A Besta de Kansas | In Its Wake | O rastro dela pela cidade: casas derrubadas, incêndios, pegadas enormes e a silhueta no mar |
| Akademia | The Hill Road | A ponte sobre o rio, a encosta com corujas e o portão da escola |
| Rhadamanthus | The Pilgrims' Path | A trilha dos peregrinos ao lado do abismo, com o juiz sentado na montanha ao fundo |
| Appel-Kai | Before the Parade | A avenida na manhã do desfile, com as barracas sendo montadas |
| Azazel | A floresta de Kansas | A caminhada de sempre, agora com três pistas |

## Chefes

| Chefe | Cenário | Como vence |
|---|---|---|
| Cronos (Duel) | Pátio em ruínas | Três barras de vida e uma execução final. Na última hora, uma vez por luta, ele volta o relógio e recupera a vida perdida nos últimos segundos: um golpe forte durante a volta para os ponteiros |
| Ômega | Bunker invadido, 12 a 15 de janeiro de 2022 | Uma barra só: a luta acaba quando ele chega a 30%. Ele não morre, ele se retira. Quando se ajoelha no centro ninguém o toca, mas quatro espelhos enchem a sala: quebrar o que guarda o fogo dele interrompe o golpe, quebrar outro solta vidro em quem quebrou |
| White Thunder | Topo da Torre de Babel, com a Cidade Dourada ao fundo | Duas fases, uma barra para cada: sozinho com a adaga, depois montado no dragão Charlie. Os golpes ferem Charlie primeiro; quando a barra dele acaba, ele cai e dá para subir (golpe pesado) e lutar nas costas dele, acima das nuvens, por 24 s. Lá em cima, quem é empurrado para fora fica pendurado: aperte para subir antes que ele pise na sua mão (duas pisadas e você cai). Ele se rende |

### Ritual of Ouroboros

Ômega volta para completar uma invocação. Embaixo da vida dele há a barra do ritual, e a serpente desenhada no chão se fecha junto com ela.

- Bater em Ômega segura a barra; derrubado, ele não conjura. Sozinho por 2,5 s, ele acelera.
- Quando ele conjura no círculo, a barra dispara. Um golpe pesado, ou alguns leves, quebra o canto.
- O livro verde solta serpentes. Aparar uma manda ela de volta.
- A borda é aberta: correr não derruba, mas esquivar ou apanhar perto dela sim. As pedras em pé seguram.

A luta sai do topo de três jeitos, e todos levam para dentro da torre:

| Como sai | O que acontece |
|---|---|
| Barra cheia | Azazel é invocado, o piso cede e você cai |
| Queda da borda | Ômega desce atrás. A barra termina sozinha, sem ninguém para segurar, e Azazel chega |
| Ômega a 30% | Ele completa o ritual com as últimas forças, e Azazel chega com 80% da vida |

**Azazel** caça pelo som. A barra Noise mostra se ele ouve você.

- Quando ele leva a mão ao ouvido, **fique parado**: os tentáculos vão para onde houve barulho.
- As veias que nadam no chão seguem seus passos e podem ser aparadas.
- O estrangulamento fecha junto com o círculo: esquive nessa hora. Se ele pegar, aperte os botões sem parar ou chame um parceiro.

Ele não morre. A 35% começa a derrubar a torre, e resta fugir.

**A fuga** é uma corrida escada abaixo, com o sangue logo atrás:

- **Buracos** de borda acesa: esquive para saltar.
- **Círculos** vermelhos: uma pedra vai cair ali.
- **Tentáculos** fecham um lado da escada: passe pelo outro.

No pé da torre, um portal leva ao bunker, e a porta se fecha. Quem perde recomeça da parte em que caiu.

### Claws of Hades

**O Guardião** é um gigante preso por quatro correntes, cada uma com uma palavra: 雷 (trovão), 水 (água), 風 (vento) e 黒 (negro). Não dá para lançar nem agarrar ele.

1. Quebre a postura dele, com parries e golpes. Ele também cai sozinho a cada quarto da vida.
2. Aperte o golpe pesado para segurar a corrente e aperte o golpe leve sem parar para puxar. Se demorar 5 s, ela escapa.
3. A palavra da corrente entra nos golpes dele: raios onde você está, uma onda do rio que atravessa o chão (esquive para dentro dela), um vento que puxa você.

Na quarta corrente os braços são arrancados e ele cai.

**Cronos**, na Cidade da Estrela Cadente, é mais novo e mais fraco que o do pátio:

- **Socos que dobram o espaço:** ele soca o ar e o punho sai por um buraco perto de você. Apare no brilho dourado. Aparar o último de uma sequência leva você pelo buraco até a frente dele.
- **Punhos de vento:** voltam nele se forem aparados.
- **Palavras no ar:** 炎 acende o chão, 縛 fecha um círculo que prende (esquive na hora, ou aperte os botões para se soltar) e 刻 deixa um círculo em que você corre devagar. Um golpe pesado enquanto ele escreve quebra a palavra.
- **Palma:** a onda cega e arremessa. Esquive para dentro dela.
- **Seis torres:** na última fase cada torre dispara um raio que cruza o chão.

Ele não morre: a 12% da vida, foge pela própria dobra. Quem perde aqui recomeça da cidade.

**Mamon** assistia à luta pela fenda do céu e desce quando Cronos foge. O braço direito dele é uma lâmina vermelha:

- **Primeira fase, um braço só:** cortes muito rápidos que sempre terminam num golpe grande. Apare o último e ele fica aberto. Às vezes ele some e corta por trás.
- **Braços abertos:** ele está esperando o golpe. Quem bate nessa hora é respondido na mesma hora. Espere ele baixar os braços.
- **Segunda fase, dois dedos:** cortes à distância que podem ser aparados, uma caixa de linhas em volta de você seguida de outra que cruza o meio, e uma flecha de fogo que segue você, para e queima.
- **Última fase, o altar:** ele crava a lâmina no chão e as linhas cortam o piso uma atrás da outra. Não pare em cima de nenhuma; apare o golpe que vem depois.

Ele não cai: a 35% da vida se cansa e some no meio da luta. Quem perde aqui recomeça do Mamon.

### The Beast of Kansas

São três partes, o capítulo 10 da campanha: o porto, a queda da cidade e o que há dentro da Besta.

A Besta é grande demais para caber no cais: fica do lado de fora e avança com as mãos, a cabeça e as caudas. **Bata no que ela deixar no chão.** Um anel dourado marca a parte ao alcance.

| Golpe | O que fazer | O que fica aberto |
|---|---|---|
| Patada, uma ou várias | Saia do círculo vermelho | A mão |
| Garras de lado (dourado) | Apare | A mão, se o último for aparado |
| Mordida | Saia da faixa no chão | A cabeça |
| Varrida das caudas | Esquive quando o anel fechar em você | |
| Caudas do céu | Não pare de andar | A última cauda |
| Salto | Saia dos círculos e esquive através da onda | As duas mãos. Ela muda de lado |
| Névoa que cerca, da segunda fase em diante | Espere o brilho dourado e apare a mão | A mão |
| Mão sobre três pessoas cercadas | Fique junto delas e apare a mão (dourado) | A mão |
| Raio vermelho, da terceira em diante | Esquive através dele quando o anel fechar | A cabeça, por mais tempo |

- **Suffering:** a segunda barra sobe quando a Besta atinge civis e soldados e quando um pedaço da cidade cai. Quanto mais cheia, mais rápida e forte ela fica; cheia, enlouquece por alguns segundos. Salvar as pessoas e golpear a coluna fazem a barra descer.
- **Ela aprende:** da segunda fase em diante, um golpe repetido demais faz a Besta recolher a parte que estava no chão. Varie.
- **A cidade cai:** o portão, a torre e o morro do castelo, um a cada troca de fase.
- **A coluna:** na primeira fase, guarda quebrada abre a execução comum. Depois disso, o golpe pesado lança a corrente de gancho de três pontas. No alto, bata sem parar, esquive ou apare as caudas quando o anel fechar e termine com o golpe pesado. Dois erros derrubam o herói.

O supremo dos três heróis tem uma cena própria contra ela.

**Dentro dela.** A 14% da vida a Besta agarra o herói e o engole. Só se morre por dentro: três raízes seguram o coração. Corte as três (um golpe dourado devolvido corta fundo), bata no coração exposto e, no fim, aperte o golpe pesado quando o anel fechar. Ali dentro ninguém pode ajudar, então não há troca de personagem nem parceiro. Quem perde recomeça de dentro.

**O fim.** A Besta se desfaz em luz e chuva e sobra Martie, um menino numa cadeira de rodas. Nenhum golpe é dado nele: o cabelo escuro fica loiro, ele olha o céu, fecha os olhos, e a chuva para.

### The Beast in the Cell

Batalha 18, o capítulo `cell` da campanha e o modo de mesmo nome. A entrada é o alçapão: um olho abre lá embaixo.

**Parte 1, a Besta.**

A besta é a de Kansas, contida: pequena, amarela e acorrentada, num porão redondo em que não há para onde ir.

| Golpe | O que fazer |
|---|---|
| Patadas e mordida (dourado) | Apare; aparar a última abre a riposta |
| Investida (círculo que corre com ela) e salto | Esquive |
| Caudas em volta | Saia do círculo ou esquive quando o anel fechar |
| Choro | Um anel de som varre a sala: atravesse-o com a esquiva. Um golpe pesado enquanto ela puxa o ar corta o choro. Quem é pego fica atordoado: aperte os ataques para se soltar antes, porque a investida vem em seguida |

A 55% da vida a corrente arrebenta e ela passa a saltar e a chorar duas vezes. A 6% ela se encolhe num canto.

**Parte 2, o aliado doente.** Desce pelo alçapão o próximo herói do time (sozinho: Thomas, ou Shinkai se o jogador for o Thomas), tosse, abre um olho verde e puxa o machado. Enquanto está doente ele sai dos parceiros; os outros continuam valendo. A Besta fica no canto, só olhando.

| Golpe | O que fazer |
|---|---|
| Cortes e gancho de machado (dourado) | Apare; o último abre a riposta |
| Soco de energia verde (investida) | Saia da frente ou esquive |
| Soco no chão | Saia do círculo e atravesse a onda |
| Tosse | Não é golpe: é a abertura. Cada acerto vale 35% mais |

Vencido, ele não morre: ajoelha, o verde sai dele e a Besta para de chorar. Quem perde recomeça da parte ou da fase em que caiu. Para testar: `FOE=cell npm run test:duel`, ou `play.html?cell` (`&hero=thomas`). Código em `src/combat/cell.js` e `turned.js`, corpo em `src/characters/caged.js`, cela em `src/world/oubliette.js`, números em `TUNE.cell` e `TUNE.turned`.

### Breach of the Eclipse

São três partes seguidas. Em Duel, The Icebound e The Hooded One também aparecem sozinhos.

- **A mina, The Icebound:** lento, com uma porta de mina no braço. De frente ela segura quase tudo. Ela baixa quando você apara o último golpe de uma sequência, bate nas costas, faz a investida dele acabar na rocha ou acerta quatro golpes fortes.
- **O acampamento:** aguente até o Sol sumir. A barra Eclipse e a Lua no céu andam juntas; com o campo vazio, o céu anda mais depressa. Alguns soldados largam você para cortar a torre do telescópio ou apagar as fogueiras, e qualquer golpe os interrompe. Se a torre cair, a batalha acaba.
- **Mordida Gélida:** o frio enche a barra Cold. Cheia, ela deixa o herói lento e tira vida aos poucos, sem matar. Perto de uma fogueira acesa a barra esvazia. Fogueira apagada: fique um segundo e meio ao lado dela.
- **The Hooded One:** quando os relógios andam, ele vai usar o tempo. Conte três batidas: ou ele está nas suas costas (apare), ou lâminas de gelo param no ar em volta de você (saia do círculo).
- **As cópias:** só o verdadeiro tem brilho dourado e som. Aparado, ele perde boa parte da postura.
- **O refém:** não ataque, não defenda e não chegue perto. Ele solta a pessoa e aparece atrás de você depois de três batidas; aparar esse golpe quebra a guarda dele.
- **A brecha aberta:** na última fase ela puxa tudo; corra para longe. Uma faixa dourada mostra de qual fenda ele sai.
- **O último golpe** é um anel, e pode ser repetido até acertar.

### The Frontier

Três partes: a ponte, o portão e a sala do trono. Antes da primeira, a caminhada The Pilgrims' Path.

**Parte 1, a ponte.** Rhadamanthus é um colosso alado cravado na montanha. Como a Besta, fica fora da arena: **bata no que ele deixar no chão** (um anel dourado marca).

| Golpe | O que fazer |
|---|---|
| Punho (círculo vermelho) | Saia do círculo; a mão fica no chão e pode ser golpeada |
| Garras de lado (dourado) | Apare; aparar a última derruba a mão |
| Sentença (colunas que seguem o herói) | Não pare |
| Lajes que tremem | Saia delas antes que caiam. Quem cai volta à ponte e perde vida |
| Ecos dos chefes vencidos | Cronos e Ômega: apare. White Thunder: saia dos círculos |
| "Your own blow": o vulto do próprio herói | Apare |
| Thunderbird negro | Saia da linha; quando mergulha dourado, apare e ele volta no juiz |

Com a guarda quebrada a cabeça cai na ponte e abre a execução. A cada fase um trecho da ponte desaba de vez. No fim a montanha se abre e o vento faz a estrada até o castelo.

**Parte 2, o portão.** O Guarda Real (espada) e o Carrasco (machado) juntos; só um ataca por vez. O golpe no chão do Carrasco só se evita saindo do círculo.

**Parte 3, Sirius.** Socos e investidas (dourado, aparar), explosão (círculo), lasers mirados pelos olhos (aparar devolve), uma linha vermelha arrastada pelo salão (esquive através dela) e, no fim, uma grade de linhas. Se a mão dele fechar quando o anel se apertar, o herói sai pela janela e volta escalando a parede de fora, um botão por apoio, desviando do laser. Vencido, ele é redimido: o cabelo escurece e cai uma lágrima negra.

Quem perde recomeça da parte ou da fase em que caiu. Para testar: `FOE=rhadamanthus npm run test:duel` (`FROM=royal` ou `FROM=sirius`). Números em `TUNE.judge`, `court`, `headsman` e `sirius`.

### Tournament of the Coliseum

Batalha 20, o capítulo `coliseum` da campanha. Oito lutas seguidas, um contra um, só com as mãos nuas dos dois lados, cada uma num dos cinco ringues, com juíza e plateia. Na campanha leva um herói só. Também abre direto por `play.html?coliseum`, e cada lutador aparece no Duel.

| Luta | Adversário | Como luta |
|---|---|---|
| 1 | Ray Dux, campeão do Vento | Palmas, chutes e uma rajada que volta se aparada; vermelhos: calcanhar em salto e ciclone |
| 2 | Kung Lee, kung fu | Palmas, rasteira e chute da garça. **Ilusão:** atravessar um golpe dele com a esquiva o faz atacar a sombra, aberto |
| 3 | Allan Vance, boxe | Sequências rápidas; o golpe no fígado é vermelho |
| 4 | Connor, briga de rua | Soco pesado, cotovelo e joelho; cabeçada e investida são vermelhas |
| 5 | Bowie Wick, dança | Chutes girando; rasteira e estrela são vermelhas |
| 6 | Clint, o grandalhão | Lento e pesado, difícil de quebrar. **Abraço de urso:** aperte um ataque sem parar para sair |
| 7 | Gracie, jiu-jitsu | Mergulho nas pernas e **chave de braço**: esquive, ou aperte um ataque sem parar |
| Fim | Azrael | Não está na lista. Três partes numa barra só |

**Azrael.** Na primeira parte, só as mãos; na segunda, raios vermelhos (um atirado, que volta se aparado, e outros que caem onde o herói está) e uma explosão em volta dele; na terceira, os jarros de água arrebentam e ele eletrifica as poças: quando ficarem vermelhas, pise em pedra seca.
- **Ligamentos:** o agarrão vermelho rasga o braço (golpes mais fracos e lentos) e o chute baixo, a perna (corrida lenta, esquiva cara). Passa em 9 s.
- **Feitiço de Domínio:** a 10% de vida ele se levanta, a juíza fecha uma cúpula azul sobre ele, e o herói o empurra de volta com o golpe pesado quando o anel fechar (errar só repete). Ele é selado, não morre: volta no fim da história.

- **Entre as lutas:** a vida não volta, e a aura acumulada passa para a próxima. Perder oferece recomeçar da luta perdida (contra o Azrael, também da parte), ou do começo.
- **Mãos nuas:** a arma equipada dá lugar ao estilo desarmado do herói. Ficam fora rifle, picareta, gancho, escudo, sal, Disparo Elétrico, Lâmina da Irmandade e a lâmina Azrael (na Forma Dourada o espaço 1 vira Caça-Relâmpago e o 2 mantém a carta equipada). O equipamento salvo não muda.

Código: `src/combat/coliseum.js` (a `task` `Bout`, a ordem, o agarrão, a ilusão, a água, os ligamentos e o clímax), `src/combat/coliseumFighters.js` (golpes e números), `src/anim/coliseumClips.js`, `src/world/coliseum.js`; modelos `col*`. Testar uma luta: `FOE=colray FROM=colazrael npm run test:duel`.

### The Buried Prison

São três partes: a descida, o Módulo T e a Sombra do Mal.

**Parte 1, a descida.** O golpe pesado faz tudo: puxa alavancas, pega objetos, acende tochas.

- **Três símbolos:** no fundo de três celas há um símbolo com um, dois ou três riscos. Os riscos dizem em que ordem puxar as alavancas do portão. A ordem muda a cada partida.
- **Câmara de tortura:** cada alavanca acende ou apaga a própria lâmpada e as vizinhas. O portão abre com as três acesas. A uma delas falta o cabo, que está na dama de ferro.
- **Escuridão:** longe do fogo a barra Darkness enche e ele ataca. Uma tocha acesa o afasta, mas dura 26 s.
- **O vulto:** quando os olhos piscarem em dourado, apare, ou bata nele quando chegar.

**Parte 2, Módulo T.** Primeiro ele ataca das sombras: cada investida devolvida quebra uma das três algemas. Depois ele se transforma na besta cinza.

- **Investida:** uma linha no chão segue você e depois para. Se houver uma corrente no caminho, a linha fica dourada: deixe ele correr. A corrente o derruba e abre a execução. Uma corrente quebrada volta depois de 15 s.
- **Sem corrente no caminho,** ele bate de cabeça na parede, arromba a cela e fica tonto por um instante.
- **Garras** podem ser aparadas; o salto e a cauda, só esquivados. A pedra que ele atira volta nele se for aparada.
- **Rugido:** uma onda e círculos vermelhos no chão. Na última fase ele investe três vezes seguidas.

A 10% da vida ele não morre: a energia vermelha da Besta de Kansas toma conta dele e ele foge pelo poço.

**Parte 3, Sombra do Mal.** O elevador desce até uma plataforma suspensa por correntes, e a ponte se recolhe. Ela luta sem o sabre e sem barreira.

- **Borda aberta:** quem cai agarra a escada e sobe de volta, e perde vida. A queda nunca mata.
- **Chute:** arremessa. Fique com o meio da plataforma nas suas costas, ou apare.
- **Agarrão:** esquive quando o anel fechar. Se ela pegar seu pescoço, aperte o golpe leve sem parar antes que ela solte você no abismo.
- **Hammer of Thor:** ela salta e cai com os dois punhos. Saia do círculo e bata enquanto ela está curvada.
- **Fase 2:** o anel externo da plataforma desaba. **Fase 3:** ela ataca de três lados seguidos.

No fim ela desaparece, como em Kansas.

Quem perde recomeça da câmara, da escuridão, do Módulo T, da besta ou da plataforma, conforme onde caiu.

O limite de Ômega é `TUNE.omega.winAt` em `src/combat/tuning.js`.

### Castle Machiavelli

São seis partes seguidas. Em Duel cada chefe também aparece sozinho.

- **Masmorras:** grupos de guardas com alabarda e, no fim, a Turnkey. Quando ela abre os braços, saia do círculo: ela prende a sua arma. De mãos vazias você ainda luta, e um golpe que acerte a criatura devolve a arma.
- **Salão do domo:** o exército fica do lado de fora do vidro e alguns soldados entram por vez. Depois vem **Bruce**, rápido, com katana de perto e facas de longe. Dentro da fumaça ele some: um brilho e uma nota avisam de onde vem o golpe. Uma faca aparada volta para ele.
- **Cripta, Alkor:** estrelas, varinha e uma katana escondida. Quando a varinha cai, apare. A barra Skull é a caveira bebendo a energia do herói: cada uma das quatro luzes apagada devolve um pouco, as quatro juntas a esvaziam. Cheia, ela explode no meio da sala: corra para a parede.
- **Príncipe Agouro e Alice:** um fio liga os dois, e enquanto ele existir a vida de Agouro não passa de 35%. Alice não tem vida, só guarda. Quebre a guarda dela e corte os três fios quando cada anel fechar. Um erro devolve parte da guarda. Quando ela ergue as mãos, esquive no fim do anel; se pegar, aperte sem parar. A primeira vez sempre pega, e pega os três heróis juntos.
- **O último golpe** é um anel. Alice é libertada, não morta.
- **A fuga:** salte os buracos com o pulo (ou a esquiva), saia dos círculos e passe pelo lado livre quando uma coluna tombar.

### The Hunts

O capítulo `hunts` é um acampamento de caçadores. No mural há seis casos; o herói anda até uma folha, lê (golpe leve) e parte (de novo). Os cinco primeiros em qualquer ordem, o último depois deles. O progresso fica salvo (`localStorage`, chave `vat-hunts`) até a tempestade cair; aí o mural é limpo e o capítulo fica vencido. Com um time, a outra barraca troca quem vai na frente, e todos descansam no acampamento. Perder oferece recomeçar da caçada (no Hudson, também do rio; na tempestade, também do voo, na mesma sessão).

Cada caçada tem um lugar, pistas (andando, com o golpe leve) e uma criatura. Na luta, o golpe pesado mexe no que estiver perto (marcado em dourado).

| Caso | O que se faz |
| --- | --- |
| Wendigo e Serpente do Hudson | Ler os rastros e atravessar para o Reino das Trevas (preto e branco, a água parada), onde a trilha leva ao ninho. O Wendigo chama as crias; o golpe nas costelas (vermelho) pode prendê-lo num tronco morto. Vencido, volta ao ninho: quatro montes de sal e o selo 封. No rio, a Serpente, com o Cavaleiro Sem Cabeça ao lado (2º parceiro). Ela pode morrer, ou ser salva quebrando as três estacas que seguram a fábrica |
| Mina de Hemlock | Expulsar o Squonk (três vezes), que chora: nas poças a tristeza enche até o herói dormir. Depois levar o ovo ao ninho com o Thunderbird atacando; um golpe derruba o ovo. Balas não o afetam. Ninguém morre |
| Frogman | Quatro tablados sobre a água. Quando ela zumbe, suba num deles; aparar a vara enquanto ele está na água devolve a descarga. Três casulos para abrir, sacos de sangue com girinos |
| Piasa | As escamas seguram a lâmina. Acenda os dois para-raios e atire através deles (com o rifle de caça montado, ou o do Mikhail) enquanto o Piasa cruza por trás: ele cai e fica vulnerável. Ele derruba a torre |
| Wendigo Primordial | Pegue uma pedra azul (golpe pesado) e jogue (agarrão): 冷 abre o peito. O frio das skills também serve. A Tropa do Shogun cruza em três ondas de seis (fique entre as faixas) e os bisões só não passam atrás das rochas, e atropelam o chefe |
| Thunderbird corrompido | Na vila, o olho abre quando ele cambaleia (apare o último golpe); os raios derrubam as caixas d'água. A meia vida o Thunderbird dourado da mina volta e leva o herói: desviar dos anéis vermelhos, aparar o mergulho no anel e cravar três vezes no olho |

Atalho para testar uma etapa: `play.html?hunt=hudson&hero=thomas` (`camp`, `hudson`, `mine`, `swamp`, `piasa`, `snow`, `storm`; `team=thomas,mikhail`; `reset=1` limpa o mural). Vale também no jogo publicado.

Código em `src/combat/hunts/` (uma `task` por caçada sobre `base.js`; as entradas de `BOSSES` em `index.js`), cenários em `src/world/hunts/`, corpos feitos em código em `src/characters/hunts/`, e os humanoides em `forge/creatures.mjs` (`node forge/creatures.mjs`, sem Blender). Números em `TUNE.hunts`.

### Open World

Os três começam dentro da montanha, num acampamento com uma forja, numa passagem que a atravessa: a boca norte dá para a terra da Árvore, a sul para o outro lado. Nenhum caminho é marcado: a Árvore dourada, a fumaça da fazenda e as torres do castelo servem de guia, e o mapa (M) só mostra por onde já se andou. O progresso fica em `localStorage`, chave `vat-wild`; **Begin again**, na pausa, apaga tudo.

**Os três em campo.** Os parceiros andam e lutam ao lado do jogador; os botões de parceiro (C e X) trocam na hora quem se controla, também no meio da luta. Quem cai pode ser levantado de perto (golpe leve). Se os três caem, voltam ao último acampamento e as almas ficam no lugar da queda até alguém buscar. H bebe do frasco, que enche no acampamento.

**Andar.** Espaço pula (passa por cercas e muretas), Shift segurado corre mais rápido (dentro de um combate, gasta estamina) e F esquiva.

**Itens.** No mundo aberto Mikhail leva rifle, corda e picareta, Shinkai o rifle, e Thomas a teia e o sal; saves antigos recebem os itens nos espaços vazios. O alcance da mira e da corda é maior que nas arenas, e a corda também sobe em pontos altos. A trava (Tab ou R3) liga sozinha quando começa uma luta.

**Cavalos perdidos.** Há cavalos soltos pelo mapa. Perto de um, o golpe leve monta. Montado: o direcional guia, Shift (ou segurar a esquiva) galopa, Espaço pula e o golpe leve desce. Um golpe pesado do inimigo derruba o cavaleiro. Os parceiros somem enquanto se cavalga e voltam ao desmontar.

**Planar.** Caindo de um lugar alto, Mikhail abre os braços e plana no vento, sem dano na queda. Empurrar para a frente mergulha, puxar para trás freia, e o pulo (ou a esquiva, no teclado) solta.

**Crescer.** Almas compram níveis (Strength, Vigor, Agility, Spirit); pontos encontrados pelo mundo abrem a árvore de habilidades de cada um; a forja melhora qualquer arma e cria duas (Lança de Geada, Machado de Chifre); relíquias aumentam a vida. As armas deste modo só valem nele.

| Lugar | O que se faz |
| --- | --- |
| Fazenda Snape | Casas abandonadas e sombras. Remexer os túmulos até achar o túnel, onde está a Espada de Osso. O celeiro abre para outro mundo, com a casa ao fundo; a porta expulsa os três e o fogo começa no centro da vila. Tocar nele leva ao Hollow, a dimensão roxa, e à plataforma de **Satã** |
| Castelo Salazar | O pátio tem três mecanismos que obedecem a uma ordem (as notas dizem qual) e um elevador sem energia. Por enquanto termina aí |
| Cidade na neve | Inimigos de gelo e quatro braseiros para acender; o Cavaleiro Congelado anda por perto |
| Cidade murada | **Bloqueada por enquanto.** Uma cidade de fronteira abandonada: rua de lama, casas de madeira escura, uma casa alta e clara no fundo e uma roda de ferro quebrada, vista pelas grades do portão. A história já escrita (um fica preso, dois são jogados longe, **Mamon**) volta com `CITY_LOCKED = false` em `src/world/wild/walled.js` |
| A Árvore | Vista de toda parte; dá para andar pelas ruínas em volta, mas o portão ainda não abre |

**O sul.** Pela boca sul da passagem, uma trilha desce a montanha para o lado oposto ao resto do mapa. A barreira roxa e as ravinas fecham as bordas.

| Lugar | O que se faz |
| --- | --- |
| Torre do Feiticeiro | A torre gigante. O mercador na porta compra e vende materiais, armas, relíquias e sementes douradas |
| Floresta dos Caçadores | Acampamentos, torres de vigia e armadilhas. No meio, numa clareira, a árvore velha com a marca de um corte no tronco |
| Pedra Azul | O pedestal cercado de pedras. Tocar na luz leva ao **Castelo Infinito**: demônios desde a primeira sala e o Senhor do Castelo no fim |
| Ravinas | Rachaduras na rocha, com uma única ponte de pedra |
| Barreira roxa | Uma parede de energia de distorção no ar, a sudoeste. Ninguém passa |

Há dia, noite e clima (à noite aparecem mais sombras), segredos fora do caminho e três chefes errantes: Gravekeeper, Frozen Knight e Antlered One, este só à noite.

`play.html?wild=1` vai direto; `wild=farm`, `castle`, `snow`, `city`, `tree`, `tower`, `hunt`, `shrine`, `infinity`, `sata` ou `mamonwild` começa em cada lugar, com `hero=thomas` e `reset=1`. O modo está em `src/combat/wild/` (regras, chefes, progresso), `src/world/wild/` (terreno e lugares) e `src/ui/wild.js` (telas).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/game.js` | Estados do jogo, câmera, hitstop, perigos da arena |
| `src/combat/` | Jogador, chefe, lista de ataques e `tuning.js` com todos os números |
| `src/anim/` | Poses por alvo de mão e pé, clipes e mistura |
| `src/combat/bosses.js` | Um registro por chefe: golpes, clipes, fases, textos, cenário |
| `src/characters/` | Elenco (`roster.js`), esqueleto de 56 ossos com IK, tecido e rosto |
| `fighters/` | Um diretório por personagem: `fighter.json`, `model.glb`, `folds.webp`, `splash.webp`, `face.webp` |
| `forge/` | A oficina que fabrica os modelos. Não vai para o jogo |
| `src/render/` | Cel shader, sombras e pós-processamento |
| `src/combat/journey.js`, `src/world/walk.js`, `src/world/roads/` | Caminhadas antes das batalhas: pistas, câmera e um arquivo por estrada |
| `src/world/vista.js`, `src/world/kit.js` | Fundos grandiosos das arenas e as peças para montá-los |
| `src/vfx/`, `src/world/`, `src/ui/`, `src/core/` | Efeitos, arena, interface, entrada e áudio |

`lab.html` mostra modelos e poses: `lab.html?items=shinkai:idle:0:20,cronos:A:0:0&d=5`.

Leia também [docs/ROSTER.md](docs/ROSTER.md) (novo personagem ou chefe), [docs/SHADERS.md](docs/SHADERS.md) e [docs/TUNING.md](docs/TUNING.md).

## Som

Os efeitos sonoros são gravações em domínio público (CC0): os arquivos ficam em `sounds/` (créditos em `sounds/CREDITS.md`), são gerados por `node tools/sounds.mjs` e tocados por `src/audio/foley.js`; o que cada efeito do jogo empilha fica em `src/core/audio.js`. As chamadas soltas de `tone` e `noise` nos chefes também caem em gravações, escolhidas pelo formato do som. A trilha é sintetizada na hora com WebAudio: os instrumentos em `src/audio/synth.js` e a trilha orquestral em `src/audio/score.js`. Cada chefe tem um tema em `THEMES`, com a chave igual ao id dele: andamento por fase, acordes, percussão, instrumento solista e melodia. Chefe novo sem entrada toca o tema base.

## Teste automático

`tools/bot.mjs` joga o duelo inteiro sem tela. Precisa do servidor na porta 5199 (`npx vite --port 5199`) e do Playwright.

```bash
FOE=omega HERO=thomas SKILL=.04 npm run test:duel
```

`node tools/play.mjs tools/prison.mjs` joga The Buried Prison com os enigmas (`AT=49` começa na escuridão, `DEN=1` no Módulo T, `RIM=1` na plataforma). `TEAM=thomas,mikhail` leva um time e `FOES=cronos,omega` põe vários chefes. `FOE=ritual` joga o Ritual of Ouroboros, `FOE=kansas` atravessa a floresta de Kansas e luta com Azazel (`FROM=reaper` começa na mesa), `FOE=trent` a Battle of the Dragons (`FROM=wyrm` começa no céu, `FROM=fallen` nas ruínas), `FOE=hades` o Claws of Hades, `FOE=beast` a Besta de Kansas, `FOE=castle` o Castle Machiavelli (`FROM=claw`, `muster`, `bruce`, `alkor`, `agouro` ou `flight`), `FOE=eclipse` a Breach of the Eclipse (`FROM=camp` ou `hooded`), `FOE=rhadamanthus` The Frontier (`FROM=royal` no portão, `FROM=sirius` no trono), `FOE=square` joga The One (`FROM=one` começa na parte 2), e `PACE=24` faz o robô atacar menos. `HUNT=mine node tools/play.mjs tools/hunts.mjs` abre uma etapa das Caçadas.

## Créditos

O corte do casaco dos três heróis tem como referência visual "Hunter Set | Bloodborne", de vishnevsky.yaroslav no Sketchfab (CC BY-NC 4.0). Nenhuma malha ou textura desse modelo está no jogo: as peças são cortadas em `forge/kit/hunter.js`.

A anatomia, os rostos e o cabelo do Thomas partem dos avatares de exemplo do VRoid `HairSample_Male` e `Sakurada_Fumiriya` (CC0, conforme os metadados dos arquivos), do repositório `madjin/vrm-samples`. O arquivo compacto em `forge/base` é gerado por `forge/pack_base.py`. Os quatro kanji das correntes vêm da fonte Yuji Boku (OFL), convertidos em desenho em `src/world/seals.js`. Fontes: Grenze Gotisch e Barlow Condensed (OFL).

## Baixar, instalar e atualizar

- **Aplicativo** (`desktop/`): instalador com o jogo inteiro. Abre dos arquivos do computador; ao iniciar compara o `assets.json` do site e baixa só o que mudou. Sem internet, joga a versão que já tem. O instalador é gerado pelo GitHub Actions (`desktop.yml`) e fica em Releases, na entrada "Baixar o jogo". F11 alterna tela cheia. Para testar aqui: `npm run build && cd desktop && npm install && npm start`.
- **Navegador**: o site guarda o jogo no aparelho (`sw.js`, `src/core/update.js`) e pode ser instalado como app.

Atualizar os jogadores é só publicar na `main`, como sempre.
