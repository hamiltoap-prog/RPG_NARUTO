import { useMemo, useState } from 'react'
import { Badge, Button, Input, Select } from './ui'
import { CLANS } from '../data/clans'
import { ehDaCasa } from '../lib/jutsuCatalog'
import {
  ELEMENTOS_DO_FILTRO,
  ORDEM_DOS_TIPOS,
  RANKS_DO_FILTRO,
  SEM_ELEMENTO,
  TIPO_CLA,
  contarPor,
  elementoDoJutsu,
  filtrarJutsus,
  ordenarJutsus,
  rankDoJutsu,
  tipoDoJutsu,
} from '../lib/filtroDeJutsu'
import type { JutsuCatalogEntry } from '../types'

/** Quantos aparecem de uma vez: o resto pede um filtro a mais. */
const NA_TELA = 80

/**
 * Escolher jutsu na ficha: criação do personagem, ficha do jogador e ficha
 * aberta pelo mestre.
 *
 * Antes era um menu suspenso com a lista inteira, sem filtro. Agora o botão
 * abre um painel com busca (nome ou efeito) e filtros por tipo (Ninjutsu,
 * Genjutsu, Taijutsu, Bukijutsu, Clã), elemento, rank e — no tipo Clã — o
 * clã. Cada jutsu mostra rank, tipo, custo e o começo do efeito; tocar abre a
 * descrição inteira e o "Adicionar".
 *
 * Quem decide o que pode ser escolhido continua sendo quem chama (`lista`):
 * para o jogador, só os elegíveis; para o mestre, o catálogo inteiro.
 */
export function SeletorDeJutsu({
  lista,
  jaTem,
  onEscolher,
  bloqueado,
  claDaFicha,
  rotulo = 'Escolher jutsu',
}: {
  lista: readonly JutsuCatalogEntry[]
  /** Nomes que já estão na ficha (não aparecem). */
  jaTem: readonly string[]
  onEscolher: (j: JutsuCatalogEntry) => void
  /** Motivo para não poder escolher agora (limite de jutsus do nível). */
  bloqueado?: string
  /** Clã da ficha: vem primeiro no filtro de clã. */
  claDaFicha?: string
  rotulo?: string
}) {
  const [aberto, setAberto] = useState(false)
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState('')
  const [elemento, setElemento] = useState('')
  const [rank, setRank] = useState('')
  const [cla, setCla] = useState('')
  const [soDaCasa, setSoDaCasa] = useState(false)
  const [detalhe, setDetalhe] = useState('')

  const disponiveis = useMemo(() => lista.filter((j) => !jaTem.includes(j.name)), [lista, jaTem])
  const porTipo = contarPor(disponiveis, tipoDoJutsu)
  const tipos = [
    ...ORDEM_DOS_TIPOS.filter((t) => porTipo.has(t)),
    ...[...porTipo.keys()].filter((t) => !ORDEM_DOS_TIPOS.includes(t)).sort((a, b) => a.localeCompare(b, 'pt')),
  ]
  // Elemento só faz sentido para Ninjutsu (ou "todos os tipos").
  const baseDoElemento = tipo ? disponiveis.filter((j) => tipoDoJutsu(j) === tipo) : disponiveis
  const porElemento = contarPor(baseDoElemento, elementoDoJutsu)
  const mostraElemento = (!tipo || tipo === 'Ninjutsu') && porElemento.size > 0
  const porRank = contarPor(disponiveis, rankDoJutsu)
  const clas = [...contarPor(disponiveis.filter((j) => tipoDoJutsu(j) === TIPO_CLA), (j) => j.clanId)].sort(
    ([a], [b]) => Number(b === claDaFicha) - Number(a === claDaFicha) || nomeDoCla(a).localeCompare(nomeDoCla(b), 'pt'),
  )
  const temDaCasa = disponiveis.some((j) => ehDaCasa(j.name))

  const achados = ordenarJutsus(
    filtrarJutsus(disponiveis, { busca, tipo, elemento: mostraElemento ? elemento : '', rank, cla, soDaCasa }, ehDaCasa),
    busca,
    ehDaCasa,
  )
  const mostrados = achados.slice(0, NA_TELA)
  const filtrando = Boolean(busca || tipo || elemento || rank || cla || soDaCasa)

  function limpar() {
    setBusca('')
    setTipo('')
    setElemento('')
    setRank('')
    setCla('')
    setSoDaCasa(false)
  }

  if (!aberto) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setAberto(true)} disabled={Boolean(bloqueado)} data-abrir-seletor-jutsu>
          + {rotulo}
        </Button>
        <span className="text-xs text-orange-400/60">
          {bloqueado ?? `${disponiveis.length} jutsu${disponiveis.length === 1 ? '' : 's'} para escolher, com busca e filtros`}
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-orange-900/40 bg-black/20 p-2.5" data-seletor-jutsu>
      <div className="flex items-center gap-2">
        <Input
          autoFocus
          placeholder="Procurar por nome ou efeito (ex.: dragão, cura, paralisa)"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="min-w-0 flex-1 text-sm"
          data-busca-jutsu
        />
        <Button variant="ghost" onClick={() => setAberto(false)}>
          Fechar
        </Button>
      </div>

      <Linha titulo="Tipo">
        <Chip ativo={!tipo} onClick={() => setTipo('')}>
          Todos
        </Chip>
        {tipos.map((t) => (
          <Chip
            key={t}
            ativo={tipo === t}
            onClick={() => {
              setTipo(tipo === t ? '' : t)
              setCla('')
            }}
            dado={`tipo:${t}`}
          >
            {t === TIPO_CLA ? 'Clã (Hijutsu)' : t} <Conta n={porTipo.get(t)} />
          </Chip>
        ))}
        {temDaCasa && (
          <Chip ativo={soDaCasa} onClick={() => setSoDaCasa(!soDaCasa)} dado="da-casa">
            ★ da casa
          </Chip>
        )}
      </Linha>

      {mostraElemento && (
        <Linha titulo="Elemento">
          <Chip ativo={!elemento} onClick={() => setElemento('')}>
            Todos
          </Chip>
          {ELEMENTOS_DO_FILTRO.filter((e) => porElemento.has(e)).map((e) => (
            <Chip key={e} ativo={elemento === e} onClick={() => setElemento(elemento === e ? '' : e)} dado={`elemento:${e}`}>
              {e} <Conta n={porElemento.get(e)} />
            </Chip>
          ))}
          <Chip ativo={elemento === SEM_ELEMENTO} onClick={() => setElemento(elemento === SEM_ELEMENTO ? '' : SEM_ELEMENTO)} dado="elemento:nenhum">
            Sem elemento
          </Chip>
        </Linha>
      )}

      {tipo === TIPO_CLA && clas.length > 1 && (
        <Linha titulo="Clã">
          <Select value={cla} onChange={(e) => setCla(e.target.value)} className="w-56 text-xs" data-filtro-cla>
            <option value="">todos os clãs</option>
            {clas.map(([id, n]) => (
              <option key={id} value={id}>
                {nomeDoCla(id)}
                {id === claDaFicha ? ' (o seu)' : ''} — {n}
              </option>
            ))}
          </Select>
        </Linha>
      )}

      <Linha titulo="Rank">
        <Chip ativo={!rank} onClick={() => setRank('')}>
          Todos
        </Chip>
        {RANKS_DO_FILTRO.filter((r) => porRank.has(r)).map((r) => (
          <Chip key={r} ativo={rank === r} onClick={() => setRank(rank === r ? '' : r)} dado={`rank:${r}`}>
            {r} <Conta n={porRank.get(r)} />
          </Chip>
        ))}
      </Linha>

      <div className="flex items-center justify-between text-xs text-orange-400/70">
        <span data-achados-jutsu={achados.length}>
          {achados.length === 0 ? 'Nenhum jutsu com esses filtros.' : `${achados.length} jutsu${achados.length === 1 ? '' : 's'}`}
          {achados.length > mostrados.length && ` — mostrando ${mostrados.length}; refine a busca`}
        </span>
        {filtrando && (
          <button className="text-[color:var(--orange)] hover:underline" onClick={limpar}>
            limpar filtros
          </button>
        )}
      </div>

      <div className="flex max-h-[26rem] flex-col gap-1 overflow-y-auto pr-1">
        {mostrados.map((j) => {
          const abertoAqui = detalhe === j.name
          const el = elementoDoJutsu(j)
          return (
            <div key={j.name} className="rounded-md border border-orange-900/30 bg-black/25" data-opcao-jutsu={j.name}>
              <button className="flex w-full flex-col gap-0.5 p-2 text-left" onClick={() => setDetalhe(abertoAqui ? '' : j.name)}>
                <span className="flex flex-wrap items-center gap-1.5">
                  <b className="text-sm text-orange-100">
                    {ehDaCasa(j.name) ? '★ ' : ''}
                    {j.name}
                  </b>
                  <Badge>Rank {rankDoJutsu(j)}</Badge>
                  <span className="text-[11px] text-orange-400/70">
                    {tipoDoJutsu(j) === TIPO_CLA ? `Clã ${nomeDoCla(j.clanId)}` : tipoDoJutsu(j)}
                    {el ? ` · ${el}` : ''}
                    {j.cost ? ` · ${j.cost}` : ''}
                  </span>
                </span>
                {!abertoAqui && <span className="line-clamp-2 text-xs text-orange-300/60">{j.description}</span>}
              </button>
              {abertoAqui && (
                <div className="flex flex-col gap-1.5 border-t border-orange-900/30 p-2 text-xs text-orange-200/80">
                  <p className="text-orange-400/70">
                    {j.classification} · tempo {j.castingTime} · alcance {j.range} · duração {j.duration}
                    {j.components ? ` · ${j.components}` : ''}
                  </p>
                  <p className="whitespace-pre-line">{j.description}</p>
                  <Button
                    variant="good"
                    className="self-start"
                    disabled={Boolean(bloqueado)}
                    onClick={() => {
                      onEscolher(j)
                      setDetalhe('')
                    }}
                    data-adicionar-jutsu={j.name}
                  >
                    Adicionar {j.name}
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {bloqueado && <p className="text-xs text-amber-300">{bloqueado}</p>}
    </div>
  )
}

function nomeDoCla(id: string | undefined): string {
  if (!id) return '—'
  return CLANS.find((c) => c.id === id)?.name ?? id.charAt(0).toUpperCase() + id.slice(1)
}

function Linha({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-16 shrink-0 text-[11px] uppercase tracking-[0.1em] text-orange-400/60">{titulo}</span>
      {children}
    </div>
  )
}

function Chip({ ativo, onClick, children, dado }: { ativo: boolean; onClick: () => void; children: React.ReactNode; dado?: string }) {
  return (
    <button
      onClick={onClick}
      data-filtro-jutsu={dado}
      data-ativo={ativo || undefined}
      className={`rounded-sm border px-2 py-1 font-display text-[11px] uppercase tracking-[0.06em] transition ${
        ativo
          ? 'border-[color:var(--orange)] bg-[color:var(--orange)] text-[color:var(--orange-ink)]'
          : 'border-[color:var(--line)] text-orange-300/70 hover:border-[color:var(--line-strong)] hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

function Conta({ n }: { n?: number }) {
  return n ? <span className="opacity-60">{n}</span> : null
}
