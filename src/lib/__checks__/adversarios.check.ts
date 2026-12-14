import { adversariosNaFicha } from '../adversarios'
import type { NPC } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const npc = (id: string, visible: boolean) => ({ id, name: id, visible }) as NPC
const npcs = [npc('zabuza', true), npc('haku', true), npc('oro', false)]
const nomes = (l: NPC[]) => l.map((n) => n.id).join()

ok(adversariosNaFicha(npcs, { combatActive: false, combatOrder: [] }, false).length === 0, 'fora de combate o jogador não vê adversário nenhum')
ok(adversariosNaFicha(npcs, null, false).length === 0, 'sem mesa: nada')
const luta = { combatActive: true, combatOrder: [{ ref: 'npc:zabuza', name: 'Zabuza', initiative: 12 }, { ref: 'npc:oro', name: 'Oro', initiative: 9 }, { ref: 'character:naruto', name: 'Naruto', initiative: 15 }] }
ok(nomes(adversariosNaFicha(npcs, luta, false)) === 'zabuza', 'em combate: só quem está na luta e já foi revelado')
ok(nomes(adversariosNaFicha(npcs, { combatActive: false, combatOrder: luta.combatOrder }, false)) === '', 'ordem que sobrou de um combate encerrado não conta')
ok(nomes(adversariosNaFicha(npcs, { combatActive: false, combatOrder: [] }, true)) === 'zabuza,haku', 'o mestre continua vendo os visíveis')
console.log('adversarios: OK')
