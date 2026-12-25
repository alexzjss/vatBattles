# Trecho: capítulo 1.3 Castelo do Sol Primordial jogável
Torne 'sol' jogável com o que já existe. Roteiro: Câmara de Jade com o Mestre da Lua (fighters/alfa, rapier): as cenas de ensino, o livro O Poder Dourado, os amuletos, o Nirvana, a Arte de Teseu e a lenda dos Yakshas em falas curtas; depois a planície nevada com o chefe Elemental de Neve (25 m, escalar até os olhos, ele sacode quem escala; docs/ATO1_CRIATURAS.md). Ao vencer, o lobo Fubuki adota Mikhail. Cenários camaraJade, campoNeve. As técnicas listadas como ganhos são proposta (P): não crie mecânica nova para elas.

Os cenários já estão registrados em ARENAS (src/world/arenas.js). Personagens: docs/trechos/a1-personagens-*.md, docs/L1_CENAS.md, docs/ATO1_CRIATURAS.md. Siga CLAUDE.md (sem anunciar ataques; cenário não disputa atenção). Ponha o código da batalha em arquivo novo (src/combat/ato1/sol.js) e siga o formato de combat/prologoA.js. Em fighters/roster.json acrescente só os ids que o seu capítulo usar. O capítulo anterior e o seguinte são feitos agora por outras sessões: não dependa do código delas. Encadeie pelo texto das cenas.

Leia docs/HISTORIA.md (decisões do mestre, formato de capítulo e cena) e o capítulo na bíblia. Personagens, criaturas, cenários e itens novos já estão no repositório: não crie outros nem invente; se faltar ou ficar dúbio, pergunte no relatório. Todo texto em português.

Outras sessões trabalham ao mesmo tempo nos outros capítulos. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, roads/index.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): vença, perca e tente de novo; olhe screenshots das cenas e da luta. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-cap-sol`, push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
