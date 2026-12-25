# Trecho: Ato III, armaduras dos heróis
I02 armaduras de Pedra Primeva para Mikhail, Shinkai e Thomas (decisão: traje novo que fica no equipamento); I03 armaduras celestes Umbra, Peixes, Águia e Yeti (a bíblia não diz com certeza quem veste cada uma: procure, proponha e pergunte). São trajes: veja como os trajes atuais dos heróis são feitos (forge/fighters, src/characters) e não mude cabelo, rosto nem proporções (CLAUDE.md, Personagens; o tronco segue trunk.js). Desenhe o ícone de cada traje em src/ui/items/ (regra de ícones do CLAUDE.md), sob a chave que propuser; o registro fica para o trecho do capítulo.

Leia CLAUDE.md, docs/HISTORIA.md (incluindo as decisões do Ato III) e os capítulos do Ato III da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão. Nas referências, leia o texto do index.html (descrições dos códigos P, C, I, "Decisões do Ato III" e, para os códigos 3xx, a descrição da Leva 3; essas valem sobre a bíblia onde dizem) e olhe img/<código>.jpg de cada código seu antes de modelar. Nem todo código tem imagem.

Quase tudo nas imagens é arte de terceiros, foto de ator ou mapa de outro jogo: pegue só clima, silhueta e cores; o modelo é original, sem rosto de ator nem traje ou emblema copiado, e nada de imagem de referência vai para o repositório (ele é público). Sem imagem, siga a descrição. Não invente personagem, criatura, cenário ou item além disso: se faltar ou ficar dúbio, pergunte no relatório.

Outras sessões trabalham ao mesmo tempo: trabalhe em arquivos NOVOS. Não registre nada em bosses.js, chapters.js, scenes.js, roster.json, gear.js ou no jogo: batalhas e capítulos são trechos posteriores, feitos depois que o autor aprovar as galerias.

Figurino desenhado por personagem (CLAUDE.md): parado, braços soltos e esticados; splash.webp e face.webp renderizados do próprio modelo. Versões (V) reaproveitam o modelo existente. Criaturas podem ser corpos em código (veja src/characters/l1 e l2a) em src/characters/l3/, num arquivo seu. A galeria mostra frente, lado e costas. Verifique renderizando (`npm ci`, `npx vite`, tools/shot.mjs, lab.html), olhe cada captura e corrija. `npm run build` deve passar.

No fim, monte uma galeria em página privada com capturas do jogo, para o autor aprovar, e avise a sessão que orquestra (session_0171LeHBbosXnCz5DnNHjjSJ) com send_message: link da galeria, como usar cada peça e as dúvidas. Responda em português.

ENTREGA: commits na branch `claude/historia-a3-trajes`, com push só nela, nunca na main; sem pull request. Não inclua index.html, assets.json, node_modules nem imagens de referência.
