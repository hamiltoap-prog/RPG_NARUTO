import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Badge } from './ui'
import { Icone } from './Icone'
import { CriaturaEmJogo } from './CriaturaEmJogo'
import { TemporariaDoMestre } from './CompanionPanel'
import { resolverCast } from './JutsuCastPanel'
import { PlayerView } from '../pages/PlayerView'
import type { Character, Companion, GameTable, NPC, Scene } from '../types'

const TIPO_DA_TEMPORARIA = { clone: 'clone', summon: 'invocação', puppet: 'marionete' } as const

/**
 * A ficha de quem está no mapa, numa janela flutuante da tela de jogo.
 *
 * O mestre clica na peça, escolhe "Ficha" e faz a ação dali — atacar, lançar
 * jutsu, mexer no PV — sem sair do mapa. Serve para personagem (de jogador ou
 * NPC de ficha completa), criatura/NPC simples e para clone, invocação e
 * marionete. Fecha e minimiza sem perder nada da cena.
 */
export function FichaFlutuante({
  table,
  refDaFicha,
  characters,
  npcs,
  companions,
  scene,
  onFechar,
  lugar = 'bottom-16 left-3 top-[9.5rem] w-[28rem] max-w-[calc(100vw-1.5rem)]',
}: {
  table: GameTable
  /** "character:id", "npc:id" ou "companion:id". */
  refDaFicha: string
  characters: Character[]
  npcs: NPC[]
  companions: Companion[]
  /** A cena com as ocultas: diz quem pode ser alvo. */
  scene: Scene | null
  onFechar: () => void
  /** Onde a janela fica (classes de posição e largura). Padrão: à esquerda da tela de jogo. */
  lugar?: string
}) {
  const [minimizada, setMinimizada] = useState(false)
  const [tipo, id] = refDaFicha.split(':')
  const mesa = { characters, npcs, companions }
  const personagem = tipo === 'character' ? characters.find((c) => c.id === id) : undefined
  const criatura = tipo === 'npc' ? npcs.find((n) => n.id === id) : undefined
  const temporaria = tipo === 'companion' ? companions.find((c) => c.id === id) : undefined
  const ficha = personagem ?? criatura ?? temporaria
  const resolverAgora = (cast: Parameters<typeof resolverCast>[1]) => resolverCast(table, cast, mesa, table.gmName).then(() => undefined)

  const rotulo = personagem
    ? personagem.isNPC
      ? 'NPC'
      : `jogador · nível ${personagem.level}`
    : criatura
      ? 'criatura / NPC'
      : temporaria
        ? `${TIPO_DA_TEMPORARIA[temporaria.kind]} de ${temporaria.ownerName}`
        : ''

  if (minimizada) {
    return (
      <button
        className="plaque fixed bottom-16 left-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-sm px-3 py-1.5 text-xs text-orange-100 shadow-lg"
        onClick={() => setMinimizada(false)}
        data-ficha-minimizada
      >
        <Icone nome="pergaminho" className="text-[color:var(--orange)]" />
        Ficha · <b className="text-white">{ficha?.name ?? '?'}</b>
        {ficha && (
          <span className="text-orange-300/70">
            PV {ficha.hp.current}/{ficha.hp.max}
          </span>
        )}
      </button>
    )
  }

  return (
    <div
      className={`plaque fixed z-40 flex flex-col rounded-lg text-sm shadow-2xl ${lugar}`}
      data-ficha-flutuante={ficha?.name ?? ''}
    >
      <div className="flex items-center gap-2 border-b border-[color:var(--line)] px-3 py-2">
        {ficha && <Avatar url={ficha.imageUrl} video={'videoUrl' in ficha ? ficha.videoUrl : undefined} name={ficha.name} size={28} />}
        <span className="min-w-0 truncate font-display text-sm uppercase tracking-[0.1em] text-white">{ficha?.name ?? 'Ficha'}</span>
        {rotulo && <Badge>{rotulo}</Badge>}
        <span className="ml-auto flex shrink-0 items-center gap-1">
          {personagem && (
            <Link
              to={`/t/${table.id}?ficha=${personagem.id}`}
              className="rounded-sm px-1.5 py-1 text-[11px] text-orange-300 hover:text-white"
              title="Abrir a ficha inteira no painel"
            >
              ficha completa
            </Link>
          )}
          <button className="rounded-sm px-1.5 py-1 text-orange-300 hover:text-white" title="Minimizar" onClick={() => setMinimizada(true)} data-minimizar-ficha>
            <Icone nome="menos" />
          </button>
          <button className="rounded-sm px-1.5 py-1 text-orange-300 hover:text-white" title="Fechar" onClick={onFechar} data-fechar-ficha>
            <Icone nome="fechar" />
          </button>
        </span>
      </div>
      <div className="flex flex-col gap-3 overflow-y-auto p-3">
        {!ficha && <p className="text-xs text-orange-300/60">Esta ficha não está mais na mesa.</p>}
        {personagem && <PlayerView key={personagem.id} table={table} characterId={personagem.id} asGM naJanela />}
        {criatura && <CriaturaEmJogo key={criatura.id} table={table} npc={criatura} mesa={mesa} scene={scene} onResolveNow={resolverAgora} />}
        {temporaria && <TemporariaDoMestre key={temporaria.id} companion={temporaria} table={table} mesa={mesa} scene={scene} onResolveNow={resolverAgora} />}
      </div>
    </div>
  )
}
