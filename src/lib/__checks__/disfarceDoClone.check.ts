import { arteDaPeca, arteDoTemporario } from '../tokenArt'
import { cloneDisfarcado, disfarcarTexto, embaralhar, misturarPosicoes, nomeDoTemporario, ordenarAlvos } from '../disfarceDoClone'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// ---- Quem sabe o que é clone
const clone = { kind: 'clone', ownerCharacterId: 'naruto' }
ok(!cloneDisfarcado(clone, { mestre: true }), 'o mestre vê o clone')
ok(!cloneDisfarcado(clone, { mestre: false, personagemId: 'naruto' }), 'o dono vê o próprio clone')
ok(cloneDisfarcado(clone, { mestre: false, personagemId: 'sakura' }), 'outro jogador não vê')
ok(cloneDisfarcado(clone, { mestre: false }), 'quem não tem ficha não vê')
ok(!cloneDisfarcado({ kind: 'summon', ownerCharacterId: 'naruto' }, { mestre: false, personagemId: 'sakura' }), 'invocação não se disfarça')
ok(!cloneDisfarcado({ kind: 'puppet', ownerCharacterId: 'naruto' }, { mestre: false, personagemId: 'sakura' }), 'marionete não se disfarça')

// ---- Registro
const sakura = { mestre: false, personagemId: 'sakura', personagemNome: 'Sakura' }
const dono = { mestre: false, personagemId: 'naruto', personagemNome: 'Naruto' }
ok(disfarcarTexto('Clone de Naruto 2', sakura) === 'Naruto', 'nome do clone vira o do original')
ok(disfarcarTexto('Clone de Naruto Uzumaki 12 atinge Goblin', sakura) === 'Naruto Uzumaki atinge Goblin', 'nome composto e número de dois dígitos')
ok(
  disfarcarTexto('Goblin erra Clone de Naruto 1 · acerta Clone de Naruto 3 — Clone de Naruto 3 se desfez', sakura) ===
    'Goblin erra Naruto · acerta Naruto — Naruto se desfez',
  'vários no mesmo texto',
)
ok(disfarcarTexto('Clone de Naruto 2', dono) === 'Clone de Naruto 2', 'o dono continua vendo o nome de clone')
ok(disfarcarTexto('Clone de Naruto 2', { mestre: true }) === 'Clone de Naruto 2', 'o mestre continua vendo')
ok(disfarcarTexto('Clone de Sombra: 3 clones', sakura) === 'Clone de Sombra: 3 clones', 'nome do jutsu não é mexido')
ok(disfarcarTexto('Rolou 2d6 = 7', sakura) === 'Rolou 2d6 = 7', 'texto sem clone fica igual')

// ---- Mistura das posições
let semente = 7
const sorteio = () => {
  semente = (semente * 16807) % 2147483647
  return (semente - 1) / 2147483646
}
const lista = [1, 2, 3, 4, 5, 6, 7, 8]
const emb = embaralhar(lista, sorteio)
ok(emb.length === 8 && [...emb].sort((a, b) => a - b).join() === lista.join(), 'embaralhar não perde nem repete')

const origem = { x: 0.5, y: 0.5 }
const livres = Array.from({ length: 8 }, (_, i) => ({ x: 0.1 * i, y: 0.2 }))
let originalMudou = 0
let foraDeOrdem = 0
for (let r = 0; r < 200; r++) {
  const m = misturarPosicoes(origem, livres, 3, sorteio)
  ok(m.clones.length === 3, '3 clones, 3 casas')
  const todas = [m.original, ...m.clones]
  ok(new Set(todas).size === 4, 'ninguém na mesma casa')
  ok(todas.every((p) => p === origem || livres.includes(p)), 'só casas livres ou a do original')
  if (m.original !== origem) originalMudou++
  // Em fileira seria sempre as três primeiras casas do anel, em ordem.
  if (!(m.clones[0] === livres[0] && m.clones[1] === livres[1] && m.clones[2] === livres[2])) foraDeOrdem++
}
// Anel em volta de (0,0): nenhuma rodada pode pôr os três clones numa linha.
const anel = [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x) => ({ x, y }))).filter((p) => p.x || p.y)
const centro = { x: 0, y: 0 }
for (let r = 0; r < 300; r++) {
  const m = misturarPosicoes(centro, anel, 3, sorteio)
  const mesmaLinha = (ps: { x: number; y: number }[]) => ps.every((p) => p.x === ps[0].x) || ps.every((p) => p.y === ps[0].y)
  ok(!mesmaLinha(m.clones), 'clones em fileira: ' + JSON.stringify(m.clones))
  ok(!mesmaLinha([m.original, ...m.clones]), 'todos em fileira')
}
ok(originalMudou > 100, `o original troca de lugar na maioria das vezes (${originalMudou}/200)`)
ok(foraDeOrdem > 190, 'os clones não nascem em fileira')
const apertado = misturarPosicoes(origem, [livres[0]], 3, sorteio)
ok(apertado.clones.length === 1, 'sem casa para todos, devolve as que há (o resto fica com o original)')

// ---- Lista de alvos
const fichas = [
  { id: 'naruto', name: 'Naruto' },
  { id: 'sakura', name: 'Sakura' },
]
const copia = (id: string, n: number) => ({ id, kind: 'clone', ownerCharacterId: 'naruto', ownerName: 'Naruto', name: `Clone de Naruto ${n}` })
const montar = (quem: Parameters<typeof nomeDoTemporario>[2]) =>
  ordenarAlvos([
    ...fichas.map((f) => ({ ref: `character:${f.id}`, name: f.name })),
    ...[copia('a7', 1), copia('b2', 2)].map((c) => ({ ref: `companion:${c.id}`, name: nomeDoTemporario(c, fichas, quem) })),
  ])
const daSakura = montar({ mestre: false, personagemId: 'sakura' })
ok(daSakura.filter((a) => a.name === 'Naruto').length === 3, 'para Sakura, três Naruto: ' + daSakura.map((a) => a.name).join(', '))
ok(daSakura[0].ref === 'companion:a7' && daSakura[1].ref === 'companion:b2' && daSakura[2].ref === 'character:naruto', 'iguais em ordem de id, não fichas primeiro')
ok(daSakura[3].name === 'Sakura', 'ordem alfabética')
const doNaruto = montar({ mestre: false, personagemId: 'naruto' })
ok(doNaruto.some((a) => a.name === 'Clone de Naruto 1'), 'Naruto vê os próprios clones pelo nome')
ok(nomeDoTemporario(copia('x', 2), fichas, { mestre: true }) === 'Clone de Naruto 2 (de Naruto)', 'o mestre vê quem é clone')
const invocacao = { kind: 'summon', ownerCharacterId: 'naruto', ownerName: 'Naruto', name: 'Gamakichi' }
ok(nomeDoTemporario(invocacao, fichas, { mestre: false, personagemId: 'sakura' }) === 'Gamakichi', 'invocação segue com o próprio nome')

// ---- Arte do clone: a do dono de agora, com o vídeo
const donoComVideo = { id: 'naruto', imageUrl: 'foto.jpg', videoUrl: 'loop.mp4' }
const cloneVelho = { kind: 'clone', ownerCharacterId: 'naruto', imageUrl: 'antiga.jpg' }
const arteClone = arteDoTemporario(cloneVelho, [donoComVideo])
ok(arteClone.videoUrl === 'loop.mp4' && arteClone.imageUrl === 'foto.jpg', 'clone leva o vídeo e a foto atuais do dono')
ok(arteDaPeca(arteClone).video === 'loop.mp4', 'a peça do clone toca o vídeo')
const bicho = { kind: 'summon', ownerCharacterId: 'naruto', imageUrl: 'sapo.jpg' }
ok(arteDoTemporario(bicho, [donoComVideo]).imageUrl === 'sapo.jpg' && !arteDaPeca(arteDoTemporario(bicho, [donoComVideo])).video, 'invocação fica com a arte dela')

console.log('disfarceDoClone: tudo ok')
