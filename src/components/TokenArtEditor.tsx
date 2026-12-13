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

const LADOS: { chave: keyof TokenVistas; rotulo: string }[] = [
  { chave: 'direita', rotulo: 'virado para a direita (90°)' },
  { chave: 'baixo', rotulo: 'virado para baixo (180°)' },
  { chave: 'esquerda', rotulo: 'virado para a esquerda (270°)' },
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
        + imagens por direção ({quantas + (ficha.tokenUrl ? 1 : 0)} de 4)
      </button>
    )
  }

  return (
    <div className="flex w-full flex-col gap-1 rounded-sm border border-[color:var(--line)] p-1.5" data-vistas-da-peca>
      <p className="text-[10px] leading-relaxed text-orange-300/60">
        O PNG de cima é a peça virada para cima. Cada clique em girar (90°) troca para a imagem da direção nova; sem
        imagem, o PNG principal gira.
      </p>
      {LADOS.map((l) => (
        <label key={l.chave} className="flex flex-col gap-0.5 text-[10px] text-orange-400/70">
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
      <button className="self-start text-[10px] text-orange-400/70 hover:text-white" onClick={() => setAberto(false)}>
        fechar direções
      </button>
    </div>
  )
}
