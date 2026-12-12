import { CLASSES } from '../data/classes'
import { PAISES_DO_BINGO, VILAS_DO_BINGO } from './bingo'
import { allJutsus } from './jutsuCatalog'
import { canLearn, clanElements, effectiveElements, ELEMENTS, jutsuElement, maxRankForLevel, normalizeRank, RANKS } from './jutsuAccess'
import type { Rank } from './jutsuAccess'
import { categoryOptions, readStartingEquipment } from './equipment'
import { ARRANJO_DO_CIVIL, gerarNPC, limiteDeJutsus, sortearJutsus } from './npcRapido'
import type { EscolhaDeEquipamento, Rng } from './npcRapido'
import { NOME_DO_FILTRO, RANKS_DE_CRIATURA, TITULO_DO_RANK, caracteristicasDaFicha, familiaDoBicho, gerarCriatura, todasAsFamilias } from './criaturaRapida'
import type { FamiliaDeBicho, FiltroDeJutsu, ProgressaoDaCriatura, RankDeCriatura } from './criaturaRapida'
import { especiesDaTribo } from './especies'
import { idDaTribo, tribosDaMesa } from './tribosDaMesa'
import type { TriboDaCasa } from './tribosDaMesa'
import { newId } from './id'
import { suggestedRank } from '../data/ranks'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, CREATURE_KIND_LABELS } from '../types'
import type { PerfilBingo, RelacaoBingo } from './bingo'
import type { AttributeKey, BestiaryEntry, Character, CharClass, Clan, CreatureKind, JutsuCatalogEntry, SummonCreature } from '../types'

/**
 * Ficha pedida em conversa, montada pelo motor do jogo.
 *
 * A IA **nunca escreve número de ficha**. Ela faz o que o mestre faria ao
 * folhear o livro — escolhe clã, classe, nível, a ordem dos atributos, os
 * elementos, os jutsus e o equipamento — e só entre o que existe nos
 * catálogos. Quem calcula PV, chakra, CA, PR e proficiência é `gerarNPC` (ou
 * `gerarCriatura`), o mesmo motor da criação rápida. Por isso a ficha sai
 * sempre jogável, por mais que a IA erre: o que ela escolher fora da regra é
 * trocado aqui, e a troca fica escrita para o mestre ver.
 *
 * São duas perguntas à IA:
 *  1. **conceito** — quem é: tipo (ninja, civil ou criatura), nome, nível,
 *     vila, clã, classe, atributos, elementos, foco (combate, médico...),
 *     jutsus que a obra dá a ele (personagem canônico) e a parte narrativa;
 *  2. **escolhas** — com o conceito validado, o app calcula os jutsus que a
 *     ficha PODE aprender (rank do nível, clã, afinidade) e as alternativas
 *     do equipamento inicial da classe, e a IA escolhe dentro dessa lista,
 *     puxando para os jutsus do clã e para o foco pedido.
 *
 * Criatura só passa pela primeira: família, rank e espécie bastam para o
 * motor do bestiário, que já sorteia jutsus do tipo certo da família.
 */

/* --- O que a IA devolve --------------------------------------------------- */

export type TipoDeFicha = 'ninja' | 'civil' | 'criatura'

export const FOCOS = [
  'combate',
  'medico',
  'suporte',
  'genjutsu',
  'taijutsu',
  'armas',
  'furtividade',
  'sensor',
  'selamento',
  'invocacao',
  'estrategia',
] as const

export interface NarrativaDaIA {
  titulo: string
  idade: number
  aparencia: string
  personalidade: string
  ideais: string
  vinculos: string
  defeitos: string
  historia: string
  comoLuta: string
}

/** Quem já existe na mesa e pode ser citado no pedido ("filho do Gaara"). */
export interface PersonagemDaMesa {
  /** chaveDoAlvo do Bingo Book: "character_x", "npc_y", "criatura_z". */
  chave: string
  nome: string
  grupo: string
  vila?: string
}

export interface BingoDaIA {
  patente: string
  especialidade: string
  notas: string
  relacoes: { alvo: string; tipo: string; tipoDoOutroLado: string }[]
}

export interface ConceitoDaIA {
  tipo: TipoDeFicha
  nome: string
  nivel: number
  vilaId: string
  claId: string
  classeId: string
  ordemDosAtributos: string[]
  elementos: string[]
  focos: string[]
  jutsusDesejados: string[]
  invocacao: string
  criatura: { familiaId: string; especie: string; rank: string; kind: string }
  narrativa: NarrativaDaIA
  paisId: string
  bingo: BingoDaIA
  /** As invocações com nome próprio (Gamabunta, Pakkun...). */
  invocacoesNomeadas: InvocacaoNomeadaDaIA[]
  /** A tribo que ainda não existe (as doninhas do vento), quando algo acima diz "nova". */
  triboNova: TriboNovaDaIA
  /** Uma ou duas frases para o mestre, explicando as escolhas. */
  resposta: string
}

export interface InvocacaoNomeadaDaIA {
  nome: string
  /** Id da tribo, ou "nova" para a triboNova. */
  triboId: string
  especie: string
  rank: string
  descricao: string
}

export interface TriboNovaDaIA {
  nome: string
  /** A tribo do manual de onde vêm os números. */
  baseId: string
  temperamento: string
  descricao: string
  armasNaturais: { nome: string; tipoDeDano: string; atributo: string }[]
  caracteristicas: { titulo: string; texto: string; rank: string }[]
  sentidos: string
  filtros: string[]
}

export interface EscolhasDaIA {
  jutsus: string[]
  equipamento: { linha: number; opcao: number; nomes: string[] }[]
  comentario: string
}

/* --- Pequenas contas ------------------------------------------------------ */

function semAcento(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

const texto = (x: unknown, max = 600): string => (typeof x === 'string' ? x.trim().slice(0, max) : '')
const lista = (x: unknown): string[] => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string').map((y) => y.trim()) : [])
const curto = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

const NENHUMA = 'nenhuma'
/** A tribo que a IA está criando agora (a triboNova do conceito). */
const NOVA = 'nova'

const TEMPERAMENTOS = ['Bestial', 'Leal', 'Soberano', 'Astuto', 'Incessante'] as const
const TIPOS_DE_DANO = ['cortante', 'perfurante', 'contundente'] as const
const FILTROS = Object.keys(NOME_DO_FILTRO) as FiltroDeJutsu[]

const manuais = () => todasAsFamilias().filter((f) => f.origem === 'manual')
/** As tribos que dão contrato: as do manual, as da fauna da casa e as da mesa. */
const tribosDeContrato = () => todasAsFamilias()

/** Acha pelo id, depois pelo nome (com ou sem acento). */
function acharPor<T extends { id: string }>(itens: readonly T[], valor: string, nome: (t: T) => string): T | undefined {
  const v = semAcento(valor)
  if (!v) return undefined
  return (
    itens.find((t) => semAcento(t.id) === v) ??
    itens.find((t) => semAcento(nome(t)) === v) ??
    itens.find((t) => semAcento(nome(t)).includes(v) || v.includes(semAcento(nome(t))))
  )
}

const PALAVRAS_FRACAS = new Set(['tecnica', 'jutsu', 'no', 'de', 'da', 'do', 'das', 'dos', 'a', 'o', 'e'])

function palavrasDoNome(s: string): string[] {
  return semAcento(s)
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((p) => p && !PALAVRAS_FRACAS.has(p))
}

/**
 * O jutsu do catálogo que um nome cita: igual primeiro; senão, o de nome mais
 * curto que contém todas as palavras ditas ("Clones das Sombras" →
 * "TÉCNICA DE CLONES DAS SOMBRAS", e não a versão "MULTICLONES").
 */
export function acharJutsu(nome: string, catalogo: readonly JutsuCatalogEntry[] = allJutsus()): JutsuCatalogEntry | undefined {
  const alvo = semAcento(nome)
  if (!alvo) return undefined
  const igual = catalogo.find((j) => semAcento(j.name) === alvo)
  if (igual) return igual
  const ditas = palavrasDoNome(nome)
  if (ditas.length === 0) return undefined
  return catalogo
    .filter((j) => {
      const doNome = new Set(palavrasDoNome(j.name))
      return ditas.every((p) => doNome.has(p))
    })
    .sort((a, b) => a.name.length - b.name.length)[0]
}

function ehMedico(j: JutsuCatalogEntry): boolean {
  return /m[eé]dic|cura|curar|regenera/i.test(`${j.keywords} ${j.name}`)
}

/** As marcas que ajudam a IA a escolher pelo foco. */
function marcasDoJutsu(j: JutsuCatalogEntry, clanId: string): string {
  const marcas: string[] = []
  if (j.clanId && j.clanId === clanId) marcas.push('CLÃ')
  if (ehMedico(j)) marcas.push('MÉDICO')
  const el = jutsuElement(j)
  if (el) marcas.push(el.toUpperCase())
  if (/invoca/i.test(j.name)) marcas.push('INVOCAÇÃO')
  if (/selamento|fuinjutsu/i.test(`${j.keywords} ${j.name}`)) marcas.push('SELAMENTO')
  return marcas.length ? ` [${marcas.join(', ')}]` : ''
}

/** Elemento natural de cada país, para a coerência de origem. */
const ELEMENTO_DO_PAIS: Record<string, string> = {
  fogo: 'Fogo',
  vento: 'Vento',
  agua: 'Água',
  terra: 'Terra',
  relampago: 'Relâmpago',
}

/* --- Pergunta 1: o conceito ----------------------------------------------- */

export function instrucoesDoConceito(clas: readonly Clan[], existentes: readonly PersonagemDaMesa[] = []): string {
  const vilas = VILAS_DO_BINGO.map((v) => {
    const pais = PAISES_DO_BINGO.find((p) => p.id === v.paisId)
    const el = v.paisId ? ELEMENTO_DO_PAIS[v.paisId] : undefined
    return `- ${v.id}: ${v.nome}${pais ? ` (${pais.nome})` : ''}${el ? ` — elemento típico: ${el}` : ''}`
  }).join('\n')
  const listaDeClas = clas
    .map((c) => {
      const els = clanElements(c)
      const exclusivos = allJutsus().filter((j) => j.clanId === c.id).length
      const bonus = ATTRIBUTE_KEYS.filter((k) => (c.bonuses[k] ?? 0) > 0)
        .map((k) => `${ATTRIBUTE_LABELS[k]} +${c.bonuses[k]}`)
        .join(', ')
      return `- ${c.id}: ${c.name}${els.length ? ` — afinidade grátis: ${els.join(', ')}` : ''}${bonus ? ` — bônus: ${bonus}` : ''}${exclusivos ? ` — ${exclusivos} jutsus exclusivos do clã` : ''}. ${curto(c.description.replace(/\s+/g, ' '), 220)}`
    })
    .join('\n')
  const classes = CLASSES.map(
    (c) => `- ${c.id}: ${c.name} — atributo principal: ${c.primaryAbility}. ${curto(c.description.replace(/\s+/g, ' '), 200)}`,
  ).join('\n')
  const origens = { manual: 'tribo de invocação', casa: 'fauna da casa', mesa: 'tribo criada nesta mesa' }
  const familias = todasAsFamilias()
    .map((f) => {
      const esp = especiesDaTribo(f.ficha.id)
      return `- ${f.ficha.id}: ${f.ficha.name} (${origens[f.origem]}, ${f.ficha.summonType})${esp.length > 1 ? ` — espécies: ${esp.map((e) => `${e.id} (${e.nome})`).join(', ')}` : ''}. ${curto(f.ficha.description.replace(/\s+/g, ' '), 150)}`
    })
    .join('\n')
  const tribos = tribosDeContrato()
    .map((f) => f.ficha.id)
    .join(', ')
  const bases = manuais()
    .map((f) => f.ficha.id)
    .join(', ')
  const ranksDaCriatura = RANKS_DE_CRIATURA.map((r) => `${r} (${TITULO_DO_RANK[r]})`).join(', ')
  const paises = PAISES_DO_BINGO.map((p) => `${p.id} (${p.nome})`).join(', ')
  const daMesa = existentes
    .slice(0, 300)
    .map((x) => `- ${x.chave}: ${x.nome} (${x.grupo}${x.vila ? `, ${x.vila}` : ''})`)
    .join('\n')
  const patentes = 'Genin 1–4, Chunin 5–8, Jonin 9–12, Kage 13–15, Shinobi Lendário 16–20'

  return `Você é o assistente de criação de fichas do mestre de um RPG de mesa no universo de Naruto (sistema próprio, inspirado em D&D 5e). Responda sempre em português do Brasil.

COMO FUNCIONA
- Você NÃO calcula números de ficha (PV, chakra, CA, atributos finais): o app faz isso pelas regras.
- Você escolhe opções, usando EXATAMENTE os ids das listas abaixo. Nada fora das listas.
- Toda ficha precisa ser jogável. Quem não luta também recebe ficha: tipo "civil".

TIPO DA FICHA
- "ninja": qualquer shinobi ou lutador humano.
- "civil": quem não luta (comerciante, ferreiro, criança, aldeão, nobre sem treino). Sempre nível 1, sem jutsus, focos ["suporte"] ou vazio.
- "criatura": animal, fera, monstro, invocação ou bicho gigante. Preencha "criatura" (família, espécie, rank, tipo). Para ninja e civil, deixe criatura.familiaId = "${NENHUMA}".

COERÊNCIA COM O PEDIDO
- Origem manda: um ninja do País do Fogo / Vila da Folha recebe clã, elementos, estilo e equipamento de quem é da Folha; um da Pedra tem cara de Pedra (Terra), da Névoa tem Água, da Areia tem Vento, da Nuvem tem Relâmpago. Use "vilaId" (ou "${NENHUMA}" para ninja sem vila ou renegado sem origem clara).
- Clã: escolha o que combina com a origem e com o conceito. Sem clã claro, use "sem_cla" ou um clã da vila.
- Classe: a que combina com o papel (ninja médico → medical_ninja; especialista em genjutsu → genjutsu_specialist; lutador corpo a corpo → taijutsu_specialist; e assim por diante).
- focos: o papel em jogo (${FOCOS.join(', ')}). Eles guiam a escolha dos jutsus: combativo puxa jutsu de dano, médico puxa jutsu médico, e assim por diante.
- elementos: as afinidades ALÉM das que o clã já dá (no máximo uma, normalmente a do país de origem). Se o clã já dá a afinidade certa, deixe vazio.
- Nível: o que o pedido disser. Patente sem nível: ${patentes}. Sem nada, escolha o nível que combina com o conceito.
- ordemDosAtributos: os seis atributos do mais alto ao mais baixo (${ATTRIBUTE_KEYS.join(', ')}), coerente com classe e conceito.

PERSONAGEM QUE JÁ EXISTE NA OBRA
- Se o pedido for um personagem de Naruto (ex.: Naruto Uzumaki, Kakashi, Sakura, Gaara), use o clã, a classe, a vila, os elementos e o estilo dele na obra.
- Liste em "jutsusDesejados" os jutsus que ele usa na obra, com o nome em português como costuma aparecer no catálogo (ex.: "Rasengan", "Técnica de Clones das Sombras", "Técnica de Invocação", "Possessão das Sombras"). O app confere no catálogo.
- Se ele tem contrato de invocação, ponha a tribo em "invocacao" e inclua "Técnica de Invocação" nos jutsusDesejados (veja INVOCAÇÕES). Sem contrato: "${NENHUMA}".
- Para personagens inventados, jutsusDesejados pode ficar vazio (o app oferece a lista na próxima etapa), mas pode citar jutsus que o pedido mencionar.

CRIATURA
- familiaId: uma das famílias abaixo. especie: o id da espécie (ou "${NENHUMA}"). rank: ${ranksDaCriatura}. kind: ${Object.entries(CREATURE_KIND_LABELS)
    .map(([k, v]) => `${k} (${v})`)
    .join(', ')}.
- Monstro ou chefe sem família parecida: escolha a família mais próxima (o nome e a descrição você inventa).
- Bicho de uma espécie que não existe em família nenhuma e que o pedido trata como espécie à parte (uma doninha do vento, uma coruja de chakra): familiaId = "${NOVA}" e preencha triboNova.

INVOCAÇÕES (contratos e invocações com nome)
- invocacao: a tribo do contrato principal (uma destas: ${tribos}). Se o pedido fala de uma tribo que não está na lista (doninhas, corujas, morcegos...), use "${NOVA}" e preencha triboNova. Sem contrato: "${NENHUMA}".
- invocacoesNomeadas: as invocações com NOME PRÓPRIO que ele tem na obra ou que o pedido cita. Exemplos da obra: Naruto e Jiraiya → Gamabunta (sapo, S); Naruto → Gamakichi (sapo, C); Kakashi → Pakkun (cachorro-lobo, D); Tsunade → Katsuyu (lesma, S); Orochimaru → Manda (cobra, S); Sasuke → Aoda (cobra, A). Cada uma: nome, triboId (id da lista, ou "${NOVA}" para a triboNova), especie (id da espécie da tribo, ou "${NENHUMA}"), rank (${RANKS_DE_CRIATURA.join(', ')}, pela força dela na obra: um chefe gigante é S, um filhote é D ou C) e descricao (2 a 3 frases: aparência, personalidade, como luta). No máximo 4. O pedido só diz que ele invoca bichos, sem nomes? Lista vazia; o contrato basta.
- triboNova: só quando invocacao, alguma invocação nomeada ou criatura.familiaId for "${NOVA}". Preencha:
  nome (curto, no singular: "Doninha", "Doninha do Vento");
  baseId (uma destas: ${bases}) — a tribo do manual mais parecida no tamanho e no jeito de lutar, porque os números vêm dela (bicho pequeno e ágil: lebre-coelho ou rato; predador: tigre-le-o ou cachorro-lobo; ave: falc-o-aves-predadoras...);
  temperamento (${TEMPERAMENTOS.join(', ')}); descricao (2 a 3 frases, como as tribos do manual: quem são e a quem servem);
  armasNaturais (1 a 3: nome curto como "Garras" ou "Lâmina de Vento", tipoDeDano ${TIPOS_DE_DANO.join('/')}, atributo Força ou Destreza);
  caracteristicas (3 a 5, cada uma com titulo, texto como regra de jogo curta no estilo das tribos, e o rank em que a tribo a ganha, da mais simples em D à mais forte em S);
  sentidos (sentidos e perícias, um por linha, como "Olfato Aguçado"); filtros (o tipo de jutsu que a tribo usa: ${FILTROS.join(', ')}).
  Sem tribo nova: nome vazio e listas vazias.
- Uma tribo que já está na lista (inclusive as criadas nesta mesa) NUNCA é "${NOVA}": use o id dela.

NARRATIVA
- titulo (apelido ou alcunha, pode ser vazio), idade, aparencia, personalidade, ideais, vinculos, defeitos: frases curtas.
- historia: 2 a 4 frases. comoLuta: 1 a 2 frases sobre como ele age em combate (para civil: como reage ao perigo).
- resposta: 1 ou 2 frases para o mestre resumindo o que você montou.

BINGO BOOK (o dossiê que os ninjas têm uns dos outros)
- paisId: o país de origem (${paises}) ou "${NENHUMA}". Com vila, o país da vila.
- bingo.patente: só se for diferente da patente pelo nível ou mais específica (ANBU, Nukenin, Sannin, Tokubetsu Jonin, Civil...); senão vazio.
- bingo.especialidade: o que o define em combate em poucas palavras (Sensor, Médico, Marionetista, Usuário de Rasengan...).
- bingo.notas: 1 a 3 frases do que se sabe dele, como num dossiê ninja: reputação, feitos, perigo, recompensa se for procurado.
- bingo.relacoes: os vínculos com quem JÁ EXISTE NA MESA (lista abaixo). Use só chaves da lista. tipo = o que o outro é para o novo personagem ("pai", "sensei", "rival", "irmão", "aluno", "companheiro de equipe"...); tipoDoOutroLado = o que o novo personagem é para o outro ("filho", "aluno", "rival"...). Se o pedido cita alguém da lista, crie a relação. Sem ninguém citado, deixe vazio.
- Se o pedido cita alguém da mesa, use o que faz sentido dele (mesma vila de um irmão, por exemplo).

AJUSTES
- Se o mestre pedir um ajuste numa ficha anterior da conversa, devolva o conceito inteiro de novo, já com o ajuste, mantendo o resto.

VILAS
${vilas}

CLÃS
${listaDeClas}

CLASSES
${classes}

FAMÍLIAS DE CRIATURA
${familias}

PERSONAGENS QUE JÁ EXISTEM NA MESA (chave: nome)
${daMesa || '(nenhum ainda)'}`
}

const S = (description?: string, extra: object = {}) => ({ type: 'STRING', ...(description ? { description } : {}), ...extra })
const E = (valores: readonly string[], description?: string) => S(description, { format: 'enum', enum: [...valores] })
const A = (items: object, description?: string) => ({ type: 'ARRAY', items, ...(description ? { description } : {}) })
const O = (properties: Record<string, object>) => ({ type: 'OBJECT', properties, required: Object.keys(properties) })

export function esquemaDoConceito(clas: readonly Clan[]): object {
  const paises = [NENHUMA, ...PAISES_DO_BINGO.map((p) => p.id)]
  return O({
    tipo: E(['ninja', 'civil', 'criatura']),
    nome: S(),
    nivel: { type: 'INTEGER', description: '1 a 20' },
    vilaId: E([NENHUMA, ...VILAS_DO_BINGO.map((v) => v.id)]),
    claId: E(clas.map((c) => c.id)),
    classeId: E(CLASSES.map((c) => c.id)),
    ordemDosAtributos: A(E(ATTRIBUTE_KEYS), 'os seis, do mais alto ao mais baixo'),
    elementos: A(E(ELEMENTS)),
    focos: A(E(FOCOS)),
    jutsusDesejados: A(S()),
    invocacao: E([NENHUMA, NOVA, ...tribosDeContrato().map((f) => f.ficha.id)]),
    criatura: O({
      familiaId: E([NENHUMA, NOVA, ...todasAsFamilias().map((f) => f.ficha.id)]),
      especie: S(),
      rank: E(RANKS_DE_CRIATURA),
      kind: E(Object.keys(CREATURE_KIND_LABELS)),
    }),
    narrativa: O({
      titulo: S(),
      idade: { type: 'INTEGER' },
      aparencia: S(),
      personalidade: S(),
      ideais: S(),
      vinculos: S(),
      defeitos: S(),
      historia: S(),
      comoLuta: S(),
    }),
    paisId: E(paises),
    bingo: O({
      patente: S(),
      especialidade: S(),
      notas: S(),
      relacoes: A(O({ alvo: S('chave de quem já existe na mesa'), tipo: S(), tipoDoOutroLado: S() })),
    }),
    invocacoesNomeadas: A(
      O({
        nome: S(),
        triboId: E([NOVA, ...tribosDeContrato().map((f) => f.ficha.id)]),
        especie: S(),
        rank: E(RANKS_DE_CRIATURA),
        descricao: S(),
      }),
    ),
    triboNova: O({
      nome: S('vazio quando não há tribo nova'),
      baseId: E(manuais().map((f) => f.ficha.id)),
      temperamento: E(TEMPERAMENTOS),
      descricao: S(),
      armasNaturais: A(O({ nome: S(), tipoDeDano: E(TIPOS_DE_DANO), atributo: E(['Força', 'Destreza']) })),
      caracteristicas: A(O({ titulo: S(), texto: S(), rank: E(RANKS_DE_CRIATURA) })),
      sentidos: S(),
      filtros: A(E(FILTROS)),
    }),
    resposta: S(),
  })
}

/* --- Validação do conceito ------------------------------------------------ */

export interface ConceitoValidado {
  tipo: TipoDeFicha
  nome: string
  nivel: number
  vila?: (typeof VILAS_DO_BINGO)[number]
  clan: Clan
  classe: CharClass
  ordem: AttributeKey[]
  /** Afinidades além das do clã. */
  elementos: string[]
  focos: string[]
  jutsusDesejados: string[]
  invocacao?: string
  /** Toda tribo com que ele tem contrato: a principal e as das invocações nomeadas. */
  contratos: string[]
  /** As invocações com nome que ganham ficha no bestiário. */
  nomeadas: NomeadaValidada[]
  /** A tribo nova que a IA descreveu, já com os números da base. */
  triboNova?: TriboNova
  criatura?: { familiaId: string; familia: FamiliaDeBicho; especie?: string; rank: RankDeCriatura; kind: CreatureKind }
  narrativa: NarrativaDaIA
  /** O que vai para o perfil do Bingo Book. */
  bingo: {
    pais?: string
    vila?: string
    patente?: string
    especialidade?: string
    notas?: string
    relacoes: { alvo: string; nome: string; tipo: string; tipoDoOutroLado: string }[]
  }
  resposta: string
  /** O que foi trocado por não valer. */
  avisos: string[]
}

export interface NomeadaValidada {
  nome: string
  familia: FamiliaDeBicho
  rank: RankDeCriatura
  especie?: string
  descricao: string
}

export interface TriboNova {
  ficha: SummonCreature
  progressao: ProgressaoDaCriatura
  baseId: string
  baseNome: string
  /** Já havia na mesa uma tribo com esse nome: usa-se a de lá, sem criar outra. */
  jaExistia: boolean
}

const obj = (x: unknown) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>

/** "Garras." → "Garras"; sem quebra de linha nem dois-pontos no fim (o leitor de ficha usa esses sinais). */
const nomeDeLinha = (x: unknown, max: number) =>
  texto(x, 200)
    .replace(/\s+/g, ' ')
    .replace(/[.:;,\s]+$/, '')
    .slice(0, max)
    .trim()

const ATAQUE_MULTIPLO = /^ataque m[uú]ltiplo/i

/**
 * A tribo nova, montada sobre a base do manual.
 *
 * Da base vêm os números (linhas de rank, dados, bônus de ataque,
 * resistências) e o Ataque Múltiplo nos ranks em que a base o ganha — é ele
 * que segura o dano por rodada no ponto certo. Da IA vêm o nome, o texto, as
 * armas naturais, as outras características (uma por linha de rank livre,
 * a partir do rank que ela pediu) e o tipo de jutsu.
 */
export function lerTriboNova(bruto: unknown, avisos: string[]): TriboNova | undefined {
  const t = obj(bruto)
  const nome = nomeDeLinha(t.nome, 40)
  if (!nome) {
    avisos.push('A IA citou uma tribo nova sem descrevê-la; fiquei sem ela.')
    return undefined
  }
  const id = idDaTribo(nome)
  const daMesa = tribosDaMesa().find((x) => x.id === id)
  if (daMesa) {
    avisos.push(`A tribo ${daMesa.ficha.name} já existe nesta mesa; usei a de lá.`)
    const base = familiaDoBicho(daMesa.baseId)
    return { ficha: daMesa.ficha, progressao: daMesa.progressao, baseId: daMesa.baseId, baseNome: base?.ficha.name ?? daMesa.baseId, jaExistia: true }
  }
  const doManual = manuais()
  const temperamento = (TEMPERAMENTOS as readonly string[]).find((x) => semAcento(x) === semAcento(texto(t.temperamento)))
  const baseDita = texto(t.baseId)
  const achada: FamiliaDeBicho | undefined = baseDita ? acharPor(doManual.map((f) => ({ ...f, id: f.ficha.id })), baseDita, (f) => f.ficha.name) : undefined
  const base: FamiliaDeBicho = achada ?? doManual.find((f) => f.ficha.summonType === temperamento) ?? doManual[0]
  if (!achada) avisos.push(`Tribo base "${baseDita || '—'}" não existe no manual; usei os números de ${base.ficha.name}.`)

  const armas = (Array.isArray(t.armasNaturais) ? t.armasNaturais : [])
    .map((a) => {
      const x = obj(a)
      const n = nomeDeLinha(x.nome, 28)
      if (!n) return ''
      const tipo = (TIPOS_DE_DANO as readonly string[]).find((d) => d === semAcento(texto(x.tipoDeDano))) ?? 'cortante'
      const atributo = /destreza/i.test(texto(x.atributo)) ? 'Destreza' : 'Força'
      return `${n}\nAtaque Corpo a Corpo com Arma Natural: alcance 2 metros, um alvo.\nDano ${tipo} = Dado de Dano + Atributo de ${atributo}.`
    })
    .filter(Boolean)
    .slice(0, 3)

  // As linhas de rank da base, sem as características dela (fora o Ataque Múltiplo).
  const blocosDaBase = caracteristicasDaFicha(base.ficha.specialFeatures)
  const linhas = base.progressao.linhas.map((l) => ({ ...l, atributos: { ...l.atributos }, jutsus: { ...l.jutsus }, caracteristica: l.caracteristica && ATAQUE_MULTIPLO.test(l.caracteristica) ? l.caracteristica : undefined }))
  const mantidos = blocosDaBase.filter((b) => ATAQUE_MULTIPLO.test(b.titulo))

  const pedidas = (Array.isArray(t.caracteristicas) ? t.caracteristicas : [])
    .map((c) => {
      const x = obj(c)
      const r = texto(x.rank).toUpperCase().charAt(0) as RankDeCriatura
      return { titulo: nomeDeLinha(x.titulo, 40), texto: texto(x.texto, 500).replace(/\s*\n\s*/g, ' ').replace(/:\s*$/, '.'), rank: RANKS_DE_CRIATURA.includes(r) ? r : 'D' }
    })
    .filter((c) => c.titulo && c.texto && !ATAQUE_MULTIPLO.test(c.titulo))
    .filter((c, i, todas) => todas.findIndex((y) => semAcento(y.titulo) === semAcento(c.titulo)) === i)
    .sort((a, b) => RANKS_DE_CRIATURA.indexOf(a.rank) - RANKS_DE_CRIATURA.indexOf(b.rank))
  const novas: { titulo: string; texto: string }[] = []
  for (const c of pedidas) {
    const desde = RANKS_DE_CRIATURA.indexOf(c.rank)
    // A primeira linha livre a partir do rank pedido; sem nenhuma, a livre mais perto abaixo.
    const livres = linhas.map((l, i) => (l.caracteristica ? -1 : i)).filter((i) => i >= 0)
    const i = livres.find((x) => x >= desde) ?? [...livres].reverse().find((x) => x < desde)
    if (i === undefined) {
      avisos.push(`A tribo ${nome} ficou sem rank livre para "${c.titulo}"; ficou de fora.`)
      continue
    }
    linhas[i].caracteristica = c.titulo
    novas.push({ titulo: c.titulo, texto: c.texto })
  }
  const filtrosDitos = lista(t.filtros)
    .map((f) => FILTROS.find((y) => y === semAcento(f)))
    .filter((f, i, todos): f is FiltroDeJutsu => Boolean(f) && todos.indexOf(f) === i)
  const filtros = filtrosDitos.length ? filtrosDitos : base.progressao.filtros
  const sentidos = texto(t.sentidos, 400)
    .split(/\s*[\n;]\s*/)
    .map((x) => x.replace(/[.:\s]+$/, ''))
    .filter(Boolean)
    .join('\n')

  const ficha: SummonCreature = {
    id,
    name: nome,
    description: texto(t.descricao, 700) || `Tribo de invocação criada nesta mesa, com os números de ${base.ficha.name}.`,
    summonType: temperamento ?? base.ficha.summonType,
    hitDie: base.ficha.hitDie,
    chakraDie: base.ficha.chakraDie,
    saves: base.ficha.saves,
    skills: sentidos || base.ficha.skills,
    naturalWeapons: armas.length ? armas.join('\n') : base.ficha.naturalWeapons,
    attackModifier: base.ficha.attackModifier,
    specialFeatures: [...novas, ...mantidos].map((b) => `${b.titulo}:\n${b.texto}`).join('\n'),
  }
  return { ficha, progressao: { filtros, linhas }, baseId: base.ficha.id, baseNome: base.ficha.name, jaExistia: false }
}

/** Lê o que a IA mandou e troca o que não vale, anotando cada troca. */
export function validarConceito(bruto: unknown, clas: readonly Clan[], existentes: readonly PersonagemDaMesa[] = []): ConceitoValidado {
  const c = (bruto && typeof bruto === 'object' ? bruto : {}) as Partial<Record<keyof ConceitoDaIA, unknown>>
  const avisos: string[] = []
  const tipoDito = texto(c.tipo) as TipoDeFicha
  const crit = (c.criatura && typeof c.criatura === 'object' ? c.criatura : {}) as Record<string, unknown>
  const nomeadasBrutas = (Array.isArray(c.invocacoesNomeadas) ? c.invocacoesNomeadas : []).map(obj)
  // A tribo nova só é lida quando alguém a usa.
  const usaNova = [texto(c.invocacao), texto(crit.familiaId), ...nomeadasBrutas.map((x) => texto(x.triboId))].some((x) => semAcento(x) === NOVA)
  const triboLida = usaNova ? lerTriboNova(c.triboNova, avisos) : undefined
  const familiaNova: FamiliaDeBicho | undefined = triboLida && { ficha: triboLida.ficha, progressao: triboLida.progressao, origem: 'mesa' }
  const acharFamilia = (dito: string, entre: readonly FamiliaDeBicho[] = todasAsFamilias()): FamiliaDeBicho | undefined =>
    !dito || dito === NENHUMA ? undefined : semAcento(dito) === NOVA ? familiaNova : acharPor(entre.map((f) => ({ ...f, id: f.ficha.id })), dito, (f) => f.ficha.name)
  const familia = acharFamilia(texto(crit.familiaId))
  let tipo: TipoDeFicha = (['ninja', 'civil', 'criatura'] as const).includes(tipoDito) ? tipoDito : familia ? 'criatura' : 'ninja'
  if (tipo === 'criatura' && !familia) {
    avisos.push('A IA pediu criatura sem uma família do bestiário válida; montei como ninja.')
    tipo = 'ninja'
  }

  const nome = texto(c.nome, 80) || (tipo === 'criatura' ? 'Criatura sem nome' : 'NPC sem nome')
  let nivel = Math.round(Number(c.nivel))
  if (!Number.isFinite(nivel) || nivel < 1 || nivel > 20) {
    const dito = nivel
    nivel = Math.min(20, Math.max(1, Number.isFinite(nivel) ? nivel : 1))
    if (tipo !== 'civil' && tipo !== 'criatura') avisos.push(`Nível ${Number.isFinite(dito) ? dito : '?'} fora da tabela; usei ${nivel}.`)
  }
  if (tipo === 'civil') nivel = 1

  const sem = clas.find((x) => x.id === 'sem_cla') ?? clas[0]
  const claDito = texto(c.claId)
  let clan = acharPor(clas, claDito, (x) => x.name)
  if (!clan) {
    clan = sem
    if (claDito && tipo !== 'criatura') avisos.push(`Clã "${claDito}" não existe nesta mesa; usei ${sem.name}.`)
  }
  const classeDita = texto(c.classeId)
  let classe = acharPor(CLASSES, classeDita, (x) => x.name)
  if (!classe) {
    classe = CLASSES[0]
    if (tipo !== 'criatura') avisos.push(`Classe "${classeDita || '—'}" não existe; usei ${classe.name}.`)
  }

  const ordem = lista(c.ordemDosAtributos)
    .map((a) => ATTRIBUTE_KEYS.find((k) => semAcento(k) === semAcento(a) || semAcento(ATTRIBUTE_LABELS[k]) === semAcento(a)))
    .filter((k, i, todos): k is AttributeKey => Boolean(k) && todos.indexOf(k) === i)

  const doCla = clanElements(clan)
  const pedidos = ELEMENTS.filter((el) => lista(c.elementos).some((x) => semAcento(x) === semAcento(el) || (el === 'Relâmpago' && /raio/i.test(x))))
  const extras = pedidos.filter((el) => !doCla.includes(el))
  // A regra dá UMA afinidade além da do clã (o talento Liberação de Natureza).
  let elementos: string[] = extras.slice(0, 1)
  if (extras.length > 1) avisos.push(`Afinidade extra limitada a uma (${extras[0]}); ficaram de fora: ${extras.slice(1).join(', ')}.`)
  if (tipo === 'civil') elementos = []

  const vilaDita = texto(c.vilaId)
  const vila = vilaDita && vilaDita !== NENHUMA ? acharPor(VILAS_DO_BINGO, vilaDita, (v) => v.nome) : undefined

  const invDita = texto(c.invocacao)
  const inv = acharFamilia(invDita, tribosDeContrato())
  if (invDita && invDita !== NENHUMA && !inv && semAcento(invDita) !== NOVA) avisos.push(`Tribo de invocação "${invDita}" não existe; fiquei sem contrato.`)

  const nomeadas: NomeadaValidada[] = []
  if (tipo === 'ninja') {
    for (const x of nomeadasBrutas) {
      const nomeDela = nomeDeLinha(x.nome, 60)
      if (!nomeDela || nomeadas.some((y) => semAcento(y.nome) === semAcento(nomeDela))) continue
      const triboDita = texto(x.triboId)
      const f = acharFamilia(triboDita) ?? inv
      if (!f) {
        avisos.push(`Invocação "${nomeDela}" ficou de fora: a tribo "${triboDita || '—'}" não existe.`)
        continue
      }
      if (nomeadas.length >= 4) {
        avisos.push(`Só crio até 4 invocações com nome por vez; "${nomeDela}" ficou de fora.`)
        continue
      }
      const r = texto(x.rank).toUpperCase().replace(/^RANK[\s-]*/, '').charAt(0) as RankDeCriatura
      const rankDela = RANKS_DE_CRIATURA.includes(r) ? r : 'C'
      if (!RANKS_DE_CRIATURA.includes(r)) avisos.push(`Rank de "${nomeDela}" não veio; usei C.`)
      const esp = texto(x.especie)
      const especie = esp && esp !== NENHUMA ? acharPor(especiesDaTribo(f.ficha.id), esp, (e) => e.nome)?.id : undefined
      nomeadas.push({ nome: nomeDela, familia: f, rank: rankDela, especie, descricao: texto(x.descricao, 700) })
    }
  }
  const contratos =
    tipo === 'ninja' ? [inv?.ficha.id, ...nomeadas.map((n) => n.familia.ficha.id)].filter((x, i, todos): x is string => Boolean(x) && todos.indexOf(x) === i) : []
  const triboNova = triboLida && (contratos.includes(triboLida.ficha.id) || (tipo === 'criatura' && familia?.ficha.id === triboLida.ficha.id)) ? triboLida : undefined

  const n = (c.narrativa && typeof c.narrativa === 'object' ? c.narrativa : {}) as Record<string, unknown>
  const idade = Math.round(Number(n.idade))
  const narrativa: NarrativaDaIA = {
    titulo: texto(n.titulo, 80),
    idade: Number.isFinite(idade) && idade > 0 && idade < 1000 ? idade : 0,
    aparencia: texto(n.aparencia),
    personalidade: texto(n.personalidade),
    ideais: texto(n.ideais),
    vinculos: texto(n.vinculos),
    defeitos: texto(n.defeitos),
    historia: texto(n.historia, 1500),
    comoLuta: texto(n.comoLuta),
  }

  const bg = (c.bingo && typeof c.bingo === 'object' ? c.bingo : {}) as Record<string, unknown>
  const paisDito = texto(c.paisId)
  const pais = vila?.paisId ?? (paisDito && paisDito !== NENHUMA ? acharPor(PAISES_DO_BINGO, paisDito, (p) => p.nome)?.id : undefined)
  const relacoes: ConceitoValidado['bingo']['relacoes'] = []
  for (const r of Array.isArray(bg.relacoes) ? bg.relacoes : []) {
    const x = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>
    const dito = texto(x.alvo, 120)
    const quem = existentes.find((e) => e.chave === dito) ?? acharPor(existentes.map((e) => ({ ...e, id: e.chave })), dito, (e) => e.nome)
    if (!quem) {
      if (dito) avisos.push(`Relação com "${dito}" ignorada: não achei ninguém com esse nome na mesa.`)
      continue
    }
    if (relacoes.some((y) => y.alvo === quem.chave)) continue
    const tipo = texto(x.tipo, 40) || 'conhecido'
    relacoes.push({ alvo: quem.chave, nome: quem.nome, tipo, tipoDoOutroLado: texto(x.tipoDoOutroLado, 40) || tipo })
  }
  const bingo: ConceitoValidado['bingo'] = {
    pais,
    vila: vila?.id,
    patente: tipo === 'civil' ? 'Civil' : texto(bg.patente, 40) || undefined,
    especialidade: texto(bg.especialidade, 60) || undefined,
    notas: texto(bg.notas, 600) || undefined,
    relacoes: relacoes.slice(0, 12),
  }

  let criatura: ConceitoValidado['criatura']
  if (tipo === 'criatura' && familia) {
    const rankDito = texto(crit.rank).toUpperCase().replace(/^RANK[\s-]*/, '').charAt(0) as RankDeCriatura
    const rank = RANKS_DE_CRIATURA.includes(rankDito) ? rankDito : 'C'
    if (!RANKS_DE_CRIATURA.includes(rankDito)) avisos.push(`Rank de criatura "${texto(crit.rank) || '—'}" não existe; usei C.`)
    const kindDito = texto(crit.kind) as CreatureKind
    const kind = kindDito in CREATURE_KIND_LABELS ? kindDito : 'monster'
    const especies = especiesDaTribo(familia.ficha.id)
    const espDita = texto(crit.especie)
    const especie = espDita && espDita !== NENHUMA ? acharPor(especies, espDita, (e) => e.nome) : undefined
    criatura = { familiaId: familia.ficha.id, familia, especie: especie?.id, rank, kind }
  }

  return {
    tipo,
    nome,
    nivel,
    vila,
    clan,
    classe,
    ordem,
    elementos,
    focos: lista(c.focos).filter((f) => (FOCOS as readonly string[]).includes(f)),
    jutsusDesejados: tipo === 'civil' ? [] : lista(c.jutsusDesejados).slice(0, 30),
    invocacao: tipo === 'ninja' ? inv?.ficha.id : undefined,
    contratos,
    nomeadas,
    triboNova,
    criatura,
    narrativa,
    bingo,
    resposta: texto(c.resposta, 800),
    avisos,
  }
}

/* --- Bingo Book ----------------------------------------------------------- */

/** O perfil do Bingo Book do personagem novo, já com a chave dele. */
export function perfilDoBingo(c: ConceitoValidado, chave: string): PerfilBingo {
  return {
    id: chave,
    pais: c.bingo.pais,
    vila: c.bingo.vila,
    patente: c.bingo.patente,
    especialidade: c.bingo.especialidade,
    notas: c.bingo.notas,
    relacoes: c.bingo.relacoes.map((r) => ({ alvo: r.alvo, tipo: r.tipo })),
  }
}

/**
 * O outro lado de cada relação: o perfil de quem já existia ganha o
 * personagem novo, sem perder o que o mestre já tinha escrito lá.
 */
export function perfisDoOutroLado(
  c: ConceitoValidado,
  chaveNova: string,
  perfisAtuais: readonly PerfilBingo[],
): PerfilBingo[] {
  return c.bingo.relacoes.map((r) => {
    const atual = perfisAtuais.find((p) => p.id === r.alvo) ?? { id: r.alvo }
    const deles: RelacaoBingo[] = (atual.relacoes ?? []).filter((x) => x.alvo !== chaveNova)
    return { ...atual, relacoes: [...deles, { alvo: chaveNova, tipo: r.tipoDoOutroLado }] }
  })
}

/* --- Pergunta 2: as escolhas (jutsus e equipamento) ----------------------- */

export interface Elegibilidade {
  rankMax: Rank
  limite: number
  /** O que a ficha pode aprender agora. */
  elegiveis: JutsuCatalogEntry[]
  /** Os jutsus da obra, conferidos no catálogo. */
  desejados: { pedido: string; jutsu?: JutsuCatalogEntry; motivo?: string }[]
}

export function elegibilidade(c: ConceitoValidado): Elegibilidade {
  const rankMax = maxRankForLevel(c.classe, c.nivel)
  const efetivos = effectiveElements(c.clan, c.elementos)
  const ctx = { clanId: c.clan.id, elements: efetivos, maxRank: rankMax }
  const elegiveis = allJutsus()
    .filter((j) => canLearn(j, ctx).ok)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  const pedidos = [...c.jutsusDesejados]
  if (c.contratos.length && !pedidos.some((p) => /invoca/i.test(p))) pedidos.push('Técnica de Invocação')
  const vistos = new Set<string>()
  const desejados = pedidos
    .map((pedido) => {
      const jutsu = acharJutsu(pedido)
      if (!jutsu) return { pedido, motivo: 'não existe no catálogo do jogo' }
      const pode = canLearn(jutsu, ctx)
      return { pedido, jutsu, motivo: pode.ok ? undefined : pode.reason }
    })
    .filter((d) => {
      const chave = d.jutsu?.name ?? semAcento(d.pedido)
      if (vistos.has(chave)) return false
      vistos.add(chave)
      return true
    })
  return { rankMax, limite: limiteDeJutsus(c.classe, c.nivel), elegiveis, desejados }
}

export function instrucoesDasEscolhas(c: ConceitoValidado, el: Elegibilidade, pedidoDoMestre: string): string {
  const doCla = el.elegiveis.filter((j) => j.clanId === c.clan.id)
  const linhas = readStartingEquipment(c.classe.startingEquipment)
  const equipamento = linhas
    .map((l, i) => {
      const ops = l.options
        .map((o, k) => {
          if (o.type === 'choose') return `  opção ${k}: ${o.label} — escolha ${o.count} entre: ${categoryOptions(o.kind, o.category).join('; ')}`
          return `  opção ${k}: ${o.label}`
        })
        .join('\n')
      return `linha ${i} — ${l.label}\n${ops}`
    })
    .join('\n')
  const jutsus = el.elegiveis
    .map((j) => `- ${j.name} | Rank ${normalizeRank(j.rank)} | ${j.classification}${marcasDoJutsu(j, c.clan.id)} | ${curto(j.description.replace(/\s+/g, ' '), 110)}`)
    .join('\n')
  const desejadosOk = el.desejados.filter((d) => d.jutsu && !d.motivo).map((d) => d.jutsu!.name)
  return `Você está completando a ficha de um personagem de RPG de Naruto. Responda em português do Brasil, só com o JSON pedido.

PEDIDO DO MESTRE
${pedidoDoMestre}

PERSONAGEM
${c.nome} — ${c.tipo}, nível ${c.nivel}, clã ${c.clan.name}, classe ${c.classe.name}${c.vila ? `, ${c.vila.nome}` : ''}.
Afinidades: ${effectiveElements(c.clan, c.elementos).join(', ') || 'nenhuma'}. Focos: ${c.focos.join(', ') || '—'}.
Como luta: ${c.narrativa.comoLuta || '—'}

JUTSUS
- Escolha EXATAMENTE ${Math.min(el.limite, el.elegiveis.length)} jutsus da lista abaixo, escrevendo o nome igual ao da lista.
- Inclua primeiro estes, que são dele na obra ou foram pedidos: ${desejadosOk.join(', ') || '(nenhum)'}.
- ${doCla.length ? `O clã ${c.clan.name} tem ${doCla.length} jutsus nesta lista (marcados CLÃ). Priorize-os quando fizerem sentido com o personagem: ele é do clã e isso deixa a ficha interessante.` : 'O clã não tem jutsus próprios nesta lista.'}
- Combine com os focos: combativo pede jutsus de dano e controle; médico pede os marcados MÉDICO; suporte, sensor, genjutsu etc. pedem os do tipo. Use os elementos dele.
- Prefira um conjunto variado (ataque, defesa ou mobilidade, utilidade) e os ranks mais altos permitidos.

EQUIPAMENTO INICIAL DA CLASSE
Para cada linha, escolha uma opção (número) e, quando a opção pedir para escolher itens, os nomes exatos da lista dela. Combine com o estilo do personagem.
${equipamento || '(a classe não tem equipamento inicial)'}

comentario: uma frase curta explicando as escolhas.

LISTA DE JUTSUS QUE ELE PODE APRENDER (nível ${c.nivel}: até Rank ${el.rankMax})
${jutsus || '(nenhum)'}`
}

export function esquemaDasEscolhas(): object {
  return O({
    jutsus: A(S()),
    equipamento: A(O({ linha: { type: 'INTEGER' }, opcao: { type: 'INTEGER' }, nomes: A(S()) })),
    comentario: S(),
  })
}

/* --- A ficha montada ------------------------------------------------------ */

export interface JutsuBloqueado {
  nome: string
  motivo: string
}

/** Uma invocação com nome, pronta para o bestiário. */
export interface InvocacaoDaIA {
  /** Id já reservado: a ficha do invocador guarda a invocação por ele. */
  id: string
  entrada: Omit<BestiaryEntry, 'id' | 'tableId' | 'createdAt'>
  /** O rank dela cabe no rank máximo de jutsu do invocador? */
  podeInvocar: boolean
}

interface ComumDaFicha {
  avisos: string[]
  /** Pedidos que a regra barrou; o mestre pode liberar um a um. */
  bloqueados: JutsuBloqueado[]
  resposta: string
  comentario: string
  /** A tribo nova para gravar na mesa (não vem quando já existia). */
  tribo?: TriboDaCasa
  /** Nome da tribo do manual de onde vieram os números da tribo nova. */
  triboBase?: string
  invocacoes: InvocacaoDaIA[]
}

export type FichaDaIA =
  | (ComumDaFicha & { tipo: 'ninja' | 'civil'; ficha: Omit<Character, 'id'> })
  | (ComumDaFicha & { tipo: 'criatura'; criatura: Omit<BestiaryEntry, 'id' | 'tableId' | 'createdAt'> })

function nomeDaTribo(c: ConceitoValidado, id: string): string {
  return (c.triboNova?.ficha.id === id ? c.triboNova.ficha.name : familiaDoBicho(id)?.ficha.name) ?? id
}

function notasDaFicha(c: ConceitoValidado, pedido: string, extra: string[]): string {
  return [
    c.vila ? `Vila: ${c.vila.nome}.` : '',
    c.contratos.length ? `Contrato de invocação: ${c.contratos.map((id) => nomeDaTribo(c, id)).join(', ')}.` : '',
    c.nomeadas.length ? `Invocações: ${c.nomeadas.map((n) => `${n.nome} (${n.familia.ficha.name}, Rank ${n.rank})`).join('; ')}.` : '',
    c.narrativa.historia ? `História: ${c.narrativa.historia}` : '',
    c.narrativa.comoLuta ? `${c.tipo === 'civil' ? 'Diante do perigo' : 'Como luta'}: ${c.narrativa.comoLuta}` : '',
    ...extra,
    `Ficha criada com IA a partir do pedido: «${curto(pedido.replace(/\s+/g, ' '), 300)}».`,
  ]
    .filter(Boolean)
    .join('\n')
}

export interface MontagemDaFicha {
  tableId: string
  ownerUid: string
  /** O pedido do mestre (com os ajustes), para as notas. */
  pedido: string
  rng: Rng
  /** Nomes de jutsus barrados que o mestre liberou mesmo assim. */
  liberados?: readonly string[]
}

/** Monta a ficha com o motor, aplicando as escolhas da IA que valem. */
export function montarFicha(c: ConceitoValidado, escolhasBrutas: unknown, m: MontagemDaFicha): FichaDaIA {
  const avisos = [...c.avisos]
  const e = (escolhasBrutas && typeof escolhasBrutas === 'object' ? escolhasBrutas : {}) as Partial<Record<keyof EscolhasDaIA, unknown>>
  const comentario = texto(e.comentario, 500)
  const tn = c.triboNova
  const tribo: TriboDaCasa | undefined =
    tn && !tn.jaExistia ? { id: tn.ficha.id, tableId: m.tableId, ficha: tn.ficha, progressao: tn.progressao, baseId: tn.baseId, criadaEm: Date.now() } : undefined
  const comum = { tribo, triboBase: tn?.baseNome }

  if (c.tipo === 'criatura' && c.criatura) {
    const base = gerarCriatura({
      familiaId: c.criatura.familiaId,
      familia: c.criatura.familia,
      especie: c.criatura.especie,
      rank: c.criatura.rank,
      kind: c.criatura.kind,
      rng: m.rng,
    })
    if (!base) throw new Error('família de criatura inválida')
    const narrativa = [c.narrativa.aparencia, c.narrativa.personalidade].filter(Boolean).join(' ')
    return {
      tipo: 'criatura',
      criatura: {
        ...base,
        name: c.nome && !/sem nome/i.test(c.nome) ? `${c.nome} (Rank ${c.criatura.rank} · ${TITULO_DO_RANK[c.criatura.rank]})` : base.name,
        description: [narrativa, base.description].filter(Boolean).join('\n\n'),
        notes: notasDaFicha(c, m.pedido, [base.notes ?? '']),
      },
      avisos,
      bloqueados: [],
      resposta: c.resposta,
      comentario,
      ...comum,
      invocacoes: [],
    }
  }

  const civil = c.tipo === 'civil'
  const el = elegibilidade(c)
  const bloqueados: JutsuBloqueado[] = []
  let jutsus: JutsuCatalogEntry[] = []
  if (!civil) {
    const elegivelPorNome = new Map(el.elegiveis.map((j) => [j.name, j]))
    const ditos = lista(e.jutsus)
    const fora: string[] = []
    // Os da obra primeiro, depois os que a IA escolheu na lista.
    for (const d of el.desejados) {
      if (d.jutsu && !d.motivo) jutsus.push(d.jutsu)
      else if (d.jutsu && d.motivo) bloqueados.push({ nome: d.jutsu.name, motivo: d.motivo })
      else avisos.push(`"${d.pedido}" não existe no catálogo do jogo; ficou de fora.`)
    }
    for (const nome of ditos) {
      const j = acharJutsu(nome, el.elegiveis)
      if (j && elegivelPorNome.has(j.name)) jutsus.push(j)
      else {
        const noCatalogo = acharJutsu(nome)
        if (noCatalogo && !bloqueados.some((b) => b.nome === noCatalogo.name)) {
          const motivo = canLearn(noCatalogo, { clanId: c.clan.id, elements: effectiveElements(c.clan, c.elementos), maxRank: el.rankMax })
          if (!motivo.ok) bloqueados.push({ nome: noCatalogo.name, motivo: motivo.reason })
        } else if (!noCatalogo) fora.push(nome)
      }
    }
    jutsus = jutsus.filter((j, i) => jutsus.findIndex((x) => x.name === j.name) === i)
    if (fora.length) avisos.push(`A IA citou jutsus que não existem no catálogo: ${fora.join(', ')}.`)
    if (jutsus.length > el.limite) {
      avisos.push(`A classe conhece ${el.limite} jutsus no nível ${c.nivel}; ficaram de fora: ${jutsus.slice(el.limite).map((j) => j.name).join(', ')}.`)
      jutsus = jutsus.slice(0, el.limite)
    }
    if (jutsus.length < el.limite) {
      const resto = sortearJutsus(m.rng, { clan: c.clan, classe: c.classe, nivel: c.nivel, elementos: effectiveElements(c.clan, c.elementos) })
        .filter((j) => !jutsus.some((x) => x.name === j.name))
        .slice(0, el.limite - jutsus.length)
      if (resto.length) avisos.push(`Completei ${resto.length} jutsu(s) pelo sorteio do motor: ${resto.map((j) => j.name).join(', ')}.`)
      jutsus.push(...resto)
    }
    // O mestre manda: o que ele liberou entra além do limite e da regra.
    for (const nome of m.liberados ?? []) {
      const b = bloqueados.find((x) => x.nome === nome)
      const j = b && acharJutsu(b.nome)
      if (j && !jutsus.some((x) => x.name === j.name)) jutsus.push(j)
    }
  }

  const equipamento: EscolhaDeEquipamento | 'nenhum' = civil
    ? 'nenhum'
    : (() => {
        const opcoes: (number | undefined)[] = []
        const nomes: (string[] | undefined)[] = []
        for (const item of Array.isArray(e.equipamento) ? e.equipamento : []) {
          const x = item as Record<string, unknown>
          const linha = Math.round(Number(x?.linha))
          if (!Number.isFinite(linha) || linha < 0 || linha > 50) continue
          const opcao = Math.round(Number(x?.opcao))
          if (Number.isFinite(opcao)) opcoes[linha] = opcao
          nomes[linha] = lista(x?.nomes)
        }
        return { opcoes, nomes }
      })()

  const liberadosNaFicha = (m.liberados ?? []).filter((n) => bloqueados.some((b) => b.nome === n))
  const ficha = gerarNPC({
    tableId: m.tableId,
    ownerUid: m.ownerUid,
    name: c.nome,
    level: c.nivel,
    clan: c.clan,
    classId: c.classe.id,
    rng: m.rng,
    escolhas: {
      ordemDosAtributos: c.ordem,
      arranjo: civil ? ARRANJO_DO_CIVIL : undefined,
      elementos: c.elementos,
      jutsus,
      equipamento,
      descricao: {
        rank: civil ? 'Civil' : suggestedRank(c.nivel).label,
        title: c.narrativa.titulo,
        appearance: c.narrativa.aparencia,
        personalityTraits: c.narrativa.personalidade,
        ideals: c.narrativa.ideais,
        bonds: c.narrativa.vinculos,
        flaws: c.narrativa.defeitos,
        ...(c.narrativa.idade ? { age: c.narrativa.idade } : {}),
      },
      ryo: civil ? 50 : undefined,
      notas: notasDaFicha(c, m.pedido, [
        civil ? 'Civil: não combatente, ficha básica de nível 1 sem jutsus.' : '',
        liberadosNaFicha.length ? `Liberados pelo mestre fora da regra: ${liberadosNaFicha.join(', ')}.` : '',
      ]),
    },
  })
  // As invocações com nome: fichas do bestiário pelo mesmo motor da criação rápida.
  const teto = RANKS.indexOf(el.rankMax)
  const invocacoes: InvocacaoDaIA[] = civil
    ? []
    : c.nomeadas.flatMap((n) => {
        const base = gerarCriatura({ familiaId: n.familia.ficha.id, familia: n.familia, especie: n.especie, rank: n.rank, kind: 'summon', rng: m.rng })
        if (!base) return []
        return [
          {
            id: newId(),
            entrada: {
              ...base,
              name: `${n.nome} (Rank ${n.rank} · ${TITULO_DO_RANK[n.rank]})`,
              description: [n.descricao, base.description].filter(Boolean).join('\n\n'),
              notes: `Invocação de ${c.nome}.\n${base.notes ?? ''}`.trim(),
            },
            podeInvocar: RANKS.indexOf(n.rank) <= teto,
          },
        ]
      })
  const travadas = invocacoes.filter((i) => !i.podeInvocar)
  if (travadas.length)
    avisos.push(
      `${c.nome} ainda não consegue invocar ${travadas.map((i) => i.entrada.name.replace(/\s*\(Rank [^)]*\)$/, '')).join(', ')}: o rank passa do rank máximo de jutsu dele (Rank ${el.rankMax}). Ficam ligadas à ficha, travadas até ele subir — o mestre pode pôr em jogo mesmo assim.`,
    )

  return {
    tipo: civil ? 'civil' : 'ninja',
    ficha: c.contratos.length && !civil ? { ...ficha, contratos: c.contratos } : ficha,
    avisos,
    bloqueados,
    resposta: c.resposta,
    comentario,
    ...comum,
    invocacoes,
  }
}
