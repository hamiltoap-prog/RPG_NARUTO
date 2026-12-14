/**
 * Usar um item da mochila: o que ele faz e como a ficha fica depois.
 *
 * Arquivo puro e sem dependências, compartilhado entre o servidor (a função
 * `usarItem`, que é quem de fato grava) e o app (que só mostra o botão e o
 * texto "o que acontece"). O jogador nunca grava a própria mochila ao usar:
 * se gravasse, poderia também repor o item pelo console do navegador. O
 * servidor confere o dono, desconta a unidade e aplica o efeito.
 *
 * Efeitos do manual (docs/rules/07-equipamentos.md, Ferramentas Médicas):
 *  - Pílula de Sangue: 2d4+2 PV (Maior 4d4+4, Superior 6d4+6, Suprema 10d4+20);
 *  - Pílula de Chakra: 1d8 PC (Maior 2d8, Superior 4d8, Suprema 10d8);
 *  - Pílula de Ração Militar: 1d8 PV temporários por 1h, não acumula
 *    (Maior 2d8, Superior 4d8, Suprema 10d8);
 *  - Kit Médico (5 usos) e Kit Antídoto (5 seringas): cada uso gasta um.
 * O resto se gasta (uma unidade sai) e o efeito é narrado pelo mestre.
 */

export type EfeitoDoItem =
  /** Recupera PV, até o máximo. */
  | { tipo: 'pv'; dados: string }
  /** Recupera chakra, até o máximo. */
  | { tipo: 'chakra'; dados: string }
  /** PV temporários: não acumulam — fica o maior entre o que já tinha e o novo. */
  | { tipo: 'pvTemp'; dados: string }
  /** Só se gasta; o efeito é narrado (explosivo, veneno, antídoto...). */
  | { tipo: 'gasto' }

export interface ComoUsar {
  efeito: EfeitoDoItem
  /** Quantos usos tem cada unidade (Kit Médico: 5). Ausente = 1. */
  usosPorUnidade?: number
  /** Pode ser dado a outro personagem (a pílula na boca do aliado caído). */
  emOutro: boolean
  /** Uma linha, em palavras simples, do que acontece ao usar. */
  explica: string
}

/** Item como está na ficha (o mesmo formato de InventoryItem do app). */
export interface ItemNaMochila {
  id: string
  name: string
  quantity: number
  note?: string
  puppetId?: string
  /** Usos que restam na unidade aberta (Kit Médico começa com 5). */
  usos?: number
}

export interface Barra {
  current: number
  max: number
  /** PV temporários (só em hp). */
  temp?: number
}

function normalizar(nome: string): string {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

const PILULAS: Record<string, EfeitoDoItem> = {
  'pilula de sangue': { tipo: 'pv', dados: '2d4+2' },
  'pilula de sangue maior': { tipo: 'pv', dados: '4d4+4' },
  'pilula de sangue superior': { tipo: 'pv', dados: '6d4+6' },
  'pilula de sangue suprema': { tipo: 'pv', dados: '10d4+20' },
  'pilula de chakra': { tipo: 'chakra', dados: '1d8' },
  'pilula de chakra maior': { tipo: 'chakra', dados: '2d8' },
  'pilula de chakra superior': { tipo: 'chakra', dados: '4d8' },
  'pilula de chakra suprema': { tipo: 'chakra', dados: '10d8' },
  'pilula de racao militar': { tipo: 'pvTemp', dados: '1d8' },
  'pilula de racao militar maior': { tipo: 'pvTemp', dados: '2d8' },
  'pilula de racao militar superior': { tipo: 'pvTemp', dados: '4d8' },
  'pilula de racao militar suprema': { tipo: 'pvTemp', dados: '10d8' },
}

/** Itens que não se gastam: ficam na mochila e não têm botão de usar. */
const DURAVEIS = new Set(
  [
    'Rádio Comunicador',
    'Bloqueador de Rádio',
    'Rádio Comunicador (Acoplado)',
    'Dispositivo de Videochamada',
    'Dispositivo de Rastreamento de Rádio',
    'Cartões de Acesso',
    'Pergaminhos de Gravação',
    'Pergaminho de Gravação',
    'Pergaminhos de Dados',
    'Pergaminhos de Servidor de Dados',
    'Respirador Aquático',
    'Respirador',
    'Mochila',
    'Bolsa de Cintura',
    'Bolsa de Cinto',
    'Bolsa de Perna',
    'Pergaminho de Armazenamento',
    'Cantil Térmico',
    'Garrafa Térmica',
    'Saco de Dormir',
    'Cobertor',
    'Relógio de Bolso',
    'Corda (15 metros)',
    'Gancho de Escalada',
    'Gerador de Aquecimento',
    'Rádio Sinalizador',
    'Binóculos',
    'Espelho',
    'Pá',
    'Barraca para Duas Pessoas',
    'Barraca',
    'Tecido de Contenção',
    'Caderno',
    'Utensílios de Escrita',
    'Roupas Finas',
  ].map(normalizar),
)

/**
 * Como se usa este item, ou `null` se ele não se gasta (mochila, rádio,
 * corda...) — aí não há botão de usar. Item da mesa que o app não conhece se
 * gasta: uma unidade sai e o mestre narra o efeito.
 */
export function comoUsar(nome: string, puppetId?: string): ComoUsar | null {
  if (puppetId) return null
  const n = normalizar(nome)
  if (DURAVEIS.has(n)) return null

  const pilula = PILULAS[n]
  if (pilula?.tipo === 'pv') {
    return {
      efeito: pilula,
      emOutro: true,
      explica: `recupera ${pilula.dados} PV`,
    }
  }
  if (pilula?.tipo === 'chakra') {
    return {
      efeito: pilula,
      emOutro: true,
      explica: `recupera ${pilula.dados} de chakra`,
    }
  }
  if (pilula?.tipo === 'pvTemp') {
    return {
      efeito: pilula,
      emOutro: true,
      explica: `${pilula.dados} PV temporários por 1 hora (não acumula: fica o maior; no máximo 2 por dia)`,
    }
  }
  if (n === 'kit medico') {
    return {
      efeito: { tipo: 'gasto' },
      usosPorUnidade: 5,
      emOutro: true,
      explica: 'estabiliza quem está com 0 PV, sem teste (5 usos por kit)',
    }
  }
  if (n === 'kit antidoto') {
    return {
      efeito: { tipo: 'gasto' },
      usosPorUnidade: 5,
      emOutro: true,
      explica: 'cura veneno ou dá vantagem contra veneno por 1 hora (5 seringas por kit)',
    }
  }
  if (n.startsWith('kit de ')) {
    return {
      efeito: { tipo: 'gasto' },
      usosPorUnidade: 5,
      emOutro: false,
      explica: 'gasta um dos 5 usos do kit',
    }
  }
  return {
    efeito: { tipo: 'gasto' },
    emOutro: false,
    explica: 'gasta uma unidade; o mestre narra o efeito',
  }
}

/** Rolagem de "NdM+B". `sorteio` devolve de 1 a `lados` (trocável nos testes). */
export function rolarDados(
  notacao: string,
  sorteio: (lados: number) => number = (lados) => 1 + Math.floor(Math.random() * lados),
): { total: number; dados: number[]; lados: number } {
  const m = /^\s*(\d+)\s*d\s*(\d+)\s*(?:([+-])\s*(\d+))?\s*$/i.exec(notacao)
  if (!m) {
    const fixo = Number(notacao)
    return { total: Number.isFinite(fixo) ? fixo : 0, dados: [], lados: 20 }
  }
  const qtd = Number(m[1])
  const lados = Number(m[2])
  const bonus = m[4] ? Number(m[4]) * (m[3] === '-' ? -1 : 1) : 0
  const dados = Array.from({ length: qtd }, () => sorteio(lados))
  return {
    total: Math.max(0, dados.reduce((a, b) => a + b, 0) + bonus),
    dados,
    lados,
  }
}

export interface UsoDoItem {
  /** A mochila de quem usou, já com a unidade (ou o uso) descontada. */
  mochila: ItemNaMochila[]
  /** Barras de quem recebeu o efeito, quando mudaram. */
  hp?: Barra
  chakra?: Barra
  /** Quem recebeu voltou de 0 PV. */
  levantou?: boolean
  /** O que aconteceu, numa frase. */
  resumo: string
  dados?: number[]
  lados?: number
  total?: number
}

/**
 * Usa uma unidade do item `itemId` de `dono`, com o efeito em `alvo` (o
 * próprio dono, ou um aliado quando o item permite). Devolve o erro em
 * palavras se não der.
 */
export function usarItem(params: {
  dono: { name: string; equipment: ItemNaMochila[] }
  alvo: { name: string; hp: Barra; chakra: Barra }
  alvoEhODono: boolean
  itemId: string
  sorteio?: (lados: number) => number
}): UsoDoItem | { erro: string } {
  const { dono, alvo, alvoEhODono, itemId, sorteio } = params
  const item = dono.equipment.find((i) => i.id === itemId)
  if (!item || item.quantity < 1) return { erro: 'Esse item não está mais na mochila.' }
  const uso = comoUsar(item.name, item.puppetId)
  if (!uso) return { erro: `${item.name} não se gasta: fica na mochila.` }
  if (!alvoEhODono && !uso.emOutro) return { erro: `${item.name} só pode ser usado em si mesmo.` }

  // Desconta: com usos por unidade, gasta um uso e só tira a unidade quando
  // os usos acabam.
  let mochila: ItemNaMochila[]
  let sobra = ''
  if (uso.usosPorUnidade && uso.usosPorUnidade > 1) {
    const restavam = item.usos ?? uso.usosPorUnidade
    const agora = restavam - 1
    if (agora > 0) {
      mochila = dono.equipment.map((i) => (i.id === item.id ? { ...i, usos: agora } : i))
      sobra = ` (restam ${agora} uso${agora === 1 ? '' : 's'} neste kit${item.quantity > 1 ? `, mais ${item.quantity - 1} fechado${item.quantity - 1 === 1 ? '' : 's'}` : ''})`
    } else {
      mochila = descontarUnidade(dono.equipment, item.id)
      sobra = ` (o kit acabou${item.quantity > 1 ? `; restam ${item.quantity - 1}` : ''})`
    }
  } else {
    mochila = descontarUnidade(dono.equipment, item.id)
    sobra = item.quantity > 1 ? ` (restam ${item.quantity - 1})` : ' (era o último)'
  }

  // Quem usou já aparece como autor no registro: a frase começa pelo item.
  const quem = alvoEhODono ? item.name : `${item.name} em ${alvo.name}`
  const efeito = uso.efeito

  if (efeito.tipo === 'pv') {
    const r = rolarDados(efeito.dados, sorteio)
    const antes = alvo.hp.current
    const depois = Math.min(alvo.hp.max, antes + r.total)
    return {
      mochila,
      hp: { ...alvo.hp, current: depois },
      levantou: antes === 0 && depois > 0,
      resumo: `${quem} — ${efeito.dados} (${r.dados.join(', ')}) = ${r.total} — RECUPEROU ${depois - antes} PV (${depois}/${alvo.hp.max})${sobra}`,
      dados: r.dados,
      lados: r.lados,
      total: r.total,
    }
  }
  if (efeito.tipo === 'chakra') {
    const r = rolarDados(efeito.dados, sorteio)
    const antes = alvo.chakra.current
    const depois = Math.min(alvo.chakra.max, antes + r.total)
    return {
      mochila,
      chakra: { ...alvo.chakra, current: depois },
      resumo: `${quem} — ${efeito.dados} (${r.dados.join(', ')}) = ${r.total} — RECUPEROU ${depois - antes} de chakra (${depois}/${alvo.chakra.max})${sobra}`,
      dados: r.dados,
      lados: r.lados,
      total: r.total,
    }
  }
  if (efeito.tipo === 'pvTemp') {
    const r = rolarDados(efeito.dados, sorteio)
    const tinha = alvo.hp.temp ?? 0
    const fica = Math.max(tinha, r.total)
    return {
      mochila,
      hp: { ...alvo.hp, temp: fica },
      resumo:
        `${quem} — ${efeito.dados} (${r.dados.join(', ')}) = ${r.total} — ` +
        (fica > tinha
          ? `GANHOU ${fica} PV TEMPORÁRIOS por 1 hora (o dano gasta estes primeiro)`
          : `NÃO SOMOU: já tinha ${tinha} PV temporários, e eles não acumulam`) +
        sobra,
      dados: r.dados,
      lados: r.lados,
      total: r.total,
    }
  }
  return {
    mochila,
    resumo: `${quem} — ${uso.explica}${sobra}`,
  }
}

function descontarUnidade(lista: ItemNaMochila[], id: string): ItemNaMochila[] {
  const out: ItemNaMochila[] = []
  for (const i of lista) {
    if (i.id !== id) {
      out.push(i)
      continue
    }
    if (i.quantity <= 1) continue
    // Abriu uma unidade nova: os usos voltam ao cheio (o campo some).
    const { usos: _usos, ...resto } = i
    void _usos
    out.push({ ...resto, quantity: i.quantity - 1 })
  }
  return out
}

/**
 * Dano em PV com os temporários: eles se gastam primeiro, e o que sobra sai
 * do PV de verdade.
 */
export function danoNoPv(hp: Barra, dano: number): Barra {
  if (dano <= 0) return hp
  const temp = hp.temp ?? 0
  const noTemp = Math.min(temp, dano)
  const noPv = dano - noTemp
  const out: Barra = { ...hp, current: Math.max(0, hp.current - noPv) }
  if (hp.temp !== undefined) out.temp = temp - noTemp
  return out
}
