import type { Firestore } from 'firebase-admin/firestore'

/**
 * O "selo de mestre": o que vai gravado no login (as custom claims do
 * Firebase Auth) de quem é mestre.
 *
 * Antes, cada regra do banco que perguntava "é o mestre?" lia o documento da
 * mesa — eram dezenas de leituras escritas nas regras, e o conjunto ficou
 * pesado demais para o compilador do Firestore aceitar sempre. Com o selo, a
 * regra só olha o próprio login: `request.auth.token.mestre` (a lista das
 * mesas de que a pessoa é mestre) e `request.auth.token.admin`.
 *
 * Quem grava o selo é SÓ o servidor (função `atualizarSelos` e o script de
 * migração), e o servidor não aceita nada do navegador: calcula tudo a partir
 * do banco — as mesas cujo `gmUid` é a pessoa e o crachá em /superAdmins.
 */
export interface Selos {
  /** Códigos das mesas de que a pessoa é mestre. */
  mestre: string[]
  /** Super administrador (documento em /superAdmins/{uid}). */
  admin?: true
}

/** O Firebase aceita até 1000 bytes de claims; sobra folga para o "admin". */
const LIMITE_DE_BYTES = 900

export interface MesaDoMestre {
  id: string
  createdAt: number
}

/**
 * Monta o selo. Com mesas demais para caber, ficam as mais recentes — as
 * antigas continuam do mestre no banco, só saem do selo (e voltam se ele
 * apagar alguma).
 */
export function montarSelos(mesas: readonly MesaDoMestre[], admin: boolean): Selos {
  const ordenadas = [...mesas].sort((a, b) => b.createdAt - a.createdAt)
  const mestre: string[] = []
  for (const m of ordenadas) {
    if (mestre.includes(m.id)) continue
    const tentativa = { mestre: [...mestre, m.id], ...(admin ? { admin: true } : {}) }
    if (Buffer.byteLength(JSON.stringify(tentativa)) > LIMITE_DE_BYTES) break
    mestre.push(m.id)
  }
  return admin ? { mestre, admin: true } : { mestre }
}

/** O selo de uma pessoa, lido do banco. */
export async function selosDe(db: Firestore, uid: string): Promise<Selos> {
  const [mesas, cracha] = await Promise.all([
    db.collection('tables').where('gmUid', '==', uid).select('createdAt').get(),
    db.collection('superAdmins').doc(uid).get(),
  ])
  return montarSelos(
    mesas.docs.map((d) => ({ id: d.id, createdAt: Number(d.get('createdAt')) || 0 })),
    cracha.exists,
  )
}
