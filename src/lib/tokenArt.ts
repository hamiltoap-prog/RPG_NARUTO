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
  /** Quanto girar a imagem na tela (graus). Com imagem própria da direção, só a sobra até ela. */
  giro: number
  /**
   * Vídeo do retrato (ficha de personagem): toca em loop na peça redonda, com
   * a foto como capa. Não vale com o PNG de peça ligado — aí manda o PNG.
   */
  video?: string
}

export type Direcao = 'cima' | keyof TokenVistas

/** As oito direções e o ângulo de cada uma (sentido do relógio, 0° = cima). */
export const DIRECOES: { direcao: Direcao; graus: number }[] = [
  { direcao: 'cima', graus: 0 },
  { direcao: 'cimaDireita', graus: 45 },
  { direcao: 'direita', graus: 90 },
  { direcao: 'baixoDireita', graus: 135 },
  { direcao: 'baixo', graus: 180 },
  { direcao: 'baixoEsquerda', graus: 225 },
  { direcao: 'esquerda', graus: 270 },
  { direcao: 'cimaEsquerda', graus: 315 },
]

/** Giro levado para 0..359, em graus inteiros. */
export function giroNormal(rotation: number | undefined): number {
  return ((Math.round(rotation ?? 0) % 360) + 360) % 360
}

/** Diferença com sinal de `de` até `para`, entre −180° e 180°. */
function diferenca(de: number, para: number): number {
  const d = (((para - de) % 360) + 540) % 360 - 180
  return d === -180 ? 180 : d
}

/**
 * Para onde a peça aponta com este giro: a mais próxima das oito direções,
 * de 45 em 45 graus. 20° ainda é "cima"; 25° já é "cima-direita".
 */
export function direcaoDoGiro(rotation: number | undefined): Direcao {
  const passos = Math.round(giroNormal(rotation) / 45) % 8
  return DIRECOES[passos].direcao
}

/**
 * Entre as imagens que a peça TEM (o PNG principal é sempre "cima"), a de
 * direção mais próxima do giro, e quanto falta girar para chegar nele.
 * Empate fica com a primeira na ordem do relógio a partir de cima — com só
 * o PNG principal, ele gira o ângulo inteiro, como sempre foi.
 */
export function vistaMaisProxima(vistas: TokenVistas | undefined, rotation: number | undefined): { direcao: Direcao; sobra: number } {
  const giro = giroNormal(rotation)
  let melhor = { direcao: 'cima' as Direcao, sobra: diferenca(0, giro) }
  for (const d of DIRECOES) {
    if (d.direcao === 'cima' || !vistas?.[d.direcao]?.trim()) continue
    const sobra = diferenca(d.graus, giro)
    if (Math.abs(sobra) < Math.abs(melhor.sobra)) melhor = { direcao: d.direcao, sobra }
  }
  return melhor
}

/** Ficha que pode virar peça: tem retrato e, talvez, PNG de peça. */
type ComArte = TokenArt & { imageUrl?: string; videoUrl?: string }

/**
 * A arte que vale para a peça de uma ficha temporária. O clone é a cara do
 * original: usa a arte de AGORA do dono — retrato, PNG de peça e o vídeo do
 * retrato. Antes o clone só levava as imagens copiadas na hora em que nasceu,
 * e o vídeo ficava só na peça do original: dava para achar o original de
 * longe. Invocação e marionete têm arte própria.
 */
export function arteDoTemporario<F extends ComArte & { kind?: string; ownerCharacterId?: string }>(
  ficha: F,
  fichas: readonly (ComArte & { id: string })[],
): F & ComArte {
  if (ficha.kind !== 'clone') return ficha
  const dono = fichas.find((x) => x.id === ficha.ownerCharacterId)
  if (!dono) return ficha
  return {
    ...ficha,
    imageUrl: dono.imageUrl || ficha.imageUrl,
    videoUrl: dono.videoUrl,
    tokenUrl: dono.tokenUrl,
    tokenMode: dono.tokenMode,
    tokenVistas: dono.tokenVistas,
  }
}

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
    // O giro é livre (0–359°): a imagem é a mais próxima entre as que a
    // peça tem (até oito, de 45 em 45°), girada só pela diferença.
    const { direcao, sobra } = vistaMaisProxima(ficha.tokenVistas, giro)
    if (direcao !== 'cima') return { url: normalizeImageUrl(ficha.tokenVistas?.[direcao]), recortado: true, giro: sobra }
    return { url: normalizeImageUrl(ficha.tokenUrl), recortado: true, giro }
  }
  const retrato = ficha?.imageUrl || token?.imageUrl
  const video = ficha?.videoUrl?.trim()
  return { url: normalizeImageUrl(retrato), recortado: false, giro, ...(video ? { video } : {}) }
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
