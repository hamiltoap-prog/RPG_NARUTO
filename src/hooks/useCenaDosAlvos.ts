import { useEffect, useMemo, useState } from 'react'
import { listenScene, listenSceneOcultas } from '../lib/store'
import type { Scene, SceneToken } from '../types'

/**
 * A cena como a lista de alvos precisa ver.
 *
 * O jogador recebe só as peças à vista. O mestre recebe também as ocultas:
 * a criatura escondida no mapa está na cena, e o mestre pode mirar nela (ou
 * fazer ela mirar em alguém).
 */
export function useCenaDosAlvos(tableId: string, comOcultas: boolean): Scene | null {
  const [scene, setScene] = useState<Scene | null>(null)
  const [ocultas, setOcultas] = useState<SceneToken[]>([])
  useEffect(() => listenScene(tableId, setScene), [tableId])
  useEffect(() => {
    if (!comOcultas) {
      setOcultas([])
      return
    }
    return listenSceneOcultas(tableId, setOcultas)
  }, [tableId, comOcultas])
  return useMemo(() => juntarOcultas(scene, ocultas), [scene, ocultas])
}

/** A cena com as peças ocultas junto (para o mestre). */
export function juntarOcultas(scene: Scene | null, ocultas: SceneToken[]): Scene | null {
  if (!scene || ocultas.length === 0) return scene
  return { ...scene, tokens: [...(scene.tokens ?? []), ...ocultas] }
}
