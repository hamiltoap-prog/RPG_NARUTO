/**
 * Checagem dos tipos de loja (data/lojas.ts, lib/lojas.ts).
 * Rodar: npm run check
 */
import { ARMORS, GEAR, WEAPONS } from '../../data/equipment'
import { LOJAS, lojaPorId } from '../../data/lojas'
import { TIPOS_DE_GENTE } from '../../data/genteComum'
import { forjadoNaLoja, vitrineDaLoja } from '../lojas'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

const categorias: Record<'armas' | 'armaduras' | 'itens', Set<string>> = {
  armas: new Set(WEAPONS.map((w) => w.category)),
  armaduras: new Set(ARMORS.map((a) => a.category)),
  itens: new Set(GEAR.map((g) => g.category)),
}
const nomes = {
  armas: new Set(WEAPONS.map((w) => w.name)),
  armaduras: new Set(ARMORS.map((a) => a.name)),
  itens: new Set(GEAR.map((g) => g.name)),
}

// 1. Toda prateleira aponta para coisas que existem no catálogo.
ok(new Set(LOJAS.map((l) => l.id)).size === LOJAS.length, 'ids de loja sem repetir')
for (const l of LOJAS) {
  if (l.quem) ok(TIPOS_DE_GENTE.some((t) => t.id === l.quem), `${l.nome}: quem atende (${l.quem}) existe na Gente comum`)
  for (const k of ['armas', 'armaduras', 'itens'] as const) {
    const p = l[k]
    if (!p || p === 'tudo') continue
    for (const c of p.categorias ?? []) ok(categorias[k].has(c), `${l.nome}: categoria "${c}" existe em ${k}`)
    for (const n of p.nomes ?? []) ok(nomes[k].has(n), `${l.nome}: "${n}" existe em ${k}`)
  }
  const v = vitrineDaLoja(l.id)
  ok(v.armas.length + v.armaduras.length + v.itens.length > 0, `${l.nome} vende alguma coisa`)
}

// 2. Loja completa = o manual inteiro; as outras, menos.
const completa = vitrineDaLoja('completa')
ok(completa.armas.length === WEAPONS.length && completa.armaduras.length === ARMORS.length && completa.itens.length === GEAR.length, 'loja completa vende tudo')
ok(vitrineDaLoja(undefined).itens.length === GEAR.length, 'sem tipo = loja completa (mesas antigas)')
const tam = (id: Parameters<typeof vitrineDaLoja>[0]) => {
  const v = vitrineDaLoja(id)
  return v.armas.length + v.armaduras.length + v.itens.length
}
for (const l of LOJAS) if (l.id !== 'completa') ok(tam(l.id) < tam('completa'), `${l.nome} é menor que a loja completa`)
ok(tam('ambulante') < tam('caravana'), 'ambulante tem menos que a caravana')

// 3. O que cada uma tem de característico.
const boticario = vitrineDaLoja('boticario')
ok(boticario.itens.some((g) => g.name === 'Veneno Básico') && boticario.itens.some((g) => g.name === 'Pílula de Sangue'), 'boticário: venenos e pílulas')
ok(boticario.armas.length === 0 && boticario.armaduras.length === 0, 'boticário não vende armas nem armaduras')
const armas = vitrineDaLoja('armas-ninja')
ok(armas.armas.some((w) => w.name === 'Kunai') && armas.itens.some((g) => g.name === 'Selos Explosivos'), 'loja de armas: kunai e selos explosivos')
ok(!armas.armaduras.some((a) => a.category === 'Pesada'), 'loja de armas ninja sem armadura pesada')
ok(vitrineDaLoja('ferreiro').armaduras.some((a) => a.category === 'Pesada'), 'ferreiro tem armadura pesada')
ok(vitrineDaLoja('contrabandista').itens.some((g) => g.category === 'Pergaminhos de Jutsu'), 'mercado negro vende pergaminhos de jutsu')
ok(lojaPorId('nao-existe').id === 'completa', 'loja desconhecida cai na completa')

// 4. Item forjado.
ok(forjadoNaLoja({}, 'boticario'), 'forjado sem lojas marcadas aparece em todas')
ok(forjadoNaLoja({ lojas: ['ferreiro'] }, 'ferreiro') && !forjadoNaLoja({ lojas: ['ferreiro'] }, 'boticario'), 'forjado só nas lojas marcadas')
ok(forjadoNaLoja({ lojas: ['ferreiro'] }, 'completa'), 'a loja completa mostra todos os forjados')

console.log(`lojas: tudo certo (${LOJAS.length} tipos)`)
