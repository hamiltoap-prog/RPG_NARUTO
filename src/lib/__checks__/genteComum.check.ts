/**
 * Checagem da gente comum (data/genteComum + lib/genteComum).
 * Rodar: npm run check
 */
import {
  CATEGORIAS_DE_GENTE,
  CULTURAS,
  GRUPOS_DE_GENTE,
  IMAGENS_DA_GENTE,
  NOMES,
  TIPOS_DE_GENTE,
} from '../../data/genteComum'
import { CLANS } from '../../data/clans'
import { CLASSES } from '../../data/classes'
import { ARMORS, GEAR, WEAPONS } from '../../data/equipment'
import { PAISES } from '../../data/mundo'
import { SKILLS } from '../../data/skills'
import { REGIOES } from '../encontros'
import { ELEMENTS } from '../jutsuAccess'
import { npcDaCriatura } from '../bestiario'
import { rngComSemente } from '../npcRapido'
import {
  CHANCE_DE_GENTE,
  cabeNoHumor,
  escolherImagem,
  FAMILIAS_DE_IMAGEM,
  ficaPertoDaVila,
  gerarPessoa,
  gruposPossiveis,
  imagemDaPessoa,
  imagensDaPessoa,
  imagensDoTipo,
  montarGrupo,
  nivelDoPatamar,
  nomeDoGrupo,
  nomeDoTipo,
  parentesDeImagem,
  PASTA_DAS_IMAGENS,
  pastaDaGente,
  resumoDoGrupo,
  sortearEncontroDeGente,
  tipoCabeNoPais,
  tipoDeGente,
} from '../genteComum'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const DADO = /^\d+d\d+([+-]\d+)?$/

// 1. Os dados apontam para coisas que existem.
const ids = new Set<string>()
for (const t of TIPOS_DE_GENTE) {
  ok(!ids.has(t.id), `tipo repetido: ${t.id}`)
  ids.add(t.id)
  ok(CATEGORIAS_DE_GENTE.some((c) => c.id === t.categoria), `${t.id}: categoria ${t.categoria}`)
  ok(t.niveis[0] >= 1 && t.niveis[0] <= t.niveis[1] && t.niveis[1] <= 20, `${t.id}: faixa de nível`)
  if (t.experiencia === 'civil') ok(t.niveis[1] <= 4, `${t.id}: civil acima do nível 4 (manual: NPC do dia a dia)`)
  ok(t.classes.length > 0 && t.classes.every((c) => CLASSES.some((x) => x.id === c)), `${t.id}: classe desconhecida`)
  ok(t.atributos.length > 0, `${t.id}: sem atributo principal`)
  for (const a of t.armas) ok(WEAPONS.some((w) => w.name === a), `${t.id}: arma fora do catálogo: ${a}`)
  for (const a of t.armaduras ?? []) ok(ARMORS.some((w) => w.name === a), `${t.id}: armadura fora do catálogo: ${a}`)
  for (const i of t.itens) ok(GEAR.some((g) => g.name === i), `${t.id}: item fora do catálogo: ${i}`)
  for (const p of t.pericias) ok(SKILLS.some((s) => s.name === p), `${t.id}: perícia desconhecida: ${p}`)
  ok(t.ryo[0] <= t.ryo[1], `${t.id}: ryo`)
  ok(t.tracos.length > 0 && t.tracos.every((x) => /^[^:]+: /.test(x)), `${t.id}: traço sem "Nome: texto"`)
}
ok(TIPOS_DE_GENTE.length >= 45, `poucos tipos (${TIPOS_DE_GENTE.length})`)
for (const c of CATEGORIAS_DE_GENTE) ok(TIPOS_DE_GENTE.filter((t) => t.categoria === c.id).length >= 4, `categoria ${c.id} com poucos tipos`)
// Ladrões em gradação: do mais fraco (civil, nível 1) ao mais forte (chefe).
const ladroes = TIPOS_DE_GENTE.filter((t) => t.categoria === 'ladroes' || t.categoria === 'submundo-ninja')
ok(ladroes.some((t) => t.experiencia === 'civil' && t.niveis[0] === 1), 'falta ladrão bem fraco')
ok(ladroes.some((t) => t.experiencia === 'treinado' && t.niveis[1] >= 8), 'falta ladrão forte sem treino ninja')
ok(ladroes.some((t) => t.experiencia === 'ninja' && t.niveis[1] >= 12), 'falta criminoso ninja de topo')

// 2. Todo país do mapa tem jeito próprio, com elementos e clãs que existem.
for (const p of PAISES) {
  const c = CULTURAS[p.id]
  ok(Boolean(c), `país sem cultura: ${p.id}`)
  ok(c.mercadorias.length >= 3, `${p.id}: poucas mercadorias`)
  ok(/^[^:]+: /.test(c.traco), `${p.id}: traço regional sem "Nome: texto"`)
  for (const e of c.elementos) ok((ELEMENTS as readonly string[]).includes(e), `${p.id}: elemento ${e}`)
  for (const cl of c.clas) ok(CLANS.some((x) => x.id === cl), `${p.id}: clã ${cl}`)
}

// 3. Grupos de encontro: tipos e regiões que existem; toda região tem gente.
for (const g of GRUPOS_DE_GENTE) {
  if (g.lider) ok(Boolean(tipoDeGente(g.lider)), `${g.id}: líder ${g.lider}`)
  for (const m of g.membros) ok(Boolean(tipoDeGente(m.tipo)), `${g.id}: membro ${m.tipo}`)
  ok(Boolean(g.lider) || g.membros.length > 0, `${g.id}: grupo vazio`)
  for (const r of Object.keys(g.regioes)) ok(REGIOES.some((x) => x.id === r), `${g.id}: região ${r}`)
}
for (const r of REGIOES) {
  ok(CHANCE_DE_GENTE[r.id] > 0, `${r.id}: sem chance de gente`)
  ok(gruposPossiveis(r.id).length >= 3, `${r.id}: poucos grupos de gente`)
}

// 4. Toda combinação tipo × país gera ficha jogável, no nível mais fraco e no mais forte.
let fichas = 0
for (const t of TIPOS_DE_GENTE) {
  for (const p of [undefined, ...PAISES.map((x) => x.id)]) {
    if (!tipoCabeNoPais(t, p)) continue
    for (const patamar of ['fraco', 'forte'] as const) {
      const nivel = nivelDoPatamar(t, patamar)
      const f = gerarPessoa({ tipoId: t.id, pais: p, nivel, rng: rngComSemente(fichas + 1) })
      ok(Boolean(f), `${t.id}/${p}: não gerou`)
      if (!f) continue
      fichas++
      const onde = `${t.id}/${p ?? '-'}/nv${nivel}`
      ok(f.kind === 'npc' && f.sourceId === `gente:${t.id}`, `${onde}: kind/sourceId`)
      ok(f.level === nivel, `${onde}: nível ${f.level}`)
      ok(f.hp.max >= 1 && f.hp.current === f.hp.max, `${onde}: PV`)
      ok(f.armorClass >= 8 && f.armorClass <= 25, `${onde}: CA ${f.armorClass}`)
      ok((f.attacks ?? []).length >= 1, `${onde}: sem golpe`)
      for (const a of f.attacks ?? []) ok(DADO.test(a.damage), `${onde}: dano "${a.damage}" que o rolador não lê`)
      ok(f.attackModifier === f.attacks![0].bonus, `${onde}: bônus de ataque`)
      const tr = p ? CULTURAS[p].traje : undefined
      ok([nomeDoTipo(t, tr, 'm'), nomeDoTipo(t, tr, 'f')].some((n) => f.name.endsWith(`(${n})`)), `${onde}: nome "${f.name}"`)
      ok(f.folder === pastaDaGente(p), `${onde}: pasta`)
      if (p) ok(f.specialFeatures.includes(CULTURAS[p].traco), `${onde}: sem traço regional`)
      const altos = Object.values(f.attributes!).filter((v) => v > 12).length
      if (t.experiencia === 'civil') {
        ok((f.jutsus ?? []).length === 0, `${onde}: civil com jutsu`)
        ok(f.chakra?.max === 0, `${onde}: civil com chakra`)
        // Manual: gente comum quase nunca passa de 12 em dois atributos.
        ok(altos <= (nivel >= 4 ? 2 : 1), `${onde}: civil forte demais (${JSON.stringify(f.attributes)})`)
      }
      if (t.experiencia === 'treinado') ok((f.jutsus ?? []).length === 0, `${onde}: treinado com jutsu`)
      if (t.experiencia === 'ninja') ok((f.jutsus ?? []).length >= 1, `${onde}: ninja sem jutsu`)
      // E vira NPC da mesa com os golpes prontos, sem trocar por "1d6".
      const npc = npcDaCriatura({ ...f, id: 'x', tableId: 'm', createdAt: 0 }, 'm')
      ok(npc.attacks?.length === f.attacks!.length && npc.attacks![0].damage === f.attacks![0].damage, `${onde}: golpes perdidos ao pôr na mesa`)
      ok(!npc.summonSize, `${onde}: gente com tamanho de invocação`)
    }
  }
}
ok(fichas > 1000, `poucas fichas geradas (${fichas})`)

// 5. Mesma semente, mesma ficha; o país muda o jeito.
const a = gerarPessoa({ tipoId: 'salteador', pais: 'vento', nivel: 2, rng: rngComSemente(7) })!
const b = gerarPessoa({ tipoId: 'salteador', pais: 'vento', nivel: 2, rng: rngComSemente(7) })!
ok(a.name === b.name && a.hp.max === b.hp.max && a.attacksText === b.attacksText, 'semente não repete')
ok(a.name.includes('Saqueador das dunas'), `salteador do deserto: ${a.name}`)
const fogo = gerarPessoa({ tipoId: 'vendedor-ambulante', pais: 'fogo', rng: rngComSemente(3) })!
ok(/arroz|chá/.test(fogo.notes), 'comerciante do Fogo não vende o que o país produz')
const nev = gerarPessoa({ tipoId: 'vendedor-ambulante', pais: 'nevoa', rng: rngComSemente(3) })!
ok(/peixe|sal/.test(nev.notes), 'comerciante da Névoa não vende o que o país produz')
// O nome do tipo acompanha o sexo: anfitrião ou anfitriã, e a imagem também.
for (const [sexo, nome] of [['m', 'Anfitrião de casa de chá'], ['f', 'Anfitriã de casa de chá']] as const) {
  const x = gerarPessoa({ tipoId: 'anfitria', pais: 'fogo', sexo, rng: rngComSemente(5) })!
  ok(x.name.endsWith(`(${nome})`), `anfitriã/anfitrião (${sexo}): ${x.name}`)
  ok(x.imageUrl === `/gente/anfitria-fogo-${sexo === 'm' ? 1 : 2}.webp`, `imagem da anfitriã (${sexo}): ${x.imageUrl}`)
}
ok(!tipoCabeNoPais(tipoDeGente('pirata')!, 'fogo') && tipoCabeNoPais(tipoDeGente('pirata')!, 'agua'), 'pirata fora do mar')
// Nível fora da faixa é puxado para dentro.
ok(gerarPessoa({ tipoId: 'campones', nivel: 9 })!.level === 1, 'camponês nível 9')
ok(gerarPessoa({ tipoId: 'nukenin', nivel: 1 })!.level === 6, 'nukenin nível 1')
// Ninja do país pega a afinidade da terra (ou a do clã local).
for (let s = 1; s <= 20; s++) {
  const n = gerarPessoa({ tipoId: 'patrulha-ninja', pais: 'relampago', rng: rngComSemente(s) })!
  ok((n.elements ?? []).includes('Relâmpago') || (n.elements ?? []).includes('Água'), `ninja do Relâmpago sem elemento da terra: ${n.elements}`)
}

// 6. Encontros de gente.
const fogoEstrada = gruposPossiveis('estrada', 'fogo')
ok(fogoEstrada.some((g) => g.id === 'salteadores') && !fogoEstrada.some((g) => g.id === 'piratas'), 'grupos da estrada no Fogo')
ok(gruposPossiveis('neve', 'ferro').find((g) => g.id === 'samurais')!.peso > gruposPossiveis('neve', 'urso').find((g) => g.id === 'samurais')!.peso, 'samurai não é a cara do Ferro')
ok(gruposPossiveis('estrada', 'fogo', ['salteadores']).every((g) => g.id !== 'salteadores'), 'mestre não tira grupo do sorteio')
ok(nomeDoGrupo(GRUPOS_DE_GENTE.find((g) => g.id === 'salteadores')!, 'vento') === 'Saqueadores das dunas', 'nome do bando no deserto')
let vazios = 0
for (let s = 1; s <= 400; s++) {
  const regiao = REGIOES[s % REGIOES.length].id
  const pais = PAISES[s % PAISES.length].id
  const nivel = 1 + (s % 12)
  const e = sortearEncontroDeGente({ regiao, pais, nivelDoGrupo: nivel, forcar: true, rng: rngComSemente(s) })
  if (!e) {
    vazios++
    continue
  }
  ok(e.participantes.length >= 1 && e.participantes.length <= 9, `encontro com ${e.participantes.length} pessoas`)
  ok(e.participantes.filter((x) => x.lider).length <= 1, 'dois líderes')
  for (const x of e.participantes) {
    const t = tipoDeGente(x.tipoId)!
    ok(x.nivel >= t.niveis[0] && x.nivel <= t.niveis[1], `${x.tipoId} nível ${x.nivel} fora da faixa`)
    ok(tipoCabeNoPais(t, pais), `${x.tipoId} fora da terra dele (${pais})`)
  }
  ok(resumoDoGrupo(e.participantes, pais).length > 0, 'resumo vazio')
}
ok(vazios < 20, `muitos sorteios vazios (${vazios})`)
// Grupo de nível 1 não ganha chefe de bando nível 4: o mais forte do bando é quem manda.
const sal = GRUPOS_DE_GENTE.find((g) => g.id === 'salteadores')!
for (let s = 1; s <= 30; s++) {
  const lista = montarGrupo(rngComSemente(s), sal, 1, 'fogo')
  ok(!lista.some((x) => x.tipoId === 'chefe-de-bando'), 'chefe de bando contra grupo de nível 1')
  ok(lista.every((x) => x.nivel <= 3), 'bando forte demais para nível 1')
}
// Grupo de nível 6 tem o chefe no comando.
ok(montarGrupo(rngComSemente(5), sal, 6, 'fogo').some((x) => x.tipoId === 'chefe-de-bando' && x.lider), 'chefe sumiu do bando forte')
// Sem chance, sem encontro.
ok(sortearEncontroDeGente({ regiao: 'cidade', nivelDoGrupo: 3, chance: 0, rng: rngComSemente(1) }) === null, 'chance 0 deu encontro')
// Quem fica perto da vila: morador que não é hostil.
ok(ficaPertoDaVila('vendedor-ambulante', 'amigavel') && ficaPertoDaVila('ferreiro', 'neutro'), 'comerciante não fica')
ok(!ficaPertoDaVila('salteador', 'hostil') && !ficaPertoDaVila('mercador-de-caravana', 'neutro'), 'viajante ou bandido ficou')

// 7. Imagens: chaves de tipos e países que existem, e cada arquivo existe
// em public/gente. País sem board usa as neutras; sem imagem, nada de link.
const modulo = 'node:fs'
const fs = await import(modulo)
const naPasta = new Set<string>(fs.readdirSync(new URL('../../../public/gente/', import.meta.url)))
let arquivos = 0
for (const [k, sexos] of Object.entries(IMAGENS_DA_GENTE)) {
  const [tipo, pais] = k.split('@')
  ok(Boolean(tipoDeGente(tipo)), `imagem de tipo desconhecido: ${k}`)
  if (pais) ok(Boolean(CULTURAS[pais]), `país desconhecido: ${k}`)
  ok(sexos.length > 0 && sexos.every((x) => x === 'm' || x === 'f' || x === 'x'), `sexos inválidos: ${k}`)
  for (const img of imagensDaPessoa(tipo, pais)) {
    arquivos++
    ok(naPasta.has(img.url.replace(PASTA_DAS_IMAGENS, '')), `arquivo faltando: ${img.url}`)
  }
}
ok(arquivos === naPasta.size, `public/gente tem ${naPasta.size} arquivos, a lista conhece ${arquivos}`)
if (IMAGENS_DA_GENTE['vendedor-ambulante@fogo']) {
  ok(imagensDaPessoa('vendedor-ambulante', 'fogo').every((x) => x.doPais), 'país com board usa as dele')
  ok(imagensDaPessoa('vendedor-ambulante', 'mel').every((x) => !x.doPais), 'país sem board usa as neutras')
  for (let i = 0; i < 30; i++) {
    const url = imagemDaPessoa('vendedor-ambulante', 'fogo', 'f', rngComSemente(i))!
    const n = Number(url.match(/-(\d+)\.webp$/)![1])
    ok(IMAGENS_DA_GENTE['vendedor-ambulante@fogo'][n - 1] === 'f', `mulher ganhou imagem de homem: ${url}`)
  }
}
ok(imagemDaPessoa('ninja-aposentado', 'fogo', 'm') === undefined || imagensDoTipo('ninja-aposentado') > 0, 'link de imagem que não existe')

// 8. Rosto sem repetir: no mesmo bando e com quem já está no mapa.
for (const fam of FAMILIAS_DE_IMAGEM) for (const t of fam) ok(Boolean(tipoDeGente(t)), `família de imagem com tipo desconhecido: ${t}`)
ok(parentesDeImagem('salteador').includes('brutamontes') && !parentesDeImagem('salteador').includes('salteador'), 'vizinhos do salteador')
for (let s = 1; s <= 30; s++) {
  // Cinco salteadores do Fogo: 3 imagens próprias, o resto de vizinhos do Fogo.
  const usadas = new Set<string>()
  const urls: string[] = []
  for (let i = 0; i < 5; i++) {
    const f = gerarPessoa({ tipoId: 'salteador', pais: 'fogo', nivel: 2, evitarImagens: usadas, rng: rngComSemente(s * 31 + i) })!
    urls.push(f.imageUrl!)
    usadas.add(f.imageUrl!)
    // O sexo da ficha acompanha a imagem.
    const m = f.imageUrl!.match(/\/gente\/(.+)-(\d+)\.webp$/)!
    const chave = m[1].replace(/-(fogo)$/, '@$1')
    const sx = IMAGENS_DA_GENTE[chave][Number(m[2]) - 1]
    const proprio = f.name.split(' (')[0].split(' ')[0]
    const doNome = NOMES.f.includes(proprio) ? 'f' : NOMES.m.includes(proprio) ? 'm' : '?'
    ok(sx === 'x' || doNome === '?' || doNome === sx, `sexo da ficha diferente do rosto: ${f.name} ${f.imageUrl} (${sx})`)
  }
  ok(new Set(urls).size === 5, `bando com rosto repetido (semente ${s}): ${urls.join(' ')}`)
  ok(urls.filter((u) => /salteador-fogo-/.test(u)).length === 3, `não usou as 3 do próprio salteador primeiro: ${urls.join(' ')}`)
  ok(urls.every((u) => /-fogo-\d\.webp$/.test(u)), `fugiu do Fogo cedo demais: ${urls.join(' ')}`)
}
{
  // Sexo fixo pelo mestre não troca; tudo usado repete do próprio tipo.
  const todas = new Set(imagensDaPessoa('anfitria', 'fogo').map((x) => x.url))
  const x = escolherImagem('anfitria', 'fogo', 'f', rngComSemente(1), new Set(['/gente/anfitria-fogo-2.webp']))!
  ok(x.sexo === 'f' && x.url !== '/gente/anfitria-fogo-2.webp', `anfitriã: vizinha mulher esperada, veio ${x.url}`)
  const tudo = new Set(Object.entries(IMAGENS_DA_GENTE).flatMap(([k, v]) => {
    const [t, p] = k.split('@')
    return v.map((_, i) => `${PASTA_DAS_IMAGENS}${t}${p ? `-${p}` : ''}-${i + 1}.webp`)
  }))
  const r = escolherImagem('anfitria', 'fogo', 'm', rngComSemente(2), tudo)!
  ok(todas.has(r.url) && r.sexo === 'm', `tudo usado: repete o próprio tipo e sexo (${r.url})`)
}
// Gente de paz: nunca hostil; só inimigos: sempre hostil.
for (let s = 1; s <= 60; s++) {
  const regiao = REGIOES[s % REGIOES.length].id
  const paz = sortearEncontroDeGente({ regiao, pais: 'fogo', nivelDoGrupo: 3, forcar: true, humor: 'paz', rng: rngComSemente(s) })
  ok(!paz || paz.postura !== 'hostil', `gente de paz veio hostil: ${paz?.grupoId}`)
  const inim = sortearEncontroDeGente({ regiao, pais: 'fogo', nivelDoGrupo: 3, forcar: true, humor: 'inimigos', rng: rngComSemente(s) })
  ok(!inim || inim.postura === 'hostil', `só inimigos veio de paz: ${inim?.grupoId}`)
}
ok(cabeNoHumor('neutro', 'paz') && !cabeNoHumor('neutro', 'inimigos') && cabeNoHumor('hostil', undefined), 'humor da gente')
ok(gruposPossiveis('floresta', 'fogo').some((g) => g.id === 'vendedor'), 'comerciante na floresta')

console.log(`gente comum: tudo certo (${TIPOS_DE_GENTE.length} tipos, ${GRUPOS_DE_GENTE.length} grupos, ${fichas} fichas)`)
