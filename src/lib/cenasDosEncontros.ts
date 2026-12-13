/**
 * Encontros por cena.
 *
 * O mestre prepara a caverna com bichos escondidos e a estrada com um bando
 * de salteadores, cada um na sua cena da biblioteca. Cada ficha de encontro
 * leva a cena a que pertence (`NPC.cenaId`): o painel de encontros mostra só
 * os da cena aberta, e trocar de cena guarda os encontros da que sai (a peça
 * vai para `NPC.pecaGuardada`, e a ficha fica oculta para os jogadores) e
 * traz de volta os da que entra, no mesmo lugar, ocultos ou revelados como
 * estavam.
 *
 * As peças de encontro NÃO vão no retrato da cena guardada: quem diz o que
 * existe é a ficha. Assim o bicho que morreu ou o encontro dispensado não
 * ressuscita quando a cena é aberta de novo.
 *
 * Funções puras; quem grava é o store.
 */
import type { NPC, Scene, SceneToken } from '../types'

/** Cena que ainda não está na biblioteca. */
export const CENA_AVULSA = 'avulsa'

export function chaveDaCena(scene: Pick<Scene, 'fromLibraryId'> | null | undefined): string {
  return scene?.fromLibraryId || CENA_AVULSA
}

/** Ficha de encontro desta cena. As antigas, de antes de existir a marca, valem para qualquer cena. */
export function doEncontroDaCena(n: Pick<NPC, 'encontro' | 'cenaId'>, chave: string): boolean {
  return Boolean(n.encontro) && (!n.cenaId || n.cenaId === chave)
}

/**
 * Os encontros da cena aberta: os marcados com ela e também os que têm peça
 * no mapa agora (o mestre trocou o fundo, ou guardou a cena como nova — o que
 * está no mapa é desta cena, seja qual for a marca).
 */
export function encontrosDaCena<T extends Pick<NPC, 'id' | 'encontro' | 'cenaId'>>(npcs: readonly T[], scene: Pick<Scene, 'fromLibraryId' | 'tokens'> | null | undefined): T[] {
  const chave = chaveDaCena(scene)
  const noMapa = new Set((scene?.tokens ?? []).filter((t) => t.encontro && t.refId).map((t) => t.refId!))
  return npcs.filter((n) => doEncontroDaCena(n, chave) || (n.encontro && noMapa.has(n.id)))
}

/** Encontros guardados em outras cenas, juntos por cena (na ordem em que aparecem). */
export function encontrosGuardados<T extends Pick<NPC, 'id' | 'encontro' | 'cenaId'>>(npcs: readonly T[], scene: Pick<Scene, 'fromLibraryId' | 'tokens'> | null | undefined): { cenaId: string; bichos: T[] }[] {
  const daqui = new Set(encontrosDaCena(npcs, scene).map((n) => n.id))
  const grupos = new Map<string, T[]>()
  for (const n of npcs) {
    if (!n.encontro || daqui.has(n.id) || !n.cenaId) continue
    const g = grupos.get(n.cenaId) ?? []
    g.push(n)
    grupos.set(n.cenaId, g)
  }
  return [...grupos].map(([cenaId, bichos]) => ({ cenaId, bichos }))
}

/** Gente que mora ali e está viva: a ficha fica na mesa (nesta pasta) quando o encontro acabar. */
export function quemFicaNaMesa(bichos: readonly Pick<NPC, 'id' | 'ficaNaMesa' | 'hp'>[]): Record<string, string> {
  return Object.fromEntries(bichos.filter((b) => b.ficaNaMesa && b.hp.current > 0).map((b) => [b.id, b.ficaNaMesa!]))
}

/** As peças que vão no retrato guardado da cena: sem as de encontro (e sem as temporárias). */
export function pecasDoRetrato(tokens: readonly SceneToken[]): SceneToken[] {
  return tokens.filter((t) => !t.temporary && !t.encontro)
}

export interface EncontroQueSai {
  id: string
  cenaId: string
  /** A peça como estava; sem peça (já tinha saído do mapa), nada para trazer de volta. */
  peca?: SceneToken
}

export interface TrocaDeCena {
  /** As peças da cena que entra: as do retrato mais as dos encontros dela. */
  tokens: SceneToken[]
  /** Encontros da cena que sai: guardam a peça e ficam ocultos. */
  saem: EncontroQueSai[]
  /** Encontros da cena que entra: a peça volta e a ficha fica visível se a peça estava revelada. */
  voltam: { id: string; cenaId: string; visivel: boolean }[]
}

/**
 * O que muda ao trocar da cena `atual` para a cena `destino` (o id do item da
 * biblioteca), cujo retrato tem `tokensDoRetrato`.
 *
 * Reabrir a própria cena é uma troca dela para ela mesma: os encontros ficam
 * onde estão.
 */
export function trocaDeCena(atual: Pick<Scene, 'fromLibraryId' | 'tokens'>, destino: string, tokensDoRetrato: readonly SceneToken[], npcs: readonly NPC[]): TrocaDeCena {
  const chave = chaveDaCena(atual)
  const pecaDe = new Map((atual.tokens ?? []).filter((t) => t.encontro && t.refId).map((t) => [t.refId!, t]))
  const saem: EncontroQueSai[] = encontrosDaCena(npcs, atual)
    .map((n) => ({ id: n.id, cenaId: chave, peca: pecaDe.get(n.id) }))
  const saindo = new Map(saem.map((x) => [x.id, x]))

  const voltam: TrocaDeCena['voltam'] = []
  const pecasQueVoltam: SceneToken[] = []
  for (const n of npcs) {
    if (!n.encontro) continue
    // Da cena destino: a peça que acabou de ser guardada (reabrir a mesma
    // cena) ou a que estava guardada de antes.
    const s = saindo.get(n.id)
    const cena = s ? s.cenaId : n.cenaId
    if (cena !== destino) continue
    const peca = s ? s.peca : n.pecaGuardada
    if (!peca) continue
    pecasQueVoltam.push(peca)
    voltam.push({ id: n.id, cenaId: destino, visivel: !peca.oculta })
  }
  return { tokens: [...pecasDoRetrato(tokensDoRetrato), ...pecasQueVoltam], saem, voltam }
}
