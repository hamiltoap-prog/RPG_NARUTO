import type { CSSProperties, ReactNode } from 'react'
import { normalizeImageUrl } from '../../lib/imageUrl'
import { COR_NEUTRA, EIXOS, NOME_DO_EIXO, paisDoBingo, pontosDoPentagono, vilaDoBingo, type CartaBingo } from '../../lib/bingo'

/**
 * A carta do Bingo Book, no desenho que o dono da mesa mandou: moldura na cor
 * do país, bola vermelha com o kanji, símbolo da vila no canto, foto à
 * direita, campos à esquerda, três relações e o pentágono embaixo.
 *
 * Tudo é medido no tamanho do desenho original (1060 × 1484) e convertido em
 * porcentagem — a carta escala inteira com a largura de quem a contém. As
 * letras usam `cqw` (fração da largura da carta) pelo mesmo motivo.
 */

const L = 1060
const A = 1484
const PAPEL = '#f4eedf'
const VERMELHO = '#c8473f'

function caixa(x1: number, y1: number, x2: number, y2: number): CSSProperties {
  return {
    position: 'absolute',
    left: `${(x1 / L) * 100}%`,
    top: `${(y1 / A) * 100}%`,
    width: `${((x2 - x1) / L) * 100}%`,
    height: `${((y2 - y1) / A) * 100}%`,
  }
}

/** "Vila Oculta da Areia" → "Areia". */
function nomeCurtoDaVila(nome: string): string {
  return nome.replace(/^Vila Oculta d[aoe]s?\s+/i, '')
}

function Rotulo({ x, y, largura, cor, children }: { x: number; y: number; largura: number; cor: string; children: ReactNode }) {
  return (
    <div style={{ ...caixa(x, y, x + largura, y + 36), display: 'flex' }}>
      <span
        className="flex items-center font-semibold uppercase tracking-wide text-white"
        style={{ background: cor, paddingLeft: '2.2cqw', paddingRight: '3.2cqw', fontSize: '2.2cqw', clipPath: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)' }}
      >
        {children}
      </span>
      <span style={{ width: '1.2cqw', marginLeft: '-1.6cqw', background: VERMELHO, clipPath: 'polygon(55% 0, 100% 0, 45% 100%, 0 100%)' }} />
    </div>
  )
}

function Campo({ x1, y1, x2, y2, cor, children, className = '', dataAttr }: { x1: number; y1: number; x2: number; y2: number; cor: string; children?: ReactNode; className?: string; dataAttr?: string }) {
  return (
    <div
      style={{ ...caixa(x1, y1, x2, y2), border: `0.25cqw solid ${cor}`, borderRadius: '1.2cqw', background: '#fffaf0', padding: '0.6cqw 1.4cqw', fontSize: '2.4cqw', color: '#2a2a24' }}
      className={`overflow-hidden ${className}`}
      {...(dataAttr ? { [dataAttr]: '' } : {})}
    >
      {children}
    </div>
  )
}

function Retrato({ url, alt }: { url?: string; alt: string }) {
  const src = normalizeImageUrl(url)
  if (src) return <img src={src} alt={alt} draggable={false} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full opacity-30" aria-hidden>
      <circle cx="50" cy="36" r="18" fill="#2a2a24" />
      <path d="M14 100 Q14 62 50 62 Q86 62 86 100 Z" fill="#2a2a24" />
    </svg>
  )
}

/** Moldura, linhas e enfeites — o que não muda de carta para carta. */
function Moldura({ cor }: { cor: string }) {
  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="absolute inset-0 h-full w-full" aria-hidden>
      <rect x="0" y="0" width={L} height={A} rx="26" fill={cor} />
      <rect x="20" y="18" width={L - 40} height={A - 36} rx="16" fill={PAPEL} stroke={cor} strokeWidth="3" />
      <path d={`M60 30 H250 M810 30 H1000`} stroke={VERMELHO} strokeWidth="5" />
      <path d={`M40 ${A - 34} H330 M730 ${A - 34} H1020`} stroke={VERMELHO} strokeWidth="5" />
      <path d="M40 150 H1020" stroke={cor} strokeWidth="2.5" />
      {/* divisória com o redemoinho */}
      <path d="M48 882 H118 M942 882 H1012" stroke={VERMELHO} strokeWidth="5" />
      <path d="M118 882 H485 M575 882 H942" stroke={cor} strokeWidth="2.5" />
      <path d="M530 865 a17 17 0 1 1 -0.1 0 M530 873 a9 9 0 1 1 -0.1 0 M545 868 l14 -10" fill="none" stroke={VERMELHO} strokeWidth="4" strokeLinecap="round" />
      {/* nuvens leves no fundo do gráfico */}
      <path d="M30 972 H240 M30 1030 H200 M870 997 H1030 M830 972 H990" stroke="#e6dcc3" strokeWidth="16" strokeLinecap="round" />
      {/* cantos vermelhos da foto */}
      <path d="M570 230 V190 H620 M960 190 H1010 V230 M570 590 V628 H620 M960 628 H1010 V590" fill="none" stroke={VERMELHO} strokeWidth="5" />
      {/* traços sob as relações */}
      <path d="M62 832 H194 M231 832 H363 M400 832 H530" stroke={cor} strokeWidth="2.5" />
      {/* estrela de baixo */}
      <path d="M530 1420 L538 1440 L558 1448 L538 1456 L530 1476 L522 1456 L502 1448 L522 1440 Z" fill={PAPEL} />
    </svg>
  )
}

function Pentagono({ carta, cor }: { carta: CartaBingo; cor: string }) {
  const cx = 530
  const cy = 1175
  const r = 205
  const anel = (k: number) => pontosDoPentagono(null, cx, cy, r, k).map((p) => p.join(',')).join(' ')
  const area = pontosDoPentagono(carta.grafico, cx, cy, r)
  const raios = pontosDoPentagono(null, cx, cy, r, 1)
  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <polygon points={anel(1)} fill="#e7ecdc" stroke={cor} strokeWidth="4" />
      {[0.8, 0.6, 0.4, 0.2].map((k) => (
        <polygon key={k} points={anel(k)} fill="none" stroke={cor} strokeWidth="1.6" />
      ))}
      {raios.map(([x, y], i) => (
        <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={cor} strokeWidth="1.6" />
      ))}
      <polygon points={area.map((p) => p.join(',')).join(' ')} fill={VERMELHO} fillOpacity="0.38" stroke={VERMELHO} strokeWidth="4" strokeLinejoin="round" />
      {area.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7" fill={VERMELHO} />
      ))}
    </svg>
  )
}

const POSICAO_DO_EIXO: Record<(typeof EIXOS)[number], [number, number]> = {
  taijutsu: [530, 937],
  ninjutsu: [835, 1084],
  ferramentas: [770, 1348],
  resistencia: [290, 1348],
  genjutsu: [232, 1084],
}

function NomeDoEixo({ eixo, nota, cor }: { eixo: (typeof EIXOS)[number]; nota: number; cor: string }) {
  const [x, y] = POSICAO_DO_EIXO[eixo]
  return (
    <div
      style={{ ...caixa(x - 118, y - 22, x + 118, y + 22), border: `0.22cqw solid ${cor}`, borderLeft: `0.6cqw solid ${VERMELHO}`, borderRight: `0.6cqw solid ${VERMELHO}`, borderRadius: '2cqw', background: '#fffaf0', fontSize: '2.5cqw' }}
      className="flex items-center justify-center gap-[0.8cqw] font-semibold text-[#2a2a24]"
      data-eixo={eixo}
      data-nota={nota}
    >
      {NOME_DO_EIXO[eixo]}
      <span style={{ color: VERMELHO, fontSize: '2.1cqw' }}>{nota.toLocaleString('pt-BR')}</span>
    </div>
  )
}

/** O cabeçalho: símbolo da vila, bola do país, VILA. Igual nos dois lados. */
function Cabecalho({ carta, cor }: { carta: CartaBingo; cor: string }) {
  const pais = paisDoBingo(carta.pais)
  const vila = vilaDoBingo(carta.vila)
  return (
    <>
      {/* símbolo da vila, entre dois traços */}
      <div style={caixa(60, 50, 310, 140)} className="flex items-center gap-[1cqw]" title={vila?.nome ?? 'Vila não identificada'} data-simbolo-vila={vila?.id ?? ''}>
        <span className="h-[0.25cqw] flex-1" style={{ background: cor }} />
        {vila?.simbolo ? (
          <img src={vila.simbolo} alt={vila.nome} className="h-full w-auto object-contain" draggable={false} />
        ) : (
          <span className="flex aspect-square h-[70%] items-center justify-center" style={{ border: `0.3cqw solid ${cor}`, transform: 'rotate(45deg)' }}>
            <span className="aspect-square h-[35%]" style={{ background: vila ? cor : 'transparent', border: `0.25cqw solid ${cor}` }} />
          </span>
        )}
        <span className="h-[0.25cqw] flex-1" style={{ background: cor }} />
      </div>
      {/* placas com nuvens dos lados da bola */}
      <div style={{ ...caixa(335, 58, 710, 135), background: cor, clipPath: 'polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%)' }} />
      <div
        style={{ ...caixa(445, 10, 615, 180), background: pais ? VERMELHO : '#b9b2a0', border: `0.5cqw solid ${PAPEL}`, boxShadow: `0 0 0 0.35cqw ${cor}`, borderRadius: '50%' }}
        className="flex items-center justify-center"
        data-pais={pais?.id ?? ''}
        title={pais?.nome ?? 'País não identificado'}
      >
        <span style={{ fontSize: '10cqw', lineHeight: 1, color: PAPEL, fontFamily: '"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif' }}>{pais?.kanji ?? ''}</span>
      </div>
      {/* VILA */}
      <div style={caixa(728, 72, 1016, 124)} className="flex">
        <span
          className="flex items-center font-semibold uppercase text-white"
          style={{ background: cor, padding: '0 2.4cqw 0 1.6cqw', fontSize: '2.3cqw', borderRadius: '1cqw 0 0 1cqw', clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0 100%)' }}
        >
          Vila
        </span>
        <span
          className="flex min-w-0 flex-1 items-center truncate"
          style={{ border: `0.25cqw solid ${cor}`, borderRadius: '0 1.2cqw 1.2cqw 0', background: '#fffaf0', marginLeft: '-1.4cqw', paddingLeft: '2.4cqw', fontSize: '2.4cqw', color: '#2a2a24' }}
          data-nome-vila
        >
          {vila ? nomeCurtoDaVila(vila.nome) : ''}
        </span>
      </div>
    </>
  )
}

export function corDaCarta(carta: Pick<CartaBingo, 'pais'>): string {
  return paisDoBingo(carta.pais)?.cor ?? COR_NEUTRA
}

/** Frente da carta. */
export function FrenteDaCarta({
  carta,
  onRelacao,
  temCarta,
}: {
  carta: CartaBingo
  /** Clicar numa relação que a pessoa também tem abre a carta dela. */
  onRelacao?: (alvo: string) => void
  temCarta?: (alvo: string) => boolean
}) {
  const cor = corDaCarta(carta)
  const relacoes = [0, 1, 2].map((i) => carta.relacoes[i])
  return (
    <>
      <Moldura cor={cor} />
      <Cabecalho carta={carta} cor={cor} />

      <Rotulo x={55} y={193} largura={260} cor={cor}>
        Elementos
      </Rotulo>
      <Campo x1={55} y1={230} x2={538} y2={290} cor={cor} className="flex items-center" dataAttr="data-campo-elementos">
        <span className="truncate">{carta.elementos.length ? carta.elementos.join(' · ') : '—'}</span>
      </Campo>

      <Rotulo x={55} y={313} largura={300} cor={cor}>
        Especialidade
      </Rotulo>
      <Campo x1={55} y1={350} x2={538} y2={412} cor={cor} className="flex items-center" dataAttr="data-campo-especialidade">
        <span className="truncate">{carta.especialidade ?? '—'}</span>
      </Campo>

      <Rotulo x={55} y={437} largura={215} cor={cor}>
        Notas
      </Rotulo>
      <Campo x1={55} y1={477} x2={538} y2={598} cor={cor} className="overflow-y-auto whitespace-pre-line leading-snug" dataAttr="data-campo-notas">
        <span style={{ fontSize: '2.1cqw' }}>{carta.notas ?? ''}</span>
      </Campo>

      {/* foto */}
      <div style={{ ...caixa(580, 190, 1002, 615), border: `0.3cqw solid ${cor}`, borderRadius: '2cqw', background: '#e3e8d6' }} className="overflow-hidden">
        <Retrato url={carta.retrato} alt={carta.nome} />
      </div>

      {/* relações */}
      {relacoes.map((r, i) => {
        const x = [55, 223, 392][i]
        const abre = Boolean(r && onRelacao && temCarta?.(r.alvo))
        const conhecido = Boolean(r && temCarta?.(r.alvo))
        return (
          <div key={i}>
            <button
              type="button"
              disabled={!abre}
              onClick={() => r && onRelacao?.(r.alvo)}
              style={{ ...caixa(x, 637, x + 146, 797), border: `0.3cqw solid ${cor}`, borderRadius: '1.6cqw', background: '#e3e8d6' }}
              className={`overflow-hidden ${abre ? 'cursor-pointer hover:brightness-110' : 'cursor-default'}`}
              title={r ? (abre ? `Abrir a carta de ${r.nome}` : `${r.nome} — você não tem a carta`) : undefined}
              data-relacao={r?.alvo ?? ''}
            >
              {r && (conhecido ? <Retrato url={r.retrato} alt={r.nome} /> : <Retrato alt="" />)}
              {r && !conhecido && (
                <span className="absolute inset-0 flex items-center justify-center font-bold text-[#2a2a24]/60" style={{ fontSize: '5cqw' }}>
                  ?
                </span>
              )}
            </button>
            <div style={{ ...caixa(x - 4, 800, x + 150, 830), fontSize: '1.75cqw', lineHeight: 1.1 }} className="text-center text-[#2a2a24]">
              {r && (
                <>
                  <span className="block truncate font-semibold">{r.nome}</span>
                </>
              )}
            </div>
            <div style={{ ...caixa(x - 4, 836, x + 150, 862), fontSize: '1.6cqw' }} className="truncate text-center italic text-[#2a2a24]/70">
              {r?.tipo}
            </div>
          </div>
        )
      })}

      <Rotulo x={572} y={640} largura={140} cor={cor}>
        Nome
      </Rotulo>
      <Campo x1={572} y1={675} x2={1008} y2={730} cor={cor} className="flex items-center font-semibold" dataAttr="data-campo-nome">
        <span className="truncate">{carta.nome}</span>
      </Campo>
      <Rotulo x={572} y={744} largura={170} cor={cor}>
        Patente
      </Rotulo>
      <Campo x1={572} y1={780} x2={1008} y2={835} cor={cor} className="flex items-center" dataAttr="data-campo-patente">
        <span className="truncate">{carta.patente ?? '—'}</span>
      </Campo>

      <Pentagono carta={carta} cor={cor} />
      {EIXOS.map((e) => (
        <NomeDoEixo key={e} eixo={e} nota={carta.grafico[e]} cor={cor} />
      ))}
    </>
  )
}

/** Verso: a leitura de combate, em frases (sem números). */
export function VersoDaCarta({ carta }: { carta: CartaBingo }) {
  const cor = corDaCarta(carta)
  const linhas = carta.verso ?? []
  return (
    <>
      <svg viewBox={`0 0 ${L} ${A}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <rect x="0" y="0" width={L} height={A} rx="26" fill={cor} />
        <rect x="20" y="18" width={L - 40} height={A - 36} rx="16" fill={PAPEL} stroke={cor} strokeWidth="3" />
        <path d="M40 150 H1020" stroke={cor} strokeWidth="2.5" />
        <path d={`M40 ${A - 34} H330 M730 ${A - 34} H1020`} stroke={VERMELHO} strokeWidth="5" />
      </svg>
      <Cabecalho carta={carta} cor={cor} />
      <div style={caixa(60, 175, 1000, 290)} className="flex flex-col items-center justify-center text-center">
        <span className="font-semibold uppercase tracking-[0.2em]" style={{ color: VERMELHO, fontSize: '2.3cqw' }}>
          Leitura de combate
        </span>
        <span className="truncate font-bold text-[#2a2a24]" style={{ fontSize: '4.2cqw' }}>
          {carta.nome}
        </span>
      </div>
      <div style={caixa(70, 310, 990, 1400)} className="flex flex-col justify-center gap-[1.6cqw]" data-verso>
        {linhas.map((l) => (
          <div key={l.chave} className="flex items-center gap-[2cqw] border-b pb-[1cqw]" style={{ borderColor: `${cor}55` }} data-linha-verso={l.chave}>
            <span className="w-[22%] shrink-0 font-semibold uppercase" style={{ color: cor, fontSize: '2.3cqw' }}>
              {l.rotulo}
            </span>
            <span className="flex shrink-0 gap-[0.8cqw]" aria-label={`${l.nivel} de 5`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  className="inline-block aspect-square w-[2.2cqw] rotate-45"
                  style={{ background: i <= l.nivel ? VERMELHO : 'transparent', border: `0.25cqw solid ${i <= l.nivel ? VERMELHO : `${cor}88`}` }}
                />
              ))}
            </span>
            <span className="min-w-0 flex-1 text-[#2a2a24]" style={{ fontSize: '2.7cqw' }}>
              {l.texto}
            </span>
          </div>
        ))}
        {carta.elementos.length > 0 && (
          <div className="flex items-center gap-[2cqw] pt-[1cqw]">
            <span className="w-[22%] shrink-0 font-semibold uppercase" style={{ color: cor, fontSize: '2.3cqw' }}>
              Natureza
            </span>
            <span className="text-[#2a2a24]" style={{ fontSize: '2.7cqw' }}>
              {carta.elementos.join(' · ')}
            </span>
          </div>
        )}
      </div>
    </>
  )
}

/** A carta inteira (frente ou verso), na largura do pai. */
export function CartaDoBingo({
  carta,
  verso = false,
  onRelacao,
  temCarta,
  className = '',
}: {
  carta: CartaBingo
  verso?: boolean
  onRelacao?: (alvo: string) => void
  temCarta?: (alvo: string) => boolean
  className?: string
}) {
  return (
    <div
      className={`relative w-full select-none ${className}`}
      style={{ aspectRatio: `${L} / ${A}`, containerType: 'inline-size' }}
      data-carta-bingo={carta.alvo}
      data-lado={verso ? 'verso' : 'frente'}
    >
      {verso ? <VersoDaCarta carta={carta} /> : <FrenteDaCarta carta={carta} onRelacao={onRelacao} temCarta={temCarta} />}
    </div>
  )
}
