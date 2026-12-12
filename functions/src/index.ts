import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { selosDe } from './selos.js'

initializeApp()

/**
 * Atualiza o selo de mestre de quem chama (ver `selos.ts`).
 *
 * Não recebe nada do navegador: o selo sai inteiro do banco. Por isso
 * qualquer um pode chamar — quem não é mestre de nada recebe uma lista vazia.
 * O app chama ao abrir uma mesa da qual é mestre e o selo ainda não tem
 * aquela mesa (acabou de criar, ou entrou de outro aparelho), e depois
 * renova o login para o selo novo valer.
 */
export const atualizarSelos = onCall({ region: 'us-central1', maxInstances: 5, memory: '256MiB', timeoutSeconds: 30 }, async (req) => {
  const uid = req.auth?.uid
  if (!uid) throw new HttpsError('unauthenticated', 'Entre no app antes.')
  const selos = await selosDe(getFirestore(), uid)
  await getAuth().setCustomUserClaims(uid, { ...selos })
  return selos
})
