/**
 * Checagem da ficha jogável da criatura (lib/fichaDaCriatura): o bicho do
 * encontro chega à mesa com perícias, resistências, deslocamento e
 * características roláveis. Rodar: npm run check
 */
import { gerarCriatura } from '../criaturaRapida'
import { npcDaCriatura } from '../bestiario'
import { bonusDeResistencia, lerCriatura, modificadorDa } from '../fichaDaCriatura'
import { rngComSemente } from '../npcRapido'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

const f = gerarCriatura({ familiaId: 'cachorro-lobo', especie: 'lobo', rank: 'B', kind: 'animal', rng: rngComSemente(3) })!
const npc = { ...npcDaCriatura({ ...f, id: 'x', tableId: 'm', createdAt: 1 }, 'm'), id: 'n' }
ok(npc.skills === f.skills && npc.specialFeatures === f.specialFeatures, 'NPC leva perícias e características')
ok(npc.proficiencyBonus === 4, `proficiência pelo nível 6 = 4 (${npc.proficiencyBonus})`)
const l = lerCriatura(npc)
ok(l.deslocamento === '9m', 'deslocamento ' + l.deslocamento)
ok(l.resistencias.join() === 'dexterity,intelligence', 'resistências ' + l.resistencias.join())
const perc = l.pericias.find((p) => p.nome === 'Percepção')!
ok(Boolean(perc) && perc.atributo === 'wisdom' && perc.bonus === modificadorDa(npc, 'wisdom') + 4, 'Percepção com Sabedoria + proficiência')
ok(l.pericias.some((p) => p.nome === 'Atletismo') && l.pericias.some((p) => p.nome === 'Intuição'), 'outras perícias')
ok(l.sentidos.some((s) => s.startsWith('Visão no Escuro')) && l.sentidos.includes('Olfato Aguçado'), 'sentidos: ' + l.sentidos.join(' | '))
ok(bonusDeResistencia(npc, l, 'dexterity') === modificadorDa(npc, 'dexterity') + 4, 'resistência proficiente soma proficiência')
ok(bonusDeResistencia(npc, l, 'strength') === modificadorDa(npc, 'strength'), 'resistência comum é só o modificador')
ok(l.caracteristicas.some((c) => c.titulo === 'Uivo') && l.caracteristicas.every((c) => c.texto.length > 0), 'características: ' + l.caracteristicas.map((c) => c.titulo).join(', '))

// Ficha antiga (sem os campos novos): características saem do texto dos ataques.
const antiga = { ...npc, skills: undefined, specialFeatures: undefined }
const la = lerCriatura(antiga)
ok(la.pericias.length === 0 && la.caracteristicas.some((c) => c.titulo === 'Uivo'), 'ficha antiga ainda mostra as características')

// Todas as famílias e ranks leem sem perder resistência nem deslocamento.
for (const fam of ['urso', 'tigre-le-o', 'enxame-de-insetos', 'escorpiao', 'polvo', 'falc-o-aves-predadoras']) {
  for (const r of ['D', 'S'] as const) {
    const g = gerarCriatura({ familiaId: fam, rank: r, kind: 'animal' })!
    const lido = lerCriatura({ ...npcDaCriatura({ ...g, id: 'x', tableId: 'm', createdAt: 1 }, 'm') })
    ok(lido.resistencias.length >= 1, `${fam} ${r}: resistências`)
    ok(Boolean(lido.deslocamento), `${fam} ${r}: deslocamento`)
    ok(lido.pericias.length >= 1, `${fam} ${r}: perícias`)
  }
}

// Gente comum escreve as perícias numa linha só, com o bônus já somado.
{
  const gente = lerCriatura({ skills: 'Atletismo +6, Intimidação +2, Percepção +4', attributes: undefined, modifiers: undefined, level: 3 } as never)
  ok(gente.pericias.map((p) => `${p.nome}${p.bonus}`).join() === 'Atletismo6,Intimidação2,Percepção4', 'gente comum: perícias numa linha, com o bônus escrito')
  ok(gente.sentidos.length === 0, 'gente comum: perícia não vira "sentido"')
}

console.log('ficha jogável da criatura: ok')
