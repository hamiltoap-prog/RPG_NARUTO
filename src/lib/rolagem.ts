import type { AttributeKey, RollRequestKind } from '../types'
import { applyCriticalMultiplier, rollD20, rollDice } from './dice'
import { veredito } from './veredito'
import type { TipoDeTeste } from './veredito'

/*
 * A conta de uma rolagem, sem banco: rollFlow grava, este arquivo só sorteia
 * e escreve a frase (dá para checar sem o Firebase).
 */

/** O que o jogador quer rolar — sem nenhum dado sorteado ainda. */
export interface RollIntent {
  kind: RollRequestKind
  /** Frase pronta pro mestre ler antes de liberar. */
  description: string
  attribute?: AttributeKey
  modifier?: number
  proficient?: boolean
  proficiencyBonus?: number
  notation?: string
  critical?: boolean
  /**
   * PR de quem rola. Num teste, é o número a bater (manual: d20 + mod ≥ PR
   * do próprio personagem = sucesso); com ele, a frase diz "Conseguiu",
   * "Percebeu", "Resistiu"… em vez de só a conta.
   */
  pr?: number
  teste?: TipoDeTeste
  pericia?: string
}

export interface RollOutcome {
  summary: string
  dice: number[]
  diceSides: number
  total: number
  /** Deu certo? Só nos testes com PR conhecido. */
  passou?: boolean
}

/** Sorteia os dados e monta a frase do resultado. Usado tanto na rolagem
 * direta quanto no momento em que o mestre libera um pedido. */
export function executeRollIntent(intent: RollIntent): RollOutcome {
  if (intent.kind === 'free') {
    const result = rollDice(intent.notation ?? '1d20')
    const sides = Number((intent.notation ?? '1d20').split('d')[1]?.match(/\d+/)?.[0] ?? 20)
    const modNote = result.modifier ? ` ${result.modifier > 0 ? '+' : '−'} ${Math.abs(result.modifier)}` : ''
    return {
      summary: `${intent.description}: [${result.rolls.join(', ')}]${modNote} = ${result.total}`,
      dice: result.rolls,
      diceSides: sides,
      total: result.total,
    }
  }

  if (intent.kind === 'damage') {
    let result = rollDice(intent.notation ?? '1d6')
    let critNote = ''
    if (intent.critical) {
      result = applyCriticalMultiplier(result, intent.proficiencyBonus ?? 1)
      critNote = ` × ${intent.proficiencyBonus} (crítico)`
    }
    const sides = Number((intent.notation ?? '1d6').split('d')[1]?.match(/\d+/)?.[0] ?? 6)
    return {
      summary: `${intent.description}: [${result.rolls.join(', ')}]${critNote}${
        result.modifier ? ` ${result.modifier > 0 ? '+' : '−'} ${Math.abs(result.modifier)}` : ''
      } = ${result.total}`,
      dice: result.rolls,
      diceSides: sides,
      total: result.total,
    }
  }

  const result = rollD20(intent.modifier ?? 0, Boolean(intent.proficient), intent.proficiencyBonus ?? 0)
  const critNote =
    result.isCritical && intent.kind === 'attack'
      ? ' — acerto crítico!'
      : result.isCritical
        ? ' — 20 natural!'
        : result.isFumble
          ? ' — 1 natural (falha crítica)'
          : ''
  // Teste com PR conhecido: a frase termina dizendo o que aconteceu.
  const v = intent.kind === 'check' ? veredito(result.total, intent.pr, intent.teste ?? 'atributo', intent.pericia) : undefined
  return {
    summary: `${intent.description}: d20(${result.roll}) + ${result.modifier}${
      intent.proficient ? ` + ${result.proficiencyBonus} (prof.)` : ''
    } = ${result.total}${critNote}${v ? ` — ${v.frase}` : ''}`,
    dice: [result.roll],
    diceSides: 20,
    total: result.total,
    passou: v?.passou,
  }
}
