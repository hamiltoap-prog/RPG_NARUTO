import {
  FAMILIAS,
  RANKS_DE_CRIATURA,
  caracteristicasDaFicha,
  caracteristicasNoRank,
  familiaDoBicho,
  gerarCriatura,
  jutsusPossiveis,
} from '../criaturaRapida'
import { npcDaCriatura } from '../bestiario'
import { rngComSemente } from '../npcRapido'
import { JUTSU_CATALOG } from '../../data/jutsus'
import type { BestiaryEntry } from '../../types'

const ok = (c: boolean, m: string) => { if (!c) throw new Error('FALHOU: ' + m) }

// --- As tabelas: 17 tribos do manual + 6 da casa, cinco ranks cada
ok(FAMILIAS.length === 23, `23 famílias, achei ${FAMILIAS.length}`)
for (const f of FAMILIAS) {
  const l = f.progressao?.linhas ?? []
  ok(l.map((x) => x.rank).join('') === 'DCBAS', `${f.ficha.id}: ranks D a S`)
  ok(l.map((x) => x.nivel).join(',') === '2,4,6,8,10', `${f.ficha.id}: níveis 2 a 10`)
  ok(Object.keys(l[0].jutsus).length === 0, `${f.ficha.id}: Rank D sem jutsu`)
  // Toda característica da tabela existe no texto da tribo
  const blocos = caracteristicasDaFicha(f.ficha.specialFeatures)
  for (const r of RANKS_DE_CRIATURA) {
    const valendo = caracteristicasNoRank(f, r)
    ok(valendo.length >= 1 && valendo.length <= blocos.length, `${f.ficha.id} ${r}: características`)
  }
  const tudo = caracteristicasNoRank(f, 'S')
  ok(tudo.length === blocos.length, `${f.ficha.id}: no Rank S vale tudo (${tudo.length}/${blocos.length})`)
  ok(caracteristicasNoRank(f, 'D').length < blocos.length, `${f.ficha.id}: no Rank D não vale tudo`)
  // O catálogo tem jutsus bastantes para o que a tabela pede
  for (const linha of l)
    for (const [r, n] of Object.entries(linha.jutsus)) {
      const tem = jutsusPossiveis(f.progressao.filtros, r as 'D').length
      ok(tem >= (n ?? 0), `${f.ficha.id} ${linha.rank}: pede ${n} Rank-${r}, catálogo tem ${tem}`)
    }
}

// --- Urso Rank B, conferido à mão
{
  const urso = gerarCriatura({ familiaId: 'urso', rank: 'B', rng: rngComSemente(7) })!
  ok(urso.size === 'G', 'urso B é Grande')
  ok(urso.attributes!.strength === 18 && urso.attributes!.constitution === 20, 'atributos da tabela')
  // CA = 6 + (−1 Grande) + 1 (DES 13) + 4 (proficiência no nível 6)
  ok(urso.armorClass === 10, `CA 10, deu ${urso.armorClass}`)
  ok(urso.hp.max === 39, `PV 6d12 pela média = 39, deu ${urso.hp.max}`)
  ok(urso.chakra!.max === 21, `chakra 6d6 pela média = 21, deu ${urso.chakra!.max}`)
  ok(urso.resistancePoints === 16, 'PR do Grande')
  ok(urso.jutsus!.length === 3, `3 jutsus (2 D + 1 C), deu ${urso.jutsus!.length}`)
  const doCatalogo = urso.jutsus!.map((j) => JUTSU_CATALOG.find((c) => c.name === j.name)!)
  ok(doCatalogo.every((c) => /Libera[çc][ãa]o de Terra/i.test(c.keywords)), 'jutsus de Liberação de Terra')
  ok(new Set(urso.jutsus!.map((j) => j.name)).size === 3, 'sem jutsu repetido')
  ok(urso.specialFeatures.includes('Resistência Bestial') && !urso.specialFeatures.includes('Selvageria Primal'), 'características até o Rank B')
  ok(urso.imageUrl === '/bestiario/urso-2.webp', `Grande → urso-2, deu ${urso.imageUrl}`)
  ok(urso.name === 'Urso (Rank B · Guardião)', urso.name)

  // Vira NPC com o dano somando o modificador de Força (18 → +4)
  const npc = npcDaCriatura({ ...urso, id: 'x', tableId: 't', createdAt: 1 } as BestiaryEntry, 't')
  ok(npc.attacks!.every((a) => a.damage === '1d12+4'), 'dano: dado do Grande + modificador de Força: ' + npc.attacks!.map((a) => a.damage))
  ok(npc.summonSize === 'G' && npc.level === 6 && npc.jutsus!.length === 3, 'NPC leva tamanho, nível e jutsus')
}

// --- Rank D: nada de jutsu; espécie e tamanho trocado
{
  const lobo = gerarCriatura({ familiaId: 'cachorro-lobo', especie: 'lobo', rank: 'D', kind: 'animal' })!
  ok(lobo.jutsus!.length === 0, 'Rank D sem jutsu')
  ok(lobo.name === 'Lobo (Rank D · Soldado)' && lobo.kind === 'animal', lobo.name)
  const grande = gerarCriatura({ familiaId: 'cachorro-lobo', especie: 'lobo', rank: 'D', tamanho: 'GG' })!
  ok(grande.size === 'GG' && grande.imageUrl === '/bestiario/lobo-2.webp' && grande.resistancePoints === 20, 'tamanho trocado pelo mestre manda')
  const npc = npcDaCriatura({ ...lobo, id: 'x', tableId: 't', createdAt: 1 } as BestiaryEntry, 't')
  ok(npc.summonSize === 'M', 'bicho selvagem também usa o subsistema de tamanho')
}

// --- Fauna da casa (com imagem própria desde a segunda leva)
{
  const croc = gerarCriatura({ familiaId: 'crocodilo', rank: 'A', rng: rngComSemente(3) })!
  ok(croc.imageUrl === '/bestiario/crocodilo-3.webp', 'crocodilo Enorme → imagem 3: ' + croc.imageUrl)
  ok(croc.size === 'E' && croc.jutsus!.length === 3, 'crocodilo A: Enorme, 3 jutsus')
  ok(croc.specialFeatures.includes('Giro da Morte') && !croc.specialFeatures.includes('Ápice'), 'características até o A')
  ok(familiaDoBicho('crocodilo')!.origem === 'casa', 'é da casa')
}

// --- Mesmo sorteio, mesma ficha
{
  const a = gerarCriatura({ familiaId: 'tigre-le-o', rank: 'S', rng: rngComSemente(11) })!
  const b = gerarCriatura({ familiaId: 'tigre-le-o', rank: 'S', rng: rngComSemente(11) })!
  ok(JSON.stringify(a.jutsus!.map((j) => j.name)) === JSON.stringify(b.jutsus!.map((j) => j.name)), 'semente repete o sorteio')
}

console.log('criação rápida de criatura: ok')
