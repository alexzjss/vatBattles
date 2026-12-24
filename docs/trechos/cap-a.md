# Trecho: capítulo A jogável (Prólogo A, Shinkai)
Torne 'pro-shinkai' jogável com o que já existe: personagens (docs/trechos/pa-personagens.md, src/characters/prologo.js), criaturas (docs/PROLOGO_A_CRIATURAS.md) e cenários (src/world/prologo/index.js). Abre com a estrela vista pelos três ao som do sino, depois Domino City. Caminhadas pela cidade, ponte, floresta e árvore; Lobo do Void e Red Fury como encontros do caminho; Nightslasher como chefe em duas fases, com Ekklai aliado na primeira e a morte dele virando a segunda. Shinkai de 14 anos é o atual em menor. Sem Amaterasu e sem luz azulada nas ruas.

Leia docs/HISTORIA.md (decisões do mestre, formato de capítulo e cena) e o capítulo na bíblia. Personagens, criaturas, cenários e itens novos já estão no repositório: não crie outros nem invente; se faltar ou ficar dúbio, pergunte no relatório. Todo texto em português.

Outras sessões trabalham ao mesmo tempo nos outros capítulos. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, roads/index.js, gear.js) mude só o que é do seu capítulo, em blocos próprios, para a junção ser simples.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): vença, perca e tente de novo; olhe screenshots das cenas e da luta. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-cap-a`, push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
