import { app } from '../firebase'

/**
 * Vídeo curto no retrato do personagem, tocando em loop no lugar da foto.
 *
 * O arquivo vai para o Firebase Storage (pasta da mesa, no nome de quem
 * enviou) e a ficha guarda só o link, em `videoUrl`. A foto (`imageUrl`)
 * continua valendo: é a capa enquanto o vídeo carrega, é o que aparece se o
 * vídeo falhar e é o que a peça do mapa usa — vídeo em cada peça pesaria a
 * tela de jogo.
 *
 * Limites (também nas regras do Storage): até 15 MB e 20 segundos.
 */
export const LIMITE_MB = 15
export const LIMITE_SEGUNDOS = 20

/** Confere o arquivo antes de enviar; devolve o problema em palavras, ou nada. */
export async function problemaDoVideo(arquivo: File): Promise<string | undefined> {
  if (!arquivo.type.startsWith('video/')) return 'Esse arquivo não é um vídeo.'
  if (arquivo.size > LIMITE_MB * 1024 * 1024) {
    return `O vídeo tem ${(arquivo.size / 1024 / 1024).toFixed(1)} MB; o limite é ${LIMITE_MB} MB. Corte ou diminua a resolução.`
  }
  const duracao = await duracaoDoVideo(arquivo).catch(() => undefined)
  if (duracao !== undefined && duracao > LIMITE_SEGUNDOS + 0.5) {
    return `O vídeo tem ${Math.round(duracao)} segundos; o limite é ${LIMITE_SEGUNDOS}. Use um trecho curto, ele fica em loop.`
  }
  return undefined
}

function duracaoDoVideo(arquivo: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo)
    const v = document.createElement('video')
    v.preload = 'metadata'
    const fim = (f: () => void) => {
      URL.revokeObjectURL(url)
      f()
    }
    v.onloadedmetadata = () => fim(() => resolve(v.duration))
    v.onerror = () => fim(() => reject(new Error('sem metadados')))
    // Formato que o navegador não lê (ex.: .mov no Chrome): não trava o envio.
    setTimeout(() => fim(() => reject(new Error('demorou'))), 8000)
    v.src = url
  })
}

/** Envia o vídeo e devolve o link para gravar na ficha. */
export async function enviarVideoDoRetrato(params: {
  tableId: string
  uid: string
  arquivo: File
  onProgresso?: (fracao: number) => void
}): Promise<string> {
  if (!app) throw new Error('Firebase não configurado.')
  // Carregado só aqui: o resto do app não paga o tamanho do Storage.
  const st = await import('firebase/storage')
  const storage = st.getStorage(app)
  if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true' && !(storage as unknown as { _ligado?: boolean })._ligado) {
    st.connectStorageEmulator(storage, '127.0.0.1', 9199)
    ;(storage as unknown as { _ligado?: boolean })._ligado = true
  }
  const ext = (params.arquivo.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'mp4'
  const caminho = `mesas/${params.tableId}/retratos/${params.uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const ref = st.ref(storage, caminho)
  const tarefa = st.uploadBytesResumable(ref, params.arquivo, { contentType: params.arquivo.type, cacheControl: 'public, max-age=31536000' })
  await new Promise<void>((resolve, reject) => {
    tarefa.on(
      'state_changed',
      (s) => params.onProgresso?.(s.totalBytes ? s.bytesTransferred / s.totalBytes : 0),
      (e) => reject(new Error(mensagemDoStorage(e))),
      () => resolve(),
    )
  })
  return st.getDownloadURL(ref)
}

function mensagemDoStorage(e: unknown): string {
  const code = typeof e === 'object' && e && 'code' in e ? String((e as { code: unknown }).code) : ''
  if (code === 'storage/unauthorized') return `O envio foi recusado: confira se é um vídeo de até ${LIMITE_MB} MB.`
  if (code === 'storage/canceled') return 'Envio cancelado.'
  if (code === 'storage/retry-limit-exceeded') return 'A conexão caiu durante o envio. Tente de novo.'
  // Projeto ainda sem o armazenamento de arquivos ligado.
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found' || code === 'storage/no-default-bucket' || code === 'storage/unknown') {
    return 'O envio de arquivo ainda não está ligado nesta mesa. Por enquanto, cole o link de um vídeo .mp4 ou .webm.'
  }
  return e instanceof Error ? e.message : 'Não deu para enviar o vídeo.'
}

/** Link colado de vídeo (mp4, webm...): aceita como está. */
export function pareceLinkDeVideo(url: string): boolean {
  return /^https?:\/\/\S+\.(mp4|webm|m4v|mov)(\?\S*)?$/i.test(url.trim())
}
