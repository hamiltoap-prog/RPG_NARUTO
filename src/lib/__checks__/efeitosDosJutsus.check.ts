import { JUTSU_CATALOG } from '../../data/jutsus'
import { GEAR } from '../../data/equipment'
import { efeitoDoItem, efeitoDoJutsu } from '../efeitosDosJutsus'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const de = (nome: string) => {
  const j = JUTSU_CATALOG.find((x) => x.name === nome)
  ok(Boolean(j), 'jutsu existe: ' + nome)
  return efeitoDoJutsu(j)
}
const espera = (nome: string, e: string) => ok(de(nome) === e, `${nome} → ${e} (veio ${de(nome)})`)

// Fumaça branca: clone, substituição, invocação, transformação
espera('TÉCNICA DE CLONES DAS SOMBRAS', 'fumaca')
espera('TÉCNICA DE MULTICLONES DAS SOMBRAS', 'fumaca')
espera('TÉCNICA DE SUBSTITUIÇÃO', 'fumaca')
espera('TÉCNICA DE INVOCAÇÃO', 'fumaca')
espera('TRANSFORMAÇÃO', 'fumaca')
// Bomba de fumaça (escura): fuga, esconderijo, sombras
espera('TÉCNICA DE ESCAPADA', 'bomba')
espera('INVISIBILIDADE', 'bomba')
espera('POSSESSÃO DAS SOMBRAS', 'bomba')
// Veneno, insetos, penas, pétalas
espera('NÉVOA VENENOSA', 'veneno')
espera('RAIO DE ENFERMIDADE', 'veneno')
espera('ESFERA DE INSETOS', 'insetos')
espera('EXPLOSÃO DE PENAS', 'penas')
espera('COCHILO', 'penas')
espera('FUGA DE PÉTALAS DE FLORES', 'petalas')
espera('ILUSÃO MENOR', 'petalas')
espera('GENJUTSU: SHARINGAN!', 'petalas')
// Chakra, pulso, rastro, impacto
espera('RASENGAN', 'chakra')
espera('8-TRIGRAMAS 64 PALMAS', 'chakra')
espera('MÃOS CURATIVAS', 'pulso')
espera('SELO DE PROTEÇÃO', 'pulso')
espera('DETECTAR VENENO E DOENÇA', 'pulso')
espera('DEUS VOADOR DO TROVÃO (HIRAISHIN)', 'rastro')
espera('TÉCNICA DE CATAPULTA', 'rastro')
espera('TSŪGA', 'rastro')
espera('LÓTUS FRONTAL INDIVIDUAL', 'impacto')
espera('FURACÃO DA FOLHA', 'impacto')
espera('BARRAGEM DE SELOS EXPLOSIVOS', 'impacto')
espera('CHUVA DE SHURIKENS UCHIHA', 'impacto')
espera('SUPER BALA HUMANA', 'impacto')
// Elemento no nome
espera('BOLA DE CHAMAS UCHIHA', 'fogo')
espera('GRITO TROVEJANTE', 'raio')

ok(efeitoDoJutsu(undefined) === null, 'arma sem jutsu: nada')
ok(efeitoDoJutsu({ name: 'Meu jutsu', category: 'Ninjutsu - Estilo Água', keywords: '' }) === 'agua', 'jutsu da mesa com estilo Água')
ok(efeitoDoJutsu({ name: 'Lança de Gelo', category: 'Ninjutsu - Estilo Água', keywords: '' }) === 'gelo', 'gelo dentro do estilo Água')

// Todo estilo elemental do manual cai no próprio elemento (ou gelo), e vento é SÓ dos de vento
const ESTILO: Record<string, string> = { Água: 'agua', Fogo: 'fogo', Vento: 'vento', Terra: 'terra', Relâmpago: 'raio' }
for (const j of JUTSU_CATALOG) {
  const e = efeitoDoJutsu(j)
  ok(e !== null, `${j.name} tem efeito`)
  const m = /Estilo (.+)$/.exec(j.category)
  if (m) ok(e === ESTILO[m[1]] || (e === 'gelo' && /Água|Vento/.test(m[1])), `${j.name} (${j.category}) → ${e}`)
  if (e === 'vento') ok(j.category === 'Ninjutsu - Estilo Vento', `vento só nos de vento: ${j.name} (${j.category})`)
}

// Itens
ok(efeitoDoItem('Bomba de Fumaça') === 'bomba', 'bomba de fumaça')
ok(efeitoDoItem('Selo de Gás Venenoso') === 'veneno', 'gás venenoso: roxo')
ok(efeitoDoItem('Selos Explosivos') === 'impacto', 'selo explosivo: impacto')
ok(efeitoDoItem('Bomba de Gelo') === 'gelo', 'bomba de gelo')
ok(efeitoDoItem('Bomba de Choque') === 'raio', 'bomba de choque')
ok(efeitoDoItem('Bomba de Fogo') === 'fogo', 'bomba de fogo')
ok(efeitoDoItem('Pílula do Soldado') === null, 'pílula: sem efeito no mapa')
for (const it of GEAR.filter((i) => i.category === 'Explosivos')) ok(efeitoDoItem(it.name) !== null, 'explosivo com efeito: ' + it.name)
console.log('efeitos dos jutsus OK')
