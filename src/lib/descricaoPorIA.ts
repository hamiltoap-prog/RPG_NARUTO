import type { CharacterDescription } from '../types'

/**
 * "Preencher com IA" na criação de personagem do JOGADOR.
 *
 * O jogador cola a história do personagem (ou uma descrição solta) e a IA só
 * DISTRIBUI o texto nos campos de descrição da ficha: título/apelido, idade,
 * aparência, personalidade, ideais, vínculos (quem ele conhece), defeitos e a
 * história. Nada de regra: clã, classe, atributos, afinidade, jutsus,
 * equipamento, nível e posto continuam escolhidos à mão pelo jogador — a IA
 * nem recebe esses campos para preencher.
 *
 * Aqui fica só o que é puro (instruções, esquema da resposta, limpeza e a
 * mistura com o que o jogador já escreveu); a conversa com o Gemini é de
 * `lib/ia/gemini.ts`.
 */

/** Os campos que a IA pode preencher — e só eles. */
export interface DescricaoDaIA {
  titulo: string
  /** 0 = a história não diz. */
  idade: number
  aparencia: string
  personalidade: string
  ideais: string
  vinculos: string
  defeitos: string
  historia: string
}

/** O que a tela de criação guarda: a descrição da ficha e a história (que vira nota). */
export interface TextosDoPersonagem {
  description: CharacterDescription
  historia: string
}

/** Teto do texto colado (cabe com folga no pedido ao Gemini). */
export const LIMITE_DO_TEXTO = 15_000

const LIMITES: Record<Exclude<keyof DescricaoDaIA, 'idade'>, number> = {
  titulo: 80,
  aparencia: 1200,
  personalidade: 1200,
  ideais: 800,
  vinculos: 1500,
  defeitos: 800,
  historia: 6000,
}

export interface ContextoDaDescricao {
  nome: string
  cla?: string
  classe?: string
  /** A IA pode completar o que a história não diz (sem inventar regra). */
  completar: boolean
}

export function instrucoesDaDescricao(c: ContextoDaDescricao): string {
  return `Você ajuda um jogador de um RPG de mesa no mundo de Naruto a preencher a parte de DESCRIÇÃO da ficha do personagem dele.

O personagem: ${c.nome || 'sem nome ainda'}${c.cla ? `, do clã ${c.cla}` : ''}${c.classe ? `, classe ${c.classe}` : ''}.

O jogador vai colar um texto (a história do personagem, anotações soltas, uma descrição). Sua tarefa é LER e DISTRIBUIR esse conteúdo nos campos certos:
- titulo: título ou apelido pelo qual é conhecido (curto). Só se o texto der um.
- idade: número inteiro, se o texto disser (ou deixar claro). Se não disser, 0.
- aparencia: corpo, rosto, cabelo, olhos, roupas, marcas, cicatrizes, jeito de se portar.
- personalidade: traços de personalidade, manias, como trata os outros.
- ideais: no que acredita, o que o move, objetivos e sonhos.
- vinculos: as PESSOAS que ele conhece e a relação com cada uma (família, mestre, amigos, rivais, inimigos, time, amor), e também lugares, grupos ou objetos importantes para ele. Um vínculo por linha, no formato "Nome — relação e o que importa".
- defeitos: fraquezas de caráter, medos, vícios, traumas.
- historia: a história em si, organizada em ordem, em parágrafos curtos (separe os parágrafos com uma linha em branco). Mantenha os acontecimentos, nomes e detalhes que o jogador escreveu; pode reescrever para ficar claro, sem encurtar demais.

Regras:
- Escreva em português do Brasil, na terceira pessoa.
- Use o que está no texto. Um mesmo fato pode servir a mais de um campo (ex.: a morte do irmão vai para a história e o medo que deixou vai para defeitos).
${
  c.completar
    ? '- Quando o texto não falar de um campo, você PODE completar com algo coerente com o resto (curto e plausível), sem contradizer o que o jogador escreveu.'
    : '- NÃO invente: se o texto não falar de um campo, devolva texto vazio "" (e idade 0). O jogador preenche depois.'
}
- NUNCA trate de regras do jogo: nada de atributos, números, nível, rank/posto, clã, classe, afinidade elemental, jutsus, técnicas ou equipamento como escolha de ficha. Se a história citar uma técnica ou um rank, isso pode aparecer só como fato narrado dentro da história.
- Responda só com o JSON pedido.`
}

const S = () => ({ type: 'STRING' })

export function esquemaDaDescricao(): object {
  return {
    type: 'OBJECT',
    properties: {
      titulo: S(),
      idade: { type: 'INTEGER' },
      aparencia: S(),
      personalidade: S(),
      ideais: S(),
      vinculos: S(),
      defeitos: S(),
      historia: S(),
    },
    required: ['titulo', 'idade', 'aparencia', 'personalidade', 'ideais', 'vinculos', 'defeitos', 'historia'],
  }
}

function texto(v: unknown, max: number): string {
  if (typeof v !== 'string') return ''
  const limpo = v.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  return limpo.length > max ? `${limpo.slice(0, max - 1).trimEnd()}…` : limpo
}

/** A resposta da IA, conferida: só os campos esperados, com tamanho limitado. */
export function validarDescricao(bruto: unknown): DescricaoDaIA {
  const r = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>
  const idade = Math.round(Number(r.idade))
  return {
    titulo: texto(r.titulo, LIMITES.titulo),
    idade: Number.isFinite(idade) && idade > 0 && idade <= 1000 ? idade : 0,
    aparencia: texto(r.aparencia, LIMITES.aparencia),
    personalidade: texto(r.personalidade, LIMITES.personalidade),
    ideais: texto(r.ideais, LIMITES.ideais),
    vinculos: texto(r.vinculos, LIMITES.vinculos),
    defeitos: texto(r.defeitos, LIMITES.defeitos),
    historia: texto(r.historia, LIMITES.historia),
  }
}

/**
 * A descrição com a idade nova. Sem idade (vazia, zero, inválida), o campo
 * SAI da descrição: o Firestore não aceita `undefined`.
 */
export function comIdade<T extends { age?: number }>(d: T, idade: number | string | undefined): T {
  const n = Math.round(Number(idade))
  const copia = { ...d }
  delete copia.age
  if (Number.isFinite(n) && n > 0) copia.age = n
  return copia
}

/** Quantos campos a IA preencheu (para avisar o jogador). */
export function camposPreenchidos(d: DescricaoDaIA): number {
  return (Object.keys(d) as (keyof DescricaoDaIA)[]).filter((k) => (k === 'idade' ? d.idade > 0 : Boolean(d[k]))).length
}

/**
 * Põe o que a IA devolveu nos campos.
 *
 * `soVazios`: o que o jogador já escreveu fica como está; a IA só preenche o
 * que estava em branco. Sem isso, o que a IA trouxe substitui — mas um campo
 * que a IA devolveu vazio nunca apaga o que já havia.
 *
 * Posto (`rank`) não é tocado: é do mestre.
 */
export function aplicarDescricao(atual: TextosDoPersonagem, ia: DescricaoDaIA, soVazios: boolean): TextosDoPersonagem {
  const escolher = (velho: string, novo: string) => (!novo ? velho : soVazios && velho.trim() ? velho : novo)
  const d = atual.description
  const idadeAtual = d.age && d.age > 0 ? d.age : undefined
  const idade = !ia.idade ? idadeAtual : soVazios && idadeAtual ? idadeAtual : ia.idade
  return {
    description: {
      ...comIdade(d, idade),
      title: escolher(d.title, ia.titulo),
      appearance: escolher(d.appearance, ia.aparencia),
      personalityTraits: escolher(d.personalityTraits, ia.personalidade),
      ideals: escolher(d.ideals, ia.ideais),
      bonds: escolher(d.bonds, ia.vinculos),
      flaws: escolher(d.flaws, ia.defeitos),
    },
    historia: escolher(atual.historia, ia.historia),
  }
}
