# Trecho: capítulo 1.5 Distrito do Pecado e a Mansão da Yae jogável
Torne 'pecado' jogável com o que já existe. Roteiro: Distrito do Pecado cheio de Onis recém-nascidos; a mansão: Codex Signatarius Zero em falas curtas, Yae e as filhas Tsukasa, Ayame e Elisa (a Alice da bíblia aqui se chama Ayame), o ferreiro Murata, os amuletos e o Cataclismo; a fênix vira a Lança da Criação de Thomas; o Trovão Branco toma Mikhail; chefe na FORJA DA YAE (forjaYae): Mikhail possuído, o jogador usa Thomas ou Shinkai e o derruba sem matar (rastro de luz e cortes de vento rápidos); John leva Kenny. Cenários distritoPecado, mansaoYae, forjaYae, bibliotecaYae. Liberar a Lança: hoje lancara e lancaserp estão travadas com found:1 (src/combat/gear.js); ao vencer este capítulo elas passam a aparecer no equipamento do Thomas (veja BOON.has e choices()).

Os cenários já estão registrados em ARENAS (src/world/arenas.js). Personagens: docs/trechos/a1-personagens-*.md, docs/L1_CENAS.md, docs/ATO1_CRIATURAS.md. Siga CLAUDE.md (sem anunciar ataques; cenário não disputa atenção). Ponha o código da batalha em arquivo novo (src/combat/ato1/pecado.js) e siga o formato de combat/prologoA.js. Em fighters/roster.json acrescente só os ids que o seu capítulo usar. O capítulo anterior e o seguinte são feitos agora por outras sessões: não dependa do código delas. Encadeie pelo texto das cenas.

Leia docs/HISTORIA.md (decisões do mestre, formato de capítulo e cena) e o capítulo na bíblia. Personagens, criaturas, cenários e itens novos já estão no repositório: não crie outros nem invente; se faltar ou ficar dúbio, pergunte no relatório. Todo texto em português.

Outras sessões trabalham ao mesmo tempo nos outros capítulos. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, roads/index.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): vença, perca e tente de novo; olhe screenshots das cenas e da luta. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-cap-pecado`, push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
