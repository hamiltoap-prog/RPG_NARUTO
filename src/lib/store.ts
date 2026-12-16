import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'
import {
  fichaDaCriatura as fichaDaCriaturaDoBingo,
  fichaDoNpc,
  fichaDoPersonagem,
  idDaCarta,
  lerChaveDoAlvo,
  montarCarta,
  type CartaBingo,
  type CartaNoBingoBook,
  type FichaParaCarta,
  type PerfilBingo,
} from './bingo'
import { jutsuDocId } from './jutsuCatalog'
import { lerFaixa } from './audioLinks'
import { caminhoDepoisDeMover, paraGravar } from './pastas'
import type { ConversaASos, ParticipanteDeVoz } from './voz'
import type { AmbienteDeVoz } from './efeitosDeVoz'
import type { Chamada, ResultadoDaBusca, ResultadoDoSaber, SegredosDaChamada } from './chamadas'
import type { AjusteDoPais, AjustesDoMundo, VilaDoMundo } from './mundo'
import type { TrocaDeCena } from './cenasDosEncontros'
import type {
  ActiveCondition,
  AudioTrack,
  SceneAudio,
  Companion,
  CompanionKind,
  Character,
  CharacterNote,
  CombatParticipant,
  BestiaryEntry,
  Clan,
  ChakraGift,
  JutsuCast,
  ShopItem,
  GMRoll,
  GameTable,
  JutsuCatalogEntry,
  LogEntry,
  Mission,
  NPC,
  RollRequest,
  Scene,
  SceneToken,
  SceneLibraryItem,
  StoryShow,
  ImagemNaTela,
  InvocacaoNomeada,
  ScenePing,
  SheetChangeRequest,
  Weapon,
} from '../types'
import { spendWeapon } from './equipment'
import { newId, newTableCode } from './id'
import { gridColumns, spotsAround, stageAspect, tokenSquares, vagaParaPecaGrande } from './sceneGeometry'
import { misturarPosicoes } from './disfarceDoClone'
import type { PecaNoChao } from './sceneGeometry'
import { quadradosDoTamanho } from './summon'
import type { TriboDaCasa } from './tribosDaMesa'

function requireDb() {
  if (!db) throw new Error('Firebase não configurado. Confira o arquivo .env (veja .env.example).')
  return db
}

/** Firestore rejeita valores `undefined`. Removemos essas chaves
 * recursivamente antes de qualquer escrita. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as unknown as T
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) out[k] = stripUndefined(v)
    }
    return out as T
  }
  return value
}

/** Handler padrão pra listeners: erros de Firestore (ex: índice composto
 * faltando, permissão negada) não devem falhar em silêncio — sem isso, um
 * onSnapshot que dá erro simplesmente nunca mais chama o callback, e a UI
 * fica "vazia" sem nenhum aviso. */
function defaultOnError(context: string) {
  return (err: Error) => {
    console.error(`[Mesa Ninja] Erro ao escutar ${context}:`, err)
  }
}

// ---------- Mesas ----------

export async function createTable(gmName: string, gmUid: string, name: string, gmEmail?: string): Promise<GameTable> {
  const database = requireDb()
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = newTableCode()
    const ref = doc(database, 'tables', code)
    const existing = await getDoc(ref)
    if (existing.exists()) continue
    const table: GameTable = {
      id: code,
      code,
      name: name || `Mesa de ${gmName}`,
      gmUid,
      gmName,
      gmEmail,
      createdAt: Date.now(),
      autoApproveFields: [],
      combatActive: false,
      combatOrder: [],
      combatTurnIndex: 0,
      requireRollApproval: true,
    }
    await setDoc(ref, stripUndefined(table))
    await rememberGMTable(gmUid, table)
    return table
  }
  throw new Error('Não foi possível gerar um código de mesa único. Tente novamente.')
}

// ---------- Índice de mesas por mestre ----------
//
// A listagem de /tables é negada a todo mundo (senão qualquer um descobriria
// os códigos das mesas alheias). Para o mestre reencontrar as próprias mesas
// ao entrar de outro dispositivo, cada mesa criada deixa uma entrada num
// índice particular, que só o dono lê.

export interface GMTableEntry {
  tableId: string
  name: string
  createdAt: number
}

export function gmTablesCol(uid: string) {
  return collection(requireDb(), 'gmTables', uid, 'tables')
}

export async function rememberGMTable(uid: string, table: GameTable) {
  const entry: GMTableEntry = { tableId: table.id, name: table.name, createdAt: table.createdAt }
  await setDoc(doc(gmTablesCol(uid), table.id), stripUndefined(entry))
}

export function listenGMTables(uid: string, cb: (tables: GMTableEntry[]) => void) {
  return onSnapshot(
    query(gmTablesCol(uid), orderBy('createdAt', 'desc')),
    (snap) => cb(snap.docs.map((d) => d.data() as GMTableEntry)),
    defaultOnError('minhas mesas'),
  )
}

// ---------- Administração ----------

export async function isSuperAdmin(uid: string): Promise<boolean> {
  const snap = await getDoc(doc(requireDb(), 'superAdmins', uid))
  return snap.exists()
}

/** Lista de todas as mesas — negada pelas regras a quem não é super admin. */
export function listenAllTables(cb: (tables: GameTable[]) => void, onError?: (e: Error) => void) {
  return onSnapshot(
    query(collection(requireDb(), 'tables'), orderBy('createdAt', 'desc')),
    (snap) => cb(snap.docs.map((d) => d.data() as GameTable)),
    (err) => onError?.(err),
  )
}

const TABLE_SUBCOLLECTIONS = [
  'characters',
  'requests',
  'rollRequests',
  'npcs',
  'missions',
  'log',
  'scene',
  'sceneLibrary',
  'pings',
  'gmRolls',
  'bestiary',
  'clans',
  'shop',
  'chakraGifts',
  'jutsuCasts',
  'sound',
  'voz',
  'vozSinais',
  'vozMestre',
  'vozPrivado',
  'vozPedidos',
  'chat',
  'chamadas',
  'chamadasMestre',
  'vilas',
  'mundo',
]

/** Apaga a mesa e tudo que vive dentro dela. Não tem volta. */
export async function deleteTableCompletely(tableId: string): Promise<void> {
  const database = requireDb()
  for (const sub of TABLE_SUBCOLLECTIONS) {
    const snap = await getDocs(collection(database, 'tables', tableId, sub))
    // As notas moram dentro de cada ficha: saem antes dela.
    if (sub === 'characters') {
      for (const c of snap.docs) {
        const notas = await getDocs(collection(c.ref, 'notes'))
        await Promise.all(notas.docs.map((d) => deleteDoc(d.ref)))
      }
    }
    if (sub === 'npcs') await marcarParaTirar(tableId, snap.docs.map((d) => d.id))
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)))
  }
  await deleteDoc(doc(database, 'tables', tableId))
}

/** Mesas criadas antes de um campo existir não têm esse campo no documento.
 * Em vez de espalhar `?? padrão` por toda a interface, o valor é completado
 * aqui, no único ponto por onde a mesa entra no app. */
function normalizeTable(data: Partial<GameTable>): GameTable {
  return {
    ...(data as GameTable),
    autoApproveFields: data.autoApproveFields ?? [],
    combatActive: data.combatActive ?? false,
    combatOrder: data.combatOrder ?? [],
    combatTurnIndex: data.combatTurnIndex ?? 0,
    // Padrão do sistema: o mestre libera cada rolagem.
    requireRollApproval: data.requireRollApproval ?? true,
  }
}

export async function getTableByCode(code: string): Promise<GameTable | null> {
  const database = requireDb()
  const ref = doc(database, 'tables', code.trim().toUpperCase())
  const snap = await getDoc(ref)
  return snap.exists() ? normalizeTable(snap.data() as Partial<GameTable>) : null
}

export function listenTable(tableId: string, cb: (t: GameTable | null) => void) {
  const database = requireDb()
  return onSnapshot(
    doc(database, 'tables', tableId),
    (snap) => cb(snap.exists() ? normalizeTable(snap.data() as Partial<GameTable>) : null),
    defaultOnError('mesa'),
  )
}

export async function updateTable(tableId: string, patch: Partial<GameTable>) {
  const database = requireDb()
  await updateDoc(doc(database, 'tables', tableId), stripUndefined(patch))
}

export async function startCombat(tableId: string, order: CombatParticipant[]) {
  await updateTable(tableId, { combatActive: true, combatOrder: order, combatTurnIndex: 0, combatRound: 1 })
}

export async function endCombat(tableId: string) {
  await updateTable(tableId, { combatActive: false, combatOrder: [], combatTurnIndex: 0, combatRound: 0 })
}

/** A ordem inteira, para mexer em condição, surpresa ou chefe sem reiniciar. */
export async function setCombatOrder(tableId: string, order: CombatParticipant[]) {
  await updateTable(tableId, { combatOrder: order })
}

/** Aponta a vez para um lugar da ordem — usado quando alguém sai da luta. */
export async function advanceTurnIndex(tableId: string, index: number) {
  await updateTable(tableId, { combatTurnIndex: Math.max(0, index) })
}

/**
 * Entra no meio da luta.
 *
 * Briga não começa com todo mundo na sala: chega reforço, o NPC escondido se
 * revela, o clone nasce no turno de alguém. O que não pode é a chegada
 * atropelar a vez de quem está jogando — então a lista é reordenada pela
 * iniciativa e o índice do turno é remendado para continuar apontando para a
 * MESMA pessoa que estava agindo.
 */
export async function addCombatants(tableId: string, table: GameTable, novos: CombatParticipant[]) {
  const jaEstao = new Set(table.combatOrder.map((p) => p.ref))
  const entram = novos.filter((p) => !jaEstao.has(p.ref))
  if (entram.length === 0) return

  const deQuemEraAVez = table.combatOrder[table.combatTurnIndex]?.ref
  const order = [...table.combatOrder, ...entram].sort(
    (a, b) => Number(a.surprised) - Number(b.surprised) || b.initiative - a.initiative,
  )
  const turno = deQuemEraAVez ? Math.max(0, order.findIndex((p) => p.ref === deQuemEraAVez)) : table.combatTurnIndex
  await updateTable(tableId, { combatOrder: order, combatTurnIndex: turno })
}

/**
 * Passa a vez. Ao voltar ao primeiro da lista, fecha a rodada — e é aí que as
 * condições com prazo perdem uma rodada e as que zeram caem sozinhas.
 */
export async function advanceCombatTurn(
  tableId: string,
  table: GameTable,
  /**
   * Quem está na luta, pelas fichas. Fechada a rodada, o prazo das condições
   * cai de um em CADA ficha — é lá que elas moram desde que jutsu passou a
   * impor condição fora de combate também.
   */
  fichas: { ref: string; conditions?: ActiveCondition[] }[] = [],
) {
  const total = table.combatOrder.length
  if (total === 0) return
  const nextIndex = (table.combatTurnIndex + 1) % total
  const fechouRodada = nextIndex === 0
  const round = (table.combatRound ?? 1) + (fechouRodada ? 1 : 0)

  /** Um turno a menos no prazo; a que zera sai sozinha. */
  const correr = (cs: ActiveCondition[]) =>
    cs.map((c) => (c.rounds === undefined ? c : { ...c, rounds: c.rounds - 1 })).filter((c) => c.rounds === undefined || c.rounds > 0)

  const order = fechouRodada
    ? table.combatOrder.map((p) => ({
        ...p,
        // Passada a primeira rodada, ninguém segue surpreso.
        surprised: false,
        conditions: correr(p.conditions ?? []),
      }))
    : table.combatOrder

  await updateTable(tableId, { combatTurnIndex: nextIndex, combatRound: round, combatOrder: order })
  if (!fechouRodada) return

  const database = requireDb()
  const batch = writeBatch(database)
  let mexeu = false
  for (const f of fichas) {
    const atuais = f.conditions ?? []
    if (atuais.length === 0) continue
    const proximas = correr(atuais)
    if (proximas.length === atuais.length && proximas.every((c, i) => c.rounds === atuais[i].rounds)) continue
    const [kind, id] = f.ref.split(':')
    const col = kind === 'character' ? charactersCol(tableId) : kind === 'npc' ? npcsCol(tableId) : companionsCol(tableId)
    batch.update(doc(col, id), { conditions: proximas })
    mexeu = true
  }
  if (mexeu) await batch.commit()
}

// ---------- Personagens ----------

export function charactersCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'characters')
}

export async function createCharacter(tableId: string, character: Omit<Character, 'id'>): Promise<Character> {
  const id = newId()
  const full: Character = { ...character, id }
  await setDoc(doc(charactersCol(tableId), id), stripUndefined(full))
  return full
}

/** Escrita direta na ficha — só deve ser chamada pelo Mestre, ou para o
 * campo "notes", ou para campos marcados como auto-aprovados na mesa.
 * As Firestore Rules reforçam essa restrição do lado do servidor. */
export async function updateCharacterDirect(tableId: string, characterId: string, patch: Record<string, unknown>) {
  await updateDoc(doc(charactersCol(tableId), characterId), stripUndefined({ ...patch, updatedAt: Date.now() }))
}

export async function deleteCharacter(tableId: string, characterId: string) {
  // As notas vão antes: a regra delas consulta a ficha para saber quem é o
  // dono, e sem a ficha ninguém mais conseguiria apagá-las.
  const notas = await getDocs(notasDoPersonagemCol(tableId, characterId))
  await Promise.all(notas.docs.map((d) => deleteDoc(d.ref)))
  await deleteDoc(doc(charactersCol(tableId), characterId))
}

// ---------- Notas do personagem ----------
// Ficam em characters/{id}/notes: só o dono da ficha e o mestre leem.

function notasDoPersonagemCol(tableId: string, characterId: string) {
  return collection(requireDb(), 'tables', tableId, 'characters', characterId, 'notes')
}

export async function salvarNota(tableId: string, characterId: string, nota: CharacterNote) {
  await setDoc(doc(notasDoPersonagemCol(tableId, characterId), nota.id), stripUndefined(nota))
}

export async function atualizarNota(tableId: string, characterId: string, notaId: string, patch: Partial<CharacterNote>) {
  await updateDoc(doc(notasDoPersonagemCol(tableId, characterId), notaId), stripUndefined({ ...patch, updatedAt: Date.now() }))
}

export async function apagarNota(tableId: string, characterId: string, notaId: string) {
  await deleteDoc(doc(notasDoPersonagemCol(tableId, characterId), notaId))
}

/** `null` = não deu para ler (sem permissão, sem rede). */
export function listenNotas(tableId: string, characterId: string, cb: (notas: CharacterNote[] | null) => void) {
  return onSnapshot(
    notasDoPersonagemCol(tableId, characterId),
    (snap) => cb(snap.docs.map((d) => d.data() as CharacterNote)),
    (err) => {
      console.error('[Mesa Ninja] Erro ao escutar as notas:', err)
      cb(null)
    },
  )
}

export function listenCharacters(tableId: string, cb: (chars: Character[]) => void) {
  return onSnapshot(
    query(charactersCol(tableId), orderBy('createdAt', 'asc')),
    (snap) => cb(snap.docs.map((d) => d.data() as Character)),
    defaultOnError('personagens'),
  )
}

export function listenCharacter(tableId: string, characterId: string, cb: (c: Character | null) => void) {
  return onSnapshot(
    doc(charactersCol(tableId), characterId),
    (snap) => cb(snap.exists() ? (snap.data() as Character) : null),
    defaultOnError('personagem'),
  )
}

export async function findMyCharacter(tableId: string, ownerUid: string): Promise<Character | null> {
  const q = query(charactersCol(tableId), where('ownerUid', '==', ownerUid), limit(1))
  const snap = await getDocs(q)
  return snap.empty ? null : (snap.docs[0].data() as Character)
}

/** Busca um personagem pelo nome exato na mesa — usado pra reconhecer um
 * jogador que está retornando (outro dispositivo/navegador) e evitar criar
 * um personagem duplicado quando o nome já existe. */
/**
 * Procura um personagem de JOGADOR pelo nome — é o que permite entrar de
 * outro aparelho digitando o nome da ficha.
 *
 * Fichas de NPC ficam de fora de propósito: elas também vivem em
 * /characters, e sem esse filtro bastaria digitar o nome do vilão para
 * assumir a ficha dele.
 */
export async function findCharacterByName(tableId: string, name: string): Promise<Character | null> {
  const q = query(charactersCol(tableId), where('name', '==', name.trim()), limit(5))
  const snap = await getDocs(q)
  const doJogador = snap.docs.map((d) => d.data() as Character).find((c) => !c.isNPC)
  return doJogador ?? null
}

/** "Reivindica" um personagem existente pro uid atual — usado quando o
 * jogador digita o nome de um personagem já criado (ex: entrando de outro
 * dispositivo). As Firestore Rules só permitem essa transição estrita
 * (só o campo ownerUid muda, pro próprio uid de quem chama). */
export async function claimCharacter(tableId: string, characterId: string, uid: string) {
  await updateDoc(doc(charactersCol(tableId), characterId), { ownerUid: uid, updatedAt: Date.now() })
}

// ---------- Fila de aprovação (mudanças de ficha) ----------

export function requestsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'requests')
}

export async function createChangeRequest(
  tableId: string,
  request: Omit<SheetChangeRequest, 'id' | 'tableId' | 'status' | 'createdAt'>,
): Promise<SheetChangeRequest> {
  const id = newId()
  const full: SheetChangeRequest = {
    ...request,
    id,
    tableId,
    status: 'pending',
    createdAt: Date.now(),
  }
  await setDoc(doc(requestsCol(tableId), id), stripUndefined(full))
  return full
}

export function listenPendingRequests(tableId: string, cb: (reqs: SheetChangeRequest[]) => void) {
  const q = query(requestsCol(tableId), where('status', '==', 'pending'), orderBy('createdAt', 'asc'))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as SheetChangeRequest)),
    defaultOnError('pedidos pendentes (confira se os índices do Firestore foram publicados)'),
  )
}

/**
 * Pedidos de mudança de uma ficha. O jogador passa o próprio uid: a regra do
 * banco só deixa ele ler os pedidos que ele mesmo fez, e a consulta precisa
 * dizer isso — sem o filtro, o banco recusava a escuta inteira e a ficha
 * nunca mostrava "aguardando o mestre".
 */
export function listenRequestsForCharacter(
  tableId: string,
  characterId: string,
  cb: (reqs: SheetChangeRequest[]) => void,
  ownerUid?: string,
) {
  const q = ownerUid
    ? query(requestsCol(tableId), where('characterId', '==', characterId), where('ownerUid', '==', ownerUid), orderBy('createdAt', 'desc'), limit(20))
    : query(requestsCol(tableId), where('characterId', '==', characterId), orderBy('createdAt', 'desc'), limit(20))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as SheetChangeRequest)),
    defaultOnError('pedidos do personagem (confira se os índices do Firestore foram publicados)'),
  )
}

export async function approveRequests(tableId: string, requests: SheetChangeRequest[], reviewedBy: string) {
  const database = requireDb()
  const batch = writeBatch(database)
  const now = Date.now()
  for (const req of requests) {
    const charRef = doc(charactersCol(tableId), req.characterId)
    batch.update(charRef, stripUndefined({ ...req.patch, updatedAt: now }))
    const reqRef = doc(requestsCol(tableId), req.id)
    batch.update(reqRef, { status: 'approved', reviewedAt: now, reviewedBy })
  }
  await batch.commit()
}

export async function rejectRequests(tableId: string, requestIds: string[], reviewedBy: string, reviewNote?: string) {
  const database = requireDb()
  const batch = writeBatch(database)
  const now = Date.now()
  for (const id of requestIds) {
    const reqRef = doc(requestsCol(tableId), id)
    batch.update(reqRef, stripUndefined({ status: 'rejected', reviewedAt: now, reviewedBy, reviewNote }))
  }
  await batch.commit()
}

// ---------- Fila de rolagens ----------

export function rollRequestsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'rollRequests')
}

export async function createRollRequest(
  tableId: string,
  request: Omit<RollRequest, 'id' | 'tableId' | 'status' | 'createdAt'>,
): Promise<RollRequest> {
  const id = newId()
  const full: RollRequest = { ...request, id, tableId, status: 'pending', createdAt: Date.now() }
  await setDoc(doc(rollRequestsCol(tableId), id), stripUndefined(full))
  return full
}

export function listenPendingRollRequests(tableId: string, cb: (reqs: RollRequest[]) => void) {
  const q = query(rollRequestsCol(tableId), where('status', '==', 'pending'), orderBy('createdAt', 'asc'))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as RollRequest)),
    defaultOnError('pedidos de rolagem (confira se os índices do Firestore foram publicados)'),
  )
}

export function listenMyRollRequests(tableId: string, characterId: string, cb: (reqs: RollRequest[]) => void) {
  const q = query(rollRequestsCol(tableId), where('characterId', '==', characterId), orderBy('createdAt', 'desc'), limit(10))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as RollRequest)),
    defaultOnError('minhas rolagens pendentes'),
  )
}

export async function resolveRollRequest(tableId: string, requestId: string, patch: Partial<RollRequest>) {
  await updateDoc(doc(rollRequestsCol(tableId), requestId), stripUndefined({ ...patch, resolvedAt: Date.now() }))
}

// ---------- NPCs / Adversários ----------

export function npcsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'npcs')
}

export async function createNPC(tableId: string, npc: Omit<NPC, 'id'>): Promise<NPC> {
  const id = newId()
  const full: NPC = { ...npc, id }
  await setDoc(doc(npcsCol(tableId), id), stripUndefined(full))
  return full
}

export async function updateNPC(tableId: string, npcId: string, patch: Partial<NPC>) {
  await updateDoc(doc(npcsCol(tableId), npcId), stripUndefined(patch))
}

/**
 * Troca de cena: os encontros da cena que sai guardam a peça e ficam ocultos
 * para os jogadores; os da que entra voltam (ver lib/cenasDosEncontros).
 * Uma escrita só.
 */
export async function trocarEncontrosDeCena(tableId: string, troca: Pick<TrocaDeCena, 'saem' | 'voltam'>) {
  if (troca.saem.length === 0 && troca.voltam.length === 0) return
  const lote = writeBatch(requireDb())
  const voltam = new Set(troca.voltam.map((v) => v.id))
  for (const s of troca.saem) {
    if (voltam.has(s.id)) continue
    lote.update(doc(npcsCol(tableId), s.id), {
      cenaId: s.cenaId,
      pecaGuardada: s.peca ? stripUndefined(s.peca) : deleteField(),
      visible: false,
    })
  }
  for (const v of troca.voltam) lote.update(doc(npcsCol(tableId), v.id), { cenaId: v.cenaId, pecaGuardada: deleteField(), visible: v.visivel })
  await lote.commit()
}

/** Os encontros passam para outra cena (a cena aberta foi guardada como nova). */
export async function mudarCenaDosEncontros(tableId: string, npcIds: readonly string[], cenaId: string) {
  if (npcIds.length === 0) return
  const lote = writeBatch(requireDb())
  for (const id of npcIds) lote.update(doc(npcsCol(tableId), id), { cenaId })
  await lote.commit()
}

/** Gente do encontro: fica na mesa (nesta pasta) quando o encontro acabar, ou não. */
export async function marcarFicaNaMesa(tableId: string, npcId: string, pasta: string | undefined) {
  await updateDoc(doc(npcsCol(tableId), npcId), { ficaNaMesa: pasta ?? deleteField() })
}

export async function deleteNPC(tableId: string, npcId: string) {
  await marcarParaTirar(tableId, [npcId])
  await deleteDoc(doc(npcsCol(tableId), npcId))
}

/**
 * Bicho de encontro caído só pode ser apagado com a marca `tirar` (ver
 * firestore.rules): uma versão antiga do app, aberta noutro aparelho, apagava
 * sozinha quem chegava a 0 PV. O app de agora marca e logo depois apaga.
 * Só marca fichas que existem — `update` em ficha apagada derrubaria o lote.
 */
async function marcarParaTirar(tableId: string, npcIds: readonly string[]) {
  const fichas = await Promise.all(npcIds.map((id) => getDoc(doc(npcsCol(tableId), id))))
  const caidas = fichas.filter((f) => f.exists() && f.data().encontro && (f.data().hp?.current ?? 1) <= 0)
  if (caidas.length === 0) return
  const lote = writeBatch(requireDb())
  for (const f of caidas) lote.update(f.ref, { tirar: true })
  await lote.commit()
}

export function listenNPCs(tableId: string, cb: (npcs: NPC[]) => void) {
  return onSnapshot(
    query(npcsCol(tableId), orderBy('createdAt', 'asc')),
    (snap) => cb(snap.docs.map((d) => d.data() as NPC)),
    defaultOnError('NPCs'),
  )
}

/* ---------------------------------------------------------------------------
 * Fichas temporárias: clones e invocações
 *
 * Coleção própria, e não a de NPC, por causa de quem escreve: a ficha de NPC
 * é escrita exclusiva do mestre, e um clone precisa ser mexido pelo jogador
 * que o criou — é o corpo dele. As regras deixam o dono (pelo uid) e o mestre
 * escreverem; todo mundo lê, porque a peça aparece no mapa de todos.
 * ------------------------------------------------------------------------- */

export function companionsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'companions')
}

/** Cria várias de uma vez — quatro clones das sombras são quatro fichas. */
export async function createCompanions(tableId: string, companions: Companion[]) {
  if (companions.length === 0) return
  const database = requireDb()
  const batch = writeBatch(database)
  for (const c of companions) {
    batch.set(doc(companionsCol(tableId), c.id), stripUndefined(c))
  }
  await batch.commit()
}

export async function updateCompanion(tableId: string, companionId: string, patch: Partial<Companion>) {
  await updateDoc(doc(companionsCol(tableId), companionId), stripUndefined(patch))
}

export async function deleteCompanion(tableId: string, companionId: string) {
  await deleteDoc(doc(companionsCol(tableId), companionId))
}

/** Desfaz de uma vez as fichas temporárias que o jutsu criou. */
export async function dismissCompanions(tableId: string, ids: string[]) {
  if (ids.length === 0) return
  const database = requireDb()
  const batch = writeBatch(database)
  for (const id of ids) batch.delete(doc(companionsCol(tableId), id))
  await batch.commit()
}

/**
 * Põe as peças dos clones/invocações ao lado da peça do dono na cena ATUAL.
 *
 * Duas decisões importantes:
 *  - se o personagem não tem peça no tabuleiro, nada acontece. Não faz
 *    sentido materializar um clone num mapa onde o original nem está;
 *  - as peças nascem com `temporary`, e o retrato que a biblioteca guarda as
 *    ignora — carregar uma cena salva não ressuscita clone nenhum.
 *
 * Devolve quantas peças entraram, para a mesa saber o que aconteceu.
 */
export async function addCompanionTokens(
  tableId: string,
  ownerCharacterId: string,
  companions: readonly Companion[],
): Promise<number> {
  if (companions.length === 0) return 0
  const [snap, snapOcultas] = await Promise.all([getDoc(sceneDoc(tableId)), getDoc(sceneOcultasDoc(tableId))])
  if (!snap.exists()) return 0
  const scene = snap.data() as Scene
  const visiveis = scene.tokens ?? []
  // A peça do dono pode estar oculta (o mestre montando a cena): mora no
  // documento só do mestre, e antes disto o app achava que ele não estava no
  // mapa — a marionete ia parar na bandeja sem ninguém ver.
  const ocultas = snapOcultas.exists() ? ((snapOcultas.data().tokens ?? []) as SceneToken[]).map((t) => ({ ...t, oculta: true })) : []
  const tokens = [...visiveis, ...ocultas]
  const dono = tokens.find((t) => t.refType === 'character' && t.refId === ownerCharacterId && t.onBoard !== false)

  const colunas = gridColumns(scene)
  const aspecto = stageAspect(scene)
  const noChao = tokens.filter((t) => t.onBoard !== false)
  // Tamanho de cada peça nova: invocação Grande ou maior ocupa mais quadrados.
  const tamanhos = companions.map((c) => (c.kind === 'summon' ? quadradosDoTamanho(c.summonSize) : 1))
  // Com o dono no tabuleiro, as peças nascem ao lado dele. Sem o dono, elas
  // não somem: vão para a bandeja do mestre, prontas para entrar. Antes disto
  // uma marionete criada fora da cena simplesmente não virava peça nenhuma, e
  // o jeito de pôr ela no mapa era não existir.
  const vagas: { x: number; y: number }[] = companions.map(() => ({ x: 0.5, y: 0.5 }))
  let donoMudaPara: { x: number; y: number } | undefined
  if (dono) {
    // Primeiro as grandes, encostadas no dono sem cobrir ninguém...
    const ocupadas: PecaNoChao[] = noChao.map((t) => ({ x: t.x, y: t.y, squares: tokenSquares(t, colunas) }))
    const donoNoChao = { x: dono.x, y: dono.y, squares: tokenSquares(dono, colunas) }
    tamanhos.forEach((q, i) => {
      if (q <= 1) return
      vagas[i] = vagaParaPecaGrande(donoNoChao, q, ocupadas, colunas, aspecto)
      ocupadas.push({ ...vagas[i], squares: q })
    })
    // ...depois as de um quadrado, em volta dele, fugindo de TODAS as casas
    // que as grandes cobrem (spotsAround só enxerga o centro de cada peça).
    const cellX = 1 / colunas
    const cellY = aspecto / colunas
    const casas = ocupadas.flatMap((o) => {
      const lista: { x: number; y: number }[] = []
      for (let i = 0; i < o.squares; i++)
        for (let j = 0; j < o.squares; j++)
          lista.push({ x: o.x + (i - (o.squares - 1) / 2) * cellX, y: o.y + (j - (o.squares - 1) / 2) * cellY })
      return lista
    })
    const pequenas = tamanhos.map((q, i) => (q <= 1 ? i : -1)).filter((i) => i >= 0)
    const origem = { x: dono.x, y: dono.y }
    // Clones entram misturados: o original e as cópias trocam de lugar ao
    // acaso, em casas sorteadas à volta — nada de fileira com o original
    // parado no meio, que entregava quem é quem (ver lib/disfarceDoClone).
    const misturar = companions.every((c) => c.kind === 'clone') && tokenSquares(dono, colunas) <= 1
    const livres = spotsAround(origem, misturar ? Math.max(pequenas.length, 8) : pequenas.length, casas, colunas, aspecto)
    if (misturar) {
      // Mapa cheio: spotsAround completa a lista com a própria origem.
      const vagasDeVerdade = livres.filter((p) => p !== origem)
      const mistura = misturarPosicoes(origem, vagasDeVerdade, pequenas.length)
      pequenas.forEach((i, k) => {
        vagas[i] = mistura.clones[k] ?? origem
      })
      donoMudaPara = mistura.original
    } else {
      pequenas.forEach((i, k) => {
        if (livres[k]) vagas[i] = livres[k]
      })
    }
  }

  const novas: SceneToken[] = companions.map((c, i) => ({
    id: newId(),
    label: c.name,
    kind: 'companion',
    imageUrl: c.imageUrl,
    x: vagas[i].x,
    y: vagas[i].y,
    size: dono?.size ?? 0.06,
    squares: tamanhos[i],
    refType: 'companion',
    refId: c.id,
    // Clone e invocação valem só para a cena de agora. A marionete é um
    // objeto do dono: a peça dela fica no retrato da cena guardada.
    temporary: c.kind === 'puppet' ? undefined : true,
    onBoard: Boolean(dono),
    // Nasce como o dono: oculta se ele está oculto. Depois cada um se revela
    // por conta própria.
    oculta: dono?.oculta || undefined,
  }))
  const antigas = donoMudaPara ? tokens.map((t) => (t.id === dono!.id ? { ...t, x: donoMudaPara!.x, y: donoMudaPara!.y } : t)) : tokens
  await gravarPecasDaCena(tableId, [...antigas, ...novas])
  return dono ? novas.length : 0
}

/** Tira do mapa as peças das fichas temporárias que sumiram. */
export async function removeCompanionTokens(tableId: string, companionIds: readonly string[]) {
  if (companionIds.length === 0) return
  const [snap, snapOcultas] = await Promise.all([getDoc(sceneDoc(tableId)), getDoc(sceneOcultasDoc(tableId))])
  if (!snap.exists()) return
  const ocultas = snapOcultas.exists() ? ((snapOcultas.data().tokens ?? []) as SceneToken[]).map((t) => ({ ...t, oculta: true })) : []
  const tokens = [...((snap.data() as Scene).tokens ?? []), ...ocultas]
  const restantes = tokens.filter((t) => !(t.refType === 'companion' && t.refId && companionIds.includes(t.refId)))
  if (restantes.length === tokens.length) return
  await gravarPecasDaCena(tableId, restantes)
}

/**
 * Grava só as peças da cena (a lista inteira, visíveis e ocultas), separando
 * as ocultas no documento do mestre — como o `saveScene`, sem mexer no resto.
 */
async function gravarPecasDaCena(tableId: string, tokens: SceneToken[]) {
  const ocultas = tokens.filter((t) => t.oculta)
  const lote = writeBatch(requireDb())
  lote.update(sceneDoc(tableId), { tokens: tokens.filter((t) => !t.oculta).map(stripUndefined), updatedAt: Date.now() })
  ultimasOcultasGravadas.set(tableId, JSON.stringify(ocultas))
  lote.set(sceneOcultasDoc(tableId), stripUndefined({ tokens: ocultas, updatedAt: Date.now() }))
  await lote.commit()
}

export function listenCompanions(tableId: string, cb: (list: Companion[]) => void) {
  return onSnapshot(
    query(companionsCol(tableId), orderBy('createdAt', 'asc')),
    (snap) => cb(snap.docs.map((d) => d.data() as Companion)),
    defaultOnError('clones e invocações'),
  )
}

// ---------- Tela de jogo (cena) ----------

export function sceneDoc(tableId: string) {
  return doc(requireDb(), 'tables', tableId, 'scene', 'current')
}

/** As peças ocultas: só o mestre lê (ver `SceneToken.oculta`). */
export function sceneOcultasDoc(tableId: string) {
  return doc(requireDb(), 'tables', tableId, 'scene', 'ocultas')
}

const ultimasOcultasGravadas = new Map<string, string>()

/**
 * Grava a cena do mestre. As peças ocultas são SEPARADAS aqui: as visíveis
 * vão para `scene/current` (que todos leem) e as ocultas para
 * `scene/ocultas` (que só o mestre lê). O resto do app trabalha com a lista
 * inteira; só a gravação divide.
 */
export async function saveScene(tableId: string, scene: Scene) {
  const tokens = scene.tokens ?? []
  const visiveis = tokens.filter((t) => !t.oculta)
  const ocultas = tokens.filter((t) => t.oculta)
  // Uma escrita só para os dois documentos: ao revelar (ou esconder), a peça
  // passa de um para o outro de uma vez — nunca fica nos dois, nem em nenhum.
  const lote = writeBatch(requireDb())
  lote.set(sceneDoc(tableId), stripUndefined({ ...scene, tokens: visiveis, updatedAt: Date.now() }))
  const assinatura = JSON.stringify(ocultas)
  if (ultimasOcultasGravadas.get(tableId) !== assinatura) {
    ultimasOcultasGravadas.set(tableId, assinatura)
    lote.set(sceneOcultasDoc(tableId), stripUndefined({ tokens: ocultas, updatedAt: Date.now() }))
  }
  await lote.commit()
}

/**
 * Encerra bichos de encontro: apaga as fichas temporárias e tira as peças
 * deles do mapa (visíveis e ocultas), numa escrita só.
 *
 * Lê a cena do banco em vez de receber a da tela porque roda também do
 * painel do mestre, que não tem o mapa aberto.
 */
export async function encerrarBichosDoEncontro(
  tableId: string,
  npcIds: readonly string[],
  /** Gente que mora ali (perto da vila): id → pasta. A ficha fica na mesa,
   * fora do encontro; só a peça sai do mapa. */
  ficam: Readonly<Record<string, string>> = {},
) {
  if (npcIds.length === 0) return
  const ids = new Set(npcIds)
  await marcarParaTirar(tableId, [...ids].filter((id) => !ficam[id]))
  const [atual, ocultas] = await Promise.all([getDoc(sceneDoc(tableId)), getDoc(sceneOcultasDoc(tableId))])
  const lote = writeBatch(requireDb())
  for (const id of ids) {
    if (ficam[id])
      lote.update(doc(npcsCol(tableId), id), { encontro: deleteField(), ficaNaMesa: deleteField(), postura: deleteField(), cenaId: deleteField(), pecaGuardada: deleteField(), folder: ficam[id] })
    else lote.delete(doc(npcsCol(tableId), id))
  }
  const sai = (t: SceneToken) => t.refType === 'npc' && Boolean(t.refId && ids.has(t.refId))
  if (atual.exists()) {
    const tokens = ((atual.data().tokens ?? []) as SceneToken[])
    if (tokens.some(sai)) lote.update(sceneDoc(tableId), { tokens: tokens.filter((t) => !sai(t)).map(stripUndefined), updatedAt: Date.now() })
  }
  if (ocultas.exists()) {
    const tokens = ((ocultas.data().tokens ?? []) as SceneToken[])
    if (tokens.some(sai)) {
      const ficam = tokens.filter((t) => !sai(t))
      ultimasOcultasGravadas.set(tableId, JSON.stringify(ficam.map((t) => ({ ...t, oculta: true }))))
      lote.update(sceneOcultasDoc(tableId), { tokens: ficam.map(stripUndefined), updatedAt: Date.now() })
    }
  }
  await lote.commit()
}

export function listenSceneOcultas(tableId: string, cb: (tokens: SceneToken[]) => void) {
  return onSnapshot(
    sceneOcultasDoc(tableId),
    (snap) => {
      const tokens = snap.exists() ? ((snap.data().tokens ?? []) as SceneToken[]) : []
      ultimasOcultasGravadas.set(tableId, JSON.stringify(tokens.map((t) => ({ ...t, oculta: true }))))
      cb(tokens.map((t) => ({ ...t, oculta: true })))
    },
    defaultOnError('peças ocultas'),
  )
}

/** Movimento de peça feito por jogador: escreve só `tokens`, que é o único
 * campo que as regras liberam para quem não é mestre. */
export async function saveSceneTokens(tableId: string, tokens: Scene['tokens']) {
  await updateDoc(sceneDoc(tableId), stripUndefined({ tokens, updatedAt: Date.now() }))
}

export function listenScene(tableId: string, cb: (scene: Scene | null) => void) {
  return onSnapshot(
    sceneDoc(tableId),
    (snap) => cb(snap.exists() ? (snap.data() as Scene) : null),
    defaultOnError('cena'),
  )
}

export function pingsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'pings')
}

export async function addScenePing(tableId: string, ping: { x: number; y: number; label: string }) {
  const id = newId()
  const full: ScenePing = { ...ping, id, at: Date.now() }
  await setDoc(doc(pingsCol(tableId), id), stripUndefined(full))
}

export function listenScenePings(tableId: string, cb: (pings: ScenePing[]) => void) {
  return onSnapshot(
    query(pingsCol(tableId), orderBy('at', 'desc'), limit(20)),
    (snap) => cb(snap.docs.map((d) => d.data() as ScenePing)),
    defaultOnError('marcações do mapa'),
  )
}

/** Faxina das marcações velhas, feita pelo cliente do mestre. */
export async function cleanupOldPings(tableId: string, olderThanMs: number) {
  const cutoff = Date.now() - olderThanMs
  const snap = await getDocs(pingsCol(tableId))
  await Promise.all(snap.docs.filter((d) => ((d.data() as ScenePing).at ?? 0) < cutoff).map((d) => deleteDoc(d.ref)))
}

/**
 * Efeito avulso no mapa (item da mochila: bomba de fumaça, selo explosivo):
 * quem usa grava, todo mundo com o mapa aberto vê embaixo da peça dele. O
 * jutsu não passa por aqui — o efeito dele sai do próprio lançamento.
 */
function efeitosNoMapaCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'efeitosNoMapa')
}

export interface EfeitoNoMapa {
  id: string
  efeito: string
  /** "character:<id>", "npc:<id>" ou "companion:<id>": embaixo de quem. */
  ref: string
  at: number
}

export async function tocarEfeitoNoMapa(tableId: string, e: { efeito: string; ref: string }) {
  const id = newId()
  await setDoc(doc(efeitosNoMapaCol(tableId), id), { id, efeito: e.efeito, ref: e.ref, at: Date.now() })
}

export function listenEfeitosNoMapa(tableId: string, cb: (lista: EfeitoNoMapa[], doCache: boolean) => void) {
  const q = query(efeitosNoMapaCol(tableId), orderBy('at', 'desc'), limit(5))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as EfeitoNoMapa), snap.metadata.fromCache), defaultOnError('efeitos no mapa'))
}

/** Faxina do mestre: efeito que já tocou não serve para mais nada. */
export async function limparEfeitosVelhos(tableId: string, olderThanMs: number) {
  const cutoff = Date.now() - olderThanMs
  const snap = await getDocs(efeitosNoMapaCol(tableId))
  await Promise.all(snap.docs.filter((d) => ((d.data() as EfeitoNoMapa).at ?? 0) < cutoff).map((d) => deleteDoc(d.ref)))
}

export function sceneLibraryCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'sceneLibrary')
}

export async function addSceneLibraryItem(tableId: string, item: Omit<SceneLibraryItem, 'id'>): Promise<SceneLibraryItem> {
  const id = newId()
  const full: SceneLibraryItem = { ...item, id }
  await setDoc(doc(sceneLibraryCol(tableId), id), stripUndefined(full))
  return full
}

/** Grava por cima de um item guardado: a cena mexida volta para o mesmo lugar. */
export async function updateSceneLibraryItem(tableId: string, itemId: string, patch: Partial<SceneLibraryItem>) {
  await updateDoc(doc(sceneLibraryCol(tableId), itemId), stripUndefined({ ...patch, updatedAt: Date.now() }))
}

/** As coleções que têm pasta. */
export type ColecaoComPasta = 'sceneLibrary' | 'npcs' | 'characters' | 'bestiary'

/** Põe um item numa pasta (caminho vazio = solto). */
export async function moverParaPasta(tableId: string, colecao: ColecaoComPasta, id: string, caminho: string | undefined) {
  const pasta = paraGravar(caminho)
  await updateDoc(doc(requireDb(), 'tables', tableId, colecao, id), { folder: pasta ?? deleteField() })
}

/**
 * Renomeia ou move uma pasta: troca o começo do caminho em todos os itens
 * dela, subpastas incluídas, numa escrita só.
 */
export async function moverPasta(
  tableId: string,
  colecao: ColecaoComPasta,
  itens: readonly { id: string; folder?: string }[],
  de: string,
  para: string,
) {
  const batch = writeBatch(requireDb())
  let n = 0
  for (const i of itens) {
    const novo = caminhoDepoisDeMover(i.folder, de, para)
    if (novo === null) continue
    batch.update(doc(requireDb(), 'tables', tableId, colecao, i.id), { folder: novo || deleteField() })
    n++
  }
  if (n > 0) await batch.commit()
}

export async function deleteSceneLibraryItem(tableId: string, itemId: string) {
  await deleteDoc(doc(sceneLibraryCol(tableId), itemId))
}

// ---------- Modo história ----------

/**
 * A história no ar mora ao lado da cena, num documento que todos leem — e não
 * na biblioteca, que é bastidor do mestre. Por isso os slides são COPIADOS
 * para cá ao apresentar: o jogador vê o que está sendo contado, nunca o resto
 * da biblioteca.
 */
export function storyShowDoc(tableId: string) {
  return doc(requireDb(), 'tables', tableId, 'scene', 'story')
}

export async function setStoryShow(tableId: string, show: StoryShow) {
  await setDoc(storyShowDoc(tableId), stripUndefined({ ...show, updatedAt: Date.now() }))
}

export async function updateStoryShow(tableId: string, patch: Partial<StoryShow>) {
  await setDoc(storyShowDoc(tableId), stripUndefined({ ...patch, updatedAt: Date.now() }), { merge: true })
}

export function listenStoryShow(tableId: string, cb: (show: StoryShow | null) => void) {
  return onSnapshot(
    storyShowDoc(tableId),
    (snap) => cb(snap.exists() ? (snap.data() as StoryShow) : null),
    defaultOnError('modo história'),
  )
}

// ---------- Imagem na tela ----------

/**
 * Uma imagem só, no ar enquanto o mestre quiser. Mora ao lado da cena (todos
 * leem, só o mestre escreve) e some de verdade ao fechar: nada vai para a
 * biblioteca nem fica guardado.
 */
export function telaoDoc(tableId: string) {
  return doc(requireDb(), 'tables', tableId, 'scene', 'telao')
}

export async function mostrarImagemNaTela(tableId: string, imagem: Omit<ImagemNaTela, 'updatedAt'>) {
  await setDoc(telaoDoc(tableId), stripUndefined({ ...imagem, updatedAt: Date.now() }))
}

export async function fecharImagemNaTela(tableId: string) {
  await deleteDoc(telaoDoc(tableId))
}

export function listenImagemNaTela(tableId: string, cb: (imagem: ImagemNaTela | null) => void) {
  return onSnapshot(
    telaoDoc(tableId),
    (snap) => cb(snap.exists() ? (snap.data() as ImagemNaTela) : null),
    defaultOnError('imagem na tela'),
  )
}

// ---------- Bingo Book ----------

export function bingoPerfisCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'bingoPerfis')
}

export function bingoCartasCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'bingoCartas')
}

export async function salvarPerfilBingo(tableId: string, perfil: PerfilBingo) {
  await setDoc(doc(bingoPerfisCol(tableId), perfil.id), stripUndefined({ ...perfil, atualizadoEm: Date.now() }))
}

export function listenPerfisBingo(tableId: string, cb: (perfis: PerfilBingo[]) => void) {
  return onSnapshot(bingoPerfisCol(tableId), (snap) => cb(snap.docs.map((d) => d.data() as PerfilBingo)), defaultOnError('perfis do Bingo Book'))
}

/** Mestre: todas as cartas da mesa. */
export function listenTodasAsCartas(tableId: string, cb: (cartas: CartaNoBingoBook[]) => void) {
  return onSnapshot(bingoCartasCol(tableId), (snap) => cb(snap.docs.map((d) => d.data() as CartaNoBingoBook)), defaultOnError('cartas do Bingo Book'))
}

/** Jogador: as cartas dos personagens dele (a regra do banco só deixa ler as próprias). */
export function listenMinhasCartas(tableId: string, uid: string, cb: (cartas: CartaNoBingoBook[]) => void) {
  return onSnapshot(
    query(bingoCartasCol(tableId), where('ownerUid', '==', uid)),
    (snap) => cb(snap.docs.map((d) => d.data() as CartaNoBingoBook)),
    defaultOnError('meu Bingo Book'),
  )
}

export async function tirarCarta(tableId: string, id: string) {
  await deleteDoc(doc(bingoCartasCol(tableId), id))
}

/** A ficha do alvo, pronta para a carta (lida na hora, no aparelho do mestre). */
async function fichaDoAlvoParaCarta(tableId: string, alvo: string): Promise<FichaParaCarta | undefined> {
  const k = lerChaveDoAlvo(alvo)
  if (!k) return undefined
  if (k.tipo === 'character') {
    const s = await getDoc(doc(charactersCol(tableId), k.id))
    return s.exists() ? fichaDoPersonagem(s.data() as Character) : undefined
  }
  if (k.tipo === 'npc') {
    const s = await getDoc(doc(npcsCol(tableId), k.id))
    return s.exists() ? fichaDoNpc({ ...(s.data() as NPC), id: k.id }) : undefined
  }
  const s = await getDoc(doc(bestiaryCol(tableId), k.id))
  return s.exists() ? fichaDaCriaturaDoBingo({ ...(s.data() as BestiaryEntry), id: k.id }) : undefined
}

/** Tira a foto do alvo agora (ficha + perfil + relações). */
export async function fotografarAlvo(tableId: string, alvo: string, completa: boolean): Promise<CartaBingo | undefined> {
  const ficha = await fichaDoAlvoParaCarta(tableId, alvo)
  if (!ficha) return undefined
  const ps = await getDoc(doc(bingoPerfisCol(tableId), alvo))
  const perfil = ps.exists() ? (ps.data() as PerfilBingo) : undefined
  const relacionados = new Map<string, { nome: string; retrato?: string }>()
  for (const r of perfil?.relacoes ?? []) {
    const f = await fichaDoAlvoParaCarta(tableId, r.alvo).catch(() => undefined)
    if (f) relacionados.set(r.alvo, { nome: f.nome, retrato: f.retrato })
  }
  return montarCarta(ficha, perfil, completa, (a) => relacionados.get(a))
}

/**
 * Entrega (ou atualiza) a carta de `alvo` no Bingo Book de um personagem.
 * Uma carta por alvo e por dono: entregar de novo tira uma foto nova. A carta
 * completa nunca volta a ser parcial por uma entrega simples depois.
 */
export async function entregarCarta(
  tableId: string,
  p: { alvo: string; characterId: string; ownerUid: string; completa: boolean; origem: CartaNoBingoBook['origem'] },
): Promise<CartaNoBingoBook | undefined> {
  const id = idDaCarta(p.characterId, p.alvo)
  const ref = doc(bingoCartasCol(tableId), id)
  const antes = await getDoc(ref)
  const anterior = antes.exists() ? (antes.data() as CartaNoBingoBook) : undefined
  const completa = p.completa || Boolean(anterior?.completa)
  const carta = await fotografarAlvo(tableId, p.alvo, completa)
  if (!carta) return undefined
  const agora = Date.now()
  const nova: CartaNoBingoBook = {
    id,
    tableId,
    characterId: p.characterId,
    ownerUid: p.ownerUid,
    alvo: p.alvo,
    carta,
    completa,
    origem: anterior?.origem ?? p.origem,
    entregueEm: anterior?.entregueEm ?? agora,
    atualizadaEm: agora,
  }
  await setDoc(ref, stripUndefined(nova))
  return nova
}

/** Tira foto nova de todas as cartas que alguém tem deste alvo. */
export async function atualizarCartasDoAlvo(tableId: string, alvo: string): Promise<number> {
  const snap = await getDocs(query(bingoCartasCol(tableId), where('alvo', '==', alvo)))
  let n = 0
  for (const d of snap.docs) {
    const c = d.data() as CartaNoBingoBook
    const carta = await fotografarAlvo(tableId, alvo, c.completa)
    if (!carta) continue
    await setDoc(d.ref, stripUndefined({ ...c, carta, atualizadaEm: Date.now() }))
    n++
  }
  return n
}

export function listenSceneLibrary(tableId: string, cb: (items: SceneLibraryItem[]) => void) {
  return onSnapshot(
    query(sceneLibraryCol(tableId), orderBy('createdAt', 'asc')),
    (snap) => cb(snap.docs.map((d) => d.data() as SceneLibraryItem)),
    defaultOnError('biblioteca de cenas'),
  )
}

// ---------- Missões ----------

export function missionsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'missions')
}

export async function createMission(tableId: string, mission: Omit<Mission, 'id'>): Promise<Mission> {
  const id = newId()
  const full: Mission = { ...mission, id }
  await setDoc(doc(missionsCol(tableId), id), stripUndefined(full))
  return full
}

export async function updateMission(tableId: string, missionId: string, patch: Partial<Mission>) {
  await updateDoc(doc(missionsCol(tableId), missionId), stripUndefined(patch))
}

export async function deleteMission(tableId: string, missionId: string) {
  await deleteDoc(doc(missionsCol(tableId), missionId))
}

export function listenMissions(tableId: string, cb: (missions: Mission[]) => void) {
  return onSnapshot(
    query(missionsCol(tableId), orderBy('createdAt', 'asc')),
    (snap) => cb(snap.docs.map((d) => d.data() as Mission)),
    defaultOnError('missões'),
  )
}

// ---------- Log de mesa ----------

export function logCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'log')
}

export async function addLogEntry(tableId: string, entry: Omit<LogEntry, 'id' | 'tableId' | 'ts'>) {
  const id = newId()
  const full: LogEntry = { ...entry, id, tableId, ts: Date.now() }
  await setDoc(doc(logCol(tableId), id), stripUndefined(full))
}

/* ---------------------------------------------------------------------------
 * Rolagens secretas do mestre
 *
 * Coleção à parte, e não uma marca no registro da mesa: o log é legível por
 * todo mundo que está na mesa, então "secreto" ali seria secreto só na tela.
 * As regras do Firestore fecham esta coleção para quem não é o mestre.
 * ------------------------------------------------------------------------- */

export function gmRollsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'gmRolls')
}

export async function addGMRoll(tableId: string, roll: Omit<GMRoll, 'id' | 'tableId' | 'ts'>): Promise<GMRoll> {
  const id = newId()
  const entry: GMRoll = { ...roll, id, tableId, ts: Date.now() }
  await setDoc(doc(gmRollsCol(tableId), id), stripUndefined(entry))
  return entry
}

export function listenGMRolls(tableId: string, cb: (rolls: GMRoll[]) => void, max = 30) {
  const q = query(gmRollsCol(tableId), orderBy('ts', 'desc'), limit(max))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as GMRoll)), defaultOnError('rolagens do mestre'))
}

/* ---------------------------------------------------------------------------
 * Bestiário da mesa: as criaturas que o mestre inventou. Bastidor dele — as do
 * manual não vêm daqui, vivem no código (src/data/summons.ts).
 * ------------------------------------------------------------------------- */

export function bestiaryCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'bestiary')
}

export async function saveBestiaryEntry(tableId: string, entry: BestiaryEntry) {
  await setDoc(doc(bestiaryCol(tableId), entry.id), stripUndefined(entry))
}

export async function deleteBestiaryEntry(tableId: string, id: string) {
  await deleteDoc(doc(bestiaryCol(tableId), id))
}

export function listenBestiary(tableId: string, cb: (entries: BestiaryEntry[]) => void) {
  const q = query(bestiaryCol(tableId), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as BestiaryEntry)), defaultOnError('bestiário'))
}

/* ---------------------------------------------------------------------------
 * Clãs da casa: os que o mestre inventou para a campanha dele. Valem como os
 * do manual em tudo — escolha na criação, bônus, jutsus exclusivos e
 * afinidade elemental. Lidos por todos (o jogador precisa vê-los para
 * escolher), escritos só pelo mestre.
 * ------------------------------------------------------------------------- */

export function clansCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'clans')
}

export async function saveCustomClan(tableId: string, clan: Clan) {
  await setDoc(doc(clansCol(tableId), clan.id), stripUndefined(clan))
}

export async function deleteCustomClan(tableId: string, id: string) {
  await deleteDoc(doc(clansCol(tableId), id))
}

export function listenCustomClans(tableId: string, cb: (clans: Clan[]) => void) {
  return onSnapshot(clansCol(tableId), (snap) => cb(snap.docs.map((d) => d.data() as Clan)), defaultOnError('clãs da mesa'))
}

/* ---------------------------------------------------------------------------
 * Jutsus da casa: os que o mestre escreveu.
 *
 * Mesmo arranjo dos clãs da casa — todos leem (o jogador precisa ver o que
 * pode aprender e lançar), só o mestre escreve. O id do documento é o NOME
 * normalizado, e não um id sorteado: é o nome que liga um jutsu à ficha de
 * quem o conhece, então dois jutsus da casa não podem ter o mesmo nome, e
 * salvar de novo com o mesmo nome corrige em vez de duplicar.
 * ------------------------------------------------------------------------- */

export function customJutsusCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'customJutsus')
}

export async function saveCustomJutsu(tableId: string, jutsu: JutsuCatalogEntry, idAntigo?: string) {
  const id = jutsuDocId(jutsu.name)
  // Renomear é mudar o id do documento: grava no novo e apaga o antigo, para
  // não ficarem dois jutsus onde a mesa enxerga um.
  await setDoc(doc(customJutsusCol(tableId), id), stripUndefined(jutsu))
  if (idAntigo && idAntigo !== id) await deleteDoc(doc(customJutsusCol(tableId), idAntigo))
}

export async function deleteCustomJutsu(tableId: string, id: string) {
  await deleteDoc(doc(customJutsusCol(tableId), id))
}

// ---------- Tribos da mesa e invocações com nome ----------

export function tribosCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'tribos')
}

export function listenTribos(tableId: string, cb: (tribos: TriboDaCasa[]) => void) {
  return onSnapshot(tribosCol(tableId), (snap) => cb(snap.docs.map((d) => d.data() as TriboDaCasa)), defaultOnError('tribos da mesa'))
}

export async function salvarTribo(tableId: string, tribo: TriboDaCasa) {
  await setDoc(doc(tribosCol(tableId), tribo.id), stripUndefined(tribo))
}

export async function apagarTribo(tableId: string, id: string) {
  await deleteDoc(doc(tribosCol(tableId), id))
}

export async function lerCriaturaDoBestiario(tableId: string, id: string): Promise<BestiaryEntry | undefined> {
  const s = await getDoc(doc(bestiaryCol(tableId), id))
  return s.exists() ? ({ ...(s.data() as BestiaryEntry), id }) : undefined
}

/** A invocação como a ficha do invocador a guarda. */
export function invocacaoDaFicha(e: Pick<BestiaryEntry, 'id' | 'name' | 'summonRank' | 'sourceId' | 'size'>): InvocacaoNomeada {
  const rank = e.summonRank ?? e.name.match(/Rank\s+([DCBAS])\b/)?.[1] ?? 'D'
  return { id: e.id, nome: e.name.replace(/\s*\(Rank [^)]*\)\s*$/, ''), rank, tribeId: e.sourceId, size: e.size }
}

/**
 * Liga (ou desliga) uma invocação com nome a um personagem. Três lugares
 * mudam juntos: a ficha da criatura (invocadorId), a lista de invocações de
 * quem deixou de ser o invocador e a de quem passou a ser — com o contrato
 * da tribo, que vem junto com a invocação.
 */
export async function ligarInvocacao(tableId: string, entrada: BestiaryEntry, novoInvocadorId: string | undefined) {
  const antigo = entrada.invocadorId
  await updateDoc(doc(bestiaryCol(tableId), entrada.id), { invocadorId: novoInvocadorId ?? deleteField() })
  if (antigo && antigo !== novoInvocadorId) {
    const s = await getDoc(doc(charactersCol(tableId), antigo))
    if (s.exists()) {
      const c = s.data() as Character
      await updateCharacterDirect(tableId, antigo, { invocacoes: (c.invocacoes ?? []).filter((i) => i.id !== entrada.id) })
    }
  }
  if (novoInvocadorId) {
    const s = await getDoc(doc(charactersCol(tableId), novoInvocadorId))
    if (s.exists()) {
      const c = s.data() as Character
      const invocacoes = [...(c.invocacoes ?? []).filter((i) => i.id !== entrada.id), invocacaoDaFicha(entrada)]
      const contratos = entrada.sourceId && !(c.contratos ?? []).includes(entrada.sourceId) ? [...(c.contratos ?? []), entrada.sourceId] : c.contratos
      await updateCharacterDirect(tableId, novoInvocadorId, { invocacoes, contratos })
    }
  }
}

export function listenCustomJutsus(tableId: string, cb: (js: JutsuCatalogEntry[]) => void) {
  return onSnapshot(
    customJutsusCol(tableId),
    (snap) => cb(snap.docs.map((d) => d.data() as JutsuCatalogEntry)),
    defaultOnError('jutsus da casa'),
  )
}

/* ---------------------------------------------------------------------------
 * Loja da mesa: itens forjados pelo mestre. Todos leem (o grupo precisa ver a
 * vitrine), só o mestre escreve — preço e estoque não são do freguês.
 * ------------------------------------------------------------------------- */

export function shopCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'shop')
}

export async function saveShopItem(tableId: string, item: ShopItem) {
  await setDoc(doc(shopCol(tableId), item.id), stripUndefined(item))
}

export async function deleteShopItem(tableId: string, id: string) {
  await deleteDoc(doc(shopCol(tableId), id))
}

export function listenShop(tableId: string, cb: (items: ShopItem[]) => void) {
  const q = query(shopCol(tableId), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as ShopItem)), defaultOnError('loja da mesa'))
}

/* ---------------------------------------------------------------------------
 * Doação de chakra: regra da casa, restrita ao Ninja Médico.
 *
 * Fila própria porque a transferência mexe em duas fichas, e um jogador não
 * escreve na ficha alheia. O médico pede; o mestre libera, e aí as duas
 * pontas mudam numa escrita só — ninguém fica sem o chakra que o outro não
 * recebeu.
 * ------------------------------------------------------------------------- */

export function chakraGiftsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'chakraGifts')
}

export async function createChakraGift(
  tableId: string,
  gift: Omit<ChakraGift, 'id' | 'tableId' | 'status' | 'createdAt'>,
): Promise<ChakraGift> {
  const id = newId()
  const full: ChakraGift = { ...gift, id, tableId, status: 'pending', createdAt: Date.now() }
  await setDoc(doc(chakraGiftsCol(tableId), id), stripUndefined(full))
  return full
}

export function listenPendingChakraGifts(tableId: string, cb: (gifts: ChakraGift[]) => void) {
  const q = query(chakraGiftsCol(tableId), where('status', '==', 'pending'), orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as ChakraGift)), defaultOnError('doações de chakra'))
}

export function listenMyChakraGifts(tableId: string, characterId: string, cb: (gifts: ChakraGift[]) => void) {
  const q = query(chakraGiftsCol(tableId), where('fromCharacterId', '==', characterId), orderBy('createdAt', 'desc'), limit(5))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as ChakraGift)), defaultOnError('minhas doações'))
}

/**
 * Libera a doação: tira do doador e põe no recebedor numa escrita só.
 *
 * O batch importa — sem ele, uma falha no meio deixaria o médico sem o
 * chakra que o aliado nunca recebeu.
 */
export async function approveChakraGift(tableId: string, gift: ChakraGift, doador: Character, recebedor: Character, gmName: string) {
  const database = requireDb()
  // Três limites ao mesmo tempo: o pedido, o que o doador tem, e o que cabe
  // no outro. Sem o terceiro, doar para quem está com o chakra cheio
  // queimaria o do médico sem ninguém ganhar nada.
  const cabe = Math.max(0, recebedor.chakra.max - recebedor.chakra.current)
  const saiu = Math.min(gift.amount, doador.chakra.current, cabe)
  const batch = writeBatch(database)
  batch.update(doc(charactersCol(tableId), doador.id), {
    chakra: { ...doador.chakra, current: doador.chakra.current - saiu },
    updatedAt: Date.now(),
  })
  batch.update(doc(charactersCol(tableId), recebedor.id), {
    chakra: { ...recebedor.chakra, current: recebedor.chakra.current + saiu },
    updatedAt: Date.now(),
  })
  batch.update(doc(chakraGiftsCol(tableId), gift.id), { status: 'approved', resolvedBy: gmName })
  await batch.commit()
  return saiu
}

export async function denyChakraGift(tableId: string, giftId: string, gmName: string, reason: string) {
  await updateDoc(doc(chakraGiftsCol(tableId), giftId), stripUndefined({ status: 'denied', resolvedBy: gmName, deniedReason: reason }))
}

/* ---------------------------------------------------------------------------
 * Lançamento de jutsu: o conjurador manda a intenção, o mestre libera.
 * ------------------------------------------------------------------------- */

export function jutsuCastsCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'jutsuCasts')
}

export async function createJutsuCast(
  tableId: string,
  cast: Omit<JutsuCast, 'id' | 'tableId' | 'status' | 'createdAt'>,
): Promise<JutsuCast> {
  const id = newId()
  const full: JutsuCast = { ...cast, id, tableId, status: 'pending', createdAt: Date.now() }
  await setDoc(doc(jutsuCastsCol(tableId), id), stripUndefined(full))
  return full
}

export function listenPendingJutsuCasts(tableId: string, cb: (casts: JutsuCast[]) => void) {
  const q = query(jutsuCastsCol(tableId), where('status', '==', 'pending'), orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as JutsuCast)), defaultOnError('jutsus lançados'))
}

/** Os últimos jutsus que saíram (para o efeito na tela de jogo de todo mundo). */
export function listenJutsusQueSairam(tableId: string, cb: (casts: JutsuCast[], doCache: boolean) => void) {
  const q = query(jutsuCastsCol(tableId), orderBy('resolvedAt', 'desc'), limit(8))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as JutsuCast), snap.metadata.fromCache), defaultOnError('efeitos dos jutsus'))
}

export function listenMyJutsuCasts(tableId: string, casterId: string, cb: (casts: JutsuCast[]) => void) {
  const q = query(jutsuCastsCol(tableId), where('casterId', '==', casterId), orderBy('createdAt', 'desc'), limit(5))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as JutsuCast)), defaultOnError('meus jutsus'))
}

/**
 * Aplica o resultado de um lançamento: desconta o chakra do conjurador, tira
 * os PV do alvo e marca o pedido como resolvido — tudo numa escrita só, para
 * não sobrar meio golpe se algo falhar no meio.
 */
/** De onde sai o chakra do lançamento, e de quem é a arma que se gasta. */
export interface CastChakraSource {
  kind: 'character' | 'companion' | 'npc'
  id: string
  chakra: { current: number; max: number }
  /** Só faz sentido para ficha de personagem: armas ficam nela. */
  weapons?: Weapon[]
}

/** Quem leva o golpe, e o que acontece quando o PV chega a zero. */
export interface CastHit {
  kind: 'character' | 'npc' | 'companion'
  id: string
  hpAfter: number
  /** PV temporários depois do golpe (só ficha de personagem os tem). */
  tempAfter?: number
  hp: { current: number; max: number; temp?: number }
  /** Ficha temporária: clone e invocação somem a 0 PV; marionete quebra. */
  companionKind?: CompanionKind
  /**
   * A lista de condições que o alvo fica tendo depois do golpe — já mesclada
   * por quem resolveu, porque só lá se sabe o que o alvo já carregava. Ausente
   * = o golpe não mexe nas condições dele.
   */
  conditions?: ActiveCondition[]
}

/**
 * Fecha o lançamento em uma escrita só: desconta o chakra de quem pagou,
 * aplica o dano em quem levou e marca o pedido como resolvido.
 *
 * Três casos que a conta precisa saber distinguir:
 *  - quem PAGA o chakra nem sempre é quem age: a marionete não tem chakra,
 *    então o custo sai da ficha do dono;
 *  - ficha temporária que chega a 0 PV some da mesa, porque clone desfeito é
 *    clone desfeito — não fica uma ficha morta ocupando a lista;
 *  - marionete a 0 PV não some: fica QUEBRADA, esperando o conserto do
 *    mestre, porque o item continua na mochila do dono.
 */
export async function applyJutsuCast(
  tableId: string,
  cast: JutsuCast,
  chakraFrom: CastChakraSource,
  targets: CastHit[],
  resultSummary: string,
) {
  const database = requireDb()
  const batch = writeBatch(database)

  const patchConjurador: Record<string, unknown> = {
    chakra: { ...chakraFrom.chakra, current: Math.max(0, chakraFrom.chakra.current - cast.chakraCost) },
  }
  // Arma de arremesso sai da mão: a unidade é descontada na mesma escrita do
  // chakra, para não existir estado em que o ataque saiu mas a shuriken não.
  if (cast.consumesWeapon && cast.weaponId && chakraFrom.weapons) {
    patchConjurador.weapons = spendWeapon(chakraFrom.weapons, cast.weaponId)
  }
  if (chakraFrom.kind === 'character') {
    patchConjurador.updatedAt = Date.now()
    batch.update(doc(charactersCol(tableId), chakraFrom.id), patchConjurador)
  } else if (chakraFrom.kind === 'npc') {
    batch.update(doc(npcsCol(tableId), chakraFrom.id), patchConjurador)
  } else {
    batch.update(doc(companionsCol(tableId), chakraFrom.id), patchConjurador)
  }

  for (const target of targets) {
    if (target.kind === 'companion') {
      const ref = doc(companionsCol(tableId), target.id)
      if (target.hpAfter === 0 && target.companionKind !== 'puppet') {
        // Clone desfeito some inteiro: nem adianta guardar condição nele.
        batch.delete(ref)
      } else if (target.hpAfter === 0) {
        batch.update(ref, stripUndefined({ hp: { ...target.hp, current: 0 }, status: 'broken', conditions: target.conditions }))
      } else {
        batch.update(ref, stripUndefined({ hp: { ...target.hp, current: target.hpAfter }, conditions: target.conditions }))
      }
    } else {
      const ref = target.kind === 'character' ? doc(charactersCol(tableId), target.id) : doc(npcsCol(tableId), target.id)
      const hp = { ...target.hp, current: target.hpAfter, ...(target.tempAfter !== undefined ? { temp: target.tempAfter } : {}) }
      const patch: Record<string, unknown> = { hp, conditions: target.conditions }
      if (target.kind === 'character') {
        patch.updatedAt = Date.now()
        if (target.hpAfter === 0) patch.isAlive = false
      }
      batch.update(ref, stripUndefined(patch))
    }
  }

  // `resolvedAt`: a tela de jogo toca o efeito do jutsu quando ele sai de fato.
  batch.update(doc(jutsuCastsCol(tableId), cast.id), { status: 'resolved', resultSummary, resolvedAt: Date.now() })
  await batch.commit()
}

/**
 * Dano em ficha temporária fora do lançamento (a lista de combate, o − da
 * ficha). Mesma regra do zero: clone e invocação somem, marionete quebra.
 */
export async function applyCompanionHp(tableId: string, companion: Companion, hpAfter: number) {
  const novo = Math.max(0, Math.min(companion.hp.max, hpAfter))
  if (novo > 0) {
    await updateCompanion(tableId, companion.id, { hp: { ...companion.hp, current: novo } })
    return
  }
  if (companion.kind === 'puppet') {
    await updateCompanion(tableId, companion.id, { hp: { ...companion.hp, current: 0 }, status: 'broken' })
    return
  }
  await deleteCompanion(tableId, companion.id)
}

export async function denyJutsuCast(tableId: string, castId: string, gmName: string, reason: string) {
  await updateDoc(doc(jutsuCastsCol(tableId), castId), stripUndefined({ status: 'denied', resolvedBy: gmName, deniedReason: reason }))
}

/* ---------------------------------------------------------------------------
 * Mesa de som: a trilha que o mestre guardou. Todos leem (o player de cada um
 * precisa saber o que tocar), só o mestre escreve.
 * ------------------------------------------------------------------------- */

export function soundCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'sound')
}

export async function saveSoundTrack(tableId: string, track: AudioTrack) {
  await setDoc(doc(soundCol(tableId), track.id), stripUndefined(track))
}

export async function deleteSoundTrack(tableId: string, id: string) {
  await deleteDoc(doc(soundCol(tableId), id))
}

/**
 * A biblioteca de faixas. Cada documento passa por `lerFaixa`, que aceita o
 * formato de antes deste sistema (categoria em português, só YouTube) e o
 * converte em memória — a biblioteca que a mesa já montou continua valendo sem
 * migração nenhuma no banco.
 */
export function listenSoundTracks(tableId: string, cb: (tracks: AudioTrack[]) => void) {
  const q = query(soundCol(tableId), orderBy('createdAt', 'asc'))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => lerFaixa(d.data())).filter((t): t is AudioTrack => t !== null)),
    defaultOnError('mesa de som'),
  )
}

/**
 * Muda só o som da cena, sem regravar o resto dela. Com `merge`, e não
 * `updateDoc`: a mesa pode escolher música antes de montar o primeiro mapa, e
 * aí o documento da cena ainda nem existe.
 */
/**
 * O som da cena mora num documento PRÓPRIO, ao lado da cena, e não dentro
 * dela. A cena é regravada inteira a cada arraste de peça e pincelada de
 * névoa; se o som vivesse lá, um salvamento atrasado do mapa desfaria a troca
 * de música que o mestre acabou de fazer (e vice-versa).
 */
export function sceneAudioDoc(tableId: string) {
  return doc(requireDb(), 'tables', tableId, 'scene', 'audio')
}

/** Muda só os campos passados; os outros ficam. `null` limpa a escolha. */
export async function updateSceneAudio(tableId: string, patch: { [K in keyof SceneAudio]?: SceneAudio[K] | null }) {
  const limpo: Record<string, unknown> = { updatedAt: Date.now() }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue
    limpo[k] = v === null ? deleteField() : v
  }
  await setDoc(sceneAudioDoc(tableId), limpo, { merge: true })
}

export function listenSceneAudio(tableId: string, cb: (audio: SceneAudio | null) => void) {
  return onSnapshot(
    sceneAudioDoc(tableId),
    (snap) => cb(snap.exists() ? (snap.data() as SceneAudio) : null),
    defaultOnError('som da cena'),
  )
}

/**
 * Tipos de registro que o jogador pode ler: só os que levam dados rolados.
 * Compra na loja, pedido, aprovação, presente, aviso do mestre... ficam só
 * com o mestre — a regra do banco nem entrega ao jogador (firestore.rules).
 */
export const REGISTROS_DE_DADOS: LogEntry['kind'][] = ['roll', 'combat']

/** É uma rolagem de dados (o que o jogador vê no registro)? */
export function ehRegistroDeDados(e: Pick<LogEntry, 'kind' | 'dice'>): boolean {
  return REGISTROS_DE_DADOS.includes(e.kind) && (e.dice?.length ?? 0) > 0
}

/**
 * O registro da mesa. `soDados`: só as rolagens — é o que o jogador pode
 * ler; sem isso (só o mestre), vem tudo.
 */
export function listenLog(tableId: string, cb: (entries: LogEntry[]) => void, max = 150, soDados = false) {
  const q = soDados
    ? query(logCol(tableId), where('kind', 'in', REGISTROS_DE_DADOS), orderBy('ts', 'desc'), limit(max))
    : query(logCol(tableId), orderBy('ts', 'desc'), limit(max))
  return onSnapshot(
    q,
    (snap) => {
      const todos = snap.docs.map((d) => d.data() as LogEntry)
      cb(soDados ? todos.filter(ehRegistroDeDados) : todos)
    },
    defaultOnError('registro da mesa'),
  )
}

// ---------- Call de voz ----------
//
// Presença em `voz/{uid}` (cada um escreve a sua) e sinais de conexão em
// `vozSinais` (oferta e resposta WebRTC, cada uma endereçada a uma pessoa e a
// uma sessão dela). O áudio em si nunca passa pelo banco.

export function vozCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'voz')
}

export async function entrarNaVoz(tableId: string, p: ParticipanteDeVoz) {
  await setDoc(doc(vozCol(tableId), p.uid), stripUndefined(p))
}

export async function atualizarMinhaVoz(tableId: string, uid: string, patch: Partial<ParticipanteDeVoz>) {
  await updateDoc(doc(vozCol(tableId), uid), stripUndefined(patch))
}

export async function sairDaVoz(tableId: string, uid: string) {
  await deleteDoc(doc(vozCol(tableId), uid))
}

export function listenVoz(tableId: string, cb: (l: ParticipanteDeVoz[]) => void) {
  return onSnapshot(vozCol(tableId), (snap) => cb(snap.docs.map((d) => d.data() as ParticipanteDeVoz)), defaultOnError('call de voz'))
}

/** Uma oferta ou resposta de conexão, de uma sessão para outra. */
export interface SinalDeVoz {
  id: string
  de: string
  para: string
  sessaoDe: string
  sessaoPara: string
  tipo: 'oferta' | 'resposta'
  sdp: string
  criadoEm: number
}

export async function enviarSinal(tableId: string, s: Omit<SinalDeVoz, 'id'>) {
  const id = newId()
  await setDoc(doc(requireDb(), 'tables', tableId, 'vozSinais', id), { ...s, id })
}

/** Os sinais endereçados a mim. A regra do banco só deixa ler o que é meu. */
export function listenMeusSinais(tableId: string, uid: string, cb: (l: SinalDeVoz[]) => void) {
  const q = query(collection(requireDb(), 'tables', tableId, 'vozSinais'), where('para', '==', uid))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as SinalDeVoz)), defaultOnError('sinais da call'))
}

export async function apagarSinal(tableId: string, id: string) {
  await deleteDoc(doc(requireDb(), 'tables', tableId, 'vozSinais', id)).catch(() => undefined)
}

/** A minha ficha ao vivo: o nome na call acompanha (ficha devolvida, renomeada). */
export function listenMinhaFicha(tableId: string, uid: string, cb: (c: Character | null) => void) {
  const q = query(charactersCol(tableId), where('ownerUid', '==', uid), limit(5))
  return onSnapshot(
    q,
    (snap) => {
      const fichas = snap.docs.map((d) => d.data() as Character)
      // Personagem de jogador primeiro; ficha de NPC (do mestre) não conta.
      cb(fichas.find((c) => !c.isNPC) ?? null)
    },
    defaultOnError('ficha da call'),
  )
}

// Controles do mestre. `vozMestre/estado` todos leem (quem está silenciado);
// `vozPrivado` e `vozPedidos` só o mestre e o próprio jogador leem — a
// conversa a sós é secreta.

export interface EstadoDoMestreNaVoz {
  silenciados?: string[]
  /** Ambiente da cena: vale para a voz de todos na call. */
  ambiente?: AmbienteDeVoz | null
}

export async function definirAmbienteDeVoz(tableId: string, ambiente: AmbienteDeVoz | null) {
  await setDoc(doc(requireDb(), 'tables', tableId, 'vozMestre', 'estado'), { ambiente: ambiente ?? deleteField() }, { merge: true })
}

export function listenEstadoDoMestreNaVoz(tableId: string, cb: (e: EstadoDoMestreNaVoz) => void) {
  return onSnapshot(
    doc(requireDb(), 'tables', tableId, 'vozMestre', 'estado'),
    (snap) => cb(snap.exists() ? (snap.data() as EstadoDoMestreNaVoz) : {}),
    defaultOnError('controles da call'),
  )
}

export async function silenciarNaVoz(tableId: string, uid: string, silenciar: boolean) {
  await setDoc(
    doc(requireDb(), 'tables', tableId, 'vozMestre', 'estado'),
    { silenciados: silenciar ? arrayUnion(uid) : arrayRemove(uid) },
    { merge: true },
  )
}

/** O mestre abre uma conversa a sós (fechando a que houver). */
export async function abrirConversaASos(tableId: string, uid: string, abertas: readonly ConversaASos[]) {
  const batch = writeBatch(requireDb())
  for (const c of abertas) if (c.uid !== uid) batch.delete(doc(requireDb(), 'tables', tableId, 'vozPrivado', c.uid))
  batch.set(doc(requireDb(), 'tables', tableId, 'vozPrivado', uid), { uid, desde: Date.now() })
  batch.delete(doc(requireDb(), 'tables', tableId, 'vozPedidos', uid))
  await batch.commit()
}

export async function fecharConversaASos(tableId: string, uid: string) {
  await deleteDoc(doc(requireDb(), 'tables', tableId, 'vozPrivado', uid))
}

/** Mestre: todas as conversas a sós. */
export function listenConversasASos(tableId: string, cb: (l: ConversaASos[]) => void) {
  return onSnapshot(
    collection(requireDb(), 'tables', tableId, 'vozPrivado'),
    (snap) => cb(snap.docs.map((d) => d.data() as ConversaASos)),
    defaultOnError('conversa a sós'),
  )
}

/** Jogador: só a própria (é tudo o que a regra deixa ler). */
export function listenMinhaConversaASos(tableId: string, uid: string, cb: (l: ConversaASos[]) => void) {
  return onSnapshot(
    doc(requireDb(), 'tables', tableId, 'vozPrivado', uid),
    (snap) => cb(snap.exists() ? [snap.data() as ConversaASos] : []),
    defaultOnError('conversa a sós'),
  )
}

export interface PedidoDeConversa {
  uid: string
  nome: string
  em: number
}

export async function pedirConversaASos(tableId: string, p: PedidoDeConversa) {
  await setDoc(doc(requireDb(), 'tables', tableId, 'vozPedidos', p.uid), p)
}

export async function cancelarPedidoDeConversa(tableId: string, uid: string) {
  await deleteDoc(doc(requireDb(), 'tables', tableId, 'vozPedidos', uid))
}

export function listenPedidosDeConversa(tableId: string, cb: (l: PedidoDeConversa[]) => void) {
  return onSnapshot(
    collection(requireDb(), 'tables', tableId, 'vozPedidos'),
    (snap) => cb(snap.docs.map((d) => d.data() as PedidoDeConversa)),
    defaultOnError('pedidos de conversa'),
  )
}

export function listenMeuPedidoDeConversa(tableId: string, uid: string, cb: (p: PedidoDeConversa | null) => void) {
  return onSnapshot(
    doc(requireDb(), 'tables', tableId, 'vozPedidos', uid),
    (snap) => cb(snap.exists() ? (snap.data() as PedidoDeConversa) : null),
    defaultOnError('pedido de conversa'),
  )
}

// ---------- Chat da mesa ----------
// Secundário de propósito: a mesa joga olhando o mapa, e o chat é só um
// recado rápido. Todos leem; cada um escreve as próprias mensagens.

export interface MensagemDoChat {
  id: string
  uid: string
  nome: string
  texto: string
  em: number
}

/** Tamanho máximo de uma mensagem — é recado, não carta. */
export const TAMANHO_DA_MENSAGEM = 500

export async function enviarMensagem(tableId: string, m: Omit<MensagemDoChat, 'id'>) {
  const id = newId()
  await setDoc(doc(requireDb(), 'tables', tableId, 'chat', id), { ...m, id, texto: m.texto.slice(0, TAMANHO_DA_MENSAGEM) })
}

export async function apagarMensagem(tableId: string, id: string) {
  await deleteDoc(doc(requireDb(), 'tables', tableId, 'chat', id))
}

/** As últimas mensagens, da mais antiga para a mais nova. */
export function listenChat(tableId: string, cb: (l: MensagemDoChat[]) => void, max = 80) {
  const q = query(collection(requireDb(), 'tables', tableId, 'chat'), orderBy('em', 'desc'), limit(max))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as MensagemDoChat).reverse()), defaultOnError('chat'))
}

/* ---------------------------------------------------------------------------
 * "O mestre manda rolar": busca e sabe-ou-não-sabe (ver lib/chamadas).
 *
 * Duas coleções: `chamadas`, que o dono lê, e `chamadasMestre`, só do mestre,
 * com o que estragaria a surpresa. O jogador só aperta "Rolar" e escolhe com
 * quem fica cada item; quem rola e mexe nas fichas é o aparelho do mestre.
 * ------------------------------------------------------------------------- */

function chamadasCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'chamadas')
}
function segredosCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'chamadasMestre')
}

export async function criarChamada(
  tableId: string,
  chamada: Omit<Chamada, 'id' | 'tableId' | 'status' | 'criadaEm'>,
  segredos: Omit<SegredosDaChamada, 'id'>,
): Promise<string> {
  const id = newId()
  const batch = writeBatch(requireDb())
  batch.set(doc(chamadasCol(tableId), id), stripUndefined({ ...chamada, id, tableId, status: 'aguardando', criadaEm: Date.now() }))
  batch.set(doc(segredosCol(tableId), id), stripUndefined({ ...segredos, id }))
  await batch.commit()
  return id
}

export async function apagarChamada(tableId: string, id: string) {
  const batch = writeBatch(requireDb())
  batch.delete(doc(chamadasCol(tableId), id))
  batch.delete(doc(segredosCol(tableId), id))
  await batch.commit()
}

export async function cancelarChamada(tableId: string, id: string) {
  await updateDoc(doc(chamadasCol(tableId), id), { status: 'cancelada' })
}

/** Tudo da mesa, para o mestre acompanhar. */
export function listenChamadas(tableId: string, cb: (lista: Chamada[]) => void) {
  const q = query(chamadasCol(tableId), orderBy('criadaEm', 'desc'), limit(60))
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as Chamada)), defaultOnError('testes pedidos pelo mestre'))
}

/** As do jogador. Sem ordenação no servidor (dispensa índice composto). */
export function listenMinhasChamadas(tableId: string, uid: string, cb: (lista: Chamada[]) => void) {
  const q = query(chamadasCol(tableId), where('ownerUid', '==', uid))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as Chamada).sort((a, b) => b.criadaEm - a.criadaEm)),
    defaultOnError('testes que o mestre pediu'),
  )
}

export function listenSegredosDasChamadas(tableId: string, cb: (lista: SegredosDaChamada[]) => void) {
  return onSnapshot(segredosCol(tableId), (snap) => cb(snap.docs.map((d) => d.data() as SegredosDaChamada)), defaultOnError('segredos dos testes'))
}

/** O jogador apertou "Rolar". */
export async function pedirParaRolar(tableId: string, id: string) {
  await updateDoc(doc(chamadasCol(tableId), id), { status: 'rolando', pedidaEm: Date.now() })
}

/** O jogador disse com quem fica cada item achado. */
export async function escolherDestinos(tableId: string, id: string, destinos: Record<string, string>) {
  await updateDoc(doc(chamadasCol(tableId), id), { status: 'distribuindo', destinos })
}

/**
 * O aparelho do mestre resolve uma rolagem pedida. Transação: se o mestre
 * estiver com duas abas abertas, só uma rola. Devolve null se outra já
 * resolveu (ou se a chamada foi cancelada no meio).
 */
export async function resolverChamada(
  tableId: string,
  id: string,
  calcular: (chamada: Chamada, segredos: SegredosDaChamada) => ResultadoDaBusca | ResultadoDoSaber,
  statusDepois: (resultado: ResultadoDaBusca | ResultadoDoSaber) => Chamada['status'],
): Promise<{ chamada: Chamada; resultado: ResultadoDaBusca | ResultadoDoSaber } | null> {
  const database = requireDb()
  return runTransaction(database, async (tx) => {
    const ref = doc(chamadasCol(tableId), id)
    const snap = await tx.get(ref)
    if (!snap.exists()) return null
    const chamada = snap.data() as Chamada
    if (chamada.status !== 'rolando') return null
    const seg = await tx.get(doc(segredosCol(tableId), id))
    const segredos = (seg.exists() ? seg.data() : { id, cd: 10 }) as SegredosDaChamada
    const resultado = calcular(chamada, segredos)
    tx.update(ref, stripUndefined({ status: statusDepois(resultado), resultado, resolvidaEm: Date.now() }))
    return { chamada, resultado }
  })
}

/** O aparelho do mestre pega a entrega para si (uma vez só) antes de mexer
 * nas fichas. */
export async function assumirEntrega(
  tableId: string,
  id: string,
  entregues: { nome: string; para: string }[],
): Promise<boolean> {
  const database = requireDb()
  return runTransaction(database, async (tx) => {
    const ref = doc(chamadasCol(tableId), id)
    const snap = await tx.get(ref)
    if (!snap.exists() || (snap.data() as Chamada).status !== 'distribuindo') return false
    tx.update(ref, { status: 'concluida', entregues })
    return true
  })
}

/* ---------------------------------------------------------------------------
 * Mapa do mundo: as vilas que o mestre põe dentro dos países. Vila escondida
 * (visivel: false) só o mestre lê — as regras do banco cuidam disso, então o
 * jogador precisa pedir só as visíveis.
 * ------------------------------------------------------------------------- */

function vilasCol(tableId: string) {
  return collection(requireDb(), 'tables', tableId, 'vilas')
}

export function listenVilas(tableId: string, ehMestre: boolean, cb: (vilas: VilaDoMundo[]) => void) {
  const q = ehMestre ? vilasCol(tableId) : query(vilasCol(tableId), where('visivel', '==', true))
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as VilaDoMundo).sort((a, b) => a.nome.localeCompare(b.nome))),
    defaultOnError('vilas do mapa do mundo'),
  )
}

export async function salvarVila(tableId: string, vila: Omit<VilaDoMundo, 'id' | 'tableId' | 'criadaEm'> & { id?: string; criadaEm?: number }) {
  const id = vila.id ?? newId()
  await setDoc(doc(vilasCol(tableId), id), stripUndefined({ ...vila, id, tableId, criadaEm: vila.criadaEm ?? Date.now() }))
  return id
}

export async function apagarVila(tableId: string, id: string) {
  await deleteDoc(doc(vilasCol(tableId), id))
}

/** Margens redesenhadas e informações reescritas pelo mestre, por país. */
function ajustesDoMundoDoc(tableId: string) {
  return doc(requireDb(), 'tables', tableId, 'mundo', 'paises')
}

export function listenAjustesDoMundo(tableId: string, cb: (ajustes: AjustesDoMundo) => void) {
  return onSnapshot(
    ajustesDoMundoDoc(tableId),
    (snap) => cb(snap.exists() ? (snap.data() as AjustesDoMundo) : {}),
    defaultOnError('ajustes do mapa do mundo'),
  )
}

/** Grava só um pedaço (margens ou informações) de um país, substituindo-o inteiro. */
export async function salvarAjusteDoPais<K extends keyof AjusteDoPais>(tableId: string, paisId: string, campo: K, valor: AjusteDoPais[K]) {
  const caminho = `${paisId}.${campo}`
  await setDoc(ajustesDoMundoDoc(tableId), { [paisId]: { [campo]: stripUndefined(valor) } }, { mergeFields: [caminho] })
}

/** Volta um pedaço do país ao padrão do app. */
export async function restaurarAjusteDoPais(tableId: string, paisId: string, campo: keyof AjusteDoPais) {
  await setDoc(ajustesDoMundoDoc(tableId), { [paisId]: { [campo]: deleteField() } }, { merge: true })
}
