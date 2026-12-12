import { useEffect, useRef, useState } from 'react'
import { Button, Input } from './ui'
import { Icone } from './Icone'
import { fecharImagemNaTela, listenImagemNaTela, mostrarImagemNaTela } from '../lib/store'
import { lerTransferencia, linkDeImagem, reduzirImagem, type ImagemRecebida } from '../lib/telao'
import type { ImagemNaTela } from '../types'

/**
 * "Imagem na tela": o mestre arrasta ou cola uma imagem e todos veem na tela
 * de jogo. Não fica guardada — fechou, apagou.
 */

export function useImagemNaTela(tableId: string) {
  const [imagem, setImagem] = useState<ImagemNaTela | null>(null)
  useEffect(() => listenImagemNaTela(tableId, setImagem), [tableId])
  return imagem
}

/** Envio do mestre: reduz o arquivo (ou usa o link) e põe no ar. */
export function useEnvioDeImagem(tableId: string) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [legenda, setLegenda] = useState('')
  const legendaRef = useRef('')
  legendaRef.current = legenda

  async function enviar(r: ImagemRecebida) {
    setErro('')
    setEnviando(true)
    try {
      const src = r.arquivo ? await reduzirImagem(r.arquivo) : r.link
      if (!src) throw new Error('Isso não parece uma imagem.')
      await mostrarImagemNaTela(tableId, { src, legenda: legendaRef.current.trim() || undefined })
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não consegui mostrar a imagem.')
    } finally {
      setEnviando(false)
    }
  }

  return { enviar, enviando, erro, setErro, legenda, setLegenda }
}

function digitando(alvo: EventTarget | null) {
  const el = alvo as HTMLElement | null
  return Boolean(el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable))
}

/**
 * Colar (Ctrl+V) e arrastar em qualquer lugar da tela de jogo, só para o
 * mestre. Arquivo de imagem é sempre aceito; um link colado como texto só
 * quando `aceitarTexto` (o painel aberto) e fora de um campo de texto, para
 * não roubar o colar de quem está escrevendo.
 */
export function useColarEArrastar(ativo: boolean, aceitarTexto: boolean, onReceber: (r: ImagemRecebida) => void) {
  const [arrastando, setArrastando] = useState(false)
  const receber = useRef(onReceber)
  receber.current = onReceber

  useEffect(() => {
    if (!ativo) return
    let fundo = 0
    const temImagem = (e: DragEvent) => {
      const tipos = Array.from(e.dataTransfer?.types ?? [])
      return tipos.includes('Files') || tipos.includes('text/uri-list') || tipos.includes('text/html')
    }
    const colar = (e: ClipboardEvent) => {
      const r = lerTransferencia(e.clipboardData, aceitarTexto && !digitando(e.target))
      if (!r) return
      if (r.link && !r.arquivo && digitando(e.target)) return
      e.preventDefault()
      receber.current(r)
    }
    const entrar = (e: DragEvent) => {
      if (!temImagem(e)) return
      fundo++
      setArrastando(true)
    }
    const sair = () => {
      fundo = Math.max(0, fundo - 1)
      if (!fundo) setArrastando(false)
    }
    const sobre = (e: DragEvent) => {
      if (!temImagem(e)) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
    }
    const soltar = (e: DragEvent) => {
      fundo = 0
      setArrastando(false)
      if (digitando(e.target)) return
      const r = lerTransferencia(e.dataTransfer)
      if (!r) return
      e.preventDefault()
      receber.current(r)
    }
    window.addEventListener('paste', colar)
    window.addEventListener('dragenter', entrar)
    window.addEventListener('dragleave', sair)
    window.addEventListener('dragover', sobre)
    window.addEventListener('drop', soltar)
    return () => {
      window.removeEventListener('paste', colar)
      window.removeEventListener('dragenter', entrar)
      window.removeEventListener('dragleave', sair)
      window.removeEventListener('dragover', sobre)
      window.removeEventListener('drop', soltar)
      setArrastando(false)
    }
  }, [ativo, aceitarTexto])

  return arrastando
}

/** O aviso enquanto o mestre arrasta algo sobre a tela. */
export function AvisoDeSoltar() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center border-4 border-dashed border-[color:var(--orange)] bg-black/60 text-lg font-semibold text-white"
      data-soltar-imagem
    >
      <span className="flex items-center gap-2 rounded-sm bg-black/80 px-4 py-3">
        <Icone nome="imagem" /> Solte para mostrar a imagem a todos
      </span>
    </div>
  )
}

/** A imagem no ar, para todos. O mestre fecha para todos; o jogador só esconde da própria tela. */
export function ImagemNaTelaOverlay({ tableId, isGM, imagem }: { tableId: string; isGM: boolean; imagem: ImagemNaTela | null }) {
  const [escondida, setEscondida] = useState(false)
  const [quebrada, setQuebrada] = useState(false)
  const src = imagem?.src

  // Imagem nova sempre aparece, mesmo para quem escondeu a anterior.
  useEffect(() => {
    setEscondida(false)
    setQuebrada(false)
  }, [src])

  useEffect(() => {
    if (!src || escondida) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEscondida(true)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [src, escondida])

  if (!imagem || !src) return null

  if (escondida) {
    return (
      <div
        className="fixed left-1/2 top-3 z-[65] flex -translate-x-1/2 items-center gap-2 rounded-sm border border-[color:var(--orange)] bg-black/90 px-3 py-1.5 text-xs text-white shadow-lg"
        data-imagem-escondida
      >
        <span className="inline-flex items-center gap-1.5">
          <Icone nome="imagem" /> {isGM ? 'Imagem na tela dos jogadores' : 'O mestre está mostrando uma imagem'}
        </span>
        <button className="text-[color:var(--orange)] hover:text-white" onClick={() => setEscondida(false)} data-ver-imagem>
          ver
        </button>
        {isGM && (
          <button className="text-red-400 hover:text-red-200" onClick={() => void fecharImagemNaTela(tableId)} data-fechar-imagem>
            fechar para todos
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col items-center justify-center gap-2 bg-black/85 p-3 text-white backdrop-blur-sm"
      role="dialog"
      aria-label="Imagem do mestre"
      onClick={() => setEscondida(true)}
      data-imagem-na-tela
    >
      <div className="flex w-full max-w-5xl shrink-0 items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
        <Button
          variant="ghost"
          className="px-2 py-1 text-xs"
          title={isGM ? 'Some só da sua tela; os jogadores continuam vendo' : 'Some da sua tela; o mestre ainda está mostrando'}
          onClick={() => setEscondida(true)}
          data-esconder-imagem
        >
          {isGM ? 'minimizar' : 'esconder'}
        </Button>
        {isGM && (
          <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => void fecharImagemNaTela(tableId)} data-fechar-imagem>
            fechar para todos
          </Button>
        )}
      </div>
      {quebrada ? (
        <p className="max-w-md text-center text-sm text-red-200">
          A imagem não abriu. {isGM ? 'O link pode estar restrito ou fora do ar — tente colar a própria imagem.' : 'Avise o mestre.'}
        </p>
      ) : (
        <img
          src={src}
          alt={imagem.legenda ?? 'Imagem do mestre'}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setQuebrada(true)}
          onClick={(e) => e.stopPropagation()}
          className="min-h-0 max-w-full flex-1 rounded-sm object-contain shadow-2xl"
          style={{ maxHeight: 'calc(100dvh - 7rem)' }}
          data-imagem-src
        />
      )}
      {imagem.legenda && (
        <p className="max-w-3xl shrink-0 text-center text-sm text-orange-100" onClick={(e) => e.stopPropagation()} data-legenda-imagem>
          {imagem.legenda}
        </p>
      )}
    </div>
  )
}

/** O painel do mestre: área de soltar, colar, link, legenda e o "fechar". */
export function PainelDaImagem({
  tableId,
  imagem,
  envio,
}: {
  tableId: string
  imagem: ImagemNaTela | null
  envio: ReturnType<typeof useEnvioDeImagem>
}) {
  const [link, setLink] = useState('')
  const arquivoRef = useRef<HTMLInputElement>(null)

  function mandarLink() {
    const l = linkDeImagem(link)
    if (!l) {
      envio.setErro('Cole um link de imagem (começando com http).')
      return
    }
    setLink('')
    void envio.enviar({ link: l })
  }

  return (
    <div className="flex flex-col gap-2" data-painel-imagem>
      <div className="flex flex-wrap items-start gap-3">
        <button
          type="button"
          onClick={() => arquivoRef.current?.click()}
          className="flex min-h-24 flex-1 basis-64 flex-col items-center justify-center gap-1 rounded-sm border-2 border-dashed border-[color:var(--line)] bg-black/20 px-3 py-4 text-center text-sm text-orange-100/90 hover:border-[color:var(--orange)]"
          data-area-imagem
        >
          <Icone nome="imagem" tamanho={22} />
          <span>
            <b>Arraste</b> uma imagem para qualquer lugar da tela, <b>cole</b> (Ctrl+V) ou <b>clique</b> para escolher.
          </span>
          <span className="text-xs text-orange-200/60">Aparece na hora para todos. Ao fechar, some — nada fica salvo.</span>
        </button>
        {imagem && (
          <div className="flex shrink-0 flex-col items-center gap-1.5" data-imagem-no-ar>
            <img src={imagem.src} alt="" referrerPolicy="no-referrer" className="h-20 max-w-40 rounded-sm border border-[color:var(--line)] object-contain" />
            <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => void fecharImagemNaTela(tableId)} data-fechar-imagem-painel>
              fechar para todos
            </Button>
          </div>
        )}
      </div>
      <input
        ref={arquivoRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-arquivo-imagem
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void envio.enviar({ arquivo: f })
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && mandarLink()}
          placeholder="ou cole um link de imagem"
          className="min-w-0 flex-1 basis-56 text-sm"
          data-link-imagem
        />
        <Button variant="secondary" className="px-3 py-1 text-xs" onClick={mandarLink} disabled={!link.trim()}>
          mostrar
        </Button>
        <Input
          value={envio.legenda}
          onChange={(e) => envio.setLegenda(e.target.value)}
          onKeyDown={(e) => {
            // Com uma imagem no ar, Enter troca a legenda dela.
            if (e.key === 'Enter' && imagem) void mostrarImagemNaTela(tableId, { src: imagem.src, legenda: envio.legenda.trim() || undefined })
          }}
          title="Vai junto com a próxima imagem. Com uma no ar, Enter troca a legenda dela."
          placeholder="legenda (opcional)"
          className="min-w-0 flex-1 basis-44 text-sm"
          data-legenda-input
        />
      </div>
      {envio.enviando && <p className="text-xs text-orange-200/80">Preparando a imagem…</p>}
      {envio.erro && (
        <p className="text-xs text-red-300" data-erro-imagem>
          {envio.erro}
        </p>
      )}
    </div>
  )
}
