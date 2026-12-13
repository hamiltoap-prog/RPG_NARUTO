/**
 * Tipos de loja.
 *
 * Em vez de abrir sempre a mesma loja (o manual inteiro), o mestre escolhe
 * QUEM está vendendo: o lojista de armas ninja tem as armas e os selos, o
 * boticário tem os remédios e, por baixo do balcão, os venenos; o vendedor
 * ambulante só tem o que cabe no carrinho. Cada loja é um dos comerciantes
 * da Gente comum (`quem`, o id do tipo em data/genteComum.ts).
 *
 * A vitrine sai do catálogo do manual (data/equipment.ts): por categoria
 * inteira ou por nome. Nomes que não existem no catálogo são pegos pela
 * checagem (__checks__/lojas.check.ts). Os itens forjados pelo mestre
 * escolhem em quais lojas aparecem (`ShopItem.lojas`).
 */

export type TipoDeLoja =
  | 'completa'
  | 'armas-ninja'
  | 'ferreiro'
  | 'boticario'
  | 'curandeiro'
  | 'ambulante'
  | 'caravana'
  | 'estalagem'
  | 'casa-de-cha'
  | 'penhorista'
  | 'mercador-rico'
  | 'artesao'
  | 'contrabandista'

/** O que uma loja vende de um catálogo: categorias inteiras e/ou itens soltos pelo nome. */
export interface Prateleira {
  categorias?: string[]
  nomes?: string[]
}

export interface Loja {
  id: TipoDeLoja
  nome: string
  /** Quem atende: o tipo da Gente comum. */
  quem?: string
  descricao: string
  /** Sem prateleira, a loja não vende aquele tipo de coisa. `'tudo'` = o catálogo inteiro. */
  armas?: Prateleira | 'tudo'
  armaduras?: Prateleira | 'tudo'
  itens?: Prateleira | 'tudo'
}

export const LOJAS: Loja[] = [
  {
    id: 'completa',
    nome: 'Loja completa',
    descricao: 'Todo o equipamento do manual, como uma grande loja de vila ninja.',
    armas: 'tudo',
    armaduras: 'tudo',
    itens: 'tudo',
  },
  {
    id: 'armas-ninja',
    nome: 'Loja de armas ninja',
    quem: 'lojista-de-armas',
    descricao: 'Kunai, shuriken, selos explosivos, ferramentas de missão e armaduras leves e médias.',
    armas: 'tudo',
    armaduras: { categorias: ['Leve', 'Média'] },
    itens: {
      categorias: ['Explosivos'],
      nomes: [
        'Papel para Selos',
        'Pergaminho em Branco',
        'Cortador de Chakra',
        'Gancho de Escalada',
        'Corda (15 metros)',
        'Bastão Luminoso',
        'Bolsa de Cintura',
        'Bolsa de Cinto',
        'Bolsa de Perna',
        'Pergaminho de Armazenamento',
        'Rádio Comunicador',
        'Tecido de Contenção',
        'Kit de Armadilhas',
        'Kit de Ferreiro de Armas',
      ],
    },
  },
  {
    id: 'ferreiro',
    nome: 'Ferreiro',
    quem: 'ferreiro',
    descricao: 'Armas de corpo a corpo e armaduras de todo peso, saídas da forja. Nada de selos.',
    armas: { categorias: ['Simples corpo a corpo', 'Marcial corpo a corpo'] },
    armaduras: 'tudo',
    itens: { nomes: ['Kit de Ferreiro de Armas', 'Kit de Artesão', 'Pá', 'Gancho de Escalada', 'Corda (15 metros)'] },
  },
  {
    id: 'boticario',
    nome: 'Boticário',
    quem: 'boticario',
    descricao: 'Pílulas, remédios e antídotos — e, por baixo do balcão, os venenos.',
    itens: { categorias: ['Médico'], nomes: ['Kit de Veneno', 'Selo de Gás Venenoso', 'Bomba de Pimenta'] },
  },
  {
    id: 'curandeiro',
    nome: 'Curandeiro do povoado',
    quem: 'curandeiro',
    descricao: 'O básico para cuidar de ferida onde não há ninja médico.',
    itens: { nomes: ['Kit Médico', 'Pílula de Sangue', 'Pílula de Chakra', 'Kit Antídoto', 'Tecido de Contenção', 'Cobertor'] },
  },
  {
    id: 'ambulante',
    nome: 'Vendedor ambulante',
    quem: 'vendedor-ambulante',
    descricao: 'Pouca coisa, o que cabe no carrinho: comida de viagem, bolsas e umas kunai.',
    armas: { nomes: ['Kunai', 'Shuriken (5)', 'Funda'] },
    itens: {
      nomes: [
        'Rações de Campo (1 dia)',
        'Cantil Térmico',
        'Kit de Refeições',
        'Bolsa de Cinto',
        'Bolsa de Perna',
        'Corda (15 metros)',
        'Espelho',
        'Bastão Luminoso',
        'Cobertor',
        'Saco de Dormir',
        'Papel para Selos',
        'Pílula de Sangue',
      ],
    },
  },
  {
    id: 'caravana',
    nome: 'Mercador de caravana',
    quem: 'mercador-de-caravana',
    descricao: 'Tudo para a estrada: bolsas, barracas, ferramentas, comida e armas simples.',
    armas: { nomes: ['Kunai', 'Shuriken (5)', 'Bastão', 'Machado de Mão', 'Arco Curto', 'Funda'] },
    armaduras: { nomes: ['Armadura Acolchoada', 'Armadura de Couro'] },
    itens: {
      categorias: ['Armazenamento', 'Utilitário', 'Suporte à Vida'],
      nomes: ['Rádio Comunicador', 'Kit de Cozinha', 'Kit de Artesão', 'Kit de Rastreamento'],
    },
  },
  {
    id: 'estalagem',
    nome: 'Estalagem',
    quem: 'estalajadeiro',
    descricao: 'Comida, bebida e o que um viajante precisa para a próxima noite.',
    itens: {
      nomes: ['Rações de Campo (1 dia)', 'Kit de Refeições', 'Cantil Térmico', 'Saco de Dormir', 'Cobertor', 'Barraca para Duas Pessoas', 'Bastão Luminoso'],
    },
  },
  {
    id: 'casa-de-cha',
    nome: 'Casa de chá',
    quem: 'dono-de-casa-de-cha',
    descricao: 'Chá, doces e comida para levar.',
    itens: { nomes: ['Rações de Campo (1 dia)', 'Kit de Refeições', 'Cantil Térmico'] },
  },
  {
    id: 'penhorista',
    nome: 'Penhorista',
    quem: 'penhorista',
    descricao: 'De segunda mão e sem perguntas: armas usadas, armaduras leves e objetos de valor.',
    armas: { categorias: ['Simples corpo a corpo', 'Simples longo alcance'], nomes: ['Katana (Espada Longa)', 'Nunchaku', 'Tonfa', 'Jitte'] },
    armaduras: { categorias: ['Leve'], nomes: ['Colete de Combate'] },
    itens: {
      nomes: ['Relógio de Bolso', 'Binóculos', 'Espelho', 'Rádio Comunicador', 'Dispositivo de Videochamada', 'Cartões de Acesso', 'Mochila', 'Bolsa de Cintura', 'Kit de Disfarce'],
    },
  },
  {
    id: 'mercador-rico',
    nome: 'Mercador rico',
    quem: 'mercador-rico',
    descricao: 'Coisa fina e cara: armas nobres, armaduras pesadas, aparelhos e pergaminhos.',
    armas: { nomes: ['Katana (Espada Longa)', 'Odachi (Espada Grande)', 'Naginata', 'Chakram', 'Arco Longo', 'Besta Pesada'] },
    armaduras: { categorias: ['Média', 'Pesada'] },
    itens: {
      categorias: ['Comunicação', 'Suporte à Vida'],
      nomes: ['Pergaminho de Armazenamento', 'Gerador de Aquecimento', 'Pergaminho de Ninjutsu (Rank-D)', 'Pergaminho de Ninjutsu (Rank-C)'],
    },
  },
  {
    id: 'artesao',
    nome: 'Artesão',
    quem: 'artesao',
    descricao: 'Kits de ferramentas, papel para selos, pergaminhos e objetos do ofício.',
    itens: {
      categorias: ['Kit de Ferramentas'],
      nomes: ['Papel para Selos', 'Pergaminho em Branco', 'Pergaminhos de Gravação', 'Mochila', 'Bolsa de Cintura', 'Cobertor', 'Saco de Dormir', 'Barraca para Duas Pessoas'],
    },
  },
  {
    id: 'contrabandista',
    nome: 'Mercado negro',
    quem: 'contrabandista',
    descricao: 'Mercadoria proibida: explosivos, venenos, armas de assassino e pergaminhos de jutsu.',
    armas: { categorias: ['Marcial longo alcance'], nomes: ['Garra de Ferro', 'Lâminas de Punho', 'Fio de Batalha'] },
    armaduras: { nomes: ['Colete Chunin', 'Colete Tático Blindado'] },
    itens: {
      categorias: ['Explosivos', 'Pergaminhos de Jutsu'],
      nomes: [
        'Veneno Básico',
        'Pílula Genjutsu',
        'Bloqueador de Rádio',
        'Dispositivo de Rastreamento de Rádio',
        'Kit de Falsificação',
        'Kit de Hackeamento',
        'Kit de Veneno',
        'Kit de Disfarce',
        'Kit de Segurança',
      ],
    },
  },
]

export const LOJA_PADRAO: TipoDeLoja = 'completa'

export function lojaPorId(id: string | undefined): Loja {
  return LOJAS.find((l) => l.id === id) ?? LOJAS[0]
}
