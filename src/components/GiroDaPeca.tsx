import { useState } from 'react'
import { Button } from './ui'
import { giroNormal } from '../lib/tokenArt'

/**
 * O giro livre da peça, de 0° a 359°.
 *
 * A peça pode apontar para qualquer ângulo; o mapa escolhe, entre as quatro
 * imagens dela, a da direção mais próxima e gira só a diferença (veja
 * `arteDaPeca`). A régua mostra o giro na hora, sem gravar a cada pixel:
 * grava ao soltar — o mesmo combinado do arraste das peças.
 */
export function GiroDaPeca({
  rotation,
  onPreview,
  onCommit,
}: {
  rotation: number | undefined
  /** Mostra o giro no mapa enquanto a régua anda, sem gravar. */
  onPreview?: (r: number) => void
  onCommit: (r: number) => void
}) {
  const gravado = giroNormal(rotation)
  // Enquanto a régua anda, ela manda no número; parada, segue o que está
  // gravado (e acompanha se outro aparelho girar a peça).
  const [arrastando, setArrastando] = useState<number | null>(null)
  const valor = arrastando ?? gravado

  function soltar() {
    if (arrastando === null) return
    onCommit(arrastando)
    setArrastando(null)
  }
  const passo = (d: number) => onCommit(giroNormal(gravado + d))

  return (
    <span className="flex items-center gap-1" data-giro-da-peca>
      <Button variant="ghost" className="px-1 py-0.5 text-[10px]" title="Gira 15° para a esquerda" onClick={() => passo(-15)} data-giro-menos>
        ↺
      </Button>
      <input
        type="range"
        min={0}
        max={359}
        step={1}
        value={valor}
        className="w-24 accent-orange-500"
        title="Giro livre"
        onChange={(e) => {
          const r = Number(e.target.value)
          setArrastando(r)
          onPreview?.(r)
        }}
        onPointerUp={soltar}
        onKeyUp={soltar}
        onBlur={soltar}
        data-giro-regua
      />
      <Button variant="ghost" className="px-1 py-0.5 text-[10px]" title="Gira 15° para a direita" onClick={() => passo(15)} data-giro-mais>
        ↻
      </Button>
      <span className="w-8 text-right text-[10px] tabular-nums text-orange-200" data-giro-valor>
        {valor}°
      </span>
      <Button variant="ghost" className="px-1.5 py-0.5 text-[10px]" title="Gira 90°" onClick={() => passo(90)} data-giro-90>
        girar 90°
      </Button>
    </span>
  )
}
