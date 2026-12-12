import { useState } from 'react'
import { Button, Input, Select, TabChip } from './ui'
import { Icone } from './Icone'
import { PAISES } from '../data/mundo'
import { TITULO_DO_RANK } from '../lib/criaturaRapida'
import {
  REGIOES,
  REGIOES_DO_PAIS,
  bandoNoRank,
  chaveDoBicho,
  faunaPossivel,
  mudarRank,
  nomeDoBicho,
  rankDoGrupo,
  resumoDoBando,
  sortearEncontro,
  FAUNA_DAS_REGIOES,
} from '../lib/encontros'
import type { EncontroSorteado, IndividuoDoEncontro, RegiaoId } from '../lib/encontros'
import {
  CHANCE_DE_GENTE,
  culturaDoPais,
  ficaPertoDaVila,
  gruposPossiveis,
  nomeDoGrupo,
  nomeDoTipo,
  resumoDoGrupo,
  sortearEncontroDeGente,
  cabeNoHumor,
  NOME_DO_HUMOR,
  tipoDeGente,
} from '../lib/genteComum'
import type { EncontroDeGente, ParticipanteDoEncontro } from '../lib/genteComum'
import { NOME_DA_POSTURA } from '../data/genteComum'
import type { PreferenciasDeEncontro } from '../types'

export const PREFERENCIAS_PADRAO: PreferenciasDeEncontro = { regiao: 'floresta', chance: 50, ajuste: 0 }

const COR_DA_POSTURA = { amigavel: 'text-emerald-300', neutro: 'text-amber-200', hostil: 'text-red-300' } as const
const QUEM = [
  { id: 'bichos', nome: 'Bichos' },
  { id: 'gente', nome: 'Gente' },
  { id: 'ambos', nome: 'Os dois' },
] as const

/**
 * Sorteio de encontros, na tela de jogo do mestre.
 *
 * O mestre marca onde o grupo está (país e região — fica lembrado na cena),
 * a chance de aparecer alguma coisa e o perigo, e sorteia. O resultado é UM
 * bicho da fauna do lugar, com o bando e o rank de cada um — que o mestre
 * ainda pode mexer antes de pôr no mapa. Os bichos entram ocultos, perto do
 * grupo, com ficha temporária na pasta "Encontros".
 */
export function PainelDeEncontro({
  prefs,
  onPrefs,
  niveis,
  emAndamento,
  onPorNoMapa,
  onPorGenteNoMapa,
}: {
  prefs: PreferenciasDeEncontro
  onPrefs: (p: PreferenciasDeEncontro) => void
  /** Nível de cada personagem do grupo. */
  niveis: number[]
  /** Quantos bichos de encontro estão vivos na mesa. */
  emAndamento: number
  onPorNoMapa: (e: EncontroSorteado) => Promise<void>
  /** Gente sorteada vai para o mapa; perto de vila, quem mora ali fica na mesa depois. */
  onPorGenteNoMapa: (e: EncontroDeGente, pertoDaVila: boolean) => Promise<void>
}) {
  const [resultado, setResultado] = useState<EncontroSorteado | 'nada' | null>(null)
  const [gente, setGente] = useState<EncontroDeGente | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [abrirSorteio, setAbrirSorteio] = useState(false)

  const regiao = (REGIOES.some((r) => r.id === prefs.regiao) ? prefs.regiao : 'floresta') as RegiaoId
  const fora = prefs.fora ?? []
  const nivel = niveis.length > 0 ? Math.floor(niveis.reduce((s, n) => s + n, 0) / niveis.length) : 1
  const rankBase = mudarRank(rankDoGrupo(nivel), prefs.ajuste)
  const fauna = FAUNA_DAS_REGIOES[regiao]
  const tipicos = new Set(faunaPossivel(regiao, prefs.pais).filter((x) => x.tipico).map(chaveDoBicho))
  const sugeridas = prefs.pais ? (REGIOES_DO_PAIS[prefs.pais]?.regioes ?? []) : []

  const quem = prefs.quem ?? 'ambos'
  const foraGente = prefs.foraGente ?? []
  const humor = prefs.humorGente
  const grupos = gruposPossiveis(regiao, prefs.pais).filter((g) => cabeNoHumor(g.postura, humor))
  const alvoDaGente = Math.max(1, nivel + 2 * prefs.ajuste)

  /**
   * Primeiro a chance (aparece alguma coisa?), depois o quê: com "os dois",
   * a região decide — na cidade quase sempre é gente, na neve quase sempre
   * bicho. Se o escolhido não tiver ninguém ali, vale o outro.
   */
  function sortear(forcar = false) {
    setAviso('')
    if (!forcar && Math.random() * 100 >= prefs.chance) {
      setResultado('nada')
      setGente(null)
      return
    }
    const pedido = { regiao, pais: prefs.pais, nivelDoGrupo: nivel, ajuste: prefs.ajuste, forcar: true }
    const deGente = () => (quem === 'bichos' ? null : sortearEncontroDeGente({ ...pedido, fora: foraGente, humor }))
    const deBicho = () => (quem === 'gente' ? null : sortearEncontro({ ...pedido, fora }))
    const primeiroGente = quem === 'gente' || (quem === 'ambos' && Math.random() < CHANCE_DE_GENTE[regiao])
    const g = primeiroGente ? deGente() : null
    const b = g ? null : deBicho()
    const g2 = g || b ? g : deGente()
    setGente(g2)
    setResultado(b ?? (g2 ? null : 'nada'))
  }

  /** O mestre mexe no grupo de gente antes de pôr no mapa. */
  function mexerGente(f: (lista: ParticipanteDoEncontro[]) => ParticipanteDoEncontro[]) {
    setGente((g) => (g ? { ...g, participantes: f([...g.participantes]) } : g))
  }
  function mudarNivel(p: ParticipanteDoEncontro, passos: number): ParticipanteDoEncontro {
    const t = tipoDeGente(p.tipoId)
    if (!t) return p
    return { ...p, nivel: Math.max(t.niveis[0], Math.min(t.niveis[1], p.nivel + passos)) }
  }
  const traje = prefs.pais ? culturaDoPais(prefs.pais).traje : undefined

  /** O mestre mexe no bando antes de pôr no mapa. */
  function mexer(f: (lista: IndividuoDoEncontro[]) => IndividuoDoEncontro[]) {
    setResultado((r) => (r && r !== 'nada' ? { ...r, individuos: f([...r.individuos]) } : r))
  }

  // Com encontro rolando, o que importa é jogar: o sorteio fica recolhido.
  const recolhido = emAndamento > 0 && !abrirSorteio

  return (
    <div className="flex flex-col gap-3" data-painel-encontro>
      {emAndamento > 0 && (
        <button
          className="self-start text-xs text-orange-300 underline decoration-dotted hover:text-white"
          onClick={() => setAbrirSorteio(!abrirSorteio)}
          data-abrir-sorteio
        >
          {abrirSorteio ? 'recolher o sorteio' : 'sortear outro encontro…'}
        </button>
      )}
      {!recolhido && (
      <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-orange-400/60">pode aparecer</span>
        {QUEM.map((q) => (
          <TabChip
            key={q.id}
            active={quem === q.id}
            className="px-2.5 py-1 text-xs"
            onClick={() => onPrefs({ ...prefs, quem: q.id })}
            data-quem-encontro={q.id}
          >
            {q.nome}
          </TabChip>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 basis-full flex-col gap-1 text-xs text-orange-400/60 sm:basis-0 sm:flex-1">
          país
          <Select
            value={prefs.pais ?? ''}
            data-encontro-pais
            onChange={(e) => {
              const pais = e.target.value || undefined
              const doPais = pais ? (REGIOES_DO_PAIS[pais]?.regioes ?? []) : []
              onPrefs({ ...prefs, pais, regiao: doPais.length > 0 && !doPais.includes(regiao) ? doPais[0] : regiao })
            }}
          >
            <option value="">— qualquer —</option>
            {PAISES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex min-w-0 basis-full flex-col gap-1 text-xs text-orange-400/60 sm:basis-0 sm:flex-1">
          região
          <Select value={regiao} data-encontro-regiao onChange={(e) => onPrefs({ ...prefs, regiao: e.target.value })}>
            {REGIOES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nome}
                {sugeridas.includes(r.id) ? ' ★' : ''}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          chance (%)
          <Input
            type="number"
            min={0}
            max={100}
            step={5}
            className="w-24"
            value={prefs.chance}
            data-encontro-chance
            onChange={(e) => onPrefs({ ...prefs, chance: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-orange-300/70">
        <span>
          Grupo nível <b className="text-orange-100">{nivel}</b>
          {niveis.length === 0 ? ' (sem personagens na mesa)' : ''} → perigo
        </span>
        <button
          className="lupa-botao"
          title="Mais fraco"
          data-perigo-menos
          disabled={rankBase === 'D'}
          onClick={() => onPrefs({ ...prefs, ajuste: prefs.ajuste - 1 })}
        >
          <Icone nome="menos" titulo="Mais fraco" />
        </button>
        <b className="text-orange-100" data-perigo-rank={rankBase}>
          Rank {rankBase} · {TITULO_DO_RANK[rankBase]}
        </b>
        <button
          className="lupa-botao"
          title="Mais forte"
          data-perigo-mais
          disabled={rankBase === 'S'}
          onClick={() => onPrefs({ ...prefs, ajuste: prefs.ajuste + 1 })}
        >
          <Icone nome="mais" titulo="Mais forte" />
        </button>
        {quem !== 'bichos' && (
          <span className="text-orange-300/70" data-alvo-gente={alvoDaGente}>
            · gente até o nível <b className="text-orange-100">{alvoDaGente}</b>
          </span>
        )}
        {prefs.ajuste !== 0 && (
          <button className="text-[11px] text-orange-400/70 underline decoration-dotted" onClick={() => onPrefs({ ...prefs, ajuste: 0 })}>
            voltar ao do grupo
          </button>
        )}
      </div>

      {quem !== 'gente' && (
      <div className="flex flex-col gap-1">
        <p className="text-[11px] text-orange-400/60">
          Bichos que podem aparecer (toque para tirar ou pôr de volta; ★ = típico do país, aparece mais):
        </p>
        <div className="flex flex-wrap gap-1.5">
          {fauna.map((x) => {
            const k = chaveDoBicho(x)
            const ligado = !fora.includes(k)
            return (
              <TabChip
                key={k}
                active={ligado}
                className="px-2 py-0.5 text-[11px]"
                data-bicho-encontro={k}
                onClick={() => onPrefs({ ...prefs, fora: ligado ? [...fora, k] : fora.filter((f) => f !== k) })}
              >
                {tipicos.has(k) ? '★ ' : ''}
                {nomeDoBicho(x)}
              </TabChip>
            )
          })}
        </div>
      </div>
      )}

      {quem !== 'bichos' && (
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-orange-400/60">que gente</span>
            {(['todos', 'inimigos', 'paz'] as const).map((h) => (
              <TabChip
                key={h}
                active={(humor ?? 'todos') === h}
                className="px-2.5 py-1 text-xs"
                onClick={() => onPrefs({ ...prefs, humorGente: h === 'todos' ? undefined : h })}
                data-humor-gente={h}
                title={h === 'paz' ? 'Amigáveis e neutros: comerciante, caravana, monges, barqueiro, patrulha...' : h === 'inimigos' ? 'Só os hostis: salteadores, ladrões, renegados...' : undefined}
              >
                {NOME_DO_HUMOR[h]}
              </TabChip>
            ))}
          </div>
          <p className="text-[11px] text-orange-400/60">Gente que pode aparecer (toque para tirar ou pôr de volta):</p>
          <div className="flex flex-wrap gap-1.5">
            {grupos.map((g) => {
              const ligado = !foraGente.includes(g.id)
              return (
                <TabChip
                  key={g.id}
                  active={ligado}
                  className="px-2 py-0.5 text-[11px]"
                  data-grupo-encontro={g.id}
                  title={`${NOME_DA_POSTURA[g.postura]} — ${g.descricao}`}
                  onClick={() => onPrefs({ ...prefs, foraGente: ligado ? [...foraGente, g.id] : foraGente.filter((f) => f !== g.id) })}
                >
                  {nomeDoGrupo(g, prefs.pais)}
                </TabChip>
              )
            })}
            {grupos.length === 0 && <span className="text-[11px] text-orange-400/50">ninguém costuma andar por aqui</span>}
          </div>
          <label className="mt-1 flex items-center gap-2 text-xs text-orange-300/80">
            <input
              type="checkbox"
              checked={Boolean(prefs.pertoDaVila)}
              onChange={(e) => onPrefs({ ...prefs, pertoDaVila: e.target.checked || undefined })}
              data-perto-da-vila
            />
            Perto de uma vila — quem mora ali (comerciante, ferreiro, guarda...) fica na mesa quando o encontro acabar
          </label>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => sortear(false)} data-sortear-encontro>
          <Icone nome="dado" /> Sortear encontro
        </Button>
      </div>

      {resultado === 'nada' && (
        <div className="well flex flex-wrap items-center gap-2 rounded-sm p-3 text-xs text-orange-300/80" data-encontro-nada>
          <span>Nada apareceu desta vez (chance de {prefs.chance}%).</span>
          <Button variant="secondary" className="px-2 py-0.5 text-[11px]" onClick={() => sortear(true)} data-forcar-encontro>
            forçar um encontro
          </Button>
        </div>
      )}

      {gente && (
        <div className="well flex flex-col gap-2 rounded-sm p-3 text-xs" data-encontro-gente data-grupo={gente.grupoId}>
          <p className="text-sm text-white">
            <b data-encontro-nome>{gente.nome}</b>{' '}
            <span className={`ml-1 text-xs ${COR_DA_POSTURA[gente.postura]}`} data-postura={gente.postura}>
              {NOME_DA_POSTURA[gente.postura]}
            </span>
          </p>
          <p className="text-orange-300/70">{gente.descricao}</p>
          <p className="text-orange-300/70">{resumoDoGrupo(gente.participantes, gente.pais)}</p>
          <div className="flex flex-col gap-1">
            {gente.participantes.map((p, i) => {
              const t = tipoDeGente(p.tipoId)
              const fica = Boolean(prefs.pertoDaVila) && ficaPertoDaVila(p.tipoId, gente.postura)
              return (
                <div key={i} className="flex flex-wrap items-center gap-1.5" data-participante={i} data-tipo={p.tipoId} data-nivel={p.nivel}>
                  <span className="w-6 text-orange-400/60">{i + 1}.</span>
                  <button
                    className="lupa-botao"
                    title="Nível abaixo"
                    disabled={!t || p.nivel <= t.niveis[0]}
                    onClick={() => mexerGente((l) => l.map((x, j) => (j === i ? mudarNivel(x, -1) : x)))}
                  >
                    <Icone nome="menos" titulo="Nível abaixo" />
                  </button>
                  <span className="min-w-[12rem] text-orange-100">
                    {t ? nomeDoTipo(t, traje) : p.tipoId} · nv {p.nivel}
                    {p.lider ? ' (líder)' : ''}
                  </span>
                  <button
                    className="lupa-botao"
                    title="Nível acima"
                    disabled={!t || p.nivel >= t.niveis[1]}
                    onClick={() => mexerGente((l) => l.map((x, j) => (j === i ? mudarNivel(x, 1) : x)))}
                  >
                    <Icone nome="mais" titulo="Nível acima" />
                  </button>
                  {fica && <span className="text-[10px] uppercase text-emerald-300/70">fica na mesa</span>}
                  {gente.participantes.length > 1 && (
                    <button className="text-[11px] text-red-400 hover:text-red-200" onClick={() => mexerGente((l) => l.filter((_, j) => j !== i))}>
                      tirar
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <button
            className="self-start text-[11px] text-orange-300 underline decoration-dotted hover:text-white"
            data-mais-um-gente
            onClick={() =>
              mexerGente((l) => {
                const base = [...l].reverse().find((x) => !x.lider) ?? l[l.length - 1]
                return base ? [...l, { tipoId: base.tipoId, nivel: base.nivel }] : l
              })
            }
          >
            + mais um
          </button>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="good"
              disabled={ocupado}
              data-por-gente
              onClick={async () => {
                setOcupado(true)
                try {
                  await onPorGenteNoMapa(gente, Boolean(prefs.pertoDaVila))
                  setAviso(`${gente.nome}: ${gente.participantes.length} no mapa, ocultos perto do grupo. Revele as peças quando o grupo os encontrar.`)
                  setGente(null)
                  setAbrirSorteio(false)
                } catch (err) {
                  console.error(err)
                  setAviso('Não deu para pôr o encontro no mapa. Tente de novo.')
                } finally {
                  setOcupado(false)
                }
              }}
            >
              Pôr no mapa (oculto)
            </Button>
            <Button variant="secondary" onClick={() => sortear(true)} data-outro-gente>
              Sortear de novo
            </Button>
            <Button variant="ghost" onClick={() => setGente(null)}>
              Descartar
            </Button>
          </div>
        </div>
      )}

      {resultado && resultado !== 'nada' && (
        <div className="well flex flex-col gap-2 rounded-sm p-3 text-xs" data-encontro-resultado data-familia={resultado.familiaId}>
          <p className="text-sm text-white">
            <b data-encontro-nome>
              {resultado.individuos.length} × {resultado.nome}
            </b>
            {resultado.tipico ? <span className="ml-1 text-amber-300">★ típico</span> : null}
          </p>
          <p className="text-orange-300/70">{resumoDoBando(resultado.individuos)}</p>
          <div className="flex flex-col gap-1">
            {resultado.individuos.map((ind, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5" data-individuo={i} data-rank={ind.rank}>
                <span className="w-6 text-orange-400/60">{i + 1}.</span>
                <button
                  className="lupa-botao"
                  title="Rank abaixo"
                  disabled={ind.rank === 'D'}
                  onClick={() => {
                    mexer((l) => l.map((x, j) => (j === i ? { ...x, rank: mudarRank(x.rank, -1) } : x)))
                  }}
                >
                  <Icone nome="menos" titulo="Rank abaixo" />
                </button>
                <span className="min-w-[9rem] text-orange-100">
                  Rank {ind.rank} · {TITULO_DO_RANK[ind.rank]}
                  {ind.alfa ? ' (alfa)' : ''}
                </span>
                <button
                  className="lupa-botao"
                  title="Rank acima"
                  disabled={ind.rank === 'S'}
                  onClick={() => {
                    mexer((l) => l.map((x, j) => (j === i ? { ...x, rank: mudarRank(x.rank, 1) } : x)))
                  }}
                >
                  <Icone nome="mais" titulo="Rank acima" />
                </button>
                {resultado.individuos.length > 1 && (
                  <button
                    className="text-[11px] text-red-400 hover:text-red-200"
                    onClick={() => {
                      mexer((l) => l.filter((_, j) => j !== i))
                    }}
                  >
                    tirar
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="self-start text-[11px] text-orange-300 underline decoration-dotted hover:text-white"
              data-mais-um-bicho
              onClick={() => {
                mexer((l) => [...l, { rank: resultado.rankBase }])
              }}
            >
              + mais um ({`bando típico no Rank ${resultado.rankBase}: ${bandoNoRank(fauna.find((x) => x.familiaId === resultado.familiaId && x.especie === resultado.especie)?.bando ?? [1, 1], resultado.rankBase).join('–')}`})
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="good"
              disabled={ocupado}
              data-por-encontro
              onClick={async () => {
                setOcupado(true)
                try {
                  await onPorNoMapa(resultado)
                  setAviso(`${resultado.individuos.length} × ${resultado.nome} no mapa, ocultos perto do grupo. Revele as peças quando o grupo os encontrar.`)
                  setResultado(null)
                  setAbrirSorteio(false)
                } catch (err) {
                  console.error(err)
                  setAviso('Não deu para pôr o encontro no mapa. Tente de novo.')
                } finally {
                  setOcupado(false)
                }
              }}
            >
              Pôr no mapa (oculto)
            </Button>
            <Button variant="secondary" onClick={() => sortear(true)} data-outro-bicho>
              Outro bicho
            </Button>
            <Button variant="ghost" onClick={() => setResultado(null)}>
              Descartar
            </Button>
          </div>
        </div>
      )}

      </div>
      )}

      {aviso && <p className="text-xs text-emerald-300" data-encontro-aviso>{aviso}</p>}
    </div>
  )
}
