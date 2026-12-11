import { useState } from 'react'
import { Button } from '../ui'
import { useVoz } from './VozProvider'
import { MAXIMO_NA_SALA, type ParticipanteDeVoz } from '../../lib/voz'

/**
 * A call na tela de jogo: o botão de entrar e, dentro da sala, a lista de
 * quem está nela (quem fala acende), o mutar, o tratamento do microfone e o
 * volume de cada um. Fica no canto de baixo à esquerda — o da direita é da
 * mesa de som — e encolhe numa placa para não tapar o mapa.
 */
export function PainelDaCall() {
  const voz = useVoz()
  const [aberto, setAberto] = useState(true)
  const [ajustes, setAjustes] = useState(false)

  if (!voz.tableId) return null

  if (!voz.naSala) {
    const nomes = voz.participantes.map((p) => p.nome)
    return (
      <div className="fixed bottom-3 left-3 z-40 flex max-w-72 flex-col items-start gap-1.5" data-call>
        {voz.erro && <p className="rounded-sm border border-red-500/40 bg-red-950/80 p-2 text-xs leading-relaxed text-red-200">{voz.erro}</p>}
        <Button variant="secondary" onClick={voz.entrar} disabled={voz.entrando || voz.salaCheia} data-entrar-call>
          {voz.entrando ? 'ligando o microfone...' : '🎙 Entrar na call da mesa'}
        </Button>
        {nomes.length > 0 && (
          <span className="plaque truncate rounded-sm px-2 py-1 text-[11px] text-orange-200" title={nomes.join(', ')}>
            {voz.salaCheia ? `sala cheia (${MAXIMO_NA_SALA})` : `${nomes.length} na sala: ${nomes.join(', ')}`}
          </span>
        )}
      </div>
    )
  }

  if (!aberto) {
    const falam = voz.participantes.filter((p) => voz.falando.has(p.uid)).map((p) => p.nome)
    return (
      <button
        onClick={() => setAberto(true)}
        className="plaque fixed bottom-3 left-3 z-40 flex max-w-72 items-center gap-2 rounded-sm px-3 py-1.5 text-xs"
        data-placa-call
      >
        <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${falam.length ? 'voz-pulso bg-emerald-400' : 'bg-emerald-700'}`} />
        <span className="truncate text-orange-200">
          {voz.mudo ? '🔇 ' : '🎙 '}
          {falam.length ? falam.join(', ') : `call (${voz.participantes.length})`}
        </span>
      </button>
    )
  }

  return (
    <div className="plaque fixed bottom-3 left-3 z-40 flex max-h-[70vh] w-72 flex-col gap-2 overflow-y-auto rounded-lg p-3 text-xs" data-painel-call>
      <div className="flex items-center justify-between">
        <span className="font-display text-[11px] uppercase tracking-[0.14em] text-white">
          🎙 Call da mesa ({voz.participantes.length})
        </span>
        <button className="text-orange-400/60 hover:text-white" onClick={() => setAberto(false)} title="Encolher">
          encolher
        </button>
      </div>

      <div className="flex flex-col gap-1" data-lista-call>
        {voz.participantes.map((p) => (
          <Linha key={p.uid} p={p} ajustes={ajustes} />
        ))}
      </div>

      <div className="flex gap-1.5">
        <Button variant={voz.mudo ? 'primary' : 'secondary'} className="flex-1 py-1 text-[11px]" onClick={voz.alternarMudo} data-mutar-call>
          {voz.mudo ? '🔇 Desmutar' : '🎤 Mutar'}
        </Button>
        <Button variant="ghost" className="px-2 py-1 text-[11px]" onClick={() => setAjustes((a) => !a)} title="Microfone e volumes" data-ajustes-call>
          ⚙
        </Button>
        <Button variant="danger" className="px-2 py-1 text-[11px]" onClick={voz.sair} data-sair-call>
          Sair
        </Button>
      </div>

      {ajustes && <AjustesDoMicrofone />}
    </div>
  )
}

function Linha({ p, ajustes }: { p: ParticipanteDeVoz; ajustes: boolean }) {
  const voz = useVoz()
  const eu = p.uid === voz.eu
  const fala = voz.falando.has(p.uid)
  const estado = eu ? 'conectado' : voz.estadoDe(p.uid)
  return (
    <div className="flex flex-col gap-0.5" data-participante={p.nome} data-falando={fala ? 'sim' : 'nao'}>
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
            fala ? 'voz-pulso bg-emerald-400' : estado === 'falhou' ? 'bg-red-500' : estado === 'conectado' ? 'bg-emerald-800' : 'bg-zinc-600'
          }`}
        />
        <span className={`min-w-0 flex-1 truncate ${fala ? 'text-white' : 'text-orange-100'}`}>
          {p.nome}
          {eu && <span className="text-orange-400/50"> (você)</span>}
        </span>
        {!eu && estado === 'conectando' && <span className="text-[10px] text-orange-400/50">conectando…</span>}
        {!eu && estado === 'falhou' && (
          <span className="text-[10px] text-red-300" title="A rede de um dos dois não deixou a conexão direta. O app tenta de novo sozinho.">
            sem conexão
          </span>
        )}
        {p.mudo && <span title="mutado">🔇</span>}
      </div>
      {ajustes && !eu && (
        <label className="flex items-center gap-2 pl-4 text-[10px] text-orange-400/60">
          volume
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={voz.volumeDe(p.uid)}
            onChange={(e) => voz.mudarVolume(p.uid, Number(e.target.value))}
            className="flex-1"
          />
        </label>
      )}
    </div>
  )
}

/**
 * O tratamento do microfone: ligado por padrão, porque a maioria usa o
 * microfone do fone ou do notebook. Quem tem um microfone bom desliga — a
 * redução de ruído às vezes come um grito ou um sussurro.
 */
function AjustesDoMicrofone() {
  const voz = useVoz()
  const t = voz.tratamento
  const [aplicando, setAplicando] = useState(false)
  const mudar = async (patch: Partial<typeof t>) => {
    setAplicando(true)
    try {
      await voz.mudarTratamento({ ...t, ...patch })
    } finally {
      setAplicando(false)
    }
  }
  const caixa = (rotulo: string, valor: boolean, patch: Partial<typeof t>, dica: string) => (
    <label className="flex items-start gap-2 text-orange-200" title={dica}>
      <input type="checkbox" checked={valor} disabled={aplicando} onChange={() => void mudar(patch)} className="mt-0.5" />
      <span>{rotulo}</span>
    </label>
  )
  return (
    <div className="flex flex-col gap-1.5 border-t border-[color:var(--line)] pt-2" data-tratamento>
      <span className="font-display text-[10px] uppercase tracking-[0.14em] text-orange-400/70">Meu microfone</span>
      {caixa('Redução de ruído', t.reducaoDeRuido, { reducaoDeRuido: !t.reducaoDeRuido }, 'Tira chiado e barulho de fundo. Às vezes corta um grito ou um sussurro.')}
      {caixa('Cancelamento de eco', t.cancelamentoDeEco, { cancelamentoDeEco: !t.cancelamentoDeEco }, 'Evita que o som da caixa volte pelo microfone. Sem fone, deixe ligado.')}
      {caixa('Volume automático', t.ganhoAutomatico, { ganhoAutomatico: !t.ganhoAutomatico }, 'Iguala o volume da voz. Desligado, o grito sai grito e o sussurro sai sussurro.')}
      <p className="leading-relaxed text-orange-400/50">
        Ligados por padrão. Com microfone bom e fone, pode desligar para a voz sair crua. Sem fone, deixe o cancelamento de eco
        ligado. Vale só para você.
      </p>
    </div>
  )
}

/** Na ficha: só um lembrete de que a call segue ligada, com mutar e sair. */
export function IndicadorDaCall() {
  const voz = useVoz()
  if (!voz.naSala) return null
  const falam = voz.participantes.filter((p) => voz.falando.has(p.uid)).map((p) => p.nome)
  return (
    <div className="plaque fixed bottom-3 left-3 z-40 flex max-w-[90vw] items-center gap-2 rounded-sm px-3 py-1.5 text-xs" data-indicador-call>
      <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${falam.length ? 'voz-pulso bg-emerald-400' : 'bg-emerald-700'}`} />
      <span className="truncate text-orange-200">
        Na call da mesa ({voz.participantes.length}){falam.length ? ` · ${falam.join(', ')}` : ''}
      </span>
      <button className="text-orange-300 hover:text-white" onClick={voz.alternarMudo} data-mutar-call>
        {voz.mudo ? '🔇 desmutar' : '🎤 mutar'}
      </button>
      <button className="text-red-400 hover:text-red-200" onClick={voz.sair}>
        sair
      </button>
    </div>
  )
}
