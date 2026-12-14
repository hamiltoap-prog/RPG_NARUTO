import { useEffect, useRef, useState } from 'react'
import { Button, Input, Textarea } from './ui'
import { Icone } from './Icone'
import { ErroDaIA, gerarJSONComReserva, listarModelos } from '../lib/ia/gemini'
import { gravarConfigDaIA, lerConfigDaIA } from '../lib/ia/configDaIA'
import {
  LIMITE_DO_TEXTO,
  aplicarDescricao,
  camposPreenchidos,
  esquemaDaDescricao,
  instrucoesDaDescricao,
  validarDescricao,
} from '../lib/descricaoPorIA'
import type { TextosDoPersonagem } from '../lib/descricaoPorIA'

/**
 * "Preencher com IA" no passo Descrição da criação de personagem.
 *
 * O jogador conecta a PRÓPRIA chave do Gemini (fica só no navegador dele),
 * cola a história do personagem e a IA distribui o texto nos campos de
 * descrição. Os campos continuam ali para editar à mão — antes e depois.
 * Regra (atributos, jutsus, afinidade...) a IA não toca: ver
 * `lib/descricaoPorIA.ts`.
 */

function mensagemDoErro(e: unknown): string {
  if (e instanceof ErroDaIA) return e.message
  return `Algo deu errado: ${(e as Error)?.message ?? e}`
}

export function PreencherDescricaoComIA({
  nome,
  cla,
  classe,
  textos,
  onAplicar,
}: {
  nome: string
  cla?: string
  classe?: string
  textos: TextosDoPersonagem
  onAplicar: (t: TextosDoPersonagem) => void
}) {
  const inicial = useRef(lerConfigDaIA()).current
  const [aberto, setAberto] = useState(false)
  const [chave, setChave] = useState(inicial.chave)
  const [modelo, setModelo] = useState(inicial.modelo)
  const [chaveDigitada, setChaveDigitada] = useState('')
  const [configAberta, setConfigAberta] = useState(!inicial.chave)
  const [conectando, setConectando] = useState(false)
  const [historia, setHistoria] = useState('')
  const [soVazios, setSoVazios] = useState(false)
  const [completar, setCompletar] = useState(false)
  const [pensando, setPensando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [desfazer, setDesfazer] = useState<TextosDoPersonagem | null>(null)
  const cancelar = useRef<AbortController | null>(null)

  useEffect(() => () => cancelar.current?.abort(), [])

  async function conectar() {
    const k = chaveDigitada.trim()
    if (!k) return
    setConectando(true)
    setErro('')
    try {
      const lista = await listarModelos(k)
      if (lista.length === 0) throw new ErroDaIA('A chave funcionou, mas não veio nenhum modelo de texto para ela.', 'outro')
      gravarConfigDaIA({ chave: k, modelo: lista[0].id })
      setChave(k)
      setModelo(lista[0].id)
      setChaveDigitada('')
      setConfigAberta(false)
    } catch (e) {
      setErro(mensagemDoErro(e))
    } finally {
      setConectando(false)
    }
  }

  function esquecerChave() {
    gravarConfigDaIA({ chave: '' })
    setChave('')
    setConfigAberta(true)
  }

  async function preencher() {
    const texto = historia.trim()
    if (!chave || !texto || pensando) return
    cancelar.current?.abort()
    const c = new AbortController()
    cancelar.current = c
    setPensando(true)
    setErro('')
    setAviso('')
    try {
      const usado = { modelo }
      const bruto = await gerarJSONComReserva(
        {
          chave,
          modelo,
          sistema: instrucoesDaDescricao({ nome, cla, classe, completar }),
          conversa: [{ papel: 'mestre', texto }],
          esquema: esquemaDaDescricao(),
          temperatura: completar ? 0.7 : 0.3,
          sinal: c.signal,
        },
        usado,
      )
      if (usado.modelo !== modelo) {
        setModelo(usado.modelo)
        gravarConfigDaIA({ modelo: usado.modelo })
      }
      const ia = validarDescricao(bruto)
      const n = camposPreenchidos(ia)
      if (n === 0) {
        setErro('A IA não achou nada para pôr nos campos. Escreva um pouco mais sobre o personagem e tente de novo.')
        return
      }
      setDesfazer(textos)
      onAplicar(aplicarDescricao(textos, ia, soVazios))
      setAviso(`Pronto: ${n} ${n === 1 ? 'campo preenchido' : 'campos preenchidos'}. Confira abaixo e ajuste o que quiser.`)
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      setErro(mensagemDoErro(e))
      if (e instanceof ErroDaIA && e.codigo === 'chave') setConfigAberta(true)
    } finally {
      if (cancelar.current === c) setPensando(false)
    }
  }

  if (!aberto)
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setAberto(true)} data-abrir-descricao-ia>
          <Icone nome="estrela" /> Preencher com IA
        </Button>
        <span className="text-xs text-orange-400/60">Cole a história do personagem e a IA distribui nos campos abaixo.</span>
      </div>
    )

  return (
    <div className="flex flex-col gap-2 rounded-sm border border-[color:var(--line-strong)] p-3" data-painel-descricao-ia>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-sm uppercase tracking-[0.08em] text-orange-100">Preencher com IA</span>
        <div className="flex items-center gap-3">
          <button
            className="inline-flex items-center gap-1 text-xs text-orange-400 hover:text-white"
            onClick={() => setConfigAberta((v) => !v)}
            data-config-descricao-ia
          >
            <Icone nome="engrenagem" /> {chave ? 'Gemini conectado' : 'conectar o Gemini'}
          </button>
          <button className="text-xs text-orange-400/70 hover:text-white" onClick={() => setAberto(false)} data-fechar-descricao-ia>
            fechar
          </button>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-orange-400/60">
        A IA só cuida dos textos: título, idade, aparência, personalidade, ideais, vínculos (quem o personagem conhece), defeitos
        e a história. Clã, classe, atributos, afinidade, jutsus e equipamento continuam com você.
      </p>

      {configAberta && (
        <div className="flex flex-col gap-2 rounded-sm bg-black/20 p-2">
          <p className="text-xs leading-relaxed text-orange-300/80">
            Crie uma chave grátis no{' '}
            <a className="underline hover:text-white" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
              Google AI Studio
            </a>{' '}
            (entre com sua conta Google e toque em "Create API key") e cole aqui. A chave fica <b>só neste navegador</b>: não vai
            para a mesa e ninguém mais vê.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-52 flex-1 flex-col gap-1 text-xs text-orange-400/60">
              chave do Gemini
              <Input
                type="password"
                autoComplete="off"
                value={chaveDigitada}
                onChange={(e) => setChaveDigitada(e.target.value)}
                placeholder={chave ? 'já conectada — cole outra para trocar' : 'AIza...'}
                data-chave-descricao-ia
              />
            </label>
            <Button variant="primary" disabled={!chaveDigitada.trim() || conectando} onClick={conectar} data-conectar-descricao-ia>
              {conectando ? 'testando...' : 'Conectar'}
            </Button>
            {chave && (
              <Button variant="ghost" onClick={esquecerChave}>
                esquecer chave
              </Button>
            )}
          </div>
        </div>
      )}

      {chave && (
        <>
          <Textarea
            rows={7}
            maxLength={LIMITE_DO_TEXTO}
            value={historia}
            onChange={(e) => setHistoria(e.target.value)}
            placeholder="Cole aqui a história do personagem: de onde veio, família, quem conhece, como é, o que quer, o que teme..."
            data-texto-descricao-ia
          />
          <div className="flex flex-col gap-1 text-xs text-orange-300/80">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={soVazios} onChange={(e) => setSoVazios(e.target.checked)} data-so-vazios-ia />
              manter o que eu já escrevi (preencher só os campos vazios)
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={completar} onChange={(e) => setCompletar(e.target.checked)} data-completar-ia />
              deixar a IA completar o que a história não diz
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" disabled={!historia.trim() || pensando} onClick={preencher} data-preencher-descricao-ia>
              {pensando ? 'lendo a história...' : 'Preencher os campos'}
            </Button>
            {desfazer && !pensando && (
              <Button
                variant="ghost"
                onClick={() => {
                  onAplicar(desfazer)
                  setDesfazer(null)
                  setAviso('Voltei os campos como estavam antes.')
                }}
                data-desfazer-descricao-ia
              >
                desfazer
              </Button>
            )}
          </div>
        </>
      )}

      {aviso && (
        <p className="text-xs text-emerald-300" data-aviso-descricao-ia>
          {aviso}
        </p>
      )}
      {erro && (
        <p className="text-xs text-red-300" data-erro-descricao-ia>
          {erro}
        </p>
      )}
    </div>
  )
}
