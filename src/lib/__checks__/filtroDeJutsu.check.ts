import { allJutsus } from '../jutsuCatalog'
import { elementoDoJutsu, filtrarJutsus, ordenarJutsus, rankDoJutsu, tipoDoJutsu, SEM_ELEMENTO, TIPO_CLA } from '../filtroDeJutsu'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const todos = allJutsus()

ok(tipoDoJutsu({ category: 'Ninjutsu - Estilo Fogo' }) === 'Ninjutsu', 'estilo fogo é Ninjutsu')
ok(elementoDoJutsu({ category: 'Ninjutsu - Estilo Relâmpago' }) === 'Relâmpago', 'elemento Relâmpago')
ok(tipoDoJutsu({ category: 'Jutsu de Clã', clanId: 'uchiha' }) === TIPO_CLA, 'clã')
ok(rankDoJutsu({ rank: 'Rank C' }) === 'C' && rankDoJutsu({ rank: 'Rank-C' }) === 'C', '"Rank C" e "Rank-C" são o mesmo')

// Todo jutsu cai em algum tipo e algum rank conhecido.
ok(todos.every((j) => /^[EDCBAS]$/.test(rankDoJutsu(j))), 'todo jutsu tem rank de E a S')
const gen = filtrarJutsus(todos, { tipo: 'Genjutsu' })
ok(gen.length === 91 && gen.every((j) => j.category === 'Genjutsu'), 'filtro Genjutsu: ' + gen.length)
const fogo = filtrarJutsus(todos, { tipo: 'Ninjutsu', elemento: 'Fogo' })
ok(fogo.length === 44, 'Ninjutsu de Fogo: ' + fogo.length)
const semEl = filtrarJutsus(todos, { tipo: 'Ninjutsu', elemento: SEM_ELEMENTO })
ok(semEl.length === 90, 'Ninjutsu sem elemento: ' + semEl.length)
const uchiha = filtrarJutsus(todos, { tipo: TIPO_CLA, cla: 'uchiha' })
ok(uchiha.length > 0 && uchiha.every((j) => j.clanId === 'uchiha'), 'clã Uchiha')
ok(filtrarJutsus(todos, { tipo: 'Taijutsu', rank: 'S' }).every((j) => j.category === 'Taijutsu' && rankDoJutsu(j) === 'S'), 'Taijutsu rank S')
const busca = filtrarJutsus(todos, { busca: 'substituicao' })
ok(busca.some((j) => j.name === 'TÉCNICA DE SUBSTITUIÇÃO'), 'busca sem acento acha a Substituição')
const ord = ordenarJutsus(busca, 'substituicao')
ok(ord[0].name.includes('SUBSTITUI'), 'quem casa pelo nome vem primeiro: ' + ord[0].name)
ok(filtrarJutsus(todos, { busca: 'zzzzqqq' }).length === 0, 'busca sem resultado')

console.log('filtroDeJutsu: OK')
