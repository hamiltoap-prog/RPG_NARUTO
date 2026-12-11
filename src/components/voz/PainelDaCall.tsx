import { useState } from 'react'
import { Button } from '../ui'
import { useVoz } from './VozProvider'
import { PainelDeEfeitos } from './PainelDeEfeitos'
import { AMBIENTES, temEfeito } from '../../lib/efeitosDeVoz'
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
  const [efeitos, setEfeitos] = useState(false)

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
          {voz.mudo || voz.silenciadoPeloMestre ? '🔇 ' : '🎙 '}
          {falam.length ? falam.join(', ') : `call (${voz.participantes.length})`}
        </span>
        {voz.privadoCom && <span className="text-amber-300">🔒</span>}
        {voz.ehMestre && temEfeito(voz.efeitos) && <span title="efeito de voz ligado">🎭</span>}
        {voz.ehMestre && voz.pedidos.length > 0 && <span className="rounded-sm bg-amber-500 px-1 text-[10px] font-bold text-black">🙋 {voz.pedidos.length}</span>}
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

      <ConversaEPedidos />
      {voz.ambiente && (
        <span className="text-[11px] text-sky-300" data-ambiente-ativo title="O mestre escolheu um ambiente para a cena: a voz de todos soa assim.">
          🏔 Ambiente: {AMBIENTES.find((x) => x.id === voz.ambiente?.id)?.nome ?? voz.ambiente.id}
        </span>
      )}

      <div className="flex flex-col gap-1" data-lista-call>
        {voz.participantes.map((p) => (
          <Linha key={p.uid} p={p} ajustes={ajustes} />
        ))}
      </div>

      <div className="flex gap-1.5">
        <Button
          variant={voz.mudo || voz.silenciadoPeloMestre ? 'primary' : 'secondary'}
          className="flex-1 py-1 text-[11px]"
          onClick={voz.alternarMudo}
          disabled={voz.silenciadoPeloMestre}
          title={voz.silenciadoPeloMestre ? 'O mestre silenciou você; só ele libera.' : undefined}
          data-mutar-call
        >
          {voz.silenciadoPeloMestre ? '🔇 Silenciado pelo mestre' : voz.mudo ? '🔇 Desmutar' : '🎤 Mutar'}
        </Button>
        {voz.ehMestre && (
          <Button
            variant={temEfeito(voz.efeitos) ? 'primary' : 'ghost'}
            className="px-2 py-1 text-[11px]"
            onClick={() => setEfeitos((a) => !a)}
            title={temEfeito(voz.efeitos) ? 'Efeitos de voz ligados' : 'Efeitos de voz'}
            data-abrir-efeitos
          >
            🎭
          </Button>
        )}
        <Button variant="ghost" className="px-2 py-1 text-[11px]" onClick={() => setAjustes((a) => !a)} title="Microfone e volumes" data-ajustes-call>
          ⚙
        </Button>
        <Button variant="danger" className="px-2 py-1 text-[11px]" onClick={voz.sair} data-sair-call>
          Sair
        </Button>
      </div>

      {voz.ehMestre && efeitos && <PainelDeEfeitos />}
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
        {(p.mudo || voz.silenciados.includes(p.uid)) && (
          <span title={voz.silenciados.includes(p.uid) ? 'silenciado pelo mestre' : 'mutado'}>🔇</span>
        )}
        {voz.ehMestre && !eu && (
          <span className="flex shrink-0 items-center gap-1">
            <button
              className={`rounded-sm px-1 text-[10px] ${voz.silenciados.includes(p.uid) ? 'bg-red-900/60 text-red-200' : 'text-orange-400/70 hover:text-white'}`}
              title={voz.silenciados.includes(p.uid) ? 'Liberar a voz' : 'Silenciar (só você libera)'}
              onClick={() => voz.silenciar(p.uid, !voz.silenciados.includes(p.uid))}
              data-silenciar={p.nome}
            >
              {voz.silenciados.includes(p.uid) ? 'liberar' : 'mutar'}
            </button>
            <button
              className={`rounded-sm px-1 text-[10px] ${voz.privadoCom === p.uid ? 'bg-amber-600/60 text-white' : 'text-orange-400/70 hover:text-white'}`}
              title={voz.privadoCom === p.uid ? 'Voltar a falar com a mesa' : 'Conversa a sós: só vocês dois se ouvem. Ninguém mais fica sabendo.'}
              onClick={() => (voz.privadoCom === p.uid ? voz.fecharConversa() : voz.abrirConversa(p.uid))}
              data-a-sos={p.nome}
            >
              {voz.privadoCom === p.uid ? '🔒 mesa' : 'a sós'}
            </button>
          </span>
        )}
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
 * Conversa a sós e pedidos. Tudo aqui aparece SÓ para o mestre e para o
 * jogador envolvido: o resto da mesa não vê nenhum sinal.
 */
function ConversaEPedidos() {
  const voz = useVoz()
  const nomeDe = (uid: string) => voz.participantes.find((p) => p.uid === uid)?.nome ?? 'alguém'
  return (
    <>
      {voz.privadoCom && (
        <div className="flex flex-col gap-1 rounded-sm border border-amber-500/40 bg-amber-950/40 p-2 text-amber-100" data-conversa-a-sos>
          <span>
            🔒 {voz.ehMestre ? `A sós com ${nomeDe(voz.privadoCom)}` : 'Conversa a sós com o mestre'} — só vocês dois se ouvem. A mesa não
            vê nada.
          </span>
          {voz.ehMestre && (
            <button className="self-start text-[11px] text-amber-300 hover:text-white" onClick={voz.fecharConversa}>
              voltar a falar com a mesa
            </button>
          )}
        </div>
      )}
      {voz.ehMestre &&
        voz.pedidos.map((p) => (
          <div key={p.uid} className="flex flex-wrap items-center gap-1.5 rounded-sm border border-amber-500/40 bg-black/60 p-2 text-amber-100" data-pedido={p.nome}>
            <span className="flex-1">🙋 {p.nome} pede conversa a sós</span>
            <button className="text-[11px] text-emerald-300 hover:text-white" onClick={() => voz.abrirConversa(p.uid)} data-aceitar>
              aceitar
            </button>
            <button className="text-[11px] text-red-300 hover:text-white" onClick={() => voz.recusarPedido(p.uid)}>
              recusar
            </button>
          </div>
        ))}
    </>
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
      <select
        value={voz.microfone}
        disabled={aplicando}
        onChange={async (e) => {
          setAplicando(true)
          try {
            await voz.mudarMicrofone(e.target.value)
          } finally {
            setAplicando(false)
          }
        }}
        className="rounded-sm border border-[color:var(--line)] bg-[color:var(--surface-well)] px-2 py-1 text-xs text-white"
        data-escolher-microfone
      >
        <option value="">Padrão do sistema</option>
        {voz.microfones.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nome}
          </option>
        ))}
      </select>
      {caixa('Redução de ruído', t.reducaoDeRuido, { reducaoDeRuido: !t.reducaoDeRuido }, 'Tira chiado e barulho de fundo. Às vezes corta um grito ou um sussurro.')}
      {caixa('Cancelamento de eco', t.cancelamentoDeEco, { cancelamentoDeEco: !t.cancelamentoDeEco }, 'Evita que o som da caixa volte pelo microfone. Sem fone, deixe ligado.')}
      {caixa('Volume automático', t.ganhoAutomatico, { ganhoAutomatico: !t.ganhoAutomatico }, 'Iguala o volume da voz. Desligado, o grito sai grito e o sussurro sai sussurro.')}
      {!voz.ehMestre && !voz.privadoCom && (
        <div className="flex flex-col gap-1 border-t border-[color:var(--line)] pt-2" data-pedir-conversa>
          {voz.meuPedido ? (
            <span className="text-amber-200">
              🙋 Pedido de conversa a sós enviado ao mestre.{' '}
              <button className="text-orange-300 underline hover:text-white" onClick={voz.cancelarPedido}>
                cancelar
              </button>
            </span>
          ) : (
            <button className="self-start text-orange-300 hover:text-white" onClick={voz.pedirConversa} data-pedir>
              🙋 Pedir conversa a sós com o mestre
            </button>
          )}
          <span className="text-[10px] text-orange-400/50">Só o mestre vê o pedido.</span>
        </div>
      )}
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
      {voz.privadoCom && <span className="text-amber-300" title="Conversa a sós">🔒</span>}
      {voz.ehMestre && voz.pedidos.length > 0 && (
        <span className="rounded-sm bg-amber-500 px-1 text-[10px] font-bold text-black" title="Pedidos de conversa a sós — veja na tela de jogo">
          🙋 {voz.pedidos.length}
        </span>
      )}
      <button className="text-orange-300 hover:text-white disabled:opacity-50" onClick={voz.alternarMudo} disabled={voz.silenciadoPeloMestre} data-mutar-call>
        {voz.silenciadoPeloMestre ? '🔇 silenciado' : voz.mudo ? '🔇 desmutar' : '🎤 mutar'}
      </button>
      <button className="text-red-400 hover:text-red-200" onClick={voz.sair}>
        sair
      </button>
    </div>
  )
}
