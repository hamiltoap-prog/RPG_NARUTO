import { useEffect, useRef, useState } from 'react'
import { findCatalogEntry } from '../lib/jutsuCast'
import { DURACAO_DO_EFEITO_MS, EFEITOS, efeitoDoJutsu, urlDoEfeito } from '../lib/efeitosDosJutsus'
import type { EfeitoDeJutsu } from '../lib/efeitosDosJutsus'
import { listenEfeitosNoMapa, listenJutsusQueSairam } from '../lib/store'
import type { SceneToken } from '../types'

export interface EfeitoTocando {
  id: string
  efeito: EfeitoDeJutsu
  /** Embaixo desta peça (a do clone que acabou de surgir)... */
  tokenId?: string
  /** ...ou embaixo da peça de quem lançou ("character:<id>", "npc:<id>", "companion:<id>"). */
  ref?: string
}

const semMovimento = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

/** Peças que chegam logo depois de abrir a tela (as ocultas do mestre) já estavam lá. */
const CHEGADA_DA_TELA_MS = 1500
/** Se a imagem não chegar nesse tempo (rede muito lenta), toca assim mesmo. */
const ESPERA_MAXIMA_DA_IMAGEM_MS = 4000

/**
 * A tira do efeito precisa estar baixada e decodificada ANTES de a animação
 * começar: senão os primeiros quadros passam com a imagem ainda chegando e só
 * se vê o fim — o "pisca e some". As imagens ficam guardadas aqui para o
 * navegador não descartá-las entre um jutsu e outro.
 */
const prontas = new Map<EfeitoDeJutsu, Promise<void>>()
const guardadas: HTMLImageElement[] = []
function imagemPronta(e: EfeitoDeJutsu): Promise<void> {
  let p = prontas.get(e)
  if (!p) {
    const img = new Image()
    img.src = urlDoEfeito(e)
    guardadas.push(img)
    p = (img.decode ? img.decode() : new Promise<void>((ok) => (img.onload = () => ok()))).catch(() => undefined)
    prontas.set(e, p)
  }
  return Promise.race([p, new Promise<void>((ok) => window.setTimeout(ok, ESPERA_MAXIMA_DA_IMAGEM_MS))])
}

export function useEfeitosDosJutsus(tableId: string, tokens: readonly SceneToken[] | null) {
  const [tocando, setTocando] = useState<EfeitoTocando[]>([])
  /** Peça de clone entrando: 'espera' (escondida, a fumaça ainda não começou) → 'surge'. */
  const [surgindo, setSurgindo] = useState<ReadonlyMap<string, 'espera' | 'surge'>>(new Map())
  const timers = useRef<number[]>([])

  useEffect(() => {
    // Já começa a baixar todas as tiras ao abrir o mapa.
    for (const e of EFEITOS) void imagemPronta(e)
    const lista = timers.current
    return () => lista.forEach((t) => window.clearTimeout(t))
  }, [])

  function marcarSurgindo(id: string, estado: 'espera' | 'surge' | null) {
    setSurgindo((s) => {
      const n = new Map(s)
      if (estado) n.set(id, estado)
      else n.delete(id)
      return n
    })
  }

  async function tocar(fx: EfeitoTocando, surge?: string) {
    if (semMovimento) return
    // A peça do clone fica escondida enquanto a fumaça não começa.
    if (surge) marcarSurgindo(surge, 'espera')
    await imagemPronta(fx.efeito)
    setTocando((l) => [...l.filter((x) => x.id !== fx.id), fx])
    if (surge) marcarSurgindo(surge, 'surge')
    timers.current.push(
      window.setTimeout(() => {
        setTocando((l) => l.filter((x) => x.id !== fx.id))
        if (surge) marcarSurgindo(surge, null)
      }, DURACAO_DO_EFEITO_MS + 200),
    )
  }
  const tocarRef = useRef(tocar)
  tocarRef.current = tocar

  // Jutsus que saem
  useEffect(() => {
    let primeira = true
    const vistos = new Set<string>()
    return listenJutsusQueSairam(tableId, (casts, doCache) => {
      for (const c of casts) {
        if (vistos.has(c.id)) continue
        vistos.add(c.id)
        if (primeira || c.status !== 'resolved') continue
        const efeito = efeitoDoJutsu(findCatalogEntry(c.jutsuName))
        if (efeito) void tocarRef.current({ id: `jutsu:${c.id}`, efeito, ref: `${c.casterKind ?? 'character'}:${c.casterId}` })
      }
      if (!doCache) primeira = false
    })
  }, [tableId])

  // Efeitos avulsos (item usado)
  useEffect(() => {
    let primeira = true
    const vistos = new Set<string>()
    return listenEfeitosNoMapa(tableId, (lista, doCache) => {
      for (const e of lista) {
        if (vistos.has(e.id)) continue
        vistos.add(e.id)
        if (primeira || !(EFEITOS as readonly string[]).includes(e.efeito)) continue
        void tocarRef.current({ id: `item:${e.id}`, efeito: e.efeito as EfeitoDeJutsu, ref: e.ref })
      }
      if (!doCache) primeira = false
    })
  }, [tableId])

  // Clones e invocações que entram no mapa
  const conhecidas = useRef<Set<string> | null>(null)
  const abriuEm = useRef(0)
  useEffect(() => {
    if (!tokens) return
    if (!conhecidas.current) {
      conhecidas.current = new Set(tokens.map((t) => t.id))
      abriuEm.current = Date.now()
      return
    }
    const recemAberta = Date.now() - abriuEm.current < CHEGADA_DA_TELA_MS
    for (const t of tokens) {
      if (conhecidas.current.has(t.id)) continue
      conhecidas.current.add(t.id)
      if (recemAberta || t.refType !== 'companion' || !t.temporary) continue
      void tocarRef.current({ id: `peca:${t.id}`, efeito: 'fumaca', tokenId: t.id }, t.id)
    }
  }, [tokens])

  return { tocando, surgindo }
}
