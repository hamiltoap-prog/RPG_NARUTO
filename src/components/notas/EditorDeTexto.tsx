import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { Placeholder } from '@tiptap/extensions'
import type { ReactNode } from 'react'
import { Icone } from '../Icone'

/**
 * Editor de texto com formatação (negrito, itálico, títulos, listas, lista
 * de tarefas, citação), usado nas notas do personagem. Veio do Shadowlords.
 *
 * O texto é guardado em HTML, mas tudo que entra passa pelo esquema do
 * editor: só as marcações que ele conhece sobrevivem (nada de script, estilo
 * ou atributo estranho). Por isso a nota é sempre mostrada por aqui, nunca
 * jogada direto na página.
 *
 * Atalhos do próprio editor: Ctrl+B, Ctrl+I e Ctrl+U. "- " começa uma lista,
 * "1. " uma lista numerada, "## " um título e "[] " uma tarefa.
 */
export function EditorDeTexto({
  valor,
  onMudar,
  dica = 'Escreva aqui...',
}: {
  valor: string
  onMudar: (html: string, texto: string) => void
  dica?: string
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: dica }),
    ],
    content: valor,
    editorProps: { attributes: { class: 'texto-rico min-h-[12rem] px-3 py-2 outline-none', 'data-texto-rico': '' } },
    onUpdate: ({ editor: e }) => onMudar(e.isEmpty ? '' : e.getHTML(), e.getText({ blockSeparator: '\n' }).trim()),
  })

  return (
    <div className="flex flex-col rounded-sm border border-[color:var(--line)] bg-[color:var(--surface-well)] focus-within:border-[color:var(--orange)]">
      {editor && <BarraDeFormatacao editor={editor} />}
      <EditorContent editor={editor} className="text-sm text-orange-50" />
    </div>
  )
}

function BarraDeFormatacao({ editor }: { editor: Editor }) {
  // Só redesenha a barra quando o estado dos botões muda, não a cada tecla.
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      negrito: e.isActive('bold'),
      italico: e.isActive('italic'),
      sublinhado: e.isActive('underline'),
      riscado: e.isActive('strike'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      marcadores: e.isActive('bulletList'),
      numerada: e.isActive('orderedList'),
      tarefas: e.isActive('taskList'),
      citacao: e.isActive('blockquote'),
      podeDesfazer: e.can().undo(),
      podeRefazer: e.can().redo(),
    }),
  })
  const rodar = () => editor.chain().focus()
  return (
    <div
      className="flex flex-wrap items-center gap-0.5 border-b border-[color:var(--line)] bg-[color:var(--surface-card)] px-1.5 py-1"
      role="toolbar"
      aria-label="Formatação"
      data-barra-formatacao
    >
      <Botao rotulo="Negrito (Ctrl+B)" ativo={s.negrito} onClick={() => rodar().toggleBold().run()}>
        <b>B</b>
      </Botao>
      <Botao rotulo="Itálico (Ctrl+I)" ativo={s.italico} onClick={() => rodar().toggleItalic().run()}>
        <i className="font-serif">I</i>
      </Botao>
      <Botao rotulo="Sublinhado (Ctrl+U)" ativo={s.sublinhado} onClick={() => rodar().toggleUnderline().run()}>
        <span className="underline">U</span>
      </Botao>
      <Botao rotulo="Riscado" ativo={s.riscado} onClick={() => rodar().toggleStrike().run()}>
        <span className="line-through">S</span>
      </Botao>
      <Divisoria />
      <Botao rotulo="Título" ativo={s.h2} onClick={() => rodar().toggleHeading({ level: 2 }).run()}>
        T1
      </Botao>
      <Botao rotulo="Subtítulo" ativo={s.h3} onClick={() => rodar().toggleHeading({ level: 3 }).run()}>
        T2
      </Botao>
      <Divisoria />
      <Botao rotulo="Lista com marcadores" ativo={s.marcadores} onClick={() => rodar().toggleBulletList().run()}>
        • lista
      </Botao>
      <Botao rotulo="Lista numerada" ativo={s.numerada} onClick={() => rodar().toggleOrderedList().run()}>
        1. lista
      </Botao>
      <Botao rotulo="Lista de tarefas (com caixinha)" ativo={s.tarefas} onClick={() => rodar().toggleTaskList().run()}>
        <Icone nome="tarefas" /> tarefas
      </Botao>
      <Divisoria />
      <Botao rotulo="Citação" ativo={s.citacao} onClick={() => rodar().toggleBlockquote().run()}>
        <Icone nome="citacao" />
      </Botao>
      <Botao rotulo="Linha divisória" onClick={() => rodar().setHorizontalRule().run()}>
        <Icone nome="menos" />
      </Botao>
      <Divisoria />
      <Botao rotulo="Desfazer (Ctrl+Z)" desligado={!s.podeDesfazer} onClick={() => rodar().undo().run()}>
        <Icone nome="desfazer" />
      </Botao>
      <Botao rotulo="Refazer (Ctrl+Y)" desligado={!s.podeRefazer} onClick={() => rodar().redo().run()}>
        <Icone nome="refazer" />
      </Botao>
    </div>
  )
}

function Botao({
  rotulo,
  ativo = false,
  desligado = false,
  onClick,
  children,
}: {
  rotulo: string
  ativo?: boolean
  desligado?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      title={rotulo}
      aria-label={rotulo}
      aria-pressed={ativo}
      disabled={desligado}
      // Clicar no botão não pode tirar a seleção do texto.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-sm px-1.5 text-xs transition disabled:opacity-30 sm:h-7 sm:min-w-8 ${
        ativo ? 'bg-[color:var(--orange)] text-[color:var(--orange-ink)]' : 'text-orange-200 hover:bg-[color:var(--surface-card-hover)] hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

function Divisoria() {
  return <span className="mx-0.5 h-4 w-px bg-[color:var(--line-strong)]" />
}
