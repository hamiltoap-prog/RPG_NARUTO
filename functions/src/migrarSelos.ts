import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { montarSelos } from './selos.js'
import type { MesaDoMestre } from './selos.js'

/**
 * Migração de uma vez só: dá o selo de mestre a todos os mestres das mesas
 * que já existem e aos super administradores.
 *
 * Roda na máquina de quem publica, com a conta de serviço:
 *   GOOGLE_APPLICATION_CREDENTIALS=caminho/da/chave.json npm run migrar-selos
 * (com --simular, só mostra o que faria).
 */
const simular = process.argv.includes('--simular')

initializeApp()
const db = getFirestore()
const auth = getAuth()

const porMestre = new Map<string, MesaDoMestre[]>()
for (const d of (await db.collection('tables').select('gmUid', 'createdAt').get()).docs) {
  const uid = d.get('gmUid')
  if (typeof uid !== 'string' || !uid) continue
  porMestre.set(uid, [...(porMestre.get(uid) ?? []), { id: d.id, createdAt: Number(d.get('createdAt')) || 0 }])
}
const admins = new Set((await db.collection('superAdmins').get()).docs.map((d) => d.id))
for (const uid of admins) if (!porMestre.has(uid)) porMestre.set(uid, [])

let feitos = 0
let semConta = 0
for (const [uid, mesas] of porMestre) {
  const selos = montarSelos(mesas, admins.has(uid))
  const resumo = `${uid.slice(0, 6)}…: ${selos.mestre.length} de ${mesas.length} mesa(s)${selos.admin ? ' + admin' : ''}`
  if (simular) {
    console.log('[simulação]', resumo)
    continue
  }
  try {
    await auth.setCustomUserClaims(uid, { ...selos })
    feitos += 1
    console.log('ok', resumo)
  } catch (e) {
    // Sessão anônima que o Firebase já apagou: a mesa ficou sem dono que
    // consiga entrar, e não há a quem dar o selo.
    if ((e as { code?: string }).code === 'auth/user-not-found') semConta += 1
    else throw e
  }
}
console.log(`Pronto: ${feitos} mestre(s) com selo${semConta ? `; ${semConta} sem conta no Auth (ignorados)` : ''}.`)
