import { useEffect, useState } from 'react'
import { listenTribos } from '../lib/store'
import { abrirTribos, fecharTribos, setTribosDaMesa } from '../lib/tribosDaMesa'
import type { TriboDaCasa } from '../lib/tribosDaMesa'

/**
 * Mantém as tribos criadas na mesa carregadas enquanto a tela estiver aberta
 * — mesmo arranjo de `useTableJutsus`: enche o registro de
 * `lib/tribosDaMesa` e só o esvazia quando a última tela da mesa sai.
 */
export function useTribosDaMesa(tableId: string | undefined): TriboDaCasa[] {
  const [tribos, setTribos] = useState<TriboDaCasa[]>([])
  useEffect(() => {
    if (!tableId) return
    abrirTribos()
    const parar = listenTribos(tableId, (t) => {
      setTribosDaMesa(t)
      setTribos(t)
    })
    return () => {
      parar()
      fecharTribos()
    }
  }, [tableId])
  return tribos
}
