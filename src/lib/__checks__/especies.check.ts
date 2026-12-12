import { SUMMON_BESTIARY } from '../../data/summons'
import { FAUNA_DA_CASA } from '../../data/faunaDaCasa'
import { buildSummon } from '../companions'
import { npcDaCriatura } from '../bestiario'
import {
  ARTE_DAS_TRIBOS,
  ehImagemDoBestiario,
  especieDaTribo,
  especiesDaTribo,
  imagemDaInvocacao,
  nomeDaEspecie,
  numeroDaImagem,
  triboEhEnxame,
} from '../especies'
import { SUMMON_SIZES } from '../../types'
import { quadradosDoTamanho } from '../summon'
import { pecasSobrepoem, vagaParaPecaGrande } from '../sceneGeometry'
import type { BestiaryEntry, Character, SummonSizeKey } from '../../types'

const ok = (c: boolean, m: string) => { if (!c) throw new Error('FALHOU: ' + m) }

// --- Toda tribo do manual tem arte, e só elas
{
  const tribos = [...SUMMON_BESTIARY, ...FAUNA_DA_CASA].map((c) => c.id).sort()
  const comArte = Object.keys(ARTE_DAS_TRIBOS).sort()
  ok(JSON.stringify(tribos) === JSON.stringify(comArte), `tribos sem arte ou arte sem tribo: ${tribos} × ${comArte}`)
  for (const id of tribos) ok(especiesDaTribo(id).length > 0, `${id} tem ao menos uma espécie`)
}

// --- As imagens existem no site, uma por número, e não sobra nenhuma
{
  const modulo = 'node:fs'
  const fs = await import(modulo)
  const pasta = new URL('../../../public/bestiario/', import.meta.url)
  const noDisco = new Set<string>(fs.readdirSync(pasta))
  const esperadas = new Set<string>()
  for (const arte of Object.values(ARTE_DAS_TRIBOS))
    for (const e of arte.especies) for (let n = 1; n <= e.imagens; n++) esperadas.add(`${e.id}-${n}.webp`)
  for (const f of esperadas) ok(noDisco.has(f), `falta a imagem ${f}`)
  for (const f of noDisco) ok(esperadas.has(f), `imagem sem espécie (ou espécie marcada com 0 imagens): ${f}`)
  ok(esperadas.size === 87, `87 imagens, achei ${esperadas.size}`)
}

// --- Tamanho → número da imagem: seis tamanhos repartidos por igual
{
  const chaves = SUMMON_SIZES.map((s) => s.key) as SummonSizeKey[]
  const com = (n: number) => chaves.map((k) => numeroDaImagem(n, k)).join('')
  ok(com(3) === '112233', `3 imagens: ${com(3)}`)
  ok(com(2) === '111222', `2 imagens: ${com(2)}`)
  ok(com(1) === '111111', `1 imagem: ${com(1)}`)
  ok(numeroDaImagem(3, undefined) === 2, 'sem tamanho vale Médio')
}

// --- Espécie: escolhida, padrão e inválida
{
  ok(especieDaTribo('tigre-le-o', 'leao')?.id === 'leao', 'escolheu leão')
  ok(especieDaTribo('tigre-le-o')?.id === 'tigre', 'sem escolha, a primeira')
  ok(especieDaTribo('tigre-le-o', 'lobo')?.id === 'tigre', 'espécie de outra tribo não vale')
  ok(imagemDaInvocacao('urso', undefined, 'MN') === '/bestiario/urso-1.webp', 'urso minúsculo → 1')
  ok(imagemDaInvocacao('urso', undefined, 'GG') === '/bestiario/urso-3.webp', 'urso gigantesco → 3')
  ok(imagemDaInvocacao('boi-carneiro', 'carneiro', 'GG') === '/bestiario/carneiro-1.webp', 'carneiro só tem a 1')
  ok(imagemDaInvocacao('nao-existe', undefined, 'M') === undefined, 'tribo sem arte: sem imagem')
  ok(imagemDaInvocacao('cervo', undefined, 'M') === '/bestiario/cervo-2.webp', 'cervo médio → 2')
  ok(imagemDaInvocacao('boi-carneiro', 'cabra', 'GG') === '/bestiario/cabra-2.webp', 'cabra-montesa gigantesca → 2')
  ok(imagemDaInvocacao('enxame-de-insetos', 'libelula', 'M') === '/bestiario/libelula-1.webp', 'libélulas → 1')
  ok(imagemDaInvocacao('camelo', undefined, 'GG') === '/bestiario/camelo-1.webp', 'camelo só tem a 1')
  // Toda espécie tem imagem agora: nenhuma peça fica com as iniciais por falta de arte.
  for (const [tribo, arte] of Object.entries(ARTE_DAS_TRIBOS))
    for (const esp of arte.especies) ok(esp.imagens >= 1, `${tribo}/${esp.id} sem imagem`)
  ok(ehImagemDoBestiario('/bestiario/urso-1.webp') && !ehImagemDoBestiario('https://x/y.png'), 'reconhece a imagem padrão')
  ok(nomeDaEspecie('Tigre / Leão', 'tigre-le-o', 'leao') === 'Leão', 'nome com a espécie')
  ok(nomeDaEspecie('Urso', 'urso', undefined) === 'Urso', 'tribo de um bicho só fica com o nome')
  ok(nomeDaEspecie('Enxame de insetos', 'enxame-de-insetos', 'vespa') === 'Enxame de vespas', 'enxame diz o inseto')
  ok(triboEhEnxame('enxame-de-insetos') && !triboEhEnxame('urso'), 'só os insetos são enxame')
}

// --- A invocação do jogador nasce com a imagem certa
{
  const dono = { id: 'c1', tableId: 't1', name: 'Kiba', modifiers: {}, attributes: {} } as unknown as Character
  const lobo = buildSummon({ owner: dono, ownerUid: 'u', tribeId: 'cachorro-lobo', rankIndex: 0, size: 'E', especie: 'lobo' })!
  ok(lobo.imageUrl === '/bestiario/lobo-2.webp', `lobo enorme → lobo-2, deu ${lobo.imageUrl}`)
  ok(lobo.name.startsWith('Lobo (Rank D'), `nome com a espécie: ${lobo.name}`)
  ok(lobo.tribeId === 'cachorro-lobo' && lobo.especie === 'lobo' && !lobo.enxame, 'guarda tribo e espécie')
  const filhote = buildSummon({ owner: dono, ownerUid: 'u', tribeId: 'cachorro-lobo', rankIndex: 0, size: 'P' })!
  ok(filhote.imageUrl === '/bestiario/cachorro-1.webp' && filhote.especie === 'cachorro', 'sem espécie: cachorro pequeno')
  const vespas = buildSummon({ owner: dono, ownerUid: 'u', tribeId: 'enxame-de-insetos', rankIndex: 0, size: 'GG', especie: 'vespa' })!
  ok(vespas.enxame === true && vespas.imageUrl === '/bestiario/vespa-1.webp', 'vespas: enxame, imagem única')
  ok(vespas.name.startsWith('Enxame de vespas'), vespas.name)
  // Fauna da casa também pode ser invocada pelo jogador.
  for (const c of FAUNA_DA_CASA) {
    const inv = buildSummon({ owner: dono, ownerUid: 'u', tribeId: c.id, rankIndex: 2, size: 'G' })
    ok(Boolean(inv), `invocar ${c.id}`)
    ok(inv!.name.startsWith(c.name) && inv!.imageUrl?.startsWith(`/bestiario/${c.id}-`) === true, `${c.id}: ${inv!.name} · ${inv!.imageUrl}`)
  }
}

// --- Do bestiário do mestre para a mesa: o enxame vai junto
{
  const e = {
    id: 'b1', tableId: 't1', kind: 'summon', name: 'Enxame de abelhas', description: '', armorClass: 10,
    hp: { current: 5, max: 5 }, resistancePoints: 14, attackModifier: 6, attacksText: 'Ferrões', skills: '',
    specialFeatures: '', notes: '', createdAt: 1, sourceId: 'enxame-de-insetos', especie: 'abelha', enxame: true,
    imageUrl: '/bestiario/abelha-1.webp', size: 'M',
  } as BestiaryEntry
  const npc = npcDaCriatura(e, 't1')
  ok(npc.enxame === true && npc.imageUrl === '/bestiario/abelha-1.webp', 'o NPC leva o enxame e a imagem')
}

// --- Tamanho da peça no mapa
{
  const q = (['MN', 'P', 'M', 'G', 'E', 'GG'] as SummonSizeKey[]).map(quadradosDoTamanho).join('')
  ok(q === '111234', `quadrados por tamanho: ${q}`)
  ok(quadradosDoTamanho(undefined) === 1, 'sem tamanho, um quadrado')

  // Grade 12×12 (aspecto 1), dono de 1 quadrado no meio
  const col = 12
  const dono = { x: 6.5 / col, y: 6.5 / col, squares: 1 }
  for (const sq of [2, 3, 4]) {
    const p = vagaParaPecaGrande(dono, sq, [], col, 1)
    ok(!pecasSobrepoem({ ...p, squares: sq }, dono, col, 1), `${sq}×${sq} não cobre o dono`)
    const encostada = Math.abs(p.x - dono.x) <= ((sq + 1) / 2) * (1 / col) + 1e-9
    ok(encostada, `${sq}×${sq} nasce encostada no dono`)
  }
  // Com alguém do lado direito, vai para outro lado
  const vizinho = { x: 8.5 / col, y: 6.5 / col, squares: 1 }
  const p = vagaParaPecaGrande(dono, 2, [vizinho], col, 1)
  ok(!pecasSobrepoem({ ...p, squares: 2 }, vizinho, col, 1), 'foge de quem já está lá')
  // Dono no canto: a peça grande não sai do mapa
  const canto = { x: 0.5 / col, y: 0.5 / col, squares: 1 }
  const c = vagaParaPecaGrande(canto, 4, [], col, 1)
  ok(c.x - 2 / col >= -1e-9 && c.y - 2 / col >= -1e-9 && !pecasSobrepoem({ ...c, squares: 4 }, canto, col, 1), 'no canto, cabe no mapa e não cobre o dono')
}

console.log('espécies e imagens do bestiário: ok')
