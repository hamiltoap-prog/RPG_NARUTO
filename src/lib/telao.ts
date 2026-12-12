import { normalizeImageUrl } from './imageUrl'

/**
 * "Imagem na tela": o mestre arrasta ou cola uma imagem e ela aparece para
 * todos na tela de jogo. Nada fica guardado — o arquivo vai reduzido para
 * dentro do próprio documento do Firestore (não há Storage no projeto), e o
 * documento é apagado quando o mestre fecha.
 *
 * O documento do Firestore aguenta 1 MiB. A imagem vai como texto `data:`, que
 * pesa ~4/3 do arquivo; por isso o teto fica bem abaixo, com folga.
 */
export const LIMITE_DA_IMAGEM = 750_000

/** Lado maior e qualidade de cada tentativa, da melhor para a mais leve. */
export const TENTATIVAS_DE_REDUCAO: ReadonlyArray<readonly [number, number]> = [
  [1920, 0.86],
  [1600, 0.8],
  [1280, 0.75],
  [1024, 0.7],
  [800, 0.65],
  [640, 0.6],
]

/** Medida que cabe em `maximo` no lado maior, sem aumentar a imagem. */
export function medidaReduzida(largura: number, altura: number, maximo: number): { largura: number; altura: number } {
  const maior = Math.max(largura, altura)
  if (!maior || maior <= maximo) return { largura: Math.max(1, Math.round(largura)), altura: Math.max(1, Math.round(altura)) }
  const f = maximo / maior
  return { largura: Math.max(1, Math.round(largura * f)), altura: Math.max(1, Math.round(altura * f)) }
}

/**
 * O texto colado é um link de imagem? Aceita só UM endereço http(s) (ou uma
 * imagem `data:`), para uma frase com link no meio não virar imagem por engano.
 * Links do Drive são traduzidos para o endereço que serve a imagem.
 */
export function linkDeImagem(texto: string | undefined | null): string | undefined {
  const limpo = (texto ?? '').trim()
  if (!limpo || /\s/.test(limpo)) return undefined
  if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(limpo)) return limpo.length <= LIMITE_DA_IMAGEM ? limpo : undefined
  if (!/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(limpo)) return undefined
  return normalizeImageUrl(limpo)
}

/** O `src` da primeira imagem de um pedaço de HTML (arrastar de outra aba). */
export function linkDoHtml(html: string | undefined | null): string | undefined {
  const m = (html ?? '').match(/<img\b[^>]*?\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i)
  const src = m ? (m[1] ?? m[2] ?? m[3]) : undefined
  return linkDeImagem(src?.replace(/&amp;/g, '&'))
}

/**
 * O primeiro endereço de uma lista `text/uri-list` (linhas com # são
 * comentário, pela norma).
 */
export function linkDaLista(lista: string | undefined | null): string | undefined {
  for (const linha of (lista ?? '').split(/\r?\n/)) {
    const l = linha.trim()
    if (!l || l.startsWith('#')) continue
    return linkDeImagem(l)
  }
  return undefined
}

/** Um arquivo que o navegador consegue abrir como imagem? */
export function ehArquivoDeImagem(tipo: string | undefined): boolean {
  return /^image\/(png|jpe?g|webp|gif|bmp|avif|svg\+xml)$/i.test(tipo ?? '')
}

/** O que veio num arrastar ou colar: um arquivo de imagem ou um link. */
export interface ImagemRecebida {
  arquivo?: File
  link?: string
}

/** Lê arrastar/colar. O arquivo vence o link (colar um print traz os dois). */
export function lerTransferencia(dt: DataTransfer | null | undefined, aceitarTexto = true): ImagemRecebida | undefined {
  if (!dt) return undefined
  for (const f of Array.from(dt.files ?? [])) {
    if (ehArquivoDeImagem(f.type)) return { arquivo: f }
  }
  for (const item of Array.from(dt.items ?? [])) {
    if (item.kind === 'file' && ehArquivoDeImagem(item.type)) {
      const f = item.getAsFile()
      if (f) return { arquivo: f }
    }
  }
  const link =
    linkDoHtml(dt.getData('text/html')) ?? linkDaLista(dt.getData('text/uri-list')) ?? (aceitarTexto ? linkDeImagem(dt.getData('text/plain')) : undefined)
  return link ? { link } : undefined
}

function lerComoDataUrl(arquivo: Blob): Promise<string> {
  return new Promise((ok, falha) => {
    const r = new FileReader()
    r.onload = () => ok(String(r.result))
    r.onerror = () => falha(r.error ?? new Error('não consegui ler o arquivo'))
    r.readAsDataURL(arquivo)
  })
}

function abrirImagem(arquivo: Blob): Promise<HTMLImageElement> {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      ok(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      falha(new Error('O navegador não conseguiu abrir essa imagem.'))
    }
    img.src = url
  })
}

/**
 * Reduz a imagem até caber no documento. GIF pequeno vai como está (para não
 * perder a animação); o resto passa pelo canvas em WebP — ou JPEG, no
 * navegador que não grava WebP.
 */
export async function reduzirImagem(arquivo: File): Promise<string> {
  if (/gif|svg/i.test(arquivo.type) && arquivo.size * 1.37 < LIMITE_DA_IMAGEM) return lerComoDataUrl(arquivo)
  const img = await abrirImagem(arquivo)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Este navegador não consegue reduzir a imagem.')
  for (const [maximo, qualidade] of TENTATIVAS_DE_REDUCAO) {
    const m = medidaReduzida(img.naturalWidth, img.naturalHeight, maximo)
    canvas.width = m.largura
    canvas.height = m.altura
    ctx.clearRect(0, 0, m.largura, m.altura)
    ctx.drawImage(img, 0, 0, m.largura, m.altura)
    let dados = canvas.toDataURL('image/webp', qualidade)
    if (!dados.startsWith('data:image/webp')) {
      // Sem WebP: JPEG não tem transparência, então pinta um fundo escuro.
      ctx.globalCompositeOperation = 'destination-over'
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, m.largura, m.altura)
      ctx.globalCompositeOperation = 'source-over'
      dados = canvas.toDataURL('image/jpeg', qualidade)
    }
    if (dados.length <= LIMITE_DA_IMAGEM) return dados
  }
  throw new Error('A imagem é grande demais, mesmo reduzida. Tente outra ou cole um link.')
}
