import { useEffect, useMemo, useState } from 'react'
import { Avatar, Badge, Button, Card, Input, SectionTitle, Select, TabChip, Textarea } from './ui'
import { SUMMON_BESTIARY } from '../data/summons'
import { FAUNA_DA_CASA } from '../data/faunaDaCasa'
import { newId } from '../lib/id'
import { ehLinkDoDrive, normalizeImageUrl } from '../lib/imageUrl'
import { AvisoDoDrive } from './AvisoDoDrive'
import { apagarTribo, createNPC, deleteBestiaryEntry, ligarInvocacao, listenBestiary, listenCharacters, moverParaPasta, moverPasta, saveBestiaryEntry } from '../lib/store'
import { acharTribo, tribosDaMesa } from '../lib/tribosDaMesa'
import { ArvoreDePastas, SelectDePasta } from './Pastas'
import { todasAsPastas } from '../lib/pastas'
import { npcDaCriatura } from '../lib/bestiario'
import { summonSize } from '../lib/summon'
import { ehImagemDoBestiario, especiesDaTribo, imagemDaInvocacao, nomeDaEspecie } from '../lib/especies'
import { EscolhaDaEspecie } from './EscolhaDaEspecie'
import { CriacaoRapidaDeCriatura } from './CriacaoRapidaDeCriatura'
import { CatalogoDaGente, CriacaoRapidaDeGente } from './GenteComum'
import { PASTA_DA_GENTE } from '../lib/genteComum'
import { TIPOS_DE_GENTE } from '../data/genteComum'
import { RANKS_DE_CRIATURA, familiaDoBicho, gerarCriatura, sortearJutsusDaCriatura } from '../lib/criaturaRapida'
import { EscolherJutsu } from './EscolherJutsu'
import { ELEMENTS } from '../lib/jutsuAccess'
import { WEAPONS } from '../data/equipment'
import { weaponFromCatalog } from '../lib/equipment'
import { TokenArtEditor } from './TokenArtEditor'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS, CREATURE_KIND_LABELS, SUMMON_RANKS, SUMMON_SIZES } from '../types'
import type {
  AttributeKey,
  BestiaryEntry,
  Character,
  Clan,
  CreatureKind,
  GameTable,
  SummonCreature,
  SummonSizeKey,
} from '../types'

type Aba = 'minhas' | 'manual'

/** Ficha que nasceu na aba Gente comum (e não no Bestiário). */
export function ehGenteComum(e: Pick<BestiaryEntry, 'sourceId'>): boolean {
  return Boolean(e.sourceId?.startsWith('gente:'))
}

/**
 * Bestiário.
 *
 * Duas camadas: as 17 tribos de invocação do manual, iguais em toda mesa e
 * só de leitura, e as criaturas que o mestre inventa, que ficam na mesa dele.
 * A ficha é a mesma para NPC, animal, monstro, chefe e invocação — muda o
 * rótulo e o quanto o mestre resolve preencher.
 *
 * Nada disso é visível ao grupo: a criatura só aparece para os jogadores
 * quando o mestre a põe na mesa, e aí ela vira um NPC como outro qualquer.
 */
export function BestiaryPanel({
  table,
  modo = 'bichos',
  clas,
}: {
  table: GameTable
  /** 'gente': a aba Gente comum — mesma ficha, outro catálogo e outra lista. */
  modo?: 'bichos' | 'gente'
  /** Clãs da mesa, para o ninja da gente comum. */
  clas?: readonly Clan[]
}) {
  const gente = modo === 'gente'
  const [aba, setAba] = useState<Aba>('minhas')
  const [todas, setTodas] = useState<BestiaryEntry[]>([])
  const [editando, setEditando] = useState<BestiaryEntry | null>(null)
  const [aviso, setAviso] = useState('')
  const [rapida, setRapida] = useState(false)
  /** Tipo e país que o catálogo mandou para a criação rápida. */
  const [inicialGente, setInicialGente] = useState<{ tipoId?: string; pais?: string }>({})

  useEffect(() => listenBestiary(table.id, setTodas), [table.id])
  // A gente comum mora no mesmo lugar do bestiário, mas cada aba mostra a sua.
  const entries = useMemo(() => todas.filter((e) => ehGenteComum(e) === gente), [todas, gente])
  // Quem pode ser o invocador de uma invocação com nome.
  const [personagens, setPersonagens] = useState<Character[]>([])
  useEffect(() => listenCharacters(table.id, setPersonagens), [table.id])
  const pastas = useMemo(() => todasAsPastas(entries.map((e) => e.folder)), [entries])

  function nova(base?: Partial<BestiaryEntry>): BestiaryEntry {
    return {
      id: newId(),
      tableId: table.id,
      kind: 'monster',
      name: '',
      description: '',
      armorClass: 12,
      hp: { current: 10, max: 10 },
      resistancePoints: 12,
      attackModifier: 3,
      attacksText: '',
      skills: '',
      specialFeatures: '',
      notes: '',
      chakra: { current: 0, max: 0 },
      createdAt: Date.now(),
      ...base,
    }
  }

  /**
   * Puxa uma tribo do manual para uma ficha editável, com o rank e o tamanho
   * escolhidos — pela mesma tabela de progressão da criação rápida
   * (lib/criaturaRapida): atributos, características e jutsus do rank.
   */
  function doManual(c: SummonCreature, rankIdx: number, size: SummonSizeKey, especieId?: string): BestiaryEntry {
    const r = SUMMON_RANKS[rankIdx]
    const ficha = gerarCriatura({ familiaId: c.id, especie: especieId, rank: r.rank, tamanho: size, kind: 'summon' })
    return nova(ficha ?? { kind: 'summon', sourceId: c.id, name: c.name, description: c.description })
  }

  /** Põe a criatura na mesa: vira NPC (ver `npcDaCriatura`), e aí o grupo passa a vê-la. */
  async function porNaMesa(e: BestiaryEntry) {
    const npc = npcDaCriatura(e, table.id)
    await createNPC(table.id, npc)
    const golpes = npc.attacks ?? []
    const levou = [
      `${golpes.length || 1} golpe(s)`,
      (e.jutsus ?? []).length > 0 ? `${e.jutsus!.length} jutsu(s)` : '',
      (e.weapons ?? []).length > 0 ? `${e.weapons!.length} arma(s)` : '',
    ].filter(Boolean)
    setAviso(
      `${e.name} entrou na mesa como NPC, oculto, com ${levou.join(', ')}. ` +
        'Marque "visível" na aba NPCs quando o grupo encontrar a criatura.',
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>{gente ? 'Gente comum' : 'Bestiário'}</SectionTitle>
          <div className="flex gap-1.5">
            <TabChip active={aba === 'minhas'} className="px-2.5 py-1 text-xs" onClick={() => setAba('minhas')} data-aba-minhas>
              {gente ? 'Minha gente' : 'Minhas criaturas'} ({entries.length})
            </TabChip>
            <TabChip active={aba === 'manual'} className="px-2.5 py-1 text-xs" onClick={() => setAba('manual')} data-aba-catalogo>
              {gente
                ? `Catálogo de tipos (${TIPOS_DE_GENTE.length})`
                : `Invocações e fauna (${SUMMON_BESTIARY.length + FAUNA_DA_CASA.length + tribosDaMesa().length})`}
            </TabChip>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-orange-400/60">
          {gente
            ? 'Comerciantes, ofícios, guardas, monges, ladrões de todo tamanho e ninjas à paisana, com o jeito de cada país. Só você vê esta aba: a pessoa aparece para o grupo quando você a põe na mesa.'
            : 'Só você vê esta aba. A criatura aparece para o grupo quando você a põe na mesa — ela vira um NPC, entra na lista de adversários e pode virar peça no mapa.'}
        </p>
        {aviso && <p className="text-xs text-emerald-300">{aviso}</p>}
      </Card>

      {aba === 'minhas' && (
        <>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() => setEditando(nova(gente ? { kind: 'npc', sourceId: 'gente:', folder: PASTA_DA_GENTE } : undefined))}
            >
              {gente ? '+ Nova pessoa' : '+ Nova criatura'}
            </Button>
            <Button variant="secondary" onClick={() => setRapida((v) => !v)} data-abrir-criacao-rapida>
              ⚡ Criação rápida
            </Button>
          </div>
          {rapida && gente && (
            <CriacaoRapidaDeGente
              key={`${inicialGente.tipoId}:${inicialGente.pais}`}
              clas={clas}
              inicial={inicialGente}
              onRevisar={(f) => {
                setEditando(nova(f))
                setRapida(false)
              }}
              onGuardarVarias={async (fichas) => {
                for (const f of fichas) await saveBestiaryEntry(table.id, nova(f))
                setAviso(`${fichas.length} fichas guardadas na pasta ${fichas[0]?.folder ?? PASTA_DA_GENTE}.`)
                setRapida(false)
              }}
              onFechar={() => setRapida(false)}
            />
          )}
          {rapida && !gente && (
            <CriacaoRapidaDeCriatura
              onGerar={(f) => {
                setEditando(nova(f))
                setRapida(false)
              }}
              onFechar={() => setRapida(false)}
            />
          )}
          {editando && (
            <FichaCriatura
              entry={editando}
              onCancel={() => setEditando(null)}
              onSave={async (e) => {
                await saveBestiaryEntry(table.id, e)
                // Nome ou rank mudou: a cópia na ficha do invocador acompanha.
                if (e.invocadorId) await ligarInvocacao(table.id, e, e.invocadorId)
                setEditando(null)
              }}
            />
          )}
          <ArvoreDePastas
            itens={entries}
            pastas={pastas}
            pastaDe={(e) => e.folder}
            rotulo={(e) => e.name}
            chave={(e) => e.id}
            lembrarAbertasEm={`mesa-ninja:pastas-bestiario:${table.id}`}
            onMoverPasta={(de, para) => moverPasta(table.id, 'bestiary', entries, de, para)}
            classeDosItens="grid gap-2 sm:grid-cols-2"
            renderItem={(e) => (
              <Card className="flex flex-col gap-2 p-3">
                <div className="flex items-start gap-2">
                  <Avatar url={e.imageUrl} name={e.name} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm uppercase tracking-[0.06em] text-white">{e.name}</p>
                    <p className="text-xs text-orange-400/60">
                      <Badge>{CREATURE_KIND_LABELS[e.kind]}</Badge>{' '}
                      <span className="ml-1">
                        CA {e.armorClass} · PV {e.hp.max} · PR {e.resistancePoints} · atq +{e.attackModifier}
                        {e.level ? ` · nv ${e.level}` : ''}
                      </span>
                    </p>
                  </div>
                </div>
                {e.description && <p className="line-clamp-3 text-xs text-orange-300/60">{e.description}</p>}
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button variant="good" className="px-2 py-0.5 text-[11px]" onClick={() => porNaMesa(e)}>
                    pôr na mesa
                  </Button>
                  <Button variant="secondary" className="px-2 py-0.5 text-[11px]" onClick={() => setEditando(e)}>
                    editar
                  </Button>
                  <SelectDePasta valor={e.folder} pastas={pastas} onMudar={(p) => void moverParaPasta(table.id, 'bestiary', e.id, p)} />
                  {(e.kind === 'summon' || e.invocadorId) && (
                    <Select
                      value={e.invocadorId ?? ''}
                      className="w-40 px-2 py-0.5 text-[11px]"
                      title="Quem invoca esta criatura (aparece na ficha dele, na aba de invocação)"
                      onChange={(ev) => void ligarInvocacao(table.id, e, ev.target.value || undefined)}
                      data-invocador
                    >
                      <option value="">sem invocador</option>
                      {personagens.map((c) => (
                        <option key={c.id} value={c.id}>
                          invocada por {c.name}
                        </option>
                      ))}
                    </Select>
                  )}
                  <button
                    className="text-[11px] text-red-400 hover:text-red-200"
                    onClick={async () => {
                      if (!window.confirm(`Remover ${e.name} ${gente ? 'da gente comum' : 'do bestiário'}?`)) return
                      if (e.invocadorId) await ligarInvocacao(table.id, e, undefined)
                      await deleteBestiaryEntry(table.id, e.id)
                    }}
                  >
                    remover
                  </button>
                </div>
              </Card>
            )}
          />
          {entries.length === 0 && !editando && (
            <p className="text-sm text-orange-300/50">
              {gente
                ? 'Ninguém guardado ainda. Use a criação rápida ou escolha um tipo no catálogo.'
                : 'Nenhuma criatura sua ainda. Crie uma do zero ou puxe uma tribo do manual na outra aba.'}
            </p>
          )}
        </>
      )}

      {aba === 'manual' && gente && (
        <CatalogoDaGente
          onCriar={(tipoId, pais) => {
            setInicialGente({ tipoId, pais })
            setRapida(true)
            setAba('minhas')
          }}
        />
      )}

      {aba === 'manual' && !gente && (
        <ManualList
          tableId={table.id}
          onUse={(c, r, t, especie) => {
            // A ficha é editada na aba das criaturas do mestre — sem esta
            // troca, o botão abriria um formulário invisível na outra aba.
            setEditando(doManual(c, r, t, especie))
            setAba('minhas')
          }}
        />
      )}
    </div>
  )
}

function ManualList({
  tableId,
  onUse,
}: {
  tableId: string
  onUse: (c: SummonCreature, rankIdx: number, size: SummonSizeKey, especie?: string) => void
}) {
  const [busca, setBusca] = useState('')
  const [rankIdx, setRankIdx] = useState(0)
  /** O manual tira CA, PR, bônus de ataque e dado de dano do TAMANHO, não da
   * tribo — então o tamanho é escolhido junto com o rank. */
  const [size, setSize] = useState<SummonSizeKey>('M')
  /** O bicho escolhido em cada tribo (Tigre ou Leão...). */
  const [especies, setEspecies] = useState<Record<string, string>>({})
  const filtrar = useMemo(() => {
    const t = busca.trim().toLowerCase()
    return (l: SummonCreature[]) => (t ? l.filter((c) => c.name.toLowerCase().includes(t) || c.summonType.toLowerCase().includes(t)) : l)
  }, [busca])
  // As 17 tribos do manual e, num bloco à parte, a fauna da casa (bichos
  // dos países do mundo que o manual não traz, no mesmo molde das tribos).
  const grupos = [
    { titulo: 'Tribos de invocação (manual)', lista: filtrar(SUMMON_BESTIARY) },
    { titulo: 'Fauna da casa', lista: filtrar(FAUNA_DA_CASA) },
    { titulo: 'Tribos da mesa', lista: filtrar(tribosDaMesa().map((t) => t.ficha)) },
  ].filter((g) => g.lista.length > 0)

  return (
    <div className="flex flex-col gap-3">
      <Card className="flex flex-wrap items-end gap-2 p-3">
        <Input placeholder="Buscar tribo..." value={busca} onChange={(e) => setBusca(e.target.value)} className="w-56" />
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          rank da invocação
          <Select value={rankIdx} onChange={(e) => setRankIdx(Number(e.target.value))} className="w-56">
            {SUMMON_RANKS.map((r, i) => (
              <option key={r.rank} value={i}>
                Rank {r.rank} · {r.title} · {r.dice} DV · {r.cost} chakra
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          tamanho
          <Select value={size} onChange={(e) => setSize(e.target.value as SummonSizeKey)} className="w-72">
            {SUMMON_SIZES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.name} · CA {t.acBonus >= 0 ? '+' : ''}{t.acBonus} · PR {t.resistancePoints} · atq +{t.attackBonus} · dano {t.damageDie}
              </option>
            ))}
          </Select>
        </label>
        <p className="basis-full text-[11px] text-orange-400/50">
          A tabela de Modificadores de Tamanho do manual é que define CA, Pontos de Resistência, Bônus de Ataque e Dado
          de Dano da invocação — por isso o tamanho vem antes da ficha.
        </p>
      </Card>
      {grupos.map((g) => (
      <div key={g.titulo} className="flex flex-col gap-2" data-grupo-tribos={g.titulo}>
      <p className="font-display text-xs uppercase tracking-[0.12em] text-orange-400/70">{g.titulo} ({g.lista.length})</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {g.lista.map((c) => (
          <Card key={c.id} className="flex flex-col gap-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-sm uppercase tracking-[0.06em] text-white">{c.name}</p>
              <Badge>{c.summonType}</Badge>
            </div>
            <EscolhaDaEspecie
              triboId={c.id}
              tamanho={size}
              especie={especies[c.id]}
              onEscolher={(id) => setEspecies((p) => ({ ...p, [c.id]: id }))}
            />
            <p className="text-xs text-orange-300/60">{c.description}</p>
            <p className="text-xs text-orange-400/60">
              DV {c.hitDie} · DC {c.chakraDie} · atq {c.attackModifier} · resist. {c.saves}
            </p>
            <details className="text-xs text-orange-300/60">
              <summary className="cursor-pointer text-orange-400/60">ficha completa</summary>
              <div className="mt-1 flex flex-col gap-1 whitespace-pre-line">
                {c.skills && <p><b className="text-orange-200">Perícias/sentidos:</b>{'\n'}{c.skills}</p>}
                {c.naturalWeapons && <p><b className="text-orange-200">Armas naturais:</b>{'\n'}{c.naturalWeapons}</p>}
                {c.specialFeatures && <p><b className="text-orange-200">Características:</b>{'\n'}{c.specialFeatures}</p>}
              </div>
            </details>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" className="self-start px-2 py-0.5 text-[11px]" onClick={() => onUse(c, rankIdx, size, especies[c.id])}>
                criar ficha desta tribo
              </Button>
              {g.titulo === 'Tribos da mesa' && (
                <button
                  className="text-[11px] text-red-400 hover:text-red-200"
                  data-apagar-tribo={c.id}
                  onClick={() => {
                    if (window.confirm(`Apagar a tribo ${c.name} desta mesa? As fichas já criadas dela continuam no bestiário.`))
                      void apagarTribo(tableId, c.id)
                  }}
                >
                  apagar tribo
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>
      </div>
      ))}
    </div>
  )
}

/**
 * Imagem padrão da invocação ao mudar tamanho ou espécie. Só troca se a
 * imagem atual também é do bestiário (ou não há nenhuma): arte que o mestre
 * colou à mão fica onde está.
 */
function imagemPadrao(d: BestiaryEntry, especie: string | undefined, tamanho: SummonSizeKey): Partial<BestiaryEntry> {
  if (!d.sourceId || (d.imageUrl && !ehImagemDoBestiario(d.imageUrl))) return {}
  const url = imagemDaInvocacao(d.sourceId, especie, tamanho)
  return url ? { imageUrl: url } : {}
}

/** "Tigre (Rank D · Soldado)" → "Leão (Rank D · Soldado)"; nome inventado pelo mestre fica. */
function trocarEspecieNoNome(d: BestiaryEntry, nova: string): string {
  const tribo = acharTribo(d.sourceId)
  if (!tribo) return d.name
  const antigo = nomeDaEspecie(tribo.name, tribo.id, d.especie)
  if (!d.name.startsWith(antigo)) return d.name
  return nomeDaEspecie(tribo.name, tribo.id, nova) + d.name.slice(antigo.length)
}

function FichaCriatura({
  entry,
  onSave,
  onCancel,
}: {
  entry: BestiaryEntry
  onSave: (e: BestiaryEntry) => Promise<void>
  onCancel: () => void
}) {
  const [d, setD] = useState<BestiaryEntry>(entry)
  const set = <K extends keyof BestiaryEntry>(k: K, v: BestiaryEntry[K]) => setD((p) => ({ ...p, [k]: v }))

  return (
    <Card className="flex flex-col gap-3 p-4">
      <SectionTitle>{entry.name ? `Editando ${entry.name}` : 'Nova criatura'}</SectionTitle>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs text-orange-400/60">
          nome
          <Input value={d.name} onChange={(e) => set('name', e.target.value)} placeholder="Zabuza, Lobo de Konoha..." />
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          tipo
          <Select value={d.kind} onChange={(e) => set('kind', e.target.value as CreatureKind)} className="w-36">
            {(Object.keys(CREATURE_KIND_LABELS) as CreatureKind[]).map((k) => (
              <option key={k} value={k}>
                {CREATURE_KIND_LABELS[k]}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-1 flex-col gap-1 text-xs text-orange-400/60">
          URL da arte
          <Input
            value={d.imageUrl ?? ''}
            onChange={(e) => set('imageUrl', e.target.value)}
            onBlur={() => set('imageUrl', normalizeImageUrl(d.imageUrl) ?? '')}
            placeholder="https://... (link do Drive também serve)"
          />
          {ehLinkDoDrive(d.imageUrl) && <AvisoDoDrive />}
        </label>
        {d.imageUrl && <Avatar url={d.imageUrl} name={d.name || '?'} size={44} />}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          [
            ['armorClass', 'CA'],
            ['resistancePoints', 'PR'],
            ['attackModifier', 'bônus de ataque'],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="flex flex-col gap-1 text-xs text-orange-400/60">
            {label}
            <Input type="number" value={d[k]} onChange={(e) => set(k, Number(e.target.value) || 0)} />
          </label>
        ))}
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          PV máximo
          <Input
            type="number"
            value={d.hp.max}
            onChange={(e) => {
              const max = Number(e.target.value) || 0
              set('hp', { current: max, max })
            }}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          nível
          <Input
            type="number"
            min={0}
            value={d.level ?? ''}
            placeholder="—"
            onChange={(e) => set('level', e.target.value === '' ? undefined : Number(e.target.value) || 0)}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          chakra
          <Input
            type="number"
            min={0}
            value={d.chakra?.max ?? 0}
            onChange={(e) => {
              const max = Number(e.target.value) || 0
              set('chakra', { current: max, max })
            }}
          />
        </label>
      </div>

      <div className="well flex flex-col gap-2 rounded-sm p-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <label className="flex flex-col gap-1 text-xs text-orange-400/60">
            tamanho (define CA, PR, ataque e dado de dano)
            <Select
              value={d.size ?? 'M'}
              onChange={(e) => {
                const chave = e.target.value as SummonSizeKey
                const t = summonSize(chave)
                setD({
                  ...d,
                  size: chave,
                  armorClass: 10 + t.acBonus,
                  resistancePoints: t.resistancePoints,
                  ...imagemPadrao(d, d.especie, chave),
                })
              }}
              className="w-72"
            >
              {SUMMON_SIZES.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.name} · CA {t.acBonus >= 0 ? '+' : ''}
                  {t.acBonus} · PR {t.resistancePoints} · atq +{t.attackBonus} · dano {t.damageDie}
                </option>
              ))}
            </Select>
          </label>
        </div>
        {d.sourceId && especiesDaTribo(d.sourceId).length > 0 && (
          <EscolhaDaEspecie
            triboId={d.sourceId}
            tamanho={d.size ?? 'M'}
            especie={d.especie}
            onEscolher={(id) => setD({ ...d, especie: id, ...imagemPadrao(d, id, d.size ?? 'M'), name: trocarEspecieNoNome(d, id) })}
          />
        )}
        <p className="font-display text-[11px] uppercase tracking-[0.12em] text-orange-400/60">
          Pontuações de atributo (valor bruto)
        </p>
        <p className="text-[11px] leading-relaxed text-orange-400/50">
          A invocação testa atributo e resistência com <b className="text-orange-300/70">1d4 + o valor bruto</b> (ex.:
          Força 15, e não o modificador +2) contra o <b className="text-orange-300/70">próprio PR</b> — é um subsistema
          separado do resto do manual. Preencha aqui e o app resolve o teste na aba Rolagens.
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ATTRIBUTE_KEYS.map((k) => (
            <label key={k} className="flex flex-col gap-0.5 text-[10px] text-orange-400/60">
              {ATTRIBUTE_LABELS[k].slice(0, 3).toUpperCase()}
              <Input
                type="number"
                value={d.attributes?.[k] ?? 10}
                onChange={(e) => {
                  const base = d.attributes ?? (Object.fromEntries(ATTRIBUTE_KEYS.map((a) => [a, 10])) as Record<AttributeKey, number>)
                  setD({ ...d, attributes: { ...base, [k]: Number(e.target.value) || 0 } })
                }}
                className="px-2 py-0.5 text-xs"
              />
            </label>
          ))}
        </div>
      </div>

      <FichaDaCriatura ficha={d} onChange={setD} />

      {(
        [
          ['description', 'Descrição'],
          ['attacksText', 'Ataques'],
          ['skills', 'Perícias e sentidos'],
          ['specialFeatures', 'Características especiais'],
          ['notes', 'Anotações (só suas)'],
        ] as const
      ).map(([k, label]) => (
        <label key={k} className="flex flex-col gap-1 text-xs text-orange-400/60">
          {label}
          <Textarea rows={k === 'description' || k === 'notes' ? 2 : 3} value={d[k]} onChange={(e) => set(k, e.target.value)} />
        </label>
      ))}

      <div className="flex gap-2">
        <Button variant="primary" disabled={!d.name.trim()} onClick={() => onSave(d)}>
          Guardar no bestiário
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </Card>
  )
}

/**
 * O que faz a criatura ter ficha, e não só números: jutsus, armas, tralha,
 * afinidade e a peça do mapa.
 *
 * Tudo aqui vai junto quando o mestre põe a criatura na mesa. O app **não
 * barra** por nível: quem decide se um bicho sabe jutsu é o mestre, não uma
 * regra de tela. O que ele faz é avisar quando o nível e o chakra contam
 * histórias diferentes — um bicho com jutsu e zero de chakra não lança nada.
 */
function FichaDaCriatura({ ficha, onChange }: { ficha: BestiaryEntry; onChange: (e: BestiaryEntry) => void }) {
  const [armaNome, setArmaNome] = useState('')

  const jutsus = ficha.jutsus ?? []
  const armas = ficha.weapons ?? []
  const golpes = ficha.attacks ?? []
  const mudarGolpe = (i: number, patch: Partial<NonNullable<BestiaryEntry['attacks']>[number]>) =>
    onChange({ ...ficha, attacks: golpes.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  const semChakra = jutsus.length > 0 && (ficha.chakra?.max ?? 0) === 0
  // Bicho com tabela de progressão (tribo do manual ou fauna da casa): dá
  // para sortear de novo os jutsus do rank, do tipo que a tabela manda.
  const familia = familiaDoBicho(ficha.sourceId)
  const rankDoNivel = ficha.level && ficha.level % 2 === 0 ? RANKS_DE_CRIATURA[ficha.level / 2 - 1] : undefined

  function addArma() {
    const cat = WEAPONS.find((w) => w.name === armaNome)
    if (!cat) return
    onChange({ ...ficha, weapons: [...armas, { ...weaponFromCatalog(cat), id: newId(), equipped: true }] })
    setArmaNome('')
  }

  return (
    <div className="well flex flex-col gap-3 rounded-sm p-3">
      <p className="font-display text-[11px] uppercase tracking-[0.12em] text-orange-400/60">
        Ficha da criatura — vai junto quando ela entrar na mesa
      </p>

      {/* Golpes prontos (a gente comum sai com um por arma) */}
      {golpes.length > 0 && (
        <div className="flex flex-col gap-1.5" data-golpes-prontos>
          <p className="text-xs text-orange-400/60">Golpes prontos — nome, bônus para acertar e dano (já com o atributo)</p>
          {golpes.map((a, i) => (
            <div key={a.id} className="flex flex-wrap items-center gap-2 text-xs">
              <Input value={a.name} onChange={(e) => mudarGolpe(i, { name: e.target.value })} className="min-w-0 flex-1 px-2 py-0.5 text-xs" />
              <Input
                type="number"
                value={a.bonus}
                onChange={(e) => mudarGolpe(i, { bonus: Number(e.target.value) || 0 })}
                className="w-16 px-2 py-0.5 text-xs"
                title="bônus para acertar"
              />
              <Input value={a.damage} onChange={(e) => mudarGolpe(i, { damage: e.target.value })} className="w-24 px-2 py-0.5 text-xs" title="dano" />
              <button
                className="text-[11px] text-red-400 hover:text-red-200"
                onClick={() => onChange({ ...ficha, attacks: golpes.filter((_, j) => j !== i) })}
              >
                tirar
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Jutsus */}
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-orange-400/60">
          Jutsus {ficha.level ? `(nível ${ficha.level})` : ''}
        </p>
        {jutsus.map((j) => (
          <div key={j.id} className="flex flex-wrap items-center gap-2 rounded-sm border border-[color:var(--line)] px-2 py-1 text-xs">
            <span className="min-w-0 flex-1 break-words text-orange-100">{j.name}</span>
            {j.chakraCost && <span className="shrink-0 text-[11px] text-orange-400/60">{j.chakraCost}</span>}
            <button
              className="shrink-0 text-[11px] text-red-400 hover:text-red-200"
              onClick={() => onChange({ ...ficha, jutsus: jutsus.filter((x) => x.id !== j.id) })}
            >
              tirar
            </button>
          </div>
        ))}
        {familia && rankDoNivel && (
          <button
            className="self-start text-[11px] text-orange-300 underline decoration-dotted hover:text-white"
            data-sortear-jutsus
            onClick={() => onChange({ ...ficha, jutsus: sortearJutsusDaCriatura(Math.random, familia, rankDoNivel) })}
          >
            sortear outros jutsus (pela tabela do Rank {rankDoNivel})
          </button>
        )}
        <EscolherJutsu
          jaTem={jutsus.map((j) => j.name)}
          rotuloBotao="dar jutsu"
          onEscolher={(cat) =>
            onChange({
              ...ficha,
              jutsus: [
                ...jutsus,
                { id: newId(), name: cat.name, details: `${cat.classification} · ${cat.rank}`, chakraCost: cat.cost },
              ],
            })
          }
        />
        {semChakra && (
          <p className="text-[11px] text-amber-300/80">
            Esta criatura tem jutsu mas zero de chakra — na mesa ela não vai conseguir lançar nenhum. Ponha chakra
            acima, ou deixe assim de propósito se a mesa quiser que ela lance uma vez só.
          </p>
        )}
      </div>

      {/* Armas e tralha */}
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-orange-400/60">Armas e ferramentas — viram golpe na hora de agir</p>
        {armas.map((w) => (
          <div key={w.id} className="flex flex-wrap items-center gap-2 rounded-sm border border-[color:var(--line)] px-2 py-1 text-xs">
            <span className="min-w-0 flex-1 break-words text-orange-100">
              {w.name} <span className="text-orange-400/60">· {w.damage}</span>
            </span>
            <button
              className="shrink-0 text-[11px] text-red-400 hover:text-red-200"
              onClick={() => onChange({ ...ficha, weapons: armas.filter((x) => x.id !== w.id) })}
            >
              tirar
            </button>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-1.5">
          <Select value={armaNome} onChange={(e) => setArmaNome(e.target.value)} className="min-w-0 flex-1 px-2 py-0.5 text-xs">
            <option value="">Escolha uma arma do catálogo...</option>
            {WEAPONS.map((w) => (
              <option key={w.name} value={w.name}>
                {w.name} · {w.damage} {w.damageType}
              </option>
            ))}
          </Select>
          <Button variant="secondary" className="px-2 py-0.5 text-[11px]" disabled={!armaNome} onClick={addArma}>
            dar arma
          </Button>
        </div>
        <label className="flex flex-col gap-1 text-xs text-orange-400/60">
          o que mais ela carrega (espólio, tralha)
          <Textarea
            rows={2}
            value={ficha.gearText ?? ''}
            placeholder="Pergaminho selado, 200 ryo, um frasco de veneno"
            onChange={(e) => onChange({ ...ficha, gearText: e.target.value })}
          />
        </label>
      </div>

      {/* Afinidade e peça */}
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-xs text-orange-400/60">Afinidade elemental (Vantagem Elemental vale nos dois sentidos)</p>
          <div className="flex flex-wrap gap-1">
            {ELEMENTS.map((el) => {
              const tem = (ficha.elements ?? []).includes(el)
              return (
                <button
                  key={el}
                  className={`rounded-sm border px-2 py-0.5 font-display text-[10px] uppercase tracking-[0.08em] ${
                    tem
                      ? 'border-[color:var(--orange)] text-[color:var(--orange)]'
                      : 'border-[color:var(--line)] text-orange-400/50 hover:text-orange-200'
                  }`}
                  onClick={() =>
                    onChange({
                      ...ficha,
                      elements: tem ? (ficha.elements ?? []).filter((x) => x !== el) : [...(ficha.elements ?? []), el],
                    })
                  }
                >
                  {el}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <p className="text-xs text-orange-400/60">Peça no mapa</p>
          <TokenArtEditor ficha={ficha} compacto onGravar={(patch) => onChange({ ...ficha, ...patch })} />
        </div>
      </div>
    </div>
  )
}
