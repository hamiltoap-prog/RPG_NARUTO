import { PainelDoBingoBook } from '../components/bingo/PainelDoBingoBook'
import { useFaxinaDosEncontros } from '../hooks/useFaxinaDosEncontros'
import { EncontrosDaMesa } from '../components/EncontrosDaMesa'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CombatTracker } from '../components/CombatTracker'
import { LogFeed } from '../components/LogFeed'
import { MissionBoard } from '../components/MissionBoard'
import { NovoNpcSimples, NpcManager, pastasDosNpcs } from '../components/NpcManager'
import { CriacaoRapidaNPC } from '../components/CriacaoRapidaNPC'
import { CriarComIA } from '../components/CriarComIA'
import { PendingRequestsPanel } from '../components/PendingRequestsPanel'
import { CharacterCreate } from './CharacterCreate'
import { BestiaryPanel } from '../components/BestiaryPanel'
import { ClanManager } from '../components/ClanManager'
import { JutsuForge } from '../components/JutsuForge'
import { ItemForge } from '../components/ItemForge'
import { GiftPanel } from '../components/GiftPanel'
import { SoundBoard } from '../components/TableSound'
import { SurvivalPanel } from '../components/SurvivalPanel'
import { Help } from '../components/Help'
import { ChakraGiftPanel } from '../components/ChakraGiftPanel'
import { JutsuCastQueue, resolverCast } from '../components/JutsuCastPanel'
import { CriaturaEmJogo } from '../components/CriaturaEmJogo'
import { GMRoller } from '../components/GMRoller'
import { RollRequestsPanel } from '../components/RollRequestsPanel'
import { Avatar, Badge, Button, Card, Input, SectionTitle, Select, TabChip } from '../components/ui'
import {
  deleteCharacter,
  listenCharacters,
  listenMissions,
  listenCompanions,
  listenNPCs,
  listenPendingRequests,
  listenPendingChakraGifts,
  listenPendingJutsuCasts,
  listenCustomClans,
  listenPendingRollRequests,
  listenScene,
  listenSceneOcultas,
  rememberGMTable,
  updateTable,
} from '../lib/store'
import { allClans } from '../lib/clans'
import { useTableJutsus } from '../hooks/useTableJutsus'
import { useTribosDaMesa } from '../hooks/useTribosDaMesa'
import { REQUESTABLE_FIELDS, REQUESTABLE_FIELD_LABELS } from '../types'
import type { Character, Clan, Companion, GameTable, Mission, NPC, RequestableField, Scene, SceneToken } from '../types'
import { PlayerView } from './PlayerView'
import { PainelDeTestes } from '../components/chamadas/PainelDeTestes'
import { AtalhosDaMesa } from '../components/AtalhosDaMesa'
import { Icone } from '../components/Icone'
import { juntarOcultas } from '../hooks/useCenaDosAlvos'
import { PedidosEmPopup } from '../components/PedidosEmPopup'

type Tab = 'personagens' | 'combate' | 'npcs' | 'encontros' | 'ia' | 'bestiario' | 'gente' | 'bingo' | 'clas' | 'jutsus' | 'loja' | 'som' | 'sobrevivencia' | 'missoes' | 'rolagens' | 'testes' | 'pedidos' | 'config'

export function GMDashboard({ table }: { table: GameTable }) {
  const [characters, setCharacters] = useState<Character[]>([])
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [companions, setCompanions] = useState<Companion[]>([])
  const [missions, setMissions] = useState<Mission[]>([])
  const [pendingCount, setPendingCount] = useState(0)
  const [pendingRolls, setPendingRolls] = useState(0)
  const [pendingGifts, setPendingGifts] = useState(0)
  const [pendingCasts, setPendingCasts] = useState(0)
  const [tab, setTab] = useState<Tab>('personagens')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  /** Como o mestre está criando NPC agora, na aba NPCs. */
  const [criandoNPC, setCriandoNPC] = useState<'rapida' | 'simples' | 'assistente' | null>(null)
  const [npcNome, setNpcNome] = useState('')
  /** A ficha completa de NPC aberta na aba NPCs. */
  const [npcAbertoId, setNpcAbertoId] = useState<string | null>(null)
  const [nameDraft, setNameDraft] = useState(table.name)
  const [copied, setCopied] = useState(false)

  // Mesas criadas antes da conta existir (ou em outro navegador) não estão no
  // índice do mestre. Abrir a mesa como mestre repõe a entrada — assim a lista
  // "Suas mesas" se completa sozinha, sem migração manual.
  useEffect(() => {
    rememberGMTable(table.gmUid, table).catch(() => {
      /* índice é conveniência: falhar aqui não pode atrapalhar a mesa */
    })
  }, [table])

  const customJutsus = useTableJutsus(table.id)

  useTribosDaMesa(table.id)
  /** A criatura que o mestre está jogando agora, na aba NPCs. */
  const [emJogoId, setEmJogoId] = useState('')
  const emJogo = npcs.find((n) => n.id === emJogoId)
  const [scene, setScene] = useState<Scene | null>(null)
  useEffect(() => listenScene(table.id, setScene), [table.id])
  // Quem tem peça na cena (visível ou oculta): o filtro "na cena" do combate.
  const [pecasOcultas, setPecasOcultas] = useState<SceneToken[]>([])
  useEffect(() => listenSceneOcultas(table.id, setPecasOcultas), [table.id])
  const naCena = new Set(
    [...(scene?.tokens ?? []), ...pecasOcultas].filter((t) => t.refType && t.refId && t.onBoard !== false).map((t) => `${t.refType}:${t.refId}`),
  )
  // O mestre mira também em quem está oculto na cena.
  const cenaDosAlvos = juntarOcultas(scene, pecasOcultas)
  const [customClans, setCustomClans] = useState<Clan[]>([])
  useEffect(() => listenCustomClans(table.id, setCustomClans), [table.id])
  useEffect(() => listenCharacters(table.id, setCharacters), [table.id])
  useEffect(() => listenNPCs(table.id, setNpcs), [table.id])
  // Bicho de encontro a 0 PV sai da mesa (ficha e peça), mesmo sem o mapa aberto.
  useFaxinaDosEncontros(table.id, true, npcs)
  useEffect(() => listenCompanions(table.id, setCompanions), [table.id])
  useEffect(() => listenMissions(table.id, setMissions), [table.id])
  useEffect(() => listenPendingRequests(table.id, (reqs) => setPendingCount(reqs.length)), [table.id])
  useEffect(() => listenPendingRollRequests(table.id, (reqs) => setPendingRolls(reqs.length)), [table.id])
  useEffect(() => listenPendingChakraGifts(table.id, (gifts) => setPendingGifts(gifts.length)), [table.id])
  useEffect(() => listenPendingJutsuCasts(table.id, (casts) => setPendingCasts(casts.length)), [table.id])

  // A aba Personagens é dos jogadores da mesa. NPC de ficha completa mora na
  // aba NPCs — com a ficha e tudo —, para a lista do grupo não se misturar
  // com os adversários.
  const jogadores = characters.filter((c) => !c.isNPC)
  const fichasDeNPC = characters.filter((c) => c.isNPC)
  // Bichos de encontro são temporários: moram na aba Encontros, fora da
  // biblioteca de NPCs (e das pastas), para não bagunçar.
  const bichosDoEncontro = npcs.filter((n) => n.encontro)
  const npcsDaMesa = npcs.filter((n) => !n.encontro)
  const selected = jogadores.find((c) => c.id === selectedId) ?? jogadores[0] ?? null
  const npcAberto = fichasDeNPC.find((c) => c.id === npcAbertoId) ?? null

  // "ficha" no painel de peças da tela de jogo: abre a ficha certa, na aba
  // certa (jogador em Personagens, NPC de ficha completa em NPCs).
  const [params, setParams] = useSearchParams()
  const fichaPedida = params.get('ficha')
  useEffect(() => {
    if (!fichaPedida) return
    const c = characters.find((x) => x.id === fichaPedida)
    if (!c) return
    if (c.isNPC) {
      setTab('npcs')
      setNpcAbertoId(c.id)
    } else {
      setTab('personagens')
      setSelectedId(c.id)
    }
    setParams({}, { replace: true })
  }, [fichaPedida, characters, setParams])

  function copyCode() {
    navigator.clipboard?.writeText(table.code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  async function toggleAutoApprove(field: RequestableField) {
    const has = table.autoApproveFields.includes(field)
    const next = has ? table.autoApproveFields.filter((f) => f !== field) : [...table.autoApproveFields, field]
    await updateTable(table.id, { autoApproveFields: next })
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 p-4 pb-16">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h1 className="font-serif text-2xl text-orange-100">{table.name}</h1>
          <p className="text-sm text-orange-300/60">Mestre: {table.gmName}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AtalhosDaMesa codigo={table.code} className="w-full sm:w-auto" mestre />
          <button
            onClick={copyCode}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[color:var(--line-strong)] bg-[color:var(--surface-well)] px-3 py-1.5 text-sm text-orange-100"
          >
            Código da mesa: <b className="tracking-widest">{table.code}</b>
            {copied ? (
              <>
                <Icone nome="check" className="text-emerald-300" /> copiado
              </>
            ) : (
              <Icone nome="copiar" titulo="Copiar" />
            )}
          </button>
        </div>
      </Card>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['personagens', `Personagens (${jogadores.length})`],
            ['combate', 'Combate'],
            ['npcs', `NPCs (${npcsDaMesa.length + fichasDeNPC.length})`],
            ['encontros', `Encontros (${bichosDoEncontro.length})`],
            ['ia', 'Criar com IA'],
            ['bestiario', 'Bestiário'],
            ['gente', 'Gente comum'],
            ['bingo', 'Bingo Book'],
            ['clas', 'Clãs'],
            ['jutsus', `Jutsus da casa (${customJutsus.length})`],
            ['loja', 'Loja'],
            ['som', 'Som'],
            ['sobrevivencia', 'Fome e sede'],
            ['missoes', `Missões (${missions.length})`],
            ['rolagens', 'Rolagens'],
            ['testes', 'Busca e saber'],
            ['pedidos', `Pedidos Pendentes (${pendingCount + pendingRolls + pendingGifts + pendingCasts})`],
            ['config', 'Configurações'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <TabChip key={key} active={tab === key} onClick={() => setTab(key)}>
            {label}
          </TabChip>
        ))}
      </div>

      {tab === 'personagens' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {jogadores.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${
                  selected?.id === c.id ? 'border-orange-500 bg-orange-900/30' : 'border-orange-900/30 bg-black/20 hover:border-orange-700'
                }`}
              >
                <Avatar url={c.imageUrl} video={c.videoUrl} name={c.name} size={28} />
                <div>
                  <p className="text-orange-100">
                    {c.name}
                  </p>
                  <p className="text-xs text-orange-300/50">
                    PV {c.hp.current}/{c.hp.max} · Chakra {c.chakra.current}/{c.chakra.max}
                    {!c.isAlive && (
                      <>
                        {' '}
                        <Badge tone="bad">caído</Badge>
                      </>
                    )}
                  </p>
                </div>
              </button>
            ))}
            {jogadores.length === 0 && <p className="text-sm text-orange-300/50">Nenhum jogador entrou ainda. Compartilhe o código da mesa!</p>}
          </div>
          {selected && (
            <div className="rounded-sm border border-[color:var(--line)]">
              <div className="flex items-center justify-between px-4 pt-3">
                <p className="text-xs uppercase tracking-wide text-orange-400/60">
                  Controlando ficha como Mestre — todas as ações abaixo aplicam direto em {selected.name}, sem fila.
                </p>
                <button
                  className="text-xs text-red-400 hover:text-red-200"
                  onClick={() => {
                    if (confirm(`Remover ${selected.name} da mesa? Isso apaga o personagem.`)) {
                      deleteCharacter(table.id, selected.id)
                      setSelectedId(null)
                    }
                  }}
                >
                  remover personagem
                </button>
              </div>
              <PlayerView table={table} characterId={selected.id} asGM />
            </div>
          )}
        </div>
      )}

      {tab === 'combate' && <CombatTracker table={table} characters={characters} npcs={npcs} companions={companions} naCena={naCena} />}

      {tab === 'encontros' && <EncontrosDaMesa table={table} npcs={npcs} characters={characters} companions={companions} scene={scene} />}

      {tab === 'npcs' && (
        <div className="flex flex-col gap-3">
          {/* Jogar com a criatura vem antes de editá-la: no meio da cena o
              mestre quer agir com ela, não mexer nos números dela. */}
          {npcsDaMesa.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <SectionTitle>Jogar com uma criatura</SectionTitle>
                <Select
                  value={emJogoId}
                  onChange={(e) => setEmJogoId(e.target.value)}
                  className="w-56 px-2 py-0.5 text-xs"
                >
                  <option value="">Escolha a criatura...</option>
                  {npcsDaMesa.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} · PV {n.hp.current}/{n.hp.max}
                      {n.visible ? '' : ' · oculta'}
                    </option>
                  ))}
                </Select>
              </div>
              {emJogo && (
                <CriaturaEmJogo
                  table={table}
                  npc={emJogo}
                  mesa={{ characters, npcs, companions }}
                  scene={cenaDosAlvos}
                  onResolveNow={(cast) =>
                    resolverCast(table, cast, { characters, npcs, companions }, table.gmName).then(() => undefined)
                  }
                />
              )}
            </div>
          )}

          {/* A ficha completa aberta, no topo: é onde o mestre age com ela. */}
          {npcAberto && (
            <div className="rounded-sm border border-[color:var(--orange)]/60" data-ficha-npc-aberta>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
                <p className="text-xs uppercase tracking-wide text-orange-400/60">
                  Ficha de NPC — {npcAberto.name}. As ações abaixo aplicam direto, sem fila.
                </p>
                <button className="text-xs text-orange-400 hover:text-white" onClick={() => setNpcAbertoId(null)}>
                  fechar ficha
                </button>
              </div>
              <PlayerView table={table} characterId={npcAberto.id} asGM />
            </div>
          )}

          <div className="plaque flex flex-col gap-3 rounded-lg p-4" data-criar-npc>
            <div className="flex flex-wrap items-center gap-2">
              <SectionTitle>Novo NPC</SectionTitle>
              {(
                [
                  ['rapida', 'Criação rápida (ficha completa)'],
                  ['simples', 'Ficha simples'],
                  ['assistente', 'Assistente passo a passo'],
                ] as const
              ).map(([k, r]) => (
                <TabChip key={k} active={criandoNPC === k} className="px-2.5 py-1 text-xs" onClick={() => setCriandoNPC(criandoNPC === k ? null : k)}>
                  {r}
                </TabChip>
              ))}
            </div>
            {criandoNPC === 'rapida' && (
              <CriacaoRapidaNPC
                table={table}
                clans={allClans(customClans)}
                pastas={pastasDosNpcs(npcsDaMesa, fichasDeNPC)}
                onCriados={(criados) => {
                  setCriandoNPC(null)
                  if (criados.length === 1) setNpcAbertoId(criados[0].id)
                }}
              />
            )}
            {criandoNPC === 'simples' && <NovoNpcSimples tableId={table.id} pastas={pastasDosNpcs(npcsDaMesa, fichasDeNPC)} />}
            {/* Ficha completa à mão: o mesmo assistente do jogador, sem as
                travas de nível e posto. */}
            {criandoNPC === 'assistente' && (
              <div className="flex flex-col gap-2">
                <label className="flex flex-col gap-1 text-xs text-orange-400/60">
                  nome do NPC
                  <Input value={npcNome} onChange={(e) => setNpcNome(e.target.value)} placeholder="Zabuza Momochi" />
                </label>
                {npcNome.trim() && (
                  <CharacterCreate
                    key={npcNome.trim()}
                    table={table}
                    uid={table.gmUid}
                    characterName={npcNome.trim()}
                    asGM
                    asNPC
                    onCreated={(c) => {
                      setCriandoNPC(null)
                      setNpcNome('')
                      setNpcAbertoId(c.id)
                    }}
                  />
                )}
              </div>
            )}
          </div>

          <NpcManager
            tableId={table.id}
            npcs={npcsDaMesa}
            npcCharacters={fichasDeNPC}
            abertaId={npcAbertoId}
            onOpenCharacter={(id) => {
              setNpcAbertoId(id)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </div>
      )}

      {tab === 'missoes' && <MissionBoard tableId={table.id} missions={missions} asGM />}

      {tab === 'ia' && (
        <CriarComIA
          table={table}
          clans={allClans(customClans)}
          pastasDeNpc={pastasDosNpcs(npcsDaMesa, fichasDeNPC)}
          onAbrirFicha={(id) => {
            setTab('npcs')
            setNpcAbertoId(id)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          onAbrirBestiario={() => setTab('bestiario')}
        />
      )}

      {tab === 'bestiario' && <BestiaryPanel table={table} />}

      {tab === 'gente' && <BestiaryPanel key="gente" table={table} modo="gente" clas={allClans(customClans)} />}

      {tab === 'bingo' && <PainelDoBingoBook table={table} />}

      {tab === 'clas' && <ClanManager table={table} />}
      {tab === 'jutsus' && <JutsuForge tableId={table.id} custom={customJutsus} clans={allClans(customClans)} />}

      {tab === 'loja' && (
        <div className="flex flex-col gap-4">
          <GiftPanel table={table} characters={characters} />
          <ItemForge table={table} />
        </div>
      )}

      {tab === 'som' && <SoundBoard table={table} />}

      {tab === 'sobrevivencia' && <SurvivalPanel table={table} characters={characters} />}

      {tab === 'rolagens' && <GMRoller table={table} gmName={table.gmName} npcs={npcs} characters={characters} scene={cenaDosAlvos} />}

      {tab === 'testes' && <PainelDeTestes tableId={table.id} />}

      {/* Fora da aba Pedidos, os pedidos de rolagem chegam em pop-up. */}
      {tab !== 'pedidos' && <PedidosEmPopup table={table} mesa={{ characters, npcs, companions }} className="right-3 top-3" />}

      {tab === 'pedidos' && (
        <div className="flex flex-col gap-3">
          <RollRequestsPanel table={table} />
          <JutsuCastQueue table={table} mesa={{ characters, npcs, companions }} />
          <ChakraGiftPanel table={table} characters={characters} />
          <PendingRequestsPanel tableId={table.id} gmName={table.gmName} />
        </div>
      )}

      {tab === 'config' && (
        <div className="flex flex-col gap-3">
          <Card className="flex flex-col gap-3 p-4">
            <SectionTitle>Configurações da Mesa</SectionTitle>
            <div className="flex items-center gap-2">
              <Input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} className="w-64" />
              <Button onClick={() => updateTable(table.id, { name: nameDraft })}>Salvar Nome</Button>
            </div>
            <p className="text-sm text-orange-300/60">
              Compartilhe o código <b className="tracking-widest text-orange-200">{table.code}</b> com seu grupo para que entrem na mesa.
            </p>
            <label className="mt-2 flex flex-wrap items-center gap-2 text-sm text-orange-100">
              Nível inicial dos personagens
              <Input
                type="number"
                min={1}
                max={20}
                value={table.startingLevel ?? 1}
                onChange={(e) => updateTable(table.id, { startingLevel: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })}
                className="w-20"
              />
            </label>
            <p className="text-xs text-orange-400/60">
              O manual permite começar acima do 1º nível. Quem entra na mesa é criado neste nível, já com o XP mínimo
              correspondente e o posto shinobi da faixa.
            </p>
          </Card>

          <Card className="flex flex-col gap-2 p-4">
            <div className="flex items-center gap-2">
              <SectionTitle>Liberação de rolagens</SectionTitle>
              <Help title="Liberação de rolagens">
                Ligado, toda rolagem de jogador vira pedido e o dado só rola quando você libera. Desligado, o jogador
                rola na hora e o resultado aparece no registro da mesa.
              </Help>
            </div>
            <label className="flex items-start gap-2 text-sm text-orange-100">
              <input
                type="checkbox"
                className="mt-1"
                checked={table.requireRollApproval}
                onChange={(e) => updateTable(table.id, { requireRollApproval: e.target.checked })}
              />
              <span>
                Toda rolagem de jogador (teste, ataque, dano) espera a sua liberação.
                <span className="block text-xs text-orange-300/60">
                  Desligado, os jogadores rolam na hora. Suas próprias rolagens nunca esperam.
                </span>
              </span>
            </label>
          </Card>

          <Card className="flex flex-col gap-2 p-4">
            <div className="flex items-center gap-2">
              <SectionTitle>Auto-aprovação</SectionTitle>
              <Help title="Auto-aprovação">
                Campos marcados aqui o jogador muda sozinho, sem entrar na sua fila. Anotações já são sempre livres.
                Bom para PV e chakra, que mudam o tempo todo durante a luta.
              </Help>
            </div>
            <p className="text-sm text-orange-300/60">
              Marque os campos que os jogadores podem alterar direto na ficha, sem esperar sua aprovação. Tudo que não estiver
              marcado aqui vira um pedido pendente na aba "Pedidos Pendentes".
            </p>
            <div className="mt-1 grid gap-1.5 sm:grid-cols-2">
              {REQUESTABLE_FIELDS.map((field) => (
                <label key={field} className="flex items-center gap-2 rounded-lg border border-orange-900/30 bg-black/20 px-3 py-1.5 text-sm text-orange-100">
                  <input type="checkbox" checked={table.autoApproveFields.includes(field)} onChange={() => toggleAutoApprove(field)} />
                  {REQUESTABLE_FIELD_LABELS[field]}
                </label>
              ))}
            </div>
          </Card>
        </div>
      )}

      <LogFeed tableId={table.id} compact />
    </div>
  )
}
