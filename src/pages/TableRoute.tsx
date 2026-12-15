import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Button, Card, Input } from '../components/ui'
import { DiceOverlay } from '../components/DiceOverlay'
import { IndicadorDaCall } from '../components/voz/PainelDaCall'
import { useAuthUid } from '../hooks/useAuth'
import { firebaseConfigured } from '../firebase'
import { getStoredName, rememberTable, setStoredName } from '../lib/localMemory'
import { claimCharacter, findCharacterByName, findMyCharacter, listenTable } from '../lib/store'
import type { Character, GameTable } from '../types'
import { CharacterCreate } from './CharacterCreate'
import { GMDashboard } from './GMDashboard'
import { PlayerView } from './PlayerView'
import { ResolvedorDeChamadas } from '../components/chamadas/ResolvedorDeChamadas'
import { ChamadasDoJogador } from '../components/chamadas/ChamadasDoJogador'

export function TableRoute() {
  const { code = '' } = useParams()
  const tableId = code.toUpperCase()
  const uid = useAuthUid()
  const [table, setTable] = useState<GameTable | null | undefined>(undefined)
  const [name, setName] = useState<string | null>(null)
  const [myCharacter, setMyCharacter] = useState<Character | null | undefined>(undefined)

  useEffect(() => {
    if (!firebaseConfigured) return
    return listenTable(tableId, setTable)
  }, [tableId])

  useEffect(() => {
    setName(getStoredName(tableId))
  }, [tableId])

  const isGM = Boolean(uid && table && table.gmUid === uid)
  // Só a existência da mesa importa para achar o personagem. Antes o efeito
  // dependia do objeto `table`, que é novo a cada mudança da mesa (turno do
  // combate, jutsu resolvido...): a ficha era desmontada e montada de novo, e
  // o resultado que estava aberto nela sumia na cara do jogador.
  const temMesa = Boolean(table)

  useEffect(() => {
    if (!uid || !temMesa || isGM || !name) return
    let cancelled = false
    setMyCharacter(undefined)
    async function resolve() {
      const mine = await findMyCharacter(tableId, uid!)
      if (mine) {
        if (!cancelled) setMyCharacter(mine)
        return
      }
      // Não achou personagem pelo uid deste navegador — talvez o jogador
      // esteja voltando de outro dispositivo. Se já existe um personagem
      // com esse nome na mesa, assume que é a mesma pessoa e "reivindica"
      // a ficha em vez de criar uma nova.
      const existing = await findCharacterByName(tableId, name!)
      if (existing) {
        await claimCharacter(tableId, existing.id, uid!)
        if (!cancelled) setMyCharacter({ ...existing, ownerUid: uid! })
        return
      }
      if (!cancelled) setMyCharacter(null)
    }
    resolve()
    return () => {
      cancelled = true
    }
  }, [uid, temMesa, tableId, isGM, name])

  useEffect(() => {
    if (table && name) {
      rememberTable({ tableId: table.id, tableName: table.name, characterName: name, isGM })
    }
  }, [table, name, isGM])

  if (!firebaseConfigured) {
    return (
      <div className="mx-auto max-w-lg p-6">
        <Card className="border-amber-700/50 bg-amber-950/20 p-4 text-sm text-amber-200">
          Firebase não configurado. Veja o README para configurar o arquivo .env.
        </Card>
      </div>
    )
  }

  if (table === undefined || !uid) {
    return <p className="p-8 text-center text-orange-300/60">Carregando mesa...</p>
  }
  if (table === null) {
    return <p className="p-8 text-center text-red-300">Mesa "{tableId}" não encontrada. Confira o código com o mestre.</p>
  }

  // A animação de dados acompanha a mesa inteira: quem estiver nela vê a
  // rolagem de qualquer um, seja o mestre ou um jogador.
  // O som NÃO fica aqui: ele toca só na tela de jogo (ver ScenePage), para
  // não tocar em segundo plano numa aba de ficha.
  // O modo história também não: ele aparece só na tela de jogo.
  // A call de voz segue ligada nas fichas: aqui só um lembrete com mutar e sair.
  const diceOverlay = (
    <>
      <DiceOverlay tableId={table.id} quem={{ mestre: isGM, personagemId: myCharacter?.id, personagemNome: myCharacter?.name }} />
      <IndicadorDaCall />
      {isGM ? (
        <ResolvedorDeChamadas tableId={table.id} nomeDoMestre={table.gmName} />
      ) : (
        <ChamadasDoJogador tableId={table.id} uid={uid} />
      )}
    </>
  )

  /** Os dados valem para quem estiver na mesa, em qualquer tela dela
   * — inclusive na entrada e na criação de personagem, que também fazem parte
   * da sessão. */
  function naMesa(conteudo: ReactNode) {
    return (
      <>
        {diceOverlay}
        {conteudo}
      </>
    )
  }

  if (isGM) return naMesa(<GMDashboard table={table} />)

  if (!name) {
    return naMesa(
      <NamePrompt
        tableName={table.name}
        onSubmit={(n) => {
          setStoredName(tableId, n)
          setName(n)
        }}
      />,
    )
  }

  if (myCharacter === undefined) {
    return naMesa(<p className="p-8 text-center text-orange-300/60">Procurando seu personagem...</p>)
  }
  if (myCharacter === null) {
    return naMesa(<CharacterCreate table={table} uid={uid} characterName={name} onCreated={setMyCharacter} />)
  }
  return naMesa(<PlayerView table={table} characterId={myCharacter.id} />)
}

function NamePrompt({ tableName, onSubmit }: { tableName: string; onSubmit: (name: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <div className="mx-auto max-w-sm p-8">
      <Card className="flex flex-col gap-3 p-5">
        <p className="text-orange-200">
          Entrando na mesa <b>{tableName}</b>. Qual é o nome do seu personagem?
        </p>
        <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Nome do personagem" />
        <Button variant="primary" disabled={!value.trim()} onClick={() => onSubmit(value.trim())}>
          Continuar
        </Button>
      </Card>
    </div>
  )
}
