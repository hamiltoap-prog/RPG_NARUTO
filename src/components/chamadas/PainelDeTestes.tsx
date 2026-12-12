import { GRUPOS_DO_ALVO, useAlvosDoBingo, type AlvoDoBingo } from '../../hooks/useAlvosDoBingo'
import { ehEstrategista } from '../../lib/bingo'
import { useEffect, useMemo, useState } from 'react'
import { Badge, Button, Input, Select, TabChip, Textarea } from '../ui'
import { SKILLS } from '../../data/skills'
import { ARMORS, GEAR, WEAPONS } from '../../data/equipment'
import {
  CD_DO_NIVEL,
  CD_DO_SABER,
  NOME_DA_FAIXA,
  NOME_DO_NIVEL,
  chanceDeSaber,
  descreverAchados,
  fichasNaTela,
  type Chamada,
  type EspecialDaBusca,
  type ModoDoSaber,
  type NivelDeBusca,
  type SegredosDaChamada,
  type TipoDeChamada,
} from '../../lib/chamadas'
import {
  apagarChamada,
  cancelarChamada,
  criarChamada,
  listenChamadas,
  listenCharacters,
  listenScene,
  listenSegredosDasChamadas,
} from '../../lib/store'
import { newId } from '../../lib/id'
import type { Character, SceneToken } from '../../types'
import { Icone } from '../Icone'

/**
 * "O mestre manda rolar": o mestre escolhe o teste e para quem; o jogador
 * rola na tela dele. Aqui também se acompanha o que saiu.
 */
const PERICIAS_DE_BUSCA = ['Investigação', 'Percepção', 'Sobrevivência', 'Prestidigitação', 'Natureza', 'Medicina', 'Ofícios']
const STATUS: Record<Chamada['status'], { texto: string; tom: 'default' | 'good' | 'bad' | 'warn' }> = {
  aguardando: { texto: 'esperando rolar', tom: 'warn' },
  rolando: { texto: 'rolando', tom: 'warn' },
  resolvida: { texto: 'saiu', tom: 'good' },
  distribuindo: { texto: 'guardando', tom: 'warn' },
  concluida: { texto: 'feito', tom: 'good' },
  cancelada: { texto: 'cancelada', tom: 'bad' },
}
const NOMES_DO_CATALOGO = [...WEAPONS, ...ARMORS, ...GEAR].map((i) => i.name)

export function PainelDeTestes({ tableId }: { tableId: string }) {
  const [fichas, setFichas] = useState<Character[]>([])
  const [pecas, setPecas] = useState<SceneToken[]>([])
  const [chamadas, setChamadas] = useState<Chamada[]>([])
  const [segredos, setSegredos] = useState<SegredosDaChamada[]>([])

  useEffect(() => listenCharacters(tableId, setFichas), [tableId])
  useEffect(() => listenScene(tableId, (c) => setPecas(c?.tokens ?? [])), [tableId])
  useEffect(() => listenChamadas(tableId, setChamadas), [tableId])
  useEffect(() => listenSegredosDasChamadas(tableId, setSegredos), [tableId])

  const jogadores = useMemo(() => fichas.filter((f) => !f.isNPC && f.ownerUid), [fichas])
  const naTela = useMemo(() => fichasNaTela(pecas), [pecas])
  const { alvos: alvosDoBingo } = useAlvosDoBingo(tableId)

  return (
    <div className="flex flex-col gap-4">
      <NovoTeste tableId={tableId} jogadores={jogadores} naTela={naTela} alvosDoBingo={alvosDoBingo} />
      <ListaDeTestes tableId={tableId} chamadas={chamadas} segredos={segredos} />
    </div>
  )
}

function NovoTeste({
  tableId,
  jogadores,
  naTela,
  alvosDoBingo,
}: {
  tableId: string
  jogadores: Character[]
  naTela: Set<string>
  alvosDoBingo: AlvoDoBingo[]
}) {
  const [tipo, setTipo] = useState<TipoDeChamada>('busca')
  const [quem, setQuem] = useState<string[]>([])
  const [titulo, setTitulo] = useState('')
  const [cd, setCd] = useState<number>(CD_DO_NIVEL.simples)
  // Busca
  const [nivel, setNivel] = useState<NivelDeBusca>('simples')
  const [pericia, setPericia] = useState('Investigação')
  const [especiais, setEspeciais] = useState<EspecialDaBusca[]>([])
  const [informacao, setInformacao] = useState('')
  // Saber
  const [modo, setModo] = useState<ModoDoSaber>('sorte')
  const [pericias, setPericias] = useState<string[]>([])
  const [outra, setOutra] = useState('')
  const [textoSim, setTextoSim] = useState('')
  const [textoNao, setTextoNao] = useState('')
  // Saber: a carta do Bingo Book que o teste vale (opcional).
  const [bingo, setBingo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState('')

  // Quem está na tela aparece primeiro.
  const ordenados = useMemo(
    () => [...jogadores].sort((a, b) => Number(naTela.has(b.id)) - Number(naTela.has(a.id)) || a.name.localeCompare(b.name)),
    [jogadores, naTela],
  )

  function trocarTipo(t: TipoDeChamada) {
    setTipo(t)
    setCd(t === 'busca' ? CD_DO_NIVEL[nivel] : CD_DO_SABER)
  }
  function trocarNivel(n: NivelDeBusca) {
    setNivel(n)
    setCd(CD_DO_NIVEL[n])
  }
  function alternar<T>(lista: T[], item: T): T[] {
    return lista.includes(item) ? lista.filter((x) => x !== item) : [...lista, item]
  }
  function addOutra() {
    const p = outra.trim()
    if (p && !pericias.includes(p)) setPericias([...pericias, p])
    setOutra('')
  }

  const cartaEmJogo = alvosDoBingo.find((a) => a.chave === bingo)

  async function mandar() {
    const alvos = jogadores.filter((j) => quem.includes(j.id))
    if (alvos.length === 0) return
    setEnviando(true)
    setAviso('')
    try {
      const tituloFinal =
        titulo.trim() || (tipo === 'busca' ? 'Vasculhe o lugar' : 'Você sabe algo sobre isso?')
      for (const ficha of alvos) {
        await criarChamada(
          tableId,
          {
            tipo,
            characterId: ficha.id,
            characterName: ficha.name,
            ownerUid: ficha.ownerUid,
            titulo: tituloFinal,
            ...(tipo === 'busca'
              ? { nivel, pericia }
              : { modo, ...(modo === 'pericias' ? { pericias } : {}) }),
          },
          tipo === 'busca'
            ? {
                cd,
                especiais: especiais.filter((e) => e.nome.trim()),
                ...(nivel !== 'simples' && informacao.trim() ? { informacao: informacao.trim() } : {}),
              }
            : {
                cd,
                ...(textoSim.trim() ? { textoSim: textoSim.trim() } : {}),
                ...(textoNao.trim() ? { textoNao: textoNao.trim() } : {}),
                ...(cartaEmJogo ? { bingo: { alvo: cartaEmJogo.chave, nome: cartaEmJogo.nome } } : {}),
              },
        )
      }
      setAviso(`Pedido enviado para ${alvos.map((a) => a.name).join(', ')}.`)
      setTitulo('')
      setEspeciais([])
      setInformacao('')
      setTextoSim('')
      setTextoNao('')
      setBingo('')
    } catch (e) {
      setAviso(`Não deu para enviar: ${(e as Error).message}`)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div data-novo-teste className="plaque flex flex-col gap-3 rounded-lg p-3">
      <div className="flex flex-wrap gap-1.5">
        <TabChip data-tipo-teste="busca" active={tipo === 'busca'} onClick={() => trocarTipo('busca')}>
          <Icone nome="lupa" /> Busca
        </TabChip>
        <TabChip data-tipo-teste="saber" active={tipo === 'saber'} onClick={() => trocarTipo('saber')}>
          <Icone nome="interrogacao" /> Sabe ou não sabe
        </TabChip>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs text-orange-300/70">Quem rola</span>
        {ordenados.length === 0 && <span className="text-xs text-orange-300/50">Nenhum personagem de jogador na mesa.</span>}
        <div className="flex flex-wrap gap-1.5">
          {ordenados.map((j) => (
            <TabChip
              key={j.id}
              data-quem-rola={j.name}
              active={quem.includes(j.id)}
              className="px-2 py-1 text-xs"
              onClick={() => setQuem(alternar(quem, j.id))}
              title={naTela.has(j.id) ? 'Está à vista no mapa' : 'Fora do mapa'}
            >
              {naTela.has(j.id) ? '● ' : ''}
              {j.name}
            </TabChip>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1 text-xs text-orange-300/70">
        O que o jogador lê
        <Input
          data-titulo-teste
          value={titulo}
          maxLength={140}
          placeholder={tipo === 'busca' ? 'Vasculhar a cabana do pescador' : 'Você reconhece este selo?'}
          onChange={(e) => setTitulo(e.target.value)}
        />
      </label>

      {tipo === 'busca' ? (
        <>
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex gap-1">
              {(['simples', 'media', 'avancada'] as const).map((n) => (
                <TabChip key={n} data-nivel-busca={n} active={nivel === n} className="px-2 py-1 text-xs" onClick={() => trocarNivel(n)}>
                  {NOME_DO_NIVEL[n].replace('Busca ', '')}
                </TabChip>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-xs text-orange-300/70">
              Perícia
              <Select data-pericia-busca value={pericia} onChange={(e) => setPericia(e.target.value)} className="w-40">
                {[...PERICIAS_DE_BUSCA, ...SKILLS.map((s) => s.name).filter((n) => !PERICIAS_DE_BUSCA.includes(n))].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-orange-300/70">
              CD
              <Input data-cd-teste type="number" value={cd} onChange={(e) => setCd(Number(e.target.value) || 10)} className="w-16" />
            </label>
          </div>
          <p className="text-[11px] text-orange-300/50">
            {nivel === 'simples'
              ? 'Lugar banal: kunais, rações, coisas de até 50 ryo e algumas moedas.'
              : nivel === 'media'
                ? 'Lugar melhor: pode ter coisas de até 300 ryo. Dado alto puxa o melhor.'
                : 'Lugar valioso: até 1000 ryo no sorteio. Dado ruim ainda acha só coisa banal.'}
          </p>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-orange-300/70">Itens especiais (você deixa à mão)</span>
            {especiais.map((e, i) => (
              <div key={e.id} data-especial className="flex flex-wrap items-center gap-1.5">
                <Input
                  data-especial-nome
                  list="catalogo-de-itens"
                  value={e.nome}
                  placeholder="Pergaminho selado"
                  onChange={(ev) => setEspeciais(especiais.map((x, j) => (j === i ? { ...x, nome: ev.target.value } : x)))}
                  className="min-w-0 flex-1"
                />
                <Input
                  type="number"
                  value={e.quantidade}
                  onChange={(ev) =>
                    setEspeciais(especiais.map((x, j) => (j === i ? { ...x, quantidade: Math.max(1, Number(ev.target.value) || 1) } : x)))
                  }
                  className="w-14"
                />
                <Select
                  data-especial-quando
                  value={e.quando}
                  onChange={(ev) =>
                    setEspeciais(especiais.map((x, j) => (j === i ? { ...x, quando: ev.target.value as EspecialDaBusca['quando'] } : x)))
                  }
                  className="w-32"
                >
                  <option value="sucesso">com sucesso</option>
                  <option value="bom">com bom achado</option>
                  <option value="otimo">só no excelente</option>
                </Select>
                <Button variant="ghost" className="px-2" onClick={() => setEspeciais(especiais.filter((_, j) => j !== i))}>
                  <Icone nome="fechar" titulo="Tirar" />
                </Button>
              </div>
            ))}
            <datalist id="catalogo-de-itens">
              {NOMES_DO_CATALOGO.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
            <Button
              variant="secondary"
              data-add-especial
              className="self-start text-xs"
              onClick={() => setEspeciais([...especiais, { id: newId(), nome: '', quantidade: 1, quando: 'sucesso' }])}
            >
              + item especial
            </Button>
          </div>

          {nivel !== 'simples' && (
            <label className="flex flex-col gap-1 text-xs text-orange-300/70">
              Informação escondida (opcional — vazia, nem é sorteada)
              <Textarea
                data-informacao-busca
                rows={2}
                value={informacao}
                maxLength={600}
                placeholder="Há marcas de sandália indo para o rio."
                onChange={(e) => setInformacao(e.target.value)}
              />
            </label>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex gap-1">
              <TabChip data-modo-saber="sorte" active={modo === 'sorte'} className="px-2 py-1 text-xs" onClick={() => setModo('sorte')}>
                50/50
              </TabChip>
              <TabChip data-modo-saber="pericias" active={modo === 'pericias'} className="px-2 py-1 text-xs" onClick={() => setModo('pericias')}>
                Por perícias
              </TabChip>
            </div>
            {modo === 'pericias' && (
              <label className="flex flex-col gap-1 text-xs text-orange-300/70">
                CD
                <Input data-cd-teste type="number" value={cd} onChange={(e) => setCd(Number(e.target.value) || 10)} className="w-16" />
              </label>
            )}
          </div>

          {modo === 'pericias' && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-orange-300/70">
                Perícias que ajudam — tem todas: vantagem; parte: normal; nenhuma: desvantagem
              </span>
              <div className="flex flex-wrap gap-1">
                {[...SKILLS.map((s) => s.name), ...pericias.filter((p) => !SKILLS.some((s) => s.name === p))].map((n) => (
                  <TabChip
                    key={n}
                    data-pericia-saber={n}
                    active={pericias.includes(n)}
                    className="px-1.5 py-0.5 text-[11px]"
                    onClick={() => setPericias(alternar(pericias, n))}
                  >
                    {n}
                  </TabChip>
                ))}
              </div>
              <div className="flex gap-1.5">
                <Input
                  data-outra-pericia
                  value={outra}
                  placeholder="Outra: Idioma de Kiri, Clã Aburame…"
                  onChange={(e) => setOutra(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addOutra()}
                  className="min-w-0 flex-1"
                />
                <Button variant="secondary" onClick={addOutra}>
                  +
                </Button>
              </div>
              {quem.length > 0 && pericias.length > 0 && (
                <ul className="text-[11px] text-orange-300/70">
                  {jogadores
                    .filter((j) => quem.includes(j.id))
                    .map((j) => (
                      <li key={j.id} data-chance={j.name}>
                        {j.name}: {Math.round(chanceDeSaber('pericias', j, pericias, cd, Boolean(cartaEmJogo) && ehEstrategista(j)) * 100)}% de saber
                      </li>
                    ))}
                </ul>
              )}
            </div>
          )}

          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            Se souber, ganha a carta do Bingo Book de… (opcional)
            <Select data-carta-do-teste value={bingo} onChange={(e) => setBingo(e.target.value)}>
              <option value="">— nenhuma carta —</option>
              {GRUPOS_DO_ALVO.map((g) => {
                const doGrupo = alvosDoBingo.filter((a) => a.grupo === g)
                return doGrupo.length === 0 ? null : (
                  <optgroup key={g} label={g}>
                    {doGrupo.map((a) => (
                      <option key={a.chave} value={a.chave}>
                        {a.nome}
                      </option>
                    ))}
                  </optgroup>
                )
              })}
            </Select>
            {cartaEmJogo && (
              <span className="text-[11px] text-orange-300/60" data-aviso-carta>
                Quem souber leva a carta de {cartaEmJogo.nome}; por 5 ou mais acima da CD (ou 20 natural), a carta completa. Mestre Estrategista rola com vantagem.
                {jogadores.some((j) => quem.includes(j.id) && ehEstrategista(j)) ? ' (há Estrategista entre os escolhidos)' : ''}
              </span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            Se souber — só quem rolou lê (opcional)
            <Textarea data-texto-sim rows={2} value={textoSim} maxLength={600} onChange={(e) => setTextoSim(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-orange-300/70">
            Se não souber — só quem rolou lê (opcional)
            <Textarea data-texto-nao rows={2} value={textoNao} maxLength={600} onChange={(e) => setTextoNao(e.target.value)} />
          </label>
        </>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" data-mandar-rolar disabled={enviando || quem.length === 0} onClick={() => void mandar()}>
          <Icone nome="dado" /> Mandar rolar
        </Button>
        {aviso && <span className="text-xs text-orange-200">{aviso}</span>}
      </div>
    </div>
  )
}

function ListaDeTestes({
  tableId,
  chamadas,
  segredos,
}: {
  tableId: string
  chamadas: Chamada[]
  segredos: SegredosDaChamada[]
}) {
  const terminadas = chamadas.filter((c) => c.status === 'concluida' || c.status === 'cancelada' || (c.status === 'resolvida' && c.tipo === 'saber'))
  if (chamadas.length === 0) return <p className="text-xs text-orange-300/50">Nenhum teste pedido ainda.</p>

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs uppercase tracking-[0.12em] text-orange-300/70">Testes pedidos</span>
        {terminadas.length > 0 && (
          <Button variant="ghost" className="text-xs" data-limpar-testes onClick={() => terminadas.forEach((c) => void apagarChamada(tableId, c.id))}>
            limpar os terminados
          </Button>
        )}
      </div>
      {chamadas.map((c) => {
        const s = segredos.find((x) => x.id === c.id)
        const r = c.resultado
        return (
          <div key={c.id} data-teste={c.characterName} data-teste-status={c.status} className="well flex flex-col gap-1 rounded-md p-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-orange-100">{c.characterName}</span>
              <span className="text-xs text-orange-300/70">
                {c.tipo === 'busca' ? `${NOME_DO_NIVEL[c.nivel ?? 'simples']} · ${c.pericia ?? ''}` : 'Sabe ou não sabe'}
                {s ? ` · CD ${s.cd}` : ''}
              </span>
              <Badge tone={STATUS[c.status].tom}>{STATUS[c.status].texto}</Badge>
            </div>
            <span className="text-xs text-orange-200/70">“{c.titulo}”</span>
            {r?.tipo === 'saber' && (
              <span data-resultado-mestre className={r.sabe ? 'text-emerald-300' : 'text-red-300'}>
                {r.sabe ? 'SIM' : 'NÃO'} · d20 ({r.dados.join(', ')}){r.jeito !== 'sorte' ? ` = ${r.total}, ${r.jeito}` : ''}
                {r.texto ? ' · texto entregue' : ''}
                {r.bingo ? ` · carta de ${r.bingo.nome}${r.bingo.completa ? ' (completa)' : ''}` : ''}
              </span>
            )}
            {r?.tipo === 'busca' && (
              <span data-resultado-mestre className="text-orange-100">
                {r.total} · {NOME_DA_FAIXA[r.faixa]} · {descreverAchados(r.itens, r.ryo)}
                {r.informacao ? ' · achou a informação' : s?.informacao ? ' · não achou a informação' : ''}
              </span>
            )}
            {c.entregues && c.entregues.length > 0 && (
              <span className="text-[11px] text-orange-300/70">{c.entregues.map((e) => `${e.nome} → ${e.para}`).join(' · ')}</span>
            )}
            <div className="flex gap-1.5">
              {(c.status === 'aguardando' || c.status === 'rolando') && (
                <Button variant="ghost" className="text-xs" data-cancelar-teste onClick={() => void cancelarChamada(tableId, c.id)}>
                  cancelar
                </Button>
              )}
              {c.status !== 'rolando' && c.status !== 'distribuindo' && (
                <Button variant="ghost" className="text-xs" data-apagar-teste onClick={() => void apagarChamada(tableId, c.id)}>
                  apagar
                </Button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
