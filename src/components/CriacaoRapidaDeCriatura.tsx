import { useState } from 'react'
import { Button, Card, Select, TabChip } from './ui'
import { EscolhaDaEspecie } from './EscolhaDaEspecie'
import { Icone } from './Icone'
import {
  FAMILIAS,
  NOME_DO_FILTRO,
  RANKS_DE_CRIATURA,
  TITULO_DO_RANK,
  caracteristicasNoRank,
  familiaDoBicho,
  gerarCriatura,
  linhaDoRank,
  todasAsFamilias,
} from '../lib/criaturaRapida'
import type { RankDeCriatura } from '../lib/criaturaRapida'
import { summonSize } from '../lib/summon'
import { SUMMON_SIZES } from '../types'
import type { BestiaryEntry, CreatureKind, SummonSizeKey } from '../types'

/**
 * Criação rápida de criatura no Bestiário.
 *
 * O mestre escolhe o bicho, a espécie e o rank — e, se quiser, troca o
 * tamanho e diz se é invocação ou bicho selvagem. A ficha sai pronta pelas
 * tabelas do manual (lib/criaturaRapida) e abre para revisão antes de
 * salvar: nada é gravado sem o mestre ver.
 */
export function CriacaoRapidaDeCriatura({
  onGerar,
  onFechar,
}: {
  onGerar: (e: Omit<BestiaryEntry, 'id' | 'tableId' | 'createdAt'>) => void
  onFechar: () => void
}) {
  const [familiaId, setFamiliaId] = useState('cachorro-lobo')
  const [especie, setEspecie] = useState('')
  const [rank, setRank] = useState<RankDeCriatura>('D')
  /** Vazio = o tamanho que a tabela dá para o rank. */
  const [tamanho, setTamanho] = useState<SummonSizeKey | ''>('')
  const [kind, setKind] = useState<CreatureKind>('summon')

  const f = familiaDoBicho(familiaId)
  const linha = f ? linhaDoRank(f, rank) : undefined
  const tamanhoFinal = (tamanho || linha?.tamanho || 'M') as SummonSizeKey
  const jutsus = linha ? Object.entries(linha.jutsus).map(([r, n]) => `${n} Rank-${r}`) : []
  const caracteristicas = f ? caracteristicasNoRank(f, rank).map((c) => c.titulo.replace(/\s*\(.*\)$/, '')) : []

  return (
    <Card className="flex flex-col gap-3 p-4" data-criacao-rapida>
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 font-display text-sm uppercase tracking-[0.08em] text-white">
          <Icone nome="raio" tamanho={16} /> Criação rápida
        </p>
        <button className="text-xs text-orange-400/70 hover:text-white" onClick={onFechar}>
          fechar
        </button>
      </div>
      <p className="text-[11px] leading-relaxed text-orange-400/60">
        A ficha sai pela tabela do manual para o rank: tamanho, atributos, PV e chakra pela média dos dados, CA, golpes,
        características já liberadas e jutsus sorteados do tipo certo. Você revisa antes de salvar.
      </p>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 basis-full flex-col gap-1 text-xs text-orange-400/60 sm:basis-0 sm:flex-1">
          bicho
          <Select
            value={familiaId}
            data-familia-rapida
            onChange={(e) => {
              setFamiliaId(e.target.value)
              setEspecie('')
            }}
          >
            <optgroup label="Tribos de invocação (manual)">
              {FAMILIAS.filter((x) => x.origem === 'manual').map((x) => (
                <option key={x.ficha.id} value={x.ficha.id}>
                  {x.ficha.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Fauna da casa">
              {FAMILIAS.filter((x) => x.origem === 'casa').map((x) => (
                <option key={x.ficha.id} value={x.ficha.id}>
                  {x.ficha.name}
                </option>
              ))}
            </optgroup>
            {todasAsFamilias().some((x) => x.origem === 'mesa') && (
              <optgroup label="Tribos da mesa">
                {todasAsFamilias()
                  .filter((x) => x.origem === 'mesa')
                  .map((x) => (
                    <option key={x.ficha.id} value={x.ficha.id}>
                      {x.ficha.name}
                    </option>
                  ))}
              </optgroup>
            )}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          tamanho
          <Select value={tamanho} onChange={(e) => setTamanho(e.target.value as SummonSizeKey | '')} className="w-full sm:w-48" data-tamanho-rapido>
            <option value="">do rank ({summonSize(linha?.tamanho).name})</option>
            {SUMMON_SIZES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.name}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-orange-400/60">rank</span>
        {RANKS_DE_CRIATURA.map((r) => (
          <TabChip key={r} active={rank === r} className="px-2.5 py-1 text-xs" onClick={() => setRank(r)} data-rank-rapido={r}>
            {r} · {TITULO_DO_RANK[r]}
          </TabChip>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-orange-400/60">é</span>
        <TabChip active={kind === 'summon'} className="px-2.5 py-1 text-xs" onClick={() => setKind('summon')}>
          Invocação
        </TabChip>
        <TabChip active={kind === 'animal'} className="px-2.5 py-1 text-xs" onClick={() => setKind('animal')} data-tipo-animal>
          Bicho selvagem
        </TabChip>
      </div>

      {f && <EscolhaDaEspecie triboId={f.ficha.id} tamanho={tamanhoFinal} especie={especie} onEscolher={setEspecie} />}

      {f && linha && (
        <div className="well flex flex-col gap-1 rounded-sm p-3 text-xs text-orange-300/70" data-resumo-rapido>
          <p>
            <b className="text-orange-100">Nível {linha.nivel}</b> · {summonSize(tamanhoFinal).name} · deslocamento {linha.deslocamento}
            {f.origem === 'casa' ? ' · ficha da casa' : ''}
          </p>
          <p>
            Características: <span className="text-orange-100">{caracteristicas.join(', ') || '—'}</span>
          </p>
          <p>
            Jutsus:{' '}
            <span className="text-orange-100">
              {jutsus.length > 0 ? `${jutsus.join(' e ')} (${f.progressao.filtros.map((x) => NOME_DO_FILTRO[x]).join(' ou ')})` : 'nenhum no Rank D'}
            </span>
          </p>
        </div>
      )}

      <Button
        variant="primary"
        className="self-start"
        data-gerar-criatura
        disabled={!f}
        onClick={() => {
          const ficha = gerarCriatura({ familiaId, especie: especie || undefined, rank, tamanho: tamanho || undefined, kind })
          if (ficha) onGerar(ficha)
        }}
      >
        Gerar ficha
      </Button>
    </Card>
  )
}
