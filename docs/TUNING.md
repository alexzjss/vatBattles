# Guia de ajuste

Tudo fica em `src/combat/tuning.js`. Tempos em segundos, distâncias em metros.

## Parry

| Valor | Padrão | Efeito |
|---|---|---|
| `parry.perfect` | 0,15 | Antecedência máxima para o parry perfeito |
| `parry.late` | 0,045 | Tolerância depois do impacto |
| `parry.guard` | 0,32 | Até aqui vira bloqueio, com parte do dano |
| `parry.spamWindow`, `spamScale` | 0,50 e 0,55 | Apertar repetidamente encolhe a janela |
| `parry.riposteWindow` | 1,0 | Tempo para a riposta |
| `boss.tell` | 0,44 | Antecedência do brilho dourado |

Há uma só dificuldade para todos, entre média e difícil (`DIFF` em `tuning.js`): a janela é multiplicada por 0,86, o dano recebido por 1,25, a proteção da esquiva por 0,94 e a astúcia dos chefes por 1,15. Para facilitar, mexa primeiro em `late` e `boss.tell`; aumentar `perfect` demais tira a tensão.

Os tempos de cada golpe estão em `attacks.js` e precisam bater com os clipes em `src/anim/bossClips.js`.

## Peso

Em `tuning.js`:

| Valor | Efeito |
|---|---|
| `jump.coil`, `up`, `rise`, `fall` | Agacho antes de sair, impulso e gravidade na subida e na descida |
| `land` | Pouso: quanto o herói freia, por quanto tempo fica pesado e quanto a câmera afunda |
| `jolt` | Tranco da câmera na direção do golpe |
| `mass` | Peso de cada arma: multiplica a carga e o avanço do corpo, quanto a arma passa do ponto, a recuperação, a pausa e o tremor. Também pesa um pouco no arranque e nas curvas |
| `recover` | Quanto a volta à guarda fica mais lenta depois do contato, no golpe leve e no pesado |
| `anim.weight`, `anim.step` | Carga e avanço do corpo no golpe; passo e pisada do pé da frente |
| `anim.gait`, `anim.lean` | Metros por ciclo das pernas, quanto o quadril afunda a cada pisada e quanto o tronco inclina |
| `knock` | Quanto ele é jogado ao apanhar |
| `hitstop.given` | Estica as pausas escritas em golpes específicos |
| `anim.follow` | A arma passa do ponto e volta |
| `player.accel`, `brake`, `turn`, `turnRun`, `curve`, `skid` | Arranque, freada, giro do corpo parado e correndo, curva aberta em velocidade e derrapagem na freada |
| `flinch` | Quanto o inimigo cede a um golpe comum; `big` é o que sobra num gigante e `back` quanto o herói é devolvido |
| `bite` | A lâmina freia na carne e volta ao ser bloqueada |
| `stomp` | Câmera a cada passo de um gigante |
| `tired` | Abaixo de que estamina ou vida o cansaço aparece |
| `pivot` | Meia-volta correndo: velocidade mínima, tempo do pé plantado e freada |
| `whiff` | Segundos a mais de recuperação num golpe pesado no vazio |
| `plant` | Pés presos ao chão: quanto podem ficar para trás (0 desliga) |

A curva da esquiva (carga de `dodge.coil` segundos relativos, arranque, freada) está em `src/combat/player.js`, no estado `dodge`. A invencibilidade continua contando do começo.

## Duração do duelo

`boss.phaseHp` define a vida por fase, `boss.strikePosture` quanto os golpes comuns quebram a postura e `boss.gap` a pausa entre ataques.

## Chefe que aprende

Em `TUNE.habit`; a lógica está em `src/combat/habit.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `read` | 3.5, 2.6, 2.4 | Contagem em que ele já conhece o golpe, por estágio da luta. Cada uso soma 1 |
| `other`, `forget` | 0.45, 0.10 | O que sobra da contagem quando outro golpe é usado, e quanto ela perde por segundo |
| `fresh` | 0.05 | Dano a mais por golpe diferente entre os quatro últimos |
| `slip`, `answer` | 0.4, 0.18 s | Chance de desviar em vez de bloquear, e tempo até responder |

## Último fôlego

Em `TUNE.last`: `wake` é a duração da cena antes do golpe e `open` quantos segundos a mais ele fica de guarda aberta depois. Cada golpe está em `LAST`, em `src/combat/last.js`, com o nome, a frase, a duração (`time`) e o dano. No treino ele não acontece.

## Recuo dos chefes

`boss.burst` (7) é quanto combo ele aguenta antes de escapar com a explosão: um desequilíbrio leve soma 1, qualquer outro 1,6. Quanto mais soma, mais cedo ele se levanta. Em `src/combat/reactions.js`, `IRON` (3 s) é quanto ele fica firme depois da explosão, `CRUSH` (3,5 s) o intervalo entre duas quebras de guarda ou rasteiras, e `WALL` (8 s) o intervalo entre dois atordoamentos na parede.

Em `src/combat/reactions.js`: golpes leves usam `poke`, um empurrão de 0,5 m/s sem interromper. `POISE` (4 s) é o intervalo mínimo entre dois desequilíbrios causados pelo fim de uma sequência leve, e `brace` (0,6 s) o tempo em que ele não anda para trás depois de um golpe.

## Aura

`aura` em `tuning.js`: `start` é o valor inicial, `light`, `heavy` e `shot` o que cada acerto comum devolve. `parry.aura` é o ganho do parry perfeito, e `RULES.charge.rate` (`arts.js`) o que carregar rende por segundo.

## Inteligência dos chefes

`mind` em `tuning.js`: `react` (0,26 s) é o tempo até responder ao que vê, `rest` (1,6 s) a pausa entre duas respostas, `patience` (1,5 s) quanto você pode ficar longe e `wall` (2,6 m) a distância da borda que conta como canto. `DIFF.wit` multiplica tudo por dificuldade: 0,6, 1 e 1,3. `hold` é por quanto tempo um golpe pode ser segurado antes do aviso, com chance `odds`, ou `dodger` contra quem só esquiva; `feint` e `feinter` são as chances de fingir. O aviso em si nunca muda. A estratégia de cada chefe está em `MINDS` (`src/combat/mind.js`), com os campos explicados no topo do arquivo.

## Câmera

| Valor | Padrão | Efeito |
|---|---|---|
| `camera.dist` | 3,55 | Distância mínima |
| `camera.distPerMetre` | 0,13 | Recuo por metro entre os lutadores |
| `camera.angle` | -0,5 | Ângulo de repouso, em radianos, para ver o chefe ao lado do jogador e não atrás dele |
| `camera.shoulder` | -0,7 | Deslocamento lateral; mantenha o mesmo sinal de `angle` |
| `camera.lookBias` | 0,46 | 0 enquadra o jogador, 1 enquadra o chefe |
| `camera.yawStiff`, `posStiff` | 5,2 e 11 | Rapidez com que a câmera acompanha |

Se os braços do chefe saírem da tela, aumente `dist` antes de `fov`.

### Cortes, transformação e supremos

- `Game.cut()` abre um corte lateral de 0,42 a 0,52 s em lançamentos, arremessos e contragolpes, com 2,2 s entre eles. `Game.threat` o cancela na hora se um ataque estiver vindo.
- `FORMA` em `src/anim/heroPoses.js` marca a transformação: `look` fim do close, `burst` estouro, `held` pose, `end` fim.
- Supremos começam em tempo negativo (`u.pre`, 0,95 s; Wakaze 0,62 s) com o close no rosto. `big` diz quando vem a última explosão, vista de longe. `tap`, em cada cena de `src/combat/duel.js`, é a janela do botão no tempo certo, e `ult.seal`, em `arts.js`, quanto ela multiplica o golpe final.
- `FINALE` em `src/combat/arts.js` guarda dano e efeitos do final de cada herói. Os tempos têm de bater com `finale` em `heroPoses.js`.

## Ômega

Em `TUNE.omega`:

| Campo | Valor | Efeito |
|---|---|---|
| `hp` | 8200 | Vida total, em uma barra só |
| `winAt` | 0.3 | A luta é vencida quando a vida chega a esta fração |
| `steps` | 0.78, 0.54 | Vida em que ele muda de fase |
| `rate` | 1.06, 1.14, 1.22 | Velocidade dos golpes por fase |
| `gap` | 0.5 a 0.85 s, caindo para 0.16 a 0.4 s | Pausa entre golpes |
| `tell` | 0.38 s | Antecedência do brilho dourado (Cronos: 0.44) |
| `rift` | raio 2.3, atraso 0.72 s, dano 17 | Vidro sob os pés |
| `lane` | largura 1.5, atraso 0.82 s, dano 16 | Cortes que cruzam a sala |

## Ritual of Ouroboros

Em `TUNE.ritual`. A vida e as fases usam os mesmos campos de Ômega.

| Campo | Valor | Efeito |
|---|---|---|
| `fill.held`, `free`, `chant` | 1/95, 1/58, 1/16 | Quanto da barra enche por segundo: sob ataque, sozinho e conjurando |
| `calm` | 2,5 s | Tempo sem apanhar até contar como sozinho |
| `push` | 1/70000 | Barra perdida por ponto de dano |
| `snap` | 0,06 | Barra perdida quando o canto quebra |
| `poise` | 40 | Dano leve somado que quebra o canto; um golpe pesado quebra na hora |
| `book` | 4,5 a 7 s | Pausa entre as serpentes que o livro solta sozinho, da segunda fase em diante |
| `serpent` | 11 m/s, dano 11 | Velocidade, dano e quanto a serpente curva (`turn`, por `turnFor` segundos) |
| `diff` | 0,4 | Quanto da dificuldade chega à barra |
| `fall` | 12 | Vida perdida na queda |
| `below` | 20 s | Quanto a barra leva para encher depois da queda, a partir de zero |

## Azazel

Em `TUNE.azazel`. Vida e fases usam os mesmos campos de Ômega.

| Campo | Valor | Efeito |
|---|---|---|
| `weak` | 0,8 | Vida com que ele chega se Ômega foi vencido |
| `root` | raio 1,35, atraso 0,66 s, dano 14 | Tentáculos que saem do chão |
| `vein` | 7,6 m/s, dano 13, curva 2,3 | Veias que seguem os passos |
| `choke.delay` | 1 s | Tempo até a mão fechar |
| `choke.tap` | 0,13 | Quanto cada aperto solta; 1 é livre |
| `choke.drain`, `slam`, `hold` | 5 por segundo, 12, 3,2 s | Dano enquanto segura, dano no fim e duração |

## A fuga

Em `TUNE.escape`. Os lugares dos buracos (`GAPS`) estão em `src/world/descent.js`, e os dos tentáculos (`BARS`) em `src/combat/escape.js`, em radianos ao longo da escada.

| Campo | Valor | Efeito |
|---|---|---|
| `pace` | 1,22 | Quanto o herói corre mais rápido |
| `chase` | 6,3 m/s | Velocidade do sangue; o herói corre a 7,4 |
| `lead` | 10 m | O máximo que ele fica para trás |
| `lash`, `back` | 14 e 6 m | Vida que tira ao alcançar e quanto recua depois |
| `every` | 1,5 a 0,8 s | Pausa entre pedras, do topo ao pé |
| `stone` | raio 1,5, atraso 1 s, dano 11 | Pedras |
| `pit`, `bar` | 14, 11 | Vida perdida num buraco e nos tentáculos |

## O Guardião do Styx

Em `TUNE.guardian`. Fases, `rate` e `gap` têm quatro valores, um por corrente.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `steps` | 7600; 0,75, 0,5, 0,25 | Vida, e as marcas em que ele cai de joelhos e uma corrente precisa ser puxada |
| `brokenFor` | 7 s | Tempo para segurar a corrente depois que a postura quebra |
| `pull.tap`, `slip`, `time` | 0,105, 0,16/s, 5 s | Quanto cada aperto puxa, quanto se perde por segundo e o prazo |
| `leash` | 3,6 m | Até onde as correntes deixam ele andar |
| `slam`, `crack`, `fissure` | dano 21, 19, 17 | Pancada, corrente de cima para baixo e rachadura no chão |
| `bolt` | raio 1,65, atraso 0,85 s, dano 13 | Raios |
| `tide` | 10 m/s, aviso 1,25 s, dano 18 | Onda do rio |
| `gale.pull` | 4,6 m/s | Força do vento; o herói corre a 6,1 |

## Cronos na Cidade da Estrela Cadente

Em `TUNE.crono`. Vida e fases usam os mesmos campos de Ômega. O dano de cada soco está em `src/combat/crono.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `winAt`, `steps` | 7400; 0,12; 0,70 e 0,40 | Vida, ponto em que ele foge e mudanças de fase |
| `poise` | 40 | Dano leve somado que quebra uma palavra; um golpe pesado quebra na hora |
| `gust` | 13 m/s, dano 9 e 14 | Punhos de vento, comum e grande |
| `flame` | raio 1,45, atraso 0,85 s, dano 13 | 炎 |
| `bind` | aviso 1 s, `tap` 0,16, até 2,2 s | 縛: quanto cada aperto solta e o tempo máximo preso |
| `carve` | raio 3,4, 7 s, corrida a 0,45 | 刻 |
| `glare` | 11 m/s, dano 10, 2,6 s | Onda da palma e duração da cegueira |
| `ray` | largura 1,6, atraso 0,85 s, dano 13 | Raios das torres |

## Mamon

Em `TUNE.mamon`. Vida e fases usam os mesmos campos de Ômega. O dano de cada corte está em `src/combat/mamon.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `winAt`, `steps` | 8200; 0,35; 0,80 e 0,58 | Vida, ponto em que ele some e mudanças de fase |
| `taunt` | 0,20 a 1,5 s | Quando um golpe na provocação é respondido |
| `toss` | 17 m/s, dano 9 e 14 | Cortes dos dois dedos, comum e grande |
| `net` | largura 1,3, `gap` 1,75, aviso 0,85 s, `altar` 0,80 s, dano 13 | Linhas no chão: distância da caixa até o herói e avisos |
| `flame` | largura 2, `lock` 0,42 s, dano 20, `after` 10 | Flecha de fogo: tempo em que a linha fica parada antes de queimar e dano do fogo que sobra |

### O coro e os sinos

Em `TUNE.azazel.bell`: `n` e `at` são quantos sinos descem e a que distância do centro, `rings` por quantos segundos um sino atrai o sangue, `fly` o tempo que um sino arrancado por golpe forte leva até Azazel, `dmg` o dano de cada jorro embaixo dele e `cut` quantos jorros calam o coro.

## A casa em Kansas

`TUNE.reaper.room` (`src/combat/room.js`): `chair` e `lamp` são o dano do que é atirado, `burn`, `fire` e `r` o óleo do lampião (dano a cada meio segundo, duração, raio) e `shield` quantas pancadas a mesa virada aguenta.

`TUNE.shade.light`: a `near` metros de uma parede em chamas por `need` segundos, a Sombra perde os ecos por `time` segundos e recebe `frail` vezes o dano. `again` é a pausa até poder queimar de novo.

## A volta do relógio e os espelhos

`TUNE.rewind` (Cronos): `at` é a vida em que ele pode voltar o tempo, `back` quantos segundos ele volta, `least` e `most` o mínimo e o máximo de vida em jogo, `posture` o que perde se for interrompido. A lógica está em `src/combat/hour.js`.

`TUNE.omega.mirror`: `n` espelhos a `at` metros do centro; quebrar o verdadeiro causa `dmg` e `posture`. Está em `src/combat/mirrors.js`. Espelhos e sinos usam `src/combat/things.js`, a lista de coisas da sala que podem ser golpeadas.

## Mamon no Reino das Trevas (Batalha 22)

Em `TUNE.mamonfury`; a lógica está em `src/combat/gloam.js` e os dois cenários em `src/world/gloam.js`. Os golpes e o dano de cada corte ficam em `FURY_ATTACKS`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `steps` | 8800; 0,66 e 0,34 | Vida; no primeiro ponto as raízes levam todos para a floresta, no segundo ela pega fogo |
| `roots` | raio 1,25, aviso 0,72 s, dano 15 | Fila de raízes que corre até o herói |
| `snare` | aviso 0,85 s, `tap` 0,15, `slip` 0,22, `hold` 2,6 s, `crush` 16 | Raiz que agarra: quanto cada aperto solta, quanto se perde por segundo, prazo e dano se não soltar |
| `pyre` | raio 2,1, aviso 0,9 s, dano 14 | Fogo que cai no especial |
| `fire` | `near` 1,1 m, a cada 0,7 s, dano 5 | Queimadura na borda do anel de fogo |

Em `TUNE.azrael` (o aliado; `src/combat/angel.js`, que também tem a cena da morte):

| Campo | Valor | Efeito |
|---|---|---|
| `at` | 0,52 | Fração da vida do Mamon em que ele entra |
| `every`, `dmg`, `posture` | 3,2 a 4,6 s, 70, 5 | Os raios que ele solta sozinho |
| `first`, `cool`, `big`, `bigPosture` | 6 s, 16 s, 300, 30 | O raio forte do segundo botão de parceiro |
| `spare` | 0,06 | Ele nunca leva o Mamon abaixo desta fração: o golpe final é do herói |
| `free`, `keep` | 12 s, 5,5 m | Intervalo para queimar as raízes do herói e distância que guarda do Mamon |

Em `TUNE.blackring` (o Inimigo Sombrio; `src/combat/blackring.js`, e a finalização com o encerramento em `src/combat/finale.js`):

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `steps` | 9400; 0,68 e 0,36 | Vida e mudanças de fase |
| `beam` | largura 1,3, aviso 0,85 s, dano 16 | A linha vermelha da caixa do peito |
| `stab` | 14 | Dano de cada golpe pelas costas no escuro |

## A Besta de Kansas

Em `TUNE.beast`. Vida e fases usam os mesmos campos de Ômega. A barra, os civis e a queda da cidade estão em `src/combat/suffering.js`; a escalada e o fim, em `src/combat/spine.js`; os prédios que desabam, em `src/world/wreck.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `winAt`, `steps` | 9000; 0,14; 0,80, 0,56 e 0,34 | Vida, ponto em que a segunda parte acaba e mudanças de fase |
| `power` | 0,92; 0,92; 0,88 e 0,8 | Quanto valem os golpes dela em cada fase, antes do que o sofrimento soma |
| `keep` | 25 m | Distância que ela mantém do herói |
| `open` | mão 2,3 s, cabeça 2,4, cauda 2,2, aparada 2,8, depois do raio 4 | Quanto tempo cada parte fica no chão |
| `far`, `headDmg` | 0,5 e 1,25 | Dano quando nada está ao alcance, e na cabeça |
| `slam`, `claw`, `bite`, `sweep`, `spear`, `pounce`, `mist`, `ray` | `r` raio, `w` largura, `dmg` dano | Os golpes |
| `feed` | `each` 0,03, `fade` 170 s, `rate` 0,14, `harm` 0,32, `time` 13 s, `after` 0,32 | A barra de sofrimento: quanto vale cada pessoa, em quanto tempo esvazia sozinha, quanto uma barra cheia acelera e fortalece, quanto dura a loucura e o que sobra depois |
| `kin` | `r` 4,6, `first` 16, `every` 32 a 44 s, `save` 0,15, `loss` 0,34 | As três pessoas cercadas: distância para protegê-las, quando aparecem e o que mudam na barra |
| `read`, `forget` | 99, 3,4, 3 e 2,6; 0,04 | Repetições até ela aprender um golpe, por fase, e quanto esquece por segundo |
| `climb` | `time` 6,6 s, `beats` 1,6, 3,6 e 5,4 s, `ring` 1,15 s, `slips` 2, `light` 26, `heavy` 78, `tail` 120, `end` 420, `ease` 0,18 | A coluna: tempo para bater, quando vêm as caudas, duração do anel, erros até cair, danos e quanto o golpe final tira da barra |
| `cam` | `dist` 9,4, `near` 7,2, `height` 3,5, `look` 5,6, `fov` 62 | Câmera da luta. `near` vale enquanto há algo para bater |

### Dentro da Besta

Em `TUNE.within`; a lógica está em `src/combat/within.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp` | 3000 | Vida do coração |
| `root`, `share` | 330 e 140 | Vida de cada raiz e quanto cortar uma tira do coração |
| `open`, `bareDmg` | 8 s e 1 | Quanto tempo o coração fica exposto e o dano nele então |
| `thrown` | 160 | Dano na raiz quando o último golpe dourado é aparado |
| `vein`, `tell`, `gap` | 14; 0,55; 0,6 a 1,2 s | Os círculos no chão, o aviso dos golpes e a pausa entre eles |

## O Gigante Vermelho

Em `TUNE.redgiant`. Vida e fases usam os mesmos campos de Ômega; `winAt` é a parte da barra que o aço não tira. O dano, o alcance e os anéis de cada golpe estão em `src/combat/redgiant.js`, e a janela da lança (9 s) em `Stand.step`.

A mira está em `Stand.take` e `Stand.aiming`: `near` é o raio do acerto em metros (0,9), `sway` o quanto ela balança, e `AIM_END` (9,4 s, em `redgiantClips.js`) quando a espada desce.

## White Thunder

Duas fases, cada uma com a própria barra em `TUNE.trovao.phaseHp`: na primeira ele luta sozinho com a adaga, na segunda montado em Charlie. `rift` são os raios, `bolt` o sopro do dragão, `dive` o rasante e `lane` as linhas do golpe especial.

### Trent nas ruínas

`TUNE.keep`. `ward`: `cut` é quanto do dano passa pela defesa, `wear` o dano que a gasta inteira, `parry`, `fin` e `choke` o que vale cada um, `open` os segundos em que ele fica aberto e `back` para onde a barra volta se um anel falhar. `aid` são os segundos entre duas ajudas de Cronos, por fase. `crack`, `shade` e `wave` são as três ajudas, e `beat` o anel de cada herói.

### Charlie

Em `TUNE.slash`; a lógica está em `src/combat/slash.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `more` | 1050, 1.25 | Dano que derruba o dragão na primeira vez, e quanto cresce a cada queda (no máximo o dobro) |
| `share` | 0.5 | Parte de um golpe que ainda chega ao cavaleiro montado |
| `down` | 5,5 s, 1.4 | Tempo caído, e dano no chefe enquanto isso |
| `back` | 0.55 | Parte da barra com que ele levanta se ninguém subir |
| `size`, `high` | 4.6, 58 | Quanto ele cresce, e quantos metros a torre desce |
| `ride` | 24 s, raio 5.2, dano 1.25 | O duelo nas costas dele |
| `ride.gust`, `turn`, `pull` | 5 a 8 s, 1.5 s, 3.4 m/s | De quanto em quanto tempo ele faz uma curva, quanto dura e com que força arrasta |
| `hang` | 0.42 s, 0.17, 2.1 e 1.5 s | Tempo empurrado contra a borda até cair, quanto cada aperto sobe, e quando vem cada pisada |

## Stamina and dodge

`RULES.stamina` in `src/combat/arts.js`: `dodge` and `dash` are the costs, `delay` the seconds before it starts to come back, `regen` points per second, `idle` the bonus while standing still or awakened, `perfect` what a perfect parry returns. `TUNE.dodge` in `src/combat/tuning.js`: `iEnd` is how long the step is untouchable, `cancel` when you may act again, `slip` how early a blow must be met to slow time. `again` is about dodging in a row: within `rest` seconds of the last one, each dodge protects `guard` times as long (never under `least`) and costs `cost` more, up to `max` times. One that really evades a blow clears the count. `DIFF.slip` multiplies the protection by difficulty.

## The One, a praça

`square`, em `tuning.js`: `phaseHp` é a vida de cada guarda, `guards` quantos são, `block` quanto do golpe leve passa pelo escudo, `calm` a pausa entre ataques a civis, `threat` o tempo para salvar um civil e `shame` os pontos perdidos na nota por civil.

## The One, o olho, os aliados e o Cataclismo

- `TUNE.one.half.blind` (1,2): quanto vale um golpe vindo do lado do olho que Miguel furou.
- `TUNE.one.wake`: depois do despertar, `gold` é o que o Thomas causa e `wind` o que o Mikhail recebe.
- `HELP` (`combat/ato3/one.js`): dano e postura de cada aliado, segundos das correntes e do frio. A espera entre chamadas é `TUNE.hunter.cool`.
- Cataclismo: cinco anéis, `NEED` (3) bons bastam; o tempo de cada anel é `TUNE.one.beat.team`.

## The One, o voo

`one`, em `tuning.js`: `sky` são os segundos no chão entre dois voos, `beam.aim` e `beam.folk` o tempo que ele encara antes de atirar no herói ou num civil, `beam.back` o dano do raio devolvido, `shelter` a distância em que o herói protege um civil, `dive.aim` e `dive.lock` quanto a faixa segue e quanto fica parada, e `dive.crash` o dano de bater num monumento. A ordem das ações no ar está em `FLIGHTS` (`src/combat/one.js`) e os monumentos em `MONUMENTS` (`src/world/city.js`).

`cape` é a luta no ar (`src/combat/cape.js`): `hold` por quantos segundos a mão fica estendida, `near` a distância, `n` quantos anéis, `need` quantos acertos valem o arremesso, `blow` e `throw` o dano, `hurt` o que cada erro custa.

`half` são os números dele com um olho só, `beat` os anéis das cenas (`from` e `to` são a parte do anel que vale) e `hunter` o Caçador. As cenas do olho e do Cataclismo estão em `src/combat/cataclysm.js`, e o Caçador em `src/combat/hunter.js`.

Kaiser é um lutador comum (`fighters/kaiser`), com clipes em `src/anim/kaiserClips.js`.

## The Buried Prison

`prison`, em `tuning.js`: `lunge` é o vulto que ataca (`from` metros de distância, `aim` segundos encarando, `v` velocidade, `dmg` dano), e `dark` é a escuridão: `fill` segundos até ele atacar, `calm` até ele se afastar perto do fogo, `reach` alcance de uma tocha em metros e `burn` quanto ela dura.

`x09` é o Módulo T. Vida e fases usam os mesmos campos de Ômega. `bonds` são as investidas a devolver antes da transformação. Em `ram`: `aim` é o tempo escolhendo a linha em cada fase, `lock` quanto ela fica parada antes de ele correr, `v` a velocidade, `snared` o dano da corrente e `hang` quanto ela demora a voltar. `burst` são os círculos do rugido e `rock` a pedra.

`depths` é a Sombra do Mal na plataforma. `toss` multiplica o arremesso do chute, `crumble` é o aviso em segundos antes de o anel cair e `fall` a vida que a queda custa. Em `grasp`: `delay` é o tempo para esquivar, `tap` quanto cada aperto soma, `slip` quanto se perde por segundo, `hold` quanto ela segura antes de soltar e `drain` a vida perdida por segundo.

## Castle Machiavelli

Os números ficam em `tuning.js`, um bloco por parte: `castle` (guardas), `claw` (Turnkey), `muster` (soldados do salão), `bruce`, `alkor`, `agouro` e `flight`.

`alkor.skull`: `idle` e `drink` são a parte da barra que enche por segundo com as quatro luzes acesas (parado e durante o golpe), `take` o que uma luz devolve, `dark` os segundos que ela fica apagada e `starved` o mesmo depois das quatro. `blast`: raio, aviso e dano da explosão.

`agouro.alice`: `light` e `heavy` são quanto um golpe tira da guarda dela, `mend` quanto volta por segundo, `again` a guarda depois de um anel errado, `rush` o intervalo entre as vezes em que ele corre para protegê-la. `grip` é o estrangulamento: `first` e `every` quando acontece, `delay` o tempo para esquivar, `tap` quanto cada aperto soma, `hold` quanto ela segura e `after` a guarda dela quando o herói se solta. `steps[0]` é o mínimo de vida enquanto o fio existe.

`flight`: `pace` multiplica a corrida do herói, `chase` é a velocidade do desabamento e `lead` a distância a partir da qual ele acelera. `column.see` é a distância em que a coluna começa a tombar e `column.delay` quanto ela demora. Buracos e colunas ficam em `GAPS` e `PILLARS`, em `src/world/gallery.js`.

## Breach of the Eclipse

São três blocos em `tuning.js`: `rimeguard` (a mina), `camp` (o acampamento) e `hooded`.

`rimeguard`: `block` é a parte de um golpe de frente que passa pela porta, `dents` quantos golpes fortes a derrubam, `low` os segundos que ela fica baixa e `turn` a velocidade com que ele se vira. `run.aim` é o tempo em que ele escolhe a linha da investida.

`camp`: `waves` são os soldados de cada onda, `at` quantos ao mesmo tempo, `span` a duração em segundos e `fast` quanto o céu acelera com o campo vazio. `gang` é quantos podem largar o herói e `calm` o intervalo entre eles. `tower.blow` é a parte da torre que um golpe tira. `zone` e `air` são o frio de um círculo e do ar; `bite` é a barra cheia (`pace` velocidade, `drain` vida por segundo, `least` o mínimo de vida); `fire` é a fogueira (`warm` alcance, `melt` quanto esvazia, `light` segundos para reacender, `stamp` para apagar).

`hooded`: `still` são as lâminas paradas no ar, `many` as cópias (`spin` segundos girando, `gap` entre duas), `slit` as fendas, `hostage` o refém (`every` intervalo, `time` quanto a guarda fica baixa, `grace` tempo para largar um golpe já começado, `near` distância mínima, `price` vida perdida) e `pull` a força da brecha.

## Caminhadas

Em `walk`. A chegada de Kansas usa `kansas.pace` e `kansas.look`; o resto vale para ela também.

| Valor | Padrão | Efeito |
|---|---|---|
| `pace` | 0,62 | Velocidade do passo em relação à corrida |
| `look` | 3,4 | Duração da tomada de abertura |
| `reach` | 2,1 | Distância para examinar um objeto |
| `leave` | 3,6 | Distância que fecha o cartão |
| `read` | 14 | Tempo máximo do cartão aberto |
| `skip` | 0,9 | Tempo segurando o botão para pular |

## Gadreel

Em `TUNE.gadreel`. Vida e fases usam os mesmos campos de Ômega. Os golpes, com os tempos, estão em `src/combat/gadreel.js`, e os clipes em `src/anim/gadreelClips.js`. A floresta é `src/world/bloodwood.js`.

| Campo | Valor | Efeito |
|---|---|---|
| `hp`, `winAt`, `steps` | 8400; 0,03; 0,70 e 0,38 | Vida, ponto em que ele cai e mudanças de fase |
| `rate`, `gap` | 1,04 a 1,2; 0,4–0,7 s caindo para 0,14–0,36 s | Velocidade dos golpes e pausa entre eles |
| `ray` | largura 1,4, aviso 0,8 s, dano 15 | Linha de energia sombria; na última fase são três |
| `spike` | raio 1,3, aviso 0,72 s, dano 13 | Nó de tentáculos sob os pés |
| `lash` | aviso 1,25 s, dano 14, `hurt` 70, `posture` 22 | Chicote que vem das árvores; os dois últimos são o que a aparada custa a ele |
| `snare` | aviso 1,1 s, `tap` 0,14, `hold` 2,6 s | Tentáculos que prendem: quanto cada aperto solta e até quando seguram |
| `cage` | anel 2,4, aviso 0,95 s, centro 0,55 s depois | Gaiola: fique parado até o anel estourar, depois saia |
| `wild` | 7–10 e 4,5–7 s | Intervalo dos chicotes que a floresta solta sozinha, nas fases 2 e 3 |
| `heal` | `n` 3, `at` 8,5, `hp` 3, `rate` 45, `hurt` 120, `dry` 18 | Regeneração, a partir da fase 2: quantas raízes, a que distância do centro, golpes que cada uma aguenta (pesado vale 2), vida por segundo que cada uma devolve (até o começo da fase), dano que cortar uma causa e segundos até brotarem de novo |

Para anular a regeneração, corte as raízes: cortar as três interrompe a cura e quebra a guarda dele. Ele não cai enquanto houver uma raiz viva. O último fôlego é Nothing Left of Heaven (`LAST.gadreel`), e o final está em `Thicket.won` e `frame`. O modelo é `forge/fighters/gadreel.js`; a adaga e o nome `gadreelblade` estão em `src/characters/props.js`.

## Appel-Kai

`parade`, em `tuning.js` (primeira parte, o desfile).

| Valor | Padrão | Efeito |
|---|---|---|
| `speed` | 2,1 | Metros que o carro anda por segundo |
| `move`, `aim`, `first` | 0,5 / 1,6 / 3,2 | O atirador se posicionando; do anel ao tiro; o mesmo no tiro de aviso |
| `reach` | 1,35 | Distância do ponto marcado que ainda vale |
| `shot`, `club`, `black` | 0,15 / 0,10 / 0,34 | Parte da vida da regente que cada golpe tira |
| `mend` | 0,1 | Quanto ela recupera a cada emboscada vencida |
| `bullet` | 14 | Dano no herói que leva a bala sem aparar |
| `threat`, `calm` | 3 / 7 | Tempo para parar quem chegou ao carro; intervalo entre essas investidas |
| `crossfire` | 9,5 | Segundos entre tiros durante uma emboscada |
| `ring`, `patience` | 0,95 / 9 | Cada anel do tiro negro; quanto ele segura o tiro |

`chase`, a segunda parte (os telhados).

| Valor | Padrão | Efeito |
|---|---|---|
| `pace` | 1,1 | Velocidade da corrida do herói |
| `sprint`, `run`, `wait` | 9,4 / 6,2 / 3 | Velocidade do atirador com o herói perto (`near`), no meio e longe (`far`) |
| `lost` | 46 | Metros em que ele é perdido |
| `clear`, `blink` | 15 / 19 | Distância mínima para mirar; para onde a fumaça o leva |
| `reach`, `leap` | 3,8 / 11 | Distância da beirada em que a esquiva salta; velocidade do salto |
| `aim`, `red`, `blast` | 1,35 / 1,25 / 2,3 | Aviso do tiro dourado e do vermelho; raio do vermelho |
| `bullet`, `burst`, `pit` | 14 / 18 / 14 | Dano da bala, da explosão e da queda |
| `stun` | 1,6 | Segundos que a bala devolvida o para |
| `terrace`, `crossfire` | 5 / 7 | Homens no terraço; segundos entre os tiros durante a briga |
| `ring` | 1,0 | O anel do grande salto |

`marksman` é o atirador de perto: `hp` 6200, desiste em `winAt` 5% e muda de fase em 55%. `tower`: `bullet` 13 é o dano do tiro dele, `back` 140 e `jolt` 16 o que a bala devolvida faz nele, `ring` 1,0 cada anel da libertação e `lash` 10 o que um erro custa.
