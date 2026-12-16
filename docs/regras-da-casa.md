# Regras da casa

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

## O que a ficha do jogador mostra da mesa

- **Adversários** (aba Mesa da ficha): só aparecem **durante o combate**, e só os NPCs que estão na ordem de combate e que o mestre já revelou ou cuja peça está à vista na cena. Fora de combate, a ficha não mostra o nome de nenhum adversário. Quando o combate acaba, o painel some. O mestre, abrindo a ficha de alguém, continua vendo os NPCs visíveis.
- **Dois aparelhos (ficha no celular, mapa no computador):** o personagem vale nos dois. No mapa, a peça é reconhecida pelo login e, se não for o mesmo, pelo nome com que o jogador entrou na mesa. Na ficha, mexer em algo faz a ficha voltar para o login daquele aparelho na hora. Antes, o aparelho que entrou primeiro perdia o personagem sem aviso: não arrastava a peça nem mudava a ficha.
- **Pedidos ao mestre:** depois de pedir uma mudança (dano, cura, chakra...), a ficha mostra "Aguardando aprovação" até o mestre decidir.
- **Registro da mesa:** o jogador vê **só as rolagens de dados** (testes, ataques, dano, jutsus, buscas, "sabe ou não sabe"). Compras na loja, pedidos, aprovações, presentes, avisos e mensagens de combate sem dados ficam **só com o mestre**. A regra do banco nem entrega essas linhas ao aparelho do jogador. O mestre continua vendo o registro inteiro.

## Pedidos em pop-up

Pedido de rolagem (teste, ataque, dano, dados livres) e jutsu ou golpe à
espera do mestre aparecem **num pop-up na tela do mestre** — na tela de jogo
e no painel —, com **aceitar e rolar** e **negar** (com motivo opcional) ali
mesmo. Minimizado, vira uma faixa com a contagem e **reabre sozinho quando
chega pedido novo**. Pedidos de mudança de ficha e de chakra doado só são
contados no pop-up: decidir sobre eles pede a ficha aberta, na aba Pedidos.

---

## Ficha flutuante

Na tela de jogo, com a ferramenta **Mover**, o mestre **clica numa peça**
(sem arrastar) e aparece o botão **Ficha**. A ficha abre numa janela
flutuante, que minimiza e fecha sem tirar o mestre do mapa:

- **personagem** (de jogador ou NPC de ficha completa): PV e chakra, ações
  (teste, ataque, dano), atacar ou lançar jutsu, e clones, invocações e
  marionetes dele — e um atalho para a ficha completa no painel;
- **criatura ou NPC simples:** a ficha jogável da criatura, com os golpes;
- **clone, invocação e marionete:** a ficha dela em campo, com golpes, PV e
  desfazer (o chakra que volta cai na hora, como o mestre faz).

Tudo que sai dali segue o mesmo caminho de sempre: dados na tela de todo
mundo, linha no registro, dano e condição na ficha do alvo.

---

## Controle do mestre (tablet ou celular)

Uma terceira tela para o mestre: **`/t/<código>/controle`**, com os comandos
da tela de jogo que não dependem de olhar o mapa, em botões grandes para o
dedo. O atalho **Controle** fica no topo do painel do mestre e na barra da
tela de jogo (abre em outra aba).

- **Só o mestre entra.** Quem abre o link sem ser o mestre da mesa vê só um
  aviso — nenhum controle, nenhuma ficha. No tablet, o mestre entra com a
  mesma conta de mestre de sempre.
- **Cena.** Revelar a cena, anoitecer/amanhecer, escurecer/iluminar o local
  e "jogadores movem a própria peça". Embaixo, um cartão para cada ficha que
  tem peça na cena aberta (inclusive as ocultas, marcadas): retrato, PV,
  chakra e condições, com **Ficha** (abre a ficha grande, por cima) e
  **Ocultar/Revelar**. Peças soltas (barril, armadilha) aparecem só para
  ocultar e revelar.
- **Combate, Som, Testes, Dados, Cenas e Imagem** são os mesmos painéis da
  tela de jogo e do painel, só que maiores. Em *Cenas*, uma peça pronta da
  biblioteca entra **na bandeja** (fora do mapa): pôr no lugar é coisa da
  tela de jogo.
- Pedidos de rolagem e de jutsu aparecem em pop-up aqui também.
- **O som não toca nesta tela**: ela só manda. Quem toca é a tela de jogo e
  a de cada jogador — assim o tablet não duplica a música da mesa.

---

## Janela de combate na tela de jogo

O mestre controla o combate sem sair do mapa: o botão **Combate** da barra
abre uma janela flutuante, que pode ser minimizada (vira uma faixa com a
rodada e de quem é a vez) e fechada sem encerrar a luta.

- **Escolher pelo mapa.** Com a janela aberta e "escolher clicando no mapa"
  ligado, clicar numa peça põe ou tira da luta — a peça ganha um anel azul e
  não sai do lugar. Atalhos: todos do mapa, jogadores do mapa (com clones,
  invocações e marionetes deles), NPCs e inimigos do mapa. Esc para de
  escolher.
- **Iniciativa.** Dá para digitar, rolar uma a uma ou rolar todas; quem fica
  sem iniciativa rola na hora de começar — ninguém entra com zero por
  esquecimento. Surpreso e chefe se marcam na mesma linha.
- **Durante a luta** a janela mostra a mesma ordem do painel (próximo turno,
  dano, cura, condições, sair da luta) e, com o clique no mapa ligado, a peça
  clicada que ainda não luta entra já com a iniciativa rolada.
- Estar na ordem de combate **não** muda quem pode ser alvo: isso é da cena
  (ver "Quem pode ser alvo").

No painel do mestre, o rastreador ganhou filtros (**na cena**, jogadores,
NPCs, todos) e busca por nome; ele abre em "na cena" sempre que há peça no
mapa.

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

## As duas imagens de cada ficha

Toda ficha que vira peça carrega duas imagens:

- o **retrato**, redondo, que o dono escolhe e serve para reconhecer a pessoa
  nas listas do app;
- a **peça**, um PNG sem fundo, que é o que fica bom em cima de um mapa.

**Quem põe o PNG e quem decide qual está valendo é só o mestre**, em qualquer
ficha da mesa — personagem, NPC, criatura ou marionete. Por isso `tokenUrl` e
`tokenMode` não entram nos campos que um jogador pode pedir para mudar.

O controle aparece em **dois lugares**, de propósito: no quadro da aba *Peças*
da tela de jogo, para resolver a mesa inteira de uma vez, e **na própria
ficha**, ao lado de "trocar imagem", que é onde quem está olhando um NPC de
ficha completa procura a imagem dele. Um controle só, no lugar "certo", vira
um controle que ninguém acha. Marionete tem o dela na forja.

A escolha é lida **na hora de desenhar**, a partir da ficha, e não gravada na
peça: trocar o PNG de um NPC muda todas as peças dele, em todas as cenas, de
uma vez. Um PNG ligado é desenhado inteiro, sem moldura nem recorte redondo —
recortar um PNG recortado jogaria fora justamente o que o torna bom no mapa.

Colar um link vazio desliga o PNG junto, e o botão só liga com link colado:
modo ligado sem imagem só produziria uma peça invisível.

### Oito direções

Arte de peça vista de cima costuma ter a pessoa *andando para algum lado*, e
girar a imagem inteira deixa sombra, luz e rosto de cabeça para baixo. Por
isso o PNG pode ter **até oito imagens**, uma a cada 45°, no sentido do
relógio:

| Giro | Direção | Imagem |
|---|---|---|
| 0° | cima | o PNG principal (`tokenUrl`) |
| 45° | cima-direita | `tokenVistas.cimaDireita` |
| 90° | direita | `tokenVistas.direita` |
| 135° | baixo-direita | `tokenVistas.baixoDireita` |
| 180° | baixo | `tokenVistas.baixo` |
| 225° | baixo-esquerda | `tokenVistas.baixoEsquerda` |
| 270° | esquerda | `tokenVistas.esquerda` |
| 315° | cima-esquerda | `tokenVistas.cimaEsquerda` |

O **giro é livre, de 0° a 359°**: a tela usa, **entre as imagens que a peça
tem**, a de direção mais próxima do ângulo, e gira só a diferença. Com as
oito preenchidas, a imagem troca a cada 45° e nunca gira mais que 22,5°.
Exemplos com as oito:

| Giro da peça | Imagem usada | Quanto ela gira |
|---|---|---|
| 20° | cima | 20° |
| 60° | cima-direita | 15° |
| 80° | direita | −10° |
| 330° | cima-esquerda | 15° |
| 350° | cima | −10° |

**Não precisa preencher todas.** A direção que falta fica com a vizinha mais
perto que tem imagem: com só as quatro retas, 60° usa a direita girada −30°
(como era antes das diagonais); com só o PNG principal, ele gira o ângulo
inteiro, como sempre foi. Em empate exato (135° sem a diagonal, por exemplo),
vale a primeira no sentido do relógio a partir de cima.

O mestre gira de dois lugares: **clicando na peça no mapa** (o menu dela, o
mesmo do botão *Ficha*, agora vale para qualquer peça) e na linha da peça em
*Peças → Mapa*. Nos dois há a mesma régua: ↺ e ↻ giram 15°, a barra vai a
qualquer ângulo e **girar 90°** é o pulo de antes. A barra mostra o giro na
hora, só na tela do mestre, e grava ao soltar — o mesmo combinado do arraste
das peças, para não escrever no banco a cada pixel.

O mestre coloca as sete imagens extras em **"+ imagens por direção"**, logo
abaixo do link do PNG — na ficha ou em *Peças → Arte das peças*. Os campos
ficam numa rosa dos ventos (cada um no canto da sua direção; no celular, em
uma coluna). As imagens
de direção só valem com o PNG ligado: no modo retrato a peça gira o retrato.
Marionete tem o mesmo campo na forja, abaixo do PNG dela. A marionete que
**já está em campo** também acompanha: o mapa busca na forja, na hora de
desenhar, as direções que ela não tem — desde que ela use o mesmo PNG
principal da forja. O que o mestre mexer na própria marionete (em *Arte das
peças*) continua valendo por cima da forja. Clone herda as imagens do dono,
e criatura do bestiário leva as dela para o NPC que nasce dela.

### Link do Google Drive

O caminho natural de quem joga é subir a arte no Drive, clicar em
*Compartilhar* e colar o link. **Esse link não é a imagem** — é a página do
visualizador, em HTML; num `<img>` dá quadro quebrado, e a pessoa fica
achando que errou o endereço.

O app traduz sozinho: tira o ID do arquivo de qualquer formato de link do
Drive e monta `lh3.googleusercontent.com/d/<id>`, que é o endereço que serve a
imagem crua e que a mesa testou. Link que já é imagem direta (Imgur, Discord,
um `.png` qualquer) passa intacto.

```
https://drive.google.com/file/d/1TtnE0xmmyIZC8Ua9Iw1L-pNJy_8WnhUQ/view?usp=drive_link
                          ↓
https://lh3.googleusercontent.com/d/1TtnE0xmmyIZC8Ua9Iw1L-pNJy_8WnhUQ
```

A tradução acontece **duas vezes**, de propósito:

- **ao digitar**, em todo campo de imagem (retrato, peça, mapa, criatura,
  marionete, peça solta) — o campo passa a mostrar o endereço convertido, para
  não restar dúvida do que foi gravado;
- **ao desenhar**, no retrato e na peça — assim vale também para o que já
  estava gravado antes desta regra existir e para o que entrar por fora do
  app.

O que o app **não** resolve: o arquivo precisa estar compartilhado como
*"qualquer pessoa com o link"*. Restrito, ele devolve imagem quebrada por mais
certo que o endereço esteja — e é por isso que a tela avisa disso na hora da
conversão, em vez de deixar a mesa procurando defeito no link.

**Clone** nasce com as duas imagens do dono — é a cara do original, e a peça
dele não destoa da de quem o criou. **Marionete** tem cara própria, escolhida
na forja pelo mestre; sem imagem, a peça cai nas iniciais do nome em vez de
emprestar o rosto do titereiro.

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

## Resultado dos testes

A regra do manual: todo teste é **d20 + modificador (+ proficiência)**, e dá
certo quando o total **bate o PR de quem rola** (o PR já soma o que as
condições acrescentam). O app compara sozinho e escreve o que aconteceu,
com o número que precisava:

> Percepção: d20(15) + 2 = 17 — **PERCEBEU** — notou o que havia para notar (precisava de 14 ou mais)

Cada teste responde à pergunta dele:

| Teste | Sim | Não |
| --- | --- | --- |
| Percepção | Percebeu | Não percebeu |
| Investigação | Achou | Não achou |
| Intuição | Sacou | Não sacou |
| Furtividade | Passou despercebido | Foi notado |
| Enganação / Persuasão / Intimidação | Enganou / Convenceu / Intimidou | Não enganou / Não convenceu / Não intimidou |
| História, Natureza, Sabe ou não sabe | Sabe | Não sabe |
| Resistência (de qualquer atributo) | Resistiu | Não resistiu |
| Atributo e as outras perícias | Conseguiu | Não conseguiu |

**"Resistiu" é só para resistência.** Num teste de perícia ninguém está
resistindo a nada.

- **Jogador:** na ficha, cartão **Ações → Teste**, escolhe a perícia, o
  atributo ou a resistência numa lista. A ★ marca as perícias da ficha e as
  resistências da classe, e a proficiência já vem marcada. Quando a mesa
  exige liberação, o pedido leva o PR junto e o resultado sai quando o
  mestre libera.
- **NPC, bicho e gente comum:** na ficha jogável (ver "Ficha jogável da
  criatura").

### Jutsus: quem rola

Cada jutsu resolve de um de quatro jeitos, e o resultado usa a palavra do
jeito:

- **Ataque** contra a CA do alvo: **ACERTOU** / **ERROU**.
- **O alvo resiste** contra o PR dele: **RESISTIU** (não sofre o efeito; às
  vezes leva metade do dano) / **NÃO RESISTIU** (sofre o efeito).
- **Teste seu** contra o seu PR ("ao ativar, faça um teste de Sabedoria
  para identificar..."): **CONSEGUIU** / **NÃO CONSEGUIU**. Rola uma vez só,
  mesmo com vários alvos marcados.
- **Sem rolagem**: o jutsu acontece, **DEU CERTO**.

O manual escreve "teste de Destreza" para coisas diferentes, e o app tratava
todas como "o alvo resiste". A leitura foi revisada nos 631 jutsus:

- **Bônus nos seus testes não é teste.** "Testes de resistência de Destreza
  contra efeitos de área recebem +2" (Substituição), "vantagem em testes de
  resistência" (Barreira Mental, Modo Borboleta, Onda de Cura...), "ao
  realizar um teste de resistência, role 1d6" (Preparar): o jutsu não rola
  nada ao ser lançado. A Substituição sai como **DEU CERTO**.
- **Teste que alguém faz depois não conta na hora.** "Criaturas podem
  desacreditar a ilusão com um teste de Sabedoria" (Imagem Maior, Terreno
  Alucinógeno), "teste de Força para se libertar", "teste de Inteligência
  para ser detectado".
- **Quando quem lança é o sujeito** ("faça um teste", "realize um teste"),
  vira **teste seu**: Ruptura de Selos Uzumaki, Quebra de Genjutsu,
  Liberação, Fuga de Pétalas de Flores, Reunião das Sombras, Purificação
  da Água.
- Quando o texto traz as duas coisas (um teste seu e depois a resistência
  do alvo, como no Genjutsu Infinito), vale **a resistência do alvo**: é ela
  que decide o efeito.

Na tela de lançar, o "resolve como" mostra o jeito lido e pode ser trocado
antes de rolar.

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

## Enquadrar o mapa

O `transform` da imagem é `translate(...) rotate(...) scale(...)`, e nessa
ordem o `translate` é o de **fora**: a porcentagem vale sobre o tamanho de
layout da imagem, o de antes do zoom. Com zoom 3 a imagem tem 3× a largura do
palco, sobra uma largura inteira de cada lado, e mover "50%" move meia largura
de palco — não chega nem perto da borda.

Por isso o curso de **X** e **Y** acompanha o zoom em vez de ser fixo:

| zoom | alcance de X e Y |
|---|---|
| 1 (ou menos) | ±0,50 (piso, para o controle seguir útil) |
| 3 | ±1,15 |
| 6 (o máximo) | ±2,65 |

A conta é `(zoom × caixa − 1) / 2`, onde `caixa` é `|cos giro| + |sin giro|` —
o quanto o retângulo cresce no eixo ao girar, de 1 (reto) a √2 (45°). Sobra
uma folga de 0,15 para passar um pouco da borda quando a cena interessante
está no canto.

**Diminuir o zoom prende o deslocamento de volta.** Sem isso, um
enquadramento feito com zoom alto ficaria gravado, e ao voltar para zoom 1 o
mapa sumiria do palco com o controle já no fim do curso, sem jeito de trazer
de volta. O botão **centralizar** zera os dois eixos sem mexer no zoom nem no
giro.

---

## Biblioteca de cenas

Guardar um encontro guarda a cena inteira, não só a imagem: enquadramento,
grade, luz, névoa e as peças em jogo. Clone e invocação ficam de fora do
retrato — carregar a cena depois não ressuscita ninguém. As peças de encontro
também ficam de fora: o encontro é guardado nas fichas dele (abaixo).

**Encontros por cena.** Cada encontro pertence à cena em que foi sorteado
(`NPC.cenaId`, o id do item da biblioteca; `lib/cenasDosEncontros.ts`). Assim o
mestre prepara a caverna com os bichos escondidos e a estrada com o bando de
salteadores, cada um na sua cena, e não se perde na hora de mestrar:

- o botão **Encontro** da tela de jogo mostra só o encontro da cena aberta;
- abrir outra cena pela biblioteca guarda o encontro da que sai (a peça vai
  para a ficha, `NPC.pecaGuardada`, e a ficha fica oculta para os jogadores) e
  traz de volta o encontro da que entra — no mesmo lugar, oculto ou revelado
  como estava, com o PV de quando saiu;
- bicho que morreu ou encontro dispensado não volta: quem diz o que existe é a
  ficha, não o retrato da cena;
- encontro guardado em outra cena não aparece entre as peças do mestre;
- **Guardar como nova** leva o encontro que está no mapa para a cena nova; o
  que está no mapa é sempre da cena aberta, mesmo depois de trocar o fundo;
- cena **avulsa** (fora da biblioteca) não tem onde guardar: ao abrir outra
  cena, o app avisa e o encontro é dispensado (quem mora ali fica na mesa).
  Para voltar a ele depois, guarde a cena antes;
- remover uma cena da biblioteca dispensa o encontro guardado nela (com aviso);
- encontros de antes desta regra, sem cena marcada, valem para a cena aberta
  e ganham a marca na primeira troca.

**Gravar por cima.** A cena em jogo lembra de qual item da biblioteca veio
(`Scene.fromLibraryId`), então mexer no enquadramento de um mapa guardado não
obriga a acumular cópias dele: com uma cena aberta, aparecem *Atualizar
"nome"* e *Guardar como nova*, lado a lado. Guardar uma cena nova também passa
a apontar para ela, para o ajuste seguinte já poder gravar por cima.

O vínculo cai quando a imagem de fundo muda — trocar o mapa é começar outra
cena, e sem isso *Atualizar* gravaria um mapa por cima de outro.

**Nova cena.** No painel Mapa, **+ Nova cena** começa uma cena vazia: sem
mapa, sem peças (as do grupo vão junto), enquadramento e névoa zerados, fora
da biblioteca. Depois é o de sempre: cola o link do mapa, **Usar mapa**, dá
um nome e **Guardar cena na biblioteca**. A cena que sai, se está na
biblioteca, continua lá com o encontro dela; se é avulsa (não guardada), o
app avisa que ela vai ser apagada, com o encontro.

**Pastas e subpastas.** Pasta aqui **não é documento**: é um *caminho*
repetido nos itens — `folder: "Cena 01/Konoha"` põe o item dentro de Konoha,
dentro de Cena 01 (`lib/pastas.ts`). Na tela aparece como "Cena 01 › Konoha".

- para criar uma subpasta, mova um item para "+ nova pasta" e escreva
  `Cena 01 > Konoha` (também vale `/` ou `›`);
- some sozinha quando o último item sai dela;
- renomear ou mover uma pasta ("mover pasta" → para dentro de outra) é trocar
  o começo do caminho em todos os itens dela, subpastas incluídas, numa
  escrita só; uma pasta não pode ir para dentro dela mesma;
- itens antigos, com um nome só, são um caminho de um nível — nada a migrar.

A mesma árvore vale para a biblioteca de cenas (cenas, peças e histórias
juntas), para os NPCs e para o bestiário.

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

## Criatura do bestiário

Uma criatura guardada tem ficha, não resumo. Vão junto com ela para a mesa:

- **jutsus**, escolhidos do catálogo (os da casa aparecem primeiro, marcados
  com ★) — e um chakra próprio, para eles custarem alguma coisa;
- **armas e ferramentas**, que viram golpe nas Rolagens do mestre, com o dado
  da arma e o bônus de ataque da criatura;
- **o que mais ela carrega**, em texto livre, para o grupo saquear;
- **afinidade elemental**, para a Vantagem Elemental valer nos dois sentidos;
- **a arte da peça**, retrato e PNG sem fundo.

Quem decide se um bicho tem nível para jutsu ou item é o mestre: o app **não
barra**. O que ele faz é avisar quando os números se contradizem — uma
criatura com jutsu e zero de chakra não lança nada, e a tela diz isso em vez
de deixar a descoberta para o meio da luta.

### Escolher o jutsu dela

O catálogo tem 631 entradas e o arquivo do manual **começa** por 86 jutsus de
clã. Uma lista cortada nos primeiros N entregava justamente o que menos
interessa a quem monta uma criatura — bicho não é Aburame. Então o escolhedor
tem busca (por nome **e** por efeito), filtro de categoria e de rank, e
**jutsu de clã fica escondido por padrão**, atrás de uma chave para o caso do
NPC herdeiro de um clã. Os jutsus da casa aparecem primeiro, marcados com ★.

### Jogar com ela

O mestre tinha os números da criatura e um rolador separado; o que faltava era
**jogar** com ela. O painel *Jogar com uma criatura*, na aba NPCs, dá o que um
jogador tem: PV e chakra à mão, condições com um clique para tirar, a lista de
golpes, armas e jutsus, escolha de alvo, condição e área, e teste de atributo.

O ponto que faz diferença é o caminho: a criatura age pela **mesma fila de
lançamentos** do jogador, e não por um atalho do mestre. É isso que lhe dá os
dados animados na tela de todo mundo, a linha no registro da mesa, o dano
caindo na ficha do alvo e a condição grudando. Uma ação, um caminho de
resolução — o mesmo para personagem, clone, marionete e criatura.

O que sai desse painel é **público** por definição, porque é o que a mesa
inteira está vendo acontecer. Para rolar escondido (uma emboscada, um teste
que o grupo não pode ver), o caminho continua sendo a aba Rolagens.

---

## Girar a peça

O giro é **da peça, não da ficha**: a mesma criatura pode estar deitada numa
cena e de pé em outra, e um PNG de dragão precisa apontar para onde ele voa.
O botão fica na aba *Peças* da tela de jogo e anda de 90 em 90 graus.

---

## Mesa de som

A mesa de som foi refeita inteira, no modelo do Shadowlords. Quatro ideias:

**1. Biblioteca separada do que está tocando.** As faixas são cadastro
(`tables/{id}/sound`), cada uma com um papel fixo:

- *Ambientação* — som de fundo em laço; uma por vez;
- *Clima* — o tom da cena, tocando **junto** com a ambientação;
- *Combate* — assume sozinha quando o combate começa;
- *Chefe* — toca no lugar da de combate quando há um chefe na ordem de
  combate; sem faixa de chefe, vale a de combate.

O que toca é uma referência por id guardada no som da cena
(`tables/{id}/scene/audio`), junto com o volume de cada categoria. Esse
documento é **separado** da cena de propósito: a cena é regravada inteira a
cada arraste de peça, e um salvamento atrasado do mapa não pode desfazer a
troca de música que o mestre acabou de fazer.

**2. O que toca é decidido, não lembrado.** `resolveAudioPlan` é uma função
pura: olha a mesa e diz o que deveria estar no ar. Combate tem prioridade
maior, e só isso — ele nunca guarda a ambientação para "devolver" depois.
Quando a luta acaba, a função volta a enxergar a escolha do mestre, que nunca
foi apagada. Combate sem faixa de combate cadastrada não assume nada: a
ambientação continua, em vez de a mesa ficar muda.

**3. Três canais, cada um com duas saídas.** Um `<audio>` para arquivo direto
e um player do YouTube escondido para vídeo. Toda entrada, saída e troca passa
por um fade de ~1,2 s. O YouTube não tem laço para vídeo avulso: o canal
relança o vídeo quando ele termina.

**4. As armadilhas do navegador.**

- *Autoplay.* Cada pessoa clica em **Ligar o som** uma vez na própria aba. O
  clique toca um WAV de silêncio em cada canal — o navegador passa a aceitar
  os `play()` seguintes, que chegam do banco sem gesto nenhum. Não dá para o
  mestre ligar o som na tela de outra pessoa: é regra do navegador.
- *A corrida do YouTube.* A faixa só é marcada como tocando **depois** de a
  chamada de play sair de fato, e o canal torna a tentar assim que o player
  fica pronto. Se a biblioteca tem vídeo, o player é criado de antemão.
- *Link que não serve o arquivo.* YouTube, Dropbox, OneDrive e GitHub são
  convertidos na hora de cadastrar. O **Google Drive não entrega áudio** para
  outros sites (para imagem funciona, para som não): o app tenta vários
  endereços do Drive em sequência e, se nenhum servir, diz que é limitação do
  Drive — e não que o link está errado.

Nada falha em silêncio: a placa de som mostra o que está no ar, e um canal com
problema fica vermelho, com o motivo e um *tentar de novo*. Um canal quebrado
não derruba os outros.

**Quem controla o quê.** O som toca só na **tela de jogo** — nas fichas, não.
Só o mestre escolhe faixas e volumes, e os volumes valem para a mesa toda.
Ele faz isso em três lugares: na aba *Som* do painel, na aba *Som* da tela de
jogo e na **caixa de som do canto da tela de jogo** — a placa que mostra o que
está tocando. Para o mestre, essa caixa é a mesa de som inteira: uma lista por
categoria (escolher já põe no ar), o volume de cada uma e *+ adicionar faixa*
(ambientação e clima cadastrados por ali já entram tocando). A placa aparece
para o mestre mesmo antes de ele ligar o som na própria aba, para ele poder
montar a trilha sem precisar ouvir. Cada pessoa
pode baixar o volume ou silenciar **só para si**; essa preferência fica no
navegador dela e sobrevive a recarregar a página.

**Cena guardada leva o som.** Guardar uma cena na biblioteca guarda o som que
tocava; abrir a cena depois traz ele de volta — inclusive o silêncio, se ela
foi guardada sem ambientação. Cenas guardadas antes disto não mexem no som.

**Faixas antigas.** As faixas cadastradas no sistema anterior (só YouTube,
com categoria ambiente/clima/combate) são lidas e convertidas na hora, sem
migração no banco. O "tocando agora" antigo não é aproveitado: o mestre
escolhe de novo o que toca.

### Trilhas da casa

Toda mesa já nasce com algumas faixas de **Clima** prontas, da trilha sonora
original de Naruto, cada uma com o clima em que cabe (alegre, triste,
melancólico…). Elas valem para todas as mesas, não ficam no banco de
nenhuma e não podem ser removidas; a mesa continua cadastrando as suas.
Ficam em `src/data/trilhasDaCasa.ts`.

---

## Campos de número no celular

Quase todo campo de número fazia `Number(valor) || 1` e devolvia o resultado
para o próprio campo: ao apagar o "1" para digitar "15", o campo virava 1 de
novo na hora. O `Input` com `type="number"` agora guarda o que está sendo
digitado enquanto tem o foco e só entrega para fora o que já é número; vazio
fica na tela até a pessoa sair do campo (aí o mínimo de cada campo vale). Ao
tocar, o número todo fica selecionado — digitar substitui.

## Celular: ficha em abas e lupa na tela de jogo

- **Ficha em abas.** No celular (abaixo de 1024px) a ficha ganha uma barra presa embaixo, ao alcance do polegar, com seis abas:
  - **Combate:** PV, Chakra, condição, descanso, ações e atacar/lançar jutsu.
  - **Ninja:** atributos, afinidades e experiência.
  - **Itens:** inventário, loja e doação de chakra.
  - **Jutsus** e **Perfil** (descrição e anotações).
  - **Mesa:** grupo, adversários, missões e registro.

  O topo (retrato, nome e os atalhos Jogo · Mundo · Manual · Tema) aparece em todas. Trocar de aba não perde o que estava digitado, e a aba fica lembrada enquanto a página estiver aberta. No computador a ficha continua toda aberta, sem abas.
- **Toque.** Os botões −, +, guardar e tirar do inventário têm o tamanho de um dedo no celular. PV e Chakra usam a largura toda.
- **Lupa da tela de jogo.** O mapa tem a proporção da cena, igual para todos, e no celular em pé isso deixava só uma faixa fina. A lupa é só de quem olha e não muda a cena de ninguém:
  - pinça com dois dedos aproxima e arrasta;
  - com a ferramenta **Mover**, arrastar fora das peças anda pelo mapa;
  - no computador, a rodinha do mouse dá zoom;
  - os botões ＋ e − aproximam e afastam, e ⤢ alterna entre o mapa inteiro e preencher a tela.

  Peças, marcações e régua continuam caindo no lugar certo com zoom.
- **Ícones.** Os emojis saíram da interface e deram lugar a ícones desenhados para o app (`src/components/Icone.tsx`): silhueta cheia com pontas e brilho de metal, no estilo de HUD de jogo. O ícone herda a cor do texto, então fica laranja quando o botão está ativo. A tela de jogo mostra só os ícones no celular e o nome junto do `sm` para cima.

---

## NPCs: aba própria, pastas e criação rápida

**A aba Personagens é só dos jogadores.** NPC de ficha completa mora na aba
NPCs, junto com os de ficha simples, e a ficha completa abre ali mesmo, no
topo da aba. Na tela de jogo, eles aparecem com os NPCs na hora de criar
peça.

**Biblioteca de NPCs** com pastas e subpastas, as duas fontes na mesma árvore
(o guarda de ficha simples e o jonin de ficha completa da mesma cena ficam
juntos), busca por nome e "mover para" em cada um. O bestiário tem a mesma
árvore, e uma criatura posta na mesa leva a pasta junto.

**Criação rápida (ficha completa).** O mestre escolhe nome, nível, clã (ou
sorteia), opcionalmente a classe, quantos e a pasta. O resto é sorteado com
critério (`lib/npcRapido.ts`):

- **classe**: pesa os bônus do clã nos atributos principais da classe e se o
  manual sugere aquele clã para ela;
- **atributos**: o arranjo padrão (15, 14, 13, 12, 10, 8) na ordem que o
  "Atributo Principal" da classe pede, mais o bônus do clã e os Aumentos de
  Atributo que o nível já deu (+2 no principal, teto 20);
- **afinidade**: a do clã; sem nenhuma, uma sorteada;
- **jutsus**: só os que a ficha pode aprender (rank do nível, clã, afinidade),
  até o limite da classe; um terço do clã, o resto puxando para o estilo da
  classe (genjutsu para o especialista em genjutsu, bukijutsu para o de armas,
  cura para o médico) e para os ranks mais altos permitidos;
- **equipamento**: uma alternativa sorteada em cada linha do equipamento
  inicial da classe, com "1 arma simples" preenchida pelo catálogo;
- PV, chakra, CA, PR, posto e ryo pelas mesmas contas do assistente.

O mestre vê a prévia antes de criar e pode sortear de novo. Vários de uma vez
saem com sorteio próprio e um número no nome. A ficha nasce oculta.

---

## Modo história

Uma apresentação de slides montada num editor no jeito de um editor de slides,
e apresentada por cima da **tela de jogo** de todos.

**O slide** é um palco 16:9 com elementos em camadas — imagens, textos e formas
(retângulo, círculo, faixa escura em degradê) — sobre um fundo (cor e/ou
imagem, com "zoom lento" opcional). Posições e tamanhos são frações do palco e
o tamanho do texto é % da altura dele (unidades `cq*` do CSS): o slide sai
igual no monitor do mestre e no celular do jogador.

**O editor** (biblioteca da tela de jogo → "+ nova história" ou "editar"):

- miniaturas à esquerda (subir, descer, duplicar, apagar, "+ slide");
- no palco: arrastar move, as alças redimensionam (imagem mantém a proporção;
  Shift solta), o ímã encosta no centro e nas bordas (Alt solta), setas
  ajustam, Delete apaga, Ctrl+D duplica, Ctrl+Z/Ctrl+Y desfazem e refazem;
- à direita, as propriedades do selecionado — texto (fonte, tamanho, cor,
  alinhamentos, negrito, itálico, contorno, fundo), imagem (encaixe,
  proporção original, cantos, sombra para PNG, espelhar), forma (cor, degradê,
  cantos, borda), posição, giro, opacidade e camada (trazer para a frente,
  enviar para trás, subir/descer um nível) — ou, sem nada selecionado, as do
  slide: fundo, transição e notas;
- a lista de camadas, de cima para baixo;
- **"testar daqui"** toca a apresentação só na tela do mestre.

**Animação:**

- cada slide tem a sua **transição** de entrada (dissolver, escurecer,
  deslizar, empurrar para cima, zoom, cortina, corte seco) e duração;
- cada elemento tem uma **entrada** (aparecer, subir, descer, vir de um lado,
  zoom, desfocar), com atraso e duração;
- e pode aparecer **no clique**: "no 1º clique do mestre", "no 2º"… O
  "próximo" revela os cliques do slide antes de passar para o seguinte; o
  "anterior" desfaz um clique, e voltar de slide cai no anterior já completo.

**Na sessão:** "▶ apresentar" cobre a tela de jogo de todos. Só o mestre
passa (botões, setas do teclado ou clique no slide), pula para qualquer slide
e fecha — fechar fecha para todos; "minimizar" esconde só na tela dele. Quem
entra no meio cai no slide e no clique em que a mesa está.

**Notas do mestre** por slide: aparecem só na barra dele durante a
apresentação. O que está no ar mora em `scene/story` com os slides
**copiados sem as notas** — elas nunca chegam ao navegador dos jogadores; o
mestre as lê da própria biblioteca.

Histórias do formato antigo (imagem + título + texto) abrem convertidas em
camadas (fundo, faixa escura, título e texto), tanto na apresentação quanto
no editor. Nada a migrar no banco.

---

## Call de voz da mesa

Call **só de áudio**, de navegador para navegador, aberta pela tela de jogo
("🎙 Entrar na call da mesa", no canto de baixo à esquerda).

- **Como conecta:** cada participante mantém uma conexão direta (WebRTC) com
  cada um dos outros. O Firestore serve só para a presença (`voz/{uid}`) e
  para os aparelhos trocarem os dados de conexão (`vozSinais`, apagados depois
  de usados). O áudio nunca passa pelo banco. Limite confortável: 8 na sala.
- **Sem servidor de retransmissão (TURN) por enquanto:** numa rede muito
  fechada (alguns 4G, Wi-Fi de empresa) a conexão direta pode falhar; o painel
  mostra "sem conexão" e o app tenta de novo sozinho.
- **Nome na sala:** o do personagem; o mestre entra como "Mestre".
- **Quem está falando** acende na lista e a **peça dele no mapa ganha um anel
  verde que pulsa**. Cada navegador mede o nível da voz que recebe (pelo
  próprio WebRTC); nada é gravado no banco a cada palavra.
- **Mutar, sair e volume de cada pessoa** (o volume vale só para você).
- **Tratamento do microfone** (redução de ruído, cancelamento de eco, volume
  automático): ligado por padrão; cada um pode desligar o seu, e a escolha
  fica guardada no navegador. Com microfone bom e fone, desligar deixa a voz
  crua (o grito sai grito). Sem fone, deixe o cancelamento de eco ligado.
- **Som da mesa junto:** entrar na call liga o som da mesa no mesmo clique.
  Quem não entra na call continua usando o "Ligar o som".
- **A call não cai ao abrir a ficha:** ela vive acima das telas da mesa; na
  ficha aparece um indicador com mutar e sair.
- **Recarregar a página** tira a pessoa da sala na hora (a página nova apaga
  a presença que sobrou); para voltar, é só entrar de novo.

- **Nome na sala acompanha a ficha ao vivo:** num aparelho novo a ficha só
  passa a ser da pessoa depois que ela digita o nome na mesa; o nome na call
  se acerta sozinho quando isso acontece (e quando a ficha é renomeada). Sem
  ficha, vale o nome digitado na entrada da mesa.
- **Escolher o microfone** (⚙ → Meu microfone): "Padrão do sistema" ou
  qualquer microfone do aparelho. A troca não derruba a call e fica guardada
  no navegador; se o microfone escolhido sumir, volta para o padrão.

### Controles do mestre (fase 2)

- **Mutar qualquer um** ("mutar" ao lado do nome). A pessoa vê "Silenciado
  pelo mestre" e não consegue se desmutar; só o mestre libera. A lista fica
  em `vozMestre/estado`, do mestre — sair e entrar de novo não escapa. Além
  de o microfone da pessoa calar, o navegador de cada um para de tocar a voz
  dela: mexer no próprio navegador não fura o mute.
- **Conversa a sós** ("a sós" ao lado do nome): a voz do mestre e a do
  jogador deixam de ser **enviadas** aos outros — não é volume zerado, é
  áudio que não sai do aparelho. Os dois continuam ouvindo a mesa. Uma por
  vez: abrir outra fecha a anterior; "voltar a falar com a mesa" encerra; se o
  jogador sair da sala, ela acaba sozinha.
- **Secreta de verdade:** fica em `vozPrivado/{uid}`, que só o mestre e o
  próprio jogador conseguem ler (regra do banco). Os outros não veem aviso,
  ícone nem brilho de fala — a voz dos dois simplesmente não chega a eles.
- **Pedido do jogador** (⚙ → "Pedir conversa a sós com o mestre"): o mestre
  vê "🙋 Fulano pede conversa a sós" com aceitar/recusar (e um contador na
  placa encolhida e na ficha). Também secreto: `vozPedidos/{uid}`.

### Efeitos de voz do mestre (fase 3)

Botão 🎭 no painel da call (só o mestre tem). O efeito é aplicado **antes**
de a voz sair do aparelho do mestre: todos ouvem a voz já modificada.

- **Liga/desliga geral**, para usar no meio da narração sem perder os ajustes
  (ficam guardados no navegador do mestre, inclusive depois de recarregar).
- **Efeitos prontos:** Caverna, Templo, Eco distante, Voz sombria, Bijuu,
  Criatura pequena e Marionete.
- **Ajuste fino:** eco (distância, repetições, volume), reverb (tamanho,
  volume), voz sombria (tom em semitons para baixo e peso: graves
  reforçados e agudos abafados), criatura pequena (tom para cima e voz fina)
  e marionete (modulação metálica com "zumbido" em Hz e estalos de madeira
  que só soam enquanto a pessoa fala). O tom é um só: criatura pequena e voz
  sombria não ligam juntas.
- **Me ouvir com o efeito:** só com fone (sem fone, microfonia).
- Sem efeito ligado, a voz sai crua, direto do microfone: o "pedal" só entra
  no caminho quando há o que fazer. A voz sombria acrescenta ~0,1 s de atraso
  à voz do mestre (é o custo da troca de tom).
- Como é feito (`cadeiaDeEfeitos.ts`): Web Audio do navegador. Eco = linha de
  atraso com repetição filtrada; reverb = convolução com um "som de sala"
  gerado na hora; tom = duas linhas de atraso moduladas que se cruzam (o
  método "Jungle", que também sobe o tom); marionete = modulação em anel
  (voz × seno) + estalos cujo volume segue o envelope da fala. Medido com
  áudio gerado: 440 Hz saem 327 Hz com −5, 220 Hz com −12, 880 Hz com +12 e
  660 Hz com +7; na marionete a energia vai para 395/485 Hz (zumbido de 45 Hz)
  e os estalos só aparecem com voz.

### Ambiente da cena (para todos)

No painel 🎭, em cima: **nenhum, Caverna, Templo, Salão, Túnel, Vale**, com
intensidade. O ambiente vale para a voz de **todos** na call — se a cena é
num templo, todo mundo soa como num templo. Só o mestre escolhe (fica em
`vozMestre/estado`, que todos leem e só o mestre escreve); os jogadores veem
"🏔 Ambiente: Caverna" no painel deles.

- Cada aparelho aplica o ambiente na própria voz antes de enviar (o mesmo
  pedal do mestre), então todos ouvem todos com o mesmo ambiente.
- Os efeitos próprios do mestre ficam por cima: a voz sombria continua
  sombria no templo, e eco/reverb próprios, quando ligados, mandam sobre os do
  ambiente.

### Chat da mesa (fase 4)

Secundário de propósito: um botão 💬 na barra de cima da tela de jogo, com o
número de mensagens novas, que abre uma gaveta pequena. Fechado, não ocupa
nada.

- Mensagens com o nome do personagem (o mestre como "Mestre") e a hora;
  Enter envia; até 500 caracteres (o banco recusa mais que isso).
- Quem escreveu apaga a própria; o mestre apaga qualquer uma.
- "Novas" é por navegador: o que já foi lido não volta como novo ao
  recarregar.
- Fica em `tables/{mesa}/chat`; todos leem, cada um escreve as próprias.

---

## Peças do mestre: organizadas, com busca e ocultas

O painel **Peças** da tela de jogo foi reorganizado:

- **Abas por categoria:** Jogadores (com "localizar", luz e atalho para a
  ficha), NPCs (fichas completas e simples, nas mesmas pastas da aba NPCs),
  Bestiário (com filtro por tipo: monstro, animal, invocação, chefe, NPC; nas
  pastas do bestiário), Peças soltas (criar uma peça avulsa e as prontas da
  biblioteca) e Na cena (tudo o que já está no mapa ou na bandeja, para
  mexer: tamanho, girar, recolher, ocultar/revelar, remover).
- **Busca por nome** em cima, valendo para todas as abas (sem precisar de
  acento).
- Cada item mostra **onde está**: no mapa, no mapa · oculta, na bandeja, fora.
- **Colocar clicando no mapa:** escolhe "pôr no mapa", aparece o aviso, e o
  clique diz onde a peça entra (encaixada na grade). Esc cancela. "Bandeja"
  deixa pronta, fora do mapa.
- **Bestiário direto no mapa:** "pôr no mapa" cria o NPC da criatura e a
  peça de uma vez (ficha inteira, golpes e pasta; tamanho da invocação vira
  quadrados).
- **"Localizar"** faz a peça piscar em laranja — só na tela do mestre.

**Peça oculta** ("colocar como: oculta", ou "ocultar" numa peça já no mapa):
só o mestre vê (meio transparente, com a etiqueta "oculta"). Ela fica fora de
tudo para os jogadores até ser revelada: não aparece, não é alvo, não entra
em lista nenhuma. Ela mora em `scene/ocultas`, um documento que **só o mestre
lê** (regra do banco) — não chega ao navegador do jogador, então nem mexendo
no navegador dá para descobrir. Na tela do mestre a cena é uma lista só; quem
separa é a gravação (`saveScene`), então arrastar, girar, guardar na
biblioteca e enquadrar o mapa funcionam igual com peças ocultas.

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

## Mapa do mundo

Botão **🌏 Mundo** na ficha do jogador, no painel do mestre e na tela de jogo (endereço `/t/CÓDIGO/mundo`).

- O mapa geral do mundo shinobi vem com o app (`public/mapas/mundo-shinobi.webp`). Os contornos dos 17 países (`src/data/mundo.ts`) foram tirados da própria imagem: cada país foi separado pelas bordas desenhadas no mapa e simplificado num polígono. O País dos Pássaros tem duas áreas, como no desenho: uma a oeste e uma ilha a leste. **Trocou a imagem? Os contornos precisam ser refeitos junto.** O check `mundo.check.ts` confere se cada vila escrita na imagem cai no país certo.
- Clicar num país (no mapa ou na lista) aproxima a câmera nele e escurece o resto. Clicar num país vizinho troca direto. O caminho fica no endereço (`?pais=fogo&vila=…`), então o voltar do navegador funciona.
- **Vilas (só o mestre põe):** dentro do país, **+ Vila neste país** e um clique no mapa, que só vale dentro do país. A vila tem nome, link do mapa (opcional, como o fundo das cenas: Drive, Imgur…), descrição e a opção "visível para os jogadores". Clicar na vila abre o mapa dela.
- Vila escondida só o mestre vê. As regras do banco não deixam o jogador ler as escondidas. O mestre pode mostrar, esconder, editar e apagar a qualquer momento.
- 📍 = vila sem mapa; 🗺️ = vila com mapa.
- **Informações do país:** ao abrir um país aparece um cartão com informações gerais, sem amarrar a época da história: quem governa, vila de destaque, título do líder, clima, paisagem, fauna e destaques (`src/data/mundoInfo.ts`). O país sem informação mostra "Informações não disponíveis". A fauna é a típica do clima, não uma lista oficial. O mestre muda o texto da mesa em **✎ Editar informações**. A versão do mestre vale só para aquela mesa, e **Restaurar padrão** volta ao texto do app.
- **Margens dos países (só o mestre):** **✎ Editar margens** dentro do país.
  - Arrastar uma bolinha move o ponto. A bolinha pequena no meio de cada lado cria um ponto novo. Duplo clique apaga um ponto, mas a área fica com pelo menos 3 pontos.
  - O ponto gruda nos pontos dos países vizinhos, que ficam tracejados, para não sobrar fresta nem sobreposição. Segure **Alt** para soltar livre.
  - A rodinha do mouse e os botões ＋/－ dão zoom, arrastar o fundo move o mapa e ⤢ volta ao enquadramento. **Ctrl+Z** ou ↶ desfaz.
  - **Salvar** grava as margens da mesa. **Cancelar** descarta, e **Restaurar padrão** volta ao contorno que vem com o app.
- As informações e margens editadas ficam no documento `mundo/paises` da mesa. Todos da mesa leem, só o mestre grava.

## Notas do personagem

Cada ficha tem quantas notas o jogador quiser, cada uma com título e texto formatado
(negrito, itálico, sublinhado, riscado, títulos, listas, lista de tarefas, citação e linha divisória).

- **Privadas:** só o dono da ficha e o mestre leem e escrevem (regra no Firestore, subcoleção `notes`).
- **Salvam sozinhas** um segundo depois de parar de digitar; `Ctrl+S` salva na hora.
- **Fixar** leva a nota para o topo. A partir de 4 notas aparece a busca (ignora acentos).
- Nota sem título e sem texto some ao fechar.
- A antiga caixa "Anotações" virou a primeira nota, com o mesmo nome, na primeira vez que a ficha abre.
- Apagar a ficha ou a mesa apaga as notas junto.
- No celular, a aba **Notas** mostra as notas primeiro e a descrição logo abaixo.

## Imagens das invocações: espécie, tamanho e enxame

As 17 tribos do manual têm imagem pronta, guardada no próprio site (`public/bestiario/`). Vale para qualquer mesa, sem colar link.

- **Espécie:** tribos com mais de um bicho mostram botões para escolher qual vem. São elas: Cachorro ou Lobo; Tigre ou Leão; Boi ou Carneiro; Falcão, Coruja, Harpia ou Casuar; e nove insetos no Enxame. A ficha já nasce com o nome do bicho ("Leão (Rank D · Soldado)").
- **Tamanho decide a imagem:** cada bicho tem de 1 a 3 imagens, e quanto maior o número, maior o bicho. Os seis tamanhos são divididos por igual entre elas:
  - com 3 imagens: Minúsculo e Pequeno → 1; Médio e Grande → 2; Enorme e Gigantesco → 3;
  - com 2 imagens: até Médio → 1; de Grande para cima → 2.
- Vale na invocação do jogador e no Bestiário do mestre. No Bestiário, trocar tamanho ou espécie na ficha troca a imagem. Se o mestre colou uma arte própria, ela fica.
- **Tamanho no mapa:** a peça da invocação cresce com o tamanho. Até Médio, ocupa 1 quadrado; Grande ocupa 2×2, Enorme 3×3 e Gigantesco 4×4. Vale para a invocação do jogador, para a criatura posta pelo Bestiário e para o NPC de invocação posto pela aba NPCs. A peça grande nasce encostada no invocador, sem cobrir ninguém. O mestre pode mudar o tamanho da peça depois, no painel de peças.
- **Enxame:** os insetos aparecem no mapa com uma nuvem, pontinhos zumbindo em volta e duas cópias pequenas do bicho, para não parecer um inseto só.

## Criação rápida de criatura

No Bestiário, o botão **⚡ Criação rápida** monta a ficha de um bicho pela tabela de progressão da tribo no manual. O mestre escolhe o bicho, a espécie e o rank; se quiser, troca o tamanho e marca se é invocação ou bicho selvagem. A ficha abre para revisão antes de ser guardada.

- **Rank e nível:** D Soldado (nível 2), C Protetor (4), B Guardião (6), A Nobre (8), S Campeão (10). O mestre pode gerar o mesmo bicho em qualquer rank, mais fraco ou mais forte.
- **O que sai da tabela:** tamanho, atributos, deslocamento, características já liberadas naquele rank e quantos jutsus de cada rank o bicho sabe.
- **PV e chakra:** pela média dos dados. Um Rank B rola 6 dados, então um urso (d12) tem 6 × 6,5 = 39 PV.
- **CA:** 6 + bônus do tamanho + modificador de Destreza + bônus de proficiência do nível.
- **PR:** pela tabela de tamanho.
- **Dano dos golpes:** dado do tamanho + **modificador** do atributo da arma natural (ex.: Força 18 → 1d12+4). Decisão da casa: o modificador entra, não o valor bruto do atributo.
- **Jutsus:** sorteados do catálogo, do tipo que a tribo usa (urso, javali e boi → Terra; cobra → Vento ou Fogo; aranha → veneno; e assim por diante). Na ficha, **sortear outros jutsus** troca por outros do mesmo tipo e rank. "Dar jutsu" continua livre.
- **Invocações do manual:** puxar uma tribo na aba do manual usa a mesma tabela.
- **Fauna da casa:** seis bichos que não estão no manual ganharam ficha no mesmo molde, para os encontros: Cervo, Escorpião, Camelo, Crocodilo, Caranguejo e Polvo. Também entraram novas espécies nas tribos: Raposa, Águia, Garça, Libélulas, Salamandra e Cabra-montesa. Todos já têm imagem própria, no mesmo esquema de tamanho das tribos. A fauna da casa aparece em todo lugar onde aparecem as tribos, num grupo próprio: na lista do Bestiário (aba "Invocações e fauna"), na criação rápida, nos encontros e na Invocação do jogador. Como todo pedido de invocação, o mestre libera ou nega.

## Sorteio de encontros

Na tela de jogo, o mestre tem a aba **Encontro**.

- **Onde o grupo está:** país (opcional) e tipo de região: Floresta, Montanha, Campos e plantações, Rios/lagos/pântanos, Mar e costa, Deserto, Neve e tundra, Cavernas e ruínas, Estrada e trilha, Cidade e vilarejo. Escolher o país já sugere a região. A cena guarda o que foi marcado.
- **Quem pode aparecer:** Bichos, Gente ou Os dois (padrão). Com "Os dois", a região decide o que vem mais: na cidade quase sempre é gente (90%), na estrada 70%, no mato e no ermo menos (25% a 45%). A gente comum tem regras próprias, na seção **Gente comum**.
- **Chance:** padrão de 50%. Pode dar "nada apareceu"; o botão **forçar um encontro** sorteia mesmo assim.
- **Um bicho por vez:** cada encontro é de uma espécie só, tirada da fauna da região. Os bichos típicos do país (★, pela ficha do país no Mapa do Mundo) aparecem três vezes mais. O mestre pode tirar qualquer bicho da lista antes de sortear.
- **Perigo:** parte do nível médio do grupo. Níveis 1–3 → Rank D, 4–5 → C, 6–7 → B, 8–9 → A, 10 ou mais → S. Os botões − e + sobem ou descem quando o mestre quiser.
- **Bando:** quanto mais forte o rank, menor o bando. Rank C vem com ¾ do bando, B com metade, A com um terço, e S é sempre um bicho só. A maioria vem no rank pedido. Alguns vêm um abaixo, e num bando de 3 ou mais às vezes há um **alfa** um rank acima.
- **Antes de pôr no mapa**, o mestre pode subir ou descer o rank de cada bicho, tirar um ou pôr mais um.
- **Pôr no mapa (oculto):** cada bicho vira uma ficha completa, feita pela criação rápida, com jutsus quando o rank permite. As peças entram ocultas a uns 3 quadrados do grupo, sem cobrir ninguém e no tamanho certo. Os jogadores não veem nada até o mestre revelar.
- **Onde jogar com eles:** o bloco **Encontro em andamento** aparece na aba Encontro da tela de jogo e na aba **Encontros** da página das fichas. Tem uma aba por bicho, com PV, e a ficha jogável aberta. Os bichos do encontro não entram na aba NPCs (nem na lista, nem nas pastas, nem na contagem).
- **Aba Encontros (página das fichas):** em cima, o encontro da cena aberta na tela de jogo, com o nome dela. Embaixo, **Encontros guardados em outras cenas**, um bloco por cena, com quem está lá; "ver fichas" abre as fichas jogáveis e "dispensar" encerra aquele encontro. Ver *Encontros por cena*, na Biblioteca de cenas.
- **Revelar:** "revelar este" e "revelar todos", na tela de jogo, mostram a peça e a ficha ao grupo de uma vez.
- **Fichas temporárias:** o bicho que chega a 0 PV **não some sozinho**: a peça fica no mapa apagada, com a etiqueta **caído** (dá para saquear, interrogar, narrar). O mestre vê um **✕** vermelho no canto da peça; clicar tira a peça e apaga a ficha do encontro. **Dispensar encontro** tira todos de uma vez.

## Ficha jogável da criatura

Vale para todo NPC de ficha simples (bichos do encontro, criaturas do bestiário postas na mesa, NPCs simples), na aba NPCs ("Jogar com uma criatura") e no encontro.

- **Números da luta:** PV e chakra com − e +. O campo "quanto" diz quantos pontos cada toque tira ou devolve. Também mostra CA, PR e deslocamento.
- **Atributos:** tocar rola o teste (d20 + modificador). Embaixo de cada um fica a resistência; com ★ a criatura é proficiente e soma o bônus de proficiência do nível.
- **Perícias:** todas as 22 perícias viram botão, como numa ficha de RPG. Com ★ a criatura é treinada nela (soma a proficiência, ou o bônus escrito na ficha da gente comum); as outras usam só o atributo. Os sentidos (Visão no Escuro, Olfato Aguçado...) aparecem abaixo.
- **Sabe ou não sabe:** o mestre escreve o que quer saber (opcional) e rola **na sorte** (50%: 11 ou mais no d20) ou **por uma perícia** (d20 + a perícia contra o PR do NPC). Sai "Sabe" ou "Não sabe".
- **Resultado em palavras:** todo teste mostra o que aconteceu, contra o PR da criatura (ver "Resultado dos testes").
- **Golpes e jutsus:** tocar escolhe. A barra **Agir** escolhe o alvo e rola ataque e dano pelo mesmo caminho do jogador: dados na tela, linha no registro, dano e condição aplicados na ficha do alvo. O chakra do jutsu é descontado.
- **Características:** cada uma abre com o texto da regra.
- **Rolar escondido:** testes, resistências e perícias vão só para o mestre, na aba Rolagens. "Agir" é sempre à vista.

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

## O mestre mexe na ficha

Abrindo a ficha de um jogador (aba Personagens), tudo o que o mestre muda vale na hora, sem fila de aprovação, e fica no registro da mesa.

- **XP:** "+ dar" e "− tirar" uma quantia, ou "acertar o total". Antes de gravar, mostra se o nível vai mudar. Mudando de nível, PV, chakra, proficiência, CA e Pontos de Resistência mudam **pela diferença** entre o nível antigo e o novo, somada ao que a ficha já tem: a armadura vestida continua na CA e o PV extra de um talento continua no máximo. Subindo, o PV e o chakra atuais sobem junto; descendo, só são cortados no máximo novo.
- **Ryo:** aparece no inventário para todo mundo (mesmo com a loja fechada). O mestre digita o saldo novo e "acerta"; o registro diz o antes e o depois.
- **Itens:** o mestre digita a quantidade (200 shuriken de uma vez), usa o − e o +, tira, equipa e põe item do catálogo ou da mesa. O jogador não repõe nada (ver "Itens: o jogador só usa").
- **Atributos:** mudar a Constituição muda PV e chakra só pela diferença que ela faz; a CA é refeita com a armadura vestida.
- **Dar item ou ryo com motivo, sem passar pela loja:** aba **Loja → Entregar direto (sem loja)**. O item entra igual ao comprado, e o ryo pode ser dado ou cobrado com o motivo no registro.

## Escolher jutsu: busca e filtros

Vale na criação da ficha, na ficha do jogador e na ficha aberta pelo mestre. Antes era um menu suspenso com a lista inteira. Agora o botão **+ Escolher jutsu** abre um painel com:

- **Busca** por nome ou efeito, sem precisar de acento: "dragao agua" acha o Dragão de Água.
- **Tipo:** Ninjutsu, Genjutsu, Taijutsu, Bukijutsu e Clã (Hijutsu), além de "★ da casa" quando a mesa tem jutsus próprios.
- **Elemento** (no Ninjutsu): Fogo, Água, Vento, Terra, Relâmpago ou "sem elemento".
- **Clã** (no tipo Clã), com o clã da ficha primeiro.
- **Rank** de E a S.

Detalhes da lista:

- Cada filtro mostra quantos jutsus tem, e só aparece o que existe na lista de quem está escolhendo. Sem afinidade com Água, o filtro Água nem aparece.
- Cada jutsu mostra rank, tipo, elemento, custo e o começo do efeito. Tocar abre a descrição inteira e o botão **Adicionar**.
- Quem pode escolher o quê não mudou:
  - o jogador vê só os elegíveis (rank do nível, Hijutsu do clã e afinidades), até o limite do nível;
  - o mestre vê o catálogo inteiro, sem limite, também ao montar uma ficha nova.

## Vídeo no retrato

O retrato do personagem pode ser um vídeo curto, que toca em loop, sem som, no lugar da foto.

- **Onde pôr:**
  - na ficha, "pôr vídeo" embaixo do retrato;
  - na criação, no passo Imagem e Resumo.
- **Como pôr:** enviando o arquivo do aparelho (até 20 segundos e 15 MB) ou colando o link de um .mp4 ou .webm.
- **Onde fica:** o arquivo vai para o armazenamento da mesa (Firebase Storage). Cada um só envia na própria pasta, e só vídeo.
- **Aprovação:** no jogador vira **pedido ao mestre**, como a troca de foto. O mestre põe e tira direto.
- **A foto continua valendo:**
  - é a capa enquanto o vídeo carrega;
  - volta se o vídeo falhar;
  - quem pediu ao sistema para reduzir movimento vê só a foto.
- **Onde o vídeo aparece:**
  - na ficha;
  - na **peça redonda da tela de jogo**, para o mestre e para os jogadores;
  - no grupo, na lista de personagens do mestre, na ficha flutuante e no controle.
- **PNG de peça:** com o PNG de peça ligado pelo mestre, a peça do mapa usa o PNG, e o vídeo fica só no retrato.
- **Onde não aparece:** Bingo Book e outros lugares continuam com a foto.
- **Formato:** prefira MP4 (H.264), que toca em todos os aparelhos, inclusive no iPhone.

## Itens: o jogador só usa

O jogador não repõe item por conta própria: se pudesse, bastava clicar no + para ter pílulas infinitas.

- **Na ficha do jogador:**
  - não aparecem o +, o catálogo de armas, armaduras e itens, nem o campo de item livre;
  - também não aparece o botão de tirar da ficha;
  - continuam o "equipar/guardar", o "vestir/guardar" e o − das armas.
- **Item novo** chega pelo mestre (Entrega do mestre, ou na ficha do jogador) ou pela loja.
- **Botão "usar":** aparece em todo item que se gasta.
  - Antes de usar, a ficha mostra o que o item faz.
  - Pílulas e kits médicos podem ser usados num aliado ("em quem"), como a pílula de sangue na boca de quem caiu.
- **O servidor desconta, não o navegador.** Quem desconta a unidade e aplica o efeito é o servidor (função `usarItem`). Ele confere que quem usa é o dono da ficha ou o mestre. O banco recusa o jogador que tenta gravar a mochila pelo console.
- **Efeitos** (manual, Ferramentas Médicas):

| Item | Ao usar |
|---|---|
| Pílula de Sangue (Maior, Superior, Suprema) | recupera 2d4+2 PV (4d4+4, 6d4+6, 10d4+20), até o máximo; quem estava caído levanta |
| Pílula de Chakra (Maior, Superior, Suprema) | recupera 1d8 de chakra (2d8, 4d8, 10d8), até o máximo |
| Pílula de Ração Militar (Maior, Superior, Suprema) | 1d8 PV temporários (2d8, 4d8, 10d8) por 1 hora; não acumula: fica o maior |
| Kit Médico, Kit Antídoto, kits de ferramenta | gasta 1 dos 5 usos; a ficha mostra quantos restam no kit aberto, e o kit só sai quando os usos acabam |
| Explosivos, venenos, rações e item da mesa | gasta uma unidade; o mestre narra o efeito |
| Mochila, rádio, corda, barraca e outros duráveis | não se gastam: sem botão de usar |

- **PV temporários:**
  - aparecem ao lado dos Pontos de Vida ("+N temporários");
  - o dano gasta os temporários primeiro: jutsu, a janela de combate e o "− Dano" da ficha;
  - o descanso longo os zera, porque duram 1 hora;
  - o limite de 2 rações por dia fica com o mestre.
- **Registro da mesa:**
  - o uso vai ao registro com o resultado em palavras: "Pílula de Sangue — 2d4+2 (2, 3) = 7 — RECUPEROU 7 PV (10/20) (restam 2)";
  - o que rola dado aparece para todos, com a animação;
  - o que não rola (kit, explosivo) fica só com o mestre.
- **Pedido pendente:** com alteração por enviar, ou com pedido de inventário esperando o mestre, o "usar" espera. Assim, aprovar o pedido antigo não devolve o item já usado.

## Tipos de loja

Abrir a loja é escolher **quem está vendendo** (aba **Loja** do painel do
mestre, `data/lojas.ts`). Cada botão é um comerciante da Gente comum, com o
número de coisas do manual que ele tem; o botão aceso é a loja aberta, e
**Fechar a loja** tira a loja da ficha dos jogadores.

- **Loja completa:** todo o equipamento do manual (é a de sempre; mesas
  antigas continuam nela).
- **Loja de armas ninja:** todas as armas, armaduras leves e médias, os
  explosivos e as ferramentas de missão (selos, cortador de chakra, gancho,
  bolsas, kit de armadilhas).
- **Ferreiro:** armas de corpo a corpo, armaduras de todo peso e ferramentas
  da forja. Nada de selos nem arma de longo alcance.
- **Boticário:** pílulas, remédios e antídotos — e os venenos (veneno básico,
  kit de veneno, gás venenoso, bomba de pimenta).
- **Curandeiro do povoado:** o básico — kit médico, pílula de sangue e de
  chakra, antídoto, tecido de contenção.
- **Vendedor ambulante:** pouca coisa, o que cabe no carrinho: kunai,
  shuriken, funda, comida de viagem, bolsas pequenas, corda.
- **Mercador de caravana:** tudo para a estrada (bolsas, barraca, utilitários,
  respiradores, rádio, kits de cozinha, artesão e rastreamento) e armas e
  armaduras simples.
- **Estalagem** e **Casa de chá:** comida e o que o viajante precisa para a
  noite; a casa de chá tem só comida.
- **Penhorista:** de segunda mão — armas simples e algumas marciais,
  armaduras leves, relógio, binóculos, rádio, kit de disfarce.
- **Mercador rico:** coisa fina e cara — armas nobres, armaduras médias e
  pesadas, aparelhos de comunicação, pergaminhos de ninjutsu Rank-D e C.
- **Artesão:** os kits de ferramentas, papel para selos, pergaminhos, bolsas
  e barraca.
- **Mercado negro** (contrabandista): explosivos, venenos, armas de
  assassino, coletes militares, kits de falsificação e hackeamento e os
  pergaminhos de jutsu de todo rank.

Os preços são os do manual em toda loja. "Vender também o equipamento do
manual", desligado, deixa só os itens forjados. Cada **item forjado** escolhe
em quais lojas aparece (na forja, "em quais lojas aparece"); sem nenhuma
marcada, aparece em todas. A loja completa mostra todos os forjados. Na ficha,
a loja mostra o nome do comerciante e só as abas que ele tem.

## Imagem na tela

Para mostrar alguma coisa na hora — um mapa rabiscado, um rosto, uma
referência —, o mestre **arrasta** uma imagem para qualquer lugar da tela de
jogo ou **cola** (Ctrl+V) um print ou um link de imagem. O chip **Imagem** da
barra do mestre abre o painel com a área de soltar, o campo de link e uma
legenda opcional (com uma imagem no ar, Enter na legenda troca a dela).

- A imagem aparece **na hora para todos** na tela de jogo, por cima de tudo.
- O jogador pode **esconder** só da própria tela; fica um aviso para ver de
  novo. Uma imagem nova sempre reaparece para todos.
- O mestre pode **minimizar** só para ele ou **fechar para todos**.
- **Nada fica salvo:** o arquivo vai reduzido (até ~750 KB) direto para a
  mesa e é apagado quando o mestre fecha. Não vai para a biblioteca.
- Colar texto dentro de um campo continua sendo texto: só um arquivo de imagem
  colado ali vira imagem na tela.
- Link de imagem precisa ser público (Drive: "qualquer pessoa com o link").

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

## Criar ficha com IA

Aba **Criar com IA** do mestre: pede-se a ficha em conversa ("Kunoichi da Vila da Pedra, chunin, especialista em armas") e o app a monta. Serve para ninja, civil e criatura do bestiário.

- **IA usada:** Google Gemini (plano gratuito do Google AI Studio). A chave é colada pelo mestre e fica **só no navegador dele** — não vai para a mesa, os jogadores não veem, e em outro aparelho é preciso colar de novo. O modelo indicado aparece primeiro na lista.
- **A IA não escreve números.** Ela escolhe dentro dos catálogos do jogo (clã, classe, nível, ordem dos atributos, afinidade, jutsus, equipamento inicial, família de criatura). PV, chakra, CA, PR e proficiência saem do mesmo motor da criação rápida, então a ficha é sempre jogável.
- **Duas perguntas:** primeiro o conceito (quem é, de onde vem, papel, parte narrativa); depois, com a lista dos jutsus que a ficha **pode** aprender (rank do nível, clã, afinidade) e as alternativas do equipamento da classe, a IA escolhe — priorizando os jutsus do clã (marcados CLÃ) e o foco pedido (combate, médico, suporte...).
- **Coerência com a origem:** país e vila guiam clã, elemento e estilo (Folha/Fogo, Pedra/Terra, Névoa/Água, Areia/Vento, Nuvem/Relâmpago).
- **Personagem que já existe:** a IA lista os jutsus dele na obra (Rasengan, Clones das Sombras, Técnica de Invocação...) e o app confere no catálogo. Contrato de invocação vai para as notas e puxa a Técnica de Invocação.
- **O que a regra barra** (rank acima do nível, Hijutsu de outro clã, elemento sem afinidade) aparece numa lista; o mestre marca para incluir mesmo assim, e a ficha anota "liberado pelo mestre".
- **Trocas automáticas:** clã, classe ou família inexistentes viram o mais próximo válido; afinidade extra limitada a uma além da do clã; jutsus acima do limite da classe saem; faltando jutsus, o motor completa pelo sorteio. Tudo listado em avisos.
- **Civil:** nível 1, arranjo mais fraco (12, 11, 10, 10, 9, 8), sem jutsus, sem afinidade e sem o equipamento da classe — mas com ficha completa, que dá para jogar.
- **Criatura:** vai para o bestiário pelo motor da criação rápida de criatura (família, espécie, rank, tipo), com nome e descrição da IA.
- **Bingo Book junto:** a IA recebe a lista de quem já existe na mesa (personagens, fichas de NPC, NPCs e criaturas) e preenche o perfil do Bingo Book: país (o da vila, quando há vila), vila, patente (só se for diferente da do nível: ANBU, Nukenin, Civil...), especialidade, notas de dossiê e relações. Relação só com quem existe; cada uma é gravada **nos dois perfis** ("irmão" num, "irmão mais velho" no outro), sem apagar o que o mestre já tinha escrito no perfil do outro. O gráfico continua calculado pela ficha. Dá para desmarcar "Configurar o Bingo Book junto" na prévia.
- **Invocações com nome (Gamabunta, Pakkun, Katsuyu...):** quando o personagem tem invocações próprias — na obra ou no pedido —, cada uma ganha ficha no bestiário pelo motor da criação rápida de criatura (tribo, espécie e rank; nome e descrição da IA), na pasta **Invocações › nome do personagem**, já **ligada a ele**: a ficha da criatura guarda quem a invoca, a ficha do personagem guarda a invocação e o contrato da tribo, e o Bingo Book ganha a relação "invocação" / "invocador" nos dois perfis. No máximo 4 por pedido; cada uma pode ser desmarcada na prévia.
- **Tribo nova (as doninhas do vento):** se o pedido traz um bicho que nenhuma tribo tem, a IA descreve a tribo — nome, temperamento, descrição, armas naturais, características com o rank em que cada uma chega e o tipo de jutsu — e escolhe a tribo do manual mais parecida como **base**. Os **números vêm da base** (atributos e tamanho por rank, dados de vida e de chakra, bônus de ataque, resistências) e o **Ataque Múltiplo** da base fica nos mesmos ranks; o resto é da tribo nova. Assim uma doninha Rank B bate como qualquer invocação Rank B. A prévia mostra "baseada no(a) X" e a tribo pode ser desmarcada. Gravada, a tribo vale para a **mesa inteira**: aparece no seletor de invocação dos jogadores ("Tribos da mesa"), no bestiário (com "apagar tribo") e na criação rápida de criatura. Tribo com o mesmo nome de uma que já existe na mesa não é criada de novo.
- **Rank da invocação:** pelo manual, só se invoca até o rank máximo de jutsu que o nível libera. Invocação acima disso fica ligada à ficha, mas **travada** ("ainda não consegue invocar") até o personagem subir de nível; o jogador vê o cadeado e não consegue pedir. O mestre pode pôr em campo mesmo assim.
- **Antes de salvar:** prévia com a narrativa, os avisos e os barrados; "Ajustar esta ficha" continua a conversa; "gerar de novo" pergunta outra vez. O mestre escolhe a pasta (NPCs para ninja e civil, bestiário para criatura) ou cria uma nova. Ficha de NPC nasce oculta.

## Preencher a descrição com IA (jogador)

No passo **Descrição** da criação de personagem, o botão **Preencher com IA** ajuda o jogador com os textos. Os campos continuam lá para escrever à mão, antes e depois.

- **Chave própria:** o jogador cola a chave dele do Google Gemini (grátis no Google AI Studio). Ela fica **só no navegador dele**: não vai para a mesa e ninguém mais vê.
- **O que a IA preenche:** título ou apelido, idade, aparência, personalidade, ideais, vínculos (as pessoas que o personagem conhece, uma por linha, e a relação com cada uma), defeitos e a história.
- **O que a IA não toca:** clã, classe, atributos, afinidade, jutsus, equipamento, nível e posto. Se a história citar uma técnica ou um rank, isso fica só como fato narrado.
- **Não inventa:** a IA só distribui o que está no texto colado. O que a história não diz fica em branco. A caixa "deixar a IA completar o que a história não diz" libera a IA para completar com algo coerente.
- **Manter o que já escreveu:** com a caixa "preencher só os campos vazios", o que o jogador escreveu à mão fica. Sem ela, o que a IA trouxe substitui, mas um campo que a IA devolveu vazio nunca apaga o que já havia. O botão **desfazer** volta os campos como estavam.
- **História:** não é campo da ficha. Ao criar o personagem, vira a nota fixada **"História"**, que só o dono e o mestre leem.
- **Idade:** aparece na descrição da ficha.

## Invocações com nome e contratos

Uma invocação com nome (Gamabunta, Pakkun, a doninha Kamatari) é uma criatura do bestiário **ligada a um personagem** — de jogador ou NPC.

- **Ligar e desligar:** no bestiário, toda criatura do tipo Invocação tem o seletor "invocada por". Trocar ali muda as três pontas juntas: a ficha da criatura, a lista de invocações de quem deixou de invocar e a de quem passou a invocar — que ganha também o **contrato** com a tribo dela. Apagar a criatura do bestiário a desliga antes. Editar a criatura atualiza o nome e o rank guardados na ficha do invocador.
- **Na aba Invocação da ficha:** as invocações com nome aparecem primeiro, como botões ("Gamakichi · Rank C"). Escolhida uma, entra em campo **a ficha dela do bestiário** (atributos, ataques, características, jutsus e tamanho), pelo custo de chakra do rank dela. "Outra da tribo" volta à invocação genérica, em que as tribos do contrato aparecem no topo ("Seus contratos") e as tribos criadas na mesa ganham grupo próprio.
- **Rank:** só se invoca até o rank máximo de jutsu do nível. Acima disso, o botão mostra o cadeado e o jogador não consegue pedir; o mestre pode pôr em campo mesmo assim.
- **Pedido do jogador:** passa pela fila de aprovação do mestre, como qualquer invocação.

---

## Caixa dos dados

A caixa que mostra a rolagem para a mesa inteira fica o tempo de ler: depois
que os dados param, o resultado fica **pelo menos 6 segundos**, mais um pouco
quando a frase é longa (até 14 s). Com o mouse em cima, ela **espera**; o
"fechar" tira na hora. Várias rolagens seguidas entram em fila, uma de cada vez.

Duas coisas faziam a caixa sumir ou nem aparecer:

- **Relógio do celular.** A caixa ignorava rolagens "velhas" comparando a hora
  gravada com o relógio de quem olha; um aparelho com o relógio uns segundos
  fora de hora tinha a rolagem tratada como velha, e ela não aparecia. Agora o
  que já estava no registro é decidido pela primeira leitura, não pelo relógio.
- **Ficha recarregando.** A cada mudança na mesa (turno do combate, jutsu
  resolvido), a ficha do jogador era desmontada e montada de novo — o resultado
  que estava aberto nela sumia. Não acontece mais.

## Condição "Contido"

Os jutsus chamam de **Contido** (e às vezes "fica Imobilizado") o que a lista
de condições do manual chama de **Restrito**: velocidade 0, ataques contra com
vantagem, os dele com desvantagem. O app agora lê "Contido" como **Restrito** e
põe a condição no alvo quando o golpe pega — antes a palavra passava batida e
nada era aplicado.

## Aviso de versão nova

Uma aba aberta desde antes de uma atualização continua rodando o app antigo —
com as regras antigas. Foi assim que um NPC de encontro caído ainda sumiu
sozinho depois da mudança: uma aba velha do mestre fazia a faxina de antes.

Agora cada aba confere, a cada minuto (e ao voltar para ela), se saiu versão
nova. Se saiu, aparece uma faixa embaixo: **"Saiu uma versão nova do app"**,
com o botão **Atualizar**. Ela não recarrega sozinha, para ninguém perder o que
estava escrevendo no meio da sessão.

**Trava no banco (encontro caído).** Mesmo depois de recarregar, o bicho a 0 PV
ainda sumia: uma tela com o app antigo, aberta em outro aparelho ou aba, continuava
apagando. Agora o próprio banco recusa apagar uma ficha de encontro caída, a menos
que ela traga a marca `tirar`. O app atual grava essa marca um instante antes de
apagar (no ✕ da peça, ao dispensar o encontro, ao remover pela aba NPCs ou ao apagar
a mesa). Uma versão antiga não grava a marca, então não consegue apagar.

## Efeitos dos jutsus no mapa

Quando um jutsu sai (lançado e liberado), aparece uma animação circular, em área,
embaixo da peça de quem lançou. Todo mundo que está com o mapa aberto vê. As
animações ficam em `public/efeitos/` (tiras de 9 quadros, 16 efeitos), e a escolha
do efeito fica em `src/lib/efeitosDosJutsus.ts`. A primeira regra que bater vale:

| Jutsu | Efeito |
| --- | --- |
| Estilo Água / Fogo / Vento / Terra / Relâmpago (Magnetismo → Terra; gelo no nome → Gelo) | o elemento. **Vento é só para os de vento** |
| Insetos no nome, ou clã Aburame | insetos |
| Veneno, ácido, enfermidade | fumaça roxa venenosa |
| Sono, sonho, penas, aves (e Genjutsu que faz dormir) | penas |
| Flores, pétalas, cerejeira | pétalas |
| Clone, substituição, invocação, transformação | fumaça branca |
| Fuga, invisibilidade, camuflagem, escuridão, sombras (clã Nara) | bomba de fumaça escura |
| Elemento no nome (Bola de Chamas Uchiha → Fogo, Grito Trovejante → Raio) | o elemento |
| Genjutsu (ilusão) | pétalas |
| Movimento: salto, cintilação, Hiraishin, catapulta, dança; clãs Inuzuka e Fūma | rastro de movimento |
| Selos, cura, sensores, barreiras, proteção (Fuinjutsu, Médico, Sensorial; clã Uzumaki) | pulso de chakra (anéis azuis) |
| Chakra moldado: Rasengan, palmas Hyūga, bisturi, agulhas | redemoinho de chakra azul |
| Golpe: Taijutsu, Bukijutsu, Akimichi, Uchiha fora do Sharingan, selos explosivos | impacto |
| Ninjutsu sem outro tema | redemoinho de chakra azul |
| Ataque com arma, sem jutsu | nenhum |

**Itens da mochila (explosivos):** quando alguém usa, o efeito aparece embaixo da
peça de quem usou: Bomba de Fumaça e Bomba de Pimenta → bomba de fumaça escura;
Selo de Gás Venenoso → fumaça roxa; Selos Explosivos e Selo de Rompimento →
impacto; Bomba de Fogo → fogo; Bomba de Gelo → gelo; Bomba de Choque → raio; Selo
de Luz → pulso. O registro desses efeitos fica em `efeitosNoMapa`, e o mestre faz
a limpeza depois de um minuto.

**Clones:** quando a peça de um clone ou de uma invocação entra no mapa, primeiro
aparece a fumaça, e a peça surge no meio dela.

**Tempo na tela:** cada efeito dura 1,3 segundo, uns 145 ms por quadro, para dar
para ver a sequência inteira. As 16 imagens começam a baixar assim que o mapa abre,
e o efeito só começa depois que a imagem dele chegou. Assim a animação não pisca
nem pula o começo num celular lento. A peça do clone fica escondida até a fumaça
dela começar. Se a imagem demorar mais de 4 segundos, o efeito toca assim mesmo.

O que já tinha acontecido antes de a tela abrir não toca de novo, e recarregar a
página também não repete nada. Quem deixa o aparelho com "reduzir movimento" ligado
não vê as animações, e o clone aparece direto.
