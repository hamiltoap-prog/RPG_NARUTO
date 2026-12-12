import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { normalizeImageUrl } from '../../lib/imageUrl'
import { COR_NEUTRA, EIXOS, NOME_DO_EIXO, paisDoBingo, pontosDoPentagono, vilaDoBingo, type CartaBingo, type VilaDoBingo } from '../../lib/bingo'

/**
 * A carta do Bingo Book, no desenho que o dono da mesa mandou: moldura na cor
 * do país (recortada nos cantos, com a aba de baixo e a estrela), bola
 * vermelha com o kanji entre as placas de nuvem, símbolo da vila no canto,
 * campos à esquerda, foto à direita, três relações e o pentágono embaixo,
 * com as nuvens claras no fundo.
 *
 * Tudo é medido no tamanho do desenho original (1060 × 1484): as formas fixas
 * são um SVG nesse tamanho e os textos ficam por cima, em porcentagem — a
 * carta escala inteira com a largura de quem a contém. As letras usam `cqw`
 * (fração da largura da carta) pelo mesmo motivo.
 */

const L = 1060
const A = 1484
const PAPEL = '#f7efdb'
const VERMELHO = '#c3524b'
const TINTA = '#1d2b24'
const FONTE = '"Nunito","Inter",system-ui,sans-serif'
const FONTE_KANJI = '"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif'

function caixa(x1: number, y1: number, x2: number, y2: number): CSSProperties {
  return {
    position: 'absolute',
    left: `${(x1 / L) * 100}%`,
    top: `${(y1 / A) * 100}%`,
    width: `${((x2 - x1) / L) * 100}%`,
    height: `${((y2 - y1) / A) * 100}%`,
  }
}

/** Mistura duas cores #rrggbb (t = quanto da segunda). */
function misturar(a: string, b: string, t: number): string {
  const n = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const [x, y] = [n(a), n(b)]
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

/** As cores da carta, todas tiradas da cor do país. */
function tons(cor: string) {
  return {
    cor,
    linha: misturar(cor, '#000000', 0.28),
    claro: misturar(PAPEL, cor, 0.09),
    pentagono: misturar(PAPEL, cor, 0.05),
  }
}
type Tons = ReturnType<typeof tons>

/** "Vila Oculta da Areia" → "Areia". */
function nomeCurtoDaVila(nome: string): string {
  return nome.replace(/^Vila Oculta d[aoe]s?\s+/i, '')
}

/** O símbolo da vila (desenho preto em fundo transparente) pintado numa cor. */
function SimboloDaVila({ vila, cor, style }: { vila: VilaDoBingo; cor: string; style: CSSProperties }) {
  const mascara = `url("${vila.simbolo}") center / contain no-repeat`
  return <span role="img" aria-label={vila.nome} style={{ ...style, background: cor, WebkitMask: mascara, mask: mascara }} />
}

/** Espiral de nuvem (o "caracol" das nuvens japonesas). */
function espiral(cx: number, cy: number, r: number, inicio: number, voltas = 1.15, sentido = 1): string {
  const passos = 28
  const pts: string[] = []
  for (let i = 0; i <= passos; i++) {
    const t = i / passos
    const ang = inicio + sentido * t * voltas * 2 * Math.PI
    const raio = r * (1 - 0.72 * t)
    pts.push(`${(cx + raio * Math.cos(ang)).toFixed(1)} ${(cy + raio * Math.sin(ang)).toFixed(1)}`)
  }
  return `M${pts.join(' L')}`
}

/**
 * Enfeite em PNG (public/bingo, desenhos do dono da mesa), posicionado em
 * unidades do desenho; `espelhar` vira na horizontal.
 */
function Enfeite({ nome, x, y, largura, altura, espelhar }: { nome: string; x: number; y: number; largura: number; altura: number; espelhar?: boolean }) {
  return (
    <image
      href={`/bingo/${nome}.png`}
      x={x}
      y={y}
      width={largura}
      height={altura}
      preserveAspectRatio="xMidYMid meet"
      transform={espelhar ? `translate(${2 * x + largura} 0) scale(-1 1)` : undefined}
    />
  )
}

/** Proporções dos PNGs dos enfeites (largura / altura). */
const NUVEM_DA_PLACA = 442 / 244
const FAIXAS = 713 / 226
const NUVEM_DO_CANTO = 644 / 438

/** Contorno do painel claro: cantos de cima chanfrados, o "mergulho" da placa e a aba de baixo. */
const PAINEL =
  'M25 62 L47 40 H88 L108 22 H313 L333 42 H727 L747 22 H952 L972 40 H1013 L1035 62 ' +
  'V1427 L1013 1449 H642 L613 1422 H447 L418 1449 H47 L25 1427 Z'

/** Moldura, cabeçalho fixo e enfeites — o que é igual na frente e no verso. */
function Moldura({ t, id }: { t: Tons; id: string }) {
  return (
    <>
      <defs>
        <clipPath id={`painel-${id}`}>
          <path d={PAINEL} />
        </clipPath>
      </defs>
      <rect x="0" y="0" width={L} height={A} rx="22" fill={t.cor} />
      {/* fio claro de fora, que contorna o painel e sobe em volta da aba */}
      <path
        d="M458 1426 H448 L420 1462 H33 Q20 1462 20 1449 V30 Q20 17 33 17 H311 L331 37 H729 L749 17 H1027 Q1040 17 1040 30 V1449 Q1040 1462 1027 1462 H640 L612 1426 H602"
        fill="none"
        stroke={PAPEL}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d={PAINEL} fill={PAPEL} stroke={t.linha} strokeWidth="2" strokeLinejoin="round" />

      <g clipPath={`url(#painel-${id})`}>
        {/* nuvens do fundo: faixas dos lados do gráfico e nuvens nos cantos de baixo */}
        <Enfeite nome="faixas" x={20} y={958} largura={240} altura={240 / FAIXAS} espelhar />
        <Enfeite nome="faixas" x={800} y={958} largura={240} altura={240 / FAIXAS} />
        <Enfeite nome="nuvem-canto" x={27} y={1430 - 250 / NUVEM_DO_CANTO} largura={250} altura={250 / NUVEM_DO_CANTO} />
        <Enfeite nome="nuvem-canto" x={783} y={1430 - 250 / NUVEM_DO_CANTO} largura={250} altura={250 / NUVEM_DO_CANTO} espelhar />
      </g>

      {/* filetes vermelhos dos cantos de cima */}
      <g fill="none" stroke={VERMELHO} strokeLinejoin="miter">
        <path d="M50 43 H89 L109 25 H310" strokeWidth="3" />
        <path d="M86 44 L106 26" strokeWidth="8" />
        <path d="M1010 43 H971 L951 25 H750" strokeWidth="3" />
        <path d="M974 44 L954 26" strokeWidth="8" />
      </g>

      {/* linha sob o cabeçalho */}
      <path d="M27 178 L52 152 H1008 L1033 178" fill="none" stroke={t.linha} strokeWidth="2.5" />

      {/* base: fio interno, barras vermelhas e a estrela na aba */}
      <path d="M47 1440 H350 M710 1440 H1013" stroke={t.linha} strokeWidth="2.5" />
      <path d="M362 1436 H428 L420 1447 H354 Z M632 1436 H698 L706 1447 H640 Z" fill={VERMELHO} />
      <path d="M530 1427 L536 1441 L551 1447 L536 1453 L530 1467 L524 1453 L509 1447 L524 1441 Z" fill={PAPEL} />
      <circle cx="530" cy="1447" r="4" fill={t.cor} />

      {/* placa com nuvens e a bola do país */}
      <path d="M333 97 L355 57 H705 L727 97 L705 137 H355 Z" fill={t.cor} stroke={t.linha} strokeWidth="2" strokeLinejoin="round" />
      <path d="M342 97 L360 64 H700 L718 97 L700 130 H360 Z" fill="none" stroke={PAPEL} strokeWidth="1.6" strokeOpacity="0.7" strokeLinejoin="round" />
      <Enfeite nome="nuvem-placa" x={356} y={97 - 42 / NUVEM_DA_PLACA} largura={84} altura={84 / NUVEM_DA_PLACA} />
      <Enfeite nome="nuvem-placa" x={620} y={97 - 42 / NUVEM_DA_PLACA} largura={84} altura={84 / NUVEM_DA_PLACA} espelhar />

      {/* VILA: aba escura e campo claro com a borda inclinada */}
      <rect x="756" y="74" width="100" height="48" rx="13" fill={t.cor} stroke={t.linha} strokeWidth="2" />
      <path d="M838 72 H1003 Q1015 72 1015 84 V111 Q1015 123 1003 123 H826 Z" fill={PAPEL} stroke={t.linha} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  )
}

/** Aba escura do rótulo com o traço vermelho inclinado logo depois. */
function abaDoRotulo(x: number, y: number, largura: number, t: Tons) {
  const h = 38
  const w = largura
  return (
    <g key={`${x}-${y}`}>
      <path d={`M${x} ${y + h + 2} V${y + 12} Q${x} ${y} ${x + 12} ${y} H${x + w} L${x + w - 14} ${y + h + 2} Z`} fill={t.cor} />
      <path d={`M${x + w + 4} ${y} H${x + w + 16} L${x + w + 2} ${y + h} H${x + w - 10} Z`} fill={VERMELHO} />
    </g>
  )
}

/** Texto do rótulo (por cima da aba). */
function TextoDoRotulo({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div style={{ ...caixa(x + 22, y, x + 400, y + 40), fontSize: '2.4cqw', letterSpacing: '0.025em', color: PAPEL }} className="flex items-center font-bold uppercase">
      {children}
    </div>
  )
}

/** Conteúdo por cima de um campo desenhado no SVG. */
function Conteudo({ x1, y1, x2, y2, children, className = '', dataAttr, style }: { x1: number; y1: number; x2: number; y2: number; children?: ReactNode; className?: string; dataAttr?: string; style?: CSSProperties }) {
  return (
    <div
      style={{ ...caixa(x1, y1, x2, y2), padding: '0.5cqw 1.8cqw', fontSize: '2.5cqw', color: TINTA, ...style }}
      className={`overflow-hidden font-bold ${className}`}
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
    <svg viewBox="0 0 100 100" className="h-full w-full opacity-25" aria-hidden>
      <circle cx="50" cy="36" r="18" fill={TINTA} />
      <path d="M14 100 Q14 62 50 62 Q86 62 86 100 Z" fill={TINTA} />
    </svg>
  )
}

const RELACOES_X = [55, 223, 392]

/** Formas fixas da frente: campos, foto, relações, divisória e pentágono. */
function FormasDaFrente({ t, carta }: { t: Tons; carta: CartaBingo }) {
  const campo = (x1: number, y1: number, x2: number, y2: number) => (
    <rect key={`${x1}-${y1}`} x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="13" fill={PAPEL} stroke={t.linha} strokeWidth="2.5" />
  )
  const cx = 530
  const cy = 1177
  const r = 205
  const anel = (k: number) => pontosDoPentagono(null, cx, cy, r, k).map((p) => p.join(',')).join(' ')
  const area = pontosDoPentagono(carta.grafico, cx, cy, r)
  const pontas = pontosDoPentagono(null, cx, cy, r, 1)
  return (
    <>
      {/* campos da esquerda e seus rótulos */}
      {campo(55, 230, 538, 290)}
      {campo(55, 351, 538, 412)}
      {campo(55, 477, 538, 598)}
      {abaDoRotulo(55, 192, 207, t)}
      {abaDoRotulo(55, 312, 256, t)}
      {abaDoRotulo(55, 436, 152, t)}

      {/* foto e cantoneiras vermelhas */}
      <rect x="580" y="190" width="422" height="425" rx="20" fill={t.claro} stroke={t.linha} strokeWidth="3" />
      <path
        d="M570 226 V192 L584 178 H622 M958 178 H996 L1010 192 V226 M570 580 V614 L584 628 H622 M958 628 H996 L1010 614 V580"
        fill="none"
        stroke={VERMELHO}
        strokeWidth="4"
        strokeLinejoin="miter"
      />

      {/* relações */}
      {RELACOES_X.map((x) => (
        <g key={x}>
          <rect x={x} y="637" width="146" height="160" rx="14" fill={t.claro} stroke={t.linha} strokeWidth="2.5" />
          <path d={`M${x + 7} 832 H${x + 139}`} stroke={t.linha} strokeWidth="2.5" />
        </g>
      ))}

      {/* nome e patente */}
      {campo(572, 675, 1008, 730)}
      {campo(572, 780, 1008, 835)}
      {abaDoRotulo(572, 641, 118, t)}
      {abaDoRotulo(572, 745, 158, t)}

      {/* divisória: pontas vermelhas e fio, com o símbolo no meio */}
      <path d="M47 880 H114 L110 886 H47 Z M946 880 H1013 V886 H950 Z" fill={VERMELHO} />
      <path d="M118 883 H482 M578 883 H942" stroke={t.linha} strokeWidth="2.5" />

      {/* pentágono */}
      <polygon points={anel(1)} fill={t.pentagono} stroke={t.linha} strokeWidth="4.5" strokeLinejoin="miter" />
      {[0.8, 0.6, 0.4, 0.2].map((k) => (
        <polygon key={k} points={anel(k)} fill="none" stroke={t.linha} strokeWidth="1.6" />
      ))}
      {pontas.map(([x, y], i) => (
        <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={t.linha} strokeWidth="1.6" />
      ))}
      <polygon points={area.map((p) => p.join(',')).join(' ')} fill={VERMELHO} fillOpacity="0.34" stroke={VERMELHO} strokeWidth="4" strokeLinejoin="round" />
      {area.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6.5" fill={VERMELHO} stroke={PAPEL} strokeWidth="2" />
      ))}

      {/* placas dos eixos, com as setas vermelhas */}
      {EIXOS.map((e) => {
        const [x, y] = POSICAO_DO_EIXO[e]
        const w = 96
        const h = 21
        const c = 11
        return (
          <g key={e}>
            <path
              d={`M${x - w + c} ${y - h} H${x + w - c} L${x + w} ${y} L${x + w - c} ${y + h} H${x - w + c} L${x - w} ${y} Z`}
              fill={PAPEL}
              stroke={t.linha}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d={`M${x - w - 5} ${y - h + 1} L${x - w - 15} ${y} L${x - w - 5} ${y + h - 1} M${x + w + 5} ${y - h + 1} L${x + w + 15} ${y} L${x + w + 5} ${y + h - 1}`}
              fill="none"
              stroke={VERMELHO}
              strokeWidth="6"
              strokeLinejoin="miter"
            />
          </g>
        )
      })}
    </>
  )
}

const POSICAO_DO_EIXO: Record<(typeof EIXOS)[number], [number, number]> = {
  taijutsu: [530, 937],
  ninjutsu: [834, 1084],
  ferramentas: [770, 1348],
  resistencia: [290, 1348],
  genjutsu: [232, 1084],
}

/** Nome do eixo (a nota fica no desenho do pentágono e na dica). */
function NomeDoEixo({ eixo, nota, cor }: { eixo: (typeof EIXOS)[number]; nota: number; cor: string }) {
  const [x, y] = POSICAO_DO_EIXO[eixo]
  return (
    <div
      style={{ ...caixa(x - 92, y - 20, x + 92, y + 20), fontSize: '2.55cqw', color: cor }}
      className="flex items-center justify-center font-extrabold"
      title={`${NOME_DO_EIXO[eixo]}: ${nota.toLocaleString('pt-BR')} de 5`}
      data-eixo={eixo}
      data-nota={nota}
    >
      {NOME_DO_EIXO[eixo]}
    </div>
  )
}

/** As partes do cabeçalho que mudam: símbolo da vila, kanji do país e nome da vila. */
function Cabecalho({ carta, t }: { carta: CartaBingo; t: Tons }) {
  const pais = paisDoBingo(carta.pais)
  const vila = vilaDoBingo(carta.vila)
  return (
    <>
      {/* símbolo da vila, entre dois traços */}
      <div style={caixa(62, 52, 310, 142)} className="flex items-center" title={vila?.nome ?? 'Vila não identificada'} data-simbolo-vila={vila?.id ?? ''}>
        <span className="h-[0.28cqw] flex-1 rounded-full" style={{ background: t.linha }} />
        {vila?.simbolo ? (
          <SimboloDaVila vila={vila} cor={t.linha} style={{ height: '100%', aspectRatio: '1', margin: '0 0.6cqw' }} />
        ) : (
          <span className="mx-[2cqw] flex aspect-square h-[62%] items-center justify-center" style={{ border: `0.32cqw solid ${t.linha}`, transform: 'rotate(45deg)' }}>
            <span className="aspect-square h-[34%]" style={{ background: vila ? t.linha : 'transparent', border: `0.25cqw solid ${t.linha}` }} />
          </span>
        )}
        <span className="h-[0.28cqw] flex-1 rounded-full" style={{ background: t.linha }} />
      </div>

      {/* bola do país */}
      <div
        style={{
          ...caixa(444, 9, 616, 181),
          borderRadius: '50%',
          background: pais ? VERMELHO : '#b8b19e',
          border: `0.55cqw solid ${PAPEL}`,
          boxShadow: `0 0 0 0.22cqw ${t.linha}, inset 0 0 0 0.22cqw ${t.linha}`,
        }}
        className="flex items-center justify-center"
        data-pais={pais?.id ?? ''}
        title={pais?.nome ?? 'País não identificado'}
      >
        <span style={{ fontSize: '10.6cqw', lineHeight: 1, color: PAPEL, fontFamily: FONTE_KANJI, fontWeight: 700, marginTop: '-0.4cqw' }}>{pais?.kanji ?? '?'}</span>
      </div>

      {/* VILA */}
      <div style={{ ...caixa(756, 74, 836, 122), fontSize: '2.45cqw', color: PAPEL, letterSpacing: '0.03em' }} className="flex items-center pl-[1.2cqw] font-extrabold uppercase">
        Vila
      </div>
      <div style={{ ...caixa(834, 72, 1012, 123), fontSize: '2.45cqw', color: TINTA }} className="flex min-w-0 items-center truncate pl-[1.6cqw] font-bold" data-nome-vila>
        {vila ? nomeCurtoDaVila(vila.nome) : ''}
      </div>
    </>
  )
}

export function corDaCarta(carta: Pick<CartaBingo, 'pais'>): string {
  return paisDoBingo(carta.pais)?.cor ?? COR_NEUTRA
}

/** Identificador seguro para usar em `url(#...)` do SVG. */
function useIdDoSvg(): string {
  return useId().replace(/[^a-zA-Z0-9_-]/g, '')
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
  const t = tons(corDaCarta(carta))
  const id = useIdDoSvg()
  const vila = vilaDoBingo(carta.vila)
  const relacoes = [0, 1, 2].map((i) => carta.relacoes[i])
  return (
    <>
      <svg viewBox={`0 0 ${L} ${A}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <Moldura t={t} id={id} />
        <FormasDaFrente t={t} carta={carta} />
      </svg>
      <Cabecalho carta={carta} t={t} />

      <TextoDoRotulo x={55} y={192}>
        Elementos
      </TextoDoRotulo>
      <Conteudo x1={55} y1={230} x2={538} y2={290} className="flex items-center" dataAttr="data-campo-elementos">
        <span className="truncate">{carta.elementos.length ? carta.elementos.join(' · ') : '—'}</span>
      </Conteudo>

      <TextoDoRotulo x={55} y={312}>
        Especialidade
      </TextoDoRotulo>
      <Conteudo x1={55} y1={351} x2={538} y2={412} className="flex items-center" dataAttr="data-campo-especialidade">
        <span className="truncate">{carta.especialidade ?? '—'}</span>
      </Conteudo>

      <TextoDoRotulo x={55} y={436}>
        Notas
      </TextoDoRotulo>
      <Conteudo x1={55} y1={477} x2={538} y2={598} className="overflow-y-auto whitespace-pre-line leading-snug" style={{ fontSize: '2.15cqw', paddingTop: '0.9cqw' }} dataAttr="data-campo-notas">
        {carta.notas ?? ''}
      </Conteudo>

      {/* foto */}
      <div style={{ ...caixa(582, 192, 1000, 613), borderRadius: '1.75cqw' }} className="overflow-hidden">
        <Retrato url={carta.retrato} alt={carta.nome} />
      </div>

      {/* relações */}
      {relacoes.map((r, i) => {
        const x = RELACOES_X[i]
        const abre = Boolean(r && onRelacao && temCarta?.(r.alvo))
        const conhecido = Boolean(r && temCarta?.(r.alvo))
        return (
          <div key={i}>
            <button
              type="button"
              disabled={!abre}
              onClick={() => r && onRelacao?.(r.alvo)}
              style={{ ...caixa(x + 1.5, 638.5, x + 144.5, 795.5), borderRadius: '1.2cqw' }}
              className={`overflow-hidden ${abre ? 'cursor-pointer hover:brightness-110' : 'cursor-default'}`}
              title={r ? (abre ? `Abrir a carta de ${r.nome}` : `${r.nome} — você não tem a carta`) : undefined}
              data-relacao={r?.alvo ?? ''}
            >
              {r && (conhecido ? <Retrato url={r.retrato} alt={r.nome} /> : <Retrato alt="" />)}
              {r && !conhecido && (
                <span className="absolute inset-0 flex items-center justify-center font-black" style={{ fontSize: '5cqw', color: `${TINTA}88` }}>
                  ?
                </span>
              )}
            </button>
            <div style={{ ...caixa(x - 4, 800, x + 150, 830), fontSize: '1.8cqw', lineHeight: 1.15, color: TINTA }} className="truncate text-center font-extrabold">
              {r?.nome}
            </div>
            <div style={{ ...caixa(x - 4, 836, x + 150, 864), fontSize: '1.65cqw', color: `${TINTA}bb` }} className="truncate text-center font-semibold italic">
              {r?.tipo}
            </div>
          </div>
        )
      })}

      <TextoDoRotulo x={572} y={641}>
        Nome
      </TextoDoRotulo>
      <Conteudo x1={572} y1={675} x2={1008} y2={730} className="flex items-center font-extrabold" dataAttr="data-campo-nome">
        <span className="truncate">{carta.nome}</span>
      </Conteudo>
      <TextoDoRotulo x={572} y={745}>
        Patente
      </TextoDoRotulo>
      <Conteudo x1={572} y1={780} x2={1008} y2={835} className="flex items-center" dataAttr="data-campo-patente">
        <span className="truncate">{carta.patente ?? '—'}</span>
      </Conteudo>

      {/* símbolo no meio da divisória: o da vila, em vermelho; sem vila, o redemoinho */}
      {vila?.simbolo ? (
        <SimboloDaVila vila={vila} cor={VERMELHO} style={caixa(504, 857, 556, 909)} />
      ) : (
        <svg viewBox="0 0 52 52" style={caixa(504, 857, 556, 909)} aria-hidden>
          <path d={espiral(26, 28, 15, Math.PI * 1.1, 1.6)} fill="none" stroke={VERMELHO} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M36 16 L46 8" stroke={VERMELHO} strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      )}

      {EIXOS.map((e) => (
        <NomeDoEixo key={e} eixo={e} nota={carta.grafico[e]} cor={t.linha} />
      ))}
    </>
  )
}

/** Verso: a leitura de combate, em frases (sem números). */
export function VersoDaCarta({ carta }: { carta: CartaBingo }) {
  const t = tons(corDaCarta(carta))
  const id = useIdDoSvg()
  const linhas = carta.verso ?? []
  return (
    <>
      <svg viewBox={`0 0 ${L} ${A}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <Moldura t={t} id={id} />
        <rect x="55" y="250" width="950" height="1110" rx="16" fill={PAPEL} fillOpacity="0.82" stroke={t.linha} strokeWidth="2.5" />
        {abaDoRotulo(55, 212, 330, t)}
      </svg>
      <Cabecalho carta={carta} t={t} />
      <TextoDoRotulo x={55} y={212}>
        Leitura de combate
      </TextoDoRotulo>
      <div style={{ ...caixa(410, 205, 1005, 250), fontSize: '3.4cqw', color: TINTA }} className="flex items-center justify-end truncate pr-[1cqw] font-black">
        {carta.nome}
      </div>
      <div style={caixa(85, 270, 975, 1340)} className="flex flex-col justify-center gap-[2.2cqw]" data-verso>
        {linhas.map((l) => (
          <div key={l.chave} className="flex items-center gap-[2cqw] border-b pb-[1.1cqw]" style={{ borderColor: `${t.linha}40` }} data-linha-verso={l.chave}>
            <span className="w-[21%] shrink-0 font-black uppercase" style={{ color: t.linha, fontSize: '2.5cqw', letterSpacing: '0.03em' }}>
              {l.rotulo}
            </span>
            <span className="flex shrink-0 gap-[0.9cqw]" aria-label={`${l.nivel} de 5`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  className="inline-block aspect-square w-[2.3cqw] rotate-45"
                  style={{ background: i <= l.nivel ? VERMELHO : 'transparent', border: `0.25cqw solid ${i <= l.nivel ? VERMELHO : `${t.linha}77`}` }}
                />
              ))}
            </span>
            <span className="min-w-0 flex-1 font-bold" style={{ fontSize: '2.9cqw', color: TINTA }}>
              {l.texto}
            </span>
          </div>
        ))}
        {carta.elementos.length > 0 && (
          <div className="flex items-center gap-[2cqw] pt-[0.6cqw]">
            <span className="w-[21%] shrink-0 font-black uppercase" style={{ color: t.linha, fontSize: '2.5cqw', letterSpacing: '0.03em' }}>
              Natureza
            </span>
            <span className="font-bold" style={{ fontSize: '2.9cqw', color: TINTA }}>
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
      style={{ aspectRatio: `${L} / ${A}`, containerType: 'inline-size', fontFamily: FONTE }}
      data-carta-bingo={carta.alvo}
      data-lado={verso ? 'verso' : 'frente'}
    >
      {verso ? <VersoDaCarta carta={carta} /> : <FrenteDaCarta carta={carta} onRelacao={onRelacao} temCarta={temCarta} />}
    </div>
  )
}

/**
 * Costas da carta simples: o fundo da carta (arte da mesa) com o aviso de que
 * a leitura de combate ainda está selada. Um toque volta para a frente.
 */
function CostasSeladas({ carta, onVoltar }: { carta: CartaBingo; onVoltar: () => void }) {
  return (
    <button
      type="button"
      onClick={onVoltar}
      className="absolute inset-0 block h-full w-full cursor-pointer text-left"
      style={{ background: `url("/bingo/costas.webp") center / 100% 100% no-repeat` }}
      aria-label="Voltar para a frente da carta"
      data-costas-seladas
    >
      <span
        style={{ ...caixa(140, 1052, 920, 1276), background: `${PAPEL}f2`, border: `0.3cqw solid #18432f`, borderRadius: '1.6cqw', padding: '1.2cqw 2.6cqw', boxShadow: '0 0.6cqw 1.6cqw #0004' }}
        className="flex flex-col items-center justify-center gap-[0.7cqw] text-center"
      >
        <span className="font-black uppercase" style={{ fontSize: '2.7cqw', letterSpacing: '0.06em', color: '#18432f' }}>
          Leitura de combate selada
        </span>
        <span className="font-bold leading-snug" style={{ fontSize: '2.3cqw', color: TINTA }}>
          Seu Bingo Book ainda não sabe como <span style={{ color: VERMELHO }}>{carta.nome}</span> luta. Observe, investigue ou arranque a verdade num
          teste bem-sucedido para romper o selo.
        </span>
        <span className="font-semibold italic" style={{ fontSize: '1.9cqw', color: `${TINTA}99` }}>
          toque para voltar à frente
        </span>
      </span>
    </button>
  )
}

/** Paridade do giro: 0°, 360°… é a frente; 180°, −180°, 540°… é o verso. */
function giroMostraVerso(giro: number): boolean {
  return Math.abs(Math.round(giro / 180)) % 2 === 1
}

/** Quanto precisa arrastar (em graus de giro) para a carta virar de vez. */
const GIRO_PARA_VIRAR = 65

/**
 * A carta que vira de verdade: as duas faces num cartão 3D. Vira pelo botão
 * (o pai troca `verso`) ou arrastando para o lado — a carta acompanha o dedo
 * e, solta depois da metade do caminho (ou num puxão rápido), completa a
 * volta no sentido do arrasto. Sem verso (carta simples), atrás vem as
 * costas da carta com o aviso de que a leitura de combate está selada — um
 * toque nelas devolve a carta para a frente.
 */
export function CartaQueVira({
  carta,
  verso,
  podeVirar,
  onVerso,
  onRelacao,
  temCarta,
  className = '',
}: {
  carta: CartaBingo
  verso: boolean
  /** A carta tem verso de verdade (leitura de combate)? Sem ele, atrás vem o selo. */
  podeVirar: boolean
  onVerso: (verso: boolean) => void
  onRelacao?: (alvo: string) => void
  temCarta?: (alvo: string) => boolean
  className?: string
}) {
  const [giro, setGiro] = useState(verso ? 180 : 0)
  const [puxao, setPuxao] = useState<number | null>(null)
  const caixaRef = useRef<HTMLDivElement>(null)
  const arrasto = useRef<{ id: number; x0: number; y0: number; t0: number; ativo: boolean } | null>(null)
  const engolirClique = useRef(false)
  const ultimoSentido = useRef(1)
  const mostraVerso = giroMostraVerso(giro)

  // Botão do pai (ou carta trocada): gira até o lado pedido.
  useEffect(() => {
    if (verso !== giroMostraVerso(giro)) setGiro((g) => g + 180 * ultimoSentido.current)
  }, [verso, giro])

  const reduzMovimento = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const soltar = (e: React.PointerEvent) => {
    const a = arrasto.current
    arrasto.current = null
    if (!a || a.id !== e.pointerId || !a.ativo) return
    const graus = puxao ?? 0
    const velocidade = (e.clientX - a.x0) / Math.max(1, performance.now() - a.t0) // px/ms
    setPuxao(null)
    if (Math.abs(graus) > GIRO_PARA_VIRAR || (Math.abs(velocidade) > 0.6 && Math.abs(graus) > 12)) virar(Math.sign(graus))
  }

  const virar = (sentido: number) => {
    ultimoSentido.current = sentido || 1
    const novo = giro + 180 * ultimoSentido.current
    setGiro(novo)
    onVerso(giroMostraVerso(novo))
  }

  const angulo = giro + (puxao ?? 0)
  const face: CSSProperties = {
    position: 'absolute',
    inset: 0,
    containerType: 'inline-size',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  }
  return (
    <div
      ref={caixaRef}
      className={`relative w-full select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ perspective: '1600px', touchAction: 'pan-y', fontFamily: FONTE }}
      data-carta-bingo={carta.alvo}
      data-lado={mostraVerso ? 'verso' : 'frente'}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        engolirClique.current = false
        arrasto.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), ativo: false }
      }}
      onPointerMove={(e) => {
        const a = arrasto.current
        if (!a || a.id !== e.pointerId) return
        const dx = e.clientX - a.x0
        const dy = e.clientY - a.y0
        if (!a.ativo) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
            arrasto.current = null // é rolagem da página
            return
          }
          if (Math.abs(dx) < 8) return
          a.ativo = true
          engolirClique.current = true
          caixaRef.current?.setPointerCapture(e.pointerId)
        }
        const largura = caixaRef.current?.offsetWidth || 400
        const graus = (dx / largura) * 180
        setPuxao(Math.max(-180, Math.min(180, graus)))
      }}
      onPointerUp={soltar}
      onPointerCancel={() => {
        arrasto.current = null
        setPuxao(null)
      }}
      onClickCapture={(e) => {
        // Um arrasto não pode virar clique numa relação.
        if (engolirClique.current) {
          engolirClique.current = false
          e.preventDefault()
          e.stopPropagation()
        }
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      <div
        className="relative w-full"
        style={{
          aspectRatio: `${L} / ${A}`,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${angulo}deg)`,
          transition: puxao !== null || reduzMovimento ? 'none' : 'transform 0.7s cubic-bezier(0.2, 0.75, 0.25, 1)',
          willChange: 'transform',
        }}
      >
        <div style={face} inert={mostraVerso} aria-hidden={mostraVerso}>
          <FrenteDaCarta carta={carta} onRelacao={onRelacao} temCarta={temCarta} />
        </div>
        <div style={{ ...face, transform: 'rotateY(180deg)' }} inert={!mostraVerso} aria-hidden={!mostraVerso}>
          {podeVirar ? <VersoDaCarta carta={carta} /> : <CostasSeladas carta={carta} onVoltar={() => virar(ultimoSentido.current)} />}
        </div>
      </div>
    </div>
  )
}
