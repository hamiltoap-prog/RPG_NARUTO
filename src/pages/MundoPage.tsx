import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Badge, Button, Input, Textarea } from '../components/ui'
import { DiceOverlay } from '../components/DiceOverlay'
import { IndicadorDaCall } from '../components/voz/PainelDaCall'
import { ChamadasDoJogador } from '../components/chamadas/ChamadasDoJogador'
import { BingoBook } from '../components/bingo/BingoBook'
import { ResolvedorDeChamadas } from '../components/chamadas/ResolvedorDeChamadas'
import { AvisoDoDrive } from '../components/AvisoDoDrive'
import { firebaseConfigured } from '../firebase'
import { useAuthUid } from '../hooks/useAuth'
import { MAPA_DO_MUNDO, PAISES } from '../data/mundo'
import { INFO_DOS_PAISES } from '../data/mundoInfo'
import {
  CAMPOS_DA_INFO,
  NOME_MAXIMO_DA_VILA,
  SEM_INFORMACAO,
  aplicarAjustes,
  areasParaGravar,
  caixaDoPais,
  caminhoSvg,
  dentroDoPais,
  encaixar,
  enquadrar,
  infoDaMesa,
  inserirPonto,
  interpolar,
  moverPonto,
  removerPonto,
  temInfo,
  zoomEm,
  type AjustesDoMundo,
  type Caixa,
  type InfoDoPais,
  type PaisDoMundo,
  type Ponto,
  type VilaDoMundo,
} from '../lib/mundo'
import { ehLinkDoDrive, normalizeImageUrl } from '../lib/imageUrl'
import {
  apagarVila,
  listenAjustesDoMundo,
  listenTable,
  listenVilas,
  restaurarAjusteDoPais,
  salvarAjusteDoPais,
  salvarVila,
} from '../lib/store'
import type { GameTable } from '../types'
import { Icone } from '../components/Icone'

/**
 * Mapa do mundo: o mapa geral (que vem com o app) com os países clicáveis.
 * Clicar num país aproxima a câmera nele; dentro do país ficam as vilas que
 * o mestre pôs, cada uma podendo ter o próprio mapa (um link de imagem).
 *
 * O caminho fica no endereço (?pais=fogo&vila=…): voltar do navegador
 * funciona, e dá para mandar o link de um país para a mesa.
 */
const W = MAPA_DO_MUNDO.largura
const H = MAPA_DO_MUNDO.altura
const MUNDO_INTEIRO: Caixa = { x: 0, y: 0, w: 1, h: 1 }

export function MundoPage() {
  const { code = '' } = useParams()
  const tableId = code.toUpperCase()
  const uid = useAuthUid()
  const [table, setTable] = useState<GameTable | null | undefined>(undefined)
  const [vilas, setVilas] = useState<VilaDoMundo[]>([])
  const [params, setParams] = useSearchParams()

  useEffect(() => (firebaseConfigured ? listenTable(tableId, setTable) : undefined), [tableId])
  const ehMestre = Boolean(uid && table && table.gmUid === uid)
  const mesaPronta = Boolean(table && uid)
  useEffect(() => (mesaPronta ? listenVilas(tableId, ehMestre, setVilas) : undefined), [tableId, ehMestre, mesaPronta])
  const [ajustes, setAjustes] = useState<AjustesDoMundo>({})
  useEffect(() => (mesaPronta ? listenAjustesDoMundo(tableId, setAjustes) : undefined), [tableId, mesaPronta])
  // Os países da mesa: o contorno do app, ou o que o mestre redesenhou.
  const paises = useMemo(() => aplicarAjustes(PAISES, ajustes), [ajustes])

  const pais = paises.find((p) => p.id === params.get('pais'))
  const vila = vilas.find((v) => v.id === params.get('vila'))

  function ir(paisId?: string, vilaId?: string) {
    const novo = new URLSearchParams()
    if (paisId) novo.set('pais', paisId)
    if (vilaId) novo.set('vila', vilaId)
    setParams(novo)
  }

  if (!firebaseConfigured) return <p className="p-8 text-center text-amber-200">Firebase não configurado.</p>
  if (table === undefined) return <p className="p-8 text-center text-orange-300/60">Abrindo o mapa...</p>
  if (table === null) return <p className="p-8 text-center text-red-300">Mesa "{tableId}" não encontrada.</p>

  return (
    <div className="flex h-screen flex-col bg-[color:var(--surface-board)]">
      <DiceOverlay tableId={tableId} quem={{ mestre: ehMestre }} />
      <IndicadorDaCall />
      {ehMestre ? <ResolvedorDeChamadas tableId={tableId} nomeDoMestre={table.gmName} /> : <ChamadasDoJogador tableId={tableId} uid={uid} />}
      {!ehMestre && <BingoBook tableId={tableId} uid={uid} personagem={undefined} />}

      <div className="plaque z-20 flex items-center gap-2 rounded-none border-x-0 border-t-0 px-3 py-2">
        <Link to={`/t/${tableId}`} className="barra-link" title={ehMestre ? 'Painel do mestre' : 'Voltar para a ficha'}>
          <Icone nome="voltar" />
          <span>{ehMestre ? 'Painel' : 'Ficha'}</span>
        </Link>
        <Link to={`/t/${tableId}/mapa`} className="barra-link" title="Tela de jogo">
          <Icone nome="mapa" tamanho={18} />
          <span className="hidden sm:inline">tela de jogo</span>
        </Link>
        <nav data-migalhas className="flex min-w-0 flex-1 items-center gap-1.5 font-serif text-orange-100">
          <button className={`inline-flex shrink-0 items-center gap-1.5 ${pais ? 'text-orange-300 hover:text-orange-100' : ''}`} onClick={() => ir()}>
            <Icone nome="mundo" /> Mundo
          </button>
          {pais && (
            <>
              <span className="text-orange-400/50">›</span>
              <button className={`truncate ${vila ? 'text-orange-300 hover:text-orange-100' : ''}`} onClick={() => ir(pais.id)}>
                {pais.nome}
              </button>
            </>
          )}
          {pais && vila && (
            <>
              <span className="text-orange-400/50">›</span>
              <span className="truncate">{vila.nome}</span>
            </>
          )}
        </nav>
      </div>

      {pais && vila ? (
        <VistaDaVila tableId={tableId} pais={pais} vila={vila} ehMestre={ehMestre} voltar={() => ir(pais.id)} />
      ) : (
        <VistaDoMapa tableId={tableId} paises={paises} ajustes={ajustes} pais={pais} vilas={vilas} ehMestre={ehMestre} ir={ir} />
      )}
    </div>
  )
}

/* ---------------------------------------------------------------------------
 * O mapa: mundo inteiro ou aproximado num país
 * ------------------------------------------------------------------------- */

function VistaDoMapa({
  tableId,
  paises,
  ajustes,
  pais,
  vilas,
  ehMestre,
  ir,
}: {
  tableId: string
  paises: PaisDoMundo[]
  ajustes: AjustesDoMundo
  pais: PaisDoMundo | undefined
  vilas: VilaDoMundo[]
  ehMestre: boolean
  ir: (paisId?: string, vilaId?: string) => void
}) {
  const [sobre, setSobre] = useState<string | null>(null)
  const [colocando, setColocando] = useState(false)
  const [nova, setNova] = useState<Ponto | null>(null)
  const [editandoInfo, setEditandoInfo] = useState(false)
  // Editor de margens: o rascunho existe só enquanto se edita.
  const [rascunho, setRascunho] = useState<Ponto[][] | null>(null)
  const historico = useRef<Ponto[][][]>([])
  const arrasto = useRef<
    | { tipo: 'ponto'; area: number; indice: number; antes?: Ponto[][] }
    | { tipo: 'fundo'; inicio: [number, number]; base: Caixa; pxPorUnidade: number }
    | null
  >(null)
  const [cameraManual, setCameraManual] = useState<Caixa | null>(null)
  const [salvando, setSalvando] = useState(false)

  const editando = rascunho !== null && Boolean(pais)
  const areasDoPais = pais ? (rascunho ?? pais.areas) : []
  const alvo = useMemo(() => (pais ? enquadrar(caixaDoPais(pais)) : MUNDO_INTEIRO), [pais])
  const animada = useCamera(alvo)
  const camera = cameraManual ?? animada
  const svgRef = useRef<SVGSVGElement | null>(null)

  // Trocar de país cancela o que estava sendo feito.
  useEffect(() => {
    setColocando(false)
    setNova(null)
    setEditandoInfo(false)
    setRascunho(null)
    setCameraManual(null)
    historico.current = []
  }, [pais?.id])
  useEffect(() => {
    if (!colocando) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setColocando(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [colocando])
  useEffect(() => {
    if (!editando) return
    const desfazerComTeclado = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        desfazer()
      }
    }
    window.addEventListener('keydown', desfazerComTeclado)
    return () => window.removeEventListener('keydown', desfazerComTeclado)
  })

  // Roda do mouse aproxima, só na edição. Ouvinte nativo para poder segurar a página.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg || !editando) return
    const roda = (e: WheelEvent) => {
      e.preventDefault()
      const foco = pontoDaTela(e.clientX, e.clientY)
      if (!foco) return
      setCameraManual((c) => zoomEm(c ?? camera, foco, e.deltaY > 0 ? 1.15 : 1 / 1.15))
    }
    svg.addEventListener('wheel', roda, { passive: false })
    return () => svg.removeEventListener('wheel', roda)
  })

  function pontoDaTela(clientX: number, clientY: number): Ponto | null {
    const svg = svgRef.current
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm) return null
    const pt = svg.createSVGPoint()
    pt.x = clientX
    pt.y = clientY
    const p = pt.matrixTransform(ctm.inverse())
    return [p.x / W, p.y / H]
  }

  function clicarNoMapa(e: MouseEvent<SVGSVGElement>) {
    if (!colocando || !pais) return
    const p = pontoDaTela(e.clientX, e.clientY)
    if (p && dentroDoPais(p, pais)) {
      setNova(p)
      setColocando(false)
    }
  }

  /* ----- Edição das margens ----- */

  // Pontos dos outros países: a fronteira gruda neles.
  const vizinhos = useMemo(
    () => (pais ? paises.filter((p) => p.id !== pais.id).flatMap((p) => p.areas.flat()) : []),
    [paises, pais],
  )

  function comecarEdicao() {
    if (!pais) return
    historico.current = []
    setRascunho(pais.areas.map((a) => a.map(([x, y]) => [x, y] as Ponto)))
    setColocando(false)
    setNova(null)
  }
  function guardarNoHistorico() {
    if (rascunho) historico.current = [...historico.current.slice(-80), rascunho]
  }
  function desfazer() {
    const anterior = historico.current.pop()
    if (anterior) setRascunho(anterior)
  }
  function sairDaEdicao() {
    setRascunho(null)
    setCameraManual(null)
    historico.current = []
  }
  async function salvarMargens() {
    if (!pais || !rascunho) return
    setSalvando(true)
    try {
      await salvarAjusteDoPais(tableId, pais.id, 'areas', areasParaGravar(rascunho))
      sairDaEdicao()
    } finally {
      setSalvando(false)
    }
  }

  function pegarPonto(e: PointerEvent<SVGElement>, area: number, indice: number) {
    e.stopPropagation()
    // Vai para o histórico só se o ponto se mexer de fato (um clique à toa
    // não pode virar um "desfazer" que não desfaz nada).
    // O ponteiro só é preso ao mapa quando o arraste começa (em moverNoMapa):
    // preso já no toque, o duplo clique iria para o mapa e não para o ponto.
    arrasto.current = { tipo: 'ponto', area, indice, antes: rascunho ?? undefined }
  }
  function criarPonto(e: PointerEvent<SVGElement>, area: number, indice: number) {
    if (!rascunho) return
    e.stopPropagation()
    guardarNoHistorico()
    const { areas, novo } = inserirPonto(rascunho, area, indice)
    setRascunho(areas)
    arrasto.current = { tipo: 'ponto', area, indice: novo }
    svgRef.current?.setPointerCapture(e.pointerId)
  }
  function apertarFundo(e: PointerEvent<SVGSVGElement>) {
    if (!editando) return
    const ctm = svgRef.current?.getScreenCTM()
    if (!ctm) return
    arrasto.current = { tipo: 'fundo', inicio: [e.clientX, e.clientY], base: camera, pxPorUnidade: ctm.a }
    svgRef.current?.setPointerCapture(e.pointerId)
  }
  function moverNoMapa(e: PointerEvent<SVGSVGElement>) {
    const a = arrasto.current
    if (!a || !rascunho) return
    if (a.tipo === 'fundo') {
      const dx = (e.clientX - a.inicio[0]) / a.pxPorUnidade / W
      const dy = (e.clientY - a.inicio[1]) / a.pxPorUnidade / H
      const { base } = a
      setCameraManual({
        ...base,
        x: Math.min(1 - base.w, Math.max(0, base.x - dx)),
        y: Math.min(1 - base.h, Math.max(0, base.y - dy)),
      })
      return
    }
    let p = pontoDaTela(e.clientX, e.clientY)
    const ctm = svgRef.current?.getScreenCTM()
    if (!p || !ctm) return
    // Alt solta o ímã, para quem quer ajustar um ponto colado no vizinho.
    if (!e.altKey) p = encaixar(p, vizinhos, 9 / ctm.a / H, W / H)
    if (a.antes) {
      historico.current = [...historico.current.slice(-80), a.antes]
      a.antes = undefined
      svgRef.current?.setPointerCapture(e.pointerId)
    }
    setRascunho(moverPonto(rascunho, a.area, a.indice, p))
  }
  function soltar(e: PointerEvent<SVGSVGElement>) {
    if (svgRef.current?.hasPointerCapture(e.pointerId)) svgRef.current.releasePointerCapture(e.pointerId)
    arrasto.current = null
  }

  const vb = `${camera.x * W} ${camera.y * H} ${camera.w * W} ${camera.h * H}`
  // Marcas no tamanho da câmera: ficam do mesmo tamanho na tela.
  const escala = camera.w * W
  const doPais = pais ? vilas.filter((v) => v.paisId === pais.id) : []
  const nomeSobre = paises.find((p) => p.id === sobre)?.nome
  const caminhoAtual = pais ? caminhoSvg(areasDoPais, W, H) : ''

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="relative min-h-0 flex-1 p-2">
        <svg
          ref={svgRef}
          data-mapa-mundo={pais?.id ?? 'mundo'}
          data-editando-margens={editando || undefined}
          viewBox={vb}
          preserveAspectRatio="xMidYMid meet"
          className={`h-full w-full select-none ${colocando ? 'cursor-crosshair' : ''} ${editando ? 'cursor-grab touch-none' : ''}`}
          onClick={clicarNoMapa}
          onPointerDown={apertarFundo}
          onPointerMove={moverNoMapa}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          <image href={MAPA_DO_MUNDO.url} x={0} y={0} width={W} height={H} />

          {pais && (
            <>
              <defs>
                <mask id="fora-do-pais">
                  <rect x={0} y={0} width={W} height={H} fill="white" />
                  <path d={caminhoAtual} fill="black" />
                </mask>
              </defs>
              <rect
                x={0}
                y={0}
                width={W}
                height={H}
                fill="black"
                opacity={editando ? 0.35 : 0.55}
                mask="url(#fora-do-pais)"
                pointerEvents="none"
              />
            </>
          )}

          {paises.map((p) => {
            const atual = p.id === pais?.id
            const destacado = !atual && sobre === p.id && !editando
            return (
              <path
                key={p.id}
                data-pais={p.id}
                d={atual ? caminhoAtual : caminhoSvg(p.areas, W, H)}
                fill={destacado ? 'rgba(255,122,24,0.22)' : atual && editando ? 'rgba(255,122,24,0.12)' : 'transparent'}
                stroke={
                  atual ? 'var(--orange)' : editando ? 'rgba(255,255,255,0.55)' : destacado ? 'rgba(255,170,90,0.9)' : 'transparent'
                }
                strokeWidth={atual ? 2.5 : editando ? 1 : 2}
                strokeDasharray={editando && !atual ? '4 3' : undefined}
                vectorEffect="non-scaling-stroke"
                className={atual || editando ? '' : 'cursor-pointer'}
                pointerEvents={editando || (atual && !colocando) ? 'none' : 'visiblePainted'}
                onMouseEnter={() => setSobre(p.id)}
                onMouseLeave={() => setSobre((s) => (s === p.id ? null : s))}
                onClick={(e) => {
                  if (atual) return // o clique segue para o mapa (pôr a vila)
                  e.stopPropagation()
                  ir(p.id)
                }}
              >
                <title>{p.nome}</title>
              </path>
            )
          })}

          {!editando &&
            vilas.map((v) => {
              if (pais && v.paisId !== pais.id) return null
              return (
                <g
                  key={v.id}
                  data-vila={v.nome}
                  className="cursor-pointer"
                  opacity={v.visivel ? 1 : 0.6}
                  onClick={(e) => {
                    e.stopPropagation()
                    ir(v.paisId, v.id)
                  }}
                >
                  <circle
                    cx={v.x * W}
                    cy={v.y * H}
                    r={escala * (pais ? 0.011 : 0.006)}
                    fill={v.mapaUrl ? 'var(--orange)' : '#f5e6c8'}
                    stroke="#2a1606"
                    strokeWidth={escala * 0.0025}
                    strokeDasharray={v.visivel ? undefined : `${escala * 0.004} ${escala * 0.003}`}
                  />
                  {pais && (
                    <text
                      x={v.x * W}
                      y={v.y * H - escala * 0.018}
                      textAnchor="middle"
                      fontSize={escala * 0.024}
                      fontWeight={700}
                      fill="#fff7e8"
                      stroke="#2a1606"
                      strokeWidth={escala * 0.005}
                      paintOrder="stroke"
                      className="font-serif"
                    >
                      {v.nome}
                      {!v.visivel && ' (oculta)'}
                    </text>
                  )}
                </g>
              )
            })}

          {editando &&
            areasDoPais.map((area, ai) => (
              <g key={ai}>
                {/* Pontinhos no meio das arestas: puxar cria um ponto novo. */}
                {area.map(([x, y], i) => {
                  const [x2, y2] = area[(i + 1) % area.length]
                  return (
                    <circle
                      key={`m${i}`}
                      data-meio={`${ai}:${i}`}
                      cx={((x + x2) / 2) * W}
                      cy={((y + y2) / 2) * H}
                      r={escala * 0.0035}
                      fill="var(--orange)"
                      opacity={0.45}
                      className="cursor-copy"
                      onPointerDown={(e) => criarPonto(e, ai, i)}
                    />
                  )
                })}
                {area.map(([x, y], i) => (
                  <circle
                    key={`p${i}`}
                    data-vertice={`${ai}:${i}`}
                    cx={x * W}
                    cy={y * H}
                    r={escala * 0.0055}
                    fill="#fff7e8"
                    stroke="var(--orange)"
                    strokeWidth={escala * 0.002}
                    className="cursor-move"
                    onPointerDown={(e) => pegarPonto(e, ai, i)}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      guardarNoHistorico()
                      setRascunho(removerPonto(areasDoPais, ai, i))
                    }}
                  />
                ))}
              </g>
            ))}

          {nova && (
            <circle cx={nova[0] * W} cy={nova[1] * H} r={escala * 0.012} fill="none" stroke="var(--orange)" strokeWidth={escala * 0.004} />
          )}
        </svg>

        {nomeSobre && sobre !== pais?.id && !editando && (
          <div className="pointer-events-none absolute left-4 top-4 rounded-md bg-black/70 px-3 py-1 font-serif text-orange-100">
            {nomeSobre}
          </div>
        )}
        {colocando && pais && (
          <div data-aviso-vila className="absolute inset-x-0 top-4 mx-auto w-fit rounded-md bg-black/80 px-4 py-2 text-sm text-orange-100">
            Clique dentro de {pais.nome} para pôr a vila · Esc cancela
          </div>
        )}
        {editando && (
          <div className="absolute right-4 top-4 flex flex-col gap-1">
            {(
              [
                ['＋', 'Aproximar', () => setCameraManual(zoomEm(camera, [camera.x + camera.w / 2, camera.y + camera.h / 2], 0.8))],
                ['－', 'Afastar', () => setCameraManual(zoomEm(camera, [camera.x + camera.w / 2, camera.y + camera.h / 2], 1.25))],
                ['⤢', 'Enquadrar o país', () => setCameraManual(null)],
              ] as [string, string, () => void][]
            ).map(([icone, titulo, acao]) => (
              <button
                key={titulo}
                title={titulo}
                className="h-9 w-9 rounded-md bg-black/75 text-lg text-orange-100 hover:bg-black"
                onClick={acao}
              >
                {icone}
              </button>
            ))}
          </div>
        )}
      </div>

      <aside className="plaque flex max-h-[40vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 border-b-0 p-3 lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
        {!pais ? (
          <>
            <p className="font-display text-xs uppercase tracking-[0.12em] text-[color:var(--orange)]">Países</p>
            <p className="text-xs text-orange-300/60">Toque num país no mapa (ou aqui) para chegar mais perto.</p>
            <ul className="flex flex-wrap gap-1.5">
              {paises.map((p) => {
                const n = vilas.filter((v) => v.paisId === p.id).length
                return (
                  <li key={p.id}>
                    <button
                      data-ir-pais={p.id}
                      className="rounded-sm border border-[color:var(--line)] px-2 py-1 text-xs text-orange-100 transition hover:border-[color:var(--orange)]"
                      onClick={() => ir(p.id)}
                      onMouseEnter={() => setSobre(p.id)}
                      onMouseLeave={() => setSobre(null)}
                    >
                      {p.nome}
                      {n > 0 && <span className="ml-1 text-orange-400/70">· {n}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        ) : editando ? (
          <div data-editor-margens className="flex flex-col gap-2">
            <p className="font-serif text-xl text-orange-50">Margens: {pais.nome}</p>
            <ul className="list-disc pl-4 text-xs leading-relaxed text-orange-200/80">
              <li>Arraste os pontos brancos.</li>
              <li>Puxe um pontinho laranja (no meio de uma aresta) para criar um ponto novo.</li>
              <li>Duplo clique num ponto apaga.</li>
              <li>Perto do ponto de um vizinho, gruda nele (segure Alt para soltar).</li>
              <li>Roda do mouse aproxima; arraste o fundo para andar.</li>
            </ul>
            <div className="flex flex-wrap gap-1.5">
              <Button variant="secondary" data-desfazer-margem disabled={historico.current.length === 0} onClick={desfazer}>
                <Icone nome="desfazer" /> Desfazer
              </Button>
              <Button variant="primary" data-salvar-margens disabled={salvando} onClick={() => void salvarMargens()}>
                Salvar margens
              </Button>
              <Button variant="ghost" data-cancelar-margens onClick={sairDaEdicao}>
                Cancelar
              </Button>
            </div>
            {ajustes[pais.id]?.areas && (
              <Button
                variant="ghost"
                data-restaurar-margens
                className="self-start text-xs"
                onClick={() => {
                  if (!window.confirm(`Voltar as margens de ${pais.nome} ao desenho original do app?`)) return
                  sairDaEdicao()
                  void restaurarAjusteDoPais(tableId, pais.id, 'areas')
                }}
              >
                Voltar ao contorno original
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="font-serif text-xl text-orange-50">{pais.nome}</p>
            {editandoInfo ? (
              <FormDaInfo
                inicial={infoDaMesa(INFO_DOS_PAISES[pais.id], ajustes[pais.id]) ?? {}}
                temAjuste={Boolean(ajustes[pais.id]?.info)}
                salvar={async (info) => {
                  await salvarAjusteDoPais(tableId, pais.id, 'info', info)
                  setEditandoInfo(false)
                }}
                restaurar={async () => {
                  await restaurarAjusteDoPais(tableId, pais.id, 'info')
                  setEditandoInfo(false)
                }}
                cancelar={() => setEditandoInfo(false)}
              />
            ) : (
              <CartaoDoPais info={infoDaMesa(INFO_DOS_PAISES[pais.id], ajustes[pais.id])} />
            )}

            <p className="font-display text-xs uppercase tracking-[0.12em] text-[color:var(--orange)]">Lugares</p>
            {doPais.length === 0 && !nova && (
              <p className="text-xs text-orange-300/60">
                {ehMestre ? 'Nenhuma vila marcada ainda.' : 'O mestre ainda não marcou lugares aqui.'}
              </p>
            )}
            <ul className="flex flex-col gap-1">
              {doPais.map((v) => (
                <li key={v.id}>
                  <button
                    data-abrir-vila={v.nome}
                    className="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-orange-100 transition hover:bg-[color:var(--surface-card-hover)]"
                    onClick={() => ir(pais.id, v.id)}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Icone nome={v.mapaUrl ? 'mapa' : 'pino'} className="text-[color:var(--orange)]" />
                      {v.nome}
                    </span>
                    {!v.visivel && <Badge tone="warn">oculta</Badge>}
                  </button>
                </li>
              ))}
            </ul>

            {ehMestre && !nova && (
              <div className="flex flex-col gap-1.5">
                <Button variant={colocando ? 'primary' : 'secondary'} data-por-vila onClick={() => setColocando(!colocando)}>
                  {colocando ? 'Clique no mapa… (cancelar)' : '+ Vila neste país'}
                </Button>
                {!editandoInfo && (
                  <Button variant="secondary" data-editar-info onClick={() => setEditandoInfo(true)}>
                    <Icone nome="lapis" /> Editar informações
                  </Button>
                )}
                <Button variant="secondary" data-editar-margens onClick={comecarEdicao}>
                  <Icone nome="lapis" /> Editar margens
                </Button>
              </div>
            )}
            {ehMestre && nova && (
              <FormDaVila
                inicial={{ nome: '', mapaUrl: '', descricao: '', visivel: true }}
                salvar={async (dados) => {
                  const id = await salvarVila(tableId, { ...dados, paisId: pais.id, x: nova[0], y: nova[1] })
                  setNova(null)
                  ir(pais.id, id)
                }}
                cancelar={() => setNova(null)}
              />
            )}
          </>
        )}
      </aside>
    </div>
  )
}

/** As informações do país, campo por campo; o que faltar fica dito. */
function CartaoDoPais({ info }: { info: InfoDoPais | undefined }) {
  if (!temInfo(info)) {
    return (
      <p data-info-pais="vazia" className="text-sm italic text-orange-300/60">
        {SEM_INFORMACAO}.
      </p>
    )
  }
  return (
    <div data-info-pais className="flex flex-col gap-2 text-sm">
      {info?.resumo && <p className="text-orange-100/90">{info.resumo}</p>}
      <dl className="flex flex-col gap-1.5">
        {CAMPOS_DA_INFO.map(({ chave, rotulo }) => {
          const valor = info?.[chave]?.trim()
          return (
            <div key={chave} data-campo-info={chave}>
              <dt className="font-display text-[10px] uppercase tracking-[0.12em] text-orange-400/70">{rotulo}</dt>
              <dd className={valor ? 'text-orange-50' : 'italic text-orange-300/50'}>{valor || SEM_INFORMACAO}</dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

function FormDaInfo({
  inicial,
  temAjuste,
  salvar,
  restaurar,
  cancelar,
}: {
  inicial: InfoDoPais
  temAjuste: boolean
  salvar: (info: InfoDoPais) => Promise<void>
  restaurar: () => Promise<void>
  cancelar: () => void
}) {
  const [info, setInfo] = useState<InfoDoPais>(inicial)
  const [salvando, setSalvando] = useState(false)
  const campos = [{ chave: 'resumo' as const, rotulo: 'Resumo' }, ...CAMPOS_DA_INFO]

  async function enviar() {
    setSalvando(true)
    try {
      const limpo: InfoDoPais = {}
      for (const { chave } of campos) {
        const v = info[chave]?.trim()
        if (v) limpo[chave] = v.slice(0, 600)
      }
      await salvar(limpo)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div data-form-info className="flex flex-col gap-2">
      {campos.map(({ chave, rotulo }) => (
        <label key={chave} className="flex flex-col gap-1 text-xs text-orange-300/70">
          {rotulo}
          <Textarea
            data-info-campo={chave}
            rows={chave === 'resumo' || chave === 'destaques' ? 3 : 2}
            value={info[chave] ?? ''}
            maxLength={600}
            placeholder={SEM_INFORMACAO}
            onChange={(e) => setInfo({ ...info, [chave]: e.target.value })}
          />
        </label>
      ))}
      <p className="text-[11px] text-orange-300/50">Campo vazio aparece como "{SEM_INFORMACAO}". Vale só para esta mesa.</p>
      <div className="flex flex-wrap gap-1.5">
        <Button variant="primary" data-salvar-info disabled={salvando} onClick={() => void enviar()}>
          Salvar
        </Button>
        <Button variant="ghost" onClick={cancelar}>
          Cancelar
        </Button>
        {temAjuste && (
          <Button variant="ghost" data-restaurar-info className="text-xs" onClick={() => void restaurar()}>
            Voltar ao texto do app
          </Button>
        )}
      </div>
    </div>
  )
}

/** A câmera desliza até o enquadramento novo em vez de pular. */
function useCamera(alvo: Caixa): Caixa {
  const [camera, setCamera] = useState<Caixa>(alvo)
  const atual = useRef(camera)
  useEffect(() => {
    const de = atual.current
    const inicio = performance.now()
    const duracao = 480
    let quadro = 0
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / duracao)
      const c = interpolar(de, alvo, t)
      atual.current = c
      setCamera(c)
      if (t < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [alvo])
  return camera
}

/* ---------------------------------------------------------------------------
 * A vila: o mapa dela (se o mestre já pôs) e a descrição
 * ------------------------------------------------------------------------- */

function VistaDaVila({
  tableId,
  pais,
  vila,
  ehMestre,
  voltar,
}: {
  tableId: string
  pais: PaisDoMundo
  vila: VilaDoMundo
  ehMestre: boolean
  voltar: () => void
}) {
  const [editando, setEditando] = useState(false)
  const [quebrou, setQuebrou] = useState(false)
  const url = normalizeImageUrl(vila.mapaUrl)
  useEffect(() => setQuebrou(false), [url])

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-2">
        {url && !quebrou ? (
          <a href={url} target="_blank" rel="noreferrer" className="flex h-full w-full items-center justify-center" title="Abrir em tamanho cheio">
            <img data-mapa-vila src={url} alt={`Mapa de ${vila.nome}`} className="max-h-full max-w-full object-contain" onError={() => setQuebrou(true)} />
          </a>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center text-orange-300/70">
            <Icone nome="pino" tamanho={56} className="text-[color:var(--orange)]" />
            <p className="font-serif text-xl text-orange-100">{vila.nome}</p>
            <p className="text-sm">
              {quebrou
                ? 'O link do mapa não abriu. Confira se a imagem está compartilhada como "qualquer pessoa com o link".'
                : ehMestre
                  ? 'Ainda sem mapa. Cole o link da imagem em "Editar".'
                  : 'O mestre ainda não mostrou o mapa deste lugar.'}
            </p>
          </div>
        )}
      </div>

      <aside className="plaque flex max-h-[40vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 border-b-0 p-3 lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
        <div>
          <p className="font-serif text-xl text-orange-50">{vila.nome}</p>
          <p className="text-xs text-orange-300/60">{pais.nome}</p>
        </div>
        {!vila.visivel && <Badge tone="warn">oculta para os jogadores</Badge>}
        {vila.descricao && <p className="whitespace-pre-line text-sm text-orange-100/90">{vila.descricao}</p>}
        <Button variant="secondary" onClick={voltar}>
          ← {pais.nome}
        </Button>

        {ehMestre &&
          (editando ? (
            <FormDaVila
              inicial={{ nome: vila.nome, mapaUrl: vila.mapaUrl ?? '', descricao: vila.descricao ?? '', visivel: vila.visivel }}
              salvar={async (dados) => {
                await salvarVila(tableId, { ...vila, ...dados })
                setEditando(false)
              }}
              cancelar={() => setEditando(false)}
            />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              <Button variant="secondary" data-editar-vila onClick={() => setEditando(true)}>
                Editar
              </Button>
              <Button
                variant="secondary"
                data-alternar-vila
                onClick={() => void salvarVila(tableId, { ...vila, visivel: !vila.visivel })}
              >
                {vila.visivel ? 'Esconder' : 'Mostrar aos jogadores'}
              </Button>
              <Button
                variant="danger"
                data-apagar-vila
                onClick={() => {
                  if (!window.confirm(`Apagar ${vila.nome} do mapa?`)) return
                  voltar()
                  void apagarVila(tableId, vila.id)
                }}
              >
                Apagar
              </Button>
            </div>
          ))}
      </aside>
    </div>
  )
}

interface DadosDaVila {
  nome: string
  mapaUrl: string
  descricao: string
  visivel: boolean
}

function FormDaVila({
  inicial,
  salvar,
  cancelar,
}: {
  inicial: DadosDaVila
  salvar: (d: { nome: string; mapaUrl?: string; descricao?: string; visivel: boolean }) => Promise<void>
  cancelar: () => void
}) {
  const [d, setD] = useState(inicial)
  const [salvando, setSalvando] = useState(false)
  const nome = d.nome.trim()

  async function enviar() {
    if (!nome) return
    setSalvando(true)
    try {
      await salvar({
        nome: nome.slice(0, NOME_MAXIMO_DA_VILA),
        mapaUrl: normalizeImageUrl(d.mapaUrl),
        descricao: d.descricao.trim() || undefined,
        visivel: d.visivel,
      })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div data-form-vila className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-xs text-orange-300/70">
        Nome
        <Input
          data-nome-vila
          autoFocus
          value={d.nome}
          maxLength={NOME_MAXIMO_DA_VILA}
          placeholder="Vila da Folha"
          onChange={(e) => setD({ ...d, nome: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && void enviar()}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-orange-300/70">
        Link do mapa da vila (opcional)
        <Input
          data-link-vila
          value={d.mapaUrl}
          placeholder="https://drive.google.com/…"
          onChange={(e) => setD({ ...d, mapaUrl: e.target.value })}
        />
      </label>
      {ehLinkDoDrive(d.mapaUrl) && <AvisoDoDrive />}
      <label className="flex flex-col gap-1 text-xs text-orange-300/70">
        Descrição (opcional)
        <Textarea rows={3} value={d.descricao} maxLength={1200} onChange={(e) => setD({ ...d, descricao: e.target.value })} />
      </label>
      <label className="flex items-center gap-2 text-xs text-orange-200">
        <input type="checkbox" data-visivel-vila checked={d.visivel} onChange={(e) => setD({ ...d, visivel: e.target.checked })} />
        visível para os jogadores
      </label>
      <div className="flex gap-1.5">
        <Button variant="primary" data-salvar-vila disabled={!nome || salvando} onClick={() => void enviar()}>
          Salvar
        </Button>
        <Button variant="ghost" onClick={cancelar}>
          Cancelar
        </Button>
      </div>
    </div>
  )
}
