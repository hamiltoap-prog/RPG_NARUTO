"""Recorta um board de gente comum e monta cada personagem no fundo do país.

Uso (na raiz do projeto):
  python3 -I scripts/gente/recortar.py <board.webp|png> <pais|neutro> [pasta_de_saida] [--modelo=oficios|autoridade|demais] [--diag]

- O board tem fundo transparente, o nome da função em cima dos bustos e segue
  um dos MODELOS: "comercio" (padrão: 8 linhas de 5, uma linha por tipo) ou
  "oficios" (6 linhas de 4: dois tipos por linha, homem e depois mulher) ou
  "autoridade" (6 linhas de 3, uma linha por tipo) ou "demais" (13 linhas
  de 6: dois tipos por linha, 3 bustos cada).
- <pais> é o id do país (fogo, vento, terra, agua, relampago, grama, chuva,
  som...). "neutro" é o board "Regiões diversas", que vale para os países sem
  board próprio.
- O fundo vem de scripts/gente/fundos/<pais>.png; país sem fundo próprio usa
  o neutro.
- Saída padrão: public/gente/<tipo>-<pais>-<n>.webp (neutro: <tipo>-<n>.webp),
  512x512, no mesmo enquadramento das fichas feitas à mão (busto em escala
  fixa, base escondida atrás do anel, recortado no círculo).
- Depois, ponha o sexo de cada imagem em src/data/imagensDaGente.ts e rode
  npm run check (ela confere se todo arquivo tem entrada e vice-versa).
- --diag só mostra como o board foi separado, sem gravar nada.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from pecas import componentes  # noqa: E402

# Cada modelo de board: os tipos na ordem de leitura (linha por linha, da
# esquerda para a direita), quantos bustos por linha e quantos por tipo.
MODELOS = {
    # 8 linhas × 5 bustos; uma linha por tipo
    'comercio': {
        'tipos': [
            'vendedor-ambulante', 'mercador-de-caravana', 'lojista-de-armas', 'boticario',
            'estalajadeiro', 'dono-de-casa-de-cha', 'penhorista', 'mercador-rico',
        ],
        'linhas': 8, 'por_linha': 5, 'por_tipo': 5,
    },
    # 6 linhas × 4 bustos; dois tipos por linha, cada um com homem e mulher
    'oficios': {
        'tipos': [
            'ferreiro', 'campones', 'pescador', 'cacador', 'minerador', 'artesao',
            'curandeiro', 'artista-de-rua', 'anfitria', 'mensageiro', 'barqueiro', 'mestre-de-dojo',
        ],
        'linhas': 6, 'por_linha': 4, 'por_tipo': 2,
    },
    # 6 linhas × 3 bustos; uma linha por tipo
    'autoridade': {
        'tipos': [
            'guarda-da-cidade', 'capitao-da-guarda', 'guarda-costas', 'samurai',
            'guarda-do-daimyo', 'coletor-de-impostos',
        ],
        'linhas': 6, 'por_linha': 3, 'por_tipo': 3,
    },
    # 13 linhas × 6 bustos; dois tipos por linha, 3 bustos cada
    'demais': {
        'tipos': [
            'nobre', 'monge', 'sacerdotisa', 'peregrino', 'orfao', 'batedor-de-carteira',
            'gatuno', 'golpista', 'salteador', 'arqueiro-de-emboscada', 'brutamontes', 'contrabandista',
            'pirata', 'chefe-de-bando', 'ex-genin-bandido', 'ladrao-ninja', 'mercenario-ninja', 'assassino',
            'cacador-de-recompensas', 'nukenin', 'genin-em-missao', 'patrulha-ninja', 'ninja-a-paisana',
            'informante', 'espiao', 'ninja-aposentado',
        ],
        'linhas': 13, 'por_linha': 6, 'por_tipo': 3,
    },
}
LADO = 743
CENTRO = 371.5
R_CORTE = 332  # meio do anel: o anel cobre a borda do recorte
ESCALA = 3.3  # medida nas fichas do País do Vento feitas à mão (board de comércio)
# Em boards com bustos de outro tamanho, a escala é a que deixa a altura
# típica do busto igual à do comércio (157 px × 3,3).
ALTURA_ALVO = 157 * ESCALA
BASE = 706  # onde fica a base do busto (atrás do anel, que vai de 694 a 713)
SAIDA_LADO = 512


def bbox(m):
    ys, xs = np.nonzero(m)
    return ys.min(), ys.max() + 1, xs.min(), xs.max() + 1


def caixas(rot, n):
    ys, xs = np.nonzero(rot)
    r = rot[ys, xs]
    y0 = np.full(n + 1, 10**9); y1 = np.zeros(n + 1, int); x0 = np.full(n + 1, 10**9); x1 = np.zeros(n + 1, int)
    np.minimum.at(y0, r, ys); np.maximum.at(y1, r, ys + 1); np.minimum.at(x0, r, xs); np.maximum.at(x1, r, xs + 1)
    return y0, y1, x0, x1


def achar_letras(rot, n, areas, y0, y1):
    """Letras: peças pequenas, baixas e alinhadas com várias outras na mesma altura."""
    pequenos = [i for i in range(1, n + 1) if 0 < areas[i] <= 5000]
    letra = set()
    for i in pequenos:
        if y1[i] - y0[i] > 60:
            continue
        cy = (y0[i] + y1[i]) / 2
        vizinhas = [j for j in pequenos if j != i and abs((y0[j] + y1[j]) / 2 - cy) < 8 and y1[j] - y0[j] < 60]
        if len(vizinhas) >= 3:
            letra.add(i)
    return letra


def letreiros(letra, y0, y1, x0, x1):
    """Agrupa as letras em letreiros: [(topo, linha de base, x0, x1)], um por nome."""
    por_linha = []
    for i in sorted(letra, key=lambda i: (y0[i] + y1[i]) / 2):
        cy = (y0[i] + y1[i]) / 2
        if por_linha and abs(cy - por_linha[-1][0]) < 10:
            por_linha[-1][1].append(i)
        else:
            por_linha.append([cy, [i]])
    saida = []
    for _, ls in por_linha:
        ls.sort(key=lambda i: x0[i])
        grupo = [ls[0]]
        for i in ls[1:]:
            if x0[i] - max(x1[j] for j in grupo) > 25:
                saida.append(grupo); grupo = []
            grupo.append(i)
        saida.append(grupo)
    # Embaixo vai até a linha de base (a altura em que a maioria das letras
    # termina), não até a perna do "q": assim a faixa não pega o cabelo de baixo.
    return [(min(y0[i] for i in g), int(np.median([y1[i] for i in g])), min(x0[i] for i in g), max(x1[i] for i in g))
            for g in saida]


def tirar_letras_grudadas(board, op):
    """Apaga as letras do letreiro que encostam num busto.

    As letras são preto puro. Partindo de cada letreiro achado pelas letras
    soltas, segue para os lados, coluna por coluna, enquanto a faixa do
    letreiro for quase toda preta (com folga para o espaço entre letras), e
    apaga só o preto dessas colunas. Cabelo preto longe de um letreiro não é
    tocado.
    """
    rot, n = componentes(op)
    areas = np.bincount(rot.ravel(), minlength=n + 1)
    y0, y1, x0, x1 = caixas(rot, n)
    letra = achar_letras(rot, n, areas, y0, y1)
    rgb = board[..., :3].max(2)
    op = op.copy()
    for a, b, c, d in letreiros(letra, y0, y1, x0, x1):
        # Decide olhando do topo das letras até a linha de base (o cabelo de
        # baixo fica de fora); apaga até uma linha abaixo dela.
        a, b = max(0, a - 2), min(op.shape[0], b + 1)
        faixa = op[a:b]
        firme = (board[a:b, :, 3] > 128) & faixa
        preto = (rgb[a:b] < 45) & firme  # miolo da letra ~10, borda ~30
        escuro = (rgb[a:b] < 60) | ~firme  # letra com a borda suavizada
        firme_d, preto_d = firme[:-1], preto[:-1]

        def texto(x):
            # Coluna de letra: quase toda preto puro (um grampo ou lanterna
            # colorida pode passar pela mesma coluna; esse pedaço fica).
            f = firme_d[:, x].sum()
            return f > 0 and preto_d[:, x].sum() >= 0.6 * f

        for passo, inicio in ((-1, c - 1), (1, d)):
            x, vazio, apagar = inicio, 0, []
            while 0 <= x < op.shape[1]:
                if not firme_d[:, x].any():
                    vazio += 1
                    if vazio > 12:
                        break
                elif texto(x):
                    vazio = 0
                    apagar.append(x)
                else:
                    break
                x += passo
            for x in apagar:
                op[a:b, x] &= ~(escuro[:, x] & faixa[:, x])
    return op


def separar(board, por_linha=5):
    """Devolve a lista de bustos [(y0, y1, x0, x1, mascara)] em ordem de leitura."""
    op = tirar_letras_grudadas(board, board[..., 3] > 40)
    rot, n = componentes(op)
    areas = np.bincount(rot.ravel(), minlength=n + 1)
    y0, y1, x0, x1 = caixas(rot, n)
    # Busto: peça grande, ou média e alta (um monge careca de roupa clara fica
    # abaixo de 5000 px nos boards menores). Letreiro nunca passa de ~40 px de altura.
    grande = lambda i: areas[i] > 5000 or (areas[i] > 3000 and y1[i] - y0[i] > 60)
    grandes = [i for i in range(1, n + 1) if grande(i)]
    pequenos = [i for i in range(1, n + 1) if 0 < areas[i] and not grande(i)]
    letra = achar_letras(rot, n, areas, y0, y1)
    # Pedaço de letreiro (letras coladas umas nas outras): baixo e quase todo
    # preto puro. Acessório do desenho tem cor.
    rgb = board[..., :3].max(2)
    firme = (board[..., 3] > 128) & op
    for i in pequenos:
        if i in letra or y1[i] - y0[i] > 30:
            continue
        sel = rot[y0[i]:y1[i], x0[i]:x1[i]] == i
        f = firme[y0[i]:y1[i], x0[i]:x1[i]] & sel
        if f.sum() >= 10 and (rgb[y0[i]:y1[i], x0[i]:x1[i]][f] < 45).mean() >= 0.7:
            letra.add(i)
    # Pingos e acentos (do "i", do "ã"...) caem na altura de um letreiro: também são letra.
    nomes = letreiros(letra, y0, y1, x0, x1)
    for i in pequenos:
        if i not in letra and areas[i] < 150 and any(
            y0[i] >= a - 12 and y1[i] <= b + 2 and x0[i] >= c - 30 and x1[i] <= d + 30 for a, b, c, d in nomes
        ):
            letra.add(i)
    # Faixas de texto (para avisar se alguma letra grudou num busto)
    faixas = sorted({(int(y0[i]), int(y1[i])) for i in letra})
    dono = {i: i for i in grandes}
    soltos = []
    for i in pequenos:
        if i in letra or areas[i] < 6:
            continue
        # Faixa baixa logo acima de uma cabeça é o nome da função (letras
        # coladas umas nas outras): fica de fora, e não vai parar no busto
        # da linha de cima.
        if y1[i] - y0[i] <= 30 and any(
            y1[i] <= y0[g] + 1 and y0[g] - y1[i] <= 30 and x1[i] > x0[g] and x0[i] < x1[g] for g in grandes
        ):
            letra.add(i)
            continue
        melhor, dist = None, 10**9
        for g in grandes:
            dy = max(0, y0[g] - y1[i], y0[i] - y1[g])
            dx = max(0, x0[g] - x1[i], x0[i] - x1[g])
            d = max(dx, dy)
            if d < dist:
                melhor, dist = g, d
        if dist <= 30:
            dono[i] = melhor
        else:
            soltos.append((i, int(areas[i]), int(y0[i]), int(x0[i]), int(dist)))
    # Linhas de bustos, pela altura do centro
    centros = sorted(grandes, key=lambda g: (y0[g] + y1[g]) / 2)
    linhas, atual = [], []
    for g in centros:
        cy = (y0[g] + y1[g]) / 2
        if atual and cy - np.mean([(y0[h] + y1[h]) / 2 for h in atual]) > 60:
            linhas.append(atual); atual = []
        atual.append(g)
    if atual:
        linhas.append(atual)
    bustos = []
    contagem = []
    for linha in linhas:
        pedacos = []
        for g in sorted(linha, key=lambda g: x0[g]):
            membros = [i for i, d in dono.items() if d == g]
            m = np.isin(rot, membros)
            pedacos.append((g, m))
        # Dois bustos encostados viram uma peça só: separa pela coluna mais vazia.
        while len(pedacos) < por_linha:
            larg = [bbox(m)[3] - bbox(m)[2] for _, m in pedacos]
            k = int(np.argmax(larg))
            g, m = pedacos[k]
            a_, b_, c_, d_ = bbox(m)
            col = m.sum(0)
            ini, fim = c_ + int((d_ - c_) * 0.3), c_ + int((d_ - c_) * 0.7)
            x = ini + int(np.argmin(col[ini:fim]))
            esq = m.copy(); esq[:, x:] = False
            dir_ = m.copy(); dir_[:, :x] = False
            pedacos[k:k + 1] = [(g, esq), (g, dir_)]
        contagem.append(len(pedacos))
        for g, m in pedacos:
            bustos.append({'g': int(g), 'mascara': m, 'grudou': []})
    return contagem, bustos, soltos, faixas


def montar(board, busto, fundo, escala=ESCALA):
    m = busto['mascara']
    a, b, c, d = bbox(m)
    peca = board[a:b, c:d].copy()
    peca[..., 3] = np.where(m[a:b, c:d], peca[..., 3], 0)
    img = Image.fromarray(peca, 'RGBA')
    w, h = img.size
    img = img.resize((round(w * escala), round(h * escala)), Image.LANCZOS)
    W, H = img.size
    camada = Image.new('RGBA', (LADO, LADO), (0, 0, 0, 0))
    camada.paste(img, (round(CENTRO - W / 2), BASE - H), img)
    # Recorte no círculo (com borda suave)
    mask = Image.new('L', (LADO * 4, LADO * 4), 0)
    ImageDraw.Draw(mask).ellipse(
        [(CENTRO - R_CORTE) * 4, (CENTRO - R_CORTE) * 4, (CENTRO + R_CORTE) * 4, (CENTRO + R_CORTE) * 4], fill=255
    )
    mask = mask.resize((LADO, LADO), Image.LANCZOS)
    alfa = np.asarray(camada)[..., 3].astype(float) * (np.asarray(mask) / 255.0)
    camada.putalpha(Image.fromarray(alfa.astype(np.uint8)))
    base = fundo.copy()
    base.alpha_composite(camada)
    # Anel por cima: onde o fundo tem a cor do anel, ele volta a valer
    f = np.asarray(fundo.convert('RGB')).astype(float)
    miolo = f[int(CENTRO), int(CENTRO)]
    anel = f[int(CENTRO), 40]
    t = np.clip(np.abs(f - miolo).sum(2) / np.abs(anel - miolo).sum(), 0, 1)
    yy, xx = np.mgrid[0:LADO, 0:LADO]
    r = np.hypot(xx + 0.5 - CENTRO, yy + 0.5 - CENTRO)
    t = np.where(r > 300, t, 0)
    out = np.asarray(base.convert('RGB')).astype(float)
    out = out * (1 - t[..., None]) + f * t[..., None]
    return Image.fromarray(out.round().astype(np.uint8), 'RGB')


def principal():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    caminho, pais = args[0], args[1]
    aqui = os.path.dirname(os.path.abspath(__file__))
    saida = args[2] if len(args) > 2 else os.path.join(aqui, '..', '..', 'public', 'gente')
    fundo_p = os.path.join(aqui, 'fundos', f'{pais}.png')
    if not os.path.exists(fundo_p):
        fundo_p = os.path.join(aqui, 'fundos', 'neutro.png')
    diag = '--diag' in sys.argv
    nome_modelo = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--modelo=')), 'comercio')
    modelo = MODELOS[nome_modelo]
    board = np.asarray(Image.open(caminho).convert('RGBA'))
    fundo = Image.open(fundo_p).convert('RGBA')
    linhas, bustos, soltos, _ = separar(board, modelo['por_linha'])
    if nome_modelo == 'comercio':
        escala = ESCALA
    else:
        alturas = [bbox(b['mascara'])[1] - bbox(b['mascara'])[0] for b in bustos]
        escala = ALTURA_ALVO / float(np.median(alturas))
    print(json.dumps({'modelo': nome_modelo, 'linhas': linhas, 'bustos': len(bustos), 'escala': round(escala, 3),
                      'pecas_descartadas': len(soltos), 'fundo': os.path.basename(fundo_p)}))
    if diag:
        return
    if linhas != [modelo['por_linha']] * modelo['linhas']:
        sys.exit(f"board fora do padrão ({modelo['linhas']} linhas de {modelo['por_linha']}): " + str(linhas))
    os.makedirs(saida, exist_ok=True)
    for k, b in enumerate(bustos):
        tipo = modelo['tipos'][k // modelo['por_tipo']]
        n = k % modelo['por_tipo'] + 1
        nome = f'{tipo}-{n}.webp' if pais == 'neutro' else f'{tipo}-{pais}-{n}.webp'
        img = montar(board, b, fundo, escala).resize((SAIDA_LADO, SAIDA_LADO), Image.LANCZOS)
        img.save(os.path.join(saida, nome), 'WEBP', quality=86, method=6)
        print(nome)


if __name__ == '__main__':
    principal()
