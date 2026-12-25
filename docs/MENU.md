# Menu

Título, menu principal, capítulo (só na História), personagens, equipamentos, luta. O Duel vai direto para os personagens. Nele há o cenário entre os personagens e os equipamentos. Training escolhe só o herói: o adversário é sempre o boneco. Tudo antes da luta fica em `src/ui/front.js` (lógica), `src/ui/front.css` (visual) e nas seções de `play.html`.

## Visual

`src/ui/menus.css` é o visual comum: medalhões redondos, roda de brasa, retrato de quem está em questão. Os ícones dos botões e páginas ficam em `src/ui/marks.js` (os de skills e equipamentos continuam em `icons.js`).

`hud.menu(el, items)` monta a pausa, as opções, o fim de luta e as páginas do mundo aberto. Cada item pode ter `icon`, `value`, `meter` (barra de 0 a 1), `cls`, `style` e `html`. Item com `change` é um ajuste (esquerda e direita mudam, as setas na tela também); os outros são medalhões, e esquerda e direita andam entre eles.

### Acampamento (`src/ui/camp.js` e `camp.css`)

Uma tela só, com abas no alto quando se está numa fogueira: **Fogueira** (o cenário à vista, os três com nível, arma e ferramentas, os materiais, a hora), **Personagens** (a ficha do personagem), **Ferraria**, **Mapa** (com a viagem junto) e **Mochila**. Aberta pela pausa ou na bigorna, a página vem sozinha, sem as abas.

A **Ferraria** segue a oficina do *Monster Hunter World* (o método, nunca a arte): o herói à esquerda experimentando o que está em foco (`ui/galaxia.js`), a lista em linhas com uma casa por grau (+0 a +5) ou por vaga no bornal, os materiais e o custo do que está em foco e a ficha. Duas categorias: Armas (só se faz na forja) e Uso único (em qualquer fogueira). Entram todas as armas que alguém do trio pode carregar; Mãos Nuas só se alguém as estiver usando. Cada material tem o seu ícone (`ui/items/mats.js`).

Cada página é uma função `(painel, botão) → { html, start, info, side, keys }`; os botões ficam na ordem em que são criados e a navegação segue a direção na tela. Q ou RB passa à parte seguinte da página (categoria, seção da mochila, escala do mapa). Loja do guardião, bancada e Recomeçar continuam em `src/ui/wild.js`, na coluna de texto. Teste: `node tools/play.mjs tools/camp.mjs`.

## Título e menu principal

A marca do jogo é a arte do autor, em `src/ui/art/logo.webp` (classe `.wordmark`): título e menu (no carregamento ela vai sem cor, no canto). No título ela é deslocada 2,4% para a esquerda, para o peso dela (e não o recorte) cair no centro.

`src/ui/palco.js` é um palco próprio (cena e câmera), atrás do título, das opções e dos controles: um cume de dia sobre um vale, com Shinkai, Thomas e Mikhail de costas, um de cada vez. A troca é uma contraluz que cresce, cobre o lutador e revela o próximo (`STAY`, `RISE`, `FALL`). No título ele fica no centro, com o nome por cima; nas opções e nos controles, no terço direito. Com o brilho desligado nas opções (`flash`), a contraluz fica fraca.

O menu principal segue o menu de *Breath of the Wild*: `src/ui/keyart.js` pinta o fundo ocre com arabescos e as pinceladas brancas e põe por cima a splash art dos três (`fighters/menu.webp`); a marca fica no canto de cima à direita, as opções em itálico à direita, com uma seta na escolhida (`menus.css`). Enquanto ele está na tela, nada em 3D é desenhado.

## Seleção de personagens

Nomes numa coluna à esquerda, a ficha embaixo, a dificuldade no canto. Só quem está sendo escolhido aparece, grande, no terço direito, na arena do adversário (`stage()` e a câmera `select` em `game.js`). Com muitos para escolher, a coluna vira uma grade de rostos. Ao trocar, uma contraluz curta (`revealed()` em `game.js`) e cada herói faz um gesto com a arma (clip `pick`, em `playerClips.js`).

## Posição parada

Quem usa o `Animator` (`src/anim/pose.js`) e fica `EASE_AFTER` segundos parado, fora de qualquer ação, se endireita e solta os braços esticados (`atEase`, chave `hang` da pose, resolvida em `rig.js`). Andar ou agir volta à guarda. Poses sentadas, ajoelhadas ou muito baixas não mudam.

## Modos

`MODES`, em `front.js`. O menu principal (História, Duelo, Treino, Equipamento, Controles, Opções e, com a história vista até o fim, O fim) só abre `campaign` (pelos capítulos), `duel` e `training`, e o mundo aberto pelo botão Explorar do seletor; as demais entradas são usadas pelas ferramentas de `tools/`. `team` é o máximo de heróis (sem ele, um só). `foes` é o máximo de chefes, ou `'all'` para o elenco inteiro em ordem. `fixed` é a campanha: o chefe vem do capítulo. As opções do menu principal estão em `MENU`. Uma lista de ids em `foes` é uma batalha fixa: ninguém escolhe o chefe, como em `ritual`.

A escolha fica em `game.setup`: `{ mode, team: [ids], foes: [ids], stage }`. O primeiro de cada lista começa. Em luta, `game.reserve` são os heróis de pé que esperam: eles aparecem como parceiros e entram, em ordem, quando o atual cai (`tagIn`). Entre chefes, `enter` mantém a vida e devolve `REST` pontos.

## Duel: chefes e cenários

Com `anyBoss`, a lista de chefes é tudo o que está em `BOSSES` (`bosses.js`), menos o boneco e as entradas com `part: 1` (trechos de batalha sem chefe próprio: os guardas da cidade e a casa de Kansas). Um chefe novo aparece sozinho. O que ele precisar de figuras (parceiros, civis) vai em `then`. Num duelo, vencer o chefe encerra a luta, mesmo que a batalha dele continue com outro.

Uma entrada com `secret: 1` (o Trickster) só existe no modo com `secret: 1` (Duel): é uma carta "???" até `beaten()` (`campaign.js`) dizer que a campanha foi vencida, e o cenário dela também fica fora da lista até lá.

Com `pickStage`, a tela `stage` lista `ARENAS` (`src/world/arenas.js`), e um cenário novo aparece sozinho. `setup.stage` troca só o que se vê: as regras continuam na arena do chefe (`game.arena`), e `game.skin` é o cenário mostrado. As peças da arena que a luta usa (sal, cadeiras, estacas, monumentos) são levadas junto, pela lista que a arena devolve em `props()`.

## História

`src/story/chapters.js` tem `ATOS` e `CAPITULOS` (o contrato está em `docs/HISTORIA.md`); `src/campaign.js` guarda o que foi vencido (`localStorage`, chave `vat-campaign`, pelo `id`). Todo capítulo jogável fica aberto. O `hunts` de saves antigos vale como as seis caçadas vencidas.

A tela (`#story`, `src/ui/story.js` e `story.css`) segue o modo história do *Storm 4*: um quadro por ato, com um caminho pintado a pincel (o mesmo de `ui/ink.js`). Cada capítulo é uma sequência de peças: cena de abertura, batalha e cena final. A cena final só abre depois da vitória; um capítulo sem batalha escrita é uma peça "Em produção". As caçadas (8.1 a 8.6) correm em duas rotas que se juntam na Fronteira. Em cima ficam o percentual da história e os atos (a barra de cada um é o que já foi vencido nele); embaixo, a ficha da peça em foco.

Escolher uma cena a revê. Escolher uma batalha com cena de abertura pergunta: "Capítulo inteiro" ou "Só a batalha" (`front.play(id, true)`). Cada batalha vencida guarda a melhor nota (C, B, A, S: `RANKS` em `campaign.js`, chave `vat-ranks`); vitórias de antes disso aparecem com ✓.

Esquerda e direita andam pelo caminho (e passam de ato nas pontas), cima e baixo trocam de rota ou sobem para os atos, Q ou RB passa de ato. Os botões Mapa-múndi (`front.go('atlas')`, seção `#atlas`, `ui/atlas.js` sobre o mapa tático de `ui/tacmap/`, o mesmo do mundo aberto) e Explorar a Natureza (`setOut`) ficam ao lado. `front.play(id)` vai direto a um capítulo; "Próximo capítulo" leva ao próximo jogável.

`from` começa a batalha numa parte posterior (`Game.opening`): `{ boss, arena }` é um trecho para `shift()`, e `{ hunt }` é um caso das Caçadas, que ao ser vencido vai à tela final em vez de voltar ao acampamento. `abre: 'wild'` abre o terreno aberto.

As cenas (`src/story/scene.js`, falas em `scenes.js`) passam antes da luta (depois de equipe e equipamento, não em tentar de novo) e por cima da tela final na vitória. Confirmar, clique ou toque avança; Voltar, o botão Pular ou segurar pula. Com `?test` são puladas sozinhas; `?test&cenas` as mostra.

## Boneco de treino

`fighters/dummy/model.glb` é gerado por `node forge/dummy.mjs`. No jogo é um chefe com `still: 1`: não anda, não ataca, não escapa de combos e não morre. Só aparece no Training.

## Ficha do personagem

A única tela em que um herói é visto e cuidado, no desenho da tela de personagem do Genshin Impact com a nossa tinta: abas à esquerda, o herói no meio, o texto à direita e os rostos dos heróis no canto. Abas: Atributos, Arma, Técnicas, Acessórios, Trajes, Habilidades e Perfil.

| De onde | Como | O que faz |
|---|---|---|
| Menu principal, **Personagens** | `front.armory()` | Os três heróis, sem adversário |
| Antes da luta | `front.go('equip')` | Escolhe e começa |
| Pausa, **Ver equipamento** | `front.lend('equip', { view: true })` | Só consulta e compara |
| Fogueira do Open World | `front.lend('equip', { camp, tab, team, change, done })` | Também gasta almas e pontos |

Nível e árvore aparecem em toda ficha, mas só se gasta na fogueira (`camp`).

Em **Arma** e **Trajes**, "Trocar" abre a grade à esquerda; em **Técnicas** e **Acessórios**, escolher um espaço abre a lista (nas técnicas, a descrição ocupa o lado esquerdo e a lista o direito). O item em foco é experimentado no herói; a segunda confirmação, ou "Equipar", o põe.

`src/ui/equip.js` é o único ponto de contato: o menu chama `panel(id, el, game, o)` a cada abertura e troca de herói. O estilo está em `ui/gear.css`; a figura de cada traje, em `fighters/<id>/gear/<item>.webp` (`node tools/outfit-art.mjs`).

`src/ui/galaxia.js` desenha o herói, numa cena própria: fundo galáctico na cor dele (`PAL`), a pose de cada aba (`SHOW`, `CAST`, `AIM`), os gestos de quem espera (`IDLE`) e o giro arrastando ou com o direcional direito. Vale também para o lado dos heróis na seleção de personagens; o lado do adversário continua na arena dele.

- Todos os heróis têm os mesmos espaços: 3 técnicas, supremo, arma e 3 acessórios. O que cada um pode levar está em `GEAR` (`src/combat/gear.js`). No Open World, `BOON.open` fecha as técnicas que a árvore não abriu, `BOON.forge` dá o `+N` das armas e `BOON.has` esconde as não achadas.
- Todo `<button>` colocado em `el` responde a controle, setas e mouse. A ação vai no `click` dele. Não use neles `data-go`, `data-mode`, `data-pick`, `data-stage`, `data-diff`, `data-next`, `data-who`, `data-fight`, que são do menu.
- O botão em foco recebe o evento `focused`. `inward()` devolve `true` quando Voltar só saiu de uma lista.
- A escolha fica em `gear.js` (`loadout`, `equip`, chave `vat-gear`). `tools/gear.mjs` e `tools/outfit.mjs` testam a tela.

## Controles

`src/core/binds.js` guarda os padrões, os nomes dos botões e a escolha do jogador (`localStorage`, chave `vat-binds`). `src/ui/binds.js` é a tela, usada no menu e por cima da pausa (`front.lend()`). Uma ação nova entra em `DEF`. Os menus usam botões fixos (`MENU_KEY`, `MENU_PAD`), assim ninguém fica preso com uma escolha ruim; neles, `tab` troca a dificuldade e `clear` esvazia um botão.

## Carregamento

`src/ui/loading.js` tem as duas telas. A cheia é uma só para a abertura (`boot`) e para as batalhas (`open`, `step`, `close`), no desenho do carregamento de *Breath of the Wild*: claro em cima, preto embaixo, dica com título na divisa ("Próxima dica" no botão de confirmar), frascos, nível, pontos e almas no canto, as armas do trio em silhueta e a marca sem cor. Aparece antes da luta e entre chefes; `Game.mount` a mostra, `needs` diz o que falta, `prepare` baixa e constrói, e `reveal` compila os shaders e desenha uma vez antes de abrir. Reinício com tudo pronto vai direto. A pequena (`sign`) avisa na tela de personagens, enquanto `Game.fetch` prepara o lutador e a arena antes de trocar.

- Uma batalha que passa por outras arenas lista elas em `legs`, em `bosses.js`, e as construções acontecem na tela de carregamento.
- As dicas ficam em `TIPS` e recebem os nomes dos botões atuais.
- Trabalho longo passa por `src/core/pace.js` (`slicer`, `paint`), para a página continuar viva.
- Com `?test` nada disso aparece.

## Mouse e cursor

O mouse só fica preso (pointer lock) durante a luta. Todo menu o solta. Como o navegador usa o Esc para soltar o mouse sem avisar a página da tecla, perder o mouse na luta abre a pausa, e o mesmo Esc não a fecha. Sem o mouse preso, a luta mostra "Click to control the camera".
