/**
 * Fauna da casa: bichos que aparecem nos países do mapa do mundo mas não
 * têm ficha no manual (o manual só traz as 17 tribos de invocação).
 *
 * Seguem o MESMO molde das tribos (04b-invocacoes.md): ficha com tipo,
 * dados de vida e de chakra, resistências, perícias, armas naturais,
 * modificador de ataque e características; e uma tabela de progressão de
 * Rank D a S com tamanho, atributos, a característica que cada rank libera
 * e os jutsus. Os números ficam na mesma faixa das tribos parecidas (o
 * Crocodilo perto do Tubarão, o Escorpião perto da Aranha etc.).
 *
 * São regra da casa: servem ao Bestiário, ao sorteio de encontros e também
 * à Invocação do jogador (num grupo à parte; o mestre libera o pedido).
 */
import type { SummonCreature } from '../types'
import type { ProgressaoDaCriatura } from '../lib/criaturaRapida'

export const FAUNA_DA_CASA: SummonCreature[] = [
  {
    id: 'cervo',
    name: 'Cervo',
    description:
      'Ariscos e atentos, os cervos vivem em manadas nas florestas e campos. Fogem ao primeiro sinal de perigo, mas um macho acuado na época do cio investe com os chifres sem medo de ninguém.',
    summonType: 'Leal',
    hitDie: 'd8',
    chakraDie: 'd10',
    saves: 'Destreza, Sabedoria',
    skills: 'Olfato Aguçado\nAudição Aguçada\nPercepção\nAtletismo',
    naturalWeapons:
      'Chifres\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano perfurante = Dado de Dano + Atributo de Força.\nCoice\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano contundente = Dado de Dano + Atributo de Força.',
    attackModifier: '+6',
    specialFeatures:
      'Fuga Veloz:\nVocê pode usar a ação Disparada como ação bônus.\nInvestida com Chifres:\nSe você se mover pelo menos 6 metros em linha reta e acertar um ataque com Chifres no mesmo turno, o alvo deve ser bem-sucedido em um teste de resistência de Força ou ficará caído.\nAtaque Múltiplo:\nVocê pode realizar até dois ataques usando suas Armas Naturais.\nSenhor da Floresta:\nAliados a até 9 metros de você possuem vantagem em testes de Percepção e não podem ser surpreendidos.',
  },
  {
    id: 'escorpiao',
    name: 'Escorpião',
    description:
      'Caçadores do deserto, escondidos sob a areia durante o dia. Prendem a presa com as pinças e terminam o serviço com o ferrão — e os maiores carregam veneno bastante para derrubar um shinobi experiente.',
    summonType: 'Incessante',
    hitDie: 'd8',
    chakraDie: 'd10',
    saves: 'Destreza, Constituição',
    skills: 'Visão às Cegas: 3 metros\nSentido Sísmico: 9 metros\nFurtividade\nPercepção',
    naturalWeapons:
      'Pinças\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano contundente = Dado de Dano + Atributo de Força.\nFerrão\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano perfurante = Dado de Dano + Atributo de Destreza.',
    attackModifier: '+6',
    specialFeatures:
      'Pinça:\nAo acertar com Pinças uma criatura do seu tamanho ou menor, ela fica agarrada.\nFerrão Venenoso:\nQuando o Ferrão causa dano, o alvo deve realizar um teste de resistência de Constituição. Em caso de falha, fica envenenado.\nAtaque Múltiplo:\nVocê pode realizar até dois ataques usando suas Armas Naturais.\nCarapaça:\nVocê possui resistência a dano cortante.\nVeneno Paralisante:\nSe o alvo falhar no teste do Ferrão Venenoso por 5 ou mais, fica paralisado até o fim do seu próximo turno.',
  },
  {
    id: 'camelo',
    name: 'Camelo',
    description:
      'Teimosos e incansáveis, os camelos atravessam o deserto dias a fio sem água. Raramente atacam, mas um camelo assustado morde, cospe e dá coices que derrubam um homem.',
    summonType: 'Leal',
    hitDie: 'd10',
    chakraDie: 'd8',
    saves: 'Constituição, Sabedoria',
    skills: 'Sobrevivência\nAtletismo\nPercepção',
    naturalWeapons:
      'Mordida\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano perfurante = Dado de Dano + Atributo de Força.\nCoice\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano contundente = Dado de Dano + Atributo de Força.',
    attackModifier: '+5',
    specialFeatures:
      'Resistente ao Deserto:\nVocê ignora a exaustão por calor e sede e possui vantagem em testes de Constituição contra o calor.\nCuspe:\nComo ação bônus, cospe numa criatura a até 3 metros: ela deve ser bem-sucedida em um teste de resistência de Destreza ou ficará cega até o fim do seu próximo turno.\nAtaque Múltiplo:\nVocê pode realizar até dois ataques usando suas Armas Naturais.\nCoice Poderoso:\nAo acertar um Coice, o alvo é empurrado 3 metros e deve ser bem-sucedido em um teste de resistência de Força ou ficará caído.\nAndarilho das Dunas:\nVocê ignora terreno difícil de areia e neve, e aliados montados em você também.',
  },
  {
    id: 'crocodilo',
    name: 'Crocodilo',
    description:
      'Imóveis como troncos à beira d’água, os crocodilos esperam a presa chegar perto demais. A mordida não solta, e o giro da morte arrasta qualquer um para o fundo.',
    summonType: 'Bestial',
    hitDie: 'd12',
    chakraDie: 'd6',
    saves: 'Força, Constituição',
    skills: 'Prender a Respiração: 30 minutos\nFurtividade\nPercepção\nAtletismo',
    naturalWeapons:
      'Mordida\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano perfurante = Dado de Dano + Atributo de Força.\nCauda\nAtaque Corpo a Corpo com Arma Natural: alcance 3 metros, um alvo.\nDano contundente = Dado de Dano + Atributo de Força.',
    attackModifier: '+7',
    specialFeatures:
      'Emboscada da Margem:\nO primeiro ataque que você faz saindo de dentro d’água é feito com vantagem.\nMandíbula de Ferro:\nAo acertar com Mordida uma criatura do seu tamanho ou menor, ela fica agarrada. Enquanto agarra, você só pode morder esse alvo.\nAtaque Múltiplo:\nVocê pode realizar até dois ataques usando suas Armas Naturais.\nGiro da Morte:\nComo uma ação, a criatura que você agarra sofre o dano da Mordida em dobro e fica caída.\nÁpice:\nO Crocodilo realiza acerto crítico com Mordida com resultados 17, 18, 19 ou 20.',
  },
  {
    id: 'caranguejo',
    name: 'Caranguejo',
    description:
      'Nas costas e nos mangues vivem caranguejos do tamanho de um cão — e, dizem os pescadores, alguns do tamanho de um barco. A carapaça para lâminas e as pinças partem ossos.',
    summonType: 'Astuto',
    hitDie: 'd10',
    chakraDie: 'd8',
    saves: 'Força, Constituição',
    skills: 'Visão às Cegas: 9 metros\nRespiração Aquática\nFurtividade\nAtletismo',
    naturalWeapons:
      'Pinças\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano contundente = Dado de Dano + Atributo de Força.',
    attackModifier: '+6',
    specialFeatures:
      'Carapaça:\nVocê possui resistência a dano cortante.\nPinça:\nAo acertar com Pinças uma criatura do seu tamanho ou menor, ela fica agarrada. Você pode agarrar até duas criaturas.\nAtaque Múltiplo:\nVocê pode realizar até dois ataques usando suas Armas Naturais.\nCorte Duplo:\nSe os dois ataques de Pinças acertarem o mesmo alvo no turno, ele sofre 2d6 de dano cortante adicional.\nFortaleza:\nVocê recebe +2 na CA e resistência a dano perfurante.',
  },
  {
    id: 'polvo',
    name: 'Polvo',
    description:
      'Inteligente e esquivo, o polvo muda de cor para sumir no fundo do mar e solta tinta quando é encontrado. Os gigantes das águas profundas afundam barcos inteiros com os tentáculos.',
    summonType: 'Astuto',
    hitDie: 'd8',
    chakraDie: 'd10',
    saves: 'Destreza, Inteligência',
    skills: 'Visão no Escuro: 18 metros\nRespiração Aquática\nFurtividade\nPercepção\nPrestidigitação',
    naturalWeapons:
      'Tentáculos\nAtaque Corpo a Corpo com Arma Natural: alcance 3 metros, um alvo.\nDano contundente = Dado de Dano + Atributo de Força.\nBico\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano perfurante = Dado de Dano + Atributo de Força.',
    attackModifier: '+6',
    specialFeatures:
      'Nuvem de Tinta (Recarga após descanso curto ou longo):\nComo ação bônus, solta uma nuvem de tinta de 3 metros de raio à sua volta debaixo d’água. A área fica escura até o fim do seu próximo turno.\nTentáculos:\nAo acertar com Tentáculos uma criatura do seu tamanho ou menor, ela fica agarrada. Você pode agarrar até duas criaturas.\nCamuflagem:\nVocê possui vantagem em testes de Furtividade e pode se esconder mesmo levemente encoberto.\nAtaque Múltiplo:\nVocê pode realizar até dois ataques usando suas Armas Naturais.\nConstrição:\nComo uma ação, cada criatura que você agarra sofre 4d6 de dano contundente.',
  },
]

const A = (s: number, d: number, c: number, i: number, w: number, ch: number) => ({
  strength: s,
  dexterity: d,
  constitution: c,
  intelligence: i,
  wisdom: w,
  charisma: ch,
})
const J = { C: { D: 2 }, B: { D: 2, C: 1 }, A: { C: 2, B: 1 }, S: { B: 2, A: 1 } }

export const PROGRESSAO_DA_FAUNA: Record<string, ProgressaoDaCriatura> = {
  cervo: {
    filtros: ['ninjutsu-neutro', 'genjutsu'],
    linhas: [
      { rank: 'D', nivel: 2, tamanho: 'M', atributos: A(14, 16, 12, 6, 14, 8), caracteristica: 'Fuga Veloz', jutsus: {}, deslocamento: '15m' },
      { rank: 'C', nivel: 4, tamanho: 'M', atributos: A(15, 17, 13, 6, 14, 8), caracteristica: 'Investida com Chifres', jutsus: J.C, deslocamento: '15m' },
      { rank: 'B', nivel: 6, tamanho: 'G', atributos: A(17, 18, 14, 8, 16, 10), caracteristica: 'Ataque Múltiplo', jutsus: J.B, deslocamento: '18m' },
      { rank: 'A', nivel: 8, tamanho: 'G', atributos: A(19, 20, 16, 8, 16, 10), jutsus: J.A, deslocamento: '18m' },
      { rank: 'S', nivel: 10, tamanho: 'E', atributos: A(21, 22, 18, 10, 18, 12), caracteristica: 'Senhor da Floresta', jutsus: J.S, deslocamento: '22m' },
    ],
  },
  escorpiao: {
    filtros: ['veneno'],
    linhas: [
      { rank: 'D', nivel: 2, tamanho: 'P', atributos: A(10, 14, 12, 4, 10, 4), caracteristica: 'Pinça', jutsus: {}, deslocamento: '9m' },
      { rank: 'C', nivel: 4, tamanho: 'M', atributos: A(12, 15, 14, 4, 10, 4), caracteristica: 'Ferrão Venenoso', jutsus: J.C, deslocamento: '9m' },
      { rank: 'B', nivel: 6, tamanho: 'M', atributos: A(14, 16, 16, 6, 12, 4), caracteristica: 'Ataque Múltiplo', jutsus: J.B, deslocamento: '12m' },
      { rank: 'A', nivel: 8, tamanho: 'G', atributos: A(16, 17, 18, 6, 12, 6), caracteristica: 'Carapaça', jutsus: J.A, deslocamento: '12m' },
      { rank: 'S', nivel: 10, tamanho: 'E', atributos: A(20, 18, 20, 6, 14, 6), caracteristica: 'Veneno Paralisante', jutsus: J.S, deslocamento: '15m' },
    ],
  },
  camelo: {
    filtros: ['terra', 'vento'],
    linhas: [
      { rank: 'D', nivel: 2, tamanho: 'M', atributos: A(16, 10, 16, 4, 12, 6), caracteristica: 'Resistente ao Deserto', jutsus: {}, deslocamento: '12m' },
      { rank: 'C', nivel: 4, tamanho: 'G', atributos: A(17, 10, 17, 4, 12, 6), caracteristica: 'Cuspe', jutsus: J.C, deslocamento: '12m' },
      { rank: 'B', nivel: 6, tamanho: 'G', atributos: A(18, 11, 18, 6, 13, 6), caracteristica: 'Ataque Múltiplo', jutsus: J.B, deslocamento: '12m' },
      { rank: 'A', nivel: 8, tamanho: 'G', atributos: A(20, 12, 20, 6, 14, 8), caracteristica: 'Coice Poderoso', jutsus: J.A, deslocamento: '15m' },
      { rank: 'S', nivel: 10, tamanho: 'E', atributos: A(22, 12, 22, 8, 14, 8), caracteristica: 'Andarilho das Dunas', jutsus: J.S, deslocamento: '15m' },
    ],
  },
  crocodilo: {
    filtros: ['agua'],
    linhas: [
      { rank: 'D', nivel: 2, tamanho: 'M', atributos: A(15, 10, 13, 4, 10, 5), caracteristica: 'Emboscada da Margem', jutsus: {}, deslocamento: '9m (Nado 12m)' },
      { rank: 'C', nivel: 4, tamanho: 'G', atributos: A(17, 10, 15, 4, 10, 5), caracteristica: 'Mandíbula de Ferro', jutsus: J.C, deslocamento: '9m (Nado 12m)' },
      { rank: 'B', nivel: 6, tamanho: 'G', atributos: A(19, 10, 17, 6, 12, 6), caracteristica: 'Ataque Múltiplo', jutsus: J.B, deslocamento: '9m (Nado 15m)' },
      { rank: 'A', nivel: 8, tamanho: 'E', atributos: A(22, 11, 19, 6, 12, 6), caracteristica: 'Giro da Morte', jutsus: J.A, deslocamento: '12m (Nado 15m)' },
      { rank: 'S', nivel: 10, tamanho: 'GG', atributos: A(25, 12, 22, 8, 14, 8), caracteristica: 'Ápice', jutsus: J.S, deslocamento: '12m (Nado 18m)' },
    ],
  },
  caranguejo: {
    filtros: ['agua'],
    linhas: [
      { rank: 'D', nivel: 2, tamanho: 'P', atributos: A(12, 10, 14, 2, 10, 3), caracteristica: 'Carapaça', jutsus: {}, deslocamento: '9m (Nado 9m)' },
      { rank: 'C', nivel: 4, tamanho: 'M', atributos: A(14, 11, 16, 2, 10, 3), caracteristica: 'Pinça', jutsus: J.C, deslocamento: '9m (Nado 9m)' },
      { rank: 'B', nivel: 6, tamanho: 'G', atributos: A(16, 11, 18, 4, 12, 4), caracteristica: 'Ataque Múltiplo', jutsus: J.B, deslocamento: '12m (Nado 9m)' },
      { rank: 'A', nivel: 8, tamanho: 'E', atributos: A(19, 12, 20, 4, 12, 4), caracteristica: 'Corte Duplo', jutsus: J.A, deslocamento: '12m (Nado 12m)' },
      { rank: 'S', nivel: 10, tamanho: 'GG', atributos: A(22, 12, 22, 6, 14, 6), caracteristica: 'Fortaleza', jutsus: J.S, deslocamento: '15m (Nado 12m)' },
    ],
  },
  polvo: {
    filtros: ['agua', 'genjutsu'],
    linhas: [
      { rank: 'D', nivel: 2, tamanho: 'P', atributos: A(10, 16, 12, 10, 10, 4), caracteristica: 'Nuvem de Tinta', jutsus: {}, deslocamento: '3m (Nado 12m)' },
      { rank: 'C', nivel: 4, tamanho: 'M', atributos: A(13, 17, 13, 12, 12, 4), caracteristica: 'Tentáculos', jutsus: J.C, deslocamento: '3m (Nado 12m)' },
      { rank: 'B', nivel: 6, tamanho: 'G', atributos: A(16, 18, 14, 13, 12, 5), caracteristica: 'Camuflagem', jutsus: J.B, deslocamento: '6m (Nado 15m)' },
      { rank: 'A', nivel: 8, tamanho: 'E', atributos: A(19, 19, 16, 14, 13, 6), caracteristica: 'Ataque Múltiplo', jutsus: J.A, deslocamento: '6m (Nado 18m)' },
      { rank: 'S', nivel: 10, tamanho: 'GG', atributos: A(22, 20, 18, 15, 14, 6), caracteristica: 'Constrição', jutsus: J.S, deslocamento: '6m (Nado 18m)' },
    ],
  },
}
