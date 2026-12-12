# Regras básicas

> Base de conhecimento do RPG de Naruto da mesa (app Mesa Ninja). Atributos, testes, perícias, Pontos de Resistência, vantagem, condições, talentos e progressão.
> Gerado em 12/12/2026 a partir de: docs/rules/01-atributos.md, 08-pericias.md, 09-outras-mecanicas.md, 06-progressao.md.
> Em conflito entre arquivos, vale a ordem do arquivo 00 (decisão do mestre > regras da casa > manual).

## Atributos

Fonte: Capítulo 1 ("Personagem"), Capítulo 6 ("Utilizando as Habilidades"). Sistema baseado em Shinobi Handbook 5e / D&D 5e adaptado, com elementos de Old Dragon (Old School).

### Os seis atributos

Força (FOR), Destreza (DES), Constituição (CON), Inteligência (INT), Sabedoria (SAB), Carisma (CAR).

| Atributo | Descrição | Usos mecânicos | Importância |
|---|---|---|---|
| **Força (FOR)** | Atletismo natural, força bruta, poder corporal. | Ajuste de Ataque (bônus/penalidade em ataques corpo-a-corpo, Taijutsu ou armas); Ajuste de Dano (dano corpo-a-corpo). | Taijutsu (combate desarmado) e Bukijutsu (armas). |
| **Destreza (DES)** | Agilidade física, reflexos, equilíbrio. | Ajuste de ataque e surpresa (ataques à distância, proteção contra jogadas de surpresa); Ajuste de Defesa (CA) e Proteção (esquiva/agilidade). | Taijutsu, Bukijutsu, combate de longo alcance. |
| **Constituição (CON)** | Saúde, resistência, força vital. | Ajuste de Pontos de Vida (por dado de vida); Ajuste de proteção (vigor, resistência física, recuperação). | Saúde e Chakra (todos). |
| **Inteligência (INT)** | Acuidade mental, memória, análise. | Ajuste no aprendizado (aprender habilidades especiais, criar/desenvolver jutsus). | Personagens focados em Ninjutsu. |
| **Sabedoria (SAB)** | Consciência, intuição, insight. | Ajuste de proteção (efeitos que afetam mente/vontade/sentidos, ex.: Genjutsu). | Personagens focados em Genjutsu. |
| **Carisma (CAR)** | Confiança, eloquência, liderança. | Ajuste de Reação/Interação (chances de uma criatura ser amigável/hostil, testes de interação social). | Interação social. |

### Bônus de atributo por Clã (resumo — ver 02-clas.md para detalhes)

- **Força (+2):** Hebi, Sarutobi, Kaguya. **Força (+1):** Akimichi, Hoshigaki, Inuzuka.
- **Destreza (+2):** Fuma, Kaguya, Uchiha, Yuki. **Destreza (+1):** Hyūga, Tsuchigumo.
- **Constituição (+2):** Akimichi, Hoshigaki, Uzumaki. **Constituição (+1):** Ryu, Kuru, Hebi, Sarutobi, Kaguya.
- **Inteligência (+2):** Hatake, Nara, Ryu. **Inteligência (+1):** Yuki, Kurama, Uchiha, Yamanaka.
- **Sabedoria (+2):** Hyūga, Inuzuka, Tsuchigumo, Kurama, Kuru. **Sabedoria (+1):** Aburame, Fuma.
- **Carisma (+2):** Aburame, Yamanaka, Kurama. **Carisma (+1):** Hatake, Nara.

> Nota: essa lista aparece no "Sumário da Pontuação de Habilidade" do Capítulo 1 e cita clãs (Hebi, Kaguya, Fuma/Fūma, Yuki, Ryu, Kuru, Hoshigaki, Tsuchigumo) que **não têm ficha completa** no Capítulo 2 (só Fūma tem ficha completa; os demais citados aqui não aparecem com clã dedicado no restante do documento, exceto Hatake, Hyūga, Inuzuka, Kurama, Nara, Sarutobi, Uchiha, Uzumaki, Yamanaka, Aburame, Akimichi, e "Sem Clã"). Ver 00-observacoes.md.

### Determinação dos valores de atributo (Etapa 3 da criação de personagem)

Duas opções:

1. **Matriz Padrão (Equilibrada):** distribua os valores **15, 14, 13, 12, 10, 8** entre os seis atributos como preferir.
2. **Rolagem Aleatória:** role **4d6**, some os três maiores, repita 5 vezes (total de 6 números), distribua entre os atributos.

Depois de atribuir os valores, aplique os bônus do Clã escolhido.

### Tabela de Modificadores

| Pontuação | Modificador | Pontuação | Modificador |
|---|---|---|---|
| 1 | −5 | 16–17 | +3 |
| 2–3 | −4 | 18–19 | +4 |
| 4–5 | −3 | 20–21 | +5 |
| 6–7 | −2 | 22–23 | +6 |
| 8–9 | −1 | 24–25 | +7 |
| 10–11 | 0 | 26–27 | +8 |
| 12–13 | +1 | 28–29 | +9 |
| 14–15 | +2 | 30 | 10 |

(A tabela de origem lista o valor 30 com modificador literal "10", sem o sinal, enquanto todas as outras linhas usam "+N" — erro de digitação. O app calcula pela fórmula `(pontuação − 10) ÷ 2` arredondada para baixo, que dá **+10** para 30, igual às demais linhas. Ver 00-observacoes.md.)

Você não pode aumentar um atributo acima de **20** através de melhorias normais (Aumento de Atributo / Melhoria de Valor de Atributo de classe), exceto por certas características especiais de clã/classe que citam um teto de 22 (ex.: "Eu Perfeito" do Especialista em Taijutsu, "Inigualável" do Especialista em Armas etc., que elevam o teto especificamente para aqueles atributos).

### Pontos de Vida (PV) e Pontos de Chakra (PC)

- **Tipo de Dado:** definido pela Classe (ex.: d6, d8, d10, d12) — um Dado de Vida e um Dado de Chakra por classe.
- **Nível 1:** PV = valor máximo do Dado de Vida + Modificador de Constituição. PC = valor máximo do Dado de Chakra + Modificador de Constituição.
- **Níveis superiores:** rola-se (ou usa-se a média) o Dado de Vida/Chakra + Modificador de Constituição, por nível.
- Dados de Vida/Chakra podem ser gastos para recuperar os respectivos pontos durante um descanso (a mecânica exata de "gastar dados durante o descanso" não está detalhada em nenhuma seção dedicada "Descansando" explícita — ver 00-observacoes.md e 09-outras-mecanicas.md).

### Bônus de Proficiência

- Nível 1 = **+3** (não +2 como em D&D 5e padrão). Cresce conforme a tabela de progressão (ver 06-progressao.md).
- Aplica-se a: jogadas de ataque com armas/jutsu com proficiência; Testes de Habilidade e Testes de Resistência com proficiência; Testes de Habilidade com ferramentas com proficiência.
- Nunca se aplica mais de uma vez à mesma rolagem, mesmo que múltiplas fontes sugiram isso.
- Pode ser modificado (dobrado ou reduzido à metade) por certas características antes de ser aplicado.

### Classe de Armadura (CA)

CA base = **10 + Bônus de Armadura + Modificador de Destreza + metade do Bônus de Proficiência (arredondado para baixo)**.

- Armadura leve: soma o modificador de Destreza total (sem limite).
- Armadura média: soma o modificador de Destreza até um máximo (geralmente +2, ver tabela de armaduras).
- Armadura pesada: não soma modificador de Destreza.
- Sem armadura, Especialista em Taijutsu: CA = 13 + Modificador de Destreza + Modificador de Sabedoria (Defesa Desarmada, característica de classe).

### Testes de Atributo, Testes de Resistência e Pontos de Resistência (PR)

Ver 09-outras-mecanicas.md para o sistema completo (o sistema usa "Pontos de Resistência" como CD variável por nível/classe em vez de uma CD fixa de 10-20 como em D&D padrão).

### Perícias

Ver 08-pericias.md para a lista completa de perícias por atributo.

## Perícias (Skills)

Fonte: Capítulo 6 ("Utilizando as Habilidades"), seção "Os Seis Atributos e Perícias".

As perícias representam o foco do treinamento do shinobi e estão diretamente ligadas aos seis atributos.

### Lista completa por atributo

#### Força (FOR)
Vital para especialistas em Taijutsu e Bukijutsu.
- **Atletismo:** escalada, salto ou natação difíceis.
- **Taijutsu:** aptidão física e conhecimento em manobras de combate corporal.
- **Bukijutsu:** aptidão física e conhecimento em manejo de armas.

#### Destreza (DES)
Define a CA e a capacidade de esquiva.
- **Acrobacia:** equilíbrio em superfícies instáveis, saltos, fintas.
- **Prestidigitação:** malabarismo manual — plantar/ocultar objetos, bater carteiras.
- **Furtividade:** esconder-se ou mover-se sem ser notado.

#### Constituição (CON)
Define PV e PC.
- **Controle de Chakra:** capacidade de manipular/focar energia espiritual e física, inclusive em disputas de jutsu.

#### Inteligência (INT)
Atributo principal do Especialista em Ninjutsu.
- **Ofícios (Crafting):** avaliar, criar ou reparar itens tecnológicos/arquitetônicos.
- **História:** artefatos, clãs, culturas, eventos passados.
- **Investigação:** deduzir localizações, identificar pontos fracos, coletar pistas.
- **Natureza:** terrenos, fauna, flora, ciclos naturais.
- **Ninjutsu:** criar, reconhecer e aprimorar técnicas de Ninjutsu.

#### Sabedoria (SAB)
Crucial para Especialistas em Genjutsu e Ninjas Médicos.
- **Lidar com Animais (Manejo de Animais):** acalmar animais domesticados, manobras montado.
- **Genjutsu:** manipular, criar ou dissipar ilusões que afetam os sentidos.
- **Intuição:** determinar intenções verdadeiras, detectar mentiras.
- **Medicina:** diagnosticar doenças, estabilizar companheiros moribundos.
- **Percepção:** agudeza dos sentidos para notar presenças/detalhes ocultos.
- **Sobrevivência:** rastrear alvos, caçar, guiar o grupo em ambientes perigosos.

#### Carisma (CAR)
Afeta interações sociais e reações de NPCs.
- **Enganação (Deception):** esconder a verdade verbalmente ou por ações.
- **Intimidação:** influenciar via ameaças/presença física.
- **Atuação (Performance):** talento para entretenimento — música, dança, oratória.
- **Persuasão:** influenciar de forma amigável/diplomática.

### Aquisição e uso

- Proficiência em perícias vem do **Clã**, da **Classe** e do **Histórico**.
- Com proficiência, soma-se o **Bônus de Proficiência** (começa em +3 no nível 1) ao Teste de Atributo.
- **Especialista:** alguns personagens podem dobrar o bônus de proficiência em perícias específicas (ex.: recurso "Perícias Autodidatas" do Clã Sem Clã).

### Tabela-resumo

| Atributo | Perícias |
|---|---|
| Força | Atletismo, Taijutsu, Bukijutsu |
| Destreza | Acrobacia, Prestidigitação, Furtividade |
| Constituição | Controle de Chakra |
| Inteligência | Ofícios, História, Investigação, Natureza, Ninjutsu |
| Sabedoria | Lidar com Animais, Genjutsu, Intuição, Medicina, Percepção, Sobrevivência |
| Carisma | Enganação, Intimidação, Atuação, Persuasão |

**Total: 18 perícias** listadas explicitamente nesta seção. (Note-se que "Discernimento" aparece como proficiência de Clã em alguns clãs, ex.: Hyūga e Kurama — provavelmente sinônimo/variante de "Intuição" no texto; ver 00-observacoes.md.)

## Outras Mecânicas Centrais

Fontes: Capítulo 3 ("Personalidade & Histórico"), Capítulo 6 ("Utilizando as Habilidades"), Capítulo 7 ("Missões e Exploração"), Capítulo 14 ("Seção do Mestre"), Capítulo 15 ("Aliados e Adversários").

### Vantagem e Desvantagem

- **Vantagem:** role 2d20, use o **maior**.
- **Desvantagem:** role 2d20, use o **menor**.
- Vantagem e desvantagem simultâneas se anulam (rola-se 1d20 normal).

### Pontos de Resistência (PR) — o "CD variável" do sistema

Diferente de um sistema tradicional com CD fixa (10–20), este sistema usa **Pontos de Resistência (PR)**, um valor que **diminui conforme o personagem sobe de nível** (definido na tabela de progressão de cada Classe — coluna "Pontos de Resistência"), representando a crescente facilidade do personagem em ter sucesso.

**Teste de Atributo:** 1d20 + Modificador do atributo relevante (+ Bônus de Proficiência, se proficiente) ≥ PR do próprio personagem = sucesso.

**Teste de Resistência:** mesma fórmula, usado como reação forçada contra perigos (armadilhas, efeitos de jutsu). Soma-se o Bônus de Proficiência apenas se a classe for proficiente naquele teste específico.

Exemplos do manual: Genin nível 3 (bônus +3) tentando abrir porta selada com Genjutsu: sem proficiência rola 1d20; com proficiência em Genjutsu rola 1d20+3. Chunin nível 6 (bônus +4, Mod. SAB +3, PR 14) resistindo a Genjutsu: sem proficiência 1d20+3 ≥ 14; com proficiência em Genjutsu 1d20+3+4 ≥ 14.

#### Pontos de Resistência Temporários

Condições (Envenenado, Exausto etc.) aplicam **Pontos de Resistência Temporários** (tipicamente **+5**) ao PR necessário para o teste relacionado, tornando-o mais difícil. Ver tabela completa na seção Condições abaixo.

### Condições

Uma condição dura até ser anulada ou pela duração especificada. Múltiplos efeitos da mesma condição têm durações independentes, mas normalmente não pioram — exceto Sangramento, Lento, Queimado, Atordoado (ou similares), que podem ter graus (ex.: "Queimado 3").

| Condição | Efeito resumido | PR Temp. |
|---|---|---|
| **Frenesi** | Ataca a criatura mais próxima toda rodada (usa todos os ataques extras); desvantagem em Sabedoria; falha automática em habilidade/resistência de Inteligência; imune a Enfeitiçado/Amedrontado; termina se ninguém visível/audível em 18m. | +5 (Sabedoria) |
| **Sangramento** | 1d4 dano necrótico no fim do turno; Medicina (Sabedoria) com desvantagem para estancar; cresce +1d4 por reaplicação. | +5 (testes medicinais) |
| **Cego** | Falha automática em testes que exigem visão; ataques contra você têm vantagem; seus ataques têm desvantagem. | — |
| **Queimado** | 1d10 dano de fogo no início do turno por 1 min; ação apaga; imunes a fogo são imunes. | +5 (testes com fogo) |
| **Enfeitiçado** | Não pode atacar/prejudicar quem o enfeitiçou; o feiticeiro tem vantagem em interação social. | +5 (Sabedoria) |
| **Atordoado** | Só 1 Ação de Movimento OU 1 Ação Padrão; sem ação bônus/reação; dura até início do próx. turno. | +5 (movimentação) |
| **Surdo** | Falha automática em testes que exigem audição. | — |
| **Envenenado** | 1d6 dano de veneno no início do turno; até 5 aplicações (+1d6 cada, máx. 5d6); reaplicação não reseta duração salvo indicado. | +5 (todos) |
| **Exaustão** | 6 níveis: 1 desvantagem em habilidade; 2 velocidade ½; 3 desvantagem em ataque/testes; 4 PV máx. ½; 5 velocidade 0; 6 morte. Descanso longo com comida/água reduz 1 nível. | +5 (nível 3+) |
| **Amedrontado** | Desvantagem em testes/ataques enquanto vê a fonte do medo; não pode se aproximar voluntariamente dela. | +5 (todos) |
| **Agarrado** | Velocidade 0, sem bônus de velocidade; termina se agarrador incapacitado ou removido do alcance. | +5 (Destreza) |
| **Incapacitado** | Não pode realizar ações nem reações. | N/A |
| **Invisível** | Impossível de ver sem sentido especial; detectável por ruído/rastro; ataques contra você desvantagem, seus ataques vantagem. | — |
| **Paralisado** | Incapacitado, não se move/fala; falha automática em FOR/DES; ataques contra você têm vantagem; acerto a <2m é crítico automático. | N/A (falha automática FOR/DES) |
| **Petrificado** | Vira substância sólida, peso ×10, para de envelhecer; incapacitado, inconsciente do entorno; falha auto FOR/DES; resistência a todo dano; imune a veneno/doença. | N/A |
| **Caído** | Só rasteja (a menos que se levante); desvantagem em corpo a corpo e à distância >9m; ataques a 2m têm vantagem, senão desvantagem. | — |
| **Restrito** | Velocidade 0; ataques contra você vantagem, seus ataques desvantagem. | +5 (Destreza) |
| **Choque** | Velocidade ½; sem reações; resistência/imunidade a Raio = mesma para esta condição. | +5 (todos) |
| **Lento** | Velocidade ½, CA −2; sem reações; só 1 ação OU ação bônus (nunca ambas); nunca mais de 1 ataque/turno. | +5 (Destreza) |
| **Estupefato** | Incapacitado, não se move, fala com dificuldade; falha automática FOR/DES; ataques contra você vantagem. | N/A |
| **Inconsciente** | Incapacitado, não se move/fala, sem ciência do entorno; larga itens e cai; falha auto FOR/DES; acerto a <2m é crítico automático. | N/A |
| **Enfraquecido** | Metade do dano corpo a corpo; desvantagem em teste/resistência FOR e DES; velocidade −3m (mín. metade da base). | +5 (Força e Destreza) |

### Talentos

Ver 06-progressao.md (talentos ganhos nos níveis 4, 8, 12, 16, 19; lista de talentos-base incluída lá).

### Personalidade & Histórico

#### Elementos de personagem
Nome, Sexo (sem bônus/penalidade mecânica — livre escolha, incluindo não-binário), Altura e Peso, Outras Características Físicas, Características Pessoais, Ideais, Vínculos, Falhas.

#### Vontade do Fogo

Mecânica de recompensa por boa interpretação (fiel a traços/ideais/vínculos/falhas). O Mestre decide quando concede e qual o benefício exato (sem regra fixa de bonificação):

- Vantagem ou +5 em uma jogada de ataque.
- Vantagem ou +5 em um teste de atributo (o texto-fonte repete esta linha duas vezes seguidas, sem trazer um segundo benefício distinto — duplicação de cópia; mantida uma só vez. Ver 00-observacoes.md).
- Alterar levemente a cena a seu favor.
- Ganhar uma Reação imediata, mesmo usando habilidade/jutsu que normalmente exigiria ação padrão.
- Obter uma percepção/pista imediata.
- Sucesso automático em um teste de atributo contra a morte.

Um jogador com Vontade do Fogo pode abrir mão dela para conceder Vontade do Fogo a outro jogador que tenha feito algo notável.

#### Históricos (10 no total)

Cada histórico concede 2 perícias (ou escolhas) e um pacote de equipamento inicial + Ryo.

| Histórico | Perícias | Ferramentas | Equipamento/Ryo |
|---|---|---|---|
| **Encantador** | 2 entre Acrobacia, Intuição, Atuação, Prestidigitação | Kit de Disfarce | Item pessoal, figurino, 150 Ryō |
| **Gênio** | 2 entre Taijutsu, Ninjutsu, Genjutsu | 1 à escolha | Bingo Book, 3 Pergaminhos em Branco (Ninjutsu/Genjutsu), 100 Ryō |
| **Incansável** | 1 à escolha | 1 à escolha | Pesos corporais 25kg+, 3 livros de estratégias, 150 Ryō |
| **Eremita** | 2 entre Lidar com Animais, História, Medicina, Natureza | 1 entre Kit de Venenos, Medicina, Rastreamento | Diário, cobertor de inverno, roupas comuns, kit de herbalismo, 75 Ryō |
| **Líder** | 3 entre Enganação, História, Investigação, Persuasão | — | Roupas finas, herança, 100 Ryō |
| **Nobre** | 2 entre Enganação, Intuição, História, Persuasão | — | Roupas finas, emblema do clã, 250 Ryō |
| **Estudante** | Acrobacia, História + 1 entre Ninjutsu/Genjutsu/Taijutsu | 1 à escolha | Roupas comuns, livro de ensinamentos, 1 Pergaminho de Jutsu em Branco, carta do mestre, 75 Ryō |
| **Viajante** | Intuição, Percepção | — | Roupas de viajante, jogo, mapa mal desenhado, joia (10 Ryō), bolsa com 90 Ryō |
| **Encrenqueiro** | Enganação, Prestidigitação | Kit de Disfarce, Kit de Falsificação | Roupas finas/comuns, kit de disfarce, 75 Ryō |
| **Menino de Rua** | 2 entre Enganação, Intuição, Prestidigitação, Furtividade | Kit de Disfarce, Kit de Segurança | Mapa da vila natal, objeto de valor sentimental, roupas básicas, 100 Ryō |

### Missões e Exploração

#### Time Shinobi
Composição típica: Ninja Caçador (armadilhas/infiltração), Ninja Médico (cura), Especialista em Taijutsu/Armas (combate direto), Especialista em Ninjutsu (técnicas elementares). Grupos atípicos também são válidos.

#### Carga e Equipamento

| FOR | Sem carga até... | Carga leve (−1m) | Carga pesada (−2m) | Carga máxima (1m só) |
|---|---|---|---|---|
| 3 | 10 kg | 10 kg | 20 kg | 30 kg |
| 4–8 | 20 kg | 20 kg | 30 kg | 50 kg |
| 9–12 | 30 kg | 30 kg | 50 kg | 70 kg |
| 13–15 | 40 kg | 40 kg | 70 kg | 90 kg |
| 16–17 | 50 kg | 50 kg | 80 kg | 100 kg |
| 18–20 | 60 kg | 60 kg | 100 kg | 120 kg |
| 20–22 | 90 kg | 90 kg | 130 kg | 150 kg |

Peso máximo suportável = carga pesada × 1.5.

#### Movimentação

- **Andar sobre água / correr por paredes:** gasta 1 PC, dura até 1 hora.
- **Viagens longas:** Mestre rola d% ao fim de cada dia em terreno perigoso para saber se o grupo se perdeu.

#### Exploração (Tabela de Terreno)

| Terreno | Penalidade (m) | Chance de se perder | Chance de achar comida |
|---|---|---|---|
| Planície | — | 15% | 60% |
| Colina | −1 | 30% | 60% |
| Montanha | −4 | 30% | 40% |
| Pântano | −3 | 50% | 50% |
| Geleira | −2 | 50% | 30% |
| Deserto | −2 | 50% | 15% |
| Floresta | +1 | 30% | 30% |
| Trilha | +2 | 5% | 20% |
| Estrada | — | 0% | 10% |

#### Luz e Visibilidade

- Penumbra: 5% de chance de estar furtivo; Escuridão total: 10% (Ninja Caçador soma esses valores à Furtividade).
- Bastão Luminoso/tocha: raio de 10m, 1h.
- Byakugan ativo: Visão de Chakra (enxerga sistema circulatório, detecta armadilhas ilusórias). Visão no Escuro: enxerga como penumbra, em tons de cinza.

#### Portas, Selos e Armadilhas

| Tipo | Localiza | Desarma |
|---|---|---|
| Porta Secreta/Selos | >15 no d20; Uchiha/Hyūga: passivo >12, ativo >10 (com jutsu ocular) | >18 no d20; Mestre Estrategista: >15 |
| Armadilhas | >15 no d20; Uchiha/Hyūga (jutsu ocular ativo) ou Mestre Estrategista: >10 | >18 no d20; Mestre Estrategista: >15 |

*Filosofia Old School: identificar/desarmar não é uma simples rolagem — o jogador deve descrever a ação exata do personagem.*

#### Contratando Apoio Tático

| Função | Preço |
|---|---|
| Não combatente | 5 Ryo |
| Bucha de Canhão | 5 Ryo |
| Especialistas | 10 Ryo |
| Espião | 125 Ryo |

### Seção do Mestre (Capítulo 14)

#### Filosofia
"Abrace o Caos Ninja" (arbitrar ações criativas imprevisíveis); "Foco no Raciocínio, Não nos Dados" (descrever ações, não só rolar perícia); "Gerenciamento de Recursos" (Pílulas, PC, itens luminosos — mundo não é balanceado, invasões precipitadas têm consequências mortais).

#### Tesouros e Ryōs

| Item | Valor |
|---|---|
| Diamante azul, esmeralda, rubi | 1.000 Ryo |
| Pérola, topázio | 700 Ryo |
| Âmbar | 500 Ryo |
| Jade, obsidiana, ágata | 100 Ryo |
| Turquesa, ônix, cristal rosa, quartzo | 50 Ryo |
| Pulseiras/tornozeleiras de prata | 50 Ryo |
| Medalhão/camafeu de ouro | 100 Ryo |
| Pingentes/brincos/broches de platina | 200 Ryo |
| Braceletes de ouro c/ pedras | 500 Ryo |
| Colares de platina/ouro c/ gemas | 1000 Ryo |
| Coroas/cetros de ouro c/ gemas | 1500 Ryo |

#### Itens Aprimorados por Chakra

Podem ser **Ordeiros** (efeito de tabela 1d10) ou **Caóticos** (tabela 1d6 com Efeito 1 positivo + Efeito 2 negativo, ambos ativos simultaneamente):

**Tabela de Efeito dos Itens Ordeiros (1d10):**
1. Dobra deslocamento por 1 rodada, 1x/dia.
2. Aura que perturba concentração em 10m de raio por 1 rodada, 3x/dia.
3. 1d6 dano de liberação elemental ao acertar (1d10 em crítico).
4. Ganha características do chakra de quem o porta.
5. Lança Estilo Relâmpago: Teia de Aranha 3x/dia.
6. Reage a itens/lugares afetados com chakra.
7. Retorna às mãos do portador se arremessada.
8. Lança o jutsu Luz à vontade.
9. 2d6 dano elemental ao acertar (2d8 em raio de 10m em crítico).
10. Vira arma dançante que luta ao lado do portador por até 3 turnos (ação bônus extra por turno).

**Tabela de Efeito dos Itens Caóticos (1d6 — Efeito 1 positivo / Efeito 2 negativo):**
1. Paralisa inimigo atingido por 1 rodada 3x/dia (Constituição nega) / falha crítica ou 3 falhas seguidas paralisam o portador.
2. +2 dano contra um tipo de criatura / perde poderes temporariamente se não matar esse tipo em 1 semana.
3. Descarga de Relâmpago em crítico (ação bônus, 3d6) / falha crítica causa 3d6 em 6m de raio no portador (Destreza reduz à metade).
4. Drena metade do chakra restante do alvo em crítico, 3x/dia / falha crítica drena metade do chakra do portador.
5. Conjura Yokai de chakra para lutar 2 rodadas, 3x/dia / 50% de chance do Yokai se voltar contra o conjurador.
6. Decapita o alvo em crítico / decapita o portador em falha crítica.

#### Pergaminhos de Jutsus

- **Pergaminho de Jutsu Selado:** usa o jutsu 1 vez, independente de rank/elemento do personagem, custando só 2 de chakra.
- **Pergaminho de Estudo de Novo Jutsu:** aprende a técnica durante tempo de inatividade (a critério do Mestre quanto ao tempo/impacto no descanso).
- Ao encontrar: 1d4 define o tipo (1–2 Selado, 3–4 Estudo); depois 1d100 define o Rank (0–34 D, 35–59 C, 60–79 B, 80–94 A, 95–100 S).

#### Saque e Espólios (Tabela 1d100)

| 1d100 | Item |
|---|---|
| 1–8 | Arma Comum |
| 9–17 | Armadura Comum |
| 18–24 | Arma Aprimorada com Chakra — Ordeira |
| 25–30 | Arma Aprimorada com Chakra — Caótica |
| 31–40 | Armadura Aprimorada com Chakra — Ordeira |
| 41–50 | Armadura Aprimorada com Chakra — Caótica |
| 51–55 | Ferramenta Médica |
| 56–60 | Ferramentas Explosivas *(a tabela-fonte mostra "66-60", faixa impossível; a anterior termina em 55 e a seguinte começa em 61, então a única faixa que fecha o 1d100 sem buraco é 56–60 — ver 00-observacoes.md)* |
| 61–65 | Ferramentas Utilitárias |
| 66–75 | Pílulas de Chakra |
| 76–85 | Pílulas de Sangue |
| 86–99 | Pergaminho |
| 100 | Outro item raro aprimorado por Chakra |

### Aliados e Adversários (Capítulo 15 — construção de NPCs para o Mestre)

#### NPCs do dia a dia
Atributo 8 é a média absoluta; a maioria de civis/guardas/mercadores nunca passa do nível 4.

#### Aliados
Dois caminhos: construir como Personagem de Jogador (PV/PC médios, sem limitação normal de Rank de Jutsu conhecido) ou como Adversário (mais simples).

#### Adversário — perfil
Nível; Função; Rank (Lacaio/Padrão/Elite/Solo); CA; PV; PC; Velocidade; Bônus de Ataque; Dano; Modificadores de Atributo (até +10, diferente de jogadores); Iniciativa; Traços; Habilidades; Jutsu. Categorias de Ataque: Comuns, Incomuns, de Poder, de Jutsu, de Condição, de Massacre, de Recarga.

**Construindo um Adversário (6 etapas):** 1) Escolher Nível; 2) Atribuir Função; 3) Atribuir Traços (máx. 2); 4) Habilidades de Função; 5) Atribuir Jutsu; 6) Personalização.

**Funções de Combate:** Controlador; Defensor; Espreitador; Batedor; Conjurador; Atacante; Suporte.

#### Lacaios, Elites e Solos

| Rank | CA | Bônus Ataque | PV | Dano | PC | Salvaguardas | XP | Iniciativa | Extra |
|---|---|---|---|---|---|---|---|---|---|
| **Lacaio (Minion)** | −2 | −2 | 1–5 | ×0,2 | — | −2 | ×0,25 | −2 | 4 lacaios = 1 padrão |
| **Padrão** | — | — | — | — | — | — | ×1 | — | — |
| **Elite** | +2 | +2 | ×1,5 | ×1,1 | ×1,5 | +1 | ×2 | +2 | 1–2 Ações Lendárias/rodada; equivale a 2 padrão |
| **Solo** | +4 | +2 | ×(Nº Jogadores+1) | ×1,2 | ×(Nº Jogadores) | +2 | ×4 | +4 | 3–4 Ações Lendárias/rodada; Transição de Fase aos 60%/30% PV |

**Combate por Fases:** Solos removem efeitos negativos e entram em "transição" (cena cinematográfica) aos 60% e 30% de vida — jogadores não sofrem dano nem agem durante a transição. Podem trocar de bloco de estatísticas por forma, dividindo o PV total.

**Níveis de Adversário (limites de Jutsu, para evitar dano explosivo):**

| Nível do Adversário | Rank Máx. de Jutsu | Máx. de Jutsus |
|---|---|---|
| 0–1 | E e D | 3–5 |
| 2 | C | 7 |
| 3 | B | 9 |
| 4 | A | 11 |
| 5–8 | S | 13–20 |

**Ataques e Jutsus Livres:** adversários podem improvisar ataques na hora — ataque físico usa bônus/dano do nível; "Jutsu Livre" = Dano por Ação × 1,5.

**Ataques de Condição:** em vez de dano, aplicam condição (Cego, Envenenado, Caído etc.) em acerto. Recuperação: gastar Ação, fazer Salvaguarda, ou esperar X rodadas.
- **Condições Agravantes:** algumas pioram com o tempo em falhas sucessivas (ex.: Lento → Imobilizado → Paralisado); sucesso encerra.

**Dano Contínuo:** em vez de dano direto, aplica dano por rodada igual ao dano normal do ataque. Recuperação: Ação, Salvaguarda (fim do turno), ou esperar 2–4 rodadas.

**Ataques em Área:** origem + tamanho, geralmente entre 2m e 6m (a menos que a criatura seja excepcionalmente grande).

**Ataques de Movimento:**

| Tipo | Descrição |
|---|---|
| Puxar | Alvo puxado em linha reta na sua direção. |
| Empurrar | Alvo empurrado para longe em linha reta. |
| Deslizar | Alvo movido em uma direção geral. |
| Direto | Alvo movido instantaneamente (teletransporte). |

Distância típica: 3–9m. *Nota do Mestre: evitar "golpes baixos" que movam jogadores para morte certa sem chance de defesa.*

**Ataques de Recursos** (drenam em vez de ferir):

| Tipo | Efeito |
|---|---|
| Exaustão | +1 nível de exaustão |
| Salvaguardas de Morte | falha automática em salvaguarda contra a morte |
| Dados de Vida | perde 1 dado de vida |
| Pontos de Chakra | perde X pontos de chakra |
| Dados de Chakra | perde 1 dado de chakra |
| Ryo | perde dinheiro/riqueza |

### Sistema de Invocação (Kuchiyose)

Ver **04b-invocacoes.md** para a doutrina completa e as 17 criaturas detalhadas (o sistema de invocação é tecnicamente parte do capítulo de Ninjutsu, mas está separado aqui por ser um subsistema extenso e autocontido).

## Progressão de Personagem

Fonte: Capítulo 1 ("Personagem", seção "Evolução do Personagem" / "Para Além do 1º Nível"), Capítulo 4 (tabelas de progressão por classe — ver 03-classes.md), Capítulo 14 ("Seção do Mestre", "Evolução Shinobi (XP)").

### Tabela de Avanço do Personagem (XP → Nível → Bônus de Proficiência)

| Pontos de Experiência | Nível | Bônus de Proficiência |
|---|---|---|
| 0 | 1 | +3 |
| 300 | 2 | +3 |
| 900 | 3 | +3 |
| 2.700 | 4 | +4 |
| 6.500 | 5 | +4 |
| 14.000 | 6 | +4 |
| 23.000 | 7 | +5 |
| 34.000 | 8 | +5 |
| 48.000 | 9 | +5 |
| 64.000 | 10 | +6 |
| 85.000 | 11 | +6 |
| 100.000 | 12 | +6 |
| 120.000 | 13 | +7 |
| 140.000 | 14 | +7 |
| 165.000 | 15 | +7 |
| 195.000 | 16 | +8 |
| 225.000 | 17 | +8 |
| 265.000 | 18 | +8 |
| 305.000 | 19 | +9 |
| 355.000 | 20 | +9 |

Nota: o bônus de proficiência **começa em +3 no nível 1** (diferente do padrão D&D 5e, que começa em +2).

### Início da carreira

- Personagem normalmente começa no **Nível 1** com **0 XP**.
- Mestre pode permitir começar em nível superior (registrar o XP mínimo daquele nível e todos os elementos concedidos pela Classe até esse nível).

### O que se ganha ao subir de nível

- **Recursos de Classe/Clã:** conforme a tabela de progressão de cada Classe (ver 03-classes.md) e do Clã (características nos níveis 1º, 3º, 7º, 11º, 15º, 18º — ver 02-clas.md).
- **1 Dado de Vida adicional** e **1 Dado de Chakra adicional**: rola-se ambos e soma-se aos máximos de PV e PC, respectivamente (mais o Modificador de Constituição, conforme a fórmula de PV/PC da classe).
- **Aumento de Valor de Habilidade / Talento:** nos níveis **4, 8, 12, 16 e 19**, aumenta um atributo em +1 (não pode passar de 20 por esta via) — em algumas classes, a característica dá a opção de escolher um Talento no lugar (ex.: Mestre Estrategista nos níveis 12/16/19: "Aumento de Atributo / Talento").
- **Bônus de Proficiência:** aumenta conforme a Tabela de Avanço acima.
- **Jutsus Conhecidos e Maior Rank de Jutsu:** crescem conforme a tabela de progressão de cada classe — padrão comum: Rank-D disponível desde o 1º nível, Rank-C a partir do 5º, Rank-B a partir do 9º, Rank-A a partir do 13º, Rank-S a partir do 17º (idêntico nas 8 classes).

### XP — como o Mestre concede (Capítulo 14, "Seção do Mestre")

Sistema misto:

- **XP Coletivo de Batalha:** somado ao fim da sessão, com base em adversários derrotados ou objetivos de missão cumpridos.
- **XP Individual:** concedido por boa interpretação do Nindō (Caminho Ninja), ideias estratégicas brilhantes, ou atos de heroísmo usando a Vontade do Fogo.

### Faixas de nível por "posto" shinobi (guia para NPCs — Capítulo 15)

| Posto | Faixa de Nível |
|---|---|
| Genin Médio | 1–4 |
| Chunin Médio | 5–8 |
| Jonin Médio | 9–12 |
| Kage (maioria) | 13–15 |
| Shinobi Lendários | 16–20 |

Civis/guardas/mercadores comuns raramente passam do nível 4; a maioria das pessoas comuns nunca excede 12 em 2+ atributos, com 8 sendo a média absoluta.

### Talentos (Capítulo 6, "Evoluindo Talentos")

- Ganha-se um novo Talento ao atingir os níveis **4, 8, 12, 16 e 19** (na maioria das classes, junto com o Aumento de Atributo — ver observação em 00-observacoes.md sobre se é "e/ou" ou cumulativo).
- Lista de Talentos do manual-base (não exaustiva — Mestres/jogadores são encorajados a criar novos):
  - **Estudo Avançado:** aprende 1 Jutsu de um Rank acessível (ou superior, com permissão do Mestre).
  - **Linhagem Sanguínea Latente (máx. 2 clãs):** acesso à lista de jutsus até Rank-C e características de nível 1/3/7 de um clã (exceto "Sem Clã").
  - **Treinamento de Cão Ninja** (requer Clã Inuzuka): PV/PC do companheiro +2× Bônus de Proficiência.
  - **Especialista em Selos de Mão:** ataques de Ninjutsu/Genjutsu à distância não sofrem desvantagem a até 2m de um inimigo.
  - **Eficiência de Chakra Aprimorada:** um Jutsu conhecido tem custo −2 (mín. 1).
  - **Mestre das Sombras** (requer Jutsus de Clone): clones se movem ao dobro da distância, têm mais PV, podem realizar ações bônus/reações independentes.
  - **Liberação de Natureza:** desbloqueia afinidade com um dos 5 elementos, permitindo aprender jutsus com aquela palavra-chave.

### Progressão de Missão / Rank de missão

O Rank do Jutsu está associado ao Rank das Missões que um shinobi realiza (D, C, B, A, S — ver 04-jutsus.md, seção "Rank").
