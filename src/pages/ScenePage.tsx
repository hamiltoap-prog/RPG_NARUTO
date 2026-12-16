import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge, Button, Card, Input, SectionTitle, Select, TabChip } from '../components/ui'
import { DiceOverlay } from '../components/DiceOverlay'
import { Icone } from '../components/Icone'
import {
  CAMERA_INICIAL,
  camaraDaPinca,
  distancia,
  limitarCamera,
  meio,
  zoomNoPonto,
  zoomParaPreencher,
  type CameraLocal,
  type PontoNaTela,
} from '../lib/cameraLocal'
import { firebaseConfigured } from '../firebase'
import { useAuthUid } from '../hooks/useAuth'
import { drawFog, emptyFog, fogRows, isRevealed, paintFog, remapFog, resampleFog, setAll } from '../lib/fog'
import { newId } from '../lib/id'
import { condicoesDe, efeitoDaCondicao, selo } from '../lib/conditions'
import { arteDaMarionete, arteDaPeca, arteDoTemporario, modoDaPeca, podeUsarPng } from '../lib/tokenArt'
import { EnxameAtras, EnxameNaFrente } from '../components/Enxame'
import { quadradosDoTamanho } from '../lib/summon'
import { useTableJutsus } from '../hooks/useTableJutsus'
import { useTribosDaMesa } from '../hooks/useTribosDaMesa'
import { ehLinkDoDrive, normalizeImageUrl } from '../lib/imageUrl'
import { AvisoDoDrive } from '../components/AvisoDoDrive'
import { VistasDaPeca } from '../components/TokenArtEditor'
import { GiroDaPeca } from '../components/GiroDaPeca'
import { SceneLibraryPanel, trocarDeCenaComEncontros } from '../components/SceneLibraryPanel'
import { SoundBoard, SoundHost, useMesaDeSom } from '../components/TableSound'
import { PainelDePecas, type AlvoDeColocar, type PedidoDePeca } from '../components/PainelDePecas'
import { PainelDeEncontro, PREFERENCIAS_PADRAO } from '../components/PainelDeEncontro'
import { EncontroEmAndamento } from '../components/EncontroEmAndamento'
import { resolverCast } from '../components/JutsuCastPanel'
import { CombateFlutuante } from '../components/CombateFlutuante'
import { PedidosEmPopup } from '../components/PedidosEmPopup'
import { FichaFlutuante } from '../components/FichaFlutuante'
import { entrarNoCombate, rolarIniciativa } from '../components/CombatTracker'
import { gerarCriatura } from '../lib/criaturaRapida'
import type { EncontroSorteado } from '../lib/encontros'
import { ficaPertoDaVila, gerarPessoa, pastaDaGente } from '../lib/genteComum'
import type { EncontroDeGente } from '../lib/genteComum'
import { npcDaCriatura } from '../lib/bestiario'
import { somDaCena } from '../lib/audioPlan'
import { mostrarCaminho, paraGravar, todasAsPastas } from '../lib/pastas'
import { HistoriaNaTela, useHistoriaNoAr } from '../components/ModoHistoria'
import { BingoBook } from '../components/bingo/BingoBook'
import { AvisoDeSoltar, ImagemNaTelaOverlay, PainelDaImagem, useColarEArrastar, useEnvioDeImagem, useImagemNaTela } from '../components/ImagemNaTela'
import { PainelDaCall } from '../components/voz/PainelDaCall'
import { ChatDaMesa } from '../components/ChatDaMesa'
import { PainelDeTestes } from '../components/chamadas/PainelDeTestes'
import { ResolvedorDeChamadas } from '../components/chamadas/ResolvedorDeChamadas'
import { ChamadasDoJogador } from '../components/chamadas/ChamadasDoJogador'
import { getStoredName } from '../lib/localMemory'
import { meuPersonagem } from '../lib/meuPersonagem'
import { cloneDisfarcado } from '../lib/disfarceDoClone'
import { useVoz } from '../components/voz/VozProvider'
import type { Ficha } from '../lib/conditions'
import {
  EMPTY_MAP,
  MAX_GRID_COLUMNS,
  MAX_MAP_ZOOM,
  MIN_GRID_COLUMNS,
  MIN_MAP_ZOOM,
  clamp01,
  distanceInSquares,
  fitStage,
  gridColumns,
  clampMapOffsets,
  mapOffsetLimit,
  mapTransform,
  remapTokens,
  snapToGrid,
  stageAspect,
  tokenSquares,
  tokenWidth,
  vagasPerto,
} from '../lib/sceneGeometry'
import {
  addScenePing,
  addSceneLibraryItem,
  mudarCenaDosEncontros,
  cleanupOldPings,
  createNPC,
  encerrarBichosDoEncontro,
  limparEfeitosVelhos,
  updateSceneLibraryItem,
  listenCharacters,
  listenCompanions,
  listenShop,
  listenNPCs,
  listenScene,
  listenSceneOcultas,
  listenSceneLibrary,
  listenScenePings,
  listenTable,
  saveScene,
  saveSceneTokens,
  updateCharacterDirect,
  updateCompanion,
  updateNPC,
  updateTable,
} from '../lib/store'
import { CENA_AVULSA, chaveDaCena, encontrosDaCena, pecasDoRetrato } from '../lib/cenasDosEncontros'
import { urlDoEfeito } from '../lib/efeitosDosJutsus'
import { useEfeitosDosJutsus } from '../hooks/useEfeitosDosJutsus'
import { DEFAULT_STAGE_ASPECT, PING_LIFETIME_MS } from '../types'
import type {
  Character,
  GameTable,
  Companion,
  ShopItem,
  TokenMode,
  TokenVistas,
  NPC,
  Scene,
  SceneFog,
  SceneLibraryItem,
  SceneAudio,
  StoryShow,
  SceneMap,
  ScenePing,
  SceneToken,
  SceneTokenKind,
} from '../types'

/** Escuridão do local sem luz, para os jogadores. */
const DARKNESS_ALPHA = 0.82
/** O mestre precisa enxergar a cena que está narrando: para ele a escuridão é
 * só uma sombra que mostra até onde a luz chega, como a névoa. */
const DARKNESS_ALPHA_GM = 0.45
/** Alcance da luz como fração da largura do palco — assim a poça de luz é a
 * mesma em qualquer tela. */
const LIGHT_RX = 0.13
/** Parte central da poça que fica totalmente limpa. */
const LIGHT_CLEAR = 0.45
/** Até onde a luz ainda revela uma criatura para os jogadores. */
const LIGHT_REVEAL = 1.15
/** Tamanho do brilho quente (efeito de tocha) sobre o alcance da luz. */
const GLOW_SCALE = 1.25
/** Quanto tempo uma tocha acesa dura, em milissegundos. */
const TORCH_DURATION = 60 * 60 * 1000

type Tool = 'mover' | 'revelar' | 'esconder' | 'marcar' | 'regua'

const PRESET_ASPECTS = [
  { label: '16:10', value: 16 / 10 },
  { label: '16:9', value: 16 / 9 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: 'quadrado', value: 1 },
]

const EMPTY_SCENE: Scene = {
  backgroundUrl: '',
  tokens: [],
  revealed: false,
  updatedAt: 0,
  timeOfDay: 'day',
  locationLit: true,
  map: EMPTY_MAP,
  gridColumns: 20,
  showGrid: true,
}

/** Quem pediu ao sistema para reduzir movimento vê a foto, não o vídeo do retrato. */
const semMovimento = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

export function ScenePage() {
  const { code = '' } = useParams()
  const tableId = code.toUpperCase()
  const uid = useAuthUid()

  const [table, setTable] = useState<GameTable | null | undefined>(undefined)
  const [sceneState, setSceneState] = useState<Scene | null | undefined>(undefined)
  const [characters, setCharacters] = useState<Character[]>([])
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [companions, setCompanions] = useState<Companion[]>([])
  const [pings, setPings] = useState<ScenePing[]>([])
  const [library, setLibrary] = useState<SceneLibraryItem[]>([])

  const [tool, setTool] = useState<Tool>('mover')
  const [brush, setBrush] = useState(4)
  const [panel, setPanel] = useState<'mapa' | 'pecas' | 'biblioteca' | 'som' | 'testes' | 'encontro' | 'imagem' | null>(null)
  // Janela flutuante de combate: o mestre escolhe quem luta clicando nas peças.
  const [combateAberto, setCombateAberto] = useState(false)
  const [escolhendoCombate, setEscolhendoCombate] = useState(false)
  const [escolhidosCombate, setEscolhidosCombate] = useState<string[]>([])
  // Clique (sem arrastar) numa peça: menu com "Ficha"; a ficha abre flutuando.
  const cliqueNaPeca = useRef<{ id: string; x: number; y: number } | null>(null)
  const [menuPeca, setMenuPeca] = useState<{ tokenId: string; x: number; y: number } | null>(null)
  const [fichaAberta, setFichaAberta] = useState<string | null>(null)
  // Imagem na tela: o mestre arrasta ou cola, todos veem; fechou, apagou.
  const imagemNaTela = useImagemNaTela(tableId)
  const envioDeImagem = useEnvioDeImagem(tableId)
  const [ruler, setRuler] = useState<{ from: { x: number; y: number }; to: { x: number; y: number } } | null>(null)
  const [now, setNow] = useState(Date.now())

  const stageRef = useRef<HTMLDivElement | null>(null)
  /** Estado, e não ref: o elemento só nasce depois que a mesa carrega, e um
   * `useRef` não avisa o efeito de que ele apareceu — era por isso que o palco
   * ficava preso na faixa de 300px. */
  const [wrapEl, setWrapEl] = useState<HTMLDivElement | null>(null)
  const fogCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const draggingToken = useRef<string | null>(null)
  const paintingFog = useRef(false)
  const drawingRuler = useRef(false)
  /* Lupa local (ver lib/cameraLocal): zoom e arraste só de quem olha. */
  const [camera, setCamera] = useState<CameraLocal>(CAMERA_INICIAL)
  /** Dedos na tela agora, em px a partir do centro da janela. */
  const dedos = useRef(new Map<number, PontoNaTela>())
  const pinca = useRef<{ camera: CameraLocal; distancia: number; meio: PontoNaTela } | null>(null)
  /** Arrastar o mapa com um dedo (ferramenta Mover, fora das peças). */
  const arrastoDoMapa = useRef<{ id: number; inicio: PontoNaTela; camera: CameraLocal } | null>(null)
  const tamanhos = useRef({ palco: { width: 0, height: 0 }, janela: { width: 0, height: 0 } })
  /** Espelho da cena para os manipuladores de ponteiro: o `pointerup` pode
   * chegar antes do React repintar, e aí o estado do fecho ainda seria o
   * anterior ao último arraste. O ref é sempre o valor mais recente. */
  const sceneRef = useRef<Scene>(EMPTY_SCENE)

  useEffect(() => {
    if (!firebaseConfigured) return
    return listenTable(tableId, setTable)
  }, [tableId])

  // A cena que todos veem + (só para o mestre) as peças ocultas, que moram
  // num documento à parte. As duas chegam separadas e são juntadas aqui; na
  // hora de gravar, `saveScene` separa de novo.
  const cenaVisivel = useRef<Scene | null | undefined>(undefined)
  const pecasOcultas = useRef<SceneToken[]>([])
  const recompor = useCallback(() => {
    const v = cenaVisivel.current
    if (v === undefined) return
    const ocultas = pecasOcultas.current
    if (v === null && ocultas.length === 0) {
      setSceneState(null)
      return
    }
    const base = v ?? EMPTY_SCENE
    setSceneState({ ...base, tokens: [...(base.tokens ?? []).filter((t) => !t.oculta), ...ocultas] })
  }, [])

  useEffect(() => {
    if (!firebaseConfigured) return
    return listenScene(tableId, (cena) => {
      cenaVisivel.current = cena
      recompor()
    })
  }, [tableId, recompor])

  useTableJutsus(tableId)
  // Efeito do jutsu embaixo da peça de quem lança; fumaça quando um clone
  // entra no mapa (a peça surge no meio dela).
  const efeitos = useEfeitosDosJutsus(tableId, sceneState ? sceneState.tokens ?? [] : null)

  useTribosDaMesa(tableId)
  useEffect(() => listenCharacters(tableId, setCharacters), [tableId])
  // `npcsProntos`: a faxina das peças de encontro só confia na lista depois
  // da primeira leitura — antes dela, "não tem a ficha" não quer dizer nada.
  const [npcsProntos, setNpcsProntos] = useState(false)
  useEffect(
    () =>
      listenNPCs(tableId, (lista) => {
        setNpcs(lista)
        setNpcsProntos(true)
      }),
    [tableId],
  )
  // Sem saber se a lista já chegou, a faxina das peças temporárias apagava a
  // peça de toda marionete/invocação ao abrir a tela (a lista começa vazia).
  const [companionsProntos, setCompanionsProntos] = useState(false)
  useEffect(
    () =>
      listenCompanions(tableId, (lista) => {
        setCompanions(lista)
        setCompanionsProntos(true)
      }),
    [tableId],
  )
  useEffect(() => listenScenePings(tableId, setPings), [tableId])
  // A forja das marionetes: a arte acertada lá depois (direções da peça)
  // chega na marionete que já está em campo.
  const [forjadas, setForjadas] = useState<ShopItem[]>([])
  useEffect(() => listenShop(tableId, (itens) => setForjadas(itens.filter((i) => i.puppet))), [tableId])

  const isGM = Boolean(uid && table && table.gmUid === uid)
  // Colar ou arrastar uma imagem em qualquer lugar da tela já a põe no ar.
  const arrastandoImagem = useColarEArrastar(isGM, panel === 'imagem', (r) => {
    setPanel('imagem')
    void envioDeImagem.enviar(r)
  })

  useEffect(() => {
    if (!firebaseConfigured || !isGM) return
    return listenSceneOcultas(tableId, (tokens) => {
      pecasOcultas.current = tokens
      recompor()
    })
  }, [tableId, isGM, recompor])
  // O som toca aqui, e só aqui — nas fichas não.
  const { tracks, sceneAudio } = useMesaDeSom(tableId)
  const historiaNoAr = useHistoriaNoAr(tableId)
  const voz = useVoz()

  useEffect(() => {
    if (!isGM) return
    return listenSceneLibrary(tableId, setLibrary)
  }, [tableId, isGM])

  // Trocar de ferramenta apaga a medição na tela — senão a linha da régua fica
  // pendurada no mapa depois que já serviu.
  useEffect(() => {
    if (tool !== 'regua') setRuler(null)
  }, [tool])

  // Relógio grosso: só precisa reagir a tempo para as tochas apagarem e as
  // marcações sumirem, não precisa de precisão de segundo.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  // Faxina das marcações velhas fica com o mestre, que já tem permissão.
  useEffect(() => {
    if (!isGM) return
    const t = setInterval(() => {
      cleanupOldPings(tableId, 60_000).catch(() => {})
      limparEfeitosVelhos(tableId, 60_000).catch(() => {})
    }, 60_000)
    return () => clearInterval(t)
  }, [tableId, isGM])

  useEffect(() => {
    if (!wrapEl) return
    const measure = () => setViewport({ width: wrapEl.clientWidth, height: wrapEl.clientHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(wrapEl)
    measure()
    return () => observer.disconnect()
  }, [wrapEl])

  // Rodinha do mouse: zoom da lupa local, em volta do ponteiro.
  useEffect(() => {
    if (!wrapEl) return
    const roda = (e: WheelEvent) => {
      e.preventDefault()
      const r = wrapEl.getBoundingClientRect()
      const q = { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) }
      const { palco, janela } = tamanhos.current
      setCamera((c) => limitarCamera(zoomNoPonto(limitarCamera(c, palco, janela), c.z * Math.pow(1.0018, -e.deltaY), q), palco, janela))
    }
    wrapEl.addEventListener('wheel', roda, { passive: false })
    return () => wrapEl.removeEventListener('wheel', roda)
  }, [wrapEl])

  // A cena pode existir só com o som: o mestre escolhe música antes de montar
  // o primeiro mapa, e o documento nasce sem peças nem fundo. Por baixo vai o
  // padrão, para nada aqui tropeçar num campo que ainda não existe.
  const scene: Scene = sceneState ? { ...EMPTY_SCENE, ...sceneState, tokens: sceneState.tokens ?? [] } : EMPTY_SCENE
  sceneRef.current = scene
  const aspect = stageAspect(scene)
  const columns = gridColumns(scene)
  const stage = fitStage(viewport.width, viewport.height, aspect)
  tamanhos.current = { palco: stage, janela: viewport }
  const cam = limitarCamera(camera, stage, viewport)
  const fog = scene.fog
  const locationLit = scene.locationLit ?? true
  const timeOfDay = scene.timeOfDay ?? 'day'

  // O mestre não tem personagem: as fichas que ele cria (NPCs, fichas de
  // jogador feitas por ele) saem com o uid dele como dono, e a primeira delas
  // virava "o personagem do mestre" — o nome dela aparecia na marcação.
  // Pelo login e, em segundo aparelho, pelo nome com que o jogador entrou
  // (ver lib/meuPersonagem).
  const myCharacter = useMemo(
    () => (isGM ? undefined : meuPersonagem(characters, uid, getStoredName(tableId))),
    [characters, uid, isGM, tableId],
  )

  const persist = useCallback(
    (next: Scene) => {
      setSceneState(next)
      saveScene(tableId, next).catch((err) => console.error('[Mesa Ninja] Não foi possível salvar a cena:', err))
    },
    [tableId],
  )

  /** Movimento de peça: o mestre salva a cena toda; o jogador só as peças. */
  const persistTokens = useCallback(
    (tokens: SceneToken[]) => {
      setSceneState((prev) => ({ ...(prev ?? EMPTY_SCENE), tokens }))
      const write = isGM ? saveScene(tableId, { ...sceneRef.current, tokens }) : saveSceneTokens(tableId, tokens)
      write.catch((err) => console.error('[Mesa Ninja] Não foi possível mover a peça:', err))
    },
    [tableId, isGM],
  )

  // ---------- Desenho da névoa ----------
  useEffect(() => {
    const canvas = fogCanvasRef.current
    if (!canvas || !fog?.enabled || stage.width === 0) return
    canvas.width = Math.round(stage.width)
    canvas.height = Math.round(stage.height)
    // O mestre enxerga através da névoa (só o bastante para saber onde está);
    // para o jogador, ela é opaca de verdade.
    drawFog(canvas, fog, { alpha: isGM ? 0.55 : 0.97, softness: 0.9 })
  }, [fog, stage.width, stage.height, isGM])

  // ---------- Coordenadas ----------
  function pointToStage(e: { clientX: number; clientY: number }): { x: number; y: number } | null {
    const el = stageRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    return { x: clamp01((e.clientX - rect.left) / rect.width), y: clamp01((e.clientY - rect.top) / rect.height) }
  }

  // ---------- Peças ----------
  function canDrag(t: SceneToken) {
    if (tool !== 'mover') return false
    if (isGM) return true
    if (!table?.playersMoveTokens) return false
    return ehMinha(t)
  }

  /** A peça é do jogador que está olhando? Vale para a ficha dele e para os
   * clones e invocações que ele criou — o clone age no turno dele. */
  function ehMinha(t: SceneToken) {
    if (!myCharacter) return false
    if (t.refType === 'character') return t.refId === myCharacter.id
    if (t.refType === 'companion') {
      return companions.some((c) => c.id === t.refId && c.ownerCharacterId === myCharacter.id)
    }
    return false
  }

  /** Com a janela de combate escolhendo, clicar na peça põe (ou tira) da luta
   * em vez de arrastar. Durante a luta, a peça clicada entra com a iniciativa
   * rolada na hora. */
  function cliqueDeCombate(token: SceneToken): boolean {
    if (!isGM || !table || !combateAberto || !escolhendoCombate || !token.refType || !token.refId) return false
    const ref = `${token.refType}:${token.refId}`
    if (!table.combatActive) {
      setEscolhidosCombate((atual) => (atual.includes(ref) ? atual.filter((r) => r !== ref) : [...atual, ref]))
      return true
    }
    if (table.combatOrder.some((p) => p.ref === ref)) return true
    const ficha = fichaDaPeca(token)
    if (ficha) void entrarNoCombate(table, ref, ficha.name, rolarIniciativa(ficha))
    return true
  }

  function onTokenPointerDown(e: React.PointerEvent, token: SceneToken) {
    if (cliqueDeCombate(token)) {
      e.stopPropagation()
      return
    }
    if (!canDrag(token)) return
    e.stopPropagation()
    if (isGM) cliqueNaPeca.current = { id: token.id, x: e.clientX, y: e.clientY }
    setMenuPeca(null)
    draggingToken.current = token.id
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }

  function onStagePointerMove(e: React.PointerEvent) {
    const point = pointToStage(e)
    if (!point) return

    if (draggingToken.current) {
      const id = draggingToken.current
      const token = scene.tokens.find((t) => t.id === id)
      if (!token) return
      const squares = token.squares ?? 1
      const snapped = snapToGrid(point.x, point.y, squares, columns, aspect)
      setSceneState((prev) => {
        const base = prev ?? EMPTY_SCENE
        return { ...base, tokens: base.tokens.map((t) => (t.id === id ? { ...t, ...snapped } : t)) }
      })
      return
    }

    if (paintingFog.current && fog && isGM) {
      const next = paintFog(fog, point.x, point.y, brush, tool === 'revelar')
      setSceneState((prev) => ({ ...(prev ?? EMPTY_SCENE), fog: next }))
      return
    }

    if (drawingRuler.current) setRuler((prev) => (prev ? { ...prev, to: point } : prev))
  }

  function onStagePointerDown(e: React.PointerEvent) {
    setMenuPeca(null)
    const point = pointToStage(e)
    if (!point) return

    // Mestre escolheu uma peça no painel: este clique diz onde ela entra.
    if (colocando && isGM) {
      const alvo = colocando
      setColocando(null)
      void materializar(alvo, point)
      return
    }

    if (tool === 'marcar') {
      addScenePing(tableId, { x: point.x, y: point.y, label: isGM ? 'Mestre' : (myCharacter?.name ?? getStoredName(tableId) ?? 'Jogador') }).catch(() => {})
      return
    }
    if (tool === 'regua') {
      drawingRuler.current = true
      setRuler({ from: point, to: point })
      return
    }
    // Mover, fora das peças, com zoom: um dedo arrasta o mapa.
    if (tool === 'mover' && cam.z > 1 && wrapEl) {
      arrastoDoMapa.current = { id: e.pointerId, inicio: noCentro(e), camera: cam }
      return
    }
    if ((tool === 'revelar' || tool === 'esconder') && isGM) {
      if (!fog) return
      paintingFog.current = true
      const next = paintFog(fog, point.x, point.y, brush, tool === 'revelar')
      setSceneState((prev) => ({ ...(prev ?? EMPTY_SCENE), fog: next }))
    }
  }

  function onStagePointerUp(e?: React.PointerEvent) {
    // Soltou quase onde apertou: foi um clique, não um arraste — abre o menu.
    const clique = cliqueNaPeca.current
    cliqueNaPeca.current = null
    if (clique && e?.type === 'pointerup' && Math.hypot(e.clientX - clique.x, e.clientY - clique.y) < 6) {
      setMenuPeca({ tokenId: clique.id, x: e.clientX, y: e.clientY })
    }
    // A escrita no Firestore acontece ao soltar: durante o arraste/pintura o
    // estado local já dá o retorno imediato, sem martelar o banco.
    if (draggingToken.current) {
      draggingToken.current = null
      persistTokens(sceneRef.current.tokens)
    }
    if (paintingFog.current) {
      paintingFog.current = false
      if (isGM) persist({ ...sceneRef.current })
    }
    drawingRuler.current = false
  }

  // ---------- Lupa local: pinça, arraste e botões ----------
  function noCentro(e: { clientX: number; clientY: number }): PontoNaTela {
    const r = wrapEl?.getBoundingClientRect()
    if (!r) return { x: 0, y: 0 }
    return { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) }
  }

  /* Os três manipuladores abaixo rodam na fase de CAPTURA, antes das peças e
   * do palco: assim que o segundo dedo encosta, o gesto vira pinça e nada
   * mais (arrastar peça, régua, marcar) recebe o movimento. */
  function dedoDesce(e: React.PointerEvent) {
    if (e.pointerType === 'mouse') return
    dedos.current.set(e.pointerId, noCentro(e))
    if (dedos.current.size === 2) {
      onStagePointerUp()
      setRuler(null)
      arrastoDoMapa.current = null
      const [a, b] = [...dedos.current.values()]
      pinca.current = { camera: cam, distancia: distancia(a, b), meio: meio(a, b) }
    }
    if (dedos.current.size >= 2) e.stopPropagation()
  }

  function dedoMove(e: React.PointerEvent) {
    const arrasto = arrastoDoMapa.current
    if (arrasto && arrasto.id === e.pointerId) {
      e.stopPropagation()
      const p = noCentro(e)
      setCamera(limitarCamera({ ...arrasto.camera, x: arrasto.camera.x + p.x - arrasto.inicio.x, y: arrasto.camera.y + p.y - arrasto.inicio.y }, stage, viewport))
      return
    }
    if (!dedos.current.has(e.pointerId)) return
    dedos.current.set(e.pointerId, noCentro(e))
    if (pinca.current && dedos.current.size >= 2) {
      e.stopPropagation()
      const [a, b] = [...dedos.current.values()]
      setCamera(limitarCamera(camaraDaPinca(pinca.current, { distancia: distancia(a, b), meio: meio(a, b) }), stage, viewport))
    }
  }

  function dedoSobe(e: React.PointerEvent) {
    if (arrastoDoMapa.current?.id === e.pointerId) arrastoDoMapa.current = null
    dedos.current.delete(e.pointerId)
    if (dedos.current.size < 2) pinca.current = null
  }

  function zoomPelosBotoes(fator: number) {
    setCamera(limitarCamera(zoomNoPonto(cam, cam.z * fator, { x: 0, y: 0 }), stage, viewport))
  }

  /** ⤢: do mapa inteiro para "preencher a tela", e de qualquer zoom de volta ao inteiro. */
  function alternarEnquadramento() {
    if (cam.z > 1.01) setCamera(CAMERA_INICIAL)
    else setCamera(limitarCamera({ z: zoomParaPreencher(stage, viewport), x: 0, y: 0 }, stage, viewport))
  }

  // ---------- Ações do mestre ----------
  /**
   * Procura um quadrado vazio começando pelo canto de cima à esquerda. Sem
   * isso toda peça nova nasce no meio do palco, em cima da anterior, e o
   * mestre precisa separar as peças na mão antes de usar.
   */
  function freeSpot(squares: number): { x: number; y: number } {
    const cellX = 1 / columns
    const cellY = aspect / columns
    const taken = scene.tokens.filter((t) => t.onBoard !== false)
    for (let row = 0; row * cellY < 1; row++) {
      for (let col = 0; col * cellX < 1; col++) {
        const spot = snapToGrid(col * cellX + (squares * cellX) / 2, row * cellY + (squares * cellY) / 2, squares, columns, aspect)
        const livre = taken.every((t) => Math.abs(t.x - spot.x) > cellX / 2 || Math.abs(t.y - spot.y) > cellY / 2)
        if (livre) return spot
      }
    }
    return snapToGrid(0.5, 0.5, squares, columns, aspect)
  }

  /**
   * Cria uma peça. Sem opções, vai para a bandeja (pronta, fora do mapa);
   * com `onde`, entra no mapa naquele ponto; com `oculta`, só o mestre vê.
   * Parte sempre da cena mais recente (`sceneRef`): a criação pode vir depois
   * de esperar o banco (criatura do bestiário virando NPC).
   */
  function addToken(
    partial: Partial<SceneToken> & { label: string; kind: SceneTokenKind },
    opcoes: { onde?: { x: number; y: number } | null; oculta?: boolean; noMapa?: boolean } = {},
  ) {
    const squares = partial.squares ?? 1
    const spot = opcoes.onde ? snapToGrid(opcoes.onde.x, opcoes.onde.y, squares, columns, aspect) : freeSpot(squares)
    const token: SceneToken = {
      id: newId(),
      label: partial.label,
      kind: partial.kind,
      imageUrl: partial.imageUrl,
      x: spot.x,
      y: spot.y,
      size: 0.07,
      squares,
      refType: partial.refType,
      refId: partial.refId,
      temporary: partial.temporary,
      onBoard: opcoes.noMapa ?? false,
      oculta: opcoes.oculta || undefined,
    }
    const atual = sceneRef.current
    persist({ ...atual, tokens: [...atual.tokens, token] })
  }

  /* --- Colocar peças clicando no mapa (mestre) ----------------------------- */

  const [colocando, setColocando] = useState<AlvoDeColocar | null>(null)
  const [destaque, setDestaque] = useState<string | null>(null)

  /** "Localizar": a peça pisca no mapa do mestre por alguns segundos. */
  function localizar(id: string) {
    setDestaque(id)
    window.setTimeout(() => setDestaque((d) => (d === id ? null : d)), 3500)
  }

  /** A peça que um pedido vira (criatura do bestiário vira NPC antes). */
  async function pecaDoAlvo(alvo: AlvoDeColocar): Promise<PedidoDePeca | null> {
    if (alvo.tipo === 'nova') return alvo.peca
    if (alvo.tipo !== 'criatura') return null
    const e = alvo.criatura
    const npc = await createNPC(tableId, npcDaCriatura(e, tableId))
    // Invocação e bicho feito pela tabela (criação rápida) ocupam o tamanho dele.
    const quadrados = e.kind === 'summon' || (e.sourceId && e.size) ? quadradosDoTamanho(e.size) : 1
    return { label: e.name, kind: e.kind === 'boss' ? 'boss' : 'monster', imageUrl: e.imageUrl, refType: 'npc', refId: npc.id, squares: quadrados }
  }

  /** Põe no mapa (`onde`) ou na bandeja (`onde` nulo). */
  async function materializar(alvo: AlvoDeColocar, onde: { x: number; y: number } | null) {
    if (alvo.tipo === 'existente') {
      const t = sceneRef.current.tokens.find((x) => x.id === alvo.tokenId)
      if (!t) return
      const squares = t.squares ?? 1
      const p = onde ? snapToGrid(onde.x, onde.y, squares, columns, aspect) : freeSpot(squares)
      const atual = sceneRef.current
      persist({ ...atual, tokens: atual.tokens.map((x) => (x.id === t.id ? { ...x, ...p, onBoard: true, oculta: alvo.oculta || undefined } : x)) })
      return
    }
    const peca = await pecaDoAlvo(alvo)
    if (peca) addToken(peca, { onde, oculta: alvo.oculta, noMapa: Boolean(onde) })
  }

  /**
   * Encontro sorteado vai para o mapa: cada bicho vira ficha temporária
   * (pasta "Encontros") e peça oculta perto do grupo, sem cair em cima de
   * ninguém. Uma gravação só da cena no fim — várias `addToken` seguidas
   * passariam umas por cima das outras.
   */
  async function porEncontroNoMapa(enc: EncontroSorteado) {
    const fichas = enc.individuos.map((ind) => gerarCriatura({ familiaId: enc.familiaId, especie: enc.especie, rank: ind.rank, kind: 'animal' }))
    const varios = enc.individuos.length > 1
    const criados = await Promise.all(
      fichas.map(async (f, i) => {
        if (!f) return null
        const ind = enc.individuos[i]
        const nome = varios ? f.name.replace(' (', ` ${i + 1} (`) : f.name
        const nomeFinal = ind.alfa ? nome.replace(' (', ' alfa (') : nome
        const entry = { ...f, name: nomeFinal, id: '', tableId, createdAt: Date.now() }
        const npc = await createNPC(tableId, { ...npcDaCriatura(entry, tableId), visible: false, folder: 'Encontros', encontro: true, cenaId: chaveDaCena(sceneRef.current) })
        return { npc, squares: quadradosDoTamanho(f.size), imageUrl: f.imageUrl }
      }),
    )
    const ok = criados.filter((c): c is NonNullable<typeof c> => Boolean(c))
    porPecasPertoDoGrupo(ok.map((c) => ({ ...c, kind: 'monster' as const })))
  }

  /**
   * Gente sorteada vai para o mapa do mesmo jeito: ficha temporária na pasta
   * "Encontros" e peça oculta perto do grupo. Perto de uma vila, quem mora
   * ali (e não é hostil) leva marcada a pasta da gente comum do país: quando
   * o encontro for dispensado, a ficha fica na mesa em vez de sumir.
   */
  async function porGenteNoMapa(enc: EncontroDeGente, pertoDaVila: boolean) {
    // Rosto repetido no mesmo bando (ou igual ao de alguém que já está no
    // mapa) só quando não sobra nenhum outro — ver escolherImagem.
    const noMapa = sceneRef.current.tokens.filter((t) => t.onBoard !== false)
    const usadas = new Set(noMapa.map((t) => t.imageUrl).filter((u): u is string => Boolean(u)))
    const fichas = enc.participantes.map((p) => {
      const f = gerarPessoa({ tipoId: p.tipoId, pais: enc.pais, nivel: p.nivel, evitarImagens: usadas })
      if (f?.imageUrl) usadas.add(f.imageUrl)
      return f
    })
    const criados = await Promise.all(
      enc.participantes.map(async (p, i) => {
        const f = fichas[i]
        if (!f) return null
        const nome = p.lider ? f.name.replace(' (', ', líder (') : f.name
        const entry = { ...f, name: nome, id: '', tableId, createdAt: Date.now() }
        const fica = pertoDaVila && ficaPertoDaVila(p.tipoId, enc.postura) ? pastaDaGente(enc.pais) : undefined
        const npc = await createNPC(tableId, {
          ...npcDaCriatura(entry, tableId),
          visible: false,
          folder: 'Encontros',
          encontro: true,
          cenaId: chaveDaCena(sceneRef.current),
          postura: enc.postura,
          ficaNaMesa: fica,
        })
        return { npc, squares: 1, imageUrl: f.imageUrl, kind: enc.postura === 'hostil' ? ('monster' as const) : ('npc' as const) }
      }),
    )
    porPecasPertoDoGrupo(criados.filter((c): c is NonNullable<typeof c> => Boolean(c)))
  }

  /** As peças novas do encontro, ocultas e sem cair em cima de ninguém. Uma gravação só. */
  function porPecasPertoDoGrupo(ok: { npc: NPC; squares: number; imageUrl?: string; kind: SceneTokenKind }[]) {
    if (ok.length === 0) return
    const atual = sceneRef.current
    const noMapa = atual.tokens.filter((t) => t.onBoard !== false)
    const grupo = noMapa.filter((t) => t.refType === 'character' || t.kind === 'pc')
    const centro =
      grupo.length > 0
        ? { x: grupo.reduce((s, t) => s + t.x, 0) / grupo.length, y: grupo.reduce((s, t) => s + t.y, 0) / grupo.length }
        : { x: 0.5, y: 0.5 }
    const ocupadas = noMapa.map((t) => ({ x: t.x, y: t.y, squares: tokenSquares(t, columns) }))
    const vagas = vagasPerto(centro, ok.map((c) => c.squares), ocupadas, columns, aspect)
    const novas: SceneToken[] = ok.map((c, i) => ({
      id: newId(),
      label: c.npc.name,
      kind: c.kind,
      imageUrl: c.imageUrl,
      x: vagas[i].x,
      y: vagas[i].y,
      size: 0.07,
      squares: c.squares,
      refType: 'npc',
      refId: c.npc.id,
      onBoard: true,
      oculta: true,
      encontro: true,
    }))
    const depois = sceneRef.current
    persist({ ...depois, tokens: [...depois.tokens, ...novas] })
  }

  /** O grupo encontrou os bichos: a peça aparece no mapa e a ficha na lista. */
  function revelarBichos(npcIds: string[]) {
    const ids = new Set(npcIds)
    const atual = sceneRef.current
    persist({ ...atual, tokens: atual.tokens.map((t) => (t.refType === 'npc' && t.refId && ids.has(t.refId) ? { ...t, oculta: undefined } : t)) })
    for (const id of ids) void updateNPC(tableId, id, { visible: true })
  }

  // Esc também para de escolher peças para o combate.
  useEffect(() => {
    if (!escolhendoCombate) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setEscolhendoCombate(false)
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [escolhendoCombate])

  // Esc cancela o "clique para colocar".
  useEffect(() => {
    if (!colocando) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setColocando(null)
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [colocando])

  function updateToken(id: string, patch: Partial<SceneToken>) {
    const atual = sceneRef.current
    persist({ ...atual, tokens: atual.tokens.map((t) => (t.id === id ? { ...t, ...patch, ...(patch.oculta === false ? { oculta: undefined } : {}) } : t)) })
  }

  /** A régua do giro: mostra na hora, só na tela de quem gira; grava ao soltar. */
  function girarAoVivo(id: string, rotation: number) {
    setSceneState((prev) => prev && { ...prev, tokens: prev.tokens.map((t) => (t.id === id ? { ...t, rotation } : t)) })
  }

  function removeToken(id: string) {
    persist({ ...scene, tokens: scene.tokens.filter((t) => t.id !== id) })
  }

  function toggleTorch(character: Character) {
    const lit = Boolean(character.lightUntil && character.lightUntil > now)
    updateCharacterDirect(tableId, character.id, { lightUntil: lit ? 0 : Date.now() + TORCH_DURATION }).catch(() => {})
  }

  function setTimeOfDay(next: 'day' | 'night') {
    persist({ ...scene, timeOfDay: next, locationLit: next === 'day' })
  }

  function ensureFog(): void {
    const rows = fogRows(aspect)
    persist({ ...scene, fog: scene.fog ? resampleFog({ ...scene.fog, enabled: true }, scene.fog.cols, rows) : emptyFog(aspect) })
  }

  // ---------- Visibilidade ----------
  const boardTokens = scene.tokens.filter((t) => t.onBoard !== false)

  /** A ficha por trás da peça: personagem, NPC ou ficha temporária. */
  function fichaDaPeca(t: SceneToken): Ficha | undefined {
    if (t.refType === 'character') return characters.find((c) => c.id === t.refId)
    if (t.refType === 'npc') return npcs.find((n) => n.id === t.refId)
    if (t.refType === 'companion') {
      const c = companions.find((x) => x.id === t.refId)
      return c && arteDoTemporario(arteDaMarionete(c, forjadas.find((i) => i.id === c.puppetItemId)?.puppet), characters)
    }
    return undefined
  }

  /**
   * Clone visto por quem não o fez: a peça se passa pelo original (ver
   * lib/disfarceDoClone). Devolve a ficha do original — nome, arte, PV e
   * condições dele — ou nada, quando quem olha pode saber a verdade.
   */
  function disfarceDe(t: SceneToken): Ficha | undefined {
    if (t.refType !== 'companion') return undefined
    const c = companions.find((x) => x.id === t.refId)
    if (!c || !cloneDisfarcado(c, { mestre: isGM, personagemId: myCharacter?.id })) return undefined
    return characters.find((x) => x.id === c.ownerCharacterId) ?? { ...c, name: c.ownerName }
  }

  /** A ficha do original, quando a peça é de um clone. */
  function donoDoClone(t: SceneToken): string | undefined {
    if (t.refType !== 'companion') return undefined
    const c = companions.find((x) => x.id === t.refId)
    return c?.kind === 'clone' ? c.ownerCharacterId : undefined
  }

  /** A peça guarda o nome de quando foi criada; se a ficha foi renomeada
   * depois, quem manda é o nome de agora. */
  function rotuloDe(t: SceneToken) {
    return disfarceDe(t)?.name ?? fichaDaPeca(t)?.name ?? t.label
  }

  /**
   * Faxina das peças temporárias: clone desfeito (ou que chegou a 0 PV) some
   * do mapa. Só o mestre escreve a cena, então só ele faz a limpeza — os
   * outros clientes recebem pelo snapshot.
   */
  useEffect(() => {
    if (!isGM || !sceneState || !companionsProntos) return
    const vivas = new Set(companions.map((c) => c.id))
    const sobrando = (sceneState.tokens ?? []).filter(
      (t) => t.refType === 'companion' && t.refId && !vivas.has(t.refId),
    )
    if (sobrando.length === 0) return
    // Pelo `saveScene`, que separa as ocultas: gravar a lista inteira direto
    // na cena mandaria as peças ocultas para a tela dos jogadores.
    void saveScene(tableId, { ...sceneState, tokens: (sceneState.tokens ?? []).filter((t) => !sobrando.includes(t)) })
  }, [isGM, companions, companionsProntos, sceneState, tableId])

  // Bicho de encontro a 0 PV NÃO some sozinho: fica caído no mapa (dá para
  // saquear, interrogar, narrar), e o mestre tira com um clique na peça.
  // Peça de encontro cuja ficha foi apagada por fora (aba NPCs) também sai.
  useEffect(() => {
    if (!isGM || !sceneState || !npcsProntos) return
    const existem = new Set(npcs.map((n) => n.id))
    const orfas = (sceneState.tokens ?? []).filter((t) => t.encontro && t.refId && !existem.has(t.refId))
    if (orfas.length === 0) return
    void saveScene(tableId, { ...sceneState, tokens: (sceneState.tokens ?? []).filter((t) => !orfas.includes(t)) })
  }, [isGM, npcs, npcsProntos, sceneState, tableId])

  const litTokens = boardTokens.filter((t) => {
    if (t.refType !== 'character') return false
    const c = characters.find((x) => x.id === t.refId)
    return Boolean(c?.lightUntil && c.lightUntil > now)
  })
  const lightRy = LIGHT_RX * aspect

  /** No escuro, inimigos e chefes fora do alcance de qualquer luz somem da
   * tela dos jogadores. Personagens e NPCs seguem visíveis: o grupo sabe onde
   * os seus estão. O terreno não explorado esconde qualquer peça — menos a
   * sua própria, que é como o jogador se localiza. */
  function hiddenInTheDark(t: SceneToken) {
    const isMine = ehMinha(t)
    if (fog?.enabled && !isMine && !isRevealed(fog, t.x, t.y)) return true
    if (t.kind !== 'monster' && t.kind !== 'boss') return false
    if (locationLit) return false
    return !litTokens.some((l) => {
      const dx = (t.x - l.x) / (LIGHT_RX * LIGHT_REVEAL)
      const dy = (t.y - l.y) / (lightRy * LIGHT_REVEAL)
      return dx * dx + dy * dy <= 1
    })
  }

  const visibleTokens = isGM ? scene.tokens.filter((t) => t.onBoard !== false) : boardTokens.filter((t) => !hiddenInTheDark(t))

  const darkAlpha = isGM ? DARKNESS_ALPHA_GM : DARKNESS_ALPHA
  const darkEllipse = `${(LIGHT_RX * 100).toFixed(2)}% ${(lightRy * 100).toFixed(2)}%`
  const glowEllipse = `${(LIGHT_RX * GLOW_SCALE * 100).toFixed(2)}% ${(lightRy * GLOW_SCALE * 100).toFixed(2)}%`
  const darknessBackground = [
    ...litTokens.map(
      (t) =>
        `radial-gradient(ellipse ${darkEllipse} at ${t.x * 100}% ${t.y * 100}%, rgba(6,4,2,0) 0%, rgba(6,4,2,0) ${LIGHT_CLEAR * 100}%, rgba(6,4,2,0.3) 74%, rgba(6,4,2,${darkAlpha}) 100%)`,
    ),
    `linear-gradient(rgba(6,4,2,${darkAlpha}), rgba(6,4,2,${darkAlpha}))`,
  ].join(', ')
  const lightGlowBackground = litTokens
    .map(
      (t) =>
        `radial-gradient(ellipse ${glowEllipse} at ${t.x * 100}% ${t.y * 100}%, rgba(255,205,135,0.6) 0%, rgba(255,182,96,0.38) 35%, rgba(120,70,20,0.12) 70%, rgba(0,0,0,0) 100%)`,
    )
    .join(', ')

  const activeCombatant = table?.combatActive ? table.combatOrder[table.combatTurnIndex]?.ref : undefined
  /** O que o combate sabe sobre cada peça — condições pegando e quem é chefe.
   * Sem isso o mestre teria que olhar a lista de combate e o mapa ao mesmo
   * tempo para lembrar quem está envenenado. */
  const combatePorRef = new Map((table?.combatOrder ?? []).map((p) => [p.ref, p]))
  const livePings = pings.filter((p) => now - p.at < PING_LIFETIME_MS)

  if (!firebaseConfigured) return <p className="p-8 text-center text-amber-200">Firebase não configurado.</p>
  if (table === undefined || sceneState === undefined) {
    return <p className="p-8 text-center text-orange-300/60">Abrindo a cena...</p>
  }
  if (table === null) return <p className="p-8 text-center text-red-300">Mesa "{tableId}" não encontrada.</p>

  const waiting = !isGM && !scene.revealed

  return (
    <div className="flex h-screen flex-col">
      <DiceOverlay tableId={tableId} quem={{ mestre: isGM, personagemId: myCharacter?.id, personagemNome: myCharacter?.name }} />
      {/* "O mestre manda rolar": o mestre resolve, o jogador vê o pedido. */}
      {isGM ? <ResolvedorDeChamadas tableId={tableId} nomeDoMestre={table.gmName} /> : <ChamadasDoJogador tableId={tableId} uid={uid} />}
      <PainelDaCall />
      <HistoriaNaTela tableId={tableId} isGM={isGM} library={library} />
      <ImagemNaTelaOverlay tableId={tableId} isGM={isGM} imagem={imagemNaTela} />
      {!isGM && <BingoBook tableId={tableId} uid={uid} personagem={myCharacter} />}
      {arrastandoImagem && <AvisoDeSoltar />}
      <SoundHost table={table} tracks={tracks} sceneAudio={sceneAudio} isGM={isGM} />
      {/* Pedido de rolagem e de jutsu aparece aqui, sem ir até o painel. */}
      {isGM && <PedidosEmPopup table={table} mesa={{ characters, npcs, companions }} className="right-16 top-[9.5rem]" />}
      {isGM && menuPeca && (() => {
        const t = scene.tokens.find((x) => x.id === menuPeca.tokenId)
        if (!t) return null
        const ref = t.refType && t.refId ? `${t.refType}:${t.refId}` : undefined
        return (
          <div
            className="plaque fixed z-50 flex flex-col gap-1.5 rounded-sm px-2 py-1.5 text-xs shadow-xl"
            style={{ left: Math.max(8, Math.min(menuPeca.x + 12, window.innerWidth - 330)), top: Math.min(menuPeca.y + 12, window.innerHeight - 90) }}
            data-menu-peca={rotuloDe(t)}
          >
            <div className="flex items-center gap-1.5">
              <span className="max-w-40 truncate text-orange-100">{rotuloDe(t)}</span>
              {ref && (
                <Button
                  variant="primary"
                  className="px-2 py-0.5 text-[11px]"
                  onClick={() => {
                    setFichaAberta(ref)
                    setMenuPeca(null)
                  }}
                  data-abrir-ficha
                >
                  <Icone nome="pergaminho" /> Ficha
                </Button>
              )}
              <button className="ml-auto px-1 text-orange-300 hover:text-white" title="Fechar" onClick={() => setMenuPeca(null)}>
                <Icone nome="fechar" tamanho={12} />
              </button>
            </div>
            {/* Giro livre: a imagem da direção mais próxima, girada pela diferença. */}
            <GiroDaPeca
              rotation={t.rotation}
              onPreview={(r) => girarAoVivo(t.id, r)}
              onCommit={(r) => updateToken(t.id, { rotation: r })}
            />
          </div>
        )
      })()}
      {isGM && fichaAberta && (
        <FichaFlutuante
          table={table}
          refDaFicha={fichaAberta}
          characters={characters}
          npcs={npcs}
          companions={companions}
          scene={scene}
          onFechar={() => setFichaAberta(null)}
        />
      )}
      {isGM && combateAberto && (
        <CombateFlutuante
          table={table}
          characters={characters}
          npcs={npcs}
          companions={companions}
          pecas={scene.tokens.filter((t) => t.onBoard !== false)}
          escolhidos={escolhidosCombate}
          setEscolhidos={setEscolhidosCombate}
          escolhendo={escolhendoCombate}
          setEscolhendo={setEscolhendoCombate}
          onFechar={() => {
            setCombateAberto(false)
            setEscolhendoCombate(false)
          }}
        />
      )}

      {/* Barra de comando */}
      <div className="plaque z-20 flex flex-wrap items-center gap-2 rounded-none border-x-0 border-t-0 px-3 py-2">
        <Link to={`/t/${tableId}`} className="barra-link" title={isGM ? 'Painel do mestre' : 'Voltar para a ficha'} data-ir-ficha>
          <Icone nome="voltar" />
          <span>{isGM ? 'Painel' : 'Ficha'}</span>
        </Link>
        {isGM && (
          <Link to={`/t/${tableId}/controle`} target="_blank" data-ir-controle className="barra-link" title="Controle do mestre (tablet/celular)">
            <Icone nome="mixer" tamanho={18} />
            <span className="hidden sm:inline">controle</span>
          </Link>
        )}
        <Link to={`/t/${tableId}/mundo`} data-ir-mundo className="barra-link" title="Mapa do mundo">
          <Icone nome="mundo" tamanho={18} />
          <span className="hidden sm:inline">mundo</span>
        </Link>
        <span className="min-w-0 flex-1 truncate font-serif text-orange-100 sm:flex-none">{table.name}</span>
        <span className="flex items-center gap-1.5">
          <Badge>
            <Icone nome={timeOfDay === 'day' ? 'sol' : 'lua'} titulo={timeOfDay === 'day' ? 'Dia' : 'Noite'} />
            <span className="hidden sm:inline">{timeOfDay === 'day' ? 'Dia' : 'Noite'}</span>
          </Badge>
          <Badge tone={locationLit ? 'good' : 'bad'}>
            <Icone nome="chama" titulo={locationLit ? 'Local iluminado' : 'Sem luz'} className={locationLit ? '' : 'opacity-40'} />
            <span className="hidden sm:inline">{locationLit ? 'Local iluminado' : 'Sem luz'}</span>
          </Badge>
          {table.combatActive && (
            <Badge tone="warn">
              <Icone nome="espadas" /> <span className="hidden sm:inline">combate</span>
            </Badge>
          )}
        </span>
        {/* Chat: discreto de propósito — a mesa está aqui para o mapa. */}
        <ChatDaMesa
          tableId={tableId}
          uid={uid}
          ehMestre={isGM}
          nome={isGM ? 'Mestre' : (myCharacter?.name ?? getStoredName(tableId) ?? 'Jogador')}
        />

        <div className={`flex w-full items-center gap-1.5 sm:ml-auto sm:w-auto sm:flex-wrap ${isGM ? 'flex-wrap' : ''}`} data-ferramentas>
          {(
            [
              ['mover', 'Mover', 'mover'],
              ['marcar', 'Marcar', 'pino'],
              ['regua', 'Régua', 'regua'],
              ...(isGM
                ? ([
                    ['revelar', 'Revelar', 'olho'],
                    ['esconder', 'Esconder', 'olhoFechado'],
                  ] as const)
                : []),
            ] as const
          ).map(([key, label, icone]) => (
            <TabChip
              key={key}
              active={tool === key}
              className={`py-1.5 text-xs sm:px-2.5 sm:py-1 ${isGM ? '' : 'flex-1 sm:flex-none'}`}
              onClick={() => setTool(key)}
              data-ferramenta={key}
            >
              <Icone nome={icone} />
              {label}
            </TabChip>
          ))}
          {isGM && (tool === 'revelar' || tool === 'esconder') && (
            <label className="flex items-center gap-1 text-xs text-orange-300/70">
              pincel
              <input type="range" min={1} max={12} value={brush} onChange={(e) => setBrush(Number(e.target.value))} className="w-20" />
            </label>
          )}
        </div>

        {isGM && (
          <div className="flex w-full flex-wrap items-center gap-1.5 border-t border-[color:var(--line)] pt-2">
            <Button variant={scene.revealed ? 'good' : 'secondary'} onClick={() => persist({ ...scene, revealed: !scene.revealed })}>
              {scene.revealed ? 'Cena no ar' : 'Revelar cena'}
            </Button>
            <Button variant="secondary" onClick={() => setTimeOfDay(timeOfDay === 'day' ? 'night' : 'day')}>
              {timeOfDay === 'day' ? 'Anoitecer' : 'Amanhecer'}
            </Button>
            <Button variant="secondary" onClick={() => persist({ ...scene, locationLit: !locationLit })}>
              {locationLit ? 'Escurecer local' : 'Iluminar local'}
            </Button>
            <Button variant="secondary" onClick={() => persist({ ...scene, showGrid: !scene.showGrid })}>
              {scene.showGrid ? 'Esconder grade' : 'Mostrar grade'}
            </Button>
            {!fog?.enabled ? (
              <Button variant="secondary" onClick={ensureFog}>
                Ligar névoa
              </Button>
            ) : (
              <>
                <Button variant="secondary" onClick={() => persist({ ...scene, fog: setAll(fog, true) })}>
                  Revelar tudo
                </Button>
                <Button variant="secondary" onClick={() => persist({ ...scene, fog: setAll(fog, false) })}>
                  Cobrir tudo
                </Button>
                <Button variant="ghost" onClick={() => persist({ ...scene, fog: { ...fog, enabled: false } })}>
                  desligar névoa
                </Button>
              </>
            )}
            <label className="flex items-center gap-1 text-xs text-orange-200">
              <input
                type="checkbox"
                checked={Boolean(table.playersMoveTokens)}
                onChange={(e) => updateTable(tableId, { playersMoveTokens: e.target.checked })}
              />
              jogadores movem a própria peça
            </label>
            <div className="ml-auto flex flex-wrap gap-1.5">
              <TabChip
                active={combateAberto}
                className="px-2.5 py-1 text-xs"
                onClick={() => {
                  setCombateAberto(!combateAberto)
                  // Abrindo sem luta, já entra escolhendo: é para isso que se abre.
                  if (!combateAberto && !table.combatActive) setEscolhendoCombate(true)
                  if (combateAberto) setEscolhendoCombate(false)
                }}
                data-abrir-combate
              >
                <Icone nome="espadas" /> Combate{table.combatActive ? ' •' : ''}
              </TabChip>
              {(['mapa', 'pecas', 'biblioteca', 'som', 'testes', 'encontro', 'imagem'] as const).map((p) => (
                <TabChip
                  key={p}
                  data-painel-mestre={p}
                  active={panel === p}
                  className="px-2.5 py-1 text-xs"
                  onClick={() => setPanel(panel === p ? null : p)}
                >
                  {p === 'mapa' ? 'Mapa' : p === 'pecas' ? 'Peças' : p === 'biblioteca' ? 'Biblioteca' : p === 'som' ? 'Som' : p === 'encontro' ? (
                    <>
                      <Icone nome="espadas" /> Encontro
                    </>
                  ) : p === 'imagem' ? (
                    <>
                      <Icone nome="imagem" /> Imagem{imagemNaTela ? ' •' : ''}
                    </>
                  ) : (
                    <>
                      <Icone nome="dado" /> Testes
                    </>
                  )}
                </TabChip>
              ))}
            </div>
          </div>
        )}
      </div>

      {isGM && panel === 'som' && (
        <Card className="z-10 flex max-h-[38vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 p-3">
          <SoundBoard table={table} tracks={tracks} sceneAudio={sceneAudio} compacto />
        </Card>
      )}

      {isGM && panel === 'testes' && (
        <Card className="z-10 flex max-h-[45vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 p-3">
          <PainelDeTestes tableId={tableId} />
        </Card>
      )}

      {isGM && panel === 'imagem' && (
        <Card className="z-10 flex max-h-[45vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 p-3">
          <PainelDaImagem tableId={tableId} imagem={imagemNaTela} envio={envioDeImagem} />
        </Card>
      )}

      {isGM && panel === 'encontro' && (
        <Card className="z-10 flex max-h-[45vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 p-3 sm:max-h-[60vh]">
          <EncontroEmAndamento
            table={table}
            bichos={encontrosDaCena(npcs, scene)}
            mesa={{ characters, npcs, companions }}
            scene={scene}
            onResolveNow={(cast) => resolverCast(table, cast, { characters, npcs, companions }, table.gmName).then(() => undefined)}
            ocultos={new Set(scene.tokens.filter((t) => t.encontro && t.oculta && t.refId).map((t) => t.refId!))}
            onRevelar={revelarBichos}
          />
          <PainelDeEncontro
            prefs={{ ...PREFERENCIAS_PADRAO, ...scene.encontro }}
            onPrefs={(p) => persist({ ...sceneRef.current, encontro: p })}
            niveis={characters.filter((c) => !c.isNPC).map((c) => c.level)}
            emAndamento={encontrosDaCena(npcs, scene).length}
            onPorNoMapa={porEncontroNoMapa}
            onPorGenteNoMapa={porGenteNoMapa}
          />
        </Card>
      )}

      {isGM && panel && panel !== 'som' && panel !== 'testes' && panel !== 'encontro' && panel !== 'imagem' && (
        <GMPanel
          panel={panel}
          sceneAudio={sceneAudio}
          historiaNoAr={historiaNoAr}
          scene={scene}
          persist={persist}
          characters={characters}
          npcs={npcs}
          companions={companions}
          library={library}
          tableId={tableId}
          viewportAspect={viewport.width > 0 && viewport.height > 0 ? viewport.width / viewport.height : DEFAULT_STAGE_ASPECT}
          addToken={addToken}
          updateToken={updateToken}
          girarAoVivo={girarAoVivo}
          removeToken={removeToken}
          toggleTorch={toggleTorch}
          now={now}
          colocar={setColocando}
          bandeja={(alvo) => void materializar(alvo, null)}
          localizar={localizar}
        />
      )}

      {/* Palco */}
      <div
        ref={setWrapEl}
        onPointerDownCapture={dedoDesce}
        onPointerMoveCapture={dedoMove}
        onPointerUpCapture={dedoSobe}
        onPointerCancelCapture={dedoSobe}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[color:var(--surface-board)] p-2"
        style={{ touchAction: 'none' }}
      >
        {!waiting && (
          <div className="absolute right-2 top-2 z-30 flex flex-col gap-1" data-lupa>
            <button className="lupa-botao" onClick={() => zoomPelosBotoes(1.5)} title="Aproximar" data-zoom-mais>
              <Icone nome="mais" titulo="Aproximar" />
            </button>
            <button className="lupa-botao" onClick={() => zoomPelosBotoes(1 / 1.5)} disabled={cam.z <= 1.01} title="Afastar" data-zoom-menos>
              <Icone nome="menos" titulo="Afastar" />
            </button>
            <button
              className="lupa-botao"
              onClick={alternarEnquadramento}
              title={cam.z > 1.01 ? 'Ver o mapa inteiro' : 'Preencher a tela'}
              data-zoom-enquadrar
              data-ativo={cam.z > 1.01 || undefined}
            >
              <Icone nome="enquadrar" titulo={cam.z > 1.01 ? 'Ver o mapa inteiro' : 'Preencher a tela'} />
            </button>
          </div>
        )}
        {colocando && isGM && (
          <div
            className="absolute left-1/2 top-3 z-30 flex -translate-x-1/2 items-center gap-2 rounded-sm border border-[color:var(--orange)] bg-black/90 px-3 py-1.5 text-xs text-white shadow-lg"
            data-aviso-colocar
          >
            <span>
              <Icone nome="pino" className="mr-1 text-[color:var(--orange)]" />
              Clique no mapa para colocar{' '}
              <b>
                {colocando.tipo === 'nova'
                  ? colocando.peca.label
                  : colocando.tipo === 'criatura'
                    ? colocando.criatura.name
                    : (scene.tokens.find((t) => t.id === colocando.tokenId)?.label ?? 'a peça')}
              </b>{' '}
              {colocando.oculta ? <span className="text-sky-300">(oculta — só você vê)</span> : <span className="text-emerald-300">(visível)</span>}
            </span>
            <button className="text-orange-300 hover:text-white" onClick={() => setColocando(null)}>
              cancelar (Esc)
            </button>
          </div>
        )}
        {waiting ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="hero-title font-serif text-3xl font-extrabold">Preparando a cena</p>
            <p className="text-sm text-orange-300/60">O mestre ainda está montando o cenário. Aguarde.</p>
          </div>
        ) : (
          <div
            ref={stageRef}
            data-palco
            onPointerDown={onStagePointerDown}
            onPointerMove={onStagePointerMove}
            onPointerUp={onStagePointerUp}
            onPointerLeave={onStagePointerUp}
            className={`relative overflow-hidden rounded-sm border border-[color:var(--line-strong)] ${colocando && isGM ? 'cursor-crosshair' : ''}`}
            style={{
              width: stage.width || '100%',
              height: stage.height || 300,
              touchAction: 'none',
              transform: cam.z !== 1 || cam.x || cam.y ? `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})` : undefined,
            }}
            data-zoom-local={cam.z.toFixed(2)}
          >
            {/* 1. Mapa */}
            {scene.backgroundUrl && (
              <img
                src={normalizeImageUrl(scene.backgroundUrl)}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full select-none"
                style={{ objectFit: scene.map?.fit ?? 'contain', transform: mapTransform(scene.map) }}
              />
            )}

            {/* 2. Grade */}
            {scene.showGrid && (
              <div
                className="pointer-events-none absolute inset-0 z-[2]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
                  backgroundSize: `${100 / columns}% ${(100 * aspect) / columns}%`,
                }}
              />
            )}

            {/* 3. Efeitos dos jutsus: embaixo das peças, em área */}
            {efeitos.tocando.map((fx) => {
              const t = fx.tokenId
                ? visibleTokens.find((x) => x.id === fx.tokenId)
                : visibleTokens.find((x) => `${x.refType}:${x.refId}` === fx.ref)
              if (!t) return null
              return (
                <div
                  key={fx.id}
                  className="efeito-jutsu pointer-events-none absolute z-[3] aspect-square -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${t.x * 100}%`,
                    top: `${t.y * 100}%`,
                    width: `${tokenWidth(t, columns) * 2.6 * 100}%`,
                    backgroundImage: `url(${urlDoEfeito(fx.efeito)})`,
                  }}
                  data-efeito={fx.efeito}
                  data-efeito-de={rotuloDe(t)}
                />
              )
            })}

            {/* 4. Peças */}
            {visibleTokens.map((t) => {
              const width = tokenWidth(t, columns)
              // Clone de outro jogador: para quem olha, é o original — sem
              // tracejado, com a arte, o PV e as condições dele.
              const disfarce = disfarceDe(t)
              const ref = disfarce ?? fichaDaPeca(t)
              const tracejada = Boolean(t.temporary) && !disfarce
              // Caído: personagem marcado como caído, ou NPC a 0 PV. A peça
              // fica no mapa, apagada; a do encontro o mestre tira no ✕.
              const caido =
                t.refType === 'character'
                  ? Boolean(ref && 'isAlive' in ref && ref.isAlive === false)
                  : t.refType === 'npc' && Boolean(ref?.hp && ref.hp.max > 0 && ref.hp.current <= 0)
              const encontroCaido = isGM && caido && t.refType === 'npc' && Boolean(t.encontro || npcs.find((n) => n.id === t.refId)?.encontro)
              const hp = ref?.hp
              const combatRef = t.refType && t.refId ? `${t.refType}:${t.refId}` : undefined
              const isActive = Boolean(activeCombatant && combatRef && activeCombatant === combatRef)
              const naLuta = combatRef ? combatePorRef.get(combatRef) : undefined
              // As condições moram na ficha, então o selo aparece em combate e
              // fora dele — um jutsu que cega alguém no meio da conversa marca
              // a peça do mesmo jeito.
              const condicoes = condicoesDe(ref, table)
              // A arte vem da FICHA, não da peça: trocar o PNG de um NPC muda
              // todas as peças dele de uma vez, e o clone acompanha o dono.
              const arte = arteDaPeca(ref, t)
              // Enxame (insetos invocados): nuvem e pontinhos em volta da peça.
              const enxame = Boolean(ref && 'enxame' in ref && ref.enxame)
              // Call de voz: a peça de quem está falando ganha um anel que pulsa.
              // Os clones pulsam junto com o original — se só ele brilhasse,
              // bastava alguém falar para a mesa achar quem é o de verdade.
              const quemFala = t.refType === 'character' ? t.refId : donoDoClone(t)
              const falandoAgora = Boolean(quemFala && voz.personagensFalando.has(quemFala))
              // Janela de combate escolhendo: anel azul em quem vai lutar (ou já luta).
              const clicavelNoCombate = isGM && combateAberto && escolhendoCombate && Boolean(combatRef)
              const escolhidoNoCombate =
                clicavelNoCombate && Boolean(combatRef && (table.combatActive ? naLuta : escolhidosCombate.includes(combatRef)))
              return (
                <div
                  key={t.id}
                  onPointerDown={(e) => onTokenPointerDown(e, t)}
                  className={`absolute z-[3] -translate-x-1/2 -translate-y-1/2 select-none ${
                    clicavelNoCombate ? 'cursor-pointer' : canDrag(t) ? 'cursor-grab active:cursor-grabbing' : ''
                  } ${
                    t.oculta ? 'opacity-45' : ''
                  } ${efeitos.surgindo.get(t.id) === 'surge' ? 'peca-surgindo' : ''}`}
                  style={{
                    left: `${t.x * 100}%`,
                    top: `${t.y * 100}%`,
                    width: `${width * 100}%`,
                    // Clone chegando: some até a fumaça dele começar.
                    opacity: efeitos.surgindo.get(t.id) === 'espera' ? 0 : undefined,
                  }}
                  title={rotuloDe(t)}
                  data-peca={rotuloDe(t)}
                  data-peca-tracejada={tracejada || undefined}
                  data-peca-caida={caido || undefined}
                  data-falando={falandoAgora ? 'sim' : undefined}
                  data-peca-enxame={enxame || undefined}
                  data-escolhido-combate={escolhidoNoCombate ? 'sim' : undefined}
                >
                  {escolhidoNoCombate && (
                    <span className="pointer-events-none absolute -inset-1 z-[1] aspect-square rounded-full ring-4 ring-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.8)]" />
                  )}
                  {enxame && <EnxameAtras url={arte.recortado ? undefined : arte.url} />}
                  {falandoAgora && <span className="voz-falando-anel pointer-events-none absolute left-0 top-0 z-[1] aspect-square w-full rounded-full" />}
                  {caido && (
                    <span
                      className={`pointer-events-none absolute left-1/2 z-[2] -translate-x-1/2 whitespace-nowrap rounded-sm bg-black/90 px-1 text-[9px] uppercase tracking-wide text-red-300 ${
                        t.oculta ? '-bottom-7' : '-bottom-3'
                      }`}
                      data-etiqueta-caido
                    >
                      caído
                    </span>
                  )}
                  {encontroCaido && (
                    <button
                      type="button"
                      title="Tirar do mapa (apaga a ficha do encontro)"
                      aria-label={`Tirar ${rotuloDe(t)} do mapa`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation()
                        const n = npcs.find((x) => x.id === t.refId)
                        void encerrarBichosDoEncontro(tableId, [t.refId!], n?.ficaNaMesa && n.hp.current > 0 ? { [n.id]: n.ficaNaMesa } : {})
                      }}
                      className="absolute -right-1 -top-1 z-[4] flex h-5 w-5 items-center justify-center rounded-full border border-red-300 bg-red-700 text-[11px] font-bold leading-none text-white shadow-[0_0_6px_rgba(0,0,0,0.9)] hover:bg-red-600"
                      data-tirar-caido
                    >
                      ✕
                    </button>
                  )}
                  {/* Só o mestre recebe peças ocultas: a etiqueta é para ele. */}
                  {t.oculta && (
                    <span className="pointer-events-none absolute -bottom-3 left-1/2 z-[2] -translate-x-1/2 whitespace-nowrap rounded-sm bg-black/90 px-1 text-[9px] uppercase tracking-wide text-sky-300" data-peca-oculta>
                      oculta
                    </span>
                  )}
                  {destaque === t.id && (
                    <span className="peca-destaque pointer-events-none absolute left-0 top-0 z-[1] aspect-square w-full rounded-full" data-destaque />
                  )}
                  {arte.recortado ? (
                    // PNG sem fundo: desenha inteiro, sem moldura nem recorte
                    // redondo — recortar um PNG recortado joga fora justamente
                    // o que faz ele ficar bom em cima do mapa. Quem está na
                    // vez e quem é chefe continuam marcados, por baixo.
                    <div
                      className={`relative aspect-square ${
                        isActive ? 'animate-ember rounded-full ring-2 ring-[color:var(--orange)]' : ''
                      } ${t.kind === 'boss' || naLuta?.boss ? 'rounded-full ring-2 ring-red-500/80' : ''} ${caido ? 'opacity-60 grayscale' : ''}`}
                    >
                      <img
                        src={arte.url}
                        alt={rotuloDe(t)}
                        draggable={false}
                        className={`h-full w-full object-contain ${tracejada ? 'opacity-80' : ''}`}
                        style={{
                          filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.85))',
                          transform: arte.giro ? `rotate(${arte.giro}deg)` : undefined,
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      className={`relative aspect-square overflow-hidden rounded-full ${
                        // Clone e invocação usam borda tracejada: no meio de uma
                        // luta com quatro clones iguais, é o que diz de longe
                        // qual peça é o original — para o dono e o mestre só.
                        tracejada ? 'border-2 border-dashed' : 'border-2'
                      } ${isActive ? 'animate-ember border-[color:var(--orange)]' : 'border-[#ffffff]/70'} ${
                        t.kind === 'boss' || naLuta?.boss ? 'ring-2 ring-red-500/80' : ''
                      } ${caido ? 'opacity-60 grayscale' : ''}`}
                      style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.6)' }}
                    >
                      {arte.video && !semMovimento ? (
                        // Retrato em vídeo (ficha do personagem): loop, mudo,
                        // com a foto de capa enquanto carrega.
                        <video
                          src={arte.video}
                          poster={arte.url}
                          autoPlay
                          loop
                          muted
                          playsInline
                          draggable={false}
                          aria-label={rotuloDe(t)}
                          className="pointer-events-none h-full w-full object-cover"
                          style={{ transform: arte.giro ? `rotate(${arte.giro}deg)` : undefined }}
                          data-peca-video
                        />
                      ) : arte.url ? (
                        <img
                          src={arte.url}
                          alt={rotuloDe(t)}
                          draggable={false}
                          className="h-full w-full object-cover"
                          style={{ transform: arte.giro ? `rotate(${arte.giro}deg)` : undefined }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[color:var(--surface-raised)] font-display text-white">
                          <span style={{ fontSize: `${Math.max(10, width * stage.width * 0.35)}px` }}>{rotuloDe(t).slice(0, 2).toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {enxame && <EnxameNaFrente />}
                  {condicoes.length > 0 && (
                    <div className="pointer-events-none absolute -top-1 left-1/2 flex -translate-x-1/2 -translate-y-full gap-0.5">
                      {condicoes.slice(0, 4).map((c) => (
                        <span
                          key={c.name}
                          title={`${c.name}${c.rounds !== undefined ? ` (${c.rounds} rodada(s))` : ' (sem prazo)'}${
                            efeitoDaCondicao(c.name) ? `\n${efeitoDaCondicao(c.name)}` : ''
                          }`}
                          className="rounded-sm border border-[color:var(--orange)] bg-black/85 px-1 font-display text-[9px] uppercase leading-tight text-[color:var(--orange)] shadow-[0_0_6px_rgba(0,0,0,0.9)]"
                        >
                          {selo(c.name)}
                          {c.rounds !== undefined && c.rounds}
                        </span>
                      ))}
                    </div>
                  )}
                  {hp && hp.max > 0 && (
                    <div className="mx-auto mt-0.5 h-1 w-4/5 overflow-hidden rounded-full bg-black/60">
                      <div
                        className={hp.current / hp.max > 0.5 ? 'h-full bg-emerald-500' : hp.current / hp.max > 0.2 ? 'h-full bg-amber-500' : 'h-full bg-red-600'}
                        style={{ width: `${Math.max(0, (hp.current / hp.max) * 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              )
            })}

            {/* 5. Tom do céu (dia/noite) */}
            <div
              className="pointer-events-none absolute inset-0 z-[4] transition-colors duration-[2000ms]"
              style={{ backgroundColor: timeOfDay === 'night' ? 'rgba(6,10,28,0.42)' : 'rgba(255,170,90,0.10)' }}
            />

            {/* 6. Escuridão do local + brilho das tochas */}
            <div
              className="pointer-events-none absolute inset-0 z-[5] transition-opacity duration-[1200ms]"
              style={{ backgroundImage: darknessBackground, opacity: locationLit ? 0 : 1 }}
            />
            {lightGlowBackground && (
              <div
                className="pointer-events-none absolute inset-0 z-[5] mix-blend-screen transition-opacity duration-[1200ms]"
                style={{ backgroundImage: lightGlowBackground, opacity: locationLit ? 0 : 1 }}
              />
            )}

            {/* 7. Névoa de guerra */}
            {fog?.enabled && <canvas ref={fogCanvasRef} className="pointer-events-none absolute inset-0 z-[6] h-full w-full" />}

            {/* 8. Marcações e régua */}
            {livePings.map((p) => (
              <div
                key={p.id}
                className="pointer-events-none absolute z-[7] -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
              >
                <div className="h-8 w-8 animate-ping rounded-full border-2 border-[color:var(--orange)]" />
                <p className="mt-0.5 text-center font-display text-[10px] uppercase tracking-wide text-white">{p.label}</p>
              </div>
            ))}
            {ruler && (
              <svg className="pointer-events-none absolute inset-0 z-[7] h-full w-full">
                <line
                  x1={`${ruler.from.x * 100}%`}
                  y1={`${ruler.from.y * 100}%`}
                  x2={`${ruler.to.x * 100}%`}
                  y2={`${ruler.to.y * 100}%`}
                  stroke="var(--orange)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
                <text x={`${ruler.to.x * 100}%`} y={`${ruler.to.y * 100 - 2}%`} fill="#ffffff" fontSize="14" fontWeight="700">
                  {distanceInSquares(ruler.from, ruler.to, columns, aspect).toFixed(1)} quadrados
                </text>
              </svg>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------- Painéis do mestre ----------

function GMPanel({
  panel,
  sceneAudio,
  historiaNoAr,
  scene,
  persist,
  characters,
  npcs,
  companions,
  library,
  tableId,
  viewportAspect,
  addToken,
  updateToken,
  girarAoVivo,
  removeToken,
  toggleTorch,
  now,
  colocar,
  bandeja,
  localizar,
}: {
  panel: 'mapa' | 'pecas' | 'biblioteca'
  sceneAudio: SceneAudio | null
  historiaNoAr: StoryShow | null
  scene: Scene
  persist: (s: Scene) => void
  characters: Character[]
  npcs: NPC[]
  companions: Companion[]
  library: SceneLibraryItem[]
  tableId: string
  viewportAspect: number
  addToken: (t: Partial<SceneToken> & { label: string; kind: SceneTokenKind }) => void
  updateToken: (id: string, patch: Partial<SceneToken>) => void
  girarAoVivo: (id: string, rotation: number) => void
  removeToken: (id: string) => void
  toggleTorch: (c: Character) => void
  now: number
  colocar: (alvo: AlvoDeColocar) => void
  bandeja: (alvo: AlvoDeColocar) => void
  localizar: (id: string) => void
}) {
  // Encontro guardado em outra cena não aparece entre as peças: ele volta
  // sozinho quando a cena dele for aberta (ver lib/cenasDosEncontros).
  const encontrosDaqui = new Set(encontrosDaCena(npcs, scene).map((n) => n.id))
  const npcsDasPecas = npcs.filter((n) => !n.encontro || encontrosDaqui.has(n.id))
  const [mapUrl, setMapUrl] = useState(scene.backgroundUrl)
  const [libLabel, setLibLabel] = useState('')
  const [libFolder, setLibFolder] = useState('')
  const [avisoBiblioteca, setAvisoBiblioteca] = useState('')
  /** O aviso de "guardada"/"atualizada" some sozinho: é recado, não estado. */
  function avisar(texto: string) {
    setAvisoBiblioteca(texto)
    window.setTimeout(() => setAvisoBiblioteca(''), 4000)
  }

  /** O item da biblioteca que está aberto em jogo, quando há um. */
  const cenaAberta = library.find((i) => i.id === scene.fromLibraryId)

  /**
   * O retrato da cena de agora: enquadramento, grade, luz, névoa e peças.
   *
   * Clone e invocação valem para a cena de agora, então o retrato sai sem
   * eles — carregar esta cena depois não ressuscita ninguém.
   */
  function retratoDaCena() {
    return {
      backgroundUrl: scene.backgroundUrl,
      map: scene.map,
      gridColumns: scene.gridColumns,
      showGrid: scene.showGrid,
      timeOfDay: scene.timeOfDay,
      locationLit: scene.locationLit,
      fog: scene.fog,
      // Sem as peças de encontro: quem guarda o encontro é a ficha (ver
      // lib/cenasDosEncontros), senão o bicho morto voltava ao abrir a cena.
      tokens: pecasDoRetrato(scene.tokens),
    }
  }

  const map = scene.map ?? EMPTY_MAP
  const limiteDoMapa = mapOffsetLimit(map)
  const aspect = stageAspect(scene)

  // O input acompanha o que a cena tem de fato (ex: mapa escolhido na
  // biblioteca), desde que o mestre não esteja no meio de uma digitação.
  const [touchedUrl, setTouchedUrl] = useState(false)
  useEffect(() => {
    if (!touchedUrl) setMapUrl(scene.backgroundUrl)
  }, [scene.backgroundUrl, touchedUrl])

  /**
   * Enquadrar o mapa move o terreno — então a névoa pintada e as peças
   * precisam ir junto, senão o que foi revelado deixa de bater com o que está
   * embaixo.
   *
   * O remapeamento parte sempre do estado de quando o mestre PEGOU o controle,
   * não do passo anterior: arrastando um slider seriam dezenas de mudanças
   * seguidas, e refazer a malha da névoa em cima de si mesma a cada passo
   * borraria as bordas até virar mingau.
   */
  const baseAjuste = useRef<{ map: SceneMap | undefined; fog?: SceneFog; tokens: SceneToken[] } | null>(null)

  function comecarAjuste() {
    baseAjuste.current = { map: scene.map, fog: scene.fog, tokens: scene.tokens }
  }

  function ajustarMapa(patch: Partial<SceneMap>) {
    const base = baseAjuste.current ?? { map: scene.map, fog: scene.fog, tokens: scene.tokens }
    // Diminuir o zoom encolhe o quanto o mapa pode escorregar: sem prender
    // aqui, um deslocamento grande ficaria gravado e a imagem sairia do palco
    // com o controle já no fim do curso, sem jeito de trazer de volta.
    const proximo = clampMapOffsets({ ...(base.map ?? EMPTY_MAP), ...patch })
    persist({
      ...scene,
      map: proximo,
      tokens: remapTokens(base.tokens, base.map, proximo, aspect),
      fog: base.fog ? remapFog(base.fog, base.map, proximo, aspect) : scene.fog,
    })
  }

  function terminarAjuste() {
    baseAjuste.current = null
  }

  /**
   * Usar um mapa é também decidir o formato do palco: lemos o tamanho natural
   * da imagem e adotamos a proporção dela. Sem isso o palco ficava sempre em
   * 16:10 e sobrava tarja preta em volta de qualquer mapa de outro formato.
   */
  function useMap(url: string) {
    const clean = url.trim()
    // Trocar a imagem de fundo é começar outra cena: o vínculo com o item da
    // biblioteca cai, senão "Atualizar" gravaria um mapa por cima de outro.
    if (!clean) {
      persist({ ...scene, backgroundUrl: '', fromLibraryId: undefined })
      return
    }
    const img = new Image()
    img.onload = () => {
      const aspect = img.naturalWidth / img.naturalHeight
      persist({
        ...scene,
        backgroundUrl: clean,
        fromLibraryId: undefined,
        map: { ...map, fit: 'cover', aspect: Number.isFinite(aspect) && aspect > 0.1 && aspect < 10 ? aspect : map.aspect },
      })
    }
    img.onerror = () => persist({ ...scene, backgroundUrl: clean, fromLibraryId: undefined })
    img.src = clean
  }

  /**
   * Cena nova, vazia: sem mapa, sem peças (menos as do grupo, que vão junto)
   * e fora da biblioteca. O mestre cola o link do mapa, usa e guarda — igual
   * a antes, só que sem ter de apagar a cena anterior à mão.
   *
   * O encontro da cena que sai fica guardado nela (ver lib/cenasDosEncontros).
   */
  async function novaCena() {
    const daqui = encontrosDaCena(npcs, scene)
    const avulsa = chaveDaCena(scene) === CENA_AVULSA
    const temAlgo = Boolean(scene.backgroundUrl) || scene.tokens.some((t) => t.kind !== 'pc')
    let avisado = false
    if (avulsa && temAlgo) {
      const encontro = daqui.length > 0 ? `, junto com o encontro dela (${daqui.length} ${daqui.length > 1 ? 'fichas' : 'ficha'})` : ''
      if (!window.confirm(`A cena aberta não está guardada na biblioteca e vai ser apagada${encontro}. Começar uma cena nova mesmo assim?`)) return
      avisado = true
    }
    const doGrupo = scene.tokens.filter((t) => t.kind === 'pc')
    const tokens = await trocarDeCenaComEncontros(tableId, scene, npcs, CENA_AVULSA, doGrupo, avisado)
    if (!tokens) return
    persist({
      ...scene,
      backgroundUrl: '',
      map: EMPTY_MAP,
      gridColumns: 20,
      showGrid: true,
      fog: undefined,
      tokens,
      fromLibraryId: undefined,
    })
    setTouchedUrl(false)
    setMapUrl('')
    setLibLabel('')
    avisar('Cena nova. Cole o link do mapa, clique em "Usar mapa" e guarde na biblioteca.')
    window.setTimeout(() => document.querySelector<HTMLInputElement>('[data-url-do-mapa]')?.focus(), 50)
  }

  return (
    <Card className="z-10 flex max-h-[38vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 p-3">
      {panel === 'mapa' && (
        <div className="flex flex-col gap-2">
          <SectionTitle>Mapa</SectionTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              title="Começa uma cena vazia (o grupo vai junto). A cena de agora, se está na biblioteca, continua lá com o encontro dela."
              onClick={() => void novaCena()}
              data-nova-cena
            >
              + Nova cena
            </Button>
            <Input
              data-url-do-mapa
              placeholder="URL da imagem do mapa (link do Drive também serve)"
              value={mapUrl}
              onChange={(e) => {
                setTouchedUrl(true)
                setMapUrl(e.target.value)
              }}
              onBlur={() => setMapUrl(normalizeImageUrl(mapUrl) ?? '')}
              className="w-80"
            />
            <Button
              variant="primary"
              onClick={() => {
                useMap(normalizeImageUrl(mapUrl) ?? '')
                setTouchedUrl(false)
              }}
            >
              Usar mapa
            </Button>
            {scene.backgroundUrl && (
              <>
                {/* Cena aberta da biblioteca grava por cima: mexer no
                    enquadramento de um mapa guardado não pode obrigar a
                    acumular cópias dele. */}
                {cenaAberta && (
                  <Button
                    variant="primary"
                    title={`Grava por cima de "${cenaAberta.label}", sem criar outra entrada`}
                    onClick={async () => {
                      await updateSceneLibraryItem(tableId, cenaAberta.id, {
                        ...(libLabel.trim() ? { label: libLabel.trim() } : {}),
                        imageUrl: scene.backgroundUrl,
                        snapshot: retratoDaCena(),
                        audio: somDaCena(sceneAudio),
                      })
                      setLibLabel('')
                      avisar(`"${libLabel.trim() || cenaAberta.label}" foi atualizada.`)
                    }}
                  >
                    Atualizar "{cenaAberta.label}"
                  </Button>
                )}
                <Button
                  variant={cenaAberta ? 'secondary' : 'primary'}
                  onClick={async () => {
                    const item = await addSceneLibraryItem(tableId, {
                      kind: 'map',
                      label: libLabel.trim() || 'Cena sem nome',
                      imageUrl: scene.backgroundUrl,
                      folder: paraGravar(libFolder),
                      createdAt: Date.now(),
                      snapshot: retratoDaCena(),
                      audio: somDaCena(sceneAudio),
                    })
                    // Guardou: a cena em jogo passa a ser ESTA entrada, para o
                    // próximo ajuste já poder gravar por cima.
                    persist({ ...scene, fromLibraryId: item.id })
                    // O encontro que está no mapa passa a ser desta cena nova.
                    await mudarCenaDosEncontros(tableId, encontrosDaCena(npcs, scene).map((n) => n.id), item.id)
                    setLibLabel('')
                    avisar(`"${item.label}" guardada${item.folder ? ` em ${mostrarCaminho(item.folder)}` : ''}.`)
                  }}
                >
                  {cenaAberta ? 'Guardar como nova' : 'Guardar cena na biblioteca'}
                </Button>
              </>
            )}
            <Input
              placeholder={cenaAberta ? 'renomear (opcional)' : 'nome da cena guardada'}
              value={libLabel}
              onChange={(e) => setLibLabel(e.target.value)}
              className="w-44"
            />
            <Input
              placeholder="pasta (ex.: Cena 01 > Konoha)"
              value={libFolder}
              list="pastas-da-biblioteca"
              onChange={(e) => setLibFolder(e.target.value)}
              className="w-36"
            />
            <datalist id="pastas-da-biblioteca">
              {todasAsPastas(library.map((i) => i.folder)).map((p) => (
                <option key={p} value={mostrarCaminho(p).replace(/ › /g, ' > ')} />
              ))}
            </datalist>
            {avisoBiblioteca && <span className="text-[11px] text-emerald-300">{avisoBiblioteca}</span>}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-orange-200">
            <label className="flex items-center gap-1">
              zoom
              <input
                type="range"
                min={MIN_MAP_ZOOM}
                max={MAX_MAP_ZOOM}
                step={0.05}
                value={map.zoom ?? 1}
                onPointerDown={comecarAjuste}
                onPointerUp={terminarAjuste}
                onKeyDown={comecarAjuste}
                onKeyUp={terminarAjuste}
                onChange={(e) => ajustarMapa({ zoom: Number(e.target.value) })}
              />
            </label>
            <label className="flex items-center gap-1">
              giro
              <input
                type="range"
                min={0}
                max={360}
                value={map.rotation ?? 0}
                onPointerDown={comecarAjuste}
                onPointerUp={terminarAjuste}
                onKeyDown={comecarAjuste}
                onKeyUp={terminarAjuste}
                onChange={(e) => ajustarMapa({ rotation: Number(e.target.value) })}
              />
            </label>
            {/* O alcance de X e Y acompanha o zoom: com a imagem 3× maior que
                o palco, sobra uma largura inteira de cada lado, e um curso
                fixo de ±50% nunca chegaria à borda. */}
            <label className="flex items-center gap-1" title={`alcance atual: ±${limiteDoMapa.toFixed(2)} de palco`}>
              X
              <input
                type="range"
                min={-limiteDoMapa}
                max={limiteDoMapa}
                step={0.01}
                value={map.offsetX ?? 0}
                onPointerDown={comecarAjuste}
                onPointerUp={terminarAjuste}
                onKeyDown={comecarAjuste}
                onKeyUp={terminarAjuste}
                onChange={(e) => ajustarMapa({ offsetX: Number(e.target.value) })}
              />
              <span className="w-10 text-right font-mono text-[10px] text-orange-400/60">
                {((map.offsetX ?? 0) * 100).toFixed(0)}%
              </span>
            </label>
            <label className="flex items-center gap-1" title={`alcance atual: ±${limiteDoMapa.toFixed(2)} de palco`}>
              Y
              <input
                type="range"
                min={-limiteDoMapa}
                max={limiteDoMapa}
                step={0.01}
                value={map.offsetY ?? 0}
                onPointerDown={comecarAjuste}
                onPointerUp={terminarAjuste}
                onKeyDown={comecarAjuste}
                onKeyUp={terminarAjuste}
                onChange={(e) => ajustarMapa({ offsetY: Number(e.target.value) })}
              />
              <span className="w-10 text-right font-mono text-[10px] text-orange-400/60">
                {((map.offsetY ?? 0) * 100).toFixed(0)}%
              </span>
            </label>
            <Button
              variant="ghost"
              className="px-2 py-0.5 text-[11px]"
              title="Volta o mapa para o centro, sem mexer no zoom nem no giro"
              onClick={() => ajustarMapa({ offsetX: 0, offsetY: 0 })}
            >
              centralizar
            </Button>
            <label className="flex items-center gap-1">
              quadrados de largura
              <Input
                type="number"
                min={MIN_GRID_COLUMNS}
                max={MAX_GRID_COLUMNS}
                value={scene.gridColumns ?? 20}
                onChange={(e) => {
                  const n = Number(e.target.value)
                  if (!Number.isFinite(n) || n < MIN_GRID_COLUMNS) return
                  persist({ ...scene, gridColumns: Math.min(MAX_GRID_COLUMNS, Math.round(n)) })
                }}
                className="w-20"
              />
            </label>
            <Select
              value={scene.map?.fit ?? 'contain'}
              onChange={(e) => persist({ ...scene, map: { ...map, fit: e.target.value as 'contain' | 'cover' } })}
              className="w-32"
            >
              <option value="contain">mapa inteiro</option>
              <option value="cover">preencher</option>
            </Select>
            <Button variant="secondary" onClick={() => persist({ ...scene, map: { ...map, aspect: viewportAspect } })}>
              Ajustar palco à minha tela
            </Button>
            <Select
              value={PRESET_ASPECTS.some((a) => Math.abs(a.value - (scene.map?.aspect ?? DEFAULT_STAGE_ASPECT)) < 0.005)
                ? String(scene.map?.aspect ?? DEFAULT_STAGE_ASPECT)
                : 'custom'}
              onChange={(e) => {
                if (e.target.value === 'custom') return
                persist({ ...scene, map: { ...map, aspect: Number(e.target.value) } })
              }}
              className="w-36"
            >
              {PRESET_ASPECTS.map((a) => (
                <option key={a.label} value={String(a.value)}>
                  {a.label}
                </option>
              ))}
              <option value="custom">sob medida</option>
            </Select>
            <Button
              variant="ghost"
              onClick={() => {
                comecarAjuste()
                ajustarMapa(EMPTY_MAP)
                terminarAjuste()
              }}
            >
              reiniciar enquadramento
            </Button>
          </div>
        </div>
      )}

      {panel === 'pecas' && (
        <PainelDePecas
          tableId={tableId}
          tableCode={tableId}
          tokens={scene.tokens}
          characters={characters}
          npcs={npcsDasPecas}
          companions={companions}
          library={library}
          now={now}
          colocar={colocar}
          bandeja={bandeja}
          updateToken={updateToken}
          girarAoVivo={girarAoVivo}
          removeToken={removeToken}
          toggleTorch={toggleTorch}
          localizar={localizar}
          arte={<ArteDasPecas tableId={tableId} characters={characters} npcs={npcs} companions={companions} />}
        />
      )}
      {panel === 'biblioteca' && (
        <SceneLibraryPanel tableId={tableId} library={library} scene={scene} npcs={npcs} persist={persist} addToken={addToken} show={historiaNoAr} />
      )}
    </Card>
  )
}

/**
 * A arte das peças — só do mestre.
 *
 * Uma ficha carrega duas imagens: o retrato redondo, que o dono escolhe e
 * serve para reconhecer a pessoa nas listas, e o PNG sem fundo, que é o que
 * fica bom em cima do mapa. Quem põe o PNG e quem decide qual está valendo é
 * o mestre, em qualquer ficha da mesa — inclusive nas dos jogadores.
 *
 * Fica aqui, na aba de Peças, porque é aqui que se pensa em peça. Espalhar
 * este controle por quatro editores diferentes (ficha, NPC rápido, criatura,
 * forja) daria quatro lugares para procurar e quatro para esquecer.
 */
function ArteDasPecas({
  tableId,
  characters,
  npcs,
  companions,
}: {
  tableId: string
  characters: Character[]
  npcs: NPC[]
  companions: Companion[]
}) {
  const [aberto, setAberto] = useState(false)
  const [rascunho, setRascunho] = useState<Record<string, string>>({})

  type Linha = { ref: string; nome: string; ficha: { imageUrl?: string; tokenUrl?: string; tokenMode?: TokenMode; tokenVistas?: TokenVistas } }
  const linhas: Linha[] = [
    ...characters.map((c) => ({ ref: `character:${c.id}`, nome: c.name + (c.isNPC ? ' (NPC)' : ''), ficha: c })),
    ...npcs.map((n) => ({ ref: `npc:${n.id}`, nome: n.name, ficha: n })),
    ...companions.map((c) => ({ ref: `companion:${c.id}`, nome: `${c.name} (de ${c.ownerName})`, ficha: c })),
  ]

  async function gravar(ref: string, patch: { tokenUrl?: string; tokenMode?: TokenMode; tokenVistas?: TokenVistas }) {
    const [kind, id] = ref.split(':')
    if (kind === 'character') await updateCharacterDirect(tableId, id, patch)
    else if (kind === 'npc') await updateNPC(tableId, id, patch)
    else await updateCompanion(tableId, id, patch)
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        className="flex items-center gap-2 text-left text-xs uppercase tracking-wide text-orange-400/60 hover:text-[color:var(--orange)]"
        onClick={() => setAberto(!aberto)}
      >
        {aberto ? '▾' : '▸'} Arte das peças ({linhas.length}) — PNG sem fundo para o mapa
      </button>

      {aberto && (
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] leading-relaxed text-orange-300/50">
            Cole o link de um PNG sem fundo e ligue o <b className="text-orange-200">PNG</b> para a peça daquela ficha
            usar ele no mapa, inteiro, sem o recorte redondo. O retrato da ficha continua onde está — dá para voltar
            para ele a qualquer hora. Só você vê e mexe neste quadro.
          </p>
          {linhas.map((l) => {
            const modo = modoDaPeca(l.ficha)
            const temPng = podeUsarPng(l.ficha)
            const valor = rascunho[l.ref] ?? l.ficha.tokenUrl ?? ''
            return (
              <div key={l.ref} className="well flex min-w-0 flex-wrap items-center gap-2 rounded-sm p-2 text-xs">
                <span className="min-w-0 flex-1 break-words text-orange-100">{l.nome}</span>
                <Input
                  placeholder="link do PNG sem fundo"
                  value={valor}
                  className="min-w-0 flex-[2] px-2 py-0.5 text-[11px]"
                  onChange={(e) => setRascunho((p) => ({ ...p, [l.ref]: e.target.value }))}
                  onBlur={() => {
                    // Link do Drive vira endereço servível aqui, antes de gravar.
                    const limpo = normalizeImageUrl(valor) ?? ''
                    if (limpo !== valor) setRascunho((p) => ({ ...p, [l.ref]: limpo }))
                    if (limpo === (l.ficha.tokenUrl ?? '')) return
                    // Apagar o link desliga o PNG junto: deixar o modo ligado
                    // sem imagem só produziria uma peça invisível.
                    void gravar(l.ref, { tokenUrl: limpo || undefined, ...(limpo ? {} : { tokenMode: 'ficha' as TokenMode }) })
                  }}
                />
                <span className="flex shrink-0 gap-1">
                  <Button
                    variant={modo === 'ficha' ? 'primary' : 'ghost'}
                    className="px-2 py-0.5 text-[11px]"
                    onClick={() => gravar(l.ref, { tokenMode: 'ficha' })}
                  >
                    retrato
                  </Button>
                  <Button
                    variant={modo === 'png' ? 'primary' : 'ghost'}
                    className="px-2 py-0.5 text-[11px]"
                    disabled={!temPng}
                    title={temPng ? 'Usar o PNG sem fundo no mapa' : 'Cole um link primeiro'}
                    onClick={() => gravar(l.ref, { tokenMode: 'png' })}
                  >
                    PNG
                  </Button>
                </span>
                <div className="basis-full">
                  <VistasDaPeca ficha={l.ficha} onGravar={(patch) => gravar(l.ref, patch)} />
                </div>
              </div>
            )
          })}
          {linhas.some((l) => ehLinkDoDrive(l.ficha.tokenUrl)) && <AvisoDoDrive />}
          {linhas.length === 0 && <p className="text-xs text-orange-300/50">Nenhuma ficha na mesa ainda.</p>}
        </div>
      )}
    </div>
  )
}
