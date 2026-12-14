import { meuPersonagem, precisaReivindicar } from '../meuPersonagem'
import type { Character } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const ch = (id: string, name: string, ownerUid: string, isNPC = false) => ({ id, name, ownerUid, isNPC }) as Character
const fichas = [ch('n', 'Naruto', 'celular'), ch('z', 'Zabuza', 'mestre', true), ch('s', 'Sasuke', 'outro')]

ok(meuPersonagem(fichas, 'celular', 'Naruto')?.id === 'n', 'pelo login')
ok(meuPersonagem(fichas, 'computador', 'Naruto')?.id === 'n', 'segundo aparelho: acha pelo nome com que entrou')
ok(meuPersonagem(fichas, 'computador', 'Zabuza') === undefined, 'nome de NPC não vale')
ok(meuPersonagem(fichas, 'computador', null) === undefined, 'sem nome guardado e sem login: nada')
ok(meuPersonagem(fichas, 'mestre', null) === undefined, 'a ficha de NPC do mestre não é "o personagem" dele')
ok(precisaReivindicar(fichas[0], 'computador') && !precisaReivindicar(fichas[0], 'celular'), 'reivindica só quando o login é outro')
ok(!precisaReivindicar(fichas[1], 'computador') && !precisaReivindicar(fichas[0], null), 'NPC nunca; sem login, nunca')
console.log('meuPersonagem: OK')
