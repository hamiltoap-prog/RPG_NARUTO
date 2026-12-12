/**
 * Gerador da gente comum: do molde (data/genteComum) para uma ficha jogável.
 *
 * As contas são as de um personagem (`gerarNPC`): atributos pelo arranjo,
 * PV e chakra pela classe-molde, proficiência e Pontos de Resistência pelo
 * nível, jutsus só para quem tem treino ninja. O que muda é o resto, que vem
 * do tipo e do país: armas e golpes prontos, armadura e CA, perícias com o
 * bônus já somado, os traços do tipo e o traço da terra, o que a pessoa
 * vende, aparência, jeito e imagem.
 *
 * A ficha sai no formato do bestiário (kind 'npc'), então guarda, edita e
 * vai para a mesa pelos mesmos caminhos de uma criatura — e o encontro
 * sorteado vira ficha temporária do mesmo jeito que um bando de lobos.
 *
 * Tudo aqui é função pura com `rng`, para a checagem repetir o sorteio.
 */
import { CLANS } from '../data/clans'
import { CLASSES } from '../data/classes'
import {
  CULTURAS,
  CULTURA_NEUTRA,
  GRUPOS_DE_GENTE,
  IMAGENS_DA_GENTE,
  NOMES,
  NOMES_DO_TRAJE,
  NOME_DA_EXPERIENCIA,
  NOME_DA_POSTURA,
  PERSONALIDADES,
  SOBRENOMES,
  TIPOS_DE_GENTE,
} from '../data/genteComum'
import type { CulturaDoPais, GrupoDeGente, Postura, TipoDeGente, Traje } from '../data/genteComum'
import { PAISES } from '../data/mundo'
import { SKILLS } from '../data/skills'
import { WEAPONS } from '../data/equipment'
import { applyStartingPicks, armorClassFor, bundleSize, isThrowable } from './equipment'
import type { StartingPick } from './equipment'
import { effectiveElements } from './jutsuAccess'
import { ARRANJO_DO_CIVIL, gerarNPC } from './npcRapido'
import { newId } from './id'
import type { RegiaoId } from './encontros'
import type { AttributeKey, BestiaryEntry, Clan, NpcAttack, Weapon } from '../types'

type Rng = () => number

export type FichaDePessoa = Omit<BestiaryEntry, 'id' | 'tableId' | 'createdAt'>
export type Sexo = 'm' | 'f'

/** Pasta onde a gente comum fica guardada, por país. */
export const PASTA_DA_GENTE = 'Gente comum'
export const PASTA_DAS_IMAGENS = '/gente/'

function sortear<T>(rng: Rng, lista: readonly T[]): T {
  return lista[Math.min(lista.length - 1, Math.floor(rng() * lista.length))]
}

function entre(rng: Rng, [min, max]: readonly [number, number]): number {
  return min + Math.floor(rng() * (max - min + 1))
}

function limitar(n: number, [min, max]: readonly [number, number]): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

export function tipoDeGente(id: string | undefined): TipoDeGente | undefined {
  return TIPOS_DE_GENTE.find((t) => t.id === id)
}

export function culturaDoPais(pais: string | undefined): CulturaDoPais {
  return (pais && CULTURAS[pais]) || CULTURA_NEUTRA
}

export function nomeDoPais(pais: string | undefined): string {
  return PAISES.find((p) => p.id === pais)?.nome ?? ''
}

/** "Gente comum/País do Vento" (ou só "Gente comum", sem país). */
export function pastaDaGente(pais: string | undefined): string {
  const nome = nomeDoPais(pais)
  return nome ? `${PASTA_DA_GENTE}/${nome}` : PASTA_DA_GENTE
}

/**
 * O nome do tipo para aquela pessoa: no sexo dela ("Anfitrião"/"Anfitriã") e
 * na terra dela (o salteador do deserto é "Saqueador das dunas"). Sem sexo
 * (no catálogo), o nome geral.
 */
export function nomeDoTipo(
  tipo: Pick<TipoDeGente, 'nome' | 'nomePorTraje' | 'nomePorSexo'>,
  traje: Traje | undefined,
  sexo?: Sexo,
): string {
  return (sexo && tipo.nomePorSexo?.[sexo]) || (traje && tipo.nomePorTraje?.[traje]) || tipo.nome
}

/** O tipo existe naquele país? (O pirata só no mar, o minerador só nas terras de pedra.) */
export function tipoCabeNoPais(tipo: Pick<TipoDeGente, 'trajes'>, pais: string | undefined): boolean {
  if (!tipo.trajes || !pais) return true
  return tipo.trajes.includes(culturaDoPais(pais).traje)
}

export type Patamar = 'fraco' | 'comum' | 'forte'
export const NOME_DO_PATAMAR: Record<Patamar, string> = { fraco: 'Fraco', comum: 'Comum', forte: 'Forte' }

/** O nível do tipo em cada patamar: o mais fraco, o do meio e o mais forte. */
export function nivelDoPatamar(tipo: Pick<TipoDeGente, 'niveis'>, patamar: Patamar): number {
  const [min, max] = tipo.niveis
  if (patamar === 'fraco') return min
  if (patamar === 'forte') return max
  return Math.round((min + max) / 2)
}

/* ------------------------------------------------------------------- imagens */

/**
 * As imagens de um tipo num país: as do próprio país, se ele tem board;
 * senão, as neutras (que valem para todo país sem imagens próprias).
 */
export function imagensDaPessoa(tipoId: string, pais?: string): { url: string; sexo: 'm' | 'f' | 'x'; doPais: boolean }[] {
  const tentativas = [pais ? { chave: `${tipoId}@${pais}`, arquivo: `${tipoId}-${pais}`, doPais: true } : null, { chave: tipoId, arquivo: tipoId, doPais: false }]
  for (const t of tentativas) {
    if (!t) continue
    const lista = IMAGENS_DA_GENTE[t.chave] ?? []
    if (lista.length > 0) return lista.map((sexo, i) => ({ url: `${PASTA_DAS_IMAGENS}${t.arquivo}-${i + 1}.webp`, sexo, doPais: t.doPais }))
  }
  return []
}

/** Sorteia a imagem da pessoa, do sexo dela quando dá. Sem imagem, `undefined`. */
export function imagemDaPessoa(tipoId: string, pais: string | undefined, sexo: Sexo | undefined, rng: Rng = Math.random): string | undefined {
  const todas = imagensDaPessoa(tipoId, pais)
  if (todas.length === 0) return undefined
  const doSexo = todas.filter((x) => x.sexo === 'x' || !sexo || x.sexo === sexo)
  return sortear(rng, doSexo.length > 0 ? doSexo : todas).url
}

/**
 * Tipos de cara parecida. São 2 a 5 imagens por tipo e país; num bando de
 * cinco salteadores, a partir do quarto a imagem repetiria. Quando as do
 * próprio tipo acabam, o retrato vem de um vizinho da mesma família (um
 * brutamontes ou gatuno do mesmo país passa bem por salteador), antes de
 * repetir alguém.
 */
export const FAMILIAS_DE_IMAGEM: readonly (readonly string[])[] = [
  ['salteador', 'arqueiro-de-emboscada', 'brutamontes', 'chefe-de-bando', 'gatuno', 'contrabandista', 'pirata', 'batedor-de-carteira', 'golpista'],
  ['ex-genin-bandido', 'ladrao-ninja', 'mercenario-ninja', 'nukenin', 'assassino', 'cacador-de-recompensas', 'espiao', 'informante'],
  ['genin-em-missao', 'patrulha-ninja', 'ninja-a-paisana', 'ninja-aposentado', 'mestre-de-dojo'],
  ['guarda-da-cidade', 'capitao-da-guarda', 'guarda-costas', 'guarda-do-daimyo', 'samurai', 'coletor-de-impostos'],
  ['vendedor-ambulante', 'mercador-de-caravana', 'lojista-de-armas', 'mercador-rico', 'penhorista', 'boticario', 'estalajadeiro', 'dono-de-casa-de-cha', 'anfitria', 'nobre'],
  ['campones', 'pescador', 'cacador', 'minerador', 'artesao', 'barqueiro', 'ferreiro', 'mensageiro', 'artista-de-rua', 'curandeiro', 'orfao'],
  ['monge', 'peregrino', 'sacerdotisa', 'curandeiro'],
]

/** Os vizinhos de imagem de um tipo, sem ele mesmo e sem repetir. */
export function parentesDeImagem(tipoId: string): string[] {
  const vistos = new Set<string>([tipoId])
  const saida: string[] = []
  for (const fam of FAMILIAS_DE_IMAGEM) {
    if (!fam.includes(tipoId)) continue
    for (const t of fam) {
      if (vistos.has(t)) continue
      vistos.add(t)
      saida.push(t)
    }
  }
  return saida
}

export interface ImagemEscolhida {
  url: string
  sexo: 'm' | 'f' | 'x'
}

/**
 * A imagem de uma pessoa nova sem repetir as que já estão em uso.
 *
 * Ordem de busca, parando na primeira que tiver imagem livre:
 *  1. o próprio tipo, no país (ou as neutras, se o país não tem board);
 *  2. os vizinhos de cara parecida, no país — o jeito da terra continua;
 *  3. o próprio tipo nas neutras ("Regiões diversas"), depois os vizinhos.
 * Em cada passo vale primeiro o sexo pedido. Sem sexo fixo (`trocaSexo`),
 * uma imagem livre do outro sexo serve, e a pessoa vira desse sexo — melhor
 * que repetir rosto. Tudo usado: repete uma do próprio tipo.
 */
export function escolherImagem(
  tipoId: string,
  pais: string | undefined,
  sexo: Sexo | undefined,
  rng: Rng,
  usadas: ReadonlySet<string> = new Set(),
  trocaSexo = false,
): ImagemEscolhida | undefined {
  const proprias = imagensDaPessoa(tipoId, pais)
  const parentes = parentesDeImagem(tipoId)
  const etapas: { url: string; sexo: 'm' | 'f' | 'x' }[][] = [proprias, ...parentes.map((t) => imagensDaPessoa(t, pais))]
  if (proprias.some((x) => x.doPais)) etapas.push(imagensDaPessoa(tipoId), ...parentes.map((t) => imagensDaPessoa(t)))
  const doSexo = (x: { sexo: string }) => x.sexo === 'x' || !sexo || x.sexo === sexo
  for (const etapa of etapas) {
    const livres = etapa.filter((x) => !usadas.has(x.url))
    const certas = livres.filter(doSexo)
    if (certas.length > 0) return sortear(rng, certas)
    if (trocaSexo && livres.length > 0) return sortear(rng, livres)
  }
  if (proprias.length === 0) return undefined
  const certas = proprias.filter(doSexo)
  return sortear(rng, certas.length > 0 ? certas : proprias)
}

/** Quantas imagens o tipo já tem (neutras + de todos os países). */
export function imagensDoTipo(tipoId: string): number {
  return Object.entries(IMAGENS_DA_GENTE)
    .filter(([k]) => k === tipoId || k.startsWith(`${tipoId}@`))
    .reduce((s, [, v]) => s + v.length, 0)
}

/* --------------------------------------------------------------------- nomes */

export function sortearNome(rng: Rng, traje: Traje, sexo: Sexo, comSobrenome = false): string {
  const lista = [...NOMES[sexo], ...(NOMES_DO_TRAJE[traje]?.[sexo] ?? [])]
  const nome = sortear(rng, lista)
  return comSobrenome ? `${nome} ${sortear(rng, SOBRENOMES)}` : nome
}

/* ------------------------------------------------------------------- a ficha */

export interface PedidoDePessoa {
  tipoId: string
  pais?: string
  /** Sem nível, o do meio da faixa do tipo. Fora da faixa, é puxado para dentro. */
  nivel?: number
  sexo?: Sexo
  /** Sem nome, um é sorteado do país. */
  nome?: string
  /** Clãs da mesa (para o ninja da região); sem eles, os do manual. */
  clas?: readonly Clan[]
  /** Imagens já em uso (na mesa, no mesmo encontro): só repete se não houver outra. */
  evitarImagens?: ReadonlySet<string>
  rng?: Rng
}

const ZERO = { strength: 0, dexterity: 0, constitution: 0, intelligence: 0, wisdom: 0, charisma: 0 }

function comSinal(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`
}

/** Dado + modificador no formato que o rolador aceita ("1d8+3"). */
function danoCom(dado: string, mod: number): string {
  return mod === 0 ? dado : `${dado}${comSinal(mod)}`
}

/** Força para golpe corpo a corpo, Destreza para arma de distância, a melhor das duas com Acuidade. */
function atributoDaArma(w: Pick<Weapon, 'properties' | 'name'>, mods: Record<AttributeKey, number>): AttributeKey {
  const p = w.properties ?? ''
  const distancia = /Alcance \(/i.test(p) && !/Arremesso/i.test(p)
  if (distancia) return 'dexterity'
  if (/Acuidade|Arremesso/i.test(p)) return mods.dexterity > mods.strength ? 'dexterity' : 'strength'
  return 'strength'
}

/** O dado de dano desarmado da classe no nível (o "(1d4)" no fim da linha do Taijutsu). */
function dadoDesarmado(classeId: string, nivel: number): string {
  const classe = CLASSES.find((c) => c.id === classeId)
  let dado = '1d2'
  for (const p of classe?.progression ?? []) {
    if (p.level > nivel) break
    const m = p.features.match(/\((\d+d\d+)\)\s*$/)
    if (m) dado = m[1]
  }
  return dado
}

/** Características da classe-molde até o nível (só os nomes, sem os aumentos de atributo). */
function caracteristicasDaClasse(classeId: string, nivel: number): string[] {
  const classe = CLASSES.find((c) => c.id === classeId)
  const nomes: string[] = []
  for (const p of classe?.progression ?? []) {
    if (p.level > nivel) break
    for (const parte of p.features.split(/,\s*(?![^(]*\))/)) {
      // Tira o dado de dano e o custo em PC; fica o nome ("Postura de Taijutsu (2)").
      const nome = parte.replace(/\s*\((\d+d\d+|[^)]*\bPC\b[^)]*|Dado de [^)]*)\)/g, '').trim()
      // "—" é linha da tabela sem característica nova.
      if (nome && /[a-zà-ú]/i.test(nome) && !/aumento de atributo/i.test(nome) && !nomes.includes(nome)) nomes.push(nome)
    }
  }
  return nomes
}

/** O clã de quem tem treino ninja: às vezes um clã da região, quase sempre Sem Clã. */
function claDaPessoa(rng: Rng, tipo: TipoDeGente, cultura: CulturaDoPais, clas: readonly Clan[]): Clan {
  const semCla = clas.find((c) => c.id === 'sem_cla') ?? CLANS.find((c) => c.id === 'sem_cla')!
  if (tipo.experiencia === 'ninja') {
    const locais = cultura.clas.map((id) => clas.find((c) => c.id === id)).filter((c): c is Clan => Boolean(c))
    if (locais.length > 0 && rng() < 0.25) return sortear(rng, locais)
  }
  // Sem Clã: o +2 vai para o atributo que o tipo mais usa (o padrão do
  // manual põe em Carisma, o que deixaria o ferreiro charmoso e fraco).
  return { ...semCla, bonuses: { ...ZERO, [tipo.atributos[0] ?? 'charisma']: 2 } }
}

/** As armas que a pessoa leva: uma para quem não luta, duas para quem luta. */
function sortearArmas(rng: Rng, tipo: TipoDeGente): StartingPick[] {
  const lista = [...tipo.armas]
  const quantas = tipo.experiencia === 'civil' ? Math.min(1, lista.length) : Math.min(2, lista.length)
  const picks: StartingPick[] = []
  for (let i = 0; i < quantas; i++) {
    const nome = lista.splice(Math.floor(rng() * lista.length), 1)[0]
    const entrada = WEAPONS.find((w) => w.name === nome)
    if (!entrada) continue
    const maco = bundleSize(nome)
    // Quem luta anda com um punhado de arma de arremesso.
    const quantidade = isThrowable(entrada.properties) && tipo.experiencia !== 'civil' ? Math.max(maco * 2, 5) : maco
    picks.push({ kind: 'weapon', name: nome, quantity: quantidade })
  }
  return picks
}

export function gerarPessoa(p: PedidoDePessoa): FichaDePessoa | null {
  const tipo = tipoDeGente(p.tipoId)
  if (!tipo) return null
  const rng = p.rng ?? Math.random
  const cultura = culturaDoPais(p.pais)
  const traje = cultura.traje
  const nivel = limitar(p.nivel ?? (tipo.niveis[0] + tipo.niveis[1]) / 2, tipo.niveis)
  // A imagem sai antes do nome: se só sobrou rosto livre do outro sexo, a
  // pessoa vira desse sexo (quando o mestre não fixou um).
  const sexoSorteado: Sexo = p.sexo ?? (rng() < 0.5 ? 'm' : 'f')
  const imagem = escolherImagem(tipo.id, p.pais, sexoSorteado, rng, p.evitarImagens, !p.sexo)
  const sexo: Sexo = !p.sexo && imagem && imagem.sexo !== 'x' ? imagem.sexo : sexoSorteado
  const rico = tipo.id === 'nobre' || tipo.id === 'mercador-rico'
  const nomeProprio = p.nome?.trim() || sortearNome(rng, traje, sexo, rico)
  const nomeTipo = nomeDoTipo(tipo, traje, sexo)
  const clas = p.clas && p.clas.length > 0 ? p.clas : CLANS
  const clan = claDaPessoa(rng, tipo, cultura, clas)
  const classeId = sortear(rng, tipo.classes)
  const ninja = tipo.experiencia === 'ninja'

  const ficha = gerarNPC({
    tableId: '',
    ownerUid: '',
    name: nomeProprio,
    level: nivel,
    clan,
    classId: classeId,
    rng,
    escolhas: {
      ordemDosAtributos: tipo.atributos,
      arranjo: tipo.experiencia === 'civil' ? ARRANJO_DO_CIVIL : undefined,
      // Ninja: a afinidade mais comum do país. Os outros não usam chakra em jutsu.
      elementos: ninja ? (cultura.elementos.length > 0 ? [sortear(rng, cultura.elementos)] : undefined) : [],
      jutsus: ninja ? undefined : [],
      equipamento: 'nenhum',
    },
  })

  // Equipamento do tipo: armas, uma armadura possível e a tralha.
  const picks: StartingPick[] = [
    ...sortearArmas(rng, tipo),
    ...(tipo.armaduras && tipo.armaduras.length > 0 ? [{ kind: 'armor' as const, name: sortear(rng, tipo.armaduras), quantity: 1 }] : []),
    ...tipo.itens.map((nome) => ({ kind: 'gear' as const, name: nome, quantity: 1 })),
  ]
  const equipamento = applyStartingPicks(picks)
  const mods = ficha.modifiers
  const prof = ficha.proficiencyBonus
  const ca = armorClassFor({ modifiers: mods, proficiencyBonus: prof }, equipamento.armor)

  // Golpes prontos: uma linha por arma, com bônus e dano já somados.
  const golpes: NpcAttack[] = []
  const linhasDeAtaque: string[] = []
  for (const w of equipamento.weapons) {
    if (!/\d+d\d+/.test(w.damage)) continue // a rede não fere: fica na tralha
    const attr = atributoDaArma(w, mods)
    const bonus = prof + mods[attr]
    const dano = danoCom(w.damage, mods[attr])
    golpes.push({ id: newId(), name: w.name, bonus, damage: dano, damageType: w.damageType, note: w.properties })
    linhasDeAtaque.push(`${w.name}: ${comSinal(bonus)} para acertar, ${dano} ${(w.damageType ?? '').toLowerCase()}.${w.properties ? ` ${w.properties}.` : ''}`)
  }
  if (golpes.length === 0 || classeId === 'taijutsu_specialist') {
    const dado = dadoDesarmado(classeId, nivel)
    const bonus = prof + mods.strength
    const dano = danoCom(dado, mods.strength)
    const nome = classeId === 'taijutsu_specialist' ? 'Golpe desarmado' : 'Soco'
    golpes.push({ id: newId(), name: nome, bonus, damage: dano, damageType: 'Contusão' })
    linhasDeAtaque.push(`${nome}: ${comSinal(bonus)} para acertar, ${dano} contusão.`)
  }

  // Perícias do tipo (e as do clã), com o bônus já somado.
  const pericias = [...new Set([...tipo.pericias, ...clan.skillProficiencies])]
    .map((nome) => {
      const s = SKILLS.find((x) => x.name === nome)
      return s ? `${nome} ${comSinal(prof + mods[s.attribute])}` : nome
    })
    .join(', ')

  const tracos = [...tipo.tracos]
  if (cultura.traco) tracos.push(cultura.traco)
  const daClasse = tipo.experiencia === 'civil' ? [] : caracteristicasDaClasse(classeId, nivel)
  const nomeDaClasse = CLASSES.find((c) => c.id === classeId)?.name ?? classeId
  const caracteristicas = [
    ...tracos,
    ...(daClasse.length > 0 ? [`Da classe (${nomeDaClasse}, até o nível ${nivel}): ${daClasse.join(', ')}.`] : []),
  ].join('\n')

  const ryo = entre(rng, tipo.ryo)
  const vende = tipo.vende === 'do-pais' ? cultura.mercadorias.join(', ') : tipo.vende
  const personalidade = sortear(rng, PERSONALIDADES)
  const pais = nomeDoPais(p.pais)

  const tralha = [
    ...equipamento.weapons.map((w) => `${w.name}${(w.quantity ?? 1) > 1 ? ` ×${w.quantity}` : ''}`),
    ...equipamento.armor.map((a) => a.name),
    ...equipamento.equipment.map((i) => `${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`),
    `${ryo} ryo`,
  ].join(', ')

  const descricao = [
    tipo.resumo,
    `Aparência: ${cultura.aparencia}.`,
    `Jeito: ${personalidade}.`,
    `${tipo.experiencia === 'civil' ? 'Diante do perigo' : 'Em combate'}: ${tipo.comoAge}`,
  ].join('\n')

  const notas = [
    `Gente comum: ${nomeTipo}${pais ? `, ${pais}` : ''}.`,
    `${NOME_DA_EXPERIENCIA[tipo.experiencia]} · nível ${nivel} · ${NOME_DA_POSTURA[tipo.postura].toLowerCase()} · molde ${nomeDaClasse}.`,
    vende ? `Vende: ${vende}.` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const elementos = ninja ? effectiveElements(clan, ficha.elements) : []

  return {
    kind: 'npc',
    name: `${nomeProprio} (${nomeTipo})`,
    imageUrl: imagem?.url,
    description: descricao,
    armorClass: ca,
    hp: { ...ficha.hp },
    resistancePoints: ficha.resistancePoints,
    attackModifier: golpes[0].bonus,
    attacks: golpes,
    attacksText: linhasDeAtaque.join('\n'),
    skills: pericias,
    specialFeatures: caracteristicas,
    notes: notas,
    sourceId: `gente:${tipo.id}`,
    attributes: ficha.attributes,
    modifiers: ficha.modifiers,
    level: nivel,
    chakra: tipo.experiencia === 'civil' ? { current: 0, max: 0 } : { ...ficha.chakra },
    elements: elementos.length > 0 ? elementos : undefined,
    jutsus: ninja ? ficha.jutsus : undefined,
    gearText: tralha,
    folder: pastaDaGente(p.pais),
  }
}

/* ------------------------------------------------------------- os encontros */

/** Quão comum é gente (e não bicho) em cada região, quando o sorteio é "os dois". */
export const CHANCE_DE_GENTE: Record<RegiaoId, number> = {
  cidade: 0.9,
  estrada: 0.7,
  campos: 0.45,
  floresta: 0.35,
  montanha: 0.3,
  'agua-doce': 0.3,
  mar: 0.4,
  deserto: 0.35,
  neve: 0.25,
  cavernas: 0.35,
}

export interface ParticipanteDoEncontro {
  tipoId: string
  nivel: number
  /** Quem manda no grupo. */
  lider?: boolean
}

export interface EncontroDeGente {
  grupoId: string
  nome: string
  descricao: string
  postura: Postura
  pais?: string
  participantes: ParticipanteDoEncontro[]
}

export function grupoDeGente(id: string | undefined): GrupoDeGente | undefined {
  return GRUPOS_DE_GENTE.find((g) => g.id === id)
}

export function nomeDoGrupo(g: Pick<GrupoDeGente, 'nome' | 'nomePorTraje'>, pais: string | undefined): string {
  const traje = pais ? culturaDoPais(pais).traje : undefined
  return (traje && g.nomePorTraje?.[traje]) || g.nome
}

export type HumorDaGente = 'inimigos' | 'paz'
export const NOME_DO_HUMOR: Record<HumorDaGente | 'todos', string> = { todos: 'Todos', inimigos: 'Só inimigos', paz: 'Só gente de paz' }

/** Inimigos são os hostis; gente de paz, os amigáveis e os neutros (caravana, patrulha, informante). */
export function cabeNoHumor(postura: Postura, humor: HumorDaGente | undefined): boolean {
  if (!humor) return true
  return humor === 'inimigos' ? postura === 'hostil' : postura !== 'hostil'
}

/** Os grupos que podem aparecer ali, já com o peso do país e sem os que o mestre tirou. */
export function gruposPossiveis(regiao: RegiaoId, pais?: string, fora: readonly string[] = []): (GrupoDeGente & { peso: number })[] {
  const traje = pais ? culturaDoPais(pais).traje : undefined
  return GRUPOS_DE_GENTE.filter((g) => !fora.includes(g.id))
    .filter((g) => !g.trajes || !traje || g.trajes.includes(traje))
    .map((g) => ({ ...g, peso: (g.regioes[regiao] ?? 0) * (pais ? (g.paises?.[pais] ?? 1) : 1) }))
    .filter((g) => g.peso > 0)
}

/**
 * Os participantes de um grupo, com o nível de cada um.
 *
 * O "alvo" é o nível médio do grupo de jogadores (mais 2 por passo de
 * perigo). O líder fica no alvo; os outros, um ou dois abaixo — sempre
 * dentro da faixa do tipo, então o camponês continua nível 1 e o nukenin
 * nunca sai nível 2. Quando o líder do grupo é forte demais para o alvo
 * (um chefe de bando contra genins de nível 1), quem manda é o mais forte
 * do próprio bando.
 */
export function montarGrupo(rng: Rng, g: GrupoDeGente, alvo: number, pais?: string): ParticipanteDoEncontro[] {
  const lista: ParticipanteDoEncontro[] = []
  const cabe = (id: string) => {
    const t = tipoDeGente(id)
    return t && tipoCabeNoPais(t, pais) ? t : undefined
  }
  const lider = g.lider ? cabe(g.lider) : undefined
  // Líder forte demais para o grupo: fica de fora.
  const liderServe = lider && lider.niveis[0] <= alvo + 2
  if (lider && liderServe) lista.push({ tipoId: lider.id, nivel: limitar(alvo, lider.niveis), lider: true })
  for (const membro of g.membros) {
    const t = cabe(membro.tipo)
    if (!t || t.niveis[0] > alvo + 2) continue
    const quantos = entre(rng, membro.quantos)
    for (let i = 0; i < quantos; i++) lista.push({ tipoId: t.id, nivel: limitar(alvo - 1 - Math.floor(rng() * 2), t.niveis) })
  }
  // Grupo que só tinha o líder e ele não serviu: sai o mais fraco que der.
  if (lista.length === 0 && lider) lista.push({ tipoId: lider.id, nivel: lider.niveis[0], lider: true })
  // Sem líder de verdade: o mais forte do bando assume.
  if (lider && !liderServe && lista.length > 1 && !lista.some((x) => x.lider)) {
    const forte = lista.reduce((a, b) => (b.nivel > a.nivel ? b : a))
    forte.lider = true
    forte.nivel = limitar(forte.nivel + 1, tipoDeGente(forte.tipoId)!.niveis)
  }
  return lista
}

export interface PedidoDeEncontroDeGente {
  regiao: RegiaoId
  pais?: string
  nivelDoGrupo: number
  /** Passos de perigo acima (+) ou abaixo (−); cada passo vale 2 níveis. */
  ajuste?: number
  /** 0 a 100. */
  chance?: number
  fora?: readonly string[]
  humor?: HumorDaGente
  forcar?: boolean
  rng?: Rng
}

function sortearPorPeso<T extends { peso: number }>(rng: Rng, itens: readonly T[]): T | undefined {
  const total = itens.reduce((s, x) => s + x.peso, 0)
  if (total <= 0) return undefined
  let r = rng() * total
  for (const x of itens) {
    r -= x.peso
    if (r < 0) return x
  }
  return itens[itens.length - 1]
}

/** `null` = não houve encontro (a chance não bateu ou ninguém cabe ali). */
export function sortearEncontroDeGente(p: PedidoDeEncontroDeGente): EncontroDeGente | null {
  const rng = p.rng ?? Math.random
  const chance = Math.max(0, Math.min(100, p.chance ?? 50))
  if (!p.forcar && rng() * 100 >= chance) return null
  const g = sortearPorPeso(rng, gruposPossiveis(p.regiao, p.pais, p.fora).filter((x) => cabeNoHumor(x.postura, p.humor)))
  if (!g) return null
  const alvo = Math.max(1, Math.round(p.nivelDoGrupo + 2 * (p.ajuste ?? 0)))
  const participantes = montarGrupo(rng, g, alvo, p.pais)
  if (participantes.length === 0) return null
  return { grupoId: g.id, nome: nomeDoGrupo(g, p.pais), descricao: g.descricao, postura: g.postura, pais: p.pais, participantes }
}

/** "Chefe de bando nv 4 (líder), 3× Salteador de estrada nv 2–3" */
export function resumoDoGrupo(participantes: readonly ParticipanteDoEncontro[], pais?: string): string {
  const traje = pais ? culturaDoPais(pais).traje : undefined
  const grupos = new Map<string, { n: number; niveis: number[]; lider: boolean }>()
  for (const x of participantes) {
    const k = `${x.tipoId}${x.lider ? '*' : ''}`
    const g = grupos.get(k) ?? { n: 0, niveis: [], lider: Boolean(x.lider) }
    g.n++
    g.niveis.push(x.nivel)
    grupos.set(k, g)
  }
  return [...grupos.entries()]
    .sort((a, b) => Number(b[1].lider) - Number(a[1].lider))
    .map(([k, g]) => {
      const t = tipoDeGente(k.replace('*', ''))
      const nome = t ? nomeDoTipo(t, traje) : k
      const min = Math.min(...g.niveis)
      const max = Math.max(...g.niveis)
      const niv = min === max ? `nv ${min}` : `nv ${min}–${max}`
      return `${g.n > 1 ? `${g.n}× ` : ''}${nome} ${niv}${g.lider ? ' (líder)' : ''}`
    })
    .join(', ')
}

/** A pasta da gente comum pela nota da ficha ("Gente comum: Ferreiro, País da Terra."). */
export function pastaPelaNota(notas: string | undefined): string {
  const pais = PAISES.find((p) => (notas ?? '').split('\n')[0]?.includes(`, ${p.nome}.`))
  return pastaDaGente(pais?.id)
}

/** Quem fica na mesa depois do encontro, se o grupo estava perto de uma vila. */
export function ficaPertoDaVila(tipoId: string, postura: Postura): boolean {
  const t = tipoDeGente(tipoId)
  return Boolean(t?.morador) && postura !== 'hostil'
}
