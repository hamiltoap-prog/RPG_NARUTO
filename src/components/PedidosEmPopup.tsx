import { useEffect, useRef, useState } from 'react'
import { Badge, Button, Input } from './ui'
import { Icone } from './Icone'
import { acharAlvo, negarCast, resolverCast, type MesaViva } from './JutsuCastPanel'
import { approveRollRequest, denyRollRequest } from '../lib/rollFlow'
import { listenPendingChakraGifts, listenPendingJutsuCasts, listenPendingRequests, listenPendingRollRequests } from '../lib/store'
import { ATTRIBUTE_LABELS, ROLL_REQUEST_KIND_LABELS } from '../types'
import type { GameTable, JutsuCast, RollRequest } from '../types'

/**
 * Pedidos de rolagem em pop-up, na tela do mestre.
 *
 * O jogador pede para rolar (teste, ataque, dano) ou lança um jutsu, e o
 * pedido aparece por cima do que o mestre estiver fazendo — mapa ou painel —
 * com "aceitar" e "negar" ali mesmo. Ninguém precisa ir até a aba Pedidos.
 *
 * Minimizado, vira uma faixa com a contagem; chegou pedido novo, abre de
 * novo sozinho. Os outros pedidos (mudança de ficha, chakra doado) só são
 * contados aqui: eles pedem a ficha aberta para decidir.
 */
export function PedidosEmPopup({ table, mesa, className = '' }: { table: GameTable; mesa: MesaViva; className?: string }) {
  const [rolagens, setRolagens] = useState<RollRequest[]>([])
  const [jutsus, setJutsus] = useState<JutsuCast[]>([])
  const [outros, setOutros] = useState({ ficha: 0, chakra: 0 })
  const [minimizado, setMinimizado] = useState(false)
  const [negando, setNegando] = useState<string | null>(null)
  const [motivo, setMotivo] = useState('')
  const [ocupado, setOcupado] = useState<string | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => listenPendingRollRequests(table.id, setRolagens), [table.id])
  useEffect(() => listenPendingJutsuCasts(table.id, setJutsus), [table.id])
  useEffect(() => listenPendingRequests(table.id, (r) => setOutros((o) => ({ ...o, ficha: r.length }))), [table.id])
  useEffect(() => listenPendingChakraGifts(table.id, (g) => setOutros((o) => ({ ...o, chakra: g.length }))), [table.id])

  // Pedido novo reabre o pop-up minimizado.
  const vistos = useRef(new Set<string>())
  useEffect(() => {
    const ids = [...rolagens.map((r) => r.id), ...jutsus.map((j) => j.id)]
    if (ids.some((id) => !vistos.current.has(id))) setMinimizado(false)
    vistos.current = new Set(ids)
  }, [rolagens, jutsus])

  const total = rolagens.length + jutsus.length
  if (total === 0) return null

  async function fazer(id: string, acao: () => Promise<unknown>) {
    setOcupado(id)
    setErro('')
    try {
      await acao()
      setNegando(null)
      setMotivo('')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não deu certo.')
    } finally {
      setOcupado(null)
    }
  }

  if (minimizado) {
    return (
      <button
        className={`plaque fixed z-[45] flex items-center gap-2 rounded-sm px-3 py-1.5 text-xs text-white shadow-lg ${className}`}
        onClick={() => setMinimizado(false)}
        data-pedidos-minimizado
      >
        <Icone nome="dado" className="text-[color:var(--orange)]" />
        {total} pedido(s) esperando você
      </button>
    )
  }

  /** O botão de negar abre o motivo; o segundo clique confirma. */
  function botoes(id: string, aceitar: () => Promise<unknown>, negar: (m: string) => Promise<unknown>) {
    if (negando === id) {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <Input autoFocus placeholder="motivo (opcional)" value={motivo} onChange={(e) => setMotivo(e.target.value)} className="min-w-0 flex-1 px-2 py-0.5 text-xs" />
          <Button variant="danger" className="px-2 py-0.5 text-[11px]" disabled={ocupado === id} onClick={() => fazer(id, () => negar(motivo.trim()))} data-confirmar-negar>
            negar
          </Button>
          <Button variant="ghost" className="px-2 py-0.5 text-[11px]" onClick={() => setNegando(null)}>
            voltar
          </Button>
        </div>
      )
    }
    return (
      <div className="flex gap-1.5">
        <Button variant="good" className="px-2.5 py-1 text-[11px]" disabled={ocupado === id} onClick={() => fazer(id, aceitar)} data-aceitar-pedido>
          aceitar e rolar
        </Button>
        <Button
          variant="danger"
          className="px-2.5 py-1 text-[11px]"
          disabled={ocupado === id}
          onClick={() => {
            setNegando(id)
            setMotivo('')
          }}
          data-negar-pedido
        >
          negar
        </Button>
      </div>
    )
  }

  return (
    <div
      className={`plaque fixed z-[45] flex max-h-[60vh] w-[24rem] max-w-[calc(100vw-1.5rem)] flex-col rounded-lg text-xs shadow-2xl ring-1 ring-[color:var(--orange)]/60 ${className}`}
      data-pedidos-popup
    >
      <div className="flex items-center gap-2 border-b border-[color:var(--line)] px-3 py-2">
        <Icone nome="dado" className="text-[color:var(--orange)]" />
        <span className="font-display text-sm uppercase tracking-[0.12em] text-orange-100">Pedidos</span>
        <Badge tone="warn">{total}</Badge>
        <button className="ml-auto rounded-sm px-1.5 py-1 text-orange-300 hover:text-white" title="Minimizar (volta sozinho se chegar pedido novo)" onClick={() => setMinimizado(true)} data-minimizar-pedidos>
          <Icone nome="menos" />
        </button>
      </div>
      <div className="flex flex-col gap-2 overflow-y-auto p-2.5">
        {rolagens.map((r) => (
          <div key={r.id} className="well flex flex-col gap-1.5 rounded-sm p-2" data-pedido-rolagem={r.characterName}>
            <p className="text-orange-100">
              <b className="text-white">{r.characterName}</b> quer rolar <Badge>{ROLL_REQUEST_KIND_LABELS[r.kind]}</Badge>{' '}
              <span className="text-orange-200">{r.description}</span>
            </p>
            <p className="text-[11px] text-orange-400/60">
              {r.kind === 'damage'
                ? `Dados: ${r.notation}${r.critical ? ` (crítico ×${r.proficiencyBonus})` : ''}`
                : `d20 ${(r.modifier ?? 0) >= 0 ? '+' : '−'} ${Math.abs(r.modifier ?? 0)}${r.proficient ? ` + ${r.proficiencyBonus} (prof.)` : ''}`}
            </p>
            {botoes(
              r.id,
              () => approveRollRequest(table, r, table.gmName),
              (m) => denyRollRequest(table, r, table.gmName, m),
            )}
          </div>
        ))}
        {jutsus.map((c) => {
          const alvo = acharAlvo(c.targetRef, mesa)
          return (
            <div key={c.id} className="well flex flex-col gap-1.5 rounded-sm p-2" data-pedido-jutsu={c.casterName}>
              <p className="text-orange-100">
                <b className="text-white">{c.casterName}</b> {c.weaponId ? 'ataca com' : 'lança'} <b className="text-[color:var(--orange)]">{c.jutsuName}</b>
                {alvo ? (
                  <>
                    {' '}
                    em <b className="text-white">{alvo.name}</b>
                  </>
                ) : (
                  ' sem alvo'
                )}
              </p>
              <p className="text-[11px] text-orange-400/60">
                {c.mode === 'attack'
                  ? `ataque por ${ATTRIBUTE_LABELS[c.attackAttribute]}`
                  : c.mode === 'save'
                    ? `resistência de ${ATTRIBUTE_LABELS[c.saveAttribute ?? 'constitution']}`
                    : 'sem rolagem'}
                {c.damage && ` · ${c.damage}`}
                {c.chakraCost > 0 && ` · ${c.chakraCost} chakra`}
                {c.conditions?.length ? ` · impõe ${c.conditions.join(', ')}` : ''}
                {c.extraTargetNames?.length ? ` · também pega ${c.extraTargetNames.join(', ')}` : ''}
              </p>
              {botoes(
                c.id,
                () => resolverCast(table, c, mesa, table.gmName),
                (m) => negarCast(table, c, m),
              )}
            </div>
          )
        })}
        {erro && <p className="text-[11px] text-red-300">{erro}</p>}
        {outros.ficha + outros.chakra > 0 && (
          <p className="text-[11px] text-orange-400/60">
            Mais {outros.ficha + outros.chakra} pedido(s) de ficha ou chakra na aba <b>Pedidos</b> do painel.
          </p>
        )}
      </div>
    </div>
  )
}
