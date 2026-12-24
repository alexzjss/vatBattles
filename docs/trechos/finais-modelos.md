# Trecho: modelos para os finais refeitos

Leia docs/HISTORIA.md ("Finais refeitos: decisões"), docs/ROSTER.md e os capítulos 6.5, 7.3, 7.4, 8.5 e 9.3 da bíblia. Na página de referências, leia FINAIS_REFERENCIAS.md e olhe cada imagem antes de modelar.

Criar: Touha e o Feiticeiro (receitas em forge/fighters/, com splash.webp e face.webp do próprio modelo); o Duque (garoto) e o velho lenhador; o livro Chave de Salomão e o fragmento de Gadreel (itens novos em src/characters/props.js ou módulo novo); a carruagem do Duque. Modelos originais: nada de copiar os personagens, a capa do livro ou a carruagem das imagens. Não invente nada além disso; se ficar dúbio, pergunte no relatório.

Outras sessões editam src/ui, src/story, src/combat e src/world. Trabalhe em arquivos novos (props.js pode receber itens novos) e não registre nada no jogo: os finais são um trecho posterior. Diga no relatório como usar cada peça.

Verifique renderizando (lab.html, tools/shot.mjs ou tools/play.mjs), olhe frente, lado e costas, e rode `npm run build`.

ENTREGA: commits na branch `claude/historia-finais-modelos`, push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.

## Como usar as peças (nada está registrado no jogo)

| Peça | Como usar |
|---|---|
| `touha`, `feiticeiro`, `duque`, `lenhador` | `await fighter(id)` (`src/characters/roster.js`) ou `new Fighter(await loadFighter(id))`; `quem: id` numa cena usa o nome e o `face.webp` |
| Armas | a katana de Touha e o cajado do Feiticeiro já vêm no modelo (`WEAPONS.touha` e `WEAPONS.staff`, na própria receita). O cajado aponta para +y com `Rg: [0, 1, 0]` na pose |
| Kazerehai | é a `retalhadora` que o jogo já tem: `f.arm('retalhadora')` põe na mão de Touha na cena em que a entrega |
| Expressões (`u.uFace.value`) | `7` é o susto (Duque); `4` abatido; `6` olhos fechados (lenhador morto) |
| Livro e fragmento | na mão: `f.arm('salomao')` ou `f.arm('fragmento')`. Soltos: `new THREE.Mesh(prop(id).geo, celEnv())` |
| Carruagem | `carruagem()` (`src/characters/carruagem.js`), um `Group`. `userData.wheels`: girar `rotation.x` (raio em `userData.r`); `userData.door.rotation.y`: 0 fechada, 1.7 aberta; `userData.seat`: topo do banco de trás; `userData.horses`: os dois cavalos do jogo, `pose(dt, velocidade)` em cada um enquanto anda |
| Duque sentado | `rig.pos = seat - (0, .42, 0)` girado junto com a carruagem; pose `{ ...NEUTRAL, h: [0, .53, 0], R: [-.14, .66, .24], L: [.14, .66, .24], RF: [-.13, .10, .36, -4, 0], LF: [.13, .10, .36, 4, 0] }` |

Refazer um modelo: `PY=<python com bpy, pymeshlab, scipy, pillow> npm run forge -- <id>` (Linux: `libopengl0`). `splash.webp` e `face.webp` são renders do próprio modelo.
