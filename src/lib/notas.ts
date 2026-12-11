import type { CharacterNote } from '../types'

/** Id fixo da nota que nasce da anotação antiga: dois aparelhos migrando ao
 * mesmo tempo escrevem na mesma nota, sem duplicar. */
export const ID_DA_NOTA_ANTIGA = 'anotacoes-antigas'

function escaparHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** O campo de texto antigo vira HTML do editor: cada linha, um parágrafo. */
export function comoHtml(texto: string): string {
  return texto
    .split(/\n/)
    .map((l) => `<p>${escaparHtml(l)}</p>`)
    .join('')
}

/** Fixadas primeiro; dentro de cada grupo, a mexida mais recente em cima. */
export function ordenarNotas(notas: CharacterNote[]): CharacterNote[] {
  return [...notas].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt)
}

/** Busca no título e no texto, sem diferenciar maiúscula nem acento. */
export function filtrarNotas(notas: CharacterNote[], busca: string): CharacterNote[] {
  const limpo = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const q = limpo(busca.trim())
  if (!q) return notas
  return notas.filter((n) => limpo(n.title).includes(q) || limpo(n.text).includes(q))
}

/** "hoje, 14:32" ou "3 de mar." (com o ano, se não for este). */
export function dataDaNota(ts: number, agora = new Date()): string {
  const d = new Date(ts)
  if (d.toDateString() === agora.toDateString()) {
    return `hoje, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
  }
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: d.getFullYear() === agora.getFullYear() ? undefined : 'numeric' })
}
