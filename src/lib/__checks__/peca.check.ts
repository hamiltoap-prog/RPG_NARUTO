import { arteDaMarionete, arteDaPeca, direcaoDoGiro, giroNormal, modoDaPeca, podeUsarPng } from '../tokenArt'
import { buildClones, buildPuppet, readClone } from '../companions'
import { JUTSU_CATALOG } from '../../data/jutsus'
import type { Character, PuppetSpec, SceneToken } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

const RETRATO = 'http://x/retrato.jpg'
const PNG = 'http://x/peca.png'

// --- Qual imagem a peça usa
{
  ok(arteDaPeca({ imageUrl: RETRATO }).url === RETRATO, 'sem PNG, vale o retrato da ficha')
  ok(arteDaPeca({ imageUrl: RETRATO }).recortado === false, 'retrato é redondo, não recortado')

  // Ter o link não basta: o mestre precisa ter ligado.
  ok(arteDaPeca({ imageUrl: RETRATO, tokenUrl: PNG }).url === RETRATO, 'PNG guardado mas desligado não entra')
  const ligado = arteDaPeca({ imageUrl: RETRATO, tokenUrl: PNG, tokenMode: 'png' })
  ok(ligado.url === PNG, 'PNG ligado vale mais que o retrato')
  ok(ligado.recortado, 'PNG desenha inteiro, sem recorte redondo')

  // Modo ligado sem link não pode apagar a peça.
  ok(arteDaPeca({ imageUrl: RETRATO, tokenMode: 'png' }).url === RETRATO, 'modo PNG sem link cai no retrato')
  ok(modoDaPeca({ imageUrl: RETRATO, tokenMode: 'png' }) === 'ficha', 'sem link, o modo que vale é o retrato')
  ok(!podeUsarPng({ imageUrl: RETRATO }), 'sem link não dá para ligar o PNG')
  ok(podeUsarPng({ tokenUrl: PNG }), 'com link dá')
  ok(!podeUsarPng({ tokenUrl: '   ' }), 'link só de espaços não conta')

  // Peça solta, sem ficha nenhuma (cenário, armadilha, capanga sem ficha).
  const solta = { imageUrl: 'http://x/pedra.jpg' } as SceneToken
  ok(arteDaPeca(undefined, solta).url === 'http://x/pedra.jpg', 'peça sem ficha usa a imagem dela mesma')
  ok(arteDaPeca(undefined, undefined).url === undefined, 'sem imagem nenhuma, a peça mostra as iniciais')
}

// --- O clone é a cara do original
{
  const dono = {
    id: 'c1', tableId: 't1', name: 'Naruto', armorClass: 15, resistancePoints: 14,
    attributes: { strength: 12, dexterity: 14, constitution: 16, intelligence: 13, wisdom: 10, charisma: 15 },
    modifiers: { strength: 1, dexterity: 2, constitution: 3, intelligence: 1, wisdom: 0, charisma: 2 },
    proficiencyBonus: 3,
    imageUrl: RETRATO,
    tokenUrl: PNG,
    tokenMode: 'png' as const,
    jutsus: [{ id: 'j1', name: 'RASENGAN', details: '' }],
    weapons: [],
  } as unknown as Character

  const leitura = readClone(JUTSU_CATALOG.find((j) => j.name === 'TÉCNICA DE CLONES DAS SOMBRAS')!)
  const clone = buildClones({ owner: dono, ownerUid: 'u', jutsuName: 'TÉCNICA DE CLONES DAS SOMBRAS', reading: leitura, count: 1, chakraDie: 'd8' })[0]
  ok(clone.imageUrl === RETRATO, 'o clone leva o retrato do dono')
  ok(clone.tokenUrl === PNG, 'o clone leva o PNG de peça do dono')
  ok(arteDaPeca(clone).url === PNG, 'a peça do clone no mapa sai igual à do dono')
  ok(arteDaPeca(clone).recortado, 'e recortada do mesmo jeito')
}

// --- A marionete tem cara própria, vinda da forja
{
  const dono = {
    id: 'c2', tableId: 't1', name: 'Kankuro', imageUrl: 'http://x/kankuro.jpg',
    modifiers: { strength: 0, dexterity: 3, constitution: 1, intelligence: 2, wisdom: 0, charisma: 0 },
    proficiencyBonus: 3,
  } as unknown as Character

  const spec: PuppetSpec = {
    hp: 20, armorClass: 13, resistancePoints: 13, activationCost: 3, attacks: [], jutsus: [],
    imageUrl: 'http://x/corvo.jpg', tokenUrl: 'http://x/corvo.png', tokenMode: 'png',
  }
  const corvo = buildPuppet({ owner: dono, ownerUid: 'u', puppetItemId: 'i1', name: 'Corvo', spec })!
  ok(corvo.imageUrl === 'http://x/corvo.jpg', 'a marionete usa o retrato da forja, não o do dono')
  ok(arteDaPeca(corvo).url === 'http://x/corvo.png', 'e o PNG da forja na peça do mapa')

  // Forja sem imagem: a peça cai nas iniciais, e não na cara do dono.
  const semArte = buildPuppet({ owner: dono, ownerUid: 'u', puppetItemId: 'i2', name: 'Vazia', spec: { ...spec, imageUrl: undefined, tokenUrl: undefined, tokenMode: undefined } })!
  ok(arteDaPeca(semArte).url === undefined, 'marionete sem imagem não empresta a cara do dono')
}

// --- Quatro direções: o giro troca a imagem em vez de rodar
{
  ok(direcaoDoGiro(0) === 'cima' && direcaoDoGiro(90) === 'direita' && direcaoDoGiro(180) === 'baixo' && direcaoDoGiro(270) === 'esquerda', 'giro → direção')
  ok(direcaoDoGiro(45) === 'cimaDireita' && direcaoDoGiro(135) === 'baixoDireita' && direcaoDoGiro(225) === 'baixoEsquerda' && direcaoDoGiro(315) === 'cimaEsquerda', 'diagonais')
  ok(direcaoDoGiro(20) === 'cima' && direcaoDoGiro(25) === 'cimaDireita' && direcaoDoGiro(335) === 'cimaEsquerda' && direcaoDoGiro(355) === 'cima', 'a mais próxima das oito')
  ok(direcaoDoGiro(360) === 'cima' && direcaoDoGiro(-90) === 'esquerda' && direcaoDoGiro(undefined) === 'cima', 'giro fora de 0..270 dá a volta')
  const quatro = { tokenUrl: PNG, tokenMode: 'png' as const, tokenVistas: { direita: 'http://x/d.png', baixo: 'http://x/b.png', esquerda: 'http://x/e.png' } }
  const em = (rotation: number) => arteDaPeca(quatro, { rotation })
  ok(em(0).url === PNG && em(0).giro === 0, 'para cima: o PNG principal, sem girar')
  ok(em(90).url === 'http://x/d.png' && em(90).giro === 0, 'direita: a imagem da direita, sem girar')
  ok(em(180).url === 'http://x/b.png' && em(180).giro === 0, 'baixo: a imagem de baixo')
  ok(em(270).url === 'http://x/e.png' && em(270).giro === 0, 'esquerda: a imagem da esquerda')
  // Giro livre: a imagem da direção mais próxima, girada só pela diferença.
  ok(em(100).url === 'http://x/d.png' && em(100).giro === 10, '100°: imagem da direita girada 10°')
  ok(em(80).url === 'http://x/d.png' && em(80).giro === -10, '80°: imagem da direita girada −10°')
  ok(em(30).url === PNG && em(30).giro === 30, '30°: ainda o PNG de cima, girado 30°')
  ok(em(350).url === PNG && em(350).giro === 350, '350°: PNG de cima (giro 350 = −10)')
  ok(em(200).url === 'http://x/b.png' && em(200).giro === 20, '200°: imagem de baixo girada 20°')
  ok(em(315).url === PNG && em(314).url === 'http://x/e.png' && em(314).giro === 44, 'a troca acontece no meio do caminho (45°)')
  ok(giroNormal(-15) === 345 && giroNormal(370) === 10 && giroNormal(undefined) === 0, 'giro sempre entre 0 e 359')
  const so = { tokenUrl: PNG, tokenMode: 'png' as const, tokenVistas: { baixo: 'http://x/b.png' } }
  ok(arteDaPeca(so, { rotation: 90 }).url === PNG && arteDaPeca(so, { rotation: 90 }).giro === 90, 'direção sem imagem: gira o PNG principal, como antes')
  ok(arteDaPeca(so, { rotation: 110 }).url === 'http://x/b.png' && arteDaPeca(so, { rotation: 110 }).giro === -70, 'giro livre: a imagem mais próxima entre as que existem (baixo, −70°)')
  ok(arteDaPeca(so, { rotation: 60 }).url === PNG && arteDaPeca(so, { rotation: 60 }).giro === 60, 'mais perto de cima: o PNG principal gira')
  ok(arteDaPeca({ tokenUrl: PNG, tokenMode: 'png' }, { rotation: 200 }).giro === 200, 'só o PNG principal: gira o ângulo inteiro')
  ok(arteDaPeca({ imageUrl: RETRATO, tokenVistas: quatro.tokenVistas }, { rotation: 90 }).url === RETRATO, 'modo retrato ignora as direções')
  ok(arteDaPeca({ ...quatro, tokenMode: 'ficha', imageUrl: RETRATO }, { rotation: 180 }).giro === 180, 'retrato continua girando')
}

// --- Marionete já em campo acompanha as direções postas depois na forja
{
  const dono = { id: 'k', tableId: 'm', name: 'Kankuro', modifiers: {}, proficiencyBonus: 2 } as unknown as Character
  const base: PuppetSpec = { hp: 20, armorClass: 13, resistancePoints: 13, activationCost: 3, attacks: [], jutsus: [], tokenUrl: PNG, tokenMode: 'png' }
  const antiga = buildPuppet({ owner: dono, ownerUid: 'u', puppetItemId: 'i1', name: 'Karasu', spec: base })!
  const vistas = { direita: 'http://x/d.png', baixo: 'http://x/b.png', esquerda: 'http://x/e.png' }
  const forja = { ...base, tokenVistas: vistas }
  ok(arteDaPeca(arteDaMarionete(antiga, forja), { rotation: 90 }).url === 'http://x/d.png', 'marionete antiga usa a direita posta depois na forja')
  ok(arteDaPeca(arteDaMarionete(antiga, forja), { rotation: 90 }).giro === 0, 'e não gira')
  const propria = { ...antiga, tokenVistas: { direita: 'http://x/minha.png' } }
  ok(arteDaPeca(arteDaMarionete(propria, forja), { rotation: 90 }).url === 'http://x/minha.png', 'direção mexida na própria marionete manda')
  const outroPng = { ...antiga, tokenUrl: 'http://x/outro.png' }
  ok(arteDaPeca(arteDaMarionete(outroPng, forja), { rotation: 90 }).url === 'http://x/outro.png', 'PNG trocado na marionete não pega direções de outro PNG')
  const semPng = buildPuppet({ owner: dono, ownerUid: 'u', puppetItemId: 'i1', name: 'Karasu', spec: { ...base, tokenUrl: undefined, tokenMode: undefined } })!
  ok(arteDaPeca(arteDaMarionete(semPng, forja), { rotation: 180 }).url === 'http://x/b.png', 'marionete que nasceu sem PNG pega o da forja com as direções')
  const desligada = { ...semPng, tokenMode: 'ficha' as const }
  ok(arteDaPeca(arteDaMarionete(desligada, forja)).recortado === false, 'mestre desligou o PNG dela: a forja não religa')
}

// --- Oito direções: as diagonais entram na disputa pela mais próxima
{
  const oito = { tokenUrl: PNG, tokenMode: 'png' as const, tokenVistas: {
    cimaDireita: 'http://x/cd.png', direita: 'http://x/d.png', baixoDireita: 'http://x/bd.png', baixo: 'http://x/b.png',
    baixoEsquerda: 'http://x/be.png', esquerda: 'http://x/e.png', cimaEsquerda: 'http://x/ce.png' } }
  const em = (rotation: number) => arteDaPeca(oito, { rotation })
  ok(em(45).url === 'http://x/cd.png' && em(45).giro === 0, '45°: diagonal cima-direita, sem girar')
  ok(em(135).url === 'http://x/bd.png' && em(225).url === 'http://x/be.png' && em(315).url === 'http://x/ce.png', 'as outras diagonais')
  ok(em(60).url === 'http://x/cd.png' && em(60).giro === 15, '60°: cima-direita girada 15°')
  ok(em(80).url === 'http://x/d.png' && em(80).giro === -10, '80°: direita girada −10°')
  ok(em(330).url === 'http://x/ce.png' && em(330).giro === 15, '330°: cima-esquerda girada 15°')
  ok(em(350).url === PNG && em(350).giro === 350, '350°: cima (PNG principal)')
  // Só diagonais e o principal: os lados ficam com a diagonal mais perto.
  const soDiag = { tokenUrl: PNG, tokenMode: 'png' as const, tokenVistas: { cimaDireita: 'http://x/cd.png', baixoDireita: 'http://x/bd.png' } }
  ok(arteDaPeca(soDiag, { rotation: 100 }).url === 'http://x/bd.png' && arteDaPeca(soDiag, { rotation: 100 }).giro === -35, 'sem imagem da direita: a diagonal mais perto')
}

console.log('OK: checagens de arte das peças passaram')
