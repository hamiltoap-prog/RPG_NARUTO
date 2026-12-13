import { normalizeImageUrl } from './imageUrl'
import type { Companion, PuppetSpec, SceneToken, TokenArt, TokenMode, TokenVistas } from '../types'

/**
 * Qual imagem a peça mostra no mapa.
 *
 * Duas imagens convivem em cada ficha: o **retrato**, redondo, que serve para
 * reconhecer a pessoa nas listas do app, e o **PNG de peça**, sem fundo, que
 * é o que fica bom em cima de um mapa. A ficha guarda as duas e diz qual está
 * valendo (`tokenMode`).
 *
 * A escolha é lida na HORA DE DESENHAR, a partir da ficha — e não gravada na
 * peça. É o que faz o mestre trocar o PNG de um NPC uma vez e todas as peças
 * dele, em todas as cenas, mudarem juntas; e é o que faz o clone acompanhar
 * o dono sem ninguém copiar link nenhum.
 */

export interface ArteDaPeca {
  url?: string
  /** PNG sem fundo: desenha inteiro, sem recorte redondo nem moldura. */
  recortado: boolean
  /** Quanto girar a imagem na tela (graus). Com imagem própria da direção, só a sobra até ela (−45° a 45°). */
  giro: number
}

export type Direcao = 'cima' | 'direita' | 'baixo' | 'esquerda'
const DIRECOES: Direcao[] = ['cima', 'direita', 'baixo', 'esquerda']

/** Giro levado para 0..359, em graus inteiros. */
export function giroNormal(rotation: number | undefined): number {
  return ((Math.round(rotation ?? 0) % 360) + 360) % 360
}

/**
 * Para onde a peça aponta com este giro: a direção MAIS PRÓXIMA, em passos de
 * 90° no sentido do relógio. 30° ainda é "cima"; 60° já é "direita".
 */
export function direcaoDoGiro(rotation: number | undefined): Direcao {
  const passos = Math.round((rotation ?? 0) / 90)
  return DIRECOES[((passos % 4) + 4) % 4]
}

/** A imagem própria daquela direção, se o mestre deu uma. */
function vistaDe(vistas: TokenVistas | undefined, d: Direcao): string | undefined {
  if (d === 'cima') return undefined
  return vistas?.[d]?.trim() || undefined
}

/** Ficha que pode virar peça: tem retrato e, talvez, PNG de peça. */
type ComArte = TokenArt & { imageUrl?: string }

/**
 * Decide a arte da peça: o PNG quando o mestre ligou e ele existe; senão o
 * retrato da ficha; e, para peça solta (cenário, armadilha, um capanga sem
 * ficha), o link que foi digitado na própria peça.
 */
export function arteDaPeca(ficha: ComArte | undefined, token?: Pick<SceneToken, 'imageUrl' | 'rotation'>): ArteDaPeca {
  const giro = token?.rotation ?? 0
  // O link do Drive é traduzido na hora de desenhar, e não só na hora de
  // digitar: assim vale para o que já estava gravado e para o que entrou por
  // fora do app.
  if (ficha?.tokenMode === 'png' && ficha.tokenUrl) {
    // Com imagem da direção para onde a peça aponta, troca a imagem e não
    // gira; sem ela, o PNG principal gira, como sempre foi.
    // O giro é livre (0–359°): a imagem é a da direção mais próxima, girada
    // só pela diferença — 100° usa a da direita girada 10°; 80°, a da
    // direita girada −10°.
    const propria = vistaDe(ficha.tokenVistas, direcaoDoGiro(giro))
    if (propria) return { url: normalizeImageUrl(propria), recortado: true, giro: giro - Math.round(giro / 90) * 90 }
    return { url: normalizeImageUrl(ficha.tokenUrl), recortado: true, giro }
  }
  const retrato = ficha?.imageUrl || token?.imageUrl
  return { url: normalizeImageUrl(retrato), recortado: false, giro }
}

/** O modo que vale hoje, com o padrão explícito. */
export function modoDaPeca(ficha: ComArte | undefined): TokenMode {
  return ficha?.tokenMode === 'png' && ficha.tokenUrl ? 'png' : 'ficha'
}

/**
 * O mestre só consegue ligar o PNG depois de dar um link. Sem isso, ligar o
 * modo deixaria a peça invisível — e o app estaria mentindo sobre o estado.
 */
export function podeUsarPng(ficha: ComArte | undefined): boolean {
  return Boolean(ficha?.tokenUrl?.trim())
}

/**
 * A arte de uma marionete em campo, completada pela forja.
 *
 * A marionete copia a arte da forja no instante em que entra em campo. Sem
 * isto, o que o mestre acerta depois na forja (as imagens de cada direção,
 * ou o PNG que ainda não existia) não chegava na marionete que já está na
 * mesa — e ela seguia girando a mesma imagem.
 *
 * O que foi mexido na própria marionete (em *Arte das peças*) continua
 * mandando: as direções da forja só entram se a marionete não tem nenhuma e
 * usa o mesmo PNG principal; o PNG da forja só entra se a marionete nunca
 * teve um nem o mestre desligou o dela.
 */
export function arteDaMarionete(c: Companion, forja: PuppetSpec | undefined): Companion {
  if (c.kind !== 'puppet' || !forja) return c
  const temVistas = Object.values(c.tokenVistas ?? {}).some((v) => v?.trim())
  if (!c.tokenUrl) {
    if (c.tokenMode || !forja.tokenUrl) return c
    return { ...c, tokenUrl: forja.tokenUrl, tokenMode: forja.tokenMode, tokenVistas: temVistas ? c.tokenVistas : forja.tokenVistas }
  }
  if (temVistas || !forja.tokenVistas || forja.tokenUrl !== c.tokenUrl) return c
  return { ...c, tokenVistas: forja.tokenVistas }
}
