# Trecho: Ato II, itens (I01 a I08)
I01 revólver Colt; I02 e I03 livro esmeralda de Thomas e de Salazar (UM modelo só; levita, abre, absorve energia vermelha); I04 Mão do Destino (esfera azul que suga pedras, espadas e amuletos e encolhe até o item minúsculo: o efeito e o item); I05 contrato de San Venganza; I06 katana branca e dourada do Trovão, com bainha; I07 amuleto de Atlas; I08 catalisador do Harry (e a aura que ele cria).

Leia CLAUDE.md (em especial "Padrão de cenário" e "Direção visual"), docs/HISTORIA.md e os capítulos do Ato II da bíblia. A bíblia e as referências estão nas páginas privadas cujos links vieram na mensagem que abriu a sessão; nas referências, leia o texto (descrições e "Decisões do Ato II", que valem sobre o resto) e olhe cada imagem dos seus códigos antes de modelar.

Quase tudo nas imagens é arte de terceiros, foto ou mapa de outro jogo: pegue só clima, silhueta e cores; o modelo é original e nada de imagem vai para o repositório. Sem imagem, siga a descrição do código (as linhas (F) e (P) do texto). Não invente personagem, criatura, cenário ou item além disso: se faltar ou ficar dúbio, pergunte no relatório.

São itens de cena: modelos (e o efeito de I04 e I08, semirrealista como os outros poderes, sem distorção de imagem) em arquivos NOVOS em src/characters/ato2/, com uma função por item para pôr na mão ou na cena. Veja src/characters/props.js pelo estilo. Não registre nada em gear.js, bosses.js, chapters.js nem no jogo; não entram no equipamento (se algum for virar equipamento depois, o ícone é desse trecho posterior). Efeito novo entra em warm() (src/vfx/power.js).

Verifique renderizando (`npm ci`, `npx vite`, tools/shot.mjs), olhe cada item de perto e na mão. `npm run build` deve passar. No fim, monte uma galeria em página privada para o autor aprovar e ponha no relatório o link, como usar cada peça e as dúvidas.

ENTREGA: commits na branch `claude/historia-a2-itens`, com push só nela, nunca na main. Não inclua index.html, assets.json, node_modules nem imagens de referência. Sem pull request.
