import { JUTSU_CATALOG } from '../../data/jutsus'
import { efeitoDoJutsu } from '../efeitosDosJutsus'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const de = (nome: string) => efeitoDoJutsu(JUTSU_CATALOG.find((j) => j.name === nome))

ok(de('TÉCNICA DE CLONES DAS SOMBRAS') === 'fumaca', 'clone das sombras: fumaça')
ok(de('TÉCNICA DE SUBSTITUIÇÃO') === 'fumaca', 'substituição: fumaça')
ok(de('TÉCNICA DE INVOCAÇÃO') === 'fumaca', 'invocação: fumaça')
ok(de('RASENGAN') === 'fumaca', 'Rasengan (sem elemento): fumaça')
ok(de('DEUS VOADOR DO TROVÃO (HIRAISHIN)') === 'fumaca', 'Hiraishin não é raio')
ok(de('RAIO DE ENFERMIDADE') === 'fumaca', '"raio" de enfermidade não é relâmpago')
ok(de('BOLA DE CHAMAS UCHIHA') === 'fogo', 'Bola de Chamas Uchiha: fogo')
ok(de('GRITO TROVEJANTE') === 'raio', 'Grito Trovejante: raio')
ok(efeitoDoJutsu(undefined) === null, 'arma sem jutsu: nada')
ok(efeitoDoJutsu({ name: 'Meu jutsu', category: 'Ninjutsu - Estilo Água', keywords: '' }) === 'agua', 'jutsu da mesa com estilo Água')
ok(efeitoDoJutsu({ name: 'Soco', category: 'Taijutsu', keywords: 'Taijutsu' }) === 'vento', 'taijutsu: vento')

// Todo estilo elemental do manual cai no próprio elemento
const ESTILO: Record<string, string> = { Água: 'agua', Fogo: 'fogo', Vento: 'vento', Terra: 'terra', Relâmpago: 'raio' }
for (const j of JUTSU_CATALOG) {
  const m = /Estilo (.+)$/.exec(j.category)
  if (m) ok(efeitoDoJutsu(j) === ESTILO[m[1]], `${j.name} (${j.category}) → ${efeitoDoJutsu(j)}`)
  ok(efeitoDoJutsu(j) !== null, `${j.name} tem efeito`)
}
console.log('efeitos dos jutsus OK')
