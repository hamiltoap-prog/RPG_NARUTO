import type { AudioKind, AudioTrack } from '../types'

/**
 * Trilhas da casa: faixas que vêm prontas em TODAS as mesas.
 *
 * Não moram no banco de nenhuma mesa — entram na biblioteca de som de cada
 * uma na hora de mostrar (ver `useMesaDeSom`). Por isso não podem ser
 * removidas pela mesa, e o id delas começa com "casa:", para nunca colidir
 * com uma faixa cadastrada.
 *
 * `clima` é o sentimento da cena em que a faixa cabe — é o que o mestre lê
 * na lista para escolher rápido.
 *
 * Fonte: álbum "Naruto Original Soundtrack" (Toshio Masuda) no YouTube.
 * Das 20 faixas da playlist, só estas apareceram para o servidor — as outras
 * o YouTube esconde como indisponíveis fora de alguns países.
 */
interface TrilhaDaCasa {
  youtubeId: string
  label: string
  kind: AudioKind
  clima: string
}

const TRILHAS: TrilhaDaCasa[] = [
  { youtubeId: 'BSMpcSuBqt4', label: "Naruto's Daily Life", kind: 'mood', clima: 'alegre · descontraído (dia a dia, comédia)' },
  { youtubeId: 'jmOG4glusC8', label: 'Sadness and Sorrow', kind: 'mood', clima: 'triste · luto (perda, despedida)' },
  { youtubeId: 'nHg2ZHBsYa4', label: 'Loneliness', kind: 'mood', clima: 'melancólico · solidão (reflexão, saudade)' },
]

/** As trilhas da casa, no formato de faixa da mesa. */
export function trilhasDaCasa(tableId: string): AudioTrack[] {
  return TRILHAS.map((t) => ({
    id: `casa:${t.youtubeId}`,
    tableId,
    kind: t.kind,
    label: t.label,
    clima: t.clima,
    padrao: true,
    url: `https://www.youtube.com/watch?v=${t.youtubeId}`,
    sourceUrl: `https://www.youtube.com/watch?v=${t.youtubeId}`,
    source: 'youtube',
    provider: 'youtube',
    youtubeId: t.youtubeId,
    createdAt: 0,
  }))
}
