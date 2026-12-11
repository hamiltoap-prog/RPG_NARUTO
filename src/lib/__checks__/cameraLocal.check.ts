import { CAMERA_INICIAL, ZOOM_MAXIMO, camaraDaPinca, limitarCamera, zoomNoPonto, zoomParaPreencher, type CameraLocal } from '../cameraLocal'

const ok = (c: boolean, m: string) => {
  if (!c) throw new Error('FALHOU: ' + m)
}
const perto = (a: number, b: number) => Math.abs(a - b) < 1e-9

const palco = { width: 380, height: 214 } // mapa 16:9 num celular em pé
const janela = { width: 390, height: 560 }

{
  const c = limitarCamera({ z: 1, x: 50, y: -40 }, palco, janela)
  ok(c.z === 1 && c.x === 0 && c.y === 0, 'sem zoom, o mapa fica centrado e não anda')
}
ok(limitarCamera({ z: 0.2, x: 0, y: 0 }, palco, janela).z === 1, 'zoom não fica abaixo de 1')
ok(limitarCamera({ z: 99, x: 0, y: 0 }, palco, janela).z === ZOOM_MAXIMO, 'zoom não passa do máximo')
{
  const c = limitarCamera({ z: 3, x: 9999, y: 9999 }, palco, janela)
  ok(c.x === (380 * 3 - 390) / 2 && c.y === (214 * 3 - 560) / 2, 'com zoom, anda só até a borda do mapa encostar na da janela')
}
{
  const q = { x: 60, y: -30 }
  const local = (c: CameraLocal) => ({ x: (q.x - c.x) / c.z, y: (q.y - c.y) / c.z })
  const a = local(CAMERA_INICIAL)
  const b = local(zoomNoPonto(CAMERA_INICIAL, 2, q))
  ok(perto(a.x, b.x) && perto(a.y, b.y), 'zoom em volta do dedo: o ponto embaixo dele não sai do lugar')
}
ok(perto(zoomParaPreencher(palco, janela), 560 / 214), 'preencher: no celular em pé, quem manda é a altura')
ok(zoomParaPreencher({ width: 0, height: 0 }, janela) === 1, 'preencher sem palco medido não quebra')
{
  const p = camaraDaPinca({ camera: CAMERA_INICIAL, distancia: 100, meio: { x: 0, y: 0 } }, { distancia: 200, meio: { x: 15, y: -10 } })
  ok(p.z === 2 && p.x === 15 && p.y === -10, 'pinça: dedos ao dobro dobram o zoom; arrastar o meio arrasta o mapa')
}

console.log('câmera local: ok')
