# Menu

Título, menu principal, modo de combate, personagens, equipamentos, luta. Tudo antes da luta fica em `src/ui/front.js` (lógica), `src/ui/front.css` (visual) e nas seções de `play.html`.

## Modos

`MODES`, em `front.js`. `team` é o máximo de heróis (sem ele, um só). `foes` é o máximo de chefes, ou `'all'` para o elenco inteiro em ordem.

A escolha fica em `game.setup`: `{ mode, team: [ids], foes: [ids], gear: {} }`. O primeiro de cada lista começa. Em luta, `game.reserve` são os heróis de pé que esperam: eles aparecem como parceiros e entram, em ordem, quando o atual cai (`tagIn`). Entre chefes, `enter` mantém a vida e devolve `REST` pontos.

## Tela de equipamentos

`src/ui/equip.js` é o único ponto de contato. O menu chama `panel(id, el, game)` ao abrir a tela e a cada troca de herói; ela mostra as skills do herói, que o jogador muda de botão ou deixa de fora, e os golpes do estilo. `shut()` fecha a escolha de botão, se estiver aberta, antes de o menu voltar uma tela.

- Todo `<button>` colocado em `el` já responde a controle, setas e mouse. A ação vai no `click` dele. Não use neles os atributos `data-go`, `data-mode`, `data-pick`, `data-diff`, `data-next`, `data-who`, `data-fight` e `data-click`, que são do menu.
- Se o painel for redesenhado, o botão em foco some: chame `game.front.focus(novoBotao, 1)`.
- Guarde a escolha em `game.setup.gear[id]`. Ela fica salva entre visitas (`saveOpt`). As skills ficam em `gear[id].skills`, no formato `{ skill: botão }`, com `null` para as deixadas de fora; as regras de que skill cabe em que botão estão em `src/combat/loadout.js`. `tools/gear.mjs` testa a tela.
- A luta começa em `Game.begin()`, que cria o `Player` de `team[0]`. Os outros são criados em `tagIn()`. Os dois passam por `mkPlayer`, bom lugar para aplicar o equipamento.
