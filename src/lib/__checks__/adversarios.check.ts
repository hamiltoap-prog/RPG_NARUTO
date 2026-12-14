import { adversariosNaFicha, refsNaCena } from '../adversarios'
import type { NPC, Scene } from '../../types'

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

// Peça à vista na cena basta: a criatura do bestiário nasce com a ficha não
// revelada, mas o grupo está vendo a peça dela.
const peca = (refId: string, extra: object = {}) => ({ id: 't-' + refId, refType: 'npc', refId, x: 0.1, y: 0.1, onBoard: true, ...extra })
const cena = { revealed: true, tokens: [peca('oro'), peca('haku', { oculta: true })] } as unknown as Scene
ok(nomes(adversariosNaFicha(npcs, luta, false, cena)) === 'zabuza,oro', 'em combate: entra quem tem peça à vista, mesmo com a ficha não revelada')
ok([...refsNaCena(cena, false)].join() === 'npc:oro', 'jogador: a peça oculta não conta')
ok([...refsNaCena(cena, true)].join() === 'npc:oro,npc:haku', 'mestre: a oculta conta')
ok(refsNaCena({ ...cena, revealed: false } as Scene, true).size === 0, 'cena fora do ar: ninguém')
const nevoa = { ...cena, fog: { enabled: true, cols: 2, rows: 2, cells: '0111' } } as unknown as Scene
ok(refsNaCena(nevoa, false).size === 0 && refsNaCena(nevoa, true).size === 2, 'debaixo da névoa: só o mestre')
console.log('adversarios: OK')
