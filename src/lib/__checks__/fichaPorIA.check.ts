import { CLANS } from '../../data/clans'
import { acharJutsu, elegibilidade, perfilDoBingo, perfisDoOutroLado, esquemaDoConceito, instrucoesDasEscolhas, instrucoesDoConceito, montarFicha, validarConceito } from '../fichaPorIA'
import { lerJSON } from '../ia/gemini'
import { rngComSemente } from '../npcRapido'
import { canLearn, effectiveElements, maxRankForLevel } from '../jutsuAccess'
import { CLASSES } from '../../data/classes'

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

console.log('fichaPorIA: tudo certo')
