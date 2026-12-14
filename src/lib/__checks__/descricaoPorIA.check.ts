import { aplicarDescricao, camposPreenchidos, comIdade, esquemaDaDescricao, instrucoesDaDescricao, validarDescricao } from '../descricaoPorIA'
import type { CharacterDescription } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

const vazia: CharacterDescription = { rank: 'Genin', title: '', appearance: '', personalityTraits: '', ideals: '', bonds: '', flaws: '' }

// A resposta da IA é conferida: só os campos esperados, texto limpo, idade válida.
const ia = validarDescricao({
  titulo: '  O Corvo  ',
  idade: '16',
  aparencia: 'Alto, cabelo preto.',
  personalidade: '',
  ideais: 'Proteger a vila.',
  vinculos: 'Itachi — irmão\n\n\n\nShisui — amigo',
  defeitos: 'Orgulho.',
  historia: 'Nasceu em Konoha.',
  atributos: { strength: 20 },
  jutsus: ['Chidori'],
  rank: 'Jonin',
})
ok(ia.titulo === 'O Corvo', 'título sem espaços nas pontas')
ok(ia.idade === 16, 'idade em texto vira número')
ok(ia.vinculos === 'Itachi — irmão\n\nShisui — amigo', 'linhas em branco repetidas viram uma')
ok(!('atributos' in ia) && !('jutsus' in ia) && !('rank' in ia), 'o que é regra não passa')
ok(camposPreenchidos(ia) === 7, 'conta os campos preenchidos (personalidade veio vazia)')
ok(validarDescricao({ idade: -3 }).idade === 0 && validarDescricao({ idade: 'abc' }).idade === 0, 'idade inválida = não diz')
ok(validarDescricao(null).historia === '' && camposPreenchidos(validarDescricao('lixo')) === 0, 'resposta sem formato não quebra')
ok(validarDescricao({ titulo: 'x'.repeat(500) }).titulo.length === 80, 'título longo é cortado')

// Substituir: o que a IA trouxe entra; campo vazio da IA não apaga o que havia; posto não muda.
const atual = { description: { ...vazia, rank: 'Chunin', personalityTraits: 'Calado.', flaws: 'Teimoso.' }, historia: '' }
const sub = aplicarDescricao(atual, ia, false)
ok(sub.description.rank === 'Chunin', 'posto é do mestre, a IA não mexe')
ok(sub.description.personalityTraits === 'Calado.', 'campo vazio da IA não apaga o que o jogador escreveu')
ok(sub.description.flaws === 'Orgulho.', 'substituindo: o defeito da IA entra')
ok(sub.description.age === 16 && sub.historia === 'Nasceu em Konoha.', 'idade e história entram')
ok(sub.description.bonds.startsWith('Itachi'), 'vínculos (quem conhece) entram')

// Só os vazios: o que o jogador escreveu fica.
const so = aplicarDescricao({ ...atual, description: { ...atual.description, age: 14 } }, ia, true)
ok(so.description.flaws === 'Teimoso.' && so.description.age === 14, 'só vazios: mantém o que já havia')
ok(so.description.appearance === 'Alto, cabelo preto.', 'só vazios: preenche o que estava em branco')

// Sem idade: o campo sai (o Firestore não aceita undefined).
ok(!('age' in comIdade({ ...vazia, age: 10 }, '')), 'idade apagada sai da descrição')
ok(comIdade(vazia, '22').age === 22, 'idade digitada entra como número')
ok(!('age' in aplicarDescricao({ description: vazia, historia: '' }, { ...ia, idade: 0 }, false).description), 'sem idade da IA e sem idade antes: nada de age')

// Instruções: inventar só quando o jogador pede; nunca regra.
const semInventar = instrucoesDaDescricao({ nome: 'Sasuke', cla: 'Uchiha', completar: false })
ok(/NÃO invente/.test(semInventar) && /Uchiha/.test(semInventar), 'sem "completar": não inventa')
ok(/PODE completar/.test(instrucoesDaDescricao({ nome: 'X', completar: true })), 'com "completar": pode completar')
ok(/NUNCA trate de regras/.test(semInventar), 'instrução proíbe regra')
const props = Object.keys((esquemaDaDescricao() as { properties: object }).properties)
ok(props.join() === 'titulo,idade,aparencia,personalidade,ideais,vinculos,defeitos,historia', 'o esquema só tem campos de descrição')

console.log('descricaoPorIA: OK')
