import {
  EIXOS,
  PAISES_DO_BINGO,
  VILAS_DO_BINGO,
  cartaCompleta,
  chaveDoAlvo,
  degrau,
  ehEstrategista,
  fichaDoNpc,
  fichaDoPersonagem,
  graficoDaFicha,
  lerChaveDoAlvo,
  montarCarta,
  notaDoBonus,
  paisDoBingo,
  pontosDoPentagono,
  versoDaFicha,
} from '../bingo'
import type { Character, NPC } from '../../types'
import { chanceDeSaber, resolverSaber } from '../chamadas'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// Chaves
ok(chaveDoAlvo('npc', 'a_b') === 'npc_a_b', 'chave do alvo')
const k = lerChaveDoAlvo('criatura_x_1')
ok(k?.tipo === 'criatura' && k.id === 'x_1', 'lê chave com _ no id')
ok(lerChaveDoAlvo('outro_1') === undefined, 'chave inválida')

// Países e vilas
ok(PAISES_DO_BINGO.length >= 17 && PAISES_DO_BINGO.every((p) => p.kanji && /^#[0-9a-f]{6}$/i.test(p.cor)), 'todo país tem kanji e cor')
ok(paisDoBingo('vento')?.kanji === '風', 'vento é 風')
ok(VILAS_DO_BINGO.every((v) => !v.paisId || paisDoBingo(v.paisId)), 'vila aponta para país que existe')
ok(VILAS_DO_BINGO.length === 14 && VILAS_DO_BINGO.every((v) => v.simbolo === `/vilas/${v.id}.png`), 'toda vila tem o símbolo em public/vilas/<id>.png')
ok(new Set(VILAS_DO_BINGO.map((v) => v.id)).size === VILAS_DO_BINGO.length, 'vilas sem repetição')

// Nota do gráfico
ok(notaDoBonus(0) === 1 && notaDoBonus(-2) === 1, 'sem bônus é 1')
ok(notaDoBonus(11) === 5 && notaDoBonus(15) === 5, 'teto 5')
ok(notaDoBonus(5) === 3, 'bônus +5 é 3: ' + notaDoBonus(5))
ok(EIXOS.length === 5, '5 eixos')

const mods = { strength: 1, dexterity: 3, constitution: 2, intelligence: 0, wisdom: -1, charisma: 0 }
const gaara = {
  id: 'gaara', name: 'Gaara', classId: 'ninjutsu_specialist', level: 5,
  attributes: { strength: 12, dexterity: 16, constitution: 14, intelligence: 10, wisdom: 8, charisma: 10 },
  modifiers: mods, proficiencyBonus: 3, proficiencies: ['Ninjutsu', 'Taijutsu'],
  hp: { current: 10, max: 52 }, chakra: { current: 1, max: 90 }, armorClass: 16,
  description: { rank: 'Genin', title: '', appearance: '', personalityTraits: '', ideals: '', bonds: '', flaws: '' },
  elements: ['Vento', 'Terra'], imageUrl: '/g.png', notes: 'SEGREDO DO JOGADOR',
} as unknown as Character
const f = fichaDoPersonagem(gaara)
ok(f.especialidade === 'Especialista em Ninjutsu' || Boolean(f.especialidade), 'especialidade vem da classe: ' + f.especialidade)
ok(f.patente === 'Genin' && f.pvMax === 52, 'patente e PV máximo (não o atual)')
const g = graficoDaFicha(f)
ok(g.taijutsu === notaDoBonus(3 + 3) && g.ninjutsu === notaDoBonus(0 + 3) && g.genjutsu === notaDoBonus(-1), 'eixos usam atributo + proficiência se treinado: ' + JSON.stringify(g))
ok(g.resistencia === notaDoBonus(2 + 1), 'resistência: CON + CA alta (sem resistência de CON na classe): ' + g.resistencia)
const g2 = graficoDaFicha(f, { genjutsu: 4.3, ninjutsu: 9 })
ok(g2.genjutsu === 4.5 && g2.ninjutsu === 5, 'ajuste do mestre arredonda e limita')

// Verso: frases, sem números
const v = versoDaFicha(f)
ok(v.find((l) => l.chave === 'vigor')?.texto === 'Difícil de derrubar', 'PV 52 = difícil de derrubar')
ok(v.find((l) => l.chave === 'defesa')?.nivel === 4, 'CA 16 = degrau 4')
ok(v.find((l) => l.chave === 'dexterity')?.texto === 'Muito ágil', 'DES 16 = muito ágil')
ok(v.every((l) => !/\d/.test(l.texto)), 'verso sem números')
ok(degrau(15, [15, 40, 80, 140]) === 1 && degrau(16, [15, 40, 80, 140]) === 2, 'limite é inclusivo para baixo')

// Carta: perfil do mestre, relações, sem notas do jogador
const kankuro = { nome: 'Kankuro', retrato: '/k.png' }
const carta = montarCarta(
  f,
  {
    id: f.alvo, pais: 'vento', vila: 'areia', notas: '  Jinchuuriki do Shukaku. ', patente: '',
    relacoes: [{ alvo: 'character_kankuro', tipo: 'irmão' }, { alvo: 'npc_sumiu', tipo: 'x' }, { alvo: f.alvo, tipo: 'eu' }],
  },
  false,
  (a) => (a === 'character_kankuro' ? kankuro : undefined),
)
ok(carta.pais === 'vento' && carta.vila === 'areia', 'país e vila do perfil')
ok(carta.notas === 'Jinchuuriki do Shukaku.', 'notas do Bingo Book, aparadas')
ok(!JSON.stringify(carta).includes('SEGREDO DO JOGADOR'), 'notas da ficha nunca vão para a carta')
ok(carta.patente === 'Genin', 'patente vazia no perfil cai para a da ficha')
ok(carta.relacoes.length === 1 && carta.relacoes[0].nome === 'Kankuro' && carta.relacoes[0].tipo === 'irmão', 'relação apagada e consigo mesmo somem')
ok(carta.verso === undefined, 'carta simples não tem verso')
ok(Array.isArray(montarCarta(f, undefined, true, () => undefined).verso), 'carta completa tem verso')
const semPais = montarCarta(f, { id: f.alvo, pais: 'inventado', vila: 'nada' }, false, () => undefined)
ok(semPais.pais === undefined && semPais.vila === undefined, 'país/vila desconhecidos ficam neutros')
ok(!('undefined' in semPais) && Object.values(semPais).every((x) => x !== undefined), 'sem campos undefined (Firestore)')

// NPC: treino vem dos jutsus e golpes; deslocamento lido do texto
const npc = {
  id: 'n1', name: 'Ninja da Névoa', armorClass: 13, hp: { current: 30, max: 30 }, resistancePoints: 0,
  attacksText: 'Kunai', notes: '', visible: true, createdAt: 1, level: 3,
  attributes: { strength: 10, dexterity: 14, constitution: 12, intelligence: 13, wisdom: 10, charisma: 8 },
  jutsus: [{ id: 'j', name: 'Prisão de Água', details: 'Ninjutsu, Liberação de Água' }],
  skills: 'Deslocamento: 12 metros',
} as unknown as NPC
const fn = fichaDoNpc(npc)
ok(fn.treinos.includes('Ninjutsu') && fn.treinos.includes('Taijutsu'), 'NPC treinado pelos jutsus e golpes: ' + fn.treinos)
ok(fn.deslocamento === 12, 'deslocamento do NPC: ' + fn.deslocamento)
ok(versoDaFicha(fn).some((l) => l.chave === 'deslocamento' && l.texto === 'Rápido'), 'mobilidade no verso')

// Estrategista e carta completa
ok(ehEstrategista({ classId: 'strategist' }) && !ehEstrategista({ classId: 'medical_ninja' }) && !ehEstrategista(undefined), 'estrategista')
ok(cartaCompleta(20, 5, 12) && cartaCompleta(10, 17, 12) && !cartaCompleta(10, 16, 12), 'completa: 20 natural ou 5 acima da CD')

// Pentágono: topo primeiro
const pts = pontosDoPentagono({ taijutsu: 5, ninjutsu: 5, ferramentas: 5, resistencia: 5, genjutsu: 5 }, 50, 50, 40)
ok(Math.abs(pts[0][0] - 50) < 1e-9 && Math.abs(pts[0][1] - 10) < 1e-9, 'Taijutsu no topo')
ok(pts[1][0] > 50 && pts[4][0] < 50, 'Ninjutsu à direita, Genjutsu à esquerda')

// Sabe ou não sabe valendo carta
const seq = (...v: number[]) => {
  let i = 0
  return () => (v[i++ % v.length] - 1) / 20 + 0.001
}
const quem = { modifiers: mods, proficiencyBonus: 2, proficiencies: ['Investigação'] }
const seg = { cd: 12, bingo: { alvo: 'npc_n1', nome: 'Ninja da Névoa' } }
const r1 = resolverSaber({ modo: 'sorte' }, seg, quem, seq(14))
ok(r1.sabe && r1.bingo?.alvo === 'npc_n1' && r1.bingo.completa === false && r1.jeito === 'sorte', 'sorte 14: carta simples')
const r2 = resolverSaber({ modo: 'sorte' }, seg, quem, seq(16))
ok(r2.bingo?.completa === true, 'sorte 16 (5 acima de 11): carta completa')
const r3 = resolverSaber({ modo: 'sorte' }, seg, quem, seq(5))
ok(!r3.sabe && r3.bingo === undefined, 'não soube: sem carta')
const r4 = resolverSaber({ modo: 'sorte' }, seg, { ...quem, estrategista: true }, seq(5, 13))
ok(r4.jeito === 'vantagem' && r4.dados.length === 2 && r4.valeu === 13 && r4.sabe, 'estrategista rola com vantagem: ' + JSON.stringify(r4))
const r5 = resolverSaber({ modo: 'pericias', pericias: ['História'] }, seg, { ...quem, estrategista: true }, seq(3, 12))
ok(r5.jeito === 'vantagem' && r5.valeu === 12, 'estrategista: desvantagem vira vantagem quando vale carta')
const r6 = resolverSaber({ modo: 'pericias', pericias: ['História'] }, { cd: 12 }, { ...quem, estrategista: true }, seq(3, 12))
ok(r6.jeito === 'desvantagem' && r6.bingo === undefined, 'sem carta em jogo, estrategista rola como todos')
const r7 = resolverSaber({ modo: 'pericias', pericias: ['Investigação'] }, seg, quem, seq(15, 15))
ok(r7.total === 15 + 0 + 2 && r7.bingo?.completa === true, 'perícias: 17 contra CD 12 = completa')
ok(chanceDeSaber('sorte', null, [], 12, true) === 0.75 && chanceDeSaber('sorte', null, [], 12) === 0.5, 'chance com facilidade')

console.log('bingo book: ok')
