/**
 * Sorteio de encontros com a fauna do lugar.
 *
 * O mestre diz onde o grupo está (país e tipo de região) e o app sorteia:
 * primeiro SE há encontro (chance, padrão 50%), depois UM bicho da fauna da
 * região — nunca uma mistura de espécies —, quantos vêm e o rank de cada um.
 *
 * O perigo parte do nível médio do grupo e o mestre sobe ou desce à vontade.
 * Num bando, a maioria fica no rank base, alguns vêm um abaixo e, às vezes,
 * um alfa vem um acima. Quanto mais forte o rank, menor o bando: Rank S é
 * sempre um bicho só.
 *
 * Tudo aqui é função pura com `rng`, para a checagem repetir o sorteio.
 */
import { RANKS_DE_CRIATURA, TITULO_DO_RANK, familiaDoBicho } from './criaturaRapida'
import type { RankDeCriatura } from './criaturaRapida'
import { especieDaTribo, nomeDaEspecie } from './especies'

type Rng = () => number

export const REGIOES = [
  { id: 'floresta', nome: 'Floresta' },
  { id: 'montanha', nome: 'Montanha' },
  { id: 'campos', nome: 'Campos e plantações' },
  { id: 'agua-doce', nome: 'Rios, lagos e pântanos' },
  { id: 'mar', nome: 'Mar e costa' },
  { id: 'deserto', nome: 'Deserto' },
  { id: 'neve', nome: 'Neve e tundra' },
  { id: 'cavernas', nome: 'Cavernas e ruínas' },
  { id: 'estrada', nome: 'Estrada e trilha' },
  { id: 'cidade', nome: 'Cidade e vilarejo' },
] as const
export type RegiaoId = (typeof REGIOES)[number]['id']

/** Um bicho que pode aparecer numa região. */
export interface BichoDaRegiao {
  familiaId: string
  especie?: string
  /** Quanto maior, mais comum. */
  peso: number
  /** Tamanho do bando no Rank D; ranks mais altos vêm em menos. */
  bando: [number, number]
}

const b = (familiaId: string, especie: string | undefined, peso: number, min: number, max: number): BichoDaRegiao => ({
  familiaId,
  especie,
  peso,
  bando: [min, max],
})

/**
 * A fauna de cada região. Só bichos que têm ficha (tribo do manual ou fauna
 * da casa) — peixe, molusco, ave marinha e bicho miúdo ficaram de fora porque
 * não são encontro de combate.
 */
export const FAUNA_DAS_REGIOES: Record<RegiaoId, BichoDaRegiao[]> = {
  floresta: [
    b('cachorro-lobo', 'lobo', 6, 2, 5),
    b('cachorro-lobo', 'raposa', 4, 1, 3),
    b('javali', 'javali', 5, 1, 4),
    b('cervo', 'cervo', 5, 2, 5),
    b('urso', 'urso', 3, 1, 2),
    b('macaco-primata', 'macaco', 4, 2, 5),
    b('cobra', 'cobra', 4, 1, 2),
    b('aranha', 'aranha', 3, 1, 3),
    b('enxame-de-insetos', 'vespa', 2, 1, 2),
    b('enxame-de-insetos', 'abelha', 2, 1, 2),
    b('tigre-le-o', 'tigre', 2, 1, 2),
    b('falc-o-aves-predadoras', 'coruja', 2, 1, 2),
    b('sapo', 'sapo', 2, 1, 3),
  ],
  montanha: [
    b('boi-carneiro', 'cabra', 5, 2, 5),
    b('boi-carneiro', 'carneiro', 3, 2, 4),
    b('falc-o-aves-predadoras', 'aguia', 4, 1, 2),
    b('falc-o-aves-predadoras', 'harpia', 2, 1, 2),
    b('urso', 'urso', 4, 1, 2),
    b('cachorro-lobo', 'lobo', 5, 2, 5),
    b('lagarto', 'lagarto', 3, 1, 3),
    b('tigre-le-o', 'tigre', 2, 1, 1),
  ],
  campos: [
    b('boi-carneiro', 'boi', 4, 2, 4),
    b('lebre-coelho', 'coelho', 5, 2, 6),
    b('rato', 'rato', 4, 3, 6),
    b('enxame-de-insetos', 'gafanhoto', 4, 1, 3),
    b('cachorro-lobo', 'raposa', 3, 1, 3),
    b('cachorro-lobo', 'cachorro', 3, 2, 4),
    b('falc-o-aves-predadoras', 'falcao', 3, 1, 2),
    b('javali', 'javali', 3, 1, 3),
    b('cervo', 'cervo', 2, 2, 4),
    b('cobra', 'cobra', 2, 1, 2),
  ],
  'agua-doce': [
    b('sapo', 'sapo', 6, 2, 5),
    b('crocodilo', 'crocodilo', 4, 1, 3),
    b('tartaruga', 'tartaruga', 3, 1, 3),
    b('falc-o-aves-predadoras', 'garca', 3, 1, 3),
    b('lagarto', 'salamandra', 3, 1, 3),
    b('enxame-de-insetos', 'libelula', 3, 1, 2),
    b('lesma', 'lesma', 3, 1, 3),
    b('cobra', 'cobra', 2, 1, 2),
  ],
  mar: [
    b('tubar-o', 'tubarao', 5, 1, 4),
    b('polvo', 'polvo', 3, 1, 2),
    b('caranguejo', 'caranguejo', 5, 2, 5),
    b('tartaruga', 'tartaruga', 3, 1, 3),
    b('crocodilo', 'crocodilo', 1, 1, 2),
  ],
  deserto: [
    b('escorpiao', 'escorpiao', 6, 1, 4),
    b('camelo', 'camelo', 3, 2, 4),
    b('lagarto', 'lagarto', 5, 1, 3),
    b('cobra', 'cobra', 4, 1, 2),
    b('falc-o-aves-predadoras', 'falcao', 2, 1, 2),
    b('rato', 'rato', 2, 3, 6),
  ],
  neve: [
    b('cachorro-lobo', 'lobo', 6, 2, 5),
    b('cachorro-lobo', 'raposa', 3, 1, 3),
    b('urso', 'urso', 4, 1, 2),
    b('boi-carneiro', 'cabra', 2, 2, 4),
    b('falc-o-aves-predadoras', 'coruja', 2, 1, 2),
  ],
  cavernas: [
    b('aranha', 'aranha', 5, 1, 4),
    b('rato', 'rato', 5, 3, 6),
    b('cobra', 'cobra', 3, 1, 2),
    b('lesma', 'lesma', 3, 1, 3),
    b('lagarto', 'lagarto', 3, 1, 3),
    b('urso', 'urso', 2, 1, 1),
    b('enxame-de-insetos', 'besouro-rinoceronte', 2, 1, 2),
  ],
  // Onde o povo anda, bicho é raro: o encontro ali costuma ser de gente.
  estrada: [
    b('cachorro-lobo', 'cachorro', 4, 2, 4),
    b('cachorro-lobo', 'lobo', 2, 2, 4),
    b('javali', 'javali', 2, 1, 3),
    b('cobra', 'cobra', 2, 1, 2),
    b('falc-o-aves-predadoras', 'falcao', 1, 1, 2),
  ],
  cidade: [
    b('rato', 'rato', 5, 3, 6),
    b('cachorro-lobo', 'cachorro', 4, 2, 4),
  ],
}

/**
 * Onde cada país costuma ter encontro e que bichos são a cara dele (pela
 * fauna da ficha do país). O bicho típico fica três vezes mais comum —
 * "familia" vale para todas as espécies, "familia:especie" só para aquela.
 */
export const REGIOES_DO_PAIS: Record<string, { regioes: RegiaoId[]; tipicos: string[] }> = {
  fogo: { regioes: ['floresta', 'campos', 'agua-doce'], tipicos: ['cervo', 'javali', 'cachorro-lobo:raposa', 'macaco-primata', 'sapo', 'cobra'] },
  vento: { regioes: ['deserto', 'cavernas'], tipicos: ['escorpiao', 'lagarto', 'cobra', 'camelo', 'falc-o-aves-predadoras'] },
  terra: { regioes: ['montanha', 'cavernas'], tipicos: ['boi-carneiro:cabra', 'falc-o-aves-predadoras:aguia', 'urso', 'cachorro-lobo:lobo', 'lagarto'] },
  agua: { regioes: ['mar', 'agua-doce'], tipicos: ['tubar-o', 'polvo', 'caranguejo', 'tartaruga'] },
  relampago: { regioes: ['montanha', 'neve'], tipicos: ['falc-o-aves-predadoras', 'boi-carneiro', 'urso'] },
  nevoa: { regioes: ['mar', 'agua-doce', 'floresta'], tipicos: ['tubar-o', 'tartaruga', 'sapo', 'crocodilo'] },
  som: { regioes: ['agua-doce', 'floresta'], tipicos: ['falc-o-aves-predadoras:garca', 'sapo'] },
  chuva: { regioes: ['agua-doce', 'floresta'], tipicos: ['sapo', 'lagarto:salamandra'] },
  grama: { regioes: ['campos', 'floresta'], tipicos: ['enxame-de-insetos', 'lebre-coelho', 'cachorro-lobo:raposa', 'cobra'] },
  urso: { regioes: ['floresta', 'montanha'], tipicos: ['urso', 'cachorro-lobo:lobo', 'falc-o-aves-predadoras'] },
  ferro: { regioes: ['neve', 'montanha'], tipicos: ['cachorro-lobo', 'urso'] },
  termais: { regioes: ['montanha', 'floresta', 'agua-doce'], tipicos: ['macaco-primata', 'cervo', 'falc-o-aves-predadoras:garca'] },
  mel: { regioes: ['campos', 'floresta'], tipicos: ['enxame-de-insetos:abelha'] },
  passaros: { regioes: ['floresta', 'montanha'], tipicos: ['falc-o-aves-predadoras'] },
  onda: { regioes: ['mar'], tipicos: ['caranguejo'] },
  cachoeira: { regioes: ['agua-doce', 'floresta'], tipicos: ['sapo', 'enxame-de-insetos:libelula'] },
  ilhas_mar: { regioes: ['mar'], tipicos: ['tartaruga', 'caranguejo'] },
}

/** Chave estável de um bicho da região, para o mestre ligar e desligar. */
export function chaveDoBicho(x: Pick<BichoDaRegiao, 'familiaId' | 'especie'>): string {
  return x.especie ? `${x.familiaId}:${x.especie}` : x.familiaId
}

export function ehTipicoDoPais(x: BichoDaRegiao, pais: string | undefined): boolean {
  const tipicos = pais ? (REGIOES_DO_PAIS[pais]?.tipicos ?? []) : []
  return tipicos.includes(x.familiaId) || tipicos.includes(chaveDoBicho(x))
}

/** A fauna da região já com o peso do país e sem os bichos que o mestre tirou. */
export function faunaPossivel(regiao: RegiaoId, pais?: string, fora: readonly string[] = []): (BichoDaRegiao & { tipico: boolean })[] {
  return (FAUNA_DAS_REGIOES[regiao] ?? [])
    .filter((x) => !fora.includes(chaveDoBicho(x)))
    .map((x) => {
      const tipico = ehTipicoDoPais(x, pais)
      return { ...x, tipico, peso: tipico ? x.peso * 3 : x.peso }
    })
}

export function nomeDoBicho(x: Pick<BichoDaRegiao, 'familiaId' | 'especie'>): string {
  const f = familiaDoBicho(x.familiaId)
  if (!f) return x.familiaId
  return nomeDaEspecie(f.ficha.name, f.ficha.id, especieDaTribo(f.ficha.id, x.especie)?.id)
}

/** Rank que combina com o nível médio do grupo (nível do rank do manual: D 2, C 4, B 6, A 8, S 10). */
export function rankDoGrupo(nivelMedio: number): RankDeCriatura {
  if (nivelMedio >= 10) return 'S'
  if (nivelMedio >= 8) return 'A'
  if (nivelMedio >= 6) return 'B'
  if (nivelMedio >= 4) return 'C'
  return 'D'
}

/** Sobe/desce um rank, sem passar de D nem de S. */
export function mudarRank(rank: RankDeCriatura, passos: number): RankDeCriatura {
  const i = RANKS_DE_CRIATURA.indexOf(rank) + passos
  return RANKS_DE_CRIATURA[Math.max(0, Math.min(RANKS_DE_CRIATURA.length - 1, i))]
}

/** O bando encolhe com o rank: D inteiro, C ¾, B ½, A ⅓, S um só. */
export function bandoNoRank(bando: [number, number], rank: RankDeCriatura): [number, number] {
  const fator = { D: 1, C: 0.75, B: 0.5, A: 1 / 3, S: 0 }[rank]
  if (fator === 0) return [1, 1]
  const max = Math.max(1, Math.ceil(bando[1] * fator))
  const min = Math.max(1, Math.min(max, Math.ceil(bando[0] * fator)))
  return [min, max]
}

export interface IndividuoDoEncontro {
  rank: RankDeCriatura
  /** O alfa do bando (um rank acima). */
  alfa?: boolean
}

export interface EncontroSorteado {
  familiaId: string
  especie?: string
  nome: string
  tipico: boolean
  rankBase: RankDeCriatura
  individuos: IndividuoDoEncontro[]
}

export interface PedidoDeEncontro {
  regiao: RegiaoId
  pais?: string
  nivelDoGrupo: number
  /** Passos acima (+) ou abaixo (−) do rank do grupo. */
  ajuste?: number
  /** 0 a 100. */
  chance?: number
  /** Bichos que o mestre tirou do sorteio (chaveDoBicho). */
  fora?: readonly string[]
  /** Ignora a chance: sorteia um bicho de qualquer jeito. */
  forcar?: boolean
  rng?: Rng
}

function sortearPorPeso<T extends { peso: number }>(rng: Rng, itens: readonly T[]): T | undefined {
  const total = itens.reduce((s, x) => s + x.peso, 0)
  if (total <= 0) return undefined
  let r = rng() * total
  for (const x of itens) {
    r -= x.peso
    if (r < 0) return x
  }
  return itens[itens.length - 1]
}

/** Os ranks de um bando: a maioria no base, alguns um abaixo, às vezes um alfa acima. */
export function ranksDoBando(rng: Rng, base: RankDeCriatura, quantos: number): IndividuoDoEncontro[] {
  const lista: IndividuoDoEncontro[] = []
  const temAlfa = quantos >= 3 && base !== 'S' && rng() < 0.35
  for (let i = 0; i < quantos; i++) {
    if (i === 0 && temAlfa) {
      lista.push({ rank: mudarRank(base, 1), alfa: true })
      continue
    }
    // O primeiro do bando (sem alfa) fica sempre no base: o encontro tem a
    // força que o mestre pediu.
    const abaixo = i > 0 && base !== 'D' && rng() < 0.3
    lista.push({ rank: abaixo ? mudarRank(base, -1) : base })
  }
  return lista
}

/** `null` = não houve encontro (a chance não bateu ou a região ficou sem bicho). */
export function sortearEncontro(p: PedidoDeEncontro): EncontroSorteado | null {
  const rng = p.rng ?? Math.random
  const chance = Math.max(0, Math.min(100, p.chance ?? 50))
  if (!p.forcar && rng() * 100 >= chance) return null
  const bicho = sortearPorPeso(rng, faunaPossivel(p.regiao, p.pais, p.fora))
  if (!bicho) return null
  const rankBase = mudarRank(rankDoGrupo(p.nivelDoGrupo), p.ajuste ?? 0)
  const [min, max] = bandoNoRank(bicho.bando, rankBase)
  const quantos = min + Math.floor(rng() * (max - min + 1))
  return {
    familiaId: bicho.familiaId,
    especie: bicho.especie,
    nome: nomeDoBicho(bicho),
    tipico: bicho.tipico,
    rankBase,
    individuos: ranksDoBando(rng, rankBase, quantos),
  }
}

/** "2 Rank C · Protetor, 1 Rank B · Guardião (alfa)" */
export function resumoDoBando(individuos: readonly IndividuoDoEncontro[]): string {
  const grupos = new Map<string, number>()
  for (const x of individuos) {
    const k = `${x.rank}${x.alfa ? '*' : ''}`
    grupos.set(k, (grupos.get(k) ?? 0) + 1)
  }
  return [...grupos.entries()]
    .sort((a, b) => RANKS_DE_CRIATURA.indexOf(b[0][0] as RankDeCriatura) - RANKS_DE_CRIATURA.indexOf(a[0][0] as RankDeCriatura))
    .map(([k, n]) => {
      const r = k[0] as RankDeCriatura
      return `${n}× Rank ${r} · ${TITULO_DO_RANK[r]}${k.endsWith('*') ? ' (alfa)' : ''}`
    })
    .join(', ')
}

/** Nível médio do grupo (arredondado para baixo; grupo vazio conta como nível 1). */
export function nivelMedio(niveis: readonly number[]): number {
  const validos = niveis.filter((n) => Number.isFinite(n) && n > 0)
  if (validos.length === 0) return 1
  return Math.floor(validos.reduce((s, n) => s + n, 0) / validos.length)
}
