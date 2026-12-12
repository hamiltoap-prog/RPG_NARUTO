import { useEffect, useRef } from 'react'
import {
  NOME_DA_FAIXA,
  NOME_DO_NIVEL,
  descreverAchados,
  destinoValido,
  fichasNaTela,
  patchDaEntrega,
  resolverBusca,
  resolverSaber,
  type Chamada,
  type ItemAchado,
  type ResultadoDaBusca,
  type ResultadoDoSaber,
} from '../../lib/chamadas'
import {
  addLogEntry,
  assumirEntrega,
  entregarCarta,
  listenChamadas,
  listenCharacters,
  listenScene,
  resolverChamada,
  updateCharacterDirect,
} from '../../lib/store'
import type { Character, SceneToken } from '../../types'
import { ehEstrategista } from '../../lib/bingo'

/**
 * Roda só no aparelho do mestre, sem tela: quando um jogador aperta "Rolar",
 * é aqui que o dado cai (como no jutsu, o jogador pede e o mestre rola), e
 * quando ele escolhe com quem fica cada item achado, é aqui que as fichas
 * mudam — jogador não escreve na ficha dos outros.
 *
 * Pode estar montado em duas abas do mestre ao mesmo tempo (ficha e tela de
 * jogo): as transações em store garantem que só uma rola e só uma entrega.
 */
export function ResolvedorDeChamadas({ tableId, nomeDoMestre }: { tableId: string; nomeDoMestre: string }) {
  const fichas = useRef<Character[]>([])
  const pecas = useRef<SceneToken[]>([])
  const emAndamento = useRef(new Set<string>())
  const fila = useRef<Chamada[]>([])
  const pronto = useRef({ fichas: false })

  useEffect(
    () =>
      listenCharacters(tableId, (lista) => {
        fichas.current = lista
        pronto.current.fichas = true
        void cuidar()
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tableId],
  )
  useEffect(() => listenScene(tableId, (cena) => (pecas.current = cena?.tokens ?? [])), [tableId])
  useEffect(
    () =>
      listenChamadas(tableId, (lista) => {
        fila.current = lista.filter((c) => c.status === 'rolando' || c.status === 'distribuindo')
        void cuidar()
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tableId],
  )

  async function cuidar() {
    if (!pronto.current.fichas) return
    for (const c of fila.current) {
      const marca = `${c.id}:${c.status}`
      if (emAndamento.current.has(marca)) continue
      emAndamento.current.add(marca)
      try {
        if (c.status === 'rolando') await rolar(c)
        else await entregar(c)
      } catch (e) {
        console.error('[chamadas] não deu para resolver', c.id, e)
        emAndamento.current.delete(marca)
      }
    }
  }

  async function rolar(c: Chamada) {
    const ficha = fichas.current.find((f) => f.id === c.characterId)
    const quem = {
      modifiers: ficha?.modifiers ?? { strength: 0, dexterity: 0, constitution: 0, intelligence: 0, wisdom: 0, charisma: 0 },
      proficiencyBonus: ficha?.proficiencyBonus ?? 0,
      proficiencies: ficha?.proficiencies ?? [],
      estrategista: ehEstrategista(ficha),
    }
    const feito = await resolverChamada(
      tableId,
      c.id,
      (chamada, segredos) =>
        chamada.tipo === 'busca' ? resolverBusca(chamada, segredos, quem) : resolverSaber(chamada, segredos, quem),
      (r) => (r.tipo === 'busca' && r.itens.length === 0 ? 'concluida' : 'resolvida'),
    )
    if (!feito) return
    const { resultado } = feito

    if (resultado.tipo === 'saber') {
      // Soube e valia carta: a foto do alvo vai para o Bingo Book de quem rolou.
      if (resultado.bingo) {
        await entregarCarta(tableId, {
          alvo: resultado.bingo.alvo,
          characterId: c.characterId,
          ownerUid: c.ownerUid,
          completa: resultado.bingo.completa,
          origem: 'saber',
        }).catch((e) => console.error('[bingo] não deu para entregar a carta', e))
      }
      await anunciarSaber(c, resultado)
      return
    }
    // O dinheiro achado vai direto para quem achou.
    if (ficha && resultado.ryo > 0) {
      await updateCharacterDirect(tableId, ficha.id, patchDaEntrega(ficha, [], resultado.ryo))
    }
    await anunciarBusca(c, resultado)
  }

  async function anunciarSaber(c: Chamada, r: ResultadoDoSaber) {
    const jeito =
      r.jeito === 'sorte' ? 'na sorte' : r.jeito === 'vantagem' ? 'com vantagem' : r.jeito === 'desvantagem' ? 'com desvantagem' : ''
    const conta = r.jeito === 'sorte' ? `d20(${r.valeu})` : `d20(${r.dados.join(', ')}) ${r.modificador >= 0 ? '+' : '−'} ${Math.abs(r.modificador)} = ${r.total}`
    await addLogEntry(tableId, {
      actorName: c.characterName,
      actorType: 'player',
      characterId: c.characterId,
      kind: 'roll',
      summary: `Sabe ou não sabe ${jeito}: ${conta} — ${r.sabe ? 'SIM' : 'NÃO'}${r.bingo ? ' · ganhou uma carta do Bingo Book' : ''}`,
      dice: r.dados,
      diceSides: 20,
      diceLabel: `Sabe ou não sabe: ${r.sabe ? 'SIM' : 'NÃO'}`,
    })
  }

  async function anunciarBusca(c: Chamada, r: ResultadoDaBusca) {
    const nivel = NOME_DO_NIVEL[c.nivel ?? 'simples']
    const achou =
      r.itens.length === 0 && r.ryo === 0
        ? 'não achou nada'
        : `achou ${r.itens.length === 0 ? '' : `${r.itens.length} ${r.itens.length === 1 ? 'coisa' : 'coisas'}`}${
            r.itens.length > 0 && r.ryo > 0 ? ' e ' : ''
          }${r.ryo > 0 ? `${r.ryo} ryo` : ''}`
    await addLogEntry(tableId, {
      actorName: c.characterName,
      actorType: 'player',
      characterId: c.characterId,
      kind: 'roll',
      summary: `${nivel}${c.pericia ? ` (${c.pericia})` : ''}: d20(${r.dados[0]}) ${r.modificador >= 0 ? '+' : '−'} ${Math.abs(r.modificador)} = ${r.total} — ${NOME_DA_FAIXA[r.faixa]}, ${achou}`,
      dice: r.dados,
      diceSides: 20,
      diceLabel: `${nivel}: ${NOME_DA_FAIXA[r.faixa]}`,
    })
  }

  async function entregar(c: Chamada) {
    const r = c.resultado
    if (!r || r.tipo !== 'busca') return
    const naTela = fichasNaTela(pecas.current)
    const porFicha = new Map<string, ItemAchado[]>()
    for (const item of r.itens) {
      const para = destinoValido(c.destinos?.[item.id], c.characterId, naTela)
      porFicha.set(para, [...(porFicha.get(para) ?? []), item])
    }
    const nomeDe = (id: string) => fichas.current.find((f) => f.id === id)?.name ?? 'alguém'
    const entregues = [...porFicha.entries()].flatMap(([para, itens]) =>
      itens.map((i) => ({ nome: i.quantidade > 1 ? `${i.nome} ×${i.quantidade}` : i.nome, para: nomeDe(para) })),
    )
    if (!(await assumirEntrega(tableId, c.id, entregues))) return

    const repasses: string[] = []
    for (const [para, itens] of porFicha) {
      const ficha = fichas.current.find((f) => f.id === para)
      if (!ficha) continue
      await updateCharacterDirect(tableId, ficha.id, patchDaEntrega(ficha, itens))
      if (para !== c.characterId) repasses.push(`${descreverAchados(itens, 0)} para ${ficha.name}`)
    }
    await addLogEntry(tableId, {
      actorName: nomeDoMestre,
      actorType: 'system',
      characterId: c.characterId,
      kind: 'system',
      summary:
        repasses.length > 0
          ? `${c.characterName} repartiu o que achou: ${repasses.join('; ')}`
          : `${c.characterName} guardou o que achou`,
    })
  }

  return null
}
