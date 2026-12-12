import { useEffect, useMemo, useRef, useState } from 'react'
import { Badge, Button, Input, SectionTitle, Select, Textarea } from './ui'
import { Icone } from './Icone'
import { SelectDePasta } from './Pastas'
import { PreviaDaFicha } from './CriacaoRapidaNPC'
import { ErroDaIA, gerarJSON, listarModelos } from '../lib/ia/gemini'
import type { MensagemDaConversa, ModeloDoGemini, PedidoAoGemini } from '../lib/ia/gemini'
import { gravarConfigDaIA, lerConfigDaIA } from '../lib/ia/configDaIA'
import {
  elegibilidade,
  esquemaDasEscolhas,
  esquemaDoConceito,
  instrucoesDasEscolhas,
  instrucoesDoConceito,
  montarFicha,
  perfilDoBingo,
  perfisDoOutroLado,
  validarConceito,
} from '../lib/fichaPorIA'
import type { ConceitoValidado, FichaDaIA, InvocacaoDaIA, PersonagemDaMesa } from '../lib/fichaPorIA'
import { VILAS_DO_BINGO, chaveDoAlvo, paisDoBingo, vilaDoBingo } from '../lib/bingo'
import type { PerfilBingo } from '../lib/bingo'
import { useAlvosDoBingo } from '../hooks/useAlvosDoBingo'
import { rngComSemente } from '../lib/npcRapido'
import { createCharacter, invocacaoDaFicha, listenBestiary, listenPerfisBingo, salvarPerfilBingo, salvarTribo, saveBestiaryEntry } from '../lib/store'
import type { TriboDaCasa } from '../lib/tribosDaMesa'
import { NOME_DO_FILTRO, caracteristicasDaFicha } from '../lib/criaturaRapida'
import { paraGravar, todasAsPastas, mostrarCaminho } from '../lib/pastas'
import { newId } from '../lib/id'
import { ATTRIBUTE_KEYS, CREATURE_KIND_LABELS } from '../types'
import type { BestiaryEntry, Clan, GameTable } from '../types'

/**
 * "Criar com IA": o mestre pede a ficha em conversa e o motor do jogo a monta.
 *
 * A IA só escolhe dentro dos catálogos (ver `lib/fichaPorIA.ts`); números,
 * regras de rank, clã e afinidade são do app. A ficha aparece aqui antes de
 * existir: o mestre lê, libera (ou não) o que a regra barrou, ajusta
 * conversando ou pede de novo, e só então salva — na pasta que quiser.
 */

type Etapa = '' | 'conceito' | 'escolhas'

interface Fala {
  de: 'mestre' | 'ia' | 'erro'
  texto: string
}

interface Resultado {
  conceito: ConceitoValidado
  escolhas: unknown
  semente: number
  /** O pedido inteiro (com os ajustes), para as notas da ficha. */
  pedido: string
  avisoDaEtapa?: string
}

const EXEMPLOS = [
  'Naruto Uzumaki, nível 6',
  'Ninja médica da Vila da Névoa, chunin',
  'Ferreiro civil de Konoha, simpático e medroso',
  'Shinobi Nara estrategista, nível 10, da Folha',
  'Lobo gigante chefe da floresta, rank B',
]

function mensagemDoErro(e: unknown): string {
  if (e instanceof ErroDaIA) return e.message
  return `Algo deu errado: ${(e as Error)?.message ?? e}`
}

export function CriarComIA({
  table,
  clans,
  pastasDeNpc,
  onAbrirFicha,
  onAbrirBestiario,
}: {
  table: GameTable
  clans: Clan[]
  pastasDeNpc: readonly string[]
  onAbrirFicha: (id: string) => void
  onAbrirBestiario: () => void
}) {
  const inicial = useMemo(() => lerConfigDaIA(), [])
  const [chave, setChave] = useState(inicial.chave)
  const [modelo, setModelo] = useState(inicial.modelo)
  const [chaveDigitada, setChaveDigitada] = useState('')
  const [modelos, setModelos] = useState<ModeloDoGemini[]>([])
  const [configAberta, setConfigAberta] = useState(!inicial.chave)
  const [conectando, setConectando] = useState(false)
  const [erroConfig, setErroConfig] = useState('')

  const [texto, setTexto] = useState('')
  const [conversa, setConversa] = useState<MensagemDaConversa[]>([])
  const [falas, setFalas] = useState<Fala[]>([])
  const [etapa, setEtapa] = useState<Etapa>('')
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [liberados, setLiberados] = useState<string[]>([])
  const [pasta, setPasta] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [salvo, setSalvo] = useState<{
    tipo: 'ficha' | 'criatura'
    id: string
    nome: string
    pasta?: string
    bingo: boolean
    invocacoes: number
    tribo?: string
  } | null>(null)
  /** Configurar o Bingo Book junto (perfil do novo e o outro lado das relações). */
  const [comBingo, setComBingo] = useState(true)
  /** Gravar a tribo nova na mesa. */
  const [comTribo, setComTribo] = useState(true)
  /** Invocações com nome que o mestre desmarcou (pelo nome, que não muda ao remontar a ficha). */
  const [semInvocacoes, setSemInvocacoes] = useState<string[]>([])

  // Quem já existe na mesa: a IA pode ligar o personagem novo a eles.
  const { alvos } = useAlvosDoBingo(table.id)
  const [perfis, setPerfis] = useState<PerfilBingo[]>([])
  useEffect(() => listenPerfisBingo(table.id, setPerfis), [table.id])
  const existentes: PersonagemDaMesa[] = useMemo(
    () =>
      alvos.map((a) => ({
        chave: a.chave,
        nome: a.nome,
        grupo: a.grupo,
        vila: vilaDoBingo(perfis.find((p) => p.id === a.chave)?.vila)?.nome,
      })),
    [alvos, perfis],
  )

  const [bestiario, setBestiario] = useState<BestiaryEntry[]>([])
  useEffect(() => listenBestiary(table.id, setBestiario), [table.id])

  const abortar = useRef<AbortController | null>(null)
  useEffect(() => () => abortar.current?.abort(), [])

  // Com a chave já guardada, lista os modelos em silêncio (para o seletor).
  useEffect(() => {
    if (!chave) return
    const c = new AbortController()
    listarModelos(chave, c.signal)
      .then(setModelos)
      .catch(() => undefined)
    return () => c.abort()
  }, [chave])

  async function conectar() {
    const k = chaveDigitada.trim()
    if (!k) return
    setConectando(true)
    setErroConfig('')
    try {
      const lista = await listarModelos(k)
      if (lista.length === 0) throw new ErroDaIA('A chave funcionou, mas não veio nenhum modelo de texto para ela.', 'outro')
      // O primeiro da lista é o indicado para ESTA chave; se ele recusar na
      // hora de criar, `perguntar` passa para o próximo sozinho.
      const escolhido = lista[0].id
      gravarConfigDaIA({ chave: k, modelo: escolhido })
      setChave(k)
      setModelo(escolhido)
      setModelos(lista)
      setChaveDigitada('')
      setConfigAberta(false)
    } catch (e) {
      setErroConfig(mensagemDoErro(e))
    } finally {
      setConectando(false)
    }
  }

  function esquecerChave() {
    gravarConfigDaIA({ chave: '' })
    setChave('')
    setModelos([])
    setConfigAberta(true)
  }

  const ficha: FichaDaIA | null = useMemo(() => {
    if (!resultado) return null
    try {
      return montarFicha(resultado.conceito, resultado.escolhas, {
        tableId: table.id,
        ownerUid: table.gmUid,
        pedido: resultado.pedido,
        rng: rngComSemente(resultado.semente),
        liberados,
      })
    } catch {
      return null
    }
  }, [resultado, liberados, table.id, table.gmUid])

  const pastas = useMemo(() => {
    const base = ficha?.tipo === 'criatura' ? todasAsPastas(bestiario.map((b) => b.folder)) : [...pastasDeNpc]
    return pasta && !base.includes(pasta) ? [...base, pasta] : base
  }, [ficha?.tipo, bestiario, pastasDeNpc, pasta])

  /**
   * Pergunta à IA; se o modelo escolhido não estiver liberado para a chave,
   * tenta os outros da lista, na ordem de indicação. `usado.modelo` sai com o
   * que funcionou.
   */
  async function perguntar(p: Omit<PedidoAoGemini, 'chave' | 'modelo'>, usado: { modelo: string }): Promise<unknown> {
    const tentados = new Set<string>()
    let lista = modelos
    for (;;) {
      tentados.add(usado.modelo)
      try {
        return await gerarJSON({ ...p, chave, modelo: usado.modelo })
      } catch (e) {
        if (!(e instanceof ErroDaIA && e.codigo === 'modelo')) throw e
        if (lista.length === 0) {
          lista = await listarModelos(chave, p.sinal).catch(() => [])
          setModelos(lista)
        }
        const proximo = lista.find((m) => !tentados.has(m.id))
        if (!proximo)
          throw new ErroDaIA(
            `Nenhum modelo do Gemini aceitou a sua chave agora (tentei: ${[...tentados].join(', ')}). Confira a chave no Google AI Studio ou tente mais tarde.`,
            'modelo',
          )
        usado.modelo = proximo.id
      }
    }
  }

  /**
   * modo "novo": começa uma ficha do zero; "ajuste": continua a conversa da
   * ficha na tela; "refazer": pergunta de novo o mesmo pedido.
   */
  async function pedir(modo: 'novo' | 'ajuste' | 'refazer') {
    if (!chave || etapa) return
    const dito = texto.trim()
    if (modo !== 'refazer' && !dito) return
    let novaConversa: MensagemDaConversa[]
    if (modo === 'novo') novaConversa = [{ papel: 'mestre', texto: dito }]
    else if (modo === 'ajuste') novaConversa = [...conversa, { papel: 'mestre', texto: dito }]
    else {
      const ultimo = conversa.map((m) => m.papel).lastIndexOf('mestre')
      if (ultimo < 0) return
      novaConversa = conversa.slice(0, ultimo + 1)
    }
    const pedidoInteiro = novaConversa
      .filter((m) => m.papel === 'mestre')
      .map((m) => m.texto)
      .join(' / ')

    abortar.current?.abort()
    const ctrl = new AbortController()
    abortar.current = ctrl
    setSalvo(null)
    if (modo === 'novo') {
      setFalas([{ de: 'mestre', texto: dito }])
      setResultado(null)
      setLiberados([])
      setPasta('')
      setComBingo(true)
    } else if (modo === 'ajuste') setFalas((f) => [...f, { de: 'mestre', texto: dito }])
    else setFalas((f) => [...f, { de: 'mestre', texto: '(gerar de novo)' }])
    if (modo !== 'refazer') setTexto('')

    try {
      setEtapa('conceito')
      const usado = { modelo }
      const bruto = await perguntar({
        sistema: instrucoesDoConceito(clans, existentes),
        conversa: novaConversa,
        esquema: esquemaDoConceito(clans),
        sinal: ctrl.signal,
      }, usado)
      if (usado.modelo !== modelo) {
        setModelo(usado.modelo)
        gravarConfigDaIA({ modelo: usado.modelo })
        setFalas((f) => [...f, { de: 'ia', texto: `O modelo ${modelo} não está liberado para a sua chave; passei a usar ${usado.modelo}.` }])
      }
      const conceito = validarConceito(bruto, clans, existentes)
      const comResposta = [...novaConversa, { papel: 'ia' as const, texto: JSON.stringify(bruto) }]

      let escolhas: unknown = {}
      let avisoDaEtapa: string | undefined
      if (conceito.tipo === 'ninja') {
        setEtapa('escolhas')
        try {
          const el = elegibilidade(conceito)
          escolhas = await perguntar({
            sistema: instrucoesDasEscolhas(conceito, el, pedidoInteiro),
            conversa: [{ papel: 'mestre', texto: 'Escolha os jutsus e o equipamento desta ficha.' }],
            esquema: esquemaDasEscolhas(),
            temperatura: 0.6,
            sinal: ctrl.signal,
          }, usado)
        } catch (e) {
          if ((e as Error).name === 'AbortError') throw e
          avisoDaEtapa = `A escolha de jutsus pela IA falhou (${mensagemDoErro(e)}). Jutsus e equipamento saíram pelo sorteio do motor.`
        }
      }
      setConversa(comResposta)
      setLiberados([])
      setSemInvocacoes([])
      setComTribo(true)
      setResultado({ conceito, escolhas, semente: Math.floor(Math.random() * 1e9), pedido: pedidoInteiro, avisoDaEtapa })
      setFalas((f) => [...f, { de: 'ia', texto: conceito.resposta || `Montei ${conceito.nome}.` }])
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      setFalas((f) => [...f, { de: 'erro', texto: mensagemDoErro(e) }])
      if (e instanceof ErroDaIA && (e.codigo === 'chave' || e.codigo === 'modelo')) setConfigAberta(true)
      if (modo !== 'refazer') setTexto(dito)
    } finally {
      if (abortar.current === ctrl) setEtapa('')
    }
  }

  async function salvar() {
    if (!ficha || salvando) return
    setSalvando(true)
    try {
      const folder = paraGravar(pasta)
      let chave: string
      let feito: NonNullable<typeof salvo>
      // 1. A tribo nova primeiro: as fichas abaixo apontam para ela.
      const tribo = ficha.tribo && comTribo ? ficha.tribo : undefined
      if (tribo) await salvarTribo(table.id, { ...tribo, criadaEm: Date.now() })
      const invocacoes = ficha.invocacoes.filter((i) => !semInvocacoes.includes(i.entrada.name))
      if (ficha.tipo === 'criatura') {
        const entrada: BestiaryEntry = { ...ficha.criatura, id: newId(), tableId: table.id, createdAt: Date.now(), folder }
        await saveBestiaryEntry(table.id, entrada)
        chave = chaveDoAlvo('criatura', entrada.id)
        feito = { tipo: 'criatura', id: entrada.id, nome: entrada.name, pasta: folder, bingo: false, invocacoes: 0, tribo: tribo?.ficha.name }
      } else {
        // 2. O personagem, já com os contratos e as invocações (pelos ids reservados).
        const semATribo = ficha.tribo && !tribo ? ficha.tribo.id : undefined
        const contratos = (ficha.ficha.contratos ?? []).filter((t) => t !== semATribo)
        const criado = await createCharacter(table.id, {
          ...ficha.ficha,
          folder,
          contratos: contratos.length ? contratos : undefined,
          invocacoes: invocacoes.length ? invocacoes.map((i) => invocacaoDaFicha({ id: i.id, ...i.entrada })) : undefined,
        })
        chave = chaveDoAlvo('character', criado.id)
        feito = { tipo: 'ficha', id: criado.id, nome: criado.name, pasta: folder, bingo: false, invocacoes: invocacoes.length, tribo: tribo?.ficha.name }
        // 3. As invocações no bestiário, ligadas a ele, na pasta Invocações › nome dele.
        const pastaDasInvocacoes = paraGravar(`Invocações/${criado.name.replace(/[/>›\\]/g, '-')}`)
        for (const i of invocacoes) {
          await saveBestiaryEntry(table.id, {
            ...i.entrada,
            id: i.id,
            tableId: table.id,
            createdAt: Date.now(),
            folder: pastaDasInvocacoes,
            invocadorId: criado.id,
          })
        }
      }
      // Bingo Book: o perfil do novo e o outro lado de cada relação — invocações incluídas.
      if (comBingo && resultado && (temBingo(resultado.conceito) || invocacoes.length > 0)) {
        const perfil = perfilDoBingo(resultado.conceito, chave)
        const dasInvocacoes = invocacoes.map((i) => ({ alvo: chaveDoAlvo('criatura', i.id), tipo: 'invocação' }))
        await salvarPerfilBingo(table.id, { ...perfil, relacoes: [...(perfil.relacoes ?? []), ...dasInvocacoes] })
        for (const p of perfisDoOutroLado(resultado.conceito, chave, perfis)) await salvarPerfilBingo(table.id, p)
        for (const r of dasInvocacoes) await salvarPerfilBingo(table.id, { id: r.alvo, relacoes: [{ alvo: chave, tipo: 'invocador' }] })
        feito.bingo = true
      }
      setSalvo(feito)
      setResultado(null)
      setConversa([])
      setLiberados([])
    } catch (e) {
      setFalas((f) => [...f, { de: 'erro', texto: `Não deu para salvar: ${(e as Error).message}` }])
    } finally {
      setSalvando(false)
    }
  }

  const temFicha = Boolean(ficha)
  const ocupado = Boolean(etapa)

  return (
    <div className="flex flex-col gap-3" data-criar-com-ia>
      <div className="plaque flex flex-col gap-2 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>Criar ficha com IA</SectionTitle>
          <button
            className="inline-flex items-center gap-1 text-xs text-orange-400 hover:text-white"
            onClick={() => setConfigAberta((v) => !v)}
            data-config-ia
          >
            <Icone nome="engrenagem" /> {chave ? `Gemini conectado · ${modelo}` : 'conectar o Gemini'}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-orange-400/60">
          Peça em português, do jeito que falaria na mesa: quem é, de onde vem, nível ou patente, o que faz. Serve para ninja,
          civil (ficha básica de nível 1, sem jutsus) e criatura do bestiário. A IA só escolhe entre o que existe no jogo
          (clãs, classes, jutsus, equipamento, famílias de criatura) e puxa para os jutsus do clã e para o papel pedido;
          as contas e as regras de rank, clã e afinidade são do app. Nada é salvo sem você ver.
        </p>

        {configAberta && (
          <div className="flex flex-col gap-2 rounded-sm border border-[color:var(--line-strong)] p-3" data-painel-config-ia>
            <p className="text-xs leading-relaxed text-orange-300/80">
              Crie uma chave grátis no{' '}
              <a className="underline hover:text-white" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                Google AI Studio
              </a>{' '}
              (entre com sua conta Google e toque em "Create API key") e cole aqui. A chave fica <b>só neste navegador</b>: não vai
              para a mesa, os jogadores não veem, e em outro aparelho você cola de novo.
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex min-w-52 flex-1 flex-col gap-1 text-xs text-orange-400/60">
                chave do Gemini
                <Input
                  type="password"
                  autoComplete="off"
                  value={chaveDigitada}
                  onChange={(e) => setChaveDigitada(e.target.value)}
                  placeholder={chave ? 'já conectada — cole outra para trocar' : 'AIza...'}
                  data-chave-ia
                />
              </label>
              <Button variant="primary" disabled={!chaveDigitada.trim() || conectando} onClick={conectar} data-conectar-ia>
                {conectando ? 'testando...' : 'Conectar'}
              </Button>
              {chave && (
                <Button variant="ghost" onClick={esquecerChave} data-esquecer-ia>
                  esquecer chave
                </Button>
              )}
            </div>
            {chave && (
              <label className="flex flex-col gap-1 text-xs text-orange-400/60">
                modelo
                <Select
                  value={modelo}
                  onChange={(e) => {
                    setModelo(e.target.value)
                    gravarConfigDaIA({ modelo: e.target.value })
                  }}
                  className="w-72"
                  data-modelo-ia
                >
                  {(modelos.some((m) => m.id === modelo) ? modelos : [{ id: modelo, nome: modelo }, ...modelos]).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome === m.id ? m.id : `${m.nome} (${m.id})`}
                    </option>
                  ))}
                </Select>
                <span className="text-[11px] text-orange-400/50">O primeiro da lista é o indicado (rápido e no plano grátis).</span>
              </label>
            )}
            {erroConfig && (
              <p className="text-xs text-red-300" data-erro-config-ia>
                {erroConfig}
              </p>
            )}
          </div>
        )}
      </div>

      {chave && (
        <div className="plaque flex flex-col gap-3 rounded-lg p-4">
          {falas.length > 0 && (
            <div className="flex flex-col gap-1.5" data-conversa-ia>
              {falas.map((f, i) => (
                <p
                  key={i}
                  data-fala={f.de}
                  className={`max-w-[85%] rounded-sm px-3 py-1.5 text-sm ${
                    f.de === 'mestre'
                      ? 'self-end bg-[color:var(--surface-well)] text-orange-100'
                      : f.de === 'erro'
                        ? 'self-start border border-red-800/70 text-red-300'
                        : 'self-start border border-[color:var(--line-strong)] text-orange-200'
                  }`}
                >
                  {f.texto}
                </p>
              ))}
              {ocupado && (
                <p className="self-start text-xs text-orange-400/70" data-ia-pensando>
                  {etapa === 'conceito' ? 'Pensando no personagem...' : 'Escolhendo jutsus e equipamento...'}
                </p>
              )}
            </div>
          )}

          {ficha && resultado && (
            <div className="flex flex-col gap-2" data-previa-ia data-tipo-ficha={ficha.tipo}>
              {ficha.tipo === 'criatura' ? (
                <PreviaDaCriatura criatura={ficha.criatura} />
              ) : (
                <>
                  <PreviaDaFicha ficha={ficha.ficha} clan={clans.find((c) => c.id === ficha.ficha.clanId)} />
                  <Narrativa conceito={resultado.conceito} />
                </>
              )}
              {(ficha.tribo || resultado.conceito.triboNova) && (
                <TriboDaFicha
                  tribo={ficha.tribo}
                  nome={resultado.conceito.triboNova?.ficha.name ?? ''}
                  base={ficha.triboBase}
                  ligado={comTribo}
                  onLigar={setComTribo}
                />
              )}
              {ficha.invocacoes.length > 0 && (
                <InvocacoesDaFicha
                  invocacoes={ficha.invocacoes}
                  fora={semInvocacoes}
                  onMarcar={(nome, sim) => setSemInvocacoes((l) => (sim ? l.filter((x) => x !== nome) : [...l, nome]))}
                  dono={resultado.conceito.nome}
                />
              )}
              {(temBingo(resultado.conceito) || ficha.invocacoes.length > 0) && (
                <BingoDaFicha conceito={resultado.conceito} ligado={comBingo} onLigar={setComBingo} />
              )}
              {ficha.comentario && <p className="text-xs italic text-orange-300/70">{ficha.comentario}</p>}

              {ficha.bloqueados.length > 0 && (
                <div className="flex flex-col gap-1 rounded-sm border border-amber-700/50 p-2" data-bloqueados-ia>
                  <p className="text-xs text-amber-200">
                    A regra barrou estes jutsus pedidos. Você é o mestre: marque para incluir mesmo assim.
                  </p>
                  {ficha.bloqueados.map((b) => (
                    <label key={b.nome} className="flex items-start gap-2 text-xs text-orange-200">
                      <input
                        type="checkbox"
                        checked={liberados.includes(b.nome)}
                        onChange={(e) => setLiberados((l) => (e.target.checked ? [...l, b.nome] : l.filter((x) => x !== b.nome)))}
                        data-liberar-jutsu={b.nome}
                      />
                      <span>
                        <b>{b.nome}</b> — {b.motivo}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {(ficha.avisos.length > 0 || resultado.avisoDaEtapa) && (
                <ul className="list-disc pl-5 text-[11px] leading-relaxed text-orange-400/70" data-avisos-ia>
                  {resultado.avisoDaEtapa && <li>{resultado.avisoDaEtapa}</li>}
                  {ficha.avisos.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-end gap-2">
                <label className="flex flex-col gap-1 text-xs text-orange-400/60">
                  salvar {ficha.tipo === 'criatura' ? 'no bestiário, na pasta' : 'nos NPCs, na pasta'}
                  <SelectDePasta valor={pasta} pastas={pastas} onMudar={(p) => setPasta(p ?? '')} className="w-56" title="Pasta onde a ficha vai ficar" />
                </label>
                <Button variant="primary" disabled={salvando || ocupado} onClick={salvar} data-salvar-ia>
                  {salvando ? 'salvando...' : 'Salvar ficha'}
                </Button>
                <Button variant="secondary" disabled={ocupado} onClick={() => void pedir('refazer')} data-refazer-ia>
                  <Icone nome="dado" /> gerar de novo
                </Button>
              </div>
            </div>
          )}

          {salvo && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-emerald-300" data-salvo-ia>
              <Icone nome="check" /> {salvo.nome} salvo {salvo.tipo === 'criatura' ? 'no bestiário' : 'nos NPCs'}
              {salvo.pasta ? ` › ${mostrarCaminho(salvo.pasta)}` : ' (sem pasta)'}
              {salvo.tribo ? `, com a tribo ${salvo.tribo} na mesa` : ''}
              {salvo.invocacoes ? `, com ${salvo.invocacoes} invocaç${salvo.invocacoes > 1 ? 'ões' : 'ão'} no bestiário (Invocações › ${salvo.nome})` : ''}
              {salvo.bingo ? ', com o Bingo Book configurado' : ''}.
              <Button
                variant="ghost"
                onClick={() => (salvo.tipo === 'ficha' ? onAbrirFicha(salvo.id) : onAbrirBestiario())}
                data-abrir-salvo-ia
              >
                {salvo.tipo === 'ficha' ? 'abrir a ficha' : 'ir ao bestiário'}
              </Button>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Textarea
              rows={3}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void pedir(temFicha ? 'ajuste' : 'novo')
              }}
              placeholder={
                temFicha
                  ? 'Ajuste conversando: "deixa ele nível 8", "troca a classe para ninja médico", "mais jutsus de fogo"...'
                  : 'Ex.: "Kunoichi da Vila da Pedra, chunin, especialista em armas, fria e leal ao Tsuchikage"'
              }
              data-pedido-ia
            />
            <div className="flex flex-wrap items-center gap-2">
              {temFicha ? (
                <>
                  <Button variant="primary" disabled={ocupado || !texto.trim()} onClick={() => void pedir('ajuste')} data-ajustar-ia>
                    Ajustar esta ficha
                  </Button>
                  <Button variant="secondary" disabled={ocupado || !texto.trim()} onClick={() => void pedir('novo')} data-nova-ia>
                    <Icone nome="mais" /> Nova ficha com este pedido
                  </Button>
                </>
              ) : (
                <Button variant="primary" disabled={ocupado || !texto.trim()} onClick={() => void pedir('novo')} data-enviar-ia>
                  Criar ficha
                </Button>
              )}
              {ocupado && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    abortar.current?.abort()
                    setEtapa('')
                  }}
                >
                  cancelar
                </Button>
              )}
              <span className="text-[11px] text-orange-400/50">Ctrl+Enter envia.</span>
            </div>
            {!temFicha && falas.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {EXEMPLOS.map((ex) => (
                  <button
                    key={ex}
                    className="rounded-sm border border-[color:var(--line-strong)] px-2 py-0.5 text-[11px] text-orange-300/80 hover:text-white"
                    onClick={() => setTexto(ex)}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function temBingo(c: ConceitoValidado): boolean {
  const b = c.bingo
  return Boolean(b.pais || b.vila || b.patente || b.especialidade || b.notas || b.relacoes.length)
}

/** O que vai para o Bingo Book, com a opção de não configurar. */
function BingoDaFicha({ conceito, ligado, onLigar }: { conceito: ConceitoValidado; ligado: boolean; onLigar: (v: boolean) => void }) {
  const b = conceito.bingo
  const linhas: [string, string][] = (
    [
      ['País', paisDoBingo(b.pais)?.nome ?? ''],
      ['Vila', VILAS_DO_BINGO.find((v) => v.id === b.vila)?.nome ?? ''],
      ['Patente', b.patente ?? ''],
      ['Especialidade', b.especialidade ?? ''],
      ['Notas', b.notas ?? ''],
    ] as [string, string][]
  ).filter(([, v]) => v)
  return (
    <div className="flex flex-col gap-1 rounded-sm border border-[color:var(--line-strong)] p-3 text-xs text-orange-300/80" data-bingo-ia>
      <label className="flex items-center gap-2 text-orange-200">
        <input type="checkbox" checked={ligado} onChange={(e) => onLigar(e.target.checked)} data-com-bingo-ia />
        <b>Configurar o Bingo Book junto</b>
      </label>
      <div className={ligado ? '' : 'opacity-40'}>
        {linhas.map(([k, v]) => (
          <p key={k}>
            <b className="text-orange-200">{k}:</b> {v}
          </p>
        ))}
        {b.relacoes.length > 0 && (
          <div className="mt-1" data-relacoes-ia>
            <b className="text-orange-200">Relações</b> (gravadas nas duas cartas):
            <ul className="list-disc pl-5">
              {b.relacoes.map((r) => (
                <li key={r.alvo}>
                  {r.nome}: {r.tipo}
                  <span className="text-orange-400/60"> · na carta de {r.nome}, {conceito.nome} aparece como {r.tipoDoOutroLado}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

function Narrativa({ conceito }: { conceito: ConceitoValidado }) {
  const n = conceito.narrativa
  const linhas: [string, string][] = (
    [
      ['Vila', conceito.vila?.nome ?? ''],
      ['Título', n.titulo],
      ['Idade', n.idade ? `${n.idade} anos` : ''],
      ['Aparência', n.aparencia],
      ['Personalidade', n.personalidade],
      ['Ideais', n.ideais],
      ['Vínculos', n.vinculos],
      ['Defeitos', n.defeitos],
      ['História', n.historia],
      [conceito.tipo === 'civil' ? 'Diante do perigo' : 'Como luta', n.comoLuta],
    ] as [string, string][]
  ).filter(([, v]) => v)
  if (linhas.length === 0) return null
  return (
    <div className="flex flex-col gap-0.5 rounded-sm border border-[color:var(--line-strong)] p-3 text-xs text-orange-300/80" data-narrativa-ia>
      {linhas.map(([k, v]) => (
        <p key={k}>
          <b className="text-orange-200">{k}:</b> {v}
        </p>
      ))}
    </div>
  )
}

/** A tribo nova que vai para a mesa, com a opção de não gravar. */
function TriboDaFicha({
  tribo,
  nome,
  base,
  ligado,
  onLigar,
}: {
  tribo?: TriboDaCasa
  nome: string
  base?: string
  ligado: boolean
  onLigar: (v: boolean) => void
}) {
  if (!tribo)
    return (
      <p className="rounded-sm border border-[color:var(--line-strong)] p-2 text-xs text-orange-300/80" data-tribo-ia data-tribo-existente>
        Tribo <b className="text-orange-200">{nome}</b>: já existe nesta mesa; as fichas usam a de lá.
      </p>
    )
  const f = tribo.ficha
  const armas = f.naturalWeapons.split('\n').filter((l) => l && !/^(Ataque|Dano)\b/.test(l))
  const caracteristicas = caracteristicasDaFicha(f.specialFeatures)
  const rankDe = (titulo: string) => tribo.progressao.linhas.find((l) => l.caracteristica === titulo)?.rank
  return (
    <div className="flex flex-col gap-1 rounded-sm border border-violet-700/50 p-3 text-xs text-orange-300/80" data-tribo-ia>
      <label className="flex items-center gap-2 text-orange-200">
        <input type="checkbox" checked={ligado} onChange={(e) => onLigar(e.target.checked)} data-com-tribo-ia />
        <span>
          Criar a tribo <b>{f.name}</b> nesta mesa {base && <span className="text-orange-400/70">· baseada no(a) {base}</span>}
        </span>
      </label>
      <p>
        <b className="text-orange-200">Temperamento:</b> {f.summonType} · <b className="text-orange-200">Jutsus:</b>{' '}
        {tribo.progressao.filtros.map((x) => NOME_DO_FILTRO[x]).join(' ou ')}
      </p>
      <p className="whitespace-pre-line">{f.description}</p>
      <p>
        <b className="text-orange-200">Armas naturais:</b> {armas.join(', ')}
      </p>
      <ul className="list-disc pl-5">
        {caracteristicas.map((c) => (
          <li key={c.titulo}>
            <b className="text-orange-200">{c.titulo}</b>
            {rankDe(c.titulo) ? ` (Rank ${rankDe(c.titulo)})` : ''}: {c.texto}
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-orange-400/60">
        Os números (atributos por rank, PV, chakra, ataque) vêm de {base ?? 'uma tribo do manual'}: uma {f.name} Rank B bate como qualquer invocação Rank B.
        {!ligado && ' Sem gravar a tribo, as fichas abaixo ficam, mas não dá para invocar outras desta tribo.'}
      </p>
    </div>
  )
}

/** As invocações com nome, cada uma com a opção de ficar de fora. */
function InvocacoesDaFicha({
  invocacoes,
  fora,
  onMarcar,
  dono,
}: {
  invocacoes: InvocacaoDaIA[]
  fora: readonly string[]
  onMarcar: (nome: string, sim: boolean) => void
  dono: string
}) {
  return (
    <div className="flex flex-col gap-2 rounded-sm border border-[color:var(--line-strong)] p-3 text-xs text-orange-300/80" data-invocacoes-ia>
      <p className="text-orange-200">
        Invocações de {dono} — vão para o bestiário (Invocações › {dono}), ligadas à ficha dele:
      </p>
      {invocacoes.map((i) => (
        <div key={i.entrada.name} className="flex flex-col gap-1" data-invocacao-ia={i.entrada.name}>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!fora.includes(i.entrada.name)}
              onChange={(e) => onMarcar(i.entrada.name, e.target.checked)}
              data-marcar-invocacao-ia={i.entrada.name}
            />
            <span className="text-orange-200">criar {i.entrada.name}</span>
            {!i.podeInvocar && (
              <span data-travada-ia>
                <Badge tone="warn">
                  <Icone nome="cadeado" /> ainda não consegue invocar
                </Badge>
              </span>
            )}
          </label>
          {!fora.includes(i.entrada.name) && <PreviaDaCriatura criatura={i.entrada} />}
        </div>
      ))}
    </div>
  )
}

const ABREV: Record<string, string> = {
  strength: 'FOR',
  dexterity: 'DES',
  constitution: 'CON',
  intelligence: 'INT',
  wisdom: 'SAB',
  charisma: 'CAR',
}

function PreviaDaCriatura({ criatura }: { criatura: Omit<BestiaryEntry, 'id' | 'tableId' | 'createdAt'> }) {
  return (
    <div className="plaque flex flex-col gap-1.5 rounded-lg p-3 text-xs" data-previa-criatura>
      <div className="flex flex-wrap items-center gap-1.5">
        <SectionTitle>{criatura.name}</SectionTitle>
        <Badge>{CREATURE_KIND_LABELS[criatura.kind]}</Badge>
      </div>
      <p className="text-orange-300/80">
        Nível {criatura.level ?? '—'} · PV {criatura.hp.max} · Chakra {criatura.chakra?.max ?? 0} · CA {criatura.armorClass} · PR{' '}
        {criatura.resistancePoints ?? '—'}
      </p>
      {criatura.attributes && (
        <p className="font-mono text-[11px] text-orange-300/70">
          {ATTRIBUTE_KEYS.map((k) => `${ABREV[k]} ${criatura.attributes![k]}`).join(' · ')}
        </p>
      )}
      <p className="text-orange-300/70">
        <b className="text-orange-200">Jutsus ({criatura.jutsus?.length ?? 0}):</b> {criatura.jutsus?.map((j) => j.name).join(', ') || '—'}
      </p>
      {criatura.description && <p className="whitespace-pre-line text-orange-300/70">{criatura.description}</p>}
    </div>
  )
}
