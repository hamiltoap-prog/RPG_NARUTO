import { useEffect, useMemo, useState } from 'react'
import { Avatar, Badge, Button, Card, Input, SectionTitle, Select, TabChip, Textarea } from '../ui'
import { CartaDoBingo } from './CartaDoBingo'
import { GRUPOS_DO_ALVO, useAlvosDoBingo, type AlvoDoBingo } from '../../hooks/useAlvosDoBingo'
import {
  atualizarCartasDoAlvo,
  entregarCarta,
  listenPerfisBingo,
  listenTodasAsCartas,
  salvarPerfilBingo,
  tirarCarta,
} from '../../lib/store'
import {
  EIXOS,
  NOME_DO_EIXO,
  PAISES_DO_BINGO,
  VILAS_DO_BINGO,
  bonusDosEixos,
  ehEstrategista,
  montarCarta,
  notaDoBonus,
  vilaDoBingo,
  type CartaNoBingoBook,
  type EixoBingo,
  type PerfilBingo,
  type RelacaoBingo,
} from '../../lib/bingo'
import type { GameTable } from '../../types'

/**
 * O Bingo Book visto pelo mestre: escolhe um alvo (personagem, NPC ou
 * criatura), preenche o perfil (país, vila, notas, relações, correções do
 * gráfico), vê a carta como ela vai ficar e entrega, atualiza ou tira de
 * quem tem.
 */
export function PainelDoBingoBook({ table }: { table: GameTable }) {
  const { alvos, characters } = useAlvosDoBingo(table.id)
  const [perfis, setPerfis] = useState<PerfilBingo[]>([])
  const [cartas, setCartas] = useState<CartaNoBingoBook[]>([])
  const [busca, setBusca] = useState('')
  const [escolhido, setEscolhido] = useState<string | null>(null)
  useEffect(() => listenPerfisBingo(table.id, setPerfis), [table.id])
  useEffect(() => listenTodasAsCartas(table.id, setCartas), [table.id])

  const filtrados = useMemo(() => {
    const b = busca.trim().toLowerCase()
    return b ? alvos.filter((a) => a.nome.toLowerCase().includes(b)) : alvos
  }, [alvos, busca])
  const alvo = alvos.find((a) => a.chave === escolhido)
  const jogadores = characters.filter((c) => !c.isNPC)

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]" data-painel-bingo>
      <Card className="flex max-h-[75vh] flex-col gap-2 overflow-hidden p-3">
        <SectionTitle>Bingo Book</SectionTitle>
        <p className="text-[11px] text-orange-300/70">
          Escolha alguém para montar a carta. Ela é uma <b>foto</b>: o jogador guarda o que descobriu, até você atualizar.
        </p>
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Procurar…" className="text-sm" data-busca-bingo />
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {GRUPOS_DO_ALVO.map((g) => {
            const doGrupo = filtrados.filter((a) => a.grupo === g)
            if (doGrupo.length === 0) return null
            return (
              <div key={g} className="mb-2">
                <p className="mb-1 text-[10px] uppercase tracking-wider text-orange-400/60">{g}</p>
                {doGrupo.map((a) => {
                  const quantas = cartas.filter((c) => c.alvo === a.chave).length
                  const temPerfil = perfis.some((p) => p.id === a.chave)
                  return (
                    <button
                      key={a.chave}
                      type="button"
                      onClick={() => setEscolhido(a.chave)}
                      className={`flex w-full items-center gap-2 rounded-sm px-1.5 py-1 text-left text-sm hover:bg-white/5 ${escolhido === a.chave ? 'bg-white/10' : ''}`}
                      data-alvo-bingo={a.chave}
                    >
                      <Avatar url={a.retrato} name={a.nome} size={26} />
                      <span className="min-w-0 flex-1 truncate">{a.nome}</span>
                      {temPerfil && <span className="text-[10px] text-emerald-300/80" title="Perfil preenchido">●</span>}
                      {quantas > 0 && <Badge>{quantas}</Badge>}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </Card>

      {alvo ? (
        <EditorDaCarta
          key={alvo.chave}
          tableId={table.id}
          alvo={alvo}
          alvos={alvos}
          perfil={perfis.find((p) => p.id === alvo.chave)}
          cartas={cartas.filter((c) => c.alvo === alvo.chave)}
          jogadores={jogadores}
        />
      ) : (
        <Card className="flex items-center justify-center p-6 text-center text-sm text-orange-300/70">
          Escolha alguém na lista. Todos da mesa podem virar carta: personagens, NPCs e criaturas do bestiário.
        </Card>
      )}
    </div>
  )
}

function EditorDaCarta({
  tableId,
  alvo,
  alvos,
  perfil,
  cartas,
  jogadores,
}: {
  tableId: string
  alvo: AlvoDoBingo
  alvos: AlvoDoBingo[]
  perfil: PerfilBingo | undefined
  cartas: CartaNoBingoBook[]
  jogadores: { id: string; name: string; ownerUid: string; classId: string }[]
}) {
  const [rascunho, setRascunho] = useState<PerfilBingo>(() => perfil ?? { id: alvo.chave })
  const [sujo, setSujo] = useState(false)
  const [verso, setVerso] = useState(false)
  const [para, setPara] = useState('')
  const [completa, setCompleta] = useState(false)
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(false)

  // Perfil mudou no banco (outra aba) e aqui não há edição pendente: acompanha.
  useEffect(() => {
    if (!sujo && perfil) setRascunho(perfil)
  }, [perfil, sujo])

  function mudar(patch: Partial<PerfilBingo>) {
    setRascunho((r) => ({ ...r, ...patch }))
    setSujo(true)
  }

  const quem = (chave: string) => {
    const a = alvos.find((x) => x.chave === chave)
    return a ? { nome: a.nome, retrato: a.retrato } : undefined
  }
  const previa = montarCarta(alvo.ficha, rascunho, true, quem)
  const automatico = bonusDosEixos(alvo.ficha)
  const relacoes = rascunho.relacoes ?? []
  const nomeDe = (id: string) => jogadores.find((j) => j.id === id)?.name ?? 'alguém'

  async function salvar() {
    const limpo: PerfilBingo = {
      ...rascunho,
      id: alvo.chave,
      relacoes: (rascunho.relacoes ?? []).filter((r) => r.alvo && r.alvo !== alvo.chave),
    }
    await salvarPerfilBingo(tableId, limpo)
    setSujo(false)
  }

  async function agir(f: () => Promise<string>) {
    setOcupado(true)
    setAviso('')
    try {
      if (sujo) await salvar()
      setAviso(await f())
    } catch (e) {
      setAviso(`Não deu: ${(e as Error).message}`)
    } finally {
      setOcupado(false)
    }
  }

  function entregar() {
    const j = jogadores.find((x) => x.id === para)
    if (!j) return
    void agir(async () => {
      const c = await entregarCarta(tableId, { alvo: alvo.chave, characterId: j.id, ownerUid: j.ownerUid, completa, origem: 'mestre' })
      return c ? `Carta de ${alvo.nome} entregue a ${j.name}${c.completa ? ' (completa)' : ''}.` : 'Não achei a ficha deste alvo.'
    })
  }

  function mudarRelacao(i: number, patch: Partial<RelacaoBingo>) {
    mudar({ relacoes: relacoes.map((r, k) => (k === i ? { ...r, ...patch } : r)) })
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_minmax(300px,420px)]" data-editor-bingo={alvo.chave}>
      <Card className="flex flex-col gap-3 p-3">
        <div className="flex items-center gap-2">
          <Avatar url={alvo.retrato} name={alvo.nome} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg text-orange-100">{alvo.nome}</p>
            <p className="text-[11px] text-orange-300/60">{alvo.grupo}</p>
          </div>
          <Button variant="primary" className="px-3 py-1 text-xs" disabled={!sujo} onClick={() => void salvar()} data-salvar-perfil>
            {sujo ? 'salvar perfil' : 'salvo'}
          </Button>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            País
            <Select
              value={rascunho.pais ?? ''}
              onChange={(e) => mudar({ pais: e.target.value || undefined })}
              data-perfil-pais
            >
              <option value="">— não identificado —</option>
              {PAISES_DO_BINGO.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.kanji} {p.nome}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            Vila
            <Select
              value={rascunho.vila ?? ''}
              onChange={(e) => {
                const v = vilaDoBingo(e.target.value)
                mudar({ vila: v?.id, ...(v && !rascunho.pais && v.paisId ? { pais: v.paisId } : {}) })
              }}
              data-perfil-vila
            >
              <option value="">— não identificada —</option>
              {VILAS_DO_BINGO.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nome}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            Patente
            <Input value={rascunho.patente ?? ''} onChange={(e) => mudar({ patente: e.target.value })} placeholder={alvo.ficha.patente ?? 'Genin, Chunin, Nukenin…'} data-perfil-patente />
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            Especialidade
            <Input value={rascunho.especialidade ?? ''} onChange={(e) => mudar({ especialidade: e.target.value })} placeholder={alvo.ficha.especialidade ?? 'Sensor, médico, marionetista…'} data-perfil-especialidade />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-xs text-orange-300/70">
          Notas do Bingo Book (o que se sabe dele — as notas da ficha do jogador nunca vão para a carta)
          <Textarea rows={3} maxLength={400} value={rascunho.notas ?? ''} onChange={(e) => mudar({ notas: e.target.value })} data-perfil-notas />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-orange-300/70">Relações próximas (as 3 primeiras aparecem na carta)</span>
          {relacoes.map((r, i) => (
            <div key={i} className="flex flex-wrap gap-1.5" data-relacao-editor={i}>
              <Select value={r.alvo} onChange={(e) => mudarRelacao(i, { alvo: e.target.value })} className="min-w-0 flex-1 basis-40 text-sm">
                <option value="">— escolha —</option>
                {alvos
                  .filter((a) => a.chave !== alvo.chave)
                  .map((a) => (
                    <option key={a.chave} value={a.chave}>
                      {a.nome} ({a.grupo})
                    </option>
                  ))}
              </Select>
              <Input value={r.tipo} onChange={(e) => mudarRelacao(i, { tipo: e.target.value })} placeholder="irmão, sensei, rival…" className="w-36 text-sm" maxLength={30} />
              <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => mudar({ relacoes: relacoes.filter((_, k) => k !== i) })}>
                tirar
              </Button>
            </div>
          ))}
          <Button
            variant="secondary"
            className="self-start px-2 py-1 text-xs"
            onClick={() => mudar({ relacoes: [...relacoes, { alvo: '', tipo: '' }] })}
            data-nova-relacao
          >
            + relação
          </Button>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-orange-300/70">Gráfico — calculado da ficha (atributo + proficiência se treinado). Corrija à mão se quiser (1 a 5); vazio = automático.</span>
          <div className="flex flex-wrap gap-2">
            {EIXOS.map((e: EixoBingo) => (
              <label key={e} className="flex flex-col gap-0.5 text-[11px] text-orange-300/70">
                {NOME_DO_EIXO[e]}
                <Input
                  type="number"
                  step={0.5}
                  min={1}
                  max={5}
                  value={rascunho.grafico?.[e] ?? ''}
                  placeholder={String(notaDoBonus(automatico[e]))}
                  onChange={(ev) => {
                    const g = { ...rascunho.grafico }
                    const v = ev.target.value
                    if (v === '') delete g[e]
                    else g[e] = Number(v)
                    mudar({ grafico: g })
                  }}
                  className="w-20 text-sm"
                  data-ajuste-eixo={e}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="well flex flex-col gap-2 rounded-md p-2.5">
          <span className="text-xs font-semibold text-orange-200">Entregar carta</span>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={para} onChange={(e) => setPara(e.target.value)} className="min-w-0 flex-1 basis-40 text-sm" data-entregar-para>
              <option value="">— para quem? —</option>
              {jogadores.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name}
                  {ehEstrategista(j) ? ' (Estrategista)' : ''}
                </option>
              ))}
            </Select>
            <label className="flex items-center gap-1.5 text-xs text-orange-200/80">
              <input type="checkbox" checked={completa} onChange={(e) => setCompleta(e.target.checked)} data-carta-completa />
              completa (com a leitura de combate)
            </label>
            <Button variant="primary" className="px-3 py-1 text-xs" disabled={!para || ocupado} onClick={entregar} data-entregar-carta>
              entregar
            </Button>
          </div>
          {aviso && (
            <p className="text-xs text-orange-200" data-aviso-bingo>
              {aviso}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5" data-quem-tem>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-orange-300/70">Quem tem esta carta ({cartas.length})</span>
            {cartas.length > 0 && (
              <Button
                variant="secondary"
                className="px-2 py-1 text-xs"
                disabled={ocupado}
                onClick={() => void agir(async () => `${await atualizarCartasDoAlvo(tableId, alvo.chave)} carta(s) atualizada(s) com o que ${alvo.nome} é agora.`)}
                data-atualizar-todas
              >
                atualizar todas
              </Button>
            )}
          </div>
          {cartas.length === 0 && <p className="text-[11px] text-orange-300/50">Ninguém ainda.</p>}
          {cartas.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-2 text-xs" data-dono-carta={c.characterId}>
              <span className="min-w-0 flex-1 truncate text-orange-100">
                {nomeDe(c.characterId)}
                <span className="text-orange-300/60">
                  {' '}
                  · {c.completa ? 'completa' : 'frente'} · {c.origem === 'saber' ? 'pelo teste' : 'pelo mestre'} · {new Date(c.atualizadaEm).toLocaleDateString('pt-BR')}
                </span>
              </span>
              {!c.completa && (
                <Button
                  variant="ghost"
                  className="px-2 py-0.5 text-xs"
                  disabled={ocupado}
                  onClick={() =>
                    void agir(async () => {
                      await entregarCarta(tableId, { alvo: c.alvo, characterId: c.characterId, ownerUid: c.ownerUid, completa: true, origem: c.origem })
                      return `${nomeDe(c.characterId)} agora tem a carta completa.`
                    })
                  }
                >
                  completar
                </Button>
              )}
              <Button
                variant="ghost"
                className="px-2 py-0.5 text-xs text-red-300"
                disabled={ocupado}
                onClick={() => void agir(async () => (await tirarCarta(tableId, c.id), `Carta tirada de ${nomeDe(c.characterId)}.`))}
                data-tirar-carta
              >
                tirar
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-orange-300/70">Prévia (como está agora)</span>
          <div className="flex gap-1">
            <TabChip active={!verso} className="px-2 py-0.5 text-xs" onClick={() => setVerso(false)}>
              frente
            </TabChip>
            <TabChip active={verso} className="px-2 py-0.5 text-xs" onClick={() => setVerso(true)} data-previa-verso>
              verso
            </TabChip>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[420px]">
          <CartaDoBingo carta={previa} verso={verso} temCarta={() => true} />
        </div>
      </div>
    </div>
  )
}
