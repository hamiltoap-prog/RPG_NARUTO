import { comoHtml, dataDaNota, filtrarNotas, ordenarNotas } from '../notas'
import type { CharacterNote } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const nota = (id: string, title: string, text: string, updatedAt: number, pinned?: boolean): CharacterNote => ({
  id,
  title,
  text,
  html: '',
  updatedAt,
  createdAt: 0,
  pinned,
})

ok(comoHtml('linha 1\n<script>x</script>') === '<p>linha 1</p><p>&lt;script&gt;x&lt;/script&gt;</p>', 'anotação antiga: linha vira parágrafo e o HTML é escapado')

const lista = [nota('a', 'Velha', '', 1), nota('b', 'Nova', '', 3), nota('c', 'Fixada', '', 2, true)]
ok(ordenarNotas(lista).map((n) => n.id).join() === 'c,b,a', 'fixada no topo, depois a mais recente')
ok(lista[0].id === 'a', 'ordenar não mexe na lista original')

const busca = [nota('1', 'Missão da Névoa', 'pegar o pergaminho', 1), nota('2', 'Contatos', 'Zabuza na ponte', 1)]
ok(filtrarNotas(busca, 'nevoa').length === 1, 'busca ignora acento')
ok(filtrarNotas(busca, 'ZABUZA')[0]?.id === '2', 'busca no texto, sem diferenciar maiúscula')
ok(filtrarNotas(busca, '   ').length === 2, 'busca vazia mostra tudo')

const agora = new Date(2026, 5, 10, 15, 0)
ok(dataDaNota(new Date(2026, 5, 10, 9, 5).getTime(), agora).startsWith('hoje'), 'nota de hoje mostra a hora')
ok(!/2026/.test(dataDaNota(new Date(2026, 1, 3).getTime(), agora)), 'este ano não mostra o ano')
ok(/2025/.test(dataDaNota(new Date(2025, 1, 3).getTime(), agora)), 'ano passado mostra o ano')

console.log('notas: ok')
