import { useEffect, useMemo, useState } from 'react'
import { Button } from '../ui'
import { Icone } from '../Icone'
import { CartaQueVira, corDaCarta } from './CartaDoBingo'
import { listenMinhasCartas } from '../../lib/store'
import { normalizeImageUrl } from '../../lib/imageUrl'
import { ehEstrategista, type CartaNoBingoBook } from '../../lib/bingo'
import type { Character } from '../../types'

/** Pede ao Bingo Book aberto na tela que mostre a carta deste alvo. */
export const EVENTO_ABRIR_CARTA = 'mesa:abrir-carta'
export function abrirCartaNoBingoBook(alvo: string) {
  window.dispatchEvent(new CustomEvent(EVENTO_ABRIR_CARTA, { detail: { alvo } }))
}

function lerVisto(chave: string): number {
  try {
    return Number(localStorage.getItem(chave) ?? 0) || 0
  } catch {
    return 0
  }
}
function gravarVisto(chave: string, quando: number) {
  try {
    localStorage.setItem(chave, String(quando))
  } catch {
    /* sem armazenamento: só não guarda o "visto" */
  }
}

/**
 * O botão flutuante e o catálogo do jogador. Aparece para quem tem ao menos
 * uma carta — e sempre para o Mestre Estrategista, que já começa com o Bingo
 * Book liberado.
 */
export function BingoBook({
  tableId,
  uid,
  personagem,
  className = 'bottom-3 right-3',
}: {
  tableId: string
  uid: string | null | undefined
  personagem: Character | undefined
  /** Onde o botão fica (cada tela tem outros botões flutuantes). */
  className?: string
}) {
  const [todas, setTodas] = useState<CartaNoBingoBook[]>([])
  const [aberto, setAberto] = useState(false)
  const [alvo, setAlvo] = useState<string | null>(null)
  const [verso, setVerso] = useState(false)
  const chaveVisto = `bingo-visto:${tableId}:${personagem?.id ?? uid ?? ''}`
  const [visto, setVisto] = useState(() => lerVisto(chaveVisto))

  useEffect(() => {
    if (!uid) return
    return listenMinhasCartas(tableId, uid, setTodas)
  }, [tableId, uid])

  const cartas = useMemo(
    () =>
      todas
        .filter((c) => !personagem || c.characterId === personagem.id)
        .sort((a, b) => a.carta.nome.localeCompare(b.carta.nome, 'pt-BR')),
    [todas, personagem],
  )
  const novas = cartas.filter((c) => c.atualizadaEm > visto).length
  const atual = cartas.find((c) => c.alvo === alvo)

  useEffect(() => {
    const abrir = (e: Event) => {
      const a = (e as CustomEvent<{ alvo?: string }>).detail?.alvo
      setAberto(true)
      setVerso(false)
      setAlvo(a ?? null)
    }
    window.addEventListener(EVENTO_ABRIR_CARTA, abrir)
    return () => window.removeEventListener(EVENTO_ABRIR_CARTA, abrir)
  }, [])

  // Abriu o catálogo: tudo o que estava lá passa a ser "visto".
  useEffect(() => {
    if (!aberto || cartas.length === 0) return
    const ultima = Math.max(...cartas.map((c) => c.atualizadaEm))
    if (ultima > visto) {
      gravarVisto(chaveVisto, ultima)
      setVisto(ultima)
    }
  }, [aberto, cartas, visto, chaveVisto])

  useEffect(() => {
    if (!aberto) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (alvo) setAlvo(null)
      else setAberto(false)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [aberto, alvo])

  if (!uid || (cartas.length === 0 && !ehEstrategista(personagem))) return null

  const temCarta = (a: string) => cartas.some((c) => c.alvo === a)

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setAberto(true)
          setAlvo(null)
        }}
        className={`plaque fixed z-40 flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold text-orange-100 shadow-lg hover:text-white ${className}`}
        title="Bingo Book"
        data-botao-bingo
      >
        <Icone nome="livro" /> Bingo Book
        {novas > 0 && (
          <span className="rounded-full bg-[color:var(--orange)] px-1.5 text-[10px] text-black" data-cartas-novas>
            {novas}
          </span>
        )}
      </button>

      {aberto && (
        <div className="fixed inset-0 z-[62] flex flex-col bg-black/85 text-white backdrop-blur-sm" role="dialog" aria-label="Bingo Book" data-bingo-book>
          <div className="flex shrink-0 items-center gap-2 border-b border-[color:var(--line)] px-3 py-2">
            {atual ? (
              <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => setAlvo(null)} data-voltar-catalogo>
                ◀ catálogo
              </Button>
            ) : null}
            <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate font-display text-sm uppercase tracking-wide text-orange-200">
              <Icone nome="livro" /> Bingo Book{personagem ? <span className="hidden sm:inline">&nbsp;de {personagem.name}</span> : null}
            </span>
            {atual?.completa && (
              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => setVerso((v) => !v)} data-virar-carta>
                {verso ? 'ver frente' : 'virar a carta'}
              </Button>
            )}
            <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => setAberto(false)} data-fechar-bingo>
              fechar
            </Button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {atual ? (
              <div className="mx-auto" style={{ width: 'min(100%, calc((100dvh - 5.5rem) * 1060 / 1484))' }}>
                <CartaQueVira
                  key={atual.alvo}
                  carta={atual.carta}
                  verso={verso}
                  podeVirar={atual.completa}
                  onVerso={setVerso}
                  temCarta={temCarta}
                  onRelacao={(a) => {
                    setAlvo(a)
                    setVerso(false)
                  }}
                />
                <p className="mt-2 text-center text-[11px] text-orange-200/60">
                  Informação de {new Date(atual.atualizadaEm).toLocaleDateString('pt-BR')}
                  {atual.completa ? ' · carta completa: arraste para o lado (ou toque em virar) para a leitura de combate' : ' · arraste para o lado para ver o verso'}
                </p>
              </div>
            ) : cartas.length === 0 ? (
              <p className="mx-auto mt-10 max-w-sm text-center text-sm text-orange-100/80" data-bingo-vazio>
                Seu Bingo Book ainda está vazio. Descubra quem são as pessoas que cruzam o seu caminho — cada informação vira uma carta aqui.
              </p>
            ) : (
              <div className="mx-auto grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3" data-catalogo-bingo>
                {cartas.map((c) => {
                  const nova = c.atualizadaEm > visto
                  const url = normalizeImageUrl(c.carta.retrato)
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setAlvo(c.alvo)
                        setVerso(false)
                      }}
                      className="group relative flex flex-col overflow-hidden rounded-md text-left shadow-lg transition hover:-translate-y-0.5"
                      style={{ background: corDaCarta(c.carta), padding: 4 }}
                      data-mini-carta={c.alvo}
                    >
                      <span className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#e3e8d6]">
                        {url ? <img src={url} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : null}
                      </span>
                      <span className="truncate px-1 pt-1 text-xs font-semibold text-white">{c.carta.nome}</span>
                      <span className="truncate px-1 pb-0.5 text-[10px] text-white/75">
                        {c.carta.patente ?? '—'}
                        {c.completa ? ' · completa' : ''}
                      </span>
                      {nova && <span className="absolute right-1.5 top-1.5 rounded-sm bg-[color:var(--orange)] px-1 text-[9px] font-bold text-black">NOVA</span>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
