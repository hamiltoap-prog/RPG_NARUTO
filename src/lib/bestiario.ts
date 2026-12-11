import { newId } from './id'
import { summonSize } from './summon'
import type { BestiaryEntry, NPC, NpcAttack } from '../types'

/**
 * Nomes das armas naturais, que no manual vêm como títulos soltos antes da
 * descrição ("Garras", "Mordida"). É o suficiente para montar um golpe
 * pronto e o mestre não precisar digitar tudo de novo.
 */
export function armasDe(texto: string): string[] {
  return texto
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && l.length < 28 && !/[.:]$/.test(l) && !/^(ataque|dano|alcance)/i.test(l))
    .slice(0, 3)
}

/**
 * A criatura do bestiário vira NPC da mesa — usado no Bestiário ("pôr na
 * mesa") e no painel de peças ("pôr no mapa", que cria o NPC e a peça de uma
 * vez).
 *
 * Leva os golpes prontos junto — sem isso o ataque do bicho ficava só como
 * texto e o mestre fazia a conta na mão toda vez. O Dado de Dano da arma
 * natural da invocação vem do tamanho (04b-invocacoes.md), e o bônus de
 * ataque soma o da tribo com o do tamanho. A ficha inteira vai junto: jutsus,
 * armas, tralha, chakra, afinidade, a arte da peça e a pasta.
 */
export function npcDaCriatura(e: BestiaryEntry, tableId: string): Omit<NPC, 'id'> {
  const t = summonSize(e.size)
  const dadoDeDano = e.kind === 'summon' ? t.damageDie : '1d6'
  const bonusDeAtaque = e.kind === 'summon' ? e.attackModifier + t.attackBonus : e.attackModifier
  const golpes: NpcAttack[] = armasDe(e.attacksText).map((nome) => ({ id: newId(), name: nome, bonus: bonusDeAtaque, damage: dadoDeDano }))
  return {
    tableId,
    name: e.name,
    armorClass: e.armorClass,
    hp: { ...e.hp },
    resistancePoints: e.resistancePoints,
    attacksText: [e.attacksText, e.specialFeatures].filter(Boolean).join('\n\n'),
    notes: e.notes,
    visible: false,
    createdAt: Date.now(),
    imageUrl: e.imageUrl,
    attacks: golpes.length > 0 ? golpes : [{ id: newId(), name: 'Ataque', bonus: bonusDeAtaque, damage: dadoDeDano }],
    proficiencyBonus: 3,
    // Tamanho e pontuações brutas: é com elas que a invocação faz os próprios
    // testes ("1d4 + atributo bruto contra o próprio PR").
    summonSize: e.kind === 'summon' ? (e.size ?? 'M') : undefined,
    attributes: e.attributes,
    jutsus: e.jutsus,
    weapons: e.weapons,
    gearText: e.gearText,
    chakra: e.chakra,
    modifiers: e.modifiers,
    elements: e.elements,
    level: e.level,
    tokenUrl: e.tokenUrl,
    tokenMode: e.tokenMode,
    folder: e.folder,
    enxame: e.enxame,
  }
}
