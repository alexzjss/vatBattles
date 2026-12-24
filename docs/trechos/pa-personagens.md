# Trecho: Prólogo A, personagens e a Denkirehai
Modelos originais de Ekklai, Mizu, Musashi Museigen (com a katana sem bainha), Yaksha das Chamas (Kaizer, que NÃO é o Kaiser Salazar já existente em fighters/kaiser), Lilian, Caim, Dominik, o uniforme do esquadrão e o ser de capuz vermelho. Siga a receita de docs/ROSTER.md (forge/fighters/<id>.js, fighters/<id>/), com splash.webp e face.webp renderizados do próprio modelo. A katana Denkirehai entra como item novo em src/characters/props.js. O Shinkai usa o modelo atual, menor: não crie outro.

Leia docs/HISTORIA.md (contrato e decisões do Prólogo A), docs/ROSTER.md e a seção "Prólogo A" da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão; na de referências, leia PROLOGO_A_REFERENCIAS.md e olhe cada imagem antes de modelar. Não invente personagem, criatura, cenário ou item além dessas referências: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões editam ao mesmo tempo src/ui, src/story, src/game.js, src/combat e src/world (textos). Trabalhe em arquivos NOVOS. Não registre nada em bosses.js, roster.json, chapters.js ou no jogo: a batalha e o capítulo são um trecho posterior. Entregue no relatório como usar cada peça (função, parâmetros, linha de registro a adicionar).

Verifique renderizando: `npm ci`, `npx vite`, tools/shot.mjs, tools/play.mjs ou lab.html; olhe os screenshots de frente, lado e costas e corrija. `npm run build` deve passar.

ENTREGA: commits na branch `claude/historia-pa-personagens`, com push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência.
