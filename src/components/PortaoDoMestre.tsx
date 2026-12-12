import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Button, Card } from './ui'
import { firebaseConfigured } from '../firebase'
import { useAuthUid } from '../hooks/useAuth'
import { getTableByCode } from '../lib/store'
import { garantirSelo } from '../lib/seloDeMestre'

type Estado = 'conferindo' | 'liberado' | 'erro'

/**
 * Porta das telas da mesa (ficha, tela de jogo, mapa do mundo): se quem
 * entra é o mestre, só abre depois que o selo de mestre do login tem esta
 * mesa (ver lib/seloDeMestre). Sem isso, a tela do mestre começaria a ler e
 * a gravar antes do selo e o banco recusaria. Jogador passa direto.
 */
export function PortaoDoMestre({ children }: { children: ReactNode }) {
  const { code = '' } = useParams()
  const tableId = code.toUpperCase()
  const uid = useAuthUid()
  const [estado, setEstado] = useState<Estado>('conferindo')
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!firebaseConfigured) {
      setEstado('liberado')
      return
    }
    if (!uid) {
      setEstado('conferindo')
      return
    }
    let cancelado = false
    setEstado('conferindo')
    ;(async () => {
      try {
        const mesa = await getTableByCode(tableId)
        // Não é o mestre (ou a mesa não existe): a própria tela cuida disso.
        if (mesa && mesa.gmUid === uid) await garantirSelo({ mesa: tableId })
        if (!cancelado) setEstado('liberado')
      } catch (e) {
        if (cancelado) return
        setErro((e as Error)?.message ?? String(e))
        setEstado('erro')
      }
    })()
    return () => {
      cancelado = true
    }
  }, [tableId, uid, tentativa])

  if (estado === 'liberado') return <>{children}</>
  if (estado === 'conferindo') return <p className="p-8 text-center text-orange-300/60" data-conferindo-mestre>Abrindo a mesa...</p>
  return (
    <div className="mx-auto max-w-lg p-6" data-erro-selo>
      <Card className="flex flex-col gap-3 border-red-800/60 p-4 text-sm text-red-200">
        <p>Não deu para confirmar o seu acesso de mestre a esta mesa agora.</p>
        <p className="text-xs text-red-300/70">{erro}</p>
        <Button variant="primary" className="self-start" onClick={() => setTentativa((t) => t + 1)}>
          Tentar de novo
        </Button>
      </Card>
    </div>
  )
}
