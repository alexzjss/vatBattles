# Trecho: Ato II, cenários de 2.7 (C16 a C19)
C16 raízes da Yggdrasil (largura de estrada sobre o vazio); C17 salão dourado do Ômega (arena do Cavaleiro azul); C18 Templo de Tyr (plataforma suspensa, portão selado, estátua) com a forja do Sindri, e o trecho de fuga pelo corpo da Jörmungandr, que é jogável (veja src/characters/l2b/jormungandr.js); C19 visão de Svartalfheim (só de cena, vista de longe).

Leia CLAUDE.md (em especial "Padrão de cenário" e "Direção visual"), docs/HISTORIA.md e os capítulos do Ato II da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, leia o texto (descrições e "Decisões do Ato II", que valem sobre o resto) e olhe cada imagem dos seus códigos antes de modelar.

Quase tudo nas imagens é arte de terceiros, foto ou mapa de outro jogo: pegue só clima, silhueta e cores; o modelo é original e nada de imagem vai para o repositório. Sem imagem, siga a descrição do código (as linhas (F) e (P) do texto). Não invente personagem, criatura, cenário ou item além disso: se faltar ou ficar dúbio, pergunte no relatório.

O cenário nunca disputa atenção com os golpes; hora e clima de cada um em src/world/moods.js, num bloco seu. Todo sólido nasce com as fotos (celEnv/prep com mt). Piso de luta calmo e espaço livre para lutar em trio e, onde o texto pede, para o chefe. Trabalhe em arquivos NOVOS numa pasta própria (src/world/a2c5/); em src/world/arenas.js e moods.js só acrescente um bloco seu, para a junção ser simples. Não mexa em bosses.js, roster.json, chapters.js nem scenes.js: batalhas e capítulos são trechos posteriores.

Verifique renderizando (`npm ci`, `npx vite`, tools/play.mjs, tools/shot.mjs), olhe cada screenshot e corrija. `npm run test:texturas` e `npm run build` devem passar. No fim, monte uma galeria em página privada com duas ou três capturas do jogo por cenário, para o autor aprovar, e ponha no relatório o link, o id de cada arena e as dúvidas.

ENTREGA: commits na branch `claude/historia-a2-cenarios-5`, com push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência. Sem pull request.
