import { useMemo, useState } from 'react'
import { Avatar, Badge, Button, Card, Input, Select, TabChip } from './ui'
import { Icone } from './Icone'
import { PAISES } from '../data/mundo'
import { CATEGORIAS_DE_GENTE, CULTURAS, NOME_DA_EXPERIENCIA, NOME_DA_POSTURA, NOME_DO_TRAJE, TIPOS_DE_GENTE } from '../data/genteComum'
import type { CategoriaDeGente, TipoDeGente } from '../data/genteComum'
import {
  NOME_DO_PATAMAR,
  culturaDoPais,
  gerarPessoa,
  imagensDaPessoa,
  nivelDoPatamar,
  nomeDoTipo,
  tipoCabeNoPais,
  tipoDeGente,
} from '../lib/genteComum'
import type { FichaDePessoa, Patamar } from '../lib/genteComum'
import { rngComSemente } from '../lib/npcRapido'
import type { Clan } from '../types'

const COR_DA_POSTURA = { amigavel: 'text-emerald-300', neutro: 'text-amber-200', hostil: 'text-red-300' } as const

/** Os tipos agrupados por categoria, para os seletores. */
function porCategoria(tipos: readonly TipoDeGente[]) {
  return CATEGORIAS_DE_GENTE.map((c) => ({ ...c, tipos: tipos.filter((t) => t.categoria === c.id) })).filter((c) => c.tipos.length > 0)
}

/**
 * Criação rápida de gente comum: o tipo, o país e o patamar (fraco, comum,
 * forte). A ficha sai pelas contas de personagem (lib/genteComum), com o
 * jeito do país. O mestre vê antes de guardar e pode sortear de novo; para
 * vários de uma vez ("4 guardas"), cada um sai com sorteio próprio.
 */
export function CriacaoRapidaDeGente({
  clas,
  inicial,
  onRevisar,
  onGuardarVarias,
  onFechar,
}: {
  clas?: readonly Clan[]
  inicial?: { tipoId?: string; pais?: string }
  /** Uma ficha: abre o formulário para o mestre revisar antes de guardar. */
  onRevisar: (f: FichaDePessoa) => void
  /** Várias: guarda todas direto na pasta da gente do país. */
  onGuardarVarias: (fichas: FichaDePessoa[]) => Promise<void>
  onFechar: () => void
}) {
  const [tipoId, setTipoId] = useState(inicial?.tipoId ?? 'vendedor-ambulante')
  const [pais, setPais] = useState(inicial?.pais ?? 'fogo')
  const [nivel, setNivel] = useState<number | null>(null)
  const [quantos, setQuantos] = useState(1)
  const [semente, setSemente] = useState(() => Math.floor(Math.random() * 1e9))
  const [guardando, setGuardando] = useState(false)

  const tipo = tipoDeGente(tipoId) ?? TIPOS_DE_GENTE[0]
  const nivelFinal = Math.max(tipo.niveis[0], Math.min(tipo.niveis[1], nivel ?? nivelDoPatamar(tipo, 'comum')))
  const cabe = tipoCabeNoPais(tipo, pais || undefined)
  const traje = culturaDoPais(pais || undefined).traje

  const fichas = useMemo(() => {
    if (!cabe) return []
    // Várias de uma vez: cada uma com um rosto diferente enquanto houver.
    const usadas = new Set<string>()
    return Array.from({ length: quantos }, (_, i) => {
      const f = gerarPessoa({ tipoId: tipo.id, pais: pais || undefined, nivel: nivelFinal, clas, evitarImagens: usadas, rng: rngComSemente(semente + 7919 * i) })
      if (f?.imageUrl) usadas.add(f.imageUrl)
      return f
    }).filter((f): f is FichaDePessoa => Boolean(f))
  }, [tipo.id, pais, nivelFinal, quantos, semente, clas, cabe])
  const primeira = fichas[0]

  return (
    <Card className="flex flex-col gap-3 p-4" data-criacao-gente>
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 font-display text-sm uppercase tracking-[0.08em] text-white">
          <Icone nome="raio" tamanho={16} /> Criação rápida de gente
        </p>
        <button className="text-xs text-orange-400/70 hover:text-white" onClick={onFechar}>
          fechar
        </button>
      </div>
      <p className="text-[11px] leading-relaxed text-orange-400/60">
        A ficha sai pelas contas de personagem: atributos, PV, chakra e Pontos de Resistência pelo nível, golpes prontos com
        as armas do tipo, perícias com o bônus somado e o traço do país. Só quem tem treino ninja sabe jutsu.
      </p>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 basis-full flex-col gap-1 text-xs text-orange-400/60 sm:basis-0 sm:flex-1">
          quem
          <Select
            value={tipo.id}
            data-tipo-gente
            onChange={(e) => {
              setTipoId(e.target.value)
              setNivel(null)
            }}
          >
            {porCategoria(TIPOS_DE_GENTE).map((c) => (
              <optgroup key={c.id} label={c.nome}>
                {c.tipos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {nomeDoTipo(t, traje)} (nv {t.niveis[0]}
                    {t.niveis[1] > t.niveis[0] ? `–${t.niveis[1]}` : ''})
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          país
          <Select value={pais} onChange={(e) => setPais(e.target.value)} className="w-full sm:w-52" data-pais-gente>
            <option value="">sem país (de estrada)</option>
            {PAISES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-orange-400/60">força</span>
        {(['fraco', 'comum', 'forte'] as Patamar[]).map((pt) => {
          const n = nivelDoPatamar(tipo, pt)
          return (
            <TabChip key={pt} active={nivelFinal === n} className="px-2.5 py-1 text-xs" onClick={() => setNivel(n)} data-patamar={pt}>
              {NOME_DO_PATAMAR[pt]} · nv {n}
            </TabChip>
          )
        })}
        <label className="ml-1 flex items-center gap-1 text-xs text-orange-400/60">
          nível
          <Input
            type="number"
            min={tipo.niveis[0]}
            max={tipo.niveis[1]}
            value={nivelFinal}
            onChange={(e) => setNivel(Number(e.target.value) || tipo.niveis[0])}
            className="w-16 px-2 py-0.5 text-xs"
            data-nivel-gente
          />
        </label>
        <label className="ml-1 flex items-center gap-1 text-xs text-orange-400/60">
          quantos
          <Input
            type="number"
            min={1}
            max={8}
            value={quantos}
            onChange={(e) => setQuantos(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
            className="w-14 px-2 py-0.5 text-xs"
            data-quantos-gente
          />
        </label>
      </div>

      {!cabe && (
        <p className="text-xs text-amber-200">
          {tipo.nome} não costuma existir em {PAISES.find((p) => p.id === pais)?.nome} (só em terras de{' '}
          {(tipo.trajes ?? []).map((t) => NOME_DO_TRAJE[t]).join(', ')}). Escolha outro país ou outro tipo.
        </p>
      )}

      {primeira && (
        <div className="well flex flex-col gap-2 rounded-sm p-3 text-xs text-orange-300/80" data-previa-gente>
          <div className="flex items-start gap-2">
            <Avatar url={primeira.imageUrl} name={primeira.name} size={44} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm uppercase tracking-[0.06em] text-white">
                {fichas.map((f) => f.name.replace(/\s*\(.*\)$/, '')).join(', ')}
              </p>
              <p>
                <b className="text-orange-100">
                  {nomeDoTipo(tipo, traje)} · nível {nivelFinal}
                </b>{' '}
                · CA {primeira.armorClass} · PV {primeira.hp.max} · PR {primeira.resistancePoints}
                {primeira.chakra && primeira.chakra.max > 0 ? ` · chakra ${primeira.chakra.max}` : ''}
              </p>
            </div>
          </div>
          <p className="whitespace-pre-line">{primeira.attacksText}</p>
          {(primeira.jutsus ?? []).length > 0 && (
            <p>
              Jutsus: <span className="text-orange-100">{primeira.jutsus!.map((j) => j.name).join(', ')}</span>
            </p>
          )}
          <p className="whitespace-pre-line text-orange-300/60">{primeira.specialFeatures}</p>
          {quantos > 1 && <p className="text-orange-400/60">Cada um sai com sorteio próprio — esta é a ficha do primeiro.</p>}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setSemente(Math.floor(Math.random() * 1e9))} data-sortear-gente>
          Sortear de novo
        </Button>
        {quantos === 1 ? (
          <Button variant="primary" disabled={!primeira} onClick={() => primeira && onRevisar(primeira)} data-revisar-gente>
            Revisar e guardar
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={fichas.length === 0 || guardando}
            data-guardar-gente
            onClick={async () => {
              setGuardando(true)
              try {
                await onGuardarVarias(fichas)
              } finally {
                setGuardando(false)
              }
            }}
          >
            Guardar os {fichas.length} na pasta
          </Button>
        )}
      </div>
    </Card>
  )
}

/**
 * O catálogo dos tipos de gente: o que cada um é, como luta, o que vende —
 * e como fica em cada país. "Criar ficha" abre a criação rápida já com o
 * tipo e o país escolhidos.
 */
export function CatalogoDaGente({ onCriar }: { onCriar: (tipoId: string, pais: string) => void }) {
  const [categoria, setCategoria] = useState<CategoriaDeGente | ''>('')
  const [pais, setPais] = useState('fogo')
  const [busca, setBusca] = useState('')
  const cultura = CULTURAS[pais]
  const traje = culturaDoPais(pais || undefined).traje
  const t = busca.trim().toLowerCase()
  const lista = TIPOS_DE_GENTE.filter((x) => !categoria || x.categoria === categoria).filter(
    (x) => !t || `${x.nome} ${nomeDoTipo(x, traje)} ${x.resumo}`.toLowerCase().includes(t),
  )

  return (
    <div className="flex flex-col gap-3" data-catalogo-gente>
      <Card className="flex flex-col gap-2 p-3">
        <div className="flex flex-wrap items-end gap-2">
          <Input placeholder="Buscar tipo..." value={busca} onChange={(e) => setBusca(e.target.value)} className="w-56" />
          <label className="flex flex-col gap-1 text-xs text-orange-400/60">
            ver como é em
            <Select value={pais} onChange={(e) => setPais(e.target.value)} className="w-56" data-pais-catalogo>
              <option value="">sem país</option>
              {PAISES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <TabChip active={!categoria} className="px-2.5 py-1 text-xs" onClick={() => setCategoria('')}>
            Todos ({TIPOS_DE_GENTE.length})
          </TabChip>
          {CATEGORIAS_DE_GENTE.map((c) => (
            <TabChip
              key={c.id}
              active={categoria === c.id}
              className="px-2.5 py-1 text-xs"
              onClick={() => setCategoria(c.id)}
              data-categoria-gente={c.id}
            >
              {c.nome} ({TIPOS_DE_GENTE.filter((x) => x.categoria === c.id).length})
            </TabChip>
          ))}
        </div>
        {cultura && (
          <p className="text-[11px] leading-relaxed text-orange-400/60" data-cultura>
            <b className="text-orange-200">{PAISES.find((p) => p.id === pais)?.nome}:</b> {cultura.aparencia}. Vende-se{' '}
            {cultura.mercadorias.join(', ')}. <span className="text-orange-200">{cultura.traco}</span>
            {cultura.elementos.length > 0 && <> Ninjas da terra costumam ter afinidade com {cultura.elementos.join(' e ')}.</>}
          </p>
        )}
      </Card>

      {porCategoria(lista).map((c) => (
        <div key={c.id} className="flex flex-col gap-2">
          <p className="font-display text-xs uppercase tracking-[0.12em] text-orange-400/70">
            {c.nome} ({c.tipos.length}) <span className="normal-case tracking-normal text-orange-400/50">— {c.descricao}</span>
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {c.tipos.map((x) => {
              const cabe = tipoCabeNoPais(x, pais || undefined)
              const fotos = imagensDaPessoa(x.id, pais || undefined)
              return (
                <Card key={x.id} className={`flex flex-col gap-1.5 p-3 ${cabe ? '' : 'opacity-50'}`} data-tipo-catalogo={x.id}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-sm uppercase tracking-[0.06em] text-white">{nomeDoTipo(x, traje)}</p>
                    <span className={`shrink-0 text-[11px] ${COR_DA_POSTURA[x.postura]}`}>{NOME_DA_POSTURA[x.postura]}</span>
                  </div>
                  <p className="flex flex-wrap gap-1 text-[11px] text-orange-400/70">
                    <Badge>{NOME_DA_EXPERIENCIA[x.experiencia]}</Badge>
                    <Badge>
                      nível {x.niveis[0]}
                      {x.niveis[1] > x.niveis[0] ? `–${x.niveis[1]}` : ''}
                    </Badge>
                    {x.morador && <Badge>mora no lugar</Badge>}
                  </p>
                  <p className="text-xs text-orange-300/70">{x.resumo}</p>
                  {fotos.length > 0 && (
                    <div className="flex flex-wrap gap-1" data-fotos-tipo={x.id}>
                      {fotos.map((f) => (
                        <img
                          key={f.url}
                          src={f.url}
                          alt=""
                          loading="lazy"
                          className="h-11 w-11 rounded-full"
                          title={f.sexo === 'f' ? 'mulher' : f.sexo === 'm' ? 'homem' : 'qualquer um'}
                        />
                      ))}
                    </div>
                  )}
                  <details className="text-xs text-orange-300/60">
                    <summary className="cursor-pointer text-orange-400/60">como é</summary>
                    <div className="mt-1 flex flex-col gap-1">
                      <p>
                        <b className="text-orange-200">Armas:</b> {x.armas.length ? x.armas.join(', ') : 'nenhuma (briga com o que tiver)'}
                        {x.armaduras?.length ? ` · ${x.armaduras.join(' ou ')}` : ''}
                      </p>
                      {x.tracos.map((tr) => (
                        <p key={tr}>{tr}</p>
                      ))}
                      <p>
                        <b className="text-orange-200">{x.experiencia === 'civil' ? 'Diante do perigo' : 'Em combate'}:</b> {x.comoAge}
                      </p>
                      {x.vende && (
                        <p>
                          <b className="text-orange-200">Vende:</b>{' '}
                          {x.vende === 'do-pais' ? (cultura ?? culturaDoPais(undefined)).mercadorias.join(', ') : x.vende}
                        </p>
                      )}
                    </div>
                  </details>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      className="px-2 py-0.5 text-[11px]"
                      disabled={!cabe}
                      onClick={() => onCriar(x.id, pais)}
                      data-criar-do-catalogo={x.id}
                    >
                      criar ficha
                    </Button>
                    <span className="text-[11px] text-orange-400/50">
                      {!cabe ? 'não existe neste país' : fotos.length === 0 ? 'sem imagem ainda' : pais && !fotos[0].doPais ? 'imagens neutras (este país não tem as dele)' : ''}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      ))}
      {lista.length === 0 && <p className="text-sm text-orange-300/50">Nenhum tipo com esse nome.</p>}
    </div>
  )
}
