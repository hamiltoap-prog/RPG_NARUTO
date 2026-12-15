/**
 * Efeito visual de cada jutsu: a animação que aparece embaixo da peça de
 * quem lança, para todo mundo que está vendo o mapa.
 *
 * As folhas de efeito (public/efeitos/*.webp) são tiras de 9 quadros, do
 * surgimento à dispersão, todas circulares — por isso cabem bem embaixo da
 * peça, como uma área.
 *
 * - Estilos elementais (Água, Fogo, Vento, Terra, Relâmpago): o elemento.
 * - Jutsu de clã, Hijutsu e Ninjutsu sem elemento: o elemento quando o nome
 *   diz (Bola de Fogo dos Uchiha, por exemplo); senão, fumaça.
 * - Ninjutsu comum, Genjutsu, Fuinjutsu, médicos (clone, substituição,
 *   invocação...): fumaça.
 * - Taijutsu e Bukijutsu: vento (o deslocamento de ar do golpe).
 * - Ataque com arma, sem jutsu: nada.
 *
 * Função pura; quem toca a animação é a tela de jogo.
 */
import type { JutsuCatalogEntry } from '../types'

export type EfeitoDeJutsu = 'agua' | 'terra' | 'raio' | 'fogo' | 'vento' | 'fumaca'

export const EFEITOS: readonly EfeitoDeJutsu[] = ['agua', 'terra', 'raio', 'fogo', 'vento', 'fumaca']

export const NOME_DO_EFEITO: Record<EfeitoDeJutsu, string> = {
  agua: 'Água',
  terra: 'Terra',
  raio: 'Raio',
  fogo: 'Fogo',
  vento: 'Vento',
  fumaca: 'Fumaça',
}

/** Quadros de cada tira e quanto a animação dura inteira. */
export const QUADROS_DO_EFEITO = 9
export const DURACAO_DO_EFEITO_MS = 1000
/** Quando a fumaça está no auge e a peça do clone pode surgir no meio dela. */
export const PECA_SURGE_NA_FUMACA_MS = 400

export function urlDoEfeito(e: EfeitoDeJutsu): string {
  return `/efeitos/${e}.webp`
}

function normal(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/** Categoria e palavras-chave do manual: o elemento declarado. */
const ELEMENTO_DECLARADO: [RegExp, EfeitoDeJutsu][] = [
  [/estilo agua|liberacao de agua|\bsuiton\b/, 'agua'],
  [/estilo fogo|liberacao de fogo|\bkaton\b/, 'fogo'],
  [/estilo vento|liberacao de vento|\bfuuton\b|\bfuton\b/, 'vento'],
  [/estilo terra|liberacao de terra|\bdoton\b|magnetismo/, 'terra'],
  [/estilo relampago|liberacao do raio|liberacao de raio|\braiton\b/, 'raio'],
]

/** Pelo nome, para jutsu de clã e Ninjutsu sem elemento declarado. */
const ELEMENTO_NO_NOME: [RegExp, EfeitoDeJutsu][] = [
  [/\b(fogo|chamas?|incendi\w*|brasas?|fenix|katon|labaredas?)\b/, 'fogo'],
  [/\b(agua|aquatic\w*|suiton)\b/, 'agua'],
  [/\b(relampag\w*|chidori|raikiri|trovejante|trovao)\b/, 'raio'],
  [/\b(vento|ventania|furacao|tornado|rajada|fuuton)\b/, 'vento'],
  [/\b(terra|pedras?|rochas?|areia|doton|terremoto)\b/, 'terra'],
]

/** Nome com palavra de elemento que não é do elemento (teleporte do Quarto Hokage). */
const NAO_E_ELEMENTO = /deus voador do trovao|hiraishin/

export function efeitoDoJutsu(entry: Pick<JutsuCatalogEntry, 'name' | 'category' | 'keywords'> | undefined | null): EfeitoDeJutsu | null {
  if (!entry) return null
  const declarado = normal(`${entry.category ?? ''} , ${entry.keywords ?? ''}`)
  for (const [re, e] of ELEMENTO_DECLARADO) if (re.test(declarado)) return e
  const nome = normal(entry.name ?? '')
  if (!NAO_E_ELEMENTO.test(nome)) for (const [re, e] of ELEMENTO_NO_NOME) if (re.test(nome)) return e
  const cat = normal(entry.category ?? '')
  if (cat === 'taijutsu' || cat === 'bukijutsu') return 'vento'
  return 'fumaca'
}
