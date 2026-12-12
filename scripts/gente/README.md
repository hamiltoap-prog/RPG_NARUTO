# Imagens da gente comum

Os retratos da aba **Gente comum** saem de *boards*: uma imagem com o nome do
país no topo e 8 linhas (uma por função), cada uma com o nome da função e
5 bustos lado a lado, **com fundo transparente**.

O script recorta cada busto e monta no fundo do país, igual às fichas feitas à
mão para o País do Vento: busto em escala fixa, base escondida atrás do anel,
recortado no círculo, anel por cima. Sai em `public/gente/`, 512×512, `.webp`.

```sh
# na raiz do projeto
python3 -I scripts/gente/recortar.py caminho/do/board.webp fogo
python3 -I scripts/gente/recortar.py caminho/do/board.webp neutro   # "Regiões diversas"
python3 -I scripts/gente/recortar.py caminho/do/board.webp grama --diag  # só confere
```

Depois:

1. Abra `src/data/imagensDaGente.ts` e ponha a lista de sexos daquele tipo e
   país, na ordem do board (`'m'` homem, `'f'` mulher, `'x'` qualquer um).
2. `npm run check` — confere que todo arquivo em `public/gente` tem entrada e
   que toda entrada tem arquivo.

## Ordem das linhas

A ordem do board é fixa e está em `TIPOS`, no começo de `recortar.py`:
vendedor ambulante, mercador de caravana, lojista de armas ninja, boticário,
dono de estalagem, dono de casa de chá, penhorista, mercador rico. Board de
outros tipos (ladrões, guardas...) precisa de uma lista `TIPOS` com a ordem
dele.

## Fundos (`fundos/`)

| Arquivo | País |
|---|---|
| `fogo.png` | País do Fogo |
| `vento.png` | País do Vento |
| `terra.png` | País da Terra |
| `agua.png` | País da Água |
| `relampago.png` | País do Relâmpago |
| `neutro.png` | todos os outros (e o board neutro) |

## O que o script faz sozinho

- Separa cada peça opaca do board. As 40 maiores são os bustos.
- Peças pequenas perto de um busto (vapor, objeto solto) vão junto com ele.
- Letras (nome da função, título, acentos) ficam de fora. Isso vale também
  quando as letras de uma palavra estão coladas umas nas outras, logo acima de
  uma cabeça.
- Dois bustos encostados um no outro são separados pela coluna mais vazia.
- Se o board não der 8 linhas de 5, ele para e avisa, sem gravar nada.
