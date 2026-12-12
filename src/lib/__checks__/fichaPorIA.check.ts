import { CLANS } from '../../data/clans'
import { acharJutsu, elegibilidade, perfilDoBingo, perfisDoOutroLado, esquemaDoConceito, instrucoesDasEscolhas, instrucoesDoConceito, montarFicha, validarConceito } from '../fichaPorIA'
import { lerJSON } from '../ia/gemini'
import { rngComSemente } from '../npcRapido'
import { canLearn, effectiveElements, maxRankForLevel } from '../jutsuAccess'
import { CLASSES } from '../../data/classes'
import { caracteristicasNoRank, gerarCriatura, linhaDoRank, familiaDoBicho } from '../criaturaRapida'
import { setTribosDaMesa } from '../tribosDaMesa'
import { npcDaCriatura } from '../bestiario'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const base = { tableId: 't1', ownerUid: 'gm', pedido: 'teste', rng: rngComSemente(42) }

// Achar jutsu pelo nome falado
ok(acharJutsu('Rasengan')?.name === 'RASENGAN', 'acha Rasengan')
ok(acharJutsu('Clones das Sombras')?.name === 'TÉCNICA DE CLONES DAS SOMBRAS', 'clones das sombras → técnica, não multiclones')
ok(acharJutsu('técnica de invocação')?.name === 'TÉCNICA DE INVOCAÇÃO', 'invocação com acento minúsculo')
ok(acharJutsu('Chidori Supremo do Infinito') === undefined, 'jutsu inexistente')

// JSON cercado
ok((lerJSON('```json\n{"a":1}\n```') as { a: number }).a === 1, 'lê json com cerca')
ok((lerJSON('Aqui está: {"a":2} pronto') as { a: number }).a === 2, 'lê json no meio do texto')

// Instruções e esquema montam
ok(instrucoesDoConceito(CLANS).includes('nara'), 'instruções listam clãs')
ok(JSON.stringify(esquemaDoConceito(CLANS)).includes('"uzumaki"'), 'esquema com ids de clã')

// 1) Naruto, nível 6: Rasengan (C) e Clones (C) valem; Multiclones (B) barrado
const naruto = validarConceito(
  {
    tipo: 'ninja',
    nome: 'Naruto Uzumaki',
    nivel: 6,
    vilaId: 'folha',
    claId: 'uzumaki',
    classeId: 'ninjutsu_specialist',
    ordemDosAtributos: ['constitution', 'charisma', 'strength', 'dexterity', 'wisdom', 'intelligence'],
    elementos: ['Vento'],
    focos: ['combate'],
    jutsusDesejados: ['Rasengan', 'Clones das Sombras', 'Multiclones das Sombras', 'Rasen Shuriken Imaginário'],
    invocacao: 'sapo',
    criatura: { familiaId: 'nenhuma', especie: '', rank: 'D', kind: 'npc' },
    narrativa: { titulo: 'O Ninja Cabeça-Dura', idade: 13, aparencia: 'Loiro', personalidade: 'Barulhento', ideais: 'Ser Hokage', vinculos: 'Equipe 7', defeitos: 'Impulsivo', historia: 'Órfão.', comoLuta: 'Clones e Rasengan.' },
    resposta: 'Montei o Naruto.',
  },
  CLANS,
)
ok(naruto.tipo === 'ninja' && naruto.clan.id === 'uzumaki' && naruto.nivel === 6, 'naruto validado')
const elN = elegibilidade(naruto)
const des = Object.fromEntries(elN.desejados.map((d) => [d.pedido, d]))
ok(des['Rasengan'].jutsu?.name === 'RASENGAN' && !des['Rasengan'].motivo, 'rasengan liberado no 6')
ok(Boolean(des['Multiclones das Sombras'].motivo), 'multiclones barrado no 6')
ok(!des['Rasen Shuriken Imaginário'].jutsu, 'inexistente marcado')
ok(elN.desejados.some((d) => d.jutsu?.name === 'TÉCNICA DE INVOCAÇÃO'), 'contrato puxa a técnica de invocação')
ok(instrucoesDasEscolhas(naruto, elN, 'Naruto').includes('RASENGAN'), 'lista de escolhas tem o rasengan')

const fN = montarFicha(naruto, { jutsus: ['Chidori Supremo do Infinito'], equipamento: [{ linha: 0, opcao: 0, nomes: [] }], comentario: 'ok' }, base)
ok(fN.tipo === 'ninja', 'ficha ninja')
if (fN.tipo !== 'criatura') {
  const nomes = fN.ficha.jutsus.map((j) => j.name)
  ok(nomes.includes('RASENGAN') && nomes.includes('TÉCNICA DE CLONES DAS SOMBRAS') && nomes.includes('TÉCNICA DE INVOCAÇÃO'), 'jutsus canônicos na ficha')
  ok(!nomes.includes('TÉCNICA DE MULTICLONES DAS SOMBRAS'), 'barrado não entra sozinho')
  ok(fN.bloqueados.some((b) => b.nome === 'TÉCNICA DE MULTICLONES DAS SOMBRAS'), 'barrado listado')
  const classe = CLASSES.find((c) => c.id === fN.ficha.classId)!
  const ctx = { clanId: 'uzumaki', elements: effectiveElements(CLANS.find((c) => c.id === 'uzumaki'), fN.ficha.elements), maxRank: maxRankForLevel(classe, 6) }
  ok(fN.ficha.jutsus.every((j) => canLearn(acharJutsu(j.name)!, ctx).ok), 'todo jutsu da ficha respeita a regra')
  ok(fN.ficha.attributes.constitution >= fN.ficha.attributes.intelligence, 'ordem de atributos respeitada')
  ok(fN.ficha.hp.max > 0 && fN.ficha.armorClass > 0, 'números do motor')
  ok(fN.ficha.notes.includes('Contrato de invocação: Sapo'), 'contrato nas notas')
  ok(fN.ficha.description.title === 'O Ninja Cabeça-Dura' && fN.ficha.description.age === 13, 'narrativa na ficha')
  ok(fN.avisos.some((a) => a.includes('Rasen Shuriken')), 'aviso do inexistente')

  // Mestre libera o barrado
  const fN2 = montarFicha(naruto, { jutsus: [] }, { ...base, rng: rngComSemente(42), liberados: ['TÉCNICA DE MULTICLONES DAS SOMBRAS'] })
  ok(fN2.tipo === 'ninja' && fN2.ficha.jutsus.some((j) => j.name === 'TÉCNICA DE MULTICLONES DAS SOMBRAS'), 'liberado entra')
  ok(fN2.tipo === 'ninja' && fN2.ficha.notes.includes('Liberados pelo mestre'), 'liberado anotado')
}

// 2) Nara: jutsus do clã aparecem marcados e a escolha da IA é aceita
const nara = validarConceito({ tipo: 'ninja', nome: 'Shikaku', nivel: 3, claId: 'nara', classeId: 'strategist', focos: ['estrategia'], elementos: [] }, CLANS)
const elNara = elegibilidade(nara)
const doClaNara = elNara.elegiveis.filter((j) => j.clanId === 'nara')
ok(doClaNara.length > 0, 'nara tem jutsus do clã elegíveis')
ok(instrucoesDasEscolhas(nara, elNara, 'nara').includes('[CLÃ'), 'marca CLÃ na lista')
const fNara = montarFicha(nara, { jutsus: [doClaNara[0].name] }, base)
ok(fNara.tipo === 'ninja' && fNara.ficha.jutsus[0].name === doClaNara[0].name, 'jutsu do clã escolhido entra')
ok(fNara.tipo === 'ninja' && fNara.ficha.jutsus.length === elNara.limite, 'completa até o limite')

// 3) Civil: nível 1, sem jutsus, sem equipamento de classe, mais fraco
const civil = montarFicha(validarConceito({ tipo: 'civil', nome: 'Teuchi', nivel: 9, claId: 'sem_cla', classeId: 'scout_ninja', elementos: ['Fogo'] }, CLANS), {}, base)
ok(civil.tipo === 'civil', 'civil')
if (civil.tipo === 'civil') {
  ok(civil.ficha.level === 1 && civil.ficha.jutsus.length === 0, 'civil nível 1 sem jutsus')
  ok(civil.ficha.weapons.length === 0 && civil.ficha.elements?.length === 0, 'civil sem armas nem afinidade')
  ok(Math.max(...Object.values(civil.ficha.attributes)) <= 14, 'civil mais fraco')
  ok(civil.ficha.description.rank === 'Civil' && civil.ficha.hp.max > 0, 'civil jogável')
}

// 4) Criatura
const lobo = validarConceito({ tipo: 'criatura', nome: 'Presa Cinzenta', criatura: { familiaId: 'cachorro-lobo', especie: 'nenhuma', rank: 'B', kind: 'boss' } }, CLANS)
const fLobo = montarFicha(lobo, {}, base)
ok(fLobo.tipo === 'criatura', 'criatura')
if (fLobo.tipo === 'criatura') {
  ok(fLobo.criatura.kind === 'boss' && fLobo.criatura.name.startsWith('Presa Cinzenta (Rank B'), 'criatura nome e tipo')
  ok(fLobo.criatura.hp.max > 0 && fLobo.criatura.sourceId === 'cachorro-lobo', 'criatura do motor')
}

// 5) Resposta toda errada: ainda sai ficha jogável, com avisos
const lixo = validarConceito({ tipo: 'dragão', nome: '', nivel: 99, claId: 'clã inventado', classeId: 'samurai', elementos: ['Fogo', 'Água', 'Madeira'] }, CLANS)
ok(lixo.tipo === 'ninja' && lixo.nivel === 20 && lixo.clan.id === 'sem_cla', 'lixo normalizado')
ok(lixo.elementos.length <= 1 && lixo.avisos.length >= 3, 'lixo com avisos')
const fLixo = montarFicha(lixo, 'não é objeto', base)
ok(fLixo.tipo === 'ninja' && fLixo.ficha.hp.max > 0, 'lixo vira ficha jogável')
const nada = montarFicha(validarConceito(null, CLANS), null, base)
ok(nada.tipo === 'ninja' && nada.ficha.name === 'NPC sem nome', 'nulo vira ficha')

// 6) Criatura sem família vira ninja
ok(validarConceito({ tipo: 'criatura', criatura: { familiaId: 'dragão' } }, CLANS).tipo === 'ninja', 'criatura sem família → ninja')

// 7) Bingo Book: país pela vila, relações só com quem existe, os dois lados
const mesa = [
  { chave: 'character_gaara', nome: 'Gaara', grupo: 'Fichas de NPC', vila: 'Vila Oculta da Areia' },
  { chave: 'npc_baki', nome: 'Baki', grupo: 'NPCs' },
]
ok(instrucoesDoConceito(CLANS, mesa).includes('character_gaara: Gaara (Fichas de NPC, Vila Oculta da Areia)'), 'instruções listam quem já existe')
const kank = validarConceito(
  {
    tipo: 'ninja', nome: 'Kankuro', nivel: 5, vilaId: 'areia', paisId: 'fogo', claId: 'sem_cla', classeId: 'weapon_specialist',
    bingo: {
      patente: 'Chunin', especialidade: 'Marionetista', notas: 'Irmão do Kazekage.',
      relacoes: [
        { alvo: 'character_gaara', tipo: 'irmão', tipoDoOutroLado: 'irmão mais velho' },
        { alvo: 'Baki', tipo: 'sensei', tipoDoOutroLado: '' },
        { alvo: 'character_gaara', tipo: 'repetido', tipoDoOutroLado: 'x' },
        { alvo: 'Orochimaru', tipo: 'inimigo', tipoDoOutroLado: 'alvo' },
      ],
    },
  },
  CLANS,
  mesa,
)
ok(kank.bingo.pais === 'vento' && kank.bingo.vila === 'areia', 'país vem da vila (não do paisId dito)')
ok(kank.bingo.relacoes.length === 2, 'relações válidas e sem repetir: ' + kank.bingo.relacoes.length)
ok(kank.bingo.relacoes[1].alvo === 'npc_baki' && kank.bingo.relacoes[1].tipoDoOutroLado === 'sensei', 'acha pelo nome; outro lado padrão')
ok(kank.avisos.some((a) => a.includes('Orochimaru')), 'aviso da relação com quem não existe')
const perfilK = perfilDoBingo(kank, 'character_k1')
ok(perfilK.id === 'character_k1' && perfilK.especialidade === 'Marionetista' && perfilK.relacoes?.[0].tipo === 'irmão', 'perfil do novo')
const lados = perfisDoOutroLado(kank, 'character_k1', [{ id: 'character_gaara', vila: 'areia', notas: 'Jinchuuriki', relacoes: [{ alvo: 'character_temari', tipo: 'irmã' }] }])
const g = lados.find((p) => p.id === 'character_gaara')!
ok(g.vila === 'areia' && g.notas === 'Jinchuuriki' && g.relacoes?.length === 2 && g.relacoes[1].tipo === 'irmão mais velho', 'outro lado mantém o que havia')
ok(lados.find((p) => p.id === 'npc_baki')?.relacoes?.[0].alvo === 'character_k1', 'perfil novo para quem não tinha')
ok(validarConceito({ tipo: 'civil', nome: 'Tio' }, CLANS).bingo.patente === 'Civil', 'civil tem patente Civil')

// 5) Invocações com nome e tribo nova
// 5a) Naruto nível 6 com Gamabunta (S, travado) e Gamakichi (C, liberado)
const narutoSapos = validarConceito(
  {
    tipo: 'ninja', nome: 'Naruto Uzumaki', nivel: 6, vilaId: 'folha', claId: 'uzumaki', classeId: 'ninjutsu_specialist',
    jutsusDesejados: ['Rasengan'], invocacao: 'sapo',
    invocacoesNomeadas: [
      { nome: 'Gamabunta', triboId: 'sapo', especie: 'nenhuma', rank: 'S', descricao: 'Chefe dos sapos, fuma cachimbo.' },
      { nome: 'Gamakichi', triboId: 'sapo', especie: '', rank: 'C', descricao: 'Filho do Gamabunta.' },
      { nome: 'Gamabunta', triboId: 'sapo', especie: '', rank: 'S', descricao: 'repetido' },
      { nome: 'Fantasma', triboId: 'tribo-que-nao-existe', especie: '', rank: 'B', descricao: '' },
    ],
    triboNova: { nome: '', baseId: 'urso', temperamento: 'Leal', descricao: '', armasNaturais: [], caracteristicas: [], sentidos: '', filtros: [] },
  },
  CLANS,
)
ok(narutoSapos.nomeadas.length === 3, 'nomeadas sem repetir (a de tribo inválida cai no contrato): ' + narutoSapos.nomeadas.length)
ok(narutoSapos.contratos.join() === 'sapo', 'contrato do sapo')
ok(!narutoSapos.triboNova, 'sem tribo nova quando ninguém usa "nova"')
const fS = montarFicha(narutoSapos, { jutsus: [] }, { ...base, rng: rngComSemente(7) })
ok(fS.tipo === 'ninja' && fS.ficha.contratos?.join() === 'sapo', 'contratos na ficha')
const buntaIA = fS.invocacoes.find((i) => i.entrada.name.startsWith('Gamabunta'))!
const kichiIA = fS.invocacoes.find((i) => i.entrada.name.startsWith('Gamakichi'))!
ok(buntaIA.entrada.name === 'Gamabunta (Rank S · Campeão)' && buntaIA.entrada.sourceId === 'sapo' && buntaIA.entrada.summonRank === 'S', 'Gamabunta no bestiário')
ok(buntaIA.entrada.description.startsWith('Chefe dos sapos') && buntaIA.entrada.notes!.includes('Invocação de Naruto Uzumaki'), 'texto do Gamabunta')
ok(!buntaIA.podeInvocar && kichiIA.podeInvocar, 'rank S travado no nível 6; rank C liberado')
ok(fS.avisos.some((a) => a.includes('ainda não consegue invocar Gamabunta')), 'aviso do travado')
ok(fS.tipo === 'ninja' && fS.ficha.jutsus.some((j) => j.name === 'TÉCNICA DE INVOCAÇÃO'), 'técnica de invocação pelas nomeadas')
ok(fS.tipo === 'ninja' && fS.ficha.notes.includes('Invocações: Gamabunta (Sapo, Rank S)'), 'invocações nas notas')
ok(buntaIA.entrada.hp.max > kichiIA.entrada.hp.max, 'rank S mais forte que C')

// 5b) Kunoichi da Areia com doninhas do vento (tribo nova sobre a base da lebre)
const doninhaBruta = {
  nome: 'Doninha do Vento.',
  baseId: 'lebre-coelho',
  temperamento: 'Astuto',
  descricao: 'Doninhas ágeis que cortam com o vento. Servem a quem é rápido e esperto.',
  armasNaturais: [
    { nome: 'Garras', tipoDeDano: 'cortante', atributo: 'Destreza' },
    { nome: 'Lâmina de Vento:', tipoDeDano: 'cortante', atributo: 'destreza' },
  ],
  caracteristicas: [
    { titulo: 'Corrente de Ar', texto: 'Seu deslocamento aumenta em 3 metros.', rank: 'D' },
    { titulo: 'Foice do Vento', texto: 'Uma vez por turno, um acerto com Lâmina de Vento\ncausa 1d6 extra de dano cortante:', rank: 'B' },
    { titulo: 'Furacão', texto: 'Recarga após descanso longo: cria um furacão de 6 metros.', rank: 'S' },
    { titulo: 'Ataque Múltiplo', texto: 'não pode sobrescrever o da base', rank: 'C' },
  ],
  sentidos: 'Olfato Aguçado\nAcrobacia; Furtividade.',
  filtros: ['vento', 'nada'],
}
const kunoichi = validarConceito(
  {
    tipo: 'ninja', nome: 'Kaze', nivel: 5, vilaId: 'areia', claId: 'sem_cla', classeId: 'ninjutsu_specialist',
    invocacao: 'nova',
    invocacoesNomeadas: [{ nome: 'Kamatari', triboId: 'nova', especie: 'nenhuma', rank: 'B', descricao: 'Doninha com uma foice.' }],
    triboNova: doninhaBruta,
  },
  CLANS,
)
const tn = kunoichi.triboNova!
ok(Boolean(tn) && tn.ficha.id === 'mesa-doninha-do-vento' && tn.ficha.name === 'Doninha do Vento' && !tn.jaExistia, 'tribo nova com id da mesa')
const lebre = familiaDoBicho('lebre-coelho')!
ok(tn.baseId === 'lebre-coelho' && tn.ficha.hitDie === lebre.ficha.hitDie && tn.ficha.attackModifier === lebre.ficha.attackModifier, 'números da base')
ok(tn.progressao.linhas.every((l, i) => JSON.stringify(l.atributos) === JSON.stringify(lebre.progressao.linhas[i].atributos)), 'atributos por rank da base')
ok(tn.progressao.filtros.join() === 'vento', 'filtro de jutsu da IA (o inválido sai)')
ok(tn.ficha.summonType === 'Astuto' && tn.ficha.skills === 'Olfato Aguçado\nAcrobacia\nFurtividade', 'temperamento e sentidos')
ok(tn.ficha.naturalWeapons.includes('Lâmina de Vento\nAtaque Corpo a Corpo') && tn.ficha.naturalWeapons.includes('Atributo de Destreza'), 'armas naturais no formato do manual')
const famDoninha = { ficha: tn.ficha, progressao: tn.progressao, origem: 'mesa' as const }
const noD = caracteristicasNoRank(famDoninha, 'D').map((c) => c.titulo)
const noS = caracteristicasNoRank(famDoninha, 'S').map((c) => c.titulo)
ok(noD.includes('Corrente de Ar') && !noD.includes('Foice do Vento') && !noD.includes('Furacão'), 'rank D só com a característica de D: ' + noD.join())
ok(noS.includes('Foice do Vento') && noS.includes('Furacão'), 'rank S com todas')
ok(caracteristicasNoRank(famDoninha, 'B').some((c) => c.texto.includes('1d6 extra')), 'texto da característica sem quebra')
const multiDaBase = caracteristicasNoRank(lebre, 'S').filter((c) => /^Ataque M/.test(c.titulo)).length
ok(noS.filter((t) => /^Ataque M/.test(t)).length === multiDaBase && !tn.ficha.specialFeatures.includes('não pode sobrescrever'), 'ataque múltiplo da base mantido')
ok(kunoichi.contratos.join() === 'mesa-doninha-do-vento' && kunoichi.nomeadas[0].familia.ficha.id === 'mesa-doninha-do-vento', 'contrato e nomeada na tribo nova')
const fK = montarFicha(kunoichi, { jutsus: [] }, { ...base, rng: rngComSemente(9) })
ok(fK.tribo?.id === 'mesa-doninha-do-vento' && fK.tribo.tableId === 't1' && fK.triboBase === 'Lebre / Coelho', 'tribo para gravar')
const kama = fK.invocacoes[0]
ok(kama.entrada.name === 'Kamatari (Rank B · Guardião)' && kama.entrada.sourceId === 'mesa-doninha-do-vento' && kama.podeInvocar === false, 'Kamatari rank B travado no nível 5')
ok(kama.entrada.attributes!.dexterity === linhaDoRank(lebre, 'B').atributos.dexterity, 'Kamatari com os atributos da base')
ok(kama.entrada.specialFeatures!.includes('Foice do Vento') && !kama.entrada.specialFeatures!.includes('Furacão'), 'Kamatari só com as características até B')
const npcK = npcDaCriatura({ ...kama.entrada, id: 'x', tableId: 't1', createdAt: 0 }, 't1')
ok(Boolean(npcK.attacks?.some((a) => a.name === 'Lâmina de Vento')), 'ataque da tribo nova vira ataque jogável: ' + (npcK.attacks ?? []).map((a) => a.name).join())

// 5c) Tribo nova já gravada na mesa: não cria outra
setTribosDaMesa([{ ...fK.tribo!, criadaEm: 1 }])
ok(familiaDoBicho('mesa-doninha-do-vento')?.origem === 'mesa', 'tribo da mesa no registro')
ok(instrucoesDoConceito(CLANS).includes('mesa-doninha-do-vento: Doninha do Vento (tribo criada nesta mesa'), 'tribo da mesa nas instruções')
ok(JSON.stringify(esquemaDoConceito(CLANS)).includes('"mesa-doninha-do-vento"'), 'tribo da mesa no esquema')
const deNovo = validarConceito({ tipo: 'ninja', nome: 'Outra', nivel: 3, claId: 'sem_cla', classeId: 'ninjutsu_specialist', invocacao: 'nova', triboNova: doninhaBruta }, CLANS)
ok(deNovo.triboNova?.jaExistia === true && deNovo.contratos.join() === 'mesa-doninha-do-vento', 'reaproveita a da mesa')
ok(!montarFicha(deNovo, {}, base).tribo, 'não grava de novo')
const direto = validarConceito({ tipo: 'ninja', nome: 'Mais uma', nivel: 3, claId: 'sem_cla', classeId: 'ninjutsu_specialist', invocacao: 'mesa-doninha-do-vento' }, CLANS)
ok(direto.contratos.join() === 'mesa-doninha-do-vento', 'contrato direto com tribo da mesa')

// 5d) Criatura de tribo nova (sem invocador)
setTribosDaMesa([])
const bicho = validarConceito({ tipo: 'criatura', nome: 'Doninha selvagem', criatura: { familiaId: 'nova', especie: '', rank: 'C', kind: 'animal' }, triboNova: doninhaBruta }, CLANS)
ok(bicho.tipo === 'criatura' && bicho.criatura?.familiaId === 'mesa-doninha-do-vento' && Boolean(bicho.triboNova), 'criatura na tribo nova')
const fB = montarFicha(bicho, {}, base)
ok(fB.tipo === 'criatura' && fB.criatura.sourceId === 'mesa-doninha-do-vento' && Boolean(fB.tribo) && fB.invocacoes.length === 0, 'criatura salva com a tribo')
ok(gerarCriatura({ familiaId: 'mesa-doninha-do-vento', rank: 'C' }) === null, 'tribo não registrada só existe pela família passada')

// 5e) Civil não tem invocação; "nova" sem descrição vira aviso
const civ = validarConceito({ tipo: 'civil', nome: 'Tio', invocacao: 'sapo', invocacoesNomeadas: [{ nome: 'Gamabunta', triboId: 'sapo', rank: 'S' }] }, CLANS)
ok(civ.contratos.length === 0 && civ.nomeadas.length === 0, 'civil sem contrato')
const semDesc = validarConceito({ tipo: 'ninja', nome: 'X', nivel: 2, claId: 'sem_cla', classeId: 'ninjutsu_specialist', invocacao: 'nova', triboNova: { nome: '' } }, CLANS)
ok(semDesc.contratos.length === 0 && semDesc.avisos.some((a) => a.includes('tribo nova')), 'tribo nova sem nome vira aviso')

console.log('fichaPorIA: tudo certo')
