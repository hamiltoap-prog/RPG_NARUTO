import { useTheme } from '../hooks/useTheme'
import { Icone } from './Icone'

/** Troca entre o preto da casa e o papel claro. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { tema, alternar } = useTheme()
  return (
    <button
      onClick={alternar}
      title={tema === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      className={`inline-flex items-center justify-center rounded-sm border border-[color:var(--line)] px-2 py-1 text-sm transition hover:border-[color:var(--orange)] ${className}`}
    >
      <Icone nome={tema === 'escuro' ? 'sol' : 'lua'} />
    </button>
  )
}
