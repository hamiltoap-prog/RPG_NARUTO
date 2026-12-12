import { SUMMON_BESTIARY } from '../data/summons'
import { FAUNA_DA_CASA } from '../data/faunaDaCasa'
import type { ProgressaoDaCriatura } from './criaturaRapida'
import type { SummonCreature } from '../types'

/**
 * Tribos de invocação criadas na mesa (as "doninhas" que o manual não traz).
 *
 * Moram no Firestore, em `tables/{id}/tribos`, e chegam aqui pelo mesmo
 * caminho dos jutsus da casa: um registro de módulo preenchido por um
 * `listen` enquanto a mesa está aberta (ver `useTribosDaMesa`). Assim a
 * tribo nova aparece em todo lugar onde as do manual aparecem — invocar,
 * bestiário, criação rápida — sem cada tela ter de receber a lista.
 *
 * **Equilíbrio.** Os números da tribo (atributos por rank, tamanhos, dados de
 * vida e chakra, bônus de ataque) são copiados de uma tribo do manual, a
 * `baseId`. O que é da tribo nova é o texto: nome, descrição, armas
 * naturais, características e o tipo de jutsu. Por isso uma doninha Rank B
 * bate como qualquer outra invocação Rank B.
 */
export interface TriboDaCasa {
  id: string
  tableId: string
  ficha: SummonCreature
  progressao: ProgressaoDaCriatura
  /** A tribo do manual de onde vieram os números. */
  baseId: string
  criadaEm: number
}

let daMesa: TriboDaCasa[] = []
let assinantes = 0

export function setTribosDaMesa(lista: readonly TriboDaCasa[]) {
  daMesa = [...lista]
}

export function abrirTribos() {
  assinantes += 1
}

export function fecharTribos() {
  assinantes = Math.max(0, assinantes - 1)
  if (assinantes === 0) daMesa = []
}

export function tribosDaMesa(): TriboDaCasa[] {
  return daMesa
}

/** Toda tribo que dá para invocar nesta mesa: manual, fauna da casa e as da mesa. */
export function todasAsTribos(): SummonCreature[] {
  return [...SUMMON_BESTIARY, ...FAUNA_DA_CASA, ...daMesa.map((t) => t.ficha)]
}

export function acharTribo(id: string | undefined): SummonCreature | undefined {
  return id ? todasAsTribos().find((t) => t.id === id) : undefined
}

/** Id da tribo nova pelo nome: "Doninha do Vento" → "mesa-doninha-do-vento". */
export function idDaTribo(nome: string): string {
  return (
    'mesa-' +
    (nome
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'tribo')
  )
}
