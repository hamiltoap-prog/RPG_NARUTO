/**
 * Mapa do mundo: geometria pura (sem tela, sem banco).
 *
 * Tudo em coordenadas relativas à imagem do mundo (0..1). A tela multiplica
 * pelo tamanho da imagem na hora de desenhar.
 */

export type Ponto = [number, number]

export interface PaisDoMundo {
  id: string
  nome: string
  /** Um ou mais polígonos (ilhas, pedaços separados). */
  areas: Ponto[][]
}

/** Vila (ou cidade, ou lugar) que o mestre põe dentro de um país. */
export interface VilaDoMundo {
  id: string
  tableId: string
  paisId: string
  nome: string
  /** Posição no mapa do mundo, relativa (0..1). */
  x: number
  y: number
  /** Link da imagem do mapa da vila (Drive, Imgur…). */
  mapaUrl?: string
  descricao?: string
  /** Falso: só o mestre vê. */
  visivel: boolean
  criadaEm: number
}

export interface Caixa {
  x: number
  y: number
  w: number
  h: number
}

/** Ponto dentro de um polígono (regra do par-ímpar). */
export function dentroDoPoligono(p: Ponto, poligono: readonly Ponto[]): boolean {
  const [x, y] = p
  let dentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i]
    const [xj, yj] = poligono[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro
  }
  return dentro
}

export function dentroDoPais(p: Ponto, pais: Pick<PaisDoMundo, 'areas'>): boolean {
  return pais.areas.some((a) => dentroDoPoligono(p, a))
}

/** Qual país está debaixo do ponto (ou nenhum: mar, ilha sem nome). */
export function paisNoPonto(p: Ponto, paises: readonly PaisDoMundo[]): PaisDoMundo | undefined {
  return paises.find((pais) => dentroDoPais(p, pais))
}

export function caixaDoPais(pais: Pick<PaisDoMundo, 'areas'>): Caixa {
  let x0 = 1
  let y0 = 1
  let x1 = 0
  let y1 = 0
  for (const area of pais.areas) {
    for (const [x, y] of area) {
      x0 = Math.min(x0, x)
      y0 = Math.min(y0, y)
      x1 = Math.max(x1, x)
      y1 = Math.max(y1, y)
    }
  }
  return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) }
}

/**
 * Enquadramento para mostrar a caixa com folga, sem sair da imagem.
 *
 * `folga` é a fração da caixa somada de cada lado. Caixa minúscula (um país
 * pequeno) ganha um tamanho mínimo, senão o zoom ficaria absurdo.
 */
export function enquadrar(caixa: Caixa, folga = 0.12, minimo = 0.18): Caixa {
  let w = Math.max(minimo, caixa.w * (1 + 2 * folga))
  let h = Math.max(minimo, caixa.h * (1 + 2 * folga))
  w = Math.min(1, w)
  h = Math.min(1, h)
  const cx = caixa.x + caixa.w / 2
  const cy = caixa.y + caixa.h / 2
  const x = Math.min(1 - w, Math.max(0, cx - w / 2))
  const y = Math.min(1 - h, Math.max(0, cy - h / 2))
  return { x, y, w, h }
}

/** Meio do caminho entre dois enquadramentos (para a câmera deslizar). */
export function interpolar(a: Caixa, b: Caixa, t: number): Caixa {
  const k = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2 // ease-in-out
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    w: a.w + (b.w - a.w) * k,
    h: a.h + (b.h - a.h) * k,
  }
}

/** Polígono → atributo `d` de um <path> SVG, na escala da imagem. */
export function caminhoSvg(areas: readonly Ponto[][], largura: number, altura: number): string {
  return areas
    .map(
      (a) =>
        a.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${(x * largura).toFixed(1)} ${(y * altura).toFixed(1)}`).join(' ') + ' Z',
    )
    .join(' ')
}

export const NOME_MAXIMO_DA_VILA = 60
