import { useRef, useState } from 'react'
import { Button, Input } from './ui'
import { LIMITE_MB, LIMITE_SEGUNDOS, enviarVideoDoRetrato, pareceLinkDeVideo, problemaDoVideo } from '../lib/videoDoRetrato'
import { auth } from '../firebase'

/**
 * Pôr (ou tirar) o vídeo do retrato: enviar um arquivo do aparelho ou colar
 * o link de um .mp4/.webm. Quem grava na ficha é quem chama (`onEscolher`):
 * na ficha do jogador vira pedido ao mestre, como a troca de foto.
 */
export function VideoDoRetrato({
  tableId,
  atual,
  onEscolher,
  onFechar,
}: {
  tableId: string
  atual?: string
  onEscolher: (url: string) => Promise<void> | void
  onFechar?: () => void
}) {
  const [progresso, setProgresso] = useState<number | null>(null)
  const [erro, setErro] = useState('')
  const [link, setLink] = useState('')
  const arquivoRef = useRef<HTMLInputElement>(null)

  async function enviar(arquivo: File) {
    setErro('')
    const problema = await problemaDoVideo(arquivo)
    if (problema) {
      setErro(problema)
      return
    }
    const uid = auth?.currentUser?.uid
    if (!uid) {
      setErro('Sem login neste aparelho. Recarregue a página.')
      return
    }
    try {
      setProgresso(0)
      const url = await enviarVideoDoRetrato({ tableId, uid, arquivo, onProgresso: setProgresso })
      await onEscolher(url)
      onFechar?.()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não deu para enviar o vídeo.')
    } finally {
      setProgresso(null)
      if (arquivoRef.current) arquivoRef.current.value = ''
    }
  }

  return (
    <div className="flex w-56 flex-col gap-1.5 rounded-md border border-orange-900/40 bg-black/30 p-2 text-xs" data-video-do-retrato>
      <p className="text-orange-300/80">
        Vídeo curto em loop no lugar da foto (até {LIMITE_SEGUNDOS} s e {LIMITE_MB} MB, sem som). A foto continua como capa e
        na peça do mapa.
      </p>
      <input
        ref={arquivoRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) void enviar(f)
        }}
        data-arquivo-video
      />
      <Button disabled={progresso !== null} onClick={() => arquivoRef.current?.click()}>
        {progresso !== null ? `Enviando… ${Math.round(progresso * 100)}%` : 'Escolher vídeo do aparelho'}
      </Button>
      <div className="flex gap-1">
        <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="ou cole o link .mp4/.webm" className="min-w-0 flex-1 text-xs" />
        <Button
          variant="secondary"
          disabled={!pareceLinkDeVideo(link)}
          onClick={async () => {
            await onEscolher(link.trim())
            onFechar?.()
          }}
        >
          ok
        </Button>
      </div>
      {erro && (
        <p className="text-red-300" data-erro-video>
          {erro}
        </p>
      )}
      <div className="flex gap-1">
        {atual && (
          <Button
            variant="danger"
            className="flex-1"
            onClick={async () => {
              await onEscolher('')
              onFechar?.()
            }}
          >
            tirar vídeo
          </Button>
        )}
        {onFechar && (
          <Button variant="ghost" className="flex-1" onClick={onFechar}>
            fechar
          </Button>
        )}
      </div>
    </div>
  )
}
