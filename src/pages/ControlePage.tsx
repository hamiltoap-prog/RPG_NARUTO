import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar, Badge, Button, Card } from '../components/ui'
import { Icone, type NomeDoIcone } from '../components/Icone'
import { CombatTracker } from '../components/CombatTracker'
import { SoundBoard, useMesaDeSom } from '../components/TableSound'
import { PainelDeTestes } from '../components/chamadas/PainelDeTestes'
import { GMRoller } from '../components/GMRoller'
import { SceneLibraryPanel } from '../components/SceneLibraryPanel'
import { PainelDaImagem, useEnvioDeImagem, useImagemNaTela } from '../components/ImagemNaTela'
import { FichaFlutuante } from '../components/FichaFlutuante'
import { PedidosEmPopup } from '../components/PedidosEmPopup'
import { useCenaDosAlvos } from '../hooks/useCenaDosAlvos'
import { useAuthUid } from '../hooks/useAuth'
import { useTableJutsus } from '../hooks/useTableJutsus'
import { useTribosDaMesa } from '../hooks/useTribosDaMesa'
import { firebaseConfigured } from '../firebase'
import { condicoesDe } from '../lib/conditions'
import { newId } from '../lib/id'
import {
  listenCharacters,
  listenCompanions,
  listenNPCs,
  listenSceneLibrary,
  listenTable,
  saveScene,
  updateTable,
} from '../lib/store'
import type { Character, Companion, GameTable, NPC, Scene, SceneLibraryItem, SceneToken, SceneTokenKind } from '../types'

/**
 * Controle do mestre: a "terceira tela".
 *
 * Os comandos da tela de jogo que não dependem de olhar o mapa — cena no ar,
 * dia e noite, combate, som, testes, dados, troca de cena, imagem na tela —
 * numa página feita para tablet e celular: botões grandes, sem o mapa
 * ocupando o espaço. Quem está na cena aparece em cartões, e um toque abre a
 * ficha.
 *
 * É SÓ do mestre: quem abre o link sem ser o mestre da mesa não vê nada além
 * do aviso. O som não toca aqui — esta tela manda, quem toca é a tela de
 * jogo (e a de cada jogador).
 */

type Aba = 'cena' | 'combate' | 'som' | 'testes' | 'dados' | 'cenas' | 'imagem'

const ABAS: { id: Aba; rotulo: string; icone: NomeDoIcone }[] = [
  { id: 'cena', rotulo: 'Cena', icone: 'pessoas' },
  { id: 'combate', rotulo: 'Combate', icone: 'espadas' },
  { id: 'som', rotulo: 'Som', icone: 'som' },
  { id: 'testes', rotulo: 'Testes', icone: 'tarefas' },
  { id: 'dados', rotulo: 'Dados', icone: 'dado' },
  { id: 'cenas', rotulo: 'Cenas', icone: 'pasta' },
  { id: 'imagem', rotulo: 'Imagem', icone: 'imagem' },
]

const CENA_VAZIA: Scene = {
  backgroundUrl: '',
  tokens: [],
  revealed: false,
  updatedAt: 0,
  timeOfDay: 'day',
  locationLit: true,
  showGrid: true,
}

export function ControlePage() {
  const { code = '' } = useParams()
  const tableId = code.toUpperCase()
  const uid = useAuthUid()
  const [table, setTable] = useState<GameTable | null | undefined>(undefined)

  useEffect(() => {
    if (!firebaseConfigured) return
    return listenTable(tableId, setTable)
  }, [tableId])

  if (table === undefined) return <p className="p-8 text-center text-orange-300/60">Abrindo o controle...</p>
  if (table === null) return <p className="p-8 text-center text-red-300">Mesa "{tableId}" não encontrada.</p>
  if (!uid || table.gmUid !== uid) {
    return (
      <div className="mx-auto max-w-md p-6" data-controle-negado>
        <Card className="flex flex-col gap-3 p-5 text-center">
          <Icone nome="cadeado" tamanho={28} className="mx-auto text-[color:var(--orange)]" />
          <p className="text-orange-100">Esta tela é só do mestre da mesa.</p>
          <Link to={`/t/${tableId}`} className="text-sm text-orange-300 underline">
            Voltar para a mesa
          </Link>
        </Card>
      </div>
    )
  }
  return <Controle table={table} />
}

function Controle({ table }: { table: GameTable }) {
  const tableId = table.id
  const [aba, setAba] = useState<Aba>('cena')
  const [characters, setCharacters] = useState<Character[]>([])
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [companions, setCompanions] = useState<Companion[]>([])
  const [library, setLibrary] = useState<SceneLibraryItem[]>([])
  const [fichaAberta, setFichaAberta] = useState<string | null>(null)
  const cenaLida = useCenaDosAlvos(tableId, true)
  const scene = cenaLida ?? CENA_VAZIA
  const { tracks, sceneAudio } = useMesaDeSom(tableId)
  const imagemNaTela = useImagemNaTela(tableId)
  const envioDeImagem = useEnvioDeImagem(tableId)

  useTableJutsus(tableId)
  useTribosDaMesa(tableId)
  useEffect(() => listenCharacters(tableId, setCharacters), [tableId])
  useEffect(() => listenNPCs(tableId, setNpcs), [tableId])
  useEffect(() => listenCompanions(tableId, setCompanions), [tableId])
  useEffect(() => listenSceneLibrary(tableId, setLibrary), [tableId])

  /** Grava a cena inteira; `saveScene` separa as peças ocultas. */
  function persist(next: Scene) {
    saveScene(tableId, { ...next, updatedAt: Date.now() }).catch((err) => console.error('[Mesa Ninja] Não foi possível salvar a cena:', err))
  }

  function mexerNaPeca(id: string, patch: Partial<SceneToken>) {
    persist({
      ...scene,
      tokens: scene.tokens.map((t) => (t.id === id ? { ...t, ...patch, ...(patch.oculta === false ? { oculta: undefined } : {}) } : t)),
    })
  }

  /** Peça pronta da biblioteca: entra na bandeja (fora do mapa), para o mestre pôr no lugar pela tela de jogo. */
  function addToken(partial: Partial<SceneToken> & { label: string; kind: SceneTokenKind }) {
    const token: SceneToken = {
      id: newId(),
      label: partial.label,
      kind: partial.kind,
      imageUrl: partial.imageUrl,
      x: 0.5,
      y: 0.5,
      size: 0.07,
      squares: partial.squares ?? 1,
      refType: partial.refType,
      refId: partial.refId,
      temporary: partial.temporary,
      onBoard: false,
    }
    persist({ ...scene, tokens: [...scene.tokens, token] })
  }

  const naCena = useMemo(
    () => new Set(scene.tokens.filter((t) => t.refType && t.refId).map((t) => `${t.refType}:${t.refId}`)),
    [scene.tokens],
  )
  const timeOfDay = scene.timeOfDay ?? 'day'
  const locationLit = scene.locationLit ?? true

  return (
    <div className="flex min-h-screen flex-col" data-controle-do-mestre>
      {/* Pedido de rolagem e de jutsu aparece aqui também. */}
      <PedidosEmPopup table={table} mesa={{ characters, npcs, companions }} className="right-3 top-24" />

      <header className="plaque sticky top-0 z-30 flex flex-col gap-2 rounded-none border-x-0 border-t-0 px-3 py-2">
        <div className="flex items-center gap-2">
          <Link to={`/t/${tableId}`} className="barra-link" title="Painel do mestre">
            <Icone nome="voltar" />
            <span className="hidden sm:inline">Painel</span>
          </Link>
          <span className="min-w-0 flex-1 truncate font-display text-sm uppercase tracking-[0.12em] text-white">
            Controle · <span className="font-serif normal-case tracking-normal text-orange-100">{table.name}</span>
          </span>
          <Badge tone={scene.revealed ? 'good' : 'default'}>{scene.revealed ? 'cena no ar' : 'cena escondida'}</Badge>
          {table.combatActive && <Badge tone="bad">combate · rodada {table.combatRound ?? 1}</Badge>}
          <Link to={`/t/${tableId}/mapa`} className="barra-link" title="Tela de jogo" target="_blank">
            <Icone nome="mapa" />
            <span className="hidden sm:inline">Jogo</span>
          </Link>
        </div>
        <nav className="grid grid-cols-4 gap-1.5 sm:grid-cols-7" data-abas-do-controle>
          {ABAS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAba(a.id)}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md border px-1 py-2 font-display text-xs uppercase tracking-[0.1em] transition ${
                aba === a.id
                  ? 'border-[color:var(--orange)] bg-[color:var(--orange)]/20 text-white'
                  : 'border-[color:var(--line)] bg-[color:var(--surface-raised)] text-orange-200 hover:border-[color:var(--orange)]'
              }`}
              data-aba-controle={a.id}
            >
              <Icone nome={a.icone} tamanho={22} />
              <span>
                {a.rotulo}
                {a.id === 'combate' && table.combatActive ? ' •' : ''}
                {a.id === 'imagem' && imagemNaTela ? ' •' : ''}
              </span>
            </button>
          ))}
        </nav>
      </header>

      {/* Os painéis reaproveitados são os mesmos da tela de jogo; aqui eles
          ficam maiores (ver `.controle-grande` no index.css) para o dedo. */}
      <main className="controle-grande mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 p-3">
        {aba === 'cena' && (
          <AbaDaCena
            table={table}
            scene={scene}
            characters={characters}
            npcs={npcs}
            companions={companions}
            timeOfDay={timeOfDay}
            locationLit={locationLit}
            persist={persist}
            mexerNaPeca={mexerNaPeca}
            abrirFicha={setFichaAberta}
          />
        )}
        {aba === 'combate' && <CombatTracker table={table} characters={characters} npcs={npcs} companions={companions} naCena={naCena} />}
        {aba === 'som' && (
          <Card className="flex flex-col gap-3 p-3">
            <p className="text-xs text-orange-300/60">O som toca na tela de jogo e na de cada jogador; aqui você só controla.</p>
            <SoundBoard table={table} tracks={tracks} sceneAudio={sceneAudio} />
          </Card>
        )}
        {aba === 'testes' && (
          <Card className="flex flex-col gap-3 p-3">
            <PainelDeTestes tableId={tableId} />
          </Card>
        )}
        {aba === 'dados' && <GMRoller table={table} gmName={table.gmName} npcs={npcs} characters={characters} scene={cenaLida} />}
        {aba === 'cenas' && (
          <Card className="flex flex-col gap-3 p-3">
            <SceneLibraryPanel tableId={tableId} library={library} scene={scene} npcs={npcs} persist={persist} addToken={addToken} />
          </Card>
        )}
        {aba === 'imagem' && (
          <Card className="flex flex-col gap-3 p-3">
            <PainelDaImagem tableId={tableId} imagem={imagemNaTela} envio={envioDeImagem} />
          </Card>
        )}
      </main>

      {fichaAberta && (
        <FichaFlutuante
          table={table}
          refDaFicha={fichaAberta}
          characters={characters}
          npcs={npcs}
          companions={companions}
          scene={cenaLida}
          onFechar={() => setFichaAberta(null)}
          lugar="inset-x-2 bottom-2 top-2 sm:inset-x-[8%] sm:top-4 sm:bottom-4"
        />
      )}
    </div>
  )
}

const TIPO_DA_TEMPORARIA: Record<Companion['kind'], string> = { clone: 'clone', summon: 'invocação', puppet: 'marionete' }

type Cartao = {
  ref: string
  token: SceneToken
  nome: string
  tipo: string
  ordem: number
  ficha?: Character | NPC | Companion
}

function AbaDaCena({
  table,
  scene,
  characters,
  npcs,
  companions,
  timeOfDay,
  locationLit,
  persist,
  mexerNaPeca,
  abrirFicha,
}: {
  table: GameTable
  scene: Scene
  characters: Character[]
  npcs: NPC[]
  companions: Companion[]
  timeOfDay: 'day' | 'night'
  locationLit: boolean
  persist: (s: Scene) => void
  mexerNaPeca: (id: string, patch: Partial<SceneToken>) => void
  abrirFicha: (ref: string) => void
}) {
  // Uma ficha, um cartão — mesmo que tenha mais de uma peça (clones).
  const cartoes: Cartao[] = []
  const vistos = new Set<string>()
  const soltas: SceneToken[] = []
  for (const t of scene.tokens) {
    if (!t.refType || !t.refId) {
      soltas.push(t)
      continue
    }
    const ref = `${t.refType}:${t.refId}`
    if (vistos.has(ref)) continue
    vistos.add(ref)
    if (t.refType === 'character') {
      const c = characters.find((x) => x.id === t.refId)
      cartoes.push({ ref, token: t, nome: c?.name ?? t.label, tipo: c?.isNPC ? 'NPC' : 'jogador', ordem: c?.isNPC ? 1 : 0, ficha: c })
    } else if (t.refType === 'npc') {
      const n = npcs.find((x) => x.id === t.refId)
      cartoes.push({ ref, token: t, nome: n?.name ?? t.label, tipo: 'criatura / NPC', ordem: 2, ficha: n })
    } else {
      const c = companions.find((x) => x.id === t.refId)
      cartoes.push({ ref, token: t, nome: c?.name ?? t.label, tipo: c ? `${TIPO_DA_TEMPORARIA[c.kind]} de ${c.ownerName}` : 'temporária', ordem: 3, ficha: c })
    }
  }
  cartoes.sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome))

  return (
    <div className="flex flex-col gap-3" data-aba-cena>
      <Card className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
        <BotaoGrande ativo={scene.revealed} onClick={() => persist({ ...scene, revealed: !scene.revealed })} icone="olho" data-cena-no-ar>
          {scene.revealed ? 'Cena no ar' : 'Revelar cena'}
        </BotaoGrande>
        <BotaoGrande
          onClick={() => persist({ ...scene, timeOfDay: timeOfDay === 'day' ? 'night' : 'day', locationLit: timeOfDay !== 'day' })}
          icone={timeOfDay === 'day' ? 'lua' : 'sol'}
          data-dia-noite
        >
          {timeOfDay === 'day' ? 'Anoitecer' : 'Amanhecer'}
        </BotaoGrande>
        <BotaoGrande onClick={() => persist({ ...scene, locationLit: !locationLit })} icone="chama" data-luz-do-local>
          {locationLit ? 'Escurecer local' : 'Iluminar local'}
        </BotaoGrande>
        <BotaoGrande ativo={Boolean(table.playersMoveTokens)} onClick={() => updateTable(table.id, { playersMoveTokens: !table.playersMoveTokens })} icone="mover">
          {table.playersMoveTokens ? 'Jogadores movem' : 'Só o mestre move'}
        </BotaoGrande>
      </Card>

      <h2 className="font-display text-sm uppercase tracking-[0.12em] text-orange-300/80">
        Na cena ({cartoes.length}){!scene.revealed && <span className="ml-2 normal-case tracking-normal text-orange-300/50">— a cena está escondida dos jogadores</span>}
      </h2>
      {cartoes.length === 0 && <p className="text-sm text-orange-300/60">Ninguém com ficha na cena aberta.</p>}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-quem-esta-na-cena>
        {cartoes.map((c) => (
          <CartaoDaFicha key={c.ref} cartao={c} table={table} onFicha={() => abrirFicha(c.ref)} onOcultar={() => mexerNaPeca(c.token.id, { oculta: !c.token.oculta })} />
        ))}
      </div>

      {soltas.length > 0 && (
        <>
          <h2 className="font-display text-sm uppercase tracking-[0.12em] text-orange-300/80">Peças soltas ({soltas.length})</h2>
          <div className="flex flex-wrap gap-2">
            {soltas.map((t) => (
              <Button
                key={t.id}
                variant={t.oculta ? 'ghost' : 'secondary'}
                className="min-h-11 px-3"
                onClick={() => mexerNaPeca(t.id, { oculta: !t.oculta })}
                title={t.oculta ? 'Revelar' : 'Ocultar'}
              >
                <Icone nome={t.oculta ? 'olhoFechado' : 'olho'} /> {t.label}
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function BotaoGrande({
  ativo = false,
  icone,
  onClick,
  children,
  ...resto
}: {
  ativo?: boolean
  icone: NomeDoIcone
  onClick: () => void
  children: React.ReactNode
  [k: `data-${string}`]: unknown
}) {
  return (
    <button
      onClick={onClick}
      className={`flex min-h-16 items-center justify-center gap-2 rounded-md border px-3 py-3 text-sm font-semibold transition ${
        ativo
          ? 'border-emerald-500/70 bg-emerald-900/40 text-emerald-100'
          : 'border-[color:var(--line)] bg-[color:var(--surface-raised)] text-orange-100 hover:border-[color:var(--orange)]'
      }`}
      {...resto}
    >
      <Icone nome={icone} tamanho={20} />
      {children}
    </button>
  )
}

function Barra({ atual, max, cor }: { atual: number; max: number; cor: string }) {
  const p = max > 0 ? Math.max(0, Math.min(100, (atual / max) * 100)) : 0
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/40">
      <div className={`h-full ${cor}`} style={{ width: `${p}%` }} />
    </div>
  )
}

function CartaoDaFicha({ cartao, table, onFicha, onOcultar }: { cartao: Cartao; table: GameTable; onFicha: () => void; onOcultar: () => void }) {
  const { ficha, token } = cartao
  const hp = ficha?.hp
  const chakra = ficha && 'chakra' in ficha ? ficha.chakra : undefined
  const condicoes = condicoesDe(ficha, table)
  const daVez = table.combatActive && table.combatOrder?.[table.combatTurnIndex ?? 0]?.ref === cartao.ref
  return (
    <Card
      className={`flex flex-col gap-2 p-3 ${token.oculta ? 'opacity-60' : ''} ${daVez ? 'ring-2 ring-[color:var(--orange)]' : ''}`}
      data-cartao-na-cena={cartao.nome}
    >
      <button className="flex items-center gap-3 text-left" onClick={onFicha}>
        <Avatar url={ficha?.imageUrl ?? token.imageUrl} video={ficha && 'videoUrl' in ficha ? ficha.videoUrl : undefined} name={cartao.nome} size={56} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-base font-semibold text-white">{cartao.nome}</span>
          <span className="truncate text-xs text-orange-300/70">
            {cartao.tipo}
            {daVez && ' · na vez'}
          </span>
        </span>
      </button>
      {hp && (
        <div className="flex flex-col gap-1 text-xs text-orange-200">
          <span className="flex justify-between">
            <span>PV</span>
            <span className="tabular-nums">
              {hp.current}/{hp.max}
            </span>
          </span>
          <Barra atual={hp.current} max={hp.max} cor="bg-red-500" />
          {chakra && chakra.max > 0 && (
            <>
              <span className="flex justify-between">
                <span>Chakra</span>
                <span className="tabular-nums">
                  {chakra.current}/{chakra.max}
                </span>
              </span>
              <Barra atual={chakra.current} max={chakra.max} cor="bg-sky-500" />
            </>
          )}
        </div>
      )}
      {(condicoes.length > 0 || token.oculta || token.onBoard === false) && (
        <div className="flex flex-wrap gap-1">
          {token.oculta && <Badge tone="warn">oculta</Badge>}
          {token.onBoard === false && <Badge>fora do mapa</Badge>}
          {condicoes.map((c) => (
            <Badge key={c.name} tone="bad">
              {c.name}
            </Badge>
          ))}
        </div>
      )}
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button variant="primary" className="min-h-11" onClick={onFicha} data-abrir-ficha-controle>
          <Icone nome="pergaminho" /> Ficha
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={onOcultar} data-ocultar-controle>
          <Icone nome={token.oculta ? 'olho' : 'olhoFechado'} /> {token.oculta ? 'Revelar' : 'Ocultar'}
        </Button>
      </div>
    </Card>
  )
}
