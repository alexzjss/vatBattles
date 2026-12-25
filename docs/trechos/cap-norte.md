# Trecho: capítulo 1.2 Cidade do Norte jogável
Torne 'norte' jogável com o que já existe. Roteiro: voo de dragão até a cidade; ruas das quatro gangues (capangas: gangred/gangblue/ganggreen/gangyellow, nocautear sem matar); porta preta com a senha 7 batidas e depois 2; bar de Oren e Barone; academia com treino (Exaustão Física); Dankiban como chefe (correntes em src/characters/tentacles.js; um raio as corta); depois o Ômega, a Lua Ômega (regeneração precisa ser anulada); fim no Templo do Ar diante da Rainha Yamanaka e de Seraphine. Cenários cidadeNorte, barVelas, academia, temploAr, temploTrono. Personagens: docs/trechos/a1-personagens-1.md.

Os cenários já estão registrados em ARENAS (src/world/arenas.js). Personagens: docs/trechos/a1-personagens-*.md, docs/L1_CENAS.md, docs/ATO1_CRIATURAS.md. Siga CLAUDE.md (sem anunciar ataques; cenário não disputa atenção). Ponha o código da batalha em arquivo novo (src/combat/ato1/norte.js) e siga o formato de combat/prologoA.js. Em fighters/roster.json acrescente só os ids que o seu capítulo usar. O capítulo anterior e o seguinte são feitos agora por outras sessões: não dependa do código delas. Encadeie pelo texto das cenas.

Leia docs/HISTORIA.md (decisões do mestre, formato de capítulo e cena) e o capítulo na bíblia. Personagens, criaturas, cenários e itens novos já estão no repositório: não crie outros nem invente; se faltar ou ficar dúbio, pergunte no relatório. Todo texto em português.

Outras sessões trabalham ao mesmo tempo nos outros capítulos. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, roads/index.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): vença, perca e tente de novo; olhe screenshots das cenas e da luta. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-cap-norte`, push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
