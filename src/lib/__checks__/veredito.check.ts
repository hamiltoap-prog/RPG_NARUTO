import { veredito, palavrasDoTeste } from '../veredito'
import { executeRollIntent } from '../rolagem'
import { findCatalogEntry, quemRolaOTeste, readJutsu, resolveCast } from '../jutsuCast'
import type { Caster } from '../jutsuCast'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// ---- Palavras de cada teste
ok(veredito(15, 13, 'pericia', 'Percepção')?.palavra === 'Percebeu', 'Percepção: Percebeu')
ok(veredito(12, 13, 'pericia', 'Percepção')?.palavra === 'Não percebeu', 'Percepção: Não percebeu')
ok(veredito(13, 13, 'pericia', 'História')?.palavra === 'Sabe', 'bater o PR exato já dá certo (≥)')
ok(veredito(5, 13, 'saber')?.palavra === 'Não sabe', 'Sabe ou não sabe')
ok(veredito(20, 13, 'resistencia')?.palavra === 'Resistiu', 'resistência: Resistiu')
ok(veredito(20, 13, 'pericia', 'Atletismo')?.palavra === 'Conseguiu', 'Atletismo: Conseguiu')
ok(veredito(20, 13, 'atributo')?.palavra === 'Conseguiu', 'atributo: Conseguiu')
ok(veredito(3, 13, 'pericia', 'Furtividade')?.palavra === 'Foi notado', 'Furtividade: Foi notado')
ok(veredito(10, undefined, 'atributo') === undefined, 'sem PR, sem veredito')
ok(!/resist/i.test(palavrasDoTeste('pericia', 'Percepção').sim + palavrasDoTeste('atributo').nao), '"resistiu" só na resistência')
ok(/precisava de 13/.test(veredito(15, 13, 'pericia', 'Percepção')!.frase), 'a frase diz o número a bater')

// ---- Rolagem: a frase termina com o veredito
const r = executeRollIntent({ kind: 'check', description: 'Percepção', modifier: 50, pr: 13, teste: 'pericia', pericia: 'Percepção' })
ok(/PERCEBEU/.test(r.summary) && r.passou === true, 'rolagem com PR: ' + r.summary)
const r2 = executeRollIntent({ kind: 'check', description: 'Teste de Força', modifier: -50, pr: 13 })
ok(/NÃO CONSEGUIU/.test(r2.summary) && r2.passou === false, 'rolagem sem tipo usa Conseguiu: ' + r2.summary)
// (O 1 e o 20 naturais também põem um travessão na frase: procura as palavras do veredito.)
for (let i = 0; i < 200; i++) {
  const semPr = executeRollIntent({ kind: 'check', description: 'Teste', modifier: 0 }).summary
  ok(!/CONSEGUIU|precisava de/.test(semPr), 'sem PR, sem veredito na frase: ' + semPr)
}

// ---- Jutsus: quem rola
const ler = (n: string) => readJutsu(findCatalogEntry(n)!)
ok(ler('TÉCNICA DE SUBSTITUIÇÃO').mode === 'none', 'Substituição não tem teste: o bônus de +2 não é resistência')
ok(ler('ESTILO RELÂMPAGO: REFLEXOS ELÉTRICOS').mode === 'none', 'Reflexos Elétricos: vantagem nos SEUS testes')
ok(ler('BARREIRA MENTAL').mode === 'none', 'Barreira Mental: vantagem nos seus testes')
ok(ler('PREPARAR').mode === 'none', 'Preparar: bônus quando você resiste')
ok(ler('IMAGEM MAIOR').mode === 'none', 'Imagem Maior: desacreditar é depois, por conta de quem vê')
const ruptura = ler('RUPTURA DE SELOS UZUMAKI')
ok(ruptura.mode === 'check' && ruptura.saveAttribute === 'intelligence', 'Ruptura de Selos: teste seu de Inteligência')
ok(ler('QUEBRA DE GENJUTSU').mode === 'check', 'Quebra de Genjutsu: teste seu de Sabedoria')
ok(ler('IMPULSO MENTAL').mode === 'save', '"testes de Inteligência" no plural também é resistência do alvo')
const fios = ler('ARMADILHA DE FIOS')
ok(fios.mode === 'save' && fios.saveAttribute === 'dexterity', 'Armadilha de Fios: o alvo resiste com Destreza (o "escapar" vem depois)')
const possessao = ler('POSSESSÃO DAS SOMBRAS')
ok(possessao.mode === 'save', 'Possessão das Sombras: o alvo resiste')
ok(ler('ESTILO TERRA: CAIXÃO DE ROCHA').mode === 'save', 'Caixão de Rocha: o alvo resiste')
const armadilha = ler('ESTILO FOGO: ARMADILHA FLAMEJANTE')
ok(armadilha.mode === 'save' && armadilha.saveAttribute === 'dexterity', 'Armadilha Flamejante: a resistência é de Destreza (Inteligência é para achar o selo)')
ok(quemRolaOTeste('Ao ativar este jutsu, faça um teste de Sabedoria.')?.modo === 'check', 'faça um teste = quem lança')
ok(quemRolaOTeste('O alvo deve fazer um teste de resistência de Destreza.')?.modo === 'save', 'o alvo deve = resistência')

// ---- Frases do resultado
const ninja: Caster = {
  id: 'n', name: 'Shikamaru', proficiencyBonus: 2, chakra: { current: 10, max: 10 }, resistancePoints: 13,
  modifiers: { strength: 0, dexterity: 0, constitution: 0, intelligence: 50, wisdom: 0, charisma: 0 },
}
const base = { caster: ninja, classification: 'Ninjutsu', attackAttribute: 'intelligence' as const, proficient: false }
const sub = resolveCast({ ...base, jutsuName: 'Substituição', mode: 'none' })
ok(/DEU CERTO/.test(sub.summary) && !/resist/i.test(sub.summary), 'sem rolagem: "deu certo", nada de resistiu: ' + sub.summary)
const teste = resolveCast({ ...base, jutsuName: 'Ruptura', mode: 'check', saveAttribute: 'intelligence' })
ok(/CONSEGUIU/.test(teste.summary) && /contra o seu PR, 13/.test(teste.summary) && teste.hit, 'teste seu: ' + teste.summary)
const falha = resolveCast({ ...base, caster: { ...ninja, modifiers: { ...ninja.modifiers, intelligence: -50 } }, jutsuName: 'Ruptura', mode: 'check', saveAttribute: 'intelligence' })
ok(/NÃO CONSEGUIU/.test(falha.summary) && !falha.hit, 'teste seu falhou: ' + falha.summary)
const alvo = { name: 'Kiba', hp: { current: 30, max: 30 }, resistancePoints: 1, armorClass: 10, modifiers: ninja.modifiers } as never
const resistiu = resolveCast({ ...base, jutsuName: 'Caixão', mode: 'save', saveAttribute: 'dexterity', damage: '2d6', target: alvo })
ok(/Kiba rola a resistência de Destreza/.test(resistiu.summary) && /RESISTIU: não sofre o efeito/.test(resistiu.summary), 'resistência: ' + resistiu.summary)
const naoResistiu = resolveCast({ ...base, jutsuName: 'Caixão', mode: 'save', saveAttribute: 'dexterity', damage: '2d6', target: { ...(alvo as object), resistancePoints: 99 } as never })
ok(/NÃO RESISTIU: sofre o efeito, \d+ de dano/.test(naoResistiu.summary), 'não resistiu: ' + naoResistiu.summary)
console.log('veredito: OK')
