import { useEffect, useState } from 'react'

/**
 * Aviso de "saiu versão nova" para abas abertas há tempo.
 *
 * O app é atualizado com a mesa em andamento, e uma aba aberta desde antes
 * continua rodando o código antigo — inclusive regras que já mudaram (foi
 * assim que um NPC de encontro caído ainda sumiu sozinho: uma aba velha do
 * mestre fazia a faxina de antes). A cada minuto a aba confere se o
 * index.html publicado ainda aponta para o mesmo pacote; se mudou, aparece a
 * faixa com "Atualizar". Não recarrega sozinho: ninguém perde o que estava
 * escrevendo no meio da sessão.
 */
export function AvisoDeVersaoNova() {
  const [nova, setNova] = useState(false)

  useEffect(() => {
    if (!import.meta.env.PROD) return
    const meu = pacoteDaPagina(document)
    if (!meu) return
    let parado = false
    async function conferir() {
      try {
        const r = await fetch(`/index.html?v=${Date.now()}`, { cache: 'no-store' })
        if (!r.ok) return
        const html = await r.text()
        const publicado = pacoteDoHtml(html)
        if (!parado && publicado && publicado !== meu) setNova(true)
      } catch {
        // Sem rede: tenta de novo na próxima volta.
      }
    }
    const id = window.setInterval(conferir, 60_000)
    const aoVoltar = () => document.visibilityState === 'visible' && void conferir()
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      parado = true
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [])

  if (!nova) return null
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[100] flex flex-wrap items-center justify-center gap-3 border-t border-[color:var(--orange)] bg-black/95 px-4 py-2 text-sm text-orange-100"
      data-versao-nova
    >
      <span>Saiu uma versão nova do app. Atualize esta aba para não ficar com regras antigas.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-sm bg-[color:var(--orange)] px-3 py-1 font-display text-xs uppercase tracking-wide text-black"
      >
        Atualizar
      </button>
    </div>
  )
}

/** O pacote principal (assets/index-HASH.js) que esta página carregou. */
function pacoteDaPagina(doc: Document): string | undefined {
  const s = doc.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')
  return s ? new URL(s.src, location.href).pathname : undefined
}

/** O pacote principal que o index.html publicado aponta. */
export function pacoteDoHtml(html: string): string | undefined {
  return html.match(/<script[^>]+type="module"[^>]+src="([^"]*\/assets\/[^"]+\.js)"/)?.[1] ?? html.match(/src="([^"]*\/assets\/index-[^"]+\.js)"/)?.[1]
}
