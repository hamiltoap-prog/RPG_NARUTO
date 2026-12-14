/**
 * Leitura da ficha de uma criatura (NPC simples) para JOGAR com ela.
 *
 * A ficha do bicho guarda perícias, sentidos, resistências e deslocamento num
 * texto só (como o manual escreve). Aqui ele vira coisa rolável: cada perícia
 * com o atributo e o bônus certos, cada resistência marcada como proficiente.
 */
import { SKILLS } from '../data/skills'
import { getProficiencyBonus } from '../data/xpTable'
import { caracteristicasDaFicha } from './criaturaRapida'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '../types'
import type { AttributeKey, NPC } from '../types'

export interface PericiaDaCriatura {
  nome: string
  atributo: AttributeKey
  /** Modificador do atributo + proficiência. */
  bonus: number
}

export interface LeituraDaCriatura {
  pericias: PericiaDaCriatura[]
  /** "Visão no Escuro: 9 metros", "Olfato Aguçado"... */
  sentidos: string[]
  /** Resistências em que a criatura é proficiente. */
  resistencias: AttributeKey[]
  deslocamento?: string
  proficiencia: number
  caracteristicas: { titulo: string; texto: string }[]
}

function semAcento(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

const ATRIBUTO_PELO_NOME = new Map<string, AttributeKey>(ATTRIBUTE_KEYS.map((k) => [semAcento(ATTRIBUTE_LABELS[k]), k]))

export function modificadorDa(npc: Pick<NPC, 'modifiers' | 'attributes'>, k: AttributeKey): number {
  if (npc.modifiers) return npc.modifiers[k] ?? 0
  const v = npc.attributes?.[k]
  return v === undefined ? 0 : Math.floor((v - 10) / 2)
}

export function proficienciaDa(npc: Pick<NPC, 'level' | 'proficiencyBonus'>): number {
  return npc.level ? getProficiencyBonus(npc.level) : (npc.proficiencyBonus ?? 2)
}

/** Lê perícias, sentidos, resistências e deslocamento do texto da ficha. */
export function lerCriatura(
  npc: Pick<NPC, 'skills' | 'specialFeatures' | 'attacksText' | 'modifiers' | 'attributes' | 'level' | 'proficiencyBonus'>,
): LeituraDaCriatura {
  const proficiencia = proficienciaDa(npc)
  const pericias: PericiaDaCriatura[] = []
  const sentidos: string[] = []
  let resistencias: AttributeKey[] = []
  let deslocamento: string | undefined
  for (const linha of (npc.skills ?? '').split('\n')) {
    const l = linha.trim()
    if (!l) continue
    const [cabeca, ...resto] = l.split(':')
    const valor = resto.join(':').trim()
    const chave = semAcento(cabeca)
    if (chave === 'resistencias' || chave === 'resistencia') {
      resistencias = valor
        .split(/,|\be\b/)
        .map((x) => ATRIBUTO_PELO_NOME.get(semAcento(x)))
        .filter((x): x is AttributeKey => Boolean(x))
      continue
    }
    if (chave === 'deslocamento') {
      deslocamento = valor
      continue
    }
    if (valor) {
      sentidos.push(l)
      continue
    }
    // Bicho: uma perícia por linha ("Percepção"). Gente comum: todas numa
    // linha, com o bônus já somado ("Atletismo +6, Percepção +2").
    for (const pedaco of l.split(',')) {
      const m = pedaco.trim().match(/^(.*?)\s*([+-]\d+)?$/)
      const pericia = SKILLS.find((s) => semAcento(s.name) === semAcento(m?.[1] ?? ''))
      if (!pericia) {
        if (pedaco.trim()) sentidos.push(pedaco.trim())
        continue
      }
      const escrito = m?.[2] !== undefined ? Number(m[2]) : undefined
      pericias.push({ nome: pericia.name, atributo: pericia.attribute, bonus: escrito ?? modificadorDa(npc, pericia.attribute) + proficiencia })
    }
  }
  return {
    pericias,
    sentidos,
    resistencias,
    deslocamento,
    proficiencia,
    // Ficha antiga juntava as características no texto dos ataques.
    caracteristicas: caracteristicasDaFicha(npc.specialFeatures ?? npc.attacksText ?? ''),
  }
}

/** Bônus de resistência: modificador, e a proficiência se for uma das dela. */
export function bonusDeResistencia(npc: Pick<NPC, 'modifiers' | 'attributes'>, leitura: LeituraDaCriatura, k: AttributeKey): number {
  return modificadorDa(npc, k) + (leitura.resistencias.includes(k) ? leitura.proficiencia : 0)
}

export function comSinal(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`
}
