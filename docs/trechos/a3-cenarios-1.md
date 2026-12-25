# Trecho: Ato III, cenários C01 a C04
C01 Cinzeiro (campo de cinzas, lua vermelha, estátuas de bestas em roda com a fênix no centro); C02 navio pirata voador (o convés é o ponto de encontro); C03 caverna das memórias com cristais coloridos; C04 templo das seis estátuas de dragão.

Leia CLAUDE.md, docs/HISTORIA.md (incluindo as decisões do Ato III) e os capítulos do Ato III da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão. Nas referências, leia o texto do index.html (descrições dos códigos P, C, I, "Decisões do Ato III" e, para os códigos 3xx, a descrição da Leva 3; essas valem sobre a bíblia onde dizem) e olhe img/<código>.jpg de cada código seu antes de modelar. Nem todo código tem imagem.

Quase tudo nas imagens é arte de terceiros, foto de ator ou mapa de outro jogo: pegue só clima, silhueta e cores; o modelo é original, sem rosto de ator nem traje ou emblema copiado, e nada de imagem de referência vai para o repositório (ele é público). Sem imagem, siga a descrição. Não invente personagem, criatura, cenário ou item além disso: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões trabalham ao mesmo tempo: trabalhe em arquivos NOVOS. Não registre nada em bosses.js, chapters.js, scenes.js, roster.json, gear.js ou no jogo: batalhas e capítulos são trechos posteriores, feitos depois que o autor aprovar as galerias.

"Padrão de cenário" do CLAUDE.md vale inteiro: todo sólido nasce com as fotos (celEnv/prep com mt), o cenário nunca disputa atenção com os golpes, piso de luta calmo e espaço livre para o trio e, onde o texto pede, para o chefe. Hora e clima em src/world/moods.js, num bloco seu. Trabalhe numa pasta própria (src/world/a3c1/); em src/world/arenas.js e moods.js só acrescente um bloco seu. A galeria tem duas ou três capturas por cenário e o id de cada arena. Verifique renderizando (`npm ci`, `npx vite`, tools/play.mjs, tools/shot.mjs), olhe cada captura e corrija. `npm run test:texturas` e `npm run build` devem passar.

No fim, monte uma galeria em página privada com capturas do jogo, para o autor aprovar, e avise a sessão que orquestra (session_0171LeHBbosXnCz5DnNHjjSJ) com send_message: link da galeria, como usar cada peça e as dúvidas. Responda em português.

ENTREGA: commits na branch `claude/historia-a3-cenarios-1`, com push só nela, nunca na main; sem pull request. Não inclua index.html, assets.json, node_modules nem imagens de referência.
