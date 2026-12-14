import type { Character } from '../types'

/**
 * Qual é o personagem de quem está olhando.
 *
 * Primeiro pelo login (`ownerUid`). Se não achar, pelo nome com que o
 * jogador entrou na mesa — é o caso de quem usa dois aparelhos (a ficha no
 * celular e o mapa no computador): ao entrar pelo segundo, a ficha passa a
 * ser do login dele, e o primeiro ficava sem personagem, sem conseguir
 * arrastar a própria peça. Ficha de NPC nunca vale pelo nome.
 */
export function meuPersonagem(
  characters: readonly Character[],
  uid: string | null | undefined,
  nomeGuardado: string | null | undefined,
): Character | undefined {
  const pelaConta = uid ? characters.find((c) => c.ownerUid === uid && !c.isNPC) : undefined
  if (pelaConta) return pelaConta
  const nome = nomeGuardado?.trim()
  if (!nome) return undefined
  return characters.find((c) => !c.isNPC && c.name === nome)
}

/**
 * A ficha está em nome de outro login (o mesmo jogador entrou por outro
 * aparelho)? Antes de mexer nela, este aparelho a reivindica de volta —
 * senão a mudança é recusada pelo banco sem aviso.
 */
export function precisaReivindicar(character: Pick<Character, 'ownerUid' | 'isNPC'>, uid: string | null | undefined): boolean {
  return Boolean(uid && !character.isNPC && character.ownerUid !== uid)
}
