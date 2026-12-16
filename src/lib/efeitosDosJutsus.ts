/**
 * Efeito visual de cada jutsu (e de alguns itens): a animação que aparece
 * embaixo da peça de quem lança, para todo mundo que está vendo o mapa.
 *
 * As folhas de efeito (public/efeitos/*.webp) são tiras de 9 quadros, do
 * surgimento à dispersão, todas circulares — por isso cabem bem embaixo da
 * peça, como uma área.
 *
 * Como cada jutsu ganha o seu (a primeira regra que bater vale):
 *
 * 1. Estilo elemental declarado (Água, Fogo, Vento, Terra, Relâmpago): o
 *    elemento — e o de gelo, quando o nome fala de gelo. Vento é SÓ para os
 *    de vento.
 * 2. O tema do nome (vale para qualquer categoria): insetos, veneno, gelo,
 *    penas (sono, sonho, aves), pétalas (flores), clone/substituição/
 *    invocação (fumaça branca), fuga e esconderijo (bomba de fumaça escura),
 *    elemento no nome (Bola de Chamas Uchiha).
 * 3. Para Ninjutsu, Taijutsu, Bukijutsu e clãs, o que o jutsu faz: movimento
 *    (rastro), selos, cura e sentidos (pulso de chakra), chakra moldado
 *    (redemoinho azul), golpe (impacto).
 * 4. O padrão da categoria: Genjutsu → pétalas (ilusão); Taijutsu e
 *    Bukijutsu → impacto; Ninjutsu → chakra; clã → o jeito do clã.
 *
 * Ataque com arma, sem jutsu: nada. Função pura; quem toca é a tela de jogo.
 */
import type { JutsuCatalogEntry } from '../types'

export type EfeitoDeJutsu =
  | 'agua'
  | 'terra'
  | 'raio'
  | 'fogo'
  | 'vento'
  | 'gelo'
  | 'fumaca'
  | 'bomba'
  | 'veneno'
  | 'chakra'
  | 'pulso'
  | 'impacto'
  | 'rastro'
  | 'insetos'
  | 'penas'
  | 'petalas'

export const EFEITOS: readonly EfeitoDeJutsu[] = [
  'agua',
  'terra',
  'raio',
  'fogo',
  'vento',
  'gelo',
  'fumaca',
  'bomba',
  'veneno',
  'chakra',
  'pulso',
  'impacto',
  'rastro',
  'insetos',
  'penas',
  'petalas',
]

export const NOME_DO_EFEITO: Record<EfeitoDeJutsu, string> = {
  agua: 'Água',
  terra: 'Terra',
  raio: 'Raio',
  fogo: 'Fogo',
  vento: 'Vento',
  gelo: 'Gelo',
  fumaca: 'Fumaça',
  bomba: 'Bomba de fumaça',
  veneno: 'Fumaça venenosa',
  chakra: 'Chakra',
  pulso: 'Pulso de chakra',
  impacto: 'Impacto',
  rastro: 'Rastro de movimento',
  insetos: 'Insetos',
  penas: 'Penas',
  petalas: 'Pétalas',
}

/** Quadros de cada tira e quanto a animação dura inteira. */
export const QUADROS_DO_EFEITO = 9
/** 1,6 s: cada um dos 9 quadros fica uns 180 ms na tela (o mesmo valor está em index.css). */
export const DURACAO_DO_EFEITO_MS = 1600

export function urlDoEfeito(e: EfeitoDeJutsu): string {
  return `/efeitos/${e}.webp`
}

function normal(s: string | undefined): string {
  return (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

type Regra = [RegExp, EfeitoDeJutsu]

/** 1. Categoria e palavras-chave do manual: o elemento declarado. */
const ELEMENTO_DECLARADO: Regra[] = [
  [/estilo agua|liberacao de agua|\bsuiton\b/, 'agua'],
  [/estilo fogo|liberacao de fogo|\bkaton\b/, 'fogo'],
  [/estilo vento|liberacao de vento|\bfuuton\b|\bfuton\b/, 'vento'],
  [/estilo terra|liberacao de terra|\bdoton\b|magnetismo/, 'terra'],
  [/estilo relampago|liberacao do raio|liberacao de raio|\braiton\b/, 'raio'],
]

const GELO = /\b(gelo|gelad\w*|neves?|congel\w*|glacia\w*|hyoton|cristais de gelo)\b/

/** 2. O tema do nome, em qualquer categoria. A ordem importa. */
const TEMA_DO_NOME: Regra[] = [
  [/deus voador do trovao|hiraishin|trovao guia|sombra da folha dancante|investida das sombras/, 'rastro'],
  [/^detectar/, 'pulso'],
  [/impacto da flor de cerejeira|selos? explosiv\w*/, 'impacto'],
  [/\b(insetos?|enxames?|besouros?|kikaichu|vespas?|abelhas?|parasit\w*|casulo)\b/, 'insetos'],
  [/\b(venen\w*|toxin\w*|toxic\w*|acid\w*|fetid\w*|enfermidade|doenca|vitriol\w*|peste|praga|corrosiv\w*)\b/, 'veneno'],
  [GELO, 'gelo'],
  [/\b(penas?|plumas?|corvos?|passaros?|aves?|asas?|sono|dormir|adormec\w*|sonhos?|nirvana|garca|falcao)\b/, 'penas'],
  [/\b(flor|flores|petalas?|sakura|cerejeiras?|rosas?|jardim|primavera)\b/, 'petalas'],
  [/\b((multi)?clones?|substituicao|invocacao|invocar|transformacao|polimorfia|disfarce|rashomon|marionete)\b/, 'fumaca'],
  [/\b(fumaca|nevoa|escapada|fuga|invisibilidade|camuflagem|escuridao|nao-deteccao|desaparec\w*|sombras?)\b/, 'bomba'],
  [/\b(fogo|chamas?|incendi\w*|brasas?|fenix|labaredas?)\b/, 'fogo'],
  [/\b(agua|aquatic\w*)\b/, 'agua'],
  [/\b(relampag\w*|chidori|raikiri|trovejante|trovao)\b/, 'raio'],
  [/\b(terra|pedras?|rochas?|areia|terremoto)\b/, 'terra'],
]

/** 3. O que o jutsu faz, para quem não é Genjutsu. */
const MOVIMENTO_NO_NOME =
  /\b(salto|saltos|catapulta|cintilacao|passos?|corrida|velocidade|investida|movimentacao|deslocamento|teleporte|viagem|esquiva|shunshin|piscar|redemoinho da folha|dancas?|reflexos?|reacoes)\b/
const MOVIMENTO_NA_DESCRICAO =
  /\b(teleporta\w*|se move|mova-se|move-se|deslocamento|velocidade de deslocamento|metros de movimento|movimento extra|salta|saltar|corre ate|disparada)\b/
const PULSO =
  /\b(selos?|selar|selamento|barreira|protecao|escudo|sensor\w*|detect\w*|alarme|aura|curas?|curativ\w*|regener\w*|reviv\w*|restaura\w*|elixir|medic\w*|transferencia|marcas?|luz|campo|gaiola|banimento|formacao|virtude|ajuda|consertar|renascimento|liberar)\b/
const CHAKRA =
  /\b(chakra|rasengan|bisturi|agulhas?|palmas?|punho gentil|juken|kaiten|rotacao|trigramas|hakke|byakugou|forca de 100|forca de 1000|chakra moldado)\b/
const IMPACTO =
  /\b(golpes?|socos?|chutes?|punhos?|impacto|explos\w*|quebra\w*|esmag\w*|pancada|martelo|bomba|bombinha|investida|ataque|lotus|dinamico|pressao|soco|cotovelada|joelhada|arremesso)\b/

/** 4. O jeito de cada clã, quando nada acima decidiu. */
const DO_CLA: Record<string, EfeitoDeJutsu> = {
  aburame: 'insetos',
  akimichi: 'impacto',
  hyuga: 'chakra',
  inuzuka: 'rastro',
  nara: 'bomba',
  uzumaki: 'pulso',
  yamanaka: 'petalas',
  fuma: 'rastro',
}

function primeira(regras: Regra[], texto: string): EfeitoDeJutsu | null {
  for (const [re, e] of regras) if (re.test(texto)) return e
  return null
}

export function efeitoDoJutsu(
  entry: Pick<JutsuCatalogEntry, 'name' | 'category' | 'keywords'> & { description?: string; clanId?: string } | undefined | null,
): EfeitoDeJutsu | null {
  if (!entry) return null
  const nome = normal(entry.name)
  const cat = normal(entry.category)
  const chaves = normal(entry.keywords)

  // 1. Elemento declarado (gelo dentro de Água ou Vento é gelo).
  const elemento = primeira(ELEMENTO_DECLARADO, `${cat} , ${chaves}`)
  if (elemento) return (elemento === 'agua' || elemento === 'vento') && GELO.test(nome) ? 'gelo' : elemento

  // 2. Tema do nome.
  const tema = primeira(TEMA_DO_NOME, nome)
  if (tema) return tema

  const genjutsu = cat === 'genjutsu' || /\bgenjutsu\b/.test(chaves)
  const desc = normal(entry.description)
  if (genjutsu) {
    if (/\b(sono|dorm\w*|adormec\w*|sonho\w*|inconscien\w*)\b/.test(desc)) return 'penas'
    return 'petalas'
  }

  // 3. O que faz.
  if (MOVIMENTO_NO_NOME.test(nome)) return 'rastro'
  if (/\b(fuinjutsu|medico|sensorial|selo)\b/.test(chaves) || PULSO.test(nome)) return 'pulso'
  if (CHAKRA.test(nome)) return 'chakra'
  if (IMPACTO.test(nome)) return 'impacto'
  const temDano = /\d+d\d+/.test(desc)
  if (!temDano && MOVIMENTO_NA_DESCRICAO.test(desc)) return 'rastro'

  // 4. Padrão.
  // Uchiha: o Sharingan e os genjutsu ficam com pétalas; o resto é golpe.
  if (entry.clanId === 'uchiha') return /genjutsu|sharingan/.test(nome) ? 'petalas' : 'impacto'
  if (entry.clanId && DO_CLA[entry.clanId]) return DO_CLA[entry.clanId]
  if (cat === 'taijutsu' || cat === 'bukijutsu') return 'impacto'
  return 'chakra'
}

/**
 * Item da mochila que tem efeito no mapa (explosivos): a bomba de fumaça, o
 * gás venenoso, as bombas de elemento e os selos explosivos.
 */
export function efeitoDoItem(nome: string | undefined): EfeitoDeJutsu | null {
  const n = normal(nome)
  if (/venen|gas|toxic/.test(n)) return 'veneno'
  if (/fumaca|pimenta/.test(n)) return 'bomba'
  if (/gelo/.test(n)) return 'gelo'
  if (/choque|eletric/.test(n)) return 'raio'
  if (/bomba de fogo|incendi/.test(n)) return 'fogo'
  if (/explos|rompimento/.test(n)) return 'impacto'
  if (/selo de luz/.test(n)) return 'pulso'
  return null
}
