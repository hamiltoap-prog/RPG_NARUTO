import { useEffect, useRef } from 'react'
import { encerrarBichosDoEncontro } from '../lib/store'
import type { NPC } from '../types'

/**
 * Ficha de encontro é temporária: vive enquanto o bicho está vivo.
 *
 * Quando um bicho de encontro chega a 0 PV, a ficha some da pasta
 * "Encontros" e a peça sai do mapa. Só o mestre escreve NPC, então só ele
 * faz a faxina — roda no mapa e no painel, para valer onde quer que ele
 * esteja mexendo no PV. Rodar nos dois ao mesmo tempo não faz mal: apagar o
 * que já foi apagado não dá erro.
 */
export function useFaxinaDosEncontros(tableId: string, isGM: boolean, npcs: readonly NPC[]) {
  const emAndamento = useRef(new Set<string>())
  useEffect(() => {
    if (!isGM) return
    const mortos = npcs.filter((n) => n.encontro && n.hp.current <= 0 && !emAndamento.current.has(n.id)).map((n) => n.id)
    if (mortos.length === 0) return
    for (const id of mortos) emAndamento.current.add(id)
    encerrarBichosDoEncontro(tableId, mortos).catch((err) => {
      console.error('[Mesa Ninja] Não foi possível encerrar o bicho do encontro:', err)
      for (const id of mortos) emAndamento.current.delete(id)
    })
  }, [tableId, isGM, npcs])
}
