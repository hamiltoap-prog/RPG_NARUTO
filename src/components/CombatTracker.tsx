import { useState } from 'react'
import { Badge, Button, Card, Input, SectionTitle, Select } from './ui'
import { CONDITIONS } from '../data/conditions'
import { rollInitiative } from '../lib/characterMath'
import {
  addLogEntry,
  addCombatants,
  advanceCombatTurn,
  advanceTurnIndex,
  endCombat,
  setCombatOrder,
  startCombat,
  applyCompanionHp,
  removeCompanionTokens,
  updateCharacterDirect,
  updateCompanion,
  updateNPC,
} from '../lib/store'
import { condicoesDe } from '../lib/conditions'
import { danoNoPv } from '../lib/usarItem'
import type { ActiveCondition, Character, CombatParticipant, Companion, GameTable, NPC } from '../types'

/** Quem pode entrar na ordem de combate: ficha, NPC ou ficha temporária. */
export type Combatente = Character | NPC | Companion

/** Iniciativa: personagem pela regra da classe; NPC e ficha temporária, d20 seco. */
export function rolarIniciativa(entity: Combatente): number {
  return 'classId' in entity ? rollInitiative(entity) : 1 + Math.floor(Math.random() * 20)
}

/**
 * Começa o combate com quem foi escolhido, na ordem da iniciativa: maior
 * primeiro; surpreso vai para o fim, como manda o manual.
 *
 * O nome gravado na ordem é só o da ficha: "Karasu", nunca "Karasu (de
 * Kankuro)" — a ordem e o registro são lidos pelos jogadores, e o dono pode
 * estar escondido.
 */
export async function iniciarCombate(
  table: GameTable,
  escolhidos: { ref: string; name: string; initiative: number; surprised?: boolean; boss?: boolean }[],
) {
  const order: CombatParticipant[] = escolhidos
    .map((p) => ({
      ref: p.ref,
      name: p.name,
      initiative: p.initiative,
      surprised: Boolean(p.surprised),
      boss: Boolean(p.boss),
      conditions: [] as ActiveCondition[],
    }))
    .sort((a, b) => Number(a.surprised) - Number(b.surprised) || b.initiative - a.initiative)
  if (order.length === 0) return
  await startCombat(table.id, order)
  await addLogEntry(table.id, {
    actorName: table.gmName,
    actorType: 'gm',
    kind: 'combat',
    summary: `Combate iniciado — ordem: ${order.map((o) => `${o.name} (${o.initiative}${o.surprised ? ', surpreso' : ''})`).join(', ')}`,
  })
}

/** Entra no meio da luta: cai no lugar dele na ordem, e a vez de quem age não se mexe. */
export async function entrarNoCombate(table: GameTable, ref: string, name: string, iniciativa: number, surpreso = false) {
  await addCombatants(table.id, table, [{ ref, name, initiative: iniciativa, surprised: surpreso, boss: false, conditions: [] }])
  await addLogEntry(table.id, {
    actorName: table.gmName,
    actorType: 'gm',
    kind: 'combat',
    summary: `${name} entrou no combate com iniciativa ${iniciativa}${surpreso ? ' (surpreso)' : ''}.`,
  })
}

type FiltroDeCombate = 'cena' | 'jogadores' | 'npcs' | 'todos'

/**
 * Rastreador de combate.
 *
 * O app não resolve ataques: quem decide o que acerta é a mesa. O que ele faz
 * é guardar o que dá trabalho lembrar — de quem é a vez, em que rodada está,
 * quanto cada um aguenta e quais condições ainda pegam em quem, com prazo.
 *
 * A rodada fecha quando a volta chega no primeiro da lista. É nessa hora que
 * as condições com prazo perdem uma rodada e as que zeram caem sozinhas (ver
 * store.advanceCombatTurn) — o mestre não precisa varrer a lista toda turno.
 */
export function CombatTracker({
  table,
  characters,
  npcs,
  companions,
  naCena,
}: {
  table: GameTable
  characters: Character[]
  npcs: NPC[]
  /** Clones e invocações também entram na ordem: eles agem no combate. */
  companions: Companion[]
  /** Refs ("npc:id") de quem tem peça na cena: o filtro "na cena" usa isto. */
  naCena?: ReadonlySet<string>
}) {
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [initiatives, setInitiatives] = useState<Record<string, number>>({})
  const [surprised, setSurprised] = useState<Record<string, boolean>>({})
  const [bosses, setBosses] = useState<Record<string, boolean>>({})
  const [starting, setStarting] = useState(false)
  const [dano, setDano] = useState<Record<string, number>>({})
  const [condRef, setCondRef] = useState<string | null>(null)
  // Mesa com muita gente: a lista começa só com quem está na cena.
  // Sem escolha do mestre (null), segue a cena: ela chega depois da 1ª
  // renderização, e o filtro não pode ficar preso em "todos" por isso.
  const [filtroEscolhido, setFiltro] = useState<FiltroDeCombate | null>(null)
  const filtro: FiltroDeCombate = filtroEscolhido ?? (naCena && naCena.size > 0 ? 'cena' : 'todos')
  const [busca, setBusca] = useState('')

  const participants = [
    ...characters.map((c) => ({ ref: `character:${c.id}`, name: c.name, dono: undefined as string | undefined, entity: c as Combatente })),
    ...npcs.map((n) => ({ ref: `npc:${n.id}`, name: n.name, dono: undefined as string | undefined, entity: n as Combatente })),
    // O clone age no turno de quem o criou, mas na prática a mesa quer ver a
    // peça na lista para marcar dano e condição nela.
    ...companions.map((c) => ({
      ref: `companion:${c.id}`,
      name: c.name,
      dono: c.ownerName,
      entity: c as Combatente,
    })),
  ]

  function entidadeDe(ref: string): Combatente | undefined {
    const [kind, id] = ref.split(':')
    if (kind === 'character') return characters.find((c) => c.id === id)
    if (kind === 'companion') return companions.find((c) => c.id === id)
    return npcs.find((n) => n.id === id)
  }

  /** O nome da ordem de combate foi gravado quando o combate começou; se a
   * ficha tiver sido renomeada depois, vale o nome de agora. */
  function nomeDe(p: { ref: string; name: string }) {
    return entidadeDe(p.ref)?.name ?? p.name
  }

  function rollFor(ref: string, entity: Combatente) {
    // O clone é comandado no turno do dono, então a iniciativa dele é só
    // para a mesa ter uma ordem.
    const value = rolarIniciativa(entity)
    setInitiatives((prev) => ({ ...prev, [ref]: value }))
    setSelected((prev) => ({ ...prev, [ref]: true }))
  }

  async function handleStart() {
    const escolhidos = participants.filter((p) => selected[p.ref])
    setStarting(true)
    try {
      await iniciarCombate(
        table,
        escolhidos.map((p) => ({ ref: p.ref, name: p.name, initiative: initiatives[p.ref] ?? 0, surprised: surprised[p.ref], boss: bosses[p.ref] })),
      )
    } finally {
      setStarting(false)
    }
  }

  async function handleNext() {
    const atual = table.combatOrder[table.combatTurnIndex]
    const proximo = table.combatOrder[(table.combatTurnIndex + 1) % table.combatOrder.length]
    const fechaRodada = (table.combatTurnIndex + 1) % table.combatOrder.length === 0
    await advanceCombatTurn(
      table.id,
      table,
      participants.map((p) => ({ ref: p.ref, conditions: condicoesDe(p.entity, table) })),
    )
    await addLogEntry(table.id, {
      actorName: table.gmName,
      actorType: 'gm',
      kind: 'combat',
      summary: fechaRodada
        ? `Fim da rodada ${table.combatRound ?? 1}. Começa a rodada ${(table.combatRound ?? 1) + 1} — vez de ${proximo ? nomeDe(proximo) : '?'}.`
        : `Turno de ${atual ? nomeDe(atual) : '?'} encerrado. Agora é a vez de ${proximo ? nomeDe(proximo) : '?'}.`,
    })
  }

  async function handleEnd() {
    await endCombat(table.id)
    await addLogEntry(table.id, { actorName: table.gmName, actorType: 'gm', kind: 'combat', summary: 'Combate encerrado.' })
  }

  /** Dano e cura direto da lista: em combate ninguém quer abrir ficha. */
  async function aplicar(ref: string, delta: number) {
    const alvo = entidadeDe(ref)
    if (!alvo || delta === 0) return
    const atual = alvo.hp.current
    const novo = Math.max(0, Math.min(alvo.hp.max, atual + delta))
    const [kind, id] = ref.split(':')
    if (kind === 'character') {
      // Cai a 0 PV e levanta ao voltar de 0: quem foi curado acima de zero não
      // fica marcado como caído para sempre. Fora esse vaivém, quem decide é o
      // mestre, no botão da ficha e na linha daqui.
      // Dano gasta primeiro os PV temporários (pílula de ração militar).
      const hp = delta < 0 ? danoNoPv(alvo.hp as Character['hp'], -delta) : { ...alvo.hp, current: novo }
      const levantou = hp.current > 0 && alvo.hp.current === 0
      await updateCharacterDirect(table.id, id, {
        hp,
        ...(hp.current === 0 ? { isAlive: false } : levantou ? { isAlive: true } : {}),
      })
    } else if (kind === 'companion') {
      // Ficha temporária a 0 PV sai de jogo (a marionete quebra), e a peça
      // dela some do mapa junto.
      const temporaria = companions.find((c) => c.id === id)
      if (temporaria) {
        await applyCompanionHp(table.id, temporaria, novo)
        if (novo === 0) await removeCompanionTokens(table.id, [id]).catch(() => undefined)
      }
    } else {
      await updateNPC(table.id, id, { hp: { ...alvo.hp, current: novo } })
    }
    await addLogEntry(table.id, {
      actorName: table.gmName,
      actorType: 'gm',
      kind: 'combat',
      summary:
        delta < 0
          ? `${alvo.name} sofreu ${-delta} de dano (PV ${novo}/${alvo.hp.max})${
              novo === 0 ? (ref.startsWith('companion:') ? ' — saiu de jogo!' : ' — caiu!') : ''
            }`
          : `${alvo.name} recuperou ${delta} PV (PV ${novo}/${alvo.hp.max})`,
    })
    setDano((p) => ({ ...p, [ref]: 0 }))
  }

  /**
   * Condição mora na ficha — é o que faz o selo aparecer no mapa e a condição
   * sobreviver ao fim do combate. A lista de combate fica como espelho, para
   * quem ainda estiver com a tela antiga aberta não ver coisa diferente.
   */
  async function mexerCondicao(ref: string, proximas: ActiveCondition[], aviso: string) {
    const [kind, id] = ref.split(':')
    if (kind === 'character') await updateCharacterDirect(table.id, id, { conditions: proximas })
    else if (kind === 'companion') await updateCompanion(table.id, id, { conditions: proximas })
    else await updateNPC(table.id, id, { conditions: proximas })

    if (table.combatOrder.some((p) => p.ref === ref)) {
      await setCombatOrder(
        table.id,
        table.combatOrder.map((p) => (p.ref === ref ? { ...p, conditions: proximas } : p)),
      )
    }
    await addLogEntry(table.id, { actorName: table.gmName, actorType: 'gm', kind: 'combat', summary: aviso })
  }

  /**
   * Entra no meio da luta. Quem chega rola a iniciativa como qualquer um e
   * cai no lugar dele na ordem; a vez de quem estava agindo não se mexe.
   */
  async function entrarNaLuta(ref: string, iniciativa: number, surpreso: boolean) {
    const p = participants.find((x) => x.ref === ref)
    if (!p) return
    await entrarNoCombate(table, p.ref, nomeDe(p), iniciativa, surpreso)
  }

  /** Sai da luta: morreu, fugiu, ou entrou por engano. */
  async function sairDaLuta(ref: string) {
    const quem = table.combatOrder.find((p) => p.ref === ref)
    if (!quem) return
    const deQuemEraAVez = table.combatOrder[table.combatTurnIndex]?.ref
    const order = table.combatOrder.filter((p) => p.ref !== ref)
    if (order.length === 0) {
      await endCombat(table.id)
    } else {
      const i = order.findIndex((p) => p.ref === deQuemEraAVez)
      await setCombatOrder(table.id, order)
      // Quem estava agindo saiu: a vez passa para quem ficou naquele lugar.
      await advanceTurnIndex(table.id, i >= 0 ? i : Math.min(table.combatTurnIndex, order.length - 1))
    }
    await addLogEntry(table.id, {
      actorName: table.gmName,
      actorType: 'gm',
      kind: 'combat',
      summary: `${nomeDe(quem)} saiu do combate.`,
    })
  }

  if (table.combatActive) {
    const rodada = table.combatRound ?? 1
    const foraDaLuta = participants.filter((p) => !table.combatOrder.some((x) => x.ref === p.ref))
    return (
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SectionTitle>Combate</SectionTitle>
            <Badge tone="warn">rodada {rodada}</Badge>
            <span className="text-xs text-orange-400/60">
              turno {table.combatTurnIndex + 1} de {table.combatOrder.length} · ~{rodada * table.combatOrder.length * 6}s de
              luta
            </span>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" onClick={handleNext}>
              Próximo turno →
            </Button>
            <Button variant="danger" onClick={handleEnd}>
              Encerrar
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {table.combatOrder.map((p, i) => {
            const atual = i === table.combatTurnIndex
            const alvo = entidadeDe(p.ref)
            const pct = alvo && alvo.hp.max > 0 ? Math.max(0, (alvo.hp.current / alvo.hp.max) * 100) : 0
            // Para personagem, quem manda é o status: o mestre pode ter
            // posto de pé alguém com 0 PV (estabilizado, socorrido), e a linha
            // não pode continuar dizendo que ele está caído. NPC e ficha
            // temporária não têm status, então vale o PV.
            const caido =
              alvo && 'isAlive' in alvo ? !(alvo as Character).isAlive : alvo?.hp.current === 0
            return (
              <div
                key={p.ref}
                className={`rounded-sm border p-2 text-sm transition ${
                  atual
                    ? 'border-[color:var(--orange)] bg-[color:var(--orange)]/10'
                    : p.boss
                      ? 'border-red-800/60 bg-black/20'
                      : 'border-[color:var(--line)] bg-black/20'
                } ${caido ? 'opacity-50' : ''}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-xs text-orange-400/60">{p.initiative}</span>
                  <span className={atual ? 'font-semibold text-white' : 'text-orange-100'}>{nomeDe(p)}</span>
                  {/* O dono só aparece para o mestre, aqui: a ordem gravada leva só o nome. */}
                  {alvo && 'ownerName' in alvo && <span className="text-[10px] text-orange-400/50">de {alvo.ownerName}</span>}
                  {p.boss && <Badge tone="bad">chefe</Badge>}
                  {p.surprised && <Badge tone="warn">surpreso</Badge>}
                  {atual && <Badge tone="good">é a vez</Badge>}
                  {caido && <Badge tone="bad">caído</Badge>}

                  {alvo && (
                    <span className="ml-auto flex items-center gap-2">
                      <span className="text-xs text-orange-300/60">
                        PV {alvo.hp.current}/{alvo.hp.max} · CA {alvo.armorClass}
                      </span>
                      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-black/60">
                        <span
                          className={`block h-full ${pct > 50 ? 'bg-emerald-500' : pct > 20 ? 'bg-amber-500' : 'bg-red-600'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                    </span>
                  )}
                </div>

                {/* Dano e cura sem sair da lista. */}
                {alvo && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Input
                      type="number"
                      min={0}
                      value={dano[p.ref] ?? ''}
                      placeholder="0"
                      onChange={(e) => setDano((prev) => ({ ...prev, [p.ref]: Number(e.target.value) || 0 }))}
                      className="w-16 px-2 py-0.5 text-xs"
                    />
                    <Button
                      variant="danger"
                      className="px-2 py-0.5 text-[11px]"
                      disabled={!dano[p.ref]}
                      onClick={() => aplicar(p.ref, -(dano[p.ref] ?? 0))}
                    >
                      − dano
                    </Button>
                    <Button
                      variant="good"
                      className="px-2 py-0.5 text-[11px]"
                      disabled={!dano[p.ref]}
                      onClick={() => aplicar(p.ref, dano[p.ref] ?? 0)}
                    >
                      + cura
                    </Button>
                    <Button
                      variant="secondary"
                      className="px-2 py-0.5 text-[11px]"
                      onClick={() => setCondRef(condRef === p.ref ? null : p.ref)}
                    >
                      condição
                    </Button>
                    <button
                      className="text-[11px] text-orange-400/60 hover:text-[color:var(--orange)]"
                      onClick={() =>
                        setCombatOrder(
                          table.id,
                          table.combatOrder.map((x) => (x.ref === p.ref ? { ...x, boss: !x.boss } : x)),
                        )
                      }
                    >
                      {p.boss ? 'não é chefe' : 'marcar chefe'}
                    </button>
                    {p.ref.startsWith('character:') && (
                      <button
                        className="text-[11px] text-orange-400/60 hover:text-[color:var(--orange)]"
                        title={
                          (alvo as Character).isAlive
                            ? 'Marcar como caído (não mexe nos PV)'
                            : 'Tirar o caído (não mexe nos PV)'
                        }
                        onClick={() =>
                          updateCharacterDirect(table.id, p.ref.split(':')[1], {
                            isAlive: !(alvo as Character).isAlive,
                          })
                        }
                      >
                        {(alvo as Character).isAlive ? 'marcar caído' : 'de pé'}
                      </button>
                    )}
                    <button
                      className="text-[11px] text-red-400/70 hover:text-red-300"
                      title="Tira da ordem de iniciativa (a ficha continua na mesa)"
                      onClick={() => sairDaLuta(p.ref)}
                    >
                      sair da luta
                    </button>
                  </div>
                )}

                {/* Condições pegando, com o prazo que falta. */}
                {condicoesDe(entidadeDe(p.ref), table).length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {condicoesDe(entidadeDe(p.ref), table).map((c) => (
                      <button
                        key={c.name}
                        title={CONDITIONS.find((x) => x.name === c.name)?.effect}
                        onClick={() =>
                          mexerCondicao(
                            p.ref,
                            condicoesDe(entidadeDe(p.ref), table).filter((x) => x.name !== c.name),
                            `${nomeDe(p)} não está mais ${c.name}.`,
                          )
                        }
                        className="rounded-sm border border-[color:var(--orange)] px-2 py-0.5 font-display text-[11px] uppercase tracking-[0.08em] text-[color:var(--orange)] hover:line-through"
                      >
                        {c.name}
                        {c.rounds !== undefined && <span className="ml-1 text-orange-300/60">{c.rounds}r</span>}
                      </button>
                    ))}
                  </div>
                )}

                {condRef === p.ref && (
                  <AdicionarCondicao
                    onAdd={(nome, rodadas) =>
                      mexerCondicao(
                        p.ref,
                        [
                          ...condicoesDe(entidadeDe(p.ref), table).filter((x) => x.name !== nome),
                          { name: nome, ...(rodadas ? { rounds: rodadas } : {}) },
                        ],
                        `${nomeDe(p)} está ${nome}${rodadas ? ` por ${rodadas} rodada(s)` : ''}.`,
                      ).then(() => setCondRef(null))
                    }
                  />
                )}
              </div>
            )
          })}
        </div>

        {/* Briga não começa com todo mundo na sala: chega reforço, o NPC
            escondido se revela, o clone nasce no turno de alguém. */}
        <EntrarNaLuta foraDaLuta={foraDaLuta} onEntrar={entrarNaLuta} />
      </Card>
    )
  }

  const termo = busca.trim().toLowerCase()
  const visiveis = participants.filter((p) => {
    if (termo && !`${p.name} ${p.dono ?? ''}`.toLowerCase().includes(termo)) return false
    if (filtro === 'cena') return Boolean(naCena?.has(p.ref))
    if (filtro === 'jogadores') return p.ref.startsWith('character:') && !(p.entity as Character).isNPC
    if (filtro === 'npcs') return p.ref.startsWith('npc:') || (p.ref.startsWith('character:') && Boolean((p.entity as Character).isNPC))
    return true
  })
  const marcados = participants.filter((p) => selected[p.ref])

  return (
    <Card className="flex flex-col gap-3 p-4">
      <SectionTitle>Iniciar combate</SectionTitle>
      <p className="text-xs text-orange-300/60">
        Dica: na tela de jogo, o botão <b className="text-orange-200">Combate</b> abre uma janela flutuante em que você escolhe quem
        luta clicando nas peças do mapa.
      </p>
      <div className="flex flex-wrap items-center gap-1.5" data-filtro-combate>
        {(
          [
            ['cena', `Na cena (${participants.filter((p) => naCena?.has(p.ref)).length})`],
            ['jogadores', 'Jogadores'],
            ['npcs', 'NPCs'],
            ['todos', 'Todos'],
          ] as [FiltroDeCombate, string][]
        ).map(([k, r]) => (
          <button
            key={k}
            onClick={() => setFiltro(k)}
            className={`rounded-sm border px-2 py-0.5 text-[11px] ${filtro === k ? 'border-[color:var(--orange)] bg-[color:var(--orange)]/15 text-white' : 'border-[color:var(--line)] text-orange-300'}`}
            data-filtro={k}
            data-ativo={filtro === k || undefined}
          >
            {r}
          </button>
        ))}
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="procurar" className="w-36 px-2 py-0.5 text-xs" />
        <span className="ml-auto text-[11px] text-orange-300/70">{marcados.length} marcado(s)</span>
      </div>
      <p className="text-xs leading-relaxed text-orange-300/60">
        Marque quem entra, role ou digite a iniciativa (1d20 + Destreza; Estrategista usa Inteligência e o Caçador soma
        a proficiência). Quem estiver <b className="text-orange-200">surpreso</b> vai para o fim da ordem e não age na
        primeira rodada, como manda o manual. O app não resolve ataques — ele guarda a vez, a rodada, os PV e as
        condições.
      </p>
      <div className="flex flex-col gap-1.5">
        {visiveis.map((p) => (
          <div key={p.ref} className="flex flex-wrap items-center gap-2 rounded-sm border border-[color:var(--line)] bg-black/20 p-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(selected[p.ref])}
              onChange={(e) => setSelected((prev) => ({ ...prev, [p.ref]: e.target.checked }))}
            />
            <span className="min-w-0 flex-1 break-words text-orange-100">
              {p.name}
              {p.dono && <span className="ml-1 text-[10px] text-orange-400/50">de {p.dono}</span>}
            </span>
            <label className="flex items-center gap-1 text-[11px] text-orange-400/60">
              <input
                type="checkbox"
                checked={Boolean(surprised[p.ref])}
                onChange={(e) => setSurprised((prev) => ({ ...prev, [p.ref]: e.target.checked }))}
              />
              surpreso
            </label>
            <label className="flex items-center gap-1 text-[11px] text-orange-400/60">
              <input
                type="checkbox"
                checked={Boolean(bosses[p.ref])}
                onChange={(e) => setBosses((prev) => ({ ...prev, [p.ref]: e.target.checked }))}
              />
              chefe
            </label>
            <Input
              type="number"
              className="w-20"
              value={initiatives[p.ref] ?? ''}
              onChange={(e) => setInitiatives((prev) => ({ ...prev, [p.ref]: Number(e.target.value) }))}
            />
            <Button variant="secondary" onClick={() => rollFor(p.ref, p.entity)}>
              rolar
            </Button>
          </div>
        ))}
        {visiveis.length === 0 && (
          <p className="text-sm text-orange-300/50">
            {participants.length === 0 ? 'Nenhum personagem ou NPC na mesa ainda.' : 'Ninguém neste filtro.'}
          </p>
        )}
      </div>
      {/* Os dois botões não cabem lado a lado no celular: "Iniciar combate"
          saía 34px para fora do cartão. */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          disabled={marcados.length === 0}
          title="Rola só para quem está marcado (antes rolava para a mesa inteira e marcava todo mundo)"
          onClick={() => {
            for (const p of marcados) rollFor(p.ref, p.entity)
          }}
        >
          Rolar iniciativa dos marcados
        </Button>
        <Button variant="primary" disabled={starting || participants.every((p) => !selected[p.ref])} onClick={handleStart}>
          Iniciar combate
        </Button>
      </div>
    </Card>
  )
}

function AdicionarCondicao({ onAdd }: { onAdd: (nome: string, rodadas?: number) => void }) {
  const [nome, setNome] = useState(CONDITIONS[1]?.name ?? '')
  const [rodadas, setRodadas] = useState<string>('')

  return (
    <div className="mt-1.5 flex flex-wrap items-end gap-1.5 border-t border-[color:var(--line)] pt-1.5">
      <Select value={nome} onChange={(e) => setNome(e.target.value)} className="w-44 px-2 py-0.5 text-xs">
        {CONDITIONS.filter((c) => c.name !== 'Normal').map((c) => (
          <option key={c.name} value={c.name}>
            {c.name}
          </option>
        ))}
      </Select>
      <Input
        type="number"
        min={1}
        placeholder="rodadas"
        value={rodadas}
        onChange={(e) => setRodadas(e.target.value)}
        className="w-24 px-2 py-0.5 text-xs"
        title="Em branco = sem prazo, sai quando você tirar"
      />
      <Button variant="primary" className="px-2 py-0.5 text-[11px]" onClick={() => onAdd(nome, Number(rodadas) || undefined)}>
        aplicar
      </Button>
      <span className="text-[11px] text-orange-400/60">em branco = sem prazo</span>
    </div>
  )
}

/**
 * Quem entra na luta já começada.
 *
 * Rola a iniciativa pela regra da classe (ou d20 seco, para criatura e ficha
 * temporária), aceita um valor digitado, e marca surpresa — quem chega pego
 * de surpresa vai para o fim da ordem, como quem começou surpreso.
 */
function EntrarNaLuta({
  foraDaLuta,
  onEntrar,
}: {
  foraDaLuta: { ref: string; name: string; entity: Combatente }[]
  onEntrar: (ref: string, iniciativa: number, surpreso: boolean) => Promise<void>
}) {
  const [ref, setRef] = useState('')
  const [valor, setValor] = useState('')
  const [surpreso, setSurpreso] = useState(false)

  if (foraDaLuta.length === 0) {
    return <p className="border-t border-[color:var(--line)] pt-2 text-[11px] text-orange-400/50">Todo mundo da mesa já está na luta.</p>
  }

  const escolhido = foraDaLuta.find((p) => p.ref === ref)

  function rolar() {
    if (!escolhido) return
    const e = escolhido.entity
    const v = 'classId' in e ? rollInitiative(e) : 1 + Math.floor(Math.random() * 20)
    setValor(String(v))
  }

  return (
    <div className="flex flex-col gap-1.5 border-t border-[color:var(--line)] pt-2">
      <p className="text-[11px] uppercase tracking-wide text-orange-400/60">Entrar no combate</p>
      <div className="flex flex-wrap items-end gap-1.5">
        <Select
          value={ref}
          onChange={(e) => {
            setRef(e.target.value)
            setValor('')
          }}
          className="min-w-0 flex-1 px-2 py-0.5 text-xs"
        >
          <option value="">Quem entra...</option>
          {foraDaLuta.map((p) => (
            <option key={p.ref} value={p.ref}>
              {p.name}
            </option>
          ))}
        </Select>
        <Button variant="secondary" className="px-2 py-0.5 text-[11px]" disabled={!escolhido} onClick={rolar}>
          rolar iniciativa
        </Button>
        <Input
          type="number"
          placeholder="iniciativa"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          className="w-24 px-2 py-0.5 text-xs"
        />
        <label className="flex items-center gap-1.5 pb-1 text-[11px] text-orange-200">
          <input type="checkbox" checked={surpreso} onChange={(e) => setSurpreso(e.target.checked)} />
          surpreso
        </label>
        <Button
          variant="primary"
          className="px-2 py-0.5 text-[11px]"
          disabled={!escolhido || valor === ''}
          onClick={() =>
            onEntrar(ref, Number(valor) || 0, surpreso).then(() => {
              setRef('')
              setValor('')
              setSurpreso(false)
            })
          }
        >
          entrar
        </Button>
      </div>
    </div>
  )
}
