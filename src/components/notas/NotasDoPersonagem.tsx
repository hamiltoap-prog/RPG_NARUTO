import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { newId } from '../../lib/id'
import { apagarNota, atualizarNota, listenNotas, salvarNota, updateCharacterDirect } from '../../lib/store'
import { comoHtml, dataDaNota, ordenarNotas, ID_DA_NOTA_ANTIGA, filtrarNotas } from '../../lib/notas'
import type { Character, CharacterNote } from '../../types'
import { Icone } from '../Icone'
import { Button, Input } from '../ui'

/**
 * As notas do personagem, no modelo das do Shadowlords: quantas o jogador
 * quiser, cada uma com título e texto formatado. Tocar numa nota abre para
 * editar; o que se escreve é salvo sozinho logo depois de parar de digitar,
 * e de novo ao fechar.
 *
 * As notas ficam fora da ficha (que a mesa toda lê): só o dono e o mestre
 * enxergam. A anotação única de antes vira a primeira nota, sem perder nada.
 */

const ESPERA_PARA_SALVAR_MS = 1000

// O editor só é baixado quando uma nota é aberta: a ficha continua leve para
// quem só quer rolar dados no celular.
const EditorDeTexto = lazy(() => import('./EditorDeTexto').then((m) => ({ default: m.EditorDeTexto })))

export function NotasDoPersonagem({ tableId, character }: { tableId: string; character: Character }) {
  const [notas, setNotas] = useState<CharacterNote[] | null>(null)
  const [aberta, setAberta] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    setNotas(null)
    setAberta(null)
    setFalhou(false)
    return listenNotas(tableId, character.id, (n) => {
      if (n === null) setFalhou(true)
      else setNotas(n)
    })
  }, [tableId, character.id])

  // A anotação antiga (um campo de texto na ficha) vira a primeira nota. O id
  // é fixo: se dois aparelhos fizerem isso ao mesmo tempo, sai uma nota só.
  const antiga = character.notes?.trim() ?? ''
  useEffect(() => {
    if (notas === null || !antiga) return
    const agora = Date.now()
    void (async () => {
      if (!notas.some((n) => n.id === ID_DA_NOTA_ANTIGA)) {
        await salvarNota(tableId, character.id, {
          id: ID_DA_NOTA_ANTIGA,
          title: 'Anotações',
          html: comoHtml(antiga),
          text: antiga,
          createdAt: agora,
          updatedAt: agora,
        })
      }
      await updateCharacterDirect(tableId, character.id, { notes: '' })
    })().catch((e) => console.error('[Mesa Ninja] Não foi possível trazer a anotação antiga:', e))
  }, [notas, antiga, tableId, character.id])

  async function criar() {
    const agora = Date.now()
    const nota: CharacterNote = { id: newId(), title: '', html: '', text: '', createdAt: agora, updatedAt: agora }
    await salvarNota(tableId, character.id, nota)
    setAberta(nota.id)
  }

  if (falhou) return <p className="text-sm text-red-300">Não foi possível carregar as notas.</p>
  if (notas === null) return <p className="text-sm text-orange-300/50">Carregando notas...</p>

  const nota = notas.find((n) => n.id === aberta)
  if (nota) {
    return (
      <EditorDaNota
        key={nota.id}
        nota={nota}
        onSalvar={(patch) => atualizarNota(tableId, character.id, nota.id, patch)}
        onApagar={async () => {
          await apagarNota(tableId, character.id, nota.id)
          setAberta(null)
        }}
        onFechar={() => setAberta(null)}
      />
    )
  }

  const mostradas = ordenarNotas(filtrarNotas(notas, busca))

  return (
    <div className="flex flex-col gap-2" data-lista-de-notas>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => void criar()} data-nova-nota>
          <Icone nome="mais" /> Nova nota
        </Button>
        {notas.length > 3 && (
          <div className="relative min-w-0 flex-1 sm:max-w-56">
            <Icone nome="lupa" className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-orange-400/60" />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="buscar nas notas"
              className="w-full py-1 pl-7 text-xs"
              data-busca-notas
            />
          </div>
        )}
        <span className="inline-flex items-center gap-1 text-[11px] text-orange-400/60">
          <Icone nome="cadeado" /> só você e o mestre veem suas notas
        </span>
      </div>
      {notas.length === 0 && (
        <p className="text-sm text-orange-300/50">Nenhuma nota ainda. Segredos, objetivos, contatos, pistas: crie uma para cada assunto.</p>
      )}
      {notas.length > 0 && mostradas.length === 0 && <p className="text-sm text-orange-300/50">Nenhuma nota com “{busca}”.</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {mostradas.map((n) => (
          <button
            key={n.id}
            onClick={() => setAberta(n.id)}
            className="well flex min-w-0 flex-col gap-1 rounded-sm border border-[color:var(--line)] p-2.5 text-left transition hover:border-[color:var(--orange)]"
            data-nota={n.title || 'Sem título'}
          >
            <span className="flex items-center gap-1.5">
              {n.pinned && <Icone nome="alfinete" className="text-[color:var(--orange)]" titulo="Fixada" />}
              <span className={`truncate font-semibold ${n.title ? 'text-white' : 'italic text-orange-300/60'}`}>{n.title || 'Sem título'}</span>
            </span>
            <span className="line-clamp-2 whitespace-pre-line text-xs text-orange-300/70">{n.text || 'Nota vazia'}</span>
            <span className="text-[10px] text-orange-400/50">{dataDaNota(n.updatedAt)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

type Estado = 'salvo' | 'pendente' | 'salvando' | 'erro'

function EditorDaNota({
  nota,
  onSalvar,
  onApagar,
  onFechar,
}: {
  nota: CharacterNote
  onSalvar: (patch: Partial<CharacterNote>) => Promise<void>
  onApagar: () => Promise<void>
  onFechar: () => void
}) {
  const [titulo, setTitulo] = useState(nota.title)
  const [estado, setEstado] = useState<Estado>('salvo')
  // O que ainda não foi para o banco. Fica num ref para o "fechar" e o
  // desmontar salvarem a última versão, mesmo antes do tempo do salvamento.
  const pendente = useRef<Partial<CharacterNote> | null>(null)
  const relogio = useRef<number | undefined>(undefined)
  const onSalvarRef = useRef(onSalvar)
  useEffect(() => {
    onSalvarRef.current = onSalvar
  })
  const ultimoTexto = useRef(nota.text)

  async function gravar() {
    window.clearTimeout(relogio.current)
    const patch = pendente.current
    if (!patch) return
    pendente.current = null
    setEstado('salvando')
    try {
      await onSalvarRef.current(patch)
      setEstado(pendente.current ? 'pendente' : 'salvo')
    } catch {
      // Devolve o que falhou para a próxima tentativa.
      pendente.current = { ...patch, ...(pendente.current as Partial<CharacterNote> | null) }
      setEstado('erro')
    }
  }

  function agendar(patch: Partial<CharacterNote>) {
    pendente.current = { ...pendente.current, ...patch }
    setEstado('pendente')
    window.clearTimeout(relogio.current)
    relogio.current = window.setTimeout(() => void gravar(), ESPERA_PARA_SALVAR_MS)
  }

  // Saiu da nota de qualquer jeito (trocou de aba, fechou a ficha): salva.
  useEffect(
    () => () => {
      window.clearTimeout(relogio.current)
      if (pendente.current) void onSalvarRef.current(pendente.current)
    },
    [],
  )

  // Ctrl+S salva na hora.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void gravar()
      }
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  async function fechar() {
    await gravar()
    // Nota criada e largada em branco não fica ocupando a lista.
    if (!titulo.trim() && !ultimoTexto.current.trim()) {
      await onApagar()
      return
    }
    onFechar()
  }

  const aviso = { salvo: 'salvo', pendente: 'editando...', salvando: 'salvando...', erro: 'não salvou, tente de novo' }[estado]

  return (
    <div className="flex flex-col gap-2" data-editor-de-nota>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button className="barra-link text-xs" onClick={() => void fechar()} data-voltar-notas>
          <Icone nome="voltar" /> todas as notas
        </button>
        <span className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 text-[11px] ${estado === 'erro' ? 'text-red-300' : 'text-orange-400/60'}`} data-estado-nota={estado}>
            {estado === 'salvo' && <Icone nome="check" className="text-emerald-400" />}
            {aviso}
          </span>
          <button
            className="controle-texto"
            data-ativo={nota.pinned || undefined}
            onClick={() => void onSalvarRef.current({ pinned: !nota.pinned })}
            title="Notas fixadas ficam no topo da lista"
            data-fixar-nota
          >
            <Icone nome="alfinete" className={nota.pinned ? 'mr-1 text-[color:var(--orange)]' : 'mr-1'} />
            {nota.pinned ? 'desafixar' : 'fixar'}
          </button>
          <button
            className="controle-texto controle-apagar"
            onClick={() => {
              if (window.confirm(`Apagar a nota "${titulo || 'Sem título'}"?`)) {
                pendente.current = null
                void onApagar()
              }
            }}
            data-apagar-nota
          >
            <Icone nome="fechar" className="mr-1" /> apagar
          </button>
        </span>
      </div>
      <Input
        value={titulo}
        onChange={(e) => {
          setTitulo(e.target.value)
          agendar({ title: e.target.value })
        }}
        placeholder="Título da nota"
        className="text-base font-semibold"
        autoFocus={!nota.title}
        data-titulo-nota
      />
      <Suspense
        fallback={<p className="min-h-[14rem] rounded-sm border border-[color:var(--line)] p-3 text-sm text-orange-300/50">Abrindo o editor...</p>}
      >
        <EditorDeTexto
          valor={nota.html}
          onMudar={(html, texto) => {
            ultimoTexto.current = texto
            agendar({ html, text: texto })
          }}
          dica="Escreva aqui. Use a barra para negrito, títulos, listas e tarefas."
        />
      </Suspense>
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => void fechar()} disabled={estado === 'salvando'} data-salvar-nota>
          Salvar e fechar
        </Button>
      </div>
    </div>
  )
}
