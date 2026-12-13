import { newId } from './id'
import { getProficiencyBonus } from '../data/xpTable'
import { summonSize } from './summon'
import type { AttributeKey, Attributes, BestiaryEntry, NPC, NpcAttack } from '../types'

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

const ATRIBUTO_POR_NOME: Record<string, AttributeKey> = {
  forca: 'strength',
  destreza: 'dexterity',
  constituicao: 'constitution',
  inteligencia: 'intelligence',
  sabedoria: 'wisdom',
  carisma: 'charisma',
}

/**
 * O atributo que a arma natural soma ao dano: a linha "Dano ... = Dado de
 * Dano + Atributo de Força" logo depois do nome da arma.
 */
export function atributoDaArma(texto: string, arma: string): AttributeKey | undefined {
  const linhas = texto.split('\n').map((l) => l.trim())
  const i = linhas.indexOf(arma)
  if (i < 0) return undefined
  for (const l of linhas.slice(i + 1, i + 4)) {
    const m = l
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .match(/atributo de (forca|destreza|constituicao|inteligencia|sabedoria|carisma)/)
    if (m) return ATRIBUTO_POR_NOME[m[1]]
  }
  return undefined
}

/**
 * "Dado de Dano + Atributo": o atributo entra pelo MODIFICADOR, como num
 * personagem (Força 16 → +3). Ler o valor bruto (+16) faria um lobo Rank D
 * matar um genin com uma mordida. Sem atributos na ficha, fica só o dado.
 */
export function comAtributo(dado: string, chave: AttributeKey | undefined, atributos: Attributes | undefined): string {
  const valor = chave ? atributos?.[chave] : undefined
  if (valor === undefined) return dado
  const mod = Math.floor((valor - 10) / 2)
  return mod === 0 ? dado : `${dado}${mod > 0 ? '+' : ''}${mod}`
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
  // Invocação e bicho tirado das tribos/fauna (sourceId) usam o subsistema
  // de tamanho; criatura inventada do zero fica com o d6 de sempre.
  const usaTamanho = e.kind === 'summon' || Boolean(e.sourceId && e.size)
  const dadoDeDano = usaTamanho ? t.damageDie : '1d6'
  const bonusDeAtaque = usaTamanho ? e.attackModifier + t.attackBonus : e.attackModifier
  const golpes: NpcAttack[] = armasDe(e.attacksText).map((nome) => ({
    id: newId(),
    name: nome,
    bonus: bonusDeAtaque,
    damage: comAtributo(dadoDeDano, atributoDaArma(e.attacksText, nome), e.attributes),
  }))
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
    attacks:
      e.attacks && e.attacks.length > 0
        ? e.attacks.map((a) => ({ ...a, id: newId() }))
        : golpes.length > 0
          ? golpes
          : [{ id: newId(), name: 'Ataque', bonus: bonusDeAtaque, damage: dadoDeDano }],
    proficiencyBonus: e.level ? getProficiencyBonus(e.level) : 3,
    skills: e.skills || undefined,
    specialFeatures: e.specialFeatures || undefined,
    // Tamanho e pontuações brutas: é com elas que a invocação faz os próprios
    // testes ("1d4 + atributo bruto contra o próprio PR").
    summonSize: usaTamanho ? (e.size ?? 'M') : undefined,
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
    tokenVistas: e.tokenVistas,
    folder: e.folder,
    enxame: e.enxame,
  }
}
