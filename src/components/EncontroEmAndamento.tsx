import { useState } from 'react'
import { Avatar, Button, SectionTitle } from './ui'
import { CriaturaEmJogo } from './CriaturaEmJogo'
import type { MesaViva } from './JutsuCastPanel'
import { arteDaPeca } from '../lib/tokenArt'
import { encerrarBichosDoEncontro } from '../lib/store'
import type { GameTable, JutsuCast, NPC, Scene } from '../types'

/**
 * O encontro que está rolando: uma aba por bicho e a ficha dele aberta,
 * pronta para jogar (rolar, atacar, lançar jutsu, tirar PV).
 *
 * Mora no topo da aba NPCs e na aba Encontro da tela de jogo — o mestre não
 * precisa caçar o bicho numa árvore de pastas no meio da luta.
 */
export function EncontroEmAndamento({
  table,
  bichos,
  mesa,
  scene,
  onResolveNow,
  ocultos,
  onRevelar,
}: {
  table: GameTable
  /** Os NPCs do encontro (`encontro: true`). */
  bichos: NPC[]
  mesa: MesaViva
  scene: Scene | null
  onResolveNow: (cast: JutsuCast) => Promise<void>
  /** Na tela de jogo: quais bichos ainda têm a peça oculta no mapa. */
  ocultos?: ReadonlySet<string>
  /** Revela a peça (e a ficha) desses bichos ao grupo. */
  onRevelar?: (npcIds: string[]) => void
}) {
  const [abertoId, setAbertoId] = useState<string | null>(null)
  const [dispensando, setDispensando] = useState(false)
  if (bichos.length === 0) return null
  const aberto = bichos.find((b) => b.id === abertoId) ?? bichos[0]

  return (
    <div className="flex flex-col gap-2" data-encontro-ativo>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionTitle>Encontro em andamento — {bichos.length} bicho(s)</SectionTitle>
        <div className="flex flex-wrap gap-1.5">
        {onRevelar && ocultos && bichos.some((b) => ocultos.has(b.id)) && (
          <>
            <Button
              variant="good"
              className="px-2 py-0.5 text-[11px]"
              onClick={() => onRevelar([aberto.id])}
              disabled={!ocultos.has(aberto.id)}
              data-revelar-bicho
            >
              revelar este
            </Button>
            <Button
              variant="good"
              className="px-2 py-0.5 text-[11px]"
              onClick={() => onRevelar(bichos.filter((b) => ocultos.has(b.id)).map((b) => b.id))}
              data-revelar-todos
            >
              revelar todos
            </Button>
          </>
        )}
        <Button
          variant="danger"
          className="px-2 py-0.5 text-[11px]"
          disabled={dispensando}
          data-dispensar-encontro
          onClick={async () => {
            if (!window.confirm('Dispensar o encontro? As fichas e as peças dos bichos que sobraram somem.')) return
            setDispensando(true)
            try {
              await encerrarBichosDoEncontro(
                table.id,
                bichos.map((b) => b.id),
              )
            } finally {
              setDispensando(false)
            }
          }}
        >
          Dispensar encontro
        </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5" role="tablist">
        {bichos.map((b) => {
          const ativo = b.id === aberto.id
          const arte = arteDaPeca(b)
          return (
            <button
              key={b.id}
              role="tab"
              aria-selected={ativo}
              className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 text-xs ${ativo ? 'border-[color:var(--orange)] bg-[color:var(--orange)]/15 text-white' : 'border-[color:var(--line)] text-orange-200 hover:border-[color:var(--orange)]'}`}
              onClick={() => setAbertoId(b.id)}
              data-bicho-aba={b.id}
            >
              {arte.url && <Avatar url={arte.url} name={b.name} size={22} />}
              <span className="max-w-[12rem] truncate">{b.name.replace(/\s*\(.*\)$/, '')}</span>
              {ocultos?.has(b.id) && <span className="text-[10px] uppercase text-orange-400/50">oculto</span>}
              <span className={b.hp.current <= b.hp.max * 0.2 ? 'text-red-300' : 'text-orange-400/70'}>
                {b.hp.current}/{b.hp.max}
              </span>
            </button>
          )
        })}
      </div>
      <CriaturaEmJogo key={aberto.id} table={table} npc={aberto} mesa={mesa} scene={scene} onResolveNow={onResolveNow} />
      <p className="text-[11px] text-orange-400/50">A ficha some sozinha quando o bicho chega a 0 PV.</p>
    </div>
  )
}
