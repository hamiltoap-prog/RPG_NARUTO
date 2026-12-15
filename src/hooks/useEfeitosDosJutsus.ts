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

/**
 * Os efeitos tocando agora no mapa:
 *
 * - jutsu que saiu (lançado e resolvido): o efeito do jutsu embaixo da peça
 *   de quem lançou, na tela de todo mundo;
 * - peça de clone ou invocação que acabou de entrar: fumaça, e a peça só
 *   aparece no meio dela (`surgindo`).
 *
 * O que já existia ao abrir a tela não toca — a primeira leitura só marca
 * o que já foi visto (sem depender do relógio de cada aparelho).
 */
export function useEfeitosDosJutsus(tableId: string, tokens: readonly SceneToken[] | null) {
  const [tocando, setTocando] = useState<EfeitoTocando[]>([])
  const [surgindo, setSurgindo] = useState<ReadonlySet<string>>(new Set())
  const timers = useRef<number[]>([])

  useEffect(() => {
    // Pré-carrega as tiras depois que o mapa abriu, para o primeiro efeito
    // não piscar vazio enquanto a imagem chega.
    const pre = window.setTimeout(() => {
      for (const e of EFEITOS) new Image().src = urlDoEfeito(e)
    }, 2000)
    const lista = timers.current
    return () => {
      window.clearTimeout(pre)
      lista.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  function tocar(fx: EfeitoTocando, surge?: string) {
    if (semMovimento) return
    setTocando((l) => [...l.filter((x) => x.id !== fx.id), fx])
    if (surge) setSurgindo((s) => new Set(s).add(surge))
    timers.current.push(
      window.setTimeout(() => {
        setTocando((l) => l.filter((x) => x.id !== fx.id))
        if (surge)
          setSurgindo((s) => {
            const n = new Set(s)
            n.delete(surge)
            return n
          })
      }, DURACAO_DO_EFEITO_MS + 150),
    )
  }
  const tocarRef = useRef(tocar)
  tocarRef.current = tocar

  // Jutsus que saem
  useEffect(() => {
    let primeira = true
    const vistos = new Set<string>()
    return listenJutsusQueSairam(tableId, (casts) => {
      for (const c of casts) {
        if (vistos.has(c.id)) continue
        vistos.add(c.id)
        if (primeira || c.status !== 'resolved') continue
        const efeito = efeitoDoJutsu(findCatalogEntry(c.jutsuName))
        if (efeito) tocarRef.current({ id: `jutsu:${c.id}`, efeito, ref: `${c.casterKind ?? 'character'}:${c.casterId}` })
      }
      primeira = false
    })
  }, [tableId])

  // Efeitos avulsos (item usado)
  useEffect(() => {
    let primeira = true
    const vistos = new Set<string>()
    return listenEfeitosNoMapa(tableId, (lista) => {
      for (const e of lista) {
        if (vistos.has(e.id)) continue
        vistos.add(e.id)
        if (primeira || !(EFEITOS as readonly string[]).includes(e.efeito)) continue
        tocarRef.current({ id: `item:${e.id}`, efeito: e.efeito as EfeitoDeJutsu, ref: e.ref })
      }
      primeira = false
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
      tocarRef.current({ id: `peca:${t.id}`, efeito: 'fumaca', tokenId: t.id }, t.id)
    }
  }, [tokens])

  return { tocando, surgindo }
}
