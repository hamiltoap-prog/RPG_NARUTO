import { razaoDoTom, respostaDoAmbiente, type EfeitosDeVoz } from './efeitosDeVoz'

/**
 * O "pedal de efeitos" do mestre, montado com o Web Audio do navegador.
 *
 *   microfone ─┬─ direto ─────────────┐
 *              └─ voz sombria ────────┤ (tom abaixo + graves + agudos cortados)
 *                                     base ─┬─ seco ─────────────┐
 *                                           ├─ eco (com repetição)┤
 *                                           └─ reverb ────────────┤
 *                                                                 soma → para a mesa
 *                                                                      → (me ouvir, com fone)
 *
 * Tudo é montado uma vez; ligar, desligar e mexer nos controles só muda
 * volumes e tempos, com rampas curtas — nada estala no ouvido de quem ouve.
 *
 * A troca de tom usa o método clássico de duas linhas de atraso moduladas,
 * cruzando entre si (o "Jungle", de Chris Wilson): funciona com os nós comuns
 * do navegador, sem processamento próprio. Acrescenta uns 0,1 s de atraso à
 * voz do mestre — só quando a voz sombria está ligada.
 */

const ATRASO = 0.1
const CRUZAMENTO = 0.05
const JANELA = 0.1

function bufferDeCruzamento(ctx: BaseAudioContext): AudioBuffer {
  const taxa = ctx.sampleRate
  const ativo = Math.floor(JANELA * taxa)
  const resto = Math.floor((JANELA - 2 * CRUZAMENTO) * taxa)
  const b = ctx.createBuffer(1, ativo + resto, taxa)
  const p = b.getChannelData(0)
  const fade = CRUZAMENTO * taxa
  for (let i = 0; i < ativo; i++) {
    if (i < fade) p[i] = Math.sqrt(i / fade)
    else if (i >= ativo - fade) p[i] = Math.sqrt(1 - (i - (ativo - fade)) / fade)
    else p[i] = 1
  }
  return b
}

function bufferDeAtraso(ctx: BaseAudioContext): AudioBuffer {
  const taxa = ctx.sampleRate
  const ativo = Math.floor(JANELA * taxa)
  const resto = Math.floor((JANELA - 2 * CRUZAMENTO) * taxa)
  const b = ctx.createBuffer(1, ativo + resto, taxa)
  const p = b.getChannelData(0)
  // Atraso crescendo dentro da janela: a voz "anda mais devagar" = tom abaixo.
  for (let i = 0; i < ativo; i++) p[i] = i / ativo
  return b
}

/** Abaixa o tom da voz. `razao` < 1 (0,5 = uma oitava abaixo). */
export class AbaixaTom {
  readonly entrada: GainNode
  readonly saida: GainNode
  private profundidade1: GainNode
  private profundidade2: GainNode
  private fontes: AudioBufferSourceNode[] = []

  constructor(ctx: BaseAudioContext) {
    this.entrada = ctx.createGain()
    this.saida = ctx.createGain()
    const atrasoBuf = bufferDeAtraso(ctx)
    const cruzBuf = bufferDeCruzamento(ctx)
    const mod1 = ctx.createBufferSource()
    const mod2 = ctx.createBufferSource()
    const fade1 = ctx.createBufferSource()
    const fade2 = ctx.createBufferSource()
    for (const [f, b] of [
      [mod1, atrasoBuf],
      [mod2, atrasoBuf],
      [fade1, cruzBuf],
      [fade2, cruzBuf],
    ] as const) {
      f.buffer = b
      f.loop = true
      this.fontes.push(f)
    }
    this.profundidade1 = ctx.createGain()
    this.profundidade2 = ctx.createGain()
    const linha1 = ctx.createDelay(1)
    const linha2 = ctx.createDelay(1)
    mod1.connect(this.profundidade1).connect(linha1.delayTime)
    mod2.connect(this.profundidade2).connect(linha2.delayTime)
    const mix1 = ctx.createGain()
    const mix2 = ctx.createGain()
    mix1.gain.value = 0
    mix2.gain.value = 0
    fade1.connect(mix1.gain)
    fade2.connect(mix2.gain)
    this.entrada.connect(linha1).connect(mix1).connect(this.saida)
    this.entrada.connect(linha2).connect(mix2).connect(this.saida)
    const t = ctx.currentTime + 0.05
    const t2 = t + JANELA - CRUZAMENTO
    mod1.start(t)
    fade1.start(t)
    mod2.start(t2)
    fade2.start(t2)
  }

  definir(razao: number, ctx: BaseAudioContext) {
    // Inclinação do atraso = 1 − razão; a janela varre ATRASO × força.
    const forca = 2 * (1 - Math.min(1, Math.max(0.25, razao)))
    const alvo = 0.5 * ATRASO * forca
    this.profundidade1.gain.setTargetAtTime(alvo, ctx.currentTime, 0.01)
    this.profundidade2.gain.setTargetAtTime(alvo, ctx.currentTime, 0.01)
  }

  parar() {
    for (const f of this.fontes) {
      try {
        f.stop()
      } catch {
        // já parado
      }
    }
  }
}

const rampa = (p: AudioParam, v: number, ctx: AudioContext) => p.setTargetAtTime(v, ctx.currentTime, 0.04)

export class CadeiaDeEfeitos {
  private ctx: AudioContext
  private fonte: MediaStreamAudioSourceNode
  private direto: GainNode
  private sombra: GainNode
  private tom: AbaixaTom
  private graves: BiquadFilterNode
  private abafar: BiquadFilterNode
  private base: GainNode
  private seco: GainNode
  private linhaDoEco: DelayNode
  private repeticao: GainNode
  private ecoMolhado: GainNode
  private sala: ConvolverNode
  private reverbMolhado: GainNode
  private soma: GainNode
  private monitor: GainNode
  private destino: MediaStreamAudioDestinationNode
  private tamanhoAtual = 0
  private timerDoReverb: number | null = null

  constructor(ctx: AudioContext, microfone: MediaStream) {
    this.ctx = ctx
    this.fonte = ctx.createMediaStreamSource(microfone)
    this.direto = ctx.createGain()
    this.sombra = ctx.createGain()
    this.sombra.gain.value = 0
    this.tom = new AbaixaTom(ctx)
    this.graves = ctx.createBiquadFilter()
    this.graves.type = 'lowshelf'
    this.graves.frequency.value = 220
    this.abafar = ctx.createBiquadFilter()
    this.abafar.type = 'lowpass'
    this.abafar.frequency.value = 9000
    this.base = ctx.createGain()
    this.seco = ctx.createGain()

    this.linhaDoEco = ctx.createDelay(1.5)
    this.repeticao = ctx.createGain()
    this.repeticao.gain.value = 0
    const filtroDoEco = ctx.createBiquadFilter()
    filtroDoEco.type = 'lowpass'
    filtroDoEco.frequency.value = 3500
    this.ecoMolhado = ctx.createGain()
    this.ecoMolhado.gain.value = 0

    this.sala = ctx.createConvolver()
    this.reverbMolhado = ctx.createGain()
    this.reverbMolhado.gain.value = 0

    this.soma = ctx.createGain()
    this.monitor = ctx.createGain()
    this.monitor.gain.value = 0
    this.destino = ctx.createMediaStreamDestination()

    // microfone → (direto | sombra) → base
    this.fonte.connect(this.direto).connect(this.base)
    this.fonte.connect(this.tom.entrada)
    this.tom.saida.connect(this.graves).connect(this.abafar).connect(this.sombra).connect(this.base)
    // base → seco + eco (com laço de repetição filtrado) + reverb → soma
    this.base.connect(this.seco).connect(this.soma)
    this.base.connect(this.linhaDoEco)
    this.linhaDoEco.connect(filtroDoEco).connect(this.repeticao).connect(this.linhaDoEco)
    this.linhaDoEco.connect(this.ecoMolhado).connect(this.soma)
    this.base.connect(this.sala).connect(this.reverbMolhado).connect(this.soma)
    // soma → para a mesa, e → os ouvidos do mestre (só se ele pedir)
    this.soma.connect(this.destino)
    this.soma.connect(this.monitor).connect(ctx.destination)
  }

  /** A trilha que vai para a mesa. */
  get trilha(): MediaStreamTrack {
    return this.destino.stream.getAudioTracks()[0]
  }

  /** Troca o microfone (outro aparelho, outro tratamento) sem refazer o pedal. */
  trocarEntrada(microfone: MediaStream) {
    this.fonte.disconnect()
    this.fonte = this.ctx.createMediaStreamSource(microfone)
    this.fonte.connect(this.direto)
    this.fonte.connect(this.tom.entrada)
  }

  ajustar(e: EfeitosDeVoz) {
    const c = this.ctx
    const ativo = e.ativo
    const sombria = ativo && e.sombria.ligado
    rampa(this.direto.gain, sombria ? 0 : 1, c)
    rampa(this.sombra.gain, sombria ? 1 : 0, c)
    this.tom.definir(razaoDoTom(e.sombria.tom), c)
    rampa(this.graves.gain, 9 * e.sombria.peso, c)
    rampa(this.abafar.frequency, 9000 - 6000 * e.sombria.peso, c)

    const eco = ativo && e.eco.ligado
    rampa(this.linhaDoEco.delayTime, e.eco.tempo, c)
    rampa(this.repeticao.gain, eco ? e.eco.repeticoes : 0, c)
    rampa(this.ecoMolhado.gain, eco ? e.eco.volume : 0, c)

    const reverb = ativo && e.reverb.ligado
    rampa(this.reverbMolhado.gain, reverb ? e.reverb.volume : 0, c)
    // Recalcular a "sala" custa: só quando o tamanho muda, e com uma folga
    // enquanto o mestre arrasta o controle.
    if (reverb && Math.abs(this.tamanhoAtual - e.reverb.tamanho) > 0.05) {
      if (this.timerDoReverb) window.clearTimeout(this.timerDoReverb)
      const tamanho = e.reverb.tamanho
      this.timerDoReverb = window.setTimeout(() => this.montarSala(tamanho), this.tamanhoAtual ? 250 : 0)
    }

    rampa(this.monitor.gain, e.meOuvir ? 1 : 0, c)
  }

  private montarSala(segundos: number) {
    const [l, r] = respostaDoAmbiente(this.ctx.sampleRate, segundos)
    const b = this.ctx.createBuffer(2, l.length, this.ctx.sampleRate)
    b.copyToChannel(l as Float32Array<ArrayBuffer>, 0)
    b.copyToChannel(r as Float32Array<ArrayBuffer>, 1)
    this.sala.buffer = b
    this.tamanhoAtual = segundos
  }

  desligar() {
    if (this.timerDoReverb) window.clearTimeout(this.timerDoReverb)
    this.tom.parar()
    this.fonte.disconnect()
    this.soma.disconnect()
    this.monitor.disconnect()
    this.trilha.stop()
  }
}
