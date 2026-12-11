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

/* ---------------------------------------------------------------------------
 * Informações do país (o que aparece ao clicar nele)
 * ------------------------------------------------------------------------- */

export interface InfoDoPais {
  /** Uma ou duas frases sobre o país. */
  resumo?: string
  /** Quem governa: "Senhor Feudal (Daimyō) do Fogo". */
  governo?: string
  /** Vila oculta (ou vilas) de destaque. */
  vila?: string
  /** Título do líder da vila: "Hokage". */
  lider?: string
  clima?: string
  paisagem?: string
  fauna?: string
  /** Lugares e coisas que chamam atenção. */
  destaques?: string
}

export const CAMPOS_DA_INFO: { chave: keyof InfoDoPais; rotulo: string }[] = [
  { chave: 'governo', rotulo: 'Governo' },
  { chave: 'vila', rotulo: 'Vila de destaque' },
  { chave: 'lider', rotulo: 'Líder da vila' },
  { chave: 'clima', rotulo: 'Clima' },
  { chave: 'paisagem', rotulo: 'Paisagem' },
  { chave: 'fauna', rotulo: 'Fauna' },
  { chave: 'destaques', rotulo: 'Destaques' },
]

export const SEM_INFORMACAO = 'Informações não disponíveis'

/** Tem alguma coisa escrita? */
export function temInfo(info: InfoDoPais | undefined): boolean {
  return Boolean(info && Object.values(info).some((v) => typeof v === 'string' && v.trim()))
}

/* ---------------------------------------------------------------------------
 * Ajustes do mestre: margens redesenhadas e informações reescritas.
 *
 * Moram na mesa (tables/{id}/mundo/paises) e passam por cima do que vem com o
 * app. O Firestore não guarda lista dentro de lista, então cada área vai como
 * { p: [x0, y0, x1, y1, …] }.
 * ------------------------------------------------------------------------- */

export interface AreaGravada {
  p: number[]
}

export interface AjusteDoPais {
  areas?: AreaGravada[]
  info?: InfoDoPais
}

export type AjustesDoMundo = Record<string, AjusteDoPais>

export function areasParaGravar(areas: readonly Ponto[][]): AreaGravada[] {
  return areas.map((a) => ({ p: a.flatMap(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5]) }))
}

export function areasDoBanco(gravadas: readonly AreaGravada[] | undefined): Ponto[][] | undefined {
  if (!gravadas || gravadas.length === 0) return undefined
  const areas = gravadas
    .map((g) => {
      const pts: Ponto[] = []
      for (let i = 0; i + 1 < (g.p ?? []).length; i += 2) pts.push([g.p[i], g.p[i + 1]])
      return pts
    })
    .filter((a) => a.length >= 3)
  return areas.length > 0 ? areas : undefined
}

/** Os países da mesa: o padrão do app com as margens do mestre por cima. */
export function aplicarAjustes(paises: readonly PaisDoMundo[], ajustes: AjustesDoMundo | null | undefined): PaisDoMundo[] {
  if (!ajustes) return [...paises]
  return paises.map((p) => {
    const areas = areasDoBanco(ajustes[p.id]?.areas)
    return areas ? { ...p, areas } : p
  })
}

/** Informação que vale: a do mestre, se ele escreveu; senão a do app. */
export function infoDaMesa(padrao: InfoDoPais | undefined, ajuste: AjusteDoPais | undefined): InfoDoPais | undefined {
  return ajuste?.info && temInfo(ajuste.info) ? ajuste.info : padrao
}

/* ---------------------------------------------------------------------------
 * Edição das margens
 * ------------------------------------------------------------------------- */

function copiar(areas: readonly Ponto[][]): Ponto[][] {
  return areas.map((a) => a.map(([x, y]) => [x, y] as Ponto))
}

const limitar = (v: number) => Math.min(1, Math.max(0, v))

export function moverPonto(areas: readonly Ponto[][], area: number, indice: number, p: Ponto): Ponto[][] {
  const nova = copiar(areas)
  if (nova[area]?.[indice]) nova[area][indice] = [limitar(p[0]), limitar(p[1])]
  return nova
}

/** Cria um ponto novo logo depois de `indice` (no meio da aresta até o próximo). */
export function inserirPonto(areas: readonly Ponto[][], area: number, indice: number, p?: Ponto): { areas: Ponto[][]; novo: number } {
  const nova = copiar(areas)
  const a = nova[area]
  if (!a) return { areas: nova, novo: -1 }
  const [x0, y0] = a[indice]
  const [x1, y1] = a[(indice + 1) % a.length]
  a.splice(indice + 1, 0, p ? [limitar(p[0]), limitar(p[1])] : [(x0 + x1) / 2, (y0 + y1) / 2])
  return { areas: nova, novo: indice + 1 }
}

/** Apaga um ponto; uma área nunca fica com menos de 3. */
export function removerPonto(areas: readonly Ponto[][], area: number, indice: number): Ponto[][] {
  const nova = copiar(areas)
  if (nova[area] && nova[area].length > 3) nova[area].splice(indice, 1)
  return nova
}

/** Gruda no ponto vizinho mais perto, se estiver dentro do raio — é o que
 * deixa a fronteira de dois países batendo sem fresta. */
export function encaixar(p: Ponto, candidatos: readonly Ponto[], raio: number, aspecto = 1): Ponto {
  let melhor: Ponto = p
  let menor = raio
  for (const c of candidatos) {
    const d = Math.hypot((c[0] - p[0]) * aspecto, c[1] - p[1])
    if (d < menor) {
      menor = d
      melhor = c
    }
  }
  return [melhor[0], melhor[1]]
}

/** Aproxima (fator < 1) ou afasta a câmera mantendo o ponto `foco` parado. */
export function zoomEm(camera: Caixa, foco: Ponto, fator: number, minimo = 0.03): Caixa {
  const w = Math.min(1, Math.max(minimo, camera.w * fator))
  const k = w / camera.w
  const h = Math.min(1, camera.h * k)
  const x = Math.min(1 - w, Math.max(0, foco[0] - (foco[0] - camera.x) * k))
  const y = Math.min(1 - h, Math.max(0, foco[1] - (foco[1] - camera.y) * k))
  return { x, y, w, h }
}
