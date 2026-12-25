# Trecho: capítulo 2.3 O Ritual de Ouroboros (id ouroboros) jogável
Torne o capítulo jogável pelo seletor, inteiro, com o que já existe. A batalha pronta é BOSSES.ritual (com o Ômega): junte o Salazar na luta, com barra de ritual, sem estragar o que existe (FOE=ritual no npm run test:duel). Depois, o refúgio onde Azrael morre (cenário em src/world/a2c2/); a volta dele, mais tarde, fica sem explicação.

Leia CLAUDE.md, docs/HISTORIA.md (decisões do mestre, inclusive todas as do Ato II; formato de capítulo e cena) e os capítulos do Ato II na bíblia e nas referências (páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, as "Decisões do Ato II" e as descrições valem sobre a bíblia e o chat). Siga o formato de src/combat/ato1/vale.js e src/combat/prologoA.js.

Personagens e criaturas do Ato II já estão modelados e aprovados (Leva 2: src/characters/l2a e l2b, docs/L2A.md e L2B.md; os demais em docs/L1_CENAS.md e docs/trechos/a1-personagens-*.md). Peças de cena do ato: src/characters/ato2/index.js. Cenários já registrados em ARENAS. Personagem, criatura, cenário e item novos: não crie nem invente; se faltar ou ficar dúbio, pergunte no relatório. Item novo de equipamento nasce com ícone (CLAUDE.md, "Ícones"; npm run test:icones).

Ponha o código da batalha em arquivo novo (src/combat/ato2/<id>.js). Em fighters/roster.json acrescente só os ids que o seu capítulo usar. Outros capítulos do ato são feitos ao mesmo tempo por outras sessões: não dependa do código delas, encadeie pelo texto das cenas. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples. Cenas: quem está em cena vai junto da fala (com, onde). Sem anunciar ataques. Todo texto em português.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): chegue ao fim, perca e tente de novo; olhe screenshots das cenas e de cada etapa. `npm run build` deve passar e, se mexer em cenário, `npm run test:texturas`.

ENTREGA: commits na branch `claude/historia-a2-cap-23`, push só nela, nunca na main. Sem pull request. Não inclua index.html, assets.json, node_modules nem imagens de referência. No relatório: o que o jogador faz, o que não foi verificado e as dúvidas.
