import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { selosDe } from './selos.js'
import { usarItem as usarItemPuro } from './usoDeItem.js'
import type { Barra, ItemNaMochila } from './usoDeItem.js'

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

/**
 * Usar um item da mochila (ver `usoDeItem.ts`).
 *
 * Fica no servidor de propósito: o jogador pode GASTAR o que tem, mas não
 * repor. Se o app gravasse a mochila direto, a mesma permissão deixaria o
 * jogador somar pílulas pelo console do navegador. Aqui o servidor confere
 * que quem chama é o dono da ficha (ou o mestre da mesa), desconta a unidade,
 * rola o efeito e grava tudo numa transação.
 */
export const usarItem = onCall(
  {
    region: 'us-central1',
    maxInstances: 10,
    memory: '256MiB',
    timeoutSeconds: 30,
  },
  async (req) => {
    const uid = req.auth?.uid
    if (!uid) throw new HttpsError('unauthenticated', 'Entre no app antes.')
    const dados = (req.data ?? {}) as {
      tableId?: unknown
      characterId?: unknown
      itemId?: unknown
      alvoId?: unknown
    }
    const tableId = typeof dados.tableId === 'string' ? dados.tableId : ''
    const characterId = typeof dados.characterId === 'string' ? dados.characterId : ''
    const itemId = typeof dados.itemId === 'string' ? dados.itemId : ''
    const alvoId = typeof dados.alvoId === 'string' && dados.alvoId ? dados.alvoId : characterId
    if (!tableId || !characterId || !itemId) throw new HttpsError('invalid-argument', 'Faltou dizer a mesa, a ficha ou o item.')

    const token = req.auth?.token as { mestre?: unknown; admin?: unknown } | undefined
    const ehMestre = token?.admin === true || (Array.isArray(token?.mestre) && token.mestre.includes(tableId))

    const db = getFirestore()
    const fichas = db.collection('tables').doc(tableId).collection('characters')
    const refDono = fichas.doc(characterId)
    const refAlvo = fichas.doc(alvoId)

    const resultado = await db.runTransaction(async (tx) => {
      const snapDono = await tx.get(refDono)
      if (!snapDono.exists) throw new HttpsError('not-found', 'Ficha não encontrada.')
      const dono = snapDono.data() as {
        name: string
        ownerUid?: string
        isNPC?: boolean
        equipment?: ItemNaMochila[]
        hp: Barra
        chakra: Barra
      }
      if (!ehMestre && (dono.isNPC || dono.ownerUid !== uid)) {
        throw new HttpsError('permission-denied', 'Só o dono da ficha (ou o mestre) usa os itens dela.')
      }
      const mesmo = alvoId === characterId
      let alvo = dono
      if (!mesmo) {
        const snapAlvo = await tx.get(refAlvo)
        if (!snapAlvo.exists) throw new HttpsError('not-found', 'Quem ia receber o item não está na mesa.')
        alvo = snapAlvo.data() as typeof dono
      }

      const uso = usarItemPuro({
        dono: { name: dono.name, equipment: dono.equipment ?? [] },
        alvo: { name: alvo.name, hp: alvo.hp, chakra: alvo.chakra },
        alvoEhODono: mesmo,
        itemId,
      })
      if ('erro' in uso) throw new HttpsError('failed-precondition', uso.erro)

      const agora = Date.now()
      const noAlvo: Record<string, unknown> = {}
      if (uso.hp) noAlvo.hp = uso.hp
      if (uso.chakra) noAlvo.chakra = uso.chakra
      if (uso.levantou) noAlvo.isAlive = true
      if (mesmo) {
        tx.update(refDono, {
          equipment: uso.mochila,
          ...noAlvo,
          updatedAt: agora,
        })
      } else {
        tx.update(refDono, { equipment: uso.mochila, updatedAt: agora })
        if (Object.keys(noAlvo).length) tx.update(refAlvo, { ...noAlvo, updatedAt: agora })
      }

      // Registro da mesa: com dados rolados, todo mundo vê (é uma rolagem);
      // sem dados (explosivo, kit), só o mestre.
      const logRef = db.collection('tables').doc(tableId).collection('log').doc()
      const entrada: Record<string, unknown> = {
        id: logRef.id,
        tableId,
        ts: agora,
        actorName: ehMestre && dono.ownerUid !== uid ? 'Mestre' : dono.name,
        actorType: ehMestre && dono.ownerUid !== uid ? 'gm' : 'player',
        characterId,
        kind: uso.dados?.length ? 'roll' : 'system',
        summary: uso.resumo,
      }
      if (uso.dados?.length) {
        entrada.dice = uso.dados
        entrada.diceSides = uso.lados
        entrada.diceLabel = (dono.equipment ?? []).find((i) => i.id === itemId)?.name ?? 'Item'
      }
      tx.set(logRef, entrada)
      return {
        resumo: uso.resumo,
        dados: uso.dados ?? [],
        lados: uso.lados ?? 20,
      }
    })
    return resultado
  },
)
