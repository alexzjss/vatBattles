# Capítulos do Ato III: o que vale para todos

Torne o seu capítulo jogável pelo seletor, inteiro, com o que já existe.

Leia CLAUDE.md (inclusive "Dificuldade"), docs/HISTORIA.md (decisões do autor, sobretudo as do Ato III; formato de capítulo e cena) e o seu trecho na bíblia e nas referências (páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, as "Decisões do Ato III" e as descrições valem sobre a bíblia). Siga o formato dos capítulos do Ato II (src/combat/ato2/).

Modelos, itens e cenários do Ato III já estão na main e aprovados: src/characters/l3 (docs/L3A.md, L3B.md, L3D.md), src/characters/ato3, src/world/a3c1 a a3c5 (docs/A3C*.md e docs/trechos/a3-*.md), já registrados em ARENAS. Personagem, criatura, cenário e item novos: não crie nem invente; se faltar ou ficar dúbio, pergunte no relatório.

Ponha a batalha em arquivo novo (src/combat/ato3/<id>.js). Em fighters/roster.json acrescente só os ids que usar. Outros capítulos são feitos ao mesmo tempo por outras sessões: não dependa do código delas, encadeie pelo texto das cenas. Em arquivos compartilhados (bosses.js, chapters.js, scenes.js, arenas.js, gear.js) mude só o que é do seu capítulo, em blocos próprios. Cenas: quem está em cena vai junto da fala (com, onde). Sem anunciar ataques. Texto em português.

Verifique jogando no navegador headless (tools/play.mjs; tools/bot.mjs como base): chegue ao fim, perca e tente de novo, olhe capturas das cenas e de cada etapa. `npm run build` deve passar e, se mexer em cenário, `npm run test:texturas`.

ENTREGA: commits na branch `claude/historia-a3-cap-<seu trecho>`, com push só nela, nunca na main; sem pull request. Não inclua index.html, assets.json, node_modules nem imagens de referência (o repositório é público). Ao terminar, avise a sessão que orquestra (session_0171LeHBbosXnCz5DnNHjjSJ) com send_message: o que o jogador faz, o que não foi verificado e as dúvidas. Responda em português.

A Sakura (modelo 318) é a mesma pessoa que a Yae: no Ato III aparece como Sakura, com o modelo novo.
