import { httpsCallable } from 'firebase/functions'
import { auth, functions } from '../firebase'

/**
 * O selo de mestre no login (ver functions/src/selos.ts).
 *
 * As regras do banco não leem mais a mesa para saber quem é o mestre: olham
 * o selo gravado no login — `mestre` (lista das mesas) e `admin`. Só o
 * servidor grava o selo. Aqui o app só confere se o selo já tem a mesa e,
 * se não tiver (mesa recém-criada, outro aparelho, login trocado), pede ao
 * servidor para atualizar e renova o login, para o selo novo valer já.
 */
export type AlvoDoSelo = { mesa: string } | { admin: true }

async function temSelo(alvo: AlvoDoSelo, renovar = false): Promise<boolean> {
  const user = auth?.currentUser
  if (!user) return false
  const { claims } = await user.getIdTokenResult(renovar)
  if ('admin' in alvo) return claims.admin === true
  return Array.isArray(claims.mestre) && claims.mestre.includes(alvo.mesa)
}

/** Garante o selo; lança erro se o servidor não o der (quem não é mestre, ou função fora do ar). */
export async function garantirSelo(alvo: AlvoDoSelo): Promise<void> {
  if (await temSelo(alvo)) return
  if (!functions) throw new Error('Firebase não configurado.')
  await httpsCallable(functions, 'atualizarSelos')()
  if (!(await temSelo(alvo, true))) throw new Error('O servidor não confirmou o acesso de mestre a esta mesa.')
}
