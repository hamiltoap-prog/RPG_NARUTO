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
import type { NPC, PreferenciasDeEncontro } from '../types'

export const PREFERENCIAS_PADRAO: PreferenciasDeEncontro = { regiao: 'floresta', chance: 50, ajuste: 0 }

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
  ativos,
  onPorNoMapa,
  onDispensar,
}: {
  prefs: PreferenciasDeEncontro
  onPrefs: (p: PreferenciasDeEncontro) => void
  /** Nível de cada personagem do grupo. */
  niveis: number[]
  /** Bichos de encontro vivos na mesa. */
  ativos: NPC[]
  onPorNoMapa: (e: EncontroSorteado) => Promise<void>
  onDispensar: () => Promise<void>
}) {
  const [resultado, setResultado] = useState<EncontroSorteado | 'nada' | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState('')

  const regiao = (REGIOES.some((r) => r.id === prefs.regiao) ? prefs.regiao : 'floresta') as RegiaoId
  const fora = prefs.fora ?? []
  const nivel = niveis.length > 0 ? Math.floor(niveis.reduce((s, n) => s + n, 0) / niveis.length) : 1
  const rankBase = mudarRank(rankDoGrupo(nivel), prefs.ajuste)
  const fauna = FAUNA_DAS_REGIOES[regiao]
  const tipicos = new Set(faunaPossivel(regiao, prefs.pais).filter((x) => x.tipico).map(chaveDoBicho))
  const sugeridas = prefs.pais ? (REGIOES_DO_PAIS[prefs.pais]?.regioes ?? []) : []

  function sortear(forcar = false) {
    setAviso('')
    const r = sortearEncontro({ regiao, pais: prefs.pais, nivelDoGrupo: nivel, ajuste: prefs.ajuste, chance: prefs.chance, fora, forcar })
    setResultado(r ?? 'nada')
  }

  /** O mestre mexe no bando antes de pôr no mapa. */
  function mexer(f: (lista: IndividuoDoEncontro[]) => IndividuoDoEncontro[]) {
    setResultado((r) => (r && r !== 'nada' ? { ...r, individuos: f([...r.individuos]) } : r))
  }

  return (
    <div className="flex flex-col gap-3" data-painel-encontro>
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
        {prefs.ajuste !== 0 && (
          <button className="text-[11px] text-orange-400/70 underline decoration-dotted" onClick={() => onPrefs({ ...prefs, ajuste: 0 })}>
            voltar ao do grupo
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-[11px] text-orange-400/60">
          Podem aparecer (toque para tirar ou pôr de volta; ★ = típico do país, aparece mais):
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

      {aviso && <p className="text-xs text-emerald-300" data-encontro-aviso>{aviso}</p>}

      {ativos.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-[color:var(--line)] pt-2" data-encontro-ativo>
          <p className="text-xs text-orange-400/60">
            Encontro em andamento — {ativos.length} bicho(s) vivo(s). A ficha some sozinha quando o bicho chega a 0 PV.
          </p>
          <ul className="flex flex-col gap-0.5 text-xs text-orange-200">
            {ativos.map((n) => (
              <li key={n.id}>
                {n.name} · PV {n.hp.current}/{n.hp.max}
              </li>
            ))}
          </ul>
          <Button
            variant="danger"
            className="self-start"
            disabled={ocupado}
            data-dispensar-encontro
            onClick={async () => {
              if (!window.confirm('Dispensar o encontro? As fichas e as peças dos bichos que sobraram somem.')) return
              setOcupado(true)
              try {
                await onDispensar()
              } finally {
                setOcupado(false)
              }
            }}
          >
            Dispensar encontro
          </Button>
        </div>
      )}
    </div>
  )
}
