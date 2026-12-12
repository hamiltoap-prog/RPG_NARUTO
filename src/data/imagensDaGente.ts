/**
 * As imagens da gente comum, em public/gente/. A lista de cada chave diz o
 * sexo de cada imagem, na ordem do número do arquivo ('m' homem, 'f' mulher,
 * 'x' qualquer um), para o gerador combinar a imagem com o nome sorteado.
 *
 *   'vendedor-ambulante': ['m', 'f', ...]       → vendedor-ambulante-1.webp, -2, ...
 *   'vendedor-ambulante@fogo': ['m', 'f', ...]  → vendedor-ambulante-fogo-1.webp, ...
 *
 * A chave sem país é a do board neutro ("Regiões diversas"): vale para todo
 * país que não tem board próprio. Tipo sem imagem nenhuma fica com as
 * iniciais na peça até a arte chegar.
 *
 * Os boards são recortados por scripts/gente/recortar.py (ver o README de lá).
 */
export const IMAGENS_DA_GENTE: Record<string, ('m' | 'f' | 'x')[]> = {
  'vendedor-ambulante': ['m', 'f', 'm', 'f', 'm'],
  'vendedor-ambulante@fogo': ['m', 'f', 'm', 'm', 'f'],
  'vendedor-ambulante@vento': ['m', 'f', 'm', 'm', 'f'],
  'vendedor-ambulante@terra': ['m', 'f', 'm', 'm', 'f'],
  'vendedor-ambulante@agua': ['m', 'f', 'm', 'f', 'f'],
  'vendedor-ambulante@relampago': ['m', 'f', 'm', 'f', 'm'],
  'vendedor-ambulante@grama': ['m', 'f', 'm', 'm', 'f'],
  'vendedor-ambulante@chuva': ['m', 'f', 'm', 'm', 'f'],
  'vendedor-ambulante@som': ['m', 'f', 'm', 'f', 'm'],

  'mercador-de-caravana': ['m', 'f', 'm', 'm', 'f'],
  'mercador-de-caravana@fogo': ['m', 'f', 'm', 'm', 'm'],
  'mercador-de-caravana@vento': ['m', 'f', 'm', 'm', 'f'],
  'mercador-de-caravana@terra': ['m', 'f', 'm', 'm', 'f'],
  'mercador-de-caravana@agua': ['m', 'f', 'm', 'f', 'm'],
  'mercador-de-caravana@relampago': ['m', 'f', 'm', 'f', 'm'],
  'mercador-de-caravana@grama': ['m', 'f', 'm', 'm', 'm'],
  'mercador-de-caravana@chuva': ['m', 'f', 'm', 'm', 'm'],
  'mercador-de-caravana@som': ['m', 'f', 'm', 'm', 'f'],

  'lojista-de-armas': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@fogo': ['m', 'f', 'm', 'm', 'm'],
  'lojista-de-armas@vento': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@terra': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@agua': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@relampago': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@grama': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@chuva': ['m', 'f', 'm', 'm', 'f'],
  'lojista-de-armas@som': ['m', 'f', 'm', 'm', 'm'],

  'boticario': ['m', 'f', 'm', 'f', 'm'],
  'boticario@fogo': ['m', 'f', 'm', 'm', 'f'],
  'boticario@vento': ['f', 'm', 'f', 'm', 'f'],
  'boticario@terra': ['m', 'f', 'f', 'm', 'f'],
  'boticario@agua': ['f', 'm', 'm', 'f', 'm'],
  'boticario@relampago': ['m', 'f', 'm', 'f', 'm'],
  'boticario@grama': ['f', 'm', 'm', 'f', 'm'],
  'boticario@chuva': ['m', 'f', 'f', 'm', 'm'],
  'boticario@som': ['f', 'm', 'm', 'f', 'm'],

  'estalajadeiro': ['m', 'f', 'm', 'f', 'f'],
  'estalajadeiro@fogo': ['m', 'f', 'm', 'f', 'f'],
  'estalajadeiro@vento': ['m', 'f', 'm', 'm', 'f'],
  'estalajadeiro@terra': ['m', 'f', 'm', 'm', 'f'],
  'estalajadeiro@agua': ['m', 'f', 'm', 'm', 'f'],
  'estalajadeiro@relampago': ['m', 'f', 'm', 'f', 'f'],
  'estalajadeiro@grama': ['m', 'f', 'm', 'f', 'f'],
  'estalajadeiro@chuva': ['m', 'f', 'm', 'f', 'm'],
  'estalajadeiro@som': ['m', 'f', 'm', 'f', 'm'],

  'dono-de-casa-de-cha': ['f', 'm', 'm', 'f', 'f'],
  'dono-de-casa-de-cha@fogo': ['m', 'f', 'm', 'f', 'm'],
  'dono-de-casa-de-cha@vento': ['m', 'f', 'f', 'm', 'f'],
  'dono-de-casa-de-cha@terra': ['f', 'm', 'f', 'm', 'f'],
  'dono-de-casa-de-cha@agua': ['f', 'm', 'f', 'f', 'm'],
  'dono-de-casa-de-cha@relampago': ['f', 'm', 'f', 'm', 'f'],
  'dono-de-casa-de-cha@grama': ['f', 'm', 'f', 'm', 'f'],
  'dono-de-casa-de-cha@chuva': ['f', 'm', 'f', 'f', 'm'],
  'dono-de-casa-de-cha@som': ['f', 'm', 'f', 'm', 'f'],

  'penhorista': ['m', 'f', 'm', 'm', 'f'],
  'penhorista@fogo': ['m', 'f', 'm', 'm', 'f'],
  'penhorista@vento': ['f', 'm', 'f', 'm'],
  'penhorista@terra': ['m', 'f', 'm', 'm', 'f'],
  'penhorista@agua': ['m', 'f', 'm', 'm', 'f'],
  'penhorista@relampago': ['m', 'f', 'm', 'f', 'm'],
  'penhorista@grama': ['m', 'f', 'm', 'm', 'f'],
  'penhorista@chuva': ['m', 'f', 'm', 'm', 'f'],
  'penhorista@som': ['m', 'f', 'm', 'm', 'f'],

  'mercador-rico': ['m', 'f', 'm', 'm', 'f'],
  'mercador-rico@fogo': ['m', 'f', 'm', 'm', 'f'],
  'mercador-rico@vento': ['m', 'f', 'm', 'm', 'f'],
  'mercador-rico@terra': ['m', 'f', 'm', 'm', 'f'],
  'mercador-rico@agua': ['m', 'f', 'm', 'm', 'f'],
  'mercador-rico@relampago': ['m', 'f', 'm', 'f', 'm'],
  'mercador-rico@grama': ['m', 'f', 'm', 'f', 'm'],
  'mercador-rico@chuva': ['m', 'f', 'm', 'm', 'f'],
  'mercador-rico@som': ['m', 'f', 'm', 'm', 'f'],
}
