import { CREATURE_SIZES, DEFAULT_GRID_COLUMNS, DEFAULT_STAGE_ASPECT } from '../types'
import type { Scene, SceneMap, SceneToken } from '../types'

/**
 * Geometria da tela de jogo.
 *
 * A ideia central: o mapa mora num "palco" de proporção fixa, guardada na
 * cena. As peças são posicionadas em 0..1 desse palco, e não da janela do
 * navegador — por isso a tela do jogador mostra exatamente o mesmo
 * enquadramento e as mesmas posições que a do mestre, em qualquer tamanho ou
 * formato de tela.
 */

export const MIN_GRID_COLUMNS = 4
export const MAX_GRID_COLUMNS = 100
export const MIN_MAP_ZOOM = 0.2
export const MAX_MAP_ZOOM = 6

export function stageAspect(scene: Pick<Scene, 'map'>): number {
  const a = scene.map?.aspect
  return a && a > 0.1 && a < 10 ? a : DEFAULT_STAGE_ASPECT
}

export function gridColumns(scene: Pick<Scene, 'gridColumns'>): number {
  const n = scene.gridColumns
  if (!n || !Number.isFinite(n)) return DEFAULT_GRID_COLUMNS
  return Math.min(MAX_GRID_COLUMNS, Math.max(MIN_GRID_COLUMNS, Math.round(n)))
}

/** Maior retângulo com a proporção do palco que cabe na janela de cada um. */
export function fitStage(viewportWidth: number, viewportHeight: number, aspect: number) {
  if (viewportWidth <= 0 || viewportHeight <= 0) return { width: 0, height: 0 }
  const width = Math.min(viewportWidth, viewportHeight * aspect)
  return { width, height: width / aspect }
}

/** Quantos quadrados a peça ocupa. Peças antigas (só com `size`) são convertidas. */
export function tokenSquares(token: Pick<SceneToken, 'size' | 'squares'>, columns: number): number {
  if (token.squares && token.squares > 0) return token.squares
  return Math.max(0.5, Math.round(token.size * columns * 2) / 2)
}

/** Diâmetro da peça como fração da largura do palco. */
export function tokenWidth(token: Pick<SceneToken, 'size' | 'squares'>, columns: number): number {
  if (token.squares && token.squares > 0) return Math.min(1, token.squares / columns)
  return token.size
}

export function squaresForTokenSize(size?: number): number {
  if (!size) return 1
  let best: { size: number; squares: number } = CREATURE_SIZES[0]
  for (const s of CREATURE_SIZES) {
    if (Math.abs(s.size - size) < Math.abs(best.size - size)) best = s
  }
  return best.squares
}

/**
 * Encaixa a peça na malha alinhando a *caixa* dela aos quadrados — é isso que
 * faz uma criatura de 2 quadrados ocupar dois quadrados inteiros em vez de
 * ficar meio fora. As células são quadradas de verdade, daí o `aspect` entrar
 * na conta do eixo Y (0..1 em Y cobre menos pixels que em X).
 */
export function snapToGrid(x: number, y: number, squares: number, columns: number, aspect: number): { x: number; y: number } {
  const cellX = 1 / columns
  const cellY = aspect / columns
  const halfX = (squares * cellX) / 2
  const halfY = (squares * cellY) / 2
  return {
    x: clamp01(Math.round((x - halfX) / cellX) * cellX + halfX),
    y: clamp01(Math.round((y - halfY) / cellY) * cellY + halfY),
  }
}

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

/** Distância entre dois pontos do palco, em quadrados da grade. */
export function distanceInSquares(
  a: { x: number; y: number },
  b: { x: number; y: number },
  columns: number,
  aspect: number,
): number {
  const dx = (b.x - a.x) * columns
  const dy = ((b.y - a.y) * columns) / aspect
  return Math.sqrt(dx * dx + dy * dy)
}

/** Transformação CSS da imagem do mapa dentro do palco. */
export function mapTransform(map?: SceneMap): string {
  const { rotation = 0, zoom = 1, offsetX = 0, offsetY = 0 } = map ?? {}
  return `translate(${(offsetX * 100).toFixed(3)}%, ${(offsetY * 100).toFixed(3)}%) rotate(${rotation}deg) scale(${zoom})`
}

export const EMPTY_MAP: SceneMap = { rotation: 0, zoom: 1, offsetX: 0, offsetY: 0, fit: 'contain' }

/**
 * Até onde o mapa precisa poder escorregar para a borda dele aparecer.
 *
 * O `transform` monta `translate(...) rotate(...) scale(...)`, e nessa ordem o
 * translate é o de FORA: a porcentagem vale sobre o tamanho de layout da
 * imagem, o de antes do zoom. Então com zoom 3 a imagem tem 3× a largura do
 * palco, sobra uma largura inteira de cada lado, e mover "50%" move meia
 * largura de palco — não chega nem perto da borda.
 *
 * A conta: com zoom `z`, sobra `(z − 1) / 2` de imagem para cada lado, e é
 * exatamente esse o deslocamento que traz a borda para dentro. Girado, o
 * retângulo ocupa mais espaço no eixo — `|cos| + |sin|` é o quanto a caixa
 * dele cresce, de 1 (reto) a √2 (45°).
 *
 * Sobra uma folga de 0,15 para o mestre poder passar um pouco da borda (às
 * vezes a cena interessante está no canto e uma tarja preta não incomoda), e
 * um piso de 0,5 para o controle continuar útil com zoom 1 ou menos.
 */
export function mapOffsetLimit(map?: SceneMap): number {
  const { zoom = 1, rotation = 0 } = map ?? {}
  const r = (rotation * Math.PI) / 180
  const caixa = Math.abs(Math.cos(r)) + Math.abs(Math.sin(r))
  return Math.max(0.5, (zoom * caixa - 1) / 2 + 0.15)
}

/** Prende o deslocamento ao que o zoom de agora permite. */
export function clampMapOffsets(map: SceneMap): SceneMap {
  const limite = mapOffsetLimit(map)
  const preso = (v: number) => Math.max(-limite, Math.min(limite, v))
  return { ...map, offsetX: preso(map.offsetX ?? 0), offsetY: preso(map.offsetY ?? 0) }
}

/* ---------------------------------------------------------------------------
 * Mexer no mapa sem descolar a névoa e as peças.
 *
 * O `transform` do CSS move só a imagem: a névoa pintada e as peças ficam
 * onde estavam, e o cenário escorrega por baixo delas. Para o terreno
 * continuar colado ao que foi revelado, aplicamos a MESMA mudança na névoa e
 * nas peças — um ponto que estava em `p` com o mapa em `from` passa a estar
 * em `to(from⁻¹(p))`.
 *
 * As contas acontecem num espaço quadrado (Y dividido pela proporção do
 * palco), senão o giro sairia oval: 0..1 em Y cobre menos pixels que em X.
 * ------------------------------------------------------------------------- */

type Pt = { x: number; y: number }

/** Onde um ponto do palco vai parar depois do transform do mapa. */
export function applyMapTransform(map: SceneMap | undefined, p: Pt, aspect: number): Pt {
  const { rotation = 0, zoom = 1, offsetX = 0, offsetY = 0 } = map ?? {}
  const cx = 0.5
  const cy = 0.5 / aspect
  const dx = p.x - cx
  const dy = p.y / aspect - cy
  const th = (rotation * Math.PI) / 180
  const cos = Math.cos(th)
  const sin = Math.sin(th)
  // A ordem do CSS (translate rotate scale) chega no ponto de trás para a
  // frente: escala, depois gira, depois desloca.
  const sx = dx * zoom
  const sy = dy * zoom
  return {
    x: cx + (sx * cos - sy * sin) + offsetX,
    y: (cy + (sx * sin + sy * cos) + offsetY / aspect) * aspect,
  }
}

/** O caminho de volta: de onde o ponto veio, antes do transform. */
export function invertMapTransform(map: SceneMap | undefined, p: Pt, aspect: number): Pt {
  const { rotation = 0, zoom = 1, offsetX = 0, offsetY = 0 } = map ?? {}
  const cx = 0.5
  const cy = 0.5 / aspect
  const safeZoom = Math.abs(zoom) < 1e-6 ? 1 : zoom
  const dx = p.x - cx - offsetX
  const dy = p.y / aspect - cy - offsetY / aspect
  const th = (-rotation * Math.PI) / 180
  const cos = Math.cos(th)
  const sin = Math.sin(th)
  const rx = dx * cos - dy * sin
  const ry = dx * sin + dy * cos
  return { x: cx + rx / safeZoom, y: (cy + ry / safeZoom) * aspect }
}

/** Para onde o terreno que estava em `p` foi, ao mapa sair de `from` para `to`. */
export function remapPoint(p: Pt, from: SceneMap | undefined, to: SceneMap | undefined, aspect: number): Pt {
  return applyMapTransform(to, invertMapTransform(from, p, aspect), aspect)
}

/** As peças acompanham o terreno em que estavam. */
export function remapTokens(
  tokens: SceneToken[],
  from: SceneMap | undefined,
  to: SceneMap | undefined,
  aspect: number,
): SceneToken[] {
  return tokens.map((t) => {
    if (t.onBoard === false) return t
    const q = remapPoint({ x: t.x, y: t.y }, from, to, aspect)
    return { ...t, x: clamp01(q.x), y: clamp01(q.y) }
  })
}

/**
 * Casas livres em volta de uma peça, em anel, de dentro para fora.
 *
 * É onde os clones e as invocações nascem: o manual diz "o clone surge em um
 * espaço desocupado a até 2 metros de você", então a peça aparece colada na
 * do dono, e não num canto qualquer do mapa. Casa ocupada é pulada, e o anel
 * cresce quando o primeiro se esgota.
 */
export function spotsAround(
  origin: Pt,
  howMany: number,
  occupied: readonly Pt[],
  columns: number,
  aspect: number,
): Pt[] {
  const cellX = 1 / columns
  const cellY = aspect / columns
  const livres: Pt[] = []
  const tomadas = [...occupied]

  // O dono é encaixado UMA vez, e daí em diante os passos são múltiplos
  // exatos da célula. Encaixar cada casa de novo fazia duas casas vizinhas
  // caírem na mesma, porque o arredondamento de meio quadrado oscila com o
  // erro de ponto flutuante — e aí o anel era descartado como "ocupado" e os
  // clones nasciam longe do original.
  const base = snapToGrid(origin.x, origin.y, 1, columns, aspect)

  for (let anel = 1; anel <= 6 && livres.length < howMany; anel++) {
    for (let dy = -anel; dy <= anel && livres.length < howMany; dy++) {
      for (let dx = -anel; dx <= anel && livres.length < howMany; dx++) {
        // Só a borda do anel: o interior já foi visto na volta anterior.
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== anel) continue
        const p = { x: base.x + dx * cellX, y: base.y + dy * cellY }
        if (p.x <= 0 || p.x >= 1 || p.y <= 0 || p.y >= 1) continue
        const ocupada = tomadas.some((t) => Math.abs(t.x - p.x) < cellX / 2 && Math.abs(t.y - p.y) < cellY / 2)
        if (ocupada) continue
        livres.push(p)
        tomadas.push(p)
      }
    }
  }

  // Mapa cheio: empilha na casa do dono em vez de perder a peça.
  while (livres.length < howMany) livres.push(origin)
  return livres
}

/** Peça com o tamanho dela, para medir sobreposição de verdade. */
export type PecaNoChao = Pt & { squares: number }

/** As duas caixas se cruzam? (encostar lado a lado não conta) */
export function pecasSobrepoem(a: PecaNoChao, b: PecaNoChao, columns: number, aspect: number): boolean {
  const cellX = 1 / columns
  const cellY = aspect / columns
  const folga = 1e-6
  return (
    Math.abs(a.x - b.x) < ((a.squares + b.squares) / 2) * cellX - folga &&
    Math.abs(a.y - b.y) < ((a.squares + b.squares) / 2) * cellY - folga
  )
}

/**
 * Vaga para uma peça de vários quadrados (invocação Grande, Enorme,
 * Gigantesca) encostada no dono, sem cair em cima de ninguém.
 *
 * `spotsAround` pensa em peças de um quadrado; um bicho 4×4 posto "ao lado"
 * por ela cobriria o próprio invocador. Aqui a peça encosta na borda do dono
 * — direita, esquerda, embaixo, em cima e diagonais —, afastando-se um
 * quadrado por vez até achar lugar livre dentro do mapa.
 */
export function vagaParaPecaGrande(
  dono: PecaNoChao,
  squares: number,
  ocupadas: readonly PecaNoChao[],
  columns: number,
  aspect: number,
): Pt {
  const cellX = 1 / columns
  const cellY = aspect / columns
  const halfX = (squares * cellX) / 2
  const halfY = (squares * cellY) / 2
  const direcoes = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const
  const base = (dono.squares + squares) / 2
  let primeira: Pt | null = null
  for (let extra = 0; extra <= 4; extra++) {
    for (const [dx, dy] of direcoes) {
      const p = snapToGrid(dono.x + dx * (base + extra) * cellX, dono.y + dy * (base + extra) * cellY, squares, columns, aspect)
      const cabe = p.x - halfX >= -1e-6 && p.x + halfX <= 1 + 1e-6 && p.y - halfY >= -1e-6 && p.y + halfY <= 1 + 1e-6
      if (!cabe) continue
      primeira ??= p
      const nova = { ...p, squares }
      if (!pecasSobrepoem(nova, dono, columns, aspect) && !ocupadas.some((o) => pecasSobrepoem(nova, o, columns, aspect))) return p
    }
  }
  return primeira ?? snapToGrid(dono.x, dono.y, squares, columns, aspect)
}

/**
 * Vagas para um grupo de peças (um encontro) perto de um ponto — o centro do
 * grupo de jogadores —, sem cair em cima de ninguém.
 *
 * Começa a `distancia` quadrados do centro, para o bando não nascer colado
 * nos personagens, e vai abrindo anéis até achar lugar. As peças grandes são
 * encaixadas primeiro (são as que mais custam caber); a ordem da resposta é a
 * mesma de `tamanhos`.
 */
export function vagasPerto(
  centro: Pt,
  tamanhos: readonly number[],
  ocupadas: readonly PecaNoChao[],
  columns: number,
  aspect: number,
  distancia = 3,
): Pt[] {
  const cellX = 1 / columns
  const cellY = aspect / columns
  const base = snapToGrid(centro.x, centro.y, 1, columns, aspect)
  const tomadas: PecaNoChao[] = [...ocupadas]
  const resposta: Pt[] = tamanhos.map(() => ({ x: 0.5, y: 0.5 }))
  const ordem = tamanhos.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s)
  const maxAnel = Math.max(columns, Math.ceil(columns / aspect))
  for (const { s, i } of ordem) {
    const halfX = (s * cellX) / 2
    const halfY = (s * cellY) / 2
    let achou: Pt | null = null
    for (let anel = Math.max(0, distancia); anel <= maxAnel + distancia && !achou; anel++) {
      for (let dy = -anel; dy <= anel && !achou; dy++) {
        for (let dx = -anel; dx <= anel && !achou; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== anel) continue
          const p = snapToGrid(base.x + dx * cellX, base.y + dy * cellY, s, columns, aspect)
          const cabe = p.x - halfX >= -1e-6 && p.x + halfX <= 1 + 1e-6 && p.y - halfY >= -1e-6 && p.y + halfY <= 1 + 1e-6
          if (!cabe) continue
          // A distância conta da BORDA da peça, não do meio: um bicho 4×4
          // posto pelo meio no anel 3 encostaria no grupo.
          const borda = Math.max(Math.abs(p.x - base.x) / cellX, Math.abs(p.y - base.y) / cellY) - s / 2
          if (borda < distancia - 0.5 - 1e-6) continue
          const nova = { ...p, squares: s }
          if (tomadas.some((o) => pecasSobrepoem(nova, o, columns, aspect))) continue
          achou = p
        }
      }
    }
    // Mapa lotado: fica no centro em vez de sumir.
    const final = achou ?? snapToGrid(base.x, base.y, s, columns, aspect)
    resposta[i] = final
    tomadas.push({ ...final, squares: s })
  }
  return resposta
}
