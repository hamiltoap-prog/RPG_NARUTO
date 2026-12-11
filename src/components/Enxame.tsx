/**
 * Visual de enxame, por cima e em volta da peça.
 *
 * Um inseto só na peça não diz que ali tem centenas deles. Então a peça de
 * enxame ganha uma nuvem escura em volta, pontinhos zumbindo em duas órbitas
 * (cada uma girando para um lado) e duas cópias pequenas do bicho nas
 * bordas. Tudo em CSS, sem custo de rede; com "reduzir movimento" ligado no
 * aparelho, fica parado.
 *
 * O componente ocupa a caixa da peça (absolute inset-0) e não pega clique.
 */

/** Pontinhos das duas órbitas: ângulo (graus) e distância do centro (% do raio). */
const ORBITA_A = [
  [0, 1.06],
  [47, 1.14],
  [95, 1.02],
  [140, 1.16],
  [188, 1.08],
  [232, 1.13],
  [280, 1.04],
  [325, 1.15],
] as const
const ORBITA_B = [
  [20, 1.26],
  [85, 1.3],
  [150, 1.22],
  [215, 1.28],
  [290, 1.24],
] as const

function Pontos({ lista, classe }: { lista: readonly (readonly [number, number])[]; classe: string }) {
  return (
    <span className={`enxame-orbita ${classe}`}>
      {lista.map(([angulo, raio], i) => {
        const rad = (angulo * Math.PI) / 180
        return (
          <span
            key={i}
            className="enxame-ponto"
            style={{
              left: `${50 + Math.cos(rad) * 50 * raio}%`,
              top: `${50 + Math.sin(rad) * 50 * raio}%`,
              animationDelay: `${(i * 137) % 600}ms`,
            }}
          />
        )
      })}
    </span>
  )
}

/** Fica ATRÁS da peça: nuvem e as duas cópias pequenas. */
export function EnxameAtras({ url }: { url?: string }) {
  return (
    <span className="pointer-events-none absolute left-0 top-0 aspect-square w-full" data-enxame>
      <span className="enxame-nuvem" />
      {url && (
        <>
          <img src={url} alt="" draggable={false} className="enxame-copia enxame-copia-a" />
          <img src={url} alt="" draggable={false} className="enxame-copia enxame-copia-b" />
        </>
      )}
    </span>
  )
}

/** Fica NA FRENTE da peça: os pontinhos zumbindo. */
export function EnxameNaFrente() {
  return (
    <span className="pointer-events-none absolute left-0 top-0 z-[2] aspect-square w-full">
      <Pontos lista={ORBITA_A} classe="enxame-orbita-a" />
      <Pontos lista={ORBITA_B} classe="enxame-orbita-b" />
    </span>
  )
}
