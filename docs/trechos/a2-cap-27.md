# Trecho: capítulo 2.7 Yggdrasil e o Templo de Týr (id yggdrasil) jogável
Torne o capítulo jogável pelo seletor, inteiro, com o que já existe. Cenários raizesYggdrasil, salaoOmega, temploTyr, forjaSindri, fugaJormungandr, visaoSvartalfheim; a saída pela igreja com corredor dourado já existe na Torre de Babel. A fuga pelo corpo da Jörmungandr é jogável (falta pôr fugaJormungandr em WAYS). As armas forjadas pelo Sindri melhoram DE VERDADE no equipamento (fica salvo), sem quebrar o duelo avulso.

Leia CLAUDE.md, docs/HISTORIA.md (decisões do mestre, inclusive todas as do Ato II; formato de capítulo e cena) e os capítulos do Ato II na bíblia e nas referências (páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, as "Decisões do Ato II" e as descrições valem sobre a bíblia e o chat). Siga o formato de src/combat/ato1/vale.js e src/combat/prologoA.js.

Personagens e criaturas do Ato II já estão modelados e aprovados (Leva 2: src/characters/l2a e l2b, docs/L2A.md e L2B.md; os demais em docs/L1_CENAS.md e docs/trechos/a1-personagens-*.md). Peças de cena do ato: src/characters/ato2/index.js. Cenários já registrados em ARENAS. Personagem, criatura, cenário e item novos: não crie nem invente; se faltar ou ficar dúbio, pergunte no relatório. Item novo de equipamento nasce com ícone (CLAUDE.md, "Ícones"; npm run test:icones).

Ponha o código da batalha em arquivo novo (src/combat/ato2/<id>.js). Em fighters/roster.json acrescente só os ids que o seu capítulo usar. Outros capítulos do ato são feitos ao mesmo tempo por outras sessões: não dependa do código delas, encadeie pelo texto das cenas. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples. Cenas: quem está em cena vai junto da fala (com, onde). Sem anunciar ataques. Todo texto em português.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): chegue ao fim, perca e tente de novo; olhe screenshots das cenas e de cada etapa. `npm run build` deve passar e, se mexer em cenário, `npm run test:texturas`.

ENTREGA: commits na branch `claude/historia-a2-cap-27`, push só nela, nunca na main. Sem pull request. Não inclua index.html, assets.json, node_modules nem imagens de referência. No relatório: o que o jogador faz, o que não foi verificado e as dúvidas.
