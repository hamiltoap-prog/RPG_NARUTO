import { useEffect, useMemo, useState } from 'react'
import { listenBestiary, listenCharacters, listenNPCs } from '../lib/store'
import { chaveDoAlvo, fichaDaCriatura, fichaDoNpc, fichaDoPersonagem, type FichaParaCarta } from '../lib/bingo'
import type { BestiaryEntry, Character, NPC } from '../types'

export type GrupoDoAlvo = 'Personagens dos jogadores' | 'Fichas de NPC' | 'NPCs' | 'Criaturas do bestiário'
export const GRUPOS_DO_ALVO: GrupoDoAlvo[] = ['Personagens dos jogadores', 'Fichas de NPC', 'NPCs', 'Criaturas do bestiário']

export interface AlvoDoBingo {
  chave: string
  nome: string
  grupo: GrupoDoAlvo
  retrato?: string
  ficha: FichaParaCarta
}

/**
 * Tudo o que pode virar carta: personagens, fichas de NPC, NPCs e criaturas
 * do bestiário. Bicho de encontro (temporário) fica de fora — some ao morrer.
 */
export function useAlvosDoBingo(tableId: string) {
  const [characters, setCharacters] = useState<Character[]>([])
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [bestiario, setBestiario] = useState<BestiaryEntry[]>([])
  useEffect(() => listenCharacters(tableId, setCharacters), [tableId])
  useEffect(() => listenNPCs(tableId, setNpcs), [tableId])
  useEffect(() => listenBestiary(tableId, setBestiario), [tableId])

  const alvos = useMemo(() => {
    const lista: AlvoDoBingo[] = []
    for (const c of characters) {
      const ficha = fichaDoPersonagem(c)
      lista.push({ chave: chaveDoAlvo('character', c.id), nome: c.name, grupo: c.isNPC ? 'Fichas de NPC' : 'Personagens dos jogadores', retrato: ficha.retrato, ficha })
    }
    for (const n of npcs) {
      if (n.encontro) continue
      const ficha = fichaDoNpc(n)
      lista.push({ chave: ficha.alvo, nome: n.name, grupo: 'NPCs', retrato: ficha.retrato, ficha })
    }
    for (const e of bestiario) {
      const ficha = fichaDaCriatura(e)
      lista.push({ chave: ficha.alvo, nome: e.name, grupo: 'Criaturas do bestiário', retrato: ficha.retrato, ficha })
    }
    return lista.sort((a, b) => GRUPOS_DO_ALVO.indexOf(a.grupo) - GRUPOS_DO_ALVO.indexOf(b.grupo) || a.nome.localeCompare(b.nome, 'pt-BR'))
  }, [characters, npcs, bestiario])

  return { alvos, characters }
}
