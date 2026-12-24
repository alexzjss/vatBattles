# Menu

Título, menu principal, capítulo (só na Campaign), personagens, equipamentos, luta. O Duel vai direto para os personagens. Nele há o cenário entre os personagens e os equipamentos. Training escolhe só o herói: o adversário é sempre o boneco. Tudo antes da luta fica em `src/ui/front.js` (lógica), `src/ui/front.css` (visual) e nas seções de `play.html`.

## Visual

`src/ui/menus.css` é o visual comum: medalhões redondos, roda de brasa, retrato de quem está em questão. Os ícones dos botões e páginas ficam em `src/ui/marks.js` (os de skills e equipamentos continuam em `icons.js`).

`hud.menu(el, items)` monta a pausa, as opções, o fim de luta e as páginas do mundo aberto. Cada item pode ter `icon`, `value`, `meter` (barra de 0 a 1), `cls`, `style` e `html`. Item com `change` é um ajuste (esquerda e direita mudam, as setas na tela também); os outros são medalhões, e esquerda e direita andam entre eles.

As páginas da fogueira ficam em `src/ui/wild.js`: cada uma devolve os botões, o que é pintado atrás deles (`under`: a roda, as ligações da árvore, o mapa) e o texto do item em foco. A posição vem de `--x` e `--y` no `style` do item. A navegação segue a direção na tela. Q ou RB troca de herói.

## Modos

`MODES`, em `front.js`. O menu principal só abre `campaign` (pelos capítulos), `duel` e `training`; as demais entradas são usadas pelas ferramentas de `tools/`. `team` é o máximo de heróis (sem ele, um só). `foes` é o máximo de chefes, ou `'all'` para o elenco inteiro em ordem. `fixed` é a campanha: o chefe vem do capítulo. As opções do menu principal estão em `MENU`. Uma lista de ids em `foes` é uma batalha fixa: ninguém escolhe o chefe, como em `ritual`.

A escolha fica em `game.setup`: `{ mode, team: [ids], foes: [ids], stage }`. O primeiro de cada lista começa. Em luta, `game.reserve` são os heróis de pé que esperam: eles aparecem como parceiros e entram, em ordem, quando o atual cai (`tagIn`). Entre chefes, `enter` mantém a vida e devolve `REST` pontos.

## Duel: chefes e cenários

Com `anyBoss`, a lista de chefes é tudo o que está em `BOSSES` (`bosses.js`), menos o boneco e as entradas com `part: 1` (trechos de batalha sem chefe próprio: os guardas da cidade e a casa de Kansas). Um chefe novo aparece sozinho. O que ele precisar de figuras (parceiros, civis) vai em `then`. Num duelo, vencer o chefe encerra a luta, mesmo que a batalha dele continue com outro.

Uma entrada com `secret: 1` (o Trickster) só existe no modo com `secret: 1` (Duel): é uma carta "???" até `beaten()` (`campaign.js`) dizer que a campanha foi vencida, e o cenário dela também fica fora da lista até lá.

Com `pickStage`, a tela `stage` lista `ARENAS` (`src/world/arenas.js`), e um cenário novo aparece sozinho. `setup.stage` troca só o que se vê: as regras continuam na arena do chefe (`game.arena`), e `game.skin` é o cenário mostrado. As peças da arena que a luta usa (sal, cadeiras, estacas, monumentos) são levadas junto, pela lista que a arena devolve em `props()`.

## Campanha

`src/campaign.js` lista os capítulos: `foe` é o chefe, `art` troca a imagem (senão é a splash do chefe) e `pos` é o `object-position` dela, quando o corte padrão esconde o que importa. Os 21 capítulos seguem a ordem do guia de batalhas. Sem `foe`, o capítulo aparece como "Coming soon" e ninguém espera por ele: um capítulo abre quando o jogável anterior é vencido (`near`, `open`). Para ligar uma batalha pronta, ponha o id dela em `foe`; uma batalha fixa, como `ritual`, também serve. Os vencidos ficam em `localStorage`, chave `vat-campaign`, pelo `id` do capítulo, que por isso não deve mudar.

A tela de capítulos é uma trilha (`#chapters`) sobre a página do capítulo em foco (`#show`, preenchida por `showChapter`). A dificuldade é um medidor de três barras; os nomes na tela são `DIFF[k].name` (Easy, Medium, Hard).

## Boneco de treino

`fighters/dummy/model.glb` é gerado por `node forge/dummy.mjs`. No jogo é um chefe com `still: 1`: não anda, não ataca, não escapa de combos e não morre. Só aparece no Training.

## Tela de equipamentos

É a única tela de equipamento do jogo, aberta em quatro lugares:

| De onde | Como | O que faz |
|---|---|---|
| Menu principal, **Equipment** | `front.armory()` | Os três heróis, sem adversário |
| Antes da luta | `front.go('equip')` | Escolhe e começa |
| Pausa de qualquer modo, **View equipment** | `front.lend('equip', { view: true })` | Só consulta e compara |
| Fogueira do Open World | `front.lend('equip', { change, done })` | Escolhe, com o equipamento e a forja daquele modo |

No Open World, `BOON.open` fecha as skills que a árvore não abriu, `BOON.forge` dá o `+N` das armas e `BOON.has` esconde as não achadas. O equipamento desse modo continua salvo à parte.

`src/ui/equip.js` é o único ponto de contato. O menu chama `panel(id, el, game, o)` ao abrir a tela e a cada troca de herói. Todos os heróis têm os mesmos espaços: 3 skills, supremo, arma e 3 acessórios. O que cada um pode levar está em `GEAR` (`src/combat/gear.js`). As cartas de `src/combat/skillset.js` viram itens sozinhas; os outros são criados em `ITEMS`, com o efeito em `src/combat/kit.js`. Item sem `prop` na arma usa a que veio no modelo. `tools/gear.mjs` testa a tela e os botões.

- Todo `<button>` colocado em `el` já responde a controle, setas e mouse. A ação vai no `click` dele. Não use neles os atributos `data-go`, `data-mode`, `data-pick`, `data-stage`, `data-diff`, `data-next`, `data-who`, `data-fight` e `data-click`, que são do menu.
- Se o painel for redesenhado, o botão em foco some: chame `game.front.focus(novoBotao, 1)`.
- O botão em foco recebe o evento `focused`, que sobe até o painel. `inward()` devolve `true` quando Voltar só saiu da lista de itens.
- A escolha fica em `gear.js` (`loadout`, `equip`) e é lembrada entre visitas (`localStorage`, chave `vat-gear`).
- A luta começa em `Game.begin()`, que cria o `Player` de `team[0]`. Os outros são criados em `tagIn()`. Os dois passam por `mkPlayer`, que veste o equipamento (`dress`).

## Controles

`src/core/binds.js` guarda os padrões, os nomes dos botões e a escolha do jogador (`localStorage`, chave `vat-binds`). `src/ui/binds.js` é a tela, usada no menu e por cima da pausa (`front.lend()`). Uma ação nova entra em `DEF`. Os menus usam botões fixos (`MENU_KEY`, `MENU_PAD`), assim ninguém fica preso com uma escolha ruim; neles, `tab` troca a dificuldade e `clear` esvazia um botão.

## Carregamento

`src/ui/loading.js` tem as duas telas. A cheia (`open`, `step`, `close`) aparece antes da luta e entre chefes; `Game.mount` a mostra, `needs` diz o que falta, `prepare` baixa e constrói, e `reveal` compila os shaders e desenha uma vez antes de abrir. Reinício com tudo pronto vai direto. A pequena (`sign`) avisa na tela de personagens, enquanto `Game.fetch` prepara o lutador e a arena antes de trocar.

- Uma batalha que passa por outras arenas lista elas em `legs`, em `bosses.js`, e as construções acontecem na tela de carregamento.
- As dicas ficam em `TIPS` e recebem os nomes dos botões atuais.
- Trabalho longo passa por `src/core/pace.js` (`slicer`, `paint`), para a página continuar viva.
- Com `?test` nada disso aparece.

## Mouse e cursor

O mouse só fica preso (pointer lock) durante a luta. Todo menu o solta. Como o navegador usa o Esc para soltar o mouse sem avisar a página da tecla, perder o mouse na luta abre a pausa, e o mesmo Esc não a fecha. Sem o mouse preso, a luta mostra "Click to control the camera".
