import { useState } from 'react'
import { Badge, Button, Input } from './ui'
import { Icone } from './Icone'
import { CombatTracker, iniciarCombate, rolarIniciativa, type Combatente } from './CombatTracker'
import type { Character, Companion, GameTable, NPC, SceneToken } from '../types'

/**
 * Janela flutuante de combate, na tela de jogo do mestre.
 *
 * A mesa tem gente demais para marcar numa lista: aqui o mestre escolhe quem
 * luta clicando nas peças do mapa, ajusta a iniciativa e começa. Durante a
 * luta a janela mostra a ordem (o mesmo rastreador do painel) e deixa pôr
 * mais alguém na briga com um clique na peça. Minimizada, vira uma faixa com
 * a rodada e de quem é a vez — o mapa continua livre.
 *
 * Quem está escolhido mora na tela de jogo (o mapa precisa saber para
 * desenhar o anel); a janela só lê e mexe.
 */
export function CombateFlutuante({
  table,
  characters,
  npcs,
  companions,
  pecas,
  escolhidos,
  setEscolhidos,
  escolhendo,
  setEscolhendo,
  onFechar,
}: {
  table: GameTable
  characters: Character[]
  npcs: NPC[]
  companions: Companion[]
  /** Peças no tabuleiro que o mestre vê (as ocultas inclusive). */
  pecas: SceneToken[]
  escolhidos: string[]
  setEscolhidos: (f: (atual: string[]) => string[]) => void
  escolhendo: boolean
  setEscolhendo: (v: boolean) => void
  onFechar: () => void
}) {
  const [minimizado, setMinimizado] = useState(false)
  const [iniciativas, setIniciativas] = useState<Record<string, number>>({})
  const [surpresos, setSurpresos] = useState<Record<string, boolean>>({})
  const [chefes, setChefes] = useState<Record<string, boolean>>({})
  const [comecando, setComecando] = useState(false)

  function entidadeDe(ref: string): Combatente | undefined {
    const [kind, id] = ref.split(':')
    if (kind === 'character') return characters.find((c) => c.id === id)
    if (kind === 'companion') return companions.find((c) => c.id === id)
    if (kind === 'npc') return npcs.find((n) => n.id === id)
    return undefined
  }

  // Quem tem peça no mapa, sem repetir (dois clones da mesma ficha, não).
  const doMapa = [...new Set(pecas.filter((t) => t.refType && t.refId).map((t) => `${t.refType}:${t.refId}`))].filter((r) => entidadeDe(r))
  const ocultos = new Set(pecas.filter((t) => t.oculta && t.refType && t.refId).map((t) => `${t.refType}:${t.refId}`))
  const ehJogador = (r: string) => {
    const e = entidadeDe(r)
    if (r.startsWith('companion:')) return true
    return r.startsWith('character:') && !(e as Character | undefined)?.isNPC
  }

  function juntar(refs: string[]) {
    setEscolhidos((atual) => [...new Set([...atual, ...refs])])
  }

  function rolar(refs: string[]) {
    const novas: Record<string, number> = {}
    for (const r of refs) {
      const e = entidadeDe(r)
      if (e) novas[r] = rolarIniciativa(e)
    }
    setIniciativas((p) => ({ ...p, ...novas }))
  }

  async function comecar() {
    const lista = escolhidos.filter((r) => entidadeDe(r))
    if (lista.length === 0) return
    setComecando(true)
    try {
      // Quem ficou sem iniciativa rola na hora: ninguém começa com zero por esquecimento.
      await iniciarCombate(
        table,
        lista.map((r) => {
          const e = entidadeDe(r)!
          return { ref: r, name: e.name, initiative: iniciativas[r] ?? rolarIniciativa(e), surprised: surpresos[r], boss: chefes[r] }
        }),
      )
      setEscolhidos(() => [])
      setIniciativas({})
      setSurpresos({})
      setChefes({})
      setEscolhendo(false)
    } finally {
      setComecando(false)
    }
  }

  const vez = table.combatActive ? table.combatOrder[table.combatTurnIndex] : undefined
  const nomeDaVez = vez ? (entidadeDe(vez.ref)?.name ?? vez.name) : undefined

  if (minimizado) {
    return (
      <button
        className="plaque fixed bottom-16 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-sm px-3 py-1.5 text-xs text-orange-100 shadow-lg"
        onClick={() => setMinimizado(false)}
        title="Abrir a janela de combate"
        data-combate-minimizado
      >
        <Icone nome="espadas" className="text-[color:var(--orange)]" />
        {table.combatActive ? (
          <span className="truncate">
            Combate · rodada {table.combatRound ?? 1} · vez de <b className="text-white">{nomeDaVez ?? '?'}</b>
          </span>
        ) : (
          <span>
            Combate · {escolhidos.length} escolhido(s){escolhendo ? ' · clicando no mapa' : ''}
          </span>
        )}
      </button>
    )
  }

  return (
    <div
      className="plaque fixed bottom-16 right-3 z-40 flex max-h-[calc(100vh-9rem)] w-[26rem] max-w-[calc(100vw-1.5rem)] flex-col rounded-lg text-xs shadow-2xl"
      data-combate-flutuante
    >
      <div className="flex items-center gap-2 border-b border-[color:var(--line)] px-3 py-2">
        <Icone nome="espadas" className="text-[color:var(--orange)]" />
        <span className="font-display text-sm uppercase tracking-[0.12em] text-orange-100">Combate</span>
        {table.combatActive && <Badge tone="warn">rodada {table.combatRound ?? 1}</Badge>}
        <span className="ml-auto flex items-center gap-1">
          <button
            className="rounded-sm px-1.5 py-1 text-orange-300 hover:text-white"
            title="Minimizar (o combate continua)"
            onClick={() => setMinimizado(true)}
            data-minimizar-combate
          >
            <Icone nome="menos" />
          </button>
          <button className="rounded-sm px-1.5 py-1 text-orange-300 hover:text-white" title="Fechar a janela (o combate continua)" onClick={onFechar} data-fechar-combate>
            <Icone nome="fechar" />
          </button>
        </span>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto p-3">
        <label
          className={`flex cursor-pointer items-center gap-2 rounded-sm border px-2 py-1.5 ${
            escolhendo ? 'border-sky-400 bg-sky-400/10 text-white' : 'border-[color:var(--line)] text-orange-200'
          }`}
          data-escolher-no-mapa
        >
          <input type="checkbox" checked={escolhendo} onChange={(e) => setEscolhendo(e.target.checked)} />
          {table.combatActive ? (
            <span>
              <b>Pôr na luta clicando no mapa</b> — a peça clicada entra já com a iniciativa rolada.
            </span>
          ) : (
            <span>
              <b>Escolher clicando no mapa</b> — clique numa peça para pôr ou tirar da luta.
            </span>
          )}
        </label>

        {table.combatActive ? (
          <CombatTracker table={table} characters={characters} npcs={npcs} companions={companions} />
        ) : (
          <>
            <div className="flex flex-wrap gap-1" data-atalhos-combate>
              <Button variant="secondary" className="px-2 py-0.5 text-[11px]" onClick={() => juntar(doMapa)} data-atalho="todos">
                todos do mapa ({doMapa.length})
              </Button>
              <Button variant="secondary" className="px-2 py-0.5 text-[11px]" onClick={() => juntar(doMapa.filter(ehJogador))} data-atalho="jogadores">
                jogadores do mapa
              </Button>
              <Button
                variant="secondary"
                className="px-2 py-0.5 text-[11px]"
                onClick={() => juntar(doMapa.filter((r) => !ehJogador(r)))}
                data-atalho="npcs"
              >
                NPCs e inimigos do mapa
              </Button>
              <Button variant="ghost" className="px-2 py-0.5 text-[11px]" disabled={escolhidos.length === 0} onClick={() => setEscolhidos(() => [])} data-atalho="limpar">
                limpar
              </Button>
            </div>

            {escolhidos.length === 0 ? (
              <p className="rounded-sm border border-dashed border-[color:var(--line)] p-3 text-center text-orange-300/60">
                Ninguém escolhido ainda. Clique nas peças do mapa ou use os atalhos acima.
              </p>
            ) : (
              <div className="flex flex-col gap-1" data-escolhidos-combate>
                {escolhidos.map((r) => {
                  const e = entidadeDe(r)
                  if (!e) return null
                  return (
                    <div key={r} className="flex flex-wrap items-center gap-1.5 rounded-sm border border-[color:var(--line)] bg-black/20 px-2 py-1" data-escolhido={e.name}>
                      <span className="min-w-0 flex-1 truncate text-orange-100">
                        {e.name}
                        {'ownerName' in e && <span className="ml-1 text-[10px] text-orange-400/50">de {e.ownerName}</span>}
                        {ocultos.has(r) && <span className="ml-1 text-[10px] uppercase text-sky-300">oculta</span>}
                      </span>
                      <Input
                        type="number"
                        placeholder="ini."
                        value={iniciativas[r] ?? ''}
                        onChange={(ev) =>
                          setIniciativas((p) => {
                            const n = { ...p }
                            if (ev.target.value === '') delete n[r]
                            else n[r] = Number(ev.target.value)
                            return n
                          })
                        }
                        className="w-14 px-1.5 py-0.5 text-xs"
                        data-iniciativa
                      />
                      <button className="text-[11px] text-orange-300 hover:text-white" onClick={() => rolar([r])} title="Rolar a iniciativa">
                        <Icone nome="dado" />
                      </button>
                      <label className="flex items-center gap-0.5 text-[10px] text-orange-400/70" title="Vai para o fim da ordem e não age na 1ª rodada">
                        <input type="checkbox" checked={Boolean(surpresos[r])} onChange={(ev) => setSurpresos((p) => ({ ...p, [r]: ev.target.checked }))} />
                        surp.
                      </label>
                      <label className="flex items-center gap-0.5 text-[10px] text-orange-400/70">
                        <input type="checkbox" checked={Boolean(chefes[r])} onChange={(ev) => setChefes((p) => ({ ...p, [r]: ev.target.checked }))} />
                        chefe
                      </label>
                      <button
                        className="text-red-400/70 hover:text-red-300"
                        title="Tirar da luta"
                        onClick={() => setEscolhidos((atual) => atual.filter((x) => x !== r))}
                      >
                        <Icone nome="fechar" tamanho={12} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 border-t border-[color:var(--line)] pt-2">
              <Button variant="secondary" className="px-2 py-1 text-[11px]" disabled={escolhidos.length === 0} onClick={() => rolar(escolhidos)} data-rolar-escolhidos>
                Rolar iniciativa ({escolhidos.length})
              </Button>
              <Button variant="primary" className="px-2 py-1 text-[11px]" disabled={comecando || escolhidos.length === 0} onClick={comecar} data-iniciar-combate>
                Iniciar combate
              </Button>
              <span className="text-[10px] text-orange-400/60">quem ficar sem iniciativa rola na hora</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
