/**
 * Conexão com o Google Gemini (API do Google AI Studio), direto do navegador
 * do mestre.
 *
 * Não há servidor no meio (a única Cloud Function do app cuida do selo de
 * mestre, não da IA): a chamada sai do próprio navegador com a chave que o
 * mestre colou.
 * A chave mora só no `localStorage` dele (ver `configDaIA.ts`) — não vai para
 * o Firestore, não aparece para os jogadores e não entra no código.
 *
 * O módulo só sabe "mandar a conversa e receber um JSON". O que pedir e o que
 * fazer com a resposta é de `fichaPorIA.ts`; assim, trocar o Gemini por outra
 * IA no futuro é escrever outro arquivo destes, sem mexer no resto.
 */

const BASE = 'https://generativelanguage.googleapis.com/v1beta'

/** Modelo usado quando a lista de modelos não pôde ser lida. */
export const MODELO_PADRAO = 'gemini-2.5-flash'

export interface MensagemDaConversa {
  papel: 'mestre' | 'ia'
  texto: string
}

export interface PedidoAoGemini {
  chave: string
  modelo: string
  /** Instruções fixas (o "papel" da IA e os catálogos). */
  sistema: string
  conversa: MensagemDaConversa[]
  /** Esquema da resposta (subconjunto OpenAPI que o Gemini aceita). */
  esquema?: object
  temperatura?: number
  sinal?: AbortSignal
}

export type CodigoDoErro = 'chave' | 'modelo' | 'limite' | 'fora-do-ar' | 'bloqueado' | 'cortado' | 'formato' | 'rede' | 'outro'

export class ErroDaIA extends Error {
  readonly codigo: CodigoDoErro
  constructor(message: string, codigo: CodigoDoErro) {
    super(message)
    this.codigo = codigo
  }
}

interface RespostaBruta {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]
  promptFeedback?: { blockReason?: string }
  error?: { message?: string; status?: string }
}

function traduzirErro(status: number, corpo: RespostaBruta): ErroDaIA {
  const msg = corpo.error?.message ?? ''
  if (status === 400 && /api key|API_KEY/i.test(msg)) return new ErroDaIA('A chave do Gemini não é válida. Confira se colou a chave inteira.', 'chave')
  // Projeto da chave no plano pago pré-pago, sem créditos. Acontece também
  // quando a chave foi criada num projeto que ganhou faturamento depois (ex.:
  // o próprio projeto do Firebase ao passar para o Blaze): o plano grátis
  // deixa de valer para ela.
  if (status === 402)
    return new ErroDaIA(
      'Os créditos pré-pagos do Gemini acabaram no projeto desta chave. Recarregue créditos no Google AI Studio ' +
        'ou cole uma chave de um projeto sem faturamento (plano grátis).',
      'chave',
    )
  if (status === 401 || status === 403)
    return new ErroDaIA('O Gemini recusou a chave (sem permissão). Gere uma chave nova no Google AI Studio.', 'chave')
  // Cota zero = o modelo não entra no plano da chave (ex.: um "Pro" no plano
  // grátis). Não é esperar um minuto: é trocar de modelo.
  if (status === 429 && /limit:\s*0\b/i.test(msg))
    return new ErroDaIA(`Esse modelo do Gemini não entra no plano da sua chave. (${msg})`, 'modelo')
  if (status === 429)
    return new ErroDaIA('O limite gratuito do Gemini foi atingido por agora. Espere um minuto e tente de novo.', 'limite')
  // Listado, mas não liberado (aposentado, só para contas antigas, região...).
  if (status === 404 || (status === 400 && /not (found|supported|available)|no longer available/i.test(msg)))
    return new ErroDaIA(`Esse modelo do Gemini não está disponível para a sua chave.${msg ? ` (${msg})` : ''}`, 'modelo')
  if (status >= 500) return new ErroDaIA('O Gemini está sobrecarregado ou fora do ar. Tente de novo em instantes.', 'fora-do-ar')
  return new ErroDaIA(`O Gemini respondeu com erro (${status})${msg ? `: ${msg}` : ''}.`, 'outro')
}

/** O JSON dentro do texto, mesmo que venha cercado por ```json ... ```. */
export function lerJSON(texto: string): unknown {
  const limpo = texto
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim()
  try {
    return JSON.parse(limpo)
  } catch {
    // Às vezes vem uma frase antes ou depois: pega do primeiro { ao último }.
    const i = limpo.indexOf('{')
    const f = limpo.lastIndexOf('}')
    if (i >= 0 && f > i) {
      try {
        return JSON.parse(limpo.slice(i, f + 1))
      } catch {
        /* cai no erro abaixo */
      }
    }
    throw new ErroDaIA('A IA respondeu num formato que o app não entendeu. Tente de novo.', 'formato')
  }
}

async function chamar(p: PedidoAoGemini, comEsquema: boolean): Promise<Response> {
  const corpo = {
    systemInstruction: { parts: [{ text: p.sistema }] },
    contents: p.conversa.map((m) => ({ role: m.papel === 'ia' ? 'model' : 'user', parts: [{ text: m.texto }] })),
    generationConfig: {
      responseMimeType: 'application/json',
      ...(comEsquema && p.esquema ? { responseSchema: p.esquema } : {}),
      temperature: p.temperatura ?? 0.8,
      maxOutputTokens: 16384,
    },
  }
  try {
    return await fetch(`${BASE}/models/${encodeURIComponent(p.modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': p.chave },
      body: JSON.stringify(corpo),
      signal: p.sinal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ErroDaIA('Não deu para falar com o Gemini. Confira a internet e tente de novo.', 'rede')
  }
}

/** Manda a conversa e devolve o JSON da resposta. */
export async function gerarJSON(p: PedidoAoGemini): Promise<unknown> {
  let comEsquema = Boolean(p.esquema)
  let tentativas = 0
  for (;;) {
    tentativas++
    const r = await chamar(p, comEsquema)
    const corpo = (await r.json().catch(() => ({}))) as RespostaBruta
    if (!r.ok) {
      // Esquema recusado por alguma versão do modelo: tenta sem ele (o
      // formato também está descrito no texto das instruções).
      if (r.status === 400 && comEsquema && /schema/i.test(corpo.error?.message ?? '')) {
        comEsquema = false
        continue
      }
      // Sobrecarga passageira: uma segunda tentativa costuma passar.
      if (r.status >= 500 && tentativas < 2) continue
      throw traduzirErro(r.status, corpo)
    }
    if (corpo.promptFeedback?.blockReason)
      throw new ErroDaIA('O Gemini recusou o pedido pelo filtro de segurança dele. Reescreva o pedido de outro jeito.', 'bloqueado')
    const c = corpo.candidates?.[0]
    const texto = (c?.content?.parts ?? [])
      .filter((x) => !x.thought)
      .map((x) => x.text ?? '')
      .join('')
    if (c?.finishReason === 'SAFETY' || c?.finishReason === 'PROHIBITED_CONTENT')
      throw new ErroDaIA('O Gemini parou a resposta pelo filtro de segurança dele. Reescreva o pedido de outro jeito.', 'bloqueado')
    if (!texto.trim()) {
      if (c?.finishReason === 'MAX_TOKENS') throw new ErroDaIA('A resposta da IA ficou grande demais e foi cortada. Tente de novo.', 'cortado')
      throw new ErroDaIA('A IA não respondeu nada. Tente de novo.', 'formato')
    }
    try {
      return lerJSON(texto)
    } catch (e) {
      if (c?.finishReason === 'MAX_TOKENS') throw new ErroDaIA('A resposta da IA ficou grande demais e foi cortada. Tente de novo.', 'cortado')
      throw e
    }
  }
}

export interface ModeloDoGemini {
  id: string
  nome: string
}

/** Ordem de preferência: estável antes de prévia, "flash" antes do resto, versão mais nova antes. */
function notaDoModelo(id: string): number {
  const versao = Number(id.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0)
  let nota = versao * 10
  if (/flash/.test(id) && !/lite/.test(id)) nota += 5
  else if (/flash-lite/.test(id)) nota += 3
  if (/pro/.test(id)) nota -= 15
  if (/-\d{3}$/.test(id)) nota -= 1
  if (/preview|exp|latest/.test(id)) nota -= 30
  return nota
}

/** Os modelos de texto que a chave pode usar, do mais indicado ao menos. Também serve para testar a chave. */
export async function listarModelos(chave: string, sinal?: AbortSignal): Promise<ModeloDoGemini[]> {
  let r: Response
  try {
    r = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': chave }, signal: sinal })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ErroDaIA('Não deu para falar com o Gemini. Confira a internet e tente de novo.', 'rede')
  }
  const corpo = (await r.json().catch(() => ({}))) as RespostaBruta & {
    models?: { name: string; displayName?: string; supportedGenerationMethods?: string[] }[]
  }
  if (!r.ok) throw traduzirErro(r.status, corpo)
  return (corpo.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m) => ({ id: m.name.replace(/^models\//, ''), nome: m.displayName ?? m.name }))
    .filter((m) => m.id.startsWith('gemini-') && !/(embedding|image|tts|audio|live|vision|aqa|robotics|computer)/.test(m.id))
    .sort((a, b) => notaDoModelo(b.id) - notaDoModelo(a.id) || a.id.localeCompare(b.id))
}

/**
 * `gerarJSON` com reserva: se o modelo escolhido não estiver liberado para a
 * chave, tenta os outros que a chave enxerga, na ordem de indicação.
 * `usado.modelo` sai com o que funcionou (para a tela lembrar).
 */
export async function gerarJSONComReserva(p: PedidoAoGemini, usado: { modelo: string }): Promise<unknown> {
  const tentados = new Set<string>()
  let lista: ModeloDoGemini[] | null = null
  usado.modelo = p.modelo
  for (;;) {
    tentados.add(usado.modelo)
    try {
      return await gerarJSON({ ...p, modelo: usado.modelo })
    } catch (e) {
      if (!(e instanceof ErroDaIA && e.codigo === 'modelo')) throw e
      lista ??= await listarModelos(p.chave, p.sinal).catch(() => [])
      const proximo = lista.find((m) => !tentados.has(m.id))
      if (!proximo)
        throw new ErroDaIA(
          `Nenhum modelo do Gemini aceitou a sua chave agora (tentei: ${[...tentados].join(', ')}). Confira a chave no Google AI Studio ou tente mais tarde.`,
          'modelo',
        )
      usado.modelo = proximo.id
    }
  }
}
