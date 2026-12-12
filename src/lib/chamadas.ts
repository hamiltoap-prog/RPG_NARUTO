import { ARMORS, GEAR, WEAPONS } from '../data/equipment'
import { SKILLS } from '../data/skills'
import {
  armorClassFor,
  armorFromCatalog,
  bundleSize,
  isThrowable,
  parseRyoCost,
  stackArmor,
  stackGear,
  stackWeapon,
  weaponFromCatalog,
} from './equipment'
import { newId } from './id'
import type { Armor, AttributeKey, InventoryItem, Modifiers, Weapon } from '../types'

/**
 * "O mestre manda rolar": dois testes que o mestre libera para um personagem
 * e o jogador rola na tela dele.
 *
 *  - Busca: vasculhar um lugar. Quanto melhor o dado, melhores as coisas
 *    achadas; dado ruim acha coisa banal e pouco dinheiro. O mestre escolhe o
 *    nível do lugar (simples, média, avançada), pode deixar itens especiais
 *    que só aparecem a partir de certa faixa e, nas buscas média e avançada,
 *    uma informação escrita — que só entra no sorteio se estiver escrita.
 *  - Sabe ou não sabe: o resultado (SIM/NÃO) é público; o texto que o mestre
 *    escrever vai só para quem rolou. Na sorte é 50/50; com perícias, ter as
 *    perícias escolhidas dá vantagem, ter só parte é normal, nenhuma é
 *    desvantagem.
 *
 * Tudo aqui é conta pura, com o sorteio injetável, para o check conseguir
 * travar os números. Quem rola de verdade é o aparelho do mestre (ver
 * components/ResolvedorDeChamadas): o jogador só pede, como no jutsu.
 * ------------------------------------------------------------------------- */

export type Sorteio = () => number

export type TipoDeChamada = 'busca' | 'saber'
export type NivelDeBusca = 'simples' | 'media' | 'avancada'
export type Faixa = 'falha' | 'pouco' | 'sucesso' | 'bom' | 'otimo'
export type ModoDoSaber = 'sorte' | 'pericias'
export type Jeito = 'vantagem' | 'normal' | 'desvantagem'

/**
 * aguardando → o jogador ainda não rolou
 * rolando    → o jogador apertou "Rolar"; o aparelho do mestre resolve
 * resolvida  → saiu o resultado (no saber, é o fim)
 * distribuindo → (busca) o jogador escolheu com quem fica cada item
 * concluida  → (busca) os itens já estão nas fichas
 * cancelada  → o mestre desistiu
 */
export type StatusDaChamada = 'aguardando' | 'rolando' | 'resolvida' | 'distribuindo' | 'concluida' | 'cancelada'

export const FAIXAS: Faixa[] = ['falha', 'pouco', 'sucesso', 'bom', 'otimo']
export const NOME_DA_FAIXA: Record<Faixa, string> = {
  falha: 'Falha',
  pouco: 'Quase nada',
  sucesso: 'Sucesso',
  bom: 'Bom achado',
  otimo: 'Achado excelente',
}
export const NOME_DO_NIVEL: Record<NivelDeBusca, string> = {
  simples: 'Busca simples',
  media: 'Busca média',
  avancada: 'Busca avançada',
}
/** CD sugerida para cada nível — o mestre pode trocar. */
export const CD_DO_NIVEL: Record<NivelDeBusca, number> = { simples: 10, media: 13, avancada: 16 }
export const CD_DO_SABER = 12

export type TipoDeItem = 'weapon' | 'armor' | 'gear'

export interface ItemAchado {
  id: string
  tipo: TipoDeItem
  nome: string
  quantidade: number
  nota?: string
  /** Deixado à mão pelo mestre, e não sorteado. */
  especial?: boolean
}

/** Item que o mestre deixa no lugar; aparece a partir da faixa `quando`. */
export interface EspecialDaBusca {
  id: string
  nome: string
  quantidade: number
  nota?: string
  quando: 'sucesso' | 'bom' | 'otimo'
}

export interface ResultadoDaBusca {
  tipo: 'busca'
  dados: number[]
  modificador: number
  total: number
  faixa: Faixa
  itens: ItemAchado[]
  ryo: number
  /** Só quando o mestre escreveu e o sorteio deixou passar. Vai só para quem rolou. */
  informacao?: string
}

export interface ResultadoDoSaber {
  tipo: 'saber'
  dados: number[]
  /** O d20 que valeu (o maior na vantagem, o menor na desvantagem). */
  valeu: number
  modificador: number
  total: number
  sabe: boolean
  jeito: Jeito | 'sorte'
  /** Quantas das perícias escolhidas o personagem tem, de quantas. */
  acertos?: number
  de?: number
  /** Texto do mestre — só para quem rolou. */
  texto?: string
  /** Soube e o teste valia uma carta do Bingo Book. Completa = com o verso. */
  bingo?: { alvo: string; nome: string; completa: boolean }
}

/** Documento que o jogador lê (só o dono e o mestre). Nada que estrague a
 * surpresa mora aqui antes de rolar: CD, especiais, informação e textos
 * ficam em `SegredosDaChamada`, que só o mestre lê. */
export interface Chamada {
  id: string
  tableId: string
  tipo: TipoDeChamada
  characterId: string
  characterName: string
  ownerUid: string
  /** O que o jogador lê: "Vasculhar a cabana", "Você reconhece este selo?". */
  titulo: string
  status: StatusDaChamada
  criadaEm: number
  pedidaEm?: number
  resolvidaEm?: number
  // Busca
  nivel?: NivelDeBusca
  pericia?: string
  // Saber
  modo?: ModoDoSaber
  pericias?: string[]
  resultado?: ResultadoDaBusca | ResultadoDoSaber
  /** Busca: para quem vai cada item (id do item → id da ficha). */
  destinos?: Record<string, string>
  /** Busca: como ficou a entrega, para o jogador ver. */
  entregues?: { nome: string; para: string }[]
}

export interface SegredosDaChamada {
  id: string
  cd: number
  especiais?: EspecialDaBusca[]
  informacao?: string
  /** Saber: texto para quem rolou, se souber. */
  textoSim?: string
  /** Saber: texto para quem rolou, se não souber. */
  textoNao?: string
  /** Saber: se souber, ganha a carta deste alvo no Bingo Book. */
  bingo?: { alvo: string; nome: string }
}

/** Só o que a conta precisa da ficha. */
export interface QuemRola {
  modifiers: Modifiers
  proficiencyBonus: number
  proficiencies: string[]
  /** Mestre Estrategista: vantagem nos testes que valem carta do Bingo Book. */
  estrategista?: boolean
}

/* ---------------------------------------------------------------------------
 * Dado
 * ------------------------------------------------------------------------- */

export function d20(sortear: Sorteio = Math.random): number {
  return 1 + Math.min(19, Math.floor(sortear() * 20))
}

function dados(qtd: number, lados: number, sortear: Sorteio): number {
  let soma = 0
  for (let i = 0; i < qtd; i++) soma += 1 + Math.min(lados - 1, Math.floor(sortear() * lados))
  return soma
}

/** Rola com vantagem/desvantagem: devolve os dois dados e o que valeu. */
export function rolarD20(jeito: Jeito, sortear: Sorteio = Math.random): { dados: number[]; valeu: number } {
  const a = d20(sortear)
  if (jeito === 'normal') return { dados: [a], valeu: a }
  const b = d20(sortear)
  return { dados: [a, b], valeu: jeito === 'vantagem' ? Math.max(a, b) : Math.min(a, b) }
}

/* ---------------------------------------------------------------------------
 * Perícias
 * ------------------------------------------------------------------------- */

/** Sem acento e sem caixa: "Investigação" bate com "investigacao". */
export function chave(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function temPericia(quem: Pick<QuemRola, 'proficiencies'>, pericia: string): boolean {
  const alvo = chave(pericia)
  return quem.proficiencies.some((p) => chave(p) === alvo)
}

export function atributoDaPericia(pericia: string): AttributeKey | undefined {
  const alvo = chave(pericia)
  return SKILLS.find((s) => chave(s.name) === alvo)?.attribute
}

/** Teste de perícia comum: atributo da perícia + proficiência se treinado. */
export function modificadorDaPericia(quem: QuemRola, pericia: string): number {
  const atributo = atributoDaPericia(pericia)
  const base = atributo ? quem.modifiers[atributo] : 0
  return base + (temPericia(quem, pericia) ? quem.proficiencyBonus : 0)
}

/* ---------------------------------------------------------------------------
 * Sabe ou não sabe
 * ------------------------------------------------------------------------- */

export interface ContaDoSaber {
  jeito: Jeito
  modificador: number
  acertos: number
  de: number
}

/**
 * Com perícias: ter todas as escolhidas dá vantagem; ter parte, rolagem
 * normal; nenhuma, desvantagem. Soma o melhor atributo entre as perícias do
 * manual escolhidas e, se tiver ao menos uma, a proficiência. Perícia que não
 * é do manual (um idioma, por exemplo) conta para vantagem mas não traz
 * atributo.
 */
export function contaDoSaber(quem: QuemRola, pericias: readonly string[]): ContaDoSaber {
  const lista = pericias.filter((p) => p.trim())
  const acertos = lista.filter((p) => temPericia(quem, p)).length
  const jeito: Jeito = acertos === 0 ? 'desvantagem' : acertos === lista.length ? 'vantagem' : 'normal'
  const atributos = lista.map(atributoDaPericia).filter((a): a is AttributeKey => Boolean(a))
  const melhor = atributos.length > 0 ? Math.max(...atributos.map((a) => quem.modifiers[a])) : 0
  return { jeito, modificador: melhor + (acertos > 0 ? quem.proficiencyBonus : 0), acertos, de: lista.length }
}

/** O 20 natural sempre sabe; o 1 natural nunca. */
export function sabeComDado(valeu: number, total: number, cd: number): boolean {
  if (valeu === 20) return true
  if (valeu === 1) return false
  return total >= cd
}

/** Chance exata de saber, para o mestre ver antes de mandar. */
export function chanceDeSaber(
  modo: ModoDoSaber,
  quem: QuemRola | null,
  pericias: readonly string[],
  cd: number,
  /** Teste que vale carta e quem rola é Estrategista: vantagem. */
  facilidade = false,
): number {
  const comPericias = modo === 'pericias' && pericias.some((p) => p.trim())
  if (!comPericias || !quem) return facilidade ? 0.75 : 0.5
  const conta = contaDoSaber(quem, pericias)
  const jeito: Jeito = facilidade ? 'vantagem' : conta.jeito
  const { modificador } = conta
  const p = (d: number) => (sabeComDado(d, d + modificador, cd) ? 1 : 0)
  let chance = 0
  for (let a = 1; a <= 20; a++) {
    if (jeito === 'normal') {
      chance += p(a) / 20
      continue
    }
    for (let b = 1; b <= 20; b++) {
      const valeu = jeito === 'vantagem' ? Math.max(a, b) : Math.min(a, b)
      chance += p(valeu) / 400
    }
  }
  return chance
}

/** A carta que o teste rende: só para quem soube. Sucesso por 5+ (ou 20
 * natural) dá a carta completa, com o verso. */
function cartaDoSaber(
  segredos: Pick<SegredosDaChamada, 'bingo'>,
  sabe: boolean,
  valeu: number,
  total: number,
  cd: number,
): Pick<ResultadoDoSaber, 'bingo'> {
  if (!sabe || !segredos.bingo) return {}
  return { bingo: { ...segredos.bingo, completa: valeu === 20 || total >= cd + 5 } }
}

export function resolverSaber(
  chamada: Pick<Chamada, 'modo' | 'pericias'>,
  segredos: Pick<SegredosDaChamada, 'cd' | 'textoSim' | 'textoNao' | 'bingo'>,
  quem: QuemRola,
  sortear: Sorteio = Math.random,
): ResultadoDoSaber {
  // O Estrategista tem o Bingo Book à mão: vantagem quando o teste vale carta.
  const facilidade = Boolean(segredos.bingo && quem.estrategista)
  if (chamada.modo !== 'pericias' || !(chamada.pericias ?? []).some((p) => p.trim())) {
    const rolagem = facilidade ? rolarD20('vantagem', sortear) : { dados: [d20(sortear)], valeu: 0 }
    const valeu = facilidade ? rolagem.valeu : rolagem.dados[0]
    const sabe = valeu >= 11
    const texto = (sabe ? segredos.textoSim : segredos.textoNao)?.trim()
    return {
      tipo: 'saber',
      dados: rolagem.dados,
      valeu,
      modificador: 0,
      total: valeu,
      sabe,
      jeito: facilidade ? 'vantagem' : 'sorte',
      ...(texto ? { texto } : {}),
      ...cartaDoSaber(segredos, sabe, valeu, valeu, 11),
    }
  }
  const conta = contaDoSaber(quem, chamada.pericias ?? [])
  const jeito: Jeito = facilidade ? 'vantagem' : conta.jeito
  const rolagem = rolarD20(jeito, sortear)
  const total = rolagem.valeu + conta.modificador
  const sabe = sabeComDado(rolagem.valeu, total, segredos.cd)
  const texto = (sabe ? segredos.textoSim : segredos.textoNao)?.trim()
  return {
    ...cartaDoSaber(segredos, sabe, rolagem.valeu, total, segredos.cd),
    tipo: 'saber',
    dados: rolagem.dados,
    valeu: rolagem.valeu,
    modificador: conta.modificador,
    total,
    sabe,
    jeito,
    acertos: conta.acertos,
    de: conta.de,
    ...(texto ? { texto } : {}),
  }
}

/* ---------------------------------------------------------------------------
 * Busca
 * ------------------------------------------------------------------------- */

/** Da margem (total − CD) para a faixa. O 20 natural sobe uma faixa (e no
 * mínimo é sucesso); o 1 natural é falha. */
export function faixaDaBusca(dado: number, total: number, cd: number): Faixa {
  if (dado === 1) return 'falha'
  const margem = total - cd
  let i = margem <= -6 ? 0 : margem < 0 ? 1 : margem < 5 ? 2 : margem < 10 ? 3 : 4
  if (dado === 20) i = Math.max(2, Math.min(4, i + 1))
  return FAIXAS[i]
}

export function faixaAlcanca(faixa: Faixa, minima: Faixa): boolean {
  return FAIXAS.indexOf(faixa) >= FAIXAS.indexOf(minima)
}

/** Patamares de valor do que pode estar largado por aí. Acima de 1000 ryo
 * nunca é sorteado: isso é coisa que o mestre deixa à mão. */
export type Patamar = 'banal' | 'comum' | 'bom' | 'raro'
export const PATAMARES: Patamar[] = ['banal', 'comum', 'bom', 'raro']

export function patamarDoPreco(custo: number): Patamar | null {
  if (custo <= 0 || custo > 1000) return null
  if (custo <= 10) return 'banal'
  if (custo <= 50) return 'comum'
  if (custo <= 300) return 'bom'
  return 'raro'
}

export interface ItemDoCatalogo {
  tipo: TipoDeItem
  nome: string
  custo: number
  patamar: Patamar
  nota?: string
}

/** O que pode aparecer numa busca, do catálogo do manual. */
export function poolDaBusca(): ItemDoCatalogo[] {
  const lista: ItemDoCatalogo[] = []
  for (const w of WEAPONS) {
    const custo = parseRyoCost(w.cost)
    const patamar = patamarDoPreco(custo)
    if (patamar) lista.push({ tipo: 'weapon', nome: w.name, custo, patamar })
  }
  for (const a of ARMORS) {
    const custo = parseRyoCost(a.cost)
    const patamar = patamarDoPreco(custo)
    if (patamar && !a.houseRule) lista.push({ tipo: 'armor', nome: a.name, custo, patamar })
  }
  for (const g of GEAR) {
    const custo = parseRyoCost(g.cost)
    const patamar = patamarDoPreco(custo)
    if (patamar && !g.houseRule) lista.push({ tipo: 'gear', nome: g.name, custo, patamar, nota: g.effect })
  }
  return lista
}

/** Até onde cada nível de lugar pode guardar. */
export const PATAMARES_DO_NIVEL: Record<NivelDeBusca, Patamar[]> = {
  simples: ['banal', 'comum'],
  media: ['banal', 'comum', 'bom'],
  avancada: ['banal', 'comum', 'bom', 'raro'],
}

/** Peso de cada patamar por faixa: dado ruim puxa para o banal, dado bom
 * puxa para o melhor que o lugar permite. */
const PESOS: Record<Faixa, number[]> = {
  falha: [1, 0, 0, 0],
  pouco: [1, 0, 0, 0],
  sucesso: [3, 1.5, 0.4, 0.1],
  bom: [1, 2, 1.5, 0.5],
  otimo: [0.3, 1, 2, 2],
}

/** Quantos itens sorteados por faixa (antes dos especiais). */
const QUANTOS: Record<Faixa, [number, number]> = {
  falha: [0, 0],
  pouco: [1, 1],
  sucesso: [1, 2],
  bom: [2, 2],
  otimo: [2, 3],
}

/** Ryo achado: dados por faixa × multiplicador do lugar. */
const DADOS_DE_RYO: Record<Faixa, number> = { falha: 0, pouco: 1, sucesso: 2, bom: 3, otimo: 5 }
export const RYO_DO_NIVEL: Record<NivelDeBusca, number> = { simples: 1, media: 5, avancada: 20 }

/** Chance de a informação escrita pelo mestre sair, por faixa. */
const CHANCE_DA_INFORMACAO: Record<'media' | 'avancada', Record<Faixa, number>> = {
  media: { falha: 0, pouco: 0.1, sucesso: 0.5, bom: 0.75, otimo: 1 },
  avancada: { falha: 0, pouco: 0.15, sucesso: 0.6, bom: 0.85, otimo: 1 },
}

export function chanceDaInformacao(nivel: NivelDeBusca, faixa: Faixa): number {
  return nivel === 'simples' ? 0 : CHANCE_DA_INFORMACAO[nivel][faixa]
}

function escolherPatamar(nivel: NivelDeBusca, faixa: Faixa, sortear: Sorteio): Patamar {
  const permitidos = PATAMARES_DO_NIVEL[nivel]
  const pesos = permitidos.map((_, i) => PESOS[faixa][i])
  const soma = pesos.reduce((a, b) => a + b, 0)
  let r = sortear() * soma
  for (let i = 0; i < permitidos.length; i++) {
    r -= pesos[i]
    if (r < 0) return permitidos[i]
  }
  return permitidos[0]
}

/** Quantas unidades vêm: maço do catálogo, ou um punhado de arma barata de
 * arremesso (kunai largada por aí vem em mais de uma). */
function unidades(item: ItemDoCatalogo, sortear: Sorteio): number {
  if (item.tipo !== 'weapon') return 1
  const maco = bundleSize(item.nome)
  if (maco > 1) return maco
  const w = WEAPONS.find((x) => x.name === item.nome)
  if (w && isThrowable(w.properties) && item.custo <= 5) return 1 + Math.floor(sortear() * 4)
  return 1
}

/** Acha o tipo de um item pelo nome (para os especiais do mestre). */
export function tipoPeloNome(nome: string): { tipo: TipoDeItem; nota?: string } {
  const alvo = chave(nome)
  if (WEAPONS.some((w) => chave(w.name) === alvo)) return { tipo: 'weapon' }
  if (ARMORS.some((a) => chave(a.name) === alvo)) return { tipo: 'armor' }
  const g = GEAR.find((x) => chave(x.name) === alvo)
  return { tipo: 'gear', ...(g?.effect ? { nota: g.effect } : {}) }
}

/** Mesmo nome sorteado duas vezes vira uma linha só. */
function juntar(itens: ItemAchado[]): ItemAchado[] {
  const saida: ItemAchado[] = []
  for (const i of itens) {
    const igual = saida.find((s) => s.tipo === i.tipo && chave(s.nome) === chave(i.nome) && !s.especial && !i.especial)
    if (igual) igual.quantidade += i.quantidade
    else saida.push({ ...i })
  }
  return saida
}

export function sortearAchados(
  nivel: NivelDeBusca,
  faixa: Faixa,
  segredos: Pick<SegredosDaChamada, 'especiais' | 'informacao'>,
  sortear: Sorteio = Math.random,
  pool: ItemDoCatalogo[] = poolDaBusca(),
  gerarId: () => string = newId,
): Pick<ResultadoDaBusca, 'itens' | 'ryo' | 'informacao'> {
  const [min, max] = QUANTOS[faixa]
  const quantos = min + Math.floor(sortear() * (max - min + 1))
  const itens: ItemAchado[] = []
  for (let i = 0; i < quantos; i++) {
    const patamar = escolherPatamar(nivel, faixa, sortear)
    const opcoes = pool.filter((p) => p.patamar === patamar)
    if (opcoes.length === 0) continue
    const item = opcoes[Math.min(opcoes.length - 1, Math.floor(sortear() * opcoes.length))]
    itens.push({
      id: gerarId(),
      tipo: item.tipo,
      nome: item.nome,
      quantidade: unidades(item, sortear),
      ...(item.nota ? { nota: item.nota } : {}),
    })
  }

  for (const e of segredos.especiais ?? []) {
    if (!e.nome.trim() || !faixaAlcanca(faixa, e.quando)) continue
    const { tipo, nota } = tipoPeloNome(e.nome)
    const notaFinal = e.nota?.trim() || nota
    itens.push({
      id: gerarId(),
      tipo,
      nome: e.nome.trim(),
      quantidade: Math.max(1, Math.floor(e.quantidade || 1)),
      especial: true,
      ...(notaFinal ? { nota: notaFinal } : {}),
    })
  }

  // Falha ainda pode render umas moedas no chão — metade das vezes.
  const ryo =
    faixa === 'falha'
      ? sortear() < 0.5
        ? dados(1, 4, sortear) * RYO_DO_NIVEL[nivel]
        : 0
      : dados(DADOS_DE_RYO[faixa], 6, sortear) * RYO_DO_NIVEL[nivel]

  const texto = segredos.informacao?.trim()
  const informacao = texto && sortear() < chanceDaInformacao(nivel, faixa) ? texto : undefined

  return { itens: juntar(itens), ryo, ...(informacao ? { informacao } : {}) }
}

export function resolverBusca(
  chamada: Pick<Chamada, 'nivel' | 'pericia'>,
  segredos: Pick<SegredosDaChamada, 'cd' | 'especiais' | 'informacao'>,
  quem: QuemRola,
  sortear: Sorteio = Math.random,
): ResultadoDaBusca {
  const nivel = chamada.nivel ?? 'simples'
  const modificador = chamada.pericia ? modificadorDaPericia(quem, chamada.pericia) : 0
  const dado = d20(sortear)
  const total = dado + modificador
  const faixa = faixaDaBusca(dado, total, segredos.cd)
  return { tipo: 'busca', dados: [dado], modificador, total, faixa, ...sortearAchados(nivel, faixa, segredos, sortear) }
}

/* ---------------------------------------------------------------------------
 * Entrega: o que muda na ficha de quem recebe
 * ------------------------------------------------------------------------- */

export interface FichaQueRecebe {
  modifiers: Modifiers
  proficiencyBonus: number
  weapons: Weapon[]
  armor: Armor[]
  equipment: InventoryItem[]
  ryo: number
}

/** Põe os itens (e o ryo) na ficha, empilhando no que já existe. */
export function patchDaEntrega(
  ficha: FichaQueRecebe,
  itens: readonly ItemAchado[],
  ryo = 0,
): Partial<Pick<FichaQueRecebe, 'weapons' | 'armor' | 'equipment' | 'ryo'>> & { armorClass?: number } {
  const patch: Partial<Pick<FichaQueRecebe, 'weapons' | 'armor' | 'equipment' | 'ryo'>> & { armorClass?: number } = {}
  let weapons = ficha.weapons
  let armor = ficha.armor
  let equipment = ficha.equipment
  for (const item of itens) {
    if (item.tipo === 'weapon') {
      const e = WEAPONS.find((w) => chave(w.name) === chave(item.nome))
      if (e) {
        weapons = stackWeapon(weapons, weaponFromCatalog(e), item.quantidade)
        patch.weapons = weapons
        continue
      }
    }
    if (item.tipo === 'armor') {
      const e = ARMORS.find((a) => chave(a.name) === chave(item.nome))
      if (e) {
        // Armadura achada vai para a mochila, não para o corpo: quem acha
        // decide se veste. Por isso entra desequipada e a CA não muda.
        for (let i = 0; i < item.quantidade; i++) armor = stackArmor(armor, { ...armorFromCatalog(e), equipped: false })
        patch.armor = armor
        patch.armorClass = armorClassFor(ficha, armor)
        continue
      }
    }
    equipment = stackGear(equipment, item.nome, item.quantidade, item.nota)
    patch.equipment = equipment
  }
  if (ryo > 0) patch.ryo = (ficha.ryo || 0) + ryo
  return patch
}

/** Frase curta do que foi achado, para o registro e para a tela. */
export function descreverAchados(itens: readonly ItemAchado[], ryo: number): string {
  const partes = itens.map((i) => (i.quantidade > 1 ? `${i.nome} ×${i.quantidade}` : i.nome))
  if (ryo > 0) partes.push(`${ryo} ryo`)
  return partes.length > 0 ? partes.join(', ') : 'nada'
}

/** Fichas de personagem com peça no mapa e à vista (fora da bandeja, não
 * oculta): é para esses que dá para passar um item achado. */
export function fichasNaTela(tokens: readonly { refType?: string; refId?: string; onBoard?: boolean; oculta?: boolean }[]): Set<string> {
  return new Set(
    tokens
      .filter((t) => t.refType === 'character' && t.refId && t.onBoard !== false && !t.oculta)
      .map((t) => t.refId as string),
  )
}

/** Para quem vai cada item: o escolhido, se estiver na tela; senão, quem achou. */
export function destinoValido(destino: string | undefined, quemAchou: string, naTela: ReadonlySet<string>): string {
  return destino && (destino === quemAchou || naTela.has(destino)) ? destino : quemAchou
}
