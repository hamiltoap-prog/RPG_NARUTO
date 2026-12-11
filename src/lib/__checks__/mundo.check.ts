import { MAPA_DO_MUNDO, PAISES } from '../../data/mundo'
import { caixaDoPais, caminhoSvg, dentroDoPoligono, enquadrar, interpolar, paisNoPonto, type Ponto } from '../mundo'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// --- Ponto no polígono
{
  const quadrado: Ponto[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]
  ok(dentroDoPoligono([0.5, 0.5], quadrado), 'meio do quadrado')
  ok(!dentroDoPoligono([1.5, 0.5], quadrado), 'fora do quadrado')
}

// --- Os países do mapa: cada vila escrita na imagem cai no país certo
// (posições lidas da própria imagem, em pixels).
{
  const px = (x: number, y: number): Ponto => [x / MAPA_DO_MUNDO.largura, y / MAPA_DO_MUNDO.altura]
  const casos: [Ponto, string][] = [
    [px(660, 608), 'fogo'], // Vila da Folha
    [px(645, 652), 'fogo'], // Cidade de Tanuki
    [px(790, 488), 'fogo'], // Vila de Hachiyó
    [px(855, 880), 'fogo'], // ponta da península
    [px(243, 740), 'vento'], // Vila da Areia
    [px(380, 240), 'terra'], // Vila da Pedra
    [px(1245, 708), 'agua'], // Vila da Água
    [px(1035, 286), 'relampago'], // Vila da Nuvem
    [px(685, 365), 'som'], // Vila do Som
    [px(376, 548), 'chuva'], // Vila da Chuva
    [px(433, 410), 'grama'], // Vila da Grama
    [px(498, 322), 'urso'],
    [px(246, 472), 'mel'],
    [px(680, 190), 'ferro'],
    [px(828, 335), 'termais'],
    [px(940, 488), 'nevoa'],
    [px(110, 410), 'passaros'], // a oeste
    [px(1345, 320), 'passaros'], // na ilha a leste
    [px(700, 800), 'onda'],
    [px(675, 876), 'onda'], // Ponte de Kannabi
    [px(480, 870), 'cachoeira'],
    [px(1135, 760), 'ilhas_mar'],
  ]
  for (const [p, id] of casos) {
    const achado = paisNoPonto(p, PAISES)
    ok(achado?.id === id, `(${p.map((v) => v.toFixed(3))}) devia ser ${id}, deu ${achado?.id ?? 'nada'}`)
  }
  // Mar e ilhas sem nome não são país.
  for (const mar of [px(700, 60), px(1250, 470), px(760, 980), px(1000, 880), px(1080, 420), px(1345, 60)]) {
    ok(paisNoPonto(mar, PAISES) === undefined, `(${mar.map((v) => v.toFixed(3))}) é mar/fora`)
  }
  ok(new Set(PAISES.map((p) => p.id)).size === PAISES.length, 'ids únicos')
  ok(PAISES.find((p) => p.id === 'passaros')!.areas.length === 2, 'Pássaros tem duas áreas')
}

// --- Enquadramento
{
  const fogo = caixaDoPais(PAISES.find((p) => p.id === 'fogo')!)
  const q = enquadrar(fogo)
  ok(q.x <= fogo.x && q.y <= fogo.y && q.x + q.w >= fogo.x + fogo.w && q.y + q.h >= fogo.y + fogo.h, 'o enquadramento contém o país')
  ok(q.x >= 0 && q.y >= 0 && q.x + q.w <= 1 + 1e-9 && q.y + q.h <= 1 + 1e-9, 'sem sair da imagem')
  const canto = enquadrar({ x: 0.98, y: 0.98, w: 0.01, h: 0.01 })
  ok(canto.w === 0.18 && canto.x + canto.w <= 1 + 1e-9, 'caixa pequena no canto ganha o mínimo e fica dentro')
  const meio = interpolar({ x: 0, y: 0, w: 1, h: 1 }, { x: 0.5, y: 0.5, w: 0.2, h: 0.2 }, 0.5)
  ok(Math.abs(meio.x - 0.25) < 1e-9 && Math.abs(meio.w - 0.6) < 1e-9, 'meio do caminho')
  ok(caminhoSvg([[[0, 0], [1, 0], [0, 1]]], 10, 10) === 'M0.0 0.0 L10.0 0.0 L0.0 10.0 Z', 'caminho svg')
}

console.log('mundo: ok')

// --- Ajustes do mestre e edição das margens
{
  const { aplicarAjustes, areasDoBanco, areasParaGravar, encaixar, infoDaMesa, inserirPonto, moverPonto, removerPonto, temInfo, zoomEm } =
    await import('../mundo')
  const { INFO_DOS_PAISES } = await import('../../data/mundoInfo')
  const tri: Ponto[][] = [[[0.1, 0.1], [0.3, 0.1], [0.2, 0.3]]]
  const ida = areasDoBanco(areasParaGravar(tri))
  ok(JSON.stringify(ida) === JSON.stringify(tri), 'gravar e ler as margens volta igual')
  ok(areasDoBanco([{ p: [0, 0, 1, 1] }]) === undefined, 'área com menos de 3 pontos é descartada')
  const ajustados = aplicarAjustes(PAISES, { mel: { areas: areasParaGravar(tri) } })
  ok(JSON.stringify(ajustados.find((p) => p.id === 'mel')!.areas) === JSON.stringify(tri), 'a margem do mestre passa por cima')
  ok(ajustados.find((p) => p.id === 'fogo') === PAISES.find((p) => p.id === 'fogo'), 'os outros países ficam como estão')

  const movido = moverPonto(tri, 0, 0, [0.15, 2])
  ok(movido[0][0][1] === 1 && tri[0][0][1] === 0.1, 'mover não sai da imagem e não mexe no original')
  const { areas, novo } = inserirPonto(tri, 0, 0)
  ok(areas[0].length === 4 && novo === 1 && Math.abs(areas[0][1][0] - 0.2) < 1e-9, 'inserir cria o ponto no meio da aresta')
  ok(removerPonto(tri, 0, 0)[0].length === 3, 'nunca fica com menos de 3 pontos')
  ok(removerPonto(areas, 0, 1)[0].length === 3, 'apagar tira o ponto')
  const grudou = encaixar([0.5, 0.5], [[0.505, 0.5], [0.9, 0.9]], 0.01)
  ok(grudou[0] === 0.505, 'gruda no vizinho perto')
  ok(encaixar([0.5, 0.5], [[0.6, 0.5]], 0.01)[0] === 0.5, 'longe não gruda')
  const z = zoomEm({ x: 0, y: 0, w: 1, h: 1 }, [0.5, 0.5], 0.5)
  ok(Math.abs(z.w - 0.5) < 1e-9 && Math.abs(z.x - 0.25) < 1e-9, 'zoom no centro')

  // Informações: todo país tem entrada; os sem informação ficam vazios.
  for (const p of PAISES) ok(p.id in INFO_DOS_PAISES, `${p.id} tem entrada de informações`)
  ok(!temInfo(INFO_DOS_PAISES.mel) && !temInfo(INFO_DOS_PAISES.nevoa), 'Mel e Névoa: informações não disponíveis')
  ok(temInfo(INFO_DOS_PAISES.fogo) && /Hokage/.test(INFO_DOS_PAISES.fogo!.lider!), 'Fogo tem o Hokage')
  ok(infoDaMesa(INFO_DOS_PAISES.fogo, { info: { clima: 'Frio' } })!.clima === 'Frio', 'o texto do mestre passa por cima')
  ok(infoDaMesa(INFO_DOS_PAISES.fogo, { info: {} }) === INFO_DOS_PAISES.fogo, 'texto vazio do mestre volta ao do app')
}

console.log('mundo (edição): ok')
