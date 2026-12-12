/**
 * Bingo Book: o catálogo de cartas de cada personagem jogador.
 *
 * Uma CARTA é a ficha de inteligência de alguém da mesa (personagem, NPC ou
 * criatura do bestiário). Ela é uma FOTO: guarda o que a pessoa descobriu no
 * momento em que conseguiu a carta. Se o alvo mudar, a carta só muda quando o
 * mestre manda atualizar.
 *
 * O que a carta mostra sai da ficha (nome, retrato, patente, elementos,
 * especialidade e o gráfico) e do PERFIL DO BINGO BOOK, que o mestre preenche
 * à parte (país, vila, notas, relações, correções do gráfico). As notas do
 * jogador na própria ficha NUNCA vão para a carta.
 *
 * O verso não mostra números: traduz PV, CA, chakra e atributos em frases
 * ("Difícil de derrubar", "Reflexos comuns") — informação de espião, não de
 * planilha.
 */
import { CLASSES } from '../data/classes'
import { PAISES } from '../data/mundo'
import { ATTRIBUTE_KEYS, type AttributeKey, type Attributes, type BestiaryEntry, type Character, type Modifiers, type NPC } from '../types'
import { npcDaCriatura } from './bestiario'
import { lerCriatura, modificadorDa, proficienciaDa } from './fichaDaCriatura'

/* ---------------------------------------------------------------------------
 * Alvos
 * ------------------------------------------------------------------------- */

export type TipoDeAlvo = 'character' | 'npc' | 'criatura'

/** "character_abc", "npc_xyz", "criatura_123" — a identidade do alvo. */
export function chaveDoAlvo(tipo: TipoDeAlvo, id: string): string {
  return `${tipo}_${id}`
}

export function lerChaveDoAlvo(chave: string): { tipo: TipoDeAlvo; id: string } | undefined {
  const m = chave.match(/^(character|npc|criatura)_(.+)$/)
  return m ? { tipo: m[1] as TipoDeAlvo, id: m[2] } : undefined
}

/* ---------------------------------------------------------------------------
 * Países e vilas
 * ------------------------------------------------------------------------- */

export interface PaisDoBingo {
  id: string
  nome: string
  /** O kanji dentro da bola vermelha. */
  kanji: string
  /** A cor da moldura da carta. */
  cor: string
}

/** Kanji e cor de cada país do mapa. A cor é a moldura; o miolo é sempre o
 * mesmo papel claro do esboço. */
const ESTILO_DOS_PAISES: Record<string, { kanji: string; cor: string }> = {
  fogo: { kanji: '火', cor: '#9a3b1f' },
  vento: { kanji: '風', cor: '#1f6b4f' },
  terra: { kanji: '土', cor: '#6e5032' },
  agua: { kanji: '水', cor: '#235d86' },
  relampago: { kanji: '雷', cor: '#8a6a12' },
  nevoa: { kanji: '霧', cor: '#4d6472' },
  som: { kanji: '音', cor: '#59397a' },
  chuva: { kanji: '雨', cor: '#36456a' },
  grama: { kanji: '草', cor: '#46722a' },
  urso: { kanji: '熊', cor: '#6b4436' },
  ferro: { kanji: '鉄', cor: '#454b52' },
  termais: { kanji: '湯', cor: '#88405a' },
  mel: { kanji: '蜜', cor: '#9a7020' },
  passaros: { kanji: '鳥', cor: '#2f6f7e' },
  onda: { kanji: '波', cor: '#1f6773' },
  cachoeira: { kanji: '滝', cor: '#2b6688' },
  ilhas_mar: { kanji: '海', cor: '#1d5874' },
}

/** Moldura de quem não tem país identificado. */
export const COR_NEUTRA = '#4a5450'

export const PAISES_DO_BINGO: PaisDoBingo[] = PAISES.map((p) => ({
  id: p.id,
  nome: p.nome,
  kanji: ESTILO_DOS_PAISES[p.id]?.kanji ?? '',
  cor: ESTILO_DOS_PAISES[p.id]?.cor ?? COR_NEUTRA,
}))

export function paisDoBingo(id: string | undefined): PaisDoBingo | undefined {
  return id ? PAISES_DO_BINGO.find((p) => p.id === id) : undefined
}

export interface VilaDoBingo {
  id: string
  nome: string
  /** País em que a vila costuma ficar — sugestão ao escolher a vila. */
  paisId?: string
  /** Imagem do símbolo (public/vilas). Sem ela, a carta mostra um emblema neutro. */
  simbolo?: string
}

/**
 * Lista fixa das vilas, com os símbolos que o dono da mesa mandou
 * (public/vilas: o desenho em preto sobre fundo transparente, que a carta
 * pinta na cor da moldura ou de vermelho).
 */
export const VILAS_DO_BINGO: VilaDoBingo[] = [
  { id: 'folha', nome: 'Vila Oculta da Folha', paisId: 'fogo', simbolo: '/vilas/folha.png' },
  { id: 'areia', nome: 'Vila Oculta da Areia', paisId: 'vento', simbolo: '/vilas/areia.png' },
  { id: 'nevoa', nome: 'Vila Oculta da Névoa', paisId: 'agua', simbolo: '/vilas/nevoa.png' },
  { id: 'pedra', nome: 'Vila Oculta da Pedra', paisId: 'terra', simbolo: '/vilas/pedra.png' },
  { id: 'nuvem', nome: 'Vila Oculta da Nuvem', paisId: 'relampago', simbolo: '/vilas/nuvem.png' },
  { id: 'som', nome: 'Vila Oculta do Som', paisId: 'som', simbolo: '/vilas/som.png' },
  { id: 'chuva', nome: 'Vila Oculta da Chuva', paisId: 'chuva', simbolo: '/vilas/chuva.png' },
  { id: 'grama', nome: 'Vila Oculta da Grama', paisId: 'grama', simbolo: '/vilas/grama.png' },
  { id: 'cachoeira', nome: 'Vila Oculta da Cachoeira', paisId: 'cachoeira', simbolo: '/vilas/cachoeira.png' },
  { id: 'fontes', nome: 'Vila Oculta das Fontes Termais', paisId: 'termais', simbolo: '/vilas/fontes.png' },
  { id: 'estrela', nome: 'Vila Oculta da Estrela', paisId: 'urso', simbolo: '/vilas/estrela.png' },
  { id: 'redemoinho', nome: 'Vila Oculta do Redemoinho', simbolo: '/vilas/redemoinho.png' },
  { id: 'lua', nome: 'Vila Oculta da Lua', simbolo: '/vilas/lua.png' },
  { id: 'neve', nome: 'Vila Oculta da Neve', simbolo: '/vilas/neve.png' },
]

export function vilaDoBingo(id: string | undefined): VilaDoBingo | undefined {
  return id ? VILAS_DO_BINGO.find((v) => v.id === id) : undefined
}

/* ---------------------------------------------------------------------------
 * Perfil (o que o mestre preenche) e carta (a foto)
 * ------------------------------------------------------------------------- */

export const EIXOS = ['taijutsu', 'ninjutsu', 'ferramentas', 'resistencia', 'genjutsu'] as const
export type EixoBingo = (typeof EIXOS)[number]
export const NOME_DO_EIXO: Record<EixoBingo, string> = {
  taijutsu: 'Taijutsu',
  ninjutsu: 'Ninjutsu',
  ferramentas: 'Ferramentas',
  resistencia: 'Resistência',
  genjutsu: 'Genjutsu',
}

export interface RelacaoBingo {
  /** chaveDoAlvo de quem é a relação. */
  alvo: string
  /** "irmão", "sensei", "rival"... */
  tipo: string
}

/** O que o mestre escreve sobre o alvo. Mora em `bingoPerfis/{chave}`, que só
 * o mestre lê. */
export interface PerfilBingo {
  id: string
  pais?: string
  vila?: string
  /** Substitui a patente da ficha (NPC e criatura não têm). */
  patente?: string
  /** Substitui a especialidade calculada (classe da ficha). */
  especialidade?: string
  notas?: string
  relacoes?: RelacaoBingo[]
  /** Correção à mão de algum eixo (1 a 5). */
  grafico?: Partial<Record<EixoBingo, number>>
  atualizadoEm?: number
}

export interface LinhaDoVerso {
  chave: string
  rotulo: string
  /** 1 a 5. */
  nivel: number
  texto: string
}

export interface RelacaoNaCarta {
  alvo: string
  nome: string
  tipo: string
  retrato?: string
}

/** A foto: tudo o que a carta mostra, já pronto. */
export interface CartaBingo {
  alvo: string
  nome: string
  retrato?: string
  patente?: string
  especialidade?: string
  elementos: string[]
  pais?: string
  vila?: string
  notas?: string
  relacoes: RelacaoNaCarta[]
  grafico: Record<EixoBingo, number>
  /** Só na carta completa. */
  verso?: LinhaDoVerso[]
}

/** A carta guardada no Bingo Book de alguém: `bingoCartas/{personagem}_{alvo}`. */
export interface CartaNoBingoBook {
  id: string
  tableId: string
  /** O personagem dono do Bingo Book. */
  characterId: string
  ownerUid: string
  alvo: string
  carta: CartaBingo
  completa: boolean
  origem: 'mestre' | 'saber'
  entregueEm: number
  atualizadaEm: number
}

export function idDaCarta(characterId: string, alvo: string): string {
  return `${characterId}__${alvo}`
}

/* ---------------------------------------------------------------------------
 * A ficha, do jeito que a carta precisa
 * ------------------------------------------------------------------------- */

export interface FichaParaCarta {
  alvo: string
  nome: string
  retrato?: string
  patente?: string
  especialidade?: string
  elementos: string[]
  attributes?: Partial<Attributes>
  modifiers: Modifiers
  proficiencia: number
  /** Perícias/treinos (Taijutsu, Ninjutsu, Genjutsu, Bukijutsu...). */
  treinos: string[]
  resistencias: AttributeKey[]
  pvMax: number
  ca: number
  chakraMax?: number
  /** Em metros, quando se sabe. */
  deslocamento?: number
}

function semAcento(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

const ZERO: Modifiers = { strength: 0, dexterity: 0, constitution: 0, intelligence: 0, wisdom: 0, charisma: 0 }

export function fichaDoPersonagem(c: Character): FichaParaCarta {
  const classe = CLASSES.find((k) => k.id === c.classId)
  return {
    alvo: chaveDoAlvo('character', c.id),
    nome: c.name,
    retrato: c.imageUrl || c.tokenUrl || undefined,
    patente: c.description?.rank?.trim() || undefined,
    especialidade: classe?.name,
    elementos: c.elements ?? [],
    attributes: c.attributes,
    modifiers: c.modifiers ?? ZERO,
    proficiencia: c.proficiencyBonus ?? 2,
    treinos: c.proficiencies ?? [],
    resistencias: classe?.savingThrows ?? [],
    pvMax: c.hp?.max ?? 0,
    ca: c.armorClass ?? 10,
    chakraMax: c.chakra?.max,
  }
}

/** Palavras-chave dos jutsus e golpes contam como treino para NPC e criatura,
 * que não têm lista de perícias completa. */
function treinosDoNpc(n: NPC, pericias: string[]): string[] {
  const t = new Set(pericias)
  for (const j of n.jutsus ?? []) {
    const k = semAcento(`${j.name} ${j.details ?? ''}`)
    if (k.includes('taijutsu')) t.add('Taijutsu')
    if (k.includes('ninjutsu') || k.includes('liberacao')) t.add('Ninjutsu')
    if (k.includes('genjutsu')) t.add('Genjutsu')
    if (k.includes('bukijutsu')) t.add('Bukijutsu')
  }
  if ((n.attacks ?? []).length > 0 || n.attacksText?.trim()) t.add('Taijutsu')
  if ((n.weapons ?? []).length > 0) t.add('Bukijutsu')
  return [...t]
}

function metros(texto: string | undefined): number | undefined {
  const m = (texto ?? '').match(/(\d+(?:[.,]\d+)?)\s*m/)
  return m ? Number(m[1].replace(',', '.')) : undefined
}

export function fichaDoNpc(n: NPC, chave = chaveDoAlvo('npc', n.id)): FichaParaCarta {
  const leitura = lerCriatura(n)
  const modifiers = Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, modificadorDa(n, k)])) as Modifiers
  return {
    alvo: chave,
    nome: n.name,
    retrato: n.imageUrl || n.tokenUrl || undefined,
    elementos: n.elements ?? [],
    attributes: n.attributes,
    modifiers,
    proficiencia: proficienciaDa(n),
    treinos: treinosDoNpc(
      n,
      leitura.pericias.map((p) => p.nome),
    ),
    resistencias: leitura.resistencias,
    pvMax: n.hp?.max ?? 0,
    ca: n.armorClass ?? 10,
    chakraMax: n.chakra?.max,
    deslocamento: metros(leitura.deslocamento),
  }
}

export function fichaDaCriatura(e: BestiaryEntry): FichaParaCarta {
  const npc = { ...npcDaCriatura(e, e.tableId), id: e.id } as NPC
  return { ...fichaDoNpc(npc, chaveDoAlvo('criatura', e.id)), especialidade: e.description?.split(/[.\n]/)[0]?.trim() || undefined }
}

/* ---------------------------------------------------------------------------
 * Gráfico: de 1 a 5, em meios
 * ------------------------------------------------------------------------- */

const treinado = (f: FichaParaCarta, pericia: string) => f.treinos.some((t) => semAcento(t) === semAcento(pericia))

/** O bônus de cada eixo: o atributo-chave + a proficiência se treinado. */
export function bonusDosEixos(f: FichaParaCarta): Record<EixoBingo, number> {
  const m = f.modifiers
  const p = f.proficiencia
  return {
    taijutsu: Math.max(m.strength, m.dexterity) + (treinado(f, 'Taijutsu') ? p : 0),
    ninjutsu: m.intelligence + (treinado(f, 'Ninjutsu') ? p : 0),
    genjutsu: m.wisdom + (treinado(f, 'Genjutsu') ? p : 0),
    ferramentas: Math.max(m.dexterity, m.strength) + (treinado(f, 'Bukijutsu') ? p : Math.floor(p / 2)),
    resistencia: m.constitution + (f.resistencias.includes('constitution') ? p : 0) + (f.ca >= 16 ? 1 : 0),
  }
}

/** Bônus 0 → 1; bônus +11 (o teto de um nível 20) → 5. Em passos de meio. */
export function notaDoBonus(bonus: number): number {
  const n = Math.round((1 + (bonus * 4) / 11) * 2) / 2
  return Math.min(5, Math.max(1, n))
}

export function graficoDaFicha(f: FichaParaCarta, ajuste?: Partial<Record<EixoBingo, number>>): Record<EixoBingo, number> {
  const b = bonusDosEixos(f)
  return Object.fromEntries(
    EIXOS.map((e) => {
      const manual = ajuste?.[e]
      return [e, manual !== undefined && Number.isFinite(manual) ? Math.min(5, Math.max(1, Math.round(manual * 2) / 2)) : notaDoBonus(b[e])]
    }),
  ) as Record<EixoBingo, number>
}

/* ---------------------------------------------------------------------------
 * Verso: números viram frases
 * ------------------------------------------------------------------------- */

/** Em qual degrau (1 a 5) o valor cai, dados os 4 limites. */
export function degrau(valor: number, limites: readonly [number, number, number, number]): number {
  let n = 1
  for (const l of limites) if (valor > l) n++
  return n
}

const LINHAS: {
  chave: string
  rotulo: string
  limites: [number, number, number, number]
  textos: [string, string, string, string, string]
}[] = [
  { chave: 'vigor', rotulo: 'Vigor', limites: [15, 40, 80, 140], textos: ['Cai com poucos golpes', 'Aguenta alguns golpes', 'Difícil de derrubar', 'Resiste como uma muralha', 'Parece impossível de derrubar'] },
  { chave: 'defesa', rotulo: 'Guarda', limites: [11, 13, 15, 17], textos: ['Guarda aberta', 'Guarda atenta', 'Difícil de acertar', 'Raramente é atingido', 'Quase intocável'] },
  { chave: 'chakra', rotulo: 'Chakra', limites: [20, 50, 100, 160], textos: ['Chakra escasso', 'Reserva comum', 'Reserva generosa', 'Reserva vasta', 'Chakra monstruoso'] },
]

const ATRIBUTOS_NO_VERSO: { k: AttributeKey; rotulo: string; textos: [string, string, string, string, string] }[] = [
  { k: 'strength', rotulo: 'Força', textos: ['Fraco', 'Força comum', 'Forte', 'Muito forte', 'Força descomunal'] },
  { k: 'dexterity', rotulo: 'Agilidade', textos: ['Reflexos lentos', 'Reflexos comuns', 'Ágil', 'Muito ágil', 'Rápido como um raio'] },
  { k: 'constitution', rotulo: 'Fôlego', textos: ['Cansa rápido', 'Fôlego comum', 'Resistente', 'Muito resistente', 'Incansável'] },
  { k: 'intelligence', rotulo: 'Intelecto', textos: ['Pouco astuto', 'Mente comum', 'Astuto', 'Brilhante', 'Gênio'] },
  { k: 'wisdom', rotulo: 'Percepção', textos: ['Distraído', 'Atento', 'Perspicaz', 'Muito perspicaz', 'Nada lhe escapa'] },
]

const DESLOCAMENTO = { limites: [6, 9, 12, 18] as [number, number, number, number], textos: ['Lento', 'Passo comum', 'Rápido', 'Muito rápido', 'Veloz demais para seguir'] }

export function versoDaFicha(f: FichaParaCarta): LinhaDoVerso[] {
  const linhas: LinhaDoVerso[] = []
  const valores: Record<string, number | undefined> = { vigor: f.pvMax, defesa: f.ca, chakra: f.chakraMax }
  for (const l of LINHAS) {
    const v = valores[l.chave]
    if (v === undefined || !Number.isFinite(v) || v <= 0) continue
    const n = degrau(v, l.limites)
    linhas.push({ chave: l.chave, rotulo: l.rotulo, nivel: n, texto: l.textos[n - 1] })
  }
  for (const a of ATRIBUTOS_NO_VERSO) {
    // Sem a pontuação, volta do modificador (10 + 2×mod).
    const valor = f.attributes?.[a.k] ?? 10 + 2 * f.modifiers[a.k]
    const n = degrau(valor, [7, 11, 15, 19])
    linhas.push({ chave: a.k, rotulo: a.rotulo, nivel: n, texto: a.textos[n - 1] })
  }
  if (f.deslocamento) {
    const n = degrau(f.deslocamento, DESLOCAMENTO.limites)
    linhas.push({ chave: 'deslocamento', rotulo: 'Mobilidade', nivel: n, texto: DESLOCAMENTO.textos[n - 1] })
  }
  return linhas
}

/* ---------------------------------------------------------------------------
 * A foto
 * ------------------------------------------------------------------------- */

/** Monta a carta. `quem` traz nome e retrato das relações (sem ficha, a
 * relação some — o alvo pode ter sido apagado). */
export function montarCarta(
  f: FichaParaCarta,
  perfil: PerfilBingo | undefined,
  completa: boolean,
  quem: (alvo: string) => { nome: string; retrato?: string } | undefined,
): CartaBingo {
  const relacoes: RelacaoNaCarta[] = []
  for (const r of perfil?.relacoes ?? []) {
    const q = quem(r.alvo)
    if (!q || r.alvo === f.alvo) continue
    relacoes.push({ alvo: r.alvo, nome: q.nome, tipo: r.tipo.trim(), ...(q.retrato ? { retrato: q.retrato } : {}) })
  }
  const pais = paisDoBingo(perfil?.pais) ? perfil?.pais : undefined
  const vila = vilaDoBingo(perfil?.vila) ? perfil?.vila : undefined
  const texto = (s: string | undefined) => s?.trim() || undefined
  const carta: CartaBingo = {
    alvo: f.alvo,
    nome: f.nome,
    elementos: f.elementos,
    relacoes: relacoes.slice(0, 3),
    grafico: graficoDaFicha(f, perfil?.grafico),
  }
  const extras: Partial<CartaBingo> = {
    retrato: f.retrato,
    patente: texto(perfil?.patente) ?? f.patente,
    especialidade: texto(perfil?.especialidade) ?? f.especialidade,
    pais,
    vila,
    notas: texto(perfil?.notas),
    verso: completa ? versoDaFicha(f) : undefined,
  }
  for (const [k, v] of Object.entries(extras)) if (v !== undefined) (carta as unknown as Record<string, unknown>)[k] = v
  return carta
}

/* ---------------------------------------------------------------------------
 * Quem tem Bingo Book
 * ------------------------------------------------------------------------- */

/** O Mestre Estrategista já começa com o Bingo Book liberado (mesmo vazio) e
 * tem vantagem nos testes que valem carta. */
export function ehEstrategista(c: Pick<Character, 'classId'> | undefined | null): boolean {
  return c?.classId === 'strategist'
}

/** Sucesso por 5 ou mais (ou 20 natural) dá a carta completa, com o verso. */
export function cartaCompleta(valeu: number, total: number, cd: number): boolean {
  return valeu === 20 || total >= cd + 5
}

/** O pentágono: pontos (0..1) de cada eixo, começando no topo e girando no
 * sentido horário — Taijutsu, Ninjutsu, Ferramentas, Resistência, Genjutsu. */
export function pontosDoPentagono(
  notas: Record<EixoBingo, number> | null,
  cx: number,
  cy: number,
  raio: number,
  escala = 1,
): [number, number][] {
  return EIXOS.map((e, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const r = raio * (notas ? notas[e] / 5 : escala)
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]
  })
}
