import {
  CD_DO_SABER,
  PATAMARES,
  chanceDaInformacao,
  chanceDeSaber,
  contaDoSaber,
  descreverAchados,
  destinoValido,
  fichasNaTela,
  faixaDaBusca,
  modificadorDaPericia,
  patchDaEntrega,
  patamarDoPreco,
  poolDaBusca,
  resolverBusca,
  resolverSaber,
  sortearAchados,
  type Faixa,
  type QuemRola,
} from '../chamadas'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

/** Sorteio de verdade, mas reproduzível. */
function semente(s: number) {
  let x = s >>> 0
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0
    return x / 2 ** 32
  }
}
/** Devolve sempre o mesmo número: d20 = 1 + floor(v*20). */
const fixo = (v: number) => () => v

const hinata: QuemRola = {
  modifiers: { strength: 0, dexterity: 2, constitution: 1, intelligence: 1, wisdom: 3, charisma: -1 },
  proficiencyBonus: 2,
  proficiencies: ['Percepção', 'Medicina'],
}

// --- Perícia: atributo + proficiência só se treinado; nome sem acento bate
{
  ok(modificadorDaPericia(hinata, 'Percepção') === 5, 'Percepção = Sab 3 + prof 2')
  ok(modificadorDaPericia(hinata, 'percepcao') === 5, 'sem acento bate')
  ok(modificadorDaPericia(hinata, 'Investigação') === 1, 'Investigação sem treino = Int 1')
  ok(modificadorDaPericia(hinata, 'Idioma dos insetos') === 0, 'fora do manual não traz atributo')
}

// --- Sabe ou não sabe: vantagem com todas, normal com parte, desvantagem com nenhuma
{
  const todas = contaDoSaber(hinata, ['Percepção', 'Medicina'])
  ok(todas.jeito === 'vantagem' && todas.acertos === 2 && todas.de === 2, 'todas = vantagem')
  ok(todas.modificador === 5, 'melhor atributo (Sab 3) + prof 2')
  const parte = contaDoSaber(hinata, ['Percepção', 'História'])
  ok(parte.jeito === 'normal' && parte.acertos === 1, 'parte = normal')
  ok(parte.modificador === 5, 'Sab 3 > Int 1, + prof')
  const nenhuma = contaDoSaber(hinata, ['História', 'Ninjutsu'])
  ok(nenhuma.jeito === 'desvantagem' && nenhuma.modificador === 1, 'nenhuma = desvantagem, sem prof')
  const idioma = contaDoSaber({ ...hinata, proficiencies: ['Idioma: Kiri'] }, ['idioma: kiri'])
  ok(idioma.jeito === 'vantagem' && idioma.modificador === 2, 'idioma conta, só prof')

  // Chances em ordem: mais perícias, mais chance; sorte é 50%.
  const cTodas = chanceDeSaber('pericias', hinata, ['Percepção', 'Medicina'], CD_DO_SABER)
  const cParte = chanceDeSaber('pericias', hinata, ['Percepção', 'História'], CD_DO_SABER)
  const cNada = chanceDeSaber('pericias', hinata, ['História', 'Ninjutsu'], CD_DO_SABER)
  ok(cTodas > cParte && cParte > cNada, `chances em ordem ${cTodas} ${cParte} ${cNada}`)
  ok(Math.abs(cParte - 0.7) < 1e-9, `normal +5 contra 12 = 14/20, veio ${cParte}`)
  ok(chanceDeSaber('sorte', hinata, [], 12) === 0.5, 'sorte = 50%')

  // Sorte: 11+ sabe.
  const sim = resolverSaber({ modo: 'sorte' }, { cd: 12, textoSim: 'É o selo do clã Uzumaki.' }, hinata, fixo(0.5))
  ok(sim.sabe && sim.valeu === 11 && sim.texto === 'É o selo do clã Uzumaki.', 'sorte 11 sabe e leva o texto')
  const nao = resolverSaber({ modo: 'sorte' }, { cd: 12, textoSim: 'segredo' }, hinata, fixo(0.49))
  ok(!nao.sabe && nao.valeu === 10 && nao.texto === undefined, 'sorte 10 não sabe e não leva o texto do sim')
  const naoComTexto = resolverSaber({ modo: 'sorte' }, { cd: 12, textoNao: 'Parece familiar…' }, hinata, fixo(0))
  ok(!naoComTexto.sabe && naoComTexto.texto === 'Parece familiar…', 'texto do não vai quando não sabe')

  // Perícias sem nenhuma escolhida cai para a sorte.
  ok(resolverSaber({ modo: 'pericias', pericias: [' '] }, { cd: 12 }, hinata, fixo(0.5)).jeito === 'sorte', 'lista vazia = sorte')

  // 20 natural sempre sabe; 1 natural nunca — mesmo com CD absurda.
  const vinte = resolverSaber({ modo: 'pericias', pericias: ['História'] }, { cd: 40 }, hinata, fixo(0.99))
  ok(vinte.sabe && vinte.dados.length === 2 && vinte.jeito === 'desvantagem', '20 natural sabe')
  const um = resolverSaber({ modo: 'pericias', pericias: ['Percepção'] }, { cd: 2 }, hinata, fixo(0))
  ok(!um.sabe, '1 natural não sabe')
}

// --- Busca: margem → faixa
{
  const casos: [number, number, number, Faixa][] = [
    [1, 30, 10, 'falha'],
    [5, 4, 10, 'falha'],
    [8, 5, 10, 'pouco'],
    [10, 9, 10, 'pouco'],
    [10, 10, 10, 'sucesso'],
    [12, 14, 10, 'sucesso'],
    [14, 15, 10, 'bom'],
    [18, 20, 10, 'otimo'],
    [20, 15, 30, 'sucesso'], // 20 natural nunca é menos que sucesso
    [20, 22, 20, 'bom'], // sucesso +1
  ]
  for (const [dado, total, cd, esperado] of casos) {
    const f = faixaDaBusca(dado, total, cd)
    ok(f === esperado, `d${dado} total ${total} CD ${cd}: esperava ${esperado}, veio ${f}`)
  }
}

// --- Pool: nada acima de 1000 ryo, nada de item da casa
{
  const pool = poolDaBusca()
  ok(pool.length > 50, 'pool tem coisa')
  ok(pool.every((p) => p.custo > 0 && p.custo <= 1000), 'nada acima de 1000')
  ok(!pool.some((p) => p.nome === 'Jaqueta de Combate'), 'item da casa fora')
  ok(pool.some((p) => p.nome === 'Kunai' && p.patamar === 'banal'), 'kunai é banal')
  ok(patamarDoPreco(10000) === null && patamarDoPreco(50) === 'comum', 'patamares')
}

// --- Busca: dado ruim puxa banal; dado bom num lugar avançado puxa o melhor
{
  const media = (nivel: 'simples' | 'media' | 'avancada', faixa: Faixa) => {
    const r = semente(7)
    const pool = poolDaBusca()
    let soma = 0
    let n = 0
    let ryo = 0
    for (let i = 0; i < 400; i++) {
      const a = sortearAchados(nivel, faixa, {}, r, pool)
      for (const it of a.itens) {
        const p = pool.find((x) => x.nome === it.nome)!
        soma += PATAMARES.indexOf(p.patamar)
        n++
      }
      ryo += a.ryo
    }
    return { patamar: n ? soma / n : 0, itens: n / 400, ryo: ryo / 400 }
  }
  const pouco = media('avancada', 'pouco')
  const otimo = media('avancada', 'otimo')
  ok(pouco.patamar === 0, 'pouco só acha banal')
  ok(otimo.patamar > 1.8, `ótimo em lugar avançado puxa o melhor (${otimo.patamar})`)
  ok(otimo.itens > pouco.itens, 'ótimo acha mais coisa')
  ok(otimo.ryo > pouco.ryo * 4, 'ótimo acha mais dinheiro')
  const simplesOtimo = media('simples', 'otimo')
  ok(simplesOtimo.patamar <= 1, 'lugar simples nunca passa de comum')
  ok(media('avancada', 'falha').itens === 0, 'falha não acha item')
  const ryoSimples = media('simples', 'sucesso').ryo
  const ryoAvancada = media('avancada', 'sucesso').ryo
  ok(ryoAvancada > ryoSimples * 10, 'lugar avançado tem mais dinheiro')
}

// --- Especiais do mestre só a partir da faixa marcada; informação só se escrita
{
  const especiais = [
    { id: 'e1', nome: 'Pergaminho do Selo', quantidade: 1, quando: 'bom' as const, nota: 'Selado com sangue' },
    { id: 'e2', nome: 'Kunai', quantidade: 3, quando: 'sucesso' as const },
  ]
  const r = semente(3)
  const sucesso = sortearAchados('media', 'sucesso', { especiais }, r)
  ok(!sucesso.itens.some((i) => i.nome === 'Pergaminho do Selo'), 'especial "bom" não sai no sucesso')
  const kunai = sucesso.itens.find((i) => i.especial && i.nome === 'Kunai')
  ok(kunai?.tipo === 'weapon' && kunai.quantidade === 3, 'especial do catálogo vira arma')
  const bom = sortearAchados('media', 'bom', { especiais }, r)
  const perg = bom.itens.find((i) => i.nome === 'Pergaminho do Selo')
  ok(perg?.especial === true && perg.tipo === 'gear' && perg.nota === 'Selado com sangue', 'especial livre vai para a mochila')

  ok(chanceDaInformacao('simples', 'otimo') === 0, 'busca simples não tem informação')
  const comInfo = sortearAchados('avancada', 'otimo', { informacao: 'O túnel leva ao rio.' }, semente(9))
  ok(comInfo.informacao === 'O túnel leva ao rio.', 'ótimo sempre traz a informação')
  const semInfo = sortearAchados('avancada', 'otimo', { informacao: '   ' }, semente(9))
  ok(semInfo.informacao === undefined, 'informação vazia nem é sorteada')
  const simples = sortearAchados('simples', 'otimo', { informacao: 'x' }, semente(9))
  ok(simples.informacao === undefined, 'simples não traz informação')
}

// --- Busca inteira, com a perícia
{
  const r = resolverBusca({ nivel: 'media', pericia: 'Percepção' }, { cd: 13 }, hinata, fixo(0.5))
  ok(r.dados[0] === 11 && r.modificador === 5 && r.total === 16 && r.faixa === 'sucesso', `busca ${JSON.stringify(r)}`)
}

// --- Entrega: empilha, armadura vai para a mochila sem mexer na CA vestida
{
  const ficha = {
    modifiers: hinata.modifiers,
    proficiencyBonus: 2,
    weapons: [{ id: 'w1', name: 'Kunai', damage: '1d4', damageType: 'Perfuração', properties: '', quantity: 2 }],
    armor: [],
    equipment: [],
    ryo: 10,
  }
  const patch = patchDaEntrega(
    ficha as never,
    [
      { id: 'a', tipo: 'weapon', nome: 'Kunai', quantidade: 3 },
      { id: 'b', tipo: 'armor', nome: 'Armadura de Couro', quantidade: 1 },
      { id: 'c', tipo: 'gear', nome: 'Pílula de Chakra', quantidade: 1, nota: '1d8 PC' },
      { id: 'd', tipo: 'gear', nome: 'Pergaminho do Selo', quantidade: 1 },
    ],
    25,
  )
  ok(patch.weapons?.length === 1 && patch.weapons[0].quantity === 5, 'kunai empilha')
  ok(patch.armor?.length === 1 && patch.armor[0].equipped === false, 'armadura entra guardada')
  ok(patch.armorClass === 10 + 2 + 1, `CA não muda com armadura guardada (${patch.armorClass})`)
  ok(patch.equipment?.length === 2, 'dois itens na mochila')
  ok(patch.ryo === 35, 'ryo somado')
  ok(descreverAchados([{ id: 'x', tipo: 'weapon', nome: 'Kunai', quantidade: 3 }], 12) === 'Kunai ×3, 12 ryo', 'frase')
  ok(descreverAchados([], 0) === 'nada', 'nada')
}

// --- Entrega só para quem está à vista na tela de jogo
{
  const tela = fichasNaTela([
    { refType: 'character', refId: 'naruto' },
    { refType: 'character', refId: 'sasuke', onBoard: false },
    { refType: 'character', refId: 'sakura', oculta: true },
    { refType: 'npc', refId: 'zabuza' },
  ])
  ok(tela.has('naruto') && tela.size === 1, 'só o Naruto está à vista')
  ok(destinoValido('naruto', 'hinata', tela) === 'naruto', 'vai para quem está na tela')
  ok(destinoValido('sasuke', 'hinata', tela) === 'hinata', 'na bandeja não recebe: fica com quem achou')
  ok(destinoValido(undefined, 'hinata', tela) === 'hinata', 'sem escolha fica com quem achou')
}

console.log('chamadas: ok')
