# Imagens da gente comum

Os retratos da aba **Gente comum** saem de *boards*: uma imagem com o nome do
país no topo e os bustos em linhas, com o nome da função em cima, **com fundo
transparente**. Há quatro modelos:

- **comércio** (padrão): 8 linhas, uma por função, com 5 bustos cada;
- **ofícios** (`--modelo=oficios`): 6 linhas com duas funções cada; cada
  função tem 2 bustos, homem e depois mulher (arquivos `-1` e `-2`);
- **autoridade** (`--modelo=autoridade`): 6 linhas, uma por função, com 3
  bustos cada;
- **demais** (`--modelo=demais`): 13 linhas com duas funções cada, 3 bustos
  por função (povo, ladrões, bandidos e ninjas).

O script recorta cada busto e monta no fundo do país, igual às fichas feitas à
mão para o País do Vento: busto em escala fixa, base escondida atrás do anel,
recortado no círculo, anel por cima. Sai em `public/gente/`, 512×512, `.webp`.

```sh
# na raiz do projeto
python3 -I scripts/gente/recortar.py caminho/do/board.webp fogo
python3 -I scripts/gente/recortar.py caminho/do/board.webp neutro   # "Regiões diversas"
python3 -I scripts/gente/recortar.py caminho/do/board.webp grama --diag  # só confere
python3 -I scripts/gente/recortar.py caminho/do/board.webp fogo --modelo=oficios
```

Depois:

1. Abra `src/data/imagensDaGente.ts` e ponha a lista de sexos daquele tipo e
   país, na ordem do board (`'m'` homem, `'f'` mulher, `'x'` qualquer um). Nos
   ofícios é sempre `['m', 'f']`.
2. `npm run check` — confere que todo arquivo em `public/gente` tem entrada e
   que toda entrada tem arquivo.

## Ordem das funções

A ordem de cada modelo está em `MODELOS`, no começo de `recortar.py`, lendo o
board linha por linha, da esquerda para a direita:

- comércio: vendedor ambulante, mercador de caravana, lojista de armas ninja,
  boticário, dono de estalagem, dono de casa de chá, penhorista, mercador rico;
- ofícios: ferreiro, camponês, pescador, caçador, minerador, artesão,
  curandeiro, artista de rua, anfitriã, mensageiro, barqueiro, mestre de dojo;
- autoridade: guarda da cidade, capitão da guarda, guarda-costas, samurai,
  guarda do daimyō, coletor de impostos;
- demais: nobre, monge, sacerdotisa, peregrino, órfão, batedor de carteira,
  gatuno, golpista, salteador, arqueiro de emboscada, brutamontes,
  contrabandista, pirata, chefe de bando, ex-genin bandido, ladrão ninja,
  mercenário ninja, assassino, caçador de recompensas, ninja renegado, genin
  em missão, patrulha ninja, ninja à paisana, informante, espião, ninja
  aposentado.

Board com outro arranjo precisa de um modelo novo em `MODELOS`, com a ordem dele.

## Tamanho

No comércio o busto entra em escala fixa (3,3×, medida nas fichas do País do
Vento feitas à mão). Nos outros modelos a escala é calculada por board, para a
altura típica do busto ficar igual à do comércio. Board pequeno (bustos de
~100 px, como o dos demais) fica mais macio, porque é ampliado mais.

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

- Separa cada peça opaca do board; as grandes (ou médias e altas, como um
  monge careca de roupa clara) são os bustos.
- Peças pequenas perto de um busto (vapor, objeto solto) vão junto com ele.
- Letras (nome da função, título, acentos, pingos) ficam de fora. As letras
  do letreiro são preto puro: pedaço baixo quase todo preto é letra, e letra
  que encosta num cabelo, grampo ou lanterna é apagada sem levar o desenho.
- Dois bustos encostados um no outro são separados pela coluna mais vazia.
- Se o board não tiver as linhas e bustos do modelo, ele para e avisa, sem gravar nada.
