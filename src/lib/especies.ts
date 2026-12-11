import { SUMMON_SIZES } from '../types'
import type { SummonSizeKey } from '../types'

/**
 * Espécies e imagens das tribos de invocação.
 *
 * Cada tribo do manual pode ter mais de um bicho (Tigre / Leão, as aves, os
 * insetos), e cada bicho tem de 1 a 3 imagens: quanto MAIOR o número, MAIOR
 * o bicho. As imagens moram no próprio site (public/bestiario/), então
 * valem em qualquer mesa sem ninguém colar link.
 *
 * O tamanho escolhido na invocação decide qual imagem entra: os seis
 * tamanhos do manual são repartidos igualmente entre as imagens que o bicho
 * tem. Com 3 imagens: Minúsculo e Pequeno → 1, Médio e Grande → 2, Enorme e
 * Gigantesco → 3. Com 2: até Médio → 1, de Grande para cima → 2.
 */

export interface EspecieDeInvocacao {
  id: string
  nome: string
  /** Quantas imagens o bicho tem (1 = menor). Zero = ainda sem imagem: a
   * peça fica com as iniciais até a arte chegar. */
  imagens: number
}

export interface ArteDaTribo {
  especies: EspecieDeInvocacao[]
  /** Enxame: um bicho só no mapa representa muitos. A peça ganha um visual
   * próprio para ninguém confundir com um inseto sozinho. */
  enxame?: boolean
}

const e = (id: string, nome: string, imagens: number): EspecieDeInvocacao => ({ id, nome, imagens })

/** Chave: o id da tribo em src/data/summons.ts. */
export const ARTE_DAS_TRIBOS: Record<string, ArteDaTribo> = {
  urso: { especies: [e('urso', 'Urso', 3)] },
  javali: { especies: [e('javali', 'Javali', 3)] },
  'cachorro-lobo': { especies: [e('cachorro', 'Cachorro', 2), e('lobo', 'Lobo', 2), e('raposa', 'Raposa', 2)] },
  'lebre-coelho': { especies: [e('coelho', 'Coelho', 2)] },
  'falc-o-aves-predadoras': {
    especies: [
      e('falcao', 'Falcão', 2),
      e('coruja', 'Coruja', 3),
      e('harpia', 'Harpia', 3),
      e('casuar', 'Casuar', 2),
      e('aguia', 'Águia', 3),
      e('garca', 'Garça', 2),
    ],
  },
  'enxame-de-insetos': {
    enxame: true,
    especies: [
      e('abelha', 'Abelhas', 1),
      e('vespa', 'Vespas', 1),
      e('formiga', 'Formigas', 1),
      e('joaninha', 'Joaninhas', 1),
      e('gafanhoto', 'Gafanhotos', 1),
      e('grilo', 'Grilos', 1),
      e('louva-deus', 'Louva-a-deus', 1),
      e('besouro-cervo', 'Besouros-cervo', 1),
      e('besouro-rinoceronte', 'Besouros-rinoceronte', 1),
      e('libelula', 'Libélulas', 1),
    ],
  },
  lagarto: { especies: [e('lagarto', 'Lagarto', 3), e('salamandra', 'Salamandra', 2)] },
  'macaco-primata': { especies: [e('macaco', 'Macaco', 3)] },
  'boi-carneiro': { especies: [e('boi', 'Boi', 2), e('carneiro', 'Carneiro', 1), e('cabra', 'Cabra-montesa', 2)] },
  rato: { especies: [e('rato', 'Rato', 2)] },
  'tubar-o': { especies: [e('tubarao', 'Tubarão', 2)] },
  lesma: { especies: [e('lesma', 'Lesma', 3)] },
  cobra: { especies: [e('cobra', 'Cobra', 3)] },
  aranha: { especies: [e('aranha', 'Aranha', 2)] },
  'tigre-le-o': { especies: [e('tigre', 'Tigre', 2), e('leao', 'Leão', 2)] },
  sapo: { especies: [e('sapo', 'Sapo', 3)] },
  tartaruga: { especies: [e('tartaruga', 'Tartaruga', 2)] },

  // Fauna da casa (src/data/faunaDaCasa.ts), com imagem própria.
  cervo: { especies: [e('cervo', 'Cervo', 3)] },
  escorpiao: { especies: [e('escorpiao', 'Escorpião', 2)] },
  camelo: { especies: [e('camelo', 'Camelo', 1)] },
  crocodilo: { especies: [e('crocodilo', 'Crocodilo', 3)] },
  caranguejo: { especies: [e('caranguejo', 'Caranguejo', 3)] },
  polvo: { especies: [e('polvo', 'Polvo', 2)] },
}

/** Pasta das imagens no site. */
export const PASTA_DO_BESTIARIO = '/bestiario/'

export function especiesDaTribo(triboId: string | undefined): EspecieDeInvocacao[] {
  return (triboId && ARTE_DAS_TRIBOS[triboId]?.especies) || []
}

export function triboEhEnxame(triboId: string | undefined): boolean {
  return Boolean(triboId && ARTE_DAS_TRIBOS[triboId]?.enxame)
}

/** A espécie pedida, ou a primeira da tribo quando não veio nenhuma (ou veio uma que não é dela). */
export function especieDaTribo(triboId: string | undefined, especieId?: string): EspecieDeInvocacao | undefined {
  const lista = especiesDaTribo(triboId)
  return lista.find((x) => x.id === especieId) ?? lista[0]
}

/** Qual imagem (1, 2 ou 3) cabe ao tamanho, repartindo os seis tamanhos por igual. */
export function numeroDaImagem(imagens: number, tamanho: SummonSizeKey | undefined): number {
  const total = Math.max(1, Math.floor(imagens))
  const i = SUMMON_SIZES.findIndex((s) => s.key === (tamanho ?? 'M'))
  const posicao = i < 0 ? 2 : i
  return Math.min(total, Math.floor((posicao * total) / SUMMON_SIZES.length) + 1)
}

/** Link da imagem da invocação, ou nada se a tribo não tem arte. */
export function imagemDaInvocacao(triboId: string | undefined, especieId: string | undefined, tamanho: SummonSizeKey | undefined): string | undefined {
  const especie = especieDaTribo(triboId, especieId)
  if (!especie || especie.imagens < 1) return undefined
  return `${PASTA_DO_BESTIARIO}${especie.id}-${numeroDaImagem(especie.imagens, tamanho)}.webp`
}

/** É uma das imagens padrão do bestiário (e não uma que o mestre colou)? */
export function ehImagemDoBestiario(url: string | undefined): boolean {
  return Boolean(url && url.startsWith(PASTA_DO_BESTIARIO))
}

/**
 * Nome da invocação com a espécie: "Lobo (Rank D · Soldado)" em vez de
 * "Cachorro / Lobo (Rank D · Soldado)". Tribo de um bicho só fica como está.
 */
export function nomeDaEspecie(nomeDaTribo: string, triboId: string | undefined, especieId: string | undefined): string {
  const lista = especiesDaTribo(triboId)
  if (lista.length < 2) return nomeDaTribo
  const especie = especieDaTribo(triboId, especieId)
  if (!especie) return nomeDaTribo
  return ARTE_DAS_TRIBOS[triboId!]?.enxame ? `Enxame de ${especie.nome.toLowerCase()}` : especie.nome
}
