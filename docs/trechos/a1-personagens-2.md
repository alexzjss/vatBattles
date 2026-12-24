# Trecho: Ato I, personagens de 1.4 e 1.5
Modelos originais de Akira Museigen, Kenjiro, Akemi, Kamui (casaco azul e branco), Kei (capuz e bandagens), Yae, Tsukasa, Ayame (a filha da Yae que controla a neve, referência I14_alice; NÃO é a Alice Maquiavel já existente), Elisa, o ferreiro Murata (mascarado) e John, o Cavaleiro Fantasma (em chamas; o cavalo é de outro trecho, deixe-o montável). Figurino desenhado por personagem (CLAUDE.md): parado, braços soltos e esticados. splash.webp e face.webp renderizados do próprio modelo.

Leia CLAUDE.md, docs/HISTORIA.md, docs/ROSTER.md e os capítulos 1.2 a 1.5 da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, leia ATO1_REFERENCIAS.md (as "Decisões do mestre", no fim, valem sobre o resto) e olhe cada imagem antes de modelar.

Quase tudo nas imagens é arte de terceiros ou foto de ator: pegue só clima, silhueta e cores; o modelo é original, sem rosto de ator nem traje copiado peça por peça. Não invente personagem, criatura, cenário ou item além das referências: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões editam ao mesmo tempo. Trabalhe em arquivos NOVOS. Não registre nada em bosses.js, roster.json, chapters.js ou no jogo: batalhas e capítulos são trechos posteriores. Entregue no relatório como usar cada peça (função, parâmetros, linha de registro a adicionar).

Verifique renderizando: `npm ci`, `npx vite`, tools/shot.mjs, tools/play.mjs ou lab.html; olhe os screenshots de frente, lado e costas e corrija. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-a1-personagens-2`, com push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.

## Como usar as peças (nada está registrado no jogo)

| Id | Quem | `moves` | Arma no modelo |
|---|---|---|---|
| `akira` | Akira Museigen | `katana` | lâmina reta (`WEAPONS.akiraken`); a bainha vazia vai nas costas |
| `kenjiro` | Kenjiro | `katana` | `kenjiroken` |
| `akemi` | Akemi | `karate` | nenhuma |
| `kamui` | Kamui (casaco azul e branco) | `sword` | lâmina curta curva (`kamuiken`) |
| `kei` | Kei (mulher; capuz, bandagens e trança) | `brawl` | nenhuma |
| `yae` | Yae | `karate` | nenhuma |
| `tsukasa` | Tsukasa | `katana` | `tsukasaken` |
| `ayame` | Ayame | `karate` | nenhuma |
| `elisa` | Elisa | `karate` | nenhuma |
| `murata` | Murata, o ferreiro | `sword` | lâmina curta forjada (`murataken`) |
| `john` | John, o Cavaleiro Fantasma | `sword` | espada em brasa (`johnken`); o `Blaze` põe fogo nela quando está na mão |

- **Carregar:** `await fighter(id)` (`src/characters/roster.js`) ou `new Fighter(await loadFighter(id))`.
- **Cena:** `{ quem: 'yae', texto: '...' }` em `CENAS`; nome e retrato vêm de `fighters/<id>/`.
- **Numa batalha:** ponha o id no `then` (ou `extras`) do registro em `bosses.js`, por exemplo `then: ['akira', 'kenjiro']`, e use `g.figs.akira`. Para virar chefe, o id também entra em `bosses`, em `fighters/roster.json`.
- **Fogo do John** (`src/characters/john.js`): `const fire = new Blaze(g.scene).on(g.figs.john)`; `fire.step(dt, camera)` a cada quadro desenhado; `fire.off()` e `fire.dispose()` no fim. O sombreador ainda não está no `warm()` (`src/vfx/power.js`): quem integrar chama `renderer.compile` ou o acrescenta lá.
- **John montado:** o cavalo é `ATO1_BODIES.horse()` (`docs/ATO1_CRIATURAS.md`). Sela: `seat = horse.at('seat'); john.rig.pos.copy(seat); john.rig.pos.y -= .80 * john.rig.scale`, com `RIDE` de `src/anim/trovaoClips.js`, como em `combat/hunts/horse.js`. Conferido parado no `lab-a1p.html?items=john:ride:90`; a galope não.
- **Ver:** `lab-a1p.html?items=yae:ease:0,john:ride:90` (poses `ease`, `guard`, `ride` (o John no cavalo), `T` ou um golpe, `l1@.15`).
- **Refazer:** `PY=<python com bpy, pymeshlab, scipy, pillow> npm run forge -- <id>`, depois `node tools/a1art.mjs <id>` (com o `vite` na porta 5199).

As formas comuns (cabelo longo que acompanha as costas, saias, mangas, capuz, lâminas, bainhas) estão em `forge/kit/ato1.js`.
