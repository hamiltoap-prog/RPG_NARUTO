import type { JutsuCatalogEntry } from '../types'

/**
 * Filtros do seletor de jutsus (ver components/SeletorDeJutsu).
 *
 * O catálogo tem 631 jutsus, e a ficha os mostrava num menu suspenso sem
 * filtro nenhum. Aqui cada jutsu ganha três etiquetas que o jogador entende
 * de cara — tipo, elemento e rank — tiradas da categoria e do rank que o
 * manual já traz:
 *  - "Ninjutsu - Estilo Fogo" → tipo Ninjutsu, elemento Fogo;
 *  - "Jutsu de Clã" (ou um jutsu com clã dono) → tipo Clã;
 *  - "Rank C" e "Rank-C" são o mesmo rank C.
 */

export const TIPO_CLA = 'Clã'
/** Ordem dos tipos no seletor; o que não estiver aqui (categoria da casa) vem depois. */
export const ORDEM_DOS_TIPOS = ['Ninjutsu', 'Genjutsu', 'Taijutsu', 'Bukijutsu', TIPO_CLA]
export const ELEMENTOS_DO_FILTRO = ['Fogo', 'Água', 'Vento', 'Terra', 'Relâmpago'] as const
export const RANKS_DO_FILTRO = ['E', 'D', 'C', 'B', 'A', 'S'] as const
/** Elemento "sem elemento": Ninjutsu que não é de Liberação. */
export const SEM_ELEMENTO = 'nenhum'

export function tipoDoJutsu(j: Pick<JutsuCatalogEntry, 'category' | 'clanId'>): string {
  if (j.clanId || j.category === 'Jutsu de Clã') return TIPO_CLA
  return j.category.split(' - ')[0].trim() || j.category
}

export function elementoDoJutsu(j: Pick<JutsuCatalogEntry, 'category'>): string | undefined {
  const m = /Estilo\s+(.+)$/i.exec(j.category)
  return m ? m[1].trim() : undefined
}

export function rankDoJutsu(j: Pick<JutsuCatalogEntry, 'rank'>): string {
  const m = /Rank[\s-]*([EDCBAS])\b/i.exec(j.rank)
  return m ? m[1].toUpperCase() : j.rank
}

function semAcento(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

export interface FiltroDeJutsu {
  busca?: string
  /** '' = todos; um de ORDEM_DOS_TIPOS ou uma categoria da casa. */
  tipo?: string
  /** '' = todos; um de ELEMENTOS_DO_FILTRO, ou SEM_ELEMENTO. */
  elemento?: string
  /** '' = todos; letra do rank. */
  rank?: string
  /** '' = todos os clãs; um clanId. Só vale com tipo Clã. */
  cla?: string
  /** Só os jutsus da casa (escritos pela mesa). */
  soDaCasa?: boolean
}

export function filtrarJutsus(
  lista: readonly JutsuCatalogEntry[],
  f: FiltroDeJutsu,
  ehDaCasa: (nome: string) => boolean = () => false,
): JutsuCatalogEntry[] {
  const termos = semAcento(f.busca ?? '')
    .split(/\s+/)
    .filter(Boolean)
  return lista.filter((j) => {
    if (f.tipo && tipoDoJutsu(j) !== f.tipo) return false
    if (f.elemento) {
      const el = elementoDoJutsu(j)
      if (f.elemento === SEM_ELEMENTO ? el !== undefined : el !== f.elemento) return false
    }
    if (f.rank && rankDoJutsu(j) !== f.rank) return false
    if (f.cla && f.tipo === TIPO_CLA && j.clanId !== f.cla) return false
    if (f.soDaCasa && !ehDaCasa(j.name)) return false
    if (termos.length) {
      // Todas as palavras precisam aparecer: "agua dragao" acha o Dragão de Água.
      const texto = semAcento(`${j.name} ${j.keywords} ${j.description}`)
      if (!termos.every((t) => texto.includes(t))) return false
    }
    return true
  })
}

/** Ordem da lista: os da casa primeiro, depois rank (E → S) e nome; quem casa pelo nome vem antes. */
export function ordenarJutsus(lista: readonly JutsuCatalogEntry[], busca = '', ehDaCasa: (nome: string) => boolean = () => false): JutsuCatalogEntry[] {
  const b = semAcento(busca.trim())
  const peso = (j: JutsuCatalogEntry) => (b && semAcento(j.name).includes(b) ? 0 : 1)
  const ordemRank = (j: JutsuCatalogEntry) => {
    const i = (RANKS_DO_FILTRO as readonly string[]).indexOf(rankDoJutsu(j))
    return i < 0 ? 99 : i
  }
  return [...lista].sort(
    (a, c) =>
      peso(a) - peso(c) ||
      Number(ehDaCasa(c.name)) - Number(ehDaCasa(a.name)) ||
      ordemRank(a) - ordemRank(c) ||
      a.name.localeCompare(c.name, 'pt'),
  )
}

/** Quantos de cada valor existem na lista — para mostrar só os filtros que têm o que mostrar. */
export function contarPor(lista: readonly JutsuCatalogEntry[], chave: (j: JutsuCatalogEntry) => string | undefined): Map<string, number> {
  const m = new Map<string, number>()
  for (const j of lista) {
    const k = chave(j)
    if (k === undefined) continue
    m.set(k, (m.get(k) ?? 0) + 1)
  }
  return m
}
