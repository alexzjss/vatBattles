# Trecho: Ato I, criaturas e a Lança da Criação
Elemental de Neve (25 m, quadrúpede branco com cristais azuis; o jogador escalará o corpo até os olhos, então entregue pontos de apoio), o lobo branco Fubuki (filhote), o lobo de 1.4 (branco, preto e vermelho, com escudo de placas hexagonais translúcidas), a montaria em chamas de John (cavalo; veja o que src/characters já tem de cavalo) e a Lança da Criação de Thomas nas formas Ra (dourada) e Serpente (verde), como itens novos em src/characters/props.js. Modelos e animações básicas (parado, andar, ataques descritos, morte). Há exemplos em src/characters/hunts/, src/characters/dragon.js e forge/creatures.mjs. Efeitos semirrealistas, sem distorção (CLAUDE.md).

Leia CLAUDE.md, docs/HISTORIA.md, docs/ROSTER.md e os capítulos 1.2 a 1.5 da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, leia ATO1_REFERENCIAS.md (as "Decisões do mestre", no fim, valem sobre o resto) e olhe cada imagem antes de modelar.

Quase tudo nas imagens é arte de terceiros ou foto de ator: pegue só clima, silhueta e cores; o modelo é original, sem rosto de ator nem traje copiado peça por peça. Não invente personagem, criatura, cenário ou item além das referências: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões editam ao mesmo tempo. Trabalhe em arquivos NOVOS. Não registre nada em bosses.js, roster.json, chapters.js ou no jogo: batalhas e capítulos são trechos posteriores. Entregue no relatório como usar cada peça (função, parâmetros, linha de registro a adicionar).

Verifique renderizando: `npm ci`, `npx vite`, tools/shot.mjs, tools/play.mjs ou lab.html; olhe os screenshots de frente, lado e costas e corrija. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-a1-criaturas`, com push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
