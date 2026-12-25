# Trecho: capítulo 1.4 Vale do Amanhecer e o Cemitério Falso jogável
Torne 'vale' jogável com o que já existe. Roteiro: o vale; o lobo com escudo de cristal captura Suna, Akashi e Kenny; o demônio Ômega possui Andrômeda no pentagrama; os Preferidos do Diabo (akira, kenjiro, akemi, kamui, kei); noite dos Cento e Um Mistérios como defesa por ondas de Onis no cemitério falso até a meia-noite (g.arena.entradas); Kenjiro ensina o Fūhaku a Mikhail na ferraria (em cena); Akira leva o grupo ao Distrito do Pecado. Cenários valeAmanhecer, pentagrama, cemiterioFalso, ferraria. Modelos de cena: fighters de docs/L1_CENAS.md (Suna, Akashi, Oni), docs/trechos/a1-personagens-2.md, andromeda e kenny dos prólogos.

Os cenários já estão registrados em ARENAS (src/world/arenas.js). Personagens: docs/trechos/a1-personagens-*.md, docs/L1_CENAS.md, docs/ATO1_CRIATURAS.md. Siga CLAUDE.md (sem anunciar ataques; cenário não disputa atenção). Ponha o código da batalha em arquivo novo (src/combat/ato1/vale.js) e siga o formato de combat/prologoA.js. Em fighters/roster.json acrescente só os ids que o seu capítulo usar. O capítulo anterior e o seguinte são feitos agora por outras sessões: não dependa do código delas. Encadeie pelo texto das cenas.

Leia docs/HISTORIA.md (decisões do mestre, formato de capítulo e cena) e o capítulo na bíblia. Personagens, criaturas, cenários e itens novos já estão no repositório: não crie outros nem invente; se faltar ou ficar dúbio, pergunte no relatório. Todo texto em português.

Outras sessões trabalham ao mesmo tempo nos outros capítulos. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, roads/index.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): vença, perca e tente de novo; olhe screenshots das cenas e da luta. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-cap-vale`, push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
