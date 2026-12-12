/**
 * Checagem das contas da ficha quando o mestre mexe no XP
 * (lib/characterMath: mudancaDeXp).
 * Rodar: npm run check
 */
import { CLASSES } from '../../data/classes'
import { xpForLevel } from '../../data/xpTable'
import { calculateDerivedStats, mudancaDeXp } from '../characterMath'
import type { Attributes } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

const classe = CLASSES[0]
const attributes: Attributes = { strength: 12, dexterity: 14, constitution: 14, intelligence: 10, wisdom: 10, charisma: 8 }
const base = calculateDerivedStats(attributes, classe, 1)
// Ficha nível 1 com armadura (+2 na CA), 5 PV extras de talento e ferida.
const ninja = {
  name: 'Teste',
  xp: xpForLevel(1),
  level: 1,
  attributes,
  hp: { current: base.hp + 5 - 4, max: base.hp + 5 },
  chakra: { current: base.chakra, max: base.chakra },
  armorClass: base.armorClass + 2,
  proficiencyBonus: base.proficiencyBonus,
  resistancePoints: base.resistancePoints,
}

// 1. XP sem mudar de nível: só o XP.
const pouco = mudancaDeXp(ninja, classe, ninja.xp + 10)
ok(Object.keys(pouco.patch).length === 1 && pouco.patch.xp === ninja.xp + 10, `XP pequeno mexeu em mais coisa: ${JSON.stringify(pouco.patch)}`)
ok(/ganhou 10 XP/.test(pouco.resumo), `resumo: ${pouco.resumo}`)

// 2. Sobe para o nível 5: a diferença do nível soma no que a ficha tem.
const n5 = calculateDerivedStats(attributes, classe, 5)
const sobe = mudancaDeXp(ninja, classe, xpForLevel(5))
const p = sobe.patch as typeof ninja & { level: number }
ok(sobe.nivelDepois === 5 && p.level === 5, `não subiu para o 5: ${sobe.nivelDepois}`)
ok(p.hp.max === n5.hp + 5, `PV extra do talento sumiu: ${p.hp.max} (esperado ${n5.hp + 5})`)
ok(p.hp.current === p.hp.max - 4, `PV atual não subiu junto: ${p.hp.current}/${p.hp.max}`)
ok(p.armorClass === n5.armorClass + 2, `armadura sumiu da CA: ${p.armorClass} (esperado ${n5.armorClass + 2})`)
ok(p.proficiencyBonus === n5.proficiencyBonus && p.resistancePoints === n5.resistancePoints, 'proficiência/PR do nível 5')
ok(/subiu para o nível 5/.test(sobe.resumo), `resumo: ${sobe.resumo}`)

// 3. Volta ao nível 1: tudo como era, menos o PV atual (cortado no máximo).
const nivel5 = { ...ninja, ...p }
const desce = mudancaDeXp(nivel5, classe, xpForLevel(1))
const d = desce.patch as typeof ninja
ok(d.hp.max === ninja.hp.max && d.armorClass === ninja.armorClass && d.resistancePoints === ninja.resistancePoints, 'descer não desfaz a subida')
ok(d.hp.current <= d.hp.max, 'PV atual acima do máximo')
ok(/desceu para o nível 1/.test(desce.resumo), `resumo: ${desce.resumo}`)

// 4. XP não fica negativo nem quebrado.
ok(mudancaDeXp(ninja, classe, -50).patch.xp === 0 && mudancaDeXp(ninja, classe, Number.NaN).patch.xp === 0, 'XP negativo/NaN')
// 5. Sem classe conhecida: mexe só no XP.
ok(Object.keys(mudancaDeXp(ninja, undefined, xpForLevel(5)).patch).length === 1, 'sem classe mexeu no nível')

console.log('ficha: XP e nível do mestre, tudo certo')
