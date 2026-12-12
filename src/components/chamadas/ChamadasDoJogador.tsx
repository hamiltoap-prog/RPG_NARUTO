import { abrirCartaNoBingoBook } from '../bingo/BingoBook'
import { useEffect, useMemo, useState } from 'react'
import { Button, Select } from '../ui'
import {
  NOME_DA_FAIXA,
  NOME_DO_NIVEL,
  fichasNaTela,
  type Chamada,
  type ResultadoDaBusca,
  type ResultadoDoSaber,
} from '../../lib/chamadas'
import { escolherDestinos, listenCharacters, listenMinhasChamadas, listenScene, pedirParaRolar } from '../../lib/store'
import type { Character, SceneToken } from '../../types'
import { Icone } from '../Icone'

/**
 * O pedido do mestre na tela do jogador: "Rolar", e depois o resultado.
 *
 * Aparece por cima de tudo (ficha e tela de jogo), um cartão por vez. O
 * jogador fecha o resultado quando quiser — o "visto" fica só neste aparelho,
 * porque ele não pode mexer no resto da chamada.
 */
const CHAVE_VISTAS = (tableId: string) => `mesa-ninja:chamadas-vistas:${tableId}`

function lerVistas(tableId: string): string[] {
  try {
    const bruto = localStorage.getItem(CHAVE_VISTAS(tableId))
    return bruto ? (JSON.parse(bruto) as string[]) : []
  } catch {
    return []
  }
}

export function ChamadasDoJogador({ tableId, uid }: { tableId: string; uid: string | null | undefined }) {
  const [chamadas, setChamadas] = useState<Chamada[]>([])
  const [vistas, setVistas] = useState<string[]>(() => lerVistas(tableId))

  useEffect(() => {
    if (!uid) return
    return listenMinhasChamadas(tableId, uid, setChamadas)
  }, [tableId, uid])

  const visiveis = useMemo(
    () =>
      chamadas
        .filter((c) => c.status !== 'cancelada' && !vistas.includes(c.id))
        // A mais antiga primeiro: uma coisa de cada vez, na ordem que o mestre mandou.
        .sort((a, b) => a.criadaEm - b.criadaEm),
    [chamadas, vistas],
  )

  function marcarVista(id: string) {
    const novas = [...vistas, id].slice(-200)
    setVistas(novas)
    try {
      localStorage.setItem(CHAVE_VISTAS(tableId), JSON.stringify(novas))
    } catch {
      // Sem armazenamento: o cartão volta a aparecer ao recarregar; tudo bem.
    }
  }

  const atual = visiveis[0]
  if (!atual) return null

  return (
    <div
      data-chamada={atual.id}
      data-chamada-status={atual.status}
      style={{ bottom: 'calc(1rem + var(--barra-da-ficha, 0px))' }}
      className="plaque fixed right-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3 rounded-lg p-4 shadow-2xl"
    >
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-display text-xs uppercase tracking-[0.12em] text-[color:var(--orange)]">
          {atual.tipo === 'busca' ? NOME_DO_NIVEL[atual.nivel ?? 'simples'] : 'Sabe ou não sabe'}
        </p>
        {visiveis.length > 1 && <span className="text-[11px] text-orange-300/60">+{visiveis.length - 1} na fila</span>}
      </div>
      <p className="font-serif text-lg leading-snug text-orange-50">{atual.titulo}</p>
      <p className="text-xs text-orange-300/70">{atual.characterName}</p>

      {atual.status === 'aguardando' && (
        <>
          <p className="text-sm text-orange-200/80">
            {atual.tipo === 'busca'
              ? `O mestre pede uma busca${atual.pericia ? ` com ${atual.pericia}` : ''}.`
              : atual.modo === 'pericias' && atual.pericias?.length
                ? `Contam a seu favor: ${atual.pericias.join(', ')}.`
                : 'Na sorte: metade das vezes se sabe.'}
          </p>
          <Button variant="primary" data-rolar-chamada onClick={() => void pedirParaRolar(tableId, atual.id)}>
            <Icone nome="dado" /> Rolar
          </Button>
        </>
      )}

      {atual.status === 'rolando' && <p className="animate-pulse text-sm text-orange-200">Rolando… o dado cai na mesa do mestre.</p>}

      {/* Resultado só conta se veio inteiro do mestre: uma escrita recusada pelo
          banco aparece um instante aqui antes de ser desfeita. */}
      {atual.status !== 'aguardando' && atual.status !== 'rolando' && atual.resultado?.tipo === 'saber' && Array.isArray(atual.resultado.dados) && (
        <ResultadoSaber r={atual.resultado} fechar={() => marcarVista(atual.id)} />
      )}

      {atual.status !== 'aguardando' && atual.status !== 'rolando' && atual.resultado?.tipo === 'busca' && Array.isArray(atual.resultado.itens) && (
        <ResultadoBusca tableId={tableId} chamada={atual} r={atual.resultado} fechar={() => marcarVista(atual.id)} />
      )}
    </div>
  )
}

function ResultadoSaber({ r, fechar }: { r: ResultadoDoSaber; fechar: () => void }) {
  return (
    <>
      <p
        data-resultado-saber={r.sabe ? 'sim' : 'nao'}
        className={`text-center font-display text-4xl tracking-[0.2em] ${r.sabe ? 'text-emerald-300' : 'text-red-300'}`}
      >
        {r.sabe ? 'SIM' : 'NÃO'}
      </p>
      <p className="text-center text-xs text-orange-300/60">
        d20 {r.dados.length > 1 ? `(${r.dados.join(', ')}, ${r.jeito})` : `(${r.dados[0]})`}
        {r.jeito !== 'sorte' && ` ${r.modificador >= 0 ? '+' : '−'} ${Math.abs(r.modificador)} = ${r.total}`}
      </p>
      {r.bingo && (
        <div data-carta-ganha className="well flex flex-col items-center gap-2 rounded-md p-3 text-center text-sm text-orange-100">
          <span>
            Você conseguiu a carta de <b>{r.bingo.nome}</b>
            {r.bingo.completa ? ' — completa, com a leitura de combate' : ''} no seu Bingo Book.
          </span>
          <Button
            variant="primary"
            className="px-3 py-1 text-xs"
            onClick={() => {
              abrirCartaNoBingoBook(r.bingo!.alvo)
              fechar()
            }}
            data-abrir-carta-ganha
          >
            Abrir no Bingo Book
          </Button>
        </div>
      )}
      {r.texto && (
        <div data-texto-secreto className="well rounded-md p-3 text-sm italic text-orange-100">
          {r.texto}
          <p className="mt-1 text-[10px] not-italic uppercase tracking-wider text-orange-400/50">só você vê isto</p>
        </div>
      )}
      <Button variant="secondary" data-fechar-chamada onClick={fechar}>
        Ok
      </Button>
    </>
  )
}

function ResultadoBusca({
  tableId,
  chamada,
  r,
  fechar,
}: {
  tableId: string
  chamada: Chamada
  r: ResultadoDaBusca
  fechar: () => void
}) {
  const [fichas, setFichas] = useState<Character[]>([])
  const [pecas, setPecas] = useState<SceneToken[]>([])
  const [destinos, setDestinos] = useState<Record<string, string>>({})
  const [enviando, setEnviando] = useState(false)
  const escolhendo = chamada.status === 'resolvida' && r.itens.length > 0

  // Só precisa saber quem está na tela enquanto escolhe.
  useEffect(() => (escolhendo ? listenScene(tableId, (c) => setPecas(c?.tokens ?? [])) : undefined), [tableId, escolhendo])
  useEffect(() => (escolhendo ? listenCharacters(tableId, setFichas) : undefined), [tableId, escolhendo])

  const companheiros = useMemo(() => {
    const naTela = fichasNaTela(pecas)
    return fichas.filter((f) => f.id !== chamada.characterId && naTela.has(f.id) && !f.isNPC)
  }, [fichas, pecas, chamada.characterId])

  async function confirmar() {
    setEnviando(true)
    try {
      await escolherDestinos(tableId, chamada.id, destinos)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <p className="text-sm">
        <span className="text-orange-300/70">
          d20({r.dados[0]}) {r.modificador >= 0 ? '+' : '−'} {Math.abs(r.modificador)} = {r.total} ·{' '}
        </span>
        <span data-faixa-busca={r.faixa} className="font-semibold text-orange-100">
          {NOME_DA_FAIXA[r.faixa]}
        </span>
      </p>

      {r.itens.length === 0 && r.ryo === 0 && <p className="text-sm text-orange-200/70">Nada de útil por aqui.</p>}
      {r.ryo > 0 && (
        <p data-ryo-achado={r.ryo} className="text-sm text-amber-200">
          <Icone nome="moeda" /> {r.ryo} ryo — já na sua ficha.
        </p>
      )}

      {r.informacao && (
        <div data-informacao className="well rounded-md p-3 text-sm italic text-orange-100">
          {r.informacao}
          <p className="mt-1 text-[10px] not-italic uppercase tracking-wider text-orange-400/50">só você vê isto</p>
        </div>
      )}

      {r.itens.length > 0 && (
        <ul className="flex flex-col gap-2">
          {r.itens.map((item) => (
            <li key={item.id} data-item-achado={item.nome} className="well flex flex-col gap-1.5 rounded-md p-2 text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className={item.especial ? 'font-semibold text-amber-200' : 'text-orange-100'}>
                  {item.especial && <Icone nome="estrela" className="mr-1" />}
                  {item.nome}
                  {item.quantidade > 1 && ` ×${item.quantidade}`}
                </span>
              </div>
              {item.nota && <span className="text-[11px] text-orange-300/60">{item.nota}</span>}
              {escolhendo && (
                <Select
                  data-destino-item={item.nome}
                  value={destinos[item.id] ?? ''}
                  onChange={(e) => setDestinos((d) => ({ ...d, [item.id]: e.target.value }))}
                  className="text-xs"
                >
                  <option value="">Fica comigo</option>
                  {companheiros.map((f) => (
                    <option key={f.id} value={f.id}>
                      Entregar para {f.name}
                    </option>
                  ))}
                </Select>
              )}
            </li>
          ))}
        </ul>
      )}

      {escolhendo && companheiros.length === 0 && (
        <p className="text-[11px] text-orange-300/50">Para passar um item, o companheiro precisa estar à vista no mapa.</p>
      )}

      {escolhendo ? (
        <Button variant="primary" data-confirmar-itens disabled={enviando} onClick={() => void confirmar()}>
          Guardar
        </Button>
      ) : chamada.status === 'distribuindo' ? (
        <p className="animate-pulse text-sm text-orange-200">Guardando nas fichas…</p>
      ) : (
        <>
          {chamada.entregues && chamada.entregues.length > 0 && (
            <ul data-entregues className="text-xs text-orange-200/80">
              {chamada.entregues.map((e, i) => (
                <li key={i}>
                  {e.nome} → {e.para}
                </li>
              ))}
            </ul>
          )}
          <Button variant="secondary" data-fechar-chamada onClick={fechar}>
            Ok
          </Button>
        </>
      )}
    </>
  )
}
