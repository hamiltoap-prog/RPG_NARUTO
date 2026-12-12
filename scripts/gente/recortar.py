"""Recorta um board de gente comum e monta cada personagem no fundo do país.

Uso (na raiz do projeto):
  python3 -I scripts/gente/recortar.py <board.webp|png> <pais|neutro> [pasta_de_saida] [--diag]

- O board tem 8 linhas (uma por tipo, na ordem de TIPOS) com 5 bustos cada,
  fundo transparente, e o nome da função em cima de cada linha.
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

TIPOS = [
    'vendedor-ambulante',
    'mercador-de-caravana',
    'lojista-de-armas',
    'boticario',
    'estalajadeiro',
    'dono-de-casa-de-cha',
    'penhorista',
    'mercador-rico',
]
LADO = 743
CENTRO = 371.5
R_CORTE = 332  # meio do anel: o anel cobre a borda do recorte
ESCALA = 3.3  # medida nas fichas do País do Vento feitas à mão
BASE = 706  # onde fica a base do busto (atrás do anel, que vai de 694 a 713)
SAIDA_LADO = 512


def bbox(m):
    ys, xs = np.nonzero(m)
    return ys.min(), ys.max() + 1, xs.min(), xs.max() + 1


def separar(board):
    """Devolve a lista de bustos [(y0, y1, x0, x1, mascara)] em ordem de leitura."""
    op = board[..., 3] > 40
    rot, n = componentes(op)
    areas = np.bincount(rot.ravel(), minlength=n + 1)
    # Caixa de cada componente, de uma vez
    ys, xs = np.nonzero(rot)
    r = rot[ys, xs]
    y0 = np.full(n + 1, 10**9); y1 = np.zeros(n + 1, int); x0 = np.full(n + 1, 10**9); x1 = np.zeros(n + 1, int)
    np.minimum.at(y0, r, ys); np.maximum.at(y1, r, ys + 1); np.minimum.at(x0, r, xs); np.maximum.at(x1, r, xs + 1)
    grandes = [i for i in range(1, n + 1) if areas[i] > 5000]
    pequenos = [i for i in range(1, n + 1) if 0 < areas[i] <= 5000]
    # Letras: pequenas, baixas, e alinhadas com várias outras na mesma altura.
    letra = set()
    for i in pequenos:
        if y1[i] - y0[i] > 60:
            continue
        cy = (y0[i] + y1[i]) / 2
        vizinhas = [j for j in pequenos if j != i and abs((y0[j] + y1[j]) / 2 - cy) < 8 and y1[j] - y0[j] < 60]
        if len(vizinhas) >= 3:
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
        while len(pedacos) < 5:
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


def montar(board, busto, fundo):
    m = busto['mascara']
    a, b, c, d = bbox(m)
    peca = board[a:b, c:d].copy()
    peca[..., 3] = np.where(m[a:b, c:d], peca[..., 3], 0)
    img = Image.fromarray(peca, 'RGBA')
    w, h = img.size
    img = img.resize((round(w * ESCALA), round(h * ESCALA)), Image.LANCZOS)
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
    board = np.asarray(Image.open(caminho).convert('RGBA'))
    fundo = Image.open(fundo_p).convert('RGBA')
    linhas, bustos, soltos, _ = separar(board)
    print(json.dumps({'linhas': linhas, 'bustos': len(bustos), 'pecas_descartadas': len(soltos), 'fundo': os.path.basename(fundo_p)}))
    if diag:
        return
    if linhas != [5] * 8:
        sys.exit('board fora do padrão (8 linhas de 5): ' + str(linhas))
    os.makedirs(saida, exist_ok=True)
    for k, b in enumerate(bustos):
        tipo = TIPOS[k // 5]
        n = k % 5 + 1
        nome = f'{tipo}-{n}.webp' if pais == 'neutro' else f'{tipo}-{pais}-{n}.webp'
        img = montar(board, b, fundo).resize((SAIDA_LADO, SAIDA_LADO), Image.LANCZOS)
        img.save(os.path.join(saida, nome), 'WEBP', quality=86, method=6)
        print(nome)


if __name__ == '__main__':
    principal()
