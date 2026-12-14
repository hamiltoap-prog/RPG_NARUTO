import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase'

export { comoUsar, danoNoPv } from '../../functions/src/usoDeItem'
export type { ComoUsar } from '../../functions/src/usoDeItem'

/**
 * Usa um item da mochila pelo servidor (função `usarItem`): ele confere o
 * dono, desconta a unidade e aplica o efeito. O app nunca grava a mochila do
 * jogador ao usar — é isso que impede repor o item pelo navegador.
 *
 * `alvoId` é o personagem que recebe o efeito (a pílula no aliado caído);
 * ausente = quem usa.
 */
export async function usarItemNoServidor(params: {
  tableId: string
  characterId: string
  itemId: string
  alvoId?: string
}): Promise<{ resumo: string; dados: number[]; lados: number }> {
  if (!functions) throw new Error('Firebase não configurado.')
  const chamada = httpsCallable<typeof params, { resumo: string; dados: number[]; lados: number }>(functions, 'usarItem')
  try {
    const r = await chamada(params)
    return r.data
  } catch (e) {
    // O servidor explica em palavras; tira o código técnico do fim, se vier.
    const texto = e instanceof Error ? e.message.replace(/\s*\[\d+\]\s*$/, '') : ''
    throw new Error(texto || 'Não deu para usar o item agora.')
  }
}
