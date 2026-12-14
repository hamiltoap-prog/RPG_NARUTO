import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { Icone, type NomeDoIcone } from './Icone'

/* Os atalhos do topo da ficha e do painel do mestre: tela de jogo, mundo,
 * manual e tema. No celular viram uma fileira de quatro botões iguais, com o
 * ícone em cima e o nome embaixo (os botões soltos, cada um de uma largura,
 * desalinhavam o topo da ficha). Do `sm` para cima ficam lado a lado. */

const peca =
  'btn-carved flex min-h-11 flex-col items-center justify-center gap-1 rounded-sm bg-[color:var(--surface-raised)] px-2 py-1.5 font-display text-[10px] uppercase tracking-[0.1em] text-white transition hover:border-[color:var(--orange)] hover:text-[color:var(--orange)] sm:min-h-0 sm:flex-row sm:gap-1.5 sm:px-3 sm:text-xs'

function Atalho({ to, icone, novaAba, children, ...resto }: { to: string; icone: NomeDoIcone; novaAba?: boolean; children: ReactNode; [k: `data-${string}`]: unknown }) {
  return (
    <Link to={to} target={novaAba ? '_blank' : undefined} className={peca} {...resto}>
      <Icone nome={icone} tamanho={20} className="sm:!h-4 sm:!w-4" />
      <span>{children}</span>
    </Link>
  )
}

export function AtalhosDaMesa({ codigo, className = '', mestre = false }: { codigo: string; className?: string; /** Só o mestre vê o atalho do controle. */ mestre?: boolean }) {
  const { tema, alternar } = useTheme()
  return (
    <nav className={`grid ${mestre ? 'grid-cols-5' : 'grid-cols-4'} gap-1.5 sm:flex sm:flex-wrap sm:items-center ${className}`} data-atalhos-da-mesa>
      <Atalho to={`/t/${codigo}/mapa`} icone="mapa" data-ir-jogo>
        <span className="sm:hidden">Jogo</span>
        <span className="hidden sm:inline">Tela de jogo</span>
      </Atalho>
      {mestre && (
        <Atalho to={`/t/${codigo}/controle`} icone="mixer" data-ir-controle>
          Controle
        </Atalho>
      )}
      <Atalho to={`/t/${codigo}/mundo`} icone="mundo" data-ir-mundo>
        Mundo
      </Atalho>
      <Atalho to="/regras" icone="livro" novaAba>
        Manual
      </Atalho>
      <button
        onClick={alternar}
        title={tema === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
        className={peca}
        data-alternar-tema
      >
        <Icone nome={tema === 'escuro' ? 'sol' : 'lua'} tamanho={20} className="sm:!h-4 sm:!w-4" />
        <span>{tema === 'escuro' ? 'Claro' : 'Escuro'}</span>
      </button>
    </nav>
  )
}
