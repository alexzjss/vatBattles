// The relics of the open world: each one does one thing, for as long as it is carried (all of them at once). Kept in the save by name.
// The rest of the game asks through BOON.relic(key) (combat/gear.js), which answers only while the open world runs.
export const RELICS = {
  cotovia: ['Cotovia congelada', 'Uma aparada perfeita esfria o inimigo.'],
  palpebra: ['Pálpebra de latão', 'Um tilintar baixo avisa que há um corvo de ferro por perto.'],
  alianca: ['Aliança dos Snape', 'Os heróis fora do seu controle recuperam vida aos poucos.'],
  anel: ['Anel daquele que observava', 'O choque de poderes fica mais fácil de vencer.'],
  aureola: ['Auréola rachada', 'Levantar-se na luta devolve mais vida.'],
  brasa: ['Brasa violeta', 'O golpe pesado deixa o inimigo queimando.'],
  chave: ['Chave reserva de Salazar', 'Cada baú traz um material a mais.'],
  corda: ['Corda do castelo infinito', 'Viaje para um acampamento aceso de qualquer lugar, fora de luta (na pausa).'],
  cravelha: ['Cravelha do alaúde do senhor', 'As ferramentas recarregam 20% mais rápido.'],
  dente: ['Dente do primeiro Snape', 'Derrubar um inimigo devolve um pouco de vida.'],
  farpa: ['Farpa dourada', 'Cada gole do frasco cura mais.'],
  moeda: ['Moeda do lago parado', 'Inimigos derrubados dão 15% mais almas.'],
  veludo: ['Veludo do Galhado', 'Os inimigos demoram mais a notar vocês.'],
  agua: ['Água que nunca congelou', 'Beber do frasco fica mais rápido.'],
  suspiro: ['Último suspiro do cavaleiro', 'Com pouca vida, os golpes batem mais forte.'],
  amuleto: ['Amuleto do feiticeiro', 'Golpes e poderes vindos de longe machucam menos.'],
  talisma: ['Talismã da caça', 'Os inimigos deixam material com mais frequência.'],
};
export const effectOf = name => Object.values(RELICS).find(r => r[0] === name)?.[1] || '';
