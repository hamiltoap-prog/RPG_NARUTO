/**
 * Efeitos de voz do mestre — as regras, sem áudio nenhum.
 *
 * O mestre liga efeitos na própria voz (eco, reverb, voz sombria) e todo
 * mundo ouve a voz já modificada: o efeito é aplicado ANTES de a voz sair do
 * aparelho dele. A montagem do áudio fica em `cadeiaDeEfeitos.ts`; aqui estão
 * os valores, os efeitos prontos e o "som do ambiente" do reverb, tudo puro.
 */

export interface EfeitosDeVoz {
  /** Liga e desliga tudo de uma vez, sem perder os ajustes. */
  ativo: boolean
  eco: { ligado: boolean; tempo: number; repeticoes: number; volume: number }
  reverb: { ligado: boolean; tamanho: number; volume: number }
  /** Voz grave e escura: tom abaixo, graves reforçados, agudos cortados. */
  sombria: { ligado: boolean; tom: number; peso: number }
  /** Ouvir a própria voz com o efeito. Só com fone — sem fone, microfonia. */
  meOuvir: boolean
}

/** Limites dos controles. */
export const LIMITES = {
  ecoTempo: [0.05, 1.2],
  ecoRepeticoes: [0, 0.85],
  volume: [0, 1],
  reverbTamanho: [0.3, 6],
  tom: [-12, 0],
  peso: [0, 1],
} as const

export const EFEITOS_DESLIGADOS: EfeitosDeVoz = {
  ativo: false,
  eco: { ligado: false, tempo: 0.32, repeticoes: 0.35, volume: 0.35 },
  reverb: { ligado: false, tamanho: 2.2, volume: 0.35 },
  sombria: { ligado: false, tom: -5, peso: 0.6 },
  meOuvir: false,
}

export interface EfeitoPronto {
  id: string
  nome: string
  descricao: string
  efeitos: Omit<EfeitosDeVoz, 'ativo' | 'meOuvir'>
}

/** Efeitos prontos para a mesa: um clique, e o mestre ajusta se quiser. */
export const EFEITOS_PRONTOS: EfeitoPronto[] = [
  {
    id: 'caverna',
    nome: 'Caverna',
    descricao: 'Reverb grande e úmido, com um eco curto.',
    efeitos: {
      eco: { ligado: true, tempo: 0.18, repeticoes: 0.25, volume: 0.2 },
      reverb: { ligado: true, tamanho: 3.5, volume: 0.55 },
      sombria: { ...EFEITOS_DESLIGADOS.sombria, ligado: false },
    },
  },
  {
    id: 'templo',
    nome: 'Templo',
    descricao: 'Salão de pedra: reverb longo e solene.',
    efeitos: {
      eco: { ...EFEITOS_DESLIGADOS.eco, ligado: false },
      reverb: { ligado: true, tamanho: 5.5, volume: 0.6 },
      sombria: { ...EFEITOS_DESLIGADOS.sombria, ligado: false },
    },
  },
  {
    id: 'eco-distante',
    nome: 'Eco distante',
    descricao: 'Voz que volta do vale, várias vezes.',
    efeitos: {
      eco: { ligado: true, tempo: 0.55, repeticoes: 0.55, volume: 0.45 },
      reverb: { ligado: true, tamanho: 1.5, volume: 0.2 },
      sombria: { ...EFEITOS_DESLIGADOS.sombria, ligado: false },
    },
  },
  {
    id: 'sombria',
    nome: 'Voz sombria',
    descricao: 'Grave, pesada e escura — para o vilão ou a besta.',
    efeitos: {
      eco: { ...EFEITOS_DESLIGADOS.eco, ligado: false },
      reverb: { ligado: true, tamanho: 1.2, volume: 0.2 },
      sombria: { ligado: true, tom: -5, peso: 0.7 },
    },
  },
  {
    id: 'bijuu',
    nome: 'Bijuu',
    descricao: 'A besta de cauda: muito grave, ecoando por dentro.',
    efeitos: {
      eco: { ligado: true, tempo: 0.09, repeticoes: 0.3, volume: 0.3 },
      reverb: { ligado: true, tamanho: 3, volume: 0.45 },
      sombria: { ligado: true, tom: -9, peso: 0.9 },
    },
  },
]

const limitar = (v: number, [min, max]: readonly [number, number]) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min))

/** Prende tudo nos limites — valor estranho do navegador não estoura o áudio. */
export function normalizarEfeitos(e: Partial<EfeitosDeVoz> | null | undefined): EfeitosDeVoz {
  const b = EFEITOS_DESLIGADOS
  const eco = { ...b.eco, ...e?.eco }
  const reverb = { ...b.reverb, ...e?.reverb }
  const sombria = { ...b.sombria, ...e?.sombria }
  return {
    ativo: Boolean(e?.ativo),
    eco: {
      ligado: Boolean(eco.ligado),
      tempo: limitar(eco.tempo, LIMITES.ecoTempo),
      repeticoes: limitar(eco.repeticoes, LIMITES.ecoRepeticoes),
      volume: limitar(eco.volume, LIMITES.volume),
    },
    reverb: { ligado: Boolean(reverb.ligado), tamanho: limitar(reverb.tamanho, LIMITES.reverbTamanho), volume: limitar(reverb.volume, LIMITES.volume) },
    sombria: { ligado: Boolean(sombria.ligado), tom: limitar(sombria.tom, LIMITES.tom), peso: limitar(sombria.peso, LIMITES.peso) },
    meOuvir: Boolean(e?.meOuvir),
  }
}

/** Aplica um efeito pronto, ligando os efeitos (mantém o "me ouvir"). */
export function aplicarPronto(atual: EfeitosDeVoz, id: string): EfeitosDeVoz {
  const p = EFEITOS_PRONTOS.find((x) => x.id === id)
  if (!p) return atual
  return normalizarEfeitos({ ...atual, ...p.efeitos, ativo: true })
}

/** Qual efeito pronto está valendo agora, se os ajustes batem com um. */
export function prontoAtual(e: EfeitosDeVoz): string | null {
  const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
  for (const p of EFEITOS_PRONTOS) {
    if (igual(e.eco, p.efeitos.eco) && igual(e.reverb, p.efeitos.reverb) && igual(e.sombria, p.efeitos.sombria)) return p.id
  }
  return null
}

/** Algum efeito vai mexer na voz? (ativo E pelo menos um ligado) */
export function temEfeito(e: EfeitosDeVoz): boolean {
  return e.ativo && (e.eco.ligado || e.reverb.ligado || e.sombria.ligado)
}

/**
 * O "som do ambiente" do reverb: ruído que decai, como o som se apagando
 * num salão. Quanto maior o tamanho, mais longo o rabo. Dois canais com ruídos
 * diferentes dão a sensação de espaço.
 */
export function respostaDoAmbiente(
  taxa: number,
  segundos: number,
  rng: () => number = Math.random,
): [Float32Array, Float32Array] {
  const n = Math.max(1, Math.floor(taxa * segundos))
  const canais: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)]
  // Decaimento mais rápido no começo, como numa sala de verdade.
  const curva = 2.5
  for (const c of canais) {
    for (let i = 0; i < n; i++) c[i] = (rng() * 2 - 1) * Math.pow(1 - i / n, curva)
  }
  return canais
}

/** Semitons → quanto mexer na altura (−12 = uma oitava abaixo = 0,5). */
export function razaoDoTom(semitons: number): number {
  return Math.pow(2, semitons / 12)
}
