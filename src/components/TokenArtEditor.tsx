import { useState } from 'react'
import { Button, Input } from './ui'
import { AvisoDoDrive } from './AvisoDoDrive'
import { ehLinkDoDrive, normalizeImageUrl } from '../lib/imageUrl'
import { modoDaPeca, podeUsarPng } from '../lib/tokenArt'
import type { TokenArt, TokenMode, TokenVistas } from '../types'

/**
 * O PNG de peça de uma ficha — só para o mestre.
 *
 * Existe em dois lugares de propósito: no quadro da aba *Peças*, para o mestre
 * resolver a mesa inteira de uma vez, e aqui na ficha, que é onde quem está
 * olhando um NPC de ficha completa procura a imagem dele. Um controle só, no
 * lugar "certo", vira um controle que ninguém acha.
 */
export function TokenArtEditor({
  ficha,
  onGravar,
  compacto = false,
}: {
  ficha: TokenArt & { imageUrl?: string }
  onGravar: (patch: { tokenUrl?: string; tokenMode?: TokenMode; tokenVistas?: TokenVistas }) => Promise<void> | void
  /** Na ficha o espaço é curto; no painel do mestre cabe a explicação. */
  compacto?: boolean
}) {
  const [aberto, setAberto] = useState(false)
  const [rascunho, setRascunho] = useState<string | null>(null)

  const valor = rascunho ?? ficha.tokenUrl ?? ''
  const modo = modoDaPeca(ficha)
  const temPng = podeUsarPng(ficha)

  function gravarLink() {
    // Link do Drive vira endereço servível antes de gravar; apagar o link
    // desliga o PNG junto, senão sobraria modo ligado sem imagem.
    const limpo = normalizeImageUrl(valor) ?? ''
    setRascunho(limpo || null)
    if (limpo === (ficha.tokenUrl ?? '')) return
    void onGravar({ tokenUrl: limpo || undefined, ...(limpo ? {} : { tokenMode: 'ficha' as TokenMode }) })
  }

  if (!aberto) {
    return (
      <button className="text-[11px] text-orange-400 hover:text-orange-200" onClick={() => setAberto(true)}>
        peça no mapa{modo === 'png' ? ' · PNG' : ''}
      </button>
    )
  }

  return (
    <div className={`flex flex-col gap-1 ${compacto ? 'w-44' : 'w-full'}`}>
      {!compacto && (
        <p className="text-[11px] leading-relaxed text-orange-300/50">
          PNG sem fundo para a peça no mapa. O retrato da ficha continua onde está.
        </p>
      )}
      <Input
        value={valor}
        placeholder="link do PNG sem fundo (virado para cima)"
        className="text-[11px]"
        onChange={(e) => setRascunho(e.target.value)}
        onBlur={gravarLink}
      />
      <VistasDaPeca ficha={ficha} onGravar={onGravar} />
      <div className="flex flex-wrap gap-1">
        <Button
          variant={modo === 'ficha' ? 'primary' : 'ghost'}
          className="px-2 py-0.5 text-[11px]"
          onClick={() => onGravar({ tokenMode: 'ficha' })}
        >
          retrato
        </Button>
        <Button
          variant={modo === 'png' ? 'primary' : 'ghost'}
          className="px-2 py-0.5 text-[11px]"
          disabled={!temPng}
          title={temPng ? 'Usar o PNG sem fundo no mapa' : 'Cole um link primeiro'}
          onClick={() => onGravar({ tokenMode: 'png' })}
        >
          PNG
        </Button>
        <Button variant="ghost" className="px-2 py-0.5 text-[11px]" onClick={() => setAberto(false)}>
          fechar
        </Button>
      </div>
      {ehLinkDoDrive(ficha.tokenUrl) && <AvisoDoDrive />}
    </div>
  )
}

/** As sete vistas além da principal, cada uma no seu canto da rosa dos ventos
 * (3×3 do `sm` para cima; no celular, uma coluna no sentido do relógio). */
const LADOS: { chave: keyof TokenVistas; rotulo: string; lugar: string }[] = [
  { chave: 'cimaDireita', rotulo: 'cima-direita (45°)', lugar: 'sm:col-start-3 sm:row-start-1' },
  { chave: 'direita', rotulo: 'direita (90°)', lugar: 'sm:col-start-3 sm:row-start-2' },
  { chave: 'baixoDireita', rotulo: 'baixo-direita (135°)', lugar: 'sm:col-start-3 sm:row-start-3' },
  { chave: 'baixo', rotulo: 'baixo (180°)', lugar: 'sm:col-start-2 sm:row-start-3' },
  { chave: 'baixoEsquerda', rotulo: 'baixo-esquerda (225°)', lugar: 'sm:col-start-1 sm:row-start-3' },
  { chave: 'esquerda', rotulo: 'esquerda (270°)', lugar: 'sm:col-start-1 sm:row-start-2' },
  { chave: 'cimaEsquerda', rotulo: 'cima-esquerda (315°)', lugar: 'sm:col-start-1 sm:row-start-1' },
]

/**
 * As outras três imagens da peça, uma por direção. O PNG principal é a peça
 * virada para cima; o botão de girar (90° por clique) troca para a imagem da
 * direção nova. Direção sem imagem continua girando o PNG principal.
 */
export function VistasDaPeca({
  ficha,
  onGravar,
}: {
  ficha: TokenArt
  onGravar: (patch: { tokenVistas: TokenVistas }) => Promise<void> | void
}) {
  const [aberto, setAberto] = useState(false)
  const [rascunho, setRascunho] = useState<TokenVistas>({})
  const quantas = LADOS.filter((l) => ficha.tokenVistas?.[l.chave]).length

  function gravar(chave: keyof TokenVistas) {
    const digitado = rascunho[chave]
    if (digitado === undefined) return
    const limpo = normalizeImageUrl(digitado) ?? ''
    if (limpo === (ficha.tokenVistas?.[chave] ?? '')) return
    const proximas: TokenVistas = { ...ficha.tokenVistas }
    if (limpo) proximas[chave] = limpo
    else delete proximas[chave]
    setRascunho((p) => ({ ...p, [chave]: limpo }))
    void onGravar({ tokenVistas: proximas })
  }

  if (!aberto) {
    return (
      <button className="self-start text-[11px] text-orange-400 hover:text-orange-200" onClick={() => setAberto(true)} data-abrir-vistas>
        + imagens por direção ({quantas + (ficha.tokenUrl ? 1 : 0)} de 8)
      </button>
    )
  }

  return (
    <div className="flex w-full flex-col gap-1 rounded-sm border border-[color:var(--line)] p-1.5" data-vistas-da-peca>
      <p className="text-[10px] leading-relaxed text-orange-300/60">
        O PNG de cima é a peça virada para cima (0°). Ao girar, o mapa usa a imagem mais próxima do ângulo entre as
        que você colocou e gira só a diferença. Não precisa preencher todas: as que faltarem ficam por conta da vizinha.
      </p>
      <div className="grid gap-1 sm:grid-cols-3" data-rosa-das-vistas>
      <span className="hidden flex-col justify-center rounded-sm border border-dashed border-[color:var(--line)] px-1.5 text-[10px] text-orange-300/60 sm:col-start-2 sm:row-start-1 sm:flex">
        cima (0°): o PNG principal
      </span>
      <span className="hidden items-center justify-center text-[10px] uppercase tracking-[0.1em] text-orange-300/40 sm:col-start-2 sm:row-start-2 sm:flex">
        peça
      </span>
      {LADOS.map((l) => (
        <label key={l.chave} className={`flex min-w-0 flex-col gap-0.5 text-[10px] text-orange-400/70 ${l.lugar}`}>
          {l.rotulo}
          <Input
            value={rascunho[l.chave] ?? ficha.tokenVistas?.[l.chave] ?? ''}
            placeholder="link do PNG sem fundo"
            className="text-[11px]"
            onChange={(e) => setRascunho((p) => ({ ...p, [l.chave]: e.target.value }))}
            onBlur={() => gravar(l.chave)}
            data-vista={l.chave}
          />
        </label>
      ))}
      </div>
      <button className="self-start text-[10px] text-orange-400/70 hover:text-white" onClick={() => setAberto(false)}>
        fechar direções
      </button>
    </div>
  )
}
