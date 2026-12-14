import { comoUsar, danoNoPv, rolarDados, usarItem } from '../../../functions/src/usoDeItem'
import { pvDoAlvo } from '../jutsuCast'
import { GEAR } from '../../data/equipment'
import type { Character } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
/** Sorteio previsível: todo dado cai no máximo. */
const maximo = (lados: number) => lados
const minimo = () => 1

// ---- Rolagem
ok(rolarDados('2d4+2', maximo).total === 10, '2d4+2 no máximo = 10')
ok(rolarDados('10d4+20', minimo).total === 30, '10d4+20 no mínimo = 30')
ok(rolarDados('1d8', maximo).dados.length === 1, '1 dado')

// ---- O que se usa e o que não
ok(comoUsar('Pílula de Sangue')?.efeito.tipo === 'pv', 'pílula de sangue cura PV')
ok(comoUsar('pilula de chakra maior')?.efeito.tipo === 'chakra', 'nome sem acento e minúsculo também casa')
ok(comoUsar('Pílula de Ração Militar Suprema')?.efeito.tipo === 'pvTemp', 'ração militar dá PV temporário')
ok(comoUsar('Mochila') === null, 'mochila não se gasta')
ok(comoUsar('Rádio Comunicador') === null, 'rádio não se gasta')
ok(comoUsar('Marionete X', 'abc') === null, 'marionete tem fluxo próprio')
ok(comoUsar('Selos Explosivos')?.efeito.tipo === 'gasto', 'explosivo se gasta')
ok(comoUsar('Amuleto da Avó')?.efeito.tipo === 'gasto', 'item da mesa desconhecido se gasta')
ok(comoUsar('Kit Médico')?.usosPorUnidade === 5, 'kit médico: 5 usos')
for (const g of GEAR.filter((x) => /p[íi]lula/i.test(x.name) && !/genjutsu/i.test(x.name))) {
  const u = comoUsar(g.name)
  ok(Boolean(u && u.efeito.tipo !== 'gasto'), `toda pílula do catálogo tem efeito: ${g.name}`)
  const dados = u && 'dados' in u.efeito ? u.efeito.dados : ''
  ok(Boolean(g.effect?.startsWith(dados)), `efeito igual ao do manual: ${g.name} (${dados} x ${g.effect})`)
}

// ---- Usar
const naruto = {
  name: 'Naruto',
  equipment: [
    { id: 's', name: 'Pílula de Sangue', quantity: 2 },
    { id: 'c', name: 'Pílula de Chakra', quantity: 1 },
    { id: 'r', name: 'Pílula de Ração Militar', quantity: 3 },
    { id: 'k', name: 'Kit Médico', quantity: 1 },
    { id: 'm', name: 'Mochila', quantity: 1 },
    { id: 'x', name: 'Selos Explosivos', quantity: 1 },
  ],
}
const barras = { name: 'Naruto', hp: { current: 5, max: 20 }, chakra: { current: 2, max: 10 } }

const sangue = usarItem({ dono: naruto, alvo: barras, alvoEhODono: true, itemId: 's', sorteio: maximo })
ok(!('erro' in sangue), 'usa a pílula de sangue')
if (!('erro' in sangue)) {
  ok(sangue.hp?.current === 15, 'cura 10 (2d4+2 no máximo): 5 → 15')
  ok(sangue.mochila.find((i) => i.id === 's')?.quantity === 1, 'desconta uma pílula')
  ok(/RECUPEROU 10 PV/.test(sangue.resumo), 'resumo em palavras: ' + sangue.resumo)
  ok(/restam 1/.test(sangue.resumo), 'diz quantas restam')
}
const cheio = usarItem({ dono: naruto, alvo: { ...barras, hp: { current: 18, max: 20 } }, alvoEhODono: true, itemId: 's', sorteio: maximo })
ok(!('erro' in cheio) && cheio.hp?.current === 20, 'não passa do máximo')

const chakra = usarItem({ dono: naruto, alvo: barras, alvoEhODono: true, itemId: 'c', sorteio: maximo })
ok(!('erro' in chakra) && chakra.chakra?.current === 10, 'chakra 2 + 8 = 10')
ok(!('erro' in chakra) && !chakra.mochila.some((i) => i.id === 'c'), 'a última unidade sai da mochila')
ok(!('erro' in chakra) && /era o último/.test(chakra.resumo), 'avisa que era o último')

const racao = usarItem({ dono: naruto, alvo: barras, alvoEhODono: true, itemId: 'r', sorteio: maximo })
ok(!('erro' in racao) && racao.hp?.temp === 8 && racao.hp.current === 5, 'ração: 8 PV temporários, PV igual')
const racao2 = usarItem({ dono: naruto, alvo: { ...barras, hp: { current: 5, max: 20, temp: 8 } }, alvoEhODono: true, itemId: 'r', sorteio: minimo })
ok(!('erro' in racao2) && racao2.hp?.temp === 8, 'não acumula: fica o maior')
ok(!('erro' in racao2) && /NÃO SOMOU/.test(racao2.resumo), 'diz que não somou')

const kit = usarItem({ dono: naruto, alvo: barras, alvoEhODono: true, itemId: 'k' })
ok(!('erro' in kit) && kit.mochila.find((i) => i.id === 'k')?.usos === 4, 'kit médico: gasta um uso, a unidade fica')
const kitFim = usarItem({ dono: { ...naruto, equipment: [{ id: 'k', name: 'Kit Médico', quantity: 2, usos: 1 }] }, alvo: barras, alvoEhODono: true, itemId: 'k' })
ok(!('erro' in kitFim) && kitFim.mochila[0].quantity === 1 && kitFim.mochila[0].usos === undefined, 'último uso: abre o próximo kit, cheio')

const mochila = usarItem({ dono: naruto, alvo: barras, alvoEhODono: true, itemId: 'm' })
ok('erro' in mochila, 'mochila não se usa')
const explosivo = usarItem({ dono: naruto, alvo: { ...barras, name: 'Sasuke' }, alvoEhODono: false, itemId: 'x' })
ok('erro' in explosivo, 'explosivo não se "usa em" aliado')
const noAliado = usarItem({ dono: naruto, alvo: { name: 'Sasuke', hp: { current: 0, max: 30 }, chakra: { current: 0, max: 10 } }, alvoEhODono: false, itemId: 's', sorteio: minimo })
ok(!('erro' in noAliado) && noAliado.levantou === true && noAliado.hp?.current === 4, 'pílula no aliado caído: levanta com 4')
ok(!('erro' in noAliado) && noAliado.resumo.startsWith('Pílula de Sangue em Sasuke — '), 'resumo diz quem deu a quem')
const sumiu = usarItem({ dono: naruto, alvo: barras, alvoEhODono: true, itemId: 'nao-existe' })
ok('erro' in sumiu, 'item que não está na mochila: erro')

// ---- Dano com PV temporário
ok(danoNoPv({ current: 10, max: 20, temp: 5 }, 3).temp === 2, 'dano menor que o temporário: só o temporário')
const d = danoNoPv({ current: 10, max: 20, temp: 5 }, 8)
ok(d.temp === 0 && d.current === 7, 'dano 8 com 5 temp: temp 0, PV 10 → 7')
ok(danoNoPv({ current: 10, max: 20 }, 4).current === 6 && danoNoPv({ current: 10, max: 20 }, 4).temp === undefined, 'sem temporário: igual antes')
const alvo = { hp: { current: 10, max: 20, temp: 6 } } as unknown as Character
ok(pvDoAlvo(alvo, 9).targetHp === 7 && pvDoAlvo(alvo, 9).targetTemp === 0, 'jutsu também gasta o temporário primeiro')
ok(pvDoAlvo(alvo, 0).targetHp === undefined, 'sem dano, nada muda')

console.log('itens: OK')
