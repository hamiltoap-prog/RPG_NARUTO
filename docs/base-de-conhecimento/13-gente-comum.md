# Gente comum

> Base de conhecimento do RPG de Naruto da mesa (app Mesa Ninja). Pessoas comuns do mundo: tipos, níveis, o jeito de cada país, grupos de encontro e imagens.
> Gerado em 16/12/2026 a partir de: docs/regras-da-casa.md, src/data/genteComum.ts, src/lib/genteComum.ts.
> Em conflito entre arquivos, vale a ordem do arquivo 00 (decisão do mestre > regras da casa > manual).

# Regras da casa sobre gente comum

## Gente comum

Assim como o Bestiário é dos bichos, o painel do mestre tem a aba **Gente comum**: comerciantes, ofícios, guardas, monges, nobres, ladrões de todo tamanho e ninjas à paisana. São 52 tipos em 7 grupos (Comércio, Ofícios e serviços, Guardas e autoridades, Nobreza/templos/viajantes, Ladrões e bandidos, Criminosos com treino ninja, Shinobi à paisana). A lista completa está no arquivo 13 da base de conhecimento.

- **Ficha jogável de verdade:** a pessoa sai pelas mesmas contas do personagem jogador — atributos, PV, chakra, CA e Pontos de Resistência pelo nível e pela classe, golpes prontos com as armas do tipo (bônus de ataque e dano já somados), perícias com o bônus e as características da classe até aquele nível.
- **Gente comum é fraca:** atributo 8 é a média absoluta (manual, "NPCs do dia a dia"). Civil usa o arranjo 12, 11, 10, 10, 9, 8 e quase nunca passa do nível 4. Cada tipo tem uma faixa de nível (vendedor ambulante só nível 1; chefe de bando de 4 a 8; ninja renegado de 6 a 14).
- **Três tipos de experiência:** **civil** (não luta: 1 arma, sem chakra, foge), **treinado** (luta, mas sem jutsu: guardas, samurais, bandidos) e **treino ninja** (usa jutsu: ex-genin, nukenin, espião, ninja à paisana). Só quem tem treino ninja sabe jutsu; os elementos vêm do país.
- **Cada país tem o seu jeito:** a mesma pessoa muda de roupa, de nome e de mercadoria conforme o país. No País do Vento o salteador vira "Saqueador das dunas", o mercador vende especiarias e tâmaras, e todo mundo tem o traço *Filho do deserto*. Pirata só existe em país de costa. Cada país dá um traço regional (ex.: Ferro → *Sentinela da neve*).
- **Postura:** cada tipo chega **amigável**, **neutro** ou **hostil**. É ponto de partida: o mestre decide como a conversa anda.
- **Criação rápida:** escolhe o tipo, o país e a força (fraco, comum, forte ou o nível exato) e quantos (1 a 8). Com 1, a ficha abre para revisar; com mais, guarda todos de uma vez, cada um com nome e sorteio próprios. As fichas vão para a pasta **Gente comum / País X**.
- **Catálogo:** mostra todos os tipos, filtra por grupo, e "ver como é em" mostra o tipo com o jeito de um país. "Criar ficha" já abre a criação rápida com o tipo e o país escolhidos.
- **Nos encontros:** o sorteio escolhe um grupo que combina com a região (bando de salteadores na estrada, piratas no mar, patrulha da guarda na cidade, monges no País do Fogo, samurais no País do Ferro). O líder vem no nível do perigo e os outros um pouco abaixo; ninguém sai do nível que o tipo permite. Antes de pôr no mapa, o mestre sobe ou desce o nível de cada um, tira ou põe mais um. Gente hostil entra no mapa como adversário; amigável e neutra, como NPC.
- **Que gente:** no sorteio, **Todos**, **Só inimigos** (os hostis) ou **Só gente de paz** (amigáveis e neutros: comerciante, caravana, monges, barqueiro, colhedores de ervas, romaria, patrulha...). A cena lembra a escolha. Comerciante também aparece na floresta e na montanha, não só na estrada.
- **Rosto sem repetir:** cada pessoa do encontro sai com um rosto diferente, e diferente de quem já está no mapa. Quando acabam as imagens do tipo naquele país, o rosto vem de um tipo parecido do mesmo país (um brutamontes ou gatuno passa por salteador; patrulha e genin se emprestam); depois, das neutras. Se o sexo sorteado não tem rosto livre, a pessoa vira do outro sexo (o nome acompanha). Só repete quando não sobra nenhum. Vale também na criação rápida de várias fichas.
- **Fichas temporárias:** como os bichos, a gente do encontro fica **caída** a 0 PV até o mestre clicar no ✕ da peça, e some ao **dispensar o encontro**.
- **Quem mora ali fica:** marcando **Perto de uma vila**, quem mora no lugar (comerciante, ferreiro, estalajadeiro, guarda, monge...) e não chegou hostil fica na mesa quando o encontro acaba, na pasta Gente comum do país. No encontro em andamento, o botão de cada pessoa troca entre "fica na mesa quando acabar" e "vai embora quando acabar". Ladrão, bandido e criminoso nunca ficam.
- **Imagens:** moram no próprio site, em `public/gente/`, num círculo com o fundo do país. Os países principais têm imagens próprias de cada tipo, com o jeito de lá (5 por tipo no comércio, 3 nos guardas e autoridades e em todos os outros grupos, um homem e uma mulher nos ofícios e serviços); os outros usam as **neutras** ("Regiões diversas"). Cada imagem tem o sexo marcado, e o gerador combina a imagem com o nome sorteado. Fundo próprio só para Fogo, Vento, Terra, Água e Relâmpago; os demais usam o fundo neutro. Tipo sem imagem mostra as iniciais até a arte chegar. A convenção de nomes está no arquivo 13.

# Os 52 tipos

## Comércio (8)

Quem vende: da barraca de rua ao mercador rico.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Vendedor ambulante | 1 | Civil (não luta) | Amigável | sim | — |
| Mercador de caravana | 1–2 | Civil (não luta) | Neutro | não | — |
| Lojista de armas ninja | 2–4 | Treinado (luta, sem jutsu) | Neutro | sim | — |
| Boticário | 1–3 | Civil (não luta) | Amigável | sim | — |
| Dono de estalagem | 1–2 | Civil (não luta) | Amigável | sim | — |
| Dono de casa de chá | 1 | Civil (não luta) | Amigável | sim | — |
| Penhorista | 1–3 | Civil (não luta) | Neutro | sim | — |
| Mercador rico | 1–3 | Civil (não luta) | Neutro | não | — |

### Vendedor ambulante
Anda com a banca nas costas ou num carrinho, vendendo comida, quinquilharia e o que a terra dá.
- **Nível:** 1 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Carisma, Sabedoria
- **Armas:** Bastão
- **Perícias:** Persuasão, Intuição
- **Carrega:** Mochila, Kit de Refeições · 10–60 ryō
- **Vende:** o que o país produz (ver a tabela dos países)
- **Pechincha:** vantagem em Persuasão para negociar preço.
- **Como age:** Grita por socorro, protege a mercadoria e foge se a coisa ficar feia.

### Mercador de caravana
Leva carroças de mercadoria de uma cidade a outra e paga bem a quem garante a viagem.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Neutro
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Carisma, Inteligência
- **Armas:** Espada Curta, Bastão
- **Perícias:** Persuasão, Intuição, Investigação
- **Carrega:** Mochila, Rações de Campo (1 dia), Barraca para Duas Pessoas · 150–400 ryō
- **Vende:** o que o país produz (ver a tabela dos países)
- **Contratante:** costuma viajar com guarda-costas; pode contratar o grupo como escolta.
- **Como age:** Manda os guarda-costas na frente e se esconde atrás das carroças.

### Lojista de armas ninja
Vende kunai, shuriken, selos e armaduras — e sabe muito bem usar o que vende.
- **Nível:** 2–4 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Armas · **Atributos fortes:** Destreza, Inteligência
- **Armas:** Kunai, Shuriken (5), Espada Curta · **Armadura:** Armadura de Couro
- **Perícias:** Bukijutsu, Ofícios, Persuasão
- **Carrega:** Kit de Artesão, Selos Explosivos · 200–600 ryō
- **Vende:** armas ninja, ferramentas e armaduras leves
- **Olho de armeiro:** examinando uma arma, sabe o valor dela e se tem defeito ou veneno.
- **Como age:** Pega a primeira arma do balcão e defende a loja; não persegue ninguém na rua.

### Boticário
Prepara ervas, unguentos, pílulas simples e, por baixo do balcão, alguns venenos.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Médico · **Atributos fortes:** Inteligência, Sabedoria
- **Armas:** Senbon (5)
- **Perícias:** Medicina, Natureza, Investigação
- **Carrega:** Kit Médico, Pílula de Sangue, Kit de Veneno · 80–300 ryō
- **Vende:** remédios, ervas, pílulas de sangue e, em segredo, venenos
- **Remédio na hora:** com uma ação, trata um ferido e devolve 1d6 PV (uma vez por pessoa por descanso).
- **Como age:** Joga pó nos olhos de quem ataca e se tranca nos fundos.

### Dono de estalagem
Tem quartos, comida quente e ouvidos para todo boato que passa pelo balcão.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Carisma, Sabedoria
- **Armas:** Bastão
- **Perícias:** Intuição, Persuasão
- **Carrega:** Kit de Cozinha · 100–400 ryō
- **Vende:** quarto, banho, comida e bebida
- **Ouvido de balcão:** sabe os boatos da região; vantagem em testes para conseguir informação local.
- **Como age:** Expulsa briguentos com o cabo da vassoura e chama a guarda.

### Dono de casa de chá
Serve chá, doces e lámen; conhece os fregueses pelo nome e pelo pedido.
- **Nível:** 1 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Carisma, Destreza
- **Armas:** nenhuma
- **Perícias:** Persuasão, Ofícios
- **Carrega:** Kit de Cozinha · 40–150 ryō
- **Vende:** chá, doces, lámen e bolinhos
- **Freguês de casa:** lembra de todo rosto que comeu ali no último mês.
- **Como age:** Se esconde atrás do balcão e reclama do prejuízo depois.

### Penhorista
Compra e empresta sobre qualquer coisa de valor — e nem sempre pergunta de onde veio.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Inteligência, Carisma
- **Armas:** Besta Leve
- **Perícias:** Investigação, Intuição, Enganação
- **Carrega:** Kit de Falsificação · 300–1200 ryō
- **Vende:** objetos usados, joias, armas de segunda mão
- **Avaliador:** sabe o preço justo de um objeto só de olhar; paga a metade.
- **Como age:** Tem uma besta carregada debaixo do balcão e um guarda-costas nos fundos.

### Mercador rico
Dono de armazéns, barcos ou caravanas inteiras. Compra pessoas, favores e silêncio.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Neutro
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Carisma, Inteligência
- **Armas:** Espada Curta
- **Perícias:** Persuasão, Enganação, Intimidação
- **Carrega:** Relógio de Bolso, Pergaminho de Armazenamento · 1000–5000 ryō
- **Vende:** o que o país produz (ver a tabela dos países)
- **Bolso fundo:** anda com capangas ou guarda-costas; paga para quem resolver seus problemas.
- **Como age:** Nunca luta: oferece dinheiro, ameaça e manda os contratados.

## Ofícios e serviços (12)

Quem trabalha com as mãos ou atende o público.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Ferreiro | 1–4 | Civil (não luta) | Amigável | sim | — |
| Camponês | 1 | Civil (não luta) | Amigável | sim | — |
| Pescador | 1–2 | Civil (não luta) | Amigável | sim | — |
| Caçador | 1–4 | Treinado (luta, sem jutsu) | Amigável | sim | Caçador da neve (frio e neve); Caçador das dunas (deserto) |
| Minerador | 1–3 | Civil (não luta) | Amigável | sim | só em montanha, frio e neve, deserto |
| Artesão | 1–2 | Civil (não luta) | Amigável | sim | — |
| Curandeiro do povoado | 1–3 | Civil (não luta) | Amigável | sim | — |
| Artista de rua | 1–2 | Civil (não luta) | Amigável | sim | — |
| Anfitrião ou anfitriã de casa de chá | 1–3 | Civil (não luta) | Amigável | sim | — |
| Mensageiro | 1–2 | Civil (não luta) | Amigável | não | — |
| Barqueiro | 1–3 | Civil (não luta) | Amigável | sim | Marinheiro (costa e ilhas) |
| Mestre de dojo | 5–10 | Treinado (luta, sem jutsu) | Amigável | sim | — |

### Ferreiro
Forja ferramentas, ferraduras e armas. Braço grosso de bater o malho o dia inteiro.
- **Nível:** 1–4 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Constituição
- **Armas:** Clava de Guerra · **Armadura:** Armadura Acolchoada
- **Perícias:** Ofícios, Atletismo
- **Carrega:** Kit de Artesão · 100–400 ryō
- **Vende:** armas comuns, ferramentas e consertos
- **Braço de bigorna:** vantagem em testes de Força para empurrar, erguer e quebrar.
- **Como age:** Pega o malho e fica na porta da forja; não corre de ninguém.

### Camponês
Planta arroz, cria bichos e paga imposto. Conhece cada palmo da terra dele.
- **Nível:** 1 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Explorador · **Atributos fortes:** Constituição, Sabedoria
- **Armas:** Foice de Mão, Bastão
- **Perícias:** Natureza, Lidar com Animais
- **Carrega:** 5–30 ryō
- **Conhece a terra:** sabe onde há água, abrigo e atalho na própria região.
- **Como age:** Foge com a família; se encurralado, briga com a ferramenta que tiver na mão.

### Pescador
Vive do rio ou do mar, de barco pequeno e rede remendada.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Explorador · **Atributos fortes:** Constituição, Destreza
- **Armas:** Rede, Foice de Mão
- **Perícias:** Natureza, Atletismo, Sobrevivência
- **Carrega:** Corda (15 metros) · 5–40 ryō
- **Vende:** peixe fresco e seco
- **Gente da água:** nada com o deslocamento normal e prende a respiração por 5 minutos.
- **Como age:** Joga a rede em quem ameaça e pula na água para fugir.

### Caçador
Caça e corta lenha longe da cidade; segue rastro como ninguém.
- **Nível:** 1–4 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Caçador · **Atributos fortes:** Destreza, Sabedoria
- **Armas:** Arco Curto, Machado de Mão · **Armadura:** Armadura de Couro
- **Perícias:** Sobrevivência, Natureza, Furtividade, Percepção
- **Carrega:** Kit de Armadilhas, Corda (15 metros) · 20–80 ryō
- **Vende:** peles, carne seca e lenha
- **Rastreador:** vantagem em Sobrevivência para seguir rastros e achar caça.
- **Como age:** Atira de longe, de trás das árvores, e some no mato se perder.

### Minerador
Quebra pedra o dia todo atrás de ferro, sal ou pedra de chakra.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Explorador · **Atributos fortes:** Força, Constituição
- **Armas:** Machado de Mão
- **Perícias:** Atletismo, Natureza
- **Carrega:** Pá, Bastão Luminoso · 10–50 ryō
- **Olho de mina:** enxerga no escuro de túnel como na penumbra e sente quando a rocha vai ceder.
- **Como age:** Briga com a picareta em grupo; sozinho, corre para o túnel que conhece.

### Artesão
Carpinteiro, oleiro, tecelão ou fabricante de papel para selos.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Destreza, Inteligência
- **Armas:** Machado de Mão
- **Perícias:** Ofícios, Investigação
- **Carrega:** Kit de Artesão · 30–120 ryō
- **Vende:** objetos do ofício (móveis, potes, tecidos, papel)
- **Mão de obra:** conserta ou improvisa um objeto simples em 10 minutos.
- **Como age:** Larga tudo e corre; volta depois para contar o prejuízo.

### Curandeiro do povoado
Onde não há ninja médico, é ele quem costura cortes e põe osso no lugar.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Médico · **Atributos fortes:** Sabedoria, Inteligência
- **Armas:** Bastão
- **Perícias:** Medicina, Natureza, Intuição
- **Carrega:** Kit Médico · 20–100 ryō
- **Vende:** curativos e tratamento
- **Mãos de cura:** com uma ação e o Kit Médico, devolve 1d8 PV a alguém (uma vez por pessoa por descanso).
- **Como age:** Não ataca ninguém; corre para cuidar de quem caiu.

### Artista de rua
Músico, malabarista, titereiro ou contador de histórias que vive de moedas na praça.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Genjutsu · **Atributos fortes:** Carisma, Destreza
- **Armas:** Funda
- **Perícias:** Atuação, Acrobacia, Prestidigitação
- **Carrega:** 5–40 ryō
- **Plateia:** espalha uma notícia pela cidade inteira em um dia.
- **Como age:** Faz barulho, chama atenção da multidão e escapa no meio dela.

### Anfitrião ou anfitriã de casa de chá
Dança, toca, serve e escuta. Os clientes ricos contam a ela o que não contam a ninguém.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Genjutsu · **Atributos fortes:** Carisma, Sabedoria
- **Armas:** Senbon (5)
- **Perícias:** Atuação, Persuasão, Intuição
- **Carrega:** Kit de Disfarce · 50–300 ryō
- **Confidente:** vantagem em Persuasão e Intuição numa conversa a sós.
- **Como age:** Finge desmaio, grita ou crava um grampo de cabelo em quem chegar perto.

### Mensageiro
Leva cartas, encomendas e recados de cidade em cidade, a pé ou a cavalo.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Amigável
- **Classe base:** Ninja Explorador · **Atributos fortes:** Destreza, Constituição
- **Armas:** Espada Curta
- **Perícias:** Atletismo, Sobrevivência
- **Carrega:** Bolsa de Cintura, Rações de Campo (1 dia) · 20–80 ryō
- **Pernas de estrada:** deslocamento +3 metros; não se cansa no primeiro dia de marcha forçada.
- **Como age:** Protege a carta, não a vida de ninguém: corre.

### Barqueiro
Atravessa gente e carga pelo rio ou entre as ilhas; sabe onde a corrente engana.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Explorador · **Atributos fortes:** Força, Constituição
- **Armas:** Bastão, Lança com Gancho
- **Perícias:** Atletismo, Natureza, Percepção
- **Carrega:** Corda (15 metros) · 10–60 ryō
- **Vende:** travessia (5 a 20 ryo por pessoa)
- **Pernas de convés:** sem desvantagem em barco balançando; vantagem em Atletismo na água.
- **Como age:** Usa o remo como bastão; se perder, vira o barco e some na água.

### Mestre de dojo
Ensina luta e disciplina aos filhos da cidade. Sem jutsu, mas com décadas de treino.
- **Nível:** 5–10 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Taijutsu ou Especialista em Armas · **Atributos fortes:** Destreza, Sabedoria, Força
- **Armas:** Bastão, Katana (Espada Longa), Nunchaku
- **Perícias:** Taijutsu, Bukijutsu, Atletismo, Intuição
- **Carrega:** 100–400 ryō
- **Vende:** aulas
- **Mestre:** em 10 dias de treino, ensina proficiência numa arma ou em Taijutsu.
- **Leitura de luta:** vantagem no primeiro ataque contra quem ele já viu lutar.
- **Como age:** Pede que parem; se não pararem, desarma e derruba sem matar.

## Guardas e autoridades (6)

Quem guarda a cidade, a estrada ou um senhor.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Guarda da cidade | 1–3 | Treinado (luta, sem jutsu) | Neutro | sim | — |
| Capitão da guarda | 4–7 | Treinado (luta, sem jutsu) | Neutro | sim | — |
| Guarda-costas | 2–6 | Treinado (luta, sem jutsu) | Neutro | não | — |
| Samurai | 3–9 | Treinado (luta, sem jutsu) | Neutro | não | — |
| Guarda do senhor feudal | 5–10 | Treino ninja (usa jutsu) | Neutro | não | — |
| Coletor de impostos | 1 | Civil (não luta) | Neutro | não | — |

### Guarda da cidade
Patrulha ruas e portões, cobra pedágio e prende bêbado. Não é páreo para ninja.
- **Nível:** 1–3 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Constituição
- **Armas:** Sasumata (Lança Bifurcada), Jitte, Bastão · **Armadura:** Armadura Acolchoada, Armadura de Couro
- **Perícias:** Atletismo, Intimidação, Percepção
- **Carrega:** 10–50 ryō
- **Apito:** dentro da cidade, chama 1d4 guardas que chegam em 1d4 rodadas.
- **Como age:** Manda parar em nome da lei, cerca em grupo e tenta prender, não matar.

### Capitão da guarda
Comanda os guardas de uma cidade ou de um posto de fronteira.
- **Nível:** 4–7 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Carisma, Constituição
- **Armas:** Katana (Espada Longa), Jitte · **Armadura:** Couro Batido, Colete de Combate
- **Perícias:** Atletismo, Intimidação, Investigação, Percepção
- **Carrega:** Rádio Sinalizador · 80–250 ryō
- **Comando:** ação bônus — um guarda aliado a até 9 metros ataca uma vez usando a reação dele.
- **Como age:** Organiza os guardas, fecha as saídas e só entra na luta quando precisa.

### Guarda-costas
Espadachim sem senhor (rōnin) que vende a espada a quem paga a viagem.
- **Nível:** 2–6 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Neutro
- **Classe base:** Especialista em Armas · **Atributos fortes:** Destreza, Força, Constituição
- **Armas:** Katana (Espada Longa), Espada Larga, Naginata · **Armadura:** Armadura de Couro, Couro Batido
- **Perícias:** Bukijutsu, Percepção, Intimidação
- **Carrega:** 50–200 ryō
- **Proteger:** reação — quando alguém ataca quem ele protege a até 2 metros, o ataque sofre desvantagem.
- **Como age:** Fica colado no contratante; só persegue se mandarem.

### Samurai
Guerreiro de espada e honra, que passa chakra pela lâmina. É a força armada do País do Ferro.
- **Nível:** 3–9 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Neutro
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Constituição, Sabedoria
- **Armas:** Katana (Espada Longa), Odachi (Espada Grande), Naginata · **Armadura:** Colete de Combate, Colete de Combate Blindado
- **Perícias:** Bukijutsu, Atletismo, Intimidação, História
- **Carrega:** 80–300 ryō
- **Iaijutsu:** no primeiro turno do combate, o primeiro golpe com a espada tem vantagem e soma +1 dado de dano.
- **Disciplina:** vantagem contra ficar amedrontado.
- **Como age:** Anuncia o nome, desafia o mais forte e não ataca quem está caído.

### Guarda do senhor feudal
Ninja de elite a serviço da corte, e não da vila. Protege o senhor feudal e a família dele.
- **Nível:** 5–10 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Neutro
- **Classe base:** Especialista em Armas ou Especialista em Ninjutsu ou Especialista em Taijutsu · **Atributos fortes:** Constituição, Destreza, Sabedoria
- **Armas:** Katana (Espada Longa), Kunai, Shuriken (5) · **Armadura:** Colete Chunin
- **Perícias:** Percepção, Intuição, Intimidação
- **Carrega:** Rádio Comunicador, Selos Explosivos · 200–800 ryō
- **Juramento:** não recua enquanto o senhor estiver em perigo; vantagem em salvaguardas para ficar de pé.
- **Como age:** Põe o corpo na frente do senhor e acaba com a ameaça sem conversa.

### Coletor de impostos
Funcionário do senhor feudal: cobra, registra e carimba. Odiado em todo vilarejo.
- **Nível:** 1 · **Experiência:** Civil (não luta) · **Chega:** Neutro
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Inteligência, Carisma
- **Armas:** nenhuma
- **Perícias:** Investigação, Intimidação, História
- **Carrega:** Pergaminhos de Gravação · 100–300 ryō
- **Selo oficial:** atacá-lo ou enganá-lo é crime contra o senhor feudal.
- **Como age:** Ameaça com a lei e foge para trás dos guardas.

## Nobreza, templos e viajantes (5)

Corte, monges, sacerdotisas, peregrinos e gente da rua.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Nobre da corte | 1–2 | Civil (não luta) | Neutro | não | — |
| Monge guerreiro | 3–9 | Treino ninja (usa jutsu) | Amigável | sim | — |
| Sacerdotisa ou sacerdote de santuário | 1–3 | Civil (não luta) | Amigável | sim | — |
| Peregrino | 1–2 | Civil (não luta) | Amigável | não | — |
| Órfão de rua | 1 | Civil (não luta) | Amigável | sim | — |

### Nobre da corte
Parente do senhor feudal ou membro de família rica. Mimado, poderoso e cheio de pedidos.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Neutro
- **Classe base:** Especialista em Genjutsu · **Atributos fortes:** Carisma, Inteligência
- **Armas:** nenhuma
- **Perícias:** História, Persuasão, Intimidação
- **Carrega:** Relógio de Bolso · 2000–8000 ryō
- **Influência:** uma carta dele abre portas — ou manda prender alguém.
- **Como age:** Exige proteção aos gritos e oferece recompensa a quem salvá-lo.

### Monge guerreiro
Vive num templo de montanha, reza, medita e treina chakra no próprio corpo.
- **Nível:** 3–9 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Taijutsu · **Atributos fortes:** Sabedoria, Força, Constituição
- **Armas:** Bastão, Braçadeiras de Combate
- **Perícias:** Taijutsu, Intuição, História, Medicina
- **Carrega:** Papel para Selos · 0–30 ryō
- **Disciplina do templo:** vantagem contra Genjutsu e contra ficar amedrontado.
- **Como age:** Oferece paz uma vez; depois luta com as mãos, sem tirar sangue se puder.

### Sacerdotisa ou sacerdote de santuário
Cuida do santuário, vende amuletos e faz os ritos da cidade. Algumas sabem selar.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Genjutsu · **Atributos fortes:** Sabedoria, Carisma
- **Armas:** Arco Curto
- **Perícias:** História, Intuição, Medicina
- **Carrega:** Papel para Selos · 20–100 ryō
- **Vende:** amuletos, incenso e ritos
- **Amuleto:** uma vez por dia, dá a um aliado vantagem na próxima salvaguarda contra Genjutsu.
- **Como age:** Protege o santuário com o arco do ritual e chama os moradores.

### Peregrino
Viaja de templo em templo com pouca coisa nas costas e muita história para contar.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Amigável
- **Classe base:** Ninja Explorador · **Atributos fortes:** Sabedoria, Constituição
- **Armas:** Bastão
- **Perícias:** Sobrevivência, História, Intuição
- **Carrega:** Mochila, Saco de Dormir, Rações de Campo (1 dia) · 0–20 ryō
- **Viu muita coisa:** sabe um boato verdadeiro de outro país.
- **Como age:** Implora pela vida e oferece o pouco que tem.

### Órfão de rua
Criança que se vira sozinha pelas vielas: pede, carrega recado e, às vezes, rouba.
- **Nível:** 1 · **Experiência:** Civil (não luta) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Explorador · **Atributos fortes:** Destreza, Sabedoria
- **Armas:** nenhuma
- **Perícias:** Furtividade, Prestidigitação, Percepção
- **Carrega:** 0–5 ryō
- **Pequeno e rápido:** vantagem em Furtividade no meio da multidão; Desengajar como ação bônus.
- **Como age:** Some por um buraco na cerca que só ele conhece.

## Ladrões e bandidos (9)

Do batedor de carteira ao chefe de bando — sem treino ninja.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Batedor de carteira | 1–2 | Civil (não luta) | Hostil | não | — |
| Gatuno | 1–3 | Treinado (luta, sem jutsu) | Hostil | não | — |
| Golpista | 1–3 | Civil (não luta) | Neutro | não | — |
| Salteador de estrada | 1–3 | Treinado (luta, sem jutsu) | Hostil | não | Saqueador das dunas (deserto); Salteador da montanha (montanha); Saqueador da neve (frio e neve); Salteador da costa (costa e ilhas) |
| Arqueiro de emboscada | 2–4 | Treinado (luta, sem jutsu) | Hostil | não | — |
| Brutamontes | 2–5 | Treinado (luta, sem jutsu) | Hostil | não | — |
| Contrabandista | 2–5 | Treinado (luta, sem jutsu) | Neutro | não | — |
| Pirata | 2–6 | Treinado (luta, sem jutsu) | Hostil | não | só em costa e ilhas |
| Chefe de bando | 4–8 | Treinado (luta, sem jutsu) | Hostil | não | Capitão pirata (costa e ilhas); Chefe dos saqueadores (deserto) |

### Batedor de carteira
O ladrão mais fraco: esbarra, pede desculpa e já levou a bolsa.
- **Nível:** 1–2 · **Experiência:** Civil (não luta) · **Chega:** Hostil
- **Classe base:** Ninja Explorador · **Atributos fortes:** Destreza, Carisma
- **Armas:** Kunai
- **Perícias:** Prestidigitação, Furtividade, Enganação
- **Carrega:** Bolsa de Cinto · 5–40 ryō
- **Mão leve:** vantagem em Prestidigitação; ação bônus para Desengajar ou se Esconder na multidão.
- **Como age:** Nunca luta de frente: larga a bolsa e foge se for pego.

### Gatuno
Ladrão de casas e armazéns. Anda pelos telhados à noite e abre qualquer fechadura comum.
- **Nível:** 1–3 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Hostil
- **Classe base:** Ninja Explorador · **Atributos fortes:** Destreza, Inteligência
- **Armas:** Kunai, Espada Curta · **Armadura:** Armadura de Couro
- **Perícias:** Furtividade, Acrobacia, Prestidigitação, Investigação
- **Carrega:** Kit de Segurança, Gancho de Escalada, Corda (15 metros) · 20–120 ryō
- **Gazua:** abre fechaduras comuns em 1 minuto sem teste; telhado e muro baixo não são obstáculo.
- **Como age:** Foge pelos telhados; se encurralado, ataca com a faca e tenta escapar.

### Golpista
Vende mapa de tesouro falso, remédio milagroso e carta de recomendação forjada.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Neutro
- **Classe base:** Especialista em Genjutsu · **Atributos fortes:** Carisma, Inteligência
- **Armas:** Kunai
- **Perícias:** Enganação, Persuasão, Atuação, Intuição
- **Carrega:** Kit de Disfarce, Kit de Falsificação · 30–200 ryō
- **Lábia:** vantagem em Enganação na primeira conversa com alguém.
- **Como age:** Convence alguém a brigar por ele e sai de fininho.

### Salteador de estrada
Bandido comum de bando: cerca a estrada, pede pedágio e leva o que der.
- **Nível:** 1–3 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Hostil
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Destreza, Constituição
- **Armas:** Espada Larga, Machado de Mão, Bastão, Lança com Corrente · **Armadura:** Armadura Acolchoada
- **Perícias:** Intimidação, Atletismo, Furtividade
- **Carrega:** Corda (15 metros) · 10–60 ryō
- **Coragem de bando:** se o chefe cair ou metade do bando cair, faz Sabedoria CD 10 ou foge.
- **Como age:** Cerca em número, ameaça e foge quando a briga vira.

### Arqueiro de emboscada
Fica no alto, escondido, cobrindo o bando com flechas.
- **Nível:** 2–4 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Hostil
- **Classe base:** Ninja Caçador · **Atributos fortes:** Destreza, Sabedoria
- **Armas:** Arco Curto, Besta Leve, Kunai · **Armadura:** Armadura de Couro
- **Perícias:** Furtividade, Percepção, Sobrevivência
- **Carrega:** 10–60 ryō
- **Emboscada:** ataques com vantagem contra quem ainda não agiu no combate.
- **Como age:** Atira do esconderijo e muda de lugar; se alguém chegar perto, foge.

### Brutamontes
Capanga enorme que cobra dívida e quebra porta. Pago por mercador rico ou chefe de bando.
- **Nível:** 2–5 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Hostil
- **Classe base:** Especialista em Taijutsu · **Atributos fortes:** Força, Constituição
- **Armas:** Clava de Guerra, Tetsubo, Machado Grande · **Armadura:** Armadura de Couro
- **Perícias:** Atletismo, Intimidação
- **Carrega:** 10–80 ryō
- **Pancada:** quando acerta, um alvo Médio ou menor faz Força (CD 8 + proficiência + FOR) ou cai.
- **Como age:** Vai direto no maior do grupo; só para quando o patrão manda.

### Contrabandista
Passa mercadoria proibida pela fronteira: armas, venenos, pergaminhos roubados — às vezes gente.
- **Nível:** 2–5 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Neutro
- **Classe base:** Ninja Explorador · **Atributos fortes:** Destreza, Carisma
- **Armas:** Espada Curta, Besta Leve · **Armadura:** Armadura de Couro
- **Perícias:** Enganação, Furtividade, Sobrevivência
- **Carrega:** Pergaminho de Armazenamento, Kit de Falsificação · 100–500 ryō
- **Vende:** mercadoria proibida (armas, venenos, pergaminhos)
- **Fundo falso:** esconde mercadoria em qualquer carga; vantagem em Enganação para passar por revista.
- **Como age:** Tenta subornar primeiro; luta só para proteger a carga.

### Pirata
Bandido do mar: aborda barco de pesca e de carga, ataca vilas da costa e some na névoa.
- **Nível:** 2–6 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Hostil
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Destreza, Constituição
- **Armas:** Espada Larga, Foice com Corrente, Besta Leve · **Armadura:** Armadura de Couro
- **Perícias:** Atletismo, Intimidação, Acrobacia
- **Carrega:** Corda (15 metros), Gancho de Escalada · 20–150 ryō
- **Abordagem:** sem desvantagem lutando em barcos; vantagem em Atletismo para saltar de um barco a outro.
- **Como age:** Aborda em massa, gritando; se o capitão cair, volta para o barco.

### Chefe de bando
O ladrão mais forte: manda num bando de salteadores e tem cabeça a prêmio na região.
- **Nível:** 4–8 · **Experiência:** Treinado (luta, sem jutsu) · **Chega:** Hostil
- **Classe base:** Especialista em Armas · **Atributos fortes:** Força, Carisma, Constituição
- **Armas:** Odachi (Espada Grande), Machado Grande, Katana (Espada Longa) · **Armadura:** Couro Batido, Colete de Combate
- **Perícias:** Intimidação, Atletismo, Enganação, Percepção
- **Carrega:** Selos Explosivos · 150–600 ryō
- **Grito de guerra:** uma vez por combate, ação bônus — aliados a até 9 metros ganham +2 no próximo ataque.
- **Como age:** Manda o bando na frente e escolhe o alvo mais fraco; foge se ficar sozinho.

## Criminosos com treino ninja (6)

Bandidos que sabem jutsu: dos genins fracassados aos renegados.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Ex-genin bandido | 2–5 | Treino ninja (usa jutsu) | Hostil | não | — |
| Ladrão ninja | 3–8 | Treino ninja (usa jutsu) | Hostil | não | — |
| Mercenário ninja | 4–9 | Treino ninja (usa jutsu) | Neutro | não | — |
| Assassino de aluguel | 5–10 | Treino ninja (usa jutsu) | Hostil | não | — |
| Caçador de recompensas | 5–11 | Treino ninja (usa jutsu) | Neutro | não | — |
| Ninja renegado | 6–14 | Treino ninja (usa jutsu) | Hostil | não | — |

### Ex-genin bandido
Largou (ou foi expulso de) uma vila e usa o pouco que aprendeu para roubar.
- **Nível:** 2–5 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Hostil
- **Classe base:** Especialista em Armas ou Especialista em Taijutsu ou Ninja Explorador ou Especialista em Ninjutsu · **Atributos fortes:** Destreza, Constituição
- **Armas:** Kunai, Shuriken (5), Espada Curta · **Armadura:** Armadura de Couro
- **Perícias:** Furtividade, Intimidação
- **Carrega:** Selos Explosivos · 20–150 ryō
- **Treino pela metade:** conhece truques ninja, mas sem disciplina — abaixo da metade dos PV, desvantagem contra medo.
- **Como age:** Abre com um jutsu para assustar e foge se a vítima também for ninja.

### Ladrão ninja
Especialista em infiltração: rouba pergaminhos, segredos e cofres de gente importante.
- **Nível:** 3–8 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Hostil
- **Classe base:** Ninja Explorador ou Especialista em Genjutsu · **Atributos fortes:** Destreza, Inteligência
- **Armas:** Kunai, Fio de Batalha, Shuriken (5) · **Armadura:** Armadura de Couro
- **Perícias:** Furtividade, Prestidigitação, Acrobacia, Enganação
- **Carrega:** Kit de Segurança, Bomba de Pimenta · 100–500 ryō
- **Fuga de fumaça:** uma vez por combate, ação bônus — some numa nuvem e se move 9 metros sem provocar ataques.
- **Como age:** Evita a luta, usa genjutsu e fumaça, e só ataca pelas costas.

### Mercenário ninja
Ninja de vila pequena (ou de nenhuma) que trabalha para quem paga mais.
- **Nível:** 4–9 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Neutro
- **Classe base:** Especialista em Armas ou Especialista em Ninjutsu ou Especialista em Taijutsu · **Atributos fortes:** Constituição, Destreza
- **Armas:** Kunai, Katana (Espada Longa), Shuriken (5) · **Armadura:** Colete de Combate
- **Perícias:** Intimidação, Percepção, Sobrevivência
- **Carrega:** Selos Explosivos, Pílula de Sangue · 150–600 ryō
- **Pago para lutar:** se o contratante cair ou o pagamento sumir, aceita negociar (Persuasão CD 12).
- **Como age:** Luta com profissionalismo e sem paixão: recua se o serviço não valer a vida.

### Assassino de aluguel
Mata por encomenda. Usa veneno, senbon e paciência.
- **Nível:** 5–10 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Hostil
- **Classe base:** Ninja Explorador ou Especialista em Genjutsu ou Especialista em Armas · **Atributos fortes:** Destreza, Inteligência
- **Armas:** Senbon (5), Zarabatana, Kunai · **Armadura:** Armadura de Couro
- **Perícias:** Furtividade, Enganação, Medicina, Percepção
- **Carrega:** Veneno Básico, Kit de Veneno, Kit de Disfarce · 200–1000 ryō
- **Golpe nas sombras:** uma vez por turno, +2d6 de dano contra alvo surpreso ou que não o vê.
- **Como age:** Ataca o alvo da encomenda e some; não luta com quem não foi pago para matar.

### Caçador de recompensas
Vive do Bingo Book: caça procurados por dinheiro, vivos ou mortos.
- **Nível:** 5–11 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Neutro
- **Classe base:** Ninja Caçador ou Especialista em Armas · **Atributos fortes:** Destreza, Sabedoria
- **Armas:** Corrente com Peso, Kunai, Besta Leve · **Armadura:** Colete de Combate
- **Perícias:** Sobrevivência, Investigação, Percepção, Intimidação
- **Carrega:** Kit de Rastreamento, Corda (15 metros) · 100–800 ryō
- **Bingo Book no bolso:** conhece rosto e recompensa dos procurados; vantagem para rastrear um alvo marcado.
- **Como age:** Isola o alvo, prende com a corrente e evita quem não vale recompensa.

### Ninja renegado
Nukenin: fugiu da própria vila e tem cartaz no Bingo Book. O criminoso mais perigoso da estrada.
- **Nível:** 6–14 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Hostil
- **Classe base:** Especialista em Armas ou Especialista em Ninjutsu ou Especialista em Taijutsu ou Especialista em Genjutsu ou Ninja Explorador · **Atributos fortes:** Constituição, Destreza
- **Armas:** Kunai, Katana (Espada Longa), Shuriken (5), Fio de Batalha · **Armadura:** Colete de Combate, Colete Chunin
- **Perícias:** Furtividade, Intimidação, Percepção, Enganação
- **Carrega:** Selos Explosivos, Pílula de Sangue, Pílula de Chakra · 300–2000 ryō
- **Procurado:** luta até o fim para não ser capturado; vantagem em salvaguardas contra ser agarrado ou preso.
- **Como age:** Testa o grupo com um jutsu forte e decide: mata todos ou some.

## Shinobi à paisana (6)

Ninjas que não querem parecer ninjas — e quem vende segredos.

| Tipo | Nível | Experiência | Chega | Mora perto da vila | Em outras terras |
|---|---|---|---|---|---|
| Genin em missão | 1–3 | Treino ninja (usa jutsu) | Amigável | não | — |
| Patrulha ninja | 4–8 | Treino ninja (usa jutsu) | Neutro | sim | — |
| Ninja à paisana | 3–8 | Treino ninja (usa jutsu) | Neutro | não | — |
| Informante | 1–3 | Civil (não luta) | Neutro | sim | — |
| Espião de outra vila | 4–9 | Treino ninja (usa jutsu) | Neutro | sim | — |
| Ninja aposentado | 6–12 | Treino ninja (usa jutsu) | Amigável | sim | — |

### Genin em missão
Time de três genins numa missão simples: escolta, entrega, gato fugido.
- **Nível:** 1–3 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Amigável
- **Classe base:** Especialista em Armas ou Especialista em Taijutsu ou Especialista em Ninjutsu ou Ninja Explorador ou Ninja Médico · **Atributos fortes:** Destreza, Constituição
- **Armas:** Kunai, Shuriken (5) · **Armadura:** Armadura Acolchoada
- **Perícias:** Atletismo, Percepção
- **Carrega:** Bolsa de Perna, Selos Explosivos · 10–60 ryō
- **Trabalho em equipe:** +1 nos ataques contra um alvo que um colega de time está a até 3 metros.
- **Como age:** Protege o cliente e pede reforço; luta bem melhor em trio do que sozinho.

### Patrulha ninja
Chunins da vila em ronda pela fronteira e pelas estradas próximas.
- **Nível:** 4–8 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Ninja Explorador ou Especialista em Armas ou Especialista em Ninjutsu ou Ninja Caçador · **Atributos fortes:** Destreza, Sabedoria, Constituição
- **Armas:** Kunai, Shuriken (5), Espada Curta · **Armadura:** Colete Chunin
- **Perícias:** Percepção, Sobrevivência, Investigação
- **Carrega:** Rádio Comunicador, Rádio Sinalizador · 50–200 ryō
- **Sinal:** lança um sinalizador; perto da vila, reforços chegam em 2d4 rodadas.
- **Como age:** Pergunta quem são e o que querem; contra estrangeiro armado, cerca e prende.

### Ninja à paisana
Shinobi em missão vestido de viajante, lojista ou monge. Ninguém percebe — até a hora certa.
- **Nível:** 3–8 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Neutro
- **Classe base:** Ninja Explorador ou Especialista em Genjutsu ou Especialista em Ninjutsu ou Especialista em Armas ou Mestre Estrategista · **Atributos fortes:** Destreza, Carisma, Inteligência
- **Armas:** Kunai, Senbon (5), Espada Curta
- **Perícias:** Enganação, Furtividade, Percepção, Intuição
- **Carrega:** Kit de Disfarce, Selos Explosivos · 50–300 ryō
- **Disfarce:** parece gente comum; só Percepção ou Intuição contra CD 10 + proficiência + CAR revela o treino.
- **Como age:** Não revela quem é sem necessidade; se a missão estiver em risco, age rápido e some.

### Informante
Vende o que ouve: quem chegou, quem saiu, quem deve a quem. Trabalha para vilas e para bandidos.
- **Nível:** 1–3 · **Experiência:** Civil (não luta) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Mestre Estrategista · **Atributos fortes:** Carisma, Sabedoria
- **Armas:** Kunai
- **Perícias:** Intuição, Enganação, Investigação, Furtividade
- **Carrega:** 30–200 ryō
- **Sabe de tudo:** por 2d6 × 10 ryo, responde uma pergunta sobre a cidade (nem sempre a verdade inteira).
- **Como age:** Some antes da briga começar — e vende a notícia dela depois.

### Espião de outra vila
Vive anos com nome falso, casado, com loja aberta — e manda relatórios para a vila dele.
- **Nível:** 4–9 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Neutro · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Genjutsu ou Ninja Explorador ou Mestre Estrategista · **Atributos fortes:** Carisma, Inteligência, Destreza
- **Armas:** Kunai, Senbon (5)
- **Perícias:** Enganação, Intuição, Investigação, Atuação
- **Carrega:** Kit de Disfarce, Pergaminhos de Gravação · 100–500 ryō
- **Identidade falsa:** vantagem em Enganação para manter o disfarce; descoberto, tenta fugir antes de lutar.
- **Como age:** Finge ser vítima; se não colar, usa genjutsu e foge para entregar o que sabe.

### Ninja aposentado
Lutou guerras, perdeu amigos e hoje cuida de uma loja, de uma horta ou de netos.
- **Nível:** 6–12 · **Experiência:** Treino ninja (usa jutsu) · **Chega:** Amigável · mora perto da vila (fica na mesa depois do encontro)
- **Classe base:** Especialista em Armas ou Especialista em Ninjutsu ou Especialista em Taijutsu ou Ninja Médico ou Mestre Estrategista · **Atributos fortes:** Sabedoria, Inteligência, Constituição
- **Armas:** Kunai, Bastão
- **Perícias:** Intuição, História, Percepção, Medicina
- **Carrega:** Pílula de Sangue · 100–600 ryō
- **Vende:** o que o país produz (ver a tabela dos países)
- **Velho de guerra:** vantagem em Intuição para ler uma luta ou uma mentira.
- **Fôlego curto:** do 4º turno de combate em diante, desvantagem em testes de Constituição.
- **Como age:** Tenta acalmar todo mundo; se precisar, mostra em um golpe por que já foi temido.

# O jeito de cada país

A terra decide a roupa e os nomes; as imagens são do próprio país quando ele tem um board (veja Imagens); as mercadorias são o que o comerciante vende; o traço vai para toda pessoa do país; os elementos valem para quem tem treino ninja.

| País | Terra | Aparência | Mercadorias | Traço regional | Elementos ninja |
|---|---|---|---|---|---|
| País do Fogo | campos e florestas | roupa de algodão em tons de verde, marrom e laranja, sandálias e chapéu de palha | arroz, chá, tecidos de algodão, frutas, doces, papel para selos | Gente da Folha: conhece estradas e florestas do País do Fogo — vantagem em Sobrevivência para se orientar lá. | Fogo, Vento |
| País do Vento | deserto | mantos claros e largos, lenço cobrindo boca e nariz, pele queimada de sol | especiarias, tâmaras, vidro, sal, tecidos leves, venenos de escorpião | Filho do deserto: vantagem em testes contra calor, sede e tempestade de areia; não se perde nas dunas. | Vento, Terra |
| País da Terra | montanha | roupa grossa de lã em tons de terra, botas e faixas na cabeça contra o vento | minério de ferro, pedras preciosas, ferramentas, carne seca, lã | Pé de montanha: escala sem desvantagem e tem vantagem contra cair em terreno rochoso. | Terra, Fogo |
| País da Água | costa e ilhas | roupa escura e justa, capa contra a garoa, cheiro de sal e peixe | peixe seco, sal, pérolas, algas, cordas e redes | Gente do mar: nada com o deslocamento normal e tem vantagem em Atletismo na água e em barcos. | Água, Vento |
| País do Relâmpago | frio e neve | roupa de couro e pele, braços à mostra mesmo no frio, cabelo curto ou raspado | metal, armas forjadas, carne de touro, peles, ervas de montanha | Couro duro: vantagem em testes de Constituição contra frio e cansaço. | Relâmpago, Água |
| País da Névoa | costa e ilhas | roupa cinza e capuz contra a neblina, quase sempre molhada | peixe, sal, barcos, espadas | Andar na névoa: sem desvantagem em Percepção por neblina e vantagem em Furtividade dentro dela. | Água |
| País do Som | campos e florestas | roupa simples de lavrador, de cores apagadas, olhar desconfiado para estrangeiros | arroz, saquê, legumes, instrumentos musicais | Desconfiado: vantagem em Intuição para notar mentira de estrangeiro. | Vento, Terra |
| País da Chuva | campos e florestas | capa de chuva, chapéu largo e botas de borracha; rosto fechado | peças de metal, canos, guarda-chuvas, peixe de lago | Acostumado à chuva: chuva forte não lhe dá desvantagem em Percepção; desconfia de quem chega de fora. | Água, Vento |
| País da Grama | campos e florestas | roupa leve em verde-claro, chapéu de palha, botas sujas de barro | grãos, mel silvestre, ervas medicinais, cavalos | Gente de passagem: conhece atalhos; vantagem em Sobrevivência para rastrear no capim alto. | Terra, Água |
| País do Urso | montanha | casacos de pele de urso e lobo, barba grossa e mãos calejadas | peles, carne defumada, mel de montanha, madeira | Caçador do norte: vantagem em Sobrevivência no frio e na montanha. | Terra, Relâmpago |
| País do Ferro | frio e neve | roupa acolchoada por baixo de armadura, capa de neve e postura de soldado | aço, armaduras, espadas, roupas de frio | Sentinela da neve: vantagem em testes de Constituição contra o frio e em Percepção durante a vigília. | Relâmpago, Terra |
| País das Fontes Termais | campos e florestas | yukata leve, toalha no ombro e rosto corado do vapor das fontes | ovos cozidos nas fontes, sabonetes, toalhas, saquê, lembranças para turista | Hospitalidade: vantagem em Persuasão com visitantes. | Fogo, Água |
| País do Mel | campos e florestas | roupa amarela e marrom, luvas grossas e véu de apicultor pendurado no chapéu | mel, cera, velas, doces de mel | Lida com abelhas: vantagem contra picadas e venenos de inseto. | Vento, Fogo |
| País dos Pássaros | campos e florestas | roupa colorida com penas no chapéu e no cabelo | penas, aves de criação, ovos, tecidos tingidos | Olhos no céu: vantagem em Percepção para avistar coisas ao longe. | Vento |
| País da Onda | costa e ilhas | roupa remendada de pescador, pés descalços e pele curtida de sol e sal | peixe, conchas, madeira de barco, redes | Gente da ponte: vantagem em Atletismo na água; desconfia de quem chega rico demais. | Água |
| País da Cachoeira | campos e florestas | roupa leve e clara, sempre úmida da névoa das quedas d’água | água pura, peixe de lago, ervas raras, madeira | Nadador de cachoeira: prende a respiração o dobro do tempo; vantagem em Atletismo na água. | Água, Terra |
| Ilhas do Mar | costa e ilhas | roupa curta e colorida, colares de concha e pele bronzeada | peixe de criação, frutas do mar, conchas, pérolas | Ilhéu: vantagem em Atletismo na água e em Sobrevivência no mar. | Água, Vento |

# Grupos dos encontros

Chance de o encontro ser de gente quando o mestre deixa "Os dois": Floresta 35%, Montanha 30%, Campos e plantações 45%, Rios, lagos e pântanos 30%, Mar e costa 40%, Deserto 35%, Neve e tundra 25%, Cavernas e ruínas 35%, Estrada e trilha 70%, Cidade e vilarejo 90%.

| Grupo | Chega | Quem vem | Onde aparece | Observação |
|---|---|---|---|---|
| Salteadores de estrada | Hostil | líder: Chefe de bando; 2–5 Salteador de estrada; 0–2 Arqueiro de emboscada | Estrada e trilha, Floresta, Montanha, Campos e plantações, Deserto, Neve e tundra, Cavernas e ruínas | — |
| Piratas | Hostil | líder: Chefe de bando; 3–5 Pirata | Mar e costa, Rios, lagos e pântanos | só em costa e ilhas |
| Batedores de carteira | Hostil | 1–2 Batedor de carteira; 0–2 Órfão de rua | Cidade e vilarejo | — |
| Gatunos | Hostil | 1–3 Gatuno | Cidade e vilarejo, Estrada e trilha | — |
| Golpe de rua | Neutro | líder: Golpista; 0–1 Brutamontes | Cidade e vilarejo, Estrada e trilha | — |
| Capangas de mercador rico | Neutro | líder: Mercador rico; 2–3 Brutamontes; 0–1 Mercenário ninja | Cidade e vilarejo, Estrada e trilha, Mar e costa | — |
| Caravana de mercadores | Neutro | líder: Mercador de caravana; 1–3 Guarda-costas; 0–1 Vendedor ambulante | Estrada e trilha, Deserto, Campos e plantações, Montanha | mais comum em País do Vento |
| Vendedor na estrada | Amigável | 1 Vendedor ambulante | Estrada e trilha, Cidade e vilarejo, Campos e plantações, Floresta, Montanha | — |
| Patrulha da guarda | Neutro | líder: Capitão da guarda; 2–4 Guarda da cidade | Cidade e vilarejo, Estrada e trilha | — |
| Samurais em patrulha | Neutro | líder: Samurai; 1–3 Samurai | Neve e tundra, Montanha, Estrada e trilha | mais comum em País do Ferro |
| Monges do templo | Amigável | 1–3 Monge guerreiro | Montanha, Floresta, Estrada e trilha | mais comum em País do Fogo |
| Peregrinos | Amigável | 1–4 Peregrino | Estrada e trilha, Campos e plantações, Montanha | — |
| Ninja renegado | Hostil | líder: Ninja renegado | Floresta, Montanha, Estrada e trilha, Cavernas e ruínas, Neve e tundra, Deserto | — |
| Bando de ex-genins | Hostil | 2–4 Ex-genin bandido | Floresta, Estrada e trilha, Cavernas e ruínas | — |
| Ladrões ninja | Hostil | 1–3 Ladrão ninja | Cidade e vilarejo, Estrada e trilha, Floresta | — |
| Assassino de aluguel | Hostil | líder: Assassino de aluguel | Cidade e vilarejo, Estrada e trilha | — |
| Caçador de recompensas | Neutro | líder: Caçador de recompensas; 0–1 Caçador de recompensas | Estrada e trilha, Floresta, Deserto, Cidade e vilarejo | — |
| Contrabandistas | Neutro | 2–4 Contrabandista; 0–1 Brutamontes | Cavernas e ruínas, Mar e costa, Rios, lagos e pântanos, Estrada e trilha | — |
| Patrulha ninja da vila | Neutro | 2–3 Patrulha ninja | Floresta, Estrada e trilha, Montanha, Deserto, Mar e costa | — |
| Time de genins | Amigável | 3 Genin em missão | Estrada e trilha, Floresta, Campos e plantações, Cidade e vilarejo | — |
| Caçadores | Amigável | 1–2 Caçador | Floresta, Montanha, Neve e tundra | — |
| Pescadores | Amigável | 1–3 Pescador | Mar e costa, Rios, lagos e pântanos | — |
| Camponeses | Amigável | 2–4 Camponês | Campos e plantações, Estrada e trilha | — |
| Mineiros | Amigável | 2–4 Minerador | Montanha, Cavernas e ruínas | só em montanha, frio e neve, deserto |
| Mensageiro | Amigável | 1 Mensageiro; 0–1 Guarda-costas | Estrada e trilha, Campos e plantações | — |
| Nobre em viagem | Neutro | líder: Nobre da corte; 2–3 Guarda-costas; 0–1 Guarda do senhor feudal | Estrada e trilha, Cidade e vilarejo | — |
| Espião | Neutro | líder: Espião de outra vila | Cidade e vilarejo, Estrada e trilha | — |
| Artistas de rua | Amigável | 1–3 Artista de rua | Cidade e vilarejo, Estrada e trilha | — |
| Colhedores de ervas | Amigável | 1 Curandeiro do povoado; 0–1 Boticário | Floresta, Montanha, Campos e plantações, Rios, lagos e pântanos | — |
| Barqueiro | Amigável | 1 Barqueiro | Rios, lagos e pântanos, Mar e costa | — |
| Romaria ao santuário | Amigável | líder: Sacerdotisa ou sacerdote de santuário; 1–3 Peregrino | Estrada e trilha, Montanha, Floresta | — |
| Crianças de rua | Amigável | 2–4 Órfão de rua | Cidade e vilarejo, Estrada e trilha | — |
| Ninja aposentado | Amigável | líder: Ninja aposentado | Montanha, Floresta, Campos e plantações, Neve e tundra, Cidade e vilarejo | — |
| Informante | Neutro | líder: Informante | Cidade e vilarejo, Estrada e trilha, Mar e costa | — |
| Artesãos a caminho da feira | Amigável | 1–2 Artesão | Estrada e trilha, Campos e plantações, Cidade e vilarejo | — |

# Imagens

As imagens ficam no próprio site, na pasta `public/gente/`, em `.webp` 512×512: o busto da pessoa num círculo com o fundo do país. São numeradas a partir de 1 dentro de cada tipo, na ordem do board:

- **Do país:** `<tipo>-<país>-<n>.webp` — ex.: `vendedor-ambulante-fogo-1.webp`. Usadas pelas pessoas daquele país.
- **Neutras:** `<tipo>-<n>.webp` — ex.: `vendedor-ambulante-1.webp`. Usadas por todo país que não tem as próprias, e por quem não tem país.
- **Sexo de cada imagem:** marcado em `src/data/imagensDaGente.ts`; o gerador combina a imagem com o nome sorteado.
- **Sem repetir rosto:** num encontro (e com quem já está no mapa), cada pessoa ganha um rosto diferente. Acabando as imagens do tipo no país, vem de um tipo parecido do mesmo país, depois das neutras; só repete se não sobrar nenhum.
- **Fundos:** Fogo, Vento, Terra, Água e Relâmpago têm fundo próprio; os outros países usam o fundo neutro.
- **Como chegam:** boards por país, com fundo transparente: comércio com 8 funções × 5 bustos; ofícios e serviços com 12 funções × 2 bustos (homem e mulher); guardas e autoridades com 6 funções × 3 bustos; os demais grupos (povo, ladrões, bandidos e ninjas) com 26 funções × 3 bustos, duas funções por linha. Recortados por `scripts/gente/recortar.py` (ver `scripts/gente/README.md`).
- Tipo sem imagem mostra as iniciais na peça até a arte chegar.

Já têm imagem: Vendedor ambulante, Mercador de caravana, Lojista de armas ninja, Boticário, Dono de estalagem, Dono de casa de chá, Penhorista, Mercador rico, Ferreiro, Camponês, Pescador, Caçador, Minerador, Artesão, Curandeiro do povoado, Artista de rua, Anfitrião ou anfitriã de casa de chá, Mensageiro, Barqueiro, Mestre de dojo, Guarda da cidade, Capitão da guarda, Guarda-costas, Samurai, Guarda do senhor feudal, Coletor de impostos, Nobre da corte, Monge guerreiro, Sacerdotisa ou sacerdote de santuário, Peregrino, Órfão de rua, Batedor de carteira, Gatuno, Golpista, Salteador de estrada, Arqueiro de emboscada, Brutamontes, Contrabandista, Pirata, Chefe de bando, Ex-genin bandido, Ladrão ninja, Mercenário ninja, Assassino de aluguel, Caçador de recompensas, Ninja renegado, Genin em missão, Patrulha ninja, Ninja à paisana, Informante, Espião de outra vila, Ninja aposentado. Países com imagens próprias: País do Fogo, País do Vento, País da Terra, País da Água, País do Relâmpago, País da Grama, País da Chuva, País do Som.

Identificadores dos tipos (o `<tipo>` do nome do arquivo):

| Grupo | Tipos |
|---|---|
| Comércio | `vendedor-ambulante`, `mercador-de-caravana`, `lojista-de-armas`, `boticario`, `estalajadeiro`, `dono-de-casa-de-cha`, `penhorista`, `mercador-rico` |
| Ofícios e serviços | `ferreiro`, `campones`, `pescador`, `cacador`, `minerador`, `artesao`, `curandeiro`, `artista-de-rua`, `anfitria`, `mensageiro`, `barqueiro`, `mestre-de-dojo` |
| Guardas e autoridades | `guarda-da-cidade`, `capitao-da-guarda`, `guarda-costas`, `samurai`, `guarda-do-daimyo`, `coletor-de-impostos` |
| Nobreza, templos e viajantes | `nobre`, `monge`, `sacerdotisa`, `peregrino`, `orfao` |
| Ladrões e bandidos | `batedor-de-carteira`, `gatuno`, `golpista`, `salteador`, `arqueiro-de-emboscada`, `brutamontes`, `contrabandista`, `pirata`, `chefe-de-bando` |
| Criminosos com treino ninja | `ex-genin-bandido`, `ladrao-ninja`, `mercenario-ninja`, `assassino`, `cacador-de-recompensas`, `nukenin` |
| Shinobi à paisana | `genin-em-missao`, `patrulha-ninja`, `ninja-a-paisana`, `informante`, `espiao`, `ninja-aposentado` |
