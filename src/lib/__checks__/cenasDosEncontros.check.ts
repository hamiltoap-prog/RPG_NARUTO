/**
 * Checagem dos encontros por cena (lib/cenasDosEncontros).
 * Rodar: npm run check
 */
import { CENA_AVULSA, chaveDaCena, encontrosDaCena, encontrosGuardados, pecasDoRetrato, quemFicaNaMesa, trocaDeCena } from '../cenasDosEncontros'
import type { NPC, SceneToken } from '../../types'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

const npc = (id: string, extra: Partial<NPC> = {}) => ({ id, name: id, hp: { current: 10, max: 10 }, ...extra }) as NPC
const peca = (id: string, refId: string | undefined, extra: Partial<SceneToken> = {}) =>
  ({ id, label: id, kind: 'monster', x: 0.5, y: 0.5, refId, refType: refId ? 'npc' : undefined, ...extra }) as SceneToken

// 1. Chave da cena.
ok(chaveDaCena(null) === CENA_AVULSA, 'sem cena é avulsa')
ok(chaveDaCena({ fromLibraryId: undefined }) === CENA_AVULSA, 'cena fora da biblioteca é avulsa')
ok(chaveDaCena({ fromLibraryId: 'caverna' }) === 'caverna', 'cena da biblioteca usa o id do item')

// 2. Quais encontros são da cena aberta.
const lobo = npc('lobo', { encontro: true, cenaId: 'caverna' })
const bandido = npc('bandido', { encontro: true, cenaId: 'estrada', pecaGuardada: peca('p-bandido', 'bandido', { encontro: true, oculta: true }) })
const vendedor = npc('vendedor', { encontro: true, cenaId: 'estrada', ficaNaMesa: 'Gente / Fogo', pecaGuardada: peca('p-vendedor', 'vendedor', { encontro: true }) })
const antigo = npc('antigo', { encontro: true })
const kakashi = npc('kakashi')
const fichas = [lobo, bandido, vendedor, antigo, kakashi]
const naCaverna = { fromLibraryId: 'caverna', tokens: [peca('p-lobo', 'lobo', { encontro: true, oculta: true, x: 0.2 }), peca('arvore', undefined), peca('clone', undefined, { temporary: true })] }
const daCaverna = encontrosDaCena(fichas, naCaverna).map((n) => n.id).sort()
ok(daCaverna.join() === 'antigo,lobo', `caverna mostra o lobo e o encontro antigo (sem marca): ${daCaverna}`)
ok(!encontrosDaCena(fichas, naCaverna).some((n) => n.id === 'kakashi'), 'NPC comum não é encontro')
// Peça de encontro no mapa conta como desta cena, seja qual for a marca.
const trocouOFundo = { fromLibraryId: undefined, tokens: [peca('p-lobo', 'lobo', { encontro: true })] }
ok(encontrosDaCena(fichas, trocouOFundo).some((n) => n.id === 'lobo'), 'peça no mapa faz o encontro ser da cena aberta')

// 3. Guardados em outras cenas.
const guardados = encontrosGuardados(fichas, naCaverna)
ok(guardados.length === 1 && guardados[0].cenaId === 'estrada' && guardados[0].bichos.length === 2, 'a estrada tem dois guardados')

// 4. Retrato da cena: sem peças de encontro nem temporárias.
const retrato = pecasDoRetrato(naCaverna.tokens)
ok(retrato.length === 1 && retrato[0].id === 'arvore', 'retrato leva só a árvore')

// 5. Troca da caverna para a estrada.
const paraEstrada = trocaDeCena(naCaverna, 'estrada', [peca('pedra', undefined), peca('p-velho', 'lobo', { encontro: true })], fichas)
const idsSaem = paraEstrada.saem.map((s) => s.id).sort()
ok(idsSaem.join() === 'antigo,lobo', `saem os encontros da caverna: ${idsSaem}`)
ok(paraEstrada.saem.every((s) => s.cenaId === 'caverna'), 'os que saem ficam marcados com a caverna')
ok(paraEstrada.saem.find((s) => s.id === 'lobo')?.peca?.x === 0.2, 'o lobo guarda a peça onde estava')
ok(!paraEstrada.saem.find((s) => s.id === 'antigo')?.peca, 'sem peça no mapa, nada para guardar')
const idsVoltam = paraEstrada.voltam.map((v) => v.id).sort()
ok(idsVoltam.join() === 'bandido,vendedor', `voltam os da estrada: ${idsVoltam}`)
ok(paraEstrada.voltam.find((v) => v.id === 'bandido')?.visivel === false, 'bandido oculto volta oculto')
ok(paraEstrada.voltam.find((v) => v.id === 'vendedor')?.visivel === true, 'vendedor revelado volta revelado')
const pecas = paraEstrada.tokens.map((t) => t.id).sort()
ok(pecas.join() === 'p-bandido,p-vendedor,pedra', `peças da estrada: ${pecas} (peça de encontro velha do retrato não volta)`)

// 6. Ida e volta: a caverna reaberta traz o lobo de volta.
const npcsDepois = fichas.map((n) => {
  const s = paraEstrada.saem.find((x) => x.id === n.id)
  if (s) return { ...n, cenaId: s.cenaId, pecaGuardada: s.peca }
  if (paraEstrada.voltam.some((v) => v.id === n.id)) return { ...n, pecaGuardada: undefined }
  return n
})
const naEstrada = { fromLibraryId: 'estrada', tokens: paraEstrada.tokens }
const deVolta = trocaDeCena(naEstrada, 'caverna', retrato, npcsDepois)
ok(deVolta.voltam.map((v) => v.id).join() === 'lobo', 'o lobo volta; o encontro antigo sem peça fica só na ficha')
ok(deVolta.tokens.some((t) => t.id === 'p-lobo' && t.x === 0.2 && t.oculta), 'o lobo volta oculto e no mesmo lugar')
ok(deVolta.saem.map((s) => s.id).sort().join() === 'bandido,vendedor', 'os da estrada ficam guardados nela')

// 7. Reabrir a própria cena não perde o encontro.
const reabrir = trocaDeCena(naCaverna, 'caverna', retrato, fichas)
ok(reabrir.voltam.some((v) => v.id === 'lobo'), 'reabrir a caverna mantém o lobo')
ok(reabrir.tokens.some((t) => t.id === 'p-lobo'), 'e a peça dele')

// 8. Quem fica na mesa ao dispensar.
const ficam = quemFicaNaMesa([vendedor, bandido, npc('morto', { ficaNaMesa: 'X', hp: { current: 0, max: 5 } } as Partial<NPC>)])
ok(Object.keys(ficam).join() === 'vendedor' && ficam.vendedor === 'Gente / Fogo', 'só o vendedor vivo fica')

console.log('cenasDosEncontros: tudo certo')
