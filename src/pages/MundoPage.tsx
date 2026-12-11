import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Badge, Button, Input, Textarea } from '../components/ui'
import { DiceOverlay } from '../components/DiceOverlay'
import { IndicadorDaCall } from '../components/voz/PainelDaCall'
import { ChamadasDoJogador } from '../components/chamadas/ChamadasDoJogador'
import { ResolvedorDeChamadas } from '../components/chamadas/ResolvedorDeChamadas'
import { AvisoDoDrive } from '../components/AvisoDoDrive'
import { firebaseConfigured } from '../firebase'
import { useAuthUid } from '../hooks/useAuth'
import { MAPA_DO_MUNDO, PAISES } from '../data/mundo'
import {
  NOME_MAXIMO_DA_VILA,
  caixaDoPais,
  caminhoSvg,
  dentroDoPais,
  enquadrar,
  interpolar,
  type Caixa,
  type PaisDoMundo,
  type Ponto,
  type VilaDoMundo,
} from '../lib/mundo'
import { ehLinkDoDrive, normalizeImageUrl } from '../lib/imageUrl'
import { apagarVila, listenTable, listenVilas, salvarVila } from '../lib/store'
import type { GameTable } from '../types'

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

  const pais = PAISES.find((p) => p.id === params.get('pais'))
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
      <DiceOverlay tableId={tableId} />
      <IndicadorDaCall />
      {ehMestre ? <ResolvedorDeChamadas tableId={tableId} nomeDoMestre={table.gmName} /> : <ChamadasDoJogador tableId={tableId} uid={uid} />}

      <div className="plaque z-20 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-none border-x-0 border-t-0 px-3 py-2">
        <Link to={`/t/${tableId}`} className="text-sm text-orange-400 transition hover:text-orange-200">
          ← ficha
        </Link>
        <Link to={`/t/${tableId}/mapa`} className="text-sm text-orange-400 transition hover:text-orange-200">
          tela de jogo
        </Link>
        <nav data-migalhas className="flex flex-wrap items-center gap-1.5 font-serif text-orange-100">
          <button className={pais ? 'text-orange-300 hover:text-orange-100' : ''} onClick={() => ir()}>
            🌏 Mundo
          </button>
          {pais && (
            <>
              <span className="text-orange-400/50">›</span>
              <button className={vila ? 'text-orange-300 hover:text-orange-100' : ''} onClick={() => ir(pais.id)}>
                {pais.nome}
              </button>
            </>
          )}
          {pais && vila && (
            <>
              <span className="text-orange-400/50">›</span>
              <span>{vila.nome}</span>
            </>
          )}
        </nav>
      </div>

      {pais && vila ? (
        <VistaDaVila tableId={tableId} pais={pais} vila={vila} ehMestre={ehMestre} voltar={() => ir(pais.id)} />
      ) : (
        <VistaDoMapa tableId={tableId} pais={pais} vilas={vilas} ehMestre={ehMestre} ir={ir} />
      )}
    </div>
  )
}

/* ---------------------------------------------------------------------------
 * O mapa: mundo inteiro ou aproximado num país
 * ------------------------------------------------------------------------- */

function VistaDoMapa({
  tableId,
  pais,
  vilas,
  ehMestre,
  ir,
}: {
  tableId: string
  pais: PaisDoMundo | undefined
  vilas: VilaDoMundo[]
  ehMestre: boolean
  ir: (paisId?: string, vilaId?: string) => void
}) {
  const [sobre, setSobre] = useState<string | null>(null)
  const [colocando, setColocando] = useState(false)
  const [nova, setNova] = useState<Ponto | null>(null)
  const alvo = useMemo(() => (pais ? enquadrar(caixaDoPais(pais)) : MUNDO_INTEIRO), [pais])
  const camera = useCamera(alvo)
  const svgRef = useRef<SVGSVGElement | null>(null)

  // Trocar de país cancela o que estava sendo posto.
  useEffect(() => {
    setColocando(false)
    setNova(null)
  }, [pais?.id])
  useEffect(() => {
    if (!colocando) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setColocando(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [colocando])

  function pontoDoClique(e: MouseEvent<SVGSVGElement>): Ponto | null {
    const svg = svgRef.current
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm) return null
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(ctm.inverse())
    return [p.x / W, p.y / H]
  }

  function clicarNoMapa(e: MouseEvent<SVGSVGElement>) {
    if (!colocando || !pais) return
    const p = pontoDoClique(e)
    if (p && dentroDoPais(p, pais)) {
      setNova(p)
      setColocando(false)
    }
  }

  const vb = `${camera.x * W} ${camera.y * H} ${camera.w * W} ${camera.h * H}`
  // Marcas das vilas no tamanho da câmera: ficam do mesmo tamanho na tela.
  const escala = camera.w * W
  const doPais = pais ? vilas.filter((v) => v.paisId === pais.id) : []
  const nomeSobre = PAISES.find((p) => p.id === sobre)?.nome

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="relative min-h-0 flex-1 p-2">
        <svg
          ref={svgRef}
          data-mapa-mundo={pais?.id ?? 'mundo'}
          viewBox={vb}
          preserveAspectRatio="xMidYMid meet"
          className={`h-full w-full select-none ${colocando ? 'cursor-crosshair' : ''}`}
          onClick={clicarNoMapa}
        >
          <image href={MAPA_DO_MUNDO.url} x={0} y={0} width={W} height={H} />

          {pais && (
            <>
              <defs>
                <mask id="fora-do-pais">
                  <rect x={0} y={0} width={W} height={H} fill="white" />
                  <path d={caminhoSvg(pais.areas, W, H)} fill="black" />
                </mask>
              </defs>
              <rect x={0} y={0} width={W} height={H} fill="black" opacity={0.55} mask="url(#fora-do-pais)" pointerEvents="none" />
            </>
          )}

          {PAISES.map((p) => {
            const atual = p.id === pais?.id
            const destacado = !atual && sobre === p.id
            return (
              <path
                key={p.id}
                data-pais={p.id}
                d={caminhoSvg(p.areas, W, H)}
                fill={destacado ? 'rgba(255,122,24,0.22)' : 'transparent'}
                stroke={atual ? 'var(--orange)' : destacado ? 'rgba(255,170,90,0.9)' : 'transparent'}
                strokeWidth={atual ? 2.5 : 2}
                vectorEffect="non-scaling-stroke"
                className={atual ? '' : 'cursor-pointer'}
                pointerEvents={atual && !colocando ? 'none' : 'visiblePainted'}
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

          {vilas.map((v) => {
            const daqui = pais ? v.paisId === pais.id : true
            if (!daqui) return null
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

          {nova && (
            <circle cx={nova[0] * W} cy={nova[1] * H} r={escala * 0.012} fill="none" stroke="var(--orange)" strokeWidth={escala * 0.004} />
          )}
        </svg>

        {nomeSobre && sobre !== pais?.id && (
          <div className="pointer-events-none absolute left-4 top-4 rounded-md bg-black/70 px-3 py-1 font-serif text-orange-100">
            {nomeSobre}
          </div>
        )}
        {colocando && pais && (
          <div data-aviso-vila className="absolute inset-x-0 top-4 mx-auto w-fit rounded-md bg-black/80 px-4 py-2 text-sm text-orange-100">
            Clique dentro de {pais.nome} para pôr a vila · Esc cancela
          </div>
        )}
      </div>

      <aside className="plaque flex max-h-[40vh] shrink-0 flex-col gap-3 overflow-y-auto rounded-none border-x-0 border-b-0 p-3 lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
        {!pais ? (
          <>
            <p className="font-display text-xs uppercase tracking-[0.12em] text-[color:var(--orange)]">Países</p>
            <p className="text-xs text-orange-300/60">Toque num país no mapa (ou aqui) para chegar mais perto.</p>
            <ul className="flex flex-wrap gap-1.5">
              {PAISES.map((p) => {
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
        ) : (
          <>
            <p className="font-serif text-xl text-orange-50">{pais.nome}</p>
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
                    <span>
                      {v.mapaUrl ? '🗺️ ' : '📍 '}
                      {v.nome}
                    </span>
                    {!v.visivel && <Badge tone="warn">oculta</Badge>}
                  </button>
                </li>
              ))}
            </ul>

            {ehMestre && !nova && (
              <Button variant={colocando ? 'primary' : 'secondary'} data-por-vila onClick={() => setColocando(!colocando)}>
                {colocando ? 'Clique no mapa… (cancelar)' : '+ Vila neste país'}
              </Button>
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
            <span className="text-5xl">📍</span>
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
