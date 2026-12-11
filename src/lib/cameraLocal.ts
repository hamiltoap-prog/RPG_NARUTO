/**
 * A "lupa" da tela de jogo: zoom e arraste que valem só para quem está
 * olhando.
 *
 * O palco tem a proporção da cena, igual para todo mundo (é isso que faz a
 * peça cair no mesmo quadrado em qualquer tela). No celular em pé isso deixa
 * o mapa como uma faixa fina no meio da tela. A câmera local resolve sem mexer
 * na cena: é um `translate + scale` por cima do palco, e como as coordenadas
 * das peças saem do retângulo do palco já transformado, arrastar peça, marcar
 * e medir continuam caindo no lugar certo.
 *
 * Unidades: `x`/`y` em px de tela, a partir do centro da janela; `z` é o zoom
 * (1 = o mapa inteiro cabendo).
 */

export interface CameraLocal {
  z: number
  x: number
  y: number
}

export interface Tamanho {
  width: number
  height: number
}

export interface PontoNaTela {
  x: number
  y: number
}

export const CAMERA_INICIAL: CameraLocal = { z: 1, x: 0, y: 0 }
export const ZOOM_MAXIMO = 5

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Prende a câmera: zoom entre 1 e o máximo, e o arraste só até a borda do
 * mapa encostar na borda da janela. No eixo em que o mapa é menor que a
 * janela, ele fica centrado.
 */
export function limitarCamera(c: CameraLocal, palco: Tamanho, janela: Tamanho): CameraLocal {
  const z = limitar(Number.isFinite(c.z) ? c.z : 1, 1, ZOOM_MAXIMO)
  const folgaX = Math.max(0, (palco.width * z - janela.width) / 2)
  const folgaY = Math.max(0, (palco.height * z - janela.height) / 2)
  // `+ 0` desfaz o -0 que sai de limitar(-40, -0, 0).
  return { z, x: limitar(c.x || 0, -folgaX, folgaX) + 0, y: limitar(c.y || 0, -folgaY, folgaY) + 0 }
}

/** Muda o zoom mantendo parado o ponto `q` da tela (o dedo, o mouse). */
export function zoomNoPonto(c: CameraLocal, novoZ: number, q: PontoNaTela): CameraLocal {
  const z = limitar(novoZ, 1, ZOOM_MAXIMO)
  const ux = (q.x - c.x) / c.z
  const uy = (q.y - c.y) / c.z
  return { z, x: q.x - z * ux, y: q.y - z * uy }
}

/** O zoom em que o mapa cobre a janela inteira, sem faixa preta. */
export function zoomParaPreencher(palco: Tamanho, janela: Tamanho): number {
  if (palco.width <= 0 || palco.height <= 0) return 1
  return limitar(Math.max(janela.width / palco.width, janela.height / palco.height), 1, ZOOM_MAXIMO)
}

/**
 * Pinça com dois dedos: o zoom segue a distância entre eles e o mapa segue
 * o ponto do meio — dá para aproximar e arrastar no mesmo gesto.
 */
export function camaraDaPinca(
  inicio: { camera: CameraLocal; distancia: number; meio: PontoNaTela },
  agora: { distancia: number; meio: PontoNaTela },
): CameraLocal {
  const fator = agora.distancia / Math.max(1, inicio.distancia)
  const c = zoomNoPonto(inicio.camera, inicio.camera.z * fator, inicio.meio)
  return { z: c.z, x: c.x + agora.meio.x - inicio.meio.x, y: c.y + agora.meio.y - inicio.meio.y }
}

export const distancia = (a: PontoNaTela, b: PontoNaTela) => Math.hypot(a.x - b.x, a.y - b.y)
export const meio = (a: PontoNaTela, b: PontoNaTela): PontoNaTela => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
