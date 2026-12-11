import { useEffect, useRef, useState } from 'react'
import { Icone } from './Icone'
import { Button } from './ui'
import { TAMANHO_DA_MENSAGEM, apagarMensagem, enviarMensagem, listenChat, type MensagemDoChat } from '../lib/store'

/**
 * Chat da mesa — secundário de propósito.
 *
 * A mesa entra para olhar o mapa, não para conversar por texto: o chat é um
 * botão discreto na barra de cima, com o número de mensagens novas, e abre
 * uma gaveta pequena. Fechado, não ocupa nada da tela.
 *
 * "Novas" é por navegador: a hora da última leitura fica guardada nele.
 */

function chaveLida(tableId: string) {
  return `mesa-ninja:chat-lido:${tableId}`
}
function lerLido(tableId: string): number {
  try {
    return Number(window.localStorage.getItem(chaveLida(tableId))) || 0
  } catch {
    return 0
  }
}
function gravarLido(tableId: string, t: number) {
  try {
    window.localStorage.setItem(chaveLida(tableId), String(t))
  } catch {
    // aba anônima: o contador só não lembra entre recarregamentos
  }
}

const hora = (t: number) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function ChatDaMesa({ tableId, uid, nome, ehMestre }: { tableId: string; uid: string | null; nome: string; ehMestre: boolean }) {
  const [aberto, setAberto] = useState(false)
  const [mensagens, setMensagens] = useState<MensagemDoChat[]>([])
  const [texto, setTexto] = useState('')
  const [lido, setLido] = useState(() => lerLido(tableId))
  const fim = useRef<HTMLDivElement | null>(null)

  useEffect(() => listenChat(tableId, setMensagens), [tableId])

  // Aberto, tudo o que chega já está lido.
  useEffect(() => {
    if (!aberto || mensagens.length === 0) return
    const ultima = mensagens[mensagens.length - 1].em
    if (ultima > lido) {
      setLido(ultima)
      gravarLido(tableId, ultima)
    }
    fim.current?.scrollIntoView({ block: 'end' })
  }, [aberto, mensagens, lido, tableId])

  const novas = mensagens.filter((m) => m.em > lido && m.uid !== uid).length

  async function enviar() {
    const t = texto.trim()
    if (!t || !uid) return
    setTexto('')
    await enviarMensagem(tableId, { uid, nome, texto: t, em: Date.now() })
  }

  return (
    <>
      <button
        onClick={() => setAberto((a) => !a)}
        className={`relative inline-flex items-center rounded-sm border px-2 py-1 text-sm ${aberto ? 'border-[color:var(--orange)] text-white' : 'border-[color:var(--line)] text-orange-300 hover:text-white'}`}
        title="Chat da mesa"
        data-abrir-chat
      >
        <Icone nome="chat" titulo="Chat da mesa" />
        {novas > 0 && (
          <span className="absolute -right-2 -top-2 rounded-full bg-[color:var(--orange)] px-1 text-[9px] font-bold text-black" data-chat-novas>
            {novas}
          </span>
        )}
      </button>
      {aberto && (
        <div className="plaque fixed left-3 top-14 z-50 flex max-h-[55vh] w-80 max-w-[calc(100vw-1.5rem)] flex-col rounded-lg text-xs" data-chat>
          <div className="flex items-center justify-between border-b border-[color:var(--line)] px-3 py-1.5">
            <span className="font-display text-[10px] uppercase tracking-[0.14em] text-orange-400/70"><Icone nome="chat" /> Chat da mesa</span>
            <button className="text-orange-400/60 hover:text-white" onClick={() => setAberto(false)}>
              fechar
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-2" data-chat-mensagens>
            {mensagens.length === 0 && <p className="text-orange-400/50">Nenhuma mensagem ainda.</p>}
            {mensagens.map((m) => {
              const minha = m.uid === uid
              return (
                <div key={m.id} className="group flex flex-col" data-mensagem={m.texto}>
                  <span className="flex items-center gap-1.5 text-[10px] text-orange-400/60">
                    <b className={minha ? 'text-[color:var(--orange)]' : 'text-orange-200'}>{m.nome}</b>
                    {hora(m.em)}
                    {(minha || ehMestre) && (
                      <button
                        className="ml-auto hidden text-red-400 hover:text-red-200 group-hover:inline"
                        onClick={() => apagarMensagem(tableId, m.id)}
                        title="Apagar"
                        data-apagar-mensagem
                      >
                        apagar
                      </button>
                    )}
                  </span>
                  <span className="whitespace-pre-wrap break-words text-orange-50">{m.texto}</span>
                </div>
              )
            })}
            <div ref={fim} />
          </div>
          <form
            className="flex gap-1.5 border-t border-[color:var(--line)] p-2"
            onSubmit={(e) => {
              e.preventDefault()
              void enviar()
            }}
          >
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value.slice(0, TAMANHO_DA_MENSAGEM))}
              placeholder="Mensagem para a mesa"
              className="min-w-0 flex-1 rounded-sm border border-[color:var(--line)] bg-[color:var(--surface-well)] px-2 py-1 text-xs text-white outline-none focus:border-[color:var(--orange)]"
              data-chat-texto
            />
            <Button type="submit" variant="primary" className="px-2 py-1 text-[11px]" disabled={!texto.trim()} data-chat-enviar>
              enviar
            </Button>
          </form>
        </div>
      )}
    </>
  )
}
