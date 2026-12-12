import { ATTRIBUTE_KEYS } from '../types'
import type { AttributeKey, Attributes, CharClass, Character, Clan, Modifiers } from '../types'
import { getLevelFromXp, getProficiencyBonus } from '../data/xpTable'

export function calculateModifier(score: number): number {
  return Math.floor((score - 10) / 2)
}

export function calculateModifiers(attributes: Attributes): Modifiers {
  const mods = {} as Modifiers
  for (const key of ATTRIBUTE_KEYS) {
    mods[key] = calculateModifier(attributes[key])
  }
  return mods
}

/** Soma o valor base escolhido pelo jogador aos bônus fixos do clã. */
export function totalAttributes(base: Attributes, clan: Clan | undefined): Attributes {
  const out = {} as Attributes
  for (const key of ATTRIBUTE_KEYS) {
    out[key] = base[key] + (clan?.bonuses[key] ?? 0)
  }
  return out
}

function dieSides(notation: string): number {
  const parts = notation.split('d')
  return Number(parts[1] ?? 6)
}

/** Valor médio de um dado (arredondado para cima), usado para o ganho de
 * PV/PC em níveis acima do 1º sem depender de rolagem aleatória. */
function averageDie(sides: number): number {
  return Math.floor(sides / 2) + 1
}

export interface DerivedStats {
  hp: number
  chakra: number
  armorClass: number
  proficiencyBonus: number
  resistancePoints: number
  modifiers: Modifiers
}

/** PV/PC no 1º nível = dado máximo + Mod. Constituição; cada nível
 * seguinte soma a média do dado + Mod. Constituição (sem rolagem, para não
 * depender de aleatoriedade — o Mestre pode ajustar manualmente na ficha se
 * preferir rolar de verdade). CA = 10 + bônus de armadura + Mod. Destreza +
 * metade do Bônus de Proficiência (arredondado para baixo). PR (Pontos de
 * Resistência) vem direto da tabela de progressão da classe. */
export function calculateDerivedStats(
  attributes: Attributes,
  charClass: CharClass,
  level: number,
  armorBonus = 0,
): DerivedStats {
  const modifiers = calculateModifiers(attributes)
  const clampedLevel = Math.min(20, Math.max(1, level))

  const hitDie = dieSides(charClass.hitDie)
  const chakraDie = dieSides(charClass.chakraDie)

  const hp = Math.max(
    1,
    hitDie + modifiers.constitution + (clampedLevel - 1) * (averageDie(hitDie) + modifiers.constitution),
  )
  const chakra = Math.max(
    1,
    chakraDie + modifiers.constitution + (clampedLevel - 1) * (averageDie(chakraDie) + modifiers.constitution),
  )

  const proficiencyBonus = getProficiencyBonus(clampedLevel)
  const progressionEntry =
    charClass.progression.find((p) => p.level === clampedLevel) ?? charClass.progression[charClass.progression.length - 1]
  const resistancePoints = progressionEntry?.resistancePoints ?? 15

  const armorClass = 10 + armorBonus + modifiers.dexterity + Math.floor(proficiencyBonus / 2)

  return { hp, chakra, armorClass, proficiencyBonus, resistancePoints, modifiers }
}

export function attributeKeysOrdered(): AttributeKey[] {
  return [...ATTRIBUTE_KEYS]
}

/** Iniciativa: 1d20 + Mod. Destreza, com as duas exceções de classe do
 * manual — Mestre Estrategista usa Inteligência, Ninja Caçador soma
 * também o Bônus de Proficiência. */
export function rollInitiative(character: { modifiers: Modifiers; proficiencyBonus: number; classId: string }): number {
  const roll = 1 + Math.floor(Math.random() * 20)
  const mod = character.classId === 'strategist' ? character.modifiers.intelligence : character.modifiers.dexterity
  const extra = character.classId === 'hunter_ninja' ? character.proficiencyBonus : 0
  return roll + mod + extra
}

/** Converte uma fórmula de riqueza inicial tipo "4d4 x 100 Ryo" no valor
 * médio determinístico (sem depender de rolagem aleatória), seguindo a
 * mesma filosofia usada em PV/PC. */
export function averageStartingWealth(formula: string): number {
  const match = formula.match(/(\d+)d(\d+)\s*x\s*(\d+)/i)
  if (!match) return 0
  const [, count, sides, multiplier] = match
  const avgRoll = Number(count) * averageDie(Number(sides))
  return avgRoll * Number(multiplier)
}

export interface MudancaDeXp {
  patch: Record<string, unknown>
  nivelAntes: number
  nivelDepois: number
  /** Frase para o registro da mesa. */
  resumo: string
}

/**
 * O que muda na ficha quando o XP vai para `novoXp` — ganho, perda ou acerto
 * do total.
 *
 * Se o nível muda, PV, chakra, proficiência, CA e Pontos de Resistência mudam
 * pela DIFERENÇA entre a conta do nível antigo e a do novo, somada ao que a
 * ficha já tem. Assim nada que o mestre ou a armadura puseram se perde: a
 * armadura vestida continua na CA, o PV extra de um talento continua no
 * máximo. O PV e o chakra atuais sobem junto com o máximo (o ninja que sobe
 * de nível ganha a vida nova); na descida, só são cortados no máximo novo.
 */
export function mudancaDeXp(
  c: Pick<Character, 'name' | 'xp' | 'level' | 'attributes' | 'hp' | 'chakra' | 'armorClass' | 'proficiencyBonus' | 'resistancePoints'>,
  charClass: CharClass | undefined,
  novoXp: number,
): MudancaDeXp {
  const xp = Math.max(0, Math.round(Number.isFinite(novoXp) ? novoXp : 0))
  const nivelAntes = c.level
  const nivelDepois = charClass ? getLevelFromXp(xp) : nivelAntes
  const diferenca = xp - c.xp
  const quanto = diferenca >= 0 ? `ganhou ${diferenca} XP` : `perdeu ${-diferenca} XP`
  if (!charClass || nivelDepois === nivelAntes) {
    return { patch: { xp }, nivelAntes, nivelDepois, resumo: `${c.name} ${quanto} (total ${xp})` }
  }
  const antes = calculateDerivedStats(c.attributes, charClass, nivelAntes)
  const depois = calculateDerivedStats(c.attributes, charClass, nivelDepois)
  const barra = (atual: { current: number; max: number }, dMax: number) => {
    const max = Math.max(1, atual.max + dMax)
    const current = dMax > 0 ? Math.min(max, atual.current + dMax) : Math.min(atual.current, max)
    return { current: Math.max(0, current), max }
  }
  const meiaProf = (p: number) => Math.floor(p / 2)
  const patch = {
    xp,
    level: nivelDepois,
    proficiencyBonus: c.proficiencyBonus + (depois.proficiencyBonus - antes.proficiencyBonus),
    armorClass: c.armorClass + (meiaProf(depois.proficiencyBonus) - meiaProf(antes.proficiencyBonus)),
    resistancePoints: c.resistancePoints + (depois.resistancePoints - antes.resistancePoints),
    hp: barra(c.hp, depois.hp - antes.hp),
    chakra: barra(c.chakra, depois.chakra - antes.chakra),
  }
  const sentido = nivelDepois > nivelAntes ? 'subiu' : 'desceu'
  return { patch, nivelAntes, nivelDepois, resumo: `${c.name} ${quanto} e ${sentido} para o nível ${nivelDepois} (total ${xp})` }
}
