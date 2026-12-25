# Trecho: Ato III, itens
I01 as duas Garras de Hades (usadas por Azrael e Gadreel, decisão 2); I04 flauta Oceano Cinza e pedra verde; I05 lançadores de fio; I06 mapa incompleto e cubo azul; I07 pistola com bala de prata; I08 amuleto crisólido; I09 Núcleo Grisório; I10 Kazerehai preto-esverdeada (um modelo só; Kumoze é o nome dos golpes; parta do modelo de espada do Mikhail em characters/props.js, com ícone próprio em src/ui/items/). Os itens ficam em src/characters/ato3/, uma função por item para pôr na mão ou na cena. Efeito de poder é semirrealista, sem distorção de imagem, e entra em warm().

Leia CLAUDE.md, docs/HISTORIA.md (incluindo as decisões do Ato III) e os capítulos do Ato III da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão. Nas referências, leia o texto do index.html (descrições dos códigos P, C, I, "Decisões do Ato III" e, para os códigos 3xx, a descrição da Leva 3; essas valem sobre a bíblia onde dizem) e olhe img/<código>.jpg de cada código seu antes de modelar. Nem todo código tem imagem.

Quase tudo nas imagens é arte de terceiros, foto de ator ou mapa de outro jogo: pegue só clima, silhueta e cores; o modelo é original, sem rosto de ator nem traje ou emblema copiado, e nada de imagem de referência vai para o repositório (ele é público). Sem imagem, siga a descrição. Não invente personagem, criatura, cenário ou item além disso: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões trabalham ao mesmo tempo: trabalhe em arquivos NOVOS. Não registre nada em bosses.js, chapters.js, scenes.js, roster.json, gear.js ou no jogo: batalhas e capítulos são trechos posteriores, feitos depois que o autor aprovar as galerias.

A galeria mostra cada item de perto e na mão. Verifique renderizando (`npm ci`, `npx vite`, tools/shot.mjs, lab.html), olhe cada captura e corrija. `npm run build` deve passar.

No fim, monte uma galeria em página privada com capturas do jogo, para o autor aprovar, e avise a sessão que orquestra (session_0171LeHBbosXnCz5DnNHjjSJ) com send_message: link da galeria, como usar cada peça e as dúvidas. Responda em português.

ENTREGA: commits na branch `claude/historia-a3-itens`, com push só nela, nunca na main; sem pull request. Não inclua index.html, assets.json, node_modules nem imagens de referência.
