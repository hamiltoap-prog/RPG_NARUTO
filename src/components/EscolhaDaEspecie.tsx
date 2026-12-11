import { especieDaTribo, especiesDaTribo, imagemDaInvocacao, numeroDaImagem, triboEhEnxame } from '../lib/especies'
import { summonSize } from '../lib/summon'
import type { SummonSizeKey } from '../types'
import { EnxameAtras, EnxameNaFrente } from './Enxame'

/**
 * Escolha do bicho dentro da tribo (Tigre ou Leão, Falcão ou Coruja...) e
 * a prévia da imagem que vai para a peça.
 *
 * A prévia acompanha o tamanho: o mesmo lobo Minúsculo e Gigantesco usa
 * imagens diferentes. Tribo de um bicho só não mostra botões, só a prévia.
 */
export function EscolhaDaEspecie({
  triboId,
  tamanho,
  especie,
  onEscolher,
}: {
  triboId: string
  tamanho: SummonSizeKey
  especie?: string
  onEscolher: (especieId: string) => void
}) {
  const lista = especiesDaTribo(triboId)
  if (lista.length === 0) return null
  const atual = especieDaTribo(triboId, especie)!
  const url = imagemDaInvocacao(triboId, atual.id, tamanho)
  const enxame = triboEhEnxame(triboId)
  const n = numeroDaImagem(atual.imagens, tamanho)

  return (
    <div className="flex items-start gap-3" data-escolha-especie>
      <div className="relative w-16 shrink-0 sm:w-20" data-previa-invocacao={url}>
        {enxame && <EnxameAtras url={url} />}
        {url ? (
          <img
            src={url}
            alt={atual.nome}
            className="relative z-[1] aspect-square w-full rounded-full border-2 border-white/70 object-cover shadow-[0_4px_12px_rgba(0,0,0,0.6)]"
          />
        ) : (
          // Bicho ainda sem arte: as iniciais, como a peça vai ficar no mapa.
          <div className="relative z-[1] flex aspect-square w-full items-center justify-center rounded-full border-2 border-dashed border-white/40 bg-[color:var(--surface-raised)] font-display text-lg text-white/80" title="ainda sem imagem">
            {atual.nome.slice(0, 2).toUpperCase()}
          </div>
        )}
        {enxame && <EnxameNaFrente />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {lista.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="espécie">
            {lista.map((x) => {
              const ativo = x.id === atual.id
              return (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  data-especie={x.id}
                  data-ativo={ativo || undefined}
                  onClick={() => onEscolher(x.id)}
                  className="especie-botao inline-flex items-center gap-1.5 rounded-sm py-1 pl-1 pr-2.5 font-display text-xs uppercase tracking-[0.06em]"
                >
                  {x.imagens > 0 ? (
                    <img src={imagemDaInvocacao(triboId, x.id, tamanho)} alt="" className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-white/30 text-[10px]">
                      {x.nome.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  {x.nome}
                </button>
              )
            })}
          </div>
        )}
        <p className="text-[11px] text-orange-400/60">
          {lista.length > 1 ? `${atual.nome} · ` : ''}
          {summonSize(tamanho).name}
          {atual.imagens > 1 ? ` → imagem ${n} de ${atual.imagens} (quanto maior o tamanho, maior o bicho)` : ''}
          {atual.imagens < 1 ? ' · ainda sem imagem' : ''}
          {enxame ? ' · aparece no mapa como enxame' : ''}
        </p>
      </div>
    </div>
  )
}
