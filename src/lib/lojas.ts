/**
 * A vitrine de cada tipo de loja (ver data/lojas.ts).
 */
import { ARMORS, GEAR, WEAPONS } from '../data/equipment'
import { lojaPorId, type Prateleira, type TipoDeLoja } from '../data/lojas'
import type { ShopItem } from '../types'

function naPrateleira(p: Prateleira | 'tudo' | undefined, item: { name: string; category?: string }): boolean {
  if (!p) return false
  if (p === 'tudo') return true
  return Boolean((item.category && p.categorias?.includes(item.category)) || p.nomes?.includes(item.name))
}

/** O que a loja vende do catálogo do manual, na ordem do catálogo. */
export function vitrineDaLoja(tipo: TipoDeLoja | undefined) {
  const loja = lojaPorId(tipo)
  return {
    armas: WEAPONS.filter((w) => naPrateleira(loja.armas, w)),
    armaduras: ARMORS.filter((a) => naPrateleira(loja.armaduras, a)),
    itens: GEAR.filter((g) => naPrateleira(loja.itens, g)),
  }
}

/** Item forjado pelo mestre nesta loja: sem lojas marcadas, vale para todas. */
export function forjadoNaLoja(item: Pick<ShopItem, 'lojas'>, tipo: TipoDeLoja | undefined): boolean {
  const t = tipo ?? 'completa'
  if (t === 'completa' || !item.lojas || item.lojas.length === 0) return true
  return item.lojas.includes(t)
}
