import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { quadradosDoTamanho } from '../lib/summon'
import { Link } from 'react-router-dom'
import { Avatar, Button, Input, Select, TabChip } from './ui'
import { ArvoreDePastas } from './Pastas'
import { listenBestiary, moverPasta } from '../lib/store'
import { normalizeImageUrl } from '../lib/imageUrl'
import { todasAsPastas } from '../lib/pastas'
import { CREATURE_KIND_LABELS, CREATURE_SIZES, SCENE_TOKEN_LABELS } from '../types'
import type { BestiaryEntry, Character, Companion, CreatureKind, NPC, SceneLibraryItem, SceneToken, SceneTokenKind } from '../types'
import { Icone } from './Icone'
import { GiroDaPeca } from './GiroDaPeca'

/**
 * Painel de peças do mestre, organizado.
 *
 * Antes era uma lista corrida de tudo — difícil de achar alguém no meio da
 * sessão. Agora:
 *  - ABAS por categoria: Jogadores, NPCs (ficha completa e simples, nas
 *    pastas da biblioteca de NPCs), Bestiário (com filtro por tipo), Peças
 *    soltas e "No mapa" (o que já está na cena, para mexer);
 *  - uma BUSCA por nome que vale para todas as abas;
 *  - cada item diz ONDE está (no mapa, oculto, na bandeja, fora) e tem as
 *    ações que fazem sentido para isso;
 *  - colocar é CLICANDO no mapa, como visível ou oculto.
 */

/** O que pedir para pôr no mapa. */
export type PedidoDePeca = Partial<SceneToken> & { label: string; kind: SceneTokenKind }

export type AlvoDeColocar =
  | { tipo: 'nova'; peca: PedidoDePeca; oculta: boolean }
  | { tipo: 'existente'; tokenId: string; oculta: boolean }
  | { tipo: 'criatura'; criatura: BestiaryEntry; oculta: boolean }

type Aba = 'jogadores' | 'npcs' | 'bestiario' | 'soltas' | 'mapa'

const contem = (nome: string, busca: string) =>
  !busca ||
  nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .includes(busca)

export function PainelDePecas({
  tableId,
  tableCode,
  tokens,
  characters,
  npcs,
  companions = [],
  library,
  now,
  colocar,
  bandeja,
  updateToken,
  girarAoVivo,
  removeToken,
  toggleTorch,
  localizar,
  arte,
}: {
  tableId: string
  tableCode: string
  tokens: SceneToken[]
  characters: Character[]
  npcs: NPC[]
  /** Clones, invocações e marionetes em campo: cada um com peça própria. */
  companions?: Companion[]
  library: SceneLibraryItem[]
  now: number
  /** Entra no modo "clique no mapa para colocar". */
  colocar: (alvo: AlvoDeColocar) => void
  /** Prepara na bandeja, fora do mapa. */
  bandeja: (alvo: AlvoDeColocar) => void
  updateToken: (id: string, patch: Partial<SceneToken>) => void
  /** Mostra o giro no mapa enquanto a régua anda, sem gravar. */
  girarAoVivo?: (id: string, rotation: number) => void
  removeToken: (id: string) => void
  toggleTorch: (c: Character) => void
  localizar: (tokenId: string) => void
  arte: ReactNode
}) {
  const [aba, setAba] = useState<Aba>('jogadores')
  const [busca, setBusca] = useState('')
  const [oculta, setOculta] = useState(false)
  const [tipoDaCriatura, setTipoDaCriatura] = useState<CreatureKind | 'todos'>('todos')
  const [criaturas, setCriaturas] = useState<BestiaryEntry[]>([])
  useEffect(() => listenBestiary(tableId, setCriaturas), [tableId])

  const termo = busca
    .trim()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

  // Clone, invocação e marionete aparecem logo abaixo do dono, com peça
  // própria: o mestre põe, oculta e revela cada um sem mexer no dono.
  const doDono = (id: string) => companions.filter((x) => x.ownerCharacterId === id && (contem(x.name, termo) || contem(x.ownerName, termo)))
  const jogadores = characters.filter((c) => !c.isNPC && (contem(c.name, termo) || doDono(c.id).length > 0))
  const semDono = companions.filter((x) => !jogadores.some((c) => c.id === x.ownerCharacterId) && (contem(x.name, termo) || contem(x.ownerName, termo)))
  const fichasNpc = characters.filter((c) => c.isNPC)
  type NpcItem = { tipo: 'ficha'; c: Character } | { tipo: 'npc'; n: NPC }
  const npcsItens: NpcItem[] = [
    ...fichasNpc.map((c) => ({ tipo: 'ficha' as const, c })),
    ...npcs.map((n) => ({ tipo: 'npc' as const, n })),
  ].filter((x) => contem(x.tipo === 'ficha' ? x.c.name : x.n.name, termo))
  const bichos = criaturas.filter((e) => (tipoDaCriatura === 'todos' || e.kind === tipoDaCriatura) && contem(e.name, termo))
  const pecasProntas = library.filter((i) => i.kind === 'token' && contem(i.label, termo))
  const naCena = tokens.filter((t) => contem(nomeDaPeca(t), termo))

  function nomeDaPeca(t: SceneToken) {
    if (t.refType === 'character') return characters.find((c) => c.id === t.refId)?.name ?? t.label
    if (t.refType === 'npc') return npcs.find((n) => n.id === t.refId)?.name ?? t.label
    if (t.refType === 'companion') return companions.find((x) => x.id === t.refId)?.name ?? t.label
    return t.label
  }

  /** As peças de uma ficha, e onde estão. */
  const pecasDe = (refType: SceneToken['refType'], refId: string) => tokens.filter((t) => t.refType === refType && t.refId === refId)

  const contagem: Record<Aba, number> = {
    jogadores: jogadores.length + semDono.length,
    npcs: npcsItens.length,
    bestiario: bichos.length,
    soltas: pecasProntas.length,
    mapa: naCena.length,
  }

  /** Linha de uma ficha: onde está a peça dela e o que dá para fazer. */
  function Acoes({ refType, refId, peca, extra }: { refType: SceneToken['refType']; refId: string; peca: PedidoDePeca; extra?: ReactNode }) {
    const minhas = pecasDe(refType, refId)
    const noMapa = minhas.find((t) => t.onBoard !== false)
    const naBandeja = minhas.find((t) => t.onBoard === false)
    return (
      <span className="ml-auto flex flex-wrap items-center justify-end gap-1">
        <Estado t={noMapa ?? naBandeja} />
        {noMapa ? (
          <>
            <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" onClick={() => localizar(noMapa.id)} title="A peça pisca no mapa" data-localizar>
              localizar
            </Button>
            <Button
              variant="ghost"
              className="px-1.5 py-0.5 text-[10px]"
              onClick={() => updateToken(noMapa.id, { oculta: !noMapa.oculta })}
              data-alternar-oculta
            >
              <Icone nome={noMapa.oculta ? 'olho' : 'olhoFechado'} />
              {noMapa.oculta ? 'revelar' : 'ocultar'}
            </Button>
          </>
        ) : naBandeja ? (
          <Button variant="primary" className="px-1.5 py-0.5 text-[10px]" onClick={() => colocar({ tipo: 'existente', tokenId: naBandeja.id, oculta })} data-por-no-mapa>
            pôr no mapa
          </Button>
        ) : (
          <>
            <Button variant="primary" className="px-1.5 py-0.5 text-[10px]" onClick={() => colocar({ tipo: 'nova', peca, oculta })} data-por-no-mapa>
              pôr no mapa
            </Button>
            <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" onClick={() => bandeja({ tipo: 'nova', peca, oculta })} title="Deixa pronta, fora do mapa">
              bandeja
            </Button>
          </>
        )}
        {extra}
      </span>
    )
  }

  /** Clone, invocação ou marionete, recuado sob o dono. */
  function linhaDoCompanheiro(x: Companion) {
    const tipo = x.kind === 'puppet' ? 'marionete' : x.kind === 'summon' ? 'invocação' : 'clone'
    return (
      <div key={x.id} className="ml-6" data-companheiro={x.name}>
        <Linha imagem={x.imageUrl} nome={x.name} sub={`${tipo} de ${x.ownerName} · PV ${x.hp.current}/${x.hp.max}`}>
          <Acoes
            refType="companion"
            refId={x.id}
            peca={{
              label: x.name,
              kind: 'companion',
              imageUrl: x.imageUrl,
              refType: 'companion',
              refId: x.id,
              squares: x.kind === 'summon' ? quadradosDoTamanho(x.summonSize) : 1,
              // Clone e invocação são da cena de agora; a marionete fica no retrato.
              temporary: x.kind === 'puppet' ? undefined : true,
            }}
            extra={
              <Link to={`/t/${tableCode}?ficha=${x.ownerCharacterId}`} className="text-[10px] text-orange-300 hover:text-white">
                ficha
              </Link>
            }
          />
        </Linha>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2" data-painel-pecas>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Icone nome="lupa" className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-orange-400/60" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="procurar pelo nome (personagem, NPC, criatura, peça)"
            className="w-full py-1 pl-7 text-xs"
            data-busca-pecas
          />
        </div>
        <span className="flex items-center gap-1 text-[11px] text-orange-300/80" title="Como as próximas peças entram no mapa">
          colocar como
          <button
            onClick={() => setOculta(false)}
            className={`rounded-sm border px-1.5 py-0.5 ${!oculta ? 'border-emerald-500 bg-emerald-700/40 text-white' : 'border-[color:var(--line)]'}`}
            data-colocar-visivel
          >
            visível
          </button>
          <button
            onClick={() => setOculta(true)}
            className={`rounded-sm border px-1.5 py-0.5 ${oculta ? 'border-sky-400 bg-sky-700/40 text-white' : 'border-[color:var(--line)]'}`}
            title="Só você vê. Os jogadores não recebem a peça de jeito nenhum até você revelar."
            data-colocar-oculta
          >
            oculta
          </button>
        </span>
      </div>

      <div className="flex flex-wrap gap-1">
        {(
          [
            ['jogadores', 'Jogadores'],
            ['npcs', 'NPCs'],
            ['bestiario', 'Bestiário'],
            ['soltas', 'Peças soltas'],
            ['mapa', 'Na cena'],
          ] as [Aba, string][]
        ).map(([k, r]) => (
          <TabChip key={k} active={aba === k} className="px-2 py-0.5 text-[11px]" onClick={() => setAba(k)} data-aba-pecas={k}>
            {r} ({contagem[k]})
          </TabChip>
        ))}
      </div>

      {aba === 'jogadores' && (
        <Lista vazio={termo ? 'Nenhum jogador com esse nome.' : 'Nenhum jogador na mesa ainda.'}>
          {[
            ...jogadores.flatMap((c) => {
            const lit = Boolean(c.lightUntil && c.lightUntil > now)
            return [
              <Linha key={c.id} imagem={c.imageUrl} nome={c.name} sub={`Nível ${c.level} · PV ${c.hp.current}/${c.hp.max}`}>
                <Acoes
                  refType="character"
                  refId={c.id}
                  peca={{ label: c.name, kind: 'pc', imageUrl: c.imageUrl, refType: 'character', refId: c.id }}
                  extra={
                    <>
                      <Button variant={lit ? 'good' : 'ghost'} className="px-1.5 py-0.5 text-[10px]" onClick={() => toggleTorch(c)}>
                        {lit ? 'luz acesa' : 'luz'}
                      </Button>
                      <Link to={`/t/${tableCode}?ficha=${c.id}`} className="text-[10px] text-orange-300 hover:text-white" data-abrir-ficha>
                        ficha
                      </Link>
                    </>
                  }
                />
              </Linha>,
              ...doDono(c.id).map((x) => linhaDoCompanheiro(x)),
            ]
            }),
            ...semDono.map((x) => linhaDoCompanheiro(x)),
          ]}
        </Lista>
      )}

      {aba === 'npcs' &&
        (npcsItens.length === 0 ? (
          <p className="text-xs text-orange-300/50">{termo ? 'Nenhum NPC com esse nome.' : 'Nenhum NPC ainda — crie na aba NPCs do painel.'}</p>
        ) : (
          <ArvoreDePastas
            itens={npcsItens}
            pastas={todasAsPastas(npcsItens.map((x) => (x.tipo === 'ficha' ? x.c.folder : x.n.folder)))}
            pastaDe={(x) => (x.tipo === 'ficha' ? x.c.folder : x.n.folder)}
            rotulo={(x) => (x.tipo === 'ficha' ? x.c.name : x.n.name)}
            chave={(x) => (x.tipo === 'ficha' ? `c:${x.c.id}` : `n:${x.n.id}`)}
            lembrarAbertasEm={`mesa-ninja:pastas-pecas-npcs:${tableId}`}
            onMoverPasta={async (de, para) => {
              await Promise.all([moverPasta(tableId, 'npcs', npcs, de, para), moverPasta(tableId, 'characters', fichasNpc, de, para)])
            }}
            classeDosItens="flex flex-col gap-1"
            renderItem={(x) =>
              x.tipo === 'ficha' ? (
                <Linha imagem={x.c.imageUrl} nome={x.c.name} sub={`ficha completa · nível ${x.c.level}`}>
                  <Acoes
                    refType="character"
                    refId={x.c.id}
                    peca={{ label: x.c.name, kind: 'npc', imageUrl: x.c.imageUrl, refType: 'character', refId: x.c.id }}
                    extra={
                      <Link to={`/t/${tableCode}?ficha=${x.c.id}`} className="text-[10px] text-orange-300 hover:text-white">
                        ficha
                      </Link>
                    }
                  />
                </Linha>
              ) : (
                <Linha imagem={x.n.imageUrl} nome={x.n.name} sub={`CA ${x.n.armorClass} · PV ${x.n.hp.current}/${x.n.hp.max}`}>
                  <Acoes refType="npc" refId={x.n.id} peca={{
                      label: x.n.name,
                      kind: 'monster',
                      imageUrl: x.n.imageUrl,
                      refType: 'npc',
                      refId: x.n.id,
                      // Invocação grande nasce grande no mapa.
                      squares: x.n.summonSize ? quadradosDoTamanho(x.n.summonSize) : undefined,
                    }} />
                </Linha>
              )
            }
          />
        ))}

      {aba === 'bestiario' && (
        <>
          <div className="flex flex-wrap gap-1">
            {(['todos', 'monster', 'animal', 'summon', 'boss', 'npc'] as const).map((k) => (
              <button
                key={k}
                onClick={() => setTipoDaCriatura(k)}
                className={`rounded-sm border px-1.5 py-0.5 text-[10px] ${tipoDaCriatura === k ? 'border-[color:var(--orange)] text-white' : 'border-[color:var(--line)] text-orange-300'}`}
                data-tipo-criatura={k}
              >
                {k === 'todos' ? 'todos' : CREATURE_KIND_LABELS[k]}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-orange-400/50">"Pôr no mapa" cria o NPC da criatura e a peça de uma vez.</p>
          {bichos.length === 0 ? (
            <p className="text-xs text-orange-300/50">{termo ? 'Nenhuma criatura com esse nome.' : 'Nenhuma criatura desse tipo no bestiário.'}</p>
          ) : (
            <ArvoreDePastas
              itens={bichos}
              pastas={todasAsPastas(bichos.map((e) => e.folder))}
              pastaDe={(e) => e.folder}
              rotulo={(e) => e.name}
              chave={(e) => e.id}
              lembrarAbertasEm={`mesa-ninja:pastas-pecas-bestiario:${tableId}`}
              onMoverPasta={(de, para) => moverPasta(tableId, 'bestiary', criaturas, de, para)}
              classeDosItens="flex flex-col gap-1"
              renderItem={(e) => (
                <Linha imagem={e.imageUrl} nome={e.name} sub={`${CREATURE_KIND_LABELS[e.kind]} · CA ${e.armorClass} · PV ${e.hp.max}`}>
                  <span className="ml-auto flex gap-1">
                    <Button variant="primary" className="px-1.5 py-0.5 text-[10px]" onClick={() => colocar({ tipo: 'criatura', criatura: e, oculta })} data-por-no-mapa>
                      pôr no mapa
                    </Button>
                    <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" onClick={() => bandeja({ tipo: 'criatura', criatura: e, oculta })}>
                      bandeja
                    </Button>
                  </span>
                </Linha>
              )}
            />
          )}
        </>
      )}

      {aba === 'soltas' && <PecasSoltas prontas={pecasProntas} oculta={oculta} colocar={colocar} />}

      {aba === 'mapa' && (
        <Lista vazio="Nada na cena ainda.">
          {naCena.map((t) => (
            <Linha key={t.id} imagem={t.imageUrl} nome={nomeDaPeca(t)} sub={SCENE_TOKEN_LABELS[t.kind]}>
              <span className="ml-auto flex flex-wrap items-center justify-end gap-1">
                <Estado t={t} />
                {t.onBoard === false ? (
                  <Button variant="primary" className="px-1.5 py-0.5 text-[10px]" onClick={() => colocar({ tipo: 'existente', tokenId: t.id, oculta: Boolean(t.oculta) })}>
                    pôr no mapa
                  </Button>
                ) : (
                  <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" onClick={() => localizar(t.id)}>
                    localizar
                  </Button>
                )}
                <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" onClick={() => updateToken(t.id, { oculta: !t.oculta })} data-alternar-oculta>
                  <Icone nome={t.oculta ? 'olho' : 'olhoFechado'} />
                  {t.oculta ? 'revelar' : 'ocultar'}
                </Button>
                <Select value={t.squares ?? 1} onChange={(e) => updateToken(t.id, { squares: Number(e.target.value) })} className="w-24 px-1 py-0.5 text-[10px]">
                  {CREATURE_SIZES.map((s) => (
                    <option key={s.key} value={s.squares}>
                      {s.label}
                    </option>
                  ))}
                </Select>
                <GiroDaPeca
                  rotation={t.rotation}
                  onPreview={(r) => girarAoVivo?.(t.id, r)}
                  onCommit={(r) => updateToken(t.id, { rotation: r })}
                />
                {t.onBoard !== false && (
                  <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" onClick={() => updateToken(t.id, { onBoard: false })}>
                    recolher
                  </Button>
                )}
                <button className="text-[10px] text-red-400 hover:text-red-200" onClick={() => removeToken(t.id)}>
                  remover
                </button>
              </span>
            </Linha>
          ))}
        </Lista>
      )}

      {arte}
    </div>
  )
}

function Estado({ t }: { t?: SceneToken }) {
  if (!t) return <span className="text-[10px] text-orange-400/40">fora</span>
  if (t.onBoard === false) return <span className="text-[10px] text-amber-300">na bandeja{t.oculta ? ' · oculta' : ''}</span>
  if (t.oculta) return <span className="text-[10px] text-sky-300" data-estado-peca="oculta">no mapa · oculta</span>
  return <span className="text-[10px] text-emerald-300" data-estado-peca="visivel">no mapa</span>
}

function Lista({ vazio, children }: { vazio: string; children: ReactNode[] }) {
  if (children.length === 0) return <p className="text-xs text-orange-300/50">{vazio}</p>
  return <div className="flex flex-col gap-1">{children}</div>
}

function Linha({ imagem, nome, sub, children }: { imagem?: string; nome: string; sub?: string; children: ReactNode }) {
  return (
    <div className="well flex flex-wrap items-center gap-2 rounded-sm px-2 py-1 text-xs" data-linha-peca={nome}>
      <Avatar url={imagem} name={nome} size={24} />
      <span className="min-w-0">
        <span className="block truncate text-orange-100">{nome}</span>
        {sub && <span className="block text-[10px] text-orange-400/50">{sub}</span>}
      </span>
      {children}
    </div>
  )
}

/** Peças sem ficha: cenário, armadilha, um capanga qualquer — e as prontas da biblioteca. */
function PecasSoltas({ prontas, oculta, colocar }: { prontas: SceneLibraryItem[]; oculta: boolean; colocar: (a: AlvoDeColocar) => void }) {
  const [nome, setNome] = useState('')
  const [url, setUrl] = useState('')
  const [tipo, setTipo] = useState<SceneTokenKind>('monster')
  const [quadrados, setQuadrados] = useState(1)
  const tipos = useMemo(() => (Object.keys(SCENE_TOKEN_LABELS) as SceneTokenKind[]).filter((k) => k !== 'companion'), [])
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <Input placeholder="Nome da peça" value={nome} onChange={(e) => setNome(e.target.value)} className="w-36 py-1 text-xs" />
        <Input placeholder="URL da imagem" value={url} onChange={(e) => setUrl(e.target.value)} onBlur={() => setUrl(normalizeImageUrl(url) ?? '')} className="w-48 py-1 text-xs" />
        <Select value={tipo} onChange={(e) => setTipo(e.target.value as SceneTokenKind)} className="w-28 py-1 text-xs">
          {tipos.map((k) => (
            <option key={k} value={k}>
              {SCENE_TOKEN_LABELS[k]}
            </option>
          ))}
        </Select>
        <Select value={quadrados} onChange={(e) => setQuadrados(Number(e.target.value))} className="w-28 py-1 text-xs">
          {CREATURE_SIZES.map((s) => (
            <option key={s.key} value={s.squares}>
              {s.label}
            </option>
          ))}
        </Select>
        <Button
          variant="primary"
          className="py-1 text-xs"
          disabled={!nome.trim()}
          onClick={() => {
            colocar({ tipo: 'nova', peca: { label: nome.trim(), kind: tipo, imageUrl: normalizeImageUrl(url), squares: quadrados }, oculta })
            setNome('')
            setUrl('')
          }}
        >
          Criar e pôr no mapa
        </Button>
      </div>
      {prontas.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wide text-orange-400/60">Prontas da biblioteca</span>
          {prontas.map((i) => (
            <Linha key={i.id} imagem={i.imageUrl} nome={i.label}>
              <Button
                variant="primary"
                className="ml-auto px-1.5 py-0.5 text-[10px]"
                onClick={() => colocar({ tipo: 'nova', peca: { label: i.label, kind: i.tokenKind ?? 'monster', imageUrl: i.imageUrl }, oculta })}
              >
                pôr no mapa
              </Button>
            </Linha>
          ))}
        </div>
      )}
    </div>
  )
}
