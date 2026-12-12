import { MODELO_PADRAO } from './gemini'

/**
 * Onde a chave da IA fica: só no navegador do mestre.
 *
 * Nada disto vai para o Firestore. Quem abre a mesa em outro aparelho (ou um
 * jogador) não vê nem usa a chave — o mestre cola de novo se trocar de
 * computador. Leitura e escrita protegidas: em janela anônima ou com o
 * armazenamento bloqueado, o app continua funcionando, só não lembra.
 */

const CHAVE = 'mesa-ninja:ia:gemini:chave'
const MODELO = 'mesa-ninja:ia:gemini:modelo'

export interface ConfigDaIA {
  chave: string
  modelo: string
}

export function lerConfigDaIA(): ConfigDaIA {
  try {
    return {
      chave: localStorage.getItem(CHAVE) ?? '',
      modelo: localStorage.getItem(MODELO) || MODELO_PADRAO,
    }
  } catch {
    return { chave: '', modelo: MODELO_PADRAO }
  }
}

export function gravarConfigDaIA(c: Partial<ConfigDaIA>) {
  try {
    if (c.chave !== undefined) {
      if (c.chave) localStorage.setItem(CHAVE, c.chave)
      else localStorage.removeItem(CHAVE)
    }
    if (c.modelo !== undefined) localStorage.setItem(MODELO, c.modelo)
  } catch {
    /* armazenamento bloqueado: vale só enquanto a aba estiver aberta */
  }
}
