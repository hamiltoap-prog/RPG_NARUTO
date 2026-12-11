import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { firebaseConfigured } from '../../firebase'
import { useAuthUid } from '../../hooks/useAuth'
import { ligarSomDaMesa } from '../../lib/ligarSom'
import {
  atualizarMinhaVoz,
  entrarNaVoz,
  findMyCharacter,
  listenMeusSinais,
  listenTable,
  listenVoz,
  sairDaVoz,
} from '../../lib/store'
import {
  BATIDA_MS,
  MAXIMO_NA_SALA,
  SUMIU_MS,
  TRATAMENTO_PADRAO,
  nomeNaSala,
  ordenarParticipantes,
  vivos,
  type ParticipanteDeVoz,
  type TratamentoDoMicrofone,
} from '../../lib/voz'
import { MotorDeVoz, type EstadoDaConexao } from '../../lib/vozMotor'
import type { GameTable } from '../../types'

/**
 * A call de voz da mesa, ligada ACIMA das rotas.
 *
 * A pessoa entra pela tela de jogo, mas a call não pode cair quando ela abre a
 * própria ficha: as duas telas são rotas diferentes, e se a call morasse na
 * tela de jogo ela fecharia junto. Aqui ela vive enquanto a pessoa estiver em
 * qualquer tela da mesa (`/t/{código}…`) e termina ao sair da mesa.
 */

export interface Voz {
  /** A mesa da tela atual, se a pessoa está numa. */
  tableId: string | null
  /** Quem está na sala agora (vivos), mestre primeiro. */
  participantes: ParticipanteDeVoz[]
  naSala: boolean
  entrando: boolean
  eu: string | null
  ehMestre: boolean
  mudo: boolean
  /** uids de quem está falando agora. */
  falando: Set<string>
  /** ids das fichas de quem está falando — para a peça no mapa pulsar. */
  personagensFalando: Set<string>
  estadoDe: (uid: string) => EstadoDaConexao | null
  volumeDe: (uid: string) => number
  mudarVolume: (uid: string, v: number) => void
  tratamento: TratamentoDoMicrofone
  mudarTratamento: (t: TratamentoDoMicrofone) => Promise<void>
  /** Chame DE DENTRO do clique. */
  entrar: () => void
  sair: () => void
  alternarMudo: () => void
  erro: string
  salaCheia: boolean
}

const VozContext = createContext<Voz | null>(null)

export function useVoz(): Voz {
  const v = useContext(VozContext)
  if (!v) throw new Error('useVoz fora do VozProvider')
  return v
}

const CHAVE_TRATAMENTO = 'mesa-ninja:voz-tratamento'

function lerTratamento(): TratamentoDoMicrofone {
  try {
    const bruto = window.localStorage.getItem(CHAVE_TRATAMENTO)
    return bruto ? { ...TRATAMENTO_PADRAO, ...(JSON.parse(bruto) as Partial<TratamentoDoMicrofone>) } : TRATAMENTO_PADRAO
  } catch {
    return TRATAMENTO_PADRAO
  }
}

function gravarTratamento(t: TratamentoDoMicrofone) {
  try {
    window.localStorage.setItem(CHAVE_TRATAMENTO, JSON.stringify(t))
  } catch {
    // aba anônima: vale só agora
  }
}

/** A mensagem que a pessoa entende quando o microfone não liga. */
function mensagemDoMicrofone(e: unknown): string {
  const nome = (e as { name?: string })?.name
  if (nome === 'NotAllowedError' || nome === 'SecurityError')
    return 'O navegador não deixou usar o microfone. Libere o microfone para este site (ícone do cadeado na barra de endereço) e tente de novo.'
  if (nome === 'NotFoundError') return 'Nenhum microfone encontrado neste aparelho.'
  if (nome === 'NotReadableError') return 'O microfone está ocupado por outro programa. Feche-o e tente de novo.'
  // Erro do banco, não do microfone: a sala não aceitou a entrada.
  if ((e as { code?: string })?.code) return 'Não foi possível entrar na sala agora. Confira a internet e tente de novo.'
  return 'Não foi possível ligar o microfone.'
}

export function VozProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const tableId = pathname.match(/^\/t\/([^/]+)/)?.[1]?.toUpperCase() ?? null
  const uid = useAuthUid()

  const [table, setTable] = useState<GameTable | null>(null)
  const [lista, setLista] = useState<ParticipanteDeVoz[]>([])
  const [agora, setAgora] = useState(() => Date.now())
  const vistoLocal = useRef(new Map<string, number>())
  const anterior = useRef(new Map<string, string>())

  const [naSala, setNaSala] = useState(false)
  const [entrando, setEntrando] = useState(false)
  const [mudo, setMudo] = useState(false)
  const [erro, setErro] = useState('')
  const [tratamento, setTratamento] = useState<TratamentoDoMicrofone>(lerTratamento)
  const [, setVersao] = useState(0)
  const motor = useRef<MotorDeVoz | null>(null)
  const minhaPresenca = useRef<ParticipanteDeVoz | null>(null)
  const meuNome = useRef<{ nome: string; characterId?: string } | null>(null)

  const ehMestre = Boolean(uid && table && table.gmUid === uid)

  useEffect(() => {
    if (!firebaseConfigured || !tableId) return
    return listenTable(tableId, setTable)
  }, [tableId])

  // Presença: todos veem quem está na sala, mesmo antes de entrar.
  useEffect(() => {
    if (!firebaseConfigured || !tableId || !uid) return
    vistoLocal.current = new Map()
    anterior.current = new Map()
    return listenVoz(tableId, (l) => {
      const t = Date.now()
      for (const p of l) {
        const assinatura = JSON.stringify(p)
        if (anterior.current.get(p.uid) !== assinatura) {
          anterior.current.set(p.uid, assinatura)
          vistoLocal.current.set(p.uid, t)
        }
      }
      setLista(l)
      setAgora(t)
    })
  }, [tableId, uid])

  // Relógio grosso: reavalia quem sumiu.
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 5000)
    return () => window.clearInterval(t)
  }, [])

  const presentes = useMemo(() => {
    const v = vivos(lista, vistoLocal.current, agora)
    // Eu estou na sala pelo meu próprio estado, sem esperar o banco.
    if (naSala && minhaPresenca.current && !v.some((p) => p.uid === uid)) v.push(minhaPresenca.current)
    return ordenarParticipantes(v)
  }, [lista, agora, naSala, uid])

  // O nome com que eu entro: o do meu personagem (o mestre entra como Mestre).
  useEffect(() => {
    if (!tableId || !uid || !table) return
    if (table.gmUid === uid) {
      meuNome.current = { nome: nomeNaSala(true) }
      return
    }
    let vivo = true
    void findMyCharacter(tableId, uid).then((c) => {
      if (vivo) meuNome.current = { nome: nomeNaSala(false, c?.name), characterId: c?.id }
    })
    return () => {
      vivo = false
    }
  }, [tableId, uid, table])

  const sair = useCallback(() => {
    const m = motor.current
    motor.current = null
    m?.desligar()
    if (tableId && uid && minhaPresenca.current) void sairDaVoz(tableId, uid).catch(() => undefined)
    minhaPresenca.current = null
    setNaSala(false)
    setMudo(false)
  }, [tableId, uid])

  const entrar = useCallback(() => {
    if (!tableId || !uid || motor.current) return
    setErro('')
    // No mesmo clique: o som da mesa liga junto, e o áudio da call nasce aqui.
    ligarSomDaMesa()
    const m = new MotorDeVoz(tableId, uid, () => setVersao((v) => v + 1))
    motor.current = m
    setEntrando(true)
    m.ligar(tratamento)
      .then(async () => {
        const quem = meuNome.current ?? { nome: nomeNaSala(Boolean(table && table.gmUid === uid)) }
        const agoraMs = Date.now()
        const p: ParticipanteDeVoz = {
          uid,
          nome: quem.nome,
          characterId: quem.characterId,
          ehMestre: Boolean(table && table.gmUid === uid),
          mudo: false,
          sessao: m.sessao,
          vistoEm: agoraMs,
          entrouEm: agoraMs,
        }
        minhaPresenca.current = p
        await entrarNaVoz(tableId, p)
        setNaSala(true)
      })
      .catch((e) => {
        setErro(mensagemDoMicrofone(e))
        motor.current = null
        m.desligar()
      })
      .finally(() => setEntrando(false))
  }, [tableId, uid, table, tratamento])

  // Batida de coração enquanto está na sala. Regrava a presença inteira (e
  // não só a hora): se ela foi apagada — por outra aba minha, pela faxina do
  // mestre —, volta sozinha.
  useEffect(() => {
    if (!naSala || !tableId || !uid) return
    const t = window.setInterval(() => {
      const p = minhaPresenca.current
      if (p) void entrarNaVoz(tableId, { ...p, vistoEm: Date.now() }).catch(() => undefined)
    }, BATIDA_MS)
    return () => window.clearInterval(t)
  }, [naSala, tableId, uid])

  // Presença minha que sobrou de uma página anterior (recarregou, a aba
  // fechou sem avisar): esta página não está na sala, então tira — senão os
  // outros veem um "fantasma" por até um minuto e ficam tentando conectar.
  const faxinaFeita = useRef(false)
  useEffect(() => {
    if (faxinaFeita.current || !tableId || !uid || motor.current) return
    if (lista.some((p) => p.uid === uid)) {
      faxinaFeita.current = true
      void sairDaVoz(tableId, uid).catch(() => undefined)
    }
  }, [lista, tableId, uid])

  // Sinais de conexão endereçados a mim.
  useEffect(() => {
    if (!naSala || !tableId || !uid) return
    return listenMeusSinais(tableId, uid, (sinais) => {
      for (const s of sinais) void motor.current?.receber(s)
    })
  }, [naSala, tableId, uid])

  // Conexões acompanham quem está na sala.
  useEffect(() => {
    if (naSala) motor.current?.sincronizar(presentes)
  }, [naSala, presentes])

  // O mestre faz a faxina de quem ficou preso na sala (aba fechada sem avisar).
  useEffect(() => {
    if (!ehMestre || !tableId) return
    for (const p of lista) {
      const visto = vistoLocal.current.get(p.uid) ?? 0
      if (p.uid !== uid && agora - visto > SUMIU_MS * 2) void sairDaVoz(tableId, p.uid).catch(() => undefined)
    }
  }, [ehMestre, tableId, lista, agora, uid])

  // Saiu da mesa (voltou para o início): sai da call.
  useEffect(() => {
    if (!tableId && motor.current) sair()
  }, [tableId, sair])

  // Fechar a aba: tenta avisar que saiu (os outros também percebem pela batida).
  useEffect(() => {
    const aoFechar = () => {
      if (tableId && uid && motor.current) void sairDaVoz(tableId, uid)
    }
    window.addEventListener('pagehide', aoFechar)
    return () => window.removeEventListener('pagehide', aoFechar)
  }, [tableId, uid])

  const alternarMudo = useCallback(() => {
    const m = motor.current
    if (!m || !tableId || !uid) return
    const novo = !mudo
    m.mutar(novo)
    setMudo(novo)
    if (minhaPresenca.current) minhaPresenca.current = { ...minhaPresenca.current, mudo: novo }
    void atualizarMinhaVoz(tableId, uid, { mudo: novo, vistoEm: Date.now() }).catch(() => undefined)
  }, [mudo, tableId, uid])

  const mudarTratamento = useCallback(async (t: TratamentoDoMicrofone) => {
    setTratamento(t)
    gravarTratamento(t)
    await motor.current?.mudarTratamento(t)
  }, [])

  const falando = motor.current?.quemFala() ?? new Set<string>()
  const personagensFalando = new Set<string>()
  for (const p of presentes) if (p.characterId && falando.has(p.uid)) personagensFalando.add(p.characterId)

  const valor: Voz = {
    tableId,
    participantes: presentes,
    naSala,
    entrando,
    eu: uid,
    ehMestre,
    mudo,
    falando,
    personagensFalando,
    estadoDe: (u) => motor.current?.estadoDe(u) ?? null,
    volumeDe: (u) => motor.current?.volumeDe(u) ?? 1,
    mudarVolume: (u, v) => motor.current?.mudarVolume(u, v),
    tratamento,
    mudarTratamento,
    entrar,
    sair,
    alternarMudo,
    erro,
    salaCheia: !naSala && presentes.length >= MAXIMO_NA_SALA,
  }

  return <VozContext.Provider value={valor}>{children}</VozContext.Provider>
}
