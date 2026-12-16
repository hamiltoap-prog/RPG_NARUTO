# Criaturas, bestiário e encontros

> Base de conhecimento do RPG de Naruto da mesa (app Mesa Ninja). Bichos, tribos de invocação, ranks de criatura e como o app cria e sorteia encontros.
> Gerado em 16/12/2026 a partir de: docs/regras-da-casa.md, src/data/faunaDaCasa.ts, src/data/progressaoDasTribos.ts.
> Em conflito entre arquivos, vale a ordem do arquivo 00 (decisão do mestre > regras da casa > manual).

# Regras da casa sobre criaturas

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

# Famílias de criatura (tribos e fauna da casa)

Ranks de criatura: D = Soldado, C = Protetor, B = Guardião, A = Nobre, S = Campeão. Cada rank soma as características dos ranks abaixo.

## Urso (tribo de invocação do manual)
Poderosos e orgulhosos, os ursos são temidos por avançarem na batalha de frente, sem hesitação. Eles aceitam apenas aqueles que possuem coragem no coração, tornando-se aliados leais e confiáveis.
- **Temperamento:** Bestial · **Dado de vida:** d12 · **Dado de chakra:** d6
- **Resistências:** Força, Constituição
- **Perícias e sentidos:** Visão no Escuro: 19 metros, Olfato Aguçado, Percepção, Sobrevivência, Atletismo
- **Jutsus que usa:** Liberação de Terra

**Armas naturais:**

Garras
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano cortante = Dado de Dano + Atributo de Força.
Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano cortante = Dado de Dano + Atributo de Força.

**Características:**

Agarrão do Kuma:
Você possui vantagem em testes de Agarrar contra qualquer criatura do seu tamanho ou menor.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Resistência Bestial:
O Urso possui vantagem em testes de resistência de Força e Constituição.
Selvageria Primal:
Todos os ataques com Armas Naturais ignoram resistências a dano.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 16 Des 10 Con 12 Int 8 Sab 12 Car 8 | — | 9m | Agarrão Kuma |
| C (Protetor) | 4 | G | For 17 Des 12 Con 16 Int 10 Sab 14 Car 8 | 2× rank D | 9m | Ataque Múltiplo |
| B (Guardião) | 6 | G | For 18 Des 13 Con 20 Int 10 Sab 14 Car 10 | 2× rank D, 1× rank C | 12m | Resistência Bestial |
| A (Nobre) | 8 | E | For 20 Des 13 Con 24 Int 12 Sab 16 Car 12 | 2× rank C, 1× rank B | 12m | — |
| S (Campeão) | 10 | GG | For 22 Des 14 Con 28 Int 14 Sab 18 Car 14 | 2× rank B, 1× rank A | 15m | Selvageria Primal |

## Javali (tribo de invocação do manual)
Brutos e um tanto desajeitados, os javalis são extremamente dedicados à tarefa que assumem. Eles servem aqueles que possuem foco intenso e determinação inabalável para alcançar um objetivo ou servir a um ideal.
- **Temperamento:** Bestial · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Constituição, Carisma
- **Perícias e sentidos:** Visão no Escuro: 18 metros, Olfato Aguçado, Percepção, Atletismo, Intimidação
- **Jutsus que usa:** Liberação de Terra

**Armas naturais:**

Presas
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Atropelar:
Se você se mover pelo menos 6 metros em linha reta em direção a um alvo e acertar um ataque com Presas no mesmo turno, a criatura deve ser bem-sucedida em um teste de resistência de Força ou ficará caída.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Implacável (Recarga após descanso curto ou longo):
Se você acertar dois ataques com armas naturais no mesmo turno, pode se engajar como parte da mesma ação, ganhando 9 metros adicionais de movimento e uma ação adicional que pode ser usada apenas para realizar um ataque com Presas.
Imparável:
Seu deslocamento nunca pode ser reduzido e você ignora terreno difícil.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 16 Des 8 Con 14 Int 8 Sab 10 Car 6 | — | 9m | Atropelar |
| C (Protetor) | 4 | G | For 18 Des 8 Con 16 Int 8 Sab 12 Car 6 | 2× rank D | 9m | — |
| B (Guardião) | 6 | G | For 20 Des 9 Con 20 Int 10 Sab 12 Car 8 | 2× rank D, 1× rank C | 9m | Ataque Múltiplo |
| A (Nobre) | 8 | G | For 22 Des 10 Con 20 Int 12 Sab 14 Car 10 | 2× rank C, 1× rank B | 9m | Implacável |
| S (Campeão) | 10 | G | For 24 Des 10 Con 22 Int 12 Sab 14 Car 12 | 2× rank B, 1× rank A | 9m | Imparável |

## Cachorro / Lobo (tribo de invocação do manual)
Cães e lobos são criaturas leais por natureza. Gentis e protetores com amigos e família, cães servem aqueles que os tratam com respeito e carinho, enquanto lobos seguem líderes poderosos e intimidadoras presenças.
- **Temperamento:** Leal · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Destreza, Inteligência
- **Perícias e sentidos:** Visão no Escuro: 9 metros, Olfato Aguçado, Audição Aguçada, Atletismo, Percepção, Intuição
- **Jutsus que usa:** Ninjutsu não-elemental, Genjutsu

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Uivo:
Como uma Ação, ao invés de atacar com Mordida, você pode uivar, concedendo a um aliado à sua escolha um bônus de 1d6 no próximo ataque ou teste de atributo que ele realizar.
Táticas de Matilha:
Você possui vantagem nas jogadas de ataque contra uma criatura se pelo menos um aliado seu estiver a até 2 metros do alvo e não estiver incapacitado.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Mestre da Matilha:
Aliados possuem vantagem em jogadas de ataque contra uma criatura se você estiver a até 2 metros dela e não estiver incapacitado.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 14 Des 12 Con 10 Int 6 Sab 14 Car 6 | — | 9m | Uivo |
| C (Protetor) | 4 | M | For 16 Des 14 Con 12 Int 6 Sab 14 Car 6 | 2× rank D | 9m | Táticas de Matilha |
| B (Guardião) | 6 | G | For 18 Des 16 Con 12 Int 10 Sab 14 Car 6 | 2× rank D, 1× rank C | 9m | Ataque Múltiplo |
| A (Nobre) | 8 | G | For 20 Des 18 Con 14 Int 10 Sab 16 Car 6 | 2× rank C, 1× rank B | 9m | — |
| S (Campeão) | 10 | E | For 22 Des 20 Con 14 Int 10 Sab 18 Car 6 | 2× rank B, 1× rank A | 9m | Mestre da Matilha |

## Lebre / Coelho (tribo de invocação do manual)
Usadas principalmente por sua velocidade e agilidade, lebres são excelentes mensageiras e batedoras, embora não sejam conhecidas por sua força em combate direto. Elas servem aqueles que preferem compartilhar conhecimento com quem precisa.
- **Temperamento:** Astuto · **Dado de vida:** d6 · **Dado de chakra:** d12
- **Resistências:** Destreza, Inteligência
- **Perícias e sentidos:** Olfato Aguçado, Audição Aguçada, Percepção, Acrobacia, Furtividade
- **Jutsus que usa:** Liberação de Vento

**Armas naturais:**

Garras
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano cortante = Dado de Dano + Atributo de Destreza.

**Características:**

Saltador:
Você pode saltar até o seu deslocamento total verticalmente, sem sofrer dano de queda ao aterrissar.
Ao atacar uma criatura após cair 6 metros ou mais, o dado de dano do ataque aumenta em um passo para cada 6 metros caídos
(d4 → d6 → d8 → d10).
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Ataque Múltiplo (2):
Você pode realizar até três ataques usando suas Armas Naturais.
Queda do Céu:
O primeiro ataque realizado após saltar mais de 9 metros no ar é feito com vantagem. Esse benefício só pode ser obtido uma vez por rodada.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | MN | For 8 Des 16 Con 10 Int 8 Sab 12 Car 6 | — | 12m | Saltador |
| C (Protetor) | 4 | P | For 8 Des 18 Con 10 Int 8 Sab 12 Car 6 | 2× rank D | 12m | Ataque Múltiplo |
| B (Guardião) | 6 | M | For 10 Des 20 Con 10 Int 10 Sab 14 Car 6 | 2× rank D, 1× rank C | 12m | — |
| A (Nobre) | 8 | G | For 10 Des 24 Con 12 Int 12 Sab 16 Car 8 | 2× rank C, 1× rank B | 18m | Ataque Múltiplo (2) |
| S (Campeão) | 10 | E | For 10 Des 26 Con 14 Int 12 Sab 18 Car 8 | 2× rank B, 1× rank A | 18m | Queda do Céu |

## Falcão / Aves predadoras (tribo de invocação do manual)
Falcões são predadores letais que confiam em sua visão aguçada, velocidade e agilidade para caçar. Eles servem aqueles que protegem seus aliados próximos e seguem o caminho do caçador disciplinado.
- **Temperamento:** Soberano · **Dado de vida:** d6 · **Dado de chakra:** d12
- **Resistências:** Destreza, Inteligência
- **Perícias e sentidos:** Visão no Escuro: 27 metros, Visão Aguçada, Percepção, Acrobacia, Intuição
- **Jutsus que usa:** Liberação de Vento

**Armas naturais:**

Garras (Talões)
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Destreza.

**Características:**

Acossar:
Quando você acerta uma criatura com um ataque de arma natural, ela sofre uma penalidade de 1d4 na próxima jogada de ataque que realizar.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Ataque Múltiplo (2):
Você pode realizar até três ataques usando suas Armas Naturais.
Predador:
Quando você ataca uma criatura que ainda não agiu no combate, está surpresa ou não consegue vê-lo, ela possui desvantagem em testes de resistência de Força e Destreza contra você.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 4 Des 16 Con 10 Int 6 Sab 14 Car 6 | — | 9m (Voo) | Acossar |
| C (Protetor) | 4 | P | For 4 Des 18 Con 10 Int 8 Sab 14 Car 6 | 2× rank D | 12m (Voo) | Ataque Múltiplo |
| B (Guardião) | 6 | M | For 8 Des 20 Con 10 Int 10 Sab 16 Car 6 | 2× rank D, 1× rank C | 18m (Voo) | Ataque Múltiplo (2) |
| A (Nobre) | 8 | G | For 8 Des 24 Con 10 Int 10 Sab 18 Car 8 | 2× rank C, 1× rank B | 18m (Voo) | — |
| S (Campeão) | 10 | E | For 12 Des 26 Con 10 Int 12 Sab 20 Car 8 | 2× rank B, 1× rank A | 27m (Voo) | Predador |

## Enxame de insetos (tribo de invocação do manual)
Esses insetos são soldados sem mente própria, seguindo ordens sem questionar, mesmo que isso coloque suas vidas em risco, desde que o invocador tenha conquistado tal lealdade.
- **Temperamento:** Incessante · **Dado de vida:** d6 · **Dado de chakra:** d12
- **Resistências:** Destreza, Carisma
- **Perícias e sentidos:** Visão às Cegas: 3 metros, Percepção, Acrobacia, Furtividade
- **Jutsus que usa:** Médico

**Armas naturais:**

Ferrões
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Destreza.

**Características:**

Enxame:
Você possui vantagem em testes de Agarrar contra qualquer criatura do seu tamanho ou menor.
Ferrão Venenoso:
Quando o ataque de Ferrão causa dano, o alvo deve realizar um teste de resistência de Constituição. Em caso de falha, fica envenenado.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Ataque Múltiplo (2):
Você pode realizar até três ataques usando suas Armas Naturais.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | MN | For 1 Des 14 Con 10 Int 6 Sab 6 Car 1 | — | 9m (Voo) | Enxame |
| C (Protetor) | 4 | MN | For 4 Des 16 Con 10 Int 6 Sab 6 Car 1 | 2× rank D | 12m (Voo) | Ferrão Venenoso |
| B (Guardião) | 6 | P | For 6 Des 18 Con 12 Int 8 Sab 8 Car 1 | 2× rank D, 1× rank C | 18m (Voo) | — |
| A (Nobre) | 8 | M | For 8 Des 20 Con 12 Int 8 Sab 8 Car 1 | 2× rank C, 1× rank B | 18m (Voo) | Ataque Múltiplo |
| S (Campeão) | 10 | G | For 10 Des 24 Con 14 Int 10 Sab 10 Car 1 | 2× rank B, 1× rank A | 27m (Voo) | Ataque Múltiplo (2) |

## Lagarto (tribo de invocação do manual)
Lagartos são guerreiros pacientes e versáteis. Podem ser bípedes ou quadrúpedes, adequando-se a diversas funções. Muitas vezes comparados a dragões, algo que desprezam profundamente, eles amam vencer e só servem aqueles que não desprezam os fracos.
- **Temperamento:** Astuto · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Sabedoria, Carisma
- **Perícias e sentidos:** Sentido Sísmico: 9 metros, Olfato Aguçado, Atletismo, Acrobacia, Furtividade
- **Jutsus que usa:** Ninjutsu não-elemental, Bukijutsu

**Armas naturais:**

Cauda
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = 1d6 + Atributo de Destreza.

**Características:**

Proficiência em Armas Simples:
Você possui proficiência com armas simples e, ao ser invocado, carrega uma arma corpo a corpo simples à sua escolha.
Ataque Múltiplo:
Você pode realizar até dois ataques usando Armas Naturais ou Arma Invocada.
Proficiência em Armas Marciais:
Você possui proficiência com armas marciais e, ao ser invocado, carrega uma arma corpo a corpo marcial à sua escolha.
Ataque Múltiplo (2):
Você pode realizar até três ataques usando Armas Naturais ou Arma Invocada.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 8 Des 16 Con 12 Int 6 Sab 10 Car 6 | — | 9m | Proficiência em Armas Simples |
| C (Protetor) | 4 | M | For 14 Des 18 Con 12 Int 6 Sab 10 Car 6 | 2× rank D | 12m | Ataque Múltiplo |
| B (Guardião) | 6 | M | For 16 Des 20 Con 12 Int 8 Sab 10 Car 8 | 2× rank D, 1× rank C | 12m | Proficiência em Armas Marciais |
| A (Nobre) | 8 | G | For 18 Des 20 Con 14 Int 10 Sab 10 Car 8 | 2× rank C, 1× rank B | 15m | Ataque Múltiplo (2) |
| S (Campeão) | 10 | E | For 20 Des 24 Con 16 Int 10 Sab 10 Car 8 | 2× rank B, 1× rank A | 15m | — |

## Macaco / Primata (tribo de invocação do manual)
Brincalhões, inteligentes e tímidos, macacos conseguem usar praticamente qualquer arma ou ferramenta que um humano usaria. Apesar disso, são extremamente perigosos quando provocados. Servem apenas aqueles com mentes criativas e espírito leve.
- **Temperamento:** Leal · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Força, Destreza
- **Perícias e sentidos:** Atletismo, Acrobacia, Percepção
- **Jutsus que usa:** Taijutsu, Bukijutsu

**Armas naturais:**

Garras
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano cortante = Dado de Dano + Atributo de Força.

**Características:**

Proficiência com Todas as Armas Corpo a Corpo:
Você possui proficiência com todas as armas corpo a corpo e, ao ser invocado, carrega uma arma corpo a corpo à sua escolha.
Transformação:
Você se transforma na arma que estiver carregando para que seu invocador a utilize.
O invocador possui proficiência com você nessa forma e recebe +1 na CA, jogadas de ataque e dano enquanto estiver empunhando você com as duas mãos.
Ataque Múltiplo:
Você pode realizar até dois ataques usando Armas Naturais ou Corpo a Corpo.
Transformação Perfeita:
Você pode se transformar em qualquer arma corpo a corpo.
O invocador recebe +2 na CA, jogadas de ataque e dano enquanto estiver empunhando você.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 14 Des 16 Con 14 Int 10 Sab 10 Car 8 | — | 9m | Proficiência em Todas as Armas |
| C (Protetor) | 4 | M | For 16 Des 18 Con 14 Int 10 Sab 12 Car 8 | 2× rank D | 12m | Transformação |
| B (Guardião) | 6 | M | For 18 Des 20 Con 14 Int 12 Sab 12 Car 8 | 2× rank D, 1× rank C | 12m | Ataque Múltiplo |
| A (Nobre) | 8 | M | For 20 Des 20 Con 14 Int 14 Sab 14 Car 8 | 2× rank C, 1× rank B | 15m | — |
| S (Campeão) | 10 | M | For 24 Des 24 Con 16 Int 14 Sab 14 Car 8 | 2× rank B, 1× rank A | 15m | Transformação Perfeita |

## Boi / Carneiro (tribo de invocação do manual)
A característica mais marcante de um boi ou carneiro é sua força e resistência excepcionais. Criaturas capazes de avançar por horas sem cansar, são lentas para se enfurecer, mas devastadoras quando o fazem. Apenas os verdadeiramente resistentes são aceitos.
- **Temperamento:** Leal · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Força, Constituição
- **Perícias e sentidos:** Visão no Escuro: 9 metros, Atletismo, Sobrevivência, Intimidação
- **Jutsus que usa:** Liberação de Terra

**Armas naturais:**

Chifres
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Atropelar:
Se você se mover 6 metros ou mais antes de realizar um ataque com Chifres, o alvo deve ser bem-sucedido em um teste de resistência de Força ou ficará caído.
Empalar:
Se você se mover 9 metros ou mais antes de realizar um ataque com Chifres, o alvo deve ser bem-sucedido em um teste de resistência de Constituição ou ficará empalado, sofrendo 6d6 de dano perfurante adicional.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Debandada:
Como uma ação, ao se mover 13 metros, você pode atravessar o espaço de criaturas Grandes ou menores, empurrando-as para o lado.
Criaturas atravessadas devem fazer um teste de resistência de Destreza, sofrendo 10d6 de dano contundente e ficando caídas em caso de falha.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 18 Des 8 Con 16 Int 6 Sab 8 Car 10 | — | 12m | Atropelar |
| C (Protetor) | 4 | M | For 20 Des 10 Con 18 Int 6 Sab 8 Car 10 | 2× rank D | 15m | Empalar |
| B (Guardião) | 6 | M | For 22 Des 10 Con 20 Int 8 Sab 8 Car 12 | 2× rank D, 1× rank C | 18m | Ataque Múltiplo |
| A (Nobre) | 8 | G | For 24 Des 12 Con 20 Int 10 Sab 10 Car 12 | 2× rank C, 1× rank B | 18m | — |
| S (Campeão) | 10 | E | For 28 Des 14 Con 22 Int 10 Sab 10 Car 12 | 2× rank B, 1× rank A | 22m | Debandada |

## Rato (tribo de invocação do manual)
Ratos vivem à margem da sociedade humana, criando ninhos em nossas casas e se alimentando do que deixamos para trás. Sua maior virtude é a furtividade, muitas vezes percebidos apenas pelos rastros que deixam. Servem apenas mestres silenciosos e cautelosos.
- **Temperamento:** Astuto · **Dado de vida:** d6 · **Dado de chakra:** d12
- **Resistências:** Destreza, Inteligência
- **Perícias e sentidos:** Visão no Escuro: 9 metros, Olfato Aguçado, Acrobacia, Furtividade, Prestidigitação
- **Jutsus que usa:** Médico

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Destreza.

**Características:**

Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Venenoso:
Ao acertar uma criatura com Mordida, o alvo deve ser bem-sucedido em um teste de resistência de Constituição ou ficará envenenado.
Veneno Extremo:
Seu dano de veneno ignora resistências. Ao causar dano de veneno, considere dois dados como valor máximo.
Espalhador de Pragas:
Criaturas envenenadas por você emitem uma aura venenosa de 2 metros. Outras criaturas nessa área devem fazer um teste de resistência de Constituição ou ficar envenenadas.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 8 Des 12 Con 10 Int 6 Sab 12 Car 6 | — | 13m | Ataque Múltiplo |
| C (Protetor) | 4 | M | For 10 Des 16 Con 12 Int 6 Sab 12 Car 6 | 2× rank D | 13m | Venenoso |
| B (Guardião) | 6 | M | For 10 Des 20 Con 14 Int 8 Sab 12 Car 6 | 2× rank D, 1× rank C | 18m | — |
| A (Nobre) | 8 | G | For 12 Des 20 Con 14 Int 10 Sab 12 Car 6 | 2× rank C, 1× rank B | 18m | Veneno Extremo |
| S (Campeão) | 10 | E | For 14 Des 22 Con 16 Int 10 Sab 12 Car 6 | 2× rank B, 1× rank A | 22m | Espalhador de Pragas |

## Tubarão (tribo de invocação do manual)
Poucos predadores aquáticos são tão perigosos quanto o tubarão. Mesmo limitado aos mares, ele sempre foi uma criatura que inspira medo e admiração. O tubarão não aceita mestres complacentes ou covardes, ele exige brutalidade e determinação.
- **Temperamento:** Bestial · **Dado de vida:** d12 · **Dado de chakra:** d6
- **Resistências:** Destreza, Inteligência
- **Perícias e sentidos:** Visão às Cegas: 9 metros, Olfato Aguçado, Respiração Aquática, Atletismo, Furtividade, Percepção
- **Jutsus que usa:** Liberação de Água

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Investida:
Como uma ação, o Tubarão pode se mover em disparada a até o dobro de seu deslocamento.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Frenesi Sangrento:
O Tubarão possui vantagem em jogadas de ataque corpo a corpo contra criaturas que não estejam com seus pontos de vida máximos enquanto estiver nadando.
Ápice:
O Tubarão realiza um acerto crítico com sua Mordida com resultados 17, 18, 19 ou 20.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 18 Des 12 Con 14 Int 6 Sab 10 Car 6 | — | 12m (Nado) | Investida |
| C (Protetor) | 4 | M | For 20 Des 12 Con 16 Int 8 Sab 10 Car 6 | 2× rank D | 12m (Nado) | Ataque Múltiplo |
| B (Guardião) | 6 | M | For 22 Des 12 Con 18 Int 8 Sab 12 Car 6 | 2× rank D, 1× rank C | 15m (Nado) | Frenesi Sangrento |
| A (Nobre) | 8 | G | For 24 Des 12 Con 18 Int 10 Sab 12 Car 6 | 2× rank C, 1× rank B | 15m (Nado) | — |
| S (Campeão) | 10 | E | For 26 Des 12 Con 20 Int 10 Sab 12 Car 6 | 2× rank B, 1× rank A | 18m (Nado) | Ápice |

## Lesma (tribo de invocação do manual)
Frequentemente subestimada por sua aparência e falta de defesas evidentes, a lesma é uma criatura gentil e sábia. De coração compassivo, ela se recusa a servir mestres que contrariem seus princípios. Além disso, essas criaturas atingem tamanhos surpreendentemente grandes.
- **Temperamento:** Leal · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Sabedoria, Inteligência
- **Perícias e sentidos:** Sentido Sísmico: 6 metros, Respiração Aquática, Furtividade, Medicina, História
- **Jutsus que usa:** Médico

**Armas naturais:**

Jato Ácido
Ataque à Distância com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante e de veneno = Dado de Dano + Atributo de Constituição.

**Características:**

Corpo Viscoso:
A Lesma é imune às condições Agarrado e Contido.
Resistência:
A Lesma possui resistência a dano cortante e perfurante.
Imune:
A Lesma é imune a dano de Frio e Veneno.
Difícil de Matar:
Quando sofrer dano, a Lesma pode usar sua reação para explodir em 8 Lesmas de Rank-C.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 8 Des 6 Con 8 Int 16 Sab 10 Car 10 | — | 12m | Corpo Viscoso |
| C (Protetor) | 4 | M | For 10 Des 6 Con 12 Int 18 Sab 12 Car 12 | 2× rank D | 12m | Resistência |
| B (Guardião) | 6 | G | For 14 Des 6 Con 14 Int 20 Sab 14 Car 12 | 2× rank D, 1× rank C | 15m | — |
| A (Nobre) | 8 | E | For 18 Des 8 Con 16 Int 24 Sab 14 Car 14 | 2× rank C, 1× rank B | 15m | Imune |
| S (Campeão) | 10 | GG | For 22 Des 8 Con 18 Int 26 Sab 16 Car 14 | 2× rank B, 1× rank A | 18m | Difícil de Matar |

## Cobra (tribo de invocação do manual)
Poucas criaturas terrestres são tão perigosas, astutas e poderosas quanto a cobra. Ligada a histórias que antecedem o próprio tempo, sua maior arma é a combinação de corpo poderoso e presas letais.
- **Temperamento:** Soberano · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Destreza, Carisma
- **Perícias e sentidos:** Visão no Escuro: 19 metros, Olfato Aguçado, Atletismo, Furtividade, Percepção
- **Jutsus que usa:** Liberação de Vento, Liberação de Fogo

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Constrição:
Ao acertar um ataque de Mordida, o alvo deve ser bem-sucedido em um teste de resistência de Força ou ficará contido.
Como uma ação, você pode esmagar um alvo contido, causando 5d6 de dano contundente.
Venenosa:
Ao acertar com Mordida, o alvo deve realizar um teste de resistência de Constituição. Em caso de falha, ficará Envenenado. O alvo pode repetir o teste ao final de cada turno.
Predador:
Criaturas que ainda não agiram, estejam surpresas ou não consigam ver você têm desvantagem em testes de resistência de Força e Destreza contra você.
Ápice:
A Cobra realiza acerto crítico com Mordida com resultados 17, 18, 19 ou 20.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 14 Des 14 Con 12 Int 6 Sab 10 Car 6 | — | 9m | Constrição |
| C (Protetor) | 4 | M | For 18 Des 14 Con 14 Int 8 Sab 10 Car 6 | 2× rank D | 12m | Venenosa |
| B (Guardião) | 6 | G | For 20 Des 16 Con 16 Int 10 Sab 12 Car 8 | 2× rank D, 1× rank C | 15m | Predador |
| A (Nobre) | 8 | E | For 22 Des 16 Con 18 Int 12 Sab 12 Car 8 | 2× rank C, 1× rank B | 15m | — |
| S (Campeão) | 10 | GG | For 24 Des 16 Con 20 Int 12 Sab 14 Car 10 | 2× rank B, 1× rank A | 18m | Ápice |

## Aranha (tribo de invocação do manual)
Poucas criaturas inspiram tanto medo quanto a aranha. Seu verdadeiro terror não está apenas na aparência, mas em seus venenos potentes e teias capazes de imobilizar até os mais fortes. Elas servem mestres que enxergam poder além da aparência.
- **Temperamento:** Incessante · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Destreza, Carisma
- **Perícias e sentidos:** Visão no Escuro: 19 metros, Visão Aguçada, Acrobacia, Furtividade, Intimidação
- **Jutsus que usa:** que causam veneno

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força
Dano adicional: 1d6 de veneno (teste de Constituição para evitar o dano extra).
Teia
Ataque à Distância com Arma Natural: alcance 9 metros, um alvo.
O alvo fica contido. Como ação, pode fazer um teste de Força para se libertar.
A teia pode ser destruída (CA 10, 5 PV; vulnerável a fogo; imune a dano contundente, veneno e psíquico).

**Características:**

Escalada de Aranha:
A Aranha pode escalar qualquer superfície e ignora terreno difícil.
Venenosa:
Ao acertar Mordida, o alvo deve fazer um teste de resistência de Constituição ou ficará Envenenado.
Tecelã:
Alvos atingidos pela Teia ficam paralisados em vez de contidos.
Veneno Extremo:
O dano de veneno da Aranha é triplicado e causa acerto crítico se o alvo falhar no teste de Constituição.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 8 Des 8 Con 10 Int 16 Sab 12 Car 6 | — | 9m | Escalada de Aranha |
| C (Protetor) | 4 | M | For 10 Des 8 Con 10 Int 18 Sab 14 Car 8 | 2× rank D | 9m | Venenosa |
| B (Guardião) | 6 | M | For 14 Des 10 Con 12 Int 20 Sab 16 Car 8 | 2× rank D, 1× rank C | 12m | Tecelã |
| A (Nobre) | 8 | G | For 18 Des 10 Con 14 Int 22 Sab 16 Car 10 | 2× rank C, 1× rank B | 12m | — |
| S (Campeão) | 10 | E | For 22 Des 10 Con 16 Int 24 Sab 16 Car 12 | 2× rank B, 1× rank A | 12m | Veneno Extremo |

## Tigre / Leão (tribo de invocação do manual)
Criaturas tão temidas quanto respeitadas, tigres e leões são caçadores supremos. Orgulhosos e implacáveis, desprezam fraqueza e covardia, servindo apenas mestres de força verdadeira.
- **Temperamento:** Bestial · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Força, Sabedoria
- **Perícias e sentidos:** Visão no Escuro: 9 metros, Olfato Aguçado, Visão Aguçada, Atletismo, Furtividade, Percepção
- **Jutsus que usa:** Liberação de Fogo

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.
Garras
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano cortante = Dado de Dano + Atributo de Força.

**Características:**

Tática de Caça:
Você possui vantagem em ataques se o invocador estiver próximo ao alvo.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Predador:
Criaturas que ainda não agiram, estejam surpresas ou não consigam ver você têm desvantagem em testes de resistência de Força e Destreza contra você.
Ápice:
Acertos críticos com Mordida ocorrem com 17, 18, 19 ou 20.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 14 Des 12 Con 10 Int 8 Sab 10 Car 8 | — | 12m | Tática de Caça |
| C (Protetor) | 4 | M | For 16 Des 12 Con 14 Int 10 Sab 12 Car 8 | 2× rank D | 12m | Ataque Múltiplo |
| B (Guardião) | 6 | M | For 18 Des 14 Con 16 Int 10 Sab 12 Car 8 | 2× rank D, 1× rank C | 15m | — |
| A (Nobre) | 8 | G | For 20 Des 16 Con 18 Int 12 Sab 12 Car 10 | 2× rank C, 1× rank B | 15m | Predador |
| S (Campeão) | 10 | E | For 22 Des 16 Con 20 Int 14 Sab 14 Car 12 | 2× rank B, 1× rank A | 18m | Ápice |

## Sapo (tribo de invocação do manual)
Apesar da aparência, o sapo é extremamente inteligente e respeita conhecimento acima de tudo. Paciente e astuto, recusa-se a servir mestres sem força de vontade.
- **Temperamento:** Astuto · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Constituição, Inteligência
- **Perícias e sentidos:** Anfíbio, Visão Aguçada, Atletismo, Acrobacia, História
- **Jutsus que usa:** Liberação de Água

**Armas naturais:**

Língua
Ataque Corpo a Corpo com Arma Natural: alcance 5 metros, um alvo.
O alvo deve passar em um teste de resistência de Força ou ficará agarrado e contido.

**Características:**

Proficiência em Armas:
Você possui proficiência com armas e invoca uma Armas Marciais de Combate Corpo a Corpo.
Ataque Múltiplo:
Você pode realizar até dois ataques usando Armas Naturais ou Arma Empunhada.
Engolir:
Você pode engolir uma criatura agarrada pela Língua. O alvo fica cego e contido, sofre 5d8 de dano de veneno no início de cada turno seu e possui cobertura total.
Ataque Múltiplo (2):
Você pode realizar até três ataques usando Armas Naturais ou Corpo a Corpo.
##

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 10 Des 18 Con 10 Int 8 Sab 12 Car 8 | — | 12m | Proficiência em Armas |
| C (Protetor) | 4 | M | For 14 Des 20 Con 14 Int 10 Sab 14 Car 8 | 2× rank D | 12m | Ataque Múltiplo |
| B (Guardião) | 6 | G | For 20 Des 20 Con 16 Int 10 Sab 16 Car 8 | 2× rank D, 1× rank C | 15m | Engolir |
| A (Nobre) | 8 | E | For 24 Des 22 Con 16 Int 12 Sab 18 Car 10 | 2× rank C, 1× rank B | 15m | — |
| S (Campeão) | 10 | GG | For 24 Des 24 Con 18 Int 12 Sab 18 Car 10 | 2× rank B, 1× rank A | 18m | Ataque Múltiplo (2) |

## Tartaruga (tribo de invocação do manual)
Frequentemente subestimadas, as tartarugas carecem de agilidade, mas compensam com resistência, sabedoria e cautela. Elas não servem mestres imprudentes.
- **Temperamento:** Leal · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Constituição, Força
- **Perícias e sentidos:** Anfíbio, Visão Aguçada, Atletismo, Sobrevivência, Percepção
- **Jutsus que usa:** Liberação de Água, Liberação de Terra

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Casco:
Como reação, a Tartaruga pode se retrair no casco, recebendo +5 na CA até o início do próximo turno. Durante esse tempo, fica cega e com deslocamento 0.
Resistente:
Você realiza testes de resistência de Constituição com vantagem.
Impenetrável:
A Tartaruga possui resistência a dano contundente, cortante e perfurante.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 12 Des 6 Con 16 Int 8 Sab 10 Car 10 | — | 12m | Casco |
| C (Protetor) | 4 | M | For 14 Des 8 Con 18 Int 10 Sab 12 Car 10 | 2× rank D | 12m | Resistente |
| B (Guardião) | 6 | G | For 18 Des 10 Con 20 Int 10 Sab 14 Car 10 | 2× rank D, 1× rank C | 15m | — |
| A (Nobre) | 8 | E | For 20 Des 10 Con 22 Int 12 Sab 14 Car 12 | 2× rank C, 1× rank B | 15m | Impenetrável |
| S (Campeão) | 10 | GG | For 20 Des 12 Con 24 Int 12 Sab 16 Car 12 | 2× rank B, 1× rank A | 18m | Ataque Múltiplo |

## Cervo (fauna da casa)
Ariscos e atentos, os cervos vivem em manadas nas florestas e campos. Fogem ao primeiro sinal de perigo, mas um macho acuado na época do cio investe com os chifres sem medo de ninguém.
- **Temperamento:** Leal · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Destreza, Sabedoria
- **Perícias e sentidos:** Olfato Aguçado, Audição Aguçada, Percepção, Atletismo
- **Jutsus que usa:** Ninjutsu não-elemental, Genjutsu

**Armas naturais:**

Chifres
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.
Coice
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano contundente = Dado de Dano + Atributo de Força.

**Características:**

Fuga Veloz:
Você pode usar a ação Disparada como ação bônus.
Investida com Chifres:
Se você se mover pelo menos 6 metros em linha reta e acertar um ataque com Chifres no mesmo turno, o alvo deve ser bem-sucedido em um teste de resistência de Força ou ficará caído.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Senhor da Floresta:
Aliados a até 9 metros de você possuem vantagem em testes de Percepção e não podem ser surpreendidos.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 14 Des 16 Con 12 Int 6 Sab 14 Car 8 | — | 15m | Fuga Veloz |
| C (Protetor) | 4 | M | For 15 Des 17 Con 13 Int 6 Sab 14 Car 8 | 2× rank D | 15m | Investida com Chifres |
| B (Guardião) | 6 | G | For 17 Des 18 Con 14 Int 8 Sab 16 Car 10 | 2× rank D, 1× rank C | 18m | Ataque Múltiplo |
| A (Nobre) | 8 | G | For 19 Des 20 Con 16 Int 8 Sab 16 Car 10 | 2× rank C, 1× rank B | 18m | — |
| S (Campeão) | 10 | E | For 21 Des 22 Con 18 Int 10 Sab 18 Car 12 | 2× rank B, 1× rank A | 22m | Senhor da Floresta |

## Escorpião (fauna da casa)
Caçadores do deserto, escondidos sob a areia durante o dia. Prendem a presa com as pinças e terminam o serviço com o ferrão — e os maiores carregam veneno bastante para derrubar um shinobi experiente.
- **Temperamento:** Incessante · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Destreza, Constituição
- **Perícias e sentidos:** Visão às Cegas: 3 metros, Sentido Sísmico: 9 metros, Furtividade, Percepção
- **Jutsus que usa:** que causam veneno

**Armas naturais:**

Pinças
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano contundente = Dado de Dano + Atributo de Força.
Ferrão
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Destreza.

**Características:**

Pinça:
Ao acertar com Pinças uma criatura do seu tamanho ou menor, ela fica agarrada.
Ferrão Venenoso:
Quando o Ferrão causa dano, o alvo deve realizar um teste de resistência de Constituição. Em caso de falha, fica envenenado.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Carapaça:
Você possui resistência a dano cortante.
Veneno Paralisante:
Se o alvo falhar no teste do Ferrão Venenoso por 5 ou mais, fica paralisado até o fim do seu próximo turno.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 10 Des 14 Con 12 Int 4 Sab 10 Car 4 | — | 9m | Pinça |
| C (Protetor) | 4 | M | For 12 Des 15 Con 14 Int 4 Sab 10 Car 4 | 2× rank D | 9m | Ferrão Venenoso |
| B (Guardião) | 6 | M | For 14 Des 16 Con 16 Int 6 Sab 12 Car 4 | 2× rank D, 1× rank C | 12m | Ataque Múltiplo |
| A (Nobre) | 8 | G | For 16 Des 17 Con 18 Int 6 Sab 12 Car 6 | 2× rank C, 1× rank B | 12m | Carapaça |
| S (Campeão) | 10 | E | For 20 Des 18 Con 20 Int 6 Sab 14 Car 6 | 2× rank B, 1× rank A | 15m | Veneno Paralisante |

## Camelo (fauna da casa)
Teimosos e incansáveis, os camelos atravessam o deserto dias a fio sem água. Raramente atacam, mas um camelo assustado morde, cospe e dá coices que derrubam um homem.
- **Temperamento:** Leal · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Constituição, Sabedoria
- **Perícias e sentidos:** Sobrevivência, Atletismo, Percepção
- **Jutsus que usa:** Liberação de Terra, Liberação de Vento

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.
Coice
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano contundente = Dado de Dano + Atributo de Força.

**Características:**

Resistente ao Deserto:
Você ignora a exaustão por calor e sede e possui vantagem em testes de Constituição contra o calor.
Cuspe:
Como ação bônus, cospe numa criatura a até 3 metros: ela deve ser bem-sucedida em um teste de resistência de Destreza ou ficará cega até o fim do seu próximo turno.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Coice Poderoso:
Ao acertar um Coice, o alvo é empurrado 3 metros e deve ser bem-sucedido em um teste de resistência de Força ou ficará caído.
Andarilho das Dunas:
Você ignora terreno difícil de areia e neve, e aliados montados em você também.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 16 Des 10 Con 16 Int 4 Sab 12 Car 6 | — | 12m | Resistente ao Deserto |
| C (Protetor) | 4 | G | For 17 Des 10 Con 17 Int 4 Sab 12 Car 6 | 2× rank D | 12m | Cuspe |
| B (Guardião) | 6 | G | For 18 Des 11 Con 18 Int 6 Sab 13 Car 6 | 2× rank D, 1× rank C | 12m | Ataque Múltiplo |
| A (Nobre) | 8 | G | For 20 Des 12 Con 20 Int 6 Sab 14 Car 8 | 2× rank C, 1× rank B | 15m | Coice Poderoso |
| S (Campeão) | 10 | E | For 22 Des 12 Con 22 Int 8 Sab 14 Car 8 | 2× rank B, 1× rank A | 15m | Andarilho das Dunas |

## Crocodilo (fauna da casa)
Imóveis como troncos à beira d’água, os crocodilos esperam a presa chegar perto demais. A mordida não solta, e o giro da morte arrasta qualquer um para o fundo.
- **Temperamento:** Bestial · **Dado de vida:** d12 · **Dado de chakra:** d6
- **Resistências:** Força, Constituição
- **Perícias e sentidos:** Prender a Respiração: 30 minutos, Furtividade, Percepção, Atletismo
- **Jutsus que usa:** Liberação de Água

**Armas naturais:**

Mordida
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.
Cauda
Ataque Corpo a Corpo com Arma Natural: alcance 3 metros, um alvo.
Dano contundente = Dado de Dano + Atributo de Força.

**Características:**

Emboscada da Margem:
O primeiro ataque que você faz saindo de dentro d’água é feito com vantagem.
Mandíbula de Ferro:
Ao acertar com Mordida uma criatura do seu tamanho ou menor, ela fica agarrada. Enquanto agarra, você só pode morder esse alvo.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Giro da Morte:
Como uma ação, a criatura que você agarra sofre o dano da Mordida em dobro e fica caída.
Ápice:
O Crocodilo realiza acerto crítico com Mordida com resultados 17, 18, 19 ou 20.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | M | For 15 Des 10 Con 13 Int 4 Sab 10 Car 5 | — | 9m (Nado 12m) | Emboscada da Margem |
| C (Protetor) | 4 | G | For 17 Des 10 Con 15 Int 4 Sab 10 Car 5 | 2× rank D | 9m (Nado 12m) | Mandíbula de Ferro |
| B (Guardião) | 6 | G | For 19 Des 10 Con 17 Int 6 Sab 12 Car 6 | 2× rank D, 1× rank C | 9m (Nado 15m) | Ataque Múltiplo |
| A (Nobre) | 8 | E | For 22 Des 11 Con 19 Int 6 Sab 12 Car 6 | 2× rank C, 1× rank B | 12m (Nado 15m) | Giro da Morte |
| S (Campeão) | 10 | GG | For 25 Des 12 Con 22 Int 8 Sab 14 Car 8 | 2× rank B, 1× rank A | 12m (Nado 18m) | Ápice |

## Caranguejo (fauna da casa)
Nas costas e nos mangues vivem caranguejos do tamanho de um cão — e, dizem os pescadores, alguns do tamanho de um barco. A carapaça para lâminas e as pinças partem ossos.
- **Temperamento:** Astuto · **Dado de vida:** d10 · **Dado de chakra:** d8
- **Resistências:** Força, Constituição
- **Perícias e sentidos:** Visão às Cegas: 9 metros, Respiração Aquática, Furtividade, Atletismo
- **Jutsus que usa:** Liberação de Água

**Armas naturais:**

Pinças
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano contundente = Dado de Dano + Atributo de Força.

**Características:**

Carapaça:
Você possui resistência a dano cortante.
Pinça:
Ao acertar com Pinças uma criatura do seu tamanho ou menor, ela fica agarrada. Você pode agarrar até duas criaturas.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Corte Duplo:
Se os dois ataques de Pinças acertarem o mesmo alvo no turno, ele sofre 2d6 de dano cortante adicional.
Fortaleza:
Você recebe +2 na CA e resistência a dano perfurante.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 12 Des 10 Con 14 Int 2 Sab 10 Car 3 | — | 9m (Nado 9m) | Carapaça |
| C (Protetor) | 4 | M | For 14 Des 11 Con 16 Int 2 Sab 10 Car 3 | 2× rank D | 9m (Nado 9m) | Pinça |
| B (Guardião) | 6 | G | For 16 Des 11 Con 18 Int 4 Sab 12 Car 4 | 2× rank D, 1× rank C | 12m (Nado 9m) | Ataque Múltiplo |
| A (Nobre) | 8 | E | For 19 Des 12 Con 20 Int 4 Sab 12 Car 4 | 2× rank C, 1× rank B | 12m (Nado 12m) | Corte Duplo |
| S (Campeão) | 10 | GG | For 22 Des 12 Con 22 Int 6 Sab 14 Car 6 | 2× rank B, 1× rank A | 15m (Nado 12m) | Fortaleza |

## Polvo (fauna da casa)
Inteligente e esquivo, o polvo muda de cor para sumir no fundo do mar e solta tinta quando é encontrado. Os gigantes das águas profundas afundam barcos inteiros com os tentáculos.
- **Temperamento:** Astuto · **Dado de vida:** d8 · **Dado de chakra:** d10
- **Resistências:** Destreza, Inteligência
- **Perícias e sentidos:** Visão no Escuro: 18 metros, Respiração Aquática, Furtividade, Percepção, Prestidigitação
- **Jutsus que usa:** Liberação de Água, Genjutsu

**Armas naturais:**

Tentáculos
Ataque Corpo a Corpo com Arma Natural: alcance 3 metros, um alvo.
Dano contundente = Dado de Dano + Atributo de Força.
Bico
Ataque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.
Dano perfurante = Dado de Dano + Atributo de Força.

**Características:**

Nuvem de Tinta (Recarga após descanso curto ou longo):
Como ação bônus, solta uma nuvem de tinta de 3 metros de raio à sua volta debaixo d’água. A área fica escura até o fim do seu próximo turno.
Tentáculos:
Ao acertar com Tentáculos uma criatura do seu tamanho ou menor, ela fica agarrada. Você pode agarrar até duas criaturas.
Camuflagem:
Você possui vantagem em testes de Furtividade e pode se esconder mesmo levemente encoberto.
Ataque Múltiplo:
Você pode realizar até dois ataques usando suas Armas Naturais.
Constrição:
Como uma ação, cada criatura que você agarra sofre 4d6 de dano contundente.

| Rank | Nível | Tamanho | Atributos | Jutsus | Deslocamento | Libera |
|---|---|---|---|---|---|---|
| D (Soldado) | 2 | P | For 10 Des 16 Con 12 Int 10 Sab 10 Car 4 | — | 3m (Nado 12m) | Nuvem de Tinta |
| C (Protetor) | 4 | M | For 13 Des 17 Con 13 Int 12 Sab 12 Car 4 | 2× rank D | 3m (Nado 12m) | Tentáculos |
| B (Guardião) | 6 | G | For 16 Des 18 Con 14 Int 13 Sab 12 Car 5 | 2× rank D, 1× rank C | 6m (Nado 15m) | Camuflagem |
| A (Nobre) | 8 | E | For 19 Des 19 Con 16 Int 14 Sab 13 Car 6 | 2× rank C, 1× rank B | 6m (Nado 18m) | Ataque Múltiplo |
| S (Campeão) | 10 | GG | For 22 Des 20 Con 18 Int 15 Sab 14 Car 6 | 2× rank B, 1× rank A | 6m (Nado 18m) | Constrição |
