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
 * Fonte: trilha original de Naruto (Toshio Masuda & MUSASHI PROJECT) e de
 * Naruto Shippuden (Yasuharu Takanashi & YAIBA), nas faixas oficiais do
 * YouTube (canais "Topic"). Todas conferidas: existem e o YouTube deixa
 * tocar fora do site.
 */
interface TrilhaDaCasa {
  youtubeId: string
  label: string
  kind: AudioKind
  clima: string
}

const TRILHAS: TrilhaDaCasa[] = [
  // Naruto clássico (Toshio Masuda & MUSASHI PROJECT)
  { youtubeId: 'IrxMWAGYUkI', label: 'Naruto Main Theme', kind: 'mood', clima: 'heroico · determinação (começo de missão, o grupo parte)' },
  { youtubeId: 'an4Rx9eq6Lw', label: 'The Rising Fighting Spirit', kind: 'mood', clima: 'empolgante · virada (o herói se levanta, esperança na luta)' },
  { youtubeId: 'scWSTDsj3IM', label: 'Strong and Strike', kind: 'mood', clima: 'tenso · confronto (adversário forte, luta séria)' },
  { youtubeId: '_kr7pv2fin8', label: 'Sadness and Sorrow', kind: 'mood', clima: 'triste · luto (perda, despedida)' },
  { youtubeId: 'sQnAGG4uSOo', label: 'Loneliness', kind: 'mood', clima: 'melancólico · solidão (reflexão, saudade)' },
  { youtubeId: 'U9gdV7WsXPA', label: 'Heavy Violence', kind: 'mood', clima: 'tenso · perigo (ameaça brutal, violência iminente)' },
  { youtubeId: 'mwOZCnDqVtU', label: "I Said I'm Naruto", kind: 'mood', clima: 'confiante · desafio (provocação, "não vou desistir")' },
  { youtubeId: 'GbWmqNFo-1k', label: "Kakashi's Theme", kind: 'mood', clima: 'misterioso · calmo (mentor em cena, conversa séria)' },
  { youtubeId: 'ywmEJ5BYvS0', label: "Naruto's Daily Life", kind: 'mood', clima: 'alegre · descontraído (dia a dia na vila, comédia)' },
  { youtubeId: '0OKRHWKjh0g', label: 'Fooling Mode', kind: 'mood', clima: 'cômico · trapalhada (travessura, piada, confusão)' },
  { youtubeId: 'D-h1jvY7R9o', label: 'Thunder Break', kind: 'mood', clima: 'urgente · ação rápida (perseguição, ataque surpresa)' },
  // Naruto Shippuden (Yasuharu Takanashi & YAIBA)
  { youtubeId: '5wtbV8mbymY', label: 'Shippuden', kind: 'mood', clima: 'épico · grandioso (abertura de arco, momento marcante)' },
  { youtubeId: 'G-wibgyCCew', label: 'Heaven-Shaking Event / Vigorously', kind: 'mood', clima: 'épico · clímax (batalha decisiva)' },
  { youtubeId: 'NE69eGDA9tk', label: 'Reverse Situation', kind: 'mood', clima: 'esperança · reviravolta (contra-ataque, o jogo vira)' },
  { youtubeId: '4c9ew0TSygg', label: 'Departure to the Front Lines', kind: 'mood', clima: 'marcial · partida para a guerra (tropas, mobilização)' },
  { youtubeId: 'Uz2CUU3AZZY', label: 'Emergence of Talents', kind: 'mood', clima: 'tenso · expectativa (antes da luta, rivais se medindo)' },
  { youtubeId: '4NDfNmfdhTM', label: 'Akatsuki', kind: 'mood', clima: 'sombrio · ameaça (vilões, organização perigosa)' },
  { youtubeId: 'CFolRCtS2YU', label: 'Crimson Flames', kind: 'mood', clima: 'intenso · fúria (confronto pessoal, ódio)' },
  { youtubeId: 'mG8MGXNe2ac', label: 'Itachi Uchiha', kind: 'mood', clima: 'sombrio · trágico (segredo, dor contida)' },
  { youtubeId: 'B-5WHNzGIHY', label: 'The Crying God', kind: 'mood', clima: 'solene · lamento (chuva, tragédia, cidade em luto)' },
  { youtubeId: 'kDffH7SaNAo', label: 'Vision', kind: 'mood', clima: 'reflexivo · revelação (memórias, a verdade aparece)' },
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
