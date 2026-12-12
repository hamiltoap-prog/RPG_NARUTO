/**
 * Checagem do sorteio de encontros (lib/encontros) e do encaixe das peças
 * perto do grupo (sceneGeometry.vagasPerto). Rodar: npm run check
 */
import {
  FAUNA_DAS_REGIOES,
  REGIOES,
  REGIOES_DO_PAIS,
  bandoNoRank,
  chaveDoBicho,
  faunaPossivel,
  mudarRank,
  nivelMedio,
  rankDoGrupo,
  ranksDoBando,
  resumoDoBando,
  sortearEncontro,
} from '../encontros'
import { familiaDoBicho, gerarCriatura } from '../criaturaRapida'
import { especieDaTribo } from '../especies'
import { rngComSemente } from '../npcRapido'
import { pecasSobrepoem, vagasPerto } from '../sceneGeometry'
import { PAISES } from '../../data/mundo'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// 1. Todo bicho da fauna tem ficha e a espécie existe na tribo.
for (const r of REGIOES) {
  const fauna = FAUNA_DAS_REGIOES[r.id]
  // Cidade e estrada são terra de gente: pouco bicho de propósito.
  ok(fauna.length >= (r.id === 'cidade' || r.id === 'estrada' ? 2 : 4), `região ${r.id} com pouca fauna`)
  for (const x of fauna) {
    ok(Boolean(familiaDoBicho(x.familiaId)), `${r.id}: família ${x.familiaId} sem ficha`)
    if (x.especie) ok(especieDaTribo(x.familiaId, x.especie)?.id === x.especie, `${r.id}: espécie ${x.especie} não é de ${x.familiaId}`)
    ok(x.bando[0] >= 1 && x.bando[0] <= x.bando[1] && x.bando[1] <= 6, `${r.id}: bando estranho em ${chaveDoBicho(x)}`)
    ok(Boolean(gerarCriatura({ familiaId: x.familiaId, especie: x.especie, rank: 'C', kind: 'animal' })), `${chaveDoBicho(x)} não gera ficha`)
  }
}

// 2. Todo país tem regiões, e cada bicho típico aparece em alguma delas.
for (const p of PAISES) {
  const info = REGIOES_DO_PAIS[p.id]
  ok(Boolean(info && info.regioes.length > 0), `país ${p.id} sem regiões`)
  for (const t of info.tipicos) {
    const existe = info.regioes.some((r) => FAUNA_DAS_REGIOES[r].some((x) => x.familiaId === t || chaveDoBicho(x) === t))
    ok(existe, `país ${p.id}: típico ${t} não aparece nas regiões dele`)
  }
}

// 3. Rank pelo nível do grupo, ajuste e bando.
ok(rankDoGrupo(1) === 'D' && rankDoGrupo(3) === 'D' && rankDoGrupo(4) === 'C' && rankDoGrupo(6) === 'B' && rankDoGrupo(8) === 'A' && rankDoGrupo(12) === 'S', 'rank do grupo')
ok(mudarRank('D', -1) === 'D' && mudarRank('S', 2) === 'S' && mudarRank('C', 1) === 'B', 'mudar rank')
ok(bandoNoRank([2, 5], 'D').join() === '2,5' && bandoNoRank([2, 5], 'B').join() === '1,3' && bandoNoRank([2, 5], 'S').join() === '1,1', 'bando por rank')
ok(nivelMedio([]) === 1 && nivelMedio([3, 4, 6]) === 4, 'nível médio')

// 4. Chance: 0 nunca, 100 sempre, forçar ignora.
const rng = rngComSemente(5)
for (let i = 0; i < 50; i++) {
  ok(sortearEncontro({ regiao: 'floresta', nivelDoGrupo: 3, chance: 0, rng }) === null, 'chance 0 deu encontro')
  ok(sortearEncontro({ regiao: 'floresta', nivelDoGrupo: 3, chance: 100, rng }) !== null, 'chance 100 sem encontro')
  ok(sortearEncontro({ regiao: 'floresta', nivelDoGrupo: 3, chance: 0, forcar: true, rng }) !== null, 'forçar sem encontro')
}
let vezes = 0
for (let i = 0; i < 2000; i++) if (sortearEncontro({ regiao: 'mar', nivelDoGrupo: 2, chance: 50, rng })) vezes++
ok(vezes > 880 && vezes < 1120, `chance 50% deu ${vezes}/2000`)

// 5. Um bicho só por encontro, bando no tamanho do rank, ranks perto do base.
for (let i = 0; i < 500; i++) {
  const ajuste = (i % 5) - 2
  const e = sortearEncontro({ regiao: REGIOES[i % REGIOES.length].id, nivelDoGrupo: 5, ajuste, forcar: true, rng })!
  const base = mudarRank('C', ajuste)
  ok(e.rankBase === base, 'rank base com ajuste')
  const bicho = FAUNA_DAS_REGIOES[REGIOES[i % REGIOES.length].id].find((x) => x.familiaId === e.familiaId && x.especie === e.especie)!
  const [min, max] = bandoNoRank(bicho.bando, base)
  ok(e.individuos.length >= min && e.individuos.length <= max, `bando fora do tamanho (${e.individuos.length} de ${min}-${max})`)
  if (base === 'S') ok(e.individuos.length === 1, 'Rank S com mais de um')
  const alfas = e.individuos.filter((x) => x.alfa)
  ok(alfas.length <= 1, 'mais de um alfa')
  for (const x of e.individuos) {
    const d = 'DCBAS'.indexOf(x.rank) - 'DCBAS'.indexOf(base)
    ok(x.alfa ? d === 1 : d === 0 || d === -1, 'rank do indivíduo longe do base')
  }
  ok(e.individuos.some((x) => x.rank === base) || e.individuos.some((x) => x.alfa), 'nenhum no rank pedido')
}
const bando = ranksDoBando(rngComSemente(1), 'D', 4)
ok(bando.every((x) => x.rank === 'D' || x.alfa), 'Rank D não desce')
ok(/Rank/.test(resumoDoBando([{ rank: 'C' }, { rank: 'C' }, { rank: 'B', alfa: true }])), 'resumo')

// 6. Bicho tirado não aparece; tudo tirado = nada.
const semLobo = ['cachorro-lobo:lobo']
for (let i = 0; i < 300; i++) {
  const e = sortearEncontro({ regiao: 'neve', nivelDoGrupo: 2, forcar: true, fora: semLobo, rng })!
  ok(chaveDoBicho(e) !== 'cachorro-lobo:lobo', 'lobo tirado apareceu')
}
const todos = FAUNA_DAS_REGIOES.deserto.map(chaveDoBicho)
ok(sortearEncontro({ regiao: 'deserto', nivelDoGrupo: 2, forcar: true, fora: todos, rng }) === null, 'região vazia deu encontro')

// 7. Bicho típico do país aparece mais.
ok(faunaPossivel('floresta', 'fogo').find((x) => x.familiaId === 'cervo')!.tipico, 'cervo é típico do Fogo')
// Cervo (típico do Fogo) contra lobo (não é): a razão entre eles tem de crescer.
const razao = (pais?: string) => {
  const r = rngComSemente(9)
  let cervo = 0
  let lobo = 0
  for (let i = 0; i < 4000; i++) {
    const e = sortearEncontro({ regiao: 'floresta', pais, nivelDoGrupo: 2, forcar: true, rng: r })!
    if (e.familiaId === 'cervo') cervo++
    if (e.especie === 'lobo') lobo++
  }
  return cervo / Math.max(1, lobo)
}
ok(razao('fogo') > razao(undefined) * 2, 'típico do país não pesou')

// 8. Mesma semente, mesmo encontro.
const a = sortearEncontro({ regiao: 'montanha', nivelDoGrupo: 7, chance: 100, rng: rngComSemente(42) })
const b = sortearEncontro({ regiao: 'montanha', nivelDoGrupo: 7, chance: 100, rng: rngComSemente(42) })
ok(JSON.stringify(a) === JSON.stringify(b), 'semente não repete')

// 9. Peças perto do grupo: dentro do mapa, sem sobrepor, a 3+ quadrados do centro.
const columns = 20
const aspect = 1
const grupo = [
  { x: 0.475, y: 0.475, squares: 1 },
  { x: 0.525, y: 0.475, squares: 1 },
]
const tamanhos = [4, 1, 1, 2, 3, 1]
const vagas = vagasPerto({ x: 0.5, y: 0.475 }, tamanhos, grupo, columns, aspect)
ok(vagas.length === tamanhos.length, 'vagas a menos')
const postas = vagas.map((v, i) => ({ ...v, squares: tamanhos[i] }))
for (let i = 0; i < postas.length; i++) {
  const p = postas[i]
  const meio = (p.squares / columns) / 2
  ok(p.x - meio >= -1e-6 && p.x + meio <= 1 + 1e-6 && p.y - meio >= -1e-6 && p.y + meio <= 1 + 1e-6, `peça ${i} fora do mapa`)
  for (const g of grupo) ok(!pecasSobrepoem(p, g, columns, aspect), `peça ${i} em cima do grupo`)
  for (let j = i + 1; j < postas.length; j++) ok(!pecasSobrepoem(p, postas[j], columns, aspect), `peças ${i} e ${j} sobrepostas`)
  // Folga até o personagem mais perto: pelo menos 1 quadrado vazio, e não
  // muito longe (é "perto do grupo").
  const folga = Math.min(...grupo.map((g) => Math.max(Math.abs(p.x - g.x), Math.abs(p.y - g.y)) * columns - (p.squares + g.squares) / 2))
  ok(folga >= 1 - 1e-6 && folga <= 6, `peça ${i} longe/perto demais (folga de ${folga.toFixed(1)} quadrados)`)
}

console.log('sorteio de encontros: ok')
