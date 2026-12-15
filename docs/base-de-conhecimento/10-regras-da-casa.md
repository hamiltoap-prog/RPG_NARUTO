# Regras da casa

> Base de conhecimento do RPG de Naruto da mesa (app Mesa Ninja). Decisões da mesa que mudam ou completam o manual. Valem mais que o manual.
> Gerado em 15/12/2026 a partir de: docs/regras-da-casa.md, docs/rules/00-observacoes.md.
> Em conflito entre arquivos, vale a ordem do arquivo 00 (decisão do mestre > regras da casa > manual).

O manual (`docs/rules/`) é o texto-fonte. Este arquivo guarda o que a mesa
decidiu **além** dele — sistemas que o manual não tem, ou pontos em que ele
não diz como resolver e o app precisou de uma regra para funcionar.

---

## Fichas temporárias: clone, invocação e marionete

Clone e invocação não são efeito de texto: viram **ficha própria** em campo,
controlada por quem os criou, com peça ao lado da peça do dono no mapa.

| | Clone | Invocação | Marionete |
|---|---|---|---|
| Quem cria | jogador ou mestre, lançando o jutsu | jogador ou mestre | **mestre**, na forja |
| Rola com | os modificadores do dono (é cópia) | o bônus fechado da tribo + tamanho | os modificadores do **dono** + o bônus próprio do golpe |
| Chakra | próprio (o maior dado de chakra da classe) | próprio | **nenhum**: o custo sai da ficha do dono |
| A 0 PV | some de jogo | some de jogo | **quebra**: sai de campo e volta para a mochila, esperando o conserto do mestre |
| Desfazendo na mão | devolve **metade do chakra que sobrou** ao dono | idem | não devolve nada |

**O que a ficha temporária faz.** Tudo que o corpo dela permite, não só jutsu:

- **ataque desarmado** — `1 + Modificador de Força` (05-combate.md), porque um
  clone é cópia de uma pessoa e pessoa soca;
- **ferramentas ninja** — o clone nasce com as armas **equipadas** do dono.
  São cópias: gastar uma kunai do clone não tira kunai da mochila do dono;
- **jutsus** — o clone leva os do dono (menos os de clone, para não criar
  clone de clone) e o dano sai **pela metade**, como o manual manda.

O clone que o manual descreve como incapaz de agir (`noActions`) entra em
campo sem nenhuma dessas ações — ele ocupa espaço no mapa e nada mais.

**O Clone básico** (Genjutsu, Rank-E, 2 de chakra) também vira peça: as
duplicatas "desaparecem quando atingidas", então cada uma nasce com **1 PV**,
sem ataque, sem jutsu, sem arma e sem chakra. Um golpe e ela some do mapa.
São 2 duplicatas, 3 no nível 5, 4 no 11 e 5 no 17. O chakra é cobrado uma vez
só, não por duplicata. A ficha de cada uma lembra a reação do jutsu (quem
ataca o original rola 1d10 a mais e subtrai; um clone é atingido, acerte ou
erre); essa reação o mestre aplica na narração.

**A peça no mapa.** Cada clone, invocação ou marionete tem peça própria,
separada da do dono:

- nasce ao lado da peça do dono — também quando o dono está **oculto** (aí
  ela nasce oculta, como ele). Sem o dono no mapa, vai para a bandeja;
- no painel **Peças → Jogadores**, aparece logo abaixo do dono ("marionete de
  Kankuro"), com as mesmas ações de qualquer peça: pôr no mapa (visível ou
  oculta), bandeja, localizar, ocultar e revelar. Revelar a marionete não
  revela o dono, e vice-versa. Se a peça foi tirada do mapa, é por ali que ela
  volta;
- clone e invocação valem só para a cena de agora: o retrato guardado na
  biblioteca não leva a peça deles. A **marionete** é um objeto do dono: a
  peça dela vai no retrato da cena guardada, e volta quando a cena é aberta
  (se a marionete ainda estiver em campo; se saiu, a peça some sozinha).

**Só quem fez o clone (e o mestre) sabe qual é o clone.** Para o dono e para
o mestre, a peça do clone tem a **borda tracejada** e o nome "Clone de
Naruto 1, 2, 3...". Para **todo o resto da mesa**, o clone é o Naruto:

- a peça tem o **nome do original**, a arte dele, **a barra de PV dele** e as
  condições dele — e **sem tracejado**. Quatro Narutos iguais no mapa;
- na **lista de alvos**, os clones aparecem como "Naruto" — três ou quatro
  "Naruto" na lista, em ordem alfabética, e a posição não entrega qual é o de
  verdade. Os números que aparecem ao escolher (CA, PR, PV) são os do original;
- no **registro da mesa** e na animação dos dados, "Clone de Naruto 2 atinge
  Sakura" aparece como "Naruto atinge Sakura";
- na **call de voz**, quando o Naruto fala, o anel verde pulsa na peça dele e
  em **todos os clones** — se só o original brilhasse, bastava ele falar para
  a mesa descobrir quem é quem.

A peça do clone usa sempre a arte **de agora** do original — retrato, PNG de
peça e o **vídeo do retrato**: se o original tem vídeo, os clones também
tocam o vídeo (para todo mundo, dono e mestre inclusive).

Quando o clone é atingido, ele some — é aí que a mesa descobre, como no
anime. Invocação e marionete não se disfarçam: são bichos e bonecos.

**Os clones entram misturados.** Ao lançar o jutsu, o original e os clones
são **sorteados** nas casas em volta: o original também pode trocar de lugar,
e o sorteio nunca deixa os clones numa fileira. Antes eles nasciam em fila,
com o original parado no meio — bastava olhar para saber quem era quem.

O disfarce é da tela: a peça continua marcada como clone no banco (é assim
que o app sabe desfazê-la). Um jogador que abra o console do navegador para
fuçar consegue descobrir — a mesa não conta, mas não é cofre.

---

## Quem pode ser alvo

Uma regra só: **é alvo quem tem peça na cena que está no ar** — com ou sem
combate, para o jogador e para a criatura do mestre.

- **Cena fora do ar (ou sem cena) não tem alvo nenhum**, nem para o mestre.
- **Combate não muda a lista:** quem está na cena pode ser alvo mesmo sem ter
  entrado na ordem de iniciativa; quem não está na cena não aparece, mesmo
  que esteja na ordem.
- O **jogador** vê só as peças à vista: peça oculta ou debaixo da névoa não
  entra. O **mestre** vê também as ocultas, porque a criatura escondida está
  lá.
- **Peça à vista basta.** A ficha do NPC não precisa estar revelada: a
  criatura do bestiário posta no mapa nasce com a ficha não revelada, e
  mesmo assim o grupo pode mirar nela, porque está vendo a peça.

A lista de alvos **não é um catálogo da mesa**: personagem, NPC ou criatura
que o grupo ainda não encontrou não aparece nela, nem como nome. Quando a
lista sai vazia, a tela explica por quê em vez de só ficar curta.

Marionete quebrada nunca entra na lista, e ninguém é alvo de si mesmo.
Clone de outro jogador aparece com o **nome do original** (ver acima).
Clone, invocação e marionete aparecem **só pelo nome** para o jogador:
"Karasu (de Kankuro)" entregaria um dono que está escondido. O mesmo vale
para a ordem de combate e para o registro da mesa — o dono só aparece, em
letra miúda, nas telas do mestre.

---

## Entrar no combate já começado

Briga não começa com todo mundo na sala: chega reforço, o NPC escondido se
revela, o clone nasce no turno de alguém. Quem entra **rola a iniciativa como
qualquer um** e cai no lugar dele na ordem; quem chega pego de surpresa vai
para o fim, como quem começou surpreso.

A chegada nunca atropela a vez de quem está jogando: a ordem é refeita e o
ponteiro do turno é remendado para continuar apontando para a **mesma
pessoa** que estava agindo. Sair da luta segue a mesma regra — quando quem sai
era quem estava agindo, a vez passa para quem ficou naquele lugar, e esvaziar
a ordem encerra o combate.

---

## Condições impostas por golpe

O manual descreve o efeito de cada jutsu em texto corrido, então o app **lê o
que dá e mostra o palpite** — nunca aplica condição sozinho:

- a condição lida aparece marcada na tela de quem lança, que pode tirar,
  trocar ou acrescentar da tabela do Capítulo 9;
- o prazo vem do texto quando ele dá um (`por 1 minuto` = 10 rodadas,
  `até o final do próximo turno` = 1 rodada); sem prazo, a condição dura até o
  mestre tirar;
- texto que **remove** ou dá **imunidade** a uma condição não vira condição
  imposta (`remove Cego` não deixa ninguém Cego).

**Quando gruda:** no jutsu de ataque, em quem foi acertado; no de resistência,
em quem falhou; no jutsu sem rolagem, em todo mundo que o golpe pegou.

**Reaplicar não empilha:** fica uma cópia só, com o prazo mais longo entre os
dois. Condição sem prazo vence qualquer contagem.

**Área.** O app lê da descrição que o jutsu pega mais de um (`raio de 6 m`,
`cone`, `todas as criaturas`), mas a geometria da mesa é da mesa: quem lança
**marca quem está dentro**, e a resolução roda uma rolagem para cada alvo.

**Onde as condições moram.** Na ficha, não na lista de combate — é o que faz o
selo aparecer no mapa fora de combate e a condição sobreviver ao fim da luta.
A lista de combate fica como espelho; mesas que já estavam no ar antes disto
continuam lendo de lá até alguém mexer.

**Selo no mapa.** A peça de quem está sob condição mostra a sigla de três
letras acima do retrato (`INC 2` = Incapacitado, faltam 2 rodadas), com o
efeito do manual no título. Passada cada rodada de combate, o prazo cai de um
e a condição que zera sai sozinha.

---

## Forja de marionetes

A marionete é item forjado pelo mestre: PV, CA, PR, custo de ativação, golpes
com bônus próprio, jutsus próprios (com condição e prazo escolhidos na
bancada) e os itens acoplados em texto. Ela vai para a loja como qualquer
outro item; quem a tem na mochila é quem a controla.

---

## Dado de dano é só dado de dano

O manual escreve tudo em texto corrido, e um `NdM` ali pode ser qualquer
coisa: cura (*"recupera 2d4 pontos de vida"*), duração (*"por 1d4 rodadas"*),
bônus de rolagem (*"role 1d6 e some ao ataque"*), dreno de chakra, PV de uma
muralha invocada, CA temporária. Pegar o primeiro `NdM` da descrição enchia
**51 jutsus de efeito** com dano que eles não causam.

Agora o dado só conta como dano quando a palavra *dano* está colada nele e
nenhum sinal de que ele é outra coisa aparece por perto. São 322 jutsus com
dano, contra 373 da leitura antiga.

Fica de fora de propósito o jutsu em que o dado é de outra coisa e só uma
**parte** dele vira dano (*"reduz o chakra em 6d6 e causa metade disso como
dano"*, as 8-Trigramas do Hyūga): preencher `6d6` ali seria o dobro do certo,
e em branco o mestre escreve o que a mesa combinou.

Quando o jutsu **cura**, a tela diz o dado de cura em vez de ficar muda — mas
o app não mexe em PV de ninguém por isso: quem aplica cura é o mestre.

---

## Caído

Chegar a 0 PV derruba: o app marca `isAlive: false` sozinho, porque isso é
consequência de conta e não escolha de ninguém.

**Levantar é decisão de mesa**, e por isso é do mestre: estabilizou, um aliado
socorreu, a cena virou. O botão fica na ficha (ao lado do nome) e na linha do
combate, e **não mexe nos PV** — dá para estar de pé com 0 PV se a mesa quiser,
e dá para marcar alguém como caído sem zerar nada.

A única automação além da queda é o caminho de volta óbvio: curar alguém de 0
para acima de 0 tira o caído junto. Antes disso, um personagem curado ficava
marcado como caído para sempre, e ninguém entendia por quê.

**No mapa**, a peça de quem caiu fica apagada (cinza) com a etiqueta
**caído** — personagem marcado como caído, ou NPC a 0 PV. Para todo mundo.

Na lista de combate, o selo de caído de um **personagem** segue o status, não o
PV: se o mestre pôs alguém de pé com 0 PV, a linha não pode continuar dizendo
que ele está caído. NPC e ficha temporária não têm status, então ali vale o PV.

---

## Jutsus da casa

O manual traz 631 jutsus, e nenhuma mesa para aí. A forja (aba *Jutsus da
casa*) deixa o mestre escrever os seus, com todos os campos do catálogo, e o
que sai dela entra pela porta da frente: dá para conceder na ficha, lançar
pelo cartão de ataque, ensinar a um clone, dar a uma criatura e ler no manual.

**O texto é a regra.** O app lê da descrição o modo (ataque, resistência ou
nada), o dado de dano, a condição e a área — a mesma leitura que usa nos
jutsus do livro. Por isso a bancada mostra **o que entendeu** enquanto o
mestre escreve: é a forma honesta de dizer "é isto que vai acontecer na
mesa", em vez de descobrir no meio do combate que o app leu outra coisa.

**Nome é identidade.** O documento é gravado com o nome como id, porque é o
nome que liga um jutsu à ficha de quem o conhece. Dois jutsus da casa não
podem ter o mesmo nome; salvar de novo com o mesmo nome corrige em vez de
duplicar; e um jutsu da casa com o nome de um do manual **substitui** o do
manual — é assim que a mesa conserta um texto sem mexer no livro.

**Onde o catálogo vive.** Manual e casa são juntados em `lib/jutsuCatalog`, e
o resultado fica num registro de módulo que as telas de mesa preenchem por
`listen`. É estado global mutável, e a escolha se paga só porque o app abre
uma mesa por aba: o catálogo é lido em mais de uma dúzia de lugares, muitos
deles fundo de poço (a leitura de ações de um clone, por exemplo), e levar a
lista por parâmetro até lá atravessaria toda a cadeia com um argumento que
quase ninguém usa. O registro conta quantas telas estão abertas e só se
esvazia quando a última sai — sem essa contagem, fechar a ficha que o mestre
abriu por dentro do painel apagava o catálogo de quem continuava na tela.

---

## O mestre manda rolar: busca e "sabe ou não sabe"

O mestre libera um teste para um ou mais personagens; cada jogador rola na própria tela (ficha ou tela de jogo). O pedido aparece num cartão no canto, com o botão **🎲 Rolar**. O mestre pede pela aba **🎲 Testes** da tela de jogo ou pela aba **Busca e saber** da ficha do mestre.

**Quem rola de verdade é o aparelho do mestre**, como no jutsu: o jogador só aperta "Rolar". O resultado, os itens e as fichas são escritos pelo mestre, e o banco não deixa o jogador escrever o próprio resultado.

### Busca

| Nível | CD sugerida | O que pode ter (sorteado do catálogo) | Dinheiro |
|---|---|---|---|
| Simples | 10 | itens de até 50 ryo (kunai, rações, corda…) | ×1 |
| Média | 13 | até 300 ryo | ×5 |
| Avançada | 16 | até 1000 ryo | ×20 |

- **d20 + perícia** (Investigação por padrão; o mestre troca) contra a CD. A margem dá a faixa:

  | Margem | Faixa | O que acha |
  |---|---|---|
  | −6 ou menos | Falha | nada (às vezes umas moedas) |
  | −5 a −1 | Quase nada | 1 coisa banal e pouco dinheiro |
  | 0 a 4 | Sucesso | 1–2 itens, quase sempre banais |
  | 5 a 9 | Bom achado | 2 itens, puxando para o melhor |
  | 10 ou mais | Achado excelente | 2–3 itens, puxando para o melhor que o lugar tem |

  O 20 natural sobe uma faixa e o 1 natural é falha.
- Dado ruim prioriza coisa banal e pouco dinheiro; dado bom prioriza o melhor que o nível do lugar permite. Nada acima de 1000 ryo é sorteado: isso é coisa que o mestre deixa à mão.
- **Itens especiais:** o mestre escreve o item, a quantidade e a partir de qual faixa ele aparece (sucesso, bom ou só no excelente). Se o nome for do catálogo, entra como arma ou armadura; senão, vai para a mochila.
- **Informação (só nas buscas média e avançada):** o mestre escreve antes. Se o campo estiver vazio, nem é sorteado. Na média sai com 50% no sucesso, 75% no bom e sempre no excelente; na avançada, 60%, 85% e sempre.
- O **dinheiro** vai direto para quem achou. Os **itens** ficam esperando o jogador escolher, item por item: "fica comigo" ou "entregar para" um companheiro que esteja **à vista no mapa** (peça fora da bandeja e não oculta). Se alguém forçar a entrega para quem não está na tela, o item volta para quem achou.
- Armadura achada vai **guardada**, não vestida.
- Fica no registro público: o dado, a faixa e quantas coisas foram achadas, além de quem passou o quê para quem. A informação não vai para o registro.

### Sabe ou não sabe

- **50/50:** d20; 11 ou mais = SIM.
- **Por perícias:** o mestre marca as perícias que ajudam. Podem ser do manual ou livres, como um idioma ou um clã; as livres batem com as proficiências da ficha.
  - Tem **todas**: vantagem.
  - Tem **parte**: rolagem normal.
  - Tem **nenhuma**: desvantagem.

  Soma o melhor atributo entre as perícias do manual escolhidas e, se tiver ao menos uma, a proficiência, contra a CD (12 por padrão). O 20 natural sempre sabe e o 1 natural nunca. O painel mostra ao mestre a chance de cada personagem antes de mandar.
- O **SIM/NÃO é público** e vai para o registro, com a animação dos dados. A pergunta não vai.
- O mestre pode escrever um texto **se souber** e outro **se não souber**, ambos opcionais. O texto vai **só para quem rolou**.

### Segredo

A CD, os itens especiais, a informação e os textos moram num documento só do mestre (`chamadasMestre`). O pedido que o jogador lê (`chamadas`) só tem o título e o tipo de teste. Cada jogador só lê os próprios pedidos.

## Bingo Book

Inspirado no *Livro de Conflitos* do Estrategista Calculista (manual, Mestre
Estrategista): cada personagem jogador tem um **Bingo Book**, o catálogo das
**cartas** de inteligência que já conseguiu sobre alguém da mesa.

**Quem pode virar carta:** todos — personagens, fichas de NPC, NPCs e
criaturas do bestiário (bicho temporário de encontro fica de fora).

**A carta é uma foto.** Guarda o que a pessoa descobriu naquele momento. Se o
alvo subir de nível ou mudar, a carta só muda quando o mestre manda
**atualizar**.

### O que a carta mostra

- **Frente** (o desenho da mesa): país (kanji na bola vermelha e cor da
  moldura), símbolo e nome da vila, elementos, especialidade (a classe, ou o
  que o mestre escrever), notas do Bingo Book, retrato, nome, patente, as 3
  relações próximas e o pentágono.
- Sem país ou vila identificados, a carta fica **neutra** (moldura cinza, bola
  com "?", emblema genérico).
- **Vilas com símbolo** (`public/vilas/<id>.png`, desenho preto em fundo
  transparente; a carta pinta na cor da moldura no canto e de vermelho no meio
  da divisória): Folha (Fogo), Areia (Vento), Névoa (Água), Pedra (Terra),
  Nuvem (Relâmpago), Som, Chuva, Grama, Cachoeira, Fontes Termais (Termais),
  Estrela (Urso), Redemoinho, Lua e Neve (as três últimas sem país ligado).
  Escolher a vila no painel já preenche o país, se estiver vazio.
- Os enfeites de nuvem (placa do cabeçalho, faixas ao lado do gráfico e
  nuvens dos cantos) são PNGs da mesa em `public/bingo`.
- Os números do pentágono não aparecem escritos (só o desenho); passar o mouse
  no nome do eixo mostra a nota.
- **Notas:** são as notas do Bingo Book, escritas pelo mestre. As notas da
  ficha do jogador **nunca** vão para a carta.
- **Relações:** o mestre liga o alvo a outros (irmão, sensei, rival…). Quem tem
  a carta do relacionado clica e abre; quem não tem vê só a silhueta com "?".
- **Pentágono** (1 a 5, em meios): Taijutsu (FOR ou DES), Ninjutsu (INT),
  Genjutsu (SAB), Ferramentas (FOR ou DES, proficiência inteira com Bukijutsu,
  meia sem) e Resistência (CON + proficiência se resiste com CON, +1 com CA 16
  ou mais) — cada um somando a proficiência quando treinado. Bônus 0 vale 1;
  bônus +11 vale 5. O mestre pode corrigir qualquer eixo.
- **Verso** (só na carta completa): a *leitura de combate*, em frases e não em
  números — Vigor (PV máximo), Guarda (CA), Chakra, Força, Agilidade, Fôlego,
  Intelecto, Percepção e, quando se sabe, Mobilidade. Ex.: "Difícil de
  derrubar", "Reflexos comuns", "Chakra monstruoso".
- **Virar a carta:** arrastando para o lado (mouse ou dedo) a carta gira em 3D
  acompanhando o movimento; solta depois da metade (ou num puxão rápido), ela
  completa a volta no sentido do arrasto. O botão "virar a carta" faz o mesmo
  giro. A carta simples, sem verso, também vira: atrás vêm as costas da carta
  (arte da mesa, `public/bingo/costas.webp`) com o aviso "Leitura de combate
  selada"; um toque nelas volta para a frente.

### Como se consegue

- **Pelo "Sabe ou não sabe":** o mestre escolhe a carta que o teste vale. Quem
  souber ganha a carta; quem souber por **5 ou mais acima da CD** (ou com 20
  natural) ganha a carta **completa**. No 50/50, a CD é 11.
- **Direto do mestre:** aba **Bingo Book** do painel → escolher o alvo →
  "entregar" (com ou sem "completa"). Ali também se **completa**, **atualiza**
  e **tira** a carta de alguém.
- **Mestre Estrategista:** já começa com o Bingo Book liberado (o botão aparece
  mesmo vazio) e rola com **vantagem** todo teste que vale carta.

O botão **Bingo Book** fica no canto de baixo à direita da ficha, da tela de
jogo e do mapa do mundo, para quem tem ao menos uma carta (ou é Estrategista),
e mostra quantas cartas novas chegaram.

### Segredo

O perfil (país, vila, notas, relações, correções) mora em `bingoPerfis`, que
só o mestre lê. A carta mora em `bingoCartas`: só o dono e o mestre leem, e só
o mestre escreve.

# Decisões sobre pontos ambíguos do manual

Pontos que pareceram incompletos, contraditórios ou ambíguos no documento
original. Todas as citações são fiéis ao texto-fonte (nada foi inventado).

Cada item abaixo traz o **estado atual**:

- ✅ **Fechado** — decidido, e o app já segue a decisão.
- ⏳ **Aberto** — depende de uma decisão de regra do dono da mesa; enquanto
  isso o app segue a leitura literal do manual, marcada em cada item.

Os **19 pontos estão fechados**.

---

### ✅ 1. Clãs citados mas sem ficha completa

No "Sumário da Pontuação de Habilidade" (Capítulo 1), a lista de bônus de
atributo por Clã cita **Hebi, Kaguya, Yuki, Ryu, Kuru, Hoshigaki e
Tsuchigumo**, além dos 13 clãs com seção própria no Capítulo 2. Nenhum dos 7
tem descrição, características, recursos ou lista de jutsus no restante do
documento.

**Decisão:** os 7 entram no app com os bônus de atributo da tabela do Capítulo
1 (que são do manual) e traços simples escritos para a mesa, marcados como
tais. São 20 clãs em `src/data/clans.ts`. O mestre pode reescrever qualquer um
deles, ou criar clãs novos, na criação de personagem.

### ✅ 2. Tabela de Modificadores de Atributo — valor 30

A linha da pontuação 30 mostra o modificador como **"10"**, sem o sinal, e
todas as outras linhas usam "+N".

**Decisão:** erro de digitação. O app calcula pela fórmula
`(pontuação − 10) ÷ 2` arredondada para baixo, que dá **+10** — coerente com o
resto da tabela. O valor literal continua anotado em `01-atributos.md`.

### ✅ 3. Fórmula de dano em acerto crítico é atípica

O texto diz: *"o jogador aplica o valor rolado em seu dado de dano
multiplicado pelo modificador do seu nível de Proficiência ao dano causado
(dados de dano x Proficiência)"* — e não "dobrar os dados", como é comum em
sistemas parecidos.

**Decisão: é intencional**, confirmado pelo dono da mesa. O app multiplica os
dados de dano pelo Bônus de Proficiência (`applyCriticalMultiplier`, em
`src/lib/dice.ts`); o modificador plano do dano não é multiplicado.

### ✅ 4. Mestre Estrategista — ordem de "Xeque-Mate" na tabela

A tabela de progressão lista **"Xeque-Mate (2)"** no 17º nível e
**"Xeque-Mate"** (sem número) no 20º. O texto descritivo da própria
característica diz o contrário: obtida no 17º com 1 uso antes de descanso
longo, passando a 2 usos no 20º.

**Decisão:** o texto descritivo do manual resolve a contradição sozinho — é
numeração invertida na tabela. O app e `03-classes.md` seguem o texto
descritivo (17º: Xeque-Mate; 20º: Xeque-Mate (2)), com a versão da tabela-fonte
anotada ao lado.

### ✅ 5. Especialista em Taijutsu — "Ataque Supremo Extra" (11º nível)

A tabela de progressão lista a característica **"Ataque Supremo Extra"** no
11º nível, mas ela **não é descrita em lugar nenhum** do texto da classe (só
"Ataque Extra", do 5º nível, é descrito).

**Decisão:** é um **terceiro ataque** na ação de Ataque — ou seja, "Ataque
Extra (2)", que é o que a progressão da classe faz esperar. Descrito assim em
`03-classes.md` e em `src/data/classes.ts`, marcado como leitura da mesa e não
do texto-fonte.

### ✅ 6. Vontade do Fogo — linha duplicada

A lista de benefícios repete **"Vantagem ou +5 em um teste de atributo"** duas
vezes seguidas, sem um segundo benefício distinto.

**Decisão:** duplicação de cópia do documento-fonte. A linha aparece uma vez só
em `09-outras-mecanicas.md`, com nota.

### ✅ 7. Tabela de Saque e Espólios — faixa "66-60"

Na tabela 1d100 de espólios especiais (Capítulo 14), "Ferramentas Explosivas"
mostra a faixa **"66-60"**, impossível (limite inferior maior que o superior).

**Decisão:** a linha anterior (Ferramenta Médica) termina em 55 e a seguinte
começa em 61, então **56–60** é a única faixa que fecha o 1d100 sem buraco nem
sobreposição. É o valor usado, com o literal anotado.

### ✅ 8. Perícia "Discernimento" fora da lista oficial

Hyūga e Kurama concedem proficiência em **"Discernimento"**, que não está na
lista de 18 perícias do Capítulo 6 — a mais próxima é **"Intuição"**
(Sabedoria).

**Decisão: são a mesma perícia.** O app mapeia Discernimento → Intuição e diz
isso no texto do clã. A lista segue com 18 perícias.

### ✅ 9. Nenhuma seção "Descansando", apesar de referenciada

O Capítulo 1 diz *"você pode gastar esses dados para recuperar os respectivos
pontos durante um descanso (veja a seção 'Descansando' para as regras
completas)"*, mas **não existe essa seção** no documento — não há duração em
horas, nem limite de descansos por dia, nem a mecânica de gastar Dados de
Vida/Chakra.

**Decisão: vale só o que o manual define de fato**, sem inventar um sistema de
dados gastáveis. Ou seja:

- Chakra: descanso curto recupera **metade do PC máximo**; descanso longo
  recupera **tudo**.
- PV: descanso longo cura **1 PV por nível do personagem**, ou **1d4+1 PV por
  nível do auxiliador** quando alguém trata as feridas. Descanso curto não
  cura PV.

O botão "Longo" da ficha aplica exatamente isso, com um seletor de quem
auxiliou. A frase do Capítulo 1 sobre gastar Dados de Vida/Chakra fica como
referência cruzada a uma seção que não veio no documento.

### ✅ 10. Ciclo de Vantagem Elemental

O ciclo definido é **Fogo > Vento > Raio > Terra > Água > Fogo**, e dá Vantagem
na jogada de ataque ou na Disputa a quem usa o elemento superior.

Uma versão anterior desta lista dizia que o ciclo divergia do Naruto original.
**Isso estava errado, e a nota foi corrigida:** o ciclo do manual é exatamente
o canônico. No anime, Fogo é fraco contra Água, Água contra Terra, Terra contra
Raio, Raio contra Vento e Vento contra Fogo — que lido no outro sentido é
Fogo > Vento > Raio > Terra > Água > Fogo, o mesmo ciclo, só escrito a partir
de outro elemento. Escrever "Vento > Raio > Terra > Água > Fogo > Vento" é
descrever as mesmas cinco relações começando em outro ponto da roda.

**Decisão: fica como está.** O app implementa o ciclo em `ELEMENT_CYCLE`
(`src/lib/jutsuAccess.ts`). Ao escolher um jutsu elemental contra um alvo com
afinidade declarada, a Vantagem é sugerida sozinha e fica visível como caixa
marcável — quem lança pode desmarcar, e o registro da mesa mostra os dois d20
e o motivo ("Fogo supera Vento"). A Vantagem só vale em **jogada de ataque**;
em jutsu de resistência quem rola é o alvo, e a caixa nem aparece.

### ✅ 11. Terminologia "Turno" vs "Rodada" invertida

O documento define **1 Turno = 6 segundos** (a vez de um personagem) e
**10 Turnos = 1 Rodada = 1 minuto** — o oposto do uso mais comum em sistemas
parecidos, mas consistente do começo ao fim do texto.

**Decisão:** não é erro, é a nomenclatura da casa. O contador de combate do app
usa esses significados: a rodada avança quando todo mundo já agiu, e as
condições contam as rodadas restantes.

### ✅ 12. Fórmula "1d4 + o valor bruto do Atributo" nas invocações

Na seção de Invocação (Kuchiyose), testes de atributo e de resistência de
criaturas invocadas usam **"1d4 + o valor bruto do Atributo Relevante da
criatura"** (a pontuação, não o modificador) contra o PR da própria criatura —
diferente do 1d20 + modificador usado em todo o resto do sistema.

**Decisão: é intencional, e agora está automatizado.** O Kuchiyose é um
subsistema separado, e o app o trata como tal (`src/lib/summon.ts`):

- **Teste de atributo ou resistência:** 1d4 + a pontuação bruta contra o PR da
  própria criatura, com Vantagem Natural rolando dois d4. Fica na aba
  "Teste de invocação" das rolagens do mestre, que mostra a conta e avisa
  quando o teste passa sempre ou não passa nunca.
- **Ataque de arma natural:** 1d20 + Modificador de Ataque da criatura +
  Bônus de Ataque do tamanho, contra a CA do alvo.
- **Tabela de Modificadores de Tamanho:** é dela que saem o bônus na CA, os
  Pontos de Resistência, o Bônus de Ataque e o Dado de Dano — o manual é
  explícito quanto a isso, e antes o app usava o Dado de Vida da tribo como
  dado de dano. O tamanho é escolhido junto com o rank ao puxar uma tribo do
  manual para o bestiário.

Como o PR sobe com o tamanho (10 no Minúsculo, 20 no Gigantesco), criatura
grande acerta mais e resiste pior — que é exatamente o que a "Nota 2" do
manual diz em palavras.

### ✅ 13. Escopo do que foi e não foi transcrito por extenso

- **Manobras** do Ninja Explorador, **Roteiros de Genjutsu**, **Dádivas
  Mentais** (Yamanaka) e **Armadilhas Táticas** (Mestre Estrategista): todas as
  entradas transcritas em `03-classes.md`.
- **631 jutsus/técnicas** com stat-block completo (nome, Classificação, Rank,
  Tempo, Alcance, Duração, Componentes, Custo, Palavras-chave e descrição
  integral) extraídos programaticamente para `04-jutsus.md`, com cópia
  estruturada em `jutsus_parsed.json`. Nenhum foi omitido — a contagem bate com
  os campos "Classificação:" do texto-fonte (631 = 631).
- Invocação (Kuchiyose) copiada literalmente e por completo em
  `04b-invocacoes.md`.

### ✅ 13b. Contradição nos Dados de Vida da invocação

A tabela de Rank e a nota de rodapé logo abaixo dela discordam:

- a **tabela** dá a coluna "Dados de Vida/Chakra" por Rank — D: Nível 2,
  **2 DV / 2 DC**; C: Nível 4, 4 DV / 4 DC; e assim por diante (1 DV por
  nível);
- a **nota de rodapé** diz "*Cada nível concede **2** Dados de Vida (DV) e 2
  Dados de Chakra (DC) à invocação*" — o que daria 4 DV no Rank D, não 2.

**Decisão: vale a coluna da tabela** — 2/4/6/8/10 DV por Rank D/C/B/A/S, que é
o dado concreto do manual e o que o app já usa (`SUMMON_RANKS`, em
`src/types.ts`). A nota de rodapé fecha com isso se "nível" ali for lido como
"degrau de Rank".

### ✅ 13c. "16 criaturas" vs 17 stat-blocks

O resumo no topo de `04b-invocacoes.md` fala em "16 criaturas", mas o
documento traz **17** stat-blocks: Urso, Javali, Cachorro/Lobo, Lebre/Coelho,
Falcão/Aves Predadoras, Enxame de Insetos, Lagarto, Macaco/Primata,
Boi/Carneiro, Rato, Tubarão, Lesma, Cobra, Aranha, Tigre/Leão, Sapo,
Tartaruga.

**Decisão:** a contagem do resumo é que está errada. As **17** estão em
`src/data/summons.ts` e no bestiário do app.

### ✅ 13d. Equipamento inicial cita itens fora do capítulo de Equipamento

O equipamento inicial das classes nomeia itens que **não existem** no catálogo
do Capítulo 5: *bombas de fumaça*, *bomba de papel* / *Papéis Bomba*,
*Lâminas de Soco*, *Tecido de Contenção*, *Kit de Medicina*, *Pergaminhos em
Branco*, *Pergaminho de Ninjutsu (Rank-D)* e *Jaqueta de Combate*.

**Decisão: resolvidos, de duas formas.**

**Quatro eram o mesmo item com outro nome** — como "Discernimento" e
"Intuição". O texto do equipamento inicial passa por uma tabela de sinônimos
(`SINONIMOS`, em `src/lib/equipment.ts`) em vez de o catálogo ganhar
duplicatas:

| Nome citado pela classe | Item do catálogo |
|---|---|
| bomba de papel · Papéis Bomba | Selos Explosivos (100 ryo) |
| Lâminas de Soco | Lâminas de Punho (35 ryo) |
| Kit de Medicina | Kit Médico (75 ryo) |

**Os outros cinco viraram itens da casa**, com preço e efeito definidos para a
mesa e sempre ancorados em algo que o manual já precifica. Ficam marcados com
`houseRule` no catálogo e aparecem com a etiqueta *"item da casa"* nos
seletores de compra e de entrega, para não se passarem por regra do livro:

| Item da casa | Preço | Âncora usada |
|---|---|---|
| Bomba de Fumaça | 75 ryo | metade da Bomba de Pimenta (150), que faz névoa e ainda dá um bônus |
| Tecido de Contenção | 60 ryo | um pouco acima da Corda de 15m (20 ryo), por ser ferramenta de contenção |
| Pergaminho em Branco | 20 ryo | acima do Papel para Selos (15 ryo), por comportar mais que uma folha |
| Pergaminho de Ninjutsu (Rank-D a S) | 250 · 750 · 1500 · 3000 · 6000 ryo | acima de um Kit de Ferramentas (200 ryo), subindo com o rank |
| Jaqueta de Combate | 30 ryo | acima da Armadura de Couro (+2, 25 ryo), pelos bolsos de saque rápido |

Com isso, **as 60 alternativas de equipamento inicial das 8 classes** resolvem:
50 viram item do catálogo e 10 são escolhas abertas por categoria ("1 arma
simples"). Nenhuma sobra como nome solto.

### ✅ 14. Itens com o mesmo nome em lugares diferentes

Existe uma técnica **"FLORESCER VELOZ"** em duas categorias (uma Taijutsu
Rank-D, outra Bukijutsu Rank-C, com Braçadeiras/Garra de Ferro). Não é erro de
extração: são duas técnicas distintas de mesmo nome. Ambas foram preservadas
em `04-jutsus.md`.

### ✅ 15. Numeração de capítulo duplicada no original

Cada capítulo do documento original tem cabeçalho duplicado (ex.: "# CAPÍTULO
1**" seguido de "# **CAPÍTULO 1: Personagem..."), resultado da conversão do
Google Docs. Não afeta o conteúdo. A duplicação não foi reproduzida.

---

**Nenhum clã, classe ou jutsu foi omitido por brevidade.** Contagens finais:
**20 clãs** (13 do Capítulo 2, com 9 trazendo listas de jutsu exclusivas num
total de 86 jutsus de clã, mais os 7 citados só na tabela do Capítulo 1),
**8 classes**, **631 jutsus/técnicas** com stat-block completo,
**17 criaturas de invocação**, **18 perícias**, **10 históricos**.
