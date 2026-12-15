import { useEffect, useRef, useState } from 'react'
import { listenLog } from '../lib/store'
import { disfarcarTexto, type QuemOlha } from '../lib/disfarceDoClone'
import type { LogEntry } from '../types'
import { DieFace } from './DieFace'

interface ShownRoll {
  id: string
  dice: number[]
  sides: number
  label: string
  summary: string
  actorName: string
}

/**
 * Mostra a animação de dados para todo mundo na mesa sempre que uma rolagem
 * nova chega pelo Firestore. Rolagens que já estavam no registro antes de
 * abrir a tela são ignoradas — ninguém quer ver o passado rolando de novo.
 *
 * "Já estava" é decidido pela primeira leitura do registro, e não pelo
 * relógio: antes, a rolagem feita num celular com o relógio uns segundos
 * atrasado era tida como velha por quem olhava, e simplesmente não aparecia.
 *
 * A caixa fica o tempo de ler: o resultado fica pelo menos 6 s depois que os
 * dados param, mais um pouco por frase longa; com o mouse (ou o dedo) em
 * cima, ela espera. "fechar" tira na hora.
 *
 * `quem` é quem olha: para quem não fez o clone (nem é o mestre), "Clone de
 * Fulano 2" aparece como "Fulano" (ver lib/disfarceDoClone).
 */
export function DiceOverlay({ tableId, quem = { mestre: false } }: { tableId: string; quem?: QuemOlha }) {
  const [current, setCurrent] = useState<ShownRoll | null>(null)
  const [rolling, setRolling] = useState(true)
  const [tick, setTick] = useState(0)
  const [parada, setParada] = useState(false)
  const seen = useRef<Set<string>>(new Set())
  const mountedAt = useRef(Date.now())
  const queue = useRef<ShownRoll[]>([])
  const primeiraLeitura = useRef(true)
  const mostrando = useRef<ShownRoll | null>(null)
  mostrando.current = current

  useEffect(() => {
    primeiraLeitura.current = true
    function handleEntries(entries: LogEntry[]) {
      const inicio = primeiraLeitura.current
      primeiraLeitura.current = false
      for (const e of [...entries].reverse()) {
        if (!e.dice || e.dice.length === 0) continue
        if (seen.current.has(e.id)) continue
        seen.current.add(e.id)
        // O que veio na primeira leitura já estava no registro — a não ser
        // que seja de agorinha (a pessoa abriu a tela no meio da rolagem).
        // A folga de 15 s cobre relógio de celular fora de hora.
        if (inicio && Math.abs(e.ts - mountedAt.current) > 15000) continue
        queue.current.push({
          id: e.id,
          dice: e.dice,
          sides: e.diceSides ?? 6,
          label: e.diceLabel || 'Rolagem',
          summary: e.summary,
          actorName: e.actorName,
        })
      }
      // Tira da fila fora do "updater" do React: ele pode rodar duas vezes, e
      // aí uma rolagem era jogada fora sem aparecer.
      if (!mostrando.current && queue.current.length > 0) setCurrent(queue.current.shift() ?? null)
    }

    // Só as rolagens: é o que a animação usa, e o que o jogador pode ler.
    return listenLog(tableId, handleEntries, 20, true)
  }, [tableId])

  // Enquanto "rola", troca as faces depressa para dar sensação de movimento.
  useEffect(() => {
    if (!rolling || !current) return
    const interval = setInterval(() => setTick((t) => t + 1), 80)
    return () => clearInterval(interval)
  }, [rolling, current])

  // Os dados rolam por 1,1 s; depois o resultado fica o tempo de ler.
  useEffect(() => {
    if (!current) return
    setRolling(true)
    const stopRolling = setTimeout(() => setRolling(false), 1100)
    return () => clearTimeout(stopRolling)
  }, [current])

  useEffect(() => {
    if (!current || rolling || parada) return
    const dismiss = setTimeout(() => setCurrent(queue.current.shift() ?? null), tempoDeLeitura(current.summary))
    return () => clearTimeout(dismiss)
  }, [current, rolling, parada])

  if (!current) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div
        className="plaque animate-roll-in pointer-events-auto flex max-w-md flex-col items-center gap-2 rounded-sm px-5 py-4 backdrop-blur"
        onPointerEnter={() => setParada(true)}
        onPointerLeave={() => setParada(false)}
        data-caixa-dados
      >
        <p className="font-display text-xs uppercase tracking-[0.18em] text-[color:var(--orange)]">
          {disfarcarTexto(current.actorName, quem)} · {current.label}
        </p>
        <div className="flex max-w-[22rem] flex-wrap justify-center gap-2">
          {current.dice.map((d, i) => (
            <DieFace
              key={i}
              sides={current.sides}
              // Enquanto rola, as faces trocam dentro do intervalo do próprio
              // dado — um d20 não pode piscar valores de d6.
              value={rolling ? 1 + ((tick * 3 + i * 5 + d) % current.sides) : d}
              rolling={rolling}
              delay={i * 90}
              size={current.dice.length > 5 ? 42 : 56}
            />
          ))}
        </div>
        {!rolling && <p className="text-center text-sm text-orange-100">{disfarcarTexto(current.summary, quem)}</p>}
        <button
          onClick={() => {
            setParada(false)
            setCurrent(queue.current.shift() ?? null)
          }}
          className="text-[10px] uppercase tracking-wide text-orange-400/60 transition hover:text-orange-200"
        >
          fechar
        </button>
      </div>
    </div>
  )
}

/**
 * Quanto tempo o resultado fica na tela depois que os dados param: 6 s, mais
 * meio segundo a cada 12 letras além das 60 primeiras, até 14 s.
 */
export function tempoDeLeitura(resumo: string): number {
  const extra = Math.max(0, (resumo?.length ?? 0) - 60) / 12
  return Math.min(14000, 6000 + Math.round(extra * 500))
}
