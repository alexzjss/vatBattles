# Trecho: Leva 1, Prólogos B e C
Modelos originais de: B1 Andrômeda, B2 Kenny, B3 Snape, B4 homem do manto, B5 Newt, B6 ladrão do vapor, B7 criatura da rua, B8 filhote de dragão, B9 corvo, Azrael garoto e Mikhail menor (versões dos atuais), C2 criatura invisível, C3 bípede de chapéu, C4 lobo em chamas, Thomas como Henry Salazar (versão menor). C1 NÃO é seu: é o mesmo modelo do mestre de cabelos brancos, feito no trecho a1-personagens-1.

Leia CLAUDE.md, docs/HISTORIA.md, docs/ROSTER.md e a bíblia. As referências estão na página privada cujo link veio na mensagem que abriu a sessão (textos no index.html, imagens em img/); leia as instruções e as decisões aprovadas e olhe cada imagem antes de modelar. Figurino desenhado por personagem (CLAUDE.md): parado, braços soltos e esticados. splash.webp e face.webp renderizados do próprio modelo. No fim, monte uma galeria em página privada com capturas do jogo (frente, lado, costas) de cada modelo, para o autor aprovar.

Quase tudo nas imagens é arte de terceiros ou foto de ator: pegue só clima, silhueta e cores; o modelo é original, sem rosto de ator nem traje copiado peça por peça. Não invente personagem, criatura, cenário ou item além das referências: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões editam ao mesmo tempo. Trabalhe em arquivos NOVOS. Não registre nada em bosses.js, roster.json, chapters.js ou no jogo: batalhas e capítulos são trechos posteriores. Entregue no relatório como usar cada peça (função, parâmetros, linha de registro a adicionar).

Verifique renderizando: `npm ci`, `npx vite`, tools/shot.mjs, tools/play.mjs ou lab.html; olhe os screenshots de frente, lado e costas e corrija. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-l1-prologos`, com push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.

## Como usar as peças (nada está registrado no jogo)

Tudo sai de `src/characters/prologuebc/index.js`: `await figure(id)`.

| Id | Quem |
|---|---|
| `andromeda`, `kenny`, `snape`, `manto`, `newt`, `vapor` | B1 a B6 (`fighters/<id>/`, receita em `forge/fighters/`) |
| `streetbeast`, `goldhatchling`, `raven` | B7, B8, B9 (corpos em código, `PROLOGO_BC_BODIES`) |
| `unseen`, `hatted`, `emberwolf` | C2, C3, C4 (idem; `unseen` precisa de `reveal(1)` para aparecer) |
| `mikhailJovem`, `azraelGaroto`, `henry` | versões menores dos atuais (`YOUNGER`) |

Fotos: `node tools/prologos-bc.mjs shot <saida.png> "id=kenny"` (com o `vite` na porta 5199).
