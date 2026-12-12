# Jutsus (parte 1): regras de jutsu e Ninjutsu não-elemental

> Base de conhecimento do RPG de Naruto da mesa (app Mesa Ninja). Como jutsus funcionam e a lista de Ninjutsu sem elemento.
> Gerado em 12/12/2026 a partir de: docs/rules/04-jutsus.md.
> Em conflito entre arquivos, vale a ordem do arquivo 00 (decisão do mestre > regras da casa > manual).

## Sistema de Jutsus / Magias

Fonte: Capítulo 9 ("Conjuração de Jutsu"), Capítulo 10 ("Ninjutsu"), Capítulo 11 ("Genjutsu"), Capítulo 12 ("Taijutsu"), Capítulo 13 ("Bukijutsu"), mais listas de Jutsus exclusivos de cada Clã (Capítulo 2) e a seção de Invocação (fim do Capítulo 10).

**Total de 631 jutsus/técnicas com stat-block completo extraídos e listados abaixo**, mais o sistema de Invocação (Kuchiyose) com 17 criaturas detalhadas (arquivo `04b-invocacoes.md`).

Um arquivo `jutsus_parsed.json` (todos os 631 registros já estruturados: nome, capítulo, seção, campos e descrição) acompanha esta pasta para facilitar a conversão direta para código.

### O que é um Jutsu

Técnica que canaliza chakra para criar um efeito. Existem cinco **Classificações**:

| Classificação | Descrição |
|---|---|
| **Hijutsu** | Jutsu de clã. Não pode ser aprendido fora da linhagem/clã específico. |
| **Ninjutsu** | Afeta o mundo físico. Base das cinco liberações de natureza (Terra, Vento, Fogo, Água, Relâmpago), Energia Espiritual (Yin) e Energia Física (Yang). |
| **Genjutsu** | Ilusões que afetam mente/percepção; usa Energia Espiritual (Yin); geralmente não afeta o mundo físico diretamente. |
| **Taijutsu** | Atividade física/marcial; usa Energia Física (Yang). |
| **Bukijutsu** | Subcategoria de Taijutsu focada em ferramentas/armas (espadas, fios, kunais, shurikens). |

### Jutsus Conhecidos

- Deve ser aprendido (ou acessado via item aprimorado) antes de ser usado; uma vez aprendido, está sempre "preparado".
- Jutsus concedidos por característica de classe/clã **não contam** no limite de Jutsus Conhecidos.
- O nº de Jutsus conhecidos por nível está na tabela de progressão de cada Classe (ver 03-classes.md).

### Pontos de Chakra (PC)

- Cada classe tem um **Dado de Chakra** (como o Dado de Vida).
- Conjurar um jutsu gasta PC = custo da técnica.
- **Descanso Curto:** restaura até metade do PC máximo.
- **Descanso Longo:** restaura todo o PC.

### Selos de Mão e limitações

**Selos de Mão (HS)** são gestos rápidos em ordem específica; exigem ao menos uma mão livre. Mãos ocupadas, agarramento, ou restrição de movimento/concentração podem impedir a conjuração, a critério do Mestre. A necessidade de selos diminui conforme o ninja ganha experiência.

### Rank (6 ranks: E, D, C, B, A, S)

| Rank | Descrição |
|---|---|
| **E** | Técnicas mais básicas/fracas; conhecimento comum. |
| **D** | Técnicas de Genin, aprendidas logo após a Academia; usadas em Missões Rank-D. |
| **C** | Técnicas de Chunin, exigem treinamento; Missões Rank-C. |
| **B** | Técnicas de Jonin/Chunin; Missões Rank-B (espionagem, assassinatos). |
| **A** | Técnicas de Kage/Jonin; algumas são Kinjutsu (proibidas, risco ao usuário); Missões Rank-A. |
| **S** | Rank mais alto; quase sempre técnicas de assinatura únicas; Missões Rank-S. |

**Correspondência com nível do personagem (não é 1:1):** por exemplo, um jutsu Rank-S normalmente exige nível 17 do personagem, não nível 6 (ver tabelas de progressão de classe: "Maior Rank de Jutsu" atinge D no 1º, C no 5º, B no 9º, A no 13º, S no 17º — padrão comum a todas as 8 classes).

### Tempo de Execução (Conjuração)

- **Ação Bônus:** rápido; só se não usou outra ação bônus no turno.
- **Ação de Turno Completo:** ocupa todo o turno.
- **Reação:** conjurado instantaneamente em resposta a um gatilho específico.
- **Tempos Longos (minutos/horas):** exige gastar a ação a cada turno e manter Concentração; se a concentração quebra, o jutsu falha mas o chakra não é gasto.

### Alcance

- **Metros** (maioria); **Toque** (criatura/objeto tocado); **Pessoal** (afeta só você ou origina-se de você).
- Uma vez conjurado, o efeito não é limitado pelo alcance a menos que dito o contrário.

### Componentes

| Sigla | Componente |
|---|---|
| **HS** | Selos de Mão — gestos rápidos, exige mão livre. |
| **CM** | Moldagem de Chakra — técnica avançada; rede de chakra selada/interrompida ou condição mental impede. |
| **CS** | Selos de Chakra — etiquetas de papel com tinta+chakra; exige mão livre para imprimir; quase obrigatório em Fuinjutsu. |
| **M** | Mobilidade — corpo inteiro livre, deslocamento >0. |
| **W** | Armas — item específico listado; corpo a corpo não é consumida; à distância consome munição salvo indicado. |
| **NT** | Ferramentas Ninja — pergaminhos, flores, kits; sempre consumidas pelo uso. |

### Duração

- **Instantâneo:** efeito ocorre em um instante, não pode ser dissipado.
- **Concentração:** mantém o efeito ativo; pode manter até **2 jutsus de concentração simultâneos**.
  - **Custo de Manutenção:** metade (arred. p/ baixo, mín. 1) do custo original, pago no início de cada turno, senão o jutsu termina.
  - **Perda de Concentração:** ao conjurar um 3º jutsu de concentração; ao sofrer dano (teste de atributo de Inteligência); ao ficar incapacitado ou morrer.

### Palavras-chave

Ninjutsu/Genjutsu/Taijutsu/Bukijutsu (definem o bônus de ataque com proficiência); **Hijutsu** (jutsu de clã); **Médico** (Ninjutsu Médico, exige característica/talento); **Liberação de Terra/Vento/Fogo/Água/Relâmpago** (exige afinidade de natureza — via Clã ou Classe, ou o Talento "Liberação de Natureza"); **Fuinjutsu** (selamento/invocação, geralmente exige CS); **Sensorial** (rastrear via chakra); **Confronto** (pode iniciar Disputa de Jutsu); **Finalizador** (técnicas poderosas de Taijutsu/Bukijutsu usadas ao fim de combos).

### Alvos e Áreas de Efeito

Precisa de caminho livre até o alvo (sem cobertura total); pode escolher a si mesmo como alvo salvo restrição contrária. Formas de área: **Cone, Cubo, Cilindro, Linha, Esfera** (regras de ponto de origem detalhadas no manual).

### Testes de Resistência

Mesmo cálculo do Teste de Atributo: **1d20 + Modificador vs. Pontos de Resistência (PR)**, somando Bônus de Proficiência se proficiente naquele teste.

### Jogadas de Ataque com Jutsu

**1d20 + Modificador de Atributo + Bônus de Proficiência**, comparado à CA do alvo.

| Tipo de Ataque | Modificador |
|---|---|
| Ninjutsu | Inteligência |
| Ninjutsu à Distância (jutsu lançado) | Inteligência / Destreza |
| Ninjutsu Médico | Inteligência / Destreza |
| Taijutsu | Força / Destreza |
| Bukijutsu (Armas Corpo a Corpo) | Força / Destreza |
| Genjutsu | Sabedoria |
| Ataque à Distância (Armas) | Destreza |

### Combinando Efeitos

Efeitos de jutsus **diferentes** se somam enquanto as durações se sobrepuserem. Efeitos do **mesmo** jutsu conjurado múltiplas vezes **não acumulam** — vale o mais potente enquanto coincidirem.

### Liberação Elemental

Palavras-chave de Liberação (Terra/Vento/Fogo/Água/Relâmpago) exigem afinidade de natureza correspondente, obtida via Clã (ex.: Uchiha tem Afinidade Passiva com Fogo), Classe (ex.: subclasses do Especialista em Ninjutsu) ou o Talento "Liberação de Natureza".

### Disputa de Jutsu (ver também 05-combate.md)

Quando dois jutsus com a palavra-chave "Disputa" colidem:

| Tipo | Atributo | Perícias que somam Proficiência |
|---|---|---|
| Ninjutsu | Inteligência | Ninjutsu ou Controle de Chakra |
| Taijutsu | Destreza | Taijutsu, Atletismo ou Acrobacia |
| Bukijutsu | Força | Bukijutsu, Atletismo ou Acrobacia |
| Genjutsu | Sabedoria | Genjutsu ou Controle de Chakra |

Vencedor aplica dano/efeito total; perdedor falha e sofre 1 grau de Exaustão. Empate: ninguém sofre dano (Ninjutsu/Taijutsu empurram ambos 3m do centro).

**Vantagem Elemental:** ciclo Fogo > Vento > Raio > Terra > Água > Fogo — dá Vantagem na jogada de ataque ou na Disputa ao usuário do elemento superior.

---

## Lista completa de Jutsus (631 entradas)

### Ninjutsu Não-Elemental

#### RANK-E

##### CAPA DE INVISIBILIDADE

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** NT | **Palavras-chave:** Ninjutsu

Descrição: Você rapidamente puxa uma capa camaleônica sobre si enquanto está contra uma parede ou superfície. Você realiza um teste de Furtividade ao usar este jutsu para se misturar ao cenário. Você pode rolar um 1d4 adicional e adicionar o resultado ao teste. Este jutsu dura até você encerrá-lo ou realizar qualquer outra ação. Você deve fazer novos testes de Furtividade se desejar manter este jutsu no turno seguinte.

##### CLARÃO DE BOMBINHA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** NT | **Palavras-chave:** Ninjutsu, Bukijutsu

Descrição: Você pega um feixe de bombinhas de luz e usa seu chakra para acender os pavios antes de lançá-los em um arco à sua frente. Criaturas à sua frente em um espaço de 5 metros de largura devem ser bem-sucedidas em um teste de resistência de Sabedoria. Em uma falha, você tem vantagem no seu próximo ataque contra elas e elas têm desvantagem no próximo ataque delas.

##### CONSERTAR

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** CM | **Palavras-chave:** Ninjutsu

Descrição: Este jutsu repara uma única quebra ou rasgo em um objeto (não vivo) que você toca, como um elo de corrente quebrado, duas metades de uma chave, um manto rasgado ou um odre vazando. Desde que o dano não seja maior que 30 centímetros, você o conserta sem deixar vestígios do dano anterior.

##### DEFESA APRIMORADA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você foca chakra na camada superficial da sua pele, garantindo resistência a danos de Concussão, Perfuração e Cortante até o início do seu próximo turno.

##### FORMAÇÃO DO SELO CORDA DE LUZ

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 9 metros | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você usa seu chakra para criar uma formação de selamento que se estende de você até uma criatura alvo que você possa ver, em linha reta. O alvo deve ser bem-sucedido em um teste de resistência de Força ou terá seu deslocamento reduzido a 0. Isso pode ser usado em conjunto com outros usuários no mesmo alvo; se o fizer, os Pontos de Resistência diminuem em -1 para cada usuário adicional.

##### GOLPE DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 2 metros | **Duração:** 1 rodada
**Componentes:** HS, CM, W (qualquer) | **Palavras-chave:** Ninjutsu

Descrição: Como parte da ação usada para conjurar este ninjutsu, você deve realizar um ataque corpo a corpo com uma arma contra uma criatura dentro do alcance, caso contrário o jutsu falha. Em um acerto, o alvo sofre os efeitos normais do ataque e recebe 1d6 de dano adicional. Em Ranks Superiores: O dano aumenta em 1d6 no 5º nível (2d6), 11º nível (3d6) e 17º nível (4d6).

##### LUZ

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** 1 Hora
**Componentes:** CM | **Palavras-chave:** Ninjutsu

Descrição: Você toca em um objeto que não seja maior que 3 metros em qualquer dimensão. Até o jutsu acabar, o objeto emite luz plena em um raio de 3 metros e luz penumbra por mais 3 metros adicionais. Cobrir o objeto completamente com algo opaco bloqueia a luz. O jutsu termina se você conjurá-lo novamente ou dispensá-lo com uma ação. Se o alvo for um objeto segurado ou vestido por uma criatura hostil, ela deve passar em um teste de resistência de Destreza para evitar o jutsu.

##### MÃOS DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 9 metros | **Duração:** 1 minuto (10 turnos)
**Componentes:** CM | **Palavras-chave:** Ninjutsu

Descrição: O Jutsu da Mãos de Chakra permite invocar uma mão translúcida de chakra puro que obedece à sua vontade, pairando em um ponto que você determinar. Você a controla com sua ação, podendo usá-la para manipular objetos leves, abrir portas destrancadas, pegar ou guardar itens em até 9 metros de distância. A mão é frágil: não pode atacar, ativar artefatos selados, carregar mais que 5 kg, e desaparece instantaneamente se você se afastar além de 9 metros, terminar a concentração ou voluntariamente dissipar o jutsu.

##### MOVIMENTAÇÃO DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você transfere chakra para a sola dos seus pés, criando uma forte força repulsiva ao liberar este jutsu, aumentando momentaneamente sua velocidade. Aumente seu deslocamento em 3 metros até o final do seu próximo turno. Em Ranks Superiores: O bônus de deslocamento deste Jutsu aumenta em 3m por nível, no 5º nível (6m), 11º nível (9m) e 17º nível (12m).

##### PERÍCIA APRIMORADA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você foca chakra em diferentes partes do corpo para aumentar sua habilidade em tarefas. Você pode rolar um 1d4 adicional e adicionar o valor a um teste de perícia de sua escolha. Você pode rolar o dado antes ou depois de realizar o teste. Este jutsu dura até o início do seu próximo turno. Em Ranks Superiores: Role um 1d4 adicional no 5º nível (2d4), 11º nível (3d4) e 17º nível (4d4).

##### PULSO DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 1,5 metro | **Duração:** Instantânea
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você cria um pulso vigoroso de chakra que irrompe do seu corpo. Cada criatura a até 2 metros de você, exceto você, deve ser bem-sucedida em um teste de resistência de Destreza ou sofrerá 2d4 de dano de força. Em Ranks Superiores: A eficácia deste Jutsu aumenta em 2d4 no 5º nível (4d4), 11º nível (6d4) e 17º nível (8d4).

##### RESISTÊNCIA APRIMORADA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você foca chakra por todo o corpo, reforçando-o contra ataques. Você pode rolar um 1d4 adicional e adicionar o valor a um teste de resistência de sua escolha. Você pode rolar o dado antes ou depois de realizar o teste. Este jutsu dura até o início do seu próximo turno. Em Ranks Superiores: Role um 1d4 adicional no 5º nível (2d4), 11º nível (3d4) e 17º nível (4d4).

##### TÉCNICA DE ESCAPADA

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 2 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** — | **Palavras-chave:** Ninjutsu

Descrição: Você usa o chakra para sentir os nós de cordas, correntes e outras ferramentas usadas para prendê-lo ou imobilizá-lo. Isso ajuda a encontrar a melhor rota de fuga. Você realiza Testes de Atributo com vantagem quando estiver impedido, amarrado ou preso de qualquer forma física. O teste que apresenta vantagem deve ser aplicado somente se for com intenção de escapar.

##### VIRTUDE

**Classificação:** Ninjutsu | **Rank:** Rank-E | **Custo:** 1 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** 1 Rodada
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você toca uma criatura, imbuindo-a de vitalidade. Se o alvo tiver pelo menos 1 ponto de vida, ele ganha uma quantidade de pontos de vida temporários igual a 1d4 + o valor da sua proficiência (caso tenha perícia em Ninjutsu ou Médico). Os pontos de vida temporários são perdidos quando o jutsu termina.

#### RANK-D

##### AURA OPRESSORA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 3 metros | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Você exerce uma aura intensa visível a olho nu. Criaturas a até 3 metros devem passar em uma resistência de Constituição ou serão forçadas a ficar de joelhos e ficarão Incapacitadas pela duração. Alvos incapacitados podem repetir o teste em seus turnos.

##### BRAÇOS DE BUDA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Você foca seu chakra por todo o corpo, culminando em um Buda dourado que se forma ao seu redor e realiza múltiplos ataques com seus 100 braços. Realize uma Jogada de Ataque de Ninjutsu; em um acerto, o alvo sofre 4d6 de dano de concussão. O alvo precisa fazer teste em Constituição para saber se ficará Atordoado até o próximo turno. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e o dano em 1d6.

##### CAMUFLAGEM CORPORAL

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 10 minutos
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você reveste seu corpo com chakra e imita a cor e a textura da área ao seu redor, misturando-se como um camaleão. Pela duração, role um 1d10 adicional e adicione o resultado aos seus testes de Furtividade. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3. Você pode selecionar uma criatura adicional por rank, que também ganhará os benefícios.

##### CINTILAÇÃO CORPORAL

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 4 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** 1 rodada
**Componentes:** HM, M | **Palavras-chave:** Ninjutsu

Descrição: Você ganha maestria de movimento, permitindo cobrir distâncias muito maiores em menos tempo. Até o início do seu próximo turno, dobre seu deslocamento.

##### DETECTAR VENENO E DOENÇA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Concentração, até 10 minutos
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você sente a presença e localização de venenos, criaturas venenosas e doenças a até 9 metros. Você também identifica o tipo em cada caso.

##### ELIXIR DE CURA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** 1 Hora
**Componentes:** HS, CM, NT (Kit Médico) | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você cria um elixir em um frasco simples, misturando itens do Kit Médico e infundindo seu chakra na bebida. Como uma ação, uma criatura pode bebê-lo ou administrá-lo em outra. Quem beber recupera 2d4+2 pontos de vida.

##### FRUTA DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 3 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, M | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você infunde até 10 frutas ou nozes com chakra médico. Uma criatura pode usar uma ação para comer um item, recuperando 1 ponto de vida e recebendo nutrição para um dia inteiro. A fruta perde a potência após 24 horas.

##### GOLPE ENREDANTE

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 4 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** 1 rodada
**Componentes:** CM, M | **Palavras-chave:** Ninjutsu, Médico

Descrição: No próximo ataque com arma que atingir, você injeta chakra nos músculos do inimigo. O alvo deve passar em uma resistência de Constituição ou ficará Incapacitado. Criaturas Grandes ou maiores têm vantagem. Enquanto Incapacitado, o alvo sofre 1d6 de dano de força no início de cada turno dele. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e o dano em 1d6.

##### GRITO TROVEJANTE

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Cone de 6 metros | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Cria um grito agudo focado. Criaturas na área devem passar em uma resistência de Constituição ou ficarão Surdas e Atordoadas. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e o alcance em 3 metros.

##### LIBERAR / SELAR

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 3 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Até ser dissipado
**Componentes:** HS, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Sela uma porta ou recipiente por meio de um selo. Você e pessoas designadas podem abrir normalmente. Também permite tentar arrombar fechaduras usando apenas chakra.

##### MÃOS CURATIVAS

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Suas mãos brilham em verde, acelerando a reprodução celular. O alvo recupera 1d10 + modificador de atributo de Inteligência / destreza de pontos de vida. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e a cura em 1d10 adicional.

##### MARCA DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 2 metros | **Duração:** 8 Horas
**Componentes:** HS, CS | **Palavras-chave:** Ninjutsu

Descrição: Você cria um selo de chakra e tenta colocá-lo em uma criatura. Realize um teste de ataque de ninjutsu. Em um acerto, o alvo fica marcado. Criaturas marcadas têm desvantagem em testes de Furtividade contra você. Adicione 1d8 a ataques corpo a corpo contra alvos marcados. Se você puder se teletransportar, pode escolher a criatura marcada como destino (respeitando o alcance do teletransporte).

##### PELE DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** 8 Horas
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Só pode ser usado se você não estiver vestindo armadura. Você se envolve em uma aura protetora que aumenta sua CA em +3. Termina se você vestir armadura ou dispensar o jutsu. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e o bônus de CA em +1.

##### PICADA DA COBRA DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 4 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 5 metros | **Duração:** Instantânea
**Componentes:** HS, CS | **Palavras-chave:** Ninjutsu

Descrição: Você invoca uma cobra de chakra de uma parte do seu corpo. Faça um ataque de Ninjutsu. Causa 2d8 de dano de Veneno e exige uma resistência de Força. Se falhar, o alvo fica Envenenado. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e o número de alvos em +1.

##### REAÇÕES APRIMORADAS

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** 8 Horas
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você armazena chakra atrás dos olhos e articulações. Na primeira vez que rolar iniciativa durante a duração, adicione 1d4+1 ao resultado. O jutsu então encerra. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3 e o bônus de iniciativa em 1d4+1.

##### SALTO DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 3 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS, M | **Palavras-chave:** Ninjutsu

Descrição: Você foca chakra nas pernas, aumentando astronomicamente sua força de salto. Até o fim deste turno, dobre sua altura de salto.

##### TÉCNICA DE ALARME

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Cubo de 9 metros | **Duração:** 8 Horas
**Componentes:** HS, CS | **Palavras-chave:** Ninjutsu

Descrição: Você define um selo de chakra que se expande por 9 metros sobre a superfície onde é colocado e libera uma aura de chakra quase indetectável em um cubo de 9 metros. Até o fim do jutsu, um alarme alerta você sempre que uma criatura tocar ou entrar na área do selo. Ao colocar o selo, você pode designar criaturas que não ativam o alarme. Você também pode escolher se o alarme será mental ou sonoro.

##### TÉCNICA DE CATAPULTA

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 4 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 45 metros | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Escolha um objeto pesando de 0,5 a 3 kg que não esteja sendo usado ou carregado. O objeto voa em linha reta por até 30 metros. Se atingir uma criatura, ela deve fazer uma resistência de Destreza. Em uma falha, tanto o objeto quanto a criatura sofrem 3d8 de dano de concussão, e terão que fazer teste de constituição para saber se ficam Atordoadas. Em Ranks Superiores: Para cada rank acima de Rank-D, aumente o custo em 3, o peso máximo em 2,5 kg e o dano em 1d8.

##### TÉCNICA DE INVOCAÇÃO

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra (Veja a seção de Invocação)
**Tempo de Execução:** Ação de Turno Completo | **Alcance:** 3 metros | **Duração:** Instantânea
**Componentes:** HS, CS, CM | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Invoca uma criatura sábia com a qual você tenha um contrato de sangue. A criatura age na sua ordem de iniciativa como uma ação bônus. Ela permanece até ficar sem vida ou chakra, ou até 8 horas se passarem. Nota: Conferir mais informações sobre este jutsu no final desta seção em Jutsus de Invocação.

##### TÉCNICA DE SENSORIAMENTO

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 10 minutos
**Componentes:** HS | **Palavras-chave:** Ninjutsu

Descrição: Você cria um campo de chakra em um raio de 20 metros. Você sabe se há criaturas na área e a localização delas, além de detectar objetos ou locais afetados por chakra. Bloqueado por 2 metros de qualquer material.

##### TÉCNICA DE SUBSTITUIÇÃO

**Classificação:** Ninjutsu | **Rank:** Rank-D | **Custo:** 5 Chakra
**Tempo de Execução:** 1 Reação (quando for alvo de ataque) | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS, M | **Palavras-chave:** Ninjutsu

Descrição: Permite uma fuga rápida. Aumenta sua CA em +5 até o início do seu próximo turno contra o ataque gatilho. Testes de resistência de Destreza contra efeitos de área recebem +2 de bônus.

#### RANK-C

##### AGULHAS DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 6 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros | **Duração:** Instantânea
**Componentes:** HS, W | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você cria agulhas formadas de chakra e as lança contra uma criatura visível. Realize um teste de Ninjutsu à distância. Em um acerto, o alvo sofre 6d6 de dano Perfurante e deve ser bem-sucedido em uma resistência de Constituição; se falhar, perde 3 metros de deslocamento até o fim do próximo turno e fica com a condição de Sangramento. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3, o dano em 2d6 e reduza o deslocamento do alvo em mais 1 metro.

##### AGULHAS DE JIZO

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 9 Chakra
**Tempo de Execução:** 1 Reação | **Alcance:** Pessoal | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Seu cabelo cresce e endurece instantaneamente, envolvendo seu corpo com espinhos. Seu deslocamento torna-se 0, mas você ganha +3 na CA. Criaturas que realizarem ataques corpo a corpo contra você sofrem 3d8 de dano Perfurante e precisam fazer um teste de Constituição, se falharem estarão sobre a condição Sangramento. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3, a CA em +1 e o dano em 1d8.

##### AJUDA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 9 metros (10 metros) | **Duração:** 8 Horas
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você infunde um selo de chakra com chakra médico antes de colocá-lo em até três criaturas no alcance. Os pontos de vida máximos e os pontos de vida atuais de cada alvo aumentam em 10 pela duração do jutsu. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o bônus de pontos de vida em 5.

##### ARMA VIVA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Toque (18 metros) | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** CM | **Palavras-chave:** Ninjutsu

Descrição: Você toca uma arma imbuindo-a com chakra, fazendo-a flutuar. Ao conjurar, você pode mover a arma 9 metros e fazer um ataque de ninjutsu corpo a corpo contra uma criatura a 2 metros da arma. Dano: 2d8 + modificador de atributo de ninjutsu. Como ação bônus em turnos seguintes, pode movê-la 6 metros e atacar novamente. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o dano em 1d8.

##### ARMA VENENOSA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 7 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM, W | **Palavras-chave:** Ninjutsu, Médico

Descrição: Um veneno sai das glândulas sudoríparas de suas mãos e então você reveste uma arma com este veneno. Um alvo atingido sofre 2d4 de dano de Veneno adicional e deve passar em uma resistência de Constituição ou ficará Envenenado. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o dano em 1d4.

##### BISTURI DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 7 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** Concentração, até 10 minutos
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Suas mãos são envoltas em chakra que garante a eficiência de corte de uma faca cirúrgica. Sempre que realizar um ataque desarmado, você pode usar sua perícia de Medicina para usar o atributo de Inteligência / Destreza em vez de Força em um ataque. Você ganha Vantagem em testes de Medicina.

##### BORRIFO ÁCIDO

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 6 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Linha de 9 metros | **Duração:** Instantânea
**Componentes:** HS, NT | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você ingere um frasco de veneno e, usando seu controle refinado de chakra, mistura-o com o ácido estomacal para borrifá-lo como um jato em linha reta. Criaturas no alcance devem realizar um teste de resistência de Destreza. Em uma falha, é considerado Envenenado, sofrem 6d4 de dano de Veneno e recebem outros 2d4 de dano de Veneno no início de seus próximos 3 turnos. Em um sucesso, o alvo sofre metade do dano inicial e nenhum dano adicional. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o danos inicial em 1d4.

##### ESCURIDÃO

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 9 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros | **Duração:** Concentração, até 10 minutos
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu

Descrição: Você infunde seu selo de chakra para conjurar um campo de escuridão mágica em uma esfera de 5 metros de raio. Criaturas com Visão no Escuro não podem ver através desta escuridão, e luzes não a iluminam. Se o selo for colocado em um objeto, a escuridão se move com ele. O efeito é dissipado se sobreposto por luz de um jutsu de Rank-B ou superior.

##### ESTILHAÇAR

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Suas mãos vibram e liberam uma onda massiva de chakra. Criaturas em uma esfera de 5 metros devem passar em uma resistência de Constituição. Em uma falha, sofrem 4d6 de dano de força e são empurradas 5 metros. Criaturas de material inorgânico têm desvantagem e sofrem dano dobrado. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o dano em 1d6.

##### NÉVOA VENENOSA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 9 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros — Nuvem de 9 metros | **Duração:** Até 1 minuto (10 turnos)
**Componentes:** HS, NT | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você exala uma nuvem roxa espessa que obscurece a visão e preenche uma esfera de 9 metros de raio. Uma criatura que entrar na área ou começar o turno nela deve fazer uma resistência de Constituição. Sofre 3d10 de dano de veneno e fica Envenenada se falhar (metade do dano se passar). Afeta criaturas mesmo que prendam a respiração.

##### NUVEM FÉTIDA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 27 metros | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM, W | **Palavras-chave:** Ninjutsu, Médico

Descrição: Cria uma esfera de 6 metros de raio de gás amarelado. Criaturas que começarem o turno dentro devem passar em uma resistência de Constituição contra Veneno ou perderão a ação do turno seguinte. Vento moderado dispersa a nuvem em 4 rodadas; vento forte em 1 rodada.

##### RAIO DE ENFERMIDADE

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 9 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você dispara um raio de energia esverdeada. Faça um ataque de ninjutsu à distância. No acerto, o alvo sofre 3d8 de dano de veneno e deve fazer uma resistência de Constituição; se falhar, fica Envenenado até o fim do seu próximo turno. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o dano em 1d8.

##### RASENGAN

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Concentração até 1 minuto (10 turnos)
**Componentes:** CM | **Palavras-chave:** Ninjutsu, Disputa

Descrição: Você concentra chakra na palma da mão gerando uma esfera espiral poderosa. No início do seu próximo turno, você pode usar sua ação de ataque para realizar um Ataque de Ninjutsu Corpo a Corpo. No acerto, o alvo sofre 5d6 de dano e deve fazer uma resistência de Força ou será empurrado 6 metros. Em Ranks Superiores: Se conjurado em Rank-B ou superior, o tempo de execução cai para Ação Bônus. Para cada rank acima de Rank-C, o custo aumenta em 3 e você pode mudar o tipo de dano para qualquer afinidade elemental que conheça, aumentando o dano em 3d6 e o empurrão em 3 metros.

##### RESTAURADOR

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Suas mãos brilham em azul enquanto você filtra impurezas de uma criatura. Cura uma das seguintes condições causadas por jutsus: Fúria, Sangramento, Cegueira, Queimadura, Atordoado, Surdez, Paralisia, Envenenamento, Choque ou Enfraquecido. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o número de condições removidas em +1.

##### SENTIDOS DE BESTA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 6 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu

Descrição: Você toca uma besta amigável. Pela duração de até 1 hora, você pode usar sua ação para ganhar temporariamente os sentidos especiais ou características sensoriais da besta, após esse tempo o jutsu termina. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e a duração em 1 hora.

##### TÉCNICA DE CLONES DAS SOMBRAS

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 6 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** 1 Minuto
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Cria clones sólidos que compartilham um elo mental com o usuário. Você pode criar até 4 clones (6 de chakra cada). Clones agem no seu turno via ação bônus de comando (podem fazer 1 Ação e 1 Movimento). Clones têm 1 ponto de vida e pontos de chakra temporários iguais ao seu maior dado de chakra. A CA deles é igual à seu atributo de Inteligência. Eles podem usar seus jutsus (exceto outros Clones ou Fuinjutsu), mas causam metade do dano.

##### TÉCNICA DA SHURIKEN DE SOMBRA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM, W | **Palavras-chave:** Ninjutsu, Bukijutsu

Descrição: Ao arremessar uma arma, você a multiplica quatro vezes em pleno ar. Criaturas devem passar em uma resistência de Destreza ou sofrerão 4dX + seu modificador de Destreza, onde X é o dado de dano da arma original. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o dano em 2dX.

##### TOQUE VAMPÍRICO

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** 8 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Suas mãos brilham com uma aura sombria. Faça um ataque de ninjutsu corpo a corpo. No acerto, causa 4d10 de dano necrótico e você recupera pontos de vida iguais à metade do dano causado. Pode repetir o ataque em cada turno como uma ação. Em Ranks Superiores: Para cada rank acima de Rank-C, aumente o custo em 3 e o dano em 1d10.

##### TRANSFERÊNCIA DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-C | **Custo:** X Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você toca uma criatura e compartilha seu chakra. Transfira até 6 pontos de chakra para uma criatura amigável; você perde essa quantidade e o alvo a recebe. Se a criatura estiver sob efeito de Genjutsu, ela ganha vantagem em seu próximo teste de resistência.

#### RANK-B

##### ARMADILHA DO SELO DE DESLOCAMENTO

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Minuto | **Alcance:** 3 metros | **Duração:** Instantânea
**Componentes:** HS, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você desenha um círculo de até 3 metros de diâmetro no chão inscrito com símbolos shinobi que ligam sua localização a outro local onde você já esteve ou conhece as coordenadas exatas. Apenas você ou um gatilho definido por você pode ativar este círculo de selamento. Uma vez ativado, todas as criaturas no círculo são imediatamente teletransportadas para o local exato dentro de um raio de 3 metros de suas coordenadas.

##### DÁDIVA DA FERA

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 13 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 10 minutos
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Você ganha qualidades de uma única criatura bestial através de projeções de chakra que aprimoram seus traços físicos. Selecione um dos seguintes: Resistência do Urso: +4 de bônus no valor de Constituição e vantagem em testes de resistência de Constituição. Você também ganha +4 Pontos de Vida temporários que desaparecem ao fim do jutsu. Força do Touro: +4 de bônus no valor de Força e vantagem em testes de resistência de Força. Você cria chifres de chakra e pode usar uma ação para chifrar um inimigo (Ataque corpo a corpo, 2d12 de dano perfurante, causa sangramento e derruba o alvo). Agilidade do Gato: +4 de bônus no valor de Destreza e vantagem em testes de resistência de Destreza. Você ganha garras e pode usar Destreza para ataques e dano. O ataque de garra causa 2d8 de dano cortante e causa sangramento (pode atacar duas vezes). Esplendor da Águia: +4 de bônus no valor de Sabedoria e vantagem em testes de resistência de Sabedoria. Dobre o alcance de todos os ataques à distância. Astúcia da Raposa: +4 de bônus no valor de Inteligência e vantagem em testes de resistência de Inteligência. Você pode lançar 3 ninjutsus ao mesmo tempo, se concentrar em até 3 Jutsus ao mesmo tempo, e ganha vantagem em testes de concentração.

##### DESARRANJO DAS VIAS CORPORAIS

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 12 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Até 1 minuto (10 turnos)
**Componentes:** HS, CM, M | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você reveste as pontas dos dedos com chakra e tenta atingir um oponente na nuca, enviando uma descarga de chakra pelo sistema nervoso central. Isso mistura os sinais que vão do cérebro para o resto do corpo. Faça um teste de ataque de Ninjutsu. Em um acerto, a criatura alvo deve fazer um teste de resistência de Constituição. Se falhar, a velocidade do alvo é reduzida pela metade, ele sofre uma penalidade de -2 na CA, falha automaticamente em testes de Destreza e não pode usar reações. Em seu turno, ele pode usar uma ação ou uma ação bônus, mas não ambas. Independentemente de habilidades ou descrições de jutsu, ele não pode fazer mais de um ataque por turno. Se a criatura quiser usar uma ação para fazer um teste e encerrar o efeito, ela deve rolar um teste de Inteligência.

##### ESFERA VITRIÓLICA

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 11 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 45 metros | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Uma esfera de ácido explode em um raio de 12 metros. Criaturas na área devem fazer um teste de Destreza: sofrem 10d4 de dano de veneno e mais 5d4 no final do próximo turno. Em um sucesso, sofrem metade do dano inicial e nada no turno seguinte. Em Ranks Superiores: Aumente o custo em 3 e o dano inicial em 2d4 por rank.

##### INVOCAÇÃO: RASHOMON

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 13 Chakra
**Tempo de Execução:** 1 Reação | **Alcance:** 9 metros | **Duração:** Até 1 Minuto
**Componentes:** HS, CS, M | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você invoca um portão de ferro e chakra com 18m de altura e 9m de largura. O portão tem CA igual à seu atributo de Inteligência e 45 Pontos de Vida. Se os PV do portão chegarem a 0, ele não poderá ser invocado por 1 semana enquanto se regenera. Em Ranks Superiores: Aumente o custo em 3, a CA em +1 e os PV em 1d10 por rank.

##### NÃO-DETECÇÃO

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 8 horas
**Componentes:** CM | **Palavras-chave:** Ninjutsu

Descrição: Pela duração, você oculta seu chakra, baixando sua presença e escondendo-se de jutsus sensoriais. O alvo pode ser você, uma criatura voluntária ou um objeto de até 3 metros. O alvo não pode ser sentido ou visto por jutsus com a palavra-chave Sensorial de Rank-B ou inferior.

##### OLHO DA MENTE DE KAGURA

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 1,6 km | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Sensorial

Descrição: Você força a abertura do "terceiro olho" de sua mente, aumentando sua percepção em quase 10 vezes. Você pode ver chakra a até 1,6 km e identificar criaturas por seus padrões de chakra se já as tiver visto antes. Você pode sentir flutuações no chakra quando alguém mente ou realiza um jutsu. Ganha Vantagem em testes de Intuição para detectar mentiras e Vantagem em Percepção para rastrear alguém apenas pelo chakra. Em Ranks Superiores: Para cada rank acima do Rank-B, aumente o custo em 3 e multiplique o alcance por 10.

##### POLIMORFIA

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 13 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 1 hora
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu

Descrição: Transforma você em uma nova forma. A transformação dura até o fim do tempo ou até você cair a 0 PV ou Chakra. A nova forma pode ser qualquer besta de nível igual ou inferior ao seu. Suas estatísticas mentais e físicas são substituídas pelas da besta. Você assume os PV da nova forma. Ao reverter, volta aos PV que tinha antes. Dano excedente na forma de besta passa para sua forma normal. Você não pode falar, usar jutsus ou realizar ações que exijam mãos se a forma não permitir. Seu equipamento funde-se à nova forma e perde o efeito.

##### PROTEÇÃO CONTRA A MORTE

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você desenha seu selo de chakra em um pergaminho ou selo e o coloca em uma criatura, concedendo-lhe uma medida de proteção contra a morte. A primeira vez que o alvo cairia a 0 pontos de vida como resultado de dano, ele para em 1 ponto de vida e o jutsu termina. Se o jutsu ainda estiver ativo quando o alvo for submetido a um efeito que o mataria instantaneamente sem causar dano, esse efeito é negado e o jutsu termina.

##### REVIVER

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Envia chakra curativo para uma criatura morta há no máximo 1 minuto (não pode ser morte por velhice). O alvo retorna à vida com metade de seus pontos de vida. Órgãos internos são regenerados, mas membros perdidos não retornam. O jutsu neutraliza venenos e doenças comuns presentes no momento da morte, mas não afeta selos, maldições ou venenos especiais. O esforço para realização deste jutsu causa em você 2d4 de dano.

##### SELO DE BANIMENTO

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você cria um selo ou pergaminho de selamento e aplica seu selo de chakra nele, lançando-o em direção a uma criatura que possa ver dentro do alcance. O selo para antes de tocá-la e abre um portal que tenta enviar a criatura para uma dimensão de bolso. O alvo deve ser bem-sucedido em um teste de resistência de Carisma ou será banido para esta dimensão de bolso. Em Ranks Superiores: Para cada rank que você conjurar este jutsu acima do Rank-B, aumente o custo em 3 e você pode alvejar uma criatura adicional.

##### SELO DE PROTEÇÃO

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você inscreve um selo invisível em uma superfície ou objeto. O selo pode ser encontrado com um teste de Investigação ou Ninjutsu. Você define o gatilho (tocar, passar por cima, senha, etc). Ao criar o selo, você armazena um Ninjutsu ou Genjutsu de Rank-B ou inferior nele. Quando o selo é ativado, o jutsu armazenado é conjurado imediatamente no alvo. Em Ranks Superiores: Aumente o custo em 3 e o rank do jutsu que pode ser selado em 1 por nível (B \> A \> S).

##### TÉCNICA DA FORÇA DE 100 / BYAKUGOU

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 14 Chakra
**Tempo de Execução:** 1 Ação Bônus | **Alcance:** Pessoal | **Duração:** Concentração
**Componentes:** CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Controle refinado de chakra que concede força sobre-humana. Sua Força torna-se 20 pela duração. Sua altura e distância de salto dobram. Ganha Vantagem em testes e resistências de Força e Constituição. Seus ataques desarmados causam 3d10 de dano por esmagamento adicional. Ao encerrar o jutsu, seu corpo sofre consequências: a velocidade cai pela metade e ganha desvantagem em testes de Força e Constituição até um descanso curto. Em Ranks Superiores: Aumente o custo em 3 e o dano em 1d10 por rank acima do B.

##### TÉCNICA DE MULTICLONES DAS SOMBRAS

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 8 Chakra (por clone)
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** 1 Minuto
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Versão avançada do Clone das Sombras que cria clones sólidos. O usuário pode criar até 10 clones de uma vez, custando 8 de Chakra por clone. Clones agem como parte do seu turno; você usa uma Ação Bônus para comandá-los. Todos realizam a mesma ordem. Clones possuem 1 PV e Chakra temporário igual ao seu maior dado de Chakra. A CA deles é igual à seu atributo de Inteligência. Eles podem usar todos os seus Jutsus (exceto os que tenham "Clone" no nome), mas Jutsus de dano lançados por eles causam metade do dano. A cada 2 clones invocados, sua CA aumenta em +1 pela duração, pois vocês se movem constantemente entre si.

##### TÉCNICA DO ASSASSINATO DE MIL BRAÇOS

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 11 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Versão avançada dos "Braços de Buda". Um Buda dourado materializa-se atrás do usuário. Como Ação Bônus, faça um ataque de Ninjutsu contra uma criatura a até 3 metros: causa 8d8 de dano de Força. Como Reação, ao ser atingido, role 2d12 + seu Modificador de Inteligência e subtraia o resultado do dano que você sofreria. Em Ranks Superiores: Aumente o custo em 3, o dano em 2d8 e a rolagem de reação em 1d12 por rank.

##### TRANSFERÊNCIA DE VIDA

**Classificação:** Ninjutsu | **Rank:** Rank-B | **Custo:** 12 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você sacrifica sua saúde para curar as feridas de outra criatura. Você sofre 4d8 de dano necrótico (que não pode ser curado por jutsus, apenas após um descanso longo) e uma criatura que você tocar recupera PV igual ao dobro do dano que você sofreu. Em Ranks Superiores: Para cada rank acima do Rank-B, aumente o custo em 3 e o dano necrótico sofrido em 2d8.

#### RANK-A

##### ANIMAR OBJETOS

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 19 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Objetos ganham vida ao seu comando. Escolha até dez objetos dentro do alcance que não estejam sendo usados ou carregados. Alvos Pequenos contam como dois objetos, alvos Médios como quatro e alvos Grandes como oito. Você não pode animar nada maior que Grande. Cada alvo se anima e se torna uma criatura sob seu controle até o fim do jutsu ou até ser reduzido a 0 Pontos de Vida. Como uma ação bônus, você pode comandar mentalmente qualquer criatura criada por este jutsu se ela estiver a até 150 metros de você. Se comandar várias, pode ordenar a todas ao mesmo tempo. Você decide a ação e o movimento da criatura em seu próximo turno, ou pode dar uma ordem geral, como "guardar esta sala". Sem ordens, a criatura apenas se defende. Uma vez dada, a ordem é seguida até ser completada. Um objeto animado tem CA, PV, Ataque, Dano, Força e Destreza determinados por seu tamanho (veja informações na tabela a seguir). Atributos padronizados independente do tamanho: Constituição 10, Inteligência 3, Sabedoria 3 e Carisma 1. Deslocamento 9m; se não tiver pernas, possui voo de 9m e pode pairar. Se estiver preso a uma superfície (ex: uma corrente na parede), seu deslocamento é 0. Possui visão no escuro de até 9m e é cego para além disso. Ao chegar a 0 PV, reverte à sua forma original, com dano residual aplicado a ela. Se ordenado a atacar, o objeto faz um ataque corpo a corpo único contra uma criatura a até 2m. É um ataque de Esmagamento, funciona da seguinte forma 1d20 + um bônus de ataque terminado pelo tamanho contra a CA do alvo. O Mestre pode decidir que um objeto específico causa dano cortante ou perfurante com base em sua forma (ex: uma espada animada causa dano cortante). |  |  |  |  |  |  | | :-: | :-: | :-: | :-: | :-: | :-: | | \\Tamanho\\ | \\Pontos de Vida (PV)\\ | \\Classe de Armadura (CA)\\ | \\Ataque\\ | \\Dano\\ | \\Atributos (Força/Destreza)\\ | | \\Minúsculo\\ | 20 | 18 | 1d20 + 11 vs CA | 1d4+4 | For: 4, Des: 18 | | \\Pequeno\\ | 25 | 16 | 1d20 + 12 vs CA | 1d8+2 | For: 6, Des: 14 | | \\Médio\\ | 40 | 13 | 1d20 + 13 vs CA | 2d6+1 | For: 10, Des: 12 | | \\Grande\\ | 50 | 10 | 1d20 + 14 vs CA | 2d10+2 | For: 14, Des: 10 |

##### AURA DE PODER

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 20 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Um chakra intenso emana de você em um raio de 9 metros com uma luz suave na cor de seu chakra. Criaturas de sua escolha no raio emitem luz e possuem vantagem em todos os testes de resistência, enquanto inimigos têm desvantagem em jogadas de ataque contra elas. Além disso, quando uma criatura atinge um aliado protegido com um ataque corpo a corpo, o chakra brilha com pressão extrema; o atacante deve passar em um teste de resistência de Constituição ou ficará Incapacitado até o fim do seu próximo turno.

##### DEUS VOADOR DO TROVÃO (HIRAISHIN)

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 20 Chakra
**Tempo de Execução:** 1 Ação de Movimento | **Alcance:** 2 km | **Duração:** Instantânea
**Componentes:** HS, CM, CS, NT, W | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você imprime um selo pessoal em qualquer arma, superfície ou objeto (processo de 1 hora por selo, limite de 5 selos ativos). Você pode usar uma Ação de Movimento para se teletransportar a até 2 km de distância para um de seus selos, aparecendo a 1 metro dele. Cada selo pode ser usado 5 vezes antes de desaparecer por sobrecarga de chakra. Outros que possuam este jutsu podem usar seu selo para se teletransportar, desde que conheçam a localização do destino. Em Ranks Superiores: Para cada rank acima do A, aumente o custo em 3, adicione mais 5 selos ao limite (os selos agora podem ser objetos imbuídos com seu chakra) e multiplique a distância de teletransporte por 10.

##### ESPADA DE TOBIRAMA

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 17 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você conjura uma distorção espacial em formato de espada que flutua no alcance. Quando ela aparece, faça um ataque de Ninjutsu contra um alvo a até 2 metros da espada; causa 4d10 de dano de Força. No turno subsequente, você pode usar uma ação bônus para mover a espada até 6 metros e repetir o ataque. Em Ranks Superiores: Para cada rank acima do A, aumente o custo em 3 e o número de ataques que a espada pode fazer por rodada em +1.

##### GAIOLA DE FORÇA

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 19 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 30 metros | **Duração:** 1 hora
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu

Descrição: Você usa um pergaminho para conjurar uma prisão cúbica imobilizada de chakra azul. Pode ser uma “Gaiola” (com barras espaçadas por 20 cm de distância entre elas, o tamanho da Gaiola é de um cubo de até 6 metros por lado) ou uma “Caixa Sólida” (um cubo de até 3 metros por lado). A caixa sólida bloqueia qualquer matéria ou jutsu de entrar ou sair. Criaturas presas não podem sair por meios físicos. Para sair via teletransporte, a criatura deve passar em um teste de Inteligência; se falhar, o teletransporte falha e o uso do recurso é desperdiçado.

##### INFERNO DE AGULHAS: JUBA DE LEÃO

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 15 Chakra
**Tempo de Execução:** 1 Reação (quando for alvo de ataque corpo a corpo) | **Alcance:** Pessoal | **Duração:** 1 Rodada
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Versão avançada do “Agulhas de Jizo”. Você cria um escudo de cabelo muito mais espesso e denso que cobre seu corpo e dispara agulhas em 360 graus. Você ganha +5 de CA pela duração. Todas as criaturas em um raio de 9 metros devem fazer um teste de Destreza; sofrem 5d8 de dano perfurante se falharem, ou metade se passarem. Em Ranks Superiores: Para cada rank acima do A, aumente o custo em 3, o bônus de CA em +1 e o dano em 1d8.

##### INVOCAÇÃO DE SELO REVERSO

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 20 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Instantânea
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você marca até 6 criaturas voluntárias com seu selo pessoal. Com este selo, você pode teletransportar as criaturas marcadas até você se estiverem a até 2 km. Inversamente, você pode se teletransportar até elas se estiverem a até 90 metros, aparecendo em um espaço próximo. Criaturas marcadas podem resistir à invocação tendo sucesso em um teste de Constituição. Em Ranks Superiores: Para cada rank acima do A, aumente o custo em 3 e multiplique o alcance por 10.

##### ONDA DE CURA

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 19 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Esfera de 18 metros de raio | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você une as mãos e libera uma onda de energia curativa centrada em você. Você cura até 8 criaturas, distribuindo um total de 80 pontos de vida entre elas. Além disso, os alvos ganham vantagem em testes de resistência de Constituição e têm todas as dores físicas e mentais aliviadas. Até o fim do seu próximo turno, as criaturas curadas ganham resistência a todos os danos.

##### REGENERAR

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 18 Chakra
**Tempo de Execução:** Toque | **Alcance:** Toque | **Duração:** 1 hora
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Você estimula a habilidade de cura natural de uma criatura. O alvo recupera 4d8 + 15 pontos de vida instantaneamente. Também, pela duração, o alvo recupera 1 PV no início de cada um de seus turnos (10 PV por minuto). Membros decepados são restaurados após 2 minutos. Se você segurar o membro decepado contra o corpo, o jutsu o une instantaneamente.

##### SELO DA DISCÓRDIA

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 20 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Até ser dissipado ou ativado
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você inscreve um selo invisível em uma superfície ou objeto. Quando ativado, o selo brilha em uma esfera de 20 metros de raio por 10 minutos. Escolha um efeito ao criar o selo: • Morte: Teste de Constituição; 10d10 de dano necrótico (metade se passar). • Desesperança: Teste de Carisma; o alvo não pode atacar ou usar habilidades prejudiciais por 1 minuto (10 turnos). • Dor: Teste de Constituição; fica Incapacitado por 1 minuto (10 turnos). • Atordoamento: Teste de Sabedoria; fica Atordoado por 1 minuto (10 turnos).

##### SENSORIAMENTO DE EMOÇÕES NEGATIVAS

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 16 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 2 km | **Duração:** Concentração, até 1 hora
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Sensorial, Médico

Descrição: Ninjutsu sensorial aperfeiçoado baseado no “Olho da Mente de Kagura”. Este jutsu detecta as emoções de uma criatura para rastreá-la. Você pode identificar o estado emocional ou intenções de qualquer criatura no alcance. Se uma criatura tentar esconder as emoções, deve fazer um teste de Sabedoria. Você sente desconforto, prazer, raiva e até intenção assassina. Em Ranks Superiores: Para cada rank acima do A, aumente o custo em 3 e multiplique o alcance por 10.

##### TÉCNICA DA COROA DE ESTRELAS

**Classificação:** Ninjutsu | **Rank:** Rank-A | **Custo:** 19 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 10 minutos
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Você cria 8 globos de luz que orbitam seus pulsos ou tornozelos. Você pode usar uma ação bônus para disparar um dos globos em uma criatura ou objeto a até 20 metros. Faça um ataque de Ninjutsu à distância; se acertar, o alvo sofre 3d12 de dano de Força. O globo desaparece após o uso. O jutsu termina se você gastar o último globo ou cair inconsciente. Enquanto tiver 4 ou mais globos, eles emitem luz brilhante em um raio de 9 metros. Em Ranks Superiores: Para cada rank acima do A, aumente o custo em 3 e o número de globos criados em 2.

#### RANK-S

##### CAMPO DE DISTORÇÃO DE CHAKRA

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 30 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal (Esfera de 3 metros de raio) | **Duração:** Concentração, até 1 hora
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu

Descrição: Uma esfera invisível de 3 metros de raio de distorção de chakra. Esta área é divorciada do chakra que compõe o mundo. Dentro da esfera, Ninjutsu ou Genjutsu não podem ser conjurados, e itens de chakra tornam-se mundanos. Até o fim do jutsu, a esfera se move com você. Efeitos baseados em chakra (exceto os criados por Artefatos de Rank-S ou Sábios) são suprimidos e não podem penetrar na esfera. O chakra gasto para conjurar um jutsu suprimido é perdido. Efeitos direcionados a criaturas ou objetos na esfera não têm efeito. Áreas de efeito de outros jutsus não podem se estender para dentro da esfera. As propriedades de armas de chakra são suprimidas se usadas contra alvos na esfera ou por um atacante dentro dela.

##### DEUS VOADOR DO TROVÃO: TROVÃO GUIA

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 22 Chakra
**Tempo de Execução:** 1 Reação (em resposta ao movimento ou ação de ataque de outra criatura) | **Alcance:** 9 metros | **Duração:** Instantânea
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Como parte dos requisitos deste jutsu você precisa ter o Deus Voador do Trovão (base). Como uma variação do jutsu original, você consegue dobrar o espaço-tempo criando uma formação de selamento no ar a até 9 metros de você. Criaturas, objetos ou jutsus que cruzarem este espaço são imediatamente teletransportados para um local marcado anteriormente por qualquer um de seus Selos de Chakra em um raio de 16 km. Isso destrói o Selo de Chakra após a ativação.

##### FORMAÇÃO DOS QUATRO YANG

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 30 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Até 18 metros | **Duração:** Concentração
**Componentes:** HS, CM, CS, 3 outros usuários da Formação dos Quatro Yang | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você e 3 outros usuários tomam posição em 4 pontos cercando a área a ser selada, a no máximo 18 metros de distância uns dos outros. Ao ativarem juntos, vocês dobram o tempo e o espaço, selando o espaço fechado em uma dimensão de bolso. Criaturas presas são incapazes de escapar, a menos que realizem o mesmo jutsu ou possam se teletransportar usando Trovão Guia, Armadilha de Deslocamento, Deus Voador do Trovão ou esta mesma técnica.

##### RENASCIMENTO DA CRIAÇÃO: FORÇA DE 1000

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 30 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Pessoal | **Duração:** Concentração, até 1 minuto (10 turnos)
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Médico

Descrição: Como pré-requisito, você deve conhecer a Técnica da Força de 100. Você aperfeiçoou o controle de chakra para aumentar sua força física em mais de 1000 vezes. Pela duração, seus valores de Força e Constituição dobram. Sua distância de salto é multiplicada por 4, sua velocidade de movimento é triplicada e você ganha vantagem em testes de resistência de Força, Destreza e Constituição. Você regenera pontos de vida iguais a 2d12 + seu modificador de Constituição no início de cada um de seus turnos. Ataques desarmados causam 3d10 de dano de esmagamento adicional. Quando o jutsu termina, seu corpo envelhece 1d12 anos e você perde o acesso a este jutsu por 1d4 anos enquanto seu corpo se recupera.

##### RUPTURA DA REALIDADE

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 22 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 18 metros | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você despedaça as barreiras entre as dimensões. O alvo dentro do alcance deve realizar um teste de resistência de Constituição. Se falhar, a ruptura o envolve por 1d8 rodadas (role este dado imediatamente após a falha no teste). Durante este período, o alvo não pode usar reações. Além disso, no início de cada um de seus turnos, o alvo deve rolar 1d10 se ainda estiver dentro do alcance original do jutsu (18 metros); o resultado determina o efeito bizarro que se manifesta, conforme a Tabela de Ruptura da Realidade. Se este jutsu for utilizado dentro de uma dimensão de bolso criada por outra técnica, essa dimensão entrará em colapso, sendo destruída para sempre e tornando-se inacessível. |  |  | | :-: | :-: | | D10 | Efeito | | \\1-2\\ | Mundo em Colapso: O alvo sofre 12d8 de dano de força e fica atordoado até o final do turno. Se o alvo estiver em uma dimensão de bolso, ele retorna ao plano padrão de existência. | | \\3-5\\ | Fenda Dilacerante: O alvo deve realizar um teste de resistência de Destreza, sofrendo 8d12 de dano de força se falhar, ou metade desse dano se for bem-sucedido. | | \\6-8\\ | Buraco de Minhoca: O alvo é teletransportado, junto com tudo o que estiver vestindo e carregando, para um espaço desocupado a até 160 km de distância em uma direção aleatória. O alvo também sofre 12d10 de dano de força e fica caído. | | \\9-10\\ | Frio do Vazio Sombrio: O alvo sofre 12d10 de dano necrótico e fica permanentemente cego. Este efeito pode ser removido com um jutsu Restaurador de Rank-A ou superior. |

##### SELO CEIFEIRO DA MORTE  (SHIKI FUJIN)

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 30 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 2 metros | **Duração:** Instantânea
**Componentes:** HS, CM | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você invoca o Ceifeiro de Almas. Ao conjurar este jutsu, você alveja uma criatura dentro do alcance. O Ceifeiro alcança o alvo através de você, usando sua alma como uma luva para chegar na criatura agarrada e puxar sua alma, matando-a imediatamente. O usuário deste jutsu também morre após a conclusão da técnica, e ambas as almas são seladas no estômago do Ceifeiro, sem nenhuma possibilidade de ressuscitação enquanto as almas estiverem seladas.

##### SEMIPLANO

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 35 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** 9 metros | **Duração:** 1 hora
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você inscreve um selo de transporte em uma superfície ou objeto. O selo brilha enquanto um buraco sombrio se forma em uma superfície sólida plana ligada ao selo. O buraco permite que criaturas médias passem sem impedimentos. Ele leva a um Semiplano que parece uma sala vazia de 9 metros em cada dimensão, feita de madeira ou pedra. Quando o jutsu termina, o buraco desaparece e qualquer criatura ou objeto no Semiplano permanece preso lá. A cada conjuração, você pode criar um novo Semiplano ou conectar a um criado anteriormente. Se você conhecer a natureza e o conteúdo de um Semiplano criado por outra criatura, pode se conectar ao dele.

##### VIAGEM PLANAR

**Classificação:** Ninjutsu | **Rank:** Rank-S | **Custo:** 24 Chakra
**Tempo de Execução:** 1 Ação | **Alcance:** Toque | **Duração:** Instantânea
**Componentes:** HS, CM, CS | **Palavras-chave:** Ninjutsu, Fuinjutsu

Descrição: Você e até oito criaturas voluntárias que estejam se tocando são transportados para um local onde você colocou um Selo de Chakra previamente. Este local pode ser no plano padrão de existência ou em uma dimensão de bolso que ainda não colapsou.
