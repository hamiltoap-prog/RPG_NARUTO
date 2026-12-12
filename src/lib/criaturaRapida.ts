import { SUMMON_BESTIARY } from '../data/summons'
import { FAUNA_DA_CASA, PROGRESSAO_DA_FAUNA } from '../data/faunaDaCasa'
import { PROGRESSAO_DAS_TRIBOS } from '../data/progressaoDasTribos'
import { JUTSU_CATALOG } from '../data/jutsus'
import { getProficiencyBonus } from '../data/xpTable'
import { tribosDaMesa } from './tribosDaMesa'
import { especieDaTribo, imagemDaInvocacao, nomeDaEspecie, triboEhEnxame } from './especies'
import { normalizeRank } from './jutsuAccess'
import { detalhesDoJutsu } from './npcRapido'
import type { Rng } from './npcRapido'
import { newId } from './id'
import { summonSize } from './summon'
import { ATTRIBUTE_KEYS } from '../types'
import type { Attributes, BestiaryEntry, CreatureKind, Jutsu, JutsuCatalogEntry, Modifiers, SummonCreature, SummonSizeKey } from '../types'

/**
 * Criação rápida de criatura (invocação ou bicho selvagem), pelas tabelas do
 * manual.
 *
 * Cada tribo de invocação traz, em 04b-invocacoes.md, uma tabela de
 * progressão: para cada rank (D a S), o tamanho, os seis atributos, a
 * característica que o rank libera e os jutsus que a criatura tem ("2 Rank-D
 * e 1 Rank-C com a palavra-chave Liberação de Terra"). Antes disto o app só
 * copiava o texto da tribo e o mestre montava o resto na mão.
 *
 * A ficha sai assim:
 *  - **atributos e tamanho**: os da linha do rank (o tamanho pode ser trocado
 *    pelo mestre; aí a imagem, a CA, o PR e o dano acompanham);
 *  - **PV e chakra**: dados do rank × média do dado, como o manual sugere
 *    para criações rápidas ("2d6 resulta em 7 PV");
 *  - **CA**: 6 + bônus de tamanho + modificador de Destreza + proficiência
 *    (a fórmula do manual). Bicho selvagem não tem invocador, então a
 *    proficiência é a do nível da própria criatura;
 *  - **características**: só as liberadas até aquele rank;
 *  - **jutsus**: sorteados no catálogo, na quantidade, no rank e no tipo
 *    que a tabela manda. Rank D não tem jutsu, como no manual.
 *
 * Função pura: o sorteio vem de `rng`.
 */

export const RANKS_DE_CRIATURA = ['D', 'C', 'B', 'A', 'S'] as const
export type RankDeCriatura = (typeof RANKS_DE_CRIATURA)[number]

export const TITULO_DO_RANK: Record<RankDeCriatura, string> = {
  D: 'Soldado',
  C: 'Protetor',
  B: 'Guardião',
  A: 'Nobre',
  S: 'Campeão',
}

/** Que jutsus a tribo usa. Vários = qualquer um deles. */
export type FiltroDeJutsu = 'terra' | 'vento' | 'fogo' | 'agua' | 'medico' | 'veneno' | 'ninjutsu-neutro' | 'genjutsu' | 'taijutsu' | 'bukijutsu'

export const NOME_DO_FILTRO: Record<FiltroDeJutsu, string> = {
  terra: 'Liberação de Terra',
  vento: 'Liberação de Vento',
  fogo: 'Liberação de Fogo',
  agua: 'Liberação de Água',
  medico: 'Médico',
  veneno: 'que causam veneno',
  'ninjutsu-neutro': 'Ninjutsu não-elemental',
  genjutsu: 'Genjutsu',
  taijutsu: 'Taijutsu',
  bukijutsu: 'Bukijutsu',
}

export interface LinhaDeRank {
  rank: RankDeCriatura
  nivel: number
  tamanho: SummonSizeKey
  atributos: Attributes
  /** A característica que ESTE rank libera (soma-se às dos ranks abaixo). */
  caracteristica?: string
  /** Quantos jutsus de cada rank. */
  jutsus: Partial<Record<RankDeCriatura, number>>
  deslocamento: string
}

export interface ProgressaoDaCriatura {
  filtros: FiltroDeJutsu[]
  linhas: LinhaDeRank[]
}

export interface FamiliaDeBicho {
  ficha: SummonCreature
  progressao: ProgressaoDaCriatura
  /** 'manual' = tribo do livro; 'casa' = fauna criada aqui; 'mesa' = tribo criada nesta mesa. */
  origem: 'manual' | 'casa' | 'mesa'
}

export const FAMILIAS: FamiliaDeBicho[] = [
  ...SUMMON_BESTIARY.map((ficha) => ({ ficha, progressao: PROGRESSAO_DAS_TRIBOS[ficha.id], origem: 'manual' as const })),
  ...FAUNA_DA_CASA.map((ficha) => ({ ficha, progressao: PROGRESSAO_DA_FAUNA[ficha.id], origem: 'casa' as const })),
]

/** As famílias do código mais as tribos criadas nesta mesa. */
export function todasAsFamilias(): FamiliaDeBicho[] {
  return [...FAMILIAS, ...tribosDaMesa().map((t) => ({ ficha: t.ficha, progressao: t.progressao, origem: 'mesa' as const }))]
}

export function familiaDoBicho(id: string | undefined): FamiliaDeBicho | undefined {
  return todasAsFamilias().find((f) => f.ficha.id === id)
}

export function linhaDoRank(f: FamiliaDeBicho, rank: RankDeCriatura): LinhaDeRank {
  return f.progressao.linhas.find((l) => l.rank === rank) ?? f.progressao.linhas[0]
}

/* --- Pequenas contas ------------------------------------------------------ */

function semAcento(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

const PALAVRAS_VAZIAS = new Set(['do', 'da', 'de', 'dos', 'das', 'em', 'com', 'a', 'o', 'as', 'os', 'e'])

/** "Implacável (Recarga após descanso...)" → "implacavel"; "(2)" fica. */
function nomeLimpo(s: string): string {
  return semAcento(s)
    .replace(/\((?!\d\))[^)]*\)/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((p) => p && !PALAVRAS_VAZIAS.has(p))
    .join(' ')
}

export function modificador(valor: number): number {
  return Math.floor((valor - 10) / 2)
}

function mediaDosDados(quantos: number, dado: string): number {
  const lados = Number(dado.replace(/\D/g, '')) || 6
  return Math.floor((quantos * (lados + 1)) / 2)
}

/* --- Características ------------------------------------------------------ */

interface Caracteristica {
  titulo: string
  texto: string
}

/** Quebra o texto de características da tribo em blocos "Título:\ndescrição". */
export function caracteristicasDaFicha(texto: string): Caracteristica[] {
  const blocos: Caracteristica[] = []
  for (const linha of texto.split('\n')) {
    const l = linha.trim()
    if (!l || l === '##') continue
    if (/:\s*$/.test(l)) blocos.push({ titulo: l.replace(/:\s*$/, ''), texto: '' })
    else if (blocos.length > 0) blocos[blocos.length - 1].texto += (blocos[blocos.length - 1].texto ? '\n' : '') + l
  }
  return blocos
}

/** O bloco que a tabela chama por este nome (igual; ou, sem igual, o que começa por ele). */
function achaCaracteristica(blocos: Caracteristica[], nome: string): Caracteristica | undefined {
  const alvo = nomeLimpo(nome)
  return blocos.find((b) => nomeLimpo(b.titulo) === alvo) ?? blocos.find((b) => nomeLimpo(b.titulo).startsWith(alvo + ' '))
}

/**
 * As características valendo naquele rank: as liberadas pela tabela até ele.
 * Uma característica do texto que a tabela não cita em rank nenhum vale
 * sempre — melhor sobrar que sumir.
 */
export function caracteristicasNoRank(f: FamiliaDeBicho, rank: RankDeCriatura): Caracteristica[] {
  const blocos = caracteristicasDaFicha(f.ficha.specialFeatures)
  const ate = RANKS_DE_CRIATURA.indexOf(rank)
  const citadas = f.progressao.linhas.map((l) => (l.caracteristica ? achaCaracteristica(blocos, l.caracteristica) : undefined))
  const liberadas = new Set(citadas.filter((_, i) => i <= ate).filter(Boolean))
  return blocos.filter((b) => liberadas.has(b) || !citadas.includes(b))
}

/* --- Jutsus --------------------------------------------------------------- */

function passaNoFiltro(j: JutsuCatalogEntry, filtro: FiltroDeJutsu): boolean {
  const kw = semAcento(j.keywords)
  const cls = semAcento(j.classification)
  switch (filtro) {
    case 'terra':
      return kw.includes('liberacao de terra')
    case 'vento':
      return kw.includes('liberacao de vento')
    case 'fogo':
      return kw.includes('liberacao de fogo')
    case 'agua':
      return kw.includes('liberacao de agua')
    case 'medico':
      return /\bmedico\b/.test(kw)
    case 'veneno':
      return /veneno/.test(semAcento(j.description))
    case 'ninjutsu-neutro':
      return cls === 'ninjutsu' && !kw.includes('liberacao') && !/\bmedico\b/.test(kw)
    case 'genjutsu':
      return cls.includes('genjutsu')
    case 'taijutsu':
      return cls.includes('taijutsu')
    case 'bukijutsu':
      return cls.includes('bukijutsu')
  }
}

/** Jutsus do catálogo que a tribo pode ter, naquele rank. Fora os de clã. */
export function jutsusPossiveis(filtros: readonly FiltroDeJutsu[], rank: RankDeCriatura): JutsuCatalogEntry[] {
  return JUTSU_CATALOG.filter((j) => !j.clanId && normalizeRank(j.rank) === rank && filtros.some((f) => passaNoFiltro(j, f)))
}

function sortearSemRepetir<T>(rng: Rng, lista: readonly T[], quantos: number): T[] {
  const resto = [...lista]
  const out: T[] = []
  while (out.length < quantos && resto.length > 0) out.push(resto.splice(Math.floor(rng() * resto.length), 1)[0])
  return out
}

export function sortearJutsusDaCriatura(rng: Rng, f: FamiliaDeBicho, rank: RankDeCriatura): Jutsu[] {
  const linha = linhaDoRank(f, rank)
  const escolhidos: JutsuCatalogEntry[] = []
  for (const r of RANKS_DE_CRIATURA) {
    const n = linha.jutsus[r] ?? 0
    if (n > 0) escolhidos.push(...sortearSemRepetir(rng, jutsusPossiveis(f.progressao.filtros, r), n))
  }
  return escolhidos.map((j) => ({ id: newId(), name: j.name, details: detalhesDoJutsu(j), chakraCost: j.cost }))
}

/* --- A ficha -------------------------------------------------------------- */

export interface PedidoDeCriatura {
  familiaId: string
  especie?: string
  rank: RankDeCriatura
  /** Sem tamanho, vale o da tabela para o rank. */
  tamanho?: SummonSizeKey
  /** 'summon' para o bestiário de invocações; 'animal' para bicho selvagem. */
  kind?: CreatureKind
  rng?: Rng
  /** Família ainda não registrada (a tribo nova que a IA acabou de criar). */
  familia?: FamiliaDeBicho
}

/** CA pelo manual: 6 + tamanho + Destreza + proficiência. */
export function caDaCriatura(atributos: Attributes, tamanho: SummonSizeKey, nivel: number): number {
  return 6 + summonSize(tamanho).acBonus + modificador(atributos.dexterity) + getProficiencyBonus(nivel)
}

export function gerarCriatura(p: PedidoDeCriatura): Omit<BestiaryEntry, 'id' | 'tableId' | 'createdAt'> | null {
  const f = p.familia ?? familiaDoBicho(p.familiaId)
  if (!f) return null
  const rng = p.rng ?? Math.random
  const linha = linhaDoRank(f, p.rank)
  const tamanho = p.tamanho ?? linha.tamanho
  const t = summonSize(tamanho)
  const ficha = f.ficha
  const especie = especieDaTribo(ficha.id, p.especie)
  const rankIdx = RANKS_DE_CRIATURA.indexOf(p.rank)
  const dados = rankIdx >= 0 ? [2, 4, 6, 8, 10][rankIdx] : 2
  const pv = Math.max(1, mediaDosDados(dados, ficha.hitDie))
  const chakra = mediaDosDados(dados, ficha.chakraDie)
  const atributos = { ...linha.atributos }
  const modificadores = Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, modificador(atributos[k])])) as unknown as Modifiers
  const caracteristicas = caracteristicasNoRank(f, p.rank)
  const jutsus = sortearJutsusDaCriatura(rng, f, p.rank)
  const regraDeJutsu = Object.entries(linha.jutsus)
    .map(([r, n]) => `${n} Rank-${r}`)
    .join(' e ')

  return {
    kind: p.kind ?? 'summon',
    sourceId: ficha.id,
    especie: especie?.id,
    enxame: triboEhEnxame(ficha.id) || undefined,
    size: tamanho,
    summonRank: p.rank,
    name: `${nomeDaEspecie(ficha.name, ficha.id, especie?.id)} (Rank ${p.rank} · ${TITULO_DO_RANK[p.rank]})`,
    imageUrl: imagemDaInvocacao(ficha.id, especie?.id, tamanho),
    description: ficha.description,
    level: linha.nivel,
    attributes: atributos,
    modifiers: modificadores,
    hp: { current: pv, max: pv },
    chakra: { current: chakra, max: chakra },
    armorClass: caDaCriatura(atributos, tamanho, linha.nivel),
    resistancePoints: t.resistancePoints,
    attackModifier: Number(ficha.attackModifier.replace(/[^\d-]/g, '')) || 3,
    attacksText: ficha.naturalWeapons,
    skills: [ficha.skills, `Resistências: ${ficha.saves}`, `Deslocamento: ${linha.deslocamento}`].filter(Boolean).join('\n'),
    specialFeatures: caracteristicas.map((c) => `${c.titulo}:\n${c.texto}`).join('\n'),
    jutsus,
    notes:
      `${ficha.summonType} · Rank ${p.rank} (${TITULO_DO_RANK[p.rank]}), nível ${linha.nivel} · ${dados} DV (${ficha.hitDie}) / ${dados} DC (${ficha.chakraDie}).\n` +
      `Tamanho ${t.name}: PR ${t.resistancePoints}, ataque +${t.attackBonus}, dano ${t.damageDie}.\n` +
      (regraDeJutsu ? `Jutsus pela tabela: ${regraDeJutsu} (${f.progressao.filtros.map((x) => NOME_DO_FILTRO[x]).join(' ou ')}).\n` : 'Rank D: sem jutsus.\n') +
      (f.origem === 'casa'
        ? 'Ficha da casa (fora do manual), no molde das tribos de invocação.'
        : f.origem === 'mesa'
          ? 'Tribo criada nesta mesa; números de uma tribo do manual.'
          : 'Pela tabela da tribo no manual (04b-invocacoes.md).'),
  }
}
