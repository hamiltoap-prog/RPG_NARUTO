import type { GameTable, NPC } from '../types'

/**
 * Os adversários que a ficha do jogador mostra (painel "Adversários", aba
 * Mesa).
 *
 * Só em combate, e só quem está na ordem de combate: fora da luta, a ficha
 * não entrega o nome de ninguém — o grupo fica sabendo quem é quem pela
 * cena, pelo que o mestre narra. NPC que o mestre ainda não revelou
 * (`visible` falso) nunca aparece, nem em combate.
 *
 * O mestre, abrindo a ficha de alguém, continua vendo os NPCs visíveis.
 */
export function adversariosNaFicha(
  npcs: readonly NPC[],
  table: Pick<GameTable, 'combatActive' | 'combatOrder'> | null | undefined,
  asGM: boolean,
): NPC[] {
  const visiveis = npcs.filter((n) => n.visible)
  if (asGM) return visiveis
  if (!table?.combatActive) return []
  const naLuta = new Set((table.combatOrder ?? []).map((p) => p.ref))
  return visiveis.filter((n) => naLuta.has(`npc:${n.id}`))
}
