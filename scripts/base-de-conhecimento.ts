/**
 * Gera a base de conhecimento do jogo para o NotebookLM (ou qualquer outra IA
 * que leia arquivos): vários .md, um por assunto, em docs/base-de-conhecimento.
 *
 * Junta o manual (docs/rules), as regras da casa (docs/regras-da-casa.md) e os
 * dados que o app usa de verdade (src/data e src/lib). Opcionalmente, os dados
 * de uma mesa exportados do banco (clã da casa, loja, bestiário, NPCs):
 *
 *   npx tsx scripts/base-de-conhecimento.ts
 *   npx tsx scripts/base-de-conhecimento.ts --mesa export.json --id 67S6K --saida pasta
 *
 * O export é um JSON { [tableId]: { nome, characters, npcs, bestiary,
 * customJutsus, clans, shop } } — o script não fala com o banco.
 *
 * Mudou uma regra? Rode de novo e suba os arquivos novos no NotebookLM.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CLANS } from '../src/data/clans'
import { CLASSES } from '../src/data/classes'
import { CONDITIONS } from '../src/data/conditions'
import { ARMORS, GEAR, WEAPONS } from '../src/data/equipment'
import { LOJAS } from '../src/data/lojas'
import { vitrineDaLoja } from '../src/lib/lojas'
import { FAUNA_DA_CASA } from '../src/data/faunaDaCasa'
import { CATEGORIAS_DE_GENTE, CULTURAS, GRUPOS_DE_GENTE, IMAGENS_DA_GENTE, NOME_DA_EXPERIENCIA, NOME_DA_POSTURA, NOME_DO_TRAJE, TIPOS_DE_GENTE } from '../src/data/genteComum'
import type { Traje } from '../src/data/genteComum'
import { PAISES } from '../src/data/mundo'
import { INFO_DOS_PAISES } from '../src/data/mundoInfo'
import { SHINOBI_RANKS, EXTRA_RANK_SUGGESTIONS } from '../src/data/ranks'
import { XP_TABLE, getProficiencyBonus } from '../src/data/xpTable'
import { FAMILIAS, NOME_DO_FILTRO, TITULO_DO_RANK } from '../src/lib/criaturaRapida'
import { ELEMENT_CYCLE } from '../src/lib/jutsuAccess'
import { REGIOES } from '../src/lib/encontros'
import { CHANCE_DE_GENTE } from '../src/lib/genteComum'
import { paisDoBingo, VILAS_DO_BINGO } from '../src/lib/bingo'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '../src/types'
import type { BestiaryEntry, Character, Clan, JutsuCatalogEntry, NPC, ShopItem } from '../src/types'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SAIDA = path.resolve(process.argv.includes('--saida') ? process.argv[process.argv.indexOf('--saida') + 1] : path.join(RAIZ, 'docs', 'base-de-conhecimento'))
const hoje = new Date().toLocaleDateString('pt-BR')

/* ---------------------------------------------------------------- utilidades */

function ler(rel: string): string {
  return fs.readFileSync(path.join(RAIZ, rel), 'utf8').replace(/\r\n/g, '\n')
}

/** Desce os títulos `k` níveis (# → ##), sem mexer em blocos de código. */
function rebaixar(md: string, k = 1): string {
  let codigo = false
  return md
    .split('\n')
    .map((l) => {
      if (/^\s*```/.test(l)) codigo = !codigo
      if (codigo) return l
      const m = /^(#{1,6})(\s.*)$/.exec(l)
      if (!m) return l
      return '#'.repeat(Math.min(6, m[1].length + k)) + m[2]
    })
    .join('\n')
}

/** Linhas [de, ate] (1-based, inclusive) de um texto. */
function linhas(md: string, de: number, ate?: number): string {
  return md
    .split('\n')
    .slice(de - 1, ate)
    .join('\n')
}

/** Primeira linha (1-based) que começa com o título dado. */
function linhaDo(md: string, titulo: string): number {
  const i = md.split('\n').findIndex((l) => l.startsWith(titulo))
  if (i < 0) throw new Error(`Título não encontrado: ${titulo}`)
  return i + 1
}

/** Seções de nível 2 ("## ...") de um markdown: título → texto (com o título). */
function secoes(md: string): { titulo: string; texto: string }[] {
  const out: { titulo: string; texto: string }[] = []
  let atual: { titulo: string; texto: string[] } | null = null
  let codigo = false
  for (const l of md.split('\n')) {
    if (/^\s*```/.test(l)) codigo = !codigo
    if (!codigo && l.startsWith('## ')) {
      if (atual) out.push({ titulo: atual.titulo, texto: atual.texto.join('\n') })
      atual = { titulo: l.slice(3).trim(), texto: [l] }
    } else if (atual) atual.texto.push(l)
  }
  if (atual) out.push({ titulo: atual.titulo, texto: atual.texto.join('\n') })
  return out
}

function cabecalho(titulo: string, sobre: string, fontes: string[]): string {
  return [
    `# ${titulo}`,
    '',
    `> Base de conhecimento do RPG de Naruto da mesa (app Mesa Ninja). ${sobre}`,
    `> Gerado em ${hoje} a partir de: ${fontes.join(', ')}.`,
    '> Em conflito entre arquivos, vale a ordem do arquivo 00 (decisão do mestre > regras da casa > manual).',
    '',
  ].join('\n')
}

function tabela(cab: string[], linhasDaTabela: (string | number)[][]): string {
  const limpa = (v: string | number) => String(v ?? '').replace(/\|/g, '/').replace(/\n+/g, ' ')
  return [`| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...linhasDaTabela.map((l) => `| ${l.map(limpa).join(' | ')} |`)].join('\n')
}

function escrever(nome: string, conteudo: string) {
  const texto = conteudo.replace(/\n{3,}/g, '\n\n').trim() + '\n'
  fs.writeFileSync(path.join(SAIDA, nome), texto)
  const palavras = texto.split(/\s+/).length
  console.log(`${nome.padEnd(46)} ${(texto.length / 1024).toFixed(0).padStart(4)} KB  ${palavras} palavras`)
}

const sinal = (n: number) => (n >= 0 ? `+${n}` : String(n))
const mod = (v: number) => Math.floor((v - 10) / 2)
const nomeDoAtributo = (k: (typeof ATTRIBUTE_KEYS)[number]) => ATTRIBUTE_LABELS[k]
const atributosEmLinha = (a: Record<string, number> | undefined) =>
  a ? ATTRIBUTE_KEYS.map((k) => `${nomeDoAtributo(k)} ${a[k]} (${sinal(mod(a[k]))})`).join(', ') : '—'

/* --------------------------------------------------------------- mesa (opção) */

interface DadosDaMesa {
  nome: string
  characters: Character[]
  npcs: NPC[]
  bestiary: BestiaryEntry[]
  customJutsus: JutsuCatalogEntry[]
  clans: Clan[]
  shop: ShopItem[]
}

function argumento(nome: string): string | undefined {
  const i = process.argv.indexOf(nome)
  return i >= 0 ? process.argv[i + 1] : undefined
}

let mesa: DadosDaMesa | undefined
{
  const arquivo = argumento('--mesa')
  const id = argumento('--id')
  if (arquivo) {
    const tudo = JSON.parse(fs.readFileSync(arquivo, 'utf8')) as Record<string, DadosDaMesa>
    mesa = id ? tudo[id] : Object.values(tudo)[0]
    if (!mesa) throw new Error(`Mesa ${id} não está no export`)
    console.log(`Mesa: ${mesa.nome}`)
  }
}

const nomeDoCla = (id: string) => CLANS.find((c) => c.id === id)?.name ?? mesa?.clans.find((c) => c.id === id)?.name ?? id
const nomeDaClasse = (id: string) => CLASSES.find((c) => c.id === id)?.name ?? id

/* ------------------------------------------------------------------- arquivos */

fs.rmSync(SAIDA, { recursive: true, force: true })
fs.mkdirSync(SAIDA, { recursive: true })

const regrasDaCasa = ler('docs/regras-da-casa.md')
const secoesDaCasa = secoes(regrasDaCasa)
const introDaCasa = regrasDaCasa.split('\n## ')[0].replace(/^# .*\n/, '')
const DA_CASA_REGRA = [
  'Fichas temporárias',
  'Quem pode ser alvo',
  'Entrar no combate',
  'Condições impostas por golpe',
  'Forja de marionetes',
  'Dado de dano',
  'Caído',
  'Jutsus da casa',
  'O mestre manda rolar',
  'Bingo Book',
]
const DA_CASA_CRIATURA = ['Criatura do bestiário', 'Imagens das invocações', 'Criação rápida de criatura', 'Sorteio de encontros', 'Ficha jogável da criatura']
const DA_CASA_GENTE = ['Gente comum']
const casaQueComeca = (prefixos: string[]) => secoesDaCasa.filter((s) => prefixos.some((p) => s.titulo.startsWith(p)))
const casaRegra = casaQueComeca(DA_CASA_REGRA)
const casaCriatura = casaQueComeca(DA_CASA_CRIATURA)
const casaGente = casaQueComeca(DA_CASA_GENTE)
const casaApp = secoesDaCasa.filter((s) => !casaRegra.includes(s) && !casaCriatura.includes(s) && !casaGente.includes(s))

/* 00 — leia primeiro */
{
  const xp = Object.entries(XP_TABLE).map(([nivel, total]) => [nivel, total.toLocaleString('pt-BR'), sinal(getProficiencyBonus(Number(nivel)))])
  escrever(
    '00-leia-primeiro.md',
    [
      cabecalho('Leia primeiro: índice, prioridade das regras e glossário', 'Comece por aqui.', ['todos os arquivos desta pasta']),
      '## O que é este jogo',
      'Um RPG de mesa no universo de Naruto, com regras próprias inspiradas em D&D 5ª edição: d20 + modificador contra uma dificuldade, seis atributos, classes, clãs, jutsus por rank (E, D, C, B, A, S), Pontos de Vida (PV) e Pontos de Chakra (PC). A mesa joga pelo app **Mesa Ninja**, que guarda as fichas, faz as contas e mostra a tela de jogo (mapa tático).',
      '',
      '## Qual regra vale (ordem de prioridade)',
      '1. **A decisão do mestre na hora.** O mestre controla tudo; as regras abaixo são o padrão.',
      '2. **Regras da casa** (arquivo 10) — decisões da mesa que mudam ou completam o manual.',
      '3. **Decisões sobre pontos ambíguos do manual** (também no arquivo 10).',
      '4. **O manual** (arquivos 01 a 07).',
      '',
      'Quando um arquivo do manual e uma regra da casa disserem coisas diferentes, responda com a regra da casa e avise que o manual dizia outra coisa.',
      '',
      '## O que tem em cada arquivo',
      tabela(
        ['Arquivo', 'Assunto'],
        [
          ['00-leia-primeiro', 'Este índice, prioridade, glossário e tabelas rápidas'],
          ['01-regras-basicas', 'Atributos, modificadores, PV/PC, CA, testes, Pontos de Resistência, perícias, vantagem, condições, talentos, progressão e XP'],
          ['02-combate', 'Rodada e turno, iniciativa, ações, ataque e dano, crítico, disputa de jutsu, vantagem elemental, morte, condições (lista do app)'],
          ['03-clas', 'Todos os clãs: bônus, deslocamento, perícias, traços por nível, jutsus exclusivos; clãs da casa'],
          ['04-classes', 'As 8 classes: dados de vida/chakra, proficiências, equipamento, progressão nível a nível, arquétipos'],
          ['05-jutsus-1 a 05-jutsus-4', 'Regras de jutsu e a lista completa (631 jutsus) por categoria; jutsus da casa'],
          ['06-invocacoes', 'Kuchiyose: pacto, testes e as tribos de invocação'],
          ['07-equipamentos', 'Armas, armaduras, ferramentas, pacotes, preços; itens da casa e loja da mesa'],
          ['08-mundo', 'Países, vilas ocultas, líderes, clima e paisagem; cores e símbolos usados no Bingo Book'],
          ['09-criaturas', 'Bestiário, fauna da casa, ranks de criatura (D a S), criação rápida e sorteio de encontros'],
          ['10-regras-da-casa', 'Regras decididas pela mesa e decisões sobre pontos ambíguos do manual'],
          ['11-como-usar-o-app', 'Como cada parte do app funciona para o mestre e para os jogadores'],
          ['13-gente-comum', 'Gente comum: os 52 tipos (comerciantes, ofícios, guardas, ladrões, ninjas à paisana), o jeito de cada país, os grupos dos encontros e as imagens'],
          ...(mesa ? [['12-mesa-npcs', `Os NPCs da campanha "${mesa.nome}" (o clã da casa, a loja e o bestiário dessa mesa estão nos arquivos 03, 07 e 09)`]] : []),
        ],
      ),
      '',
      '## Glossário',
      tabela(
        ['Termo', 'O que é'],
        [
          ['PV', 'Pontos de Vida. Em 0, o personagem cai (ver Combate e regras da casa "Caído").'],
          ['PC / Chakra', 'Pontos de Chakra, gastos para usar jutsus.'],
          ['CA', 'Classe de Armadura: o número que um ataque precisa alcançar para acertar.'],
          ['PR', 'Pontos de Resistência: a "CD variável" do personagem; quem resiste rola contra o próprio PR (ver arquivo 01).'],
          ['CD', 'Classe de Dificuldade de um teste.'],
          ['Bônus de Proficiência', 'Soma em testes, ataques e jutsus nos quais o personagem é proficiente; cresce com o nível.'],
          ['Vantagem / Desvantagem', 'Rola 2d20 e fica com o maior / menor.'],
          ['Rank de jutsu', 'E, D, C, B, A, S — o poder do jutsu; o nível e a classe limitam o rank máximo.'],
          ['Patente', 'Estudante, Genin, Chunin, Jonin, Kage, Shinobi Lendário (e outros postos como ANBU, Sannin).'],
          ['Ryo', 'A moeda.'],
          ['Hijutsu', 'Jutsu exclusivo de clã.'],
          ['Kuchiyose', 'Jutsu de invocação (arquivo 06).'],
          ['Liberação de natureza', 'Afinidade elemental: Fogo, Vento, Relâmpago, Terra, Água.'],
          ['Ficha de NPC', 'Ficha completa (igual à de jogador) controlada pelo mestre.'],
          ['NPC / criatura', 'Ficha mais simples (bestiário/aba NPCs): PV, CA, ataques, perícias, às vezes jutsus.'],
        ],
      ),
      '',
      '## Tabelas rápidas',
      '### XP, nível e bônus de proficiência',
      tabela(['Nível', 'XP total', 'Proficiência'], xp),
      '',
      '### Patentes por faixa de nível (sugestão para NPCs)',
      tabela(
        ['Patente', 'Níveis'],
        SHINOBI_RANKS.map((r) => [r.label, r.min === r.max ? String(r.min) : `${r.min}–${r.max}`]),
      ),
      `Outros postos sem faixa fixa: ${EXTRA_RANK_SUGGESTIONS.join(', ')}.`,
      '',
      '### Modificador de atributo',
      'Modificador = (valor − 10) ÷ 2, arredondado para baixo. Ex.: 8 → −1, 10 → +0, 14 → +2, 18 → +4, 20 → +5.',
      '',
      `### Ciclo de vantagem elemental\n${ELEMENT_CYCLE.join(' > ')} > ${ELEMENT_CYCLE[0]} (cada um vence o seguinte).`,
    ].join('\n'),
  )
}

/* 01 — regras básicas */
escrever(
  '01-regras-basicas.md',
  [
    cabecalho('Regras básicas', 'Atributos, testes, perícias, Pontos de Resistência, vantagem, condições, talentos e progressão.', [
      'docs/rules/01-atributos.md',
      '08-pericias.md',
      '09-outras-mecanicas.md',
      '06-progressao.md',
    ]),
    rebaixar(ler('docs/rules/01-atributos.md')),
    rebaixar(ler('docs/rules/08-pericias.md')),
    rebaixar(ler('docs/rules/09-outras-mecanicas.md')),
    rebaixar(ler('docs/rules/06-progressao.md')),
  ].join('\n\n'),
)

/* 02 — combate */
escrever(
  '02-combate.md',
  [
    cabecalho('Combate e condições', 'Como uma luta funciona, do começo ao fim.', ['docs/rules/05-combate.md', 'src/data/conditions.ts']),
    rebaixar(ler('docs/rules/05-combate.md')),
    '## Condições (lista usada pelo app)',
    tabela(['Condição', 'Efeito', 'Modificador de PR'], CONDITIONS.map((c) => [c.name, c.effect, c.resistancePointsModifier])),
  ].join('\n\n'),
)

/* 03 — clãs */
{
  const doManual = ler('docs/rules/02-clas.md')
  const noManual = (c: Clan) => doManual.toLowerCase().includes(`clã: ${c.name.toLowerCase()}`)
  const extras = CLANS.filter((c) => !noManual(c))
  const fichaDoCla = (c: Clan, origem: string) =>
    [
      `## Clã: ${c.name} (${origem})`,
      c.quote ? `> ${c.quote}` : '',
      c.description,
      `- **Bônus de atributo:** ${c.bonusText}`,
      `- **Deslocamento:** ${c.speed}`,
      `- **Perícias:** ${c.skillProficiencies.join(', ') || '—'}`,
      `- **Jutsus exclusivos:** ${c.exclusiveJutsuCount}`,
      '',
      c.featuresText ? `**Traços:**\n\n${c.featuresText}` : '',
    ].join('\n')
  escrever(
    '03-clas.md',
    [
      cabecalho('Clãs', 'Todos os clãs jogáveis.', ['docs/rules/02-clas.md', 'src/data/clans.ts', ...(mesa ? ['clãs da mesa'] : [])]),
      '## Resumo dos bônus de atributo',
      tabela(['Clã', 'Bônus', 'Deslocamento', 'Perícias'], [...CLANS, ...(mesa?.clans ?? [])].map((c) => [c.name, c.bonusText, c.speed, c.skillProficiencies.join(', ')])),
      rebaixar(doManual),
      '# Clãs que só aparecem na tabela de bônus do manual',
      'O manual cita estes clãs só na tabela de bônus. A mesa completou com traços simples (decisão registrada no arquivo 10, item 1).',
      ...extras.map((c) => rebaixar(fichaDoCla(c, 'completado pela mesa'), 0)),
      ...(mesa?.clans.length
        ? ['# Clãs criados pela mesa', ...mesa.clans.map((c) => fichaDoCla(c, `clã da casa, mesa "${mesa!.nome}"`))]
        : []),
    ].join('\n\n'),
  )
}

/* 04 — classes */
{
  const numeros = CLASSES.map((c) =>
    [
      `## ${c.name} — números usados pelo app`,
      `Dado de vida ${c.hitDie} · dado de chakra ${c.chakraDie} · atributo principal: ${c.primaryAbility} · resistências: ${c.savingThrows.map(nomeDoAtributo).join(', ')} · riqueza inicial ${c.startingWealth}.`,
      '',
      tabela(
        ['Nível', 'Proficiência', 'PR', 'Jutsus conhecidos', 'Rank máximo', 'Características'],
        c.progression.map((p) => [p.level, sinal(p.proficiencyBonus), p.resistancePoints, p.jutsusKnown ?? '—', p.maxRank ?? '—', p.features]),
      ),
    ].join('\n'),
  )
  escrever(
    '04-classes.md',
    [
      cabecalho('Classes', 'As 8 classes, com a progressão nível a nível.', ['docs/rules/03-classes.md', 'src/data/classes.ts']),
      rebaixar(ler('docs/rules/03-classes.md')),
      '# Tabelas de progressão conferidas (as que o app usa)',
      'Se o texto do manual acima e estas tabelas discordarem, valem as tabelas (já incluem as decisões da mesa).',
      ...numeros.map((n) => rebaixar(n, 0)),
    ].join('\n\n'),
  )
}

/* 05 — jutsus, em quatro partes */
{
  const md = ler('docs/rules/04-jutsus.md')
  const aTerra = linhaDo(md, '## Ninjutsu Elemental: ESTILO TERRA')
  const aGen = linhaDo(md, '## Genjutsu')
  const aBuki = linhaDo(md, '## Bukijutsu')
  const fonte = ['docs/rules/04-jutsus.md']
  escrever(
    '05-jutsus-1-regras-e-ninjutsu.md',
    [
      cabecalho('Jutsus (parte 1): regras de jutsu e Ninjutsu não-elemental', 'Como jutsus funcionam e a lista de Ninjutsu sem elemento.', fonte),
      rebaixar(linhas(md, 1, aTerra - 1)),
    ].join('\n\n'),
  )
  escrever(
    '05-jutsus-2-elementais.md',
    [
      cabecalho('Jutsus (parte 2): Ninjutsu elemental', 'Terra (Doton), Vento (Fūton), Fogo (Katon), Água (Suiton) e Relâmpago (Raiton).', fonte),
      rebaixar(linhas(md, aTerra, aGen - 1)),
    ].join('\n\n'),
  )
  escrever(
    '05-jutsus-3-genjutsu-e-taijutsu.md',
    [cabecalho('Jutsus (parte 3): Genjutsu e Taijutsu', 'Ilusões e técnicas corporais.', fonte), rebaixar(linhas(md, aGen, aBuki - 1))].join('\n\n'),
  )
  const daCasa = mesa?.customJutsus ?? []
  escrever(
    '05-jutsus-4-bukijutsu-cla-e-casa.md',
    [
      cabecalho('Jutsus (parte 4): Bukijutsu, jutsus de clã e jutsus da casa', 'Técnicas com armas, Hijutsu de cada clã e os jutsus criados pela mesa.', [...fonte, ...(mesa ? ['jutsus da casa da mesa'] : [])]),
      rebaixar(linhas(md, aBuki)),
      '# Jutsus da casa',
      mesa
        ? daCasa.length
          ? daCasa
              .map((j) =>
                [
                  `## ${j.name}`,
                  `- **Rank:** ${j.rank} · **Classificação:** ${j.classification} · **Categoria:** ${j.category}`,
                  `- **Custo:** ${j.cost} · **Execução:** ${j.castingTime} · **Alcance:** ${j.range} · **Duração:** ${j.duration} · **Componentes:** ${j.components}`,
                  j.keywords ? `- **Palavras-chave:** ${j.keywords}` : '',
                  '',
                  j.description,
                ].join('\n'),
              )
              .join('\n\n')
          : `A mesa "${mesa.nome}" ainda não cadastrou jutsus da casa. Quando cadastrar, gere este arquivo de novo.`
        : 'Os jutsus da casa ficam no banco de cada mesa; gere este arquivo com o export da mesa para incluí-los.',
    ].join('\n\n'),
  )
}

/* 06 — invocações */
escrever(
  '06-invocacoes.md',
  [cabecalho('Invocações (Kuchiyose)', 'O pacto, os testes e as tribos de invocação.', ['docs/rules/04b-invocacoes.md']), rebaixar(ler('docs/rules/04b-invocacoes.md'))].join('\n\n'),
)

/* 07 — equipamentos */
{
  const casa = [
    ...ARMORS.filter((a) => a.houseRule).map((a) => [a.name, 'Armadura ' + a.category, a.cost, `CA +${a.armorBonus}${a.effect ? '; ' + a.effect : ''}`]),
    ...GEAR.filter((g) => g.houseRule).map((g) => [g.name, g.category, g.cost, g.effect ?? '']),
  ]
  const loja = mesa?.shop ?? []
  escrever(
    '07-equipamentos.md',
    [
      cabecalho('Equipamentos', 'Armas, armaduras, ferramentas, pacotes e preços.', ['docs/rules/07-equipamentos.md', 'src/data/equipment.ts', ...(mesa ? ['loja da mesa'] : [])]),
      rebaixar(ler('docs/rules/07-equipamentos.md')),
      '# Itens da casa',
      'Itens citados pelo manual (equipamento inicial, pacotes) mas sem ficha no capítulo de equipamento; preço e efeito definidos pela mesa.',
      casa.length ? tabela(['Item', 'Tipo', 'Preço', 'Efeito'], casa) : 'Nenhum.',
      '# Tipos de loja',
      'O mestre abre a loja escolhendo quem vende (ver Regras da casa, "Tipos de loja"). Preços do manual em todas. O que cada uma tem do catálogo:',
      tabela(
        ['Loja', 'Quem atende', 'Armas', 'Armaduras', 'Itens'],
        LOJAS.map((l) => {
          const v = vitrineDaLoja(l.id)
          const lista = (xs: { name: string }[], total: number) => (xs.length === 0 ? '—' : xs.length === total ? 'todas' : xs.map((x) => x.name).join(', '))
          return [l.nome, l.quem ? (TIPOS_DE_GENTE.find((t) => t.id === l.quem)?.nome ?? l.quem) : '—', lista(v.armas, WEAPONS.length), lista(v.armaduras, ARMORS.length), lista(v.itens, GEAR.length)]
        }),
      ),
      ...(mesa
        ? [
            `# Loja da mesa "${mesa.nome}"`,
            loja.length
              ? tabela(
                  ['Item', 'Tipo', 'Preço (Ryo)', 'Detalhes'],
                  loja.map((s) => [
                    s.name,
                    { weapon: 'Arma', armor: 'Armadura', gear: 'Item', puppet: 'Marionete' }[s.kind] ?? s.kind,
                    s.cost ?? '—',
                    [s.description, s.damage && `dano ${s.damage} ${s.damageType ?? ''}`, s.properties, s.armorBonus && `CA +${s.armorBonus}`].filter(Boolean).join('; '),
                  ]),
                )
              : 'A loja está vazia.',
          ]
        : []),
    ].join('\n\n'),
  )
}

/* 08 — mundo */
{
  const rotulos: Record<string, string> = {
    resumo: 'Resumo',
    governo: 'Governo',
    vila: 'Vila oculta',
    lider: 'Líder',
    clima: 'Clima',
    paisagem: 'Paisagem',
    fauna: 'Fauna',
    destaques: 'Destaques',
  }
  const paises = PAISES.map((p) => {
    const info = INFO_DOS_PAISES[p.id]
    const estilo = paisDoBingo(p.id)
    const vilas = VILAS_DO_BINGO.filter((v) => v.paisId === p.id).map((v) => v.nome)
    return [
      `## ${p.nome}`,
      estilo ? `Kanji do país: ${estilo.kanji}.` : '',
      vilas.length ? `Vila(s) no Bingo Book: ${vilas.join(', ')}.` : '',
      ...(info ? Object.entries(rotulos).filter(([k]) => info[k as keyof typeof info]).map(([k, r]) => `- **${r}:** ${info[k as keyof typeof info]}`) : ['Informações não disponíveis.']),
    ].join('\n')
  })
  escrever(
    '08-mundo.md',
    [
      cabecalho('O mundo shinobi', 'Países e vilas ocultas. Informação geral, sem prender a uma época da história; o mestre pode reescrever qualquer coisa.', ['src/data/mundo.ts', 'src/data/mundoInfo.ts', 'src/lib/bingo.ts']),
      '## Vilas ocultas conhecidas',
      tabela(
        ['Vila', 'País'],
        VILAS_DO_BINGO.map((v) => [v.nome, v.paisId ? (PAISES.find((p) => p.id === v.paisId)?.nome ?? v.paisId) : 'sem país definido']),
      ),
      '',
      'O "País da Névoa" do mapa é um país à parte; a Vila Oculta da Névoa pertence ao País da Água.',
      ...paises,
    ].join('\n\n'),
  )
}

/* 09 — criaturas */
{
  const familias = FAMILIAS.map((f) => {
    const p = f.progressao
    return [
      `## ${f.ficha.name} (${f.origem === 'casa' ? 'fauna da casa' : 'tribo de invocação do manual'})`,
      f.ficha.description,
      `- **Temperamento:** ${f.ficha.summonType} · **Dado de vida:** ${f.ficha.hitDie} · **Dado de chakra:** ${f.ficha.chakraDie}`,
      `- **Resistências:** ${f.ficha.saves}`,
      `- **Perícias e sentidos:** ${f.ficha.skills.replace(/\n/g, ', ')}`,
      `- **Jutsus que usa:** ${p?.filtros.length ? p.filtros.map((x) => NOME_DO_FILTRO[x]).join(', ') : 'nenhum'}`,
      '',
      '**Armas naturais:**',
      '',
      f.ficha.naturalWeapons,
      '',
      '**Características:**',
      '',
      f.ficha.specialFeatures,
      '',
      p
        ? tabela(
            ['Rank', 'Nível', 'Tamanho', 'Atributos', 'Jutsus', 'Deslocamento', 'Libera'],
            p.linhas.map((l) => [
              `${l.rank} (${TITULO_DO_RANK[l.rank]})`,
              l.nivel,
              l.tamanho,
              ATTRIBUTE_KEYS.map((k) => `${nomeDoAtributo(k).slice(0, 3)} ${l.atributos[k]}`).join(' '),
              Object.entries(l.jutsus)
                .map(([r, n]) => `${n}× rank ${r}`)
                .join(', ') || '—',
              l.deslocamento,
              l.caracteristica ?? '—',
            ]),
          )
        : '',
    ].join('\n')
  })
  const doBestiario = (mesa?.bestiary ?? []).map((b) =>
    [
      `## ${b.name}`,
      b.description,
      `- **Tipo:** ${b.kind}${b.level ? ` · nível ${b.level}` : ''} · **CA** ${b.armorClass} · **PV** ${b.hp?.max} · **PR** ${b.resistancePoints}${b.chakra ? ` · **Chakra** ${b.chakra.max}` : ''}`,
      b.attributes ? `- **Atributos:** ${atributosEmLinha(b.attributes)}` : '',
      b.attacksText ? `- **Ataques:** ${b.attacksText.replace(/\n/g, ' ')}` : '',
      b.skills ? `- **Perícias e sentidos:** ${b.skills.replace(/\n/g, ', ')}` : '',
      b.jutsus?.length ? `- **Jutsus:** ${b.jutsus.map((j) => j.name).join(', ')}` : '',
      b.specialFeatures ? `\n${b.specialFeatures}` : '',
      b.notes ? `\nNotas: ${b.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  )
  escrever(
    '09-criaturas.md',
    [
      cabecalho('Criaturas, bestiário e encontros', 'Bichos, tribos de invocação, ranks de criatura e como o app cria e sorteia encontros.', [
        'docs/regras-da-casa.md',
        'src/data/faunaDaCasa.ts',
        'src/data/progressaoDasTribos.ts',
        ...(mesa ? ['bestiário da mesa'] : []),
      ]),
      '# Regras da casa sobre criaturas',
      ...casaCriatura.map((s) => s.texto),
      '# Famílias de criatura (tribos e fauna da casa)',
      `Ranks de criatura: ${Object.entries(TITULO_DO_RANK)
        .map(([r, t]) => `${r} = ${t}`)
        .join(', ')}. Cada rank soma as características dos ranks abaixo.`,
      ...familias,
      ...(mesa ? [`# Bestiário da mesa "${mesa.nome}"`, doBestiario.length ? doBestiario.join('\n\n') : 'Vazio.'] : []),
    ].join('\n\n'),
  )
  void FAUNA_DA_CASA
}

/* 13 — gente comum */
{
  const nomeDoPais = (id: string) => PAISES.find((p) => p.id === id)?.nome ?? id
  const nomeDoTipoId = (id: string) => TIPOS_DE_GENTE.find((t) => t.id === id)?.nome ?? id
  const faixa = (n: [number, number]) => (n[0] === n[1] ? `${n[0]}` : `${n[0]}–${n[1]}`)
  const outrasTerras = (n?: Partial<Record<Traje, string>>) =>
    n ? Object.entries(n).map(([t, nome]) => `${nome} (${NOME_DO_TRAJE[t as Traje]})`).join('; ') : ''
  const porCategoria = CATEGORIAS_DE_GENTE.map((c) => {
    const tipos = TIPOS_DE_GENTE.filter((t) => t.categoria === c.id)
    return [
      `## ${c.nome} (${tipos.length})`,
      c.descricao,
      tabela(
        ['Tipo', 'Nível', 'Experiência', 'Chega', 'Mora perto da vila', 'Em outras terras'],
        tipos.map((t) => [
          t.nome,
          faixa(t.niveis),
          NOME_DA_EXPERIENCIA[t.experiencia],
          NOME_DA_POSTURA[t.postura],
          t.morador ? 'sim' : 'não',
          [outrasTerras(t.nomePorTraje), t.trajes ? `só em ${t.trajes.map((x) => NOME_DO_TRAJE[x]).join(', ')}` : ''].filter(Boolean).join('; ') || '—',
        ]),
      ),
      ...tipos.map((t) =>
        [
          `### ${t.nome}`,
          t.resumo,
          `- **Nível:** ${faixa(t.niveis)} · **Experiência:** ${NOME_DA_EXPERIENCIA[t.experiencia]} · **Chega:** ${NOME_DA_POSTURA[t.postura]}${t.morador ? ' · mora perto da vila (fica na mesa depois do encontro)' : ''}`,
          `- **Classe base:** ${t.classes.map(nomeDaClasse).join(' ou ')} · **Atributos fortes:** ${t.atributos.map((a) => ATTRIBUTE_LABELS[a]).join(', ')}`,
          `- **Armas:** ${t.armas.join(', ') || 'nenhuma'}${t.armaduras?.length ? ` · **Armadura:** ${t.armaduras.join(', ')}` : ''}`,
          `- **Perícias:** ${t.pericias.join(', ')}`,
          t.itens.length ? `- **Carrega:** ${t.itens.join(', ')} · ${t.ryo[0]}–${t.ryo[1]} ryō` : `- **Carrega:** ${t.ryo[0]}–${t.ryo[1]} ryō`,
          t.vende ? `- **Vende:** ${t.vende === 'do-pais' ? 'o que o país produz (ver a tabela dos países)' : t.vende}` : '',
          ...t.tracos.map((x) => `- **${x.split(':')[0]}:**${x.slice(x.indexOf(':') + 1)}`),
          `- **Como age:** ${t.comoAge}`,
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    ].join('\n\n')
  })
  const culturas = Object.entries(CULTURAS).map(([id, c]) => [
    nomeDoPais(id),
    NOME_DO_TRAJE[c.traje],
    c.aparencia,
    c.mercadorias.join(', '),
    c.traco,
    c.elementos.join(', ') || '—',
  ])
  const nomeDaRegiao = (id: string) => REGIOES.find((r) => r.id === id)?.nome ?? id
  const grupos = GRUPOS_DE_GENTE.map((g) => [
    g.nome,
    NOME_DA_POSTURA[g.postura],
    [g.lider ? `líder: ${nomeDoTipoId(g.lider)}` : '', ...g.membros.map((x) => `${faixa(x.quantos)} ${nomeDoTipoId(x.tipo)}`)].filter(Boolean).join('; '),
    Object.keys(g.regioes).map(nomeDaRegiao).join(', '),
    [g.paises ? `mais comum em ${Object.keys(g.paises).map(nomeDoPais).join(', ')}` : '', g.trajes ? `só em ${g.trajes.map((x) => NOME_DO_TRAJE[x]).join(', ')}` : ''].filter(Boolean).join('; ') || '—',
  ])
  escrever(
    '13-gente-comum.md',
    [
      cabecalho('Gente comum', 'Pessoas comuns do mundo: tipos, níveis, o jeito de cada país, grupos de encontro e imagens.', [
        'docs/regras-da-casa.md',
        'src/data/genteComum.ts',
        'src/lib/genteComum.ts',
      ]),
      '# Regras da casa sobre gente comum',
      ...casaGente.map((s) => s.texto),
      `# Os ${TIPOS_DE_GENTE.length} tipos`,
      ...porCategoria,
      '# O jeito de cada país',
      'A terra decide a roupa e os nomes; as imagens são do próprio país quando ele tem um board (veja Imagens); as mercadorias são o que o comerciante vende; o traço vai para toda pessoa do país; os elementos valem para quem tem treino ninja.',
      tabela(['País', 'Terra', 'Aparência', 'Mercadorias', 'Traço regional', 'Elementos ninja'], culturas),
      '# Grupos dos encontros',
      `Chance de o encontro ser de gente quando o mestre deixa "Os dois": ${REGIOES.map((r) => `${r.nome} ${Math.round(CHANCE_DE_GENTE[r.id] * 100)}%`).join(', ')}.`,
      tabela(['Grupo', 'Chega', 'Quem vem', 'Onde aparece', 'Observação'], grupos),
      '# Imagens',
      [
        'As imagens ficam no próprio site, na pasta `public/gente/`, em `.webp` 512×512: o busto da pessoa num círculo com o fundo do país. São numeradas a partir de 1 dentro de cada tipo, na ordem do board:',
        '',
        '- **Do país:** `<tipo>-<país>-<n>.webp` — ex.: `vendedor-ambulante-fogo-1.webp`. Usadas pelas pessoas daquele país.',
        '- **Neutras:** `<tipo>-<n>.webp` — ex.: `vendedor-ambulante-1.webp`. Usadas por todo país que não tem as próprias, e por quem não tem país.',
        '- **Sexo de cada imagem:** marcado em `src/data/imagensDaGente.ts`; o gerador combina a imagem com o nome sorteado.',
        '- **Sem repetir rosto:** num encontro (e com quem já está no mapa), cada pessoa ganha um rosto diferente. Acabando as imagens do tipo no país, vem de um tipo parecido do mesmo país, depois das neutras; só repete se não sobrar nenhum.',
        '- **Fundos:** Fogo, Vento, Terra, Água e Relâmpago têm fundo próprio; os outros países usam o fundo neutro.',
        '- **Como chegam:** boards por país, com fundo transparente: comércio com 8 funções × 5 bustos; ofícios e serviços com 12 funções × 2 bustos (homem e mulher); guardas e autoridades com 6 funções × 3 bustos; os demais grupos (povo, ladrões, bandidos e ninjas) com 26 funções × 3 bustos, duas funções por linha. Recortados por `scripts/gente/recortar.py` (ver `scripts/gente/README.md`).',
        '- Tipo sem imagem mostra as iniciais na peça até a arte chegar.',
        '',
        `Já têm imagem: ${[...new Set(Object.keys(IMAGENS_DA_GENTE).map((k) => k.split('@')[0]))].map(nomeDoTipoId).join(', ')}. Países com imagens próprias: ${[...new Set(Object.keys(IMAGENS_DA_GENTE).filter((k) => k.includes('@')).map((k) => k.split('@')[1]))].map(nomeDoPais).join(', ')}.`,
        '',
        'Identificadores dos tipos (o `<tipo>` do nome do arquivo):',
        '',
        tabela(['Grupo', 'Tipos'], CATEGORIAS_DE_GENTE.map((c) => [c.nome, TIPOS_DE_GENTE.filter((t) => t.categoria === c.id).map((t) => `\`${t.id}\``).join(', ')])),
      ].join('\n'),
    ].join('\n\n'),
  )
}

/* 10 — regras da casa */
escrever(
  '10-regras-da-casa.md',
  [
    cabecalho('Regras da casa', 'Decisões da mesa que mudam ou completam o manual. Valem mais que o manual.', ['docs/regras-da-casa.md', 'docs/rules/00-observacoes.md']),
    introDaCasa.trim(),
    ...casaRegra.map((s) => s.texto),
    '# Decisões sobre pontos ambíguos do manual',
    rebaixar(ler('docs/rules/00-observacoes.md').replace(/^# .*\n/, '')),
  ].join('\n\n'),
)

/* 11 — app */
escrever(
  '11-como-usar-o-app.md',
  [
    cabecalho('Como usar o app (Mesa Ninja)', 'Onde fica cada coisa e como funciona, para o mestre e para os jogadores.', ['docs/regras-da-casa.md']),
    '## Visão geral',
    [
      '- **Painel do mestre** (abas): Personagens, Combate, NPCs, Bestiário, Gente comum, Bingo Book, Clãs, Jutsus da casa, Loja, Som, Fome e sede, Missões, Rolagens, Busca e saber, Pedidos pendentes, Configurações.',
      '- **Tela de jogo:** o mapa tático com as peças, névoa, luz, marcações, chamadas de teste, imagem na tela e modo história.',
      '- **Mundo:** o mapa do mundo shinobi, com informações de cada país.',
      '- **Manual:** as regras dentro do app.',
      '- **Jogadores:** veem a própria ficha, pedem mudanças (o mestre aprova), rolam testes e jutsus, e usam o Bingo Book.',
      '- **Fichas:** toda mudança de ficha feita pelo jogador passa pela aprovação do mestre; nível, XP e patente só o mestre muda.',
    ].join('\n'),
    ...casaApp.map((s) => s.texto),
  ].join('\n\n'),
)

/* 12 — mesa */
if (mesa) {
  const fichas = mesa.characters.filter((c) => c.isNPC)
  const porPasta = new Map<string, Character[]>()
  for (const c of fichas) porPasta.set(c.folder || 'Sem pasta', [...(porPasta.get(c.folder || 'Sem pasta') ?? []), c])
  const ficha = (c: Character) =>
    [
      `### ${c.name}`,
      `- **Clã:** ${nomeDoCla(c.clanId)} · **Classe:** ${nomeDaClasse(c.classId)} · **Nível:** ${c.level} · **Patente:** ${c.description?.rank || '—'}${c.description?.title ? ` · **Título:** ${c.description.title}` : ''}`,
      `- **PV** ${c.hp?.max} · **Chakra** ${c.chakra?.max} · **CA** ${c.armorClass} · **PR** ${c.resistancePoints} · **Proficiência** ${sinal(c.proficiencyBonus)}`,
      `- **Atributos:** ${atributosEmLinha(c.attributes)}`,
      c.elements?.length ? `- **Afinidades:** ${c.elements.join(', ')}` : '',
      c.jutsus?.length ? `- **Jutsus:** ${c.jutsus.map((j) => j.name).join(', ')}` : '- **Jutsus:** nenhum',
      c.weapons?.length ? `- **Armas:** ${c.weapons.map((w) => `${w.name} (${w.damage})`).join(', ')}` : '',
      c.armor?.length ? `- **Armadura:** ${c.armor.map((a) => `${a.name} (+${a.defenseBonus})`).join(', ')}` : '',
      c.description?.appearance ? `- **Aparência:** ${c.description.appearance}` : '',
      c.description?.personalityTraits ? `- **Personalidade:** ${c.description.personalityTraits}` : '',
      c.notes ? `- **Notas:** ${c.notes.replace(/\n+/g, ' ')}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  const npcSimples = (n: NPC) =>
    [
      `### ${n.name}`,
      `- ${n.level ? `Nível ${n.level} · ` : ''}**PV** ${n.hp?.max} · **CA** ${n.armorClass} · **PR** ${n.resistancePoints}${n.chakra ? ` · **Chakra** ${n.chakra.max}` : ''}`,
      n.attributes ? `- **Atributos:** ${atributosEmLinha(n.attributes)}` : '',
      n.attacks?.length ? `- **Ataques:** ${n.attacks.map((a) => `${a.name} ${sinal(a.bonus)} (${a.damage})`).join(', ')}` : n.attacksText ? `- **Ataques:** ${n.attacksText.replace(/\n/g, ' ')}` : '',
      n.jutsus?.length ? `- **Jutsus:** ${n.jutsus.map((j) => j.name).join(', ')}` : '',
      n.notes ? `- **Notas:** ${n.notes.replace(/\n+/g, ' ')}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  escrever(
    '12-mesa-npcs.md',
    [
      cabecalho(`NPCs da mesa "${mesa.nome}"`, 'Os personagens do mestre nesta campanha (resumo das fichas).', ['export do banco da mesa']),
      `Fichas de NPC: ${fichas.length}. NPCs simples: ${mesa.npcs.length}.`,
      ...[...porPasta.entries()].map(([pasta, lista]) => [`## Pasta: ${pasta}`, ...lista.map(ficha)].join('\n\n')),
      ...(mesa.npcs.length ? ['## NPCs simples (aba NPCs)', ...mesa.npcs.map(npcSimples)] : []),
    ].join('\n\n'),
  )
}

console.log(`\nPronto: ${fs.readdirSync(SAIDA).length} arquivos em ${SAIDA}`)
