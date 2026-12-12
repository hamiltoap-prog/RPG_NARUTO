"""Separa as peças opacas de um board (componentes conexos) sem scipy.

Uso: python3 -I pecas.py board.webp
"""
import sys
import numpy as np
from PIL import Image


def componentes(op):
    """op: matriz booleana. Devolve (rotulos, n) — rótulo 0 = vazio."""
    h, w = op.shape
    pai = []

    def acha(i):
        while pai[i] != i:
            pai[i] = pai[pai[i]]
            i = pai[i]
        return i

    def une(a, b):
        a, b = acha(a), acha(b)
        if a != b:
            pai[max(a, b)] = min(a, b)

    corridas = []  # por linha: lista de (x0, x1, id)
    for y in range(h):
        linha = op[y]
        d = np.diff(np.concatenate(([0], linha.astype(np.int8), [0])))
        ini = np.nonzero(d == 1)[0]
        fim = np.nonzero(d == -1)[0]
        atuais = []
        for x0, x1 in zip(ini, fim):
            i = len(pai)
            pai.append(i)
            atuais.append((x0, x1, i))
        if y > 0:
            ant = corridas[-1]
            j = 0
            for x0, x1, i in atuais:
                # vizinhança-8: sobrepõe com folga de 1
                while j < len(ant) and ant[j][1] < x0:
                    j += 1
                k = j
                while k < len(ant) and ant[k][0] <= x1:
                    une(i, ant[k][2])
                    k += 1
        corridas.append(atuais)
    raiz = {}
    rot = np.zeros((h, w), np.int32)
    for y, atuais in enumerate(corridas):
        for x0, x1, i in atuais:
            r = acha(i)
            if r not in raiz:
                raiz[r] = len(raiz) + 1
            rot[y, x0:x1] = raiz[r]
    return rot, len(raiz)


if __name__ == '__main__':
    im = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
    op = im[..., 3] > 40
    rot, n = componentes(op)
    areas = np.bincount(rot.ravel())
    print(n, 'componentes; maiores:', sorted(areas[1:], reverse=True)[:50])
