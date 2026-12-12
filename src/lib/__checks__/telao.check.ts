import { LIMITE_DA_IMAGEM, ehArquivoDeImagem, lerTransferencia, linkDaLista, linkDeImagem, linkDoHtml, medidaReduzida } from '../telao'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}

// Medidas
const a = medidaReduzida(4000, 2000, 1600)
ok(a.largura === 1600 && a.altura === 800, 'paisagem reduz pelo lado maior')
const b = medidaReduzida(900, 3000, 1500)
ok(b.altura === 1500 && b.largura === 450, 'retrato reduz pela altura')
const c = medidaReduzida(300, 200, 1600)
ok(c.largura === 300 && c.altura === 200, 'imagem pequena não aumenta')

// Links
ok(linkDeImagem('https://i.imgur.com/abc.png') === 'https://i.imgur.com/abc.png', 'link direto passa')
ok(linkDeImagem('  https://exemplo.com/x.jpg \n') === 'https://exemplo.com/x.jpg', 'espaço em volta é ignorado')
ok(linkDeImagem('olha isso https://exemplo.com/x.jpg') === undefined, 'frase com link não vira imagem')
ok(linkDeImagem('texto qualquer') === undefined, 'texto não é imagem')
ok(linkDeImagem('ftp://exemplo.com/x.png') === undefined, 'só http(s)')
ok(
  linkDeImagem('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing') === 'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOp',
  'link do Drive é traduzido',
)
ok(linkDeImagem('data:image/png;base64,AAAA') === 'data:image/png;base64,AAAA', 'imagem data: pequena passa')
ok(linkDeImagem('data:image/png;base64,' + 'A'.repeat(LIMITE_DA_IMAGEM)) === undefined, 'imagem data: grande demais é recusada')
ok(linkDeImagem('data:text/html;base64,AAAA') === undefined, 'data: que não é imagem é recusado')

ok(linkDoHtml('<meta charset="utf-8"><img src="https://exemplo.com/a.png?x=1&amp;y=2" alt="">') === 'https://exemplo.com/a.png?x=1&y=2', 'src do html')
ok(linkDoHtml("<img alt='x' src='https://exemplo.com/b.webp'>") === 'https://exemplo.com/b.webp', 'src com aspas simples')
ok(linkDoHtml('<p>nada</p>') === undefined, 'html sem imagem')
ok(linkDaLista('# comentário\r\nhttps://exemplo.com/c.gif\r\nhttps://outro.com/d.png') === 'https://exemplo.com/c.gif', 'primeiro da uri-list')

ok(ehArquivoDeImagem('image/png') && ehArquivoDeImagem('image/jpeg') && ehArquivoDeImagem('image/webp'), 'tipos de imagem')
ok(!ehArquivoDeImagem('application/pdf') && !ehArquivoDeImagem(''), 'pdf não é imagem')

// Transferência (colar/arrastar) simulada
function dt(dados: Record<string, string>, files: Array<{ type: string }> = []): DataTransfer {
  return { files, items: [], getData: (t: string) => dados[t] ?? '' } as unknown as DataTransfer
}
const arq = { type: 'image/png', name: 'print.png' }
ok(lerTransferencia(dt({ 'text/plain': 'https://exemplo.com/z.png' }, [arq]))?.arquivo === (arq as unknown), 'arquivo vence o texto')
ok(lerTransferencia(dt({}, [{ type: 'application/pdf' }])) === undefined, 'pdf não é aceito')
ok(lerTransferencia(dt({ 'text/html': '<img src="https://exemplo.com/h.png">', 'text/uri-list': 'https://pagina.com' }))?.link === 'https://exemplo.com/h.png', 'img do html vence a página')
ok(lerTransferencia(dt({ 'text/plain': 'https://exemplo.com/t.png' }), false) === undefined, 'texto só quando aceitarTexto')
ok(lerTransferencia(dt({ 'text/plain': 'https://exemplo.com/t.png' }))?.link === 'https://exemplo.com/t.png', 'texto com link aceito')
ok(lerTransferencia(null) === undefined, 'sem transferência')

console.log('telao: tudo certo')
