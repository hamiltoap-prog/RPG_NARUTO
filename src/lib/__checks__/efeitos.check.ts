import {
  EFEITOS_DESLIGADOS,
  EFEITOS_PRONTOS,
  aplicarPronto,
  normalizarEfeitos,
  prontoAtual,
  razaoDoTom,
  respostaDoAmbiente,
  temEfeito,
} from '../efeitosDeVoz'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// --- Desligado por padrão, e "ativo" sem nada ligado não mexe na voz
{
  ok(!temEfeito(EFEITOS_DESLIGADOS), 'padrão: voz limpa')
  ok(!temEfeito({ ...EFEITOS_DESLIGADOS, ativo: true }), 'ativo sem nenhum efeito ligado: voz limpa')
  ok(!temEfeito({ ...EFEITOS_DESLIGADOS, eco: { ...EFEITOS_DESLIGADOS.eco, ligado: true } }), 'efeito ligado com o geral desligado: voz limpa')
}

// --- Efeitos prontos: um clique liga, e dá para saber qual está valendo
{
  for (const p of EFEITOS_PRONTOS) {
    const e = aplicarPronto(EFEITOS_DESLIGADOS, p.id)
    ok(e.ativo && temEfeito(e), `${p.nome} liga os efeitos`)
    ok(prontoAtual(e) === p.id, `${p.nome} é reconhecido como o atual`)
    ok(JSON.stringify(normalizarEfeitos(e)) === JSON.stringify(e), `${p.nome} já está dentro dos limites`)
  }
  const ajustado = aplicarPronto(EFEITOS_DESLIGADOS, 'caverna')
  ajustado.reverb.volume = 0.9
  ok(prontoAtual(ajustado) === null, 'mexeu num ajuste: não é mais o pronto')
  const comFone = aplicarPronto({ ...EFEITOS_DESLIGADOS, meOuvir: true }, 'templo')
  ok(comFone.meOuvir, 'o pronto não mexe no "me ouvir"')
  ok(aplicarPronto(EFEITOS_DESLIGADOS, 'nao-existe') === EFEITOS_DESLIGADOS, 'pronto desconhecido não muda nada')
}

// --- Limites: valor maluco não estoura o áudio
{
  const e = normalizarEfeitos({
    ativo: true,
    eco: { ligado: true, tempo: 50, repeticoes: 5, volume: -1 },
    reverb: { ligado: true, tamanho: Number.NaN, volume: 3 },
    sombria: { ligado: true, tom: 7, peso: 2 },
  })
  ok(e.eco.tempo === 1.2 && e.eco.repeticoes === 0.85 && e.eco.volume === 0, 'eco preso nos limites (repetição < 1: o eco nunca cresce sem fim)')
  ok(e.reverb.tamanho === 0.3 && e.reverb.volume === 1, 'reverb preso nos limites')
  ok(e.sombria.tom === 0 && e.sombria.peso === 1, 'voz sombria só abaixa o tom')
  ok(JSON.stringify(normalizarEfeitos(null)) === JSON.stringify(EFEITOS_DESLIGADOS), 'nada guardado: desligado')
  ok(normalizarEfeitos({ eco: { ligado: true } as never }).eco.tempo === EFEITOS_DESLIGADOS.eco.tempo, 'ajuste faltando vem do padrão')
}

// --- O som do ambiente do reverb
{
  let s = 1
  const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const [l, r] = respostaDoAmbiente(48000, 2, rng)
  ok(l.length === 96000 && r.length === 96000, 'tamanho em amostras = taxa × segundos')
  const energia = (a: Float32Array, i0: number, i1: number) => {
    let e = 0
    for (let i = i0; i < i1; i++) e += a[i] * a[i]
    return e
  }
  ok(energia(l, 0, 9600) > energia(l, 86400, 96000) * 20, 'o som decai: o começo é muito mais forte que o fim')
  ok(l.some((x, i) => x !== r[i]), 'dois canais diferentes (sensação de espaço)')
  ok(Math.abs(razaoDoTom(-12) - 0.5) < 1e-9 && razaoDoTom(0) === 1, 'semitons → razão do tom')
}

console.log('OK: checagens dos efeitos de voz passaram')
