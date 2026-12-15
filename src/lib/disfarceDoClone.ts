/**
 * O clone é igual ao original — e só quem o fez (e o mestre) sabe qual é qual.
 *
 * Regra da mesa: para o dono do clone e para o mestre, a peça do clone tem a
 * borda tracejada e o nome "Clone de Fulano 1, 2, 3...". Para todo o resto
 * da mesa, ela é o Fulano: o mesmo nome, a mesma arte, a mesma barra de PV e
 * as mesmas condições, sem tracejado. Nem a lista de alvos nem o registro dos
 * dados entregam qual é o original.
 *
 * O disfarce é da tela: a peça continua marcada como clone no banco (é assim
 * que o app sabe desfazê-la), então não é segredo contra quem abre o console
 * do navegador — é a mesa que não conta.
 *
 * Só o clone se disfarça. Invocação e marionete são bichos e bonecos: não se
 * passam por ninguém.
 */

/** Quem está olhando a tela. */
export interface QuemOlha {
  mestre: boolean
  /** A ficha do jogador deste aparelho (ausente para o mestre e para quem ainda não tem ficha). */
  personagemId?: string
  /** O nome dessa ficha — o registro guarda nomes, não ids. */
  personagemNome?: string
}

/** O mínimo de uma ficha temporária para saber se ela se disfarça. */
export interface ClonePossivel {
  kind: string
  ownerCharacterId: string
}

/**
 * Esta ficha temporária, para quem olha, se passa pelo original?
 * Verdadeiro só para clone, e só para quem não é o mestre nem o dono.
 */
export function cloneDisfarcado(c: ClonePossivel | undefined, quem: QuemOlha): boolean {
  if (!c || c.kind !== 'clone') return false
  if (quem.mestre) return false
  return c.ownerCharacterId !== quem.personagemId
}

/**
 * O nome de uma ficha temporária na lista de alvos de quem escolhe. O mestre
 * vê de quem é; o dono vê o nome de clone; os outros veem o original.
 */
export function nomeDoTemporario(
  c: ClonePossivel & { name: string; ownerName: string },
  fichas: readonly { id: string; name: string }[],
  quem: QuemOlha,
): string {
  if (quem.mestre) return `${c.name} (de ${c.ownerName})`
  if (cloneDisfarcado(c, quem)) return fichas.find((x) => x.id === c.ownerCharacterId)?.name ?? c.ownerName
  return c.name
}

/**
 * A lista de alvos do jogador em ordem alfabética, com os nomes iguais
 * desempatados pela id (que é sorteada): entre três "Naruto", a ordem não diz
 * qual é o de verdade. Antes, as fichas vinham primeiro e os clones no fim.
 */
export function ordenarAlvos<T extends { ref: string; name: string }>(lista: readonly T[]): T[] {
  const idDe = (ref: string) => ref.slice(ref.indexOf(':') + 1)
  return [...lista].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR') || (idDe(a.ref) < idDe(b.ref) ? -1 : idDe(a.ref) > idDe(b.ref) ? 1 : 0))
}

/** Os nomes dos clones nascem assim (ver lib/companions: buildClones). */
const NOME_DE_CLONE = /Clone de ([^—·,;:()[\]]+?) (\d+)(?![\d])/g

/**
 * Troca "Clone de Fulano 2" por "Fulano" num texto do registro, para quem
 * não deve saber. O dono continua vendo os nomes dos próprios clones; o
 * mestre vê tudo.
 */
export function disfarcarTexto(texto: string, quem: QuemOlha): string {
  if (quem.mestre || !texto || !texto.includes('Clone de ')) return texto
  return texto.replace(NOME_DE_CLONE, (inteiro, dono: string) => (quem.personagemNome && dono === quem.personagemNome ? inteiro : dono))
}

/**
 * Embaralha uma lista (Fisher–Yates). `sorteio` devolve um número em [0, 1);
 * vem de fora para a checagem conseguir repetir o resultado.
 */
export function embaralhar<T>(lista: readonly T[], sorteio: () => number = Math.random): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

/**
 * Onde cada um fica quando os clones entram: o original e os clones trocam
 * de lugar ao acaso, cada um numa casa sorteada entre as livres em volta.
 *
 * `livres` são as casas vagas em volta do original (de dentro para fora,
 * como `spotsAround` devolve — mais do que o necessário, para o sorteio ter
 * por onde escolher). Devolve a casa do original e a de cada clone. Antes
 * disto os clones nasciam em fileira, na ordem do anel, e o original ficava
 * parado no meio: bastava olhar para saber qual era ele.
 */
export function misturarPosicoes<P extends { x: number; y: number }>(
  original: P,
  livres: readonly P[],
  quantos: number,
  sorteio: () => number = Math.random,
): { original: P; clones: P[] } {
  // Casas sorteadas entre as vagas (as mais perto primeiro na lista, então
  // o sorteio usa só as do anel mais próximo que cabe todo mundo).
  const perto = livres.slice(0, Math.max(quantos, Math.min(livres.length, 8)))
  let melhor: { original: P; clones: P[] } | undefined
  for (let tentativa = 0; tentativa < 30; tentativa++) {
    const escolhidas = embaralhar(perto, sorteio).slice(0, quantos)
    // O original entra no sorteio junto: ele também pode acabar em qualquer
    // uma das casas, inclusive na que já era dele.
    const todas = embaralhar([original, ...escolhidas], sorteio)
    melhor = { original: todas[0], clones: todas.slice(1) }
    // Três ou mais na mesma linha (ou coluna) é fileira de novo, mesmo que
    // por acaso — todo mundo junto, ou só os clones com o original de fora:
    // sorteia outra vez.
    if (!emFileira(todas) && !emFileira(melhor.clones)) break
  }
  return melhor!
}

/** Todas as peças (três ou mais) na mesma linha ou na mesma coluna? */
function emFileira(pontos: readonly { x: number; y: number }[]): boolean {
  if (pontos.length < 3) return false
  const igual = (a: number, b: number) => Math.abs(a - b) < 1e-6
  return pontos.every((p) => igual(p.x, pontos[0].x)) || pontos.every((p) => igual(p.y, pontos[0].y))
}
