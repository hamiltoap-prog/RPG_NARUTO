import { useEffect, useMemo, useState } from 'react'
import { EncontroEmAndamento } from './EncontroEmAndamento'
import { Button, SectionTitle } from './ui'
import { resolverCast } from './JutsuCastPanel'
import { encerrarBichosDoEncontro, listenSceneLibrary, listenSceneOcultas } from '../lib/store'
import { CENA_AVULSA, chaveDaCena, encontrosDaCena, encontrosGuardados, quemFicaNaMesa } from '../lib/cenasDosEncontros'
import type { Character, Companion, GameTable, NPC, Scene, SceneLibraryItem, SceneToken } from '../types'

/**
 * A aba Encontros da página do mestre.
 *
 * Em cima, o encontro da cena que está aberta na tela de jogo, com as fichas
 * para jogar. Embaixo, os encontros que o mestre deixou preparados (ou
 * interrompidos) em outras cenas da biblioteca: voltam ao mapa quando a cena
 * for aberta — ver lib/cenasDosEncontros.
 */
export function EncontrosDaMesa({
  table,
  npcs,
  characters,
  companions,
  scene,
}: {
  table: GameTable
  npcs: NPC[]
  characters: Character[]
  companions: Companion[]
  scene: Scene | null
}) {
  const [library, setLibrary] = useState<SceneLibraryItem[]>([])
  useEffect(() => listenSceneLibrary(table.id, setLibrary), [table.id])
  // As peças de encontro chegam ocultas: moram no documento só do mestre.
  const [ocultas, setOcultas] = useState<SceneToken[]>([])
  useEffect(() => listenSceneOcultas(table.id, setOcultas), [table.id])
  const cena = useMemo(() => (scene ? { ...scene, tokens: [...(scene.tokens ?? []), ...ocultas] } : null), [scene, ocultas])

  const daqui = encontrosDaCena(npcs, cena)
  const guardados = encontrosGuardados(npcs, cena)
  const [vendo, setVendo] = useState<string | null>(null)
  const mesa = { characters, npcs, companions }
  const onResolveNow = (cast: Parameters<typeof resolverCast>[1]) => resolverCast(table, cast, mesa, table.gmName).then(() => undefined)
  const nomeDaCena = (id: string) =>
    id === CENA_AVULSA ? 'Cena avulsa (fora da biblioteca)' : (library.find((i) => i.id === id)?.label ?? 'Cena removida da biblioteca')
  const chave = chaveDaCena(cena)

  return (
    <div className="flex flex-col gap-3" data-aba-encontros>
      <div className="plaque flex flex-col gap-2 rounded-lg p-3" data-encontro-da-cena>
        <p className="text-xs text-orange-300/80">
          Cena aberta na tela de jogo: <b className="text-orange-100">{chave === CENA_AVULSA ? 'cena avulsa (não guardada na biblioteca)' : nomeDaCena(chave)}</b>
        </p>
        {daqui.length > 0 ? (
          <EncontroEmAndamento
            table={table}
            bichos={daqui}
            mesa={mesa}
            scene={scene}
            onResolveNow={onResolveNow}
          />
        ) : (
          <p className="text-xs text-orange-300/60">
            Nenhum encontro nesta cena. Sorteie um na tela de jogo, no botão Encontro.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2" data-encontros-guardados>
        <SectionTitle>Encontros guardados em outras cenas ({guardados.length})</SectionTitle>
        {guardados.length === 0 ? (
          <p className="text-xs text-orange-300/60">
            Nenhum. Ao trocar de cena pela biblioteca, o encontro fica guardado na cena de onde saiu e volta quando ela for aberta de novo.
          </p>
        ) : (
          guardados.map((g) => (
            <div key={g.cenaId} className="flex flex-col gap-2 rounded-lg border border-[color:var(--line)] p-2" data-encontro-guardado={g.cenaId}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm text-orange-100">
                  {nomeDaCena(g.cenaId)}{' '}
                  <span className="text-xs text-orange-300/70">
                    · {g.bichos.length} {g.bichos.length > 1 ? 'fichas' : 'ficha'}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="secondary" className="px-2 py-0.5 text-[11px]" onClick={() => setVendo(vendo === g.cenaId ? null : g.cenaId)} data-ver-guardado>
                    {vendo === g.cenaId ? 'fechar' : 'ver fichas'}
                  </Button>
                  {/* Com as fichas abertas, o botão de dispensar é o do próprio bloco. */}
                  {vendo !== g.cenaId && (
                  <Button
                    variant="danger"
                    className="px-2 py-0.5 text-[11px]"
                    data-dispensar-guardado
                    onClick={async () => {
                      if (!window.confirm(`Dispensar o encontro guardado em "${nomeDaCena(g.cenaId)}"? As fichas somem (quem mora ali fica na mesa).`)) return
                      await encerrarBichosDoEncontro(table.id, g.bichos.map((b) => b.id), quemFicaNaMesa(g.bichos))
                    }}
                  >
                    dispensar
                  </Button>
                  )}
                </div>
              </div>
              {vendo === g.cenaId ? (
                <EncontroEmAndamento table={table} bichos={g.bichos} mesa={mesa} scene={scene} onResolveNow={onResolveNow} titulo="Encontro guardado" />
              ) : (
                <div className="flex flex-wrap gap-1 text-xs text-orange-300/80">
                  {g.bichos.map((b) => (
                    <span key={b.id} className="rounded-sm border border-[color:var(--line)] px-1.5 py-0.5">
                      {b.name.replace(/\s*\(.*\)$/, '')} · {b.hp.current}/{b.hp.max}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
