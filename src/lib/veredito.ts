/**
 * O resultado de um teste em palavras de gente: "Percebeu", "Não sabe",
 * "Resistiu".
 *
 * A regra do manual (09-outras-mecanicas.md): todo teste é 1d20 +
 * modificador (+ proficiência) e dá certo quando bate o PR de QUEM ROLA.
 * Antes o app mostrava só a conta ("d20(14) + 3 = 17") e a mesa tinha de
 * comparar de cabeça. Agora a frase diz o que aconteceu.
 *
 * Cada tipo de teste tem a palavra que responde à pergunta dele: Percepção
 * responde "percebeu?", História responde "sabe?", resistência responde
 * "resistiu?". "Resistiu" fica SÓ para resistência — num teste de perícia a
 * pessoa não está resistindo a nada.
 */

export type TipoDeTeste = 'atributo' | 'pericia' | 'resistencia' | 'saber'

export interface Palavras {
  sim: string
  nao: string
  /** O que o sim e o não querem dizer, em uma frase curta. */
  explicaSim: string
  explicaNao: string
}

const CONSEGUIU: Palavras = { sim: 'Conseguiu', nao: 'Não conseguiu', explicaSim: 'deu certo', explicaNao: 'não deu certo' }
const SABE: Palavras = { sim: 'Sabe', nao: 'Não sabe', explicaSim: 'conhece o assunto', explicaNao: 'não conhece o assunto' }

/** A palavra de cada perícia (as que não estão aqui usam "Conseguiu"). */
const DA_PERICIA: Record<string, Palavras> = {
  Percepção: { sim: 'Percebeu', nao: 'Não percebeu', explicaSim: 'notou o que havia para notar', explicaNao: 'não notou nada de diferente' },
  Investigação: { sim: 'Achou', nao: 'Não achou', explicaSim: 'encontrou a pista ou o detalhe', explicaNao: 'não encontrou nada' },
  Intuição: { sim: 'Sacou', nao: 'Não sacou', explicaSim: 'entendeu a intenção ou a mentira', explicaNao: 'não percebeu a intenção' },
  Furtividade: { sim: 'Passou despercebido', nao: 'Foi notado', explicaSim: 'ninguém o viu nem ouviu', explicaNao: 'alguém o viu ou ouviu' },
  Enganação: { sim: 'Enganou', nao: 'Não enganou', explicaSim: 'acreditaram nele', explicaNao: 'desconfiaram' },
  Persuasão: { sim: 'Convenceu', nao: 'Não convenceu', explicaSim: 'conseguiu o que pediu', explicaNao: 'não foi atendido' },
  Intimidação: { sim: 'Intimidou', nao: 'Não intimidou', explicaSim: 'o outro se encolheu', explicaNao: 'o outro não se abalou' },
  História: SABE,
  Natureza: SABE,
  Medicina: { sim: 'Conseguiu', nao: 'Não conseguiu', explicaSim: 'identificou ou tratou o problema', explicaNao: 'não identificou nem tratou' },
  Sobrevivência: { sim: 'Conseguiu', nao: 'Não conseguiu', explicaSim: 'achou o rastro ou o caminho', explicaNao: 'perdeu o rastro ou o caminho' },
}

/** As palavras do teste: a perícia decide; sem perícia, o tipo decide. */
export function palavrasDoTeste(tipo: TipoDeTeste, pericia?: string): Palavras {
  if (tipo === 'resistencia') {
    return { sim: 'Resistiu', nao: 'Não resistiu', explicaSim: 'não sofre o efeito', explicaNao: 'sofre o efeito' }
  }
  if (tipo === 'saber') return SABE
  if (tipo === 'pericia' && pericia && DA_PERICIA[pericia]) return DA_PERICIA[pericia]
  return CONSEGUIU
}

export interface Veredito {
  passou: boolean
  /** "Percebeu", "Não resistiu". */
  palavra: string
  /** "PERCEBEU — notou o que havia para notar (precisava de 13)". */
  frase: string
}

/**
 * Compara o total com o PR de quem rolou e diz o que aconteceu.
 * Sem PR conhecido (ficha sem o número), não há veredito.
 */
export function veredito(total: number, pr: number | undefined, tipo: TipoDeTeste, pericia?: string): Veredito | undefined {
  if (pr === undefined || !Number.isFinite(pr) || pr <= 0) return undefined
  const p = palavrasDoTeste(tipo, pericia)
  const passou = total >= pr
  const palavra = passou ? p.sim : p.nao
  return {
    passou,
    palavra,
    frase: `${palavra.toUpperCase()} — ${passou ? p.explicaSim : p.explicaNao} (precisava de ${pr} ou mais)`,
  }
}
