import type { GameTable, NPC, Scene } from '../types'
import { isRevealed } from './fog'

/**
 * Quem tem peça na cena no ar, como "tipo:id" ("npc:abc").
 *
 * Para o jogador, só as peças à vista: oculta ou debaixo da névoa não conta.
 * O mestre conta também as ocultas. Cena fora do ar: ninguém.
 */
export function refsNaCena(scene: Scene | null | undefined, asGM: boolean): Set<string> {
  if (!scene?.revealed) return new Set()
  const fog = !asGM && scene.fog?.enabled ? scene.fog : null
  return new Set(
    (scene.tokens ?? [])
      .filter((t) => t.onBoard !== false && (asGM || !t.oculta) && t.refType && t.refId && (!fog || isRevealed(fog, t.x, t.y)))
      .map((t) => `${t.refType}:${t.refId}`),
  )
}

/**
 * Os adversários que a ficha do jogador mostra (painel "Adversários", aba
 * Mesa).
 *
 * Só em combate, e só quem está na ordem de combate: fora da luta, a ficha
 * não entrega o nome de ninguém — o grupo fica sabendo quem é quem pela
 * cena, pelo que o mestre narra. Em combate, entra o NPC já revelado
 * (`visible`) ou cuja peça está à vista na cena — a criatura do bestiário
 * posta no mapa nasce com a ficha não revelada, mas o grupo está vendo ela.
 *
 * O mestre, abrindo a ficha de alguém, continua vendo os NPCs visíveis.
 */
export function adversariosNaFicha(
  npcs: readonly NPC[],
  table: Pick<GameTable, 'combatActive' | 'combatOrder'> | null | undefined,
  asGM: boolean,
  scene?: Scene | null,
): NPC[] {
  if (asGM) return npcs.filter((n) => n.visible)
  if (!table?.combatActive) return []
  const naLuta = new Set((table.combatOrder ?? []).map((p) => p.ref))
  const aVista = refsNaCena(scene, false)
  return npcs.filter((n) => naLuta.has(`npc:${n.id}`) && (n.visible || aVista.has(`npc:${n.id}`)))
}
