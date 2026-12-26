# Equipamento visual

Os três heróis (Shinkai, Thomas, Mikhail) podem trocar de roupa na tela de equipamentos, linha **Outfit**. A troca é só visual: esqueleto, golpes, alcance e colisões são os mesmos.

| Item (`gear.js`) | Arquivo | O que é |
|---|---|---|
| `traje` (padrão) | `fighters/<id>/model.glb` | a roupa de sempre, com `cloth.js` e `soft.js`, sem nenhuma mudança |
| `original` | `fighters/<id>/gear/original.glb` | o Traje Original de cada um: haori com o kanji do vento (Mikhail), camisa branca sobre blusa preta (Shinkai), roupas reais pretas (Thomas) |
| `akademia` | `fighters/<id>/gear/akademia.glb` | Uniforme da Akademia: roxo (Mikhail), dourado (Shinkai), metade de cada (Thomas) |
| `armadura` | `fighters/<id>/gear/plate.glb` | placas góticas sem capacete, sobre gibão de armar e malha |
| `natal` | `fighters/<id>/gear/xmas.glb` | roupa de Natal, uma por herói: Mikhail de Papai Noel, Thomas de duende, Shinkai de suéter com galhada |
| `vestes` | `fighters/<id>/gear/hunter.glb` | casaco longo, capa nos ombros, tricórnio e máscara, iguais para os três |
| `corpo` | `fighters/<id>/gear/base.glb` | corpo base com short de compressão |
| `primeva` | `fighters/<id>/gear/primeva.glb` | Armadura de Pedra Primeva, ganha no capítulo 3.2 (`combat/ato3/cinzeiro.js`) |

## Como funciona

Cada `gear/*.glb` é um corpo inteiro nas mesmas 56 juntas. Ao carregar, `src/characters/outfit.js` junta a ele o cabelo tirado do `model.glb` (material 3). Rosto, arma e bainha continuam os do modelo. `Fighter.outfit(nome)` troca a geometria em tempo de jogo e guarda os painéis de tecido e a malha mole para quando a roupa original voltar. O volume que as animações usam para não atravessar o corpo continua sendo o medido na roupa padrão.

Um chapéu esconde o cabelo acima da aba: a receita devolve `extras.hat = [altura, inclinação]`, gravado no `.glb`, e `outfit.js` deixa de copiar o cabelo que fica acima dessa linha.

## Tronco

`src/characters/trunk.js` alarga a cintura e as costelas dos três (e estreita de leve o quadril, e afina os braços do Thomas) na hora em que as malhas são carregadas: modelo, tecido e todos os trajes. Os arquivos ficam como a forja os escreveu.

## Gerar

```bash
npm run gear
```

Só precisa de Node (não usa Blender). As receitas estão em `forge/gear/`: `base.mjs`, `plate.mjs`, `xmas.mjs`, `hunter.mjs`, `original.mjs`, `akademia.mjs` (com as peças comuns em `tailoring.mjs`) e `lib.mjs` (corpo do herói, pesos, sombra de contato e escrita do arquivo). O corpo é o mesmo que a forja usa para cortar as roupas (`forge/fighters/<id>.js`).

## Criar outro equipamento

1. Escreva `forge/gear/<nome>.mjs` e inclua em `build.mjs`. Uma placa é uma grade sobre o corpo (`limb`, para braços e pernas) ou sobre o molde do casaco (`form`, para o tronco).
2. Em `src/combat/gear.js`, crie o item `kind: 'outfit'` com `wear: '<nome>'` e ponha o id na lista dos heróis.

Para olhar parado numa pose: `lab.html?items=shinkai:heavy:.5:30::plate`. Para testar a troca no jogo: `node tools/play.mjs tools/outfit.mjs`.

## Na tela

A tela de equipamento (`ui/equip.js`, a mesma no menu, antes da luta, na pausa e na fogueira) usa `ui/gearcards.js` e `ui/gear.css`: um quadro de espaços com cor e forma por tipo, e, ao abrir um espaço, uma grade com tudo o que cabe nele. A figura de cada traje é `fighters/<id>/gear/<item>.webp`. Para refazer, com `npm run dev` rodando:

```bash
node tools/outfit-art.mjs
```

Um traje novo precisa de uma linha em `FIT`, nesse script.
